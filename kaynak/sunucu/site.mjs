// Ziyaretçinin gördüğü sayfalar
import { baglam } from '../baglam.mjs';
import { kabuk } from '../sayfalar/_kabuk.mjs';
import { yaziSayfasi, haberSayfasi } from '../sayfalar/_yazi.mjs';
import bulunamadi from '../sayfalar/404.mjs';
import { KONULAR } from '../veri/konu.mjs';
import { kacir, sade } from '../js/parca/metin.js';
import { govdeHtml, govdeYazilari, ozetCikar, ilkGorsel, ilkResim, duz } from '../govde.mjs';
import { metinRengi } from '../gorunum.mjs';
import { VARSAYILAN } from '../baglam.mjs';
import { vt } from './db.mjs';
import { BELGE, belgeAc } from './belgeler.mjs';
import { SAYFA, ESKI_SAYFA } from './adresler.mjs';
import { govdeOku, mime, RESIM } from './icerik.mjs';
import { BELGE_TUR } from '../dosya.mjs';
import { cerez } from './oturum.mjs';
import { YAPI, DOSYA, BETIK } from './surum.gen.mjs';

export const RESMI = 'www.emreipekci.com';
const surum = (y) => DOSYA[y] || y;

/** Sayfanın güvenlik kuralı. ata: sayfayı içinde gösterebilecek yer, cerceve: sayfanın içinde açılabilecek ek site (yalnız gemi haritasında MarineTraffic) */
const kural = (ata, cerceve = '') => `default-src 'none'; script-src 'self' ${BETIK.map((b) => `'${b}'`).join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com${cerceve ? ` ${cerceve}` : ''}; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors ${ata}; object-src 'none'`;
const GUVENLI = {
  'content-security-policy': kural("'none'"),
  'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin', 'cross-origin-opener-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'strict-transport-security': 'max-age=31536000',
};
/** Görünüm bölümündeki önizleme, yönetim sayfasının içinde açılır; başka bir site yine gösteremez */
export const BAK_BASLIK = { 'content-security-policy': kural("'self'"), 'x-frame-options': 'SAMEORIGIN', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
export const html = (govde, durum = 200, ek = {}) => new Response(govde, { status: durum, headers: { 'content-type': 'text/html; charset=utf-8', ...GUVENLI, ...ek } });

/* Yayındaki içeriğin listesi: bellekte tutulur, içerik sürümü değişince yenilenir */
let bellek = { surum: null, zaman: 0, v: null };
async function icerikAl(db, hemen) {
  if (!hemen && bellek.v && Date.now() - bellek.zaman < 5000) return bellek;
  const s = await db.prepare("SELECT deger FROM ayar WHERE ad = 'surum'").first('deger');
  if (bellek.v && bellek.surum === s) { bellek.zaman = Date.now(); return bellek; }
  const [L, B, H, M] = await db.batch([
    db.prepare("SELECT tur, kisa, baslik, ozet, gorsel, konu, tarih, govde <> '' AS metin FROM icerik WHERE durum = 'yayin' ORDER BY tarih DESC, no DESC"),
    db.prepare('SELECT ad, deger FROM belge'),
    db.prepare("SELECT kisa, govde FROM icerik WHERE tur = 'haber' AND durum = 'yayin' AND govde <> '' AND (ozet = '' OR gorsel = '') ORDER BY tarih DESC, no DESC LIMIT 40"),
    db.prepare("SELECT i.kisa, m.en, m.boy FROM icerik i JOIN medya m ON m.anahtar = substr(i.gorsel, 8, instr(i.gorsel, '.') - 8) WHERE i.tur = 'haber' AND i.durum = 'yayin' AND i.gorsel <> ''"), // kapakların ölçüsü: dik ve küçük resimler kırpılmadan gösterilir
  ]);
  const metinden = new Map(H.results.map((r) => { const g = JSON.parse(r.govde); return [r.kisa, { ozet: ozetCikar(g), resim: ilkResim(g) }]; })), olcu = new Map(M.results.map((r) => [r.kisa, r])); // özeti ya da kapağı seçilmemiş haberler
  const haber = ({ kisa, baslik, ozet, tarih, gorsel }) => { const m = metinden.get(kisa), o = gorsel ? olcu.get(kisa) : m?.resim; return { kisa, baslik, ozet: ozet || m?.ozet || '', tarih, gorsel: gorsel || m?.resim?.src || '', en: o?.en || 0, boy: o?.boy || 0 }; };
  const belge = Object.fromEntries(Object.entries(BELGE).map(([k, b]) => [k, b.varsayilan])); for (const b of B.results) if (belge[b.ad]) belge[b.ad] = belgeAc(b.ad, b.deger);
  bellek = { surum: s, zaman: Date.now(), v: {
    yazilar: L.results.filter((r) => r.tur === 'yazi').map((r) => [r.baslik, r.kisa, r.konu || 'G', r.tarih, !!r.metin]),
    haberler: L.results.filter((r) => r.tur === 'haber').map(haber),
    sozluk: belge.sozluk.terimler, hoca: belge.ozgecmis, metin: belge.metinler, gorunum: belge.gorunum, ayar: { ...belge.ayarlar, sozlukOnayli: belge.sozluk.onayli },
  } };
  return bellek;
}
/** Yayındaki içeriğin sürüm numarası; bellekteki yeni sayılıyorsa veri tabanına sorulmaz */
async function surumOku(env) {
  if (bellek.v && Date.now() - bellek.zaman < 5000) return bellek.surum;
  const s = await (await vt(env)).prepare("SELECT deger FROM ayar WHERE ad = 'surum'").first('deger'); if (bellek.v && bellek.surum === s) bellek.zaman = Date.now(); return s;
}
/** İstek için şablon içeriği. Veri tabanı yanıt vermezse site varsayılan içerikle ayakta kalır. */
export async function icerik(env, istek, url) {
  let b; try { b = await icerikAl(await vt(env), cerez(istek, 'taze') === '1'); } catch (h) { console.error('içerik okunamadı', h.message); b = { surum: 'v', v: VARSAYILAN }; }
  const resmi = url.hostname === RESMI;
  return baglam({ ...b.v, canli: { surum: b.surum, resmi, kok: url.origin } });
}

const yonlen = (u, d = 301) => new Response(null, { status: d, headers: { location: u, 'cache-control': d === 301 ? 'public, max-age=3600' : 'no-store' } });
const ONBELLEK = { 'cache-control': 'public, max-age=0, must-revalidate' };

/** Yazı ya da haber satırından sayfa */
export async function tekSayfa(db, v, r, onizleme = false) {
  const g = govdeOku(r.govde), y = { baslik: r.baslik || 'Başlıksız', kisa: r.kisa, tarih: r.tarih, html: g ? govdeHtml(g, metinRengi(v.gorunum)) : '', ozet: r.ozet || (g ? ozetCikar(g) : ''), gorsel: r.gorsel || (g ? ilkGorsel(g) : ''), onizleme }, tipler = g ? govdeYazilari(g) : [];
  if (r.tur === 'haber') { // elle yazılan özet haberin başında da durur; metnin başında zaten geçiyorsa iki kez yazılmaz
    const sik = (x) => sade(x).replace(/[^a-z0-9]+/g, ''), giris = r.ozet && !sik(g ? duz(g).slice(0, 900) : '').includes(sik(r.ozet).slice(0, 60)) ? r.ozet : '';
    return { ...haberSayfasi(v, { ...y, gorsel: r.gorsel, giris }), tipler };
  }
  const konu = [...(r.konu || 'G')], sira = v.yazilar.findIndex((x) => x[1] === r.kisa), k = (x) => x && { adres: v.adres(x[1]), baslik: x[0], konu: x[2][0] };
  const benzer = v.yazilar.filter((x) => x[1] !== r.kisa && x[2].includes(konu[0])).sort((a, b) => Math.abs(Date.parse(a[3]) - Date.parse(r.tarih)) - Math.abs(Date.parse(b[3]) - Date.parse(r.tarih))).slice(0, 10);
  const yorum = v.ayar.yorumlar !== false && !onizleme ? (await db.prepare('SELECT no, ust, ad, tarih, metin FROM yorum WHERE yazi = ? ORDER BY no LIMIT 400').bind(r.kisa).all()).results : [];
  return { ...yaziSayfasi(v, { ...y, konu, benzer, yorum, onceki: sira >= 0 ? k(v.yazilar[sira + 1]) : null, sonraki: sira > 0 ? k(v.yazilar[sira - 1]) : null }), tipler };
}

/** Ziyaretçi isteği */
export async function site(istek, env, ctx, url) {
  if (istek.method !== 'GET' && istek.method !== 'HEAD') return new Response('Desteklenmiyor', { status: 405, headers: { allow: 'GET, HEAD' } });
  if (url.hostname === 'emreipekci.com' || (url.hostname === RESMI && url.protocol === 'http:' && !env.ESKI_SITE)) { url.hostname = RESMI; url.protocol = 'https:'; return yonlen(url.href); }
  let yol; try { yol = decodeURIComponent(url.pathname); } catch { return new Response('Adres okunamadı', { status: 400 }); }
  const m = yol.match(/^\/(medya|dosya)\/([a-z0-9]{16,64})(?:\/([a-z0-9-]{1,100}))?\.([a-z]{3,4})$/), y0 = m && (await (m[1] === 'medya' ? resim : belge)(env, ctx, istek, m)); if (y0) return y0;
  if (/^\/(wp-admin|wp-login|wp-includes|xmlrpc|\.|cgi-bin|vendor|phpmyadmin)/i.test(yol) || /\.(php|asp|aspx|jsp|env|sql|bak)$/i.test(yol)) return new Response('Yok', { status: 404, headers: { 'cache-control': 'public, max-age=86400' } });
  if (yol.startsWith('/varlik/')) return new Response('Yok', { status: 404 });
  if (yol === '/favicon.ico') return yonlen('/varlik/gorsel/simge-180.png');

  // Çizilmiş sayfalar Cloudflare'in önbelleğinde durur. Anahtarda içerik sürümü olduğu için yayınlanan değişiklik beklemeden görünür. Yönetim sayfasına girmiş kişi önbellekten okumaz.
  const depo = globalThis.caches?.default, sayfa = istek.method === 'GET' && cerez(istek, 'taze') !== '1' && !/[?&](p|page_id)=\d/.test(url.search) && (SAYFA[yol] || /^\/(haber\/)?[a-z0-9-]{1,220}\/$/.test(yol));
  const anahtar = (s) => new Request(new URL(`/varlik/_sayfa/${YAPI}-${s}${yol}`, url));
  if (depo && sayfa) {
    const s = await surumOku(env).catch(() => null), r = s && (await depo.match(anahtar(s)).catch(() => null));
    if (r) { const b = new Headers(r.headers), e = b.get('etag'); b.set('cache-control', ONBELLEK['cache-control']); b.delete('age'); b.delete('cf-cache-status'); return istek.headers.get('if-none-match') === e ? new Response(null, { status: 304, headers: b }) : new Response(r.body, { headers: b }); }
  }
  const sakla = (r, s) => { if (depo && sayfa) { const k = new Response(r.clone().body, r); k.headers.set('cache-control', 'public, max-age=86400'); ctx.waitUntil(depo.put(anahtar(s), k).catch(() => {})); } return r; };

  const v = await icerik(env, istek, url), resmi = v.canli.resmi, robot = resmi ? {} : { 'x-robots-tag': 'noindex' };
  if (yol === '/robots.txt') return new Response(resmi ? `User-agent: *\nAllow: /\n\nSitemap: ${url.origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const iz = `W/"${YAPI}-${v.canli.surum}"`, baslik = { ...ONBELLEK, etag: iz, ...robot }, ayni = istek.headers.get('if-none-match') === iz;
  const json = (g, tip) => (ayni ? new Response(null, { status: 304, headers: baslik }) : new Response(g(), { headers: { 'content-type': `${tip}; charset=utf-8`, 'x-content-type-options': 'nosniff', ...baslik } }));
  if (yol === '/arama.json') return json(() => JSON.stringify({ yazilar: v.yazilar.map(([b, s, k, t]) => [b, v.adres(s), k, t]), haberler: v.haberler.map((h) => [h.baslik, `/haber/${h.kisa}/`, '', h.tarih]), sozluk: v.sozluk.map(([t, a, an]) => [t, a, an]) }), 'application/json');
  if (yol === '/sitemap.xml') return json(() => siteHaritasi(v, url.origin), 'application/xml');
  if (yol === '/rss.xml') return json(() => rss(v, url.origin), 'application/rss+xml');

  if (yol === '/' && /[?&](p|page_id)=\d/.test(url.search)) { const y = await yeniAdres(env, v, yol, url); if (y) return yonlen(y); }
  if (SAYFA[yol]) { if (ayni) return new Response(null, { status: 304, headers: baslik }); const s = SAYFA[yol](v); return sakla(html(kabuk(s, v, { surum }), 200, s.cerceve ? { ...baslik, 'content-security-policy': kural("'none'", s.cerceve) } : baslik), v.canli.surum); }
  if (yol === '/' || yol === '') return yonlen('/');

  // yazılar ve haberler
  const t = yol.match(/^\/(haber\/)?([a-z0-9-]{1,220})\/$/);
  if (t) {
    const tur = t[1] ? 'haber' : 'yazi', var_ = tur === 'yazi' ? v.yazi(t[2]) : v.haberler.some((h) => h.kisa === t[2]);
    if (var_ && !(tur === 'yazi' && !var_[4])) {
      if (ayni) return new Response(null, { status: 304, headers: baslik });
      const db = await vt(env), r = await db.prepare("SELECT * FROM icerik WHERE tur = ? AND kisa = ? AND durum = 'yayin'").bind(tur, t[2]).first();
      if (r) return sakla(html(kabuk(await tekSayfa(db, v, r), v, { surum }), 200, baslik), v.canli.surum);
    }
  }
  const y = await yeniAdres(env, v, yol, url); if (y && new URL(y, url.origin).href !== `${url.origin}${url.pathname}`) return yonlen(y);
  return html(kabuk({ ...bulunamadi(v), gizli: true }, v, { surum }), 404, { 'cache-control': 'no-store', ...robot });
}

/** Eski WordPress adresleri, eksik eğik çizgiler, değişmiş kısa adresler */
async function yeniAdres(env, v, yol, url) {
  const p = +url.searchParams.get('p') || +url.searchParams.get('page_id');
  const c = `${yol.toLowerCase().replace(/\/+/g, '/').replace(/\/$/, '')}/`;
  if (ESKI_SAYFA[c]) return ESKI_SAYFA[c]; if (ESKI_SAYFA[c.slice(0, -1)]) return ESKI_SAYFA[c.slice(0, -1)];
  if (c === '/ders-notlari/') return v.hoca.profil.notlar || '/';
  if (/^\/(category|kategori)\/.+/.test(c)) { const son = c.split('/').at(-2), d = son.replace(/-/g, ''), k = Object.values(KONULAR).find((x) => [x[1].replace(/-/g, ''), sade(x[0]).replace(/[^a-z0-9]/g, '')].some((a) => d.startsWith(a))); return `/yazilar/${k ? `#${k[1]}` : ''}`; }
  if (/^\/(category|kategori|tag|etiket|icerik|author|yazar|page|blog|\d{4})(\/|$)/.test(c)) return '/yazilar/';
  if (/\/feed\/$/.test(c)) return c.replace(/feed\/$/, '');
  const db = await vt(env).catch(() => null); if (!db) return null;
  if (p && yol === '/') { const r = await db.prepare("SELECT kisa FROM icerik WHERE eski_no = ? AND durum = 'yayin'").bind(p).first('kisa'); return r ? `/${r}/` : null; }
  if (/^\/wp-content\/uploads\//.test(yol)) { const r = await db.prepare('SELECT anahtar, uzanti FROM medya WHERE kaynak = ? OR kaynak = ?').bind(yol, yol.replace(/-\d+x\d+(\.[a-z]+)$/i, '$1')).first(); return r ? (RESIM.has(r.uzanti) ? `/medya/${r.anahtar}.${r.uzanti}` : `/dosya/${r.anahtar}/dosya.${r.uzanti}`) : null; }
  const son = c.slice(1, -1).replace(/\.html?$/, ''), dene = [`/${son}/`, `/${son}-html/`, `/${son.replace(/-html$/, '')}/`];
  if (SAYFA[dene[0]]) return dene[0];
  const r = await db.prepare(`SELECT yeni FROM yonlendirme WHERE eski IN (?, ?, ?)`).bind(...dene).first('yeni'); if (r) return r;
  for (const d of dene) { const k = d.slice(1, -1); if (k.startsWith('haber/') ? v.haberler.some((h) => `haber/${h.kisa}` === k) : v.yazi(k) && (v.yazi(k)[4] || !v.canli.resmi)) return k.startsWith('haber/') ? `/${k}/` : v.adres(k); }
  return null;
}

/** Yüklenmiş resimler: adresi hiç değişmediği için kalıcı önbellekte durur */
async function resim(env, ctx, istek, [, , anahtar, ad, uz]) {
  if (!RESIM.has(uz) || ad) return new Response('Yok', { status: 404 });
  const depo = globalThis.caches?.default, a = new Request(new URL(`/medya/${anahtar}.${uz}`, istek.url)), v = await depo?.match(a).catch(() => null); if (v) return istek.method === 'HEAD' ? new Response(null, v) : v;
  const d = await env.MEDYA?.getWithMetadata(anahtar, { type: 'arrayBuffer', cacheTtl: 86400 }); if (!d?.value || d.metadata?.u !== uz) return new Response('Yok', { status: 404 });
  const r = new Response(d.value, { headers: { 'content-type': mime(uz), 'content-length': String(d.value.byteLength), 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox", 'content-disposition': 'inline' } });
  if (depo) ctx.waitUntil(depo.put(a, r.clone()).catch(() => {})); return r;
}
/** Yüklenmiş belgeler. Silinen dosya her yerde hemen kapansın diye önce veri tabanına bakılır; yoksa sitenin "bulunamadı" sayfası çıkar */
async function belge(env, ctx, istek, [, , anahtar, ad, uz]) {
  if (!ad || !Object.hasOwn(BELGE_TUR, uz) || !env.MEDYA) return null;
  const m = await (await vt(env)).prepare('SELECT ad, uzanti, boyut FROM medya WHERE anahtar = ?').bind(anahtar).first(); if (m?.uzanti !== uz) return null;
  const pdf = uz === 'pdf', iz = `"${anahtar}"`, b = {
    'content-type': mime(uz), etag: iz, 'cache-control': 'private, no-cache', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
    'content-security-policy': pdf ? "frame-ancestors 'none'; base-uri 'none'; form-action 'none'" : "default-src 'none'; sandbox", // PDF'i tarayıcının kendi görüntüleyicisi açar
    'content-disposition': `${pdf ? 'inline' : 'attachment'}; filename="${ad}.${uz}"; filename*=UTF-8''${encodeURIComponent(m.ad).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  };
  if (istek.headers.get('if-none-match') === iz) return new Response(null, { status: 304, headers: b });
  b['content-length'] = String(m.boyut); if (istek.method === 'HEAD') return new Response(null, { headers: b });
  const d = await env.MEDYA.get(anahtar, { type: 'stream', cacheTtl: 3600 }); if (!d) return null;
  const f = new FixedLengthStream(m.boyut); ctx.waitUntil(d.pipeTo(f.writable).catch(() => {})); return new Response(f.readable, { headers: b });
}

const siteHaritasi = (v, kok) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...Object.keys(SAYFA).filter((a) => a !== '/haberler/' || v.haberler.length).map((a) => [a]), ...v.haberler.map((h) => [`/haber/${h.kisa}/`, h.tarih]), ...v.yazilar.filter((y) => y[4]).map((y) => [`/${y[1]}/`, y[3]])].map(([a, t]) => `<url><loc>${kok}${a}</loc>${t ? `<lastmod>${t}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
const rss = (v, kok) => `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Emre İpekçi</title><link>${kok}/</link><description>Lojistik ve tedarik zinciri</description><language>tr</language><atom:link href="${kok}/rss.xml" rel="self" type="application/rss+xml"/>\n${[...v.haberler.map((h) => [h.baslik, `/haber/${h.kisa}/`, h.tarih, h.ozet]), ...v.yazilar.filter((y) => y[4]).map((y) => [y[0], `/${y[1]}/`, y[3], ''])].sort((a, b) => (a[2] < b[2] ? 1 : -1)).slice(0, 30).map(([b, a, t, o]) => `<item><title>${kacir(b)}</title><link>${kok}${a}</link><guid>${kok}${a}</guid><pubDate>${new Date(`${t}T09:00:00Z`).toUTCString()}</pubDate>${o ? `<description>${kacir(o)}</description>` : ''}</item>`).join('\n')}\n</channel></rss>\n`;
