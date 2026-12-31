// Lojistik oyununun kuralları: hangi araç uyar, hangi evrak gerekir, masraf, süre, puan. Ekrandan ve üç boyutlu sahneden bağımsızdır.
import { YER, MOD, ARAC, ARACLARI, YUK, EVRAK, ISLER, SERBEST, OLAY, OLAY_HAVUZ, VARIS, HASAR, DENIZ_SEKLI, ACILIR, DUZEY } from '../../veri/oyun.mjs';
import { YOL } from '../../veri/oyun-yol.gen.mjs';
import { kontrol } from '../../veri/konu.mjs';
import { sayi } from './metin.js';

/* sayı ile birimi satır sonunda ayrılmasın diye aralarında bölünmez boşluk var */
export const kg = (n) => `${sayi(n)}\u00a0kg`, m3 = (n) => `${sayi(n, n % 1 ? 2 : 0)}\u00a0m³`, metre = (n) => sayi(n, 2), avro = (n) => `${n < 0 ? '−' : ''}${sayi(Math.abs(Math.round(n)))}\u00a0€`;
/** 5,5 gün; yarımdan küçük kesirler onda bire yuvarlanır */
export const gunYaz = (g) => (g < 0.95 ? `${sayi(Math.round(g * 24))}\u00a0saat` : `${sayi(Math.round(g * 10) / 10, Math.round(g * 10) % 10 ? 1 : 0)}\u00a0gün`);
/** −18: eksi işareti kısa çizgi değil */
export const derece = (n) => String(n).replace('-', '−');
const bas = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
/** Cümle içinde: "Tenteli dorse" → "tenteli dorse", kısaltma olduğu gibi kalır (ISPM 15) */
export const kucuk = (s) => (/^.\p{Ll}/u.test(s) ? s.charAt(0).toLocaleLowerCase('tr') + s.slice(1) : s);
export const rast = (t) => { let s = t >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), s | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

export const yolu = (is) => YOL[`${is.n}-${is.v}`];
const DOLU = 0.92; // koliler konteynerin bütün hacmini dolduramaz
/** Gümrük, yükleme ve boşaltma işleri; yolun kendi süresine eklenir (gün) */
export const HAZIRLIK = { deniz: 1.5, demir: 1.5, kara: 1.5, hava: 0.5 };
export const SABIT = { depo: 180, musavir: 150 };

/* ---------- taşıma yolu ---------- */

/** Bu iş bu yoldan gidebilir mi: '' ya da nedeni */
export function yolEngel(is, mod) {
  const y = YUK[is.yuk], Y = yolu(is);
  const kapali = YER[is.v].yok?.[mod] || YER[is.n].yok?.[mod]; if (kapali) return kapali;
  if (!Y[mod]) return mod === 'deniz' ? `${YER[is.v].ulke} denize kıyısı olmayan bir ülke; gemi oraya kadar gitmez.` : `Bu iki yer arasında ${MOD[mod].ad.toLocaleLowerCase('tr')} bağlantısı yok.`;
  if (y.tek && y.tek[1] > 3.15 && mod === 'demir') return `Yük ${metre(y.tek[1])} m eninde. Trenin geçebileceği genişlik 3,15 m; tünele ve perona çarpar.`;
  if (y.un && mod === 'hava') return 'Varil dolusu alevlenir sıvı yolcu uçağına alınmaz; bu hatta kargo uçağı da çalışmıyor.';
  if (y.tek && y.tek[2] > 3 && mod === 'hava') return `Yük ${metre(y.tek[2])} m yüksekliğinde. Kargo uçağının kapısından geçmez.`;
  return '';
}
/** Bu yolda geçerli teslim şekli: deniz kuralları (FOB, CFR, CIF) öteki yollarda karşılığına döner */
export const teslimi = (is, mod) => (mod && mod !== 'deniz' && DENIZ_SEKLI[is.teslim]) || is.teslim;
/** "FOB Samsun", "CPT Almatı" */
export const teslimYaz = (is, mod) => { const t = teslimi(is, mod); return t ? `${t}\u00a0${YER[['FOB', 'FCA', 'EXW'].includes(t) ? is.n : is.v].ad}` : ''; };
/** Ana taşıma ücreti (€). arac verilmezse uyan en ucuz araçla */
export function navlun(is, mod, arac) {
  const Y = yolu(is)[mod], y = YUK[is.yuk]; if (!Y) return Infinity;
  if (mod === 'hava') return Math.max(140, esas(y) * (1.1 + Y.km * 0.0005)) * (arac === 'sogukuld' ? 1.35 : 1);
  arac ??= uyanlar(is, mod)[0]; if (!arac) return Infinity; const p = ARAC[arac].pay;
  if (mod === 'kara') return 120 + Y.km * p + (y.tek && y.tek[1] > 2.55 ? 900 : 0);
  return mod === 'deniz' ? (380 + Y.km * 0.075) * p[0] : (420 + Y.km * 0.6) * p[1];
}
/** Hava yolunda ücrete esas ağırlık: tartı ile hacmin karşılığından büyüğü */
export const esas = (y) => Math.max(y.kg, Math.round(y.m3 * 167));
/** Yükün salımı (kg CO₂) */
export const salim = (is, mod) => (yolu(is)[mod].co2 * YUK[is.yuk].kg) / 1000;
/** Haritada ve seçim ekranında gösterilen dört yol */
export const yollar = (is) => Object.keys(MOD).map((mod) => { const engel = yolEngel(is, mod), Y = yolu(is)[mod]; return engel ? { mod, engel } : { mod, gun: Y.gun + HAZIRLIK[mod], km: Y.km, para: navlun(is, mod), co2: salim(is, mod) }; });

