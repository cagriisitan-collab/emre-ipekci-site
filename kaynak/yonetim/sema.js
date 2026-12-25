// Düzenleyicinin belge şeması. Düğüm adları ve öznitelikler kaynak/govde.mjs ile aynıdır: sunucu orada olmayanı kabul etmez.
import { Schema, DOMParser, Slice, Fragment } from 'prosemirror-model';
import { tableNodes } from 'prosemirror-tables';
import { govdeHtml, bagTemiz, gorselTemiz, videoTemiz, renkMi, BOYLAR, VURGULAR, HIZALAR } from '../govde.mjs';
import { okunur } from '../gorunum.mjs';
import { belgeTuru, belgeTemiz, boyutYaz } from '../dosya.mjs';
import { YAZILAR, aile } from '../veri/yazitipleri.mjs';
import { h } from './arac.js';

const T = tableNodes({ tableGroup: 'block', cellContent: 'block+', cellAttributes: {} });
const sayi = (d, a) => { const n = parseInt(d.getAttribute(a), 10); return n > 0 && n < 8000 ? n : null; };
/** Bu siteden kopyalanan bir adresin yolu: tarayıcı panoya adresi bütünüyle koyar */
const yolu = (u) => { try { const x = new URL(u, location.origin); return x.origin === location.origin ? x.pathname : ''; } catch { return ''; } };
const resimOku = (i, yazi = '') => { const src = gorselTemiz(yolu(i?.getAttribute('src'))); return src && { src, alt: i.getAttribute('alt') || '', yazi, en: sayi(i, 'width'), boy: sayi(i, 'height') }; };
/** Yapıştırılan ya da yazılan adresteki video kodu */
export const videoKodu = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m && videoTemiz(m[1]); };

/** Metinde seçilen yazı tipini düzenleyiciye de tanıtır; dosya ancak kullanılınca iner */
const tanitilan = new Set();
function yaziTanit(k) { const y = YAZILAR[k]; if (tanitilan.has(k) || !y.aile.startsWith('yz-')) return; tanitilan.add(k); for (const [d, kalin, egik, gen] of y.yuz) document.fonts.add(new FontFace(y.aile, `url(/varlik/yazi/${d})`, { weight: Array.isArray(kalin) ? kalin.join(' ') : String(kalin), style: egik ? 'italic' : 'normal', ...(gen ? { stretch: `${gen[0]}% ${gen[1]}%` } : {}) })); }
const dugumIsaret = (e) => ({ dom: e, contentDOM: e });
const sinifli = (d, on, L) => { const m = [...d.classList].find((c) => c.startsWith(on) && Object.hasOwn(L, c.slice(on.length))); return m ? m.slice(on.length) : null; };
const hizaOku = (d) => { const v = d.dataset.hiza || sinifli(d, 'h-', HIZALAR); return v && Object.hasOwn(HIZALAR, v) ? v : null; }, hizali = (d) => (d.attrs.hiza ? { class: `h-${d.attrs.hiza}`, 'data-hiza': d.attrs.hiza } : {});
const secili = (deger, L, ad) => (deger && Object.hasOwn(L, deger) ? { [ad]: deger } : false);

