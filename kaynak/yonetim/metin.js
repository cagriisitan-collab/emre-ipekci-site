// Metin düzenleyicisi: ProseMirror görünümü, araç çubuğu, resim ve video düğümleri
import { EditorState, Plugin, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { history, undo, redo } from 'prosemirror-history';
import { keymap } from 'prosemirror-keymap';
import { baseKeymap, toggleMark, setBlockType, wrapIn, lift, chainCommands, exitCode } from 'prosemirror-commands';
import { wrapInList, splitListItem, liftListItem, sinkListItem } from 'prosemirror-schema-list';
import { inputRules, wrappingInputRule, textblockTypeInputRule, smartQuotes, ellipsis } from 'prosemirror-inputrules';
import { dropCursor } from 'prosemirror-dropcursor';
import { gapCursor } from 'prosemirror-gapcursor';
import { tableEditing, goToNextCell, addRowAfter, addColumnAfter, deleteRow, deleteColumn, deleteTable, toggleHeaderRow, isInTable } from 'prosemirror-tables';
import { h, ikon, iste, haber, hataGoster, mesgul, alan, pencere, formPenceresi, dosyaSec, yukle } from './arac.js';
import { belgeSec, uygunlar, yuklenmedi, turu } from './dosyalar.js';
import { sema, belgeOku, videoKodu, yapisanHtml, yapisanTemiz } from './sema.js';
import { bagTemiz, renkMi, BOYLAR, VURGULAR, HIZALAR } from '../govde.mjs';
import { YAZILAR, TURLER } from '../veri/yazitipleri.mjs';
import { karsitlik } from '../gorunum.mjs';
import { belgeAdi, boyutYaz, adOner } from '../dosya.mjs';
import { kucult } from './resim.js';
import { sade } from '../js/parca/metin.js';

const N = sema.nodes, M = sema.marks;

/* ---------- dosya yükleme ---------- */
export async function resimYukle(dosya) {
  if (dosya.size > 40e6) throw new Error('Resim çok büyük. 40 MB’tan küçük bir resim seçin.');
  const k = await kucult(dosya), ad = `${(dosya.name || 'resim').replace(/\.[^.]+$/, '')}.${k.uzanti}`;
  return iste('POST medya', k.blob, { baslik: { 'x-ad': encodeURIComponent(ad), 'x-en': String(k.en), 'x-boy': String(k.boy) } });
}
/** Yeni resim yükleme ya da daha önce yüklenmişlerden seçme. @returns {Promise<{src, en, boy}[]>} */
export const resimSec = (coklu = true) => new Promise((ok) => {
  let sonuc = []; const izgara = h('div', { class: 'arsiv' }), dahasi = h('button', { type: 'button', class: 'dugme kucuk cizgi', hidden: true, onclick: mesgul(() => yukle()) }, 'Daha eskiler'); let atla = 0;
  const p = pencere('Resim ekle', [
    h('div', { class: 'dugmeler' }, h('button', { type: 'button', class: 'dugme petrol', onclick: mesgul(async (e) => { const d = e.currentTarget, F = await dosyaSec('image/*', coklu); if (!F.length) return; const ad = d.textContent; try { for (const [i, f] of F.entries()) { d.textContent = F.length > 1 ? `Yükleniyor, ${i + 1} / ${F.length}` : 'Yükleniyor…'; const r = await resimYukle(f); sonuc.push({ src: r.adres, en: r.en, boy: r.boy }); } } finally { d.textContent = ad; if (sonuc.length) p.kapat(); } }) }, 'Cihazdan resim seç')),
    h('p', { class: 'ipucu' }, 'Resimler kendiliğinden küçültülür; çekildiği yer gibi gizli bilgiler silinir.'), h('h3', null, 'Daha önce yüklenenler'), izgara, dahasi,
  ], { sinif: 'genis', kapaninca: () => ok(sonuc) });
  async function yukle() {
    const r = await iste(`GET medya?atla=${atla}`); atla += r.liste.length; dahasi.hidden = !r.devam; if (!atla) izgara.replaceWith(h('p', null, 'Henüz resim yok.'));
    izgara.append(...r.liste.map((m) => h('button', { type: 'button', 'aria-label': m.ad, title: m.ad, onclick: () => { sonuc = [{ src: m.adres, en: m.en, boy: m.boy }]; p.kapat(); } }, h('img', { src: m.adres, alt: '', loading: 'lazy' }))));
  }
  yukle().catch(hataGoster);
});

/* ---------- komutlar ---------- */
const etkinIsaret = (s, m) => { const { from, $from, to, empty } = s.selection; return empty ? !!m.isInSet(s.storedMarks || $from.marks()) : s.doc.rangeHasMark(from, to, m); };
const icinde = (s, ad, oz) => { const { $from, to } = s.selection; for (let d = $from.depth; d > 0; d--) { const n = $from.node(d); if (n.type.name === ad && to <= $from.end(d) && (!oz || Object.entries(oz).every(([k, v]) => n.attrs[k] === v))) return true; } return false; };
const baslikYap = (level) => (s, d) => (icinde(s, 'heading', { level }) ? setBlockType(N.paragraph) : setBlockType(N.heading, { level }))(s, d);
/** Liste düğmesi: listede değilse listeye alır, aynı türse çıkarır, ötekiyse türünü değiştirir */
const listeYap = (tur) => (s, d) => {
  const { $from, $to } = s.selection, r = $from.blockRange($to); if (!r) return false;
  for (let i = r.depth; i >= 0; i--) { const n = $from.node(i); if (n.type !== N.bullet_list && n.type !== N.ordered_list) continue; if (n.type === tur) return liftListItem(N.list_item)(s, d); if (d) d(s.tr.setNodeMarkup($from.before(i), tur)); return true; }
  return wrapInList(tur)(s, d);
};
/** Seçili yerin biçimi: {r: …} gibi öznitelikler, biçimsizse null, karışıksa undefined */
function bicim(s, tur) {
  const { from, to, $from, empty } = s.selection; if (empty) return tur.isInSet(s.storedMarks || $from.marks())?.attrs || null;
  let v, ilk = true, ayni = true; s.doc.nodesBetween(from, to, (n) => { if (!n.isText) return; const a = tur.isInSet(n.marks)?.attrs || null; if (ilk) { v = a; ilk = false; } else if (JSON.stringify(v) !== JSON.stringify(a)) ayni = false; }); return ilk ? null : ayni ? v : undefined;
}
/** Seçim yoksa ve imleç bir sözcüğün içindeyse o sözcük, Word'deki gibi */
function sozcuk(s) {
  const { $from, from, to, empty } = s.selection; if (!empty) return [from, to]; const m = $from.parent.textBetween(0, $from.parent.content.size, null, '\ufffc'), i = $from.parentOffset, harf = /[\p{L}\p{N}’'-]/u; if (!harf.test(m[i - 1] || '') || !harf.test(m[i] || '')) return null;
  let a = i, b = i; while (a > 0 && harf.test(m[a - 1])) a--; while (b < m.length && harf.test(m[b])) b++; return [$from.start() + a, $from.start() + b];
}
/** Biçimi verir; oz null ise kaldırır. Hiçbir şey seçili değilse bundan sonra yazılacaklara uygulanır */
const bicimVer = (tur, oz) => (s, d) => { const y = sozcuk(s); let tr = s.tr; if (!y) tr = oz ? tr.addStoredMark(tur.create(oz)) : tr.removeStoredMark(tur); else { tr = tr.removeMark(...y, tur); if (oz) tr = tr.addMark(...y, tur.create(oz)); } if (d) d(tr); return true; };
const hizala = (hiza) => (s, d) => { const { from, to } = s.selection; let tr = s.tr; s.doc.nodesBetween(from, to, (n, y) => { if (n.isTextblock && 'hiza' in n.attrs && n.attrs.hiza !== hiza) tr = tr.setNodeMarkup(y, null, { ...n.attrs, hiza }); }); if (d) d(tr); return true; };
const hizasi = (s) => { const n = s.selection.$from.parent; return n.attrs?.hiza || null; };
/** Elle verilen bütün biçimleri kaldırır; başlık, liste ve bağlantılar kalır */
const bicimTemizle = (s, d) => { const y = sozcuk(s) || [s.selection.$from.start(), s.selection.$from.end()]; let tr = s.tr; for (const ad in M) if (ad !== 'link') tr = tr.removeMark(...y, M[ad]); s.doc.nodesBetween(...y, (n, k) => { if (n.isTextblock && n.attrs.hiza) tr = tr.setNodeMarkup(k, null, { ...n.attrs, hiza: null }); }); if (d) d(tr.setStoredMarks([])); return true; };
const alintiYap = (s, d) => (icinde(s, 'blockquote') ? lift(s, d) : wrapIn(N.blockquote)(s, d));
/** Bloğu imlecin olduğu yere koyar, boş satırı onunla değiştirir, arkasında yazılacak satır bırakır */
function blokKoy(view, L, icine = false) {
  const { state } = view, { $from } = state.selection, d = $from.depth; let bas, son, tr;
  if (!d) bas = son = $from.pos;
  else { son = $from.after(); const ust = $from.node(-1), i = $from.index(-1); bas = $from.parent.type === N.paragraph && !$from.parent.content.size && ust.canReplaceWith(i, i + 1, L[0].type) ? $from.before() : son; }
  try { tr = state.tr.replaceWith(bas, son, L); } catch { bas = state.doc.content.size; tr = state.tr.insert(bas, L); }
  const arka = bas + L.reduce((t, n) => t + n.nodeSize, 0); if (!tr.doc.resolve(arka).nodeAfter) tr = tr.insert(arka, N.paragraph.create());
  view.dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(icine ? bas + 1 : arka))).scrollIntoView()); view.focus();
}
const resimDugum = (r) => N.image.create({ src: r.src, en: r.en, boy: r.boy, alt: r.alt || '', yazi: r.yazi || '' });