/* ---------- araç ve konteyner ---------- */

/** Araç yüke uyuyor mu: {ok: 'iyi' | 'olur' | 'olmaz', neden}. 'olur': yük gider ama daha uygunu var */
export function aracUyar(is, mod, k) {
  const a = ARAC[k], y = YUK[is.yuk], ad = a.ad, olmaz = (neden) => ({ ok: 'olmaz', neden }), dis = y.tek && (y.tek[1] > 2.34 || y.tek[2] > 2.58);
  if (mod === 'hava') {
    if (y.isi && !a.soguk) return olmaz(`Yük ${derece(y.isi)} derecede kalmalı. Bu ambalaj soğutmaz, uçak pistte beklerken balık çözülür.`);
    if (a.soguk && !y.isi) return olmaz('Yükünüz soğuk istemiyor. Bu konteynerin kirası boşa gider.');
    if (y.kap === 1) { if (k === 'karton') return olmaz(`${kg(y.kg)} ağırlığında tek parça, kartonun dibini patlatır.`); if (k === 'sandik0') return olmaz('İhracatta kullanılan ahşap ambalaj ısıl işlem görmüş ve ISPM 15 damgalı olmalı. Damgasız sandığı varışta geri çevirirler.'); if (k === 'palet') return olmaz('Palet ve ağ uçağa ait. Parçanın önce kendi ambalajı olmalı.'); return { ok: 'iyi', neden: 'Isıl işlem görmüş, damgalı sandık. İçindeki parça sabitlenmiş, forklift altından girebiliyor.' }; }
    if (k !== 'palet' && !a.soguk) return olmaz(`${sayi(y.kap)} ${y.birim} için tek tek ambalaj olmaz. Koliler hava kargo paletine dizilip ağla bağlanır.`);
    return { ok: 'iyi', neden: 'Koliler palete dizildi, ağla bağlandı. Uçağın zemindeki kilitlerine oturur.' };
  }
  if (a.tank) return olmaz(`Tank konteynere dökme sıvı doldurulur. Sizin yükünüz ${y.birim} hâlinde.`);
  if (y.isi && !a.soguk) return olmaz(`Yük ${derece(y.isi)} derecede kalmalı. ${ad} soğutmaz.`);
  if (dis && !a.acik) return olmaz(a.ustten ? `Üstten girer ama ${metre(y.tek[1])} m eniyle yan duvarlara sığmaz.` : `Makine ${metre(y.tek[1])} m eninde, ${metre(y.tek[2])} m yüksekliğinde. Bu kapıdan geçmez.`);
  if (a.acik && !dis) return olmaz(`${ad} açıktır. ${bas(y.birim)}ler yağmurda ıslanır, yanlardan düşer.`.replace('kolier', 'koliler').replace('parçaler', 'parçalar'));
  if (y.kg > a.kg) return olmaz(`Yük ${kg(y.kg)}, bu araç en çok ${kg(a.kg)} taşır. Yer var ama ağırlık yetmiyor.`);
  if (a.m3 && y.m3 > a.m3 * DOLU) return olmaz(`Yük ${m3(y.m3)}, içine en çok ${m3(Math.floor(a.m3 * DOLU))} dizilebiliyor. Gerisi dışarıda kaldı.`);
  if (a.ustten) return { ok: 'olur', neden: 'Yük sığar. Ama üstü branda, kapısından giren yük için kapalı konteynerden pahalıdır ve su alabilir.' };
  if (a.soguk && !y.isi) return { ok: 'olur', neden: k === 'rf40' && is.yuk === 'buzdolabi' ? 'Dolaplar sığar ama soğutulmaları gerekmez, zaten onlar soğutuyor. Boşuna iki katından fazla ödersiniz.' : 'Yük sığar ama soğutmaya gerek yok. Boşuna daha pahalısını tutarsınız.' };
  const en = ucuz(is, mod); if (en !== k) return { ok: 'olur', neden: `Yük sığar ama yerin çoğu boş gider. ${ARAC[en].ad} aynı işi daha ucuza görür.` };
  if (dis) return { ok: 'iyi', neden: k === 'lowbed' ? `Tabanı yere yakın: yük binince tepesi ${metre(0.9 + y.tek[2])} m olur. Normal dorsede ${metre(1.35 + y.tek[2])} m olurdu.` : 'Yanları ve üstü açık, yük eninden taşabilir.' };
  return { ok: 'iyi', neden: a.soguk ? `Fişe takılınca ${derece(y.isi)} dereceyi yol boyunca korur.` : `Ağırlık ve hacim uyuyor: ${m3(y.m3)} yük, ${m3(a.m3)} yer.` };
}
const UCUZ = new Map();
/** Bu yolda yükü alan en ucuz araç */
function ucuz(is, mod) {
  const key = `${is.yuk}|${mod}`; if (UCUZ.has(key)) return UCUZ.get(key); const y = YUK[is.yuk], dis = y.tek && (y.tek[1] > 2.34 || y.tek[2] > 2.58);
  const L = ARACLARI[mod].filter((k) => { const a = ARAC[k]; return !a.tank && !a.ustten && !!y.isi === !!a.soguk && !!dis === !!a.acik && y.kg <= a.kg && (!a.m3 || y.m3 <= a.m3 * DOLU); }), f = (k) => (Array.isArray(ARAC[k].pay) ? ARAC[k].pay[mod === 'deniz' ? 0 : 1] : ARAC[k].pay);
  L.sort((p, q) => f(p) - f(q)); UCUZ.set(key, L[0]); return L[0];
}
/** Yükün gidebileceği araçlar, en uygunu başta */
export const uyanlar = (is, mod) => ARACLARI[mod].map((k) => [k, aracUyar(is, mod, k).ok]).filter(([, o]) => o !== 'olmaz').sort((p, q) => (q[1] === 'iyi') - (p[1] === 'iyi')).map(([k]) => k);

