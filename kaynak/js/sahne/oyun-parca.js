// Lojistik oyununun maketleri: konteynerler ve dorseler (yanı açılan), çekici, yükler, vinçler, gümrük memuru, kargo uçağı.
// Ölçüler metre, taşıtların önü +x yönüne, oyuncuya bakan yan +z yönüne bakar.
import * as T from 'three';
import { Kur, mat, v3, doku, sur, rast } from './alet.js';
import { RENK, matCift, isikli, kisi, tekerler, nervur, cerceve, kapi, ustu, TIR_YUK_Y } from './tasitlar.js';

const PI = Math.PI, dmat = (map, o) => new T.MeshLambertMaterial({ map, ...o });
const koyult = (r, k) => `#${new T.Color(r).multiplyScalar(k).getHexString()}`, acik = (r, k) => `#${new T.Color(r).lerp(new T.Color('#ffffff'), k).getHexString()}`;
const golge = (m, a = true, b = true) => { m.castShadow = a; m.receiveShadow = b; return m; };
/** Yazıyı genişliğe sığdırarak konteyner harfleriyle yazar */
export function yazi(c, m, x, y, boy, en, { hiza = 'center', renk = '#fffdf6' } = {}) { c.fillStyle = renk; c.textAlign = hiza; c.textBaseline = 'middle'; c.font = `${boy}px Konteyner, "Arial Black", sans-serif`; const g = c.measureText(m).width; if (g > en) c.font = `${(boy * en) / g}px Konteyner, "Arial Black", sans-serif`; c.fillText(m, x, y); }

/* ---------- konteyner ve dorse kasaları ---------- */

/** Kasaların dış ölçüsü: [uzunluk, en, yükseklik, tür] */
export const KASA = { dc20: [6.06, 2.44, 2.59, 'sac'], hc40: [12.19, 2.44, 2.9, 'sac'], rf40: [12.19, 2.44, 2.9, 'soguk'], ot40: [12.19, 2.44, 2.59, 'ustacik'], fr40: [12.19, 2.44, 2.3, 'duz'], tk20: [6.06, 2.44, 2.59, 'tank'], tente: [13.6, 2.5, 2.75, 'tente'], frigo: [13.6, 2.5, 2.75, 'soguk'], kamyon: [6.6, 2.4, 2.45, 'kutu'], van: [3.3, 1.86, 1.75, 'kutu'] };

const ETIKET = { 3: ['#cf2f22', '#fff', 'M50 18c4 13-13 18-13 33 0 9 6 15 13 15s13-6 13-15c0-6-4-10-6-14 0 5-3 7-5 7 3-9 2-18-2-26z'], 8: ['#ffffff', '#111', 'M22 34h26v9H22zM52 34h26v9H52zM30 46l4 9 4-9zM60 46l4 9 4-9zM24 60h22v6H24zM54 60h22v6H54z'], 2.2: ['#2f7d52', '#fff', 'M42 24h16v6H42zM38 34h24v32H38z'] };
/** Tehlike etiketi: köşesi üstünde duran kare */
export function etiketCiz(c, x, y, b, sinif) { const [z, f, d] = ETIKET[sinif]; c.save(); c.translate(x, y); c.rotate(PI / 4); c.fillStyle = z; c.fillRect(-b / 2, -b / 2, b, b); c.strokeStyle = f; c.lineWidth = b * 0.035; c.strokeRect(-b * 0.43, -b * 0.43, b * 0.86, b * 0.86); c.rotate(-PI / 4); c.scale(b / 82, b / 82); c.translate(-50, -52); c.fillStyle = f; c.fill(new Path2D(d)); c.font = '700 17px Arial'; c.textAlign = 'center'; c.fillText(String(sinif), 50, 90); c.restore(); }

function yanDoku([L, , H, tur], { renk, yazi: ad, no, kod, etiket }) {
  const h = 488, w = Math.round((h * L) / H);
  return doku(w, h, (c) => {
    const beyaz = tur === 'soguk', zemin = beyaz ? '#f4f5f1' : renk, harf = beyaz ? renk : '#fffdf6';
    if (tur === 'tente') { c.fillStyle = zemin; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 46) { const g = c.createLinearGradient(x, 0, x + 46, 0); g.addColorStop(0, 'rgba(0,0,0,.13)'); g.addColorStop(0.5, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.13)'); c.fillStyle = g; c.fillRect(x, 0, 46, h); } }
    else nervur(c, w, h, zemin, Math.round(L * (beyaz ? 6 : 2.46)));
    if (beyaz) { c.fillStyle = 'rgba(244,245,241,.62)'; c.fillRect(0, 0, w, h); c.fillStyle = renk; c.fillRect(0, h * 0.86, w, h * 0.08); }
    if (tur === 'tente') { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, w, 20); c.fillStyle = '#d9d4c6'; for (let x = 23; x < w; x += 46) c.fillRect(x - 3, h * 0.86, 6, h * 0.14); c.strokeStyle = '#f3efe4'; c.lineWidth = 4; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(0, h * 0.915); c.lineTo(w, h * 0.915); c.stroke(); }
    else cerceve(c, w, h, 16);
    const sol = etiket ? h * 0.56 : 0; yazi(c, ad, (sol + w) / 2, h * 0.52, h * (L > 7 ? 0.4 : 0.34), (w - sol) * (no ? 0.82 : 0.88), { renk: harf });
    if (no) { c.textAlign = 'right'; c.fillStyle = harf; c.font = `${h * 0.09}px Konteyner, Arial`; c.fillText(no, w - 44, h * 0.14); c.fillText(kod, w - 44, h * 0.25); }
    if (tur === 'soguk') { c.strokeStyle = '#1f63a8'; c.lineWidth = 9; c.lineCap = 'round'; const x = 66, y = 92, r = 36; for (let i = 0; i < 3; i++) { const a = (i * PI) / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } }
    if (etiket) etiketCiz(c, h * 0.32, h * 0.47, h * 0.3, etiket);
  });
}
const icDoku = (L, H, renk) => doku(1024, 256, (c, w, h) => nervur(c, w, h, renk, Math.round(L * 2.4)));
const tahta = () => doku(512, 128, (c, w, h) => { c.fillStyle = '#b58d5f'; c.fillRect(0, 0, w, h); const r = rast(3); for (let y = 0; y < 8; y++) { c.fillStyle = `rgba(${r() > 0.5 ? '70,40,10' : '255,230,190'},${0.05 + r() * 0.1})`; c.fillRect(0, (y * h) / 8, w, h / 8); c.fillStyle = 'rgba(60,34,8,.45)'; c.fillRect(0, (y * h) / 8, w, 2); } });

