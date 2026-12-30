import { GUN, gunler, topla } from './parca/liman.js';
import { sayi } from './parca/metin.js';
import { oku } from './parca/ucret.js';
import { tarih } from '../veri/konu.mjs';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], F = $('#lm-form'), E = F.elements;
const gunEkle = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const GA = { tahliye: E['gun-tahliye'], cikis: E['gun-cikis'], donus: E['gun-donus'] }; GA.tahliye.value ||= gunEkle(-17); GA.cikis.value ||= gunEkle(-8); GA.donus.value ||= gunEkle(-1);
const fark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

function yap() {
  const para = E.para.value, kont = oku(E.kont), bl = oku(E.bl), oran = oku(E.oran), p = (x) => `${sayi(x, x % 1 ? 2 : 0)} ${para}`;
  /* gün hesabı */
  const T = { tahliye: GA.tahliye.value, cikis: GA.cikis.value, donus: GA.donus.value }, tam = T.tahliye && T.cikis && T.donus, sirali = tam && T.tahliye <= T.cikis && T.cikis <= T.donus, uzun = sirali && fark(T.tahliye, T.donus) > 365;
  $('[data-hata]').textContent = !tam ? 'Üç tarihi de yazın.' : !sirali ? 'Tarihler sırayla gelmeli: önce tahliye, sonra çıkış, en son boş dönüş.' : uzun ? 'Tarihlerin arası bir yılı geçiyor, yılları kontrol edin.' : '';
  const S = Object.fromEntries(Object.keys(GUN).map((k) => [k, Math.floor(oku(E[`s-${k}`]))])), G = sirali && !uzun ? gunler(T, S) : null;
  for (const k of Object.keys(GUN)) { const g = G?.[k], t = oku(E[`t-${k}`]), l = $(`[data-hesap=${k}]`); $('[data-yaz]', l).innerHTML = g ? `${g.gun} gün, ${Math.min(g.gun, g.serbest)}’${ekI(Math.min(g.gun, g.serbest))} serbest. ${g.ucretli ? `<b>${g.ucretli} ücretli gün</b> × ${sayi(kont)} konteyner × ${p(t)} = <b>${p(g.ucretli * kont * t)}</b>` : '<b>Ücret çıkmaz.</b>'}` : ''; }
  cizelge(G, T, S);
  /* fişler */
  for (const id of ['ihr', 'ith']) {
    const L = $$(`[data-fis=${id}] > li`), K = L.map((l) => { if (l.dataset.gun) { const k = l.dataset.gun, n = G?.[k].ucretli || 0; l.classList.toggle('kapali', !n); $('[data-gunler]', l).textContent = n ? `${n} gün × ${sayi(kont)} konteyner × ${p(oku(E[`t-${k}`]))}` : 'ücretli gün yok'; return [n * oku(E[`t-${k}`]), 'k', 0, n > 0]; }
      const a = $('[data-acik]', l), acik = !a || a.checked; l.classList.toggle('kapali', !acik); $('[data-carp]', l).textContent = l.dataset.birim === 'k' ? `× ${sayi(kont)} konteyner` : `× ${sayi(bl)} konşimento`; return [oku(E[l.dataset.kalem]), l.dataset.birim, 'kdv' in l.dataset, acik]; }), R = topla(K, { kont, bl, oran });
    L.forEach((l, i) => { $('[data-ara]', l).textContent = R.satir[i].ara || !l.classList.contains('kapali') ? p(R.satir[i].ara) : '–'; });
    $(`[data-top=${id}]`).innerHTML = `<div><dt>Masraflar</dt><dd>${p(R.ara)}</dd></div><div><dt>KDV, yüzde ${sayi(oran, oran % 1 ? 1 : 0)}</dt><dd>${p(+R.kdv.toFixed(2))}</dd></div><div class="lm-son"><dt>Toplam</dt><dd>${p(+R.toplam.toFixed(2))}</dd></div>${kont > 1 ? `<div><dt>Konteyner başına</dt><dd>${p(+(R.toplam / kont).toFixed(2))}</dd></div>` : ''}`;
  }
}
/** 4'ü, 5'i, 6'sı, 9'u, 10'u, 20'si … */
const ekI = (n) => ({ 0: { 0: 'ı', 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı', 70: 'i', 80: 'i', 90: 'ı' }[n % 100], 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' })[n % 10];
/** Gün gün çizelge: üç satır, boş kutu serbest gün, dolu kutu ücretli gün */
function cizelge(G, T, S) {
  const Z = $('[data-cizelge]'); if (!G) { Z.hidden = true; return; } Z.hidden = false; const n = fark(T.tahliye, T.donus) + 1, c = fark(T.tahliye, T.cikis), gun = (i) => new Date(Date.parse(T.tahliye) + i * 864e5).toISOString().slice(0, 10);
  const satir = (k, bas, son) => `<b>${GUN[k][0]}</b><span style="--n:${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < bas || i > son ? '' : i - bas < S[k] ? 'serbest' : 'ucretli'}"></i>`).join('')}</span>`;
  Z.innerHTML = `<b></b><span class="lm-eksen"><em style="--y:0">${tarih(gun(0), false)}<small>tahliye</small></em><em style="--y:${((c + 0.5) / n) * 100}%"${c / n > 0.84 || c / n < 0.16 ? ' class="sikisik"' : ''}>${tarih(gun(c), false)}<small>çıkış</small></em><em class="son">${tarih(gun(n - 1), false)}<small>boş dönüş</small></em></span>${satir('ardiye', 0, c)}${satir('demuraj', 0, c)}${satir('detention', c, n - 1)}`;
  Z.setAttribute('aria-label', `Tahliye ${tarih(T.tahliye)}, çıkış ${tarih(T.cikis)}, boş dönüş ${tarih(T.donus)}. Ücretli günler: ${Object.keys(GUN).map((k) => `${GUN[k][0].toLocaleLowerCase('tr')} ${G[k].ucretli}`).join(', ')}.`);
}
F.addEventListener('input', yap); F.addEventListener('submit', (e) => e.preventDefault()); yap();