/* ---------- evrak ---------- */

export const TASIMA = { kara: 'cmr', demir: 'cim', hava: 'awb' }; // deniz yolunda konşimento yüklemeden sonra çıkar
const yonu = (is) => YER[is.ithalat ? is.n : is.v], ortakTransit = (k) => k.grup === 'ab' || !!k.transit;
/** Gümrükte istenen belgeler */
export function gerekli(is, mod) {
  const y = YUK[is.yuk], k = yonu(is), T = is.ithalat ? { ...TASIMA, deniz: 'konsimento' }[mod] : TASIMA[mod];
  if (y.gecici) return ['ata', ...(T ? [T] : [])];
  return ['fatura', 'ceki', mense(is), ...(T ? [T] : []), ...(mod === 'kara' && !ortakTransit(k) ? ['tir'] : []), ...(y.tur === 'hayvansal' ? ['saglik'] : []), ...(y.un ? ['tehlike', ...(mod === 'deniz' ? ['istif'] : [])] : []), ...(mod === 'kara' && y.tek && y.tek[1] > 2.55 ? ['izin'] : [])];
}
/** Vergi ve menşe için hangi belge: AB'ye sanayi ve işlenmiş tarım ürünü A.TR, tarım ürünü EUR.1; anlaşmalı ülkeye EUR.1; ötekilere menşe şahadetnamesi */
export function mense(is) { const g = yonu(is).grup, t = YUK[is.yuk].tur; return is.ithalat ? 'mense' : g === 'ab' ? (t === 'sanayi' || t === 'islenmis' ? 'atr' : 'eur1') : g === 'sta' ? 'eur1' : 'mense'; }

