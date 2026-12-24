// Veri tabanı (Cloudflare D1). Tablolar ilk istekte kendiliğinden kurulur ve 108 yazının künyesi eklenir.
import { YAZILAR } from '../veri/yazilar.mjs';

const SEMA_NO = '1';
const SEMA = [
  'CREATE TABLE IF NOT EXISTS ayar (ad TEXT PRIMARY KEY, deger TEXT NOT NULL) WITHOUT ROWID',
  `CREATE TABLE IF NOT EXISTS icerik (
    no INTEGER PRIMARY KEY AUTOINCREMENT, tur TEXT NOT NULL CHECK (tur IN ('yazi', 'haber')), kisa TEXT NOT NULL,
    baslik TEXT NOT NULL DEFAULT '', ozet TEXT NOT NULL DEFAULT '', govde TEXT NOT NULL DEFAULT '', gorsel TEXT NOT NULL DEFAULT '',
    konu TEXT NOT NULL DEFAULT '', tarih TEXT NOT NULL, durum TEXT NOT NULL CHECK (durum IN ('taslak', 'yayin', 'cop')),
    bekleyen TEXT, surum INTEGER NOT NULL DEFAULT 1, eski_no INTEGER, olustu INTEGER NOT NULL, degisti INTEGER NOT NULL, degistiren INTEGER,
    UNIQUE (tur, kisa))`,
  'CREATE INDEX IF NOT EXISTS icerik_liste ON icerik (durum, tarih)',
  'CREATE TABLE IF NOT EXISTS belge (ad TEXT PRIMARY KEY, deger TEXT NOT NULL, surum INTEGER NOT NULL, degisti INTEGER NOT NULL, degistiren INTEGER) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS gecmis (no INTEGER PRIMARY KEY AUTOINCREMENT, nerede TEXT NOT NULL, deger TEXT NOT NULL, zaman INTEGER NOT NULL, kim INTEGER)',
  'CREATE INDEX IF NOT EXISTS gecmis_nerede ON gecmis (nerede, no)',
  "CREATE TABLE IF NOT EXISTS mesaj (no INTEGER PRIMARY KEY AUTOINCREMENT, tur TEXT NOT NULL, ad TEXT NOT NULL, eposta TEXT NOT NULL, metin TEXT NOT NULL, uni TEXT NOT NULL DEFAULT '', kulup TEXT NOT NULL DEFAULT '', durum TEXT NOT NULL DEFAULT 'yeni', zaman INTEGER NOT NULL)",
  'CREATE INDEX IF NOT EXISTS mesaj_durum ON mesaj (durum, zaman)',
  'CREATE TABLE IF NOT EXISTS yorum (no INTEGER PRIMARY KEY, yazi TEXT NOT NULL, ust INTEGER NOT NULL DEFAULT 0, ad TEXT NOT NULL, tarih TEXT NOT NULL, metin TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS yorum_yazi ON yorum (yazi, no)',
  "CREATE TABLE IF NOT EXISTS medya (anahtar TEXT PRIMARY KEY, uzanti TEXT NOT NULL, ad TEXT NOT NULL DEFAULT '', en INTEGER, boy INTEGER, boyut INTEGER NOT NULL, kaynak TEXT UNIQUE, zaman INTEGER NOT NULL, kim INTEGER) WITHOUT ROWID",
  'CREATE TABLE IF NOT EXISTS yonlendirme (eski TEXT PRIMARY KEY, yeni TEXT NOT NULL) WITHOUT ROWID',
  `CREATE TABLE IF NOT EXISTS hesap (
    no INTEGER PRIMARY KEY AUTOINCREMENT, kullanici TEXT NOT NULL UNIQUE, ad TEXT NOT NULL, rol TEXT NOT NULL CHECK (rol IN ('sahip', 'yazar')),
    tuz TEXT NOT NULL, yineleme INTEGER NOT NULL, sifre TEXT NOT NULL, totp TEXT NOT NULL, totp_son INTEGER NOT NULL DEFAULT 0,
    acik INTEGER NOT NULL DEFAULT 1, olustu INTEGER NOT NULL, sifre_degisti INTEGER NOT NULL, son_giris INTEGER)`,
  'CREATE TABLE IF NOT EXISTS yedekkod (ozet TEXT PRIMARY KEY, hesap INTEGER NOT NULL, kullanildi INTEGER) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS yedekkod_hesap ON yedekkod (hesap)',
  "CREATE TABLE IF NOT EXISTS oturum (ozet TEXT PRIMARY KEY, hesap INTEGER NOT NULL, olustu INTEGER NOT NULL, gorulme INTEGER NOT NULL, biter INTEGER NOT NULL, uzun INTEGER NOT NULL, dogrulandi INTEGER NOT NULL, aygit TEXT NOT NULL DEFAULT '', yer TEXT NOT NULL DEFAULT '') WITHOUT ROWID",
  'CREATE INDEX IF NOT EXISTS oturum_hesap ON oturum (hesap)',
  'CREATE TABLE IF NOT EXISTS cihaz (ozet TEXT PRIMARY KEY, hesap INTEGER NOT NULL, gorulme INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS deneme (anahtar TEXT PRIMARY KEY, sayi INTEGER NOT NULL, son INTEGER NOT NULL, kilit INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS davet (ozet TEXT PRIMARY KEY, tur TEXT NOT NULL, hesap INTEGER, ad TEXT NOT NULL, rol TEXT NOT NULL, biter INTEGER NOT NULL, kullanildi INTEGER, eden INTEGER) WITHOUT ROWID',
  "CREATE TABLE IF NOT EXISTS kayit (no INTEGER PRIMARY KEY AUTOINCREMENT, zaman INTEGER NOT NULL, hesap INTEGER, olay TEXT NOT NULL, ayrinti TEXT NOT NULL DEFAULT '', aygit TEXT NOT NULL DEFAULT '', yer TEXT NOT NULL DEFAULT '')",
];

