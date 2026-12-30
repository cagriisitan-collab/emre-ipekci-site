// Rota hesabı. Deniz, kara, demir ve hava yolu ağlarını tek ağda birleştirir, iki nokta arasındaki seçenekleri bulur.
// Sayfadan bağımsızdır: veriyi metin olarak alır, düz nesneler döndürür. Verinin nasıl hazırlandığı README'de yazar.
const HARF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', DEG = new Uint8Array(128);
for (let i = 0; i < 64; i++) DEG[HARF.charCodeAt(i)] = i;
/** Harflerle yazılmış sayıları sırayla okur: u işaretsiz, s işaretli */
export function okur(m) {
  let i = 0; const u = () => { let n = 0, k = 0, d; do { d = DEG[m.charCodeAt(i++)]; n |= (d & 31) << k; k += 5; } while (d & 32); return n; };
  return { u, s: () => { const n = u(); return n & 1 ? -(n + 1) / 2 : n / 2; }, bitti: () => i >= m.length };
}
const RAD = Math.PI / 180;
/** Büyük çember uzaklığı, km */
export function kmOl(x1, y1, x2, y2) { const a = Math.sin(((y2 - y1) * RAD) / 2), b = Math.sin(((x2 - x1) * RAD) / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(a * a + Math.cos(y1 * RAD) * Math.cos(y2 * RAD) * b * b))); }
/** Büyük çember üstünde f payındaki nokta */
export function ara(x1, y1, x2, y2, f) {
  const a = y1 * RAD, b = y2 * RAD, u = x1 * RAD, v = x2 * RAD, d = kmOl(x1, y1, x2, y2) / 6371; if (d < 1e-9) return [x1, y1];
  const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d), x = A * Math.cos(a) * Math.cos(u) + B * Math.cos(b) * Math.cos(v), y = A * Math.cos(a) * Math.sin(u) + B * Math.cos(b) * Math.sin(v), z = A * Math.sin(a) + B * Math.sin(b);
  return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
}

/** Ağ dosyası: düğümler, ülkeleri, kenarlar (uçlar, km, bayrak, ara noktalar) */
function agOku(metin) {
  const [bas, dg, ul, kn] = metin.split('\n'), [n, m] = bas.split(' ').map(Number), X = new Float32Array(n), Y = new Float32Array(n);
  let r = okur(dg), x = 0, y = 0; for (let i = 0; i < n; i++) { x += r.s(); y += r.s(); X[i] = x / 100; Y[i] = y / 100; }
  let U = null, ulkeler = []; if (ul) { const [l, s] = ul.split(' '); ulkeler = l.split(','); U = new Uint8Array(n); r = okur(s); for (let i = 0; i < n;) { const c = r.u(), k = r.u(); U.fill(c, i, i + k); i += k; } }
  const a = new Int32Array(m), b = new Int32Array(m), km = new Float32Array(m), f = new Uint16Array(m), p = new Int32Array(m + 1), px = [], py = [];
  r = okur(kn); let u = 0; for (let e = 0; e < m; e++) {
    u += r.u(); a[e] = u; b[e] = u + r.u(); km[e] = r.u(); f[e] = r.u(); let k = r.u(); x = Math.round(X[u] * 100); y = Math.round(Y[u] * 100);
    while (k--) { x += r.s(); y += r.s(); px.push(x / 100); py.push(y / 100); } p[e + 1] = px.length;
  }
  return { n, m, X, Y, U, ulkeler, a, b, km, f, p, px, py };
}
/** Kenarın bütün noktaları, a ucundan b ucuna */
const cizgi = (g, e) => { const L = [[g.X[g.a[e]], g.Y[g.a[e]]]]; for (let i = g.p[e]; i < g.p[e + 1]; i++) L.push([g.px[i], g.py[i]]); L.push([g.X[g.b[e]], g.Y[g.b[e]]]); return L; };

