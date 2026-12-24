// Eski WordPress sitesindeki yazıları, resimleri ve yorumları bu siteye taşır. Yarıda kalırsa kaldığı yerden sürer.
import { cevir, yorumMetni, cozumle } from './cevir.js';
import { kucult } from './resim.js';

const ORTAK_RESIM = 224; // eski temanın soru-cevap yazılarına koyduğu ortak görsel, taşınmaz
const YUKLEME = /^https?:\/\/(?:i\d\.wp\.com\/)?(?:www\.)?emreipekci\.com(\/wp-content\/uploads\/[^?#]+)/i, KENDI = /^https?:\/\/(?:www\.)?emreipekci\.com(\/[^?#]*)?([?#].*)?$/i;

/**
 * @param {(yol: string, secenek?: object) => Promise<Response>} iste yönetim ucuna istek; hata durumunda Error atar
 * @param {(d: object) => void} haber ilerleme: {adim, yapilan, toplam, resim, yorum, sorunlar}
 */
export async function tasi(iste, haber) {
  const D = { adim: 'Eski site okunuyor', yapilan: 0, toplam: 0, resim: 0, yorum: 0, sorunlar: [] }, bildir = (d) => { Object.assign(D, d); haber({ ...D }); };
  const getir = (yol) => iste(`tasi/getir?yol=${encodeURIComponent(yol)}`), yolla = (ad, g) => iste(ad, { method: 'POST', body: JSON.stringify(g) }).then((r) => r.json());
  const hepsi = async (tur, alanlar, ek = '') => { const L = []; for (let s = 1, son = 1; s <= son; s++) { const r = await tekrar(() => getir(`/wp-json/wp/v2/${tur}?per_page=${tur === 'posts' ? 20 : 100}&page=${s}&_fields=${alanlar}${ek}`)); son = +r.headers.get('x-wp-totalpages') || 1; L.push(...(await r.json())); bildir({ okunan: L.length }); } return L; };

  const durum = await iste('tasi/durum').then((r) => r.json()), bizde = new Map(durum.yazilar.map((y) => [y.kisa, y]));
  const yazilar = await hepsi('posts', 'id,slug,title,content,date,featured_media'), eksik = yazilar.filter((y) => !bizde.get(y.slug)?.metin);
  bildir({ adim: 'Yazılar taşınıyor', toplam: yazilar.length, yapilan: yazilar.length - eksik.length });
  const kapak = new Map(), kapakNo = [...new Set(eksik.map((y) => y.featured_media).filter((n) => n && n !== ORTAK_RESIM))];
  for (let i = 0; i < kapakNo.length; i += 50) for (const m of await tekrar(() => getir(`/wp-json/wp/v2/media?per_page=50&include=${kapakNo.slice(i, i + 50).join(',')}&_fields=id,source_url`)).then((r) => r.json()).catch(() => [])) kapak.set(m.id, m.source_url);

  const slug = new Set([...bizde.keys(), ...yazilar.map((y) => y.slug)]), yuklenen = new Map();
  /** Eski site bir ara sunucu değiştirirken adında Türkçe harf olan dosyaların adı bozulmuş (ü → #U00fc); resimler o yüzden orada açılmıyor. Önce asıl ad, olmazsa bozuk ad denenir. */
  const dosyaGetir = async (yol) => { try { return await getir(yol); } catch (h) { const ad = decodeURIComponent(yol).normalize('NFC'); if (h.ek?.eski !== 404 || !/[^\x00-\x7f]/.test(ad)) throw h; return getir(ad.replace(/[^\x00-\x7f]/g, (c) => `%23U${c.charCodeAt(0).toString(16).padStart(4, '0')}`)); } };
  /** Eski sitedeki dosyayı buraya yükler; aynı dosya ikinci kez yüklenmez */
  const varOlan = new Map(durum.dosyalar.map((d) => [d.kaynak, d]));
  const dosyaAl = (yol, resim) => { const v = varOlan.get(decodeURIComponent(yol)); if (v) return Promise.resolve(v); if (!yuklenen.has(yol)) yuklenen.set(yol, (async () => {
    const r = await dosyaGetir(yol), b = await r.blob(), ad = decodeURIComponent(yol.split('/').pop());
    const k = resim ? await kucult(b) : { blob: b, uzanti: ad.split('.').pop().toLowerCase() }, baslik = { 'content-type': 'application/octet-stream', 'x-ad': encodeURIComponent(`${ad.replace(/\.[^.]+$/, '')}.${k.uzanti}`), 'x-kaynak': encodeURIComponent(decodeURIComponent(yol)) };
    if (resim) { baslik['x-en'] = k.en; baslik['x-boy'] = k.boy; }
    const y = await iste('medya', { method: 'POST', headers: baslik, body: k.blob }).then((x) => x.json()); bildir({ resim: D.resim + 1 }); return y;
  })()); return yuklenen.get(yol); };
  const buyuk = (yol) => yol.replace(/-\d{2,4}x\d{2,4}(\.[a-z]+)$/i, '$1');
  const resimAl = async (adres, yazi, alt = '') => {
    const blogger = String(adres || '').replace(/^http:/, 'https:').match(/^https:\/\/\d\.bp\.blogspot\.com\/.+\.(?:jpe?g|png|gif)$/i);
    if (blogger) { const y = blogger[0].replace(/\/s\d+(-[a-z]+)?\//, '/s1600/'); try { const d = await dosyaAl(y, true); return { src: d.adres, alt, yazi: '', en: d.en, boy: d.boy }; } catch (h) { D.sorunlar.push(`${yazi.slug}: resim alınamadı, ${y} (${h.message})`); return null; } }
    const m = String(adres || '').match(YUKLEME); if (!m) { if (adres && !/^data:/.test(adres) && !/s\.w\.org|gravatar/.test(adres)) D.sorunlar.push(`${yazi.slug}: başka sitedeki resim, ${String(adres).slice(0, 120)}`); return null; }
    for (const y of [...new Set([buyuk(m[1]), m[1]])]) { try { const d = await dosyaAl(y, true); return { src: d.adres, alt, yazi: '', en: d.en, boy: d.boy }; } catch (h) { yuklenen.delete(y); if (y === m[1]) D.sorunlar.push(`${yazi.slug}: resim alınamadı, ${y} (${h.message})`); } }
    return null;
  };
  const bagYap = async (h, yazi) => {
    const u = m_(h); if (!u) return null; const y = u.match(YUKLEME);
    if (y) { if (/\.(pdf|docx?|xlsx?|pptx?)$/i.test(y[1])) { try { return (await dosyaAl(y[1], false)).adres; } catch (e) { D.sorunlar.push(`${yazi.slug}: dosya alınamadı, ${y[1]} (${e.message})`); return null; } } return /\.(jpe?g|png|gif|webp)$/i.test(y[1]) ? null : u; }
    const k = u.match(KENDI); if (!k) return u;
    const s = (k[1] || '/').replace(/^\/|\/$/g, '').toLowerCase(), aday = [s, s.replace(/\.html?$/, '-html'), s.replace(/\.html?$/, ''), `${s}-html`, s.split('/').pop()].find((x) => slug.has(x));
    return aday ? `/${aday}/` : k[1] || '/';
  };
  const m_ = (h) => { h = h.trim(); return /^(https?:|mailto:|tel:)/i.test(h) ? h : /^(www\.|[a-z0-9-]+\.(com|org|net|edu|gov)(\.tr)?\b)/i.test(h) ? `http://${h}` : /^\//.test(h) ? `https://www.emreipekci.com${h}` : null; };

  const tekYazi = async (y) => {
    const ad = cozumle(y.title.rendered).trim(), govde = await cevir(y.content.rendered, {
      resim: (i) => { const s = [...(i.getAttribute('srcset') || '').split(',').map((p) => p.trim().split(/\s+/)).filter((p) => p[1]).sort((a, b) => parseInt(b[1]) - parseInt(a[1])).map((p) => p[0]), i.getAttribute('data-src'), i.getAttribute('data-orig-file'), i.getAttribute('src')].filter((x) => x && !x.startsWith('data:')); if (/smil(ey|ie)|emoji/i.test(i.className + s[0])) return null; return resimAl(s.find((x) => YUKLEME.test(x)) || s[0], y, (i.getAttribute('alt') || '').trim()); },
      bag: (h) => bagYap(h, y),
    });
    let gorsel = ''; if (y.featured_media && y.featured_media !== ORTAK_RESIM && kapak.get(y.featured_media)) { const k = await resimAl(kapak.get(y.featured_media), y); if (k) { gorsel = k.src; if (!JSON.stringify(govde).includes(k.src)) govde.content.unshift({ type: 'image', attrs: k }); } }
    const ilk = govde.content[0]; if (ilk?.type === 'heading' && (ilk.content || []).map((x) => x.text || '').join('').trim().toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')) govde.content.shift();
    if (!govde.content.length) { D.sorunlar.push(`${y.slug}: metin boş`); govde.content.push({ type: 'paragraph', content: [{ type: 'text', text: ad }] }); }
    await tekrar(() => yolla('tasi/yazi', { eski_no: y.id, kisa: y.slug, baslik: ad, tarih: y.date.slice(0, 10), govde, gorsel }));
  };
  const sira = [...eksik], isci = async () => { for (let y; (y = sira.shift()); ) { try { await tekYazi(y); bildir({ yapilan: D.yapilan + 1 }); } catch (h) { D.sorunlar.push(`${y.slug}: ${h.message}`); bildir({}); } } };
  await Promise.all([isci(), isci(), isci()]);

  bildir({ adim: 'Yorumlar taşınıyor' });
  const no = new Map(yazilar.map((y) => [y.id, y.slug])), yorumlar = (await hepsi('comments', 'id,post,parent,author_name,date,content', '&order=asc')).filter((y) => no.has(y.post));
  for (let i = 0; i < yorumlar.length; i += 90) {
    const L = yorumlar.slice(i, i + 90).map((y) => ({ no: y.id, yazi: no.get(y.post), ust: y.parent, ad: cozumle(y.author_name), tarih: y.date.slice(0, 10), metin: yorumMetni(y.content.rendered), html: y.content.rendered })).filter((y) => y.metin && (y.html.match(/<a /g) || []).length < 3).map(({ html, ...y }) => y);
    const r = await tekrar(() => yolla('tasi/yorum', { liste: L })); bildir({ yorum: D.yorum + r.yazildi });
  }
  await yolla('tasi/bitti', { yazi: D.yapilan, resim: D.resim, yorum: D.yorum, sorun: D.sorunlar.length });
  bildir({ adim: 'Taşıma bitti', bitti: true }); return D;
}
async function tekrar(f, n = 3) { for (let i = 1; ; i++) { try { return await f(); } catch (h) { if (i >= n || (h.durum >= 400 && h.durum < 500 && h.durum !== 429)) throw h; await new Promise((ok) => setTimeout(ok, 1500 * i * i)); } } }
