// Yolculuk hatırası: 1080×1350 görsel
import { DURAKLAR } from '../../veri/duraklar.mjs';
import { yaziTipi } from './tema.js';
const yukle = (s) => new Promise((c, r) => { const i = new Image(); i.onload = () => c(i); i.onerror = r; i.src = s; });

export async function hatiraCiz(ad, foto) {
  const bas = yaziTipi('--bas'), met = yaziTipi('--met');
  await Promise.all([document.fonts.load(`850 40px ${bas}`, 'İğş'), document.fonts.load(`600 20px ${met}`, 'İğş'), document.fonts.load('40px Konteyner', 'İĞŞ')]);
  const t = document.createElement('canvas'); t.width = 1080; t.height = 1350; const c = t.getContext('2d');
  c.fillStyle = '#0b3f47'; c.fillRect(0, 0, 1080, 1350);
  const r = foto || (await yukle(new URL('../gorsel/durak-1-y.webp', import.meta.url)).catch(() => null));
  if (r) { const o = Math.max(1080 / r.width, 720 / r.height); c.save(); c.beginPath(); c.rect(0, 0, 1080, 720); c.clip(); c.drawImage(r, (1080 - r.width * o) / 2, (720 - r.height * o) / 2, r.width * o, r.height * o); c.restore(); }
  // konteyner
  const X = 60, Y = 640, G = 960, U = 228, n = 30, a = G / n;
  c.fillStyle = '#cf3a21'; c.fillRect(X, Y, G, U);
  for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(X + i * a + a * 0.48, Y, a * 0.15, U); c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(X + i * a + a * 0.63, Y, a * 0.25, U); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(X + i * a + a * 0.88, Y, a * 0.12, U); }
  c.fillStyle = 'rgba(0,0,0,.26)'; c.fillRect(X, Y, G, 11); c.fillRect(X, Y + U - 13, G, 13); c.fillRect(X, Y, 10, U); c.fillRect(X + G - 10, Y, 10, U);
  c.fillStyle = '#fffdf6'; c.textBaseline = 'middle'; c.textAlign = 'center'; let p = 104; c.font = `${p}px Konteyner`; p *= Math.min(1, 800 / c.measureText(ad).width); c.font = `${p}px Konteyner`; c.fillText(ad, 540, Y + U * 0.58);
  c.textAlign = 'right'; c.font = '22px Konteyner'; c.fillText('EMRU 201001 9', X + G - 28, Y + 36); c.fillText('45G1', X + G - 28, Y + 64);
  // yazılar
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fontStretch = 'expanded'; c.font = `850 74px ${bas}`; { const g = c.measureText('Fındık yerine ulaştı').width; if (g > 960) c.font = `850 ${(74 * 960) / g}px ${bas}`; } c.fillText('Fındık yerine ulaştı', 60, 978);
  c.font = `500 31px ${met}`; c.fillStyle = '#d4e6e8'; c.fillText('Bir çuval fındık, Çarşamba Ovası’ndan Avrupa’da bir çikolatacıya', 60, 1034);
  // güzergâh
  const y = 1128, x0 = 78, x1 = 1002; c.fillStyle = '#efb32a'; c.fillRect(x0, y - 3, x1 - x0, 6);
  DURAKLAR.forEach((d, i) => { const x = x0 + ((x1 - x0) * i) / 7; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fillStyle = '#efb32a'; c.fill(); c.fillStyle = '#fff'; c.font = `600 23px ${met}`; c.textAlign = i === 0 ? 'left' : i === 7 ? 'right' : 'center'; c.fillText(d.ad, i === 0 ? 60 : i === 7 ? 1020 : x, y + 52); });
  c.textAlign = 'left'; c.fillStyle = '#d4e6e8'; c.font = `500 26px ${met}`; c.fillText(new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), 60, 1282);
  c.textAlign = 'right'; c.fillText('Hatıradır, taşıma belgesi yerine geçmez', 1020, 1282);
  return new Promise((k) => t.toBlob(k, 'image/jpeg', 0.92));
}