export const sema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { attrs: { hiza: { default: null } }, content: 'inline*', group: 'block', parseDOM: [{ tag: 'p', getAttrs: (d) => ({ hiza: hizaOku(d) }) }], toDOM: (d) => ['p', hizali(d), 0] },
    heading: { attrs: { level: { default: 2 }, hiza: { default: null } }, content: 'inline*', group: 'block', defining: true, parseDOM: [1, 2, 3, 4, 5, 6].map((n) => ({ tag: `h${n}`, getAttrs: (d) => ({ level: Math.min(4, Math.max(2, n)), hiza: hizaOku(d) }) })), toDOM: (d) => [`h${d.attrs.level}`, hizali(d), 0] },
    blockquote: { content: 'block+', group: 'block', defining: true, parseDOM: [{ tag: 'blockquote' }], toDOM: () => ['blockquote', 0] },
    bullet_list: { content: 'list_item+', group: 'block', parseDOM: [{ tag: 'ul' }], toDOM: () => ['ul', 0] },
    ordered_list: { attrs: { order: { default: 1 } }, content: 'list_item+', group: 'block', parseDOM: [{ tag: 'ol', getAttrs: (d) => ({ order: d.start > 0 ? d.start : 1 }) }], toDOM: (d) => ['ol', d.attrs.order > 1 ? { start: d.attrs.order } : {}, 0] },
    list_item: { content: 'paragraph block*', defining: true, parseDOM: [{ tag: 'li' }], toDOM: () => ['li', 0] },
    horizontal_rule: { group: 'block', parseDOM: [{ tag: 'hr' }], toDOM: () => ['hr'] },
    image: { attrs: { src: {}, alt: { default: '' }, yazi: { default: '' }, en: { default: null }, boy: { default: null } }, group: 'block', draggable: true,
      parseDOM: [{ tag: 'figure', getAttrs: (d) => resimOku(d.querySelector('img'), d.querySelector('figcaption')?.textContent.trim()) || false }, { tag: 'img[src]', getAttrs: (d) => resimOku(d) || false }],
      toDOM: ({ attrs: a }) => ['figure', ['img', { src: a.src, alt: a.alt, ...(a.en ? { width: a.en, height: a.boy } : {}) }], ...(a.yazi ? [['figcaption', a.yazi]] : [])] },
    video: { attrs: { kod: {}, ad: { default: '' } }, group: 'block', draggable: true, parseDOM: [{ tag: 'iframe[src]', getAttrs: (d) => { const kod = videoKodu(d.getAttribute('src')); return kod ? { kod, ad: d.title || '' } : false; } }], toDOM: ({ attrs: a }) => ['div', { class: 'video' }, ['iframe', { src: `https://www.youtube-nocookie.com/embed/${a.kod}`, title: a.ad || 'Video', allowfullscreen: '' }]] },
    dosya: { attrs: { adres: {}, ad: { default: '' }, boyut: { default: null } }, group: 'block', draggable: true,
      parseDOM: [{ tag: 'p.ek', priority: 60, getAttrs: (d) => { const adres = belgeTemiz(yolu(d.querySelector('a')?.getAttribute('href'))); return adres ? { adres, ad: d.querySelector('b')?.textContent.trim() || '', boyut: parseInt(d.dataset.boyut, 10) || null } : false; } }],
      toDOM: ({ attrs: a }) => { const t = belgeTuru(a.adres); return h('p', { class: 'ek', 'data-boyut': a.boyut }, h('a', { href: new URL(a.adres, location.origin).href }, h('span', { class: 'ek-tur', 'data-t': t }, t), h('b', null, a.ad || 'Dosya'), a.boyut && h('span', { class: 'ek-boy' }, boyutYaz(a.boyut)))); } },
    table: { ...T.table, toDOM: () => ['div', { class: 'tablo-kap' }, ['table', ['tbody', 0]]] }, table_row: T.table_row, table_cell: T.table_cell, table_header: T.table_header,
    text: { group: 'inline' },
    hard_break: { inline: true, group: 'inline', selectable: false, parseDOM: [{ tag: 'br' }], toDOM: () => ['br'] },
  },
  marks: {
    link: { attrs: { href: {} }, inclusive: false, parseDOM: [{ tag: 'a[href]', getAttrs: (d) => { const href = bagTemiz(d.getAttribute('href')); return href ? { href } : false; } }], toDOM: (m) => ['a', { href: m.attrs.href }, 0] },
    vurgu: { attrs: { r: {} }, parseDOM: [{ tag: 'mark', getAttrs: (d) => secili(d.dataset.vurgu || sinifli(d, 'm-', VURGULAR) || 'sari', VURGULAR, 'r') }], toDOM: (m) => ['mark', { class: `m-${m.attrs.r}`, 'data-vurgu': m.attrs.r }, 0] },
    tip: { attrs: { y: {} }, parseDOM: [{ tag: 'span[data-tip]', getAttrs: (d) => secili(d.dataset.tip, YAZILAR, 'y') }], toDOM: (m) => { yaziTanit(m.attrs.y); return dugumIsaret(h('span', { class: 'yt', 'data-tip': m.attrs.y, stil: { 'font-family': aile(m.attrs.y) } })); } },
    boy: { attrs: { b: {} }, parseDOM: [{ tag: 'span', getAttrs: (d) => secili(sinifli(d, 'b-', BOYLAR), BOYLAR, 'b') }], toDOM: (m) => ['span', { class: `b-${m.attrs.b}` }, 0] },
    renk: { attrs: { r: {} }, parseDOM: [{ tag: 'span[data-renk]', getAttrs: (d) => (renkMi(d.dataset.renk) ? { r: d.dataset.renk } : false) }], toDOM: (m) => dugumIsaret(h('span', { class: 'yr', 'data-renk': m.attrs.r, stil: { '--y': m.attrs.r, '--yk': okunur(m.attrs.r, '#0b181c') } })) },
    strong: { parseDOM: [{ tag: 'strong' }, { tag: 'b', getAttrs: (d) => d.style.fontWeight !== 'normal' && null }, { style: 'font-weight', getAttrs: (v) => /^(bold(er)?|[6-9]\d{2})$/.test(v) && null }], toDOM: () => ['strong', 0] },
    em: { parseDOM: [{ tag: 'em' }, { tag: 'i' }, { style: 'font-style=italic' }], toDOM: () => ['em', 0] },
    alti: { parseDOM: [{ tag: 'u' }], toDOM: () => ['u', 0] }, ustu: { parseDOM: [{ tag: 's' }, { tag: 'del' }, { tag: 'strike' }], toDOM: () => ['s', 0] },
  },
});