/* ---------- pencereler ---------- */
let yazilar; // bağlantı penceresinde aranacak yazı listesi, bir kez alınır
async function bagSor(view) {
  const { state } = view, { $from, from, to, empty } = state.selection; let bas = from, son = to, eski = M.link.isInSet($from.marks()) || (!empty && state.doc.nodeAt(from)?.marks.find((m) => m.type === M.link)) || null;
  if (eski && empty) { // imleç bağlantının içinde: bağlantının tamamı
    const p = $from.parent, ilk = $from.start(); p.forEach((n, y) => { if (eski.isInSet(n.marks) && y + ilk <= from && y + ilk + n.nodeSize >= from) { bas = y + ilk; son = bas + n.nodeSize; } });
  }
  const adres = h('input', { type: 'text', inputmode: 'url', autocapitalize: 'none', spellcheck: 'false', value: eski?.attrs.href || '', placeholder: 'https://', maxlength: 2000 }), metin = bas === son ? h('input', { type: 'text', maxlength: 300 }) : null;
  const oneri = h('ul', { class: 'oneri' }), ara = h('input', { type: 'search', placeholder: 'Yazı adında arayın', oninput: () => bul() });
  const bul = async () => { yazilar ??= iste('GET icerik?tur=yazi').then((r) => r.liste.filter((x) => x.durum === 'yayin').map((x) => ({ ...x, sade: sade(x.baslik) }))); const s = sade(ara.value).trim(); if (s.length < 2) return oneri.replaceChildren(); const L = (await yazilar).filter((x) => x.sade.includes(s)).slice(0, 6); oneri.replaceChildren(...L.map((x) => h('li', null, h('button', { type: 'button', onclick: () => { adres.value = `/${x.kisa}/`; if (metin && !metin.value) metin.value = x.baslik; oneri.replaceChildren(); } }, x.baslik)))); };
  const p = formPenceresi(eski ? 'Bağlantıyı düzenle' : 'Bağlantı ekle', [alan('Adres', adres), metin && alan('Görünen metin', metin), alan('Ya da sitedeki bir yazı', ara), oneri], eski ? 'Değiştir' : 'Ekle', () => {
    let a = adres.value.trim(); if (/^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(a)) a = `mailto:${a}`; else if (/^(www\.|[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|net|edu|gov|tr|eu|info|io)(\.tr)?(\/|$))/i.test(a)) a = `https://${a}`;
    a = a.replace(/^https?:\/\/(www\.)?emreipekci\.com(?=\/)/i, ''); const href = bagTemiz(a); if (!href) { adres.focus(); throw new Error('Adres eksik ya da yanlış yazılmış.'); }
    const m = M.link.create({ href }); let tr = view.state.tr; if (metin) tr = tr.insert(bas, sema.text(metin.value.trim() || href, [...(state.storedMarks || $from.marks()).filter((x) => x.type !== M.link), m])); else tr = tr.removeMark(bas, son, M.link).addMark(bas, son, m); view.dispatch(tr.scrollIntoView());
  }, { ek: eski && h('button', { type: 'button', class: 'dugme cizgi', onclick: () => { view.dispatch(view.state.tr.removeMark(bas, son, M.link)); p.kapat(); } }, 'Bağlantıyı kaldır') });
  p.d.addEventListener('close', () => view.focus()); adres.focus(); adres.select();
}
function videoSor(view) {
  const a = h('input', { type: 'text', inputmode: 'url', placeholder: 'https://www.youtube.com/watch?v=…' }), ad = h('input', { type: 'text', maxlength: 200 });
  formPenceresi('Video ekle', [alan('YouTube adresi', a), alan('Videonun adı', ad, { ipucu: 'Görme engelli okurlar için.' })], 'Ekle', () => { const kod = videoKodu(a.value.trim()); if (!kod) { a.focus(); throw new Error('Bu bir YouTube video adresi değil.'); } blokKoy(view, [N.video.create({ kod, ad: ad.value.trim() })]); }); a.focus();
}
async function resimEkle(view) { const R = await resimSec(); if (R.length) blokKoy(view, R.map(resimDugum)); }
const dosyaDugum = (d) => N.dosya.create({ adres: d.adres, ad: adOner(d.ad), boyut: d.boyut });
async function dosyaEkle(view) { const L = await belgeSec(); if (L.length) blokKoy(view, L.map(dosyaDugum)); }
const tabloEkle = (view) => { const hucre = (t) => t.create(null, N.paragraph.create()), satir = (t) => N.table_row.create(null, [0, 1, 2].map(() => hucre(t))); blokKoy(view, [N.table.create(null, [satir(N.table_header), satir(N.table_cell), satir(N.table_cell)])], true); };
/** Hizalı paragraf boş satıra yapışınca satırın yerini alır; yoksa yalnız metni alınır, hizası kaybolurdu */
function bosaYapistir(view, dilim) {
  const { $from, empty } = view.state.selection, L = dilim.content; let hizali = false; L.forEach((n) => { hizali ||= !!n.attrs.hiza; }); if (!hizali || !empty || $from.parent.type !== N.paragraph || $from.parent.content.size) return false;
  const i = $from.index(-1), a = $from.before(); if (!$from.node(-1).canReplace(i, i + 1, L)) return false;
  const tr = view.state.tr.replaceWith(a, $from.after(), L); view.dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(a + L.size), -1)).setMeta('paste', true).scrollIntoView()); return true;
}
/** Bırakılan ya da yapıştırılan belgeler */
async function belgelerGeldi(view, F) {
  const B = uygunlar(F), D = []; if (!B.length) return; haber(B.length > 1 ? `${B.length} dosya yükleniyor…` : 'Dosya yükleniyor…');
  for (const f of B) { try { D.push(dosyaDugum(await yukle(f))); } catch (x) { yuklenmedi(f, x); } }
  if (D.length) { blokKoy(view, D); haber(D.length > 1 ? 'Dosyalar eklendi' : 'Dosya eklendi'); }
}
/** Bırakılan ya da yapıştırılan resimler */
async function dosyalarGeldi(view, F) { haber(F.length > 1 ? `${F.length} resim yükleniyor…` : 'Resim yükleniyor…'); const D = []; for (const f of F) { const r = await resimYukle(f); D.push(resimDugum({ src: r.adres, en: r.en, boy: r.boy })); } blokKoy(view, D); }

