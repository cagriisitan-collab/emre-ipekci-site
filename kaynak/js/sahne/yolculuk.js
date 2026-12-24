// Yolculuk sahnesi: u = 0…7 durak numarası. Sayfa kaydırıldıkça u ilerler, her şey u'dan hesaplanır.
import * as T from 'three';
import { ara, dog, kis, yum, sur, Kur, mat, rast } from './alet.js';
import { KUTU, RENK, konteyner, tir, traktor, forklift, gemi, vinc, ucak, lokomotif, vagon, kamyonet, taka, otomobiller, GEMI_YUVA, TIR_YUK_Y, VAGON_Y, VAGON_ARA, isikMat, istif } from './tasitlar.js';
import { gokyuzu, deniz, saatAl } from './gokdeniz.js';
import { dunya, YER, YOL_Y, yolZ, rayZ } from './dunya.js';

const FOV = 26;
const B1 = YER.liman - GEMI_YUVA.x, B2 = YER.varis - GEMI_YUVA.x;

/* ---------- hareketler: hepsi u'nun fonksiyonu ---------- */

const tirX = (u) => u < 2 ? ara(YER.depo, YER.yol, yum(1.14, 1.96, u)) + dog(1.96, 2.1, u) * 5
  : u < 3 ? ara(YER.yol + 5, YER.gumruk - 18, yum(2.1, 2.95, u)) : ara(ara(YER.gumruk - 18, YER.liman, yum(3.1, 3.38, u)), 640, yum(3.6, 3.95, u));
const gemiX = (u) => u < 3.7 ? ara(170, B1, yum(3.14, 3.57, u)) : u < 4 ? ara(B1, 772, yum(3.8, 4.0, u) * 0.94 + dog(3.94, 4.06, u) * 0.06) : ara(ara(772, 930, yum(4.0, 5, u)), B2, yum(4.98, 5.34, u));
const gemiZ = (x) => ara(18.4, -21.4, yum(800, 1130, x));
const gemiA = (x) => -Math.atan2(gemiZ(x + 8) - gemiZ(x - 8), 16);
const trenX = (u) => ara(ara(YER.varis, YER.kopru + 47, yum(5.76, 6, u)) + dog(5.98, 6.12, u) * 4, 1720, yum(6.1, 6.86, u));
const kamyonX = (u) => ara(1488, YER.kasaba - 11, yum(6.34, 6.92, u));

const _k = new T.Vector3();
/** Kırmızı konteynerin yeri */
function yukYeri(u, dalga, o = _k) {
  const gx = gemiX(u), ga = gemiA(gx), gy = GEMI_YUVA.y + dalga, gz = gemiZ(gx) + GEMI_YUVA.z * Math.cos(ga) - GEMI_YUVA.x * Math.sin(ga);
  if (u < 3.45) { const x = tirX(u); return o.set(x, YOL_Y + TIR_YUK_Y, yolZ(x)); }
  if (u < 3.8) return o.set(YER.liman, ara(ara(YOL_Y + TIR_YUK_Y, 27.5, yum(3.45, 3.57, u)), gy, yum(3.68, 3.79, u)), ara(-2, gz, yum(3.55, 3.7, u)));
  if (u < 5.44) return o.set(gx + GEMI_YUVA.x * Math.cos(ga) + GEMI_YUVA.z * Math.sin(ga), gy, gz);
  if (u < 5.75) return o.set(YER.varis, ara(ara(gy, 27.5, yum(5.44, 5.53, u)), YOL_Y + 0.2 + VAGON_Y, yum(5.64, 5.75, u)), ara(gz, 2, yum(5.51, 5.66, u)));
  const x = trenX(u); return o.set(x, YOL_Y + 0.2 + VAGON_Y, rayZ(x));
}

/* ---------- kamera ---------- */