/** Bir noktaya en yakın yolu bulmak için bir derecelik gözler */
function gozle(g) {
  const goz = new Map(), ekle = (x, y, e) => { const k = (Math.floor(y) + 90) * 360 + ((Math.floor(x) + 540) % 360); const L = goz.get(k); if (!L) goz.set(k, [e]); else if (L[L.length - 1] !== e) L.push(e); };
  for (let e = 0; e < g.m; e++) { const L = cizgi(g, e); for (let i = 1; i < L.length; i++) { const [x1, y1] = L[i - 1], [x2, y2] = L[i], n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2) || 1; for (let j = 0; j <= n; j++) ekle(x1 + ((x2 - x1) * j) / n, y1 + ((y2 - y1) * j) / n, e); } }
  return goz;
}
/** (x, y) noktasına en yakın kenar ve üstündeki yer. feribotlar sayılmaz → {e, x, y, d: uzaklık km, a: a ucuna km, b: b ucuna km, i} */
function enYakin(g, goz, x, y, azami) {
  const k = Math.cos(y * RAD), halka = Math.min(4, Math.ceil(azami / 111 / Math.max(k, 0.2))), gor = new Set(); let en = null;
  for (let dy = -halka; dy <= halka; dy++) for (let dx = -halka; dx <= halka; dx++) for (const e of goz.get((Math.floor(y) + dy + 90) * 360 + ((Math.floor(x) + dx + 540) % 360)) || []) {
    if (gor.has(e) || g.f[e] & 1) continue; gor.add(e); const L = cizgi(g, e);
    for (let i = 1; i < L.length; i++) {
      const [x1, y1] = L[i - 1], [x2, y2] = L[i], ax = (x2 - x1) * k, ay = y2 - y1, u = ax * ax + ay * ay, t = u ? Math.max(0, Math.min(1, ((x - x1) * k * ax + (y - y1) * ay) / u)) : 0, qx = x1 + (x2 - x1) * t, qy = y1 + ay * t, d = Math.hypot((x - qx) * k, y - qy) * 111.2;
      if (!en || d < en.d) en = { e, x: qx, y: qy, d, i };
    }
  }
  if (!en || en.d > azami) return null;
  const L = cizgi(g, en.e); let once = 0, top = 0; for (let i = 1; i < L.length; i++) { const u = kmOl(...L[i - 1], ...L[i]); top += u; if (i < en.i) once += u; else if (i === en.i) once += kmOl(...L[i - 1], en.x, en.y); }
  const o = g.km[en.e] / Math.max(top, 0.01); return { ...en, a: once * o, b: Math.max(0, top - once) * o };
}

/* Kenar türleri: 0 kara, 1 demir, 2 deniz, 3 feribot, 4 konteyner limanından yola, 5 raya, 6 gardan yola, 7 raya, 8 öteki limanlardan yola, 9 raya */
export const GECITLER = ['bogazlar', 'suveys', 'babulmendep', 'hurmuz', 'malakka', 'cebelitarik', 'panama', 'umit', 'kuzey', 'horn', 'kiel', 'mans', 'sunda'];
const HAZAR = 9; // liman dosyasının sonundaki Hazar limanları
const PANAMA = 1 << GECITLER.indexOf('panama'); // havuzların boyu ve su çekimi sınırlı: ancak en az 3000 km kısaltıyorsa seçilir

/** Metin dosyalarından bütün dünyayı kurar */
export function kur(D) {
  const kara = agOku(D.kara), ray = agOku(D.ray), deniz = agOku(D.deniz), satir = (m) => m.trimEnd().split('\n').map((s) => s.split('|'));
  const liman = satir(D.liman).map(([ad, kod, ulke, t, k, kd, r, rd], i) => ({ ad: `${ad} Limanı`, kod, ulke, kont: t[0] === '1', boy: +t[1], k: k ? +k : -1, kd: +kd, r: r ? +r : -1, rd: +rd, x: deniz.X[i], y: deniz.Y[i] }));
  const gar = satir(D.gar).map(([ad, ulke, k, kd, r, rd]) => ({ ad: `${ad} Garı`, ulke, k: +k, kd: +kd, r: +r, rd: +rd, x: ray.X[+r], y: ray.Y[+r] }));
  const hava = satir(D.hava).map(([ad, kod, ulke, y, x, b, p]) => ({ ad, kod, ulke, x: x / 100, y: y / 100, buyuk: b === '1', pist: +p || 0 }));
  const R0 = kara.n, S0 = R0 + ray.n, G0 = S0 + deniz.n, N = G0 + gar.length, A = [], B = [], KM = [], T = [], M = [], G = [], E = [];
  const ekle = (a, b, km, t, m, g, e) => { A.push(a); B.push(b); KM.push(km); T.push(t); M.push(m); G.push(g); E.push(e); };
  for (let e = 0; e < kara.m; e++) ekle(kara.a[e], kara.b[e], kara.km[e], kara.f[e] & 1 ? 3 : 0, 1 + (kara.f[e] >> 1) / 10, 0, e);
  for (let e = 0; e < ray.m; e++) ekle(R0 + ray.a[e], R0 + ray.b[e], ray.km[e], 1, 1 + (ray.f[e] >> 1) / 10, 0, e);
  for (let e = 0; e < deniz.m; e++) ekle(S0 + deniz.a[e], S0 + deniz.b[e], deniz.km[e], 2, 1 + (deniz.f[e] & PANAMA ? 3000 / deniz.km[e] : 0), deniz.f[e], e);
  liman.forEach((l, i) => { if (l.k >= 0) ekle(S0 + i, l.k, Math.max(1, l.kd), l.kont ? 4 : 8, 1, 0, i); if (l.r >= 0) ekle(S0 + i, R0 + l.r, Math.max(1, l.rd), l.kont ? 5 : 9, 1, 0, i); });
  gar.forEach((l, i) => { ekle(G0 + i, l.k, Math.max(1, l.kd), 6, 1, 0, i); ekle(G0 + i, R0 + l.r, Math.max(1, l.rd), 7, 1, 0, i); });
  const m = A.length, bas = new Int32Array(N + 1), uc = new Int32Array(2 * m), kn = new Int32Array(2 * m); for (let e = 0; e < m; e++) { bas[A[e] + 1]++; bas[B[e] + 1]++; } for (let i = 0; i < N; i++) bas[i + 1] += bas[i];
  const yer = bas.slice(); for (let e = 0; e < m; e++) { uc[yer[A[e]]] = B[e]; kn[yer[A[e]]++] = e; uc[yer[B[e]]] = A[e]; kn[yer[B[e]]++] = e; }
  const acik = maskeOku(D.acik), hazar = new Uint8Array(deniz.n); for (let i = liman.length - HAZAR; i < liman.length; i++) hazar[i] = 1;
  return { kara, ray, deniz, liman, gar, hava, R0, S0, G0, N, bas, uc, kn, a: Int32Array.from(A), b: Int32Array.from(B), km: Float32Array.from(KM), tur: Uint8Array.from(T), kat: Float32Array.from(M), gecit: Uint16Array.from(G), oz: Int32Array.from(E), acik, hazar, karaGoz: gozle(kara), hazarKod: new Set(liman.slice(-HAZAR).map((l) => l.kod)) };
}
/** Açık deniz ızgarası: beşte bir derecelik göz; içinde ve hemen çevresinde kara yoksa 1 */
function maskeOku(metin) { const L = metin.split('\n'), H = 900, W = 1800, a = new Uint8Array(H * W); for (let y = 0; y < H; y++) { if (!L[y]) continue; const r = okur(L[y]); let x = 0, v = 0; while (x < W) { const n = r.bitti() ? W - x : r.u(); if (v) a.fill(1, y * W + x, y * W + x + n); x += n; v = 1 - v; } } return a; }

