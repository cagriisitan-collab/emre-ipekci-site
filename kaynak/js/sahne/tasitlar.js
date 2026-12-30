// Taşıtlar ve yük: konteyner, tır, traktör, forklift, gemi, vinç, uçak, tren, kamyonet.
// Ölçüler metre. Bütün taşıtların önü +x yönüne bakar.
import * as T from 'three';
import { Kur, mat, v3, doku, sur, rast } from './alet.js';

export const KUTU = { uz: 12.19, en: 2.44, yuk: 2.9 };
export const RENK = { kirmizi: '#cf3a21', petrol: '#0b3f47', sari: '#efb32a', mavi: '#1f63a8', yesil: '#2f7d52', gok: '#83bcc2', krem: '#f3efe4', turuncu: '#e0762f', gri: '#5d6f76', koyu: '#20333a' };

/** Gövde gibi iki yüzü de görünen parçalar */
export const matCift = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
/** Hava karardıkça yanan camlar ve lambalar */
export const isikMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const isikli = (k) => { const m = k.mesh(isikMat, { at: false, al: false }); m.renderOrder = 2; return m; };

/* ---------- konteyner ---------- */

export function nervur(c, w, h, renk, n) {
  c.fillStyle = renk; c.fillRect(0, 0, w, h);
  const a = w / n;
  for (let i = 0; i < n; i++) {
    const x = i * a;
    c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(x + a * 0.48, 0, a * 0.15, h);
    c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(x + a * 0.63, 0, a * 0.25, h);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + a * 0.88, 0, a * 0.12, h);
  }
}
export function cerceve(c, w, h, k) {
  c.fillStyle = 'rgba(0,0,0,.26)';
  c.fillRect(0, 0, w, h * 0.05); c.fillRect(0, h * 0.94, w, h * 0.06); c.fillRect(0, 0, k, h); c.fillRect(w - k, 0, k, h);
}
function yazili(renk, yazi, no) {
  return doku(2048, 488, (c, w, h) => {
    nervur(c, w, h, renk, 30); cerceve(c, w, h, 22);
    c.fillStyle = '#fffdf6'; c.textBaseline = 'middle';
    let p = h * 0.46; c.font = `${p}px Konteyner, "Arial Black", sans-serif`;
    const enc = w * (no ? 0.8 : 0.88), g = c.measureText(yazi).width;
    if (g > enc) { p *= enc / g; c.font = `${p}px Konteyner, "Arial Black", sans-serif`; }
    c.textAlign = 'center'; c.fillText(yazi, w / 2, h * 0.57);
    if (no) {
      c.textAlign = 'right'; c.font = `${h * 0.095}px Konteyner, Arial, sans-serif`;
      c.fillText(no, w - 60, h * 0.145); c.fillText('45G1', w - 60, h * 0.265);
    }
  });
}
export const kapi = (renk) => doku(420, 488, (c, w, h) => {
  c.fillStyle = renk; c.fillRect(0, 0, w, h); cerceve(c, w, h, 18);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(w / 2 - 3, 0, 6, h);
  for (const x of [0.16, 0.36, 0.64, 0.84]) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(w * x - 3, 0, 14, h); c.fillStyle = '#d9d4c6'; c.fillRect(w * x - 6, h * 0.03, 9, h * 0.94); c.fillRect(w * x - 6, h * 0.52, 46, 9); }
});
export const ustu = (renk) => doku(1024, 220, (c, w, h) => { nervur(c, w, h, renk, 30); cerceve(c, w, h, 12); });

export function konteyner(renk, yazi, no) {
  const m = (map) => new T.MeshLambertMaterial({ map });
  const yan = m(yazili(renk, yazi, no)), k = m(kapi(renk)), u = m(ustu(renk));
  const g = new T.BoxGeometry(KUTU.uz, KUTU.yuk, KUTU.en).translate(0, KUTU.yuk / 2, 0);
  const o = new T.Mesh(g, [k, k, u, u, yan, yan]);
  o.castShadow = o.receiveShadow = true;
  /** Yan yüzdeki yazıyı değiştirir */
  o.yaz = (y) => { yan.map.dispose(); yan.map = yazili(renk, y, no); };
  return o;
}

let genelMat;
/** Renkleri değişen çok sayıda sade konteyner */
export function istif(liste) {
  if (!genelMat) {
    const yan = doku(1024, 240, (c, w, h) => { nervur(c, w, h, '#ffffff', 30); cerceve(c, w, h, 12); });
    const uc = doku(210, 240, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); cerceve(c, w, h, 10); for (const x of [0.16, 0.36, 0.64, 0.84]) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(w * x, 0, 7, h); } c.fillRect(w / 2 - 2, 0, 4, h); });
    const a = new T.MeshLambertMaterial({ map: yan }), b = new T.MeshLambertMaterial({ map: uc });
    genelMat = [b, b, a, a, a, a];
  }
  const g = new T.BoxGeometry(KUTU.uz, KUTU.yuk - 0.06, KUTU.en).translate(0, KUTU.yuk / 2, 0);
  return sur(g, genelMat, liste.length, (i, o) => { const [x, y, z, r, s = 1] = liste[i]; o.position.set(x, y, z); o.scale.x = s; return r; }, { renk: true });
}