/** Gereksiz ya da yanlış belgeyi memur neden geri verir */
export function iade(is, mod, b) {
  const y = YUK[is.yuk], k = yonu(is), ad = y.kisa, ile = `${MOD[mod].ile} ${is.ithalat ? 'geldi' : 'gidiyor'}`, tarim = y.tur === 'tarim' || y.tur === 'hayvansal';
  switch (b) {
    case 'atr': return is.ithalat ? `Mal ${k.ulke} çıkışlı. A.TR yalnız Türkiye ile Avrupa Birliği arasında kullanılır.` : y.gecici ? 'Bu mal satılmıyor, geri dönecek. Dolaşım belgesi yerine karne kullanılır.' : k.grup !== 'ab' ? `A.TR yalnız Avrupa Birliği ile ticarette kullanılır. ${k.ulke} gümrük birliğinde değil.` : tarim ? `${ad} tarım ürünü. A.TR sanayi ürünü ile işlenmiş tarım ürünü içindir; tarım ürünü AB’ye EUR.1 ile gider.` : '';
    case 'eur1': return is.ithalat ? `Bizim EUR.1’imiz ihracatta kullanılır. ${k.ulke} ile bu belgenin geçtiği bir anlaşma yok.` : y.gecici ? 'Satış yok ki vergi indirimi olsun. Mal geri dönecek.' : k.grup === 'ab' ? `${ad} AB’ye A.TR ile gider. EUR.1, AB’ye giden tarım ve kömür-çelik ürünleri içindir.` : `EUR.1, serbest ticaret anlaşmamız olan ülkelerde geçer. ${k.ulke} bunlardan biri değil.`;
    case 'mense': return y.gecici ? 'Karnedeki eşya listesi yeter, menşe şahadetnamesi istemiyorum.' : k.grup === 'ab' && !tarim ? 'AB’de vergiyi düşüren belge A.TR’dir. Menşe şahadetnamesi bu işi görmez.' : 'EUR.1 menşeyi zaten kanıtlıyor ve vergi indirimi sağlıyor. Menşe şahadetnamesi onun yerini tutmaz.';
    case 'cmr': return `CMR uluslararası kara taşımasının senedidir. Bu yük ${ile}.`;
    case 'cim': return `CIM/SMGS demir yolu taşımasının senedidir. Bu yük ${ile}.`;
    case 'awb': return `Hava konşimentosu uçak yükü içindir. Bu yük ${ile}.`;
    case 'konsimento': return mod === 'deniz' ? 'Konşimentoyu, yük gemiye bindikten sonra acente düzenler. Yük daha rıhtımda, bu belge nasıl çıktı?' : `Konşimento deniz taşımasının senedidir. Bu yük ${ile}.`;
    case 'ordino': return is.ithalat ? (mod === 'deniz' ? 'Ordinoyu ben istemem. Onu acenteden alır, konteyneri çekerken limana verirsiniz.' : 'Ordinoyu ben istemem. Onu taşıyanın acentesi düzenler, malı teslim alırken gösterirsiniz.') : 'Ordino varışta malı çekerken gerekir. İhracatta işi yok.';
    case 'tir': return mod === 'kara' ? 'Bu güzergâhta transit, ortak transit beyannamesiyle yürüyor. Karneye gerek yok.' : `TIR karnesi mühürlü kara taşıtı içindir. Bu yük ${ile}.`;
    case 'ata': return is.ithalat ? 'ATA karnesi geri dönecek eşya içindir. Bu malı satın aldınız.' : 'ATA karnesi geri dönecek eşya içindir: fuar malı, numune, mesleki alet. Bu mal satıldı, dönmeyecek.';
    case 'fatura': return 'Ortada satış yok ki satış faturası olsun. Eşyanın değeri karnenin listesinde yazıyor.';
    case 'ceki': return 'Karnenin genel listesi çeki listesinin yerini tutuyor.';
    case 'proforma': return 'Proforma bir tekliftir, satışı göstermez. Ben kesin faturayı isterim.';
    case 'saglik': return `Bu sertifika hayvansal ürünler için. ${ad} için gerekmez.`;
    case 'bitki': return `Bu sertifika taze meyve, sebze ve bitki için. ${ad} için gerekmez.`;
    case 'tehlike': return 'Yükünüz tehlikeli madde değil. Bu beyan boşuna alarm verir.';
    case 'izin': return 'Yükünüz ölçü sınırlarının içinde, özel izin gerekmez.';
    default: return 'Bu belge bu sevkiyatta gerekmiyor.';
  }
}
/** Eksik belge için memurun ipucu: adını söylemez, ne aradığını söyler */
export function ipucu(is, mod, b) {
  const y = YUK[is.yuk], k = yonu(is);
  return { fatura: 'Malın bedelini ve teslim şeklini nereden göreceğim?', ceki: `Kaç ${y.birim} var, kaç kilo? Bunu gösteren liste yok.`, atr: 'Mal AB’ye vergisiz girecek. Serbest dolaşımda olduğunu gösteren belge nerede?', eur1: k.grup === 'ab' ? `${y.kisa} tarım ürünü. AB’deki alıcının vergi indirimi alması için menşeini kanıtlayan bir belge gerekir.` : `${k.ulke} ile serbest ticaret anlaşmamız var. İndirimden yararlanacak belge eksik.`, mense: is.ithalat ? 'Malın nerede üretildiğini gösteren, oradaki odanın onayladığı belge eksik.' : 'Malın nerede üretildiğini gösteren, odanın onayladığı belge eksik.', cmr: `Kara yoluyla ${is.ithalat ? 'geldiniz' : 'gidiyorsunuz'}. Taşımacının imzaladığı senet nerede?`, cim: 'Trenin taşıma senedi eksik.', awb: 'Uçağın taşıma senedi eksik.', konsimento: 'Malın size ait olduğunu gösteren deniz taşıma senedi nerede?', tir: `Birkaç ülkeden ${is.ithalat ? 'geçtiniz' : 'geçeceksiniz'}. Oralardaki vergiyi teminat altına alan karne nerede?`, saglik: 'Bu bir gıda. İnsan tüketimine uygun olduğunu kim onayladı?', tehlike: `Üstünde ${y.un} yazıyor. Tehlike sınıfını ve acil durum telefonunu gösteren beyan nerede?`, istif: 'Tehlikeli yükün konteynere kurallara uygun dizildiğini kim imzaladı?', izin: `${y.tek ? metre(y.tek[1]) : ''} metre eninde yükle bu yola çıkmanız için bir izin gerekir.`, ata: 'Mal geri dönecekse vergisiz girip çıkmasını sağlayan bir karne olmalı.' }[b];
}
const CEZBEDEN = ['atr', 'eur1', 'mense', 'proforma', 'konsimento', 'cmr', 'ordino', 'ata', 'awb', 'tir', 'cim', 'bitki', 'saglik', 'fatura', 'ceki'];
/** Evrak çantası: gerekenler ile akla yatkın yanlışlar, karışık sırada */
export function canta(is, mod, tohum = 7) {
  const g = gerekli(is, mod), n = Math.max(8, g.length + 4), y = YUK[is.yuk], gec = (b) => !g.includes(b) && !(b === 'fatura' && !y.gecici) && !(b === 'ceki') && !(b === 'proforma' && y.gecici) && !(b === 'bitki' && y.tur === 'tarim') && !(b === 'saglik' && y.tur === 'tarim');
  // ihracatta konşimento denizde, ithalatta ordino hep çantada: en öğretici iki yanlış
  const once = is.ithalat ? ['ordino', 'atr'] : mod === 'deniz' ? ['konsimento'] : [], L = [...new Set([...once, ...CEZBEDEN])].filter(gec).slice(0, n - g.length), r = rast(tohum), H = [...g, ...L];
  for (let i = H.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [H[i], H[j]] = [H[j], H[i]]; } return H;
}

/* ---------- sevkiyatın yazılı bilgileri ---------- */