/**
 * Yanı ve kapısı açılan kasa. Tabanı y = 0'da. g.on: oyuncuya bakan yan, g.kapak(0…1): kapılar, g.yan(0…1): yanın açıklığı, g.ic: yükün konduğu grup
 */
export function kasa(k, o) {
  const [L, W, H, tur] = KASA[k], g = new T.Group(), e = 0.07, sac = o.renk, beyaz = tur === 'soguk';
  Object.assign(g, { L, W, H, tur, k }); g.ic = new T.Group(); g.add(g.ic);
  if (tur === 'duz') { // flat rack: taban ve iki baş duvarı
    const q = new Kur(7), kk = koyult(sac, 0.75); q.kutu(L, 0.55, W, sac, 0, 0, 0); q.kutu(L, 0.08, W - 0.3, '#a9824f', 0, 0.55, 0, { golge: 0 });
    for (const s of [1, -1]) { for (const z of [-W / 2 + 0.12, W / 2 - 0.12]) q.kutu(0.24, H - 0.55, 0.24, kk, s * (L / 2 - 0.12), 0.55, z); q.kutu(0.12, H - 1, W - 0.4, sac, s * (L / 2 - 0.1), 0.75, 0); q.kutu(0.2, 0.18, W, kk, s * (L / 2 - 0.12), H - 0.18, 0); }
    const m = q.mesh(mat); g.add(m); const y = new T.Mesh(new T.PlaneGeometry(5.4, 0.4), dmat(doku(1024, 76, (c, w, h) => yazi(c, o.yazi, w / 2, h * 0.54, h * 0.86, w * 0.98)), { transparent: true })); y.position.set(0, 0.28, W / 2 + 0.012); g.add(y);
    g.taban = 0.63; g.yan = g.kapak = () => {}; return g;
  }
  if (tur === 'tank') {
    const q = new Kur(8), kk = koyult(sac, 0.85); q.ekle(new T.CylinderGeometry(1.08, 1.08, L - 0.7, 18).rotateZ(PI / 2), '#dfe3e0', 0, 1.3, 0, { golge: 0.35 }); for (const s of [1, -1]) q.ekle(new T.SphereGeometry(1.08, 16, 8).scale(0.24, 1, 1), '#cdd3d0', s * (L / 2 - 0.36), 1.3, 0, { golge: 0.3 });
    for (const x of [-L / 2 + 0.08, L / 2 - 0.08]) { for (const z of [-W / 2 + 0.08, W / 2 - 0.08]) q.kutu(0.16, H, 0.16, sac, x, 0, z); for (const y of [0, H - 0.16]) q.kutu(0.16, 0.16, W, sac, x, y, 0); } for (const z of [-W / 2 + 0.08, W / 2 - 0.08]) for (const y of [0, H - 0.16]) q.kutu(L, 0.16, 0.16, kk, 0, y, z); q.kutu(3.4, 0.05, 0.6, '#8d9994', 0, H - 0.05, 0);
    g.add(q.mesh(mat)); const y = new T.Mesh(new T.PlaneGeometry(4.2, 0.62), dmat(doku(1024, 150, (c, w, h) => yazi(c, o.yazi, w / 2, h * 0.54, h * 0.8, w * 0.96, { renk: sac })), { transparent: true })); y.position.set(0, 1.5, 1.09); g.add(y); g.taban = 0.2; g.yan = g.kapak = () => {}; return g;
  }
  g.taban = 0.14; const T1 = yanDoku(KASA[k], o), dis = dmat(T1), ic = dmat(icDoku(L, H, beyaz ? '#dfe5e5' : acik(sac, 0.42))), duz = new T.MeshLambertMaterial({ color: beyaz ? '#e6e9e6' : koyult(sac, 0.8) }), tav = dmat(tur === 'tente' ? icDoku(L, 2, '#e9e5d8') : ustu(beyaz ? '#f0f1ec' : sac));
  const tb = golge(new T.Mesh(new T.BoxGeometry(L, g.taban, W).translate(0, g.taban / 2, 0), [duz, duz, dmat(tahta()), duz, duz, duz])), arka = golge(new T.Mesh(new T.BoxGeometry(L, H, e).translate(0, H / 2, -W / 2 + e / 2), [duz, duz, duz, duz, ic, dis]));
  const bas = golge(new T.Mesh(new T.BoxGeometry(e, H, W).translate(L / 2 - e / 2, H / 2, 0), [beyaz || tur === 'tente' ? duz : dmat(icDoku(W, H, sac)), ic, duz, duz, duz, duz]));
  g.add(tb, arka, bas); g.tavan = golge(new T.Mesh(new T.BoxGeometry(L, e, W).translate(0, H - e / 2, 0), [duz, duz, tur === 'ustacik' ? new T.MeshLambertMaterial({ color: '#2a5f8f' }) : tav, duz, duz, duz])); g.add(g.tavan);
  g.on = golge(new T.Mesh(new T.BoxGeometry(L, H, e).translate(0, H / 2, W / 2 - e / 2), [duz, duz, duz, duz, dis, ic])); g.add(g.on);
  // kapılar arkada (−x), dışarı doğru açılır
  const kd = kapi(beyaz ? '#eceee9' : tur === 'tente' ? '#dfe3e0' : sac); g.kn = [1, -1].map((s) => { const p = new T.Group(), t = kd.clone(); t.repeat.set(0.5, 1); t.offset.set(s > 0 ? 0.5 : 0, 0); t.needsUpdate = true; const m = golge(new T.Mesh(new T.BoxGeometry(e, H, W / 2).translate(0, H / 2, -s * W / 4), [duz, dmat(t), duz, duz, duz, duz])); p.add(m); p.position.set(-L / 2 + e / 2, 0, s * W / 2); g.add(p); return p; });
  const c = new Kur(9), cr = beyaz ? '#c9cfcc' : koyult(sac, 0.62); for (const x of [-L / 2 + 0.06, L / 2 - 0.06]) for (const z of [-W / 2 + 0.05, W / 2 - 0.05]) c.kutu(0.14, H + 0.02, 0.12, cr, x, 0, z, { golge: 0 }); for (const z of [-W / 2 + 0.05, W / 2 - 0.05]) { c.kutu(L, 0.13, 0.12, cr, 0, 0, z, { golge: 0 }); c.kutu(L, 0.09, 0.12, cr, 0, H - 0.09, z, { golge: 0 }); } c.kutu(0.12, 0.1, W, cr, -L / 2 + 0.06, H - 0.1, 0, { golge: 0 });
  if (tur === 'tente') for (const x of [-3.4, 0, 3.4]) c.kutu(0.09, H, 0.1, '#8d9994', x, 0, W / 2 - 0.06, { golge: 0 }); if (beyaz) { c.kutu(0.55, 1.6, W * 0.82, '#dfe3e0', L / 2 + 0.26, H - 1.72, 0); c.kutu(0.06, 0.9, W * 0.6, '#2b3a40', L / 2 + 0.55, H - 1.35, 0, { golge: 0 }); }
  g.add(c.mesh(mat));
  /** 1 açık, 0 kapalı: sac yan yukarı kalkar, tente öne toplanır */
  g.yan = (a) => { if (tur === 'tente') { g.on.scale.x = Math.max(0.05, 1 - a * 0.95); g.on.position.x = (L / 2) * a * 0.95; g.on.visible = true; } else { g.on.position.y = a * (H + 1.6); g.on.rotation.x = -a * 0.16; g.on.visible = a < 0.995; } };
  g.kapak = (a) => g.kn.forEach((p, i) => { p.rotation.y = (i ? -1 : 1) * a * 2.05; });
  g.boya = (yeni) => { const t = yanDoku(KASA[k], Object.assign(o, yeni)); dis.map.dispose(); dis.map = t; dis.needsUpdate = true; };
  return g;
}