/* ---------- küçük parçalar ---------- */

export function tekerler(yerler, r, en = 0.34) {
  const k = new Kur(3);
  k.ekle(new T.CylinderGeometry(r, r, en, 12).rotateX(Math.PI / 2), '#1b2225', 0, 0, 0, { golge: 0, oyna: 0 });
  k.ekle(new T.CylinderGeometry(r * 0.52, r * 0.52, en + 0.03, 5).rotateX(Math.PI / 2), '#aeb4b0', 0, 0, 0, { golge: 0, oyna: 0 });
  const I = sur(k.geo(), mat, yerler.length, (i, o) => o.position.set(...yerler[i]));
  const o = new T.Object3D(); let son = null;
  I.don = (yol) => {
    const a = -(yol / r) % (Math.PI * 2);
    if (a === son) return; son = a;
    yerler.forEach((y, i) => { o.position.set(...y); o.rotation.z = a; o.updateMatrix(); I.setMatrixAt(i, o.matrix); });
    I.instanceMatrix.needsUpdate = true;
  };
  return I;
}

/** Tahta oyuncak gibi küçük insan */
export function kisi(k, x, y, z, ust, { alt = '#3a4a52', sapka, ten = '#e2b48c', s = 1, onluk } = {}) {
  k.sil(0.24 * s, 0.27 * s, 0.75 * s, 7, alt, x, y, z);
  k.sil(0.2 * s, 0.31 * s, 0.72 * s, 7, ust, x, y + 0.72 * s, z);
  if (onluk) k.kutu(0.4 * s, 0.85 * s, 0.08, onluk, x, y + 0.45 * s, z + 0.27 * s);
  k.top(0.2 * s, 1, ten, x, y + 1.62 * s, z, { golge: 0.05 });
  if (sapka) k.sil(0.16 * s, 0.24 * s, 0.17 * s, 7, sapka, x, y + 1.7 * s, z, { golge: 0 });
}
export function cuval(k, x, y, z, o = {}) { k.top(0.5, 1, o.renk ?? '#d6b680', x, y + 0.34, z, { sx: 1.05, sy: 0.72, sz: 0.72, golge: 0.35, ...o }); }

/* ---------- traktör ve römork ---------- */

export function traktor() {
  const g = new T.Group(), k = new Kur(21), i = new Kur(22);
  k.kutu(2.1, 0.85, 0.95, RENK.mavi, 0.95, 0.95, 0); k.kutu(0.1, 0.7, 0.8, '#223036', 2.01, 1.02, 0);
  k.kutu(1.5, 0.5, 1.3, '#2b3438', -0.75, 0.8, 0);
  k.kutu(1.35, 0.1, 1.5, RENK.krem, -0.75, 2.62, 0);
  for (const [a, b] of [[-1.35, 0.65], [-1.35, -0.65], [-0.12, 0.65], [-0.12, -0.65]]) k.kutu(0.09, 1.4, 0.09, '#2b3438', a, 1.25, b);
  k.sil(0.05, 0.06, 1.1, 6, '#2b3438', 1.25, 1.75, 0.3);
  k.kutu(1.2, 0.16, 0.42, RENK.mavi, -0.8, 1.72, 0.86); k.kutu(1.2, 0.16, 0.42, RENK.mavi, -0.8, 1.72, -0.86);
  kisi(k, -0.8, 1.05, 0, '#b8492f', { sapka: '#e9dfc6', s: 0.82 });
  // römork
  k.kutu(1.2, 0.12, 0.16, '#2b3438', -2.1, 0.75, 0);
  k.kutu(4.4, 0.2, 2.1, '#7a4b2a', -4.9, 0.95, 0); k.kutu(4.4, 0.62, 0.1, '#9a6036', -4.9, 1.1, 1.05); k.kutu(4.4, 0.62, 0.1, '#9a6036', -4.9, 1.1, -1.05); k.kutu(0.1, 0.62, 2.1, '#9a6036', -7.05, 1.1, 0); k.kutu(0.1, 0.62, 2.1, '#9a6036', -2.75, 1.1, 0);
  const r = rast(5);
  for (let y = 0; y < 3; y++) for (let a = 0; a < 4 - (y === 2 ? 1 : 0); a++) for (let b = 0; b < 2; b++) cuval(k, -6.45 + a * 1.04 + (y === 2 ? 0.5 : 0) + r() * 0.1, 1.15 + y * 0.62, -0.48 + b * 0.96, { ry: (r() - 0.5) * 0.5, s: 1.02 });
  i.kutu(0.05, 0.18, 0.18, '#ffe6a8', 2.08, 1.45, 0.3); i.kutu(0.05, 0.18, 0.18, '#ffe6a8', 2.08, 1.45, -0.3);
  g.add(k.mesh(mat), isikli(i));
  const b = tekerler([[-0.75, 0.86, 0.92], [-0.75, 0.86, -0.92]], 0.86, 0.45), s = tekerler([[1.35, 0.5, 0.72], [1.35, 0.5, -0.72], [-5.5, 0.5, 1], [-5.5, 0.5, -1], [-4.4, 0.5, 1], [-4.4, 0.5, -1]], 0.5, 0.28);
  g.add(b, s); g.don = (x) => { b.don(x); s.don(x); };
  return g;
}