/* ---------- en kısa yol ---------- */
/** kaynak: [[düğüm, başlangıç bedeli]]; bedel: {k: tür başına km çarpanı, c: tür başına sabit bedel, kapali: geçit bitleri, yalniz: yalnız Hazar'da deniz} */
function yuru(W, kaynak, { k, c, kapali = 0, yalniz = false }) {
  const { N, bas, uc, kn, km, tur, kat, gecit, S0, hazar } = W, d = new Float64Array(N).fill(Infinity), on = new Int32Array(N).fill(-1), bit = new Uint8Array(N), yd = [], yn = []; // yığın: uzaklık ve düğüm
  const koy = (x, v) => { let i = yd.length; yd.push(x); yn.push(v); while (i) { const p = (i - 1) >> 1; if (yd[p] <= x) break; yd[i] = yd[p]; yn[i] = yn[p]; i = p; } yd[i] = x; yn[i] = v; };
  const al = () => { const r = yn[0], x = yd.pop(), v = yn.pop(), n = yd.length; if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && yd[q + 1] < yd[q]) q++; if (yd[q] >= x) break; yd[i] = yd[q]; yn[i] = yn[q]; i = q; } yd[i] = x; yn[i] = v; } return r; };
  for (const [v, x] of kaynak) if (x < d[v]) { d[v] = x; koy(x, v); }
  while (yd.length) { const v = al(); if (bit[v]) continue; bit[v] = 1; const dv = d[v];
    for (let i = bas[v]; i < bas[v + 1]; i++) { const e = kn[i], t = tur[e], q = k[t]; if (q === Infinity || gecit[e] & kapali) continue; const u = uc[i]; if (bit[u] || (yalniz && t === 2 && !(hazar[v - S0] && hazar[u - S0]))) continue; const x = dv + km[e] * q * kat[e] + c[t]; if (x < d[u]) { d[u] = x; on[u] = e; koy(x, u); } } }
  return { d, on };
}
/** Bulunan yolun kenarları, başından sonuna: [[kenar, nereden, nereye]] */
function izle(W, { on }, v) { const L = []; while (on[v] >= 0) { const e = on[v], u = W.a[e] === v ? W.b[e] : W.a[e]; L.push([e, u, v]); v = u; } return { bas: v, L: L.reverse() }; }