async function kur(db) {
  try { if ((await db.prepare("SELECT deger FROM ayar WHERE ad = 'sema'").first('deger')) === SEMA_NO) return db; } catch (h) { if (!/no such table/i.test(h.message)) throw h; }
  const simdi = Date.now(), ekle = [], Y = [...YAZILAR].reverse(); // en eski önce: aynı günün yazılarında sıra korunur
  for (let i = 0; i < Y.length; i += 14) {
    const L = Y.slice(i, i + 14);
    ekle.push(db.prepare(`INSERT OR IGNORE INTO icerik (tur, kisa, baslik, konu, tarih, durum, olustu, degisti) VALUES ${L.map(() => "('yazi', ?, ?, ?, ?, 'yayin', ?, ?)").join(', ')}`).bind(...L.flatMap(([b, s, k, t]) => [s, b, k, t, simdi, simdi])));
  }
  await db.batch([...SEMA.map((s) => db.prepare(s)), ...ekle, db.prepare("INSERT OR IGNORE INTO ayar (ad, deger) VALUES ('surum', '1')"), db.prepare("INSERT OR REPLACE INTO ayar (ad, deger) VALUES ('sema', ?)").bind(SEMA_NO)]);
  return db;
}
let hazir;
/** Tabloları hazır veri tabanı */
export const vt = (env) => { if (!env.DB) throw new Error('DB bağlı değil'); return (hazir ??= kur(env.DB).catch((h) => { hazir = null; throw h; })).then(() => env.DB); };

/** Yayındaki içerik değişince artar; sayfaların önbelleği buna bakar */
export const surumArtir = (db) => db.prepare("UPDATE ayar SET deger = CAST(deger AS INTEGER) + 1 WHERE ad = 'surum'");

/** Güvenlik ve içerik olayları */
export const kayitYaz = (db, olay, { hesap = null, ayrinti = '', iz = {} } = {}) => db.prepare('INSERT INTO kayit (zaman, hesap, olay, ayrinti, aygit, yer) VALUES (?, ?, ?, ?, ?, ?)').bind(Date.now(), hesap, olay, String(ayrinti).slice(0, 200), iz.aygit || '', iz.yer || '');

const GUN = 864e5;
/** Her gece: süresi dolmuş oturumlar, davetler, sayaçlar, bir yılı geçmiş mesajlar ve 90 gündür çöpte duran içerik silinir */
export async function geceTemizligi(db) {
  const s = Date.now();
  await db.batch([
    db.prepare('DELETE FROM oturum WHERE biter < ?').bind(s),
    db.prepare('DELETE FROM davet WHERE biter < ?').bind(s - 7 * GUN),
    db.prepare('DELETE FROM deneme WHERE son < ? AND kilit < ?').bind(s - 2 * GUN, s),
    db.prepare('DELETE FROM cihaz WHERE gorulme < ?').bind(s - 400 * GUN),
    db.prepare('DELETE FROM mesaj WHERE zaman < ?').bind(s - 365 * GUN),
    db.prepare("DELETE FROM mesaj WHERE durum = 'cop' AND zaman < ?").bind(s - 30 * GUN),
    db.prepare("DELETE FROM icerik WHERE durum = 'cop' AND degisti < ?").bind(s - 90 * GUN),
    db.prepare('DELETE FROM kayit WHERE zaman < ?').bind(s - 365 * GUN),
    db.prepare('DELETE FROM gecmis WHERE no IN (SELECT no FROM (SELECT no, ROW_NUMBER() OVER (PARTITION BY nerede ORDER BY no DESC) AS sira FROM gecmis) WHERE sira > 25)'),
  ]);
}