/* ---------- tır ---------- */

export const TIR_YUK_Y = 1.42;
export function tir() {
  const g = new T.Group(), k = new Kur(31), i = new Kur(32);
  k.kutu(12.7, 0.3, 0.9, '#28343a', -0.05, 0.98, 0, { golge: 0 }); k.kutu(12.4, 0.15, 2.36, '#3a474d', 0, 1.27, 0);
  k.kutu(0.14, 0.55, 2.36, '#3a474d', -6.22, 0.72, 0); k.kutu(3.2, 0.62, 0.08, '#e9e5d8', 0.6, 0.62, 1.12); k.kutu(3.2, 0.62, 0.08, '#e9e5d8', 0.6, 0.62, -1.12);
  k.kutu(0.16, 1.05, 0.16, '#28343a', 3.1, 0.2, 0.9); k.kutu(0.16, 1.05, 0.16, '#28343a', 3.1, 0.2, -0.9);
  k.kutu(5.4, 0.34, 0.95, '#28343a', 6.9, 0.8, 0);
  k.kutu(2.4, 2.75, 2.48, RENK.krem, 8.35, 0.98, 0);
  k.kutu(2.42, 0.62, 2.52, RENK.petrol, 8.35, 1.02, 0, { golge: 0.05 });
  k.ekle(new T.BoxGeometry(2, 0.75, 2.3).translate(0, 0.37, 0), RENK.krem, 8.05, 3.7, 0, { rz: 0.04 });
  k.kutu(0.1, 1.08, 2.24, '#1a3c46', 9.53, 2.32, 0, { golge: 0 }); k.kutu(0.95, 0.82, 0.05, '#1a3c46', 8.95, 2.42, 1.25, { golge: 0 }); k.kutu(0.95, 0.82, 0.05, '#1a3c46', 8.95, 2.42, -1.25, { golge: 0 });
  k.kutu(0.3, 0.42, 2.5, '#28343a', 9.5, 0.55, 0); k.kutu(0.3, 0.16, 2.3, RENK.krem, 9.55, 3.48, 0);
  k.kutu(0.12, 0.62, 0.22, '#28343a', 9.4, 2.3, 1.46); k.kutu(0.12, 0.62, 0.22, '#28343a', 9.4, 2.3, -1.46);
  k.sil(0.09, 0.09, 2.6, 7, '#b9bdb8', 7.05, 1.2, 1); k.sil(0.42, 0.42, 1.3, 9, '#b9bdb8', 6.4, 0.7, 1.02, { rz: Math.PI / 2 });
  for (const z of [0.92, -0.92]) { i.kutu(0.05, 0.24, 0.4, '#fff0c4', 9.68, 0.7, z); i.kutu(0.05, 0.2, 0.36, '#ff4a30', -6.31, 0.95, z); }
  i.kutu(0.05, 0.1, 1.5, '#ffd98a', 9.6, 3.62, 0);
  for (let a = -5; a <= 5; a += 2) i.kutu(0.2, 0.09, 0.04, '#ffb54a', a, 1.29, 1.2);
  g.add(k.mesh(mat), isikli(i));
  const t = tekerler([8.7, 5.75, 4.55, -2.5, -3.8, -5.1].flatMap((x) => [[x, 0.52, 1.02], [x, 0.52, -1.02]]), 0.52);
  g.add(t); g.don = (x) => t.don(x);
  return g;
}

export function forklift() {
  const g = new T.Group(), k = new Kur(41);
  k.kutu(1.7, 0.75, 1.1, RENK.sari, 0, 0.38, 0); k.kutu(0.5, 0.85, 1.05, '#39454a', -0.7, 0.4, 0);
  for (const [a, b] of [[-0.55, 0.45], [-0.55, -0.45], [0.55, 0.45], [0.55, -0.45]]) k.kutu(0.08, 1.15, 0.08, '#28343a', a, 1.1, b);
  k.kutu(1.25, 0.08, 1.05, '#28343a', 0, 2.22, 0); k.kutu(0.1, 2.4, 0.12, '#28343a', 1, 0.2, 0.35); k.kutu(0.1, 2.4, 0.12, '#28343a', 1, 0.2, -0.35);
  kisi(k, -0.1, 0.75, 0, '#e0762f', { sapka: RENK.sari, s: 0.72 });
  k.kutu(1.2, 0.07, 0.14, '#9aa39f', 1.65, 0.62, 0.32); k.kutu(1.2, 0.07, 0.14, '#9aa39f', 1.65, 0.62, -0.32);
  k.kutu(1.2, 0.14, 1.1, '#a87447', 1.7, 0.68, 0);
  for (const y of [0, 1]) for (const a of [-0.28, 0.3]) for (const b of [-0.28, 0.28]) cuval(k, 1.7 + a, 0.82 + y * 0.42, b, { s: 0.62 });
  g.add(k.mesh(mat), tekerler([[0.6, 0.3, 0.5], [0.6, 0.3, -0.5], [-0.6, 0.3, 0.5], [-0.6, 0.3, -0.5]], 0.3, 0.2));
  return g;
}