/* ---------- açık denizde kestirme ---------- */
const acikMi = (W, x, y) => W.acik[Math.min(899, Math.floor((90 - y) * 5)) * 1800 + ((Math.floor((x + 180) * 5) % 1800) + 1800) % 1800] === 1;
const gorur = (W, [x1, y1], [x2, y2]) => { const n = Math.ceil(kmOl(x1, y1, x2, y2) / 14) + 1; for (let i = 0; i <= n; i++) { const [x, y] = ara(x1, y1, x2, y2, i / n); if (!acikMi(W, x, y)) return false; } return true; };
/** Deniz ağının köşeli çizgisini, arada kara yoksa büyük çember yayıyla kısaltır */
function ger(W, P) {
  const ac = P.map(([x, y]) => acikMi(W, x, y)), L = [P[0]]; let i = 0;
  while (i < P.length - 1) { let k = i + 1; if (ac[i]) for (let j = P.length - 1; j > i + 1; j--) if (ac[j] && gorur(W, P[i], P[j])) { k = j; break; } L.push(P[k]); i = k; } return L;
}
/** Uzun parçaların arasına büyük çember noktaları koyar, boylamı 180'de kesmeden sürdürür: haritada düzgün çizilsin */
export function sik(P, adim = 120) {
  const L = [P[0].slice()]; for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i], n = Math.max(1, Math.ceil(kmOl(x1, y1, x2, y2) / adim)); for (let j = 1; j <= n; j++) { const [x, y] = j === n ? [x2, y2] : ara(x1, y1, x2, y2, j / n), o = L[L.length - 1][0]; L.push([x + Math.round((o - x) / 360) * 360, y]); } } return L;
}

/* ---------- bacaklar ---------- */
const AD = ['kara', 'demir', 'deniz', 'kara', 'kara', 'demir', 'kara', 'demir', 'kara', 'demir'];
/** Kenar dizisini taşıma türüne göre bacaklara ayırır */
function bacakla(W, { L }) {
  const { S0, R0, G0, tur, oz, km, gecit } = W, cik = []; let b = null;
  const dugum = (v) => (v >= G0 ? { t: 'g', ...W.gar[v - G0] } : v >= S0 ? (v - S0 < W.liman.length ? { t: 'l', ...W.liman[v - S0] } : null) : null);
  for (const [e, u, v] of L) {
    const t = tur[e], ad = AD[t];
    if (!b || b.tur !== ad) { b = { tur: ad, km: 0, feribot: 0, P: [], ulkeler: [], gecitler: [], bas: dugum(u), son: null }; cik.push(b); }
    b.km += km[e]; if (t === 3) b.feribot += km[e]; if (gecit[e]) GECITLER.forEach((k, i) => { if ((gecit[e] >> i) & 1 && !b.gecitler.includes(k)) b.gecitler.push(k); }); b.son = dugum(v);
    if (t <= 3) { const g = t === 1 ? W.ray : t === 2 ? W.deniz : W.kara, k = t === 1 ? R0 : t === 2 ? S0 : 0, C = cizgi(g, oz[e]); if (g.a[oz[e]] + k !== u) C.reverse(); b.P.push(...(b.P.length ? C.slice(1) : C)); if (g.U) for (const w of [u, v]) { const c = g.ulkeler[g.U[w - k]]; if (c !== '--' && b.ulkeler[b.ulkeler.length - 1] !== c) b.ulkeler.push(c); } }
    else { const h = t === 6 || t === 7 ? W.gar[oz[e]] : W.liman[oz[e]], n = t % 2 === 0 ? [W.kara.X[h.k], W.kara.Y[h.k]] : [W.ray.X[h.r], W.ray.Y[h.r]], C = u >= S0 ? [[h.x, h.y], n] : [n, [h.x, h.y]]; b.P.push(...(b.P.length ? C.slice(1) : C)); }
  }
  for (const x of cik) if (x.tur === 'deniz') { x.hazar = W.hazarKod.has(x.bas?.kod); x.P = ger(W, x.P); x.km = 0; for (let i = 1; i < x.P.length; i++) x.km += kmOl(...x.P[i - 1], ...x.P[i]); }
  return cik;
}

