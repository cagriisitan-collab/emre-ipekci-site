import { kur, TUR } from './parca/konteyner-no.js';
import { sayi } from './parca/metin.js';
const $ = (s) => document.querySelector(s), P = $('[data-parca]'), T = $('[data-tablo]'), O = $('[data-toplam]');
const deger = (c) => { if (c >= '0' && c <= '9') return +c; const d = c.charCodeAt(0) - 55; return d + Math.floor((d - 1) / 10); };
const A = kur($('#kn'), (n, r) => {
  const h = (i) => n[i] || '';
  P.innerHTML = [['Sahibin kodu', 0, 3], [`Donanım türü${TUR[h(3)] ? `: ${TUR[h(3)]}` : ''}`, 3, 4], ['Seri numarası', 4, 10], ['Kontrol basamağı', 10, 11]].map(([a, b, s], i) => `<div class="kn-p${i}${i === 3 && r.durum === 'tut' ? ' tut' : i === 3 && r.durum === 'tutmaz' ? ' tutmaz' : ''}" style="--n:${s - b}"><p>${Array.from({ length: s - b }, (_, j) => `<b>${h(b + j) || '·'}</b>`).join('')}</p><span>${a}</span></div>`).join('');
  $('[data-acik]').innerHTML = [[n.slice(0, 3), 'sahibin kodu'], [n[3], TUR[n[3]] || 'donanım türü'], [n.slice(4, 10), 'seri numarası'], [n[10], 'kontrol basamağı']].filter((x) => x[0]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const gecerli = n.length >= 10 && !/[^A-Z]/.test(n.slice(0, 4)) && !/[^0-9]/.test(n.slice(4));
  T.hidden = O.hidden = !gecerli; if (!gecerli) return;
  const H = [...n.slice(0, 10)], D = H.map(deger), C = D.map((d, i) => d * 2 ** i), t = C.reduce((a, b) => a + b, 0), k = t % 11;
  const satir = (a, L, s = '') => `<tr role="row"${s}><th scope="row" role="rowheader">${a}</th>${L.map((x) => `<td role="cell">${x}</td>`).join('')}</tr>`;
  T.innerHTML = `<tbody role="rowgroup">${satir('Hane', H, ' class="kn-harf"')}${satir('Değeri', D)}${satir('Çarpanı', H.map((_, i) => 2 ** i))}${satir('Çarpım', C.map((x) => sayi(x)))}</tbody>`;
  O.innerHTML = `Toplam ${sayi(t)}. 11’e bölününce kalan <b>${k}</b>${k === 10 ? ', bu yüzden kontrol basamağı <b>0</b>' : ''}.`;
});
document.querySelectorAll('[data-ornek]').forEach((b) => b.addEventListener('click', () => A.yaz(b.dataset.ornek)));
const BOY = { 2: '20 ayak (6,1 m)', 4: '40 ayak (12,2 m)', L: '45 ayak (13,7 m)' }, YUK = { 2: '8 ayak 6 inç (2,59 m)', 5: '9 ayak 6 inç (2,90 m), yani yüksek konteyner' }, TIP = { G1: 'Genel amaçlı kapalı konteyner', R1: 'Soğutmalı konteyner (reefer)', U1: 'Üstü açılabilen konteyner (open top)', P1: 'Yalnız taban ve iki baş duvarı olan platform (flat rack)', T1: 'Tank konteyner, tehlikesiz sıvılar için' };
const kodYaz = () => { const k = $('input[name=kod]:checked').value; $('[data-kod-acik]').innerHTML = `<dt>${k[0]}</dt><dd>uzunluk: ${BOY[k[0]]}</dd><dt>${k[1]}</dt><dd>yükseklik: ${YUK[k[1]]}</dd><dt>${k.slice(2)}</dt><dd>${TIP[k.slice(2)]}</dd>`; };
document.querySelectorAll('input[name=kod]').forEach((r) => r.addEventListener('change', kodYaz)); kodYaz();
