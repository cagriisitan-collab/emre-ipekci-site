import { hesap, KONTEYNER, KAP, MASRAF, ORNEK } from './parca/parsiyel.js';
import { sayi } from './parca/metin.js';
import { oku } from './parca/ucret.js';
import { tuval, yaz, kutu } from './parca/tuval.js';
import { renk } from './parca/tema.js';
import { YUK_RENK } from '../veri/renk.mjs';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], F = $('#pr-form'), YL = $('[data-yukler]'), KP = $('#yuk-kalip'), HARF = 'ABCDEFGH';
const RENK = YUK_RENK;
let R = null, secili = 0, D = null;
const kalemler = () => $$('[data-parti]', YL), usd = (x) => `${sayi(x, 2)} USD`, m = (cm) => sayi(cm / 100, 2);
const yukOku = (k) => ({ kap: $('[data-kap]', k).value, tek: $('[data-tek]', k).checked, ...Object.fromEntries(['adet', 'boy', 'en', 'yuk', 'kg'].map((n) => [n, oku($(`[data-${n}]`, k))])) });

function numarala() { const L = kalemler(); L.forEach((k, i) => { const h = $('.pr-harf', k), s = $('[data-sil]', k); h.textContent = HARF[i]; h.style.setProperty('--r', RENK[i]); h.style.setProperty('--c', `url(#p-${i})`); s.setAttribute('aria-label', `${HARF[i]} yükünü sil`); s.hidden = L.length < 2; }); $('[data-ekle]').hidden = L.length >= HARF.length; }
function yap() {
  D = { terim: $('input[name=terim]:checked', F).value, kont: $('input[name=kont]:checked', F).value, fiyat: MASRAF.map((_, i) => oku(F.elements[`f${i}`])), yukler: kalemler().map(yukOku) }; R = hesap(D); secili = Math.min(secili, R.yukler.length - 1);
  $$('[data-masraf]', F).forEach((l, i) => { const s = R.paylar[i] === 'S'; l.className = s ? 'S' : 'A'; $('[data-kim]', l).textContent = s ? 'satıcı öder' : 'alıcı öder'; });
  $('[data-not]').textContent = R.paylar.includes('K') ? `${D.terim} seçilince varıştaki lokal masrafı kimin ödeyeceği taşıma sözleşmesine bağlıdır; burada alıcıya yazıldı.` : '';
  $('[data-satirlar]').innerHTML = R.yukler.map((y, i) => `<tr${i === secili ? ' class="secili"' : ''} data-i="${i}"><th scope="row"><button type="button" style="--r:${RENK[i]};--c:url(#p-${i})" aria-pressed="${i === secili}">${HARF[i]}</button> ${sayi(D.yukler[i].adet)} ${KAP[D.yukler[i].kap][0].toLocaleLowerCase('tr')}</th><td data-ad="Hacim"${y.agir === 'hacim' ? ' class="agir"' : ''}>${sayi(y.m3, 2)} m³</td><td data-ad="Tartı"${y.agir === 'tarti' ? ' class="agir"' : ''}>${sayi(y.ton, 2)} ton</td><td data-ad="Ücrete esas">${sayi(y.esas, 3)}</td><td data-ad="Satıcı öder">${usd(y.satici)}</td><td data-ad="Alıcı öder">${usd(y.alici)}</td></tr>`).join('');
  $('[data-toplam]').innerHTML = `<tr><th scope="row">Hepsi</th><td data-ad="Hacim">${sayi(R.m3, 2)} m³</td><td data-ad="Tartı">${sayi(R.ton, 2)} ton</td><td data-ad="Ücrete esas">${sayi(R.esas, 3)}</td><td data-ad="Satıcı öder">${usd(R.saticiTop)}</td><td data-ad="Alıcı öder">${usd(R.aliciTop)}</td></tr>`;
  const K = KONTEYNER[D.kont]; $('[data-dolu]').innerHTML = R.doluluk > 1 ? `<b>Sığmıyor.</b> Yükler ${sayi(R.m3, 1)} m³ tutuyor, ${K[0]} konteynerin içi ${sayi(K[2], 1)} m³.` : `Yükler ${K[0]} konteynerin yüzde ${Math.round(R.doluluk * 100)}’${ek(Math.round(R.doluluk * 100))} tutuyor: ${sayi(R.m3, 1)} / ${sayi(K[2], 1)} m³.`;
  cozum(); ciz();
}
/** Yüzdeden sonra gelen ek: 49'unu, 50'sini, 3'ünü */
const ek = (n) => ({ 0: n % 100 === 0 ? (n ? 'ünü' : 'ını') : { 10: 'unu', 20: 'sini', 30: 'unu', 40: 'ını', 50: 'sini', 60: 'ını', 70: 'ini', 80: 'ini', 90: 'ını' }[n % 100], 1: 'ini', 2: 'sini', 3: 'ünü', 4: 'ünü', 5: 'ini', 6: 'sını', 7: 'sini', 8: 'ini', 9: 'unu' })[n % 10];
/** Seçilen yükün işlemi, ders notundaki sırayla */
function cozum() {
  const y = R.yukler[secili], d = D.yukler[secili], s = (k) => D.fiyat.filter((_, i) => (R.paylar[i] === 'S') === (k === 'S')).map((x) => sayi(x, x % 1 ? 2 : 0)).join(' + '), pay = (k, ad, birim, tutar) => `<li><b>${ad}</b> ${birim ? `${s(k)}${/\+/.test(s(k)) ? ` = ${sayi(birim, birim % 1 ? 2 : 0)}` : ''} USD; ${sayi(y.esas, 3)} × ${sayi(birim, birim % 1 ? 2 : 0)} = <strong>${usd(tutar)}</strong>` : 'bu teslim şeklinde bir şey ödemez.'}</li>`;
  $('[data-cozum]').innerHTML = `<h2>${HARF[secili]} yükünün hesabı</h2><ol><li><b>Hacim</b> ${m(d.boy)} × ${m(d.en)} × ${sayi(y.h, 2)} × ${sayi(d.adet)} = <strong>${sayi(y.m3, 3)} m³</strong>${d.tek ? `<small>İstiflenemez: ${m(d.yuk)} m yerine konteynerin iç yüksekliği alındı.</small>` : ''}</li><li><b>Tartı</b> ${sayi(d.kg)} × ${sayi(d.adet)} = ${sayi(d.kg * d.adet)} kg = <strong>${sayi(y.ton, 3)} ton</strong></li><li><b>Büyük olan</b> <strong>${sayi(y.esas, 3)}</strong> ${y.agir === 'tarti' ? '(tartı)' : y.agir === 'hacim' ? '(hacim)' : '(ikisi eşit)'}</li>${pay('S', 'Satıcı', R.satici, y.satici)}${pay('A', 'Alıcı', R.alici, y.alici)}</ol>`;
}