export const plaka = '55 LJ 260';
/** Konteyner ya da araç numarası */
export const birimNo = (is, sira, arac) => { if (!ARAC[arac]?.kod) return plaka; const on = `EMRU${String(700000 + sira * 1373).slice(-6)}`; return `${on.slice(0, 4)} ${on.slice(4)} ${kontrol(on)}`; };
const basamakBoz = (s) => { const R = [...s].map((c, i) => [c, i]).filter(([c]) => /\d/.test(c)); for (let i = R.length - 2; i >= 0; i--) if (R[i][0] !== R[i + 1][0] && !(R[i + 1][0] === '0' && i === 0)) { const d = [...s]; [d[R[i][1]], d[R[i + 1][1]]] = [d[R[i + 1][1]], d[R[i][1]]]; return d.join(''); } return s.replace(/0/, '1'); };
/** Doğru bilgiler ve bir belgede yanlış yazılan: {belge, alan, yanlis} */
export function bilgiler(is, mod, arac, sira, sirket) {
  const y = YUK[is.yuk], n = YER[is.n], v = YER[is.v], B = { kap: `${sayi(y.kap)} ${y.birim}`, kg: kg(y.kg), birim: birimNo(is, sira, arac), varis: `${v.ad}, ${v.ulke}`, cikis: `${n.ad}, ${n.ulke}`, mal: y.ad, m3: m3(y.m3), un: y.un ? `${y.un}, sınıf ${y.sinif}` : '', teslim: teslimYaz(is, mod), sirket,
    taraf: `${n.ad} → ${v.ad}`, taraf1: is.musteri, mensei: is.ithalat ? n.ulke : 'Türkiye', kapkg: `${sayi(y.kap)} ${y.birim}, ${kg(y.kg)}`, isi: y.isi ? `${derece(y.isi)} °C` : '', en: y.tek ? `${metre(y.tek[1])} m` : '', boyu: y.tek ? `${metre(0.9 + y.tek[2])} m` : '', yon: `${n.ad} – ${v.ad}` };
  const g = gerekli(is, mod), h = is.hata && g.includes(is.hata[0]) ? is.hata : null;
  return { B, hata: h ? { belge: h[0], alan: h[1], yanlis: basamakBoz(B[h[1]]) } : null };
}
/** Belgenin üstünde yazan satırlar: [kutu adı, bilgi anahtarı ya da hazır metin] */
export const ALANLAR = {
  fatura: [['Satıcı → alıcı', 'taraf'], ['Malın cinsi', 'mal'], ['Miktar', 'kap'], ['Teslim şekli', 'teslim'], ['Varış', 'varis']],
  ceki: [['Malın cinsi', 'mal'], ['Kap adedi', 'kap'], ['Brüt ağırlık', 'kg'], ['Hacim', 'm3'], ['Araç ya da konteyner', 'birim']],
  atr: [['5. İhraç ülkesi', '*Türkiye'], ['6. Varış ülkesi', 'varis'], ['10. Eşyanın tanımı', 'mal'], ['10. Kap adedi', 'kap'], ['11. Brüt ağırlık', 'kg']],
  eur1: [['4. Menşe ülkesi', '*Türkiye'], ['5. Varış ülkesi', 'varis'], ['8. Eşyanın tanımı', 'mal'], ['8. Kap adedi', 'kap'], ['9. Brüt ağırlık', 'kg']],
  mense: [['Menşe ülkesi', 'mensei'], ['Varış', 'varis'], ['Eşyanın tanımı', 'mal'], ['Kap adedi', 'kap'], ['Miktar', 'kg']],
  cmr: [['3. Teslim yeri', 'varis'], ['4. Yükleme yeri', 'cikis'], ['7. Kap adedi', 'kap'], ['11. Brüt ağırlık', 'kg'], ['Araç plakası', 'birim']],
  cim: [['Gönderme yeri', 'cikis'], ['Varış yeri', 'varis'], ['Konteyner numarası', 'birim'], ['Kap adedi', 'kap'], ['Brüt ağırlık', 'kg']],
  awb: [['Kalkış', 'cikis'], ['Varış', 'varis'], ['Parça', 'kap'], ['Brüt ağırlık', 'kg'], ['Taşıyan acente', 'sirket']],
  konsimento: [['Yükleme limanı', 'cikis'], ['Boşaltma limanı', 'varis'], ['Konteyner numarası', 'birim'], ['Kap adedi', 'kap'], ['Brüt ağırlık', 'kg']],
  tir: [['Karne hamili', 'sirket'], ['Hareket', 'cikis'], ['Varış', 'varis'], ['Araç plakası', 'birim'], ['Kap ve ağırlık', 'kapkg']],
  ata: [['Kullanım amacı', '*Fuar ve sergi'], ['Hamil', 'taraf1'], ['Geçerlilik', '*En çok bir yıl'], ['Genel liste', 'kap'], ['Toplam ağırlık', 'kg']],
  saglik: [['Ürün', 'mal'], ['Koruma sıcaklığı', 'isi'], ['Kap adedi', 'kap'], ['Net uygunluk', '*İnsan tüketimine uygundur'], ['Varış', 'varis']],
  tehlike: [['UN numarası ve sınıfı', 'un'], ['Taşıma adı', '*PAINT (boya), alevlenir'], ['Kap adedi', 'kap'], ['Brüt ağırlık', 'kg'], ['Araç ya da konteyner', 'birim']],
  istif: [['Konteyner ya da araç', 'birim'], ['Kap adedi', 'kap'], ['Sabitleme', '*Kayış ve takozla'], ['Etiketler', '*Dört yanda, sınıf 3'], ['Varış', 'varis']],
  izin: [['Yükün eni', 'en'], ['Yerden yüksekliği', 'boyu'], ['Güzergâh', 'yon'], ['Araç plakası', 'birim'], ['Eskort', '*Zorunlu']],
  ordino: [['Acente', '*Gemi acentesi'], ['Teslim yeri', 'varis'], ['Konteyner numarası', 'birim'], ['Kap adedi', 'kap'], ['Teslim alacak', 'taraf1']],
  proforma: [['Konu', '*Fiyat teklifi'], ['Malın cinsi', 'mal'], ['Miktar', 'kap'], ['Teslim şekli', 'teslim'], ['Geçerlilik', '*Otuz gün']],
  bitki: [['Bitki ya da ürün', 'mal'], ['Menşe', '*Türkiye'], ['Kap adedi', 'kap'], ['Varış', 'varis'], ['İlaçlama', '*Yapılmadı']],
};

/* ---------- yükleme talimatı ---------- */

