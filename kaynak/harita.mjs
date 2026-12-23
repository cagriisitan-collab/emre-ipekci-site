// Türkiye haritasını (Natural Earth, world-atlas) sadeleştirip kaynak/veri/harita.mjs dosyasına yazar.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
const D = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-10m.json', import.meta.url)));
const G = 1000, L0 = 25.2, L1 = 45.2, E1 = 42.75, E0 = 35.45, C = Math.cos((39 * Math.PI) / 180), k = G / ((L1 - L0) * C), H = Math.round((E1 - E0) * k);
const pr = ([x, y]) => [(x - L0) * C * k, (E1 - y) * k];
const kes = (P, ic, ara) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], A = ic(a), B = ic(b); if (A) o.push(a); if (A !== B) o.push(ara(a, b)); } return o; };
const x_ = (v) => (a, b) => [v, a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0])], y_ = (v) => (a, b) => [a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]), v];
const kirp = (P) => { P = kes(P, (p) => p[0] > -9, x_(-9)); P = kes(P, (p) => p[0] < G + 9, x_(G + 9)); P = kes(P, (p) => p[1] > -9, y_(-9)); return kes(P, (p) => p[1] < H + 9, y_(H + 9)); };
function sade(P, e) { if (P.length < 4) return P; const [a, b] = [P[0], P[P.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1e-9; let m = 0, i = 0; for (let j = 1; j < P.length - 1; j++) { const d = u < 1e-6 ? Math.hypot(P[j][0] - a[0], P[j][1] - a[1]) : Math.abs(dy * (P[j][0] - a[0]) - dx * (P[j][1] - a[1])) / u; if (d > m) { m = d; i = j; } } return m > e ? [...sade(P.slice(0, i + 1), e).slice(0, -1), ...sade(P.slice(i), e)] : [a, b]; }
const alan = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
function yol(id, e, enAz) { const f = feature(D, D.objects.countries.geometries.find((g) => g.id === id)).geometry, P = f.type === 'Polygon' ? [f.coordinates] : f.coordinates; return P.map(([h]) => { let q = h.map(pr); q = kirp(q); if (q.length < 3 || alan(q) < enAz) return ''; q = q.concat([q[0]]); const y = Math.floor(q.length / 2); q = [...sade(q.slice(0, y + 1), e).slice(0, -1), ...sade(q.slice(y), e)]; return `M${q.map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L')}Z`; }).join(''); }
const komsu = ['100', '300', '268', '051', '031', '364', '368', '760', '196', '643', '807', '422'].map((i) => yol(i, 0.9, 14)).join('');
const tr = yol('792', 0.45, 2);
const SEHIR = { Samsun: [36.33, 41.29], Ankara: [32.85, 39.93], İstanbul: [28.97, 41.03], Kırklareli: [27.22, 41.74], Hopa: [41.42, 41.39], Görele: [39.0, 41.03], Balıkesir: [27.89, 39.65], Şile: [29.61, 41.17], Ağrı: [43.05, 39.72], Köse: [39.65, 40.21], Düzce: [31.16, 40.84], İzmir: [27.14, 38.42], Senirkent: [30.55, 38.11] };
const s = Object.fromEntries(Object.entries(SEHIR).map(([a, p]) => [a, pr(p).map((v) => +v.toFixed(1))]));
writeFileSync(new URL('./veri/harita.mjs', import.meta.url), `// kaynak/harita.mjs üretti. Sınırlar: Natural Earth (kamu malı), world-atlas üzerinden.\nexport const GEN = ${G}, YUK = ${H};\nexport const TURKIYE = '${tr}';\nexport const KOMSU = '${komsu}';\nexport const SEHIR = ${JSON.stringify(s)};\n`);
console.log(G, H, (tr.length / 1024).toFixed(1), 'KB,', (komsu.length / 1024).toFixed(1), 'KB', s.Samsun, s.Hopa);
