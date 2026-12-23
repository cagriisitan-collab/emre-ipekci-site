// Konteyner yükleme görünümü: yan yüzü ve tavanı açık konteyner, kutular sırayla yerleşir
import * as T from 'three';
import { Kur, mat, doku, rast, kis } from './alet.js';
import { kisi, forklift, RENK } from './tasitlar.js';

const D2 = Math.PI / 180;
const koyult = (r, k) => `#${new T.Color(r).multiplyScalar(k).getHexString()}`;

/** Trapez kesitli oluklu sac: x boyunca uz, y boyunca yuk; olukları +z'ye çıkar */
function oluklu(uz, yuk) {
  const n = Math.max(4, Math.round(uz / 0.278)), a = uz / n, d = 0.045, P = []; for (let i = 0; i < n; i++) P.push([i * a, 0], [(i + 0.36) * a, 0], [(i + 0.5) * a, d], [(i + 0.86) * a, d]); P.push([uz, 0]);
  const p = []; for (let i = 0; i < P.length - 1; i++) { const [x1, z1] = P[i], [x2, z2] = P[i + 1]; p.push(x1, 0, z1, x2, 0, z2, x2, yuk, z2, x1, 0, z1, x2, yuk, z2, x1, yuk, z1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const mdl = (renk) => new T.MeshLambertMaterial({ color: renk, side: T.DoubleSide, flatShading: true });

function karton() {
  const yan = doku(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,74,28,.10)'; for (let i = 0; i < 40; i++) c.fillRect(0, (i * h) / 40, w, 2); c.fillStyle = 'rgba(255,248,225,.55)'; c.fillRect(w * 0.42, 0, w * 0.16, h * 0.2); c.strokeStyle = 'rgba(70,38,10,.62)'; c.lineWidth = 11; c.strokeRect(0, 0, w, h); });
  const ust = doku(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,248,225,.75)'; c.fillRect(0, h * 0.42, w, h * 0.16); c.fillStyle = 'rgba(70,38,10,.4)'; c.fillRect(0, h * 0.494, w, 3); c.strokeStyle = 'rgba(70,38,10,.55)'; c.lineWidth = 11; c.strokeRect(0, 0, w, h); });
  const a = new T.MeshLambertMaterial({ map: yan }), b = new T.MeshLambertMaterial({ map: ust }); return [a, a, b, b, a, a];
}
function paletli() {
  const yan = doku(384, 384, (c, w, h) => {
    const p = h * 0.1; c.fillStyle = '#e8edee'; c.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = ['#fff', '#f3f0ea', '#ecefef'][(x * 3 + y * 5) % 3]; c.fillRect((x * w) / 4 + 2, (y * (h - p)) / 4 + 2, w / 4 - 4, (h - p) / 4 - 4); }
    c.fillStyle = 'rgba(30,60,70,.10)'; for (let i = 0; i < 9; i++) { c.save(); c.translate(0, (i * h) / 9); c.rotate(-0.08); c.fillRect(-20, 0, w + 60, 7); c.restore(); }
    c.fillStyle = '#5b3d20'; c.fillRect(0, h - p, w, p); c.fillStyle = '#c79a63'; c.fillRect(0, h - p, w, p * 0.26); c.fillRect(0, h - p * 0.24, w, p * 0.24); for (const x of [0, 0.42, 0.84]) c.fillRect(w * x, h - p, w * 0.16, p);
    c.strokeStyle = 'rgba(25,45,52,.6)'; c.lineWidth = 9; c.strokeRect(0, 0, w, h);
  });
  const ust = doku(256, 256, (c, w, h) => { c.fillStyle = '#f5f4ef'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(25,45,52,.5)'; c.lineWidth = 9; c.strokeRect(0, 0, w, h); c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
  const a = new T.MeshLambertMaterial({ map: yan }), b = new T.MeshLambertMaterial({ map: ust }); return [a, a, b, b, a, a];
}

function govde(B, renk) {
  const g = new T.Group(), L = B.L / 1000, W = B.W / 1000, H = B.H / 1000, k = new Kur(5), koyu = koyult(renk, 0.62), dorse = !B.kapi, zemin = dorse ? 1.18 : 0.17;
  g.userData = { L, W, H, zemin };
  // taban
  const tah = doku(1024, 128, (c, w, h) => { c.fillStyle = '#b58d5f'; c.fillRect(0, 0, w, h); const r = rast(3); for (let y = 0; y < 8; y++) { c.fillStyle = `rgba(${r() > 0.5 ? '70,40,10' : '255,230,190'},${0.05 + r() * 0.1})`; c.fillRect(0, (y * h) / 8, w, h / 8); c.fillStyle = 'rgba(60,34,8,.5)'; c.fillRect(0, (y * h) / 8, w, 1.5); } });
  const t = new T.Mesh(new T.BoxGeometry(L, 0.03, W).translate(L / 2, zemin - 0.015, W / 2), new T.MeshLambertMaterial({ map: tah })); t.receiveShadow = true; g.add(t);
  // duvarlar
  const m = mdl(dorse ? '#dfe6e6' : renk), arka = new T.Mesh(oluklu(L, H), m); arka.position.set(0, zemin, -0.05); const on = new T.Mesh(oluklu(W, H), m); on.rotation.y = Math.PI / 2; on.position.set(-0.05, zemin, W); arka.receiveShadow = on.receiveShadow = true; arka.castShadow = on.castShadow = true; g.add(arka, on);
  // çerçeve
  const c = dorse ? '#39474d' : koyu, r = 0.12, kut = (x, y, z, a, b, d, renk2 = c) => k.ekle(new T.BoxGeometry(a, b, d), renk2, x, y, z, { golge: 0 });
  for (const z of [-r / 2, W + r / 2]) { kut(L / 2, zemin - 0.085, z, L + 2 * r, 0.17, r); if (z < 0 || dorse) kut(L / 2, zemin + H + 0.05, z, L + 2 * r, 0.1, r * 0.8); }
  for (const x of [-r / 2, L + r / 2]) { kut(x, zemin - 0.085, W / 2, r, 0.17, W); kut(x, zemin + H + 0.05, W / 2, r, 0.1, W); for (const z of [-r / 2, W + r / 2]) kut(x, zemin + H / 2, z, r, H, r); }
  if (!dorse) for (const x of [-r / 2, L + r / 2]) for (const z of [-r / 2, W + r / 2]) for (const y of [zemin - 0.09, zemin + H + 0.06]) kut(x, y, z, r * 1.5, 0.15, r * 1.4, '#20333a');
  else {
    for (let i = 1; i < 6; i++) kut((L * i) / 6, zemin + H + 0.06, W / 2, 0.05, 0.05, W, '#8b979b');
    kut(L / 2, zemin - 0.34, W / 2, L * 0.97, 0.28, 0.9, '#28343a');
    for (const x of [L - 4.1, L - 2.8, L - 1.5]) for (const z of [0.12, W - 0.12]) { k.ekle(new T.CylinderGeometry(0.5, 0.5, 0.34, 20).rotateX(Math.PI / 2), '#1b2529', x, 0.5, z, { golge: 0 }); k.ekle(new T.CylinderGeometry(0.24, 0.24, 0.36, 12).rotateX(Math.PI / 2), '#aeb8ba', x, 0.5, z, { golge: 0 }); }
    for (const z of [0.4, W - 0.4]) { kut(2.6, 0.45, z, 0.14, 0.9, 0.14, '#28343a'); kut(2.6, 0.04, z, 0.34, 0.07, 0.3, '#28343a'); }
  }
  g.add(k.mesh(mat));
  // kapılar
  if (!dorse) for (const y of [-1, 1]) {
    const p = new T.Group(), pk = new Kur(6), pw = W / 2; const sac = new T.Mesh(oluklu(pw - 0.06, H - 0.04), m); sac.position.set(0.03, 0.02, 0); sac.castShadow = true; p.add(sac);
    for (const x of [0.32, 0.78]) { pk.ekle(new T.CylinderGeometry(0.022, 0.022, H - 0.02, 8), '#d9ddd9', pw * x, H / 2, 0.1, { golge: 0 }); pk.ekle(new T.BoxGeometry(0.3, 0.05, 0.03), '#d9ddd9', pw * x - 0.12, H * 0.42, 0.12, { golge: 0 }); }
    pk.ekle(new T.BoxGeometry(pw, 0.07, 0.07), koyu, pw / 2, 0.035, 0.02, { golge: 0 }); pk.ekle(new T.BoxGeometry(pw, 0.07, 0.07), koyu, pw / 2, H - 0.035, 0.02, { golge: 0 }); pk.ekle(new T.BoxGeometry(0.07, H, 0.07), koyu, 0.035, H / 2, 0.02, { golge: 0 }); pk.ekle(new T.BoxGeometry(0.07, H, 0.07), koyu, pw - 0.035, H / 2, 0.02, { golge: 0 });
    p.add(pk.mesh(mat)); p.position.set(L + 0.1, zemin, y < 0 ? -0.06 : W + 0.06); p.rotation.y = y < 0 ? 24 * D2 : -14 * D2; if (y > 0) p.scale.z = -1; g.add(p);
  }
  return g;
}

export function yukleme(tuval) {
  const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true }); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(), kam = new T.PerspectiveCamera(24, 1, 1, 200), gun = new T.DirectionalLight('#fff3dd', 2.7), ort = new T.HemisphereLight('#eef7f7', '#a99f8c', 1.75);
  gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.bias = -0.0005; gun.shadow.normalBias = 0.02; const sc = gun.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 9; sc.bottom = -7; sc.near = 1; sc.far = 60;
  const yer = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.2, color: '#0b3f47' })); yer.receiveShadow = true;
  s.add(gun, gun.target, ort, yer);
  const MK = karton(), MP = paletli(), kg = new T.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5), _o = new T.Object3D(), _c = new T.Color(), rn = rast(17);
  let G, I, kutu = [], son = null, az = 0.6, el = 0.36, hAz = az, hEl = el, bas = 0, sure = 2.6, w = 2, h = 2, islek = false, dolu = 0, yukseklik = 0, dokundu = false;
  const kk = new Kur(8); kisi(kk, 0, 0, 0, '#cf3a21', { sapka: '#efb32a' }); const insan = kk.mesh(mat), FL = forklift(); s.add(insan, FL); insan.castShadow = true;

  function birim(B, renk) {
    if (son === B) return; son = B; if (G) { s.remove(G); G.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== mat) { o.material.map?.dispose(); o.material.dispose(); } }); }
    G = govde(B, renk); s.add(G); const { L, W } = G.userData; G.position.set(-L / 2, 0, -W / 2); insan.position.set(L / 2 + 2.2, 0, -0.5); insan.rotation.y = -1.9; FL.position.set(L / 2 + 6, 0, 0.15); FL.rotation.y = Math.PI; yukseklik = G.userData.H + G.userData.zemin;
  }
  function kutular(K, { palet = false, aninda = false, oran = 1 } = {}) {
    if (I) { s.remove(I); I.dispose(); I = null; }
    kutu = K; dolu = Math.round(K.length * oran); bas = aninda ? -1e9 : performance.now(); sure = Math.min(3.4, 0.9 + K.length * 0.02);
    if (!K.length) return calis();
    I = new T.InstancedMesh(kg, palet ? MP : MK, K.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.position.set(-son.L / 2000, G.userData.zemin, -son.W / 2000);
    const uzun = K[0][3] >= K[0][5]; K.forEach((k, i) => { const v = 0.93 + rn() * 0.12; I.setColorAt(i, palet ? _c.set('#ffffff').multiplyScalar(v) : _c.set(k[3] >= k[5] === uzun ? '#dfb27c' : '#cf9d63').multiplyScalar(v)); });
    I.userData.hazir = 0; s.add(I); calis();
  }
  function yerlestir(simdi) {
    if (!I) return false; const N = kutu.length, q = kis((simdi - bas) / 1000 / sure), pencere = Math.max(6, N * 0.05), one = (N + pencere) * (q < 1 ? q * (2 - q) * 0.5 + q * 0.5 : 1); let degisti = false;
    for (let i = I.userData.hazir; i < N; i++) {
      const p = kis((one - i) / pencere), k = kutu[i], e = 1 - (1 - p) ** 3, bos = 0.004; if (p <= 0 || i >= dolu) { _o.scale.setScalar(0); _o.position.set(0, -9, 0); } else { _o.scale.set(k[3] / 1000 - bos, k[4] / 1000 - bos, k[5] / 1000 - bos); _o.position.set(k[0] / 1000 + bos / 2 + (1 - e) * 1.6, k[1] / 1000 + bos / 2 + (1 - e) * 0.5, k[2] / 1000 + bos / 2); }
      _o.updateMatrix(); I.setMatrixAt(i, _o.matrix); degisti = true; if (p >= 1 && i === I.userData.hazir) I.userData.hazir++;
    }
    if (degisti) I.instanceMatrix.needsUpdate = true; return q < 1;
  }
  function kamera() {
    const { L, W } = G.userData, genis = kam.aspect > 1.35, sag = L / 2 + (genis ? 6.7 : 2.3), K = []; FL.visible = genis; for (const z of [-W / 2 - 0.2, W / 2 + 0.3]) for (const y of [0, 1]) K.push(new T.Vector3(-L / 2 - 0.3, y * (yukseklik + 0.2), z), new T.Vector3(L / 2 + 1.1, y * (yukseklik + 0.2), z), new T.Vector3(sag, y * 2, z));
    const m = new T.Vector3((sag - L / 2 - 0.3) / 2, yukseklik * 0.46, 0), f = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), sg = new T.Vector3(Math.cos(az), 0, -Math.sin(az)), yk = new T.Vector3().crossVectors(f, sg), ty = Math.tan(12 * D2) * 0.93, tx = ty * kam.aspect; let d = 0;
    for (const v of K) { v.sub(m); const z = v.dot(f); d = Math.max(d, Math.abs(v.dot(sg)) / tx + z, Math.abs(v.dot(yk)) / ty + z); }
    for (let i = 0; i < 4; i++) { // görünen sınırları ortala, sığdır
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const v of K) { const z = d - v.dot(f), x = v.dot(sg) / z / tx, y = v.dot(yk) / z / ty; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const ox = ((x0 + x1) / 2) * d * tx, oy = ((y0 + y1) / 2) * d * ty, k = Math.max(x1 - x0, y1 - y0) / 2; m.addScaledVector(sg, ox).addScaledVector(yk, oy); for (const v of K) v.addScaledVector(sg, -ox).addScaledVector(yk, -oy); d *= 1 + (k - 1) * 0.9;
    }
    kam.position.copy(m).addScaledVector(f, d); kam.lookAt(m); gun.position.set(7, 17, 11); gun.target.position.set(0, 0, 0);
  }
  function kare(t) { islek = false; const surer = yerlestir(t); az += (hAz - az) * 0.22; el += (hEl - el) * 0.22; kamera(); r.render(s, kam); if (surer || Math.abs(hAz - az) + Math.abs(hEl - el) > 0.0005) calis(); }
  function calis() { if (!islek && G) { islek = true; requestAnimationFrame(kare); } }
  function boyut(W, H, dpr = 1) { w = Math.max(2, W); h = Math.max(2, H); r.setPixelRatio(Math.min(2, dpr)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); if (!dokundu) { hAz = az = kam.aspect < 0.95 ? 0.98 : kam.aspect < 1.5 ? 0.72 : 0.5; hEl = el = kam.aspect < 0.95 ? 0.42 : 0.34; } calis(); }
  function cevir(dx, dy) { dokundu = true; hAz = kis(hAz - dx, -0.75, 1.5); hEl = kis(hEl + dy, 0.06, 1.25); calis(); }
  return { birim, kutular, boyut, cevir, yenidenOynat() { if (I) { I.userData.hazir = 0; bas = performance.now(); calis(); } }, r, hemen() { bas = -1e9; if (I) I.userData.hazir = 0; kare(performance.now()); } };
}
