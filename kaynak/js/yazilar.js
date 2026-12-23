import { kur } from './parca/saha.js';
import { sozcukler, puan } from './parca/metin.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const S = kur(document), D = $$('[data-konu]'), L = $$('.yz-liste li'), G = $('#yz-soz'), Y = $$('.yz-yil'); let konu = '';
const adlar = new Map(L.map((l) => [l.querySelector('a').getAttribute('href'), l]));
function suz() {
  const soz = sozcukler(G.value); let n = 0;
  for (const l of L) { const v = (!konu || l.dataset.k.includes(konu)) && (!soz.length || puan(l.querySelector('a').textContent, soz) > 0); l.hidden = !v; if (v) n++; }
  Y.forEach((y) => (y.hidden = !y.querySelector('li:not([hidden])')));
  S.suz((a) => !adlar.get(a.getAttribute('href'))?.hidden);
  $('[data-yz-sayi]').textContent = `${n} yazı`; $('[data-yz-bos]').hidden = n > 0;
}
function konuSec(k, adresYaz = true) { konu = k; D.forEach((d) => d.setAttribute('aria-pressed', d.dataset.konu === k)); suz(); if (adresYaz) history.replaceState(null, '', k ? `#${D.find((d) => d.dataset.konu === k).dataset.kisa}` : location.pathname); }
D.forEach((d) => d.addEventListener('click', () => konuSec(d.dataset.konu === konu ? '' : d.dataset.konu)));
G.addEventListener('input', suz);
const oku = () => { const d = D.find((x) => x.dataset.kisa && x.dataset.kisa === location.hash.slice(1)); konuSec(d?.dataset.konu || '', false); };
addEventListener('hashchange', oku); oku();
