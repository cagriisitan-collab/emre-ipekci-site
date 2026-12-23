// Üç boyut desteği olmayan tarayıcılar için aynı görünümün düz çizimi
const koyu = (r, k) => { const n = parseInt(r.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k)).join()})`; };
export function yukleme2b(tuval) {
  const c = tuval.getContext('2d'); let B, renk, K = [], palet = false, w = 2, h = 2, d = 1;
  const A = 0.2, C = 0.62; // boy ve en doğrultularının eğimi
  const pr = (x, y, z) => [x * Math.cos(A) - z * Math.cos(C) * 0.8, x * Math.sin(A) + z * Math.sin(C) * 0.8 - y];
  function ciz() {
    if (!B) return; const { L, W, H } = B, U = [[0, 0, 0], [L, 0, 0], [0, 0, W], [L, 0, W], [0, H, 0], [L, H, 0], [0, H, W], [L, H, W]].map((p) => pr(...p)), X = U.map((p) => p[0]), Y = U.map((p) => p[1]);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min((w * 0.86) / (x1 - x0), (h * 0.74) / (y1 - y0)), ox = w / 2 - ((x0 + x1) / 2) * k, oy = h * 0.52 - ((y0 + y1) / 2) * k;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = 'round';
    const yuz = (N, r, cizgi) => { c.beginPath(); N.forEach((n, i) => { const [x, y] = pr(...n); c[i ? 'lineTo' : 'moveTo'](ox + x * k, oy + y * k); }); c.closePath(); c.fillStyle = r; c.fill(); if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = 0.8; c.stroke(); } };
    yuz([[0, 0, 0], [L, 0, 0], [L, 0, W], [0, 0, W]], '#b58d5f'); yuz([[0, 0, 0], [L, 0, 0], [L, H, 0], [0, H, 0]], renk); yuz([[0, 0, 0], [0, 0, W], [0, H, W], [0, H, 0]], koyu(renk, 0.8));
    for (let x = 0; x < L; x += 278) yuz([[x + 120, 0, 0], [x + 175, 0, 0], [x + 175, H, 0], [x + 120, H, 0]], koyu(renk, 0.84));
    const [ust, on, yan, cz] = palet ? ['#f5f4ef', '#e6eaea', '#cfd6d6', '#6d7f84'] : ['#ecc594', '#d8a86e', '#bd8c54', '#7a4d1c'];
    for (const [x, y, z, a, b, e] of [...K].sort((p, q) => p[0] + p[3] + p[2] + p[5] + p[1] + p[4] - (q[0] + q[3] + q[2] + q[5] + q[1] + q[4]))) {
      yuz([[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + e], [x, y + b, z + e]], ust, cz); yuz([[x, y, z + e], [x + a, y, z + e], [x + a, y + b, z + e], [x, y + b, z + e]], on, cz); yuz([[x + a, y, z], [x + a, y, z + e], [x + a, y + b, z + e], [x + a, y + b, z]], yan, cz);
    }
    c.strokeStyle = koyu(renk, 0.6); c.lineWidth = Math.max(2, 90 * k); for (const [a, b] of [[[0, 0, W], [L, 0, W]], [[L, 0, 0], [L, 0, W]], [[0, H, 0], [L, H, 0]], [[0, H, 0], [0, H, W]], [[0, 0, W], [0, H, W]], [[L, 0, W], [L, H, W]], [[L, 0, 0], [L, H, 0]], [[L, H, 0], [L, H, W]]]) { const p = pr(...a), q = pr(...b); c.beginPath(); c.moveTo(ox + p[0] * k, oy + p[1] * k); c.lineTo(ox + q[0] * k, oy + q[1] * k); c.stroke(); }
  }
  return { birim(b, r) { B = b; renk = r; ciz(); }, kutular(l, o = {}) { K = l; palet = !!o.palet; ciz(); }, boyut(W, H, p = 1) { w = W; h = H; d = Math.min(2, p); tuval.width = w * d; tuval.height = h * d; ciz(); }, cevir() {}, yenidenOynat() {} };
}
