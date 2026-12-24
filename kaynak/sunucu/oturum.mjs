// Giriş, oturum, hesaplar.
//
// Şifre sunucuya hiç gelmez: tarayıcı onu kişiye özel tuzla bir milyon kez özetler (PBKDF2) ve yalnız sonucu yollar.
// Sunucu bu sonucu gizli ANAHTAR ile imzalayıp imzayı saklar. Veri tabanı çalınsa bile şifre ya da girişe yarar bir şey çıkmaz.
// İkinci adım zorunludur: telefondaki uygulamanın 30 saniyede bir değişen kodu.
import { sade } from '../js/parca/metin.js';
import { Hata } from './hata.mjs';
import { kayitYaz } from './db.mjs';
import { anahtarlar, imzala, paketle, paketAc, rastgele, b64, b64coz, b32, ozet, esit, totpBak, yedekKod, yedekSade } from './guvenlik.mjs';

const YINELEME = 1_000_000, DK = 60_000, SAAT = 60 * DK, GUN = 24 * SAAT;
const OTURUM = '__Host-oturum', CIHAZ = '__Host-cihaz';
const kullaniciAd = (s) => sade(String(s ?? '').trim()).replace(/\s+/g, '.').slice(0, 64);

/* ---------- istekle gelenler ---------- */
export const cerez = (istek, ad) => { for (const p of (istek.headers.get('cookie') || '').split(';')) { const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === ad) return p.slice(i + 1).trim(); } return ''; };
const cerezYaz = (ad, deger, sn) => `${ad}=${deger}; Path=/; Secure; HttpOnly; SameSite=Strict${sn === null ? '' : `; Max-Age=${sn}`}`;
/** Güvenlik kaydı için aygıt ve yer: tam sürüm ve IP adresi saklanmaz */
export function iz(istek) {
  const u = istek.headers.get('user-agent') || '', c = istek.cf || {};
  const t = /SamsungBrowser/.test(u) ? 'Samsung İnternet' : /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Tarayıcı';
  const s = /Android/.test(u) ? 'Android' : /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : '';
  return { aygit: s ? `${t}, ${s}` : t, yer: [c.city, c.country].filter(Boolean).join(', ').slice(0, 80) };
}
const ipAl = (istek) => { const i = istek.headers.get('cf-connecting-ip') || 'yok'; return i.includes(':') ? i.split(':').slice(0, 4).join(':') : i; };

/* ---------- deneme sınırı ---------- */
// hak: bu kadar yanlıştan sonra kilit, ceza: ilk kilidin süresi (her yeni yanlışta ikiye katlanır), pencere: bu kadar süre yanlış yoksa sayaç sıfırlanır
const KURAL = {
  ip: { hak: 8, ceza: DK, enCok: 12 * SAAT, pencere: 6 * SAAT },
  ad: { hak: 10, ceza: 5 * DK, enCok: SAAT, pencere: 6 * SAAT },
  cihaz: { hak: 12, ceza: DK, enCok: SAAT, pencere: 6 * SAAT },
  kod: { hak: 5, ceza: 5 * DK, enCok: GUN, pencere: GUN },
};
async function kilitBak(db, L) {
  const r = await db.prepare(`SELECT MAX(kilit) AS k FROM deneme WHERE anahtar IN (${L.map(() => '?').join(', ')})`).bind(...L).first('k'), kalan = (r || 0) - Date.now();
  if (kalan > 0) { const dk = Math.ceil(kalan / DK); throw new Hata(429, `Çok fazla yanlış deneme oldu. ${dk >= 60 ? `${Math.ceil(dk / 60)} saat` : `${dk} dakika`} sonra yeniden deneyin.`, { bekle: Math.ceil(kalan / 1000) }); }
}
async function yanlis(db, L) {
  const s = Date.now();
  const R = await db.batch(L.map(([a, k]) => db.prepare('INSERT INTO deneme (anahtar, sayi, son) VALUES (?1, 1, ?2) ON CONFLICT (anahtar) DO UPDATE SET sayi = CASE WHEN son < ?3 THEN 1 ELSE sayi + 1 END, son = ?2 RETURNING sayi').bind(a, s, s - KURAL[k].pencere)));
  const kilit = L.map(([a, k], i) => [a, KURAL[k], R[i].results[0].sayi]).filter(([, k, n]) => n >= k.hak).map(([a, k, n]) => db.prepare('UPDATE deneme SET kilit = ? WHERE anahtar = ?').bind(s + Math.min(k.enCok, k.ceza * 2 ** Math.min(20, n - k.hak)), a));
  if (kilit.length) await db.batch(kilit);
}
const sifirla = (db, L) => db.prepare(`DELETE FROM deneme WHERE anahtar IN (${L.map(() => '?').join(', ')})`).bind(...L);
/** Cloudflare'in kendi hız sınırı: veri tabanına hiç dokunmadan ilk eleme */
export async function hizSiniri(sinir, istek, ne) { if (sinir && !(await sinir.limit({ key: `${ne}:${ipAl(istek)}` })).success) throw new Hata(429, 'Çok hızlı denediniz. Bir dakika bekleyip yeniden deneyin.', { bekle: 60 }); }

