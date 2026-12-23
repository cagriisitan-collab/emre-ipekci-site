// Yolculuğun geçtiği yerler. x yolculuk yönü (batı), +z deniz, y yükseklik; ölçü metre.
// Çarşamba Ovası → Tekkeköy'de depo → sahil yolu → gümrük → Samsun Limanı → deniz → varış limanı → köprü → kasaba
import * as T from 'three';
import { Kur, mat, sur, rast, fbm, gur, yum, kis, ara, v3, doku } from './alet.js';
import { RENK, KUTU, istif, kisi, cuval, isikli, matCift } from './tasitlar.js';
import { haleler, isikHavuzu, sabahSisi } from './gokdeniz.js';

export const YER = { traktor: 40, depo: 112, tunel: 235, yol: 316, gumruk: 415, liman: 520, fener: 694, varis: 1200, kopru: 1400, kasaba: 1600 };
export const YOL_Y = 1.85;
export const yolZ = (x) => ara(-6.5, -2, yum(434, 476, x));
export const rayZ = (x) => ara(ara(2, -9, yum(1285, 1350, x)), -58, yum(1482, 1590, x));

const irmak = (x, z) => Math.abs(x - 180 - 10 * Math.sin(z * 0.018)) < 9;
const burunda = (x) => Math.abs(x - YER.tunel) < 20.5;

export function yerS(x, z) {
  const d = -z;
  let y = z > 4 ? -3.2 : z > -3 ? ara(-2.6, 1.1, yum(4.5, -3, z)) : 1.25 + 0.55 * fbm(x * 0.05, z * 0.05);
  y += yum(120, 400, d) * (5 + 34 * fbm(x * 0.0062 + 3, z * 0.0072));
  const sehir = yum(262, 330, x) * (1 - yum(610, 690, x));
  y += sehir * yum(34, 210, d) * (5 + 34 * fbm(x * 0.0105 + 9, z * 0.011));
  // denize inen burun: yol içinden tünelle geçer
  const b = Math.exp(-(((x - YER.tunel) / 25) ** 2)) * yum(10, -24, z) * (19 + 7 * gur(x * 0.09, z * 0.09));
  if (burunda(x)) y = Math.max(y, b); else if (z < -14) y = Math.max(y, b * yum(-14, -30, z)); else y = Math.min(y, z > -3 ? 0.4 : 1.2);
  if (irmak(x, z) && z > -340) y = Math.min(y, -2.4);
  if (x > 436 && x < 612 && z > -62) y = -3;
  return y;
}

function arazi(xs, zs, h, renk) {
  const p = [], c = [], C = new T.Color(), r = rast(77);
  const Y = xs.map((x) => zs.map((z) => h(x, z)));
  const ucgen = (a, b, d) => {
    const mx = (a[0] + b[0] + d[0]) / 3, my = (a[1] + b[1] + d[1]) / 3, mz = (a[2] + b[2] + d[2]) / 3;
    const e = Math.max(a[1], b[1], d[1]) - Math.min(a[1], b[1], d[1]);
    C.set(renk(mx, my, mz, e, r)); const j = 0.93 + r() * 0.14;
    for (const q of [a, b, d]) { p.push(...q); c.push(C.r * j, C.g * j, C.b * j); }
  };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const A = [xs[i], Y[i][j], zs[j]], B = [xs[i + 1], Y[i + 1][j], zs[j]], D = [xs[i], Y[i][j + 1], zs[j + 1]], E = [xs[i + 1], Y[i + 1][j + 1], zs[j + 1]];
    if ((i + j) % 2) { ucgen(A, B, E); ucgen(A, E, D); } else { ucgen(A, B, D); ucgen(B, E, D); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = true; return m;
}
const dizi = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);

/** Ufuktaki dağ sırası */
function sira(x0, x1, z, taban, yuk, sik, renk, tohum) {
  const xs = dizi(x0, x1, sik), p = [];
  const t = xs.map((x) => taban + yuk * (0.35 + 0.95 * fbm(x * 0.0042 + tohum, tohum * 3.1)) * yum(x0, x0 + 260, x) * (1 - yum(x1 - 260, x1, x)));
  const o = xs.map((x) => 0.5 + fbm(x * 0.02, tohum) * 0.6);
  for (let i = 0; i < xs.length - 1; i++) {
    const a = [xs[i], -4, z], b = [xs[i + 1], -4, z], a1 = [xs[i] + 14, t[i] * 0.52 * o[i], z - 46], b1 = [xs[i + 1] + 14, t[i + 1] * 0.52 * o[i + 1], z - 46], a2 = [xs[i], t[i], z - 100], b2 = [xs[i + 1], t[i + 1], z - 100];
    p.push(...a, ...b, ...b1, ...a, ...b1, ...a1, ...a1, ...b1, ...b2, ...a1, ...b2, ...a2);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  const k = new Kur(tohum); k.ekle(g, renk, 0, 0, 0, { golge: 0.12, oyna: 0 });
  const m = k.mesh(mat, { at: false, al: false }); return m;
}

function tabela(yazi, w, h, renk = '#fffdf6', zemin) {
  const d = doku(1024, Math.round((1024 * h) / w), (c, W, H) => {
    if (zemin) { c.fillStyle = zemin; c.fillRect(0, 0, W, H); }
    c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; let p = H * (zemin ? 0.62 : 0.86);
    c.font = `${p}px Konteyner, Arial`; const g = c.measureText(yazi).width, e = W * (zemin ? 0.86 : 0.98); if (g > e) { p *= e / g; c.font = `${p}px Konteyner, Arial`; }
    c.fillText(yazi, W / 2, H * 0.53);
  });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: d, transparent: !zemin, emissive: '#ffffff', emissiveMap: d, emissiveIntensity: 0.12 }));
  m.userData.tabela = true; return m;
}

/* ---------- ağaçlar ---------- */

const findikGeo = () => { const k = new Kur(101); k.sil(0.14, 0.2, 1.4, 5, '#7a6248', 0.2, 0, 0); k.sil(0.12, 0.18, 1.4, 5, '#7a6248', -0.35, 0, 0.25); k.top(1.75, 1, '#ffffff', 0, 2.1, 0, { sy: 0.92, golge: 0.42 }); k.top(1.25, 0, '#ffffff', 1.25, 1.75, 0.5, { golge: 0.42 }); k.top(1.2, 0, '#ffffff', -1.15, 1.8, -0.35, { golge: 0.42 }); k.top(1.05, 0, '#ffffff', 0.1, 1.5, 1.25, { golge: 0.42 }); return k.geo(); };
const camGeo = () => { const k = new Kur(102); k.sil(0.2, 0.28, 1.6, 5, '#6b4f39'); for (const [r, h, y] of [[2.1, 3.6, 1.2], [1.6, 3.2, 3.2], [1.05, 2.8, 5.2]]) k.ekle(new T.ConeGeometry(r, h, 7, 1, true).translate(0, h / 2, 0), '#ffffff', 0, y, 0, { golge: 0.35 }); return k.geo(); };
const kavakGeo = () => { const k = new Kur(103); k.sil(0.22, 0.3, 2.4, 5, '#8a7458'); k.top(1.5, 1, '#ffffff', 0, 7.2, 0, { sy: 3.7, golge: 0.4 }); return k.geo(); };
const yuvarlakGeo = () => { const k = new Kur(104); k.sil(0.2, 0.28, 2.4, 6, '#74583f'); k.top(2, 1, '#ffffff', 0, 3.9, 0, { golge: 0.4 }); k.top(1.3, 0, '#ffffff', 1, 3.2, 0.6, { golge: 0.4 }); return k.geo(); };
const YESIL = ['#5f8f45', '#6f9d4c', '#548340', '#7fa955', '#628f3f'], CAM = ['#2f5f49', '#37694c', '#2a5443', '#44765a'];

