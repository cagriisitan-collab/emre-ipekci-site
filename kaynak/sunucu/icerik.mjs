// Yönetim uçları: haber, yazı, belgeler, mesajlar, dosyalar, eski siteden taşıma, yedek
import { KONULAR } from '../veri/konu.mjs';
import { kisalt } from '../adres.mjs';
import { govdeTemiz, gorselTemiz, ilkGorsel, ozetCikar, duz, EN_COK_GOVDE } from '../govde.mjs';
import { BELGE_TUR, EN_COK_BELGE, ALAN_SINIRI, uzanti, dosyaAdi } from '../dosya.mjs';
import { Hata } from './hata.mjs';
import { surumArtir, kayitYaz } from './db.mjs';
import { rastgele } from './guvenlik.mjs';
import { sahip, taze, iz } from './oturum.mjs';
import { BELGE, belgeOku } from './belgeler.mjs';
import { SAYFALAR } from './adresler.mjs';

const tarihAl = (t) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || Number.isNaN(Date.parse(t)) || new Date(t).toISOString().slice(0, 10) !== t) throw new Hata(400, 'Tarih geçerli değil.', { alan: 'tarih' }); return t; };
const satirMetin = (x, n) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/ +/g, ' ').trim().slice(0, n);
const no_ = (x) => { const n = +x; if (!Number.isInteger(n) || n < 1) throw new Hata(400, 'İstek eksik.'); return n; };
export const govdeOku = (g) => (g ? JSON.parse(g) : null);

const EN_UZUN_ADRES = 200; // başlıktan türetilen 90'da kalır; eski siteden gelen daha uzun adresler olduğu gibi durur
/** Gelen alanları denetler; yazılabilir hâlini döndürür */
function alanlar(tur, a) {
  const govde = govdeTemiz(a.govde), g = JSON.stringify(govde); if (g.length > EN_COK_GOVDE) throw new Hata(413, 'Metin çok uzun. İki ayrı yazıya bölün.');
  const konu = tur === 'yazi' ? [...new Set(String(a.konu ?? ''))].filter((k) => KONULAR[k]).slice(0, 4).join('') : '';
  return { baslik: satirMetin(a.baslik, 200), ozet: satirMetin(a.ozet, 400), govde: g, gorsel: gorselTemiz(a.gorsel) || '', konu, tarih: tarihAl(String(a.tarih)), kisa: kisalt(a.kisa, EN_UZUN_ADRES) || kisalt(a.baslik) };
}
/** Adres başka bir içerikte ya da sabit bir sayfada kullanılıyorsa sonuna sayı eklenir */
async function bosKisa(db, tur, kisa, no) {
  // "adres-2" gibiler LIKE ile değil aralıkla aranır: D1, 50 bayttan uzun LIKE kalıbını reddeder. Sıralamada '.' tam '-' işaretinin ardındadır
  const k = kisa || `adsiz-${no || 'yeni'}`, L = new Set((await db.prepare('SELECT kisa FROM icerik WHERE tur = ? AND no <> ? AND (kisa = ? OR (kisa > ? AND kisa < ?))').bind(tur, no || 0, k, `${k}-`, `${k}.`).all()).results.map((r) => r.kisa));
  const dolu = (x) => L.has(x) || (tur === 'yazi' && SAYFALAR.has(x)); if (!dolu(k)) return k;
  for (let i = 2; ; i++) if (!dolu(`${k}-${i}`)) return `${k}-${i}`;
}
const cakisma = async (db, no) => { const r = await db.prepare('SELECT i.surum, i.degisti, h.ad FROM icerik i LEFT JOIN hesap h ON h.no = i.degistiren WHERE i.no = ?').bind(no).first(); if (!r) throw new Hata(404, 'Bu içerik artık yok.'); throw new Hata(409, 'Bu içerik siz açtıktan sonra değiştirildi.', { cakisma: true, kim: r.ad, zaman: r.degisti, surum: r.surum }); };
const gecmisYaz = (db, nerede, deger, kim) => db.prepare('INSERT INTO gecmis (nerede, deger, zaman, kim) VALUES (?, ?, ?, ?)').bind(nerede, JSON.stringify(deger), Date.now(), kim);
const ALAN = ['baslik', 'ozet', 'govde', 'gorsel', 'konu', 'tarih', 'kisa'], sec = (r) => Object.fromEntries(ALAN.map((a) => [a, r[a]]));
const disari = (r) => { const b = r.bekleyen ? JSON.parse(r.bekleyen) : null; return { no: r.no, tur: r.tur, durum: r.durum, surum: r.surum, degisti: r.degisti, ...sec(r), govde: govdeOku(r.govde), bekleyen: b && { ...b, govde: govdeOku(b.govde) } }; };

