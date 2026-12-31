// Lojistik oyununun sözlerini ve kurallarını dener: node kaynak/oyun-dene.mjs
// Her işi gidebildiği her yolda dolaşır. O yola uymayan bir söz (tırda "gemi", trende "liman"), dolmamış ayraç, nedeni yazılmamış belge ya da uygun aracı olmayan iş varsa yazar.
// Önce derleme gerekir, yolların süreleri orada üretilir: node kaynak/derle.mjs yayin
import * as K from './js/parca/oyun-kural.js';

const B = '(?<![a-zçğıöşü])', YABANCI = {
  kara: new RegExp(`(?<!hava)${B}(gemi|deniz|liman|konteyner|vagon|tren|uçak|uçuş|uçağ|rıhtım)`, 'i'), demir: new RegExp(`${B}(gemi|deniz|liman|tır(?![a-zçğıöşü])|uçak|uçuş|uçağ|şoför|rıhtım)`, 'i'),
  deniz: new RegExp(`${B}(vagon|tren|uçak|uçuş|uçağ|şoför|sınır kapı)`, 'i'), hava: new RegExp(`(?<!hava)${B}(gemi|deniz|liman|vagon|tren|rıhtım)`, 'i'),
};
/** Yolları bilerek karşılaştıran cümleler */
const OLUR = [/^Konşimento deniz taşımasının senedidir\./, /^Hava konşimentosu uçak yükü içindir\./, /^Konteyner taşıttan taşıta içi açılmadan geçer\./, /Tır, tren, uçak ya da gemi fark etmez\.$/, /indirip uçağa verin\.$/, /ro-ro gemisiyle/, /^Tır gemide dinlendi/, /^Mühür yalnız konteynere takılır\.$/];
const sorun = new Map(), yaz = (is, mod, m) => sorun.set(`${mod}: ${m}`, is.serbest ? 'serbest iş' : is.ad); let n = 0;
const bak = (is, mod, ...S) => { for (const s of S) { if (!s || /\{\w+\}|undefined|NaN/.test(s)) yaz(is, mod, `boş ya da dolmamış söz: ${s}`); else if (YABANCI[mod].test(s) && !OLUR.some((r) => r.test(s))) yaz(is, mod, s); } }, secenek = (L) => L.flatMap((s) => [s.y, s.s]);

function gez(is, i) {
  for (const { mod, engel } of K.yollar(is)) {
    if (engel) continue; n++; const A = K.uyanlar(is, mod), g = K.gerekli(is, mod), o = K.olayi(is, mod); if (!A.length) yaz(is, mod, 'uygun araç yok');
    for (const k of K.ARACLARI[mod]) bak(is, mod, K.aracUyar(is, mod, k).neden);
    for (const k of A) for (const t of K.talimat(is, mod, k)) { bak(is, mod, t.soru, ...secenek(t.secenek)); if (t.secenek.filter((s) => s.iyi === 2).length !== 1) yaz(is, mod, `${t.ad}: tek doğru yanıt olmalı`); }
    bak(is, mod, o.metin, o.soru, o.ogret, ...secenek(o.secenek)); for (const b of K.canta(is, mod, i)) bak(is, mod, g.includes(b) ? K.ipucu(is, mod, b) : K.iade(is, mod, b));
    for (const t of [0, 1]) { const v = K.varisi(is, mod, o.k, t); bak(is, mod, v.metin, v.soru, v.ogret, ...secenek(v.secenek)); }
  }
}
K.ISLER.forEach(gez); for (let t = 1; t <= 1500; t++) { const is = K.serbest(t); if (is) gez(is, t); }
console.log(`${n} sevkiyat denendi, ${sorun.size ? `${sorun.size} sorun var:` : 'sorun yok.'}`); for (const [m, ad] of sorun) console.log(`- ${m} (${ad})`); process.exitCode = sorun.size ? 1 : 0;