/* ---------- binalar ---------- */

function apartmanlar(liste) {
  const g = new T.Group(), tip = [[5, 13, 11], [8, 14, 12], [11, 15, 13]], isikliMat = [];
  tip.forEach(([kat, w, d], t) => {
    const L = liste.filter((b) => b.t === t); if (!L.length) return;
    const r = rast(200 + t), H = kat * 3, P = 26, S = 5, yan = [];
    for (let k = 0; k < kat; k++) for (let s = 0; s < S; s++) yan.push(r() < 0.42);
    const ciz = (gece) => (c, W, Hh) => {
      c.fillStyle = gece ? '#000' : '#fff'; c.fillRect(0, 0, W, Hh);
      for (let k = 0; k < kat; k++) {
        if (!gece) { c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(0, k * P + P - 3, W, 3); }
        for (let s = 0; s < S; s++) { const y = yan[k * S + s]; c.fillStyle = gece ? (y ? '#ffd48a' : '#000') : '#5b7a83'; c.fillRect(s * 26 + 6, k * P + 6, 14, 12); if (!gece && s % 2) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(s * 26 + 3, k * P + 18, 20, 4); } }
      }
    };
    const m = new T.MeshLambertMaterial({ map: doku(S * 26, kat * P, ciz(false)), emissive: '#ffffff', emissiveMap: doku(S * 26, kat * P, ciz(true)), emissiveIntensity: 0 });
    isikliMat.push(m);
    const geo = new T.BoxGeometry(w, H + 6, d).translate(0, H / 2 - 3, 0), uv = geo.attributes.uv, ps = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, kis((ps.getY(i)) / H, 0, 1));
    const yer = (i, o) => { o.position.set(L[i].x, L[i].y, L[i].z); o.rotation.y = L[i].ry; };
    g.add(sur(geo, m, L.length, (i, o) => { yer(i, o); return L[i].r; }, { renk: true }));
    const ck = new Kur(210 + t); if (t < 2) ck.ekle(new T.ConeGeometry(Math.hypot(w, d) / 2 + 0.7, 3, 4).rotateY(Math.PI / 4).scale(w / d * 1.02, 1, 1).translate(0, 1.5, 0), '#bf5a40', 0, H, 0); else { ck.kutu(w + 0.6, 0.7, d + 0.6, '#d9d2c2', 0, H, 0); ck.kutu(4, 2.6, 4, '#cfc8b8', 2, H, 0); }
    g.add(sur(ck.geo(), mat, L.length, yer));
  });
  g.isik = (a) => isikliMat.forEach((m) => { m.emissiveIntensity = a * 1.15; });
  return g;
}

/* ================================================================== */