/* konteynerin kesiti: her yük, hacminin gerektirdiği uzunlukta durur */
const ciz = tuval($('#pr-tuval'), (c, g, b) => {
  if (!R) return; const K = KONTEYNER[D.kont], dar = g < 560, kx = dar ? 16 : 30, alan = K[2] / K[3], uz = Math.max(K[3], R.m3 / alan), s = Math.min((g - 2 * kx) / uz, (b - (dar ? 74 : 86)) / 2.69), y0 = (b - K[1] * s) / 2 - 6, h = K[1] * s, gk = K[3] * s, x0 = (g - uz * s) / 2, yz = renk('--yazi');
  c.fillStyle = renk('--komsu'); c.fillRect(x0, y0, gk, h); let x = x0;
  R.yukler.forEach((y, i) => { const w = (y.m3 / alan) * s, dolu = D.yukler[i].tek && y.m3 ? Math.min(1, y.gercek / y.m3) : 1, hh = h * dolu; if (w <= 0) return;
    if (dolu < 1) { c.save(); c.beginPath(); c.rect(x, y0, w, h - hh); c.clip(); c.strokeStyle = RENK[i]; c.globalAlpha = 0.55; c.lineWidth = 3; for (let q = x - h; q < x + w; q += 11) { c.beginPath(); c.moveTo(q, y0 + h); c.lineTo(q + h, y0); c.stroke(); } c.restore(); }
    c.globalAlpha = i === secili ? 1 : 0.82; c.fillStyle = RENK[i]; c.fillRect(x, y0 + h - hh, Math.max(1.5, w - 1.5), hh); c.globalAlpha = 1; if (i === secili) { c.strokeStyle = yz; c.lineWidth = 3; c.strokeRect(x + 1.5, y0 + 1.5, Math.max(0, w - 4.5), h - 3); }
    if (w > 15) yaz(c, HARF[i], x + w / 2 - 0.75, y0 + h - hh / 2, { boy: Math.min(34, w * 0.62, hh * 0.6), kalin: 400, hiza: 'center', aile: 'kont', renk: '#fff' }); x += w; });
  c.fillStyle = renk('--cubuk'); c.fillRect(x0 - 4, y0 - 7, gk + 8, 7); c.fillRect(x0 - 4, y0 + h, gk + 8, 9); for (const q of [x0 - 4, x0 + gk - 3]) { c.globalAlpha = q > x0 && R.doluluk > 1 ? 0.5 : 1; c.fillRect(q, y0, 7, h); } c.globalAlpha = 1; // tavan, taban, direkler
  const yy = y0 + h + 26; for (let q = 0; q <= Math.floor(uz); q += dar ? 3 : 1) { const px = x0 + q * s; c.fillStyle = yz; c.globalAlpha = 0.5; c.fillRect(px - 0.75, y0 + h + 10, 1.5, 6); c.globalAlpha = 1; if (q % (dar ? 3 : 2) === 0) yaz(c, q ? sayi(q) : '0 m', px, yy, { boy: 13, kalin: 500, hiza: 'center' }); }
  if (R.doluluk > 1) yaz(c, 'dışarıda kalan', x0 + gk + 10, y0 - 14, { boy: 13, kalin: 650, renk: yz });
});