/** Talimatta sizin dolduracağınız satırlar: [{ad, soru, secenek: [{y, iyi, s}]}] */
export function talimat(is, mod, arac) {
  const y = YUK[is.yuk], a = ARAC[arac], L = [];
  if (is.ithalat && mod === 'deniz') { const p = Math.round(navlun(is, mod, arac)), q = p + 150; L.push({ k: 'serbest', ad: 'Navlun teklifi', soru: 'Hat iki teklif verdi. Depo konteyneri on günde çekebiliyor, serbest süreyi aşan her gün 95 €. Hangisi ucuz?', secenek: [
    { y: `Navlun ${avro(p)}, serbest süre 5 gün`, iyi: 0, para: -475, not: 'Demuraj, 5 gün', s: `${sayi(p)} + 5 gün × 95 = ${avro(p + 475)}. Ucuz görünen teklif pahalı çıktı.` }, { y: `Navlun ${avro(q)}, serbest süre 14 gün`, iyi: 2, para: -150, not: 'Uzun serbest süre farkı', s: `On gün serbest sürenin içinde kalıyor, toplam ${avro(q)}.` }] }); }
  if (y.gecici) L.push({ k: 'liste', ad: 'Karnenin genel listesi', soru: 'Fuarda dağıtılacak 2.000 broşür ile ikramlık fındık listeye yazılsın mı?', secenek: [
    { y: 'Hayır, dağıtılıp tüketilecek eşya karneye yazılmaz.', iyi: 2, s: 'Doğru. Karnedeki her şey eksiksiz geri dönmek zorunda.' }, { y: 'Evet, araçta ne varsa yazılsın.', iyi: 0, s: 'Dönüşte broşürler olmayacak. Eksik çıkan eşyanın vergisi istenir. Listeden çıkardım.' }] });
  if (y.isi) L.push({ k: 'isi', ad: 'Sıcaklık', soru: 'Soğutucu kaç dereceye ayarlansın?', secenek: [
    { y: '+4 °C', iyi: 0, s: 'Bu, taze balığın derecesi. Donmuş yük çözülür. −18’e çektim.' }, { y: '−18 °C', iyi: 2, s: 'Donmuş gıdanın derecesi budur.' }, { y: '0 °C', iyi: 0, s: 'Sıfır derecede donmuş balık yavaş yavaş çözülür. −18’e çektim.' }] });
  if (y.sinif) L.push({ k: 'etiket', ad: 'Tehlike etiketi', soru: `${y.un}, alevlenir sıvı. ${a.kod ? 'Konteynerin dört yanına' : mod === 'hava' ? 'Koliye' : 'Araca'} hangi etiket konacak?`, gor: 'etiket', secenek: [
    { y: 'Sınıf 3', e: '3', iyi: 2, s: 'Kırmızı baklava, alev işareti: alevlenir sıvı.' }, { y: 'Sınıf 8', e: '8', iyi: 0, s: 'Bu, aşındırıcı maddenin etiketi. Sınıf 3 ile değiştirdim.' }, { y: 'Sınıf 2.2', e: '2.2', iyi: 0, s: 'Bu, yanmaz ve zehirsiz gazın etiketi. Sınıf 3 ile değiştirdim.' }] });
  if (y.dik) L.push({ k: 'isaret', ad: 'Koli işareti', soru: 'Buzdolabı kolisinde ekibin en çok hangi işarete dikkat etmesi gerekir?', gor: 'isaret', secenek: [
    { y: 'Bu yüzü yukarı', e: 'yukari', iyi: 2, s: 'Dolap yatırılırsa kompresördeki yağ boruya kaçar. Hep dik durmalı.' }, { y: 'Kuru tutun', e: 'semsiye', iyi: 0, s: 'Bu da doğru bir işaret ama dolabı bozan ıslanmak değil, yatmaktır. Ekibi uyardım.' }, { y: 'İstif sınırı', e: 'istif', iyi: 0, s: 'Kaç kat dizileceğini söyler. Asıl tehlike yatırılması. Ekibi uyardım.' }] });
  if (y.kirilir) L.push({ k: 'isaret', ad: 'Koli işareti', soru: 'Cam eşya kolisinde hangi işaret olmalı?', gor: 'isaret', secenek: [
    { y: 'Kuru tutun', e: 'semsiye', iyi: 0, s: 'Cam sudan korkmaz, darbeden korkar. Kadeh işaretiyle değiştirdim.' }, { y: 'Kırılacak eşya', e: 'kadeh', iyi: 2, s: 'Kadeh işareti: dikkatli taşıyın.' }, { y: 'İstif sınırı', e: 'istif', iyi: 0, s: 'Kaç kat dizileceğini söyler. Kırılacak eşyanın işareti kadehtir, ekledim.' }] });
  if (y.nem && a.kod) L.push({ k: 'nem', ad: 'Nem', soru: `${mod === 'demir' ? 'Konteyner gündüz ısınıp gece soğurken' : 'Konteyner sıcak denizden soğuğa geçerken'} tavanı terler. Fındığı nasıl korursunuz?`, secenek: [
    { y: 'Tavana ve yanlara nem tutucu torba astırırım.', iyi: 2, s: 'Torbalar yol boyunca havadaki nemi çeker.' }, { y: 'Vakumlu koliye nem işlemez, bir şey yapmam.', iyi: 0, s: 'Vakum fındığı korur ama ıslanan karton çöker, koliler devrilir. Torba astırdım.' }, { y: 'Kapıyı aralık bıraktırırım, hava alsın.', iyi: 0, s: `Kapısı açık konteyner mühürlenmez, ${mod === 'demir' ? 'trene' : 'gemiye'} alınmaz. Kapattırıp torba astırdım.` }] });
  if (y.tek && y.tek[1] > 2.34) L.push({ k: 'bag', ad: 'Sabitleme', soru: '28 tonluk makine tabana nasıl bağlansın?', secenek: [
    { y: 'Zincir ve gergiyle, altına kaymaz mat serilerek.', iyi: 2, s: 'Fren anında yük öne doğru ağırlığının yüzde sekseni kadar bir kuvvetle kayar. Zincir bunu karşılar.' }, { y: 'Dört köşeden halatla.', iyi: 0, s: 'Halat gerilir ve uzar, makine ilk frende oynar. Zincirle bağlattım.' }, { y: 'Ağır zaten, kendi yerinde durur.', iyi: 0, s: 'Ağırlık arttıkça frende iten kuvvet de artar. Zincirle bağlattım.' }] });
  if (arac === 'tente') L.push({ k: 'muhur', ad: 'Mühür', soru: 'Tenteli dorse gümrükte nasıl mühürlenir?', secenek: [
    { y: 'Tentenin bütün halkalarından geçen TIR halatının ucuna mühür takılır.', iyi: 2, s: 'Halat kesilmeden hiçbir halka açılmaz.' }, { y: 'Yalnız arka kapıya mühür takılır.', iyi: 0, s: 'Yan tente açılıp kapanır, mühür bir şeyi korumaz. Halatı geçirttim.' }, { y: 'Mühür yalnız konteynere takılır.', iyi: 0, s: 'Yurt dışına çıkan dorse de mühürlenir. Halatı geçirttim.' }] });
  if (mod === 'hava' && !y.gecici) { const h = Math.round(y.m3 * 167), e = esas(y), S = [...new Set([y.kg, h, Math.round(y.m3 * 333)])].sort((p, q) => p - q);
    L.push({ k: 'esas', ad: 'Ücrete esas ağırlık', soru: `Yük ${kg(y.kg)}, ${m3(y.m3)}. Hava yolunda 1 m³ yük 167 kg sayılır. Ücret kaç kilodan alınır?`, secenek: S.map((v) => ({ y: kg(v), iyi: v === e ? 2 : 0, s: v === e ? (h > y.kg ? `Hacmin karşılığı ${kg(h)}, tartıdan büyük. Ücret hacimden alınır.` : `Tartı ${kg(y.kg)}, hacmin karşılığından büyük. Ücret tartıdan alınır.`) : `${m3(y.m3)} × 167 = ${kg(h)}, tartı ${kg(y.kg)}. Büyük olan alınır: ${kg(e)}.` })) }); }
  if (mod === 'deniz' && a.kod && !is.ithalat) { const t = y.kg + a.dara, S = [y.kg, t, a.kg + a.dara].sort((p, q) => p - q);
    L.push({ k: 'vgm', ad: 'Doğrulanmış brüt ağırlık (VGM)', soru: `Yük ${kg(y.kg)}, boş konteyner ${kg(a.dara)}. Hatta kaç kilo bildirirsiniz?`, secenek: S.map((v) => ({ y: kg(v), iyi: v === t ? 2 : 0, s: v === t ? 'Yük ile konteynerin kendi ağırlığı birlikte bildirilir. Bildirilmeyen konteyner gemiye alınmaz.' : v === y.kg ? `Boş konteynerin ${kg(a.dara)} ağırlığını unuttunuz. Kantar ${kg(t)} gösterdi, düzelttim.` : `Bu, konteynerin alabileceği en yüksek ağırlık. Kantar ${kg(t)} gösterdi, düzelttim.` })) }); }
  return L.slice(0, 3);
}

