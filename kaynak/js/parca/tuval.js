// Düz çizimli araçların tuvali: kutusuna göre boyutlanır; boyut, tema ya da yazı tipi değişince yeniden çizilir
import { renk, temaDegisince, yaziTipi } from './tema.js';
/** ciz(c, g, b): g ve b CSS pikseli. Zemin boyanmış gelir (Samsung İnternet sayfayı karartsa da çizim okunur kalsın) */
export function tuval(T, ciz) {
  const c = T.getContext('2d'); let kare = 0;
  const yap = () => { kare = 0; const g = T.clientWidth, b = T.clientHeight; if (!g || !b) return; const d = Math.min(2.5, devicePixelRatio || 1), w = Math.round(g * d), h = Math.round(b * d); if (T.width !== w || T.height !== h) { T.width = w; T.height = h; } c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = renk('--sahne'); c.fillRect(0, 0, g, b); ciz(c, g, b); };
  const iste = () => { if (!kare) kare = requestAnimationFrame(yap); };
  new ResizeObserver(iste).observe(T); temaDegisince(iste); document.fonts.ready.then(iste); return iste;
}
/** Yazı yazar. aile: '--met' metin, '--ara' küçük başlık, 'kont' konteyner yazısı */
export function yaz(c, m, x, y, { boy = 14, kalin = 600, hiza = 'left', dikey = 'middle', aile = '--met', renk: r = renk('--yazi'), en } = {}) {
  const f = aile === 'kont' ? 'Konteyner' : aile === '--ara' ? (yaziTipi('--ara') === 'var(--bas)' ? yaziTipi('--bas') : yaziTipi('--ara')) : yaziTipi(aile); c.font = `${kalin} ${boy}px ${f}`; c.textAlign = hiza; c.textBaseline = dikey; c.fillStyle = r;
  if (en && c.measureText(m).width > en) { while (m.length > 1 && c.measureText(`${m}…`).width > en) m = m.slice(0, -1); m += '…'; } c.fillText(m, x, y);
}
/** Konteyner yüzü: düz renk, dik oluklar */
export function kutu(c, x, y, g, b, r, { oluk = 6, cizgi = 'rgba(0,0,0,.22)' } = {}) { c.fillStyle = r; c.fillRect(x, y, g, b); if (oluk && g > 10) { c.fillStyle = cizgi; for (let i = x + oluk / 2; i < x + g - 1; i += oluk) c.fillRect(i, y + 1.5, Math.max(1, oluk / 4), Math.max(0, b - 3)); } }
