// Dünya karalarını (Natural Earth, world-atlas) Mercator izdüşümüne çevirip sadeleştirir. Ülke sınırı çizilmez, yalnız kıyı vardır.
//   kaynak/veri/dunya.mjs       gemi haritası sayfasında tuvale çizilen yol
//   varlik/gorsel/dunya.svg     araç kutusundaki resim: Avrupa, Afrika ve Asya, üstünde sayfadaki yerler
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { YERLER, merkator } from './veri/gemi.mjs';
const D = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-50m.json', import.meta.url)));
const K = 10, ENLEM = [-60, 84]; // birim: onda bir derece
const pr = ([x, y]) => [x * K, merkator(Math.max(ENLEM[0], Math.min(ENLEM[1], y))) * K];
function sade(P, e) { if (P.length < 4) return P; const [a, b] = [P[0], P[P.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1e-9; let m = 0, i = 0; for (let j = 1; j < P.length - 1; j++) { const d = u < 1e-6 ? Math.hypot(P[j][0] - a[0], P[j][1] - a[1]) : Math.abs(dy * (P[j][0] - a[0]) - dx * (P[j][1] - a[1])) / u; if (d > m) { m = d; i = j; } } return m > e ? [...sade(P.slice(0, i + 1), e).slice(0, -1), ...sade(P.slice(i), e)] : [a, b]; }
const alan = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
/** 180. boylamı geçen halka veride bir uçtan öbürüne atlar; düzlemde çizilebilsin diye aynı yönde sürdürülür */
function surdur(h) {
  let ek = 0; const L = h.map(([x, y], i) => { if (i) { const f = x - h[i - 1][0]; if (f > 180) ek -= 360; else if (f < -180) ek += 360; } return [x + ek, y]; });
  const X = L.map((p) => p[0]), orta = (Math.min(...X) + Math.max(...X)) / 2, geri = orta < -180 ? 360 : orta > 180 ? -360 : 0; return L.map(([x, y]) => [x + geri, y]);
}
/** Halkayı göreli tam sayılarla yazar: M x y l dx dy … z */
function yaz(h, e, enAz) {
  let q = surdur(h).map(pr); if (alan(q) < enAz) return '';
  const y = Math.floor(q.length / 2); q = [...sade(q.slice(0, y + 1), e).slice(0, -1), ...sade(q.slice(y), e)].map((p) => p.map(Math.round));
  let [a, b] = q[0], s = `M${a} ${b}l`; const L = []; for (const [x, z] of q.slice(1, -1)) { if (x === a && z === b) continue; L.push(`${x - a} ${z - b}`); a = x; b = z; }
  return L.length < 2 ? '' : `${s}${L.join(' ').replace(/ -/g, '-')}z`;
}
const cok = feature(D, D.objects.land).features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).filter((c) => !c[0].every((p) => p[1] < ENLEM[0]));
const ciz = (L) => L.map((c) => c.map((h, i) => yaz(h, 2.2, i ? 160 : 90)).join('')).join(''), kara = ciz(cok);
const eski = ciz(cok.filter((c) => Math.max(...surdur(c[0]).map((p) => p[0])) > -20)); // resimde Amerika ve Grönland yok
writeFileSync(new URL('./veri/dunya.mjs', import.meta.url), `// kaynak/dunya.mjs üretti. Kıyılar: Natural Earth (kamu malı), world-atlas üzerinden. Mercator, birimi onda bir derece.\nexport const KARA = '${kara}';\n`);
const [x0, y0, g, b] = [-560, -800, 2160, 1000];
writeFileSync(new URL('../varlik/gorsel/dunya.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" width="${g / 2}" height="${b / 2}" viewBox="${x0} ${y0} ${g} ${b}"><path d="${eski}" fill="#fff" fill-opacity=".2"/><g fill="#efb32a" stroke="#10242b" stroke-width="5">${YERLER.map((y) => `<circle cx="${Math.round(y.boylam * K)}" cy="${Math.round(merkator(y.enlem) * K)}" r="13"/>`).join('')}</g></svg>\n`);
console.log((kara.length / 1024).toFixed(1), 'KB,', (eski.length / 1024).toFixed(1), 'KB');
