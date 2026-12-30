// Rota haritası: kıyılar, sınırlar ve seçeneklerin yolları tuvale çizilir. Sürüklenir, iki parmakla ya da düğmelerle yakınlaşır.
// Mercator izdüşümü; x boylam, y enlemin Mercator'daki derecesi (yukarısı eksi). Dünya yana doğru yinelenir.
import { okur, sik } from './rota-motor.js';
import { merkator } from '../../veri/gemi.mjs';
import { TUR } from '../../veri/rota.mjs';
import { renk, temaDegisince, yaziTipi } from './tema.js';

const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, EN_AZ = 0.9, EN_COK = 140, UST = merkator(80), ALT = merkator(-60);
const enlem = (e) => merkator(Math.max(-60, Math.min(84, e)));

/** Zemin dosyası → {kara, sinir: Path2D (birimi ellide bir derece), adlar} */
function zeminOku(metin) {
  const [bas, k, s, ...ad] = metin.trimEnd().split('\n'), [nk, ns] = bas.split(' ').map(Number), kara = new Path2D(), sinir = new Path2D();
  const ciz = (yol, m, n, kapat) => { const r = okur(m); for (let i = 0; i < n; i++) {
    let j = r.u(), x = 0, y = 0, kay = 0, top = 0; const H = []; // kay: 180. boylamı geçen kıyı kesilmeden sürsün
    while (j--) { const once = x; x += r.s(); y += r.s(); if (H.length) { if (x - once > 9000) kay -= 18000; else if (once - x > 9000) kay += 18000; } H.push([x + kay, enlem(y / 50) * 50]); top += x + kay; }
    const o = Math.round(top / H.length / 18000) * 18000; H.forEach(([a, e], q) => (q ? yol.lineTo(a - o, e) : yol.moveTo(a - o, e))); if (kapat) yol.closePath(); } };
  ciz(kara, k, nk, true); ciz(sinir, s, ns, false); return { kara, sinir, adlar: ad.map((a) => { const [n, y, x, m] = a.split('|'); return { ad: n, x: x / 100, y: merkator(y / 100), m: m / 10 }; }) };
}
const carpar = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/**
 * @param {HTMLElement} kap içinde <canvas> olan kutu
 * @param {{gecitler: Array, gecitTikla: (k: string) => void}} o
 */
