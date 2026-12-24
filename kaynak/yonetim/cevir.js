// WordPress'in HTML'ini bu sitenin metin ağacına çevirir (biçim: kaynak/govde.mjs). Tarayıcıda çalışır.
const BLOK = new Set('P DIV SECTION ARTICLE HEADER FOOTER ASIDE MAIN CENTER ADDRESS H1 H2 H3 H4 H5 H6 UL OL LI DL DT DD BLOCKQUOTE FIGURE FIGCAPTION TABLE PRE HR IFRAME VIDEO DETAILS SUMMARY'.split(' '));
const ATLA = new Set('SCRIPT STYLE NOSCRIPT TEMPLATE FORM INPUT BUTTON SELECT TEXTAREA SVG OBJECT EMBED'.split(' '));
const YT = /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:.*&)?v=|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
export const videoKodu = (u) => String(u).match(YT)?.[1] ?? null;
const duz = (x) => (x.type === 'text' ? x.text : (x.content || []).map(duz).join(''));

/**
 * @param {string} html
 * @param {{resim: (img: HTMLImageElement) => Promise<object|null>, bag: (href: string) => Promise<string|null>|string|null}} f
 *   resim: görseli yükleyip düğüm özniteliklerini döndürür; bag: bağlantıyı yeni adresine çevirir
 */
export async function cevir(html, f) {
  const belge = new DOMParser().parseFromString(html, 'text/html');

  /** Bir düğümün içindeki blokları sırayla üretir. Satır içi parçalar paragrafta toplanır, resim ve listeler paragrafı böler. */
  async function bloklar(kok, kalip = 'paragraph', oz = null) {
    const cikti = []; let satir = [];
    const kes = () => {
      for (const p of kalip === 'paragraph' ? paragraflar(satir) : [satir]) { const s = kirp(p); if (s.length) cikti.push({ type: kalip, ...(oz ? { attrs: { ...oz } } : {}), content: s }); }
      satir = [];
    };
    const metin = (t, isaret) => { t = t.replace(/[\s\u00a0\u200b\ufeff]+/g, ' '); if (!t) return; const son = satir.at(-1); if (son?.type === 'text' && son.text.endsWith(' ') && t.startsWith(' ')) t = t.slice(1); if (!t) return; satir.push({ type: 'text', text: t, ...(isaret.length ? { marks: isaret } : {}) }); };
    async function gez(d, isaret) {
      if (d.nodeType === 3) return metin(d.data, isaret);
      if (d.nodeType !== 1 || ATLA.has(d.tagName)) return;
      const ic = async (i = isaret) => { for (const c of [...d.childNodes]) await gez(c, i); }, ekle = (ad, a) => (isaret.some((m) => m.type === ad) ? isaret : [...isaret, a ? { type: ad, attrs: a } : { type: ad }]);
      switch (d.tagName) {
        case 'BR': satir.push({ type: 'hard_break' }); return;
        case 'STRONG': case 'B': return ic(ekle('strong'));
        case 'EM': case 'I': case 'CITE': return ic(ekle('em'));
        case 'A': { const h = d.getAttribute('href'), r = d.querySelector('img'); if (!h || (r && !d.textContent.trim())) return ic(); const v = videoKodu(h); if (v && d.textContent.trim() === h.trim()) { kes(); cikti.push({ type: 'video', attrs: { kod: v, ad: '' } }); return; } const u = await f.bag(h); return ic(u ? ekle('link', { href: u }) : isaret); }
        case 'IMG': { const a = await f.resim(d); if (a) { kes(); cikti.push({ type: 'image', attrs: a }); } return; }
        case 'HR': kes(); cikti.push({ type: 'horizontal_rule' }); return;
        case 'IFRAME': case 'VIDEO': { const s = d.getAttribute('src') || d.querySelector('source')?.getAttribute('src'), v = s && videoKodu(s); kes(); if (v) cikti.push({ type: 'video', attrs: { kod: v, ad: d.title || '' } }); else if (/^https?:/.test(s || '')) cikti.push({ type: 'paragraph', content: [{ type: 'text', text: s, marks: [{ type: 'link', attrs: { href: s } }] }] }); return; }
        case 'H1': case 'H2': case 'H3': case 'H4': case 'H5': case 'H6': kes(); cikti.push(...(await bloklar(d, 'heading', { level: Math.min(4, Math.max(2, +d.tagName[1])) }))); return;
        case 'UL': case 'OL': { kes(); const L = []; for (const c of d.children) { if (c.tagName === 'LI') { const b = await bloklar(c); if (b.length) L.push({ type: 'list_item', content: b }); } else if (L.length) L.at(-1).content.push(...(await bloklar(c))); else { const b = await bloklar(c); if (b.length) L.push({ type: 'list_item', content: b }); } } if (L.length) cikti.push(d.tagName === 'UL' ? { type: 'bullet_list', content: L } : { type: 'ordered_list', attrs: { order: +d.getAttribute('start') || 1 }, content: L }); return; }
        case 'BLOCKQUOTE': { kes(); const b = await bloklar(d); if (b.length) cikti.push({ type: 'blockquote', content: b }); return; }
        case 'TABLE': { kes(); const R = []; for (const tr of d.querySelectorAll('tr')) { if (tr.closest('table') !== d) continue; const H = []; for (const h of tr.children) if (h.tagName === 'TD' || h.tagName === 'TH') { const b = await bloklar(h); H.push({ type: h.tagName === 'TH' ? 'table_header' : 'table_cell', attrs: { colspan: h.colSpan || 1, rowspan: h.rowSpan || 1 }, content: b.length ? b : [{ type: 'paragraph' }] }); } if (H.length) R.push({ type: 'table_row', content: H }); }
          // tek hücreli tablo yalnız yerleşim içindir: içi açılır
          if (R.length === 1 && R[0].content.length === 1) cikti.push(...R[0].content[0].content); else if (R.length) cikti.push({ type: 'table', content: R }); return; }
        case 'FIGURE': { kes(); const y = d.querySelector('figcaption'), yazi = y?.textContent.trim() || ''; y?.remove(); const b = await bloklar(d), r = b.filter((x) => x.type === 'image'); if (yazi && r.length) r.at(-1).attrs.yazi = yazi; else if (yazi) b.push({ type: 'paragraph', content: [{ type: 'text', text: yazi, marks: [{ type: 'em' }] }] }); cikti.push(...b); return; }
        case 'PRE': kes(); d.textContent.split('\n').forEach((s, i) => { if (i) satir.push({ type: 'hard_break' }); metin(s, isaret); }); kes(); return;
        case 'DT': kes(); await ic(ekle('strong')); kes(); return;
        default: if (BLOK.has(d.tagName)) { kes(); await ic(); kes(); return; } return ic();
      }
    }
    for (const c of [...kok.childNodes]) await gez(c, []);
    kes(); return cikti;
  }

  return { type: 'doc', content: duzelt(await bloklar(belge.body)) };
}