/* ---------- gemi ---------- */

const GEMI = { bay: [-33.5, -20, -6.5, 7, 20.5, 34], ambar: 10.6 };
/** Kırmızı konteynerin gemideki yeri (gemi merkezine göre) */
export const GEMI_YUVA = v3(7, GEMI.ambar + KUTU.yuk * 2, 7.6);

function gemiGovde() {
  const B = 11, L = 66, N = 34, k = new Kur(51);
  const kesit = (s) => {
    const x = -L + s * 2 * L;
    const g = B * (s < 0.1 ? 0.9 + s : s < 0.7 ? 1 : Math.max(0.02, Math.sqrt(Math.max(0, 1 - ((s - 0.7) / 0.3) ** 2.3))));
    const w = B * (s < 0.14 ? 0.55 + s * 3.2 : s < 0.62 ? 1 : Math.max(0, 1 - ((s - 0.62) / 0.33) ** 1.7));
    const y = 9 + (s > 0.8 ? 3.4 * ((s - 0.8) / 0.2) ** 0.9 : 0) + (s < 0.1 ? 0.6 : 0);
    const cek = s > 0.9 ? (s - 0.9) * 26 : 0; // baş bodoslama eğimi
    return { x, g, w, y, xs: x - cek * 0.9 };
  };
  const yuzey = (f, renk) => {
    const p = [];
    for (const yon of [1, -1]) for (let i = 0; i < N; i++) {
      const [a1, b1] = f(kesit(i / N), yon), [a2, b2] = f(kesit((i + 1) / N), yon);
      p.push(...a1, ...b1, ...b2, ...a1, ...b2, ...a2);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    k.ekle(g, renk, 0, 0, 0, { golge: 0.12, oyna: 0 });
  };
  const nk = (c, y, yon) => { const t = Math.min(1, Math.max(0, (y - 1.6) / (c.y - 1.6))); return [c.xs + (c.x - c.xs) * t, y, yon * (c.w + (c.g - c.w) * t)]; };
  yuzey((c, s) => [nk(c, 1.6, s), [c.xs, -5, s * c.w * 0.9]], '#a92f1b');
  yuzey((c, s) => [nk(c, 2.05, s), nk(c, 1.6, s)], '#f3efe4');
  yuzey((c, s) => [nk(c, c.y, s), nk(c, 2.05, s)], '#124451');
  yuzey((c, s) => [nk(c, c.y + 0.9, s), nk(c, c.y, s)], '#0e3640');
  yuzey((c, s) => [[c.x, c.y - 0.2, s * c.g], [c.x, c.y - 0.2, 0]], '#7d3a2a');
  const c0 = kesit(0), kv = (y0, y1, r) => k.ekle(new T.BoxGeometry(0.2, y1 - y0, c0.g * 1.96).translate(0, (y1 - y0) / 2, 0), r, -L, y0, 0, { golge: 0, sz: y0 < 2 ? 0.72 : 1 });
  kv(-4, 1.9, '#a92f1b'); kv(1.9, 10.4, '#124451');
  return k.mesh(matCift);
}

export function gemi(ad) {
  const g = new T.Group(), k = new Kur(52), i = new Kur(53), r = rast(9);
  g.add(gemiGovde());
  // üst yapı
  const bx = -50;
  k.kutu(13, 3.4, 20.6, RENK.krem, bx, 9, 0); k.kutu(11.4, 3, 18, '#fbf8ef', bx, 12.4, 0); k.kutu(10.4, 3, 16.4, RENK.krem, bx, 15.4, 0); k.kutu(9.6, 3, 15.4, '#fbf8ef', bx, 18.4, 0); k.kutu(8.6, 3, 21.4, RENK.krem, bx + 0.6, 21.4, 0);
  k.kutu(9, 0.4, 22, '#d9d4c6', bx + 0.6, 24.4, 0);
  k.kutu(0.12, 1.5, 20.6, '#17333c', bx + 4.95, 22.3, 0, { golge: 0 }); k.kutu(7.6, 1.4, 0.12, '#17333c', bx + 0.8, 22.3, 10.72, { golge: 0 });
  i.kutu(0.12, 1.4, 20.4, '#ffe3a3', bx + 5.03, 22.35, 0); i.kutu(7.4, 1.3, 0.12, '#ffe3a3', bx + 0.8, 22.35, 10.8);
  for (let kat = 0; kat < 4; kat++) for (let a = 0; a < 6; a++) {
    const x = bx - 4.1 + a * 1.62, y = 10.3 + kat * 3, z = [10.36, 9.06, 8.26, 7.76][kat];
    k.kutu(0.75, 0.95, 0.08, '#234650', x, y, z, { golge: 0 }); if (r() > 0.35) i.kutu(0.75, 0.95, 0.08, '#ffd98a', x, y, z + 0.04);
  }
  k.kutu(4.6, 7.2, 5.4, RENK.kirmizi, bx - 8.4, 12.2, 0); k.kutu(4.7, 1.5, 5.5, RENK.krem, bx - 8.4, 16.2, 0, { golge: 0 }); k.kutu(3.6, 0.8, 4.4, '#20333a', bx - 8.4, 19.4, 0);
  k.kutu(8, 3.2, 17.5, '#dcd7ca', bx - 9.2, 9, 0);
  k.sil(0.22, 0.3, 8.5, 6, RENK.krem, bx + 1, 24.6, 0); k.kutu(0.3, 0.3, 5.5, RENK.krem, bx + 1, 29.6, 0); k.kutu(0.4, 0.5, 3, '#e8e3d6', bx + 1.6, 27.2, 0);
  k.ekle(new T.CapsuleGeometry(0.95, 3.4, 3, 8).rotateZ(Math.PI / 2), RENK.turuncu, bx + 0.5, 14.6, 10.4);
  // baş tarafı
  k.sil(0.2, 0.28, 9.5, 6, RENK.krem, 55, 11.6, 0); k.kutu(3.4, 1.3, 3.2, '#8a4030', 54, 11.4, 3); k.kutu(3.4, 1.3, 3.2, '#8a4030', 54, 11.4, -3); k.kutu(0.5, 2.2, 15, '#124451', 45.5, 10.4, 0);
  for (const x of GEMI.bay) { k.kutu(12.6, 1.7, 18.4, '#5e2d22', x, 9, 0); k.kutu(0.5, 10.5, 18.6, '#8d9994', x - 6.75, 9, 0, { golge: 0.35 }); }
  // güverte yükü
  const R = [RENK.mavi, RENK.sari, RENK.yesil, RENK.gok, RENK.krem, RENK.turuncu, RENK.gri, '#2a6f7a', '#8c3b2b'], L = [];
  GEMI.bay.forEach((x, b) => {
    for (let s = 0; s < 7; s++) {
      const z = -7.6 + s * 2.53, kat = b === 5 ? 2 : b === 0 ? 4 : 3 + (r() > 0.55 ? 1 : 0) - (s === 6 ? 1 : 0);
      for (let y = 0; y < kat; y++) { if (b === 3 && s === 6 && y >= 2) continue; L.push([x, GEMI.ambar + y * KUTU.yuk, z, R[Math.floor(r() * R.length)]]); }
    }
  });
  g.add(istif(L), k.mesh(mat), isikli(i));
  // gemi adı
  const yaz = doku(1024, 128, (c, w, h) => { c.fillStyle = '#fffdf6'; let p = 96; c.font = `${p}px Konteyner, Arial`; p *= Math.min(1, (w - 20) / c.measureText(ad).width); c.font = `${p}px Konteyner, Arial`; c.textBaseline = 'middle'; c.fillText(ad, 8, h / 2 + 4); });
  const m = new T.Mesh(new T.PlaneGeometry(30, 3.75), new T.MeshLambertMaterial({ map: yaz, transparent: true })); m.position.set(-16, 6, 11.12); g.add(m);
  // dümen suyu
  const iz = doku(512, 256, (c, w, h) => {
    const d = c.createLinearGradient(0, 0, w, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(255,255,255,.85)');
    c.fillStyle = d; const q = rast(4);
    for (let a = 0; a < 520; a++) { const x = q() * w, y = h / 2 + (q() - 0.5) * h * (1.02 - x / w * 0.72); c.beginPath(); c.ellipse(x, y, 4 + q() * 20, 1 + q() * 3.2, 0, 0, 7); c.fill(); }
  });
  g.iz = new T.Mesh(new T.PlaneGeometry(150, 34).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: iz, transparent: true, depthWrite: false })); g.iz.position.set(-138, 0.25, 0); g.iz.renderOrder = 1;
  g.add(g.iz);
  return g;
}