export function dunya() {
  const D = new T.Group(), H = [], P = [], bayrak = [], kaldir = [];
  const lamba = (x, y, z, b = 5, r) => H.push([x, y, z, b, r]);
  const havuz = (...a) => P.push(a);
  const donen = [], kabinler = [];

  /* ---- 1. arazi: Samsun tarafı ---- */
  const zs = [8, 3, 0, -3, -8, -13.5, -18, -23, -28, -34, -41, -49, -58, -68, -80, -93, -108, -125, -144, -166, -190, -218, -250, -288, -332, -384, -446];
  D.add(arazi(dizi(-330, 700, 5), zs, (x, z) => (x > 612 && z > -44 - (x - 612) * 0.55 ? -3 : yerS(x, z)), (x, y, z, e, r) => {
    if (y < 0.7) return y < -0.6 ? '#4d6a63' : '#cdbb8e';
    if (burunda(x) && z > -40) return e > 7 ? '#8d8570' : '#6a8c4c';
    if (y > 8 || z < -118) return ['#557f4d', '#4b7448', '#5f8853', '#6b9059'][Math.floor(r() * 4)];
    if (x > 268) return ['#8fa36d', '#a4a985', '#86a065'][Math.floor(r() * 3)];
    const t = gur(Math.floor((x + z * 0.25) / 27) * 3.7, Math.floor(z / 21) * 5.1);
    return t > 0.72 ? '#cdb665' : t > 0.52 ? '#93b25c' : t > 0.28 ? '#7ea553' : '#6c974c';
  }));
  D.add(sira(-900, 900, -520, 6, 48, 30, '#5b8570', 5), sira(-1200, 1060, -820, 10, 92, 42, '#6c8f8c', 9), sira(-1500, 1200, -1250, 14, 168, 56, '#86a5a8', 14));

  /* ---- 2. fındık bahçesi ve çiftlik ---- */
  const r = rast(12), F = [];
  for (let x = -190; x < 82; x += 6.6) for (let z = -23; z > -98; z -= 7.4) {
    if (x > 6 && x < 66 && z > -46) continue; if (x > 76 && z > -58) continue;
    F.push([x + (r() - 0.5) * 1.8, z + (r() - 0.5) * 1.8, 0.85 + r() * 0.5, r() * 6]);
  }
  D.add(sur(findikGeo(), mat, F.length, (i, o) => { const [x, z, s, a] = F[i]; o.position.set(x, yerS(x, z) - 0.1, z); o.scale.setScalar(s); o.rotation.y = a; return YESIL[i % 5]; }, { renk: true }));
  const C = [];
  for (let i = 0; i < 2600 && C.length < 640; i++) { const x = -320 + r() * 980, z = -100 - r() * 290, y = yerS(x, z); if (y < 7 || gur(x * 0.02, z * 0.02) < 0.42) continue; if (x > 285 && x < 600 && z > -150) continue; C.push([x, y - 0.4, z, 1 + r() * 1.1]); }
  for (let i = 0; i < 46; i++) { const x = YER.tunel + (r() - 0.5) * 46, z = -18 - r() * 40; const y = yerS(x, z); if (y > 8) C.push([x, y - 0.4, z, 0.42 + r() * 0.3]); }
  D.add(sur(camGeo(), mat, C.length, (i, o) => { const [x, y, z, s] = C[i]; o.position.set(x, y, z); o.scale.set(s, s * (0.9 + (i % 5) * 0.07), s); return CAM[i % 4]; }, { renk: true }));
  const KV = [...dizi(-160, 0, 9).map((x) => [x, -101]), ...dizi(150, 164, 7).map((x) => [x, -32 - (x % 5) * 4]), ...dizi(196, 206, 5).map((x) => [x, -30]), [70, -52], [74, -47], [8, -50], [12, -52]];
  D.add(sur(kavakGeo(), mat, KV.length, (i, o) => { const [x, z] = KV[i]; o.position.set(x, yerS(x, z), z); o.scale.setScalar(0.85 + (i % 4) * 0.12); return ['#7fa24f', '#8cab58', '#769a49'][i % 3]; }, { renk: true }));

  const k = new Kur(300), i1 = new Kur(301);
  { // ev
    const x = 24, y = 1.6, z = -33;
    k.kutu(11, 3, 8.4, '#b9a68a', x, y, z); k.kutu(11.8, 3.2, 9.2, '#f5f0e4', x, y + 3, z); k.cati(14, 3.6, 12, '#b9502f', x, y + 6.2, z); k.kutu(0.9, 2.2, 0.9, '#a08a72', x + 3.4, y + 7.4, z - 1.4);
    k.kutu(7, 0.22, 1.9, '#8a5f3c', x - 1, y + 3, z + 5.4); for (const a of [-4.3, -2, 0.3, 2.4]) k.kutu(0.16, 3, 0.16, '#8a5f3c', x + a, y, z + 6.2); for (const a of [-4.3, -2.6, -0.9, 0.8, 2.4]) k.kutu(0.1, 0.95, 0.1, '#8a5f3c', x + a, y + 3.2, z + 6.25); k.kutu(6.9, 0.12, 0.12, '#8a5f3c', x - 0.95, y + 4.1, z + 6.25);
    k.kutu(1.2, 2.2, 0.1, '#6d4427', x + 2.2, y, z + 4.24);
    for (const [a, b] of [[-3.4, 0.9], [-1, 0.9], [-4, 4.1], [-1.2, 4.1], [1.6, 4.1], [4.2, 4.1]]) { const zz = z + (b > 3 ? 4.64 : 4.24); k.kutu(1.25, 1.45, 0.08, '#fffdf6', x + a, y + b, zz, { golge: 0 }); k.kutu(1, 1.2, 0.1, '#35545c', x + a, y + b + 0.12, zz + 0.02, { golge: 0 }); if (a !== 1.6 && a !== -1) i1.kutu(1, 1.2, 0.05, '#ffcf7d', x + a, y + b + 0.12, zz + 0.08, { golge: 0 }); }
    lamba(x - 1, y + 2.6, z + 6, 5.5); havuz(x - 0.5, 2.1, z + 8.5, 15, 9, '#8a5a2a');
    // ahşap ambar (direkler üstünde)
    const sx = 45, sz = -32; for (const a of [-1.9, 1.9]) for (const b of [-1.7, 1.7]) { k.sil(0.16, 0.2, 2.6, 6, '#7a5535', sx + a, y, sz + b); k.sil(0.55, 0.55, 0.14, 9, '#9b7550', sx + a, y + 2.5, sz + b, { golge: 0 }); }
    k.kutu(5, 0.25, 4.6, '#7a5535', sx, y + 2.65, sz); k.kutu(4.6, 2.3, 4.1, '#9a6a41', sx, y + 2.9, sz); for (const b of [0.5, 1.1, 1.7]) k.kutu(4.66, 0.07, 4.16, '#7a5030', sx, y + 2.9 + b, sz, { golge: 0 }); k.cati(6.4, 1.9, 6, '#7d4a33', sx, y + 5.2, sz); k.blok(0.7, 3.6, 0.12, '#8a5f3c', sx - 0.6, y + 1.4, sz + 3, { rx: -0.46 });
    // harmanda kuruyan fındık
    [[27, -21, 9, 5.4], [38.5, -20.6, 9.5, 5.6], [50.5, -21.4, 9, 5]].forEach(([a, b, w, d], n) => { k.kutu(w, 0.08, d, n === 1 ? '#2f6f9a' : '#3a7f8d', a, 1.86, b, { golge: 0 }); k.kutu(w - 1.1, 0.16, d - 1.1, '#a9713f', a, 1.9, b, { golge: 0 }); for (let q = 0; q < 26; q++) k.top(0.17, 0, '#c08a52', a + (r() - 0.5) * (w - 1.6), 2.07, b + (r() - 0.5) * (d - 1.6)); });
    kisi(k, 32.6, 1.85, -19, '#c8492f', { sapka: '#efe6d0', alt: '#40525a' }); k.blok(0.07, 2.3, 0.07, '#8a5f3c', 33.3, 2.9, -19.2, { rz: -0.5 }); kisi(k, 44.6, 1.85, -18.4, '#2f7d86', { sapka: '#f0b429' }); kisi(k, 56.4, 1.85, -16.6, '#e9dfc6', { alt: '#6a5138' });
    for (let q = 0; q < 9; q++) cuval(k, 57.6 + (q % 5) * 0.95, 1.85 + Math.floor(q / 5) * 0.6, -15.6 + (q % 2) * 0.3, { ry: r() });
  }
  { // yol
    const boy = 748, or = 72; k.kutu(boy, 0.6, 9, '#566167', or, YOL_Y - 0.6, -8.5, { golge: 0, oyna: 0 }); k.kutu(boy, 0.5, 1.4, '#c3beb0', or, YOL_Y - 0.4, -3.5, { golge: 0 });
    for (const z of [-4.75, -12.2]) k.kutu(boy, 0.02, 0.16, '#f2efe6', or, YOL_Y, z, { golge: 0, oyna: 0 }); for (let x = -298; x < 440; x += 9) k.kutu(4, 0.02, 0.16, '#f2efe6', x, YOL_Y, -8.5, { golge: 0, oyna: 0 });
    for (let x = -296; x < 436; x += 6) if (!burunda(x)) k.kutu(0.14, 0.8, 0.14, '#9aa5a2', x, YOL_Y, -3.9, { golge: 0 }); for (const [a, b] of [[-300, 214], [256, 436]]) k.kutu(b - a, 0.3, 0.08, '#c9cfca', (a + b) / 2, YOL_Y + 0.5, -3.82, { golge: 0 });
    for (const x of [214.4, 255.6]) { k.kutu(1.8, 10.5, 3, '#b3ad9d', x, YOL_Y, -14); k.kutu(1.8, 10.5, 2.6, '#b3ad9d', x, YOL_Y, -2.7); k.kutu(1.8, 3.4, 9, '#b3ad9d', x, YOL_Y + 7.1, -8.5, { golge: 0 }); k.kutu(0.2, 7.4, 9.4, '#12191b', x + (x < 235 ? 1.6 : -1.6), YOL_Y, -8.4, { golge: 0, oyna: 0 }); lamba(x, YOL_Y + 6.4, -4, 3.5); }
    for (const x of [174, 180, 186]) k.kutu(1.4, 5, 8.4, '#aaa595', x, -3.4, -8.5);
    for (const x of [-60, -20, 70, 158, 200, 276, 306, 336, 366, 392]) { k.sil(0.08, 0.13, 8.4, 6, '#6b797c', x, YOL_Y, -13.4); k.kutu(0.12, 0.1, 2.6, '#6b797c', x, YOL_Y + 8.3, -12.2); lamba(x, YOL_Y + 8.2, -11, 6); havuz(x, YOL_Y + 0.05, -9.5, 17, 9, '#6b4a24'); }
  }
  { // depo
    const x0 = 86, x1 = 150, x = 118, y = YOL_Y, zo = -21, za = -47, h = 11.6;
    k.kutu(68, 0.5, 33, '#c4bfb1', x, y - 0.5, -31, { golge: 0 }); k.kutu(64, h, 0.6, '#e4dfd2', x, y, za); for (const a of [x0 + 0.3, x1 - 0.3]) k.kutu(0.6, h, 26, '#d8d3c5', a, y, -34);
    for (const [a, b] of [[86, 92], [104, 112], [124, 132], [144, 150]]) k.kutu(b - a, h, 0.8, RENK.petrol, (a + b) / 2, y, zo, { golge: 0.1, oyna: 0 }); k.kutu(64, h - 7, 0.8, RENK.petrol, x, y + 7, zo, { golge: 0.05, oyna: 0 });
    for (const a of [98, 118, 138]) { k.kutu(12.6, 0.4, 1.3, RENK.sari, a, y + 6.9, zo + 0.35, { golge: 0 }); k.kutu(13.4, 0.35, 3, '#d9d4c6', a, y + 7.6, zo + 1.6); lamba(a, y + 6.5, zo + 1.8, 6.5); havuz(a, y + 0.05, -17.5, 17, 11, '#a8672a'); i1.kutu(12, 0.2, 0.1, '#fff0c4', a, y + 6.75, zo + 1.05); }
    k.kutu(66, 0.9, 28.4, '#cdd2cb', x, y + h, -34, { golge: 0 }); k.kutu(66.6, 0.5, 0.7, RENK.kirmizi, x, y + h + 0.5, zo + 0.5, { golge: 0 });
    for (let a = 0; a < 9; a++) for (const b of [-40, -34, -28]) k.blok(5.4, 0.16, 3.4, '#1f3f57', 92 + a * 6.5, y + h + 1.7, b, { rx: 0.42, golge: 0 });
    i1.kutu(62.6, h - 1, 0.1, '#e8a95a', x, y + 0.4, za + 0.45, { golge: 0.35, oyna: 0 }); for (const a of [x0 + 0.65, x1 - 0.65]) i1.kutu(0.1, h - 1, 24, '#d99a50', a, y + 0.4, -34, { golge: 0.35, oyna: 0 }); i1.kutu(62, 0.05, 24, '#b87a3c', x, y + 0.04, -34, { golge: 0, oyna: 0 });
    for (const z of [-44, -37.5]) for (let a = 0; a < 12; a++) { const xx = 91 + a * 4.9; k.kutu(0.16, 9, 0.16, '#1f63a8', xx - 2.4, y, z + 1); k.kutu(0.16, 9, 0.16, '#1f63a8', xx - 2.4, y, z - 1); for (let b = 0; b < 4; b++) { k.kutu(4.7, 0.16, 0.14, '#e0762f', xx, y + 0.15 + b * 2.3, z + 1.05, { golge: 0 }); for (const c of [-1.15, 1.15]) if (r() > 0.14) { const t = r(); if (t > 0.6) { cuval(k, xx + c - 0.3, y + 0.3 + b * 2.3, z + 0.3); cuval(k, xx + c + 0.3, y + 0.85 + b * 2.3, z + 0.2); } else k.kutu(1.9, 1 + t * 1.2, 1.8, t > 0.3 ? '#b98a55' : '#e6e0d2', xx + c, y + 0.3 + b * 2.3, z); } } }
    for (const a of [98, 118, 138]) { lamba(a, y + 10, -30, 5); k.kutu(1.6, 0.25, 1.6, '#39454a', a, y + 10.6, -30); }
    const t = tabela('DEPO', 13, 3.1); t.position.set(x, y + 9.4, zo + 0.46); D.add(t);
    kisi(k, 101.6, y, -15.4, RENK.sari, { sapka: '#fffdf6' }); kisi(k, 104.2, y, -13.8, '#e0762f', { sapka: RENK.sari }); kisi(k, 126, y, -17, '#2f7d86', { sapka: '#fffdf6' }); k.kutu(0.5, 0.65, 0.06, '#fffdf6', 126.05, y + 0.95, -16.6);
    for (let q = 0; q < 3; q++) { const a = 91.4 + q * 2.2; k.kutu(1.4, 0.16, 1.3, '#a87447', a, y, -15.8); for (let e = 0; e < 8; e++) cuval(k, a - 0.3 + (e % 2) * 0.62, y + 0.18 + Math.floor(e / 4) * 0.5, -16.1 + (Math.floor(e / 2) % 2) * 0.62, { s: 0.8 }); }
  }
  D.add(k.mesh(mat), isikli(i1));

  /* ---- 3. Samsun: kıyıdaki şehir, tramvay, teleferik ---- */
  const A = [], ren = ['#f3ede0', '#e9d9c2', '#e7c7ae', '#d9e0d8', '#f6f1e6', '#e3cfa8', '#cfd9da'];
  for (let i = 0; i < 1500 && A.length < 112; i++) {
    const x = 298 + r() * 306, z = -31 - r() ** 1.3 * 170, on = z > -62, t = on ? (r() < 0.62 ? 0 : 1) : r() < 0.5 ? 0 : r() < 0.86 ? 1 : 2;
    if (Math.abs(x - 356) < 14 && z > -118) continue; if (x > 341 && x < 430) continue; if (x < 452 && z > -120) continue; if (x >= 446 && z > -78) continue; if (t === 2 && x < 340) continue;
    if (A.some((b) => Math.abs(b.x - x) < 16.5 && Math.abs(b.z - z) < 14.5)) continue;
    A.push({ x, z, y: yerS(x, z) - 1.2, t, r: ren[Math.floor(r() * ren.length)], ry: (r() - 0.5) * 0.12 });
  }
  const apt = apartmanlar(A); D.add(apt);
  const s = new Kur(320), i2 = new Kur(321);
  s.kutu(176, 0.3, 4.4, '#a9a595', 350, 1.6, -18.5, { golge: 0 }); for (const z of [-17.4, -19.6]) s.kutu(176, 0.12, 0.14, '#7a8584', 350, 1.9, z, { golge: 0 });
  const PA = []; for (let x = 268; x < 430; x += 9) PA.push([x + r() * 2, -23.4]); for (let x = 266; x < 400; x += 13) PA.push([x + 4, -15.2]);
  D.add(sur(yuvarlakGeo(), mat, PA.length, (i, o) => { const [x, z] = PA[i]; o.position.set(x, 1.5, z); o.scale.setScalar(z > -20 ? 0.62 : 0.9); return YESIL[i % 5]; }, { renk: true }));
  { // teleferik
    const a = v3(352, 12, -28), b = v3(352 + 16, yerS(368, -132) + 11, -132);
    s.kutu(9, 5, 7, RENK.krem, a.x, 1.6, a.z); s.kutu(10, 0.6, 8, RENK.kirmizi, a.x, 6.6, a.z); s.kutu(1.1, 10, 1.1, '#8d9994', a.x, 2, a.z); s.kutu(6, 0.5, 0.6, '#8d9994', a.x, 12, a.z); s.kutu(9, 6, 7, RENK.krem, b.x, b.y - 11, b.z); s.kutu(10, 0.6, 8, RENK.kirmizi, b.x, b.y - 5, b.z); s.kutu(1.1, 9, 1.1, '#8d9994', b.x, b.y - 8, b.z);
    const orta = v3((a.x + b.x) / 2, (a.y + b.y) / 2 + 9, (a.z + b.z) / 2); s.kutu(1.2, orta.y - yerS(orta.x, orta.z) + 1, 1.2, '#8d9994', orta.x, yerS(orta.x, orta.z) - 1, orta.z); s.kutu(6.4, 0.5, 0.6, '#8d9994', orta.x, orta.y, orta.z);
    for (const d of [-2.4, 2.4]) { s.cubuk(0.11, '#4a5a5f', v3(a.x + d, a.y, a.z), v3(orta.x + d, orta.y, orta.z)); s.cubuk(0.11, '#4a5a5f', v3(orta.x + d, orta.y, orta.z), v3(b.x + d, b.y, b.z)); }
    const kk = new Kur(330); kk.kutu(0.12, 2.2, 0.12, '#4a5a5f', 0, -2.2, 0); kk.kutu(2.5, 2.3, 2.1, RENK.kirmizi, 0, -4.5, 0); kk.kutu(2.55, 0.95, 2.15, '#cfe3e4', 0, -3.4, 0, { golge: 0 }); const kg = kk.geo();
    for (let q = 0; q < 6; q++) { const m = new T.Mesh(kg, mat); m.castShadow = true; m.userData = { f: q / 6 }; D.add(m); kabinler.push(m); }
    kabinler.git = (t) => kabinler.forEach((m) => { let f = (t * 0.012 + m.userData.f) % 1; const d = f < 0.5 ? -2.4 : 2.4; f = f < 0.5 ? f * 2 : 2 - f * 2; const [p, q, g] = f < 0.5 ? [a, orta, f * 2] : [orta, b, f * 2 - 1]; m.position.set(ara(p.x, q.x, g) + d, ara(p.y, q.y, g), ara(p.z, q.z, g)); });
  }
  { // gümrük kapısı
    const x = YER.gumruk, y = YOL_Y;
    s.kutu(36, 0.45, 20, '#a9aca4', x, y - 0.42, -9, { golge: 0 });
    for (const a of [-12, 12]) for (const z of [-15.6, -9.9, -3.6]) s.kutu(0.8, 7, 0.8, RENK.krem, x + a, y, z);
    s.kutu(31, 1.7, 15.6, RENK.krem, x, y + 7, -9.6, { golge: 0 }); s.kutu(31.4, 0.45, 16, RENK.kirmizi, x, y + 8.5, -9.6, { golge: 0 });
    for (const a of [-3.5, 6]) { s.kutu(3.2, 3, 1.9, RENK.krem, x + a, y, -9.9); s.kutu(3.3, 1.2, 2, '#234650', x + a, y + 1.3, -9.9, { golge: 0 }); s.kutu(3.7, 0.25, 2.4, RENK.kirmizi, x + a, y + 3, -9.9, { golge: 0 }); i2.kutu(3.1, 1.05, 0.05, '#ffe3a3', x + a, y + 1.36, -8.86); }
    for (const a of [-9, 0, 9]) { i2.kutu(5, 0.1, 0.5, '#fff1c9', x + a, y + 6.95, -6); lamba(x + a, y + 6.7, -5.5, 5); havuz(x + a, y + 0.06, -6, 13, 11, '#7d5a30'); }
    const t = tabela('GÜMRÜK', 13.5, 1.75, '#c5331b'); t.position.set(x, y + 7.8, -1.76); D.add(t);
    kisi(s, x + 5, y, -3.6, '#1d4f66', { sapka: '#17333c' }); kisi(s, x - 9.4, y, -3.3, '#1d4f66', { sapka: '#17333c' }); s.kutu(0.5, 0.65, 0.06, '#fffdf6', x - 9.35, y + 0.95, -2.9);
    // evrak binası
    s.kutu(17, 7, 9, '#efe9db', x + 2, y, -24); s.kutu(17.5, 0.6, 9.5, '#bf5a40', x + 2, y + 7, -24); for (let q = 0; q < 6; q++) for (const b of [1.2, 4.3]) { s.kutu(1.5, 1.5, 0.1, '#35545c', x - 5 + q * 2.8, y + b, -19.46, { golge: 0 }); if ((q + b) % 2 > 0.5) i2.kutu(1.5, 1.5, 0.05, '#ffd98a', x - 5 + q * 2.8, y + b, -19.38); }
    s.sil(0.1, 0.16, 15, 6, '#e9e5d8', x + 17.5, y, -13); bayrak.push([x + 17.5, y + 12.6, -13]);
    const kol = new Kur(340); for (let q = 0; q < 7; q++) kol.kutu(0.16, 0.16, 1, q % 2 ? '#fffdf6' : RENK.kirmizi, 0, 0, 0.5 + q, { golge: 0, oyna: 0 }); const kb = kol.mesh(mat); kb.position.set(x - 5.6, y + 1.2, -9.6); D.add(kb); kaldir.push(kb); s.kutu(0.5, 1.5, 0.5, '#39454a', x - 5.6, y, -9.9);
  }
  D.add(s.mesh(mat), isikli(i2));
  const tramvay = new T.Group(); { const t = new Kur(350), ti = new Kur(351); for (const a of [-10, 0, 10]) { t.kutu(9.6, 2.6, 2.4, '#f6f3ea', a, 0.6, 0); t.kutu(9.62, 0.55, 2.44, RENK.kirmizi, a, 0.7, 0, { golge: 0 }); t.kutu(8.6, 1, 2.46, '#234650', a, 1.75, 0, { golge: 0 }); ti.kutu(8.5, 0.9, 0.04, '#ffe3a3', a, 1.8, 1.25); t.kutu(8, 0.3, 1.6, '#c9cfca', a, 3.2, 0); } t.kutu(28, 1.9, 2, '#39454a', 0, 0.8, 0); tramvay.add(t.mesh(mat), isikli(ti)); tramvay.position.set(330, 1.95, -18.5); D.add(tramvay); }

  /* ---- 4. Samsun Limanı ---- */
  const l = new Kur(360), i3 = new Kur(361);
  const rihtim = (x0, x1, z0, adres) => { const w = x1 - x0, x = (x0 + x1) / 2; adres.kutu(w, 6, z0 + 0, '#bdb8a9', x, YOL_Y - 6, 6 - z0 / 2, { golge: 0.25, oyna: 0 }); adres.kutu(w, 0.05, 0.4, RENK.sari, x, YOL_Y, 5.2, { golge: 0, oyna: 0 }); for (const z of [-8, 4]) adres.kutu(w - 6, 0.08, 0.3, '#5d6a6d', x, YOL_Y, z, { golge: 0 }); for (let a = x0 + 6; a < x1; a += 12) { adres.sil(0.28, 0.4, 0.8, 7, '#28343a', a, YOL_Y, 5.6); adres.ekle(new T.TorusGeometry(0.8, 0.34, 5, 9), '#1b2225', a + 5, YOL_Y - 1.7, 6.2); } };
  rihtim(438, 612, 68, l);
  const SR = [RENK.mavi, RENK.sari, RENK.yesil, RENK.gok, RENK.krem, RENK.turuncu, RENK.gri, '#2a6f7a', '#a8432c'], ST = [], ad = [];
  const yigin = (x, z, kat, q) => { for (let e = 0; e < kat; e++) ST.push([x, YOL_Y + e * KUTU.yuk, z, SR[Math.floor(q() * SR.length)]]); };
  const q1 = rast(41);
  for (const x of [452, 465.4, 478.8, 497, 510.4, 523.8, 542, 555.4]) for (let z = -18.6; z > -56; z -= z < -28 && z > -31 ? 7 : 2.75) yigin(x, z, 1 + Math.floor(q1() * 3.2) + (z < -30 ? 1 : 0), q1);
  // öndeki konteynerlerde sitenin konuları yazar
  [['TEDARİK ZİNCİRİ', 452, 0, RENK.mavi], ['DEPO', 465.4, 0, RENK.yesil], ['YEŞİL LOJİSTİK', 478.8, 0, '#2a6f7a'], ['TERSİNE LOJİSTİK', 497, 0, RENK.gri], ['DIŞ TİCARET', 510.4, 0, RENK.mavi], ['NAVLUN', 523.8, 0, RENK.yesil], ['İNTERMODAL', 542, 0, '#a8432c'], ['ANTREPO', 555.4, 0, '#2a6f7a']].forEach(([yz, x, kat, renk]) => {
    const b = ST.find((u) => u[0] === x && u[2] === -18.6 && Math.abs(u[1] - YOL_Y) < 0.01); if (b) b[3] = renk; const t = tabela(yz, 10.4, 1.7); t.position.set(x, YOL_Y + kat * KUTU.yuk + 1.5, -18.6 + KUTU.en / 2 + 0.04); ad.push(t); D.add(t);
  });
  for (const x of [445, 488, 533, 574]) { l.sil(0.22, 0.42, 27, 7, '#8d9994', x, YOL_Y, -13.5); l.kutu(3.4, 0.7, 1, '#39454a', x, YOL_Y + 26.6, -13.2); lamba(x, YOL_Y + 26.6, -12.4, 13, '#ffe0a6'); havuz(x, YOL_Y + 0.06, -8, 36, 24, '#59401f'); }
  l.kutu(22, 9, 11, '#efe9db', 592, YOL_Y, -25); l.kutu(23, 0.8, 12, RENK.kirmizi, 592, YOL_Y + 9, -25); for (let q = 0; q < 7; q++) for (const b of [1.4, 5]) { l.kutu(1.9, 1.9, 0.1, '#35545c', 583.6 + q * 2.8, YOL_Y + b, -19.46, { golge: 0 }); i3.kutu(1.9, 1.9, 0.05, '#ffd98a', 583.6 + q * 2.8, YOL_Y + b, -19.36); }
  { const t = tabela('SAMSUN LİMANI', 20, 2.3, '#c5331b'); t.position.set(592, YOL_Y + 11.4, -19); D.add(t); l.kutu(0.2, 2, 0.2, '#39454a', 584, YOL_Y + 9.5, -19.3); l.kutu(0.2, 2, 0.2, '#39454a', 600, YOL_Y + 9.5, -19.3); l.sil(0.1, 0.16, 16, 6, '#e9e5d8', 607, YOL_Y, -14); bayrak.push([607, YOL_Y + 13.6, -14]); }
  kisi(l, 507, YOL_Y, 1.6, '#e0762f', { sapka: '#fffdf6' }); kisi(l, 533.5, YOL_Y, 0.8, RENK.sari, { sapka: '#fffdf6' }); kisi(l, 535.2, YOL_Y, 1.4, '#e0762f', { sapka: RENK.sari });
  // mendirek ve fener
  const TS = []; for (let q = 0; q < 150; q++) { const f = q / 150, x = 606 + f * 88; TS.push([x + (r() - 0.5) * 5, r() * 1.9 - 0.7, -26 + f * 22 + (r() - 0.5) * 7, 1.5 + r() * 1.6, r() * 6]); }
  const KY = []; for (let x = -326; x < 436; x += 2.6) if (Math.abs(x - 180) > 9) KY.push([x + r() * 1.4, r() * 0.7 - 0.2, burunda(x) ? 5 + r() * 3 : -1.6 + r() * 2.6, 0.6 + r() * 0.85, r() * 6]);
  const TA = [...TS, ...KY]; D.add(sur(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ flatShading: true }), TA.length, (i, o) => { const [x, y, z, b, a] = TA[i]; o.position.set(x, y, z); o.scale.set(b, b * 0.75, b); o.rotation.set(a, a * 2, 0); return ['#8f9288', '#a3a499', '#7d8179', '#989a8c'][i % 4]; }, { renk: true }));
  { const x = YER.fener, z = -4; l.sil(4.4, 5, 3, 10, '#c9c4b5', x, -0.6, z); for (let q = 0; q < 5; q++) l.sil(1.75 - q * 0.13, 1.88 - q * 0.13, 3.1, 12, q % 2 ? '#f6f3ea' : RENK.kirmizi, x, 2.4 + q * 3.1, z, { golge: 0.08, oyna: 0 }); l.sil(1.9, 1.9, 0.4, 12, '#28343a', x, 17.9, z); l.sil(0.85, 0.85, 1.9, 10, '#fff3cd', x, 18.3, z, { golge: 0 }); l.sil(0.1, 1.35, 1.4, 12, RENK.kirmizi, x, 20.2, z); lamba(x, 19.3, z + 1, 15, '#ffe9b8'); }
  D.add(l.mesh(mat), isikli(i3), istif(ST));

  /* ---- 5. varış: liman, demir yolu, köprü ---- */
  const vz = [6, 2.5, -1.5, -5, -9, -14, -20, -27, -35, -45, -57, -72, -90, -112, -138, -170, -210, -260, -330, -420];
  const nehir = (x, z) => Math.abs(x - YER.kopru - 6 * Math.sin(z * 0.02)) < 32;
  const yerV = (x, z) => { if (z > 4) return -3; if (nehir(x, z)) return -3; const kn = x < 1290 ? yum(1276 - Math.max(0, -z - 74) * 1.5, 1284 - Math.max(0, -z - 74) * 1.5, x) : 1; const kiyi = kn; return ara(-3, 1.35 + 0.35 * fbm(x * 0.05, z * 0.05) + yum(150, 420, -z) * 26 * fbm(x * 0.006, z * 0.006 + 5), kiyi); };
  const LALE = ['#cf4634', '#efc03a', '#f1ebdd', '#e08aa0', '#d9702f', '#7f9f55'];
  D.add(arazi(dizi(1095, 1790, 6), vz, yerV, (x, y, z, e, q) => {
    if (y < 0.6) return '#6d7a62'; if ((x > 1352 && x < 1366) || (x > 1440 && x < 1524)) { if (z < -15 && z > -92) return LALE[Math.floor((-z - 15) / 11 + (x > 1400 ? 2 : 0)) % 6]; }
    return ['#7fa65a', '#8bb062', '#739b52', '#95b56b'][Math.floor(q() * 4)];
  }));
  D.add(sira(980, 2300, -560, 0, 70, 40, '#6f9474', 21), sira(1050, 2500, -900, 0, 130, 60, '#86a5a0', 27));
  const w = new Kur(380), i4 = new Kur(381);
  w.kutu(158, 6, 21, '#bdb8a9', 1205, YOL_Y - 6, 1.2, { golge: 0.25, oyna: 0 }); for (const z of [-8.8, 11.3]) w.kutu(156, 0.05, 0.4, RENK.sari, 1205, YOL_Y, z, { golge: 0, oyna: 0 }); for (const z of [-4, 8]) w.kutu(152, 0.08, 0.3, '#5d6a6d', 1205, YOL_Y, z, { golge: 0 }); for (let a = 1132; a < 1282; a += 12) { w.sil(0.28, 0.4, 0.8, 7, '#28343a', a, YOL_Y, 11); w.ekle(new T.TorusGeometry(0.8, 0.34, 5, 9), '#1b2225', a + 5, YOL_Y - 1.7, 11.9); w.sil(0.28, 0.4, 0.8, 7, '#28343a', a, YOL_Y, -8.6); }
  const SV = []; { const q = rast(52); const ek = (x, z, n) => { for (let e = 0; e < n; e++) SV.push([x, YOL_Y + e * KUTU.yuk, z, SR[Math.floor(q() * SR.length)]]); }; for (const x of [1294, 1307.4, 1320.8, 1334.2]) for (let z = -20; z > -58; z -= 2.75) ek(x, z, 1 + Math.floor(q() * 3.4)); }
  for (const x of [1142, 1176, 1226, 1262, 1300, 1342]) { const zz = x > 1280 ? -15 : -6.4; w.sil(0.18, 0.34, 21, 7, '#8d9994', x, YOL_Y, zz); w.kutu(3, 0.6, 0.9, '#39454a', x, YOL_Y + 20.7, zz + 0.3); lamba(x, YOL_Y + 20.6, zz + 1, 13, '#ffe0a6'); havuz(x, YOL_Y + 0.06, x > 1280 ? -10 : 1.4, 38, 19, '#6a4c26'); }
  // ray
  const ray = [], gez = (x) => { const a = rayZ(x), b = rayZ(x + 1); return Math.atan2(-(b - a), 1); };
  for (let x = 1136; x < 1760; x += 6) { const a = gez(x + 3), z = rayZ(x + 3), kop = Math.abs(x + 3 - YER.kopru) < 34; if (x > 1274 && !kop) w.kutu(6.3, 0.75, 4.6, '#8f8a7b', x + 3, YOL_Y - 0.72, z, { ry: a, golge: 0 }); for (const d of [-0.75, 0.75]) w.kutu(6.3, 0.16, 0.13, '#9ba5a4', x + 3 + Math.sin(a) * d, YOL_Y + 0.08, z + Math.cos(a) * d, { ry: a, golge: 0 }); }
  for (let x = 1137; x < 1756; x += 1.15) { ray.push([x, rayZ(x), gez(x)]); }
  { const g = new T.BoxGeometry(0.28, 0.14, 2.5); D.add(sur(g, new T.MeshLambertMaterial({ color: '#6e5a45' }), ray.length, (i, o) => { o.position.set(ray[i][0], YOL_Y + 0.02, ray[i][1]); o.rotation.y = ray[i][2]; }, { at: false })); }
  for (let x = 1290; x < 1750; x += 38) { if (Math.abs(x - YER.kopru) < 36) continue; const z = rayZ(x); w.sil(0.13, 0.18, 8, 6, '#6b797c', x, YOL_Y, z - 3.4); w.kutu(0.12, 0.12, 3.8, '#6b797c', x, YOL_Y + 7.2, z - 1.7); w.cubuk(0.05, '#39454a', v3(x, YOL_Y + 6.75, z), v3(Math.min(x + 38, 1750), YOL_Y + 6.75, rayZ(x + 38))); }
  { // makas köprü
    const x0 = YER.kopru - 36, z = rayZ(YER.kopru), y = YOL_Y, R = '#a8432c'; w.kutu(74, 0.7, 7, '#5a4a42', YER.kopru, y - 0.75, z, { golge: 0 });
    for (const d of [-3.6, 3.6]) { w.kutu(72, 0.7, 0.6, R, YER.kopru, y, z + d, { golge: 0 }); w.kutu(56, 0.7, 0.6, R, YER.kopru, y + 9.4, z + d, { golge: 0 }); for (let q = 0; q < 9; q++) { const a = x0 + q * 9; if (q > 0) w.kutu(0.5, 9.4, 0.5, R, a, y, z + d); if (q < 8) w.cubuk(0.42, R, v3(a, y + (q % 2 ? 9.6 : 0.3), z + d), v3(a + 9, y + (q % 2 ? 0.3 : 9.6), z + d)); } }
    for (let q = 1; q < 8; q++) w.kutu(0.4, 0.4, 7.2, R, x0 + q * 9, y + 9.6, z, { golge: 0 }); for (const a of [-34, 0, 34]) w.kutu(3.4, 6, 8.4, '#aaa595', YER.kopru + a, -4.6, z);
    for (const a of [-27, -9, 9, 27]) lamba(YER.kopru + a, y + 9.2, z + 3.8, 4.5);
  }
  // yel değirmeni ve rüzgâr türbinleri
  { const x = 1462, z = -36; w.sil(3, 4.6, 11, 8, '#7a4a35', x, 1.5, z); w.sil(0.4, 3.2, 3.2, 8, '#3a4a50', x, 12.5, z); w.kutu(7, 0.4, 7, '#d9d2c2', x, 5.4, z); for (const a of [-1.2, 1.4]) i4.kutu(0.9, 1.1, 0.05, '#ffd98a', x + a, 8, z + 3.72, { rx: 0 });
    const kk = new Kur(390); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; kk.ekle(new T.BoxGeometry(0.3, 8.6, 0.24).translate(0, 4.3, 0), '#f3efe4', 0, 0, 0, { rz: a, golge: 0 }); kk.ekle(new T.BoxGeometry(1.7, 6.6, 0.08).translate(0.85, 5.1, 0), '#e8dfca', 0, 0, 0, { rz: a, golge: 0 }); } const m = kk.mesh(mat); m.position.set(x, 13.4, z + 4); m.userData.hiz = 0.45; D.add(m); donen.push(m); }
  { const kk = new Kur(391); for (let q = 0; q < 3; q++) kk.ekle(new T.ConeGeometry(0.75, 21, 4).translate(0, 10.6, 0), '#f6f4ec', 0, 0, 0, { rz: q * Math.PI * 2 / 3, golge: 0, sz: 0.4 }); const kg = kk.geo(); [[1318, -205], [1386, -250], [1470, -215], [1536, -270], [1258, -250]].forEach(([x, z], n) => { const y = yerV(x, z); w.sil(0.7, 1.4, 44, 8, '#f3f1e8', x, y, z); w.kutu(1.8, 1.8, 4.4, '#f3f1e8', x, y + 43.4, z + 0.6); lamba(x, y + 46, z + 1, 7, '#ff5a3c'); const m = new T.Mesh(kg, mat); m.position.set(x, y + 44.3, z + 3); m.rotation.z = n; m.userData.hiz = 0.7 + n * 0.05; D.add(m); donen.push(m); }); }

  /* ---- 6. kasaba ve çikolatacı ---- */
  const kx = YER.kasaba;
  w.kutu(196, 5, 27, '#c9c0ac', kx + 4, YOL_Y - 5, -10.5, { golge: 0.2, oyna: 0 }); w.kutu(196, 0.35, 1.1, '#ded7c6', kx + 4, YOL_Y, 2.4, { golge: 0 }); for (let a = 0; a < 40; a++) w.kutu(0.05, 0.02, 22, '#b3aa95', kx - 92 + a * 4.9, YOL_Y, -9.5, { golge: 0 }); for (const z of [-3, -8, -13, -18]) w.kutu(194, 0.02, 0.06, '#b3aa95', kx + 4, YOL_Y, z, { golge: 0 });
  const evR = ['#e9cda2', '#c96f4a', '#8fb3a8', '#efe6d2', '#b9574a', '#e3b04b', '#7f9fb0', '#d9a08a', '#f3efe4', '#a8432c'], qk = rast(63);
  let ex = kx - 13.2, n = 1;
  while (ex < kx + 78) {
    const dk = Math.abs(ex + 5.5 - kx) < 5.6, W = dk ? 11 : 6.6 + qk() * 2.8, kat = dk ? 3 : 3 + Math.floor(qk() * 2.4), h = kat * 3.1 + (dk ? 1.9 : 0.6), x = ex + W / 2, z = -26, zo = z + 5.5, ren2 = dk ? '#efe6d2' : evR[n % evR.length], basamak = !dk && n % 3 === 0;
    w.kutu(W, h, 11, ren2, x, YOL_Y, z, { golge: 0.12 });
    w.cati(11.6, W * 0.62, W + (basamak ? 0 : 0.7), n % 2 ? '#8d3f2d' : '#4a5a62', x, YOL_Y + h, z - 0.1, { ry: Math.PI / 2 });
    if (basamak) for (let e = 0; e < 4; e++) w.kutu(W * (1 - e * 0.24), W * 0.17, 0.7, ren2, x, YOL_Y + h + e * W * 0.17, zo - 0.3, { golge: 0 }); else w.ekle(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-W / 2, 0), new T.Vector2(W / 2, 0), new T.Vector2(0, W * 0.6)]), { depth: 0.4, bevelEnabled: false }), ren2, x, YOL_Y + h, zo - 0.45, { golge: 0 });
    const ps = W > 8.6 ? 3 : 2;
    for (let e = dk ? 1 : 0; e < kat; e++) for (let a = 0; a < ps; a++) { if (e === 0 && a === 0) continue; const px = x + (a - (ps - 1) / 2) * (W / ps), py = YOL_Y + e * 3.1 + (dk ? 2.35 : 1); w.kutu(1.5, 1.9, 0.12, '#fffdf6', px, py - 0.1, zo + 0.02, { golge: 0 }); w.kutu(1.2, 1.6, 0.12, '#3c5a62', px, py + 0.05, zo + 0.06, { golge: 0 }); w.kutu(0.06, 1.6, 0.05, '#fffdf6', px, py + 0.05, zo + 0.13, { golge: 0 }); if (qk() > 0.45) i4.kutu(1.2, 1.6, 0.04, '#ffd48a', px, py + 0.05, zo + 0.14); if (e > 0 && qk() > 0.55) { w.kutu(1.5, 0.3, 0.4, '#7a4a30', px, py - 0.45, zo + 0.25); for (const g of [-0.5, 0, 0.5]) w.top(0.24, 0, ['#d9473a', '#e58aa0', '#f2c23b'][Math.floor(qk() * 3)], px + g, py - 0.05, zo + 0.28); } }
    if (!dk) { const kx2 = x - (ps - 1) / 2 * (W / ps); w.kutu(1.25, 2.4, 0.14, ['#2a6f7a', '#6d4427', '#a8432c', '#20333a'][n % 4], kx2, YOL_Y, zo + 0.04); }
    if (!dk && qk() > 0.5) w.kutu(0.8, 2.4, 0.8, '#9a5a44', x + W * 0.24, YOL_Y + h + 1, z - 2);
    if (dk) { // dükkân
      w.kutu(W - 0.8, 3.1, 0.16, '#5a3521', x, YOL_Y, zo + 0.02, { golge: 0 }); w.kutu(4.9, 1.95, 0.1, '#2b1a12', x - 1.7, YOL_Y + 0.75, zo + 0.12, { golge: 0 }); i4.kutu(4.9, 1.95, 0.05, '#ffcf7d', x - 1.7, YOL_Y + 0.75, zo + 0.2); w.kutu(1.5, 2.5, 0.12, '#3a2115', x + 2.9, YOL_Y, zo + 0.12, { golge: 0 }); w.kutu(1.1, 1.5, 0.06, '#f0d9a8', x + 2.9, YOL_Y + 0.8, zo + 0.2, { golge: 0 });
      for (let a = 0; a < 5; a++) w.sil(0.02, 0.32, 0.5 + (a % 2) * 0.3, 6, ['#7a4526', '#e9d3a4', '#4a2a1a'][a % 3], x - 3.6 + a * 0.95, YOL_Y + 0.95, zo + 0.28, { golge: 0 });
      for (let a = 0; a < 10; a++) w.blok(1.02, 0.08, 1.75, a % 2 ? '#fffdf6' : RENK.kirmizi, x - 4.6 + a * 1.02, YOL_Y + 3.35, zo + 0.85, { rx: 0.36, golge: 0, oyna: 0 });
      const t = tabela('CHOCOLATIER', 8.6, 0.95, '#5a3521'); t.position.set(x, YOL_Y + 4.3, zo + 0.12); D.add(t);
      kisi(w, x + 2.9, YOL_Y, zo + 1.8, '#f6f3ea', { onluk: RENK.kirmizi, sapka: '#fffdf6' }); w.kutu(1.5, 0.12, 0.9, '#6d4427', x - 3.4, YOL_Y + 0.8, zo + 3.2); w.sil(0.06, 0.06, 0.8, 5, '#28343a', x - 3.4, YOL_Y, zo + 3.2); for (const g of [-1, 1]) w.kutu(0.5, 0.55, 0.5, '#8a5f3c', x - 3.4 + g * 1.25, YOL_Y, zo + 3.2);
    }
    ex += W + 0.12; n++;
  }
  { // saat kulesi, ağaçlar, fenerler
    const x = kx + 27, z = -74; w.kutu(9, 26, 9, '#d9cdb4', x, 1.5, z); w.kutu(10, 0.8, 10, '#efe6d2', x, 27.5, z); w.sil(0.1, 6, 15, 4, '#4d6f6a', x, 28.3, z, { ry: Math.PI / 4 }); w.ekle(new T.CylinderGeometry(2.2, 2.2, 0.3, 16).rotateX(Math.PI / 2), '#fffdf6', x, 22.5, z + 4.6, { golge: 0 }); w.kutu(0.2, 1.6, 0.1, '#20333a', x, 22.5, z + 4.8); w.blok(1.1, 0.2, 0.1, '#20333a', x + 0.5, 22.5, z + 4.8);
    for (const a of [-72, -50, -28, 22, 46, 70]) { w.sil(0.08, 0.12, 4.2, 6, '#28343a', kx + a, YOL_Y, -1.2); w.kutu(0.5, 0.6, 0.5, '#fff3cd', kx + a, YOL_Y + 4.2, -1.2, { golge: 0 }); lamba(kx + a, YOL_Y + 4.5, -1.2, 5); havuz(kx + a, YOL_Y + 0.05, -2, 13, 9, '#80592c'); }
    for (const a of [-3.6, -2.75, -1.9]) cuval(w, kx - 15.6 + a, YOL_Y, -13.6, { ry: a });
    cuval(w, kx - 18, YOL_Y + 0.6, -13.6, { ry: 0.4 }); kisi(w, kx - 22.5, YOL_Y, -7, '#2f7d86', {}); kisi(w, kx - 23.6, YOL_Y, -7.2, '#e58aa0', { s: 0.66, alt: '#b9574a' }); kisi(w, kx + 27, YOL_Y, -9, '#e3b04b', { alt: '#20333a' });
  }
  const KA = [[-86, -14], [-74, -17], [-61, -13], [-49, -17], [-36, -14], [-25.5, -18.5], [30, -9], [54, -8], [78, -9]].map(([a, z]) => [kx + a, YOL_Y, z, 0.78 + ((a * 7) % 5) * 0.04]); const q3 = rast(71);
  for (let i = 0; i < 260 && KA.length < 120; i++) { const x = 1285 + q3() * 480, z = -96 - q3() * 200; if (nehir(x, z)) continue; KA.push([x, yerV(x, z) - 0.2, z, 1 + q3() * 0.9]); }
  D.add(sur(yuvarlakGeo(), mat, KA.length, (i, o) => { const [x, y, z, b] = KA[i]; o.position.set(x, y, z); o.scale.setScalar(b); return YESIL[i % 5]; }, { renk: true }));
  D.add(w.mesh(mat), isikli(i4), istif(SV));

  /* ---- bayrak ---- */
  const G = 256, bd = doku(384, 256, (c) => { c.fillStyle = '#e30a17'; c.fillRect(0, 0, 384, 256); c.fillStyle = '#fff'; c.beginPath(); c.arc(G * 0.5, G / 2, G * 0.25, 0, 7); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(G * 0.5625, G / 2, G * 0.2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); const sx = G * 0.8208, R = G * 0.125; for (let i = 0; i < 5; i++) { const a = Math.PI + (i * 4 * Math.PI) / 5; c[i ? 'lineTo' : 'moveTo'](sx + R * Math.cos(a), G / 2 + R * Math.sin(a)); } c.closePath(); c.fill(); });
  const bm = new T.MeshLambertMaterial({ map: bd, side: T.DoubleSide }), bg = new T.PlaneGeometry(5.4, 3.6, 10, 1).translate(2.7, 0, 0);
  const bayraklar = bayrak.map((p) => { const m = new T.Mesh(bg, bm); m.position.set(...p); D.add(m); return m; });

  /* ---- ışıklar ---- */
  const hale = haleler(H), hav = isikHavuzu(P), sis = sabahSisi([[-30, 6, -62, 260, 13], [60, 8, -104, 330, 18], [-10, 12, -168, 420, 26], [150, 14, -240, 460, 34], [20, 20, -330, 640, 46], [1560, 9, -110, 330, 22], [1640, 14, -200, 420, 34]]); D.add(hale, hav, sis);
  const dalga = bg.attributes.position, ilk = dalga.array.slice();
  D.guncelle = (t, isik, ufuk, sisGuc) => {
    sis.guncelle(t, ufuk, sisGuc);
    hale.material.uniforms.guc.value = isik * 0.62; hale.visible = isik > 0.01; hav.material.opacity = isik; hav.visible = isik > 0.01; apt.isik(isik);
    donen.forEach((m) => { m.rotation.z = -t * m.userData.hiz; });
    kabinler.git(t); tramvay.position.x = 350 + 62 * Math.sin(t * 0.05);
    for (let i = 0; i < dalga.count; i++) { const x = ilk[i * 3]; dalga.array[i * 3 + 2] = Math.sin(x * 1.5 - t * 4.5) * 0.09 * x; } dalga.needsUpdate = true;
  };
  D.kol = kaldir[0]; D.hale = hale;
  return D;
}