/* ---------- yerin ağa bağlanışı ---------- */
/** y: {t: s kent | l liman | h havalimanı, x, y, kod}. → kara: [[düğüm, km]], liman düğümü, yapıştığı yol */
function yerles(W, y) {
  if (y.t === 'l') { const i = W.liman.findIndex((l) => (y.kod ? l.kod === y.kod : kmOl(l.x, l.y, y.x, y.y) < 3)); if (i >= 0) { const l = W.liman[i]; return { y, liman: i, kara: l.k >= 0 ? [[l.k, l.kd]] : [], ray: l.r >= 0 ? [[W.R0 + l.r, l.rd]] : [] }; } }
  const q = enYakin(W.kara, W.karaGoz, y.x, y.y, 70); return { y, yol: q, kara: q ? [[W.kara.a[q.e], q.d * 1.3 + q.a], [W.kara.b[q.e], q.d * 1.3 + q.b]] : [], ray: [] };
}
/** Yanı başındaki limanlar: yol ağı dolaştırıyorsa doğrudan gidilir. Kara yolu olmayan yerde (küçük ada) daha uzağa bakılır */
const yakinLiman = (W, Q) => (Q.liman !== undefined ? [[W.S0 + Q.liman, 0]] : W.liman.map((l, i) => [W.S0 + i, kmOl(l.x, l.y, Q.y.x, Q.y.y) * 1.4]).filter(([, d]) => d < (Q.kara.length ? 35 : 120)));
/** Yolun başına ve sonuna yerin kendisini ekler */
function uclar(W, B, O, V, basKm, sonKm) {
  const ilk = B[0], son = B[B.length - 1];
  if (ilk.tur === 'kara' || ilk.tur === 'demir') { ilk.km += basKm; ilk.P.unshift([O.y.x, O.y.y]); } if (son.tur === 'kara' || son.tur === 'demir') { son.km += sonKm; son.P.push([V.y.x, V.y.y]); }
  ilk.bas = { ...O.y, yer: true }; son.son = { ...V.y, yer: true }; return B;
}
const enIyi = (R, L) => { let en = null; for (const [v, x] of L) { const t = R.d[v] + x; if (t < Infinity && (!en || t < en.t)) en = { t, v, x }; } return en; };
const SONSUZ = Infinity, yok = null, SONSUZ10 = Array(10).fill(Infinity), SIFIR10 = Array(10).fill(0);