export function haritaKur(kap, { gecitler, gecitTikla }) {
  const T = kap.querySelector('canvas'), c = T.getContext('2d'), P = gecitler.map(([k, ad, , e, b]) => ({ k, ad, x: b, y: merkator(e) }));
  let Z = null, R = {}, d = 1, g = 0, b = 0, gor = { x: 30, y: -30, s: 3 }, hedef = null, L = [], secili = -1, kapali = new Set(), ust = null, ilerleme = 1, kare = 0, yakin = false, dugme = [0, 0, 0, 0]; // düğmelerin altına yazı gelmesin

  const px = (x, y, k = 0) => [(x + k - gor.x) * gor.s + g / 2, (y - gor.y) * gor.s + b / 2];
  const sinirla = (v) => { const s = Math.max(Math.max(EN_AZ, g / 400), Math.min(EN_COK, v.s)), yari = b / 2 / s; return { s, x: v.x, y: ALT - UST > 2 * yari ? Math.max(UST + yari, Math.min(ALT - yari, v.y)) : (UST + ALT) / 2 }; };
  function renkler() { const m = yaziTipi('--met'), a = yaziTipi('--ara'); R = { su: renk('--su'), kara: renk('--kara'), cizgi: renk('--cubuk'), yazi: renk('--yazi'), sari: renk('--sari'), kirmizi: renk('--kirmizi'), met: m, bas: a === 'Arial' ? yaziTipi('--bas') : a }; R.yol = Object.fromEntries(Object.keys(TUR).map((t) => [t, renk(`--yol-${t}`)])); }
  function boyutla() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; d = Math.min(2.5, devicePixelRatio || 1); g = w; b = h; const k = kap.getBoundingClientRect(), q = kap.querySelector('[data-buyut]')?.parentElement.getBoundingClientRect(); dugme = q ? [q.left - k.left - 4, q.top - k.top - 4, q.right - k.left + 4, q.bottom - k.top + 4] : [0, 0, 0, 0]; T.width = Math.round(g * d); T.height = Math.round(b * d); renkler(); if (L.length && !yakin) sigdir(false); else gor = sinirla(gor); ciz(); }

  /* ---------- çizim ---------- */
  const kopya = () => { const s = gor.x - g / 2 / gor.s, e = gor.x + g / 2 / gor.s, K = []; for (let k = Math.floor((s + 165) / 360) * 360; k <= e + 180; k += 360) K.push(k); return K; }; // doğu ucu 180'i birkaç derece aşar
  function yolCiz(o, belirgin, pay = 1) {
    let kalan = o.n * pay; const kalin = belirgin ? (g < 640 ? 4 : 5) : 2.4; c.lineJoin = c.lineCap = 'round';
    for (const [tur, N] of o.bacak) {
      if (kalan <= 0) break; const M = kalan < N.length ? N.slice(0, Math.max(2, Math.ceil(kalan))) : N; kalan -= N.length;
      c.beginPath(); M.forEach(([x, y], i) => { const [p, q] = px(x, y); i ? c.lineTo(p, q) : c.moveTo(p, q); });
      if (belirgin) { c.strokeStyle = 'rgba(16,36,43,.9)'; c.lineWidth = kalin + 3.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = kalin + 1.8; c.stroke(); }
      c.globalAlpha = belirgin ? 1 : 0.8; c.strokeStyle = R.yol[tur]; c.lineWidth = kalin; if (tur === 'hava') c.setLineDash([kalin * 2, kalin * 1.5]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    }
  }
  function yazi(m, x, y, { boy = 14, kalin = 650, hiza = 'left', aile = R.met, zemin = R.kara } = {}) { c.font = `${kalin} ${boy}px ${aile}`; c.textAlign = hiza; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = boy / 3.4; c.strokeStyle = zemin; c.strokeText(m, x, y); c.fillStyle = R.yazi; c.fillText(m, x, y); }
  /** Yazıyı noktanın sağına, soluna, üstüne ya da altına koyar; boş yer yoksa null */
  function yerBul(m, x, y, uzak, { boy, kalin, aile }, dolu) {
    c.font = `${kalin} ${boy}px ${aile}`; const w = c.measureText(m).width;
    for (const [a, e, hiza] of [[x + uzak, y, 'left'], [x - uzak, y, 'right'], [x, y - uzak - boy / 2, 'center'], [x, y + uzak + boy / 2, 'center']]) {
      const s = hiza === 'left' ? a : hiza === 'right' ? a - w : a - w / 2, k = [s - 4, e - boy / 2 - 3, s + w + 4, e + boy / 2 + 3];
      if (k[0] < 4 || k[2] > g - 4 || k[1] < 4 || k[3] > b - 4 || dolu.some((z) => carpar(k, z))) continue; dolu.push(k); return { m, x: a, y: e, boy, kalin, aile, hiza };
    } return null;
  }
  /** Çizgilerin geçtiği 6 piksellik kareler; dönen işlev, bir kutunun içinden hangilerinin geçtiğini söyler (1 seçili yol, 2 ötekiler) */
  function izler(o) {
    const en = Math.ceil(g / 6), boy = Math.ceil(b / 6), A = new Uint8Array(en * boy);
    for (const h of L) for (const [, N] of h.bacak) { let once = null; for (const [x, y] of N) { const s = px(x, y), a = once || s, k = Math.min(400, Math.ceil(Math.hypot(s[0] - a[0], s[1] - a[1]) / 4)) || 1; for (let i = 1; i <= k; i++) { const u = (a[0] + ((s[0] - a[0]) * i) / k) / 6 | 0, v = (a[1] + ((s[1] - a[1]) * i) / k) / 6 | 0; if (u >= 0 && v >= 0 && u < en && v < boy) A[v * en + u] |= h === o ? 1 : 2; } once = s; } }
    return ([x0, y0, x1, y1]) => { let r = 0; for (let v = Math.max(0, y0 / 6 | 0); v <= y1 / 6 && v < boy; v++) for (let u = Math.max(0, x0 / 6 | 0); u <= x1 / 6 && u < en; u++) r |= A[v * en + u]; return r; };
  }
  function ciz() {
    if (!g) return; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = R.su; c.fillRect(0, 0, g, b);
    const K = kopya(), z = Math.log2((gor.s * 360) / 256) + (g < 640 ? 0.2 : 0.7), o = L[secili], dolu = [dugme], etiket = [], N = P.flatMap((p) => K.map((k) => [p, ...px(p.x, p.y, k)])).filter(([, x, y]) => x > -20 && x < g + 20 && y > -20 && y < b + 20);
    for (const [, x, y] of N) dolu.push([x - 9, y - 9, x + 9, y + 9]);
    // önce iki ucun, sonra aktarma yerlerinin adı
    if (o) { const U = o.durak.map((u, i) => { const uc = !i || i === o.durak.length - 1, [x, y] = px(u.x, u.y); return { u, uc, x, y }; }); for (const q of U) dolu.push([q.x - 9, q.y - 9, q.x + 9, q.y + 9]); for (const q of [U[0], U[U.length - 1], ...U.slice(1, -1)]) if (ilerleme === 1 || q === U[0]) { const e = yerBul(q.u.ad, q.x, q.y, q.uc ? 13 : 11, q.uc ? { boy: 15.5, kalin: 800, aile: R.bas } : { boy: 13, kalin: 650, aile: R.met }, dolu); if (e) etiket.push(e); } }
    for (const [p, x, y] of N) if (ust === p || kapali.has(p.k)) { const e = yerBul(kapali.has(p.k) ? `${p.ad} kapalı` : p.ad, x, y, 13, { boy: 14, kalin: 700, aile: R.met }, dolu); if (e) etiket.push(e); }
    if (Z) {
      for (const k of K) { const q = (gor.s * d) / 50, [x, y] = px(0, 0, k); c.setTransform(q, 0, 0, q, x * d, y * d); c.fillStyle = R.kara; c.fill(Z.kara); c.strokeStyle = R.cizgi; c.lineJoin = 'round'; c.globalAlpha = 0.5; c.lineWidth = 45 / gor.s; c.stroke(Z.kara); c.globalAlpha = 0.34; c.lineWidth = 40 / gor.s; c.setLineDash([190 / gor.s, 130 / gor.s]); c.stroke(Z.sinir); c.setLineDash([]); }
      c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1;
    }
    L.forEach((x, i) => { if (i !== secili) yolCiz(x, false); });
    if (Z) {
      c.globalAlpha = 0.72; c.font = `550 12.5px ${R.met}`;
      // ülke adları birbirinin ve seçili çizginin üstüne gelmez; öteki çizgilerden biraz yukarı ya da aşağı kayıp kaçar, kaçamazsa üstlerine yazılır
      const iz = izler(o);
      for (const a of Z.adlar) { if (a.m > z) break; for (const k of K) { const [x, y] = px(a.x, a.y, k); if (x < -60 || x > g + 60 || y < -10 || y > b + 10) continue; const w = (a.w ??= c.measureText(a.ad).width) / 2, D = [0, -11, 11, -19, 19].map((e) => [e, [x - w - 5, y + e - 9, x + w + 5, y + e + 9]]).filter(([, q]) => q[0] >= 0 && q[1] >= 0 && q[2] <= g && q[3] <= b && !dolu.some((s) => carpar(q, s)) && !(iz(q) & 1)); const [e, q] = D.find(([, r]) => !iz(r)) || D[0] || []; if (!q) continue; dolu.push(q); yazi(a.ad, x, y + e, { boy: 12.5, kalin: 550, hiza: 'center' }); } }
      c.globalAlpha = 1;
    }
    if (o) yolCiz(o, true, ilerleme);
    for (const [p, x, y] of N) gecitCiz(p, x, y); if (o) duraklar(o); for (const e of etiket) yazi(e.m, e.x, e.y, e);
  }
  function gecitCiz(p, x, y) {
    const kpl = kapali.has(p.k); c.beginPath(); c.arc(x, y, ust === p ? 8.5 : 6.5, 0, 7); c.fillStyle = kpl ? R.kirmizi : R.sari; c.fill(); c.lineWidth = 2; c.strokeStyle = '#10242b'; c.stroke();
    if (kpl) { c.beginPath(); c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3); c.moveTo(x + 3, y - 3); c.lineTo(x - 3, y + 3); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
  }
  function duraklar(o) {
    const son = o.durak.length - 1; // iki uç, aktarma noktalarının üstüne çizilir
    [...o.durak.keys()].sort((i, j) => (i % son ? 0 : 1) - (j % son ? 0 : 1)).forEach((i) => { const u = o.durak[i], uc = !(i % son), [x, y] = px(u.x, u.y); if (ilerleme < 1 && i) return; c.beginPath(); c.arc(x, y, uc ? 7 : 4.5, 0, 7); c.fillStyle = uc ? '#10242b' : '#fff'; c.fill(); c.lineWidth = uc ? 2.5 : 2; c.strokeStyle = uc ? '#fff' : '#10242b'; c.stroke(); });
    if (ilerleme === 1) return; const N = o.bacak.flatMap(([, n]) => n), q = N[Math.min(N.length - 1, Math.max(0, Math.ceil(o.n * ilerleme) - 1))]; if (!q) return; // çizginin ucunda kırmızı konteyner
    const [x, y] = px(...q); c.fillStyle = '#cf3a21'; c.fillRect(x - 15, y - 7, 30, 14); c.fillStyle = 'rgba(0,0,0,.28)'; for (let a = -11; a < 13; a += 6) c.fillRect(x + a, y - 5.5, 2.5, 11); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x - 15, y - 7, 30, 14);
  }

  /* ---------- hareket ---------- */
  function adim(t) {
    kare = 0; let surer = false;
    if (hedef) { hedef.t0 ??= t; const q = Math.min(1, (t - hedef.t0) / hedef.sure), e = q < 0.5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2, a = hedef.a, z = hedef.b; gor = { x: a.x + (z.x - a.x) * e, y: a.y + (z.y - a.y) * e, s: a.s * (z.s / a.s) ** e }; if (q === 1) hedef = null; else surer = true; }
    if (ilerleme < 1) { ilerleme = Math.min(1, ilerleme + 1 / 75); surer = true; }
    ciz(); if (surer) iste();
  }
  const iste = () => { if (!kare) kare = requestAnimationFrame(adim); };
  const git = (v, yumusak = true) => { v = sinirla(v); if (!yumusak || sakin || !g) { gor = v; hedef = null; ciz(); return; } hedef = { a: { ...gor }, b: v, sure: 620 }; iste(); };
  /** Seçili yolun tamamını gösterir */
  function sigdir(yumusak = true) {
    const o = L[secili]; if (!o || !g) return; const N = o.bacak.flatMap(([, n]) => n), X = N.map((n) => n[0]), Y = N.map((n) => n[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), pay = g < 640 ? 34 : 78;
    yakin = false; const x = (x0 + x1) / 2, s = Math.min((g - 2 * pay) / Math.max(0.4, x1 - x0), (b - 2 * pay) / Math.max(0.3, y1 - y0), 60); while (x - gor.x > 180) gor.x += 360; while (gor.x - x > 180) gor.x -= 360; git({ x, y: (y0 + y1) / 2, s }, yumusak);
  }
  const olcekle = (k, x = g / 2, y = b / 2, yumusak = false) => { const s = Math.max(Math.max(EN_AZ, g / 400), Math.min(EN_COK, gor.s * k)), wx = gor.x + (x - g / 2) / gor.s, wy = gor.y + (y - b / 2) / gor.s; yakin = true; git({ s, x: wx - (x - g / 2) / s, y: wy - (y - b / 2) / s }, yumusak); };

  /* fare, parmak */
  const el = new Map(); let tas = 0;
  const yeri = (e) => { const k = T.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; }, gecitBul = ([x, y], pay) => { let en = pay, m = null; for (const k of kopya()) for (const p of P) { const [a, z] = px(p.x, p.y, k), u = Math.hypot(a - x, z - y); if (u < en) { en = u; m = p; } } return m; };
  T.addEventListener('pointerdown', (e) => { if (e.button) return; el.set(e.pointerId, yeri(e)); tas = 0; T.setPointerCapture?.(e.pointerId); });
  T.addEventListener('pointermove', (e) => {
    const q = yeri(e);
    if (!el.has(e.pointerId)) { const m = e.pointerType === 'mouse' ? gecitBul(q, 16) : null; if (m !== ust) { ust = m; T.style.cursor = m ? 'pointer' : ''; iste(); } return; }
    const once = [...el.values()], a = el.get(e.pointerId); tas += Math.hypot(q[0] - a[0], q[1] - a[1]); el.set(e.pointerId, q); const simdi = [...el.values()]; if (tas < 5) return; hedef = null; yakin = true;
    if (simdi.length === 1) gor = sinirla({ s: gor.s, x: gor.x - (q[0] - a[0]) / gor.s, y: gor.y - (q[1] - a[1]) / gor.s });
    else { const o = (N) => [(N[0][0] + N[1][0]) / 2, (N[0][1] + N[1][1]) / 2, Math.hypot(N[0][0] - N[1][0], N[0][1] - N[1][1])], [ax, ay, au] = o(once), [bx, by, bu] = o(simdi), s = Math.max(EN_AZ, Math.min(EN_COK, (gor.s * bu) / Math.max(1, au))), wx = gor.x + (ax - g / 2) / gor.s, wy = gor.y + (ay - b / 2) / gor.s; gor = sinirla({ s, x: wx - (bx - g / 2) / s, y: wy - (by - b / 2) / s }); }
    iste();
  });
  const birak = (e) => { const q = el.get(e.pointerId); el.delete(e.pointerId); if (e.type === 'pointerup' && q && tas < 6) { const m = gecitBul(q, e.pointerType === 'mouse' ? 16 : 26); if (m) { if (e.pointerType !== 'mouse') ust = null; gecitTikla(m.k); } iste(); } };
  T.addEventListener('pointerup', birak); T.addEventListener('pointercancel', birak); T.addEventListener('pointerleave', () => { if (ust && !el.size) { ust = null; iste(); } });
  T.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); olcekle(Math.exp(-e.deltaY / 260), ...yeri(e)); }, { passive: false });
  T.addEventListener('dblclick', (e) => olcekle(2, ...yeri(e), true));

  const yenile = () => { renkler(); if (Z) for (const a of Z.adlar) a.w = undefined; ciz(); };
  new ResizeObserver(boyutla).observe(kap); temaDegisince(yenile); document.fonts.ready.then(yenile);
  return {
    zemin(metin) { Z = zeminOku(metin); ciz(); },
    /** Hesaplanan seçenekler; hepsi ince, seçili olan kalın çizilir. oynat: seçilen yol baştan sona çizilsin */
    goster(S, i, { oynat = true } = {}) {
      L = S.map((h) => {
        let o = h.bacaklar[0].P[0][0]; const bacak = h.bacaklar.map((x) => { const N = sik(x.P), k = Math.round((o - N[0][0]) / 360) * 360, M = N.map(([a, e]) => [a + k, enlem(e)]); o = M[M.length - 1][0]; return [x.tur, M]; });
        const durak = [[h.bacaklar[0].bas, bacak[0][1][0]], ...h.bacaklar.map((x, j) => [x.son, bacak[j][1][bacak[j][1].length - 1]])].map(([u, [x, y]]) => ({ ad: u.ad, x, y })); return { bacak, durak, n: bacak.reduce((s, [, n]) => s + n.length, 0) };
      });
      secili = i; ilerleme = oynat && !sakin && L[i] ? 0 : 1; sigdir(); iste();
    },
    kapaliYaz(K) { kapali = new Set(K); iste(); }, sigdir, olcekle: (k) => olcekle(k, g / 2, b / 2, true),
  };
}
