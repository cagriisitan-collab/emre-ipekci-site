// Sahnenin ortak araçları: matematik, gürültü ve geometri birleştirici.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (a, b, t) => a + (b - a) * t;
/** a ile b arasında yumuşak 0→1 geçiş */
export const yum = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** a ile b arasında doğrusal 0→1 */
export const dog = (a, b, x) => kis((x - a) / (b - a));

/** Tohumlu rastgele: sahne her açılışta aynı kurulur */
export function rast(tohum) {
  let s = tohum >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const kar = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export function gur(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return ara(ara(kar(xi, yi), kar(xi + 1, yi), u), ara(kar(xi, yi + 1), kar(xi + 1, yi + 1), u), v);
}
export const fbm = (x, y) => gur(x, y) * 0.55 + gur(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + gur(x * 4.3 + 1, y * 4.3 + 9) * 0.17;

const _c = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();

/** Çok sayıda basit parçayı köşe renkleriyle tek geometride toplar. */
export class Kur {
  constructor(tohum = 1) { this.p = []; this.r = rast(tohum); }

  ekle(g, renk, x = 0, y = 0, z = 0, o = {}) {
    g = g.index ? g.toNonIndexed() : g;
    for (const ad of Object.keys(g.attributes)) if (ad !== 'position' && ad !== 'normal') g.deleteAttribute(ad);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.computeBoundingBox();
    const { min, max } = g.boundingBox, h = max.y - min.y || 1;
    const P = g.attributes.position, n = P.count, c = new Float32Array(n * 3);
    _c.set(renk);
    const j = 1 + (this.r() - 0.5) * (o.oyna ?? 0.05), alt = 1 - (o.golge ?? 0.2);
    for (let i = 0; i < n; i++) {
      const k = j * (alt + (1 - alt) * ((P.getY(i) - min.y) / h));
      c[i * 3] = _c.r * k; c[i * 3 + 1] = _c.g * k; c[i * 3 + 2] = _c.b * k;
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    const s = o.s ?? 1;
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, o.sira ?? 'YXZ')), _s.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s * (o.sz ?? 1)));
    g.applyMatrix4(_m);
    this.p.push(g);
    return this;
  }

  /** Tabanı y'de duran kutu */
  kutu(w, h, d, renk, x = 0, y = 0, z = 0, o) { return this.ekle(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), renk, x, y, z, o); }
  /** Merkezi (x,y,z) olan kutu; döndürmek için */
  blok(w, h, d, renk, x = 0, y = 0, z = 0, o) { return this.ekle(new T.BoxGeometry(w, h, d), renk, x, y, z, o); }
  sil(ru, ra, h, n, renk, x = 0, y = 0, z = 0, o) { return this.ekle(new T.CylinderGeometry(ru, ra, h, n).translate(0, h / 2, 0), renk, x, y, z, o); }
  top(r, d, renk, x = 0, y = 0, z = 0, o) { return this.ekle(new T.IcosahedronGeometry(r, d), renk, x, y, z, o); }
  /** Beşik çatı: w boyunca uzanan üçgen prizma */
  cati(w, h, d, renk, x = 0, y = 0, z = 0, o) {
    const a = w / 2, b = d / 2;
    const v = [-a, 0, b, a, 0, b, a, h, 0, -a, 0, b, a, h, 0, -a, h, 0, a, 0, -b, -a, 0, -b, -a, h, 0, a, 0, -b, -a, h, 0, a, h, 0, -a, 0, -b, -a, 0, b, -a, h, 0, a, 0, b, a, 0, -b, a, h, 0, -a, 0, -b, a, 0, -b, a, 0, b, -a, 0, -b, a, 0, b, -a, 0, b];
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    return this.ekle(g, renk, x, y, z, { golge: 0.1, ...o });
  }
  /** İki nokta arasına ince kiriş */
  cubuk(k, renk, a, b, o) {
    const u = new T.Vector3().subVectors(b, a), L = u.length();
    const g = new T.BoxGeometry(k, L, k);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u.normalize()));
    return this.ekle(g, renk, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { golge: 0, ...o });
  }
  geo() { const g = mergeGeometries(this.p); this.p = []; return g; }
  mesh(mat, { at = true, al = true } = {}) { const m = new T.Mesh(this.geo(), mat); m.castShadow = at; m.receiveShadow = al; return m; }
}

export const v3 = (x, y, z) => new T.Vector3(x, y, z);

/** Köşe renkli, düz yüzeyli ana malzeme */
export const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });

/** Aynı geometriden çok sayıda; yer(i, ayar) ile yerleştirilir */
export function sur(geo, m, n, yer, { at = true, al = true, renk = false } = {}) {
  const I = new T.InstancedMesh(geo, m, n), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
    const r = yer(i, o);
    o.updateMatrix(); I.setMatrixAt(i, o.matrix);
    if (renk) I.setColorAt(i, c.set(r));
  }
  I.castShadow = at; I.receiveShadow = al;
  I.computeBoundingSphere();
  return I;
}

/** Tuval üstüne çizilen doku */
export function doku(w, h, ciz, { tekrar = false } = {}) {
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  ciz(t.getContext('2d'), w, h);
  const d = new T.CanvasTexture(t); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 8;
  if (tekrar) d.wrapS = d.wrapT = T.RepeatWrapping;
  return d;
}