$('[data-ekle]').addEventListener('click', () => { YL.append(KP.content.cloneNode(true)); numarala(); secili = kalemler().length - 1; yap(); $('[data-kap]', YL.lastElementChild).focus(); });
YL.addEventListener('click', (e) => { const s = e.target.closest('[data-sil]'); if (s) { s.closest('[data-parti]').remove(); numarala(); yap(); $('[data-ekle]').focus(); } });
YL.addEventListener('focusin', (e) => { const i = kalemler().indexOf(e.target.closest('[data-parti]')); if (i >= 0 && i !== secili) { secili = i; yap(); } });
YL.addEventListener('change', (e) => { const k = e.target.closest('[data-kap]'); if (k && KAP[k.value][1]) { const y = k.closest('[data-parti]'); $('[data-boy]', y).value = KAP[k.value][1]; $('[data-en]', y).value = KAP[k.value][2]; yap(); } });
$('[data-satirlar]').addEventListener('click', (e) => { const r = e.target.closest('[data-i]'); if (r) { secili = +r.dataset.i; yap(); $(`[data-i="${secili}"] button`).focus({ preventScroll: true }); } });
F.addEventListener('click', (e) => { const b = e.target.closest('[data-ornek]'); if (!b) return; const o = ORNEK[+b.dataset.ornek]; $(`input[name=terim][value=${o.terim}]`, F).checked = true; $(`input[name=kont][value=${o.kont}]`, F).checked = true; o.fiyat.forEach((x, i) => { F.elements[`f${i}`].value = x; });
  YL.replaceChildren(...o.yukler.map((y) => { const k = KP.content.cloneNode(true); $('[data-kap]', k).value = y.kap; $('[data-tek]', k).checked = y.tek; for (const n of ['adet', 'boy', 'en', 'yuk', 'kg']) $(`[data-${n}]`, k).value = y[n]; return k; })); secili = 0; numarala(); yap(); });
F.addEventListener('input', yap); F.addEventListener('submit', (e) => e.preventDefault()); numarala(); yap();
