// "Soru sor" sayfasındaki form
import { Hata } from './hata.mjs';
import { vt } from './db.mjs';
import { belgeOku } from './belgeler.mjs';
import { sinirliOku } from './icerik.mjs';
import { hizSiniri } from './oturum.mjs';

const temiz = (x, n) => String(x ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n), tek = (x, n) => temiz(x, n).replace(/\s+/g, ' ');

export async function mesajAl(istek, env, ctx, url) {
  await hizSiniri(env.MESAJ_SINIR, istek, 'mesaj');
  let g; try { g = JSON.parse(new TextDecoder().decode(await sinirliOku(istek, 30_000))); } catch (h) { throw h instanceof Hata ? h : new Hata(400, 'Mesaj okunamadı.'); }
  const m = { tur: g.tur === 'kulup' ? 'kulup' : 'soru', metin: temiz(g.metin, 5000), ad: tek(g.ad, 80), eposta: tek(g.eposta, 160), uni: tek(g.uni, 160), kulup: tek(g.kulup, 160) };
  if (!m.metin) throw new Hata(400, 'Önce sorunuzu yazın.'); if (m.ad.length < 2) throw new Hata(400, 'Adınızı yazın.');
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(m.eposta)) throw new Hata(400, 'Yanıt alabileceğiniz bir e-posta adresi yazın.');
  // robotlar gizli alanı doldurur ya da formu bir iki saniyede yollar: onlara da "ulaştı" denir, mesaj istenmeyenlere düşer
  const robot = !!g.web || !(+g.sure > 2500), baglanti = (m.metin.match(/https?:\/\/|www\./gi) || []).length, durum = robot || baglanti > 3 ? 'istenmeyen' : 'yeni';
  const db = await vt(env), s = Date.now(), bugun = await db.prepare('SELECT COUNT(*) AS n FROM mesaj WHERE zaman > ?').bind(s - 864e5).first('n');
  if (bugun > 400) throw new Hata(429, 'Bugün çok mesaj geldi, form yarın yeniden açılacak.');
  if (await db.prepare('SELECT 1 AS v FROM mesaj WHERE eposta = ? AND metin = ? AND zaman > ?').bind(m.eposta, m.metin, s - 864e5).first('v')) return {}; // aynı mesaj iki kez gönderilmiş
  await db.prepare('INSERT INTO mesaj (tur, ad, eposta, metin, uni, kulup, durum, zaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(m.tur, m.ad, m.eposta, m.metin, m.tur === 'kulup' ? m.uni : '', m.tur === 'kulup' ? m.kulup : '', durum, s).run();
  if (durum === 'yeni') ctx.waitUntil(bildir(env, db, m, url).catch((h) => console.error('bildirim gönderilemedi', h.code || '', h.message)));
  return {};
}

/** Yeni mesajı ayarlarda yazan adrese haber verir. Cloudflare'de e-posta gönderimi açılmadıysa sessizce geçer. */
async function bildir(env, db, m, url) {
  const kime = (await belgeOku(db, 'ayarlar')).deger.bildirim; if (!env.POSTA || !kime) return;
  await env.POSTA.send({ from: { email: 'site@emreipekci.com', name: 'emreipekci.com' }, to: kime, replyTo: { email: m.eposta, name: m.ad }, subject: `${m.tur === 'kulup' ? 'Yeni kulüp' : 'Yeni soru'}: ${m.ad}`, text: `${m.metin}\n\n${m.ad}, ${m.eposta}${m.uni ? `\n${m.uni}` : ''}${m.kulup ? `\n${m.kulup}` : ''}\n\nBu e-postayı yanıtlarsanız yanıtınız doğrudan ${m.ad} adlı kişiye gider.\nBütün mesajlar: ${url.origin}/yonetim/mesajlar` });
}
export async function denemePostasi(env, kime) {
  if (!env.POSTA) throw new Hata(503, 'E-posta gönderimi bu sunucuda açık değil.');
  try { await env.POSTA.send({ from: { email: 'site@emreipekci.com', name: 'emreipekci.com' }, to: kime, subject: 'Deneme: site mesajları buraya gelecek', text: 'Bu bir denemedir. “Soru sor” sayfasından mesaj gelince size böyle haber verilecek.' }); }
  catch (h) { throw new Hata(502, `E-posta gönderilemedi. Cloudflare’de Email Sending bölümüne emreipekci.com’u ekleyin ve ${kime} adresini doğrulayın.`, { kod: h.code || h.message?.slice(0, 120) }); }
}
