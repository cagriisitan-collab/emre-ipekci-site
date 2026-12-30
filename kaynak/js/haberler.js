// Haberler sayfası: arama, tarih süzgeci, sayfa numaraları. Seçimler adreste durur; haberden geri dönülünce liste kaldığı yerden açılır.
import { sozcukler, puan } from './parca/metin.js';
const $ = (s) => document.querySelector(s), SAYFADA = 9;
const suz = $('.haber-suz'), { ara, tarih } = suz.elements, sayi = $('.haber-sayi'), bos = $('[data-bos]'), izgara = $('.haber-izgara'), gezgin = $('.sayfalar');
const L = [...izgara.children].map((li) => ({ li, gun: li.dataset.t, metin: `${li.querySelector('h2').textContent} ${li.querySelector('p')?.textContent || ''}` }));
let sayfa = 1;

const enEski = (gun) => new Date(Date.now() - gun * 864e5).toLocaleDateString('sv'); // YYYY-AA-GG, okurun saatine göre
const uyan = () => {
  const soz = sozcukler(ara.value), t = tarih.value, sinir = t && t.length < 4 ? enEski(+t) : '';
  return L.filter((x) => (!t || (sinir ? x.gun >= sinir : x.gun.startsWith(t))) && (!soz.length || puan(x.metin, soz) > 0));
};
const adres = (s) => { const p = new URLSearchParams(); if (ara.value.trim()) p.set('ara', ara.value.trim()); if (tarih.value) p.set('tarih', tarih.value); if (s > 1) p.set('sayfa', s); const q = p.toString(); return location.pathname + (q ? `?${q}` : ''); };

/** Gösterilecek sayfa numaraları: ilk, son, bulunulan ve komşuları; arada boşluk varsa 0 */
const numaralar = (n) => { const S = [1, sayfa - 1, sayfa, sayfa + 1, n].filter((x, i, a) => x >= 1 && x <= n && a.indexOf(x) === i).sort((a, b) => a - b); return S.flatMap((x, i) => (i && x - S[i - 1] === 2 ? [x - 1, x] : i && x - S[i - 1] > 2 ? [0, x] : [x])); };
function ciz() {
  const U = uyan(), n = Math.max(1, Math.ceil(U.length / SAYFADA)); sayfa = Math.min(n, Math.max(1, sayfa));
  const G = new Set(U.slice((sayfa - 1) * SAYFADA, sayfa * SAYFADA)); let ilk = true;
  for (const x of L) { const v = G.has(x); x.li.hidden = !v; x.li.classList.toggle('ilk', v && ilk); if (v) ilk = false; }
  const soz = ara.value.trim(); sayi.textContent = soz ? `“${soz}” için ${U.length} haber` : `${U.length} haber`; bos.hidden = U.length > 0;
  gezgin.hidden = n < 2; const bag = (s, m, ad) => { const a = document.createElement('a'); a.href = adres(s); a.dataset.s = s; a.textContent = m; if (ad) a.setAttribute('aria-label', ad); if (s === sayfa && !ad) a.setAttribute('aria-current', 'page'); return a; };
  gezgin.replaceChildren(...[sayfa > 1 && bag(sayfa - 1, 'Daha yeniler', 'Önceki sayfa: daha yeni haberler'), ...numaralar(n).map((s) => (s ? bag(s, s) : Object.assign(document.createElement('span'), { textContent: '…' }))), sayfa < n && bag(sayfa + 1, 'Daha eskiler', 'Sonraki sayfa: daha eski haberler')].filter(Boolean));
}
const degisti = () => { sayfa = 1; ciz(); history.replaceState(null, '', adres(1)); };
ara.addEventListener('input', degisti); tarih.addEventListener('change', degisti); suz.addEventListener('submit', (e) => { e.preventDefault(); ara.blur(); });
gezgin.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); sayfa = +a.dataset.s; ciz(); history.pushState(null, '', adres(sayfa));
  suz.scrollIntoView(); izgara.querySelector('li:not([hidden]) a').focus({ preventScroll: true });
});
const oku = () => { const p = new URLSearchParams(location.search); ara.value = p.get('ara') || ''; tarih.value = p.get('tarih') || ''; if (tarih.selectedIndex < 0) tarih.value = ''; sayfa = +p.get('sayfa') || 1; ciz(); };
addEventListener('popstate', oku); oku();