export const ICERIK = {
  async 'GET ozet'({ db, oturum }) {
    const [say, taslak, son, yeni, yedek, ayar] = await db.batch([
      db.prepare("SELECT tur, durum, COUNT(*) AS n, SUM(tur = 'yazi' AND durum <> 'cop' AND govde = '') AS metinsiz FROM icerik GROUP BY tur, durum"),
      db.prepare("SELECT no, tur, baslik, degisti, durum FROM icerik WHERE durum = 'taslak' OR (durum = 'yayin' AND bekleyen IS NOT NULL) ORDER BY degisti DESC LIMIT 8"),
      db.prepare("SELECT no, tur, baslik, tarih FROM icerik WHERE durum = 'yayin' ORDER BY tarih DESC, no DESC LIMIT 5"),
      db.prepare("SELECT no, tur, ad, substr(metin, 1, 140) AS metin, zaman FROM mesaj WHERE durum = 'yeni' ORDER BY no DESC LIMIT 5"),
      db.prepare('SELECT COUNT(*) AS n FROM yedekkod WHERE hesap = ? AND kullanildi IS NULL').bind(oturum.hesap.no),
      db.prepare("SELECT ad, deger FROM ayar WHERE ad LIKE 'tasima%'"),
    ]);
    const s = (t, d) => say.results.find((x) => x.tur === t && x.durum === d)?.n ?? 0;
    return {
      yazi: s('yazi', 'yayin'), haber: s('haber', 'yayin'), metinsiz: say.results.reduce((a, x) => a + (x.metinsiz || 0), 0), taslaklar: taslak.results, son: son.results,
      mesajlar: yeni.results, yeniMesaj: await db.prepare("SELECT COUNT(*) AS n FROM mesaj WHERE durum = 'yeni'").first('n'), yedekKalan: yedek.results[0].n, tasima: Object.fromEntries(ayar.results.map((a) => [a.ad, a.deger])),
    };
  },

  async 'GET icerik'({ db, url }) {
    const tur = url.searchParams.get('tur') === 'haber' ? 'haber' : 'yazi';
    return { liste: (await db.prepare("SELECT no, kisa, baslik, konu, tarih, durum, bekleyen IS NOT NULL AS bekleyen, govde <> '' AS metin, degisti FROM icerik WHERE tur = ? ORDER BY tarih DESC, no DESC").bind(tur).all()).results };
  },
  async 'GET icerik/tek'({ db, url }) { const r = await db.prepare('SELECT * FROM icerik WHERE no = ?').bind(no_(url.searchParams.get('no'))).first(); if (!r) throw new Hata(404, 'Bu içerik artık yok.'); return disari(r); },

  async 'POST icerik'({ db, oturum, girdi }) {
    const tur = girdi.tur === 'haber' ? 'haber' : 'yazi', a = alanlar(tur, { ...girdi, govde: girdi.govde ?? { type: 'doc', content: [{ type: 'paragraph' }] } }), s = Date.now();
    a.kisa = await bosKisa(db, tur, a.kisa, 0);
    const r = await db.prepare("INSERT INTO icerik (tur, kisa, baslik, ozet, govde, gorsel, konu, tarih, durum, olustu, degisti, degistiren) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'taslak', ?, ?, ?) RETURNING *").bind(tur, a.kisa, a.baslik, a.ozet, a.govde, a.gorsel, a.konu, a.tarih, s, s, oturum.hesap.no).first();
    return disari(r);
  },

  /** islem: kaydet | yayinla | vazgec | gericek | cop | gerial | sil */
  async 'PUT icerik'({ db, oturum, girdi, istek }) {
    const no = no_(girdi.no), kim = oturum.hesap.no, s = Date.now(), eski = await db.prepare('SELECT * FROM icerik WHERE no = ?').bind(no).first();
    if (!eski) throw new Hata(404, 'Bu içerik artık yok.');
    if (girdi.surum !== eski.surum) await cakisma(db, no);
    const kosul = ' WHERE no = ? AND surum = ?', son = [no, eski.surum], ortak = 'surum = surum + 1, degisti = ?, degistiren = ?';
    const yap = async (sorgu, ...ek) => { const R = await db.batch([sorgu, ...ek]); if (!R[0].meta.changes) await cakisma(db, no); return disari(await db.prepare('SELECT * FROM icerik WHERE no = ?').bind(no).first()); };
    const durum = (d, olay) => yap(db.prepare(`UPDATE icerik SET durum = ?, ${ortak}${kosul}`).bind(d, s, kim, ...son), surumArtir(db), kayitYaz(db, olay, { hesap: kim, ayrinti: eski.baslik, iz: iz(istek) }));

    if (girdi.islem === 'vazgec') return yap(db.prepare(`UPDATE icerik SET bekleyen = NULL, ${ortak}${kosul}`).bind(s, kim, ...son));
    if (girdi.islem === 'gericek') return durum('taslak', 'yayindan-kalkti');
    if (girdi.islem === 'cop') return durum('cop', 'cope-atildi');
    if (girdi.islem === 'gerial') return durum('taslak', 'copten-alindi');
    if (girdi.islem === 'sil') {
      if (eski.durum !== 'cop') throw new Hata(400, 'Önce çöpe atın.');
      const [r] = await db.batch([db.prepare(`DELETE FROM icerik${kosul} AND durum = 'cop'`).bind(...son), db.prepare('DELETE FROM gecmis WHERE nerede = ?').bind(`icerik:${no}`), kayitYaz(db, 'silindi', { hesap: kim, ayrinti: eski.baslik, iz: iz(istek) })]);
      if (!r.meta.changes) await cakisma(db, no); return { silindi: true };
    }
    const a = alanlar(eski.tur, girdi);
    if (girdi.islem === 'kaydet') {
      if (eski.durum === 'cop') throw new Hata(400, 'Çöpteki içerik düzenlenemez. Önce geri alın.');
      if (eski.durum === 'yayin') return yap(db.prepare(`UPDATE icerik SET bekleyen = ?, ${ortak}${kosul}`).bind(JSON.stringify(a), s, kim, ...son));
      a.kisa = await bosKisa(db, eski.tur, a.kisa, no);
      return yap(db.prepare(`UPDATE icerik SET baslik = ?, ozet = ?, govde = ?, gorsel = ?, konu = ?, tarih = ?, kisa = ?, ${ortak}${kosul}`).bind(a.baslik, a.ozet, a.govde, a.gorsel, a.konu, a.tarih, a.kisa, s, kim, ...son));
    }
    if (girdi.islem !== 'yayinla') throw new Hata(400, 'İstek eksik.');
    if (!a.baslik) throw new Hata(400, 'Yayınlamak için bir başlık yazın.', { alan: 'baslik' });
    if (eski.tur === 'yazi' && !a.konu) throw new Hata(400, 'Yayınlamak için en az bir konu seçin.', { alan: 'konu' });
    if (!duz(JSON.parse(a.govde)).trim() && !ilkGorsel(JSON.parse(a.govde))) throw new Hata(400, 'Yayınlamak için bir şeyler yazın.', { alan: 'govde' });
    a.kisa = await bosKisa(db, eski.tur, a.kisa, no);
    const nerede = `icerik:${no}`, ek = [surumArtir(db), kayitYaz(db, eski.durum === 'yayin' ? 'guncellendi' : 'yayinlandi', { hesap: kim, ayrinti: a.baslik, iz: iz(istek) })];
    if (eski.govde && eski.durum === 'yayin' && !(await db.prepare('SELECT 1 AS v FROM gecmis WHERE nerede = ?').bind(nerede).first('v'))) ek.push(db.prepare('INSERT INTO gecmis (nerede, deger, zaman, kim) VALUES (?, ?, ?, ?)').bind(nerede, JSON.stringify(sec(eski)), eski.degisti, eski.degistiren));
    ek.push(gecmisYaz(db, nerede, a, kim));
    if (eski.durum === 'yayin' && eski.kisa !== a.kisa) { // eski adresi bilenler yeni adrese gider
      const yol = (k) => (eski.tur === 'haber' ? `/haber/${k}/` : `/${k}/`);
      ek.push(db.prepare('UPDATE yonlendirme SET yeni = ? WHERE yeni = ?').bind(yol(a.kisa), yol(eski.kisa)), db.prepare('INSERT OR REPLACE INTO yonlendirme (eski, yeni) VALUES (?, ?)').bind(yol(eski.kisa), yol(a.kisa)));
    }
    ek.push(db.prepare('DELETE FROM yonlendirme WHERE eski = ?').bind(eski.tur === 'haber' ? `/haber/${a.kisa}/` : `/${a.kisa}/`));
    return yap(db.prepare(`UPDATE icerik SET baslik = ?, ozet = ?, govde = ?, gorsel = ?, konu = ?, tarih = ?, kisa = ?, durum = 'yayin', bekleyen = NULL, ${ortak}${kosul}`).bind(a.baslik, a.ozet, a.govde, a.gorsel, a.konu, a.tarih, a.kisa, s, kim, ...son), ...ek);
  },

  async 'GET gecmis'({ db, url }) {
    const n = url.searchParams.get('nerede') || ''; if (!/^(icerik:\d+|belge:[a-z]+)$/.test(n)) throw new Hata(400, 'İstek eksik.');
    return { liste: (await db.prepare('SELECT g.no, g.zaman, h.ad FROM gecmis g LEFT JOIN hesap h ON h.no = g.kim WHERE g.nerede = ? ORDER BY g.no DESC LIMIT 25').bind(n).all()).results };
  },
  async 'GET gecmis/tek'({ db, url }) { const r = await db.prepare('SELECT nerede, deger, zaman FROM gecmis WHERE no = ?').bind(no_(url.searchParams.get('no'))).first(); if (!r) throw new Hata(404, 'Bu sürüm artık yok.'); const d = JSON.parse(r.deger); return { zaman: r.zaman, deger: r.nerede.startsWith('icerik') ? { ...d, govde: govdeOku(d.govde) } : d }; },

  /* ---------- belgeler ---------- */
  async 'GET belge'({ db, url }) { const ad = url.searchParams.get('ad'); if (!Object.hasOwn(BELGE, ad)) throw new Hata(404, 'Böyle bir bölüm yok.'); return belgeOku(db, ad); },
  async 'PUT belge'({ db, oturum, girdi, istek }) {
    const { ad, surum } = girdi, B = Object.hasOwn(BELGE, ad) && BELGE[ad], kim = oturum.hesap.no; if (!B) throw new Hata(404, 'Böyle bir bölüm yok.'); if (B.sahip) sahip(oturum);
    if (!girdi.deger || typeof girdi.deger !== 'object') throw new Hata(400, 'İstek eksik.');
    const d = B.temiz(girdi.deger), j = JSON.stringify(d), s = Date.now(); if (j.length > 1_500_000) throw new Hata(413, 'Bu bölüm çok büyüdü.');
    const eski = await db.prepare('SELECT deger, surum, degisti, degistiren FROM belge WHERE ad = ?').bind(ad).first();
    const sorgu = eski ? db.prepare('UPDATE belge SET deger = ?, surum = surum + 1, degisti = ?, degistiren = ? WHERE ad = ? AND surum = ?').bind(j, s, kim, ad, +surum) : db.prepare('INSERT OR IGNORE INTO belge (ad, deger, surum, degisti, degistiren) SELECT ?, ?, 1, ?, ? WHERE ? = 0').bind(ad, j, s, kim, +surum);
    const ilk = eski ? [] : [gecmisYaz(db, `belge:${ad}`, B.varsayilan, null)];
    const [r] = await db.batch([sorgu, surumArtir(db)]);
    if (!r.meta.changes) { const k = await db.prepare('SELECT b.surum, b.degisti, h.ad FROM belge b LEFT JOIN hesap h ON h.no = b.degistiren WHERE b.ad = ?').bind(ad).first(); throw new Hata(409, 'Bu bölüm siz açtıktan sonra değiştirildi.', { cakisma: true, kim: k?.ad, zaman: k?.degisti, surum: k?.surum }); }
    await db.batch([...ilk, gecmisYaz(db, `belge:${ad}`, d, kim), kayitYaz(db, 'bolum-kaydedildi', { hesap: kim, ayrinti: B.ad, iz: iz(istek) })]);
    return { deger: d, surum: (eski?.surum ?? 0) + 1, degisti: s };
  },

  /* ---------- mesajlar ---------- */
  async 'GET mesaj'({ db, url }) {
    const k = { gelen: "durum IN ('yeni', 'okundu')", arsiv: "durum = 'arsiv'", istenmeyen: "durum = 'istenmeyen'", cop: "durum = 'cop'" }[url.searchParams.get('kutu')] || "durum IN ('yeni', 'okundu')";
    const [L, S] = await db.batch([db.prepare(`SELECT * FROM mesaj WHERE ${k} ORDER BY no DESC LIMIT 300`), db.prepare('SELECT durum, COUNT(*) AS n FROM mesaj GROUP BY durum')]);
    return { liste: L.results, sayi: Object.fromEntries(S.results.map((x) => [x.durum, x.n])) };
  },
  async 'PUT mesaj'({ db, girdi }) { if (!['yeni', 'okundu', 'arsiv', 'cop'].includes(girdi.durum)) throw new Hata(400, 'İstek eksik.'); await db.prepare('UPDATE mesaj SET durum = ? WHERE no = ?').bind(girdi.durum, no_(girdi.no)).run(); return {}; },
  async 'DELETE mesaj'({ db, url }) { await db.prepare("DELETE FROM mesaj WHERE no = ? AND durum IN ('cop', 'istenmeyen')").bind(no_(url.searchParams.get('no'))).run(); return {}; },

  /* ---------- dosyalar ---------- */
  async 'GET medya'({ db, url }) {
    const s = Math.max(0, Math.min(1e6, Math.trunc(+url.searchParams.get('atla')) || 0));
    const L = (await db.prepare("SELECT anahtar, uzanti, ad, en, boy, boyut, zaman FROM medya WHERE uzanti IN ('webp', 'jpg', 'png') ORDER BY zaman DESC, anahtar LIMIT 49 OFFSET ?").bind(s).all()).results;
    return { liste: L.slice(0, 48).map((m) => ({ ...m, adres: `/medya/${m.anahtar}.${m.uzanti}` })), devam: L.length > 48 };
  },
  async 'POST medya'(c) { return medyaYaz(c); },
  /** Yüklenen belgeler, nerede kullanıldıkları ve depoda kalan yer */
  async 'GET dosya'({ db }) {
    const [L, A, I, B] = await db.batch([
      db.prepare("SELECT anahtar, uzanti, ad, boyut, zaman, kim FROM medya WHERE uzanti NOT IN ('webp', 'jpg', 'png') ORDER BY zaman DESC, anahtar LIMIT 1000"),
      db.prepare('SELECT COALESCE(SUM(boyut), 0) AS dolu FROM medya'),
      db.prepare("SELECT no, tur, baslik, durum, govde, bekleyen FROM icerik WHERE instr(govde, '/dosya/') OR instr(bekleyen, '/dosya/')"),
      db.prepare("SELECT ad, deger FROM belge WHERE instr(deger, '/dosya/')"),
    ]), yer = {}, topla = (metin, ad, yol) => { for (const [, k] of metin.matchAll(/\/dosya\/([a-z0-9]{16,64})\//g)) { const D = (yer[k] ??= []); if (!D.some((x) => x.yol === yol)) D.push({ ad, yol }); } };
    for (const r of I.results) topla(`${r.govde} ${r.bekleyen ?? ''}`, `${r.baslik || 'Başlıksız'}${r.durum === 'cop' ? ' (çöpte)' : r.durum === 'taslak' ? ' (taslak)' : ''}`, `/yonetim/icerik/${r.no}`);
    for (const r of B.results) topla(r.deger, BELGE[r.ad]?.ad ?? r.ad, `/yonetim/${r.ad}`);
    return { liste: L.results.map((m) => ({ ...m, adres: medyaAdres(m.anahtar, m.uzanti, m.ad), yer: yer[m.anahtar] ?? [] })), alan: { dolu: A.results[0].dolu, sinir: ALAN_SINIRI } };
  },
  async 'DELETE dosya'({ db, env, url, oturum, istek }) {
    const a = String(url.searchParams.get('anahtar')), m = await db.prepare('SELECT ad, uzanti, kim FROM medya WHERE anahtar = ?').bind(a).first(), h = oturum.hesap;
    if (!m || RESIM.has(m.uzanti)) throw new Hata(404, 'Bu dosya artık yok.');
    if (h.rol !== 'sahip' && m.kim !== h.no) throw new Hata(403, 'Yalnız kendi yüklediğiniz dosyaları silebilirsiniz.');
    await db.batch([db.prepare('DELETE FROM medya WHERE anahtar = ?').bind(a), kayitYaz(db, 'dosya-silindi', { hesap: h.no, ayrinti: m.ad, iz: iz(istek) })]); // önce kaydı: indirme o anda her yerde kapanır
    await env.MEDYA.delete(a); return {};
  },
};

/* Dosyanın türüne adına değil ilk baytlarına bakarak karar verilir */
const RESIM_TUR = {
  webp: ['image/webp', (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP'], jpg: ['image/jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], png: ['image/png', (b) => ascii(b, 1, 4) === 'PNG' && b[0] === 0x89],
};
function ascii(b, i, j) { return String.fromCharCode(...b.slice(i, j)); }
function zip(b) { return b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4; }
function ole(b) { return b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0; }
const pdf = (b) => ascii(b, 0, b.length).includes('%PDF-'); // bazı programlar başına birkaç bayt ekler
export const RESIM = new Set(Object.keys(RESIM_TUR));
export const mime = (u) => (RESIM.has(u) ? RESIM_TUR[u][0] : Object.hasOwn(BELGE_TUR, u) ? BELGE_TUR[u][1] : null);
const imza = (u) => (RESIM.has(u) ? RESIM_TUR[u][1] : u === 'pdf' ? pdf : u.length === 4 || u.startsWith('od') ? zip : ole);
const anahtarUret = () => [...rastgele(24)].map((x) => 'abcdefghijklmnopqrstuvwxyz012345'[x & 31]).join('');

async function medyaYaz({ db, env, istek, oturum }) {
  if (!env.MEDYA) throw new Hata(503, 'Dosya deposu bağlı değil.');
  const basi = (h) => { try { return decodeURIComponent(istek.headers.get(h) || ''); } catch { throw new Hata(400, 'İstek okunamadı.'); } };
  const ad = dosyaAdi(basi('x-ad')), uz = uzanti(ad).replace('jpeg', 'jpg'), resim = RESIM.has(uz), sinir = resim ? 8e6 : EN_COK_BELGE, buyuk = `Dosya en çok ${sinir / 1e6} MB olabilir.`, uymuyor = 'Dosyanın içeriği adındaki türe uymuyor.';
  if (!mime(uz)) throw new Hata(415, 'Bu tür dosya eklenemez. Resim, PDF, Word, Excel ya da PowerPoint seçin.');
  const kaynak = satirMetin(basi('x-kaynak'), 500) || null, sayi = (h) => { const n = +istek.headers.get(h); return Number.isInteger(n) && n > 0 && n < 20000 ? n : null; };
  if (kaynak) { const v = await db.prepare('SELECT anahtar, uzanti, en, boy FROM medya WHERE kaynak = ?').bind(kaynak).first(); if (v) return { ...v, adres: medyaAdres(v.anahtar, v.uzanti, ad) }; }
  let boyut = Math.trunc(+istek.headers.get('content-length')) || 0; if (boyut > sinir) throw new Hata(413, buyuk);
  if ((await db.prepare('SELECT COALESCE(SUM(boyut), 0) AS t FROM medya').first('t')) + boyut > ALAN_SINIRI) throw new Hata(507, 'Dosya alanı doldu. Yönetimdeki Dosyalar bölümünden kullanmadıklarınızı silin.');
  const anahtar = anahtarUret(), en = sayi('x-en'), boy = sayi('x-boy');
  if (resim) {
    const b = new Uint8Array(await sinirliOku(istek, sinir, buyuk)); if (!imza(uz)(b.subarray(0, 32))) throw new Hata(415, uymuyor);
    boyut = b.length; await env.MEDYA.put(anahtar, b, { metadata: { u: uz } });
  } else {
    // belge büyük olabilir: ilk baytları türü doğrular, gerisi belleğe alınmadan depoya akar
    if (!boyut || !istek.body) throw new Hata(411, 'Dosya boş ya da boyutu okunamadı.');
    const o = istek.body.getReader({ mode: 'byob' }), { value: bas } = await o.readAtLeast(Math.min(1024, boyut), new Uint8Array(1024)); o.releaseLock();
    if (!bas?.length || !imza(uz)(bas)) throw new Hata(415, uymuyor);
    const { readable, writable } = new FixedLengthStream(boyut), aktar = async () => { const y = writable.getWriter(); await y.write(bas); y.releaseLock(); await istek.body.pipeTo(writable); };
    await Promise.all([env.MEDYA.put(anahtar, readable, { metadata: { u: uz } }), aktar()]);
  }
  await db.batch([
    db.prepare('INSERT OR IGNORE INTO medya (anahtar, uzanti, ad, en, boy, boyut, kaynak, zaman, kim) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(anahtar, uz, ad, en, boy, boyut, kaynak, Date.now(), oturum.hesap.no),
    ...(resim || kaynak ? [] : [kayitYaz(db, 'dosya-eklendi', { hesap: oturum.hesap.no, ayrinti: ad, iz: iz(istek) })]),
  ]);
  return { anahtar, uzanti: uz, en, boy, ad, boyut, adres: medyaAdres(anahtar, uz, ad) };
}
const medyaAdres = (a, u, ad) => (RESIM.has(u) ? `/medya/${a}.${u}` : `/dosya/${a}/${kisalt(ad.replace(/\.[^.]+$/, '')) || 'dosya'}.${u}`);

/** Gövdeyi, sınırı aştığı anda keserek okur */
export async function sinirliOku(istek, enCok, ileti = 'İstek çok büyük.') {
  if (+istek.headers.get('content-length') > enCok) throw new Hata(413, ileti);
  const P = []; let n = 0; if (!istek.body) return new ArrayBuffer(0);
  for await (const p of istek.body) { n += p.byteLength; if (n > enCok) throw new Hata(413, ileti); P.push(p); }
  const o = new Uint8Array(n); let i = 0; for (const p of P) { o.set(p, i); i += p.byteLength; } return o.buffer;
}

/* ---------- eski siteden taşıma ---------- */
const ESKI = (env) => env.ESKI_SITE || 'https://www.emreipekci.com'; // ESKI_SITE yalnız yerelde denerken
const IZINLI = [/^\/wp-json\/wp\/v2\/(posts|comments|media)\?[A-Za-z0-9_=&,.%-]{0,400}$/, /^\/wp-content\/uploads\/[^?#\\]{1,400}\.(jpe?g|png|gif|webp|pdf|docx?|xlsx?|pptx?)$/i];
/** Blogun 2010'daki ilk yazılarının resimleri Blogger'da duruyor */
const BLOGGER = /^https:\/\/\d\.bp\.blogspot\.com\/[A-Za-z0-9_\/.+%-]{10,300}\.(jpe?g|png|gif)$/i;
export const TASIMA = {
  /** Eski sitenin herkese açık içeriğini tarayıcıya aktarır. Yalnız o siteye, yalnız yazı, yorum ve yüklenmiş dosyalar için. */
  async 'GET tasi/getir'({ env, oturum, url }) {
    sahip(oturum); const yol = url.searchParams.get('yol') || ''; const blogger = BLOGGER.test(yol); if (yol.includes('..') || (!blogger && !IZINLI.some((r) => r.test(yol)))) throw new Hata(400, 'Bu adres taşınamaz.');
    if (url.origin === ESKI(env)) throw new Hata(410, 'Alan adı artık bu siteye bağlı; eski siteye buradan ulaşılamaz.');
    const kok = new URL(blogger ? yol : ESKI(env)); let u = new URL(yol, kok), r;
    for (let i = 0; i < 4; i++) {
      r = await fetch(u, { redirect: 'manual', headers: { accept: yol.startsWith('/wp-json') ? 'application/json' : '*/*', 'user-agent': 'Mozilla/5.0 (compatible; emreipekci-tasima/1.0)' }, signal: AbortSignal.timeout(25000) });
      const y = r.status >= 300 && r.status < 400 && r.headers.get('location'); if (!y) break;
      u = new URL(y, u); if (u.host !== kok.host && !/^(www\.)?emreipekci\.com$/.test(u.host)) throw new Hata(502, 'Eski site başka bir adrese yönlendirdi.');
    }
    if (!r.ok) throw new Hata(502, `Eski site yanıt vermedi (${r.status}).`, { eski: r.status });
    const b = { 'content-type': yol.startsWith('/wp-json') ? 'application/json; charset=utf-8' : 'application/octet-stream', 'content-disposition': 'attachment', 'cache-control': 'no-store' };
    for (const h of ['x-wp-total', 'x-wp-totalpages']) if (r.headers.get(h)) b[h] = r.headers.get(h);
    return new Response(r.body, { headers: b });
  },
  async 'GET tasi/durum'({ db, oturum }) {
    sahip(oturum); const [a, b, c] = await db.batch([db.prepare("SELECT kisa, govde <> '' AS metin, eski_no FROM icerik WHERE tur = 'yazi'"), db.prepare('SELECT COUNT(*) AS n FROM yorum'), db.prepare('SELECT kaynak, anahtar, uzanti, en, boy FROM medya WHERE kaynak IS NOT NULL')]);
    return { yazilar: a.results, yorum: b.results[0].n, dosyalar: c.results.map((m) => ({ kaynak: m.kaynak, adres: medyaAdres(m.anahtar, m.uzanti, m.kaynak.split('/').pop()), en: m.en, boy: m.boy })) };
  },
  /** Bir yazının metni. Bu sitede metni olan yazının üstüne yazılmaz. */
  async 'POST tasi/yazi'({ db, oturum, girdi }) {
    sahip(oturum); const kisa = String(girdi.kisa ?? ''); if (!/^[a-z0-9-]{2,200}$/.test(kisa)) throw new Hata(400, 'Yazının adresi okunamadı.');
    const a = alanlar('yazi', girdi), s = Date.now(), konu = a.konu || 'G';
    await db.prepare("INSERT OR IGNORE INTO icerik (tur, kisa, baslik, konu, tarih, durum, olustu, degisti) VALUES ('yazi', ?, ?, ?, ?, 'yayin', ?, ?)").bind(kisa, a.baslik, konu, a.tarih, s, s).run();
    const r = await db.prepare("UPDATE icerik SET govde = ?, gorsel = ?, eski_no = ?, degisti = ?, surum = surum + 1 WHERE tur = 'yazi' AND kisa = ? AND govde = ''").bind(a.govde, a.gorsel, Number.isInteger(girdi.eski_no) ? girdi.eski_no : null, s, kisa).run();
    return { yazildi: r.meta.changes === 1 };
  },
  async 'POST tasi/yorum'({ db, oturum, girdi }) {
    sahip(oturum); const L = (Array.isArray(girdi.liste) ? girdi.liste : []).slice(0, 100).filter((y) => Number.isInteger(y.no) && /^[a-z0-9-]{2,200}$/.test(y.yazi) && /^\d{4}-\d{2}-\d{2}$/.test(y.tarih));
    const T = L.map((y) => [y.no, y.yazi, Number.isInteger(y.ust) ? y.ust : 0, satirMetin(y.ad, 80) || 'Okur', y.tarih, String(y.metin ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, '').slice(0, 6000).trim()]).filter((y) => y[5]), S = [];
    for (let i = 0; i < T.length; i += 15) { const D = T.slice(i, i + 15); S.push(db.prepare(`INSERT OR REPLACE INTO yorum (no, yazi, ust, ad, tarih, metin) VALUES ${D.map(() => '(?, ?, ?, ?, ?, ?)').join(', ')}`).bind(...D.flat())); }
    if (S.length) await db.batch(S); return { yazildi: T.length };
  },
  async 'POST tasi/bitti'({ db, oturum, girdi, istek }) {
    sahip(oturum); await db.batch([db.prepare("INSERT OR REPLACE INTO ayar (ad, deger) VALUES ('tasima', ?)").bind(JSON.stringify({ zaman: Date.now(), yazi: +girdi.yazi || 0, resim: +girdi.resim || 0, yorum: +girdi.yorum || 0, sorun: +girdi.sorun || 0 })), surumArtir(db), kayitYaz(db, 'eski-site-tasindi', { hesap: oturum.hesap.no, ayrinti: `${+girdi.yazi || 0} yazı`, iz: iz(istek) })]); return {};
  },

  /** Bütün içerik tek dosyada. Hesaplar, şifre izleri ve oturumlar yedeğe girmez. */
  async 'POST yedek'({ db, oturum, istek }) {
    sahip(oturum); taze(oturum); const T = ['icerik', 'belge', 'mesaj', 'yorum', 'medya', 'yonlendirme'], R = await db.batch(T.map((t) => db.prepare(`SELECT * FROM ${t}`)));
    await kayitYaz(db, 'yedek-alindi', { hesap: oturum.hesap.no, iz: iz(istek) }).run();
    return new Response(JSON.stringify({ site: 'emreipekci.com', zaman: new Date().toISOString(), ...Object.fromEntries(T.map((t, i) => [t, R[i].results])) }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  },
};
export { ozetCikar };