/* ---------- çekici, tır, kamyon, lowbed ---------- */

function cekici(k, i, x, serit) {
  k.kutu(5.4, 0.34, 0.95, '#28343a', x - 1.45, 0.8, 0); k.kutu(2.4, 2.75, 2.48, RENK.krem, x, 0.98, 0); k.kutu(2.42, 0.62, 2.52, serit, x, 1.02, 0, { golge: 0.05 });
  k.ekle(new T.BoxGeometry(2, 0.75, 2.3).translate(0, 0.37, 0), RENK.krem, x - 0.3, 3.7, 0, { rz: 0.04 }); k.kutu(0.1, 1.08, 2.24, '#1a3c46', x + 1.18, 2.32, 0, { golge: 0 }); for (const s of [1, -1]) { k.kutu(0.95, 0.82, 0.05, '#1a3c46', x + 0.6, 2.42, s * 1.25, { golge: 0 }); k.kutu(0.12, 0.62, 0.22, '#28343a', x + 1.05, 2.3, s * 1.46); }
  k.kutu(0.3, 0.42, 2.5, '#28343a', x + 1.15, 0.55, 0); k.kutu(0.3, 0.16, 2.3, serit, x + 1.2, 3.48, 0); k.sil(0.09, 0.09, 2.6, 7, '#b9bdb8', x - 1.3, 1.2, 1); k.sil(0.42, 0.42, 1.3, 9, '#b9bdb8', x - 1.95, 0.7, 1.02, { rz: PI / 2 });
  for (const z of [0.92, -0.92]) i.kutu(0.05, 0.24, 0.4, '#fff0c4', x + 1.33, 0.7, z);
}
/** Konteyner ya da dorse taşıyan tır; kasa g.yuk'a konur */
export function tirYap(serit) {
  const g = new T.Group(), k = new Kur(31), i = new Kur(32);
  k.kutu(12.7, 0.3, 0.9, '#28343a', -0.05, 0.98, 0, { golge: 0 }); k.kutu(12.6, 0.15, 2.36, '#3a474d', 0, 1.27, 0); k.kutu(0.14, 0.55, 2.36, '#3a474d', -6.3, 0.72, 0); for (const z of [1.12, -1.12]) k.kutu(3.2, 0.62, 0.08, '#e9e5d8', 0.6, 0.62, z); for (const z of [0.9, -0.9]) k.kutu(0.16, 1.05, 0.16, '#28343a', 3.1, 0.2, z);
  cekici(k, i, 8.35, serit); for (const z of [0.92, -0.92]) i.kutu(0.05, 0.2, 0.36, '#ff4a30', -6.39, 0.95, z);
  const t = tekerler([8.7, 5.75, 4.55, -2.5, -3.8, -5.1].flatMap((x) => [[x, 0.52, 1.02], [x, 0.52, -1.02]]), 0.52);
  g.yuk = new T.Group(); g.yuk.position.y = TIR_YUK_Y; g.add(k.mesh(mat), isikli(i), t, g.yuk); g.don = (x) => t.don(x); g.on = 9.7; return g;
}
export function lowbed(serit) {
  const g = new T.Group(), k = new Kur(33), i = new Kur(34); cekici(k, i, 9.6, serit);
  k.kutu(3.4, 0.4, 2.3, '#cf7a1e', 5.7, 1.15, 0); k.kutu(0.5, 0.9, 2.3, '#cf7a1e', 4.2, 0.6, 0); k.kutu(8.6, 0.42, 2.75, '#e08a24', -0.1, 0.46, 0); k.kutu(8.2, 0.05, 2.6, '#6d4a2c', -0.1, 0.88, 0, { golge: 0 }); k.kutu(4.6, 0.36, 2.75, '#cf7a1e', -6.5, 0.86, 0);
  for (let a = -4; a <= 4; a += 1) for (const z of [1.4, -1.4]) k.kutu(0.5, 0.3, 0.04, a % 2 ? '#fffdf6' : RENK.kirmizi, a - 0.1, 0.52, z, { golge: 0 });
  k.kutu(0.06, 0.62, 2.4, '#efb32a', -8.86, 1.0, 0); for (const z of [0.95, -0.95]) i.kutu(0.05, 0.2, 0.36, '#ff4a30', -8.9, 0.78, z); i.kutu(0.3, 0.22, 0.3, '#ffb54a', 9.3, 4.5, 0.7); i.kutu(0.3, 0.22, 0.3, '#ffb54a', 9.3, 4.5, -0.7);
  const t = tekerler([9.95, 7, 5.8, -5, -6, -7, -8].flatMap((x) => [[x, x > 0 ? 0.52 : 0.42, 1.05], [x, x > 0 ? 0.52 : 0.42, -1.05]]), 0.48); g.yuk = new T.Group(); g.yuk.position.set(-0.1, 0.92, 0); g.add(k.mesh(mat), isikli(i), t, g.yuk); g.don = (x) => t.don(x); g.on = 10.95;
  const l = new T.Mesh(new T.PlaneGeometry(2.3, 0.56), dmat(doku(512, 124, (c, w, h) => { c.fillStyle = '#efb32a'; c.fillRect(0, 0, w, h); yazi(c, 'GENİŞ YÜK', w / 2, h * 0.54, h * 0.62, w * 0.9, { renk: '#10242b' }); }))); l.position.set(-8.9, 1.31, 0); l.rotation.y = -PI / 2; g.add(l); return g;
}
/** Panelvan ve kapalı kasa kamyon: kasası yanı açılan bir kutudur */
export function kucukArac(tip, serit) {
  const g = new T.Group(), k = new Kur(35), i = new Kur(36), van = tip === 'van', y = van ? 0.62 : 1.02, L = KASA[tip][0], x0 = L / 2;
  if (van) { k.kutu(1.75, 0.72, 1.9, serit, x0 + 0.86, 0.5, 0); const s = new T.Shape([new T.Vector2(0, 0), new T.Vector2(1.3, 0), new T.Vector2(0.55, 1.18), new T.Vector2(0, 1.2)]); k.ekle(new T.ExtrudeGeometry(s, { depth: 1.86, bevelEnabled: false }).translate(x0, 1.2, -0.93), serit); const c = new T.Shape([new T.Vector2(0.12, 0.1), new T.Vector2(1.04, 0.1), new T.Vector2(0.5, 1.02), new T.Vector2(0.12, 1.04)]); k.ekle(new T.ExtrudeGeometry(c, { depth: 1.92, bevelEnabled: false }).translate(x0, 1.2, -0.96), '#1a3c46', 0, 0, 0, { golge: 0 }); }
  else { k.kutu(1.9, 2.1, 2.3, RENK.krem, x0 + 1.15, 0.75, 0); k.kutu(1.92, 0.5, 2.34, serit, x0 + 1.15, 0.8, 0, { golge: 0 }); k.kutu(0.08, 0.95, 2.05, '#1a3c46', x0 + 2.1, 1.75, 0, { golge: 0 }); for (const z of [1.16, -1.16]) k.kutu(0.9, 0.8, 0.05, '#1a3c46', x0 + 1.4, 1.8, z, { golge: 0 }); }
  k.kutu(L + (van ? 1.6 : 2), van ? 0.2 : 0.34, van ? 1.7 : 1, '#28343a', van ? 0.8 : 0.9, van ? 0.42 : 0.66, 0, { golge: 0 }); const uc = x0 + (van ? 1.76 : 2.14); for (const z of [0.7, -0.7]) { i.kutu(0.05, 0.2, 0.3, '#fff0c4', uc, 0.85, z); i.kutu(0.05, 0.2, 0.2, '#ff4a30', -x0 - 0.05, 0.75, z); }
  const r = van ? 0.36 : 0.46, t = tekerler([x0 + (van ? 1 : 1.2), -x0 + (van ? 0.7 : 1.4)].flatMap((x) => [[x, r, van ? 0.84 : 1], [x, r, van ? -0.84 : -1]]), r, 0.26); g.yuk = new T.Group(); g.yuk.position.y = y; g.add(k.mesh(mat), isikli(i), t, g.yuk); g.don = (x) => t.don(x); g.on = uc; return g;
}

