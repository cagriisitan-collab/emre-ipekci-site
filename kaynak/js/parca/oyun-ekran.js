// Lojistik oyununun ekran parçaları: konuşma, belge kâğıdı, araç çizimi, hesap tablosu. Hepsi HTML metni döndürür.
import { EVRAK } from '../../veri/oyun.mjs';
import { ALANLAR, plaka } from './oyun-kural.js';
import { kacir } from './metin.js';

export const gorsel = (ad) => new URL(`../gorsel/oyun/${ad}.svg`, import.meta.url).href;
const KIM = { depocu: 'Depo şefi', memur: 'Gümrük memuru', kaptan: 'Kaptan', sofor: 'Şoför', makinist: 'Makinist', acente: 'Acente', musteri: 'Müşteri' };
/** Konuşan kişi: resmi, adı, sözü. ad verilmezse görevi yazar */
export const konusma = (kim, soz, { ad, resim, ek = '' } = {}) => `<div class="oy-konus" data-kim="${kim}"><img src="${gorsel(resim || kim)}" alt="" width="64" height="64"><div><b>${kacir(ad || KIM[kim])}</b>${soz ? `<p>${kacir(soz)}</p>` : ''}${ek}</div></div>`;

/** Belgenin başlık şeridi: konteyneri paylaşan yüklerin renkleri (veri/renk.mjs YUK_RENK), tehlike beyanı kırmızı */
const SERIT = { fatura: 0, ceki: 3, atr: 1, eur1: 7, mense: 4, cmr: 2, cim: 6, awb: 0, konsimento: 3, tir: 5, ata: 7, saglik: 5, istif: 6, izin: 5, ordino: 6, proforma: 4, bitki: 1 };
const SERIT_RENK = ['#1f63a8', '#2f7d52', '#b93a78', '#17808a', '#8a5f3c', '#b4531c', '#56728f', '#6f7d35'];
export const serit = (b) => (b in SERIT ? `--r:${SERIT_RENK[SERIT[b]]};--c:url(#p-${SERIT[b]})` : '--r:var(--kirmizi);--c:url(#z-kirmizi)');

const PLAKALI = new Set(['cmr', 'tir', 'izin']);
/** Belgede bir satırın değeri. hata: {belge, alan, yanlis} düzeltilmediyse yanlış değer yazar */
export function deger(b, [ad, k], B, hata) {
  if (k[0] === '*') return k.slice(1); if (hata && hata.belge === b && hata.alan === k) return hata.yanlis;
  if (k === 'birim') { if (PLAKALI.has(b)) return plaka; if (/^Konteyner num/.test(ad) && B.birim === plaka) return 'Yazılmamış'; }
  return B[k] || 'Yazılmamış';
}
/** Kâğıt üstünde belge. secim: satırlar düğme olur */
export function belge(b, B, hata, { secim = false, damga = '' } = {}) {
  const E = EVRAK[b], sat = (a) => { const v = deger(b, a, B, hata); return secim ? `<li><button type="button" data-alan="${a[1]}" data-ad="${a[0]}" aria-pressed="false"><span>${a[0]}</span><b>${kacir(v)}</b></button></li>` : `<li><span>${a[0]}</span><b>${kacir(v)}</b></li>`; };
  return `<article class="oy-kagit" style="${serit(b)}"><header><b>${E.ad}</b><p><span lang="en">${E.en}</span><i aria-hidden="true">ÖRNEK</i></p></header><ul>${ALANLAR[b].map(sat).join('')}</ul><footer>Düzenleyen: ${E.kim}</footer>${damga ? `<em class="oy-damga ${damga}">${damga === 'uygun' ? 'UYGUN' : 'İADE'}</em>` : ''}</article>`;
}
/** İş emri: belgeler bununla karşılaştırılır */
export const isEmri = (B, no) => `<article class="oy-kagit oy-emir"><header><b>İş emri ${no}</b><p>Doğru bilgiler burada</p></header><ul>${[['Yük', B.mal], ['Kap', B.kap], ['Brüt ağırlık', B.kg], ['Hacim', B.m3], ['Araç ya da konteyner', B.birim], ['Çıkış', B.cikis], ['Varış', B.varis], ['Teslim şekli', B.teslim], ['Tehlikeli madde', B.un], ['Sıcaklık', B.isi]].filter(([, v]) => v).map(([a, v]) => `<li><span>${a}</span><b>${kacir(v)}</b></li>`).join('')}</ul></article>`;