/* ---------- oturum ---------- */
async function oturumAc(c, hesap, uzun) {
  const { db, istek } = c, kod = b64(rastgele(32)), s = Date.now(), i = iz(istek), biter = s + (uzun ? 30 * GUN : 12 * SAAT);
  let cihaz = cerez(istek, CIHAZ); if (!/^[A-Za-z0-9_-]{43}$/.test(cihaz)) cihaz = b64(rastgele(32));
  await db.batch([
    db.prepare('INSERT INTO oturum (ozet, hesap, olustu, gorulme, biter, uzun, dogrulandi, aygit, yer) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(await ozet(kod), hesap.no, s, s, biter, uzun ? 1 : 0, s, i.aygit, i.yer),
    db.prepare('INSERT OR REPLACE INTO cihaz (ozet, hesap, gorulme) VALUES (?, ?, ?)').bind(await ozet(`${hesap.no}:${cihaz}`), hesap.no, s),
    db.prepare('UPDATE hesap SET son_giris = ? WHERE no = ?').bind(s, hesap.no),
  ]);
  c.cerezler.push(cerezYaz(OTURUM, kod, uzun ? 30 * 86400 : null), cerezYaz(CIHAZ, cihaz, 390 * 86400), 'taze=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000');
}
/** İsteğin oturumu: {ozet, hesap: {no, ad, kullanici, rol}, dogrulandi, uzun} ya da null */
export async function oturumBul(db, istek) {
  const kod = cerez(istek, OTURUM); if (!/^[A-Za-z0-9_-]{43}$/.test(kod)) return null;
  const o = await ozet(kod), s = Date.now();
  const r = await db.prepare('SELECT o.olustu, o.gorulme, o.biter, o.uzun, o.dogrulandi, h.no, h.ad, h.kullanici, h.rol FROM oturum o JOIN hesap h ON h.no = o.hesap WHERE o.ozet = ? AND h.acik = 1').bind(o).first();
  if (!r || r.biter < s || r.gorulme < s - (r.uzun ? 14 * GUN : 2 * SAAT)) return null;
  if (r.gorulme < s - 5 * DK) await db.prepare('UPDATE oturum SET gorulme = ? WHERE ozet = ?').bind(s, o).run();
  return { ozet: o, uzun: !!r.uzun, dogrulandi: r.dogrulandi, hesap: { no: r.no, ad: r.ad, kullanici: r.kullanici, rol: r.rol } };
}
/** Hassas işler: son 10 dakikada şifre girilmiş olmalı */
export const taze = (o) => { if (o.dogrulandi < Date.now() - 10 * DK) throw new Hata(403, 'Devam etmek için şifrenizi yeniden yazın.', { yeniden: true }); };
export const sahip = (o) => { if (o.hesap.rol !== 'sahip') throw new Hata(403, 'Bunu yalnız site sahibi yapabilir.'); };

/* ---------- şifre ---------- */
const kAl = (k) => { if (typeof k !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(k)) throw new Hata(400, 'İstek eksik.'); return k; };
const sifreIzi = (K, no, k) => imzala(K, 'sifre', no, k);
const sifreTutuyor = async (K, h, k) => esit(await sifreIzi(K, h?.no ?? 0, k), h?.sifre ?? 'yok'.padEnd(43, '-'));
const kodAl = (k) => String(k ?? '').replace(/\D/g, '').slice(0, 6);

const anahtarGerek = async (env) => { const K = await anahtarlar(env); if (!K) throw new Hata(503, 'Sunucunun gizli anahtarı tanımlı değil. Kurulum adımlarına bakın.', { kurulum: 'anahtar' }); return K; };

/* ---------- uçlar: oturum gerektirmeyenler ---------- */
export const GIRIS = {
  /** Panel açılırken: hesap var mı, giriş yapılmış mı */
  async 'GET durum'({ db, env, oturum }) {
    const n = await db.prepare('SELECT COUNT(*) AS n FROM hesap').first('n');
    return { kurulu: n > 0, anahtar: !!(await anahtarlar(env)), hesap: oturum?.hesap ?? null };
  },

  /** Şifreyi özetlemek için tuz. Olmayan kullanıcıya da aynı görünen, değişmeyen bir tuz verilir. */
  async 'POST giris/hazirla'({ db, env, istek, girdi }) {
    await hizSiniri(env.GIRIS_SINIR, istek, 'giris');
    const K = await anahtarGerek(env), ad = kullaniciAd(girdi.kullanici), yalanci = b64(b64coz(await imzala(K, 'yalanci-tuz', ad)).slice(0, 16));
    return (await db.prepare('SELECT tuz, yineleme FROM hesap WHERE kullanici = ?').bind(ad).first()) ?? { tuz: yalanci, yineleme: YINELEME };
  },

  /** 1. adım: kullanıcı adı ve şifre */
  async 'POST giris/sifre'({ db, env, istek, girdi, sonra }) {
    await hizSiniri(env.GIRIS_SINIR, istek, 'giris');
    const K = await anahtarGerek(env), ad = kullaniciAd(girdi.kullanici), k = kAl(girdi.k);
    const h = await db.prepare('SELECT no, ad, sifre, sifre_degisti, acik FROM hesap WHERE kullanici = ?').bind(ad).first();
    // hesap olsa da olmasa da aynı sorgular yapılır: yanıt süresinden kullanıcı adı anlaşılmasın
    const cz = cerez(istek, CIHAZ), taninan = cz && (await db.prepare('SELECT 1 AS v FROM cihaz WHERE ozet = ?').bind(await ozet(`${h?.no ?? 0}:${cz}`)).first('v'));
    // tanınan aygıtın sayacı ayrıdır: başkası hocanın adıyla yanlış şifre deneyip onu kilitleyemesin
    const ip = `ip:${await imzala(K, 'ip', ipAl(istek))}`, ikinci = taninan ? [`cihaz:${await ozet(cz)}`, 'cihaz'] : [`ad:${await imzala(K, 'ad', ad)}`, 'ad'];
    await kilitBak(db, taninan ? [ikinci[0]] : [ip, ikinci[0]]);
    const dogru = await sifreTutuyor(K, h, k);
    if (!dogru || !h?.acik) {
      await yanlis(db, taninan ? [ikinci] : [[ip, 'ip'], ikinci]);
      if (h) sonra(kayitYaz(db, 'giris-yanlis', { hesap: h.no, iz: iz(istek) }).run());
      throw new Hata(401, 'Kullanıcı adı ya da şifre yanlış.');
    }
    await sifirla(db, [ikinci[0]]).run();
    return { paket: await paketle(K, 'giris-kod', { no: h.no, s: h.sifre_degisti }, 300) };
  },

  /** 2. adım: telefondaki kod ya da yedek kod */
  async 'POST giris/kod'(c) {
    const { db, env, istek, girdi } = c; await hizSiniri(env.GIRIS_SINIR, istek, 'giris');
    const K = await anahtarGerek(env), p = await paketAc(K, 'giris-kod', girdi.paket);
    const h = p && (await db.prepare('SELECT no, ad, kullanici, rol, totp, totp_son FROM hesap WHERE no = ? AND sifre_degisti = ? AND acik = 1').bind(p.no, p.s).first());
    if (!h) throw new Hata(401, 'Süre doldu. Kullanıcı adı ve şifreyle baştan başlayın.', { bastan: true });
    const say = [`kod:${h.no}`, 'kod']; await kilitBak(db, [say[0]]);
    const yedek = yedekSade(girdi.yedek ?? ''); let tamam = false, kalan;
    if (yedek) {
      tamam = (await db.prepare('UPDATE yedekkod SET kullanildi = ? WHERE ozet = ? AND hesap = ? AND kullanildi IS NULL').bind(Date.now(), await imzala(K, 'yedek', h.no, yedek), h.no).run()).meta.changes === 1;
      if (tamam) kalan = await db.prepare('SELECT COUNT(*) AS n FROM yedekkod WHERE hesap = ? AND kullanildi IS NULL').bind(h.no).first('n');
    } else {
      const g = await paketAc(K, `totp:${h.no}`, h.totp), dilim = g && (await totpBak(b64coz(g), kodAl(girdi.kod), h.totp_son));
      tamam = !!dilim && (await db.prepare('UPDATE hesap SET totp_son = ? WHERE no = ? AND totp_son < ?').bind(dilim, h.no, dilim).run()).meta.changes === 1;
    }
    if (!tamam) { await yanlis(db, [say]); await kayitYaz(db, 'kod-yanlis', { hesap: h.no, iz: iz(istek) }).run(); throw new Hata(401, yedek ? 'Bu yedek kod yanlış ya da daha önce kullanılmış.' : 'Kod yanlış ya da süresi geçmiş. Uygulamadaki yeni kodu yazın.'); }
    await oturumAc(c, h, !!girdi.kalsin);
    await db.batch([sifirla(db, [say[0]]), kayitYaz(db, yedek ? 'giris-yedek' : 'giris', { hesap: h.no, iz: iz(istek) })]);
    return { hesap: { no: h.no, ad: h.ad, kullanici: h.kullanici, rol: h.rol }, ...(kalan === undefined ? {} : { yedekKalan: kalan }) };
  },

  /** Kurulum, davet ya da sıfırlama bağlantısı açıldı */
  async 'POST kurulum/basla'({ db, env, istek, girdi }) {
    await hizSiniri(env.GIRIS_SINIR, istek, 'giris');
    const K = await anahtarGerek(env), d = await davetBul(db, env, K, istek, girdi.kod), gizli = rastgele(20), tuz = b64(rastgele(16));
    const h = d.hesap && (await db.prepare('SELECT ad, kullanici FROM hesap WHERE no = ?').bind(d.hesap).first());
    return { tur: d.tur, ad: h?.ad ?? d.ad, kullanici: h?.kullanici ?? '', tuz, yineleme: YINELEME, gizli: b32(gizli), paket: await paketle(K, 'kurulum', { d: d.ozet, tuz, g: b64(gizli) }, 1800) };
  },

  /** Kullanıcı adı ve şifre belirlendi, telefondaki uygulamanın ilk kodu geldi: hesap açılır */
  async 'POST kurulum/bitir'(c) {
    const { db, env, istek, girdi } = c; await hizSiniri(env.GIRIS_SINIR, istek, 'giris');
    const K = await anahtarGerek(env), p = await paketAc(K, 'kurulum', girdi.paket), d = await davetBul(db, env, K, istek, girdi.kod);
    if (!p || p.d !== d.ozet) throw new Hata(400, 'Süre doldu. Bağlantıyı yeniden açın.', { bastan: true });
    const eski = d.hesap && (await db.prepare('SELECT no, ad, kullanici, rol FROM hesap WHERE no = ?').bind(d.hesap).first());
    const kullanici = eski ? eski.kullanici : kullaniciAd(girdi.kullanici), ad = eski ? eski.ad : String(girdi.ad ?? '').replace(/\s+/g, ' ').trim().slice(0, 80), k = kAl(girdi.k);
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(kullanici)) throw new Hata(400, 'Kullanıcı adı en az 3 karakter olmalı; harf, rakam, nokta ve tire kullanabilirsiniz.', { alan: 'kullanici' });
    if (ad.length < 2) throw new Hata(400, 'Adınızı yazın.', { alan: 'ad' });
    const gizli = b64coz(p.g), dilim = await totpBak(gizli, kodAl(girdi.totp)); if (!dilim) throw new Hata(400, 'Kod tutmadı. Uygulamada görünen son 6 haneyi yazın; telefonun saati otomatik olmalı.', { alan: 'totp' });
    let hedef = eski ?? (await db.prepare('SELECT no, ad, kullanici, rol FROM hesap WHERE kullanici = ?').bind(kullanici).first());
    if (hedef && !eski && d.tur !== 'kurulum') throw new Hata(409, 'Bu kullanıcı adı alınmış, başka bir ad yazın.', { alan: 'kullanici' });
    if (!(await davetKullan(db, d))) throw new Hata(410, 'Bu bağlantı daha önce kullanılmış.');
    const s = Date.now();
    if (!hedef) hedef = await db.prepare("INSERT INTO hesap (kullanici, ad, rol, tuz, yineleme, sifre, totp, olustu, sifre_degisti, acik) VALUES (?, ?, ?, ?, ?, '-', '-', ?, ?, 0) RETURNING no, ad, kullanici, rol").bind(kullanici, ad, d.rol, p.tuz, YINELEME, s, s).first();
    const { kodlar, islem } = await yedekUret(db, K, hedef.no);
    await db.batch([
      db.prepare("UPDATE hesap SET tuz = ?, yineleme = ?, sifre = ?, totp = ?, totp_son = ?, sifre_degisti = ?, acik = 1, rol = CASE WHEN ? = 1 THEN 'sahip' ELSE rol END WHERE no = ?").bind(p.tuz, YINELEME, await sifreIzi(K, hedef.no, k), await paketle(K, `totp:${hedef.no}`, p.g), dilim, s, d.tur === 'kurulum' ? 1 : 0, hedef.no),
      db.prepare('DELETE FROM oturum WHERE hesap = ?').bind(hedef.no), db.prepare('DELETE FROM cihaz WHERE hesap = ?').bind(hedef.no), ...islem,
      kayitYaz(db, eski || d.tur === 'sifirla' ? 'hesap-sifirlandi' : 'hesap-acildi', { hesap: hedef.no, iz: iz(istek) }),
    ]);
    await oturumAc(c, hedef, false);
    return { hesap: { no: hedef.no, ad: hedef.ad, kullanici: hedef.kullanici, rol: d.tur === 'kurulum' ? 'sahip' : hedef.rol }, kodlar };
  },
};

