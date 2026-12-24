// Konteyner yükleme sayfası
import { istifle, gecer, BIRIM } from './parca/istif.js';
import { sayi } from './parca/metin.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const F = $('#yk-form'), E = F.elements, tuval = $('#yk-tuval'), sayiE = $('[data-sayi]'), mesaj = $('[data-mesaj]'), hacimE = $('[data-hacim]'), agirE = $('[data-agirlik]');
const HAZIR = { koli: [60, 40, 40, 15, 0, true], buyuk: [120, 80, 80, 90, 0, true], euro: [120, 80, 145, 450, 1, false], genis: [120, 100, 145, 600, 1, false], ozel: null };
const RENK = { y20: '#1f63a8', y40: '#cf3a21', hc: '#17808a', dorse: '#efb32a' };
const oku = (g) => parseFloat(String(E[g].value).replace(',', '.')) || 0;
let G, son = '', ilk = true;

function hesapla() {
  const b = E.birim.value, B = BIRIM[b], k = { l: Math.round(oku('boy') * 10), w: Math.round(oku('en') * 10), h: Math.round(oku('yuk') * 10) }, kg = Math.max(0, oku('kg')), pay = Math.max(0, Math.round(oku('pay') * 10)), adet = Math.floor(oku('adet')), yatir = E.yatir.checked, ustuste = E.ustuste.checked, ad = /^(euro|genis)$/.test(E.hazir.value) ? 'palet' : 'koli';
  const kod = [b, k.l, k.w, k.h, kg, pay, adet, +yatir, +ustuste, E.hazir.value].join('-'); if (kod === son) return; son = kod;
  if (!ilk) history.replaceState(null, '', `#${kod}`);
  $('[data-birim-ad]').textContent = B.uzun;
  if (Math.min(k.l, k.w, k.h) < 50) return yaz(0, B, k, kg, 'Kutunun üç ölçüsünü de santimetre olarak yazın. En küçük kenar 5 cm olabilir.', [], ad);
  if (!gecer(B.kapi, k, yatir)) return yaz(0, B, k, kg, `Kapıdan geçmiyor. Kapı açıklığı ${sayi(B.kapi.en / 10, 1)} × ${sayi(B.kapi.yuk / 10, 1)} cm.${yatir ? '' : ' Yan yatırmayı deneyin.'}`, [], ad);
  const r = istifle(B, k, { yatir, ustuste, pay }), agir = kg ? Math.floor(B.kg / kg) : Infinity, sinir = Math.min(r.n, agir), n = adet ? Math.min(adet, sinir) : sinir;
  if (!r.n) return yaz(0, B, k, kg, `Bir ${ad} bile sığmıyor: iç ölçü ${sayi(B.L / 10, 1)} × ${sayi(B.W / 10, 1)} × ${sayi(B.H / 10, 1)} cm.`, [], ad);
  const agirlikSinir = agir < r.n && (!adet || adet >= agir), K = r.kutular;
  K.sort(agirlikSinir ? (p, q) => p[1] - q[1] || p[0] - q[0] || p[2] - q[2] : (p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
  let m;
  if (adet > sinir) m = `${sayi(adet)} ${ad}den ${sayi(n)} tanesi sığdı. Hepsi için ${sayi(Math.ceil(adet / sinir))} ${b === 'dorse' ? 'dorse' : 'konteyner'} gerekir.`.replace('paletden', 'paletten');
  else if (adet) m = `Hepsi sığdı. Aynı ${ad}den ${sayi(sinir - n)} tane daha alır.`.replace('paletden', 'paletten');
  else if (agirlikSinir) m = `Yer var ama taşıma sınırı doldu. Hacme bakılsa ${sayi(r.n)} ${ad} girerdi.`;
  else m = kg ? `Önce yer doluyor. Taşıma sınırına ${sayi(Math.floor(B.kg - n * kg))}\u00a0kg var.` : 'Ağırlık yazarsanız taşıma sınırını da denetler.';
  yaz(n, B, k, kg, m, K.slice(0, n), ad);
}
function yaz(n, B, k, kg, m, K, ad) {
  sayiE.innerHTML = $('[data-rozet]').innerHTML = `<b>${sayi(n)}</b> ${ad}`; mesaj.textContent = m;
  const V = (B.L * B.W * B.H) / 1e9, v = (n * k.l * k.w * k.h) / 1e9, bar = (e, o, t) => { e.style.setProperty('--p', `${Math.min(100, o * 100).toFixed(1)}%`); e.querySelector('b').textContent = `%${sayi(Math.round(o * 100))}`; e.querySelector('span').textContent = t; };
  bar(hacimE, v / V, `${sayi(v, 1)} / ${sayi(V, 1)} m³`); bar(agirE, (n * kg) / B.kg, `${sayi(Math.round(n * kg))} / ${sayi(B.kg)} kg`);
  if (!G) return;
  G.birim(B, RENK[E.birim.value]);
  if (K.length > 14000) { const Y = Math.max(...K.map((q) => q[1] + q[4])), X = Math.max(...K.map((q) => q[0] + q[3])); K = K.filter((q) => q[2] + q[5] > B.W - 420 || q[1] + q[4] > Y - 420 || q[0] + q[3] > X - 420); }
  G.kutular(K, { palet: ad === 'palet', aninda: matchMedia('(prefers-reduced-motion: reduce)').matches });
}

/* form */
const doldur = (d) => { [E.boy.value, E.en.value, E.yuk.value, E.kg.value, E.pay.value, E.ustuste.checked] = d; E.yatir.checked = false; };
F.addEventListener('input', (e) => { if (e.target === E.hazir) { if (HAZIR[E.hazir.value]) doldur(HAZIR[E.hazir.value]); } else if (['boy', 'en', 'yuk'].includes(e.target.name)) E.hazir.value = 'ozel'; clearTimeout(F._t); F._t = setTimeout(hesapla, e.target.type === 'number' ? 180 : 0); });
F.addEventListener('submit', (e) => { e.preventDefault(); hesapla(); });
const kod = location.hash.slice(1).split('-');
if (kod.length === 10 && BIRIM[kod[0]]) { E.birim.value = kod[0]; E.hazir.value = kod[9] in HAZIR ? kod[9] : 'ozel'; [E.boy.value, E.en.value, E.yuk.value] = kod.slice(1, 4).map((x) => +x / 10); E.kg.value = +kod[4]; E.pay.value = +kod[5] / 10; E.adet.value = +kod[6] || ''; E.yatir.checked = kod[7] === '1'; E.ustuste.checked = kod[8] === '1'; }
$('[data-kopyala]').addEventListener('click', async (e) => { const b = e.currentTarget, m = b.textContent; history.replaceState(null, '', `#${son}`); try { await navigator.clipboard.writeText(location.href); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Adres çubuğundan kopyalayın'; } setTimeout(() => (b.textContent = m), 2200); });
hesapla(); ilk = false;
// telefonda sayı ekrandan çıkınca sahnenin köşesinde görünür
new IntersectionObserver(([e]) => $('[data-rozet]').classList.toggle('gorunur', !e.isIntersecting), { rootMargin: `-${Math.round(innerHeight * 0.44 + 64)}px 0px 0px` }).observe(sayiE);

/* üç boyutlu görünüm; açılamazsa düz çizim */
const dinle = () => { const kap = tuval.parentElement, olc = () => G.boyut(kap.clientWidth, kap.clientHeight, devicePixelRatio); olc(); new ResizeObserver(olc).observe(kap); son = ''; const h = location.hash; hesapla(); if (!h) history.replaceState(null, '', location.pathname + location.search); };
(async () => {
  try {
    const dene = document.createElement('canvas').getContext('webgl2'); if (!dene) throw 0; dene.getExtension('WEBGL_lose_context')?.loseContext();
    const { yukleme } = await import('./sahne/yukleme.js'); G = yukleme(tuval);
    dinle();
    let tut = null;
    tuval.addEventListener('pointerdown', (e) => { tut = [e.clientX, e.clientY]; tuval.setPointerCapture(e.pointerId); });
    tuval.addEventListener('pointermove', (e) => { if (!tut) return; G.cevir((e.clientX - tut[0]) * 0.007, (e.clientY - tut[1]) * 0.005); tut = [e.clientX, e.clientY]; });
    for (const o of ['pointerup', 'pointercancel']) tuval.addEventListener(o, () => (tut = null));
    tuval.addEventListener('keydown', (e) => { const y = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (y) { e.preventDefault(); G.cevir(...y); } });
    $('[data-yeniden]').addEventListener('click', () => G.yenidenOynat());
    window.__yuk = G;
  } catch {
    const { yukleme2b } = await import('./parca/yukleme2b.js'); G = yukleme2b(tuval); dinle();
    $('.yk-ipucu').textContent = 'Tarayıcınız üç boyutlu görünümü desteklemiyor, düz çizim gösteriliyor'; $('[data-yeniden]').hidden = true; tuval.removeAttribute('tabindex'); tuval.style.cursor = 'default';
  }
})();
