// Konteyner istifi: özdeş kutuları bir dikdörtgenler prizmasına yerleştirir. Ölçüler milimetre.
// Taban deseni giyotin kesimli dinamik programlama ile bulunur; kutular yatırılabiliyorsa
// üç dilimleme yönü (kat kat, boydan duvar, enden duvar) denenir, en çok sığdıran seçilir.

const raster = (a, b, en) => { const v = new Uint8Array(en + 1); v[0] = 1; for (let i = 1; i <= en; i++) if ((i >= a && v[i - a]) || (i >= b && v[i - b])) v[i] = 1; const r = []; for (let i = 0; i <= en; i++) if (v[i]) r.push(i); return r; };
const altina = (R, en) => { const t = new Int32Array(en + 1); let k = 0; for (let i = 0; i <= en; i++) { while (k + 1 < R.length && R[k + 1] <= i) k++; t[i] = k; } return t; };

/** X×Y düzleme a×b dikdörtgenler (çevrilebilir). → {n, liste:[x,y,gx,gy]…} */
export function desen(X, Y, a, b) {
  if (Math.min(a, b) > Math.min(X, Y) || Math.max(a, b) > Math.max(X, Y)) { if (!((a <= X && b <= Y) || (b <= X && a <= Y))) return { n: 0, liste: [] }; }
  const RX = raster(a, b, X), RY = raster(a, b, Y), nx = RX.length, ny = RY.length;
  if (nx * ny * (nx + ny) > 9e7 || nx * ny > 1.5e6) return ikiBlok(X, Y, a, b);
  const AX = altina(RX, X), AY = altina(RY, Y), F = new Int32Array(nx * ny), K = new Int32Array(nx * ny); // K: 0 yok, 1/2 düz dizi, >2 kesim
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = RX[i], y = RY[j], d1 = Math.floor(x / a) * Math.floor(y / b), d2 = Math.floor(x / b) * Math.floor(y / a);
    let en = d1, k = d1 ? 1 : 0; if (d2 > en) { en = d2; k = 2; }
    const ust = Math.floor((x * y) / (a * b));
    for (let c = 1; en < ust && RX[c] * 2 <= x; c++) { const f = F[c * ny + j] + F[AX[x - RX[c]] * ny + j]; if (f > en) { en = f; k = 4 + c * 2; } }
    for (let c = 1; en < ust && RY[c] * 2 <= y; c++) { const f = F[i * ny + c] + F[i * ny + AY[y - RY[c]]]; if (f > en) { en = f; k = 5 + c * 2; } }
    F[i * ny + j] = en; K[i * ny + j] = k;
  }
  const liste = [], yigin = [[nx - 1, ny - 1, 0, 0]];
  while (yigin.length) {
    const [i, j, x0, y0] = yigin.pop(), k = K[i * ny + j]; if (!k) continue;
    if (k === 1) dizi(liste, RX[i], RY[j], a, b, x0, y0); else if (k === 2) dizi(liste, RX[i], RY[j], b, a, x0, y0);
    else if (k & 1) { const c = (k - 5) / 2; yigin.push([i, c, x0, y0], [i, AY[RY[j] - RY[c]], x0, y0 + RY[c]]); }
    else { const c = (k - 4) / 2; yigin.push([c, j, x0, y0], [AX[RX[i] - RX[c]], j, x0 + RX[c], y0]); }
  }
  return { n: liste.length, liste };
}
function dizi(L, X, Y, a, b, x0, y0) { const n = Math.floor(X / a), m = Math.floor(Y / b); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) L.push([x0 + i * a, y0 + j * b, a, b]); }
/** Çok küçük kutular için hızlı yol: iki yönlü iki blok */
function ikiBlok(X, Y, a, b) {
  const say = (x, y, p, q) => Math.floor(x / p) * Math.floor(y / q); let en = [-1];
  for (const [p, q] of [[a, b], [b, a]]) {
    for (let i = 0, m = Math.floor(X / p); i <= m; i++) { const n = i * Math.floor(Y / q) + say(X - i * p, Y, q, p); if (n > en[0]) en = [n, 0, i, p, q]; }
    for (let i = 0, m = Math.floor(Y / q); i <= m; i++) { const n = i * Math.floor(X / p) + say(X, Y - i * q, q, p); if (n > en[0]) en = [n, 1, i, p, q]; }
  }
  const [, yon, i, p, q] = en, L = [];
  if (yon === 0) { dizi(L, i * p, Y, p, q, 0, 0); dizi(L, X - i * p, Y, q, p, i * p, 0); } else { dizi(L, X, i * q, p, q, 0, 0); dizi(L, X, Y - i * q, q, p, 0, i * q); }
  return { n: L.length, liste: L };
}
/** Toplam kalınlığı S'yi aşmadan en çok kutu veren dilim dizisi (sınırsız sırt çantası) */
function dilimle(S, secenek) {
  const D = secenek.filter((d) => d.n > 0 && d.kal <= S); if (!D.length) return { n: 0, dilim: [] };
  const F = new Int32Array(S + 1), K = new Int16Array(S + 1).fill(-1);
  for (let s = 1; s <= S; s++) { F[s] = F[s - 1]; K[s] = -1; D.forEach((d, i) => { if (d.kal <= s && F[s - d.kal] + d.n > F[s]) { F[s] = F[s - d.kal] + d.n; K[s] = i; } }); }
  const dilim = []; for (let s = S; s > 0;) if (K[s] < 0) s--; else { dilim.push(D[K[s]]); s -= D[K[s]].kal; }
  return { n: F[S], dilim: dilim.sort((p, q) => q.n / q.kal - p.n / p.kal || q.kal - p.kal) };
}
/**
 * @param {{L:number,W:number,H:number}} ic iç ölçü: x uzunluk, z en, y yükseklik
 * @param {{l:number,w:number,h:number}} k kutu
 * @returns {{n:number, kutular:Array<[x,y,z,dx,dy,dz]>}}
 */
