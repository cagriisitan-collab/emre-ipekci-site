// Lojistik oyununun haritası: seçilen iki yer arasındaki dört yol. Çizgiler rota hesabından gelir (veri/oyun-yol.gen.mjs), kıyılar gemi haritasınınkiyle aynıdır.
import { KARA } from '../../veri/dunya.mjs';
import { renk, yaziTipi } from './tema.js';
const merk = (y) => -Math.log(Math.tan(Math.PI / 4 + (y * Math.PI) / 360)) * (1800 / Math.PI), kara = () => (kara.y ??= new Path2D(KARA)), CIZGI = {};
/** Yolun üstündeki noktayı bulmak için sayfaya konmayan bir çizgi */
const cizgi = (d) => (CIZGI[d] ??= (() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const n = p.getTotalLength(), N = Array.from({ length: 121 }, (_, i) => { const q = p.getPointAtLength((n * i) / 120); return [q.x, q.y]; }); return { yol: new Path2D(d), N }; })());

/** uc: [{ad, x, y}, {ad, x, y}] derece; yollar: {deniz: d, …} */
export function oyunHarita(tuval, uc, yollar) {
  const U = uc.map((u) => ({ ad: u.ad, x: u.x * 10, y: merk(u.y) })), hep = Object.values(yollar).flatMap((d) => cizgi(d).N).concat(U.map((u) => [u.x, u.y])); let sec = null, konum = null;
  function ciz() {
    const o = Math.min(devicePixelRatio || 1, 2), W = tuval.clientWidth, H = tuval.clientHeight; if (!W || !H) return; if (tuval.width !== Math.round(W * o)) { tuval.width = Math.round(W * o); tuval.height = Math.round(H * o); }
    const c = tuval.getContext('2d'), x0 = Math.min(...hep.map((p) => p[0])), x1 = Math.max(...hep.map((p) => p[0])), y0 = Math.min(...hep.map((p) => p[1])), y1 = Math.max(...hep.map((p) => p[1])), k = Math.min((W - 56) / Math.max(60, x1 - x0), (H - 62) / Math.max(40, y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, X = (x) => (x - mx) * k + W / 2, Y = (y) => (y - my) * k + H / 2 + 6;
    c.setTransform(o, 0, 0, o, 0, 0); c.fillStyle = renk('--su'); c.fillRect(0, 0, W, H); const don = () => c.setTransform(o * k, 0, 0, o * k, o * (W / 2 - mx * k), o * (H / 2 + 6 - my * k));
    don(); c.fillStyle = renk('--kara'); c.fill(kara()); c.strokeStyle = renk('--cizgi') || '#bccdd0'; c.lineWidth = 0.8 / k; c.stroke(kara()); c.lineCap = c.lineJoin = 'round';
    for (const m of Object.keys(yollar).sort((a, b) => (a === sec) - (b === sec))) { const Z = cizgi(yollar[m]), bu = m === sec; c.globalAlpha = sec && !bu ? 0.4 : 1; if (bu) { c.strokeStyle = renk('--kara'); c.lineWidth = 7 / k; c.stroke(Z.yol); } c.strokeStyle = renk(`--yol-${m}`); c.lineWidth = (bu ? 4 : 2.2) / k; c.stroke(Z.yol); } c.globalAlpha = 1;
    c.setTransform(o, 0, 0, o, 0, 0); const yz = renk('--yazi'), zm = renk('--kara'); c.font = `700 14px ${yaziTipi('--met')}`; c.textBaseline = 'alphabetic';
    U.forEach((u, i) => { const x = X(u.x), y = Y(u.y), sol = u.x < U[1 - i].x; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = zm; c.fill(); c.strokeStyle = yz; c.lineWidth = 2.5; c.stroke(); const g = c.measureText(u.ad).width, tx = Math.max(6, Math.min(W - g - 6, sol ? x - g / 2 - 4 : x - g / 2 + 4)), ty = y < 28 ? y + 23 : y - 12; c.strokeStyle = zm; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(u.ad, tx, ty); c.fillStyle = yz; c.fillText(u.ad, tx, ty); });
    if (konum !== null && sec) { const N = cizgi(yollar[sec]).N, s = Math.max(0, Math.min(1, konum)) * (N.length - 1), i = Math.min(N.length - 2, Math.floor(s)), f = s - i, x = X(N[i][0] + (N[i + 1][0] - N[i][0]) * f), y = Y(N[i][1] + (N[i + 1][1] - N[i][1]) * f); c.fillStyle = '#efb32a'; c.strokeStyle = '#10242b'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.stroke(); }
  }
  new ResizeObserver(ciz).observe(tuval); ciz(); document.fonts.ready.then(ciz);
  return { sec(m) { sec = m; ciz(); }, konum(q) { konum = q; ciz(); }, yol(m, d) { yollar[m] = d; hep.push(...cizgi(d).N); ciz(); }, ciz };
}