// d*: yükten sapma, g: görünen genişlik (yatay / dikey ekran), a: yan açı, e: yükseklik açısı
const KAM = [
  { u: 0, dx: -27, dxd: -4, dy: 4.4, dz: 0, g: 114, gd: 42, a: 2, ad: 3, e: 4 },
  { u: 1, dx: -7, dxd: -0.6, dy: 2.6, dz: -1, g: 62, gd: 33, a: 15, ad: 16, e: 6 },
  { u: 1.5, dx: 4, dxd: 2, dy: 7, dz: 0, g: 96, gd: 42, a: -8, ad: -8, e: 6 },
  { u: 2, dx: 3, dxd: 2, dy: 11, dz: 0, g: 122, gd: 48, a: -9, ad: -14, e: 5.4 },
  { u: 3, dx: 7, dxd: 5, dy: 3.8, dz: 0, g: 68, gd: 38, a: -14, ad: -18, e: 5.2 },
  { u: 3.36, dx: 0, dxd: 0, dy: 13, dz: 2, g: 98, gd: 60, a: 24, ad: 28, e: 7.5 },
  { u: 3.66, dx: 2, dxd: 0, dy: 6, dz: 4, g: 118, gd: 72, a: 38, ad: 44, e: 11 },
  { u: 4, dx: 4, dxd: -6, dy: 1.5, dz: 0, g: 180, gd: 92, a: 24, ad: 46, e: 6.4 },
  { u: 5, dx: 4, dxd: 10, dy: 3, dz: 0, g: 182, gd: 90, a: -44, ad: -52, e: 5 },
  { u: 5.32, dx: 0, dxd: 0, dy: 5, dz: 0, g: 140, gd: 84, a: 12, ad: 20, e: 7.5 },
  { u: 5.6, dx: 2, dxd: 0, dy: 3, dz: 4, g: 104, gd: 66, a: 26, ad: 32, e: 8.5 },
  { u: 6, dx: -1, dxd: 0, dy: 4.4, dz: 0, g: 86, gd: 44, a: -14, ad: -16, e: 5 },
  { u: 6.5, dx: 0, dxd: 0, dy: 8, dz: 0, g: 104, gd: 50, a: 2, ad: 4, e: 7.5 },
  { u: 7, dx: 3.4, dxd: 6.2, dy: 3.4, dz: 0, g: 50, gd: 23, a: 9, ad: 8, e: 5 },
];
/** Tekdüze kübik ara değer: durakta durur, yolda akar */
function egri(ad) {
  const X = KAM.map((k) => k.u), Y = KAM.map((k) => k[ad]), n = X.length, s = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) s.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  for (let i = 1; i < n - 1; i++) m[i] = Number.isInteger(X[i]) || s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i]);
  return (u) => {
    if (u <= X[0]) return Y[0]; if (u >= X[n - 1]) return Y[n - 1];
    let i = 0; while (u > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (u - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const E = Object.fromEntries(['dx', 'dxd', 'dy', 'dz', 'g', 'gd', 'a', 'ad', 'e'].map((k) => [k, egri(k)]));

/* ================================================================== */

export function yolculuk(tuval, { kalite = 2, enCokDpr = 2 } = {}) {
  const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.autoClear = true;
  const sahne = new T.Scene(), kam = new T.PerspectiveCamera(FOV, 1, 4, 3200);
  sahne.fog = new T.FogExp2('#fff', 0.001);
  const gok = gokyuzu(), su = deniz(), D = dunya();
  const gunes = new T.DirectionalLight('#fff', 3), ort = new T.HemisphereLight('#fff', '#888', 1.6);
  gunes.castShadow = true; gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.35; gunes.shadow.camera.near = 20; gunes.shadow.camera.far = 520;
  sahne.add(gok, su, D, gunes, gunes.target, ort);

  const yuk = konteyner(RENK.kirmizi, 'EMRE İPEKÇİ', 'EMRU 201001 9'), T1 = tir(), TR = traktor(), FL = forklift(), G = gemi('KARADENİZ YILDIZI'), V1 = vinc(RENK.sari), V2 = vinc(RENK.sari), V3 = vinc('#3b7ea8'), V4 = vinc('#3b7ea8'), U = ucak(), L = lokomotif(), KM = kamyonet(), OT = otomobiller(8);
  V1.position.set(YER.liman, YOL_Y, 0); V2.position.set(YER.liman + 47, YOL_Y, 0); V3.position.set(YER.varis, YOL_Y, 0); V4.position.set(YER.varis - 48, YOL_Y, 0); V3.rotation.y = V4.rotation.y = Math.PI; V2.ayar(-3, 23); V4.ayar(12, 25);
  const vagonlar = Array.from({ length: 9 }, vagon), VK = []; { const q = rast(88), R = [RENK.mavi, RENK.sari, RENK.yesil, RENK.gok, RENK.krem, RENK.gri]; vagonlar.forEach((v, i) => { if (i !== 2) v.add(istif([[0, VAGON_Y, 0, R[Math.floor(q() * R.length)]]])); }); }
  const takalar = [[-16, 24, RENK.mavi, 0.2], [70, 34, RENK.kirmizi, -0.25], [288, 27, RENK.yesil, 0.15], [338, 36, RENK.sari, -0.1], [1345, 15, RENK.mavi, 0.1], [1548, 11, '#2f7d52', 0], [1636, 12, RENK.sari, 0.05]].map(([x, z, c, a]) => { const t = taka(c); t.position.set(x, 0, z); t.rotation.y = a; t.userData = { a, f: x }; return t; });
  // martılar
  const mk = new Kur(99); mk.ekle(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0.5, 0, 0, -0.35, 0, 0, 0, 0.32, 1.5, 0.5, 0, 0, 0, 0.32, -1.5, -0.35, 0, 0], 3)), '#fdfcf6', 0, 0, 0, { golge: 0 });
  const MA = 7, marti = sur(mk.geo(), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }), MA, () => {}, { at: false, al: false }); marti.frustumCulled = false;
  sahne.add(yuk, T1, TR, FL, G, V1, V2, V3, V4, U, L, KM, OT, ...vagonlar, ...takalar, marti);

  const FY = new T.CatmullRomCurve3([[97.6, -27], [97.6, -13], [98.6, -8.2], [102.9, -6.5]].map(([x, z]) => new T.Vector3(x, YOL_Y, z))), _t = new T.Vector3(), _o = new T.Object3D(), _f = new T.Vector3(), _c = new T.Vector3();
  // yazının arkasındaki pus: tuvalin içinde çizilir ki tarayıcının zorla koyu modu rengini bozmasın
  const pusM = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { renk: { value: new T.Vector3() }, guc: { value: 0 }, dik: { value: 0 }, alt: { value: 0.4 } },
    vertexShader: 'varying vec2 v; void main(){ v=vec2(uv.x,1.-uv.y); gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform vec3 renk; uniform float guc,dik,alt; varying vec2 v;
      float ara3(float x,float a,float b,float c,float p,float q){ return x<b?mix(p,q,smoothstep(a,b,x)):q*(1.-smoothstep(b,c,x)); }
      void main(){ float d=ara3(v.y,alt*.5,alt*.96,alt+.17,.84,.64), r=ara3(length((v-.14)/vec2(.7,max(.62,alt*1.35))),.2,.52,1.,.84,.6); gl_FragColor=vec4(renk,mix(r,d,dik)*guc); }` });
  const pusS = new T.Scene(), pusK = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const q = new T.Mesh(new T.PlaneGeometry(2, 2), pusM); q.frustumCulled = false; pusS.add(q); }
  const BANT = 94; // takip bandının boyu, alt boşluğu ve biraz pay
  let w = 2, h = 2, giris = 0, altPay = 0, altHedef = 0;

  function boyut(W, Hh, dpr) {
    w = W; h = Hh; r.setPixelRatio(Math.min(dpr, enCokDpr)); r.setSize(w, h, false);
    kam.aspect = w / h; const p = kalite === 2 ? 0.5 : 0.36; su.boyut(w * r.getPixelRatio() * p, h * r.getPixelRatio() * p);
    const g = kalite === 2 ? 2048 : 1024; if (gunes.shadow.mapSize.x !== g) { gunes.shadow.mapSize.set(g, g); gunes.shadow.map?.dispose(); gunes.shadow.map = null; }
    if (kalite === 0) su.yansimasiz();
  }

  function ciz(u, t, imlec = [0, 0], dt = 0.016, ozel) {
    u = kis(u, 0, 7);
    const sallan = Math.sin(t * 0.7) * 0.16, S = saatAl(u);
    giris = Math.min(1, giris + dt / 5);

    // taşıtlar
    const tx = tirX(u), P = yukYeri(u, sallan); yuk.position.copy(P); yuk.rotation.set(0, 0, 0);
    T1.position.set(tx, YOL_Y, yolZ(tx)); T1.rotation.y = -Math.atan2(yolZ(tx + 2) - yolZ(tx - 2), 4) * (u < 3.3 ? 1 : 0); if (u < 3.45) yuk.rotation.y = T1.rotation.y; T1.don(tx); T1.visible = u < 4;
    const rx = ara(YER.traktor - 14, YER.traktor, 1 - (1 - giris) ** 3) + yum(0.05, 0.95, u) * 41; TR.position.set(rx, YOL_Y, -6.5); TR.don(rx); TR.visible = u < 2.2;
    { const c = (t * 0.055) % 1, s = u > 1.12 ? 0 : c < 0.42 ? yum(0, 0.42, c) : c < 0.56 ? 1 : 1 - yum(0.56, 0.96, c); FY.getPointAt(s, FL.position); FY.getTangentAt(Math.min(0.999, s), _t); FL.rotation.y = -Math.atan2(_t.z, _t.x); FL.visible = u < 1.8; }
    const gx = gemiX(u); const ga = gemiA(gx); G.position.set(gx, sallan, gemiZ(gx)); G.rotation.set(Math.sin(t * 0.55) * 0.006, ga, Math.sin(t * 0.4) * 0.003, 'YXZ'); G.visible = u > 3.02 && u < 6.4; if (u >= 3.8 && u < 5.44) yuk.rotation.y = ga;
    G.iz.material.opacity = kis(yum(3.86, 4, u) * (1 - yum(5.2, 5.34, u)) + yum(3.18, 3.3, u) * (1 - yum(3.42, 3.56, u)) * 0.8) * ara(0.62, 0.3, S.lamba); G.iz.visible = G.iz.material.opacity > 0.01;
    // vinçler
    const kap1 = u > 3.44 && u < 3.8, kap2 = u > 5.44 && u < 5.76;
    V1.ayar(kap1 ? P.z : u >= 3.8 ? 18.4 + GEMI_YUVA.z : -2, (kap1 ? P.y + KUTU.yuk : u < 3.45 ? ara(24, YOL_Y + TIR_YUK_Y + KUTU.yuk, yum(3.34, 3.44, u)) : ara(GEMI_YUVA.y + KUTU.yuk, 27, yum(3.8, 3.9, u))) - YOL_Y);
    V3.ayar(kap2 ? -P.z : u <= 5.44 ? 21.4 - GEMI_YUVA.z : -2, (kap2 ? P.y + KUTU.yuk : u <= 5.44 ? ara(28, GEMI_YUVA.y + KUTU.yuk + sallan, yum(5.33, 5.43, u)) : ara(YOL_Y + 0.2 + VAGON_Y + KUTU.yuk, 24, yum(5.76, 5.86, u))) - YOL_Y);
    D.kol.rotation.x = -yum(3.05, 3.12, u) * 1.25 * (1 - yum(3.3, 3.4, u));
    // tren
    const trx = trenX(u), gorT = u > 5; const yerles = (o, x) => { const z = rayZ(x), a = Math.atan2(-(rayZ(x + 3) - rayZ(x - 3)), 6); o.position.set(x, YOL_Y + 0.2, z); o.rotation.y = a; o.visible = gorT; return a; };
    vagonlar.forEach((v, i) => { const a = yerles(v, trx + (2 - i) * VAGON_ARA); if (i === 2 && u >= 5.75) yuk.rotation.y = a; }); yerles(L, trx + 2 * VAGON_ARA + 16.6);
    // kamyonet
    const kx = kamyonX(u); KM.position.set(kx, YOL_Y, -10); KM.don(kx); KM.visible = u > 6;
    // uçak
    const uq = dog(4.36, 5.3, u); U.visible = uq > 0 && uq < 1; if (U.visible) { U.position.set(gx + ara(-300, 460, uq) + Math.sin(t * 0.2) * 1.5, 80 + uq * 22, -150); U.rotation.set(0.05, 0, 0.05); }
    // karşı şerit
    if (u < 3.4) { for (let i = 0; i < 8; i++) { const L0 = 700, x = 420 - ((t * 13 + i * 93) % L0); _o.position.set(x, YOL_Y, -10.6); _o.rotation.set(0, Math.PI, 0); _o.updateMatrix(); OT.setMatrixAt(i, _o.matrix); } OT.instanceMatrix.needsUpdate = true; } OT.visible = u < 3.4;
    takalar.forEach((k) => { const { a, f } = k.userData; k.position.y = Math.sin(t * 0.9 + f) * 0.13 - 0.05; k.rotation.set(Math.sin(t * 0.8 + f) * 0.05, a, Math.sin(t * 0.7 + f * 2) * 0.03); });

    // kamera
    const yatay = kam.aspect > 1.05, dik = 1 - dog(0.75, 1.25, kam.aspect);
    const kar = yum(6.36, 6.8, u);
    _c.set(ara(P.x, kx, kar), ara(3.27 + (P.y - 3.27) * 0.45, 3.2, kar), ara(-6.5 + (P.z + 6.5) * 0.4, -10, kar));
    if (u > 5.8 && u < 6.9) _c.z = Math.max(_c.z, -14);
    _f.set(_c.x + ara(E.dx(u), E.dxd(u), dik), _c.y + E.dy(u), _c.z + E.dz(u));
    if (ozel) _f.set(_c.x + ozel.dx, _c.y + ozel.dy, _c.z);
    const g = ozel?.g ?? ara(E.g(u), E.gd(u), dik), az = ozel ? ozel.a * T.MathUtils.DEG2RAD : (ara(E.a(u), E.ad(u), dik) + imlec[0] * 2.2 + Math.sin(t * 0.13) * 0.5) * T.MathUtils.DEG2RAD, el = (E.e(u) - imlec[1] * 1.1 + Math.sin(t * 0.17) * 0.18) * T.MathUtils.DEG2RAD;
    const tan = Math.tan((FOV / 2) * T.MathUtils.DEG2RAD), mes = g / (2 * tan * kam.aspect);
    kam.position.set(_f.x + mes * Math.sin(az) * Math.cos(el), Math.max(1.6, _f.y + mes * Math.sin(el)), _f.z + mes * Math.cos(az) * Math.cos(el));
    kam.near = Math.max(2, mes * 0.12); kam.far = 3400; kam.fov = FOV;
    kam.lookAt(_f); kam.updateMatrixWorld();
    // dik ekranda konunun tabanı takip bandının üstünde kalır; altPay, tarayıcı çubuğunun örttüğü yer
    altPay += (altHedef - altPay) * Math.min(1, dt * 7);
    const deniz = yum(3.5, 3.9, u) * (1 - yum(5.4, 5.8, u)); _t.set(_c.x, ara(YOL_Y, 0, deniz), _c.z + ara(1.6, 9, deniz)).applyMatrix4(kam.matrixWorldInverse);
    const gorH = h - altPay, taban = (_t.y / _t.z / tan) * (h / 2), odak = Math.max(0.56 * gorH, Math.min(0.735 * gorH, gorH - BANT - taban));
    const kx1 = ozel ? 0 : ara(0.13, 0, dik) * w, ky1 = ozel ? h * (ozel.y ?? 0.08) : ara(0.19 * h, odak - h / 2, dik); kam.setViewOffset(w, h, -kx1, -ky1, w, h);

    // ışık
    sahne.fog.color.copy(S.ufuk).lerp(S.orta, 0.25); sahne.fog.density = S.sis;
    const g1 = gok.material.uniforms; g1.tepe.value.copy(S.tepe); g1.orta.value.copy(S.orta); g1.ufuk.value.copy(S.ufuk); g1.gunesRenk.value.copy(S.renk); g1.gunesYon.value.copy(S.yon); g1.hale.value = S.hale; g1.disk.value = S.disk; g1.yildiz.value = S.yildiz;
    const s1 = su.material.uniforms; s1.t.value = t; s1.derin.value.copy(S.derin); s1.ufuk.value.copy(S.ufuk); s1.orta.value.copy(S.orta); s1.gunesRenk.value.copy(S.renk); s1.gunesYon.value.copy(S.yon); s1.parilti.value = S.parilti; s1.kopuk.value = S.kopuk; su.position.x = kam.position.x;
    gok.position.copy(kam.position);
    ort.color.copy(S.gok); ort.groundColor.copy(S.yer); ort.intensity = S.ort; gunes.color.copy(S.renk); gunes.intensity = S.guc;
    const yc = Math.max(34, Math.round((g * (yatay ? 0.6 : 0.95)) / 8) * 8), sc = gunes.shadow.camera; if (sc.right !== yc) { sc.left = -yc; sc.right = yc; sc.top = yc; sc.bottom = -yc; sc.updateProjectionMatrix(); }
    const ad = (yc * 2) / gunes.shadow.mapSize.x * 4; gunes.target.position.set(Math.round(_f.x / ad) * ad, 2, Math.round(_f.z / ad) * ad); gunes.position.copy(gunes.target.position).addScaledVector(S.yon, 240);
    isikMat.opacity = S.lamba; isikMat.visible = S.lamba > 0.01;
    D.guncelle(t, S.lamba, S.ufuk, 0.2 * (1 - yum(0.3, 1.5, u)) + 0.3 * yum(6.35, 6.6, u) * (1 - yum(6.75, 7, u))); D.hale.material.uniforms.olcek.value = (h * r.getPixelRatio()) / (2 * tan);
    // martılar
    const gunduz = yum(1.7, 1.95, u) * (1 - yum(5.2, 5.4, u)), go = kis(g / 105, 0.36, 1.1) * 0.8; marti.visible = gunduz > 0.05;
    for (let i = 0; i < MA; i++) { const a = t * (0.13 + i * 0.011) + i * 2.4, R = 16 + i * 5; _o.position.set(_f.x + (Math.cos(a) * R + 14) * go, _f.y + (6 + i * 2.1 + Math.sin(t * 0.5 + i) * 1.2) * go, _f.z + (Math.sin(a) * R * 0.5 - 16) * go); _o.rotation.set(Math.sin(t * 6 + i) * 0.28, -a - Math.PI / 2, 0.1); _o.scale.set(go, (0.5 + Math.sin(t * 7 + i * 1.7) * 1.1) * go, go); _o.updateMatrix(); marti.setMatrixAt(i, _o.matrix); } _o.scale.set(1, 1, 1); marti.instanceMatrix.needsUpdate = true;

    r.shadowMap.needsUpdate = true;
    if (kalite > 0) su.yansit(r, sahne, kam);
    r.render(sahne, kam);
    if (!ozel && pusM.uniforms.guc.value > 0.004) { pusM.uniforms.dik.value = dik; r.autoClear = false; r.shadowMap.autoUpdate = false; r.render(pusS, pusK); r.autoClear = true; r.shadowMap.autoUpdate = true; }
  }

  return {
    boyut, ciz, r,
    /** Yakın çekim bir kareyi ayrı bir tuvale verir; ardından boyut() yeniden çağrılmalı */
    foto(u, W, H, ozel = { dx: 1.5, dy: 2.2, g: 34, a: 14, y: 0.02 }) { r.setPixelRatio(1); r.setSize(W, H, false); w = W; h = H; kam.aspect = W / H; giris = 1; ciz(u, 3, [0, 0], 0, ozel); const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').drawImage(r.domElement, 0, 0); return k; },
    /** Yazının arkasındaki pus: 0…255 renk üçlüsü, güç, yazının alt kenarı (yüksekliğe oran) */
    pus(c, g, alt) { const q = pusM.uniforms; q.renk.value.set(c[0] / 255, c[1] / 255, c[2] / 255); q.guc.value = g; q.alt.value = alt; },
    /** Ekranın altında tarayıcı çubuğunun örttüğü pay */
    alt(p, hemen) { altHedef = p; if (hemen) altPay = p; },
    /** Kırmızı konteynere ve kamyonete başka bir ad yazar */
    yaz(ad) { yuk.yaz(ad); KM.yaz(ad); }, bilgi: () => ({ cizim: r.info.render.calls, ucgen: r.info.render.triangles }),
    /** Kalite 0…2 ve en çok piksel yoğunluğu; ardından boyut() çağrılmalı */
    seviye(k, d) { kalite = k; enCokDpr = d; }, get kalite() { return kalite; },
    /** İlk kareden önce gölgelendiricileri hazırla */
    hazirla: () => r.compileAsync(sahne, kam),
    kapat() { r.dispose(); r.forceContextLoss(); },
  };
}
