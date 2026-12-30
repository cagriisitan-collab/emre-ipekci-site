// Yer arama kutusu: kent, liman ve havalimanı adlarını yazarken önerir. Adlar ilk harfe göre ayrı dosyalardadır, yalnız gereken iner.
import { ULKE } from '../../veri/ulkeler.mjs';
import { kacir, tumunuSec } from './metin.js';
import { veriAdresi } from './rota-veri.js';

const EK = { ß: 'ss', ø: 'o', ł: 'l', đ: 'd', ð: 'd', þ: 'th', æ: 'ae', œ: 'oe', ə: 'e', ı: 'i', İ: 'i' };
/** Aramada kullanılan sade yazılış: küçük harf, aksansız, noktalama boşluk */
export const anahtar = (s) => s.replace(/[ıİßøłđðþæœə]/g, (c) => EK[c]).toLowerCase().replace(/[ßøłđðþæœə]/g, (c) => EK[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const HARF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const cep = new Map();
/** Bir harfin (ya da en bilinenlerin, '_') yer listesi */
export function yerler(h) {
  if (!cep.has(h)) cep.set(h, fetch(veriAdresi(`yer/${h}.txt`)).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((m) => m.trimEnd().split('\n').map((s) => { const [ad, tk, cc, bol, y, x, w, kod] = s.split('|'); return { t: ad[0], ad: ad.slice(1), k: anahtar(ad.slice(1)), tk: tk ? tk.split(';') : [], cc, bol, y: y / 100, x: x / 100, w: HARF.indexOf(w), kod }; })).catch((h2) => { cep.delete(h); throw h2; }));
  return cep.get(h);
}
/** Yazılana uyan yerler, en iyisi başta */
export async function bul(soru, enCok = 8) {
  let q = anahtar(soru), tur = null; if (!q) return [];
  const L = q.split(' '), son = L[L.length - 1]; if (L.length > 1 && 'limani'.startsWith(son) && son.length > 1) { tur = 'l'; L.pop(); } else if (L.length > 1 && (/^(airport|havaalani)$/.test(son) || ('havalimani'.startsWith(son) && son.length > 2))) { tur = 'h'; L.pop(); } q = L.join(' ');
  const listeler = await Promise.allSettled([yerler('_'), yerler(/[a-z]/.test(q[0]) ? q[0] : '0')]), P = []; if (listeler.every((l) => l.status === 'rejected')) throw listeler[1].reason;
  const gor = new Set(); for (const l of listeler) if (l.status === 'fulfilled') for (const e of l.value) {
    if (tur && e.t !== tur) continue; let p = 0;
    if (e.kod && e.kod.toLowerCase() === q) p = 150; else if (e.k === q || (e.t !== 's' && e.k.replace(/ (limani|havalimani)$/, '') === q)) p = 110; else if (e.tk.includes(q)) p = 100; else if (e.k.startsWith(q)) p = 62; else if (e.tk.some((t) => t.startsWith(q))) p = 56; else if (e.k.includes(` ${q}`)) p = 34; else continue;
    const iz = `${e.t}${e.ad}${e.x}${e.y}`; if (gor.has(iz)) continue; gor.add(iz); P.push([p + e.w * 0.75 + (e.t === 's' ? (p > 99 ? 34 : 14) : e.t === 'l' ? 4 : 0) + (e.cc === 'TR' ? 10 : 0), e]); // adı tam tutan kent, limanından önce gelir
  }
  return P.sort((a, b) => b[0] - a[0]).slice(0, enCok).map(([, e]) => e);
}
const TURAD = { s: '', l: 'Liman', h: 'Havalimanı', n: '' };
export const altYazi = (y) => [y.bol, ULKE[y.cc]].filter(Boolean).join(', ') + (y.kod ? ` (${y.kod})` : '');
/** Yerin adres çubuğundaki yazılışı ve geri okunuşu */
export const yerYaz = (y) => [y.ad, y.cc, y.y, y.x, y.t, y.kod || ''].join('_');
export function yerOku(s) { const [ad, cc, y, x, t, kod] = String(s || '').split('_'), Y = parseFloat(y), X = parseFloat(x); return ad && Math.abs(Y) <= 85 && Math.abs(X) <= 180 ? { ad: ad.slice(0, 80), cc: (cc || '').slice(0, 2), y: Y, x: X, t: 'slh'.includes(t) && t ? t : 's', kod: (kod || '').slice(0, 6) } : null; }

const SIMGE = {
  s: '<path d="M4 20V9l6-4v15M10 20V11h9v9M13 14h3M13 17h3M7 11v.01M7 14v.01M7 17v.01"/>', l: '<path d="M12 7v13M12 20c-4 0-7-2.5-7.5-6.5M12 20c4 0 7-2.5 7.5-6.5M8 10.5h8"/><circle cx="12" cy="4.8" r="2.2"/>',
  h: '<path d="M10.5 3.5v6L3 14v2l7.5-2.2V18L8 20v1.5l4-1.2 4 1.2V20l-2.5-2v-4.2L21 16v-2l-7.5-4.5v-6a1.5 1.5 0 0 0-3 0Z"/>',
};
const simge = (t) => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[t] || SIMGE.s}</svg>`;

/** Alana öneri listesi ekler. secince(yer), elle değiştirilince secince(null) */
export function yerAlani(alan, secince) {
  const g = alan.querySelector('input'), id = `${g.id}-liste`, U = document.createElement('ul'); U.id = id; U.className = 'ya-liste'; U.setAttribute('role', 'listbox'); U.setAttribute('aria-label', g.labels?.[0]?.textContent.trim() || 'Öneriler'); U.hidden = true; alan.append(U);
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'words' })) g.setAttribute(k, v);
  let L = [], sira = -1, yer = null, no = 0, bekleyen = null;
  const kapat = () => { U.hidden = true; sira = -1; g.setAttribute('aria-expanded', 'false'); g.removeAttribute('aria-activedescendant'); };
  const isaretle = (i) => { sira = i; [...U.children].forEach((l, j) => { l.setAttribute('aria-selected', String(j === i)); if (j === i) { l.scrollIntoView({ block: 'nearest' }); g.setAttribute('aria-activedescendant', l.id); } }); if (i < 0) g.removeAttribute('aria-activedescendant'); };
  const sec = (y, haber = true) => { yer = y; g.value = y ? y.ad : ''; kapat(); if (haber) secince(y); };
  const mesaj = (m) => { L = []; U.innerHTML = `<li class="ya-bos">${m}</li>`; U.hidden = false; g.setAttribute('aria-expanded', 'true'); };
  async function oner() {
    const benim = ++no, s = g.value; if (!s.trim()) { kapat(); return []; }
    try { const S = await bul(s); if (benim !== no) return S; L = S; if (document.activeElement !== g) return S; if (!S.length) { mesaj('Bu adla bir yer bulunamadı. Yakınındaki daha büyük bir kenti deneyin.'); return S; }
      U.innerHTML = S.map((y, i) => `<li role="option" id="${id}-${i}" aria-selected="false" data-i="${i}">${simge(y.t)}<span><b>${kacir(y.ad)}</b><small>${kacir(altYazi(y))}</small></span></li>`).join(''); U.hidden = false; g.setAttribute('aria-expanded', 'true'); isaretle(0); return S;
    } catch { if (benim === no && document.activeElement === g) mesaj('Yer listesi yüklenemedi. Bağlantınızı kontrol edip yeniden yazın.'); return []; }
  }
  g.addEventListener('focus', () => { yerler('_').catch(() => {}); }); tumunuSec(g);
  g.addEventListener('input', () => { yer = null; bekleyen = oner(); });
  g.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && L.length && !U.hidden) { e.preventDefault(); isaretle((sira + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length); }
    else if (e.key === 'Enter' && !U.hidden && L[sira]) { e.preventDefault(); sec(L[sira]); }
    else if (e.key === 'Escape' && !U.hidden) { e.preventDefault(); kapat(); }
  });
  U.addEventListener('pointerdown', (e) => e.preventDefault()); // alan odağını yitirmesin
  U.addEventListener('click', (e) => { const l = e.target.closest('[data-i]'); if (l) sec(L[+l.dataset.i]); });
  g.addEventListener('blur', async () => { kapat(); if (yer || !g.value.trim()) { if (!g.value.trim() && yer !== null) sec(null); return; } const y = await coz(); if (y) sec(y); else if (g.value.trim() && !yer) secince(null); });
  /** Yazılı ama seçilmemiş adı en iyi öneriyle doldurur */
  async function coz() { if (yer || !g.value.trim()) return yer; const S = (await bekleyen) || (await bul(g.value).catch(() => [])); return S[0] ?? null; }
  return { get yer() { return yer; }, get yazili() { return g.value.trim(); }, yaz: (y) => sec(y, false), metin: (s) => { yer = null; g.value = s; }, coz };
}