/* ---------- olaylar, varış ---------- */

const COK = { koli: 'koliler', varil: 'variller', sandık: 'sandıklar', parça: 'parçalar' };
/** Süslü ayraçları doldurur; bilinmeyeni olduğu gibi bırakır */
const doldur = (s, D) => s.replace(/\{(\w+)\}/g, (h, k) => D[k] ?? h);
/** Bu işte bu yolda ne olacak: yolda, muayenede ya da varışta */
export function olayi(is, mod) {
  const k = mod === is.mod || OLAY[is.olay].an !== 'yol' ? is.olay : OLAY_HAVUZ[mod][0], o = OLAY[k], Y = yolu(is)[mod], y = YUK[is.yuk], uzar = Y.kapali ? Math.round(Y.kapali - Y.gun) : 19;
  const g = (x) => (x === 'uzar' ? uzar : x === 'uzar2' ? uzar + 9 : x || 0), B = { uzar: sayi(uzar), e: YER[is.v].e, kg: kg(y.kg), birim: y.birim, Kaplar: bas(COK[y.birim]), sonuc: is.sonuc ? ` ${is.sonuc}` : '', ...o.yol?.[mod] }, d = (s) => doldur(s, B);
  return { ...o, k, metin: d(o.metin), secenek: o.secenek.map((s) => ({ ...s, y: d(s.y), s: d(s.s), gun: g(s.gun), para: s.para || 0 })) };
}
/** Sorunun seçenekleri her işte başka sırada: [ilk sıradaki yeri, seçenek] */
export const karistir = (L, tohum) => { const r = rast(tohum), S = L.map((s, i) => ({ ...s, i })); for (let i = S.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [S[i], S[j]] = [S[j], S[i]]; } return S; };
/** Malın varışta görülen hasarı: gittiği yola, yolda çıkan olaya ve yüke göre bir cümle */
export function hasar(is, mod, olay) {
  const y = YUK[is.yuk], tek = y.kap === 1, k = olay === 'firtina' && y.birim !== 'varil' ? 'firtina' : olay === 'ray' ? 'ray' : mod;
  return doldur(HASAR[k], { ezik: tek ? (y.birim === 'sandık' ? 'sandığın bir köşesi kırılmış' : 'kapağı ezilmiş') : `birkaç ${y.birim} ezilmiş`, islak: tek ? `${y.birim} ıslanmış` : `birkaç ${y.birim} ıslanmış` });
}
/** Varışta sorulan soru. Teslim şekli yola göre değişmişse yeni şekil sorulur */
export function varisi(is, mod = is.mod, olay = '', tohum = 0) {
  const t = teslimi(is, mod), n = YER[is.n], v = VARIS[is.varis === 'karne' || (is.varis && mod === 'deniz') ? is.varis : t === 'FCA' && (t !== is.teslim || tohum % 2) ? 'FCA_risk' : t], d = (s) => doldur(s, { yer: n.ad, yerde: n.d, hasar: hasar(is, mod, olay) });
  return { ...v, metin: d(v.metin), soru: d(v.soru), secenek: v.secenek.map((s) => ({ ...s, y: d(s.y) })) };
}

