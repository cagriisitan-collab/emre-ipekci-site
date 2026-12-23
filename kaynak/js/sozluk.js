import { sozcukler } from './parca/metin.js';
const $ = (s) => document.querySelector(s), G = $('#sz-ara'), T = [...document.querySelectorAll('.sz-liste [data-m]')], B = [...document.querySelectorAll('[data-harf]')];
G.addEventListener('input', () => { const S = sozcukler(G.value); let n = 0; for (const t of T) { const v = S.every((s) => t.dataset.m.includes(s)); t.hidden = !v; n += v; } B.forEach((b) => (b.hidden = !b.querySelector('[data-m]:not([hidden])'))); $('[data-bos]').hidden = n > 0; });
const isaretle = () => { T.forEach((t) => t.classList.toggle('secili', `#${t.id}` === location.hash)); }; addEventListener('hashchange', isaretle); isaretle();
