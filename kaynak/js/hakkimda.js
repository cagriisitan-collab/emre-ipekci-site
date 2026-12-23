// Özgeçmiş kaydırıldıkça kırmızı kutu haritada yol alır
const $$ = (s) => [...document.querySelectorAll(s)], K = document.querySelector('[data-kasa]'), Y = $$('[data-y]'), L = $$('[data-d]'), S = $$('[data-s]'), U = Y.map((y) => y.getTotalLength());
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches; let p = 0, hedef = 0, calisiyor = false;
const adlar = L.map((l) => l.querySelector('.hak-yil').textContent.split(', ').pop());
function bul() {
  const dar = innerWidth < 832, cizgi = innerHeight * (dar ? 0.57 : 0.46), m = L.map((l) => { const r = l.getBoundingClientRect(); return r.top + Math.min(r.height * 0.5, 90); });
  if (cizgi <= m[0]) hedef = 0; else if (cizgi >= m[m.length - 1]) hedef = m.length - 1; else { let i = 0; while (cizgi > m[i + 1]) i++; const t = (cizgi - m[i]) / (m[i + 1] - m[i]), q = Math.min(1, Math.max(0, (t - 0.22) / 0.56)); hedef = i + q * q * (3 - 2 * q); }
}
function ciz() {
  const i = Math.min(Y.length - 1, Math.floor(p)), t = p - i, yer = U[i] > 1 ? Y[i].getPointAtLength(U[i] * t) : Y[i].getPointAtLength(0); K.setAttribute('transform', `translate(${yer.x.toFixed(1)} ${yer.y.toFixed(1)}) scale(${innerWidth < 832 ? 1.35 : 1})`);
  Y.forEach((y, j) => (y.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, p - j)))); const e = Math.round(p); L.forEach((l, j) => l.classList.toggle('etkin', j === e)); S.forEach((s) => s.classList.toggle('etkin', s.dataset.s === adlar[e]));
}
function kare() { const f = hedef - p; p = sakin || Math.abs(f) < 0.002 ? hedef : p + f * 0.14; ciz(); if (p !== hedef) requestAnimationFrame(kare); else calisiyor = false; }
const tetik = () => { bul(); if (!calisiyor) { calisiyor = true; requestAnimationFrame(kare); } };
addEventListener('scroll', tetik, { passive: true }); addEventListener('resize', tetik); bul(); p = hedef; ciz();