/* ---------- araç çizimleri: yandan görünüş, 72×30 ---------- */
const TEKER = (...L) => L.map((x) => `<circle cx="${x}" cy="26" r="3"/>`).join(''), OLUK = (x0, x1, y0, y1, a = 4) => { let s = ''; for (let x = x0 + a; x < x1 - 1; x += a) s += `M${x} ${y0}V${y1}`; return `<path d="${s}" stroke-width="1" opacity=".55"/>`; };
const kutu = (x, y, w, h, d = '') => `<path d="M${x} ${y}h${w}v${h}h-${w}z"${d}/>`, TIR = '<path d="M57 24V11h7l5 6v7z"/><path d="M2 24h67"/>' + TEKER(8, 14, 20, 48, 63);
const CIZIM = {
  dc20: kutu(20, 7, 32, 16) + OLUK(20, 52, 9, 21), hc40: kutu(4, 5, 64, 19) + OLUK(4, 68, 7, 22), rf40: kutu(4, 5, 64, 19) + '<path d="M60 5v19M62 9h4M62 12h4M62 15h4M62 18h4"/><path d="M28 10v9M24 12.500l8 4M32 12.500l-8 4"/>',
  ot40: '<path d="M4 8v16h64V8"/><path d="M4 8c6-3 10 1 16-1s10 2 16 0 10 1 16-1 10 1 16 2" stroke-dasharray="3 2"/>' + OLUK(4, 68, 11, 22), fr40: '<path d="M4 6v18h64V6M4 20h64"/><path d="M4 6h3v14M68 6h-3v14"/>', tk20: '<path d="M18 5v19h36V5zM18 5l5 4M54 5l-5 4M18 24l5-4M54 24l-5-4"/><rect x="21" y="8.500" width="30" height="12" rx="6"/>',
  van: '<path d="M14 24V11q0-3 3-3h26q3 0 5 3l5 6 5 1.500V24z"/><path d="M44 11v6h9"/>' + TEKER(24, 49), kamyon: kutu(8, 6, 40, 17) + '<path d="M50 23V10h8l5 6v7M6 23h57"/>' + TEKER(17, 24, 56), tente: kutu(2, 4, 52, 18) + '<path d="M2 8c4 3 6-1 9 0s6 2 9 0 6-1 9 0 6 2 9 0 6-1 9 0 4 1 7 0" stroke-width="1.200"/>' + TIR,
  frigo: kutu(2, 4, 52, 18) + '<path d="M54 6h3v8h-3M26 8.500v9M22 11l8 4M30 11l-8 4"/>' + TIR, lowbed: '<path d="M2 17h12l3 6h26l3-6h12M50 17V9h9l6 6v9H50"/>' + TEKER(5, 11, 53, 61) + kutu(20, 9, 20, 12, ' stroke-dasharray="3 2"'),
  karton: '<path d="M22 9h28v16H22zM22 9l5-4h28l-5 4M50 25l5-4V5M36 9v5"/>', sandik0: kutu(22, 6, 28, 18) + '<path d="M22 12h28M22 18h28M26 6v18M46 6v18"/>', sandik15: kutu(22, 4, 28, 17) + '<path d="M22 9.500h28M22 15.500h28M26 4v17M46 4v17M22 25h28M25 21v4M36 21v4M47 21v4"/><path d="M31 10.500h10v4.500H31z" fill="currentColor"/>', palet: '<path d="M10 23h52v3H10zM16 23V12l8-7h24l8 7v11"/><path d="m16 14 9 9M16 20l18-15M25 23 46 5M36 23l18-13M46 23l10-8M28 5l22 18M38 5l18 15" stroke-width="1" opacity=".6"/>', sogukuld: '<path d="M14 25V6h34l10 9v10zM31 9.500v10M26.500 12l9 5M35.500 12l-9 5"/>',
};
export const aracCizim = (k) => `<svg class="oy-cizim" viewBox="0 0 72 30" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${CIZIM[k]}</svg>`;

const YILDIZ = 'M12 2.200l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.400l-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.8z';
/** n / toplam yıldız */
export const yildizlar = (n, t = 3) => `<span class="oy-yildizlar" role="img" aria-label="${t} yıldızdan ${n}">${Array.from({ length: t }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'dolu' : ''}" aria-hidden="true"><path d="${YILDIZ}"/></svg>`).join('')}</span>`;
