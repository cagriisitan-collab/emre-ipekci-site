// Lojistik oyununun karnesi: 1080×1350 görsel, öğrenci hocasına gönderebilsin diye
import { YER, YUK, MOD, ARAC, avro, gunYaz, kg, kucuk } from './oyun-kural.js';
import { sayi } from './metin.js';
import { yaziTipi } from './tema.js';
const YILDIZ = new Path2D('M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.800L2.2 9.3l6.9-.8z');

export async function karneCiz({ sirket, renk, is, d, h, gorev }) {
  const bas = yaziTipi('--bas'), met = yaziTipi('--met'); await Promise.all([document.fonts.load(`850 40px ${bas}`, 'İğş'), document.fonts.load(`600 20px ${met}`, 'İğş'), document.fonts.load('40px Konteyner', 'İĞŞ')]);
  const t = document.createElement('canvas'); t.width = 1080; t.height = 1350; const c = t.getContext('2d'), y = YUK[is.yuk]; c.fillStyle = '#0b3f47'; c.fillRect(0, 0, 1080, 1350);
  // şirketin konteyneri
  const X = 60, Y = 60, G = 960, U = 228, n = 30, a = G / n; c.fillStyle = renk; c.fillRect(X, Y, G, U); for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(X + i * a + a * 0.48, Y, a * 0.15, U); c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(X + i * a + a * 0.63, Y, a * 0.25, U); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(X + i * a + a * 0.88, Y, a * 0.12, U); }
  c.fillStyle = 'rgba(0,0,0,.26)'; c.fillRect(X, Y, G, 11); c.fillRect(X, Y + U - 13, G, 13); c.fillRect(X, Y, 10, U); c.fillRect(X + G - 10, Y, 10, U); c.fillStyle = '#fffdf6'; c.textBaseline = 'middle'; c.textAlign = 'center'; let p = 104; c.font = `${p}px Konteyner`; p *= Math.min(1, 820 / c.measureText(sirket).width); c.font = `${p}px Konteyner`; c.fillText(sirket, 540, Y + U * 0.58); c.textAlign = 'right'; c.font = '22px Konteyner'; c.fillText('EMRU 260001 3', X + G - 28, Y + 34); c.fillText('45G1', X + G - 28, Y + 62);
  // iş
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; let b = 66; c.fontStretch = 'expanded'; c.font = `850 ${b}px ${bas}`; b *= Math.min(1, 960 / c.measureText(is.ad).width); c.font = `850 ${b}px ${bas}`; c.fillText(is.ad, 60, 392); c.fillStyle = '#d4e6e8'; c.font = `500 31px ${met}`; c.fillText(`${YER[is.n].ad} – ${YER[is.v].ad}, ${MOD[d.mod].ad.toLocaleLowerCase('tr')}, ${kucuk(ARAC[d.arac].ad)}`, 60, 446); c.fillText(`${sayi(y.kap)} ${y.birim} ${y.ad}, ${kg(y.kg)}`, 60, 490);
  // yıldızlar
  [['Zaman', h.yildiz.zaman, `${gunYaz(d.gun)} / ${sayi(is.sure)} gün`], ['Evrak', h.yildiz.evrak, d.evrakHata ? `${sayi(d.evrakHata)} hata` : 'İlk seferde tamam'], ['Plan', h.yildiz.plan, d.planHata ? `${sayi(d.planHata)} yanlış karar` : 'Yanlış karar yok']].forEach(([ad, ok, m], i) => { const x = 60 + i * 326; c.fillStyle = '#0f4f58'; c.fillRect(x, 536, 308, 236); c.save(); c.translate(x + 26, 556); c.scale(3.7, 3.7); c.fillStyle = ok ? '#efb32a' : 'rgba(255,255,255,.14)'; c.fill(YILDIZ); c.restore(); c.fillStyle = '#fff'; c.font = `800 36px ${bas}`; c.fillText(ad, x + 26, 700); c.fillStyle = '#d4e6e8'; c.font = `500 25px ${met}`; c.fillText(m, x + 26, 742); });
  // hesap
  let sy = 836; const S = h.satir.length > 8 ? [...h.satir.slice(0, 7), ['Öteki masraflar', h.satir.slice(7).reduce((s, [, q]) => s + q, 0)]] : h.satir; c.font = `500 29px ${met}`; for (const [ad, q] of S) { c.fillStyle = '#d4e6e8'; c.textAlign = 'left'; c.fillText(ad, 60, sy); c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText(avro(q), 1020, sy); sy += 43; }
  c.fillStyle = '#efb32a'; c.fillRect(60, sy - 16, 960, 4); c.font = `850 48px ${bas}`; c.textAlign = 'left'; c.fillText(h.kar < 0 ? 'Zarar' : 'Kâr', 60, sy + 48); c.textAlign = 'right'; c.fillText(avro(Math.abs(h.kar)), 1020, sy + 48);
  c.fillStyle = '#d4e6e8'; c.font = `500 26px ${met}`; c.textAlign = 'left'; c.fillText(`${gorev}, ${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 60, 1298); c.textAlign = 'right'; c.fillText('emreipekci.com lojistik oyunu', 1020, 1298);
  return new Promise((k) => t.toBlob(k, 'image/jpeg', 0.92));
}