/* ---------- puan ---------- */

/** Müşterinin gecikme için kestiği para: günü ücretin yüzde 18'i, en az yarım gün, en çok ücretin tamamı */
export const GECIKME = 0.18;
export const kesinti = (is, gec) => (gec > 0.05 ? Math.round(Math.min(1, GECIKME * Math.max(0.5, gec)) * is.gelir) : 0);
/** Biten işin hesabı. d: {mod, arac, gun, ceza: [[ad, para]], evrakHata, planHata} */
export function hesapla(is, d) {
  const nav = Math.round(navlun(is, d.mod, d.arac)), gec = Math.max(0, d.gun - is.sure), kes = kesinti(is, gec);
  const satir = [['Müşterinin ödediği', is.gelir], [`Navlun, ${kucuk(ARAC[d.arac].ad)}`, -nav], ['Yükleme ve depo', -SABIT.depo], [YUK[is.yuk].gecici ? 'Karne ve gümrük işleri' : 'Gümrük müşaviri', -SABIT.musavir], ...d.ceza.filter(([, p]) => p).map(([a, p]) => [a, p]), ...(kes ? [[`Gecikme kesintisi, ${gunYaz(gec)}`, -kes]] : [])];
  const kar = satir.reduce((s, [, p]) => s + p, 0), yildiz = { zaman: gec <= 0.05, evrak: d.evrakHata === 0, plan: d.planHata <= 1 && kar > 0 };
  return { satir, kar, gec, yildiz, n: +yildiz.zaman + +yildiz.evrak + +yildiz.plan };
}
export const duzey = (y) => { let i = 0; DUZEY.forEach(([n], k) => { if (y >= n) i = k; }); return { ad: DUZEY[i][1], sira: i, sonraki: DUZEY[i + 1] }; };
export const acikMi = (i, biten) => biten >= ACILIR[i];

/* ---------- serbest iş ---------- */

/** Rastgele ama tutarlı bir iş: yük ile yer uyar, süre ve ücret en uygun yola göre çıkar */
export function serbest(tohum) {
  const r = rast(tohum), al = (L) => L[Math.floor(r() * L.length)];
  for (let dene = 0; dene < 60; dene++) {
    const yuk = al(SERBEST.yuk), v = al(SERBEST.yer), y = YUK[yuk], g = YER[v].grup; if (g === 'sta' && y.tur !== 'sanayi') continue;
    const is = { kimlik: `s${tohum}`, serbest: true, yuk, n: 'samsun', v, musteri: `${YER[v].d}ki alıcı` }, S = yollar(is).filter((s) => !s.engel); if (S.length < 2) continue;
    const acil = y.kap === 1 || r() < 0.3, P = [...S].sort((p, q) => p.para - q.para), H = [...S].filter((s) => s.mod !== 'hava' || y.kap === 1).sort((p, q) => p.gun - q.gun), sec = acil ? H[0] : P[0]; if (!sec) continue;
    is.mod = sec.mod; is.sure = Math.max(2, Math.ceil(sec.gun + (acil ? 0.9 : Math.max(2.5, sec.gun * 0.25)))); is.gelir = Math.ceil((sec.para + SABIT.depo + SABIT.musavir) * (1.28 + r() * 0.12) / 50) * 50 + 250;
    is.teslim = sec.mod === 'deniz' ? al(['FOB', 'CFR', 'CIF']) : al(['FCA', 'CPT', 'CIP', 'DAP', 'DDP']); is.olay = OLAY_HAVUZ[sec.mod][0]; if (sec.mod === 'kara' && g === 'ab') is.olay = r() < 0.5 && v !== 'kostence' ? 'kuyruk' : 'sofor'; /* Köstence’ye Trieste’den gidilmez */ if (sec.mod === 'demir' && g === 'dis') is.olay = 'ray'; if (y.isi && sec.mod === 'deniz') is.olay = 'isi'; if (sec.mod === 'hava') is.olay = r() < 0.5 ? 'yer' : 'sis';
    const G = gerekli(is, sec.mod).filter((b) => ALANLAR[b].some(([, a]) => a === 'kap' || a === 'kg')); if (r() < 0.7) { const b = al(G); is.hata = [b, ALANLAR[b].some(([, a]) => a === 'kg') && r() < 0.5 ? 'kg' : ALANLAR[b].some(([, a]) => a === 'kap') && y.kap > 9 ? 'kap' : 'kg']; if (!ALANLAR[b].some(([, a]) => a === is.hata[1])) delete is.hata; }
    is.kapi = [y.tur === 'hayvansal' ? 'BALIK HALİ' : 'TESLİMAT DEPOSU', 'depo', '#1f63a8']; is.ad = `${y.kisa}, ${YER[v].ad}`; is.mektup = `${sayi(y.kap)} ${y.birim} ${y.ad}, ${kg(y.kg)}, ${m3(y.m3)}. ${bas(gunYaz(is.sure))} içinde ${YER[v].e} varmalı. ${acil ? 'Alıcı bekliyor, gecikme olmasın.' : 'Süre rahat, navlun uygun olsun.'}`;
    return is;
  }
  return null;
}
export { YER, MOD, ARAC, ARACLARI, YUK, EVRAK, ISLER, SERBEST, OLAY };
