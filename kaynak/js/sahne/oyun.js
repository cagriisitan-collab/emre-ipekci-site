// Lojistik oyununun sahnesi: levhaları sıraya dizer, taşıtları yürütür, kamerayı gezdirir. Kuralları bilmez; ne olacağını lojistik-oyunu.js söyler.
// Her hareket bir söz (Promise) döndürür: bitince sıradaki başlar. hiz(60) kalanını bir çırpıda bitirir, birak() yarıda keser.
import * as T from 'three';
import { kis, ara, yum, doku, rast, mat } from './alet.js';
import { isikMat, matCift, GEMI_YUVA, TIR_YUK_Y } from './tasitlar.js';
import { kasa, tirYap, lowbed, kucukArac, forkliftYap, icYuk, tekYuk, fuarYuk, pres, kopruVinc, alici, memur, KASA, yazi } from './oyun-parca.js';
import { depoYeri, yolParca, gumrukYeri, limanYeri, garYeri, havaYeri, karaYeri, denizYeri, gokYeri, teslimYeri, tren, RAY_Y } from './oyun-yer.js';

const GX = 118, PX = 244, KX = 350, SX = 2000, TX = 3000; // gümrük, terminal, kara yolculuğu, öteki yolculuklar, teslim yeri
const AKTARMA = new Set(['ray', 'vagon']); // yolda vagon değiştiren olaylar
const FOV = 24, RAD = Math.PI / 180, dur = (t) => t * t * (3 - 2 * t), son = (t) => 1 - (1 - t) ** 3, bas = (t) => t * t, zipla = (t) => (t < 0.7 ? (t / 0.7) ** 2 : 1 - Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.045);
/** Günün hâli: gök ve yer ışığı, güneş, zemin rengi (null: sayfanınki), lambalar */
const HAL = { gunduz: ['#d8eff2', '#90957f', 1.85, '#fff0d6', 3.4, null, 0], firtina: ['#93a9b1', '#4e5d62', 1.7, '#cfdfe6', 1, '#71898f', 0.5], gece: ['#5b7f9c', '#27363d', 1.45, '#a9c4ff', 0.75, '#102b34', 1], sis: ['#dfe6e6', '#a9b0ac', 2.1, '#fff', 1.3, '#cfd8d8', 0.4] };