/* ---------- resim, video ve dosya düğümleri ---------- */
class ResimGorunum {
  constructor(d, view, yer) {
    this.d = d; const degis = (oz) => { const p = yer(); if (p !== undefined) view.dispatch(view.state.tr.setNodeMarkup(p, null, { ...this.d.attrs, ...oz })); };
    this.img = h('img', { src: d.attrs.src, alt: '', draggable: 'false' }); if (d.attrs.en) { this.img.width = d.attrs.en; this.img.height = d.attrs.boy; }
    this.yazi = h('input', { type: 'text', maxlength: 400, value: d.attrs.yazi, placeholder: 'Resim altı yazısı', 'aria-label': 'Resim altı yazısı', oninput: () => degis({ yazi: this.yazi.value }) });
    this.alt = h('input', { type: 'text', maxlength: 300, value: d.attrs.alt, placeholder: 'Resimde ne var? (görme engelliler için)', 'aria-label': 'Resimde ne var?', oninput: () => degis({ alt: this.alt.value }) });
    this.dom = h('figure', { class: 'dz-resim', contenteditable: 'false' }, this.img, h('div', { class: 'dz-alt' }, this.yazi, this.alt, h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: () => { const p = yer(); view.dispatch(view.state.tr.delete(p, p + this.d.nodeSize)); view.focus(); } }, ikon('cop', 18), 'Resmi kaldır')));
  }
  update(d) { if (d.type !== N.image) return false; this.d = d; if (this.img.getAttribute('src') !== d.attrs.src) this.img.src = d.attrs.src; for (const k of ['yazi', 'alt']) if (this[k].value !== d.attrs[k]) this[k].value = d.attrs[k]; return true; }
  selectNode() { this.dom.classList.add('ProseMirror-selectednode'); } deselectNode() { this.dom.classList.remove('ProseMirror-selectednode'); }
  stopEvent(e) { return e.target !== this.img && e.target !== this.dom && !/^drag|^drop/.test(e.type); } ignoreMutation() { return true; }
}
class VideoGorunum {
  constructor(d, view, yer) { this.dom = h('div', { class: 'dz-video', contenteditable: 'false' }, h('div', { class: 'video' }, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${d.attrs.kod}`, title: d.attrs.ad || 'Video', loading: 'lazy', allowfullscreen: true })), h('div', { class: 'dz-alt' }, h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: () => { const p = yer(); view.dispatch(view.state.tr.delete(p, p + d.nodeSize)); view.focus(); } }, ikon('cop', 18), 'Videoyu kaldır'))); }
  stopEvent(e) { return !!e.target.closest?.('button'); } ignoreMutation() { return true; }
}
class DosyaGorunum {
  constructor(d, view, yer) {
    this.d = d; this.ad = h('input', { type: 'text', maxlength: 160, value: d.attrs.ad, placeholder: 'Dosyanın adı', 'aria-label': 'Dosyanın sitede görünen adı', oninput: () => { const p = yer(); if (p !== undefined) view.dispatch(view.state.tr.setNodeMarkup(p, null, { ...this.d.attrs, ad: this.ad.value })); } });
    this.dom = h('div', { class: 'dz-dosya', contenteditable: 'false' }, turu(d.attrs.adres), this.ad, d.attrs.boyut && h('span', { class: 'ek-boy' }, boyutYaz(d.attrs.boyut)), h('button', { type: 'button', class: 'simge', 'aria-label': 'Dosyayı metinden kaldır', title: 'Dosyayı metinden kaldır', onclick: () => { const p = yer(); view.dispatch(view.state.tr.delete(p, p + this.d.nodeSize)); view.focus(); } }, ikon('cop', 20)));
  }
  update(d) { if (d.type !== N.dosya || d.attrs.adres !== this.d.attrs.adres) return false; this.d = d; if (this.ad.value.trim() !== d.attrs.ad.trim()) this.ad.value = d.attrs.ad; return true; }
  selectNode() { this.dom.classList.add('ProseMirror-selectednode'); } deselectNode() { this.dom.classList.remove('ProseMirror-selectednode'); }
  stopEvent(e) { return !!e.target.closest?.('input, button') && !/^drag|^drop/.test(e.type); } ignoreMutation() { return true; }
}

/* ---------- görünüm ---------- */
const mac = /Mac|iP(hone|ad)/.test(navigator.platform), tus = (k) => `${mac ? '⌘' : 'Ctrl+'}${k}`;
const ARACLAR = [
  ['baslik', 'Başlık', baslikYap(2), (s) => icinde(s, 'heading', { level: 2 })], ['altbaslik', 'Alt başlık', baslikYap(3), (s) => icinde(s, 'heading', { level: 3 })],
  ['kalin', `Kalın (${tus('B')})`, toggleMark(M.strong), (s) => etkinIsaret(s, M.strong)], ['egik', `Eğik (${tus('I')})`, toggleMark(M.em), (s) => etkinIsaret(s, M.em)], ['altcizgi', `Altı çizili (${tus('U')})`, toggleMark(M.alti), (s) => etkinIsaret(s, M.alti)], ['bicim', 'Renk, boy, yazı tipi, hizalama', null, null, 'bicim'], ['bag', `Bağlantı (${tus('K')})`, null, (s) => etkinIsaret(s, M.link), bagSor], null,
  ['liste', 'Liste', listeYap(N.bullet_list), (s) => icinde(s, 'bullet_list')], ['sirali', 'Sıralı liste', listeYap(N.ordered_list), (s) => icinde(s, 'ordered_list')], ['alinti', 'Alıntı', alintiYap, (s) => icinde(s, 'blockquote')], null,
  ['resim', 'Resim ekle', null, null, resimEkle], ['video', 'YouTube videosu ekle', null, null, videoSor], ['dosya', 'Dosya ekle (PDF, Word, Excel, PowerPoint)', null, null, dosyaEkle], ['tablo', 'Tablo ekle', null, null, tabloEkle], ['cizgi', 'Bölüm çizgisi', null, null, (v) => blokKoy(v, [N.horizontal_rule.create()])], null,
  ['geri', `Geri al (${tus('Z')})`, undo, null], ['ileri', 'Yinele', redo, null],
];
const RENKLER = [['#c1301a', 'Kırmızı'], ['#b4531c', 'Turuncu'], ['#8a6200', 'Hardal'], ['#2a7049', 'Yeşil'], ['#0f6a78', 'Petrol'], ['#1f63a8', 'Mavi'], ['#6a3fa0', 'Mor'], ['#ab2f69', 'Pembe'], ['#5d7077', 'Gri']];
/** Metnin yazı tipi, boyu, rengi ve hizası. yap(komut): komutu düzenleyicide çalıştırır */
function bicimCubugu(yap) {
  const T = [], dugmeli = (ad, L, al, ver) => { const D = L.map(([v, etiket, ic, oz]) => h('button', { type: 'button', 'aria-label': etiket, title: etiket, ...oz, onmousedown: (e) => e.preventDefault(), onclick: () => yap(ver(v)) }, ic)); T.push((s) => { const x = al(s); D.forEach((d, i) => d.setAttribute('aria-pressed', String(x === L[i][0]))); }); return D; };
  const grup = (ad, ...ic) => h('div', { class: 'bc-grup', role: 'group', 'aria-label': ad }, h('span', null, ad), h('div', null, ic));
  const tip = h('select', { 'aria-label': 'Yazı tipi', 'data-gecici': true, onchange: () => yap(bicimVer(M.tip, tip.value ? { y: tip.value } : null)) }, h('option', { value: '' }, 'Sitenin yazısı'), TURLER.map(([t, ad]) => h('optgroup', { label: ad }, Object.entries(YAZILAR).filter(([, y]) => y.tur === t).map(([k, y]) => h('option', { value: k }, y.ad)))), h('option', { value: '?', hidden: true }, 'Karışık'));
  T.push((s) => { const b = bicim(s, M.tip); tip.value = b === undefined ? '?' : b?.y || ''; });
  const oz = h('input', { type: 'color', 'aria-label': 'Başka renk', title: 'Başka renk', 'data-gecici': true, value: '#c1301a', onchange: () => renkMi(oz.value) && yap(bicimVer(M.renk, { r: oz.value })) }), uyari = h('p', { class: 'bc-uyari' });
  T.push((s) => { const b = bicim(s, M.renk); if (b?.r) oz.value = b.r; uyari.textContent = b?.r && !bicim(s, M.vurgu) && karsitlik(b.r, '#ffffff') < 4.5 ? 'Bu renk beyaz zeminde zor okunur.' : ''; });
  const kutu = (r) => h('i', { stil: { background: r } }), YOK = () => h('i', { class: 'bc-yok' });
  return {
    dugum: h('div', { class: 'bicim-cubugu', role: 'toolbar', 'aria-label': 'Yazı biçimi', hidden: true },
      grup('Yazı tipi', tip),
      grup('Boy', dugmeli('Boy', [['k', BOYLAR.k, h('b', { class: 'bc-k' }, 'A')], ['', 'Normal', h('b', null, 'A')], ['b', BOYLAR.b, h('b', { class: 'bc-b' }, 'A')], ['c', BOYLAR.c, h('b', { class: 'bc-c' }, 'A')]], (s) => { const b = bicim(s, M.boy); return b === undefined ? '?' : b?.b || ''; }, (v) => bicimVer(M.boy, v ? { b: v } : null))),
      grup('Hizalama', dugmeli('Hizalama', [['', 'Sola yasla', ikon('hizasol', 20)], ['orta', HIZALAR.orta, ikon('hizaorta', 20)], ['sag', HIZALAR.sag, ikon('hizasag', 20)], ['iki', HIZALAR.iki, ikon('hizaiki', 20)]], (s) => hizasi(s) || '', (v) => hizala(v || null))),
      h('button', { type: 'button', class: 'bc-temizle', onmousedown: (e) => e.preventDefault(), onclick: () => yap(bicimTemizle) }, 'Biçimi temizle'),
      h('i', { class: 'bc-satir' }),
      grup('Renk', dugmeli('Renk', [['', 'Sitenin rengi', YOK()], ...RENKLER.map(([r, ad]) => [r, ad, kutu(r)])], (s) => { const b = bicim(s, M.renk); return b === undefined ? '?' : b?.r || ''; }, (v) => bicimVer(M.renk, v ? { r: v } : null)), h('span', { class: 'bc-baska' }, oz)),
      grup('Vurgu', dugmeli('Vurgu', [['', 'Vurgusuz', YOK()], ...Object.entries(VURGULAR).map(([k, ad]) => [k, ad, h('i', { class: `bc-v m-${k}` })])], (s) => { const b = bicim(s, M.vurgu); return b === undefined ? '?' : b?.r || ''; }, (v) => bicimVer(M.vurgu, v ? { r: v } : null))),
      uyari),
    tazele: (s) => { for (const f of T) f(s); },
  };
}
const TABLO = [['Satır ekle', addRowAfter], ['Sütun ekle', addColumnAfter], ['Satırı sil', deleteRow], ['Sütunu sil', deleteColumn], ['Başlık satırı', toggleHeaderRow], ['Tabloyu sil', deleteTable]];

/**
 * @param {object} govde kayıtlı gövde (JSON) ya da null
 * @param {{degisti: () => void, kaydet: () => void}} s
 */
export function metinDuzenleyici(govde, { degisti, kaydet }) {
  let view; const L = []; // araç düğmeleri
  const cubuk = h('div', { class: 'arac-cubugu', role: 'toolbar', 'aria-label': 'Metin araçları' }, ARACLAR.map((a) => {
    if (!a) return h('i', { class: 'ayrac' }); const [s, ad, komut, etkin, is] = a;
    const d = h('button', { type: 'button', 'aria-label': ad, title: ad, onmousedown: (e) => e.preventDefault(), ...(is === 'bicim' ? { 'aria-expanded': 'false', 'aria-controls': 'bicim-cubugu' } : {}), onclick: async () => { try { if (is === 'bicim') { bc.dugum.hidden = !bc.dugum.hidden; d.setAttribute('aria-expanded', String(!bc.dugum.hidden)); bc.tazele(view.state); view.focus(); } else if (is) await is(view); else { komut(view.state, view.dispatch, view); view.focus(); } } catch (x) { hataGoster(x); } } }, ikon(s)); L.push({ d, komut, etkin }); return d;
  }));
  const bc = bicimCubugu((komut) => { komut(view.state, view.dispatch); view.focus(); }); bc.dugum.id = 'bicim-cubugu';
  const tablo = h('div', { class: 'tablo-cubugu', role: 'toolbar', 'aria-label': 'Tablo araçları', hidden: true }, TABLO.map(([ad, k]) => h('button', { type: 'button', onmousedown: (e) => e.preventDefault(), onclick: () => { k(view.state, view.dispatch); view.focus(); } }, ad)));
  const tazele = (s) => { for (const { d, komut, etkin } of L) { if (etkin) d.setAttribute('aria-pressed', String(!!etkin(s))); if (komut) d.disabled = !komut(s); } tablo.hidden = !isInTable(s); if (!bc.dugum.hidden) bc.tazele(s); };
  const yer = h('div', { class: 'dz' });
  const satirSonu = chainCommands(exitCode, (s, d) => { if (d) d(s.tr.replaceSelectionWith(N.hard_break.create()).scrollIntoView()); return true; });
  const resimler = (v) => [...(v?.files || [])].filter((f) => /^image\//.test(f.type)), belgeler = (v) => [...(v?.files || [])].filter((f) => belgeAdi(f.name, f.type));
  const durum = (doc) => EditorState.create({ doc, plugins: [
    inputRules({ rules: [...smartQuotes, ellipsis, wrappingInputRule(/^\s*([-*•])\s$/, N.bullet_list), wrappingInputRule(/^(\d{1,3})[.)]\s$/, N.ordered_list, (m) => ({ order: +m[1] }), (m, n) => n.childCount + n.attrs.order === +m[1]), wrappingInputRule(/^\s*>\s$/, N.blockquote), textblockTypeInputRule(/^(#{2,4})\s$/, N.heading, (m) => ({ level: m[1].length }))] }),
    keymap({ 'Mod-b': toggleMark(M.strong), 'Mod-i': toggleMark(M.em), 'Mod-u': toggleMark(M.alti), 'Mod-k': () => { bagSor(view); return true; }, 'Mod-z': undo, 'Shift-Mod-z': redo, 'Mod-y': redo, 'Mod-s': () => { kaydet(); return true; }, 'Shift-Enter': satirSonu, 'Mod-Enter': satirSonu, Enter: splitListItem(N.list_item), Tab: chainCommands(goToNextCell(1), sinkListItem(N.list_item)), 'Shift-Tab': chainCommands(goToNextCell(-1), liftListItem(N.list_item)) }),
    keymap(baseKeymap), history(), dropCursor({ color: false, class: 'dz-birak', width: 3 }), gapCursor(), tableEditing(),
    new Plugin({ view: () => ({ update: (v) => tazele(v.state) }), props: {
      attributes: { class: 'icerik', 'aria-label': 'Metin', 'aria-multiline': 'true', role: 'textbox', lang: 'tr' },
      transformPastedHTML: (m) => yapisanHtml(m, (n) => haber(n > 1 ? `Yapıştırdığınız metindeki ${n} resim alınmadı. Resimleri dosya olarak ekleyin.` : 'Yapıştırdığınız metindeki resim alınmadı. Resmi dosya olarak ekleyin.', 'kotu')), transformPasted: yapisanTemiz,
      handlePaste: (v, e, dilim) => { const F = resimler(e.clipboardData), B = belgeler(e.clipboardData); if (B.length) { belgelerGeldi(v, B).catch(hataGoster); return true; } if (!F.length || /<(p|table|h\d|li)\b/i.test(e.clipboardData.getData('text/html'))) return bosaYapistir(v, dilim); dosyalarGeldi(v, F).catch(hataGoster); return true; },
      handleDrop: (v, e, _, tasindi) => { const F = resimler(e.dataTransfer), B = belgeler(e.dataTransfer), D = e.dataTransfer?.files; if (tasindi || !D?.length) return false; e.preventDefault(); if (!(F.length || B.length)) { uygunlar([...D]); return true; } const p = v.posAtCoords({ left: e.clientX, top: e.clientY }); if (p) v.dispatch(v.state.tr.setSelection(TextSelection.near(v.state.doc.resolve(p.pos)))); (async () => { if (F.length) await dosyalarGeldi(v, F); if (B.length) await belgelerGeldi(v, B); })().catch(hataGoster); return true; },
      handleClickOn: (v, _, n, y, e) => { if (n.type !== N.image) return false; v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, y))); return e.target.tagName === 'IMG'; },
    } }),
  ] });
  view = new EditorView(yer, { state: durum(belgeOku(govde)), nodeViews: { image: (...a) => new ResimGorunum(...a), video: (...a) => new VideoGorunum(...a), dosya: (...a) => new DosyaGorunum(...a) }, dispatchTransaction: (tr) => { view.updateState(view.state.apply(tr)); if (tr.docChanged) degisti(); } });
  tazele(view.state);
  return { cubuk: h('div', { class: 'araclar-yer' }, cubuk, bc.dugum, tablo), yer, al: () => view.state.doc.toJSON(), koy: (g) => { view.updateState(durum(belgeOku(g))); }, bos: () => !view.state.doc.textContent.trim() && !view.dom.querySelector('.dz-resim, .dz-video, .dz-dosya'), odak: () => view.focus(),
    /** Metindeki dosyalar, yerleriyle */
    dosyalar: () => { const L = []; view.state.doc.descendants((n, p) => { if (n.type === N.dosya) L.push({ ...n.attrs, yer: p }); }); return L; },
    /** Dosyaları metnin sonuna ekler; sonda boş satır varsa onun önüne */
    dosyaKoy: (L) => { const { doc } = view.state, son = doc.lastChild, y = doc.content.size - (son.type === N.paragraph && !son.content.size ? son.nodeSize : 0); view.dispatch(view.state.tr.insert(y, L.map(dosyaDugum))); },
    sec: (p) => { view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, p)).scrollIntoView()); view.nodeDOM(p)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, kapat: () => view.destroy() };
}
/** Eski sürümü göstermek için salt okunur görünüm */
export function metinGoster(govde) { const y = h('div', { class: 'dz' }), v = new EditorView(y, { state: EditorState.create({ doc: belgeOku(govde) }), editable: () => false, attributes: { class: 'icerik' } }); return { yer: y, kapat: () => v.destroy() }; }
