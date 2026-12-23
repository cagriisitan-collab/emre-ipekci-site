import { hesap, oku } from './parca/ucret.js';
import { sayi } from './parca/metin.js';
const $ = (s, k = document) => k.querySelector(s), F = $('#uc-form'), KL = $('[data-kalemler]'), KP = $('#kalem-kalip'), YOL = ['Deniz yolunda', 'Kara yolunda', 'Hava yolunda'];
const kalemler = () => [...KL.children];
function numarala() { const L = kalemler(); L.forEach((k, i) => { $('.kalem-no', k).textContent = `${i + 1}.`; const s = $('[data-sil]', k); s.setAttribute('aria-label', `${i + 1}. kalemi sil`); s.hidden = L.length < 2; }); }
function yap() {
  let m3 = 0, m2 = 0; for (const k of kalemler()) { const [b, e, y, a] = ['boy', 'en', 'yuk', 'adet'].map((n) => oku($(`[data-${n}]`, k))); m3 += (b * e * y * a) / 1e6; m2 += (b * e * a) / 1e4; }
  const kg = oku(F.elements.kg), R = hesap(m3, kg), i = +$('input[name=yol]:checked').value, r = R[i], en = Math.max(...R.map((x) => x.esas), 1), t = Math.max(r.hacim, kg, 1e-9);
  $('[data-m3]').textContent = `${sayi(m3, 2)} m³`; $('[data-ldm]').textContent = sayi(m2 / 2.4, 2);
  const aci = Math.max(-1, Math.min(1, ((r.hacim - kg) / t) * 1.4)) * 11, y = Math.sin((aci * Math.PI) / 180) * 196;
  $('[data-kol]').style.transform = `rotate(${aci.toFixed(2)}deg)`; $('[data-kefe="0"]').style.transform = `translateY(${(-y).toFixed(1)}px)`; $('[data-kefe="1"]').style.transform = `translateY(${y.toFixed(1)}px)`;
  const ol = (v) => (v <= 0 ? 0 : 0.62 + 0.5 * Math.sqrt(v / t)); $('[data-agirlik]').style.transform = `scale(${ol(kg).toFixed(3)})`; $('[data-kutu]').style.transform = `scale(${ol(r.hacim).toFixed(3)})`;
  $('[data-t0]').textContent = `${sayi(Math.round(kg))} kg`; $('[data-t1]').textContent = `${sayi(Math.round(r.hacim))} kg`;
  $('[data-yol-ad]').textContent = YOL[i]; $('[data-esas]').textContent = `${sayi(Math.round(r.esas))} kg`;
  $('[data-neden]').textContent = r.agir === 'hacim' ? `Hacim ağır basıyor: ${sayi(m3, 2)} m³ × ${sayi(r.k)} kg.` : r.agir === 'tarti' ? `Tartı ağır basıyor: hacmin karşılığı ${sayi(Math.round(r.hacim))} kg’da kalıyor.` : 'Tartı ile hacim eşit.';
  $('[data-uc-hepsi]').innerHTML = R.map((x, j) => `<li${j === i ? ' class="secili"' : ''} style="--r:${x.renk};--p:${((x.esas / en) * 100).toFixed(1)}%"><span>${x.ad}</span><b>${sayi(Math.round(x.esas))} kg</b><i></i><em>${x.agir === 'hacim' ? 'hacim ağır basıyor' : x.agir === 'tarti' ? 'tartı ağır basıyor' : 'ikisi eşit'}</em></li>`).join('');
}
$('[data-ekle]').addEventListener('click', () => { KL.append(KP.content.cloneNode(true)); numarala(); yap(); $('[data-boy]', KL.lastElementChild).focus(); });
KL.addEventListener('click', (e) => { const s = e.target.closest('[data-sil]'); if (s) { s.closest('[data-kalem]').remove(); numarala(); yap(); } });
document.addEventListener('input', yap); F.addEventListener('submit', (e) => e.preventDefault()); numarala(); yap();
