import { TERIM } from '../veri/incoterms.mjs';
const $ = (s) => document.querySelector(s), K = $('#inco'), A = [...K.querySelectorAll('.inco-adim')], TB = [...document.querySelectorAll('.inco-tablo tbody tr')];
const KIM = { S: 'Satıcı yapar', A: 'Alıcı yapar' };
function sec(k, kaydir) {
  const t = TERIM[k]; if (!t) return;
  K.querySelector(`input[value=${k}]`).checked = true;
  $('[data-kod]').textContent = k; $('[data-tr]').textContent = t[1]; $('[data-ozet]').textContent = t[5]; $('[data-risk]').textContent = `${t[6]}.`; $('[data-ihr]').textContent = KIM[t[3][3]]; $('[data-ith]').textContent = KIM[t[3][7]]; $('[data-sig-b]').textContent = t[7]; $('[data-en]').textContent = t[0];
  A.forEach((a, i) => { a.querySelector('[data-m]').className = t[3][i]; const r = a.querySelector('[data-r]'); r.className = i <= t[4] ? 'S' : 'A'; r.classList.toggle('gecis', i === t[4]); });
  TB.forEach((r) => r.classList.toggle('secili', r.querySelector('button').dataset.terim === k));
  history.replaceState(null, '', `#${k}`); if (kaydir) K.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
K.addEventListener('change', (e) => { if (e.target.name === 'terim') sec(e.target.value); });
document.querySelector('.inco-tablo').addEventListener('click', (e) => { const b = e.target.closest('tr')?.querySelector('[data-terim]'); if (b) sec(b.dataset.terim, true); });
const ilk = location.hash.slice(1).toUpperCase(); sec(TERIM[ilk] ? ilk : 'FOB'); if (!TERIM[ilk]) history.replaceState(null, '', location.pathname + location.search);