export function istifle(ic, k, { yatir = false, ustuste = true, pay = 0 } = {}) {
  const { L, W, H } = ic, l = k.l + pay, w = k.w + pay, h = k.h + pay, S = yatir ? [[l, w, h], [l, h, w], [w, h, l]] : [[l, w, h]]; // [taban a, taban b, kalınlık]
  let en = { n: 0, kur: null };
  const kat = S.filter((s) => s[2] <= H).map(([a, b, kal]) => ({ kal, ...desen(L, W, a, b) }));
  if (!ustuste) { const d = kat.sort((a, b) => b.n - a.n)[0]; if (d?.n) en = { n: d.n, kur: () => d.liste.map(([x, z, a, b]) => [x, 0, z, a, d.kal, b]) }; }
  else {
    const d = dilimle(H, kat);
    if (d.n) en = { n: d.n, kur: () => { let y = 0; return d.dilim.flatMap((t) => { const o = t.liste.map(([x, z, a, b]) => [x, y, z, a, t.kal, b]); y += t.kal; return o; }); } };
    if (yatir) {
      const e = dilimle(L, S.map(([a, b, kal]) => ({ kal, ...desen(W, H, a, b) }))); // enine duvarlar
      if (e.n > en.n) en = { n: e.n, kur: () => { let x = 0; return e.dilim.flatMap((t) => { const o = t.liste.map(([z, y, a, b]) => [x, y, z, t.kal, b, a]); x += t.kal; return o; }); } };
      const f = dilimle(W, S.map(([a, b, kal]) => ({ kal, ...desen(L, H, a, b) }))); // boyuna duvarlar
      if (f.n > en.n) en = { n: f.n, kur: () => { let z = 0; return f.dilim.flatMap((t) => { const o = t.liste.map(([x, y, a, b]) => [x, y, z, a, b, t.kal]); z += t.kal; return o; }); } };
    }
  }
  return { n: en.n, kutular: en.kur ? cokert(en.kur()) : [] };
}
/** Altı boş kalan kutuyu desteğine indirir */
function cokert(K) {
  K.sort((a, b) => a[1] - b[1]); if (K.length > 6000 || !K.some((k) => k[1] > 0)) return K;
  for (let i = 0; i < K.length; i++) { const a = K[i]; if (!a[1]) continue; let y = 0; for (let j = 0; j < i; j++) { const b = K[j]; if (b[1] + b[4] > y && b[1] + b[4] <= a[1] && a[0] < b[0] + b[3] && b[0] < a[0] + a[3] && a[2] < b[2] + b[5] && b[2] < a[2] + a[5]) y = b[1] + b[4]; } a[1] = y; }
  return K;
}
/** Kapıdan geçer mi: iki ölçüsü kapı açıklığına sığmalı */
export function gecer(kapi, k, yatir) {
  if (!kapi) return true; const { en, yuk } = kapi, sig = (a, b) => a <= en && b <= yuk;
  if (sig(k.w, k.h) || sig(k.l, k.h)) return true;
  return yatir && (sig(k.h, k.w) || sig(k.h, k.l) || sig(k.l, k.w) || sig(k.w, k.l));
}
export const BIRIM = {
  y20: { ad: '20’lik', uzun: '20’lik konteyner', L: 5900, W: 2352, H: 2395, kapi: { en: 2340, yuk: 2292 }, kg: 28130, m3: 33.2, kod: '22G1' },
  y40: { ad: '40’lık', uzun: '40’lık konteyner', L: 12032, W: 2352, H: 2395, kapi: { en: 2340, yuk: 2292 }, kg: 28750, m3: 67.7, kod: '42G1' },
  hc: { ad: '40’lık yüksek', uzun: '40’lık yüksek konteyner (high cube)', L: 12032, W: 2350, H: 2700, kapi: { en: 2340, yuk: 2597 }, kg: 28600, m3: 76.3, kod: '45G1' },
  dorse: { ad: 'Tır dorsesi', uzun: '13,60’lık dorse', L: 13600, W: 2450, H: 2700, kapi: null, kg: 26000, m3: 90, kod: '13,60' },
};