export function oyunSahne(tuval, { kalite = 2, enCokDpr = 2, sakin = false, zemin = '#dfecec', soyle = () => {}, ses = () => {} } = {}) {
  const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(), kam = new T.PerspectiveCamera(FOV, 1, 1, 1500), gunes = new T.DirectionalLight('#fff', 3), ort = new T.HemisphereLight('#fff', '#888', 1.8); s.background = new T.Color(zemin); s.fog = new T.FogExp2(zemin, 0);
  gunes.castShadow = true; gunes.shadow.bias = -0.0005; gunes.shadow.normalBias = 0.08; gunes.shadow.camera.near = 10; gunes.shadow.camera.far = 420; const YON = new T.Vector3(0.33, 0.6, 0.73).normalize();
  const masaZ = new T.Mesh(new T.PlaneGeometry(900, 500).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.2, color: '#0b3f47' })); masaZ.receiveShadow = true; masaZ.position.y = -2.95; s.add(gunes, gunes.target, ort, masaZ);
  const renkMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: '#cf3a21' });

  /* ---------- zaman ---------- */
  let t = 0, hizi = 1, w = 2, h = 2, sonKare = 0, calisiyor = false, gorunur = true, yer = {}, sirket = { ad: 'ŞİRKETİNİZ', renk: '#cf3a21' }, V = null, S = [], kapandi = false; const TW = new Set();
  /** sure saniyede f(0…1); bitince söz tutulur. an: hareketin şu anında bir kez çalışacaklar, [[0…1, iş], …] */
  const oyna = (sure, f, e = dur, an = []) => new Promise((coz) => { if (sakin || kapandi) { f(e(1), 1); an.forEach((a) => a[1]()); coz(); iste(); return; } TW.add({ t: 0, sure, f, e, coz, an: [...an] }); f(e(0), 0); iste(); });
  const bekle = (n) => oyna(n, () => {}), hep = (...L) => Promise.all(L);
  const SUREKLI = new Set(); // (t, dt) → her karede

  /* ---------- kamera ---------- */
  // x, y, z: bakılan nokta; g: görünmesi istenen genişlik (yüksekliği bunun 1/1,42'si); a, e: yan ve yükseklik açısı. izle: x'i süren taşıt
  const K = { x: 0, y: 4, z: 0, g: 80, a: 12, e: 18 }, H = { ...K, izle: null, dx: 0, hiz: 2.6 };
  const bak = (o, hemen) => { Object.assign(H, { izle: null, dx: 0, hiz: 2.6 }, o); if (hemen || sakin || (!H.izle && Math.abs(H.x - K.x) > 240)) { for (const k of ['y', 'z', 'g', 'a', 'e']) K[k] = H[k]; K.x = H.izle ? H.izle() + H.dx : H.x; } iste(); };
  const imlec = [0, 0], hi = [0, 0];
  function kamera(dt) {
    const hx = H.izle ? H.izle() + H.dx : H.x, q = !dt ? 0 : hizi > 20 ? 1 : 1 - Math.exp(-dt * H.hiz * Math.sqrt(hizi)); K.x += (hx - K.x) * (H.izle && q < 1 ? 1 - Math.exp(-dt * Math.max(5, H.hiz) * Math.sqrt(hizi)) : q); for (const k of ['y', 'z', 'g', 'a', 'e']) K[k] += (H[k] - K[k]) * q; imlec[0] += (hi[0] - imlec[0]) * 0.06; imlec[1] += (hi[1] - imlec[1]) * 0.06;
    const tan = Math.tan((FOV / 2) * RAD), m = Math.max(K.g / (2 * tan * kam.aspect), K.g / 1.42 / (2 * tan)), a = (K.a + imlec[0] * 4) * RAD, e = (K.e - imlec[1] * 2) * RAD;
    kam.position.set(K.x + m * Math.sin(a) * Math.cos(e), Math.max(0.6, K.y + m * Math.sin(e)), K.z + m * Math.cos(a) * Math.cos(e)); kam.near = Math.max(0.4, m * 0.08); kam.far = m * 3 + 260; kam.lookAt(K.x, K.y, K.z); kam.updateProjectionMatrix();
    const yc = Math.max(7, Math.ceil(m * tan * Math.max(1.25, kam.aspect) * 1.3 / 6) * 6), sc = gunes.shadow.camera; if (sc.right !== yc) { sc.left = -yc; sc.right = yc; sc.top = yc; sc.bottom = -yc; sc.updateProjectionMatrix(); } const ad = (yc * 2) / gunes.shadow.mapSize.x * 4; gunes.target.position.set(Math.round(K.x / ad) * ad, 1, Math.round(K.z / ad) * ad); gunes.position.copy(gunes.target.position).addScaledVector(YON, 200); masaZ.position.x = K.x; masaZ.position.z = K.z;
  }

  /* ---------- ışık ---------- */
  const R0 = (k) => ({ gok: new T.Color(k[0]), yer: new T.Color(k[1]), ort: k[2], gun: new T.Color(k[3]), guc: k[4], zemin: k[5], lamba: k[6] }); let hal = R0(HAL.gunduz), hedefHal = R0(HAL.gunduz), koyu = false; const zr = new T.Color(zemin), _z = new T.Color(); let sisi = 0, hedefSis = 0;
  const halSec = (ad, hemen) => { hedefHal = R0(HAL[ad]); hedefSis = ad === 'sis' ? 0.011 : ad === 'firtina' ? 0.0022 : 0; if (hemen || sakin) { hal = R0(HAL[ad]); sisi = hedefSis; isikla(1); } };
  function isikla(q) {
    hal.gok.lerp(hedefHal.gok, q); hal.yer.lerp(hedefHal.yer, q); hal.gun.lerp(hedefHal.gun, q); for (const k of ['ort', 'guc', 'lamba']) hal[k] += (hedefHal[k] - hal[k]) * q; sisi += (hedefSis - sisi) * q; _z.set(hedefHal.zemin || zr); s.background.lerp(_z, q); s.fog.color.copy(s.background); s.fog.density = sisi;
    const kk = koyu ? 0.86 : 1; ort.color.copy(hal.gok); ort.groundColor.copy(hal.yer); ort.intensity = hal.ort * kk; gunes.color.copy(hal.gun); gunes.intensity = hal.guc * kk; const l = Math.max(hal.lamba, koyu ? 0.3 : 0); isikMat.opacity = l; isikMat.visible = l > 0.01;
  }

  /* ---------- yağmur, konfeti ---------- */
  const yagmur = (() => { const n = 420, p = new Float32Array(n * 6), q = rast(5), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#dcebef', transparent: true, opacity: 0.55, fog: false })), D = Array.from({ length: n }, () => [(q() - 0.5) * 190, q() * 60, (q() - 0.5) * 110]); m.frustumCulled = false; m.visible = false; m.adim = (dt) => { D.forEach((d, i) => { d[1] -= dt * 52; d[0] -= dt * 12; if (d[1] < -2) { d[1] += 60; d[0] += 14; } p.set([d[0], d[1], d[2], d[0] + 0.55, d[1] + 2.4, d[2]], i * 6); }); g.attributes.position.needsUpdate = true; m.position.x = K.x; }; return m; })(); s.add(yagmur);
  const konfeti = (() => { const n = 150, q = rast(9), R = ['#cf3a21', '#efb32a', '#1f63a8', '#2f7d52', '#fffdf6'], m = new T.InstancedMesh(new T.PlaneGeometry(0.42, 0.26), new T.MeshBasicMaterial({ side: T.DoubleSide }), n), o = new T.Object3D(), c = new T.Color(), D = Array.from({ length: n }, () => [q(), q(), q(), q()]); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(R[i % 5])); m.frustumCulled = false; m.visible = false; m.adim = (x, z, f) => { D.forEach(([a, b, d, e], i) => { const ya = f * 5.2, yy = 1 + (13 + b * 9) * ya * 0.42 - 4.6 * ya * ya * 0.42; o.position.set(x + (a - 0.5) * 26 * Math.min(1, ya), Math.max(0.05, yy), z + (d - 0.5) * 14 * Math.min(1, ya)); o.rotation.set(ya * (3 + e * 5), ya * (2 + a * 5), e * 6); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; return m; })(); s.add(konfeti);

  /* ---------- kare ---------- */
  let sayac = 0, sureT = 0, kaldir = 0, izle = null, ilk = null;
  function ciz(dt) { for (const f of SUREKLI) f(t, dt); isikla(dt ? 1 - Math.exp(-dt * 2.2) : 1); kamera(dt); if (yagmur.visible) yagmur.adim(dt); r.render(s, kam); }
  function kare(simdi) {
    calisiyor = false; if (kapandi) return; const dt0 = (simdi - sonKare) / 1000; if (dt0 < 0.036 && !TW.size && !sakin && Math.abs(K.g - H.g) < 0.2 && Math.abs(K.a - H.a) < 0.1) { iste(); return; } /* boştayken saniyede 25 kare yeter */ sonKare = simdi; const dt = Math.min(0.05, Math.max(0.001, dt0 || 0.016)); t += dt;
    for (const x of [...TW]) { x.t += dt * hizi; const q = Math.min(1, x.t / x.sure); x.f(x.e(q), q); while (x.an.length && q >= x.an[0][0]) x.an.shift()[1](); if (q >= 1) { TW.delete(x); x.coz(); } }
    ciz(dt); if (ilk) { ilk(); ilk = null; } if (izle && TW.size && dt0 < 0.5) { sayac++; sureT += dt0; if (sayac > 40) { izle(sureT / sayac); sayac = 0; sureT = 0; } }
    if (sakin) { if (++kaldir < 3) iste(); } else if (gorunur) iste();
  }
  function iste() { if (sakin) kaldir = 0; if (!calisiyor && !kapandi && gorunur) { calisiyor = true; requestAnimationFrame((x) => { if (!sonKare || x - sonKare > 400) sonKare = x - 16; kare(x); }); } }
  /** Ekranı karartıp arada f'yi çalıştırır */
  const gecis = async (f) => { tuval.classList.add('kararti'); await bekle(0.26); f(); K.x = H.izle ? H.izle() + H.dx : H.x; for (const k of ['y', 'z', 'g', 'a', 'e']) K[k] = H[k]; tuval.classList.remove('kararti'); await bekle(0.1); };

  /* ---------- levhalar ---------- */
  const PAY = new Set([mat, matCift, isikMat, renkMat]);
  const at = (g) => { if (!g) return; s.remove(g); g.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && !PAY.has(m) && !m.userData.ortak) { m.map?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); };
  const koy = (ad, kur, x = 0) => { if (!yer[ad]) { const g = kur(); g.position.x = x; s.add(g); yer[ad] = g; } return yer[ad]; };
  const sil = (...L) => L.forEach((ad) => { if (yer[ad]) { SUREKLI.delete(yer[ad].surekli); at(yer[ad]); delete yer[ad]; } });
  const D = koy('depo', () => depoYeri(renkMat)), F = [forkliftYap(), forkliftYap()]; F.forEach((f, i) => { s.add(f); f.position.set(-28 - i * 5, D.zemin, 3 - i * 2.4); });
  // boşta duran forklift: arada bir raf önünde gezer
  let bosta = true; SUREKLI.add((q) => { if (!bosta || !D.visible) return; const c = (q * 0.07) % 1, x = -30 + (c < 0.5 ? yum(0, 0.42, c) : 1 - yum(0.5, 0.94, c)) * 15; F[0].position.set(x, D.zemin, -5.2); F[0].rotation.y = 0; F[0].don(x); F[1].position.set(-38, D.zemin, 2.4); F[1].rotation.y = 0.4; });

  /* ---------- araç ---------- */
  const TIRLI = ['dc20', 'hc40', 'rf40', 'ot40', 'fr40', 'tk20', 'tente', 'frigo'], ARK = { dc20: 6.23, hc40: 6.2, rf40: 6.2, ot40: 6.2, fr40: 6.2, tk20: 6.23, tente: 7.25, frigo: 7.25, kamyon: 3.3, van: 1.65, lowbed: 8.95 };
  function aracYap(k, o = {}) {
    const renk = sirket.renk, ad = sirket.ad, kk = KASA[k] ? k : 'kamyon', b = { k, renk, yazi: ad, no: o.no && KASA[k] && !['tente', 'frigo', 'kamyon', 'van'].includes(k) ? o.no : '', kod: o.kod, etiket: o.etiket }; let g, ks = null;
    if (k === 'lowbed') g = lowbed(renk); else if (TIRLI.includes(kk)) { g = tirYap(renk); ks = kasa(kk, b); ks.position.x = kk === 'dc20' || kk === 'tk20' ? -3.2 : ['tente', 'frigo'].includes(kk) ? -0.45 : -0.1; g.yuk.add(ks); } else { g = kucukArac(kk, renk); ks = kasa(kk, b); g.yuk.add(ks); }
    return { k: k === 'lowbed' ? k : kk, g, kasa: ks, ark: ARK[k === 'lowbed' ? k : kk], bilgi: b };
  }
  const rampaX = (v) => (v.k === 'lowbed' ? 14 : -7.45 + v.ark + 0.2), vx = () => V.g.position.x;
  const surer = (v, x0, x1, sure, e = dur, an) => oyna(sure, (q) => { const x = ara(x0, x1, q); v.g.position.x = x; v.g.don(x); }, e, an);
  const aracAt = () => { if (V) { at(V.g); V = null; } };

  /* ---------- sahnenin işleri ---------- */
  const DEPO_BAK = { x: -7, y: 4.4, z: -3, g: 58, a: 11, e: 18 };
  const depoda = () => { sil('gumruk', 'yol1', 'yol2', 'terminal', 'sefer', 'teslim'); S.forEach(at); S = []; D.visible = true; F.forEach((f) => { f.visible = true; }); halSec('gunduz'); yagmur.visible = false; konfeti.visible = false; };
  const api = {
    r, boyut(W, Hh, dpr = 1) { w = Math.max(2, W); h = Math.max(2, Hh); r.setPixelRatio(Math.min(dpr, enCokDpr)); r.setSize(w, h, false); kam.aspect = w / h; const g = kalite === 2 ? 2048 : 1024; if (gunes.shadow.mapSize.x !== g) { gunes.shadow.mapSize.set(g, g); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } gunes.castShadow = kalite > 0; iste(); },
    seviye(k, d) { kalite = k; enCokDpr = d; }, hizOlc(f) { izle = f; }, zemin(renk, koyuMu) { zr.set(renk); koyu = koyuMu; if (!hedefHal.zemin) s.background.set(renk); isikla(1); iste(); }, imlec(x, y) { hi[0] = x; hi[1] = y; if (!sakin) iste(); },
    gorunur(a) { gorunur = a; sonKare = 0; if (a) iste(); }, hiz(n) { hizi = n; }, get mesgul() { return TW.size > 0; }, /** Süren sahneyi bırakır; bekleyen sözler hiç tutulmaz */ birak() { TW.clear(); tuval.classList.remove('kararti'); S.forEach(at); S = []; }, hazirla: () => r.compileAsync(s, kam), /** İlk kare çizilince tutulur; sekme arka plandaysa öne gelene kadar bekler */ ilkKare: () => new Promise((c) => { ilk = c; iste(); }), kapat() { kapandi = true; r.dispose(); r.forceContextLoss(); }, bilgi: () => ({ cizim: r.info.render.calls, ucgen: r.info.render.triangles, doku: r.info.memory.textures, geo: r.info.memory.geometries }),
    /** Şirketin adı ve rengi: depo, tabela, kapıdaki aracın kasası */
    sirket(ad, renk) { const y = ad || 'ŞİRKETİNİZ', rd = renk !== sirket.renk; sirket = { ad: y, renk }; renkMat.color.set(renk); D.tabela.yaz(y); if (V && rd) { const { k, bilgi, g } = V, x = g.position.x; aracAt(); V = aracYap(k, bilgi); V.g.position.x = x; s.add(V.g); } else V?.kasa?.boya?.({ yazi: y }); iste(); },
    /** Deponun tabelası (ithalatta mal satıcının deposundan yüklenir) */
    tabela(m) { D.tabela.yaz(m); iste(); },
    /** Kasaya tehlike etiketi yapıştırır */
    etiket(e) { if (V?.kasa) { V.bilgi.etiket = e; V.kasa.boya?.({ etiket: e }); iste(); } },
    /** Kuruluş ve iş panosu: depo önünde bekleyen tır. n: bitmiş iş sayısı, bahçeye o kadar konteyner dizilir */
    avlu(n = 0, { yakin = false, hemen = false } = {}) {
      depoda(); if (!V || V.k !== 'hc40' || V.g.position.x > 60) { aracAt(); V = aracYap('hc40', { no: 'EMRU 260001 3', kod: '45G1' }); s.add(V.g); } V.kasa.yan(0); V.kasa.kapak(0); V.g.position.set(rampaX(V) + (yakin ? 3 : 0), 0, 0); if (yer.istif) sil('istif'); bosta = true;
      if (n) koy('istif', () => { // biten işlerin konteynerleri: tek çizimde hepsi
        const g = new T.Group(), N = Math.min(12, n), k0 = kasa('hc40', { renk: sirket.renk, yazi: sirket.ad, no: 'EMRU 260001 3', kod: '45G1' }), yan = new T.InstancedMesh(new T.PlaneGeometry(12.19, 2.9), k0.on.material[4], N), govde = new T.InstancedMesh(new T.BoxGeometry(12.19, 2.88, 2.4), new T.MeshLambertMaterial({ color: sirket.renk, flatShading: true }), N), o = new T.Object3D();
        for (let i = 0; i < N; i++) { const x = 22 + (i % 2) * 13.4, y = Math.floor(i / 6) * 2.9 + 1.45, z = -19.5 + (Math.floor(i / 2) % 3) * 3.6; o.position.set(x, y, z); o.updateMatrix(); govde.setMatrixAt(i, o.matrix); o.position.z = z + 1.22; o.updateMatrix(); yan.setMatrixAt(i, o.matrix); } govde.castShadow = govde.receiveShadow = yan.receiveShadow = true; g.add(govde, yan); return g;
      });
      bak(yakin ? { x: 1.5, y: 3.4, z: 0, g: 25, a: 14, e: 9 } : { x: n ? -5 : -13, y: 4.6, z: -5, g: n ? 92 : 78, a: 11, e: 18 }, hemen);
    },
    /** Boş aracı rampaya yanaştırır */
    async arac(k, o = {}) {
      depoda(); bosta = true; if (k === 'lowbed') sil('istif'); /* vincin kurulacağı yer boşalsın */ const eski = V; if (eski) { eski.kasa?.kapak(0); if (eski.g.position.x < 60) await surer(eski, vx(), 78, 0.95, bas); at(eski.g); } V = aracYap(k, o); s.add(V.g); const x = rampaX(V); V.g.position.x = 74; bak({ ...DEPO_BAK, x: V.k === 'lowbed' ? 6 : -5 }); ses('geri'); await surer(V, 74, x, 1.9, son);
      if (V.kasa) await oyna(0.5, (q) => { V.kasa.kapak(q); V.kasa.yan(q); });
    },
    /** Uymayan araç: iki koli sığar, gerisi rampada kalır; kapı kapanmaz */
    async sigmaz() { if (!V) return; const x = vx(); await oyna(0.5, (q) => { V.g.position.x = x + Math.sin(q * Math.PI * 4) * 0.12; }); },
    /** Yükleme. gor: yükün görünüşü, oran: kasanın ne kadarı dolacak (0…1), adet: tek parça mı */
    async yukle({ gor, oran = 1, tek = false, sayac = () => {} }) {
      bosta = false; const v = V, f = F, zy = D.zemin;
      if (v.k === 'lowbed') { // makine köprü vinciyle iner
        const p = pres(), c = kopruVinc({ en: 27, yuk: 12, boy: 10, kanca: 'aski' }); c.position.set(13.9, 0, -6.4); p.position.set(13.9, 0, -13); s.add(p, c); S.push(c); c.ayar(6.4, 9); bak({ x: 12, y: 4.6, z: -3, g: 40, a: 16, e: 17 }); soyle('Köprü vinci makinenin üstüne geliyor.'); await oyna(1.6, (q) => c.ayar(ara(6.4, -6.6, q), 9)); await oyna(0.9, (q) => c.ayar(-6.6, ara(9, 3.65, q))); ses('kanca');
        soyle('28 ton yerden kalktı. Vinç makineyi lowbedin üstüne taşıyor.'); await oyna(1.5, (q) => { p.position.y = q * 4; c.ayar(-6.6, 3.65 + q * 4); }); await oyna(2, (q) => { p.position.z = ara(-13, 0, q); c.ayar(p.position.z + 6.4, 7.65); }); await oyna(1.6, (q) => { p.position.y = ara(4, 0.92, q); c.ayar(6.4, p.position.y + 3.65); }); ses('kutu'); s.remove(p); p.position.set(0, 0, 0); v.g.yuk.add(p); p.zincir.visible = true; sayac(1); soyle('Makine zincirlendi, gergiler sıkıldı.'); await oyna(1, (q) => c.ayar(6.4, ara(4.57, 9, q))); return;
      }
      const ks = v.kasa, kucuk = ['kamyon', 'van'].includes(v.k); let ic, n, adim;
      if (gor === 'fuar') { ic = fuarYuk(); ic.position.set(0, ks.taban, 0); ic.children.forEach((c) => { c.visible = false; }); ks.ic.add(ic); n = ic.children.length; adim = n; }
      else if (tek) { ic = tekYuk('sandik'); ic.position.set(-0.6, ks.taban, 0); ic.visible = false; ks.ic.add(ic); n = 1; adim = 1; }
      else { ic = icYuk(gor, 400, ks.L, ks.H); const hep_ = ic.n; at(ic); n = Math.max(2, Math.round(hep_ * kis(oran, 0.12, 1))); ic = icYuk(gor, n, ks.L, ks.H); ic.position.y = ks.taban; ks.ic.add(ic); adim = Math.min(7, Math.max(3, Math.ceil(n / Math.max(2, ic.sutun)))); }
      f.forEach((q) => { q.yuk.clear(); q.yuk.add(tekYuk(gor === 'fuar' ? 'sandik' : gor)); q.visible = true; q.rotation.y = 0; }); bak({ x: v.g.position.x + ks.position.x - (kucuk ? 2.6 : 0.6), y: 3, z: 0, g: kucuk ? 21 : ks.L < 7 ? 22 : 27, a: 9, e: 12 }); soyle(gor === 'fuar' ? 'Sandıklar, tezgâh ve makine içeri giriyor.' : tek ? 'Forklift sandığı aldı.' : 'Forkliftler ilk sırayı aldı.');
      const kx = v.g.position.x + ks.position.x, giris = kx - ks.L / 2, tur = 1.15, sayi_ = tek ? 1 : adim, hedef = (i) => (kucuk || tek ? giris - 1.6 : Math.min(kx + ks.L / 2 - 2.6 - (i / sayi_) * (ks.L - 3.4) * kis(oran + 0.15, 0.3, 1), kx + ks.L / 2 - 2.6)), birakti = new Set(); let yari = false;
      await oyna(tur * (sayi_ + 0.85), (_, p) => {
        const T0 = p * (sayi_ + 0.85); f.forEach((q, a) => {
          let git = false; for (let i = a; i < sayi_; i += 2) { const c = T0 - i * 1; if (c < 0 || c > 1.85) continue; git = true; const ileri = c < 0.85 ? dur(c / 0.85) : c < 1 ? 1 : 1 - dur((c - 1) / 0.85), x0 = -25 - a * 1.5, x1 = hedef(i), x = ara(x0, x1, ileri), z = ara(3.4 - a * 6.4, 0, yum(0.12, 0.62, ileri)), dy = ks.taban * yum(giris - 1.4, giris + 0.2, x) * (kucuk ? 0 : 1); q.position.set(x, zy + dy, z); q.rotation.y = c < 0.85 || c > 1 ? -Math.atan2((ara(3.4 - a * 6.4, 0, yum(0.12, 0.62, Math.min(1, ileri + 0.02))) - z), Math.max(0.2, (x1 - x0) * 0.02)) : 0; q.don(x); q.yuk.visible = c < 0.92; q.catal.position.y = 0.14 + (c > 0.7 && c < 0.92 ? 0.12 : 0.05); if (c > 0.92 && !birakti.has(i)) { birakti.add(i); ses('kutu'); } }
          if (!git) { q.position.set(-25 - a * 1.5, zy, 3.4 - a * 6.4); q.rotation.y = 0; q.yuk.visible = true; }
        });
        const k = kis((T0 - 0.86) / sayi_) * n; sayac(k / n); if (gor === 'fuar') ic.children.forEach((c, i) => { c.visible = i < k + 0.1; }); else if (tek) ic.visible = k > 0.02; else ic.dolu(k >= n - 0.02 ? n + 1 : k); if (!yari && p > 0.55) { yari = true; if (!tek && gor !== 'fuar') soyle('Önce taban, sonra üst kat. Ağırlık iki yana eşit dağılıyor.'); }
      }, (q) => q); f.forEach((q) => { q.yuk.visible = false; });
    },
    /** Yan ve kapılar kapanır, mühür takılır */
    async kapa() { const k = V.kasa; if (k) { ses('kapi'); await hep(oyna(0.7, (q) => k.yan(1 - q), zipla), oyna(0.9, (q) => k.kapak(1 - q))); ses('muhur'); } F.forEach((q) => q.yuk.clear()); bosta = true; await bekle(0.5); },

    /** Gümrüğe gider ve kolun önünde durur. uzak: depodan değil, yolun ötesinden gelir (ithalat) */
    async gumruge(ad, kadin, uzak = false) {
      const G = koy('gumruk', () => gumrukYeri(ad, kadin), GX); koy('yol1', () => yolParca(60, 76)); G.kolAc(0); G.hat(null); const x1 = GX - 8, f = (q) => G.ruzgar(q); G.surekli = f; SUREKLI.add(f);
      if (uzak) await gecis(() => { bindir(); sil('sefer', 'terminal'); D.visible = false; F.forEach((q) => { q.visible = false; }); V.g.position.set(GX - 38, 0, 0); bak({ izle: vx, dx: -2, y: 4.2, z: 0, g: 46, a: 8, e: 14 }, true); halSec('gunduz', true); yagmur.visible = false; });
      else bak({ izle: vx, dx: 3, y: 4, z: 0, g: 44, a: 6, e: 13, hiz: 1.8 }); ses('korna'); await surer(V, vx(), x1, uzak ? 2 : 4.4); await hep(oyna(0.5, () => {}));
    },
    /** Kamera memurun masasına yaklaşır */
    async masa(a = -22) { const G = yer.gumruk; bak({ x: GX - 14.2, y: 1.66, z: 9, g: 5.6, a, e: 7, hiz: 2.4 }); G.memur.yuz(0.75); await bekle(1.1); await selam(G.memur); },
    hat(renk) { yer.gumruk?.hat(renk); if (renk) ses('dugme'); iste(); },
    /** Belgeleri masaya bırakır: n kâğıt üst üste */
    async evrakVer(n) { const G = yer.gumruk; kagitSil(); const L = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(kagitGeo(), kagitMat()); m.castShadow = true; m.position.set(0.15, 1.5, 1.6); G.masa.add(m); return m; }); G.kagit = L; ses('kagit'); await hep(...L.map((m, i) => oyna(0.42 + i * 0.05, (q) => { m.position.set(ara(0.2 - i * 0.03, 0.62, q), ara(1.55, 1.03 + i * 0.006, q) + Math.sin(q * Math.PI) * 0.12, ara(1.7, 0.16, q)); m.rotation.y = ara(0.5, 0.1 - (i % 3) * 0.09, q); }))); G.sira = 0; },
    /** Üstteki belgeyi önüne alır; uygunsa damgalar, değilse geri uzatır */
    async bak(uygun) {
      const G = yer.gumruk, L = G.kagit || [], m = L[L.length - 1 - (G.sira || 0)]; G.sira = (G.sira || 0) + 1; if (!m) return; const M = G.memur, b = m.position.clone(), rb = m.rotation.y; M.bas.rotation.x = 0.2; await oyna(0.24, (q) => { m.position.lerpVectors(b, _a.set(0.03, 1.035, 0.08), q); m.rotation.y = rb * (1 - q); });
      if (uygun) { const ka = G.kase, k0 = ka.position.clone(); await oyna(0.34, (q) => { const u = q < 0.55 ? dur(q / 0.55) : 1, i = q < 0.55 ? 0 : dur((q - 0.55) / 0.45); ka.position.set(ara(k0.x, 0.05, u), 1.11 + Math.sin(Math.min(1, u) * Math.PI) * 0.2 + (1 - i) * u * 0.2 - i * 0.06, ara(k0.z, 0.1, u)); uzat(M, 1, ka.position); }); ses('damga'); m.material = kagitMat(1); await oyna(0.3, (q) => { ka.position.set(ara(0.05, k0.x, q), 1.05 + Math.sin(q * Math.PI) * 0.22 + q * 0.06, ara(0.1, k0.z, q)); uzat(M, 1, ka.position); }); kolIndir(M, 1); const c = m.position.clone(), y = 1.03 + G.sira * 0.007; await oyna(0.16, (q) => m.position.lerpVectors(c, _b.set(-1.02, y, -0.02), q)); }
      else { ses('olmaz'); M.yuz(0.15); await oyna(0.36, (q) => { M.bas.rotation.y = Math.sin(q * Math.PI * 4) * 0.28; }); const c = m.position.clone(); m.material = kagitMat(2); await oyna(0.3, (q) => { m.position.set(ara(c.x, 0.35, q), ara(c.y, 0.9, q), ara(c.z, 1.7, q)); }); m.visible = false; M.yuz(0.55); } M.bas.rotation.x = 0; M.bas.rotation.y = 0;
    },
    yuz(n) { yer.gumruk?.memur.yuz(n); iste(); }, /** Sahneyle aynı saate bağlı sayaç: f(0…1) */ sayac: (sure, f) => oyna(sure, (_, q) => f(q)), bekle, async basSalla() { const M = yer.gumruk?.memur; if (M) { M.yuz(0.9); await oyna(0.5, (q) => { M.bas.rotation.x = Math.sin(q * Math.PI * 3) * 0.13; }); M.bas.rotation.x = 0; } },
    /** Kırmızı hat: kapılar açılır, memur içeri bakar */
    async muayene(ac) { const G = yer.gumruk, k = V.kasa; if (ac) { kagitSil(); if (!G.ikinci) { G.ikinci = memur(false); G.ikinci.position.set(-8 - V.ark - 1.7, 0, 1.7); G.ikinci.rotation.y = 2; G.add(G.ikinci); } bak({ x: GX - 8 - V.ark + 1.2, y: 2.3, z: 1, g: 15, a: -34, e: 10 }); if (k) { ses('kapi'); await oyna(0.9, (q) => { k.kapak(q); k.yan(q); }); } await oyna(0.7, (q) => { G.ikinci.bas.rotation.y = Math.sin(q * 6) * 0.3; }); } else { if (k) { await oyna(0.7, (q) => { k.kapak(1 - q); k.yan(1 - q); }); ses('muhur'); } if (G.ikinci) { G.remove(G.ikinci); G.ikinci = null; } } },
    /** Kol kalkar */
    async gec() { const G = yer.gumruk; kagitSil(); G.hat('yesil'); ses('dugme'); bak({ izle: vx, dx: 2, y: 4, z: 0, g: 42, a: 8, e: 13 }); await oyna(0.7, (q) => G.kolAc(q)); },

    /** Araçtan gemiye, trene ya da uçağa geçiş; sonunda taşıt yola çıkar. depodan: gümrüğe uğramadan (ithalat) */
    async cikis(mod, { ad = 'SAMSUN LİMANI', gor, tek, depodan = false, yerKalmadi = false } = {}) {
      if (mod === 'kara') return; const git = async (x, an = []) => { if (depodan) { await surer(V, vx(), 76, 1.7, bas); await gecis(() => { D.visible = false; F.forEach((q) => { q.visible = false; }); V.g.position.x = PX - 58; bak({ izle: vx, dx: 4, y: 7, z: 2, g: 70, a: 14, e: 13 }, true); }); } await surer(V, vx(), x, depodan ? 2.6 : 4, dur, an); };
      if (!depodan) koy('yol2', () => yolParca(160, 174));
      if (mod === 'deniz') {
        const L = koy('terminal', () => limanYeri(ad, 'KARADENİZ YILDIZI'), PX), k = V.kasa, sr = (q) => { L.su.dalga(q); L.gemi.position.y = -1.85 + Math.sin(q * 0.7) * 0.1; }; SUREKLI.add(sr); L.surekli = sr; L.vinc.ayar(0, 22); bak({ izle: vx, dx: 2, y: 4, z: -1, g: 40, a: 40, e: 26, hiz: 1.4 }); await git(PX - (k?.position.x || 0), [[depodan ? 0.12 : 0.42, () => bak({ x: PX + 1, y: 4.6, z: -2, g: 25, a: 73, e: 23 }, true)]]); soyle('Vinç konteynerin üstüne iniyor.');
        const tepe = TIR_YUK_Y + k.H, y1 = -1.85 + GEMI_YUVA.y, z1 = 18.4 + GEMI_YUVA.z; await oyna(1, (q) => L.vinc.ayar(0, ara(22, tepe, q))); ses('kanca'); const yuk = cikar(k, PX); soyle('Konteyner tırdan ayrıldı, gemideki yerine gidiyor.'); surer(V, vx(), PX + 90, 3.4, bas).then(() => { if (V) V.g.visible = false; });
        await oyna(1.7, (q) => { yuk.position.y = ara(TIR_YUK_Y, 24, q); L.vinc.ayar(0, yuk.position.y + k.H); }, dur, [[0.4, () => bak({ x: PX + 3, y: 13, z: 10, g: 60, a: 28, e: 13 }, true)]]); await oyna(1.6, (q) => { yuk.position.z = ara(0, z1, q); L.vinc.ayar(yuk.position.z, 24 + k.H); }); await oyna(1.4, (q) => { yuk.position.y = ara(24, y1, q); L.vinc.ayar(z1, yuk.position.y + k.H); }); ses('kutu'); L.gemi.attach(yuk); soyle('Yüklendi. Acente konşimentoyu şimdi düzenleyebilir.'); await oyna(0.9, (q) => L.vinc.ayar(z1, ara(y1 + k.H, 30, q)));
        ses('gemi'); soyle('Halatlar çözüldü, gemi limandan ayrılıyor.'); L.gemi.iz.visible = true; bak({ x: PX + 24, y: 9, z: 12, g: 118, a: 24, e: 14, hiz: 1.4 }); const x0 = L.gemi.position.x; await oyna(3.6, (q) => { L.gemi.position.x = x0 + q * 52; L.gemi.iz.material.opacity = q * 0.6; }, bas); return;
      }
      if (mod === 'demir') {
        const L = koy('terminal', () => garYeri(ad), PX), k = V.kasa; L.vinc.ayar(-4.4, 10); bak({ izle: vx, dx: 6, y: 4.6, z: 3, g: 52, a: 14, e: 17, hiz: 1.6 }); await git(PX - (k?.position.x || 0)); soyle('Köprü vinci konteyneri tutuyor.'); bak({ x: PX + 3, y: 5, z: 4, g: 40, a: 18, e: 18 });
        const y1 = RAY_Y + 1.32; await oyna(0.9, (q) => L.vinc.ayar(-4.4, ara(10, TIR_YUK_Y + k.H, q))); ses('kanca'); const yuk = cikar(k, PX); surer(V, vx(), PX + 100, 3.4, bas).then(() => { if (V) V.g.visible = false; }); await oyna(1, (q) => { yuk.position.y = ara(TIR_YUK_Y, 6.4, q); L.vinc.ayar(-4.4, yuk.position.y + k.H); }); soyle('Konteyner raydaki vagona geçiyor.'); await oyna(1.2, (q) => { yuk.position.z = ara(0, 8.5, q); L.vinc.ayar(yuk.position.z - 4.4, 6.4 + k.H); }); await oyna(1, (q) => { yuk.position.y = ara(6.4, y1, q); L.vinc.ayar(4.1, yuk.position.y + k.H); }); ses('kutu'); L.tren.attach(yuk); await oyna(0.7, (q) => L.vinc.ayar(4.1, ara(y1 + k.H, 11, q)));
        ses('tren'); soyle('Tren kalkıyor.'); const x0 = L.tren.position.x; bak({ x: PX + 26, y: 4, z: 6, g: 74, a: 14, e: 15, hiz: 1.4 }); await oyna(3.2, (q) => { L.tren.position.x = x0 + q * 46; }, bas); return;
      }
      // hava yolu
      const L = koy('terminal', () => havaYeri(ad), PX), P = L.yukleyici, U = L.ucak; bak({ izle: vx, dx: 6, y: 5, z: -4, g: 58, a: 14, e: 16, hiz: 1.6 }); await git(PX + 6); await oyna(0.5, (q) => { V.kasa.kapak(q); }); P.kat(1.35); U.kapak(1); soyle(tek ? 'Sandık kamyondan iniyor.' : 'Paletler kamyondan iniyor.'); bak({ x: PX + 14, y: 3.6, z: -4, g: 30, a: 22, e: 15 });
      const f = forkliftYap(); s.add(f); S.push(f); const cins = tek ? 'sandik' : gor === 'balik' ? 'balik' : gor, tur = tek ? 1 : 2, arka = PX + 6 - V.ark; if (yerKalmadi) { await oyna(0.8, (q) => U.kapak(1 - q)); soyle('Kapak kapandı. Sandık dışarıda kaldı.'); f.visible = false; const c = tekYuk(cins); c.position.set(PX + 17.2, 0, -1.2); s.add(c); S.push(c); L.kalan = c; ses('olmaz'); await bekle(0.8); return; }
      for (let i = 0; i < tur; i++) {
        const c = tekYuk(cins); f.yuk.clear(); f.yuk.add(c); f.yuk.visible = true; await oyna(1.5, (q) => { const u = q; f.position.set(ara(arka - 3.4, PX + 17.2, yum(0, 0.8, u)), 0, ara(1.9, 0.2, yum(0.55, 1, u))); f.rotation.y = ara(0, Math.PI / 2, yum(0.62, 0.95, u)); f.don(f.position.x); f.catal.position.y = ara(0.2, 1.42, yum(0.6, 1, u)); }); await oyna(0.4, (q) => { f.position.z = ara(0.2, -2.4, q); }); f.yuk.clear(); c.position.set(0, 0.26, 0); c.rotation.y = -Math.PI / 2; const kap = new T.Group(); kap.position.set(1.4, 0, 0); kap.add(c); P.p.add(kap); ses('kutu'); await oyna(0.35, (q) => { f.position.z = ara(-2.4, 0.6, q); });
        soyle('Makaslı yükleyici uçağın alt kapısına kalkıyor.'); await oyna(1, (q) => P.kat(ara(1.35, 3.05, q))); await oyna(0.8, (q) => { kap.position.x = ara(1.4, 5.6, q); kap.scale.setScalar(ara(1, 0.92, q)); }); P.p.remove(kap); ses('kutu'); await oyna(0.6, (q) => P.kat(ara(3.05, 1.35, q)));
      }
      surer(V, vx(), PX + 60, 2.6, bas); await oyna(0.6, (q) => U.kapak(1 - q)); f.visible = false; await ucur(L);
    },
    /** Uçakta yer kalmadıysa: bir sonraki uçağa biner */
    async sonraki() { const L = yer.terminal, U = L.ucak, P = L.yukleyici, c = L.kalan; if (!c) return; await oyna(0.5, (q) => U.kapak(q)); const b = c.position.clone(); await oyna(0.8, (q) => { c.position.set(b.x, Math.sin(q * Math.PI) * 0.6 + q * 1.6, ara(b.z, -5.2, q)); }); P.p.attach(c); await oyna(0.9, (q) => P.kat(ara(1.35, 3.05, q))); const z0 = c.position.x; await oyna(0.7, (q) => { c.position.x = z0 + q * 3.4; }); P.p.remove(c); await oyna(0.5, (q) => { U.kapak(1 - q); P.kat(ara(3.05, 1.35, q)); }); surer(V, vx(), PX + 60, 2.4, bas); await ucur(L); },

    /** Yolculuğun ilk yarısı: olayın olduğu yere kadar */
    async yola(mod, gor) {
      const ozel = mod === 'deniz' ? (gor === 'kanal' ? 'kanal' : 'acik') : mod === 'demir' ? (AKTARMA.has(gor) ? gor : '') : gor;
      if (mod === 'kara') { if (!yer.gumruk) await gecis(() => { D.visible = false; F.forEach((q) => { q.visible = false; }); koy('sefer', () => karaYeri('kara', ozel), KX); V.g.position.set(KX - 130, 0, 0); bak({ izle: vx, dx: 6, y: 4, z: -2, g: 48, a: -10, e: 13 }, true); }); const L = koy('sefer', () => karaYeri('kara', ozel), KX), f = (q) => L.trafik(q); SUREKLI.add(f); L.surekli = f; const dx = { kuyruk: 5, kopru: 10, gece: -12 }[gor] ?? -6; bak({ izle: vx, dx: gor === 'kuyruk' ? 14 : gor === 'kopru' ? 10 : 6, y: 4, z: -2, g: gor === 'kuyruk' ? 62 : 48, a: -10, e: 13, hiz: 1.5 }); ses('korna'); await surer(V, vx(), KX + dx, 6.4, dur, gor === 'gece' ? [[0.3, () => halSec('gece')]] : []); sil('yol1', 'yol2', 'gumruk'); D.visible = false; F.forEach((q) => { q.visible = false; }); return; }
      const yuk = yukBul(); await gecis(() => {
        const M = mod === 'deniz' ? denizYeri(ozel, 'KARADENİZ YILDIZI') : mod === 'demir' ? karaYeri('demir', ozel) : gokYeri(); M.position.x = SX; s.add(M); yer.sefer = M; D.visible = false; F.forEach((q) => { q.visible = false; }); if (V) V.g.visible = false;
        if (mod === 'deniz') { M.gemi.add(yuk); yuk.position.set(GEMI_YUVA.x, GEMI_YUVA.y, GEMI_YUVA.z); yuk.rotation.set(0, 0, 0); M.tasit = M.gemi; const f = (q, dt) => { const g = M.sert ?? 1; M.su.dalga(q, g); M.gemi.position.y = -0.2 + Math.sin(q * 0.7) * 0.14 * g; M.gemi.rotation.x = Math.sin(q * 0.55) * 0.008 * g; M.gemi.rotation.z = Math.sin(q * 0.8) * 0.006 * g; M.taka.forEach((x, i) => { x.position.y = -0.2 + Math.sin(q * 0.9 + i * 2) * 0.16 * g; x.rotation.x = Math.sin(q * 0.8 + i) * 0.05 * g; }); if (M.uyari) M.uyari.visible = Math.sin(q * 7) > 0; }; SUREKLI.add(f); M.surekli = f; M.gemi.iz.visible = true; M.gemi.iz.material.opacity = 0.6; M.gemi.position.x = -118; bak({ izle: () => SX + M.gemi.position.x, dx: 12, y: 9, z: 0, g: 128, a: 17, e: 14, hiz: 1.4 }, true); }
        else if (mod === 'demir') { const tr = tren(0, 0, 21); M.add(tr); tr.add(yuk); yuk.position.set(0, 1.32, 0); yuk.rotation.set(0, 0, 0); tr.position.x = -128; M.tasit = M.tren = tr; if (M.vinc) M.vinc.ayar(-4.2, 11); bak({ izle: () => SX + tr.position.x, dx: 12, y: 5, z: -2, g: 74, a: 14, e: 14, hiz: 1.4 }, true); }
        else { const U = yer.terminal?.ucak; const u = U || new T.Group(); M.add(u); u.position.set(-104, 25, 0); u.rotation.set(0, 0, 0); u.govde.position.y = 0; u.teker.visible = false; M.tasit = u; const f = (q) => { u.govde.position.y = Math.sin(q * 0.9) * 0.3; u.govde.rotation.x = Math.sin(q * 0.6) * 0.025; M.bulut.position.x = -((q * 1.6) % 28); }; SUREKLI.add(f); M.surekli = f; bak({ izle: () => SX + u.position.x, dx: 6, y: 24, z: 0, g: 72, a: 16, e: 11, hiz: 1.4 }, true); }
        sil('terminal', 'gumruk', 'yol1', 'yol2');
      });
      const M = yer.sefer, g = M.tasit, x0 = g.position.x, x1 = mod === 'demir' ? (AKTARMA.has(gor) ? 20 : -10) : mod === 'deniz' ? (gor === 'kanal' ? -34 : -30) : 0; const an = gor === 'firtina' ? [[0.25, () => { halSec('firtina'); yagmur.visible = !sakin; ses('gok'); }]] : gor === 'sis' ? [[0.25, () => halSec('sis')]] : gor === 'kanal' ? [[0.5, () => bak({ x: SX + 34, y: 7, z: -2, g: 176, a: -13, e: 18, hiz: 1.3 })]] : [];
      await oyna(5.2, (q) => { g.position.x = ara(x0, x1, q); if (gor === 'firtina') M.sert = 1 + q * 2.4; if (mod === 'demir') M.tren.children.forEach((c) => c.children?.forEach((z) => z.don?.(g.position.x))); }, son, an);
      if (gor === 'alarm') { const l = new T.Mesh(new T.SphereGeometry(0.6, 12, 8), new T.MeshBasicMaterial({ color: '#ff3b26' })); l.position.set(GEMI_YUVA.x - 5.4, GEMI_YUVA.y + 3.5, GEMI_YUVA.z + 0.8); M.gemi.add(l); M.uyari = l; ses('alarm'); bak({ izle: () => SX + M.gemi.position.x, dx: 7, y: 17, z: 14, g: 34, a: 20, e: 14 }); await bekle(1.2); }
    },
    /** Olaydan sonra yolun kalanı. iyi: doğru karar verildi mi */
    async surdur(mod, gor, iyi) {
      const M = yer.sefer; if (!M) return;
      if (mod === 'kara') {
        const x = vx(); if ((gor === 'kuyruk' || gor === 'kopru') && iyi) { soyle(gor === 'kopru' ? 'Araç yüksek yüke açık yoldan dolanıyor.' : 'Tır öteki kapıya dönüyor.'); const a0 = V.g.position.x; await oyna(0.9, (q) => { V.g.position.x = a0 - q * 7; V.g.don(V.g.position.x); }); const b0 = V.g.position.x; bak({ izle: vx, dx: 8, y: 4, z: -10, g: 52, a: -8, e: 16 }); await oyna(4.6, (q) => { const xx = b0 + q * 118, z = -18 * yum(b0 + 2, b0 + 26, xx), z2 = -18 * yum(b0 + 2, b0 + 26, xx + 0.8); V.g.position.set(xx, 0, z); V.g.rotation.y = -Math.atan2(z2 - z, 0.8); V.g.don(xx); }, dur); V.g.rotation.y = 0; return; }
        if (gor === 'gece') { if (iyi) { soyle('Şoför park yerinde uyudu, sabah yola çıktı.'); await bekle(1.3); halSec('gunduz'); await bekle(0.6); } } if (gor === 'kuyruk') { soyle('Sıra ağır ağır ilerliyor.'); await oyna(3.4, (q) => { M.sira.forEach((c, i) => { c.position.x = 26 + i * 19.4 + q * 42; c.don(c.position.x); }); V.g.position.x = x + q * 40; V.g.don(V.g.position.x); }); return; }
        if (gor === 'kopru') { ses('carp'); await oyna(0.8, (q) => { V.g.position.x = x + q * 6; V.g.rotation.z = Math.sin(q * 20) * 0.006 * (1 - q); }); const d0 = V.g.position.x; await oyna(1, (q) => { V.g.position.x = d0 - q * 8; }); }
        await surer(V, vx(), KX + 96, 4.2); return;
      }
      const g = M.tasit, x0 = g.position.x;
      if (mod === 'demir') {
        if (AKTARMA.has(gor)) { // konteyner öteki vagona geçer
          const v = M.vinc, yuk = yukBul(), k = V.kasa, y0 = RAY_Y + 1.32, tut = (z, y) => { yuk.position.z = z; yuk.position.y = y; v.ayar(z - 4.2, y + k.H); }; bak({ x: SX + 22, y: 5, z: 3, g: 38, a: 14, e: 18 }); await oyna(0.8, (q) => v.ayar(-4.2, ara(11, y0 + k.H, q))); ses('kanca'); M.attach(yuk); soyle(gor === 'ray' ? 'Vinç konteyneri geniş hattın vagonuna koyuyor. Mühür yerinde.' : 'Vinç konteyneri öteki trenin vagonuna koyuyor. Mühür yerinde.'); await oyna(1, (q) => tut(0, ara(y0, 7, q))); await oyna(1.2, (q) => tut(ara(0, 8.6, q), 7)); await oyna(1, (q) => tut(8.6, ara(7, y0, q))); ses('kutu'); M.tren2.attach(yuk); await oyna(0.6, (q) => v.ayar(4.4, ara(y0 + k.H, 11, q))); ses('tren'); const a = M.tren2.position.x; bak({ izle: () => SX + M.tren2.position.x, dx: 8, y: 4, z: 0, g: 64, a: 14, e: 14 }); await oyna(4, (q) => { M.tren2.position.x = a + q * 96; }, bas); return;
        } ses('tren'); await oyna(4.4, (q) => { g.position.x = ara(x0, 112, q); }); return;
      }
      if (mod === 'deniz') { if (M.uyari) { M.gemi.remove(M.uyari); M.uyari = null; } if (gor === 'kanal') { bak({ x: SX - 30, y: 8, z: 14, g: 150, a: -8, e: 20 }); soyle(iyi ? 'Gemi güneye dönüyor, Ümit Burnu’na gidiyor.' : 'Gemi girişte demirledi, bekliyor.'); await oyna(4.6, (q) => { M.gemi.rotation.y = -q * 0.9; M.gemi.position.x = x0 + Math.sin(q * 0.9) * 62; M.gemi.position.z = 6 + (1 - Math.cos(q * 0.9)) * 62; }); return; } bak({ izle: () => SX + M.gemi.position.x, dx: 12, y: 9, z: 0, g: 122, a: 20, e: 13, hiz: 1.6 }); await oyna(4.6, (q) => { g.position.x = ara(x0, 96, q); M.sert = ara(M.sert ?? 1, 1, q); }, dur, gor === 'firtina' ? [[0.2, () => { halSec('gunduz'); yagmur.visible = false; }]] : []); return; }
      await oyna(4, (q) => { g.position.x = ara(x0, 118, q); g.position.y = 25 - q * 7; g.rotation.z = -q * 0.05; }, dur, gor === 'sis' ? [[0.3, () => halSec('gunduz')]] : []);
    },

    /** Alıcının kapısı. tip: fabrika | magaza | fuar | depo */
    async teslim({ ad, sehir, tip, renk }) {
      await gecis(() => { const L = teslimYeri(ad, sehir, tip, renk); L.position.x = TX; s.add(L); bindir(); yer.teslim = L; sil('sefer', 'terminal', 'gumruk', 'yol1', 'yol2'); D.visible = false; F.forEach((q) => { q.visible = false; }); halSec('gunduz', true); yagmur.visible = false; V.g.position.set(TX - 56, 0, 0); const a = alici('#7a3f87'); a.position.set(TX + 13.5, 0, 4.6); a.rotation.y = -0.7; s.add(a); S.push(a); L.kisi = a; bak({ izle: vx, dx: 8, y: 4.6, z: -5, g: 56, a: 9, e: 13, hiz: 1.8 }, true); });
      await surer(V, vx(), TX - 1, 3.2, son); ses('korna'); const a = yer.teslim.kisi; bak({ x: TX + 4, y: 3.4, z: -2, g: 33, a: 11, e: 11 }); if (V.kasa) oyna(0.8, (q) => { V.kasa.kapak(q); }); await el(a);
    },
    async kutla(n) { const a = yer.teslim?.kisi; if (a) a.yuz(n >= 2 ? 0.95 : n ? 0.6 : 0.1); if (n >= 3 && !sakin) { ses('alkis'); konfeti.visible = true; oyna(3.4, (_, q) => konfeti.adim(TX + 4, 2, q), (q) => q).then(() => { konfeti.visible = false; }); } if (a && n) await el(a); },
  };

  /* ---------- küçük yardımcılar ---------- */
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _q = new T.Quaternion(), ASAGI = new T.Vector3(0, -1, 0);
  /** Kasayı araçtan ayırır, dünyada aynı yerde tutar */
  function cikar(k, x) { k.userData.x0 = k.position.x; s.attach(k); k.position.set(x, TIR_YUK_Y, 0); k.userData.yuk = true; return k; }
  const yukBul = () => V?.kasa;
  /** Kasa yeniden aracın üstünde */
  const bindir = () => { const k = V?.kasa; if (k && k.parent !== V.g.yuk) { V.g.yuk.add(k); k.position.set(k.userData.x0 ?? 0, 0, 0); k.rotation.set(0, 0, 0); k.scale.setScalar(1); } if (V) { V.g.visible = true; V.g.rotation.set(0, 0, 0); } };
  async function ucur(L) { const U = L.ucak; ses('ucak'); soyle('Uçak piste çıkıyor.'); bak({ izle: () => PX + U.position.x, dx: 8, y: 6, z: -8, g: 62, a: 16, e: 11, hiz: 1.5 }); const x0 = U.position.x; await oyna(3.8, (q) => { const y = Math.max(0, q - 0.42) / 0.58; U.position.x = x0 + q * 150; U.position.y = y * y * 34; U.rotation.z = Math.min(1, y * 2.4) * 0.17; }, (q) => q ** 2.1); }
  /** İki parçalı kolu hedefe uzatır (hedef: masanın ölçüsünde) */
  function uzat(M, i, hedef) { const p = M.kol[i], a = 0.4, b = 0.42; _c.copy(hedef).sub(M.position).sub(p.position); const d = Math.min(a + b - 0.01, _c.length()); _c.normalize(); _q.setFromUnitVectors(ASAGI, _c); p.quaternion.copy(_q); p.rotateX(Math.acos(kis((a * a + d * d - b * b) / (2 * a * d), -1, 1))); p.dirsek.rotation.x = -(Math.PI - Math.acos(kis((a * a + b * b - d * d) / (2 * a * b), -1, 1))); }
  const kolIndir = (M, i) => { M.kol[i].rotation.set(0, 0, (i ? -1 : 1) * 0.14); M.kol[i].dirsek.rotation.x = 0; };
  const selam = async (M) => { await oyna(0.7, (q) => { const u = Math.sin(q * Math.PI); M.kol[1].rotation.z = -0.14 - u * 2.1; M.kol[1].dirsek.rotation.z = -u * 0.5; M.bas.rotation.z = u * 0.06; }); kolIndir(M, 1); M.kol[1].dirsek.rotation.z = 0; };
  const el = async (a) => { await oyna(1.5, (q) => { const u = Math.min(1, Math.sin(q * Math.PI) * 1.8); a.kol[0].rotation.z = 0.14 + u * 2.5; a.kol[0].dirsek.rotation.z = Math.sin(q * 22) * 0.4 * u; }); kolIndir(a, 0); a.kol[0].dirsek.rotation.z = 0; };
  // memurun soluk alıp göz kırpması
  SUREKLI.add((q) => { const M = yer.gumruk?.memur; if (M) { M.goz.scale.y = (q % 3.7) < 0.12 ? 0.12 : 1; M.position.y = 0.05 + Math.sin(q * 1.6) * 0.004; } const a = yer.teslim?.kisi; if (a) a.goz.scale.y = (q % 4.1) < 0.12 ? 0.12 : 1; });
  let KG, KM = []; const kagitGeo = () => (KG ??= new T.PlaneGeometry(0.3, 0.42).rotateX(-Math.PI / 2)), kagitMat = (d = 0) => (KM[d] ??= (() => { const m = new T.MeshLambertMaterial({ side: T.DoubleSide, map: doku(150, 210, (c, W, Hh) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#2f7d52'; c.fillRect(12, 12, W - 24, 18); c.fillStyle = '#b9c4c4'; for (let y = 44; y < Hh - 20; y += 13) c.fillRect(12, y, (W - 24) * (0.55 + ((y * 7) % 9) / 20), 5); c.strokeStyle = '#cfd6d4'; c.lineWidth = 3; c.strokeRect(1, 1, W - 2, Hh - 2); if (d) { c.translate(W * 0.6, Hh * 0.68); c.rotate(-0.25); c.strokeStyle = c.fillStyle = d === 1 ? '#2f7d52' : '#cf3a21'; c.lineWidth = 7; c.strokeRect(-46, -22, 92, 44); yazi(c, d === 1 ? 'UYGUN' : 'İADE', 0, 2, 26, 78, { renk: c.fillStyle }); } }) }); m.userData.ortak = true; return m; })());
  const kagitSil = () => { const G = yer.gumruk; G?.kagit?.forEach((m) => G.masa.remove(m)); if (G) G.kagit = null; };
  isikla(1); bak(DEPO_BAK, true); return api;
}