/** Koda karşılık gelen kurulum ya da davet. Yanlış kodlar IP'ye yazılır. */
async function davetBul(db, env, K, istek, kod) {
  const ip = `ip:${await imzala(K, 'ip', ipAl(istek))}`; await kilitBak(db, [ip]);
  if (typeof kod === 'string' && kod.length >= 20 && kod.length <= 200) {
    const o = await ozet(kod);
    if (typeof env.KURULUM_KODU === 'string' && env.KURULUM_KODU.length >= 20 && esit(o, await ozet(env.KURULUM_KODU))) {
      if (await db.prepare('SELECT 1 AS v FROM ayar WHERE ad = ?').bind(`kurulum:${o}`).first('v')) throw new Hata(410, 'Bu kurulum bağlantısı daha önce kullanılmış. Hesabınız açıldıysa giriş yapın.', { giris: true });
      return { tur: 'kurulum', ad: '', rol: 'sahip', ozet: o, env: true };
    }
    const d = await db.prepare('SELECT ozet, tur, hesap, ad, rol, biter, kullanildi FROM davet WHERE ozet = ?').bind(o).first();
    if (d && !d.kullanildi && d.biter > Date.now()) return d;
    if (d) throw new Hata(410, 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Yenisini isteyin.');
  }
  await yanlis(db, [[ip, 'ip']]);
  throw new Hata(404, 'Bağlantı geçerli değil. Eksik kopyalanmış olabilir.');
}
const davetKullan = async (db, d) => (d.env ? await db.prepare('INSERT OR IGNORE INTO ayar (ad, deger) VALUES (?, ?)').bind(`kurulum:${d.ozet}`, String(Date.now())).run() : await db.prepare('UPDATE davet SET kullanildi = ? WHERE ozet = ? AND kullanildi IS NULL').bind(Date.now(), d.ozet).run()).meta.changes === 1;
async function yedekUret(db, K, no) {
  const kodlar = Array.from({ length: 10 }, yedekKod), O = await Promise.all(kodlar.map((k) => imzala(K, 'yedek', no, yedekSade(k))));
  return { kodlar, islem: [db.prepare('DELETE FROM yedekkod WHERE hesap = ?').bind(no), db.prepare(`INSERT INTO yedekkod (ozet, hesap) VALUES ${O.map(() => '(?, ?)').join(', ')}`).bind(...O.flatMap((o) => [o, no]))] };
}

/* ---------- uçlar: oturum gerektirenler ---------- */
export const HESAP = {
  async 'POST cikis'(c) {
    await c.db.prepare('DELETE FROM oturum WHERE ozet = ?').bind(c.oturum.ozet).run();
    c.cerezler.push(cerezYaz(OTURUM, '', 0), 'taze=; Path=/; Secure; SameSite=Lax; Max-Age=0'); return {};
  },

  /** Hassas bir işten önce şifre yeniden sorulur */
  async 'POST dogrula'({ db, env, oturum, girdi, istek }) {
    const K = await anahtarGerek(env), h = await db.prepare('SELECT no, sifre FROM hesap WHERE no = ?').bind(oturum.hesap.no).first(), say = [`cihaz:${oturum.ozet}`, 'cihaz'];
    await kilitBak(db, [say[0]]);
    if (!(await sifreTutuyor(K, h, kAl(girdi.k)))) { await yanlis(db, [say]); await kayitYaz(db, 'giris-yanlis', { hesap: h.no, iz: iz(istek) }).run(); throw new Hata(401, 'Şifre yanlış.'); }
    await db.batch([sifirla(db, [say[0]]), db.prepare('UPDATE oturum SET dogrulandi = ? WHERE ozet = ?').bind(Date.now(), oturum.ozet)]);
    return {};
  },

  async 'GET guvenlik'({ db, oturum }) {
    const s = Date.now(), ben = oturum.hesap.no, S = oturum.hesap.rol === 'sahip';
    const [o, y, k, h, d] = await db.batch([
      db.prepare('SELECT ozet, olustu, gorulme, uzun, aygit, yer FROM oturum WHERE hesap = ? AND biter > ? AND gorulme > ? - CASE WHEN uzun = 1 THEN 1209600000 ELSE 7200000 END ORDER BY gorulme DESC').bind(ben, s, s),
      db.prepare('SELECT COUNT(*) AS n FROM yedekkod WHERE hesap = ? AND kullanildi IS NULL').bind(ben),
      S ? db.prepare('SELECT k.zaman, k.olay, k.ayrinti, k.aygit, k.yer, h.ad FROM kayit k LEFT JOIN hesap h ON h.no = k.hesap ORDER BY k.no DESC LIMIT 60') : db.prepare('SELECT k.zaman, k.olay, k.ayrinti, k.aygit, k.yer, h.ad FROM kayit k LEFT JOIN hesap h ON h.no = k.hesap WHERE k.hesap = ? ORDER BY k.no DESC LIMIT 60').bind(ben),
      db.prepare('SELECT no, ad, kullanici, rol, acik, son_giris FROM hesap WHERE ? = 1 OR no = ? ORDER BY no').bind(S ? 1 : 0, ben),
      db.prepare('SELECT ozet, tur, ad, rol, biter FROM davet WHERE ? = 1 AND kullanildi IS NULL AND biter > ? ORDER BY biter DESC').bind(S ? 1 : 0, s),
    ]);
    // oturum ve davetin tam özeti dışarı verilmez, kısa bir işareti yeter
    return { oturumlar: o.results.map((x) => ({ ...x, ozet: x.ozet.slice(0, 16), bu: x.ozet === oturum.ozet })), yedekKalan: y.results[0].n, kayit: k.results, hesaplar: h.results, davetler: d.results.map((x) => ({ ...x, ozet: x.ozet.slice(0, 16) })) };
  },

  async 'POST oturum/kapat'({ db, oturum, girdi, istek }) {
    const no = oturum.hesap.no;
    const r = girdi.hepsi ? await db.prepare('DELETE FROM oturum WHERE hesap = ? AND ozet <> ?').bind(no, oturum.ozet).run() : await db.prepare('DELETE FROM oturum WHERE hesap = ? AND substr(ozet, 1, 16) = ?').bind(no, String(girdi.ozet)).run();
    if (r.meta.changes) await kayitYaz(db, 'oturum-kapatildi', { hesap: no, ayrinti: `${r.meta.changes} oturum`, iz: iz(istek) }).run();
    return { kapanan: r.meta.changes };
  },

  /** Şifre değiştirme: yeni tuz sunucudan gelir */
  async 'POST sifre/hazirla'({ env, oturum }) { taze(oturum); const tuz = b64(rastgele(16)); return { tuz, yineleme: YINELEME, paket: await paketle(await anahtarGerek(env), 'sifre', { no: oturum.hesap.no, tuz }, 900) }; },
  async 'POST sifre'({ db, env, oturum, girdi, istek }) {
    taze(oturum); const K = await anahtarGerek(env), p = await paketAc(K, 'sifre', girdi.paket), no = oturum.hesap.no; if (p?.no !== no) throw new Hata(400, 'Süre doldu, yeniden deneyin.');
    await db.batch([
      db.prepare('UPDATE hesap SET tuz = ?, yineleme = ?, sifre = ?, sifre_degisti = ? WHERE no = ?').bind(p.tuz, YINELEME, await sifreIzi(K, no, kAl(girdi.k)), Date.now(), no),
      db.prepare('DELETE FROM oturum WHERE hesap = ? AND ozet <> ?').bind(no, oturum.ozet), kayitYaz(db, 'sifre-degisti', { hesap: no, iz: iz(istek) }),
    ]);
    return {};
  },

  /** Yeni telefon: iki adımlı giriş yeniden kurulur */
  async 'POST totp/basla'({ env, oturum }) { taze(oturum); const g = rastgele(20); return { gizli: b32(g), kullanici: oturum.hesap.kullanici, paket: await paketle(await anahtarGerek(env), 'totp-yeni', { no: oturum.hesap.no, g: b64(g) }, 900) }; },
  async 'POST totp/bitir'({ db, env, oturum, girdi, istek }) {
    taze(oturum); const K = await anahtarGerek(env), p = await paketAc(K, 'totp-yeni', girdi.paket), no = oturum.hesap.no; if (p?.no !== no) throw new Hata(400, 'Süre doldu, yeniden deneyin.');
    const dilim = await totpBak(b64coz(p.g), kodAl(girdi.totp)); if (!dilim) throw new Hata(400, 'Kod tutmadı. Uygulamada görünen son 6 haneyi yazın.', { alan: 'totp' });
    await db.batch([db.prepare('UPDATE hesap SET totp = ?, totp_son = ? WHERE no = ?').bind(await paketle(K, `totp:${no}`, p.g), dilim, no), kayitYaz(db, 'telefon-degisti', { hesap: no, iz: iz(istek) })]);
    return {};
  },
  async 'POST yedekkod'({ db, env, oturum, istek }) {
    taze(oturum); const { kodlar, islem } = await yedekUret(db, await anahtarGerek(env), oturum.hesap.no);
    await db.batch([...islem, kayitYaz(db, 'yedek-kod-yenilendi', { hesap: oturum.hesap.no, iz: iz(istek) })]); return { kodlar };
  },

  /** Yeni kişi ya da şifresini unutan kişi için tek kullanımlık bağlantı */
  async 'POST davet'({ db, oturum, girdi, istek, url }) {
    sahip(oturum); taze(oturum);
    const h = girdi.hesap ? await db.prepare('SELECT no, ad, rol FROM hesap WHERE no = ?').bind(+girdi.hesap).first() : null; if (girdi.hesap && !h) throw new Hata(404, 'Bu hesap artık yok.');
    const ad = h ? h.ad : String(girdi.ad ?? '').replace(/\s+/g, ' ').trim().slice(0, 80); if (ad.length < 2) throw new Hata(400, 'Kişinin adını yazın.', { alan: 'ad' });
    const kod = b64(rastgele(24)), rol = h ? h.rol : girdi.rol === 'sahip' ? 'sahip' : 'yazar';
    await db.batch([db.prepare('INSERT INTO davet (ozet, tur, hesap, ad, rol, biter, eden) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(await ozet(kod), h ? 'sifirla' : 'davet', h?.no ?? null, ad, rol, Date.now() + 3 * GUN, oturum.hesap.no), kayitYaz(db, h ? 'sifirlama-baglantisi' : 'davet', { hesap: oturum.hesap.no, ayrinti: ad, iz: iz(istek) })]);
    return { adres: `${url.origin}/yonetim/kurulum#${kod}`, ad };
  },
  async 'POST davet/sil'({ db, oturum, girdi }) { sahip(oturum); await db.prepare('DELETE FROM davet WHERE substr(ozet, 1, 16) = ?').bind(String(girdi.ozet)).run(); return {}; },

  /** Hesabı kapatma, açma, yetki */
  async 'POST hesap'({ db, oturum, girdi, istek }) {
    sahip(oturum); taze(oturum); const no = +girdi.no, h = await db.prepare('SELECT no, ad, rol, acik FROM hesap WHERE no = ?').bind(no).first(); if (!h) throw new Hata(404, 'Bu hesap artık yok.');
    const acik = girdi.acik === undefined ? h.acik : girdi.acik ? 1 : 0, rol = girdi.rol === undefined ? h.rol : girdi.rol === 'sahip' ? 'sahip' : 'yazar';
    if (no === oturum.hesap.no && (!acik || rol !== 'sahip')) throw new Hata(400, 'Kendi hesabınızı kapatamaz, kendi yetkinizi alamazsınız.');
    await db.batch([db.prepare('UPDATE hesap SET acik = ?, rol = ? WHERE no = ?').bind(acik, rol, no), ...(acik ? [] : [db.prepare('DELETE FROM oturum WHERE hesap = ?').bind(no)]), kayitYaz(db, acik === h.acik ? 'yetki-degisti' : acik ? 'hesap-acildi-yeniden' : 'hesap-kapatildi', { hesap: oturum.hesap.no, ayrinti: h.ad, iz: iz(istek) })]);
    return {};
  },
};
