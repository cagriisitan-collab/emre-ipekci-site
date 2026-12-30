// Rota haritasının zemini: kıyılar, ülke sınırları ve ülke adları (Natural Earth)
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { feature, mesh } = require('topojson-client');
const oku = (d) => JSON.parse(readFileSync(require.resolve(`world-atlas/${d}.json`)));
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const u = (n) => { let s = ''; do { let d = n & 31; n >>>= 5; if (n) d |= 32; s += A[d]; } while (n); return s; }, i = (n) => u(n >= 0 ? n * 2 : -n * 2 - 1);
function sade(P, e) { if (P.length < 3) return P; const [a, b] = [P[0], P[P.length - 1]], k = Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), dx = (b[0] - a[0]) * k, dy = b[1] - a[1], L = Math.hypot(dx, dy); let m = 0, n = 0; for (let j = 1; j < P.length - 1; j++) { const px = (P[j][0] - a[0]) * k, py = P[j][1] - a[1], d = L < 1e-6 ? Math.hypot(px, py) : Math.abs(dy * px - dx * py) / L; if (d > m) { m = d; n = j; } } return m > e ? [...sade(P.slice(0, n + 1), e).slice(0, -1), ...sade(P.slice(n), e)] : [a, b]; }
const K = 50; // 0,02 derece
const q = (p) => [Math.round(p[0] * K), Math.round(p[1] * K)];
const yaz = (P) => { let x = 0, y = 0, s = '', n = 0; for (const p of P) { const [a, b] = q(p); if (n && a === x && b === y) continue; s += i(a - x) + i(b - y); x = a; y = b; n++; } return [n, s]; };
const land = oku('land-50m'), cn = oku('countries-50m');
const alan = (h) => Math.abs(h.reduce((s, p, j) => { const r = h[(j + 1) % h.length]; return s + (p[0] * r[1] - r[0] * p[1]) * 0.5; }, 0));
let kara = '', nk = 0, np = 0;
for (const f of feature(land, land.objects.land).features) for (const c of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) { if (c[0].every((p) => p[1] < -60.5)) continue; for (const [j, h] of c.entries()) { if (alan(h) < 0.004) continue; const y = Math.floor(h.length / 2), P = [...sade(h.slice(0, y + 1), 0.022).slice(0, -1), ...sade(h.slice(y), 0.022)].slice(0, -1); if (P.length < 3) continue; const [n, s] = yaz(P); if (n < 3) continue; kara += u(n) + s; nk++; np += n; } }
let sinir = '', ns = 0, ps = 0; for (const c of mesh(cn, cn.objects.countries, (a, b) => a !== b).coordinates) { if (c.every(([x, y]) => x > 33.2 && x < 36.8 && y > 45.2 && y < 46.4)) continue; /* Kırım Ukrayna'dan ayrı çizilmesin */ const P = sade(c, 0.022), [n, s] = yaz(P); if (n < 2) continue; sinir += u(n) + s; ns++; ps += n; }
const KUCUK = new Set(['LI', 'SM', 'VA', 'MC', 'AD', 'MO', 'GG', 'JE', 'IM', 'GI', 'SX', 'MF', 'BL']); // adı komşusunun yerini kapmasın diye yakınlaşınca görünenler
const AD = JSON.parse(readFileSync('cikti/ulke.json')), adlar = [];
for (const x of JSON.parse(readFileSync('ne/ne_10m_admin_0_countries.geojson')).features) { const p = x.properties, k = p.ADMIN === 'Northern Cyprus' ? 'XN' : p.ISO_A2_EH; if (!AD[k] || p.MIN_LABEL > 6.5 || adlar.some((a) => a.k === k && a.m <= p.MIN_LABEL)) continue; const m = KUCUK.has(k) ? 6.5 : p.MIN_LABEL; adlar.push({ k, m, s: `${AD[k]}|${Math.round(p.LABEL_Y * 100)}|${Math.round(p.LABEL_X * 100)}|${Math.round(m * 10)}` }); }
adlar.sort((a, b) => a.m - b.m);
const s = `${nk} ${ns}\n${kara}\n${sinir}\n${adlar.map((a) => a.s).join('\n')}\n`; writeFileSync('cikti/harita.txt', s);
console.log('halka', nk, 'nokta', np, 'sınır', ns, ps, 'ad', adlar.length, 'KB', s.length >> 10, gzipSync(s, { level: 9 }).length >> 10); console.log(adlar.slice(0, 12).map((a) => a.s).join(' ; '));