/** Yalnız kara yolu */
function karaYolu(W, O, V, R) {
  if (!O.kara.length || !V.kara.length) return yok; const k = enIyi(R, V.kara), q = O.yol, r = V.yol;
  if (q && r && q.e === r.e) { const d = Math.abs(q.a - r.a) + (q.d + r.d) * 1.3; if (!k || d < k.t) { const L = cizgi(W.kara, q.e), [i, j] = q.a <= r.a ? [q, r] : [r, q], P = [[i.x, i.y], ...L.slice(i.i, j.i), [j.x, j.y]]; if (q.a > r.a) P.reverse(); return uclar(W, [{ tur: 'kara', km: Math.abs(q.a - r.a), feribot: 0, P, ulkeler: [O.y.cc], gecitler: [] }], O, V, q.d * 1.3, r.d * 1.3); } }
  if (!k) return yok; const Y = izle(W, R, k.v); if (!Y.L.length) return yok; return uclar(W, bacakla(W, Y), O, V, O.kara.find(([v]) => v === Y.bas)?.[1] ?? 0, k.x);
}
/** Demir yolu ağırlıklı: kara yolu yalnız uçlarda, deniz yalnız Hazar'da */
function demirYolu(W, O, V) {
  const R = yuru(W, [...O.kara.map(([v, d]) => [v, d * 3]), ...O.ray], { k: [3, 1, 1, 3, 3, 1, 3, 1, 3, 1], c: [0, 0, 0, 30, 60, 60, 30, 30, 90, 90], yalniz: true }), h = [...V.kara.map(([v, d]) => [v, d * 3]), ...V.ray], k = enIyi(R, h); if (!k) return yok;
  const Y = izle(W, R, k.v); if (!Y.L.length) return yok; const g = (L, v) => (L.ray.find((x) => x[0] === v) ?? L.kara.find((x) => x[0] === v))?.[1] ?? 0, B = uclar(W, bacakla(W, Y), O, V, g(O, Y.bas), g(V, k.v)), t = B.reduce((s, b) => s + b.km, 0), r = B.reduce((s, b) => s + (b.tur === 'demir' ? b.km : 0), 0); return r / t < 0.5 ? yok : B;
}
/** Deniz ağırlıklı: limana ve limandan kara yoluyla. Limanı seçerken bir kilometre kara yolu, uzun seferde on dört, kısa seferde beş kilometre deniz yolu sayılır */
function denizYolu(W, O, V, kapali, uzak) {
  const { S0, liman } = W, pay = uzak < 1500 ? 0.2 : uzak < 4000 ? 0.12 : 0.07, kose = { k: SONSUZ10.map((x, i) => (i === 0 || i === 4 || i === 8 ? 1 : i === 3 ? 1.2 : x)), c: SIFIR10.map((x, i) => (i === 3 ? 20 : x)) };
  const yak = [yakinLiman(W, O), yakinLiman(W, V)], [A, Z] = [O, V].map((Q, i) => yuru(W, [...yak[i], ...Q.kara], kose)), ceza = (Q, i) => (Q.liman === i ? 0 : 60 + (liman[i].kont ? 0 : 120) + (liman[i].boy < 2 ? 40 : 0));
  const kay = []; for (let i = 0; i < liman.length; i++) if (A.d[S0 + i] < SONSUZ) kay.push([S0 + i, A.d[S0 + i] + ceza(O, i)]);
  const D = yuru(W, kay, { k: SONSUZ10.map((x, i) => (i === 2 ? pay : x)), c: SIFIR10, kapali }); let en = null;
  for (let i = 0; i < liman.length; i++) { const v = S0 + i, t = D.d[v] + Z.d[v] + ceza(V, i); if (D.on[v] >= 0 && t < SONSUZ && (!en || t < en.t)) en = { t, v }; } if (!en) return yok;
  const Y = izle(W, D, en.v), a = izle(W, A, Y.bas), z = izle(W, Z, en.v), basKm = (Q, L, v) => (Q.kara.find((x) => x[0] === v) ?? L.find((x) => x[0] === v))?.[1] ?? 0, l = (v) => ({ t: 'l', ...liman[v - S0] });
  const kol = (Q, i, y, v) => { if (y.L.length) { const B = bacakla(W, y); B[0].km += basKm(Q, yak[i], y.bas); B[0].P.unshift([Q.y.x, Q.y.y]); return B[0]; } const d = basKm(Q, yak[i], v), h = liman[v - S0]; return d ? { tur: 'kara', km: d, feribot: 0, P: [[Q.y.x, Q.y.y], [h.x, h.y]], ulkeler: [], gecitler: [] } : null; };
  const o = kol(O, 0, a, Y.bas), s = kol(V, 1, z, en.v), B = bacakla(W, Y); if (o) { o.son = l(Y.bas); B.unshift(o); } if (s) { s.P.reverse(); s.ulkeler.reverse(); s.bas = l(en.v); B.push(s); }
  B[0].bas = { ...O.y, yer: true }; B[B.length - 1].son = { ...V.y, yer: true }; const top = B.reduce((x, b) => x + b.km, 0), dn = B.reduce((x, b) => x + (b.tur === 'deniz' ? b.km : 0), 0); return dn / top < 0.25 ? yok : B; // yolun çoğu karadaysa bu bir deniz yolu değildir
}
/** Bütün yolların serbest birleşimi: ton başına salım en az olsun */
function azSalim(W, O, V, { kapali, modlar, g }) {
  const s = (a, x) => (a ? x : SONSUZ), R = yuru(W, [...(O.liman !== undefined && modlar.deniz ? [[W.S0 + O.liman, 0]] : []), ...O.kara.map(([v, d]) => [v, d * g.kara]), ...O.ray.map(([v, d]) => [v, d * g.demir])], { k: [g.kara, s(modlar.demir, g.demir), s(modlar.deniz, g.deniz), g.feribot, g.kara, s(modlar.demir, g.demir), g.kara, s(modlar.demir, g.demir), g.kara, s(modlar.demir, g.demir)], c: [0, 0, 0, 0.5, 3, 3, 1.5, 1.5, 12, 12], kapali });
  const h = [...V.kara.map(([v, d]) => [v, d * g.kara]), ...V.ray.map(([v, d]) => [v, d * g.demir]), ...(V.liman !== undefined ? [[W.S0 + V.liman, 0]] : [])], k = enIyi(R, h); if (!k) return yok;
  const Y = izle(W, R, k.v); if (!Y.L.length) return yok; const m = (Q, v) => (Q.kara.find((x) => x[0] === v) ?? Q.ray.find((x) => x[0] === v))?.[1] ?? 0; return uclar(W, bacakla(W, Y), O, V, m(O, Y.bas), m(V, k.v));
}
// Kargo trafiği yoğun havalimanları: yakınlık birbirine yakınsa bunlar seçilir
const KARGO = new Set('IST ESB ADB FRA LEJ CGN LGG LUX AMS BRU CDG LHR STN EMA MXP MAD ZAZ VIE BUD WAW CPH HEL SVO HKG PVG PEK CAN SZX CTU CGO ICN NRT KIX TPE SIN KUL BKK CGK MNL SGN HAN DEL BOM MAA BLR KHI DAC CMB DXB DWC AUH DOH JED RUH TLV TBS GYD ALA TAS IKA CAI ADD NBO JNB LOS CMN MEM SDF ANC LAX ORD MIA JFK EWR ATL CVG DFW IND PHL SFO SEA HNL YYZ YVR MEX GRU VCP BOG SCL LIM EZE SYD MEL AKL'.split(' '));
/** Hava yolu: iki uçtaki uygun havalimanı ve aradaki büyük çember. Uçuş mesafesine salım hesabının kuralı gereği 95 km eklenir */
function havaYolu(W, O, V, RO, RV) {
  const sec = (Q, R) => {
    if (Q.y.t === 'h') { const h = W.hava.find((a) => a.kod === Q.y.kod) || Q.y; return { h, d: 0 }; }
    let en = null; for (const h of W.hava) { const u = kmOl(h.x, h.y, Q.y.x, Q.y.y); if (u > 420) continue; let d = null, q = null; if (Q.kara.length) { q = enYakin(W.kara, W.karaGoz, h.x, h.y, 30); if (q) d = Math.min(R.d[W.kara.a[q.e]] + q.a, R.d[W.kara.b[q.e]] + q.b) + q.d * 1.3; } if (Q.yol && q && q.e === Q.yol.e) d = Math.min(d, Math.abs(q.a - Q.yol.a) + (q.d + Q.yol.d) * 1.3); if (d === null || d === Infinity) { if (u > 60) continue; d = u * 1.3; q = null; } let duz = !q; if (u < 30 && u * 1.4 < d) { d = u * 1.4; duz = true; } const t = d + (h.buyuk ? 0 : 60) - (KARGO.has(h.kod) ? 60 : 0) + (h.pist && h.pist < (uzun ? 27 : 18) ? 250 : 0) + (uzun && !h.buyuk ? 60 : 0); if (!en || t < en.t) en = { t, h, d, q: duz ? null : q }; } return en;
  }, uzun = kmOl(O.y.x, O.y.y, V.y.x, V.y.y) > 4000, a = sec(O, RO), z = sec(V, RV); if (!a || !z || a.h.kod === z.h.kod) return yok; const km = kmOl(a.h.x, a.h.y, z.h.x, z.h.y); if (km < 250) return yok;
  const kol = (Q, s, R, ters) => { if (Q.y.t === 'h' || s.d < 0.5) return []; let P = [[Q.y.x, Q.y.y], [s.h.x, s.h.y]], ul = [], fb = 0, d = s.d; if (s.q && !(Q.yol && s.q.e === Q.yol.e)) { const v = R.d[W.kara.a[s.q.e]] + s.q.a <= R.d[W.kara.b[s.q.e]] + s.q.b ? W.kara.a[s.q.e] : W.kara.b[s.q.e], Y = izle(W, R, v); if (Y.L.length) { const b = bacakla(W, Y)[0], bk = Q.kara.find((x) => x[0] === Y.bas)?.[1] ?? 0; P = [[Q.y.x, Q.y.y], ...b.P, [s.q.x, s.q.y], [s.h.x, s.h.y]]; ul = b.ulkeler; fb = b.feribot; d = b.km + bk + (v === W.kara.a[s.q.e] ? s.q.a : s.q.b) + s.q.d * 1.3; } } return [{ tur: 'kara', km: d, feribot: fb, P: ters ? P.reverse() : P, ulkeler: ters ? ul.reverse() : ul, gecitler: [], bas: ters ? { t: 'h', ...s.h } : null, son: ters ? null : { t: 'h', ...s.h } }]; };
  const B = [...kol(O, a, RO, false), { tur: 'hava', km: km + 95, feribot: 0, P: [[a.h.x, a.h.y], [z.h.x, z.h.y]], ulkeler: [], gecitler: [], bas: { t: 'h', ...a.h }, son: { t: 'h', ...z.h } }, ...kol(V, z, RV, true)]; B[0].bas = { ...O.y, yer: true }; B[B.length - 1].son = { ...V.y, yer: true }; return B;
}

