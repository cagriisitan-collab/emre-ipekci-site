// Yönetim sayfasının ortak parçaları. Ekranlar metin birleştirerek değil, düğüm kurarak çizilir: gelen hiçbir metin HTML sayılmaz.
const SVG = 'http://www.w3.org/2000/svg';

/** Düğüm kurar: h('p', {class: 'x', onclick: f}, 'metin', başkaDüğüm) */
export function h(ad, oz, ...ic) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'stil') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'selected') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...ic.flat(9).filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

const IKON = {
  kalin: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z', egik: 'M10 5h8M6 19h8M14 5l-4 14', baslik: 'M5 5v14M14 5v14M5 12h9M18 10l2-1v10', altbaslik: 'M5 6v12M13 6v12M5 12h8M17 13a2 2 0 1 1 3.4 1.4L17 18h4',
  liste: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', sirali: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 11h2.5L4 14h2.5M4 17h2.2L5 18.4a1.1 1.1 0 1 1-1 1.8', alinti: 'M5 7h6v6c0 2.5-1.5 4-4 4M14 7h6v6c0 2.5-1.5 4-4 4',
  bag: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5', resim: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5h.01', video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3', dosya: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', tablo: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14', cizgi: 'M4 12h16',
  geri: 'M9 7 4 12l5 5M4 12h10a5 5 0 0 1 5 5v1', ileri: 'M15 7l5 5-5 5M20 12H10a5 5 0 0 0-5 5v1', arti: 'M12 5v14M5 12h14', carpi: 'M6 6l12 12M18 6 6 18', yukari: 'M12 19V5M6 11l6-6 6 6', asagi: 'M12 5v14M6 13l6 6 6-6', sol: 'M15 5l-7 7 7 7', dis: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', tik: 'M5 12.5l4.5 4.5L19 7.5', duzen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', cop: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
};
export const ikon = (ad, n = 22) => { const s = document.createElementNS(SVG, 'svg'); for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: n, height: n, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', IKON[ad]); s.append(p); return s; };

/* ---------- sunucuyla konuşma ---------- */
export const olay = new EventTarget(); // 'giris': oturum kapandı, 'dogrula': şifre yeniden sorulmalı
const bekle = (ad) => new Promise((tamam, vazgec) => { const e = new CustomEvent(ad, { detail: { tamam, vazgec } }); if (!olay.dispatchEvent(e)) return; });

/**
 * Yönetim ucuna istek. Oturum kapandıysa giriş penceresi açılır, giriş yapılınca istek kendiliğinden yinelenir: yazılanlar kaybolmaz.
 * @param {string} yol 'GET icerik?tur=haber' biçiminde: yöntem ve uç
 */
export async function iste(yol, govde, { ham = false, baslik = {}, sessiz = false } = {}) {
  const [yontem, uc] = yol.split(' '); let r;
  try {
    r = await fetch(`/yonetim/api/${uc}`, { method: yontem, headers: { 'x-yonetim': '1', ...(govde !== undefined && !(govde instanceof Blob) ? { 'content-type': 'application/json' } : {}), ...baslik }, body: govde === undefined ? (yontem === 'GET' ? undefined : '{}') : govde instanceof Blob ? govde : JSON.stringify(govde), ...(govde === undefined && yontem !== 'GET' ? { headers: { 'x-yonetim': '1', 'content-type': 'application/json', ...baslik } } : {}) });
  } catch { throw Object.assign(new Error('İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edip yeniden deneyin.'), { ag: true }); }
  if (r.ok) return ham ? r : r.json();
  const y = await r.json().catch(() => ({}));
  if (!sessiz && y.giris && r.status === 401) { await bekle('giris'); return iste(yol, govde, { ham, baslik, sessiz: true }); }
  if (!sessiz && y.yeniden) { await bekle('dogrula'); return iste(yol, govde, { ham, baslik, sessiz: true }); }
  throw Object.assign(new Error(y.hata || `Beklenmeyen bir sorun oldu (${r.status}).`), { durum: r.status, ek: y });
}

/** Şifreyi tarayıcıda özetler; sunucuya yalnız sonuç gider */
export async function sifreOzeti(sifre, tuz, yineleme) {
  const te = new TextEncoder(), coz = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('raw', te.encode(sifre.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: coz(tuz), iterations: yineleme }, k, 256));
  let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/* ---------- küçük parçalar ---------- */
let kutu;
/** Ekranın altında beliren kısa bildirim. tur: 'iyi' | 'kotu' */
export function haber(m, tur = 'iyi') {
  kutu ??= document.body.appendChild(h('div', { class: 'haberler-kutu', role: 'status' }));
  const e = h('p', { class: `haber-kutu ${tur}` }, m); kutu.append(e); setTimeout(() => e.remove(), tur === 'kotu' ? 9000 : 3600);
}
export const hataGoster = (x) => { if (x?.vazgecildi) return; console.error(x); haber(x.message || 'Beklenmeyen bir sorun oldu.', 'kotu'); };
/** Düğmenin işi bitene kadar ikinci kez basılmasını engeller */
export const mesgul = (f) => async (e) => { const d = e.currentTarget; if (d.getAttribute('aria-busy')) return; d.setAttribute('aria-busy', 'true'); try { await f(e); } catch (x) { hataGoster(x); } finally { d.removeAttribute('aria-busy'); } };
export const dugme = (m, f, sinif = 'cizgi', ek = {}) => h('button', { type: 'button', class: `dugme ${sinif}`, onclick: mesgul(f), ...ek }, m);
let sayac = 0;
/** Etiketli alan */
export function alan(etiket, girdi, { ipucu, sinif = '' } = {}) {
  const id = girdi.id || (girdi.id = `a${++sayac}`), i = ipucu && h('p', { class: 'ipucu', id: `${id}-i` }, ipucu); if (i) girdi.setAttribute('aria-describedby', i.id);
  return h('div', { class: `alan ${sinif}` }, h('label', { for: id }, etiket), girdi, i);
}
export const secim = (L, deger, oz = {}) => { const s = h('select', oz, L.map(([d, m]) => h('option', { value: d }, m))); s.value = deger; return s; };
export const anahtar = (m, acik, f, ipucu) => { const g = h('input', { type: 'checkbox', role: 'switch', checked: acik, onchange: async () => { g.disabled = true; try { await f(g.checked); } catch (x) { g.checked = !g.checked; hataGoster(x); } g.disabled = false; g.focus(); } }); return h('label', { class: 'anahtar' }, g, h('span', null, h('b', null, m), ipucu && h('small', null, ipucu))); };

/** Pencere. Kapanınca kaldırılır. @returns {{d: HTMLDialogElement, kapat: () => void}} */
export function pencere(baslik, ic, { sinif = '', kapaninca, zorunlu = false } = {}) {
  const id = `p${++sayac}`, d = h('dialog', { class: `pencere ${sinif}`, 'aria-labelledby': id }, h('div', { class: 'pencere-ust' }, h('h2', { id }, baslik), !zorunlu && h('button', { type: 'button', class: 'simge', 'aria-label': 'Kapat', onclick: () => d.close() }, ikon('carpi'))), h('div', { class: 'pencere-ic' }, ic));
  let asagi = null; d.addEventListener('pointerdown', (e) => { asagi = e.target; });
  d.addEventListener('click', (e) => { if (e.target === d && asagi === d && !zorunlu) d.close(); });
  d.addEventListener('cancel', (e) => { if (zorunlu) e.preventDefault(); });
  d.addEventListener('close', () => { d.remove(); kapaninca?.(); });
  document.body.append(d); d.showModal(); return { d, kapat: () => d.close() };
}
/** Onay sorusu: true ya da false */
export const sor = (baslik, metin, evet, { tehlike = false, hayir = 'Vazgeç' } = {}) => new Promise((ok) => {
  let c = false; const p = pencere(baslik, [metin && h('p', null, metin), h('div', { class: 'dugmeler' }, h('button', { type: 'button', class: `dugme ${tehlike ? 'kirmizi' : 'petrol'}`, onclick: () => { c = true; p.kapat(); } }, evet), h('button', { type: 'button', class: 'dugme cizgi', onclick: () => p.kapat() }, hayir))], { kapaninca: () => ok(c) });
});
/** Form penceresi: kaydet() hata atarsa pencere açık kalır, hata içinde görünür */
export function formPenceresi(baslik, alanlar, kaydetAd, kaydet, { ek, sinif } = {}) {
  const hata = h('p', { class: 'hata', role: 'alert' }), f = h('form', { novalidate: true, onsubmit: async (e) => { e.preventDefault(); const d = f.querySelector('[type=submit]'); if (d.disabled) return; d.disabled = true; hata.textContent = ''; try { if ((await kaydet()) !== false) p.kapat(); } catch (x) { if (!x?.vazgecildi) { hata.textContent = x.message; } } d.disabled = false; } }, alanlar, hata, h('div', { class: 'dugmeler' }, h('button', { type: 'submit', class: 'dugme petrol' }, kaydetAd), ek));
  const p = pencere(baslik, f, { sinif }); return p;
}

const G = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), S = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });
/** Zamanı konuşur gibi yazar: bugün 14:20, dün 09:05, 12 Mart 2026 */
export function zaman(ms) {
  const d = new Date(ms), b = new Date(), gun = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  return gun === 0 ? `bugün ${S.format(d)}` : gun === 1 ? `dün ${S.format(d)}` : gun < 7 ? `${gun} gün önce` : G.format(d);
}
export const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const indir = (blob, ad) => { const a = h('a', { href: URL.createObjectURL(blob), download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