export const bosBelge = () => sema.node('doc', null, [sema.node('paragraph')]);
/** Kayıtlı gövdeden belge. Eski siteden gelen gövde şemaya uymuyorsa HTML üstünden yeniden okunur, içerik kaybolmaz. */
export function belgeOku(govde) {
  if (!govde) return bosBelge();
  try { const d = sema.nodeFromJSON(govde); d.check(); return d; } catch { /* aşağıda onarılır */ }
  const yer = document.implementation.createHTMLDocument('').body; yer.innerHTML = govdeHtml(govde); // govdeHtml her metni kaçırır; ayrıca bu belgede hiçbir şey çalışmaz
  return DOMParser.fromSchema(sema).parse(yer);
}

/* ---------- yapıştırma ---------- */
const boya = document.createElement('canvas').getContext('2d');
/** CSS rengini #rrggbb yapar; tanınmayan, saydam ya da canlı olmayan (siyah, gri, beyaz) renk için '' */
function canliRenk(v) { boya.fillStyle = '#000000'; boya.fillStyle = v; const r = boya.fillStyle; if (!renkMi(r)) return ''; const L = [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16)); return Math.max(...L) - Math.min(...L) >= 48 ? r : ''; }
/** Fosforlu kalem rengini dört seçenekten en yakınına çevirir */
function vurguRengi(v) { const r = canliRenk(v); if (!r) return ''; const [a, b, c] = [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16)), x = Math.max(a, b, c), n = Math.min(a, b, c), t = x === a ? ((b - c) / (x - n)) * 60 : x === b ? 120 + ((c - a) / (x - n)) * 60 : 240 + ((a - b) / (x - n)) * 60, d = (t + 360) % 360; return d >= 30 && d < 75 ? 'sari' : d >= 75 && d < 170 ? 'yesil' : d >= 170 && d < 265 ? 'mavi' : 'pembe'; }
/** Word listeleri paragraf olarak yapışır: gerçek listeye çevrilir. Yapışan resimler sayılır (başka siteden resim alınmaz). */
export function yapisanHtml(html, resimVar) {
  // sayfanın güvenlik kuralı satır içi stili uygulatmaz; stil düz metin olarak okunur, Google Dokümanlar'ın kalın ve eğik yazısı ondan anlaşılır
  const b = new window.DOMParser().parseFromString(html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/\sstyle\s*=\s*(["'])/gi, ' data-stil=$1'), 'text/html'), stil = (e) => e.getAttribute('data-stil') || '';
  for (const y of b.querySelectorAll('script, style, meta, link, title, xml, o\\:p')) y.remove();
  let liste = null;
  for (const p of [...b.querySelectorAll('p')]) {
    const m = stil(p).match(/mso-list:\s*l\d+\s+level(\d)/i); if (!m) { if (p.textContent.trim()) liste = null; continue; }
    const im = [...p.querySelectorAll('span')].find((x) => /mso-list:\s*ignore/i.test(stil(x))), isaret = im?.textContent.trim() || ''; im?.remove();
    const ad = /^[\dA-Za-z]+[.)]/.test(isaret) ? 'ol' : 'ul', duzey = +m[1];
    if (!liste || liste.ad !== ad || liste.p.parentNode !== p.parentNode) { liste = { ad, p, kok: b.createElement(ad), yigin: [] }; p.before(liste.kok); liste.yigin = [liste.kok]; liste.p = liste.kok; }
    while (liste.yigin.length > duzey) liste.yigin.pop();
    while (liste.yigin.length < duzey) { const ust = liste.yigin.at(-1), son = ust.lastElementChild ?? ust.appendChild(b.createElement('li')), yeni = b.createElement(ad); son.append(yeni); liste.yigin.push(yeni); }
    const li = b.createElement('li'), ic = b.createElement('p'); ic.append(...p.childNodes); li.append(ic); liste.yigin.at(-1).append(li); p.remove();
  }
  for (const e of b.querySelectorAll('font[color]')) if (!e.hasAttribute('data-stil')) e.setAttribute('data-stil', `color:${e.getAttribute('color')}`);
  for (const e of b.querySelectorAll('p, h1, h2, h3, h4, h5, h6')) { const m = (stil(e).match(/text-align:\s*(center|right|justify)/i)?.[1] || (/^(center|right|justify)$/i.test(e.getAttribute('align') || '') && e.getAttribute('align')) || '').toLowerCase(); if (m && !e.dataset.hiza) e.dataset.hiza = { center: 'orta', right: 'sag', justify: 'iki' }[m]; }
  const sar = (e, y) => { y.append(...e.childNodes); e.append(y); };
  for (const e of [...b.querySelectorAll('[data-stil]')]) {
    const s = stil(e); e.removeAttribute('data-stil');
    // Word ve Google Dokümanlar'dan gelen canlı yazı rengi, fosforlu kalem ve alt çizgi korunur; siyah ve gri tonlar sitenin rengine bırakılır
    if (e.childNodes.length && !e.closest('a, [data-renk], mark') && !e.querySelector('a') && !/^(TABLE|TBODY|TR|TD|TH|UL|OL|DIV|BLOCKQUOTE|LI)$/.test(e.tagName)) {
      const r = canliRenk(s.match(/(?:^|;)\s*color:\s*([^;]+)/i)?.[1] || ''), z = vurguRengi(s.match(/(?:^|;)\s*background(?:-color)?:\s*([^;]+)/i)?.[1] || '');
      if (r) { const y = b.createElement('span'); y.dataset.renk = r; sar(e, y); } if (z) { const y = b.createElement('mark'); y.dataset.vurgu = z; sar(e, y); }
      if (/text-decoration(-line)?:[^;]*underline/i.test(s) && !e.closest('u')) sar(e, b.createElement('u'));
    }
    if (/^(B|STRONG)$/.test(e.tagName) && /font-weight:\s*(normal|[1-5]\d\d)/i.test(s)) { e.replaceWith(...e.childNodes); continue; }
    if (e.closest('h1, h2, h3, h4, h5, h6, th')) continue;
    for (const [desen, ad, ust] of [[/font-weight:\s*(bold|[6-9]\d\d)/i, 'strong', 'b, strong'], [/font-style:\s*italic/i, 'em', 'i, em']]) if (desen.test(s) && !e.closest(ust) && e.childNodes.length) sar(e, b.createElement(ad));
  }
  const R = [...b.querySelectorAll('img')].filter((i) => !gorselTemiz(yolu(i.getAttribute('src'))) && (+i.getAttribute('width') || 99) > 3); if (R.length) resimVar(R.length);
  return b.body.innerHTML;
}
/** Tablo hücresinin ya da paragrafın içine yapışan boş paragrafları atar */
export function yapisanTemiz(dilim) { const L = []; dilim.content.forEach((d) => { if (!(d.type.name === 'paragraph' && !d.content.size && dilim.content.childCount > 1)) L.push(d); }); return L.length && L.length !== dilim.content.childCount ? new Slice(Fragment.from(L), dilim.openStart, dilim.openEnd) : dilim; }