/* ---------- süre ve salım ---------- */
/** Kilometre başına ton başına gram CO₂e. deniz ve hava için iki değer: [kısa, uzun], sınırı km */
export const KATSAYI = { kara: 101, demir: 18.4, deniz: [16, 7.2], hava: [1363, 788], feribot: 42.5 };
export const SINIR_KM = { deniz: 3000, hava: 1500 };
export const HIZ = { kara: 65, gunluk: 9, demir: 35, deniz: 26, hava: 800, feribot: 30, liman: 24, gar: 12, havalimani: 6, sinir: 6 };
const AB = new Set('AT BE BG HR CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS LI CH AD MC SM VA'.split(' ')), AEB = new Set('RU BY KZ KG AM'.split(' '));
const serbest = (a, b) => (AB.has(a) && AB.has(b)) || (AEB.has(a) && AEB.has(b));
/** Bacakların süresini, salımını ve toplamı yazar. ton: yük; o: {katsayi, hiz} */
export function olc(B, ton, { katsayi = KATSAYI, hiz = HIZ } = {}) {
  const pay = (k, km, s) => (Array.isArray(k) ? k[km < s ? 0 : 1] : k);
  const L = B.map((b) => {
    const kapi = b.ulkeler.reduce((s, c, i) => s + (i && !serbest(b.ulkeler[i - 1], c) ? 1 : 0), 0), km = b.km, y = km - b.feribot; let saat, g;
    if (b.tur === 'kara') { const s = y / hiz.kara, dinlen = Math.max(0, Math.ceil(s / hiz.gunluk - 1e-6) - 1); saat = s + Math.floor(s / 4.5001) * 0.75 + dinlen * (24 - hiz.gunluk - 0.75 * 2) + b.feribot / hiz.feribot + (b.feribot > 5 ? 2 : 0) + kapi * hiz.sinir; g = y * pay(katsayi.kara) + b.feribot * katsayi.feribot; }
    else if (b.tur === 'demir') { saat = km / hiz.demir + kapi * hiz.sinir; g = km * pay(katsayi.demir); }
    else if (b.tur === 'deniz') { saat = km / hiz.deniz; g = km * pay(katsayi.deniz, km, SINIR_KM.deniz); }
    else { saat = km / hiz.hava + 0.5; g = km * pay(katsayi.hava, km, SINIR_KM.hava); }
    return { ...b, kapi, saat, co2: (g * ton) / 1000 };
  }), bekle = L.slice(1).map((b, i) => (b.tur === 'hava' || L[i].tur === 'hava' ? hiz.havalimani : b.tur === 'deniz' || L[i].tur === 'deniz' ? hiz.liman : hiz.gar)), top = (k) => L.reduce((s, b) => s + b[k], 0);
  return { bacaklar: L, bekle, km: top('km'), saat: top('saat') + bekle.reduce((s, x) => s + x, 0), co2: top('co2'), aktarma: L.length - 1, turler: [...new Set(L.map((b) => b.tur))] };
}

