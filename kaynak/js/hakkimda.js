// Özgeçmiş kaydırıldıkça kırmızı kutu haritada yol alır. Harita tuvale çizilir: tarayıcının zorla koyu modu renklerini bozamaz.
import { GEN, YUK, TURKIYE, KOMSU } from '../veri/sinir.mjs';
import { renk, SAM, temaDegisince, yaziTipi } from './parca/tema.js';
const T = document.querySelector('#harita'), c = T.getContext('2d'), L = [...document.querySelectorAll('[data-d]')], sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
// yolun şehirleri ve seminer noktaları sayfayla birlikte gelir: [ad, x, y]. Haritada yeri olmayan durakta kutu bir önceki şehirde bekler
const YOL = JSON.parse(T.dataset.yol), SEM = JSON.parse(T.dataset.sem).filter(Boolean); YOL.forEach((s, i) => { YOL[i] = s || YOL[i - 1] || YOL.find(Boolean) || ['Samsun', 556.5, 93.9]; });
const SEHIR = Object.fromEntries(YOL.map(([a, x, y]) => [a, [x, y]])), KAYDIR = { Samsun: [0, -20], Ankara: [0, 36], İstanbul: [-14, 34], Kırklareli: [6, -16], Hopa: [-4, -18], Görele: [6, 36] };
const AD = Object.fromEntries(Object.entries(SEHIR).map(([a, [, y]]) => [a, KAYDIR[a] || [0, y > YUK * 0.8 ? -20 : 36]]));
/** İki şehir arasında yay; uzun yolda daha çok kabarır */
const yay = (a, b, i) => { const [x1, y1] = SEHIR[a], [x2, y2] = SEHIR[b], dx = x2 - x1, dy = y2 - y1, u = Math.hypot(dx, dy); if (u < 1) return `M${x1} ${y1}`; const k = Math.min(0.3, 46 / u + 0.08) * (i % 2 ? 1 : -1) * (dx > 0 ? 1 : -1); return `M${x1} ${y1}Q${(x1 + x2) / 2 + dy * k} ${(y1 + y2) / 2 - dx * k} ${x2} ${y2}`; };
const Y = YOL.slice(1).map((d, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), y = yay(YOL[i][0], d[0], i); e.setAttribute('d', y); return { e, u: e.getTotalLength(), p: new Path2D(y) }; });
let p = 0, hedef = 0, calisiyor = false, k = 1, zemin, R;