/** Eski yazılarda paragraflar çoğu kez satır sonuyla (br) ayrılmış. Boş satır ya da uzun iki satırın arası paragraf sınırı sayılır; kısa satırlar alt alta kalır. */
function paragraflar(L) {
  const satirlar = [[]]; for (const x of L) if (x.type === 'hard_break') satirlar.push([]); else satirlar.at(-1).push(x);
  const boy = (s) => s.reduce((n, x) => n + x.text.trim().length, 0), o = []; let onceki = 0;
  for (const s of satirlar) { const n = boy(s); if (!n) { onceki = -1; continue; } if (!o.length || onceki === -1 || (onceki > 140 && n > 60)) o.push([...s]); else o.at(-1).push({ type: 'hard_break' }, ...s); onceki = n; }
  return o;
}

/** Baştaki ve sondaki boşlukları, satır sonlarını atar; art arda gelen iki satır sonunu tek satır sonuna indirir */
function kirp(L) {
  const o = [];
  for (const x of L) { const son = o.at(-1); if (x.type === 'hard_break') { if (son?.type === 'text') son.text = son.text.trimEnd(); if (son && !son.text && son.type === 'text') o.pop(); if (!o.length || o.at(-1).type === 'hard_break') continue; o.push(x); continue; } const t = !son || son.type === 'hard_break' ? x.text.trimStart() : x.text; if (t) o.push({ ...x, text: t }); }
  while (o.length) { const s = o.at(-1); if (s.type === 'hard_break') { o.pop(); continue; } s.text = s.text.trimEnd(); if (s.text) break; o.pop(); }
  return o;
}
const kalin = (p) => p?.type === 'paragraph' && p.content?.length && p.content.every((x) => x.type === 'text' && (x.marks?.some((m) => m.type === 'strong') || !x.text.trim()));

/** Eski yazıların düzenini toparlar: tek başına duran kısa kalın satır ara başlıktır, sondaki ad başlık değildir */
function duzelt(B) {
  B = B.filter((x) => x.content || !['paragraph', 'heading', 'blockquote'].includes(x.type));
  return B.map((x, i) => {
    if (x.type === 'heading') {
      const t = duz(x).trim(); const imza = t.split(/\s+/).length <= 4 && (i === B.length - 1 || (i === B.length - 2 && B[i + 1].type === 'paragraph' && duz(B[i + 1]).length < 60)); if (imza || t.length > 140) return { type: 'paragraph', content: x.content.map((c) => (c.type !== 'text' || t.length > 140 ? c : { ...c, marks: [{ type: 'strong' }, ...(c.marks || []).filter((m) => m.type !== 'strong')] })) };
      return { ...x, content: x.content.map((c) => { const m = (c.marks || []).filter((y) => y.type !== 'strong'); const { marks, ...k } = c; return m.length ? { ...k, marks: m } : k; }) };
    }
    const t = kalin(x) ? duz(x).trim() : '', sonra = B[i + 1];
    if (t && t.length <= 90 && !/[.;,]$/.test(t) && sonra && !kalin(sonra) && ['paragraph', 'bullet_list', 'ordered_list', 'image', 'table'].includes(sonra.type)) return { type: 'heading', attrs: { level: 3 }, content: x.content.map(({ marks, ...c }) => { const m = (marks || []).filter((y) => y.type !== 'strong'); return m.length ? { ...c, marks: m } : c; }) };
    return x;
  });
}

/** Yorumun HTML'inden düz metin; paragraflar satır sonuyla ayrılır */
export function yorumMetni(html) {
  const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('br').forEach((b) => b.replaceWith('\n'));
  d.querySelectorAll('p, li, blockquote, div').forEach((p) => p.append('\n'));
  return d.body.textContent.replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
}
export const cozumle = (s) => new DOMParser().parseFromString(s, 'text/html').body.textContent;