/* ---------- forklift ve yükler ---------- */

export function forkliftYap() {
  const g = new T.Group(), k = new Kur(41);
  k.kutu(1.7, 0.75, 1.1, RENK.sari, 0, 0.38, 0); k.kutu(0.5, 0.85, 1.05, '#39454a', -0.7, 0.4, 0); for (const [a, b] of [[-0.55, 0.45], [-0.55, -0.45], [0.55, 0.45], [0.55, -0.45]]) k.kutu(0.08, 1.05, 0.08, '#28343a', a, 1.1, b); k.kutu(1.25, 0.08, 1.05, '#28343a', 0, 2.12, 0);
  for (const z of [0.35, -0.35]) k.kutu(0.1, 2, 0.12, '#28343a', 1, 0.2, z); kisi(k, -0.1, 0.72, 0, '#e0762f', { sapka: RENK.sari, s: 0.7 });
  const c = new Kur(42); for (const z of [0.32, -0.32]) c.kutu(1.25, 0.07, 0.14, '#9aa39f', 0.62, 0, z); c.kutu(0.08, 0.5, 0.9, '#39454a', 0, 0, 0); g.catal = new T.Group(); g.catal.position.set(1.06, 0.14, 0); g.catal.add(c.mesh(mat)); g.yuk = new T.Group(); g.yuk.position.set(0.72, 0.08, 0); g.catal.add(g.yuk);
  const t = tekerler([[0.6, 0.3, 0.5], [0.6, 0.3, -0.5], [-0.6, 0.3, 0.5], [-0.6, 0.3, -0.5]], 0.3, 0.2); g.add(k.mesh(mat), g.catal, t); g.don = (x) => t.don(x); return g;
}
let KM; const kartonMat = () => (KM ??= (() => {
  const ciz = (zemin, serit, kenar) => doku(256, 256, (c, w, h) => { c.fillStyle = zemin; c.fillRect(0, 0, w, h); c.fillStyle = serit; for (const y of [0.21, 0.71]) c.fillRect(0, h * y, w, h * 0.08); c.strokeStyle = kenar; c.lineWidth = 8; c.strokeRect(0, 0, w, h); c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
  const dolap = doku(128, 340, (c, w, h) => { c.fillStyle = '#c99d63'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3efe4'; c.fillRect(0, h * 0.4, w, h * 0.22); c.strokeStyle = 'rgba(70,38,10,.7)'; c.lineWidth = 8; c.strokeRect(0, 0, w, h); c.fillStyle = '#10242b'; for (const x of [0.3, 0.7]) { c.fillRect(w * x - 5, h * 0.13, 10, h * 0.17); c.beginPath(); c.moveTo(w * x - 17, h * 0.15); c.lineTo(w * x, h * 0.075); c.lineTo(w * x + 17, h * 0.15); c.fill(); } c.fillStyle = '#1f63a8'; c.fillRect(w * 0.2, h * 0.46, w * 0.6, h * 0.1); });
  const sandik = doku(256, 256, (c, w, h) => { c.fillStyle = '#c99a5f'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,45,12,.28)'; for (let y = 1; y < 6; y++) c.fillRect(0, (y * h) / 6 - 2, w, 4); c.fillStyle = '#b07f45'; for (const x of [0, w - 34]) c.fillRect(x, 0, 34, h); c.fillRect(0, 0, w, 30); c.fillRect(0, h - 30, w, 30); c.strokeStyle = '#7a5226'; c.lineWidth = 5; c.strokeRect(3, 3, w - 6, h - 6); });
  return { koli: dmat(ciz('#d9ab76', 'rgba(255,248,225,.55)', 'rgba(70,38,10,.6)')), balik: dmat(ciz('#eef4f5', '#5b9fc9', 'rgba(20,60,80,.45)')), dolap: dmat(dolap), sandik: dmat(sandik) };
})());
const paletGeo = () => { const k = new Kur(45); for (const z of [-0.46, 0, 0.46]) k.kutu(1.12, 0.09, 0.13, '#a87447', 0, 0, z, { golge: 0 }); k.kutu(1.12, 0.04, 1.1, '#bd8a55', 0, 0.09, 0, { golge: 0 }); return k.geo(); };
const varilGeo = () => { const k = new Kur(46); for (const x of [-0.29, 0.29]) for (const z of [-0.29, 0.29]) { k.sil(0.27, 0.27, 0.88, 12, '#1f63a8', x, 0.13, z, { golge: 0.25 }); k.sil(0.28, 0.28, 0.05, 12, '#174b80', x, 0.42, z, { golge: 0 }); k.sil(0.25, 0.25, 0.02, 12, '#d9d4c6', x, 1.01, z, { golge: 0 }); } return k.geo(); };
/** Bir yük birimi (forkliftin tek seferde taşıdığı): [geometri, malzeme, en-boy-yükseklik, altında palet var mı] */
function birim(gor) {
  const kb = (a, b, c, y = 0.13) => new T.BoxGeometry(a, b, c).translate(0, b / 2 + y, 0), M = kartonMat();
  return gor === 'dolap' ? [kb(0.72, 1.92, 0.7, 0), M.dolap, [0.76, 1.92, 0.76], false] : gor === 'varil' ? [varilGeo(), mat, [1.16, 1.03, 1.14], true] : gor === 'sandik' ? [kb(1.2, 1.02, 1.05), M.sandik, [1.3, 1.16, 1.14], true] : [kb(1.08, 0.98, 1.06), M[gor] || M.koli, [1.13, 1.11, 1.13], true];
}
/** Kasanın içindeki yük: n birim, önce taban sonra üst kat. g.dolu(k): ilk k tanesi görünür, sonuncusu yerine oturur */
export function icYuk(gor, n, L, H) {
  const [geo, m, [a, h, b], palet] = birim(gor), nz = Math.max(1, Math.floor(2.3 / b)), nx = Math.floor((L - 0.25) / a), ny = Math.max(1, Math.floor((H - 0.25) / h)), g = new T.Group(), Y = [];
  for (let y = 0; y < ny && Y.length < n; y++) for (let x = nx - 1; x >= 0 && Y.length < n; x--) for (let z = 0; z < nz && Y.length < n; z++) Y.push([(x - (nx - 1) / 2) * a, y * h, (z - (nz - 1) / 2) * b]);
  // önce kapıdan uzaktaki sütunlar dolsun: aynı x'teki bütün katlar birlikte gelir
  Y.sort((p, q) => q[0] - p[0] || p[1] - q[1] || p[2] - q[2]); const I = new T.InstancedMesh(geo, m, Y.length), P = palet ? new T.InstancedMesh(paletGeo(), mat, Y.length) : null, o = new T.Object3D(); for (const q of [I, P]) if (q) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; g.add(q); }
  g.n = Y.length; g.sutun = ny * nz; g.dolu = (k) => { for (let i = 0; i < Y.length; i++) { const t = Math.min(1, Math.max(0, k - i)); if (t <= 0) { o.scale.setScalar(0); o.position.set(0, -50, 0); } else { o.scale.setScalar(1); o.position.set(Y[i][0], Y[i][1] + (1 - t) * 0.35, Y[i][2]); } o.updateMatrix(); I.setMatrixAt(i, o.matrix); P?.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; if (P) P.instanceMatrix.needsUpdate = true; }; g.dolu(0); return g;
}
/** Tek birim: forkliftin çatalında ya da yerde */
export function tekYuk(gor) { const g = new T.Group(), [geo, m, , palet] = birim(gor); g.add(golge(new T.Mesh(geo, m))); if (palet) g.add(golge(new T.Mesh(paletGeo(), mat))); return g; }
/** Hidrolik pres: 6,2 × 3,4 × 3,6 m */
export function pres() {
  const g = new T.Group(), k = new Kur(47), r = '#2f7d52', s = '#efb32a'; k.kutu(6.2, 0.7, 3.4, '#39474d', 0, 0, 0); for (const x of [-2.1, 2.1]) for (const z of [-1.2, 1.2]) k.sil(0.24, 0.24, 2.2, 10, '#c9cfcc', x, 0.7, z); k.kutu(5.4, 1, 3.2, r, 0, 2.6, 0); k.kutu(5.5, 0.16, 3.25, s, 0, 2.62, 0, { golge: 0 }); k.kutu(3.6, 0.5, 2.6, '#4d5d63', 0, 1.75, 0); k.kutu(3.8, 0.45, 2.8, r, 0, 0.7, 0); k.sil(0.42, 0.42, 0.9, 12, '#dfe3e0', 0, 2.1, 0); k.kutu(0.7, 1.5, 0.5, RENK.krem, 2.75, 0.7, 1.4); k.kutu(0.5, 0.4, 0.05, '#1a3c46', 2.75, 1.6, 1.68, { golge: 0 }); g.add(k.mesh(mat));
  const b = new Kur(48); for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const z of [1, -1]) b.cubuk(0.07, '#20292d', v3(x, 0.72, z * 1.66), v3(x + (x > 0 ? 0.5 : -0.5), -0.36, z * 1.38)); g.zincir = b.mesh(mat); g.zincir.visible = false; g.add(g.zincir); return g;
}
/** Fuar eşyası: sandıklar, tezgâh, dönen pano, küçük makine */
export function fuarYuk() { const g = new T.Group(), k = new Kur(49), M = kartonMat(); for (const [x, z, s] of [[-1.6, -0.5, 1], [-1.6, 0.6, 0.8], [-0.4, -0.5, 0.9]]) { const m = golge(new T.Mesh(new T.BoxGeometry(1.05, 0.95, 0.95).translate(0, 0.475, 0), M.sandik)); m.scale.setScalar(s); m.position.set(x, 0, z); g.add(m); } k.kutu(1.5, 1, 0.6, RENK.krem, 0.7, 0, -0.65); k.kutu(1.55, 0.08, 0.7, RENK.kirmizi, 0.7, 1, -0.65); k.kutu(0.9, 0.9, 0.8, '#2f7d52', 0.75, 0, 0.45); k.kutu(0.5, 0.35, 0.5, '#c9cfcc', 0.75, 0.9, 0.45); for (const y of [0, 0.22]) k.ekle(new T.CylinderGeometry(0.1, 0.1, 1.8, 8).rotateZ(PI / 2), '#1f63a8', -0.6, 0.11 + y, 1); g.add(k.mesh(mat)); return g; }

/* ---------- vinçler ---------- */

/** Ayaklı köprü vinci. g.ayar(x, z, y): arabanın yeri, kancanın yüksekliği */
export function kopruVinc({ en = 26, yuk = 13, boy = 9, renk = RENK.sari, kanca = 'cerceve' } = {}) {
  const g = new T.Group(), k = new Kur(66); for (const z of [-en / 2, en / 2]) { for (const x of [-boy / 2, boy / 2]) { k.kutu(0.75, yuk, 0.75, renk, x, 0.5, z, { golge: 0.3 }); k.kutu(1.6, 0.9, 1, '#2b3a40', x, 0, z); } k.kutu(boy + 1, 0.8, 0.8, renk, 0, yuk - 1, z); k.kutu(boy, 0.5, 0.5, renk, 0, 3.4, z); } for (const x of [-1.8, 1.8]) k.kutu(0.7, 1.3, en + 3, renk, x, yuk + 0.4, 0); g.add(k.mesh(mat));
  const a = new T.Group(), ak = new Kur(67); ak.kutu(5, 0.9, 2.6, '#2b3a40', 0, yuk + 1.7, 0); ak.kutu(1.5, 1.7, 1.7, RENK.krem, 3, yuk - 1.4, 0); ak.kutu(1.55, 0.8, 1.75, '#1a3c46', 3.02, yuk - 1.1, 0, { golge: 0 }); a.add(ak.mesh(mat));
  const hk = new Kur(68); for (const [x, z] of [[-1.6, 0.6], [1.6, 0.6], [-1.6, -0.6], [1.6, -0.6]]) hk.kutu(0.07, 1, 0.07, '#20333a', x, -1, z, { golge: 0 }); const h = hk.mesh(mat, { al: false }), c = new T.Group(), ck = new Kur(69);
  if (kanca === 'cerceve') { for (const z of [0.95, -0.95]) ck.kutu(12.2, 0.3, 0.4, RENK.kirmizi, 0, 0, z); for (const x of [-5.9, 5.9]) ck.kutu(0.4, 0.3, 2.44, RENK.kirmizi, x, 0, 0); ck.kutu(4.4, 0.7, 1.4, renk, 0, 0.25, 0); } else { ck.kutu(4.6, 0.36, 0.36, RENK.kirmizi, 0, 0.9, 0); for (const x of [-2.1, 2.1]) for (const z of [-1.2, 1.2]) ck.cubuk(0.06, '#20333a', v3(x, 0.95, 0), v3(x, 0, z)); } c.add(ck.mesh(mat)); g.add(a, h, c); g.gez = new T.Group();
  g.ayar = (z, y) => { a.position.z = z; c.position.set(0, y, z); h.position.set(0, yuk + 1.7, z); h.scale.y = Math.max(0.1, yuk + 1.7 - y - 0.7); }; g.ayar(0, yuk - 3); return g;
}

/* ---------- kargo uçağı: yerde duran, alt kapısı açılan ---------- */

export function kargoUcak(serit, ad) {
  const g = new T.Group(), k = new Kur(71), i = new Kur(72), gv = '#f7f4ea', R = 2.35; g.govde = new T.Group();
  k.ekle(new T.CylinderGeometry(R, R, 29, 18).rotateZ(PI / 2), gv, 0, 0, 0, { golge: 0.25 }); k.ekle(new T.SphereGeometry(R, 18, 10).scale(1.75, 1, 1), gv, 14.5, 0, 0, { golge: 0.25 }); k.ekle(new T.CylinderGeometry(R, 0.55, 12, 18).rotateZ(PI / 2 + PI), gv, -20.4, 0.55, 0, { golge: 0.25, rz: -0.075 });
  k.kutu(1.5, 0.75, 2.9, '#1a3c46', 16.7, 0.75, 0, { golge: 0 }); i.blok(0.6, 0.5, 0.6, '#aef3c4', -11.5, -1, 20); i.blok(0.6, 0.5, 0.6, '#ff4a30', -11.5, -1, -20); i.blok(0.5, 0.5, 0.5, '#ff4a30', 2, 2.5, 0); k.ekle(new T.CylinderGeometry(R + 0.02, R + 0.02, 29, 18, 1, true, 0.62, 0.42).rotateZ(PI / 2), serit, 0, 0, 0, { golge: 0 });
  const kanat = (y) => { const s = new T.Shape([new T.Vector2(4.5, 0), new T.Vector2(-3.4, 0), new T.Vector2(-10, 20), new T.Vector2(-7.7, 20)]); k.ekle(new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }).rotateX(PI / 2).scale(1, 1, y), '#dfdccf', -1.6, -0.95, 0, { golge: 0 }); k.ekle(new T.CylinderGeometry(1.15, 1, 4.2, 14).rotateZ(PI / 2), serit, -1.6, -2.2, y * 7.4, { golge: 0.2 }); k.ekle(new T.CylinderGeometry(0.95, 0.95, 0.1, 14).rotateZ(PI / 2), '#28343a', 0.52, -2.2, y * 7.4, { golge: 0 }); }; kanat(1); kanat(-1);
  const kuy = new T.Shape([new T.Vector2(-17, 0), new T.Vector2(-24.5, 0), new T.Vector2(-27, 9), new T.Vector2(-23.6, 9)]); k.ekle(new T.ExtrudeGeometry(kuy, { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.25), serit, 0, 1.4, 0, { golge: 0.1 }); for (const y of [1, -1]) { const s = new T.Shape([new T.Vector2(-21, 0), new T.Vector2(-25.4, 0), new T.Vector2(-28, 7), new T.Vector2(-26.2, 7)]); k.ekle(new T.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }).rotateX(PI / 2).scale(1, 1, y), '#dfdccf', 0, 1.7, 0, { golge: 0 }); }
  k.ekle(new T.BoxGeometry(3.1, 1.9, 0.3), '#20292d', 7.2, -0.95, 2.02, { rx: -0.42, golge: 0 }); g.govde.add(k.mesh(matCift), isikli(i));
  g.kapi = new T.Group(); const kk = new Kur(73); kk.ekle(new T.BoxGeometry(3.2, 0.14, 2), gv, 0, 0, 1, { golge: 0 }); g.kapi.add(kk.mesh(mat)); g.kapi.position.set(7.2, -0.02, 2.36); g.govde.add(g.kapi); g.kapak = (a) => { g.kapi.rotation.x = 1.98 * (1 - a) - 0.15 * a; }; g.kapak(0);
  const y = new T.Mesh(new T.PlaneGeometry(13, 1.5), dmat(doku(1024, 118, (c, w, h) => yazi(c, ad, w / 2, h * 0.55, h * 0.86, w * 0.98, { renk: serit })), { transparent: true })); y.position.set(-3.4, 0.62, R + 0.02); y.rotation.x = -0.26; g.govde.add(y);
  const tk = new Kur(74); for (const [x, z] of [[13, 0], [-2.6, 2.6], [-2.6, -2.6]]) { tk.kutu(0.3, 2.4, 0.3, '#8d9994', x, -4.1, z); for (const s of [0.3, -0.3]) tk.ekle(new T.CylinderGeometry(0.55, 0.55, 0.36, 12).rotateX(PI / 2), '#1b2225', x, -4.1, z + s, { golge: 0 }); } g.teker = tk.mesh(mat); g.govde.add(g.teker); g.govde.position.y = 4.65; g.add(g.govde); return g;
}
/** Makaslı yükleyici: platformu g.kat(y) ile iner çıkar */
export function yukleyici() { const g = new T.Group(), k = new Kur(75), p = new Kur(76); k.kutu(5, 0.7, 2.6, RENK.sari, 0, 0.35, 0); for (const x of [-1.9, 1.9]) for (const z of [1.1, -1.1]) k.ekle(new T.CylinderGeometry(0.4, 0.4, 0.3, 10).rotateX(PI / 2), '#1b2225', x, 0.4, z, { golge: 0 }); p.kutu(5, 0.25, 2.6, '#8d9994', 0, 0, 0); for (const x of [-2.4, 2.4]) p.kutu(0.08, 0.7, 2.6, '#efb32a', x, 0.25, 0); const M = new T.Mesh(new T.BoxGeometry(0.16, 1, 0.14), mat.clone()); M.material = new T.MeshLambertMaterial({ color: '#39454a' }); const S = [1, -1].flatMap((s) => [1, -1].map((z) => { const m = M.clone(); m.userData = { s, z }; g.add(m); return m; })); g.p = new T.Group(); g.p.add(p.mesh(mat)); g.add(k.mesh(mat), g.p); g.kat = (y) => { g.p.position.y = y; const h = y - 1.05, w = 3.6, u = Math.hypot(w, h), a = Math.atan2(h, w); S.forEach((m) => { m.scale.y = u; m.rotation.z = m.userData.s * (PI / 2 - a); m.position.set(0, 1.05 + h / 2, m.userData.z * 0.95); }); }; g.kat(1.2); return g; }

/* ---------- insanlar ---------- */

/** Yakından görünen kişi: başı ve kolları oynar. rol: memur, depocu, sofor, alici */
export function insan({ ust = '#1d4f66', alt = '#25363c', ten = '#dfae84', sac = '#2b1d14', sapka, bere, kadin = false, kravat, yelek, biyik = false } = {}) {
  const g = new T.Group(), k = new Kur(120); k.sil(0.17, 0.19, 0.82, 10, alt, 0.12, 0, 0); k.sil(0.17, 0.19, 0.82, 10, alt, -0.12, 0, 0); k.ekle(new T.CylinderGeometry(0.22, 0.31, 0.78, 14).scale(1, 1, 0.78).translate(0, 0.39, 0), ust, 0, 0.78, 0, { golge: 0.12 }); k.sil(0.09, 0.1, 0.12, 10, ten, 0, 1.52, 0, { golge: 0 });
  if (kravat) { k.kutu(0.07, 0.44, 0.02, kravat, 0, 1.02, 0.235, { golge: 0, rx: -0.12 }); k.ekle(new T.BoxGeometry(0.24, 0.07, 0.04), '#fffdf6', 0, 1.52, 0.15, { golge: 0 }); } if (yelek) for (const x of [-0.13, 0.13]) k.kutu(0.05, 0.62, 0.02, '#f3f0a8', x, 0.86, 0.23, { golge: 0, rx: -0.1 });
  if (sapka) k.kutu(0.09, 0.06, 0.02, '#efb32a', -0.14, 1.32, 0.215, { golge: 0 }); g.add(k.mesh(mat));
  const b = new Kur(121), bas = new T.Group(); b.ekle(new T.SphereGeometry(0.235, 20, 16).scale(1, 1.08, 0.98), ten, 0, 0.2, 0, { golge: 0.06 }); for (const x of [-0.235, 0.235]) b.ekle(new T.SphereGeometry(0.05, 8, 6), ten, x, 0.19, 0, { golge: 0 }); b.ekle(new T.SphereGeometry(0.035, 8, 6), koyult(ten, 0.9), 0, 0.17, 0.235, { golge: 0 });
  b.ekle(new T.SphereGeometry(0.25, 18, 10, 0, PI * 2, 0, PI * (kadin ? 0.56 : 0.44)).scale(1, 1.08, 1).rotateX(-0.42), sac, 0, 0.215, -0.015, { golge: 0.1 }); if (kadin) { b.ekle(new T.SphereGeometry(0.12, 12, 8), sac, 0, 0.22, -0.27, { golge: 0.1 }); for (const x of [-0.235, 0.235]) b.ekle(new T.SphereGeometry(0.022, 8, 6), '#efb32a', x, 0.1, 0.02, { golge: 0 }); } if (biyik) b.ekle(new T.BoxGeometry(0.15, 0.035, 0.05), sac, 0, 0.115, 0.222, { golge: 0 });
  if (sapka) { b.sil(0.255, 0.24, 0.1, 18, sapka, 0, 0.325, 0, { golge: 0 }); b.sil(0.3, 0.25, 0.1, 18, sapka, 0, 0.42, -0.01, { golge: 0, rx: -0.08 }); b.ekle(new T.CylinderGeometry(0.25, 0.27, 0.025, 18, 1, false, -PI / 2.6, PI / 1.3).translate(0, 0, 0.07), '#0c1c22', 0, 0.325, 0.03, { golge: 0, rx: 0.12 }); b.ekle(new T.BoxGeometry(0.09, 0.07, 0.02), '#efb32a', 0, 0.4, 0.27, { golge: 0 }); }
  if (bere) { b.ekle(new T.SphereGeometry(0.275, 18, 10, 0, PI * 2, 0, PI / 2), bere, 0, 0.26, 0, { golge: 0.1 }); b.sil(0.31, 0.31, 0.03, 18, bere, 0, 0.25, 0.03, { golge: 0 }); }
  bas.add(b.mesh(mat)); const gz = new Kur(122); for (const x of [-0.085, 0.085]) gz.ekle(new T.SphereGeometry(0.03, 10, 8), '#14252b', x, 0, 0, { golge: 0 }); const goz = gz.mesh(mat, { at: false }); goz.position.set(0, 0.215, 0.215); bas.add(goz); const kas = new T.Group(); for (const x of [-0.085, 0.085]) { const m = new T.Mesh(new T.BoxGeometry(0.085, 0.018, 0.02), new T.MeshLambertMaterial({ color: sac })); m.position.set(x, 0, 0); m.userData.x = x; kas.add(m); } kas.position.set(0, 0.283, 0.222); bas.add(kas);
  const ag = new T.Mesh(new T.TorusGeometry(0.046, 0.011, 6, 14, PI), new T.MeshLambertMaterial({ color: '#8a3b2e' })); ag.rotation.z = PI; ag.position.set(0, 0.098, 0.222); bas.add(ag); bas.position.y = 1.58; g.add(bas);
  const kol = [1, -1].map((s) => { const p = new T.Group(), q = new Kur(123); q.ekle(new T.CapsuleGeometry(0.075, 0.34, 4, 8).translate(0, -0.2, 0), ust, 0, 0, 0, { golge: 0.05 }); const o = new T.Group(), r = new Kur(124); r.ekle(new T.CapsuleGeometry(0.066, 0.3, 4, 8).translate(0, -0.18, 0), ust, 0, 0, 0, { golge: 0.05 }); r.ekle(new T.SphereGeometry(0.078, 10, 8), ten, 0, -0.42, 0, { golge: 0 }); o.add(r.mesh(mat)); o.position.y = -0.4; p.add(q.mesh(mat), o); p.position.set(s * 0.31, 1.46, 0); p.rotation.z = s * 0.14; g.add(p); p.dirsek = o; return p; });
  Object.assign(g, { bas, kol, goz, kas, ag });
  /** hal: 0 kızgın … 1 memnun */
  g.yuz = (h) => { ag.rotation.z = h > 0.45 ? PI : 0; ag.position.y = h > 0.45 ? 0.098 : 0.055; kas.children.forEach((m) => { m.rotation.z = (m.userData.x > 0 ? 1 : -1) * (0.45 - h) * 0.6; m.position.y = h > 0.7 ? 0.014 : 0; }); }; g.yuz(0.75); return g;
}
export const memur = (kadin) => insan({ ust: '#1d4f66', sapka: '#17333c', kravat: '#cf3a21', kadin, sac: kadin ? '#3a2417' : '#2b2b2b', biyik: !kadin });
export const depocu = () => insan({ ust: '#e0762f', bere: '#efb32a', yelek: true, biyik: true, sac: '#3b2a1c' });
export const sofor = () => insan({ ust: '#2f7d52', bere: '#10242b', sac: '#1f1712', alt: '#33454c' });
export const alici = (ust) => insan({ ust, kadin: true, sac: '#8a5a2b', kravat: null, alt: '#20333a' });

/** Türk bayrağı: Bayrak Kanunu'ndaki oranlar */
export const bayrakDoku = () => doku(384, 256, (c) => { const G = 256; c.fillStyle = '#e30a17'; c.fillRect(0, 0, 384, 256); c.fillStyle = '#fff'; c.beginPath(); c.arc(G * 0.5, G / 2, G * 0.25, 0, 7); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(G * 0.5625, G / 2, G * 0.2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); const sx = G * 0.8208, R = G * 0.125; for (let i = 0; i < 5; i++) { const a = PI + (i * 4 * PI) / 5; c[i ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * R, G / 2 + Math.sin(a) * R); } c.fill(); });