function hazirla() {
  const g = T.clientWidth, d = Math.min(3, devicePixelRatio || 1); T.width = Math.round(g * d); T.height = Math.round((g * d * YUK) / GEN); k = T.width / GEN;
  R = { kara: renk('--kara'), komsu: renk('--komsu'), yazi: renk('--yazi'), petrol: renk('--cubuk'), yol: renk('--kirmizi'), sehir: renk('--petrol'), met: yaziTipi('--met') };
  zemin = document.createElement('canvas'); zemin.width = T.width; zemin.height = T.height; const z = zemin.getContext('2d'); z.scale(k, k);
  z.fillStyle = R.komsu; z.fill(new Path2D(KOMSU)); z.globalCompositeOperation = 'destination-in';
  const x = z.createLinearGradient(0, 0, GEN, 0); [[0, 0], [0.1, 1], [0.9, 1], [1, 0]].forEach(([a, b]) => x.addColorStop(a, `rgba(0,0,0,${b})`)); z.fillStyle = x; z.fillRect(0, 0, GEN, YUK);
  const y = z.createLinearGradient(0, 0, 0, YUK); [[0, 0], [0.15, 1], [0.76, 1], [1, 0]].forEach(([a, b]) => y.addColorStop(a, `rgba(0,0,0,${b})`)); z.fillStyle = y; z.fillRect(0, 0, GEN, YUK);
  if (SAM) { z.globalCompositeOperation = 'destination-over'; z.fillStyle = renk('--su'); z.fillRect(0, 0, GEN, YUK); }
  z.globalCompositeOperation = 'source-over'; const t = new Path2D(TURKIYE); z.fillStyle = R.kara; z.fill(t); z.strokeStyle = R.petrol; z.lineWidth = 1.4; z.lineJoin = 'round'; z.stroke(t);
}
const daire = (x, y, r, d, s, w) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (d) { c.fillStyle = d; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
function ciz() {
  const dar = T.clientWidth < 620, e = Math.round(p), etkin = YOL[e][0]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, T.width, T.height); c.drawImage(zemin, 0, 0); c.scale(k, k);
  c.lineCap = 'round'; c.strokeStyle = R.yol; c.lineWidth = dar ? 7 : 5; Y.forEach((y, i) => { const t = Math.min(1, Math.max(0, p - i)); if (t <= 0 || y.u < 1) return; c.setLineDash([y.u * t, y.u + 9]); c.stroke(y.p); }); c.setLineDash([]);
  for (const [, x, y] of SEM) daire(x, y, dar ? 8 : 6, '#efb32a', '#10242b', 2);
  for (const s of Object.keys(AD)) daire(...SEHIR[s], dar ? 11 : 9, '#fff', s === etkin ? R.yol : R.sehir, 5);
  c.font = `700 ${dar ? 34 : 21}px ${R.met}`; c.textAlign = 'center'; c.lineJoin = 'round';
  for (const [s, [x, y]] of Object.entries(AD)) { const X = SEHIR[s][0] + x, Z = SEHIR[s][1] + y * (dar ? 1.12 : 1) + (dar && y > 0 ? 8 : 0); c.strokeStyle = R.kara; c.lineWidth = dar ? 10 : 6; c.strokeText(s, X, Z); c.fillStyle = R.yazi; c.fillText(s, X, Z); }
  const i = Math.max(0, Math.min(Y.length - 1, Math.floor(p))), q = Y[i]?.u > 1 ? Y[i].e.getPointAtLength(Y[i].u * (p - i)) : { x: YOL[i][1], y: YOL[i][2] }, b = dar ? 1.45 : 1;
  c.save(); c.translate(q.x, q.y); c.scale(b, b); c.fillStyle = R.yol; c.fillRect(-31, -13, 62, 26); c.fillStyle = 'rgba(0,0,0,.28)'; for (let a = -24; a < 28; a += 9) c.fillRect(a, -11, 4, 22); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(-31, -13, 62, 26); c.restore();
  L.forEach((l, j) => l.classList.toggle('etkin', j === e));
}
function bul() {
  const dar = innerWidth < 832, cizgi = innerHeight * (dar ? 0.57 : 0.46), m = L.map((l) => { const r = l.getBoundingClientRect(); return r.top + Math.min(r.height * 0.5, 90); });
  if (cizgi <= m[0]) hedef = 0; else if (cizgi >= m[m.length - 1]) hedef = m.length - 1; else { let i = 0; while (cizgi > m[i + 1]) i++; const t = (cizgi - m[i]) / (m[i + 1] - m[i]), q = Math.min(1, Math.max(0, (t - 0.22) / 0.56)); hedef = i + q * q * (3 - 2 * q); }
}
function kare() { const f = hedef - p; p = sakin || Math.abs(f) < 0.002 ? hedef : p + f * 0.14; ciz(); if (p !== hedef) requestAnimationFrame(kare); else calisiyor = false; }
const tetik = () => { bul(); if (!calisiyor && p !== hedef) { calisiyor = true; requestAnimationFrame(kare); } }, yeniden = () => { hazirla(); bul(); p = hedef; ciz(); };
addEventListener('scroll', tetik, { passive: true }); let g = 0; new ResizeObserver(() => { if (T.clientWidth !== g) { g = T.clientWidth; yeniden(); } }).observe(T);
const yazili = () => document.fonts.load(`700 20px ${yaziTipi('--met')}`, 'İıŞş').then(yeniden, yeniden);
temaDegisince(yazili); yazili();
