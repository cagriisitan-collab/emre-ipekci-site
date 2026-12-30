// Yazı ve haber metni. Düzenleyici metni HTML olarak değil, düğüm ağacı (JSON) olarak kaydeder; HTML'i yalnız buradaki kod üretir.
// Böylece bir hesaba girilse bile sayfaya çalışan kod konamaz: tanınmayan her düğüm, öznitelik ve adres atılır.
import { kacir, sade } from './js/parca/metin.js';
import { YAZILAR, aile } from './veri/yazitipleri.mjs';
import { belgeTemiz, belgeKarti } from './dosya.mjs';

const EN_COK_DUGUM = 20000, EN_DERIN = 14;
export const EN_COK_GOVDE = 600_000; // karakter

/** Bağlantı adresi güvenliyse kendisi, değilse null */
export function bagTemiz(u) {
  if (typeof u !== 'string') return null;
  u = u.trim(); if (!u || u.length > 2000 || /[\u0000-\u0020"<>\\^`{|}]/.test(u.replace(/ /g, '%20'))) return null;
  u = u.replace(/ /g, '%20');
  if (/^\/(?![/\\])/.test(u) || /^#[^\s]*$/.test(u)) return u;
  if (/^mailto:[^\s@?]+@[^\s@?]+(\?[^\s]*)?$/i.test(u) || /^tel:\+?[0-9().-]+$/i.test(u)) return u;
  try { const a = new URL(u); return a.protocol === 'https:' || a.protocol === 'http:' ? a.href : null; } catch { return null; }
}
/** Yalnız bu siteye yüklenmiş görseller */
export const gorselTemiz = (u) => (typeof u === 'string' && /^\/medya\/[a-z0-9]{16,64}\.(webp|jpg|png)$/.test(u) ? u : null);
export const videoTemiz = (k) => (typeof k === 'string' && /^[A-Za-z0-9_-]{11}$/.test(k) ? k : null);
/** Metin içi biçimler. Boy ve vurgu hazır seçeneklerden, renk #rrggbb, yazı tipi sitedeki listeden */
export const BOYLAR = { k: 'Küçük', b: 'Büyük', c: 'Çok büyük' }, VURGULAR = { sari: 'Sarı', yesil: 'Yeşil', mavi: 'Mavi', pembe: 'Pembe' }, HIZALAR = { orta: 'Ortala', sag: 'Sağa yasla', iki: 'İki yana yasla' };
export const renkMi = (x) => typeof x === 'string' && /^#[0-9a-f]{6}$/.test(x);
const hiza = (a) => (Object.hasOwn(HIZALAR, a.hiza ?? '') ? { hiza: a.hiza } : {});
const metin = (m, n) => (typeof m === 'string' ? m.slice(0, n) : '');
const tam = (x, a, b, y) => (Number.isInteger(x) && x >= a && x <= b ? x : y);

// düğüm: [içeriği satır içi mi, öznitelik temizleyici]. Temizleyici null dönerse düğüm atılır.
const DUGUM = {
  paragraph: [true, hiza], heading: [true, (a) => ({ level: tam(a.level, 2, 4, 2), ...hiza(a) })],
  blockquote: [false], bullet_list: [false], ordered_list: [false, (a) => ({ order: tam(a.order, 1, 9999, 1) })], list_item: [false],
  horizontal_rule: [null], hard_break: [null],
  image: [null, (a) => { const src = gorselTemiz(a.src); return src && { src, alt: metin(a.alt, 300), yazi: metin(a.yazi, 400), en: tam(a.en, 1, 8000, null), boy: tam(a.boy, 1, 8000, null) }; }],
  video: [null, (a) => { const kod = videoTemiz(a.kod); return kod && { kod, ad: metin(a.ad, 200) }; }],
  dosya: [null, (a) => { const adres = belgeTemiz(a.adres); return adres && { adres, ad: metin(a.ad, 160).trim(), boyut: tam(a.boyut, 1, 3e7, null) }; }],
  table: [false], table_row: [false],
  table_cell: [false, (a) => ({ colspan: tam(a.colspan, 1, 40, 1), rowspan: tam(a.rowspan, 1, 200, 1) })],
};
DUGUM.table_header = DUGUM.table_cell;
const ISARET = {
  strong: () => ({}), em: () => ({}), alti: () => ({}), ustu: () => ({}), link: (a) => { const href = bagTemiz(a?.href); return href && { href }; },
  renk: (a) => renkMi(a?.r) && { r: a.r }, vurgu: (a) => Object.hasOwn(VURGULAR, a?.r ?? '') && { r: a.r }, boy: (a) => Object.hasOwn(BOYLAR, a?.b ?? '') && { b: a.b }, tip: (a) => Object.hasOwn(YAZILAR, a?.y ?? '') && { y: a.y },
};

/** Gelen ağacı denetler ve yalnız tanınan parçalarını döndürür. Ağaç bozuksa hata verir. */
export function govdeTemiz(d) {
  let n = 0;
  const cocuklar = (L, derin) => (Array.isArray(L) ? L.map((x) => temiz(x, derin + 1)).filter(Boolean) : []);
  const temiz = (x, derin) => {
    if (!x || typeof x !== 'object' || typeof x.type !== 'string') throw new Error('Metin okunamadı.');
    if (++n > EN_COK_DUGUM || derin > EN_DERIN) throw new Error('Metin çok uzun ya da çok karışık.');
    if (x.type === 'text') {
      if (typeof x.text !== 'string' || !x.text) return null;
      const o = { type: 'text', text: x.text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '') }, M = [];
      for (const m of Array.isArray(x.marks) ? x.marks : []) { const f = Object.hasOwn(ISARET, m?.type) && ISARET[m.type], a = f && f(m.attrs); if (a && !M.some((y) => y.type === m.type)) M.push(Object.keys(a).length ? { type: m.type, attrs: a } : { type: m.type }); }
      if (M.length) o.marks = M;
      return o.text ? o : null;
    }
    const t = Object.hasOwn(DUGUM, x.type) && DUGUM[x.type]; if (!t) return null;
    const o = { type: x.type };
    if (t[1]) { const a = t[1](x.attrs || {}); if (!a) return null; if (Object.keys(a).length) o.attrs = a; }
    if (t[0] !== null) {
      const c = cocuklar(x.content, derin).filter((y) => t[0] === (y.type === 'text' || y.type === 'hard_break'));
      if (c.length) o.content = c; else if (t[0] === false) return null;
    }
    return o;
  };
  if (d?.type !== 'doc') throw new Error('Metin okunamadı.');
  const c = cocuklar(d.content, 0).filter((y) => y.type !== 'text' && y.type !== 'hard_break');
  return { type: 'doc', content: c.length ? c : [{ type: 'paragraph' }] };
}

const oz = (a) => Object.entries(a).filter(([, d]) => d !== null && d !== undefined && d !== '').map(([k, d]) => ` ${k}="${kacir(d)}"`).join('');
const dis = (u) => (/^https?:/.test(u) ? { target: '_blank', rel: 'noopener' } : {});

/**
 * Temizlenmiş ağaçtan HTML. Bütün metin ve öznitelikler kaçırılır.
 * @param {(r: string) => [string, string]} renk elle seçilen rengin açık ve koyu görünümdeki hâli (gorunum.mjs metinRengi)
 */
export function govdeHtml(d, renk = (r) => [r, r]) {
  const isaret = (h, { type: t, attrs: a }) => {
    switch (t) {
      case 'strong': case 'em': return `<${t}>${h}</${t}>`;
      case 'alti': return `<u>${h}</u>`;
      case 'ustu': return `<s>${h}</s>`;
      case 'link': return `<a${oz({ href: a.href, ...dis(a.href) })}>${h}</a>`;
      case 'renk': { const [x, y] = renk(a.r); return `<span class="yr" style="--y:${x};--yk:${y}">${h}</span>`; }
      case 'vurgu': return `<mark class="m-${a.r}">${h}</mark>`;
      case 'boy': return `<span class="b-${a.b}">${h}</span>`;
      case 'tip': return `<span${oz({ class: 'yt', style: `font-family:${aile(a.y)}` })}>${h}</span>`;
      default: return h;
    }
  };
  const sinif = (x) => (x.attrs?.hiza ? ` class="h-${x.attrs.hiza}"` : '');
  const kullanilan = new Set(), ic = (x) => (x.content || []).map(yaz).join('');
  const kimlik = (x) => { const k = sade(duz(x)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'bolum'; let a = k, i = 2; while (kullanilan.has(a)) a = `${k}-${i++}`; kullanilan.add(a); return a; };
  const hucre = (x, e) => `<${e}${oz({ colspan: x.attrs?.colspan > 1 ? x.attrs.colspan : null, rowspan: x.attrs?.rowspan > 1 ? x.attrs.rowspan : null })}>${ic(x)}</${e}>`;
  function yaz(x) {
    switch (x.type) {
      case 'text': return (x.marks || []).reduceRight(isaret, kacir(x.text));
      case 'paragraph': return x.content ? `<p${sinif(x)}>${ic(x)}</p>` : '';
      case 'heading': return x.content ? `<h${x.attrs.level} id="${kimlik(x)}"${sinif(x)}>${ic(x)}</h${x.attrs.level}>` : '';
      case 'blockquote': return `<blockquote>${ic(x)}</blockquote>`;
      case 'bullet_list': return `<ul>${ic(x)}</ul>`;
      case 'ordered_list': return `<ol${oz({ start: x.attrs.order > 1 ? x.attrs.order : null })}>${ic(x)}</ol>`;
      case 'list_item': return `<li>${ic(x)}</li>`;
      case 'horizontal_rule': return '<hr>';
      case 'hard_break': return '<br>';
      case 'image': return `<figure><img${oz({ src: x.attrs.src, width: x.attrs.en, height: x.attrs.boy })} alt="${kacir(x.attrs.alt)}" loading="lazy" decoding="async">${x.attrs.yazi ? `<figcaption>${kacir(x.attrs.yazi)}</figcaption>` : ''}</figure>`;
      case 'video': return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${x.attrs.kod}" title="${kacir(x.attrs.ad || 'Video')}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
      case 'dosya': return belgeKarti(x.attrs);
      case 'table': return `<div class="tablo-kap" tabindex="0" role="region" aria-label="Tablo"><table>${ic(x)}</table></div>`;
      case 'table_row': return `<tr>${ic(x)}</tr>`;
      case 'table_cell': return hucre(x, 'td');
      case 'table_header': return hucre(x, 'th');
      default: return '';
    }
  }
  return ic(d);
}

/** Metinde seçilmiş yazı tipleri: sayfa bunların dosyalarını da tanıtır */
export const govdeYazilari = (d) => { const S = new Set(), bak = (x) => { for (const m of x.marks || []) if (m.type === 'tip') S.add(m.attrs.y); (x.content || []).forEach(bak); }; bak(d); return [...S]; };

/** Düz metin: özet, arama ve kimlik için */
export const duz = (x) => (x.type === 'text' ? x.text : x.type === 'hard_break' ? ' ' : (x.content || []).map(duz).join(x.type === 'paragraph' || x.type === 'heading' ? '' : ' '));

/** İlk paragraflardan, sözcük ortasında kesilmeyen kısa özet */
export function ozetCikar(d, n = 170) {
  let m = '';
  for (const x of d.content || []) { if (x.type !== 'paragraph') continue; m = `${m} ${duz(x)}`.replace(/\s+/g, ' ').trim(); if (m.length >= n) break; }
  if (m.length <= n) return m;
  const k = m.slice(0, n), b = k.lastIndexOf(' ');
  return `${k.slice(0, b > n * 0.6 ? b : n).replace(/[\s,;:.!?-]+$/, '')}…`;
}
/** Metindeki ilk resim: {src, en, boy} */
export const ilkResim = (d) => { for (const x of d.content || []) { if (x.type === 'image') return x.attrs; const i = x.content && ilkResim(x); if (i) return i; } return null; };
export const ilkGorsel = (d) => ilkResim(d)?.src || '';
