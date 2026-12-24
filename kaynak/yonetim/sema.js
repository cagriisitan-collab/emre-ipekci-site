// Düzenleyicinin belge şeması. Düğüm adları ve öznitelikler kaynak/govde.mjs ile aynıdır: sunucu orada olmayanı kabul etmez.
import { Schema, DOMParser, Slice, Fragment } from 'prosemirror-model';
import { tableNodes } from 'prosemirror-tables';
import { govdeHtml, bagTemiz, gorselTemiz, videoTemiz } from '../govde.mjs';

const T = tableNodes({ tableGroup: 'block', cellContent: 'block+', cellAttributes: {} });
const sayi = (d, a) => { const n = parseInt(d.getAttribute(a), 10); return n > 0 && n < 8000 ? n : null; };
const resimOku = (i, yazi = '') => { const src = gorselTemiz(i?.getAttribute('src')); return src && { src, alt: i.getAttribute('alt') || '', yazi, en: sayi(i, 'width'), boy: sayi(i, 'height') }; };
/** Yapıştırılan ya da yazılan adresteki video kodu */
export const videoKodu = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m && videoTemiz(m[1]); };

export const sema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { content: 'inline*', group: 'block', parseDOM: [{ tag: 'p' }], toDOM: () => ['p', 0] },
    heading: { attrs: { level: { default: 2 } }, content: 'inline*', group: 'block', defining: true, parseDOM: [1, 2, 3, 4, 5, 6].map((n) => ({ tag: `h${n}`, attrs: { level: Math.min(4, Math.max(2, n)) } })), toDOM: (d) => [`h${d.attrs.level}`, 0] },
    blockquote: { content: 'block+', group: 'block', defining: true, parseDOM: [{ tag: 'blockquote' }], toDOM: () => ['blockquote', 0] },
    bullet_list: { content: 'list_item+', group: 'block', parseDOM: [{ tag: 'ul' }], toDOM: () => ['ul', 0] },
    ordered_list: { attrs: { order: { default: 1 } }, content: 'list_item+', group: 'block', parseDOM: [{ tag: 'ol', getAttrs: (d) => ({ order: d.start > 0 ? d.start : 1 }) }], toDOM: (d) => ['ol', d.attrs.order > 1 ? { start: d.attrs.order } : {}, 0] },
    list_item: { content: 'paragraph block*', defining: true, parseDOM: [{ tag: 'li' }], toDOM: () => ['li', 0] },
    horizontal_rule: { group: 'block', parseDOM: [{ tag: 'hr' }], toDOM: () => ['hr'] },
    image: { attrs: { src: {}, alt: { default: '' }, yazi: { default: '' }, en: { default: null }, boy: { default: null } }, group: 'block', draggable: true,
      parseDOM: [{ tag: 'figure', getAttrs: (d) => resimOku(d.querySelector('img'), d.querySelector('figcaption')?.textContent.trim()) || false }, { tag: 'img[src]', getAttrs: (d) => resimOku(d) || false }],
      toDOM: ({ attrs: a }) => ['figure', ['img', { src: a.src, alt: a.alt, ...(a.en ? { width: a.en, height: a.boy } : {}) }], ...(a.yazi ? [['figcaption', a.yazi]] : [])] },
    video: { attrs: { kod: {}, ad: { default: '' } }, group: 'block', draggable: true, parseDOM: [{ tag: 'iframe[src]', getAttrs: (d) => { const kod = videoKodu(d.getAttribute('src')); return kod ? { kod, ad: d.title || '' } : false; } }], toDOM: ({ attrs: a }) => ['div', { class: 'video' }, ['iframe', { src: `https://www.youtube-nocookie.com/embed/${a.kod}`, title: a.ad || 'Video', allowfullscreen: '' }]] },
    table: { ...T.table, toDOM: () => ['div', { class: 'tablo-kap' }, ['table', ['tbody', 0]]] }, table_row: T.table_row, table_cell: T.table_cell, table_header: T.table_header,
    text: { group: 'inline' },
    hard_break: { inline: true, group: 'inline', selectable: false, parseDOM: [{ tag: 'br' }], toDOM: () => ['br'] },
  },
  marks: {
    link: { attrs: { href: {} }, inclusive: false, parseDOM: [{ tag: 'a[href]', getAttrs: (d) => { const href = bagTemiz(d.getAttribute('href')); return href ? { href } : false; } }], toDOM: (m) => ['a', { href: m.attrs.href }, 0] },
    strong: { parseDOM: [{ tag: 'strong' }, { tag: 'b', getAttrs: (d) => d.style.fontWeight !== 'normal' && null }, { style: 'font-weight', getAttrs: (v) => /^(bold(er)?|[6-9]\d{2})$/.test(v) && null }], toDOM: () => ['strong', 0] },
    em: { parseDOM: [{ tag: 'em' }, { tag: 'i' }, { style: 'font-style=italic' }], toDOM: () => ['em', 0] },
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
  for (const e of [...b.querySelectorAll('[data-stil]')]) {
    const s = stil(e); e.removeAttribute('data-stil');
    if (/^(B|STRONG)$/.test(e.tagName) && /font-weight:\s*(normal|[1-5]\d\d)/i.test(s)) { e.replaceWith(...e.childNodes); continue; }
    if (e.closest('h1, h2, h3, h4, h5, h6, th')) continue;
    for (const [desen, ad, ust] of [[/font-weight:\s*(bold|[6-9]\d\d)/i, 'strong', 'b, strong'], [/font-style:\s*italic/i, 'em', 'i, em']]) if (desen.test(s) && !e.closest(ust) && e.childNodes.length) { const y = b.createElement(ad); y.append(...e.childNodes); e.append(y); }
  }
  const R = [...b.querySelectorAll('img')].filter((i) => !gorselTemiz(i.getAttribute('src')) && (+i.getAttribute('width') || 99) > 3); if (R.length) resimVar(R.length);
  return b.body.innerHTML;
}
/** Tablo hücresinin ya da paragrafın içine yapışan boş paragrafları atar */
export function yapisanTemiz(dilim) { const L = []; dilim.content.forEach((d) => { if (!(d.type.name === 'paragraph' && !d.content.size && dilim.content.childCount > 1)) L.push(d); }); return L.length && L.length !== dilim.content.childCount ? new Slice(Fragment.from(L), dilim.openStart, dilim.openEnd) : dilim; }
