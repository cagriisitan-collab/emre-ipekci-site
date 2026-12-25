import { hesap, oku } from './parca/ucret.js';
import { sayi } from './parca/metin.js';
import { r as renkStil } from '../veri/renk.mjs';
import { renk, temaDegisince, yaziTipi } from './parca/tema.js';
const $ = (s, k = document) => k.querySelector(s), F = $('#uc-form'), KL = $('[data-kalemler]'), KP = $('#kalem-kalip'), YOL = ['Deniz yolunda', 'Kara yolunda', 'Hava yolunda'];

/* terazi: tuvale çizilir, değer değiştikçe yumuşakça eğilir */
const TZ = $('#terazi'), z = TZ.getContext('2d'); let simdi = [0, 1, 1], hedef = [0, 1, 1], yaziT = ['', ''], hareket = false;
const agirlik = (v, t) => (v <= 0 ? 0 : 0.62 + 0.5 * Math.sqrt(v / t));
function terazi(kg, hacim, t) { hedef = [Math.max(-1, Math.min(1, ((hacim - kg) / t) * 1.4)) * 11, agirlik(kg, t), agirlik(hacim, t)]; yaziT = [`${sayi(Math.round(kg))} kg`, `${sayi(Math.round(hacim))} kg`]; if (!hareket) { hareket = true; requestAnimationFrame(terKare); } }
function terKare() { let d = 0; simdi = simdi.map((s, i) => { const f = hedef[i] - s; d += Math.abs(f); return Math.abs(f) < 0.004 ? hedef[i] : s + f * 0.16; }); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { simdi = [...hedef]; d = 0; } terCiz(); if (d > 0.01) requestAnimationFrame(terKare); else hareket = false; }
function terCiz() {
  const g = TZ.clientWidth, d = Math.min(3, devicePixelRatio || 1), [aci, a1, a2] = simdi, y = Math.sin((aci * Math.PI) / 180) * 196, yz = renk('--yazi'), pt = renk('--cubuk'), mt = yaziTipi('--met');
  if (TZ.width !== Math.round(g * d)) { TZ.width = Math.round(g * d); TZ.height = Math.round((g * d * 326) / 520); }
  const cok = (r, ...n) => { z.beginPath(); n.forEach(([p, q], i) => z[i ? 'lineTo' : 'moveTo'](p, q)); z.closePath(); z.fillStyle = r; z.fill(); };
  z.setTransform(TZ.width / 520, 0, 0, TZ.width / 520, 0, 0); z.fillStyle = renk('--sahne'); z.fillRect(0, 0, 520, 326); z.translate(0, -8); z.textAlign = 'center';
  cok(pt, [246, 86], [274, 86], [284, 292], [236, 292]); z.fillRect(170, 292, 180, 16);
  const kefe = (x, dy, cizim) => { z.save(); z.translate(x, dy); z.strokeStyle = yz; z.lineWidth = 3; z.beginPath(); z.moveTo(-48, 190); z.lineTo(0, 78); z.lineTo(48, 190); z.stroke(); cok(yz, [-58, 190], [58, 190], [40, 208], [-40, 208]); z.translate(0, 190); cizim(); z.restore(); };
  kefe(72, -y, () => { z.scale(a1, a1); z.strokeStyle = '#5d6f76'; z.lineWidth = 7; z.beginPath(); z.arc(0, -52, 10, Math.PI, 0); z.stroke(); z.fillStyle = '#5d6f76'; z.beginPath(); z.roundRect ? z.roundRect(-30, -44, 60, 44, [8, 8, 0, 0]) : z.rect(-30, -44, 60, 44); z.fill(); z.fillStyle = '#fff'; z.font = `750 21px ${mt}`; z.fillText('kg', 0, -14); });
  kefe(448, y, () => { z.scale(a2, a2); z.fillStyle = '#d39c5c'; z.fillRect(-34, -62, 68, 62); z.strokeStyle = '#7a4d1c'; z.lineWidth = 3; z.strokeRect(-34, -62, 68, 62); z.strokeRect(-6, -62, 12, 20); z.fillStyle = '#3b240b'; z.font = `750 21px ${mt}`; z.fillText('m³', 0, -13); });
  z.save(); z.translate(260, 72); z.rotate((aci * Math.PI) / 180); cok(yz, [-202, 0], [0, -14], [202, 0], [202, 12], [0, 12], [-202, 12]); z.fillStyle = '#efb32a'; z.beginPath(); z.arc(0, 0, 15, 0, 7); z.fill(); z.restore();
  z.fillStyle = yz; [['Tartı', 72, 0], ['Hacmin karşılığı', 432, 1]].forEach(([a, x, i]) => { z.font = `500 20px ${mt}`; z.fillText(a, x, 278); z.font = `750 23px ${mt}`; z.fillText(yaziT[i], x, 304); });
}
new ResizeObserver(terCiz).observe(TZ); const yazili = () => document.fonts.load(`750 20px ${yaziTipi('--met')}`, 'kgı').then(terCiz, terCiz); yazili(); temaDegisince(yazili);
const kalemler = () => [...KL.children];
function numarala() { const L = kalemler(); L.forEach((k, i) => { $('.kalem-no', k).textContent = `${i + 1}.`; const s = $('[data-sil]', k); s.setAttribute('aria-label', `${i + 1}. kalemi sil`); s.hidden = L.length < 2; }); }
function yap() {
  let m3 = 0, m2 = 0; for (const k of kalemler()) { const [b, e, y, a] = ['boy', 'en', 'yuk', 'adet'].map((n) => oku($(`[data-${n}]`, k))); m3 += (b * e * y * a) / 1e6; m2 += (b * e * a) / 1e4; }
  const kg = oku(F.elements.kg), R = hesap(m3, kg), i = +$('input[name=yol]:checked').value, r = R[i], en = Math.max(...R.map((x) => x.esas), 1), t = Math.max(r.hacim, kg, 1e-9);
  $('[data-m3]').textContent = `${sayi(m3, 2)} m³`; $('[data-ldm]').textContent = sayi(m2 / 2.4, 2);
  terazi(kg, r.hacim, t);
  $('[data-yol-ad]').textContent = YOL[i]; $('[data-esas]').textContent = `${sayi(Math.round(r.esas))} kg`;
  $('[data-neden]').textContent = r.agir === 'hacim' ? `Hacim ağır basıyor: ${sayi(m3, 2)} m³ × ${sayi(r.k)} kg.` : r.agir === 'tarti' ? `Tartı ağır basıyor: hacmin karşılığı ${sayi(Math.round(r.hacim))} kg’da kalıyor.` : 'Tartı ile hacim eşit.';
  $('[data-uc-hepsi]').innerHTML = R.map((x, j) => `<li${j === i ? ' class="secili"' : ''} style="${renkStil(x.renk)};--p:${((x.esas / en) * 100).toFixed(1)}%"><span>${x.ad}</span><b>${sayi(Math.round(x.esas))} kg</b><i></i><em>${x.agir === 'hacim' ? 'hacme göre' : x.agir === 'tarti' ? 'tartıya göre' : 'ikisi eşit'}</em></li>`).join('');
}
$('[data-ekle]').addEventListener('click', () => { KL.append(KP.content.cloneNode(true)); numarala(); yap(); $('[data-boy]', KL.lastElementChild).focus(); });
KL.addEventListener('click', (e) => { const s = e.target.closest('[data-sil]'); if (s) { s.closest('[data-kalem]').remove(); numarala(); yap(); } });
document.addEventListener('input', yap); F.addEventListener('submit', (e) => e.preventDefault()); numarala(); yap();