/** İki yer arasındaki seçenekler. → {secenek: [{kimlik, ...olc}], yok: [{tur, neden}]} */
export function hesapla(W, n, v, { ton = 20, modlar = { deniz: true, demir: true, kara: true, hava: true }, kapali = [], kuzey = false, katsayi, hiz } = {}) {
  const O = yerles(W, n), V = yerles(W, v), bit = (kapali.reduce((s, k) => s | (1 << GECITLER.indexOf(k)), 0) | (kuzey ? 0 : 1 << GECITLER.indexOf('kuzey'))) >>> 0, o = { katsayi, hiz }, H = [], Y = [], uzak = kmOl(n.x, n.y, v.x, v.y);
  const yalnizKara = { k: SONSUZ10.map((x, i) => (i === 0 || i === 3 ? 1 : x)), c: SIFIR10.map((x, i) => (i === 3 ? 30 : x)) }, RO = O.kara.length && (modlar.kara || modlar.hava) ? yuru(W, O.kara, yalnizKara) : { d: [], on: [] }, RV = V.kara.length && modlar.hava ? yuru(W, V.kara, yalnizKara) : { d: [], on: [] };
  const ekle = (kimlik, tur, B) => { if (!B) { Y.push({ tur, neden: 'baglanti' }); return; } H.push({ kimlik, tur, ...olc(B, ton, o) }); };
  if (modlar.deniz) ekle('deniz', 'deniz', denizYolu(W, O, V, bit, uzak)); if (modlar.demir) ekle('demir', 'demir', demirYolu(W, O, V)); if (modlar.kara) ekle('kara', 'kara', O.kara.length && V.kara.length ? karaYolu(W, O, V, RO) : yok); if (modlar.hava) ekle('hava', 'hava', havaYolu(W, O, V, RO, RV));
  if ((modlar.deniz || modlar.demir) && (O.kara.length || O.liman !== undefined) && (V.kara.length || V.liman !== undefined)) {
    const K = katsayi || KATSAYI, q = (k, i) => (Array.isArray(k) ? k[i] : k) / 1000; // gemi kısa yolda ton başına daha çok salar: iki katsayıyla da aranır
    for (const i of modlar.deniz ? [0, 1] : [0]) { const B = azSalim(W, O, V, { kapali: bit, modlar, g: { kara: q(K.kara, 0), demir: q(K.demir, 0), deniz: q(K.deniz, i), feribot: K.feribot / 1000 } }); if (B && B.length < 7 && B.filter((b) => b.tur === 'deniz' && !b.hazar).length < 2) H.push({ kimlik: `karma${i}`, tur: 'karma', ...olc(B, ton, o) }); }
  }
  // aynı yol iki kez çıkmasın (uçlardaki kısa bacaklar sayılmaz); her bakımdan daha kötü olan gösterilmesin. Dört ana yol yalnız birbiriyle, karma yol hepsiyle karşılaştırılır
  const iz = (h) => h.bacaklar.filter((b) => b.km > Math.max(60, h.km * 0.04)).map((b) => `${b.tur}:${b.bas?.ad ?? ''}>${b.son?.ad ?? ''}`).join('|'), tek = []; for (const h of H) if (!tek.some((t) => iz(t) === iz(h))) tek.push(h);
  const kotu = (a, b) => b !== a && b.saat <= a.saat && b.co2 <= a.co2 && b.km <= a.km && b.aktarma <= a.aktarma, ana = tek.filter((h) => h.tur !== 'karma'), S = tek.filter((h) => !(h.tur === 'karma' ? tek : ana).some((t) => kotu(h, t)));
  for (const h of ana) if (!S.includes(h)) Y.push({ tur: h.tur, neden: 'verimsiz', ...h });
  return { secenek: S, yok: Y, uzak };
}