/* ---------- rıhtım vinci ---------- */

export const VINC = { kiris: 34, arkaRay: -8, onRay: 4 };
export function vinc(renk = RENK.sari) {
  const g = new T.Group(), k = new Kur(61), i = new Kur(62);
  const y = VINC.kiris;
  for (const x of [-9, 9]) for (const z of [VINC.arkaRay, VINC.onRay]) { k.kutu(1.25, y, 1.25, renk, x, 1.4, z, { golge: 0.3 }); k.kutu(3.4, 1.5, 1.7, '#2b3a40', x, 0, z); }
  for (const z of [VINC.arkaRay, VINC.onRay]) { k.kutu(19, 1.5, 1.1, renk, 0, 13.5, z); k.kutu(19, 1.3, 1.1, renk, 0, y - 1, z); }
  for (const x of [-9, 9]) { k.kutu(0.9, 1.1, 12, renk, x, 13.7, -2); k.cubuk(0.7, renk, v3(x, 15, VINC.arkaRay), v3(x, y - 1, VINC.onRay)); k.kutu(0.9, 1.1, 12, renk, x, y - 0.8, -2); }
  // bom
  for (const x of [-3, 3]) k.kutu(0.8, 1.7, 68, renk, x, y, 9);
  for (let z = -23; z <= 42; z += 6.5) k.kutu(6, 0.35, 0.4, renk, 0, y + 1.2, z);
  // kule ve gergiler
  for (const x of [-5, 5]) { k.cubuk(0.9, renk, v3(x * 1.6, y, VINC.onRay), v3(x * 0.55, y + 17, VINC.onRay)); k.cubuk(0.28, renk, v3(x * 0.55, y + 17, VINC.onRay), v3(x * 0.6, y + 1.6, 40)); k.cubuk(0.28, renk, v3(x * 0.55, y + 17, VINC.onRay), v3(x * 0.6, y + 1.6, 22)); k.cubuk(0.4, renk, v3(x * 0.55, y + 17, VINC.onRay), v3(x * 0.6, y + 1.6, -22)); }
  k.kutu(6.6, 1, 1, renk, 0, y + 16.6, VINC.onRay);
  k.kutu(8.6, 4.6, 9, RENK.krem, 0, y + 1.7, -17); k.kutu(8.8, 0.5, 9.2, RENK.kirmizi, 0, y + 6.2, -17);
  for (const z of [-12, 0, 12, 24, 36]) i.kutu(1, 0.35, 0.6, '#fff1c9', 3.5, y - 0.2, z);
  i.kutu(0.4, 0.4, 0.4, '#ff4a30', 0, y + 17.8, VINC.onRay); i.kutu(0.4, 0.4, 0.4, '#ff4a30', 0, y + 1.9, 42.5);
  g.add(k.mesh(mat), isikli(i));
  // araba, kabin, halatlar, kapma çerçevesi
  const a = new T.Group(), ak = new Kur(63);
  ak.kutu(7, 1.1, 4.4, '#2b3a40', 0, -1.3, 0); ak.kutu(2.2, 2.4, 2.4, RENK.krem, 4.6, -3.8, 1.4); ak.kutu(2.25, 1.2, 2.45, '#1a3c46', 4.62, -3.3, 1.42, { golge: 0 });
  a.add(ak.mesh(mat)); a.position.y = y;
  const hk = new Kur(64); for (const [x, z] of [[-2.6, 0.8], [2.6, 0.8], [-2.6, -0.8], [2.6, -0.8]]) hk.kutu(0.09, 1, 0.09, '#20333a', x, -1, z, { golge: 0 });
  const h = hk.mesh(mat, { al: false }), c = new T.Group(), ck = new Kur(65);
  ck.kutu(12.2, 0.36, 0.5, RENK.kirmizi, 0, 0, 0.95); ck.kutu(12.2, 0.36, 0.5, RENK.kirmizi, 0, 0, -0.95); for (const x of [-5.9, 5.9]) ck.kutu(0.5, 0.36, 2.44, RENK.kirmizi, x, 0, 0); ck.kutu(6, 0.9, 1.5, RENK.sari, 0, 0.3, 0);
  c.add(ck.mesh(mat)); g.add(a, h, c);
  /** z: arabanın yeri, yk: çerçevenin alt yüzünün yüksekliği */
  g.ayar = (z, yk) => { a.position.z = z; c.position.set(0, yk, z); h.position.set(0, y - 1.2, z); h.scale.y = Math.max(0.1, y - 1.2 - yk - 1); };
  g.ayar(-2, 24);
  return g;
}

