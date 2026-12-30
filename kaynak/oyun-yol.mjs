// Lojistik oyunundaki yolları rota hesabından üretir (derle.mjs çağırır). Harita çizgisi Mercator'da, birimi onda bir derece: veri/dunya.mjs ile aynı.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { kur, hesapla, sik } from './js/parca/rota-motor.js';

const mer = (e) => (-Math.log(Math.tan(Math.PI / 4 + (e * Math.PI) / 360)) * 180) / Math.PI;
/** Çizgiyi sadeleştirir: uzaklığı eşikten küçük noktalar atılır */
function sade(P, e) {
  if (P.length < 3) return P; const [a, z] = [P[0], P[P.length - 1]], dx = z[0] - a[0], dy = z[1] - a[1], u = Math.hypot(dx, dy); let en = 0, k = 0;
  for (let i = 1; i < P.length - 1; i++) { const d = u ? Math.abs((P[i][0] - a[0]) * dy - (P[i][1] - a[1]) * dx) / u : Math.hypot(P[i][0] - a[0], P[i][1] - a[1]); if (d > en) { en = d; k = i; } }
  return en > e ? [...sade(P.slice(0, k + 1), e).slice(0, -1), ...sade(P.slice(k), e)] : [a, z];
}
function cizgi(B) {
  let P = []; for (const b of B) { const L = sik(b.P); P.push(...(P.length ? L.slice(1) : L)); } P = P.map(([x, y]) => [x * 10, mer(y) * 10]);
  const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), gen = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)); P = sade(P, gen * 0.0035).map((p) => p.map((v) => Math.round(v * 10) / 10));
  let [x, y] = P[0], d = `M${x} ${y}`; for (const [a, b] of P.slice(1)) { const p = Math.round((a - x) * 10) / 10, q = Math.round((b - y) * 10) / 10; if (!p && !q) continue; d += `l${p} ${q}`; x = a; y = b; } return d.replace(/ -/g, '-');
}
export function uret(cift, YER, veri) {
  const W = kur(Object.fromEntries(['deniz', 'kara', 'ray', 'liman', 'gar', 'hava', 'acik'].map((d) => [d, readFileSync(join(veri, `${d}.txt`), 'utf8')]))), O = {}, nok = (k) => ({ ad: YER[k].ad, cc: YER[k].cc, y: YER[k].y, x: YER[k].x, t: 's', kod: '' });
  for (const c of cift) {
    const [a, z] = c.split('-').map(nok), { secenek, yok } = hesapla(W, a, z, { ton: 1 }), H = [...secenek, ...yok.filter((h) => h.saat)], o = (O[c] = {});
    for (const t of ['deniz', 'demir', 'kara', 'hava']) {
      const h = H.find((x) => x.tur === t); if (!h) continue; const gec = [...new Set(h.bacaklar.flatMap((b) => b.gecitler))];
      o[t] = { gun: +(h.saat / 24).toFixed(1), km: Math.round(h.km), co2: +h.co2.toFixed(1), gec, d: cizgi(h.bacaklar) };
      if (t === 'deniz' && gec.includes('babulmendep')) { const k = hesapla(W, a, z, { ton: 1, kapali: ['babulmendep'], modlar: { deniz: true } }).secenek.find((x) => x.tur === 'deniz'); if (k) { o[t].kapali = +(k.saat / 24).toFixed(1); o[t].d2 = cizgi(k.bacaklar); } }
    }
  }
  return `export const YOL = ${JSON.stringify(O)};\n`;
}
