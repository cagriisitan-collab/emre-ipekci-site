// Sitenin görünümü: yönetimdeki "Görünüm" bölümünde seçilen yazı tipi, renk ve ölçüleri CSS'e çevirir.
// Sunucu bunu sayfaya koyar, panel aynı kodla önizlemeyi anında boyar. Kayıtta yalnız özgünden farklı olanlar durur; boş kayıt {} özgün görünümdür.
import { YAZILAR, aile } from './veri/yazitipleri.mjs';
import { KUTULAR } from './veri/renk.mjs';
import { KONULAR } from './veri/konu.mjs';

/* ---------- renk hesabı ---------- */
const RENK = /^#[0-9a-f]{6}$/;
const parca = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const yazHex = (L) => `#${L.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')}`;
const dogrusal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), egri = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
/** Işıklılık, 0 siyah 1 beyaz (WCAG) */
export const isik = (h) => { const [r, g, b] = parca(h).map((x) => dogrusal(x / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** İki renk arasındaki karşıtlık, 1–21 (WCAG). Metin için en az 4,5 gerekir */
export const karsitlik = (a, b) => { const x = isik(a), y = isik(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** a rengine b renginden t kadar katar */
export const karis = (a, b, t) => { const x = parca(a), y = parca(b); return yazHex(x.map((v, i) => v + (y[i] - v) * t)); };
const oklab = (h) => { const [r, g, b] = parca(h).map((x) => dogrusal(x / 255)), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const labRgb = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]; };
/** Rengin açıklığını değiştirir, tonunu korur; ekranda gösterilemeyecek kadar canlı kalırsa solgunlaştırır */
const acikligiVer = (h, L) => { const [, a, b] = oklab(h); let t = 1; for (let i = 0; i < 12; i++) { const c = labRgb([L, a * t, b * t]); if (c.every((x) => x > -0.002 && x < 1.002)) return yazHex(c.map((x) => egri(Math.min(1, Math.max(0, x))) * 255)); t *= 0.86; } return yazHex(Array(3).fill(egri(Math.min(1, Math.max(0, L ** 3))) * 255)); };
/** Rengi, zeminde okunur olana kadar açar ya da koyultur. Zaten okunuyorsa dokunmaz */
export function okunur(renk, zemin, hedef = 4.5) {
  if (karsitlik(renk, zemin) >= hedef) return renk;
  const L = oklab(renk)[0], uc = karsitlik('#ffffff', zemin) >= karsitlik('#000000', zemin) ? 1 : 0; let a = L, b = uc, son = uc ? '#ffffff' : '#000000';
  for (let i = 0; i < 14; i++) { const o = (a + b) / 2, r = acikligiVer(renk, o); if (karsitlik(r, zemin) >= hedef) { b = o; son = r; } else a = o; }
  return son;
}
const koyult = (h, n) => acikligiVer(h, Math.max(0, oklab(h)[0] - n));
/** Renkli yüzeyin üstüne gelecek yazı: beyaz okunuyorsa beyaz, okunmuyorsa koyu mürekkep */
export const ustYazi = (z) => (karsitlik('#ffffff', z) >= 4.5 || karsitlik('#ffffff', z) >= karsitlik('#10242b', z) ? '#ffffff' : '#10242b');

/* ---------- ayarlar ---------- */
/** Özgün görünüm. Yazı tipi '' ise bir üstteki yazıya uyar; sayılarda 0, renklerde '' özgün ya da kendiliğinden demektir. null: üstteki yazıyla aynı */
export const OZGUN = {
  mod: 'oto', boy: 100, kose: 3,
  baslik: { yazi: 'anybody', kalin: 0, en: 0, boy: 100, aralik: null, egik: false, buyuk: false },
  ara: { yazi: '', kalin: 0, en: 0, boy: 0, aralik: null, egik: null, buyuk: null },
  metin: { yazi: 'archivo', kalin: 0, boy: 100, satir: 100, aralik: null, hiza: 'sol' },
  bag: { cizgi: true, kalin: 0 },
  marka: { yazi: '', kalin: 0, en: 0, boy: 100, aralik: null, egik: false, buyuk: false },
  menu: { yazi: '', kalin: 0, boy: 100, aralik: null, egik: false, buyuk: false },
  dugme: { yazi: '', kalin: 0, aralik: null, egik: false, buyuk: false, kose: null },
  renk: { zemin: ['', ''], ton: ['', ''], yazi: ['', ''], ikinci: ['', ''], baslik: ['', ''], ara: ['', ''], bag: ['', ''], ust: ['', ''], marka: ['', ''], menu: ['', ''] }, // [açık görünüm, koyu görünüm]
  alan: { petrol: ['', ''], kirmizi: ['', ''], sari: ['', ''], alt: ['', ''] }, // [zemin, üstündeki yazı]
  kutu: { yazi: '', ...Object.fromEntries(Object.keys(KUTULAR).map((k) => [k, ''])) },
  konu: Object.fromEntries(Object.keys(KONULAR).map((k) => [k, ''])),
};
/** Sayıların sınırları: [en az, en çok] */
export const SINIR = { boy: [85, 120], kose: [0, 24], 'baslik.boy': [70, 140], 'ara.boy': [70, 140], 'metin.boy': [85, 135], 'metin.satir': [85, 130], 'marka.boy': [70, 150], 'menu.boy': [85, 130], 'dugme.kose': [0, 30], kalin: [300, 900], en: [50, 150], aralik: [-6, 25] };
const say = (x, s, y) => { const n = Math.round(+x); return x === '' || x === null || !Number.isFinite(n) ? y : Math.min(s[1], Math.max(s[0], n)); };
const kopya = (x) => JSON.parse(JSON.stringify(x));

/** Gelen kaydı denetler. Tanınmayan ad, yazı tipi ve renk özgün değerine döner: siteye yalnız bu listedekiler yazılabilir */
export function gorunumTam(d) {
  const T = kopya(OZGUN); if (!d || typeof d !== 'object') return T;
  if (['oto', 'acik', 'koyu'].includes(d.mod)) T.mod = d.mod;
  T.boy = say(d.boy, SINIR.boy, 100); T.kose = say(d.kose, SINIR.kose, 3);
  for (const g of ['baslik', 'ara', 'metin', 'bag', 'marka', 'menu', 'dugme']) for (const k of Object.keys(OZGUN[g])) {
    const v = d[g]?.[k], y = OZGUN[g][k]; if (v === undefined) continue;
    if (k === 'yazi') { if (Object.hasOwn(YAZILAR, v) || (v === '' && y === '')) T[g][k] = v; }
    else if (k === 'hiza') { if (v === 'sol' || v === 'iki') T[g][k] = v; }
    else if (typeof y === 'boolean' || ((k === 'egik' || k === 'buyuk') && y === null)) { if (typeof v === 'boolean' || (v === null && y === null)) T[g][k] = v; }
    else if ((k === 'kalin' || k === 'en') && !v) T[g][k] = 0;
    else if (g === 'ara' && k === 'boy' && !v) T[g][k] = 0;
    else T[g][k] = say(v, SINIR[`${g}.${k}`] || SINIR[k], y);
  }
  for (const g of ['renk', 'alan']) for (const k of Object.keys(OZGUN[g])) for (const i of [0, 1]) { const v = d[g]?.[k]?.[i]; if (typeof v === 'string' && RENK.test(v.toLowerCase())) T[g][k][i] = v.toLowerCase(); }
  for (const g of ['kutu', 'konu']) for (const k of Object.keys(OZGUN[g])) { const v = d[g]?.[k]; if (typeof v === 'string' && RENK.test(v.toLowerCase())) T[g][k] = v.toLowerCase(); }
  return T;
}
/** Kayıt için: özgünle aynı olan her şeyi atar */
export function gorunumKisa(d) {
  const at = (x, y) => { if (Array.isArray(y)) return x.some((v, i) => v !== y[i]) ? x : undefined; if (y && typeof y === 'object') { const o = {}; for (const k of Object.keys(y)) { const v = at(x[k], y[k]); if (v !== undefined) o[k] = v; } return Object.keys(o).length ? o : undefined; } return x === y ? undefined : x; };
  return at(gorunumTam(d), OZGUN) || {};
}

/* ---------- renk takımı ---------- */
/** css/temel.css'teki özgün değerler: açık ve koyu görünüm */
const TEMEL = [
  { zemin: '#ffffff', yuzey: '#ffffff', yazi: '#10242b', ikinci: '#40565e', soluk: '#5d7077', cizgi: '#bccdd0', sis: '#e4eeee', 'sis-koyu': '#cfdedf', saha: '#d5e6e7', sahne: '#dfecec', su: '#cfe5e8', komsu: '#dde9e6', kara: '#ffffff', secim: '#10242b', 'secim-y': '#ffffff', secili: '#fdf3d9', cubuk: '#0b3f47', 'cubuk-yol': 'rgb(11 63 71 / .16)', 'petrol-dugme': '#0b3f47', 'dugme-y': '#ffffff', 'yol-deniz': '#1f63a8', 'yol-demir': '#2f7d52', 'yol-kara': '#cf3a21', 'yol-hava': '#c78300' },
  { zemin: '#0b181c', yuzey: '#14272d', yazi: '#e8f1f2', ikinci: '#a6babf', soluk: '#90a6ac', cizgi: '#2d464d', sis: '#14282e', 'sis-koyu': '#1f3b43', saha: '#0e2329', sahne: '#10272d', su: '#0e242a', komsu: '#14303a', kara: '#26474f', secim: '#cf3a21', 'secim-y': '#ffffff', secili: '#2c2b18', cubuk: '#83bcc2', 'cubuk-yol': 'rgb(131 188 194 / .2)', 'petrol-dugme': '#14606b', 'dugme-y': '#ffffff', 'yol-deniz': '#62a8ec', 'yol-demir': '#58b986', 'yol-kara': '#f2694d', 'yol-hava': '#efb32a' },
];
const ALAN = { petrol: '#0b3f47', kirmizi: '#cf3a21', sari: '#efb32a', alt: '#072d34' };
// zeminden uzaklaşma payları: aydınlık ve karanlık zemin için
const PAY = [{ sis: 0.1, 'sis-koyu': 0.18, saha: 0.145, sahne: 0.11, su: 0.15, komsu: 0.13, cizgi: 0.262 }, { sis: 0.095, 'sis-koyu': 0.2, saha: 0.06, sahne: 0.08, su: 0.065, komsu: 0.13, cizgi: 0.285 }];

/**
 * Bir görünümün (0 açık, 1 koyu) bütün renkleri. Koyu görünümde ayrıca seçilmemiş yazı renkleri açıktakinden türetilir:
 * ton aynı kalır, koyu zeminde okunacak kadar açılır.
 * @returns {{degisken: object, zemin: string, ust: string}}
 */
export function renkTakimi(g, m) {
  const R = g.renk, A = g.alan, d = TEMEL[m], P = { ...d }, petrol = A.petrol[0] || ALAN.petrol, kirmizi = A.kirmizi[0] || ALAN.kirmizi, sari = A.sari[0] || ALAN.sari;
  const zs = R.zemin[m], z = zs || d.zemin, karanlik = isik(z) < 0.18, pay = PAY[karanlik ? 1 : 0], turet = (ad, hedef) => R[ad][m] || (m && R[ad][0] ? okunur(R[ad][0], z, hedef) : '');
  P.zemin = z;
  const ys = turet('yazi', 12), y = ys || (karsitlik(d.yazi, z) >= 7 ? d.yazi : karanlik ? '#e8f1f2' : '#10242b'); P.yazi = y;
  if (zs || A.petrol[0]) { const c = karanlik ? okunur(petrol, z, 6.5) : petrol; for (const k in pay) P[k] = karis(z, c, pay[k]); if (zs) P.yuzey = karanlik ? karis(z, c, 0.09) : karis(z, '#ffffff', 0.65); P.kara = karanlik ? karis(z, c, 0.27) : P.yuzey; }
  const t = R.ton[m]; if (t) Object.assign(P, { saha: t, su: t, sahne: karis(z, t, 0.8), komsu: karis(z, t, 0.72), sis: karis(z, t, 0.62), 'sis-koyu': karis(t, y, 0.07) });
  const yeniYazi = ys || y !== d.yazi || zs;
  P.ikinci = turet('ikinci', 5.5) || (yeniYazi ? okunur(karis(y, z, 0.24), z, 5.5) : d.ikinci);
  if (yeniYazi) P.soluk = okunur(karis(y, z, 0.34), z, 4.6);
  if (zs || A.petrol[0]) {
    P.cubuk = okunur(petrol, z, karanlik ? 6 : 3); P['cubuk-yol'] = `rgb(${parca(P.cubuk).join(' ')} / ${karanlik ? '.2' : '.16'})`;
    P['petrol-dugme'] = karsitlik(petrol, z) >= 1.8 ? petrol : okunur(petrol, z, 2.4); P['dugme-y'] = A.petrol[1] || ustYazi(P['petrol-dugme']);
  } else if (A.petrol[1]) P['dugme-y'] = A.petrol[1];
  P.secim = karanlik ? kirmizi : A.petrol[0] && isik(petrol) < 0.18 ? petrol : isik(y) < 0.2 ? y : ALAN.petrol; P['secim-y'] = ustYazi(P.secim);
  if (zs || A.sari[0]) P.secili = karis(z, sari, 0.17);
  if (zs) for (const k of ['deniz', 'demir', 'kara', 'hava']) P[`yol-${k}`] = TEMEL[karanlik ? 1 : 0][`yol-${k}`]; // taşıma türlerinin renkleri zeminin açıklığına uyar
  // yazı rolleri: seçilmediyse hiç yazılmaz, bulunduğu yerin rengini alır
  const us = R.ust[m] || (m && R.ust[0] && isik(R.ust[0]) < 0.2 ? R.ust[0] : ''), u = us || z, uy = us ? ustYazi(us) : '';
  const bas = turet('baslik', 7);
  const D = { ...P, bc: bas, ac: turet('ara', 7) || bas, lc: turet('bag', 5), rc: R.marka[m] || (m && R.marka[0] ? okunur(R.marka[0], u, 5) : ''), nc: R.menu[m] || (m && R.menu[0] ? okunur(R.menu[0], u, 5) : ''), 'ust-z': us, 'ust-y': uy, 'ust-v': us && karsitlik(kirmizi, us) < 1.8 ? uy : '' };
  return { degisken: D, zemin: z, ust: u };
}
/** İki görünümde de aynı olan renkli yüzeyler */
function yuzeyler(g) {
  const A = g.alan, D = {}, S = {}; // değişkenler, Samsung süzgeçleri
  const sam = (z, yazi) => (isik(yazi) > 0.5 ? z : okunur(z, '#ffffff')); // Samsung koyu yazıyı kendisi açar: üstüne koyu yazı gelen yüzey orada koyulaştırılır
  const [p, py] = A.petrol, [k, ky] = A.kirmizi, [s, sy] = A.sari, [a, ay] = A.alt, P = p || ALAN.petrol, Y = sy || (s ? ustYazi(s) : '');
  if (p) { D.petrol = p; D['petrol-koyu'] = koyult(p, 0.07); }
  if (p || py) { D['petrol-y'] = py || ustYazi(p); D['petrol-y2'] = D['petrol-y']; }
  if (p || s) D['petrol-v'] = karsitlik(s || ALAN.sari, P) >= 3 ? s || ALAN.sari : D['petrol-y'] || '#ffffff';
  if (k) { D.kirmizi = k; D['kirmizi-koyu'] = koyult(k, 0.08); }
  if (k || ky) { D['kirmizi-y'] = ky || ustYazi(k); D['kirmizi-y2'] = D['kirmizi-y']; }
  if (s) D.sari = s; if (Y) D['sari-y'] = Y;
  if (a) D['alt-z'] = a; if (a || ay || p) D['alt-y'] = ay || ustYazi(a || D['petrol-koyu'] || ALAN.alt);
  if (p) S['r-petrol'] = [p]; if (k || ky) S['r-kirmizi'] = [sam(k || ALAN.kirmizi, D['kirmizi-y'])]; if (s) S['r-sari'] = [s]; if (Y) S['y-sari'] = [Y];
  if (k || ky) S['z-kirmizi'] = [k || ALAN.kirmizi, D['kirmizi-y']]; if (s || sy) S['z-sari'] = [s || ALAN.sari, Y];
  const K = g.kutu; if (K.yazi) D.ky = K.yazi;
  for (const ad of Object.keys(KUTULAR)) if (K[ad]) { D[`k-${ad}`] = K[ad]; if (!K.yazi) D[`ky-${ad}`] = ustYazi(K[ad]); S[`k-${ad}`] = [sam(K[ad], K.yazi || ustYazi(K[ad]))]; }
  for (const ad of Object.keys(KONULAR)) if (g.konu[ad]) { D[`t-${ad}`] = g.konu[ad]; if (!K.yazi) D[`ty-${ad}`] = ustYazi(g.konu[ad]); S[`t-${ad}`] = [g.konu[ad]]; }
  return { D, S };
}

/* ---------- yazılar ---------- */
/** Yazının seçilen kalınlığı; seçilmediyse o yazı tipine en yakışanı */
const kalinlik = (s, yazi) => s.kalin || (yazi !== 'anybody' ? YAZILAR[yazi].b : 0);
/** Küçük başlıkların uyduğu ayarlarla birlikte son hâli */
export const araTam = (g) => ({ yazi: g.ara.yazi || g.baslik.yazi, kalin: g.ara.kalin || (g.ara.yazi && g.ara.yazi !== g.baslik.yazi ? 0 : g.baslik.kalin), en: g.ara.en || g.baslik.en, boy: g.ara.boy || g.baslik.boy, aralik: g.ara.aralik ?? g.baslik.aralik, egik: g.ara.egik ?? g.baslik.egik, buyuk: g.ara.buyuk ?? g.baslik.buyuk });
export const markaTam = (g) => ({ ...g.marka, yazi: g.marka.yazi || g.baslik.yazi, kalin: g.marka.kalin || (g.marka.yazi && g.marka.yazi !== g.baslik.yazi ? 0 : g.baslik.kalin), en: g.marka.en || g.baslik.en });
const em = (x) => (x === null ? '' : `${x / 100}em`), kat = (x) => (x === 100 ? '' : String(x / 100));
function yaziDegiskenleri(g) {
  const D = {}, koy = (k, v) => { if (v !== '' && v !== 0 && v !== null && v !== undefined && v !== false) D[k] = v; };
  const b = g.baslik, a = araTam(g), r = markaTam(g), n = g.menu, d = g.dugme, t = g.metin;
  if (b.yazi !== 'anybody') D.bas = aile(b.yazi); if (a.yazi !== b.yazi) D.ara = aile(a.yazi); if (r.yazi !== b.yazi) D.mrk = aile(r.yazi); if (t.yazi !== 'archivo') D.met = aile(t.yazi);
  koy('bw', kalinlik(b, b.yazi)); koy('bs', b.en && `${b.en}%`); koy('ba', em(b.aralik)); koy('be', b.egik && 'italic'); koy('bt', b.buyuk && 'uppercase');
  if (Object.keys(D).length) D.bo = 'anywhere'; // yazı geniş gelirse uzun sözcük satıra bölünür, sayfa yana taşmaz
  if (b.boy !== 100) { D.bo = 'anywhere'; D.bb = b.boy / 100; D.kb = Math.min(b.boy, 125) / 100; D.jb = Math.min(b.boy, 108) / 100; } // sayfa kutusunda ve yolculukta yer sınırlı
  koy('aw', kalinlik(a, a.yazi)); koy('as', a.en && `${a.en}%`); koy('aa', em(a.aralik)); koy('ae', a.egik && 'italic'); koy('at', a.buyuk && 'uppercase'); koy('ab', kat(a.boy));
  koy('rw', kalinlik(r, r.yazi)); koy('rs', r.en && `${r.en}%`); koy('ra', em(r.aralik)); koy('re', r.egik && 'italic'); koy('rt', r.buyuk && 'uppercase'); koy('rb', kat(r.boy));
  koy('nf', n.yazi && aile(n.yazi)); koy('nw', n.kalin); koy('na', em(n.aralik)); koy('ne', n.egik && 'italic'); koy('nt', n.buyuk && 'uppercase'); koy('nb', kat(n.boy));
  koy('df', d.yazi && aile(d.yazi)); koy('dw', d.kalin); koy('da', em(d.aralik)); koy('de', d.egik && 'italic'); koy('dt', d.buyuk && 'uppercase'); if (d.kose !== null) D.dk = `${d.kose}px`;
  koy('mw', t.kalin); koy('mb', kat(t.boy)); koy('ml', kat(t.satir)); koy('ma', em(t.aralik)); if (t.hiza === 'iki') { D.mh = 'justify'; D.mt = 'auto'; }
  if (!g.bag.cizgi) D.ld = 'none'; koy('lw', g.bag.kalin);
  if (g.boy !== 100) D.boy = `${g.boy}%`; if (g.kose !== 3) { D.kose = `${g.kose}px`; D['kose-b'] = `${g.kose ? Math.round(g.kose * 1.3 + 0.2) : 0}px`; }
  return D;
}
/** Görünümde geçen yazı tipleri */
export const kullanilanYazilar = (g) => [...new Set([g.baslik.yazi, araTam(g).yazi, markaTam(g).yazi, g.metin.yazi, g.menu.yazi, g.dugme.yazi].filter(Boolean))];
const oran = (x) => (Array.isArray(x) ? x.join(' ') : x);
/** Yazı tipinin @font-face tanımları; özgün iki yazı site.css'te zaten tanımlıdır */
export const yaziYuzu = (k) => { const y = YAZILAR[k]; return y.aile.startsWith('yz-') ? y.yuz.map(([d, kalin, egik, gen]) => `@font-face{font-family:${y.aile};src:url(/varlik/yazi/${d}) format("woff2");font-weight:${oran(kalin)};${gen ? `font-stretch:${gen[0]}% ${gen[1]}%;` : ''}font-style:${egik ? 'italic' : 'normal'};font-display:swap}`).join('') : ''; };
/** Yazının ilk görünecek dosyası: sayfa açılırken önden istenir */
const anaDosya = (k, kalin) => { const Y = YAZILAR[k].yuz.filter((x) => !x[2]); return (Y.length > 1 ? Y.reduce((a, b) => (Math.abs(b[1] - kalin) < Math.abs(a[1] - kalin) ? b : a)) : Y[0])[0]; };

const blok = (D) => Object.entries(D).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => `--${k}:${v}`).join(';');
/**
 * Görünümün CSS'i. Özgünden farkı yoksa boş metin döner.
 * @param {object} g gorunumTam çıktısı
 * @param {{zorla?: 0|1}} s zorla: önizlemede açık (0) ya da koyu (1) görünümü, aygıtın ayarı ne olursa olsun gösterir
 */
export function gorunumCss(g, { zorla } = {}) {
  const yz = yaziDegiskenleri(g), { D } = yuzeyler(g), m = zorla ?? (g.mod === 'acik' ? 0 : g.mod === 'koyu' ? 1 : null), T = [0, 1].map((i) => renkTakimi(g, i).degisken);
  const fark = (P, B) => Object.fromEntries(Object.entries(P).filter(([k, v]) => v !== '' && v !== B[k]));
  let c = kullanilanYazilar(g).map(yaziYuzu).join('');
  if (m === null) { const a = blok({ ...yz, ...D, ...fark(T[0], TEMEL[0]) }), k = blok(koyuFark(T, fark)); return `${c}${a ? `:root{${a}}` : ''}${k ? `@media (prefers-color-scheme:dark){:root{${k}}}` : ''}`; }
  c += `:root{color-scheme:${m ? 'dark' : 'light'};${blok({ ...yz, ...D, ...T[m] })}}@media (prefers-color-scheme:dark){:root{${blok(T[m])}}}.icerik .yr{color:var(--${m ? 'yk' : 'y'})}.icerik mark .yr{color:var(--y)}`; return c;
}
/** Koyu görünümde yazılacaklar: özgünden ya da açık görünümde yazılandan farklı olanlar */
function koyuFark(T, fark) {
  const K = fark(T[1], TEMEL[1]), A = fark(T[0], TEMEL[0]);
  for (const k in A) if (!(k in K)) K[k] = T[1][k] !== '' && T[1][k] !== undefined ? T[1][k] : { bc: 'currentColor', ac: 'currentColor', lc: 'currentColor', rc: 'currentColor', nc: 'currentColor', 'ust-z': 'var(--zemin)', 'ust-y': 'var(--yazi)', 'ust-v': 'var(--kirmizi)' }[k];
  return K;
}
/** Samsung İnternet'in renk süzgeçlerinden değişenler: <html data-z> */
export function gorunumZirh(g) {
  const { S } = yuzeyler(g), K = renkTakimi(g, 1).degisken, ek = {};
  if (K['petrol-dugme'] !== TEMEL[1]['petrol-dugme'] || K['dugme-y'] !== '#ffffff') { ek['z-dugme'] = [K['petrol-dugme'], K['dugme-y']]; ek['r-dugme'] = [K['petrol-dugme']]; ek['r-cubuk'] = [K.cubuk]; }
  if (K.secim !== TEMEL[1].secim) ek['z-secim'] = [K.secim, K['secim-y']];
  return Object.entries({ ...S, ...ek }).map(([k, v]) => `${k}:${v.map((x) => x.slice(1)).join(':')}`).join(' ');
}
/** Yazı metninde elle seçilen renk: [açık görünümde, koyu görünümde]. Koyu zeminde okunmuyorsa tonu korunarak açılır */
export function metinRengi(d) { const z = renkTakimi(gorunumTam(d), 1).zemin; return (r) => [r, okunur(r, z)]; }
let son = {};
/** Sayfanın <head> bölümüne girecekler. Aynı görünüm için bir kez hesaplanır */
export function gorunumBas(d) {
  if (son.d === d) return son.r;
  const g = gorunumTam(d), Z = [0, 1].map((m) => renkTakimi(g, g.mod === 'acik' ? 0 : g.mod === 'koyu' ? 1 : m).ust);
  const r = { css: gorunumCss(g), tipler: kullanilanYazilar(g), zirh: gorunumZirh(g), bant: Z, sema: g.mod === 'acik' ? 'light' : g.mod === 'koyu' ? 'dark' : 'light dark', yazilar: [...new Set([anaDosya(g.baslik.yazi, kalinlik(g.baslik, g.baslik.yazi) || 820), anaDosya(g.metin.yazi, g.metin.kalin || 400)])] };
  son = { d, r }; return r;
}