/* ---------- uçak ---------- */

export function ucak() {
  const g = new T.Group(), k = new Kur(71), i = new Kur(72);
  k.ekle(new T.CylinderGeometry(2.3, 2.3, 27, 14).rotateZ(Math.PI / 2), '#f7f4ea', 0, 0, 0, { golge: 0.25 });
  k.ekle(new T.SphereGeometry(2.3, 14, 8).scale(1.7, 1, 1), '#f7f4ea', 13.5, 0, 0, { golge: 0.25 });
  k.ekle(new T.ConeGeometry(2.3, 11, 14).rotateZ(Math.PI / 2), '#f7f4ea', -19, 0.6, 0, { golge: 0.25 });
  k.kutu(1.6, 0.8, 2.9, '#1a3c46', 15.6, 0.7, 0, { golge: 0 });
  const kanat = (yon) => { const s = new T.Shape([new T.Vector2(4.5, 0), new T.Vector2(-3, 0), new T.Vector2(-9.5, 20), new T.Vector2(-7.4, 20)]); k.ekle(new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }).rotateX(Math.PI / 2).scale(1, 1, yon), '#dfdccf', 1, -0.9, 0, { golge: 0 }); k.ekle(new T.CylinderGeometry(1.15, 1, 4.2, 10).rotateZ(Math.PI / 2), RENK.kirmizi, 0.8, -2.3, yon * 7.2, { golge: 0.2 }); };
  kanat(1); kanat(-1);
  const kuy = new T.Shape([new T.Vector2(-15.5, 0), new T.Vector2(-22, 0), new T.Vector2(-24, 8.6), new T.Vector2(-20.8, 8.6)]);
  k.ekle(new T.ExtrudeGeometry(kuy, { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.25), RENK.kirmizi, 0, 1.2, 0, { golge: 0.1 });
  for (const yon of [1, -1]) { const s = new T.Shape([new T.Vector2(-19, 0), new T.Vector2(-23, 0), new T.Vector2(-25.4, 7), new T.Vector2(-23.8, 7)]); k.ekle(new T.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }).rotateX(Math.PI / 2).scale(1, 1, yon), '#dfdccf', 0, 1.6, 0, { golge: 0 }); }
  i.blok(0.6, 0.6, 0.6, '#ff4a30', -7.4, -0.7, 20); i.blok(0.6, 0.6, 0.6, '#aef3c4', -7.4, -0.7, -20);
  const m = k.mesh(matCift); g.add(m, isikli(i));
  const iz = doku(512, 32, (c, w, h) => { const d = c.createLinearGradient(0, 0, w, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(255,255,255,.8)'); c.fillStyle = d; c.filter = 'blur(4px)'; c.fillRect(0, 9, w, 14); });
  for (const z of [7.2, -7.2]) { const p = new T.Mesh(new T.PlaneGeometry(170, 3.2), new T.MeshBasicMaterial({ map: iz, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); p.position.set(-88, -2.3, z); g.add(p); }
  return g;
}

/* ---------- tren ---------- */

export const VAGON_Y = 1.32, VAGON_ARA = 14.2;
export function lokomotif() {
  const g = new T.Group(), k = new Kur(81), i = new Kur(82);
  k.kutu(18, 2.7, 2.9, RENK.petrol, 0, 1.25, 0); k.kutu(18.05, 0.5, 2.94, RENK.krem, 0, 2.15, 0, { golge: 0 });
  k.kutu(17.2, 0.6, 2.5, '#2b3a40', 0, 3.95, 0); k.kutu(18.1, 0.5, 2.6, '#20333a', 0, 0.85, 0, { golge: 0 });
  for (const s of [1, -1]) { k.kutu(0.1, 1.05, 2.3, '#142c34', s * 9.02, 2.75, 0, { golge: 0 }); k.kutu(1.4, 0.95, 2.98, '#142c34', s * 7.6, 2.8, 0, { golge: 0 }); k.kutu(5, 0.7, 2, '#20333a', s * 5.2, 0.35, 0); }
  k.cubuk(0.13, '#8d9994', v3(-3.4, 4.5, 0), v3(-2.2, 5.6, 0)); k.cubuk(0.13, '#8d9994', v3(-2.2, 5.6, 0), v3(-3.2, 6.5, 0)); k.kutu(0.25, 0.12, 2, '#8d9994', -3.2, 6.5, 0);
  i.kutu(0.08, 0.32, 0.4, '#fff3cd', 9.1, 1.55, 0.85); i.kutu(0.08, 0.32, 0.4, '#fff3cd', 9.1, 1.55, -0.85); i.kutu(0.08, 0.3, 0.3, '#fff3cd', 9.1, 3.75, 0);
  i.kutu(1.3, 0.8, 0.05, '#ffdf9a', 7.6, 2.87, 1.5); i.kutu(0.05, 0.9, 2.1, '#ffdf9a', 9.08, 2.82, 0);
  g.add(k.mesh(mat), isikli(i), tekerler([7, 5.2, 3.4, -3.4, -5.2, -7].flatMap((x) => [[x, 0.55, 1], [x, 0.55, -1]]), 0.55, 0.2));
  return g;
}
export function vagon() {
  const g = new T.Group(), k = new Kur(83);
  k.kutu(13.2, 0.35, 2.3, '#3a474d', 0, 0.96, 0); k.kutu(12.2, 0.5, 0.5, '#28343a', 0, 0.55, 0); for (const s of [1, -1]) { k.kutu(2.6, 0.5, 1.9, '#20333a', s * 4.6, 0.4, 0); k.kutu(0.7, 0.3, 0.3, '#20333a', s * 6.9, 0.85, 0); }
  g.add(k.mesh(mat), tekerler([5.4, 3.8, -3.8, -5.4].flatMap((x) => [[x, 0.46, 1], [x, 0.46, -1]]), 0.46, 0.2));
  return g;
}

/* ---------- kapıya giden kamyonet ---------- */

export function kamyonet() {
  const g = new T.Group(), k = new Kur(91), i = new Kur(92);
  k.kutu(3.5, 2.2, 2.05, RENK.kirmizi, -0.95, 0.55, 0); k.kutu(1.5, 1.05, 2, RENK.kirmizi, 1.75, 0.55, 0);
  const s = new T.Shape([new T.Vector2(0.78, 1.5), new T.Vector2(2.05, 1.5), new T.Vector2(1.35, 2.68), new T.Vector2(0.78, 2.72)]);
  k.ekle(new T.ExtrudeGeometry(s, { depth: 1.96, bevelEnabled: false }).translate(0, 0, -0.98), RENK.kirmizi);
  const c = new T.Shape([new T.Vector2(0.9, 1.62), new T.Vector2(1.86, 1.62), new T.Vector2(1.3, 2.52), new T.Vector2(0.9, 2.54)]);
  k.ekle(new T.ExtrudeGeometry(c, { depth: 2.02, bevelEnabled: false }).translate(0, 0, -1.01), '#1a3c46', 0, 0, 0, { golge: 0 });
  k.ekle(new T.BoxGeometry(0.06, 1.25, 1.75), '#1a3c46', 1.76, 2.08, 0, { rz: 0.535, golge: 0 });
  k.kutu(5.3, 0.22, 2.1, '#28343a', -0.1, 0.42, 0, { golge: 0 }); k.kutu(0.12, 0.4, 1.7, '#28343a', 2.5, 0.75, 0);
  i.kutu(0.05, 0.22, 0.32, '#fff0c4', 2.53, 1.05, 0.72); i.kutu(0.05, 0.22, 0.32, '#fff0c4', 2.53, 1.05, -0.72);
  // açık arka kapılar
  k.blok(1, 1.9, 0.07, RENK.kirmizi, -3.1, 1.75, 1.35, { ry: 0.5 }); k.blok(1, 1.9, 0.07, RENK.kirmizi, -3.1, 1.75, -1.35, { ry: -0.5 }); k.kutu(0.06, 1.85, 1.85, '#3a1710', -2.68, 0.75, 0, { golge: 0 });
  g.add(k.mesh(mat), isikli(i));
  const yazi = (ad) => doku(700, 330, (q, w, h) => {
    q.fillStyle = '#fffdf6'; q.textAlign = 'center';
    const i = ad.lastIndexOf(' '), S = i > 0 ? [ad.slice(0, i), ad.slice(i + 1)] : [ad];
    S.forEach((s, n) => { let p = 92; q.font = `${p}px Konteyner, Arial`; p *= Math.min(1, (w - 60) / q.measureText(s).width); q.font = `${p}px Konteyner, Arial`; q.fillText(s, w / 2, h * (S.length > 1 ? [0.44, 0.78][n] : 0.61)); });
  });
  const yan = yazi('EMRE İPEKÇİ');
  const m = new T.Mesh(new T.PlaneGeometry(3.1, 1.46), new T.MeshLambertMaterial({ map: yan, transparent: true })); m.position.set(-0.98, 1.78, 1.04); g.add(m);
  const t = tekerler([[1.65, 0.4, 0.95], [1.65, 0.4, -0.95], [-1.7, 0.4, 0.95], [-1.7, 0.4, -0.95]], 0.4, 0.25); g.add(t); g.don = (x) => t.don(x);
  g.yaz = (ad) => { m.material.map.dispose(); m.material.map = yazi(ad); };
  return g;
}

/* ---------- Karadeniz takası ---------- */

export function taka(renk) {
  const g = new T.Group(), k = new Kur(95), i = new Kur(96), N = 10, p = [], ust = [];
  const kes = (s) => ({ x: -4.2 + s * 8.4, b: 1.45 * Math.sin(Math.PI * Math.min(1, 0.16 + s * 0.84)) ** 0.75 + 0.03, y: 0.95 + 1.5 * Math.abs(s - 0.42) ** 1.9 * (s > 0.42 ? 2.1 : 1) });
  for (const yon of [1, -1]) for (let a = 0; a < N; a++) { const c = kes(a / N), d = kes((a + 1) / N); p.push(c.x, c.y, yon * c.b, c.x * 0.9, -0.4, yon * c.b * 0.5, d.x * 0.9, -0.4, yon * d.b * 0.5, c.x, c.y, yon * c.b, d.x * 0.9, -0.4, yon * d.b * 0.5, d.x, d.y, yon * d.b); ust.push(c.x, c.y - 0.22, yon * c.b, c.x, c.y - 0.22, 0, d.x, d.y - 0.22, 0, c.x, c.y - 0.22, yon * c.b, d.x, d.y - 0.22, 0, d.x, d.y - 0.22, yon * d.b); }
  for (const [v, r] of [[p, renk], [ust, '#c99a63']]) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(v, 3)); k.ekle(q, r); }
  k.kutu(2, 1.5, 1.5, RENK.krem, -1.5, 0.85, 0); k.kutu(2.3, 0.14, 1.8, renk, -1.5, 2.35, 0); k.kutu(0.06, 0.6, 1.1, '#1a3c46', -0.48, 1.5, 0, { golge: 0 }); k.kutu(1.2, 0.55, 0.06, '#1a3c46', -1.5, 1.5, 0.76, { golge: 0 });
  k.sil(0.05, 0.07, 3.6, 5, '#6d4a2c', 0.6, 0.9, 0); i.kutu(0.22, 0.22, 0.22, '#fff1c9', 0.6, 4.4, 0); i.kutu(1.1, 0.5, 0.05, '#ffd98a', -1.5, 1.52, 0.8);
  g.add(k.mesh(matCift), isikli(i));
  return g;
}

/** Karşı yönden gelen otomobiller */
export function otomobiller(n) {
  const k = new Kur(97); k.kutu(4.2, 0.75, 1.8, '#ffffff', 0, 0.35, 0, { oyna: 0 }); k.kutu(2.2, 0.62, 1.6, '#24434c', 0.2, 1.08, 0, { oyna: 0 }); k.kutu(1.9, 0.1, 1.55, '#ffffff', 0.2, 1.68, 0, { oyna: 0 });
  for (const x of [1.3, -1.3]) for (const z of [0.82, -0.82]) k.ekle(new T.CylinderGeometry(0.34, 0.34, 0.22, 9).rotateX(Math.PI / 2), '#1b2225', x, 0.34, z, { golge: 0, oyna: 0 });
  const R = ['#e8e4d8', '#2a6f7a', '#c9ccc6', '#efb32a', '#7a8b90'];
  return sur(k.geo(), mat, n, (i) => R[i % R.length], { renk: true });
}
export { isikli };
