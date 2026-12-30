// Ana sayfa: yolculuk sahnesi, oynatıcı, takip bandı, ad yazma, hatıra. Yolculuk yalnız oynatınca ya da bir durağa basınca ilerler; sayfa olağan biçimde kayar.
import { DURAKLAR, TAKIP } from '../veri/duraklar.mjs';
import { BUYUK } from './parca/metin.js';
import { kur as noKur } from './parca/konteyner-no.js';
import { kur as ucretKur } from './parca/ucret.js';
import { kur as sahaKur } from './parca/saha.js';
import { kur as mansetKur } from './parca/manset.js';
import { kur as rotaKur } from './parca/rota-kutu.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), gec = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const yol = $('#yol'), kadraj = $('.kadraj'), sahne = $('#sahne'), ust = $('.ust'), M = $$('.metin'), PUS = $$('.pus'), hat = $('.hat'), HA = $$('.hat a'), durumE = $('[data-durum]'), vakitE = $('[data-vakit]');
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
sahaKur(document); noKur($('#mini-no')); ucretKur($('#mini-ucret')); mansetKur($('[data-manset]')); rotaKur($('[data-rota-kutu]'));

/* ---------- yer (ekran boyu) ↔ u (durak numarası) ---------- */
const KOK = document.documentElement, PUS_RENK = DURAKLAR.map((d) => d.pus.split(' ').map(Number));
const PAY = 0.035, B = []; let toplam = 0;
for (const d of DURAKLAR) { B.push(toplam); toplam += d.dur + d.yol; }
const olc = () => {
  const H = kadraj.clientHeight;
  M.forEach((m, i) => { const a = m.offsetTop + m.offsetHeight; m._alt = a / H; PUS[i].style.setProperty('--yb', `${a}px`); PUS[i].style.setProperty('--yo', `${Math.max(62, m._alt * 135).toFixed(1)}%`); });
};
function uBul(s) {
  s = kis(s, 0, toplam); let i = 0; while (i < 7 && s >= B[i + 1]) i++;
  const { dur, yol: y } = DURAKLAR[i], q = s - B[i], bas = i ? i - PAY : 0, son = i < 7 ? i + PAY : 7;
  return q <= dur ? bas + (son - bas) * (q / dur) : son + (i + 1 - PAY - son) * ((q - dur) / y);
}
const durakYeri = (i) => (i ? B[i] + DURAKLAR[i].dur * 0.35 : 0);
/* yer: yolculukta bulunulan nokta. Onu yalnız oynatıcı ile durak düğmeleri değiştirir; kayma: yakın durağa süzülerek geçiş */
let yer = 0, kayma = null;
const git = (hedef, yumusak) => { hedef = kis(hedef, 0, toplam); kayma = yumusak && y3 ? { a: yer, b: hedef, t: 0, sure: 0.9 + Math.abs(hedef - yer) * 0.9 } : null; if (!kayma) yer = hedef; };

/* ---------- her karede ---------- */
let s = 0, u = 0, etkin = -1, y3, zaman = 0, imlec = [0, 0], hedefImlec = [0, 0], gorunur = true, sonKare = 0, sonHareket = 0, tekKare = 0, gecis = false;
function yerlestir() {
  let yeni = 0, pi = 0, pg = 0;
  M.forEach((m, i) => {
    const { dur } = DURAKLAR[i], a = B[i], g = (i ? gec(a - 0.2, a + 0.02, s) : 1) * (i < 7 ? 1 - gec(a + dur + 0.02, a + dur + 0.22, s) : 1);
    if (i && s >= a - 0.2) yeni = i; if (g > pg) { pg = g; pi = i; }
    if (m._g !== g) { m._g = g; m.style.visibility = g ? 'visible' : 'hidden'; m.style.setProperty('--g', g.toFixed(3)); PUS[i].style.setProperty('--g', g.toFixed(3)); if (!sakin) m.style.setProperty('--kay', `${((1 - g) * (s < a + dur / 2 ? 34 : -34)).toFixed(1)}px`); m.classList.toggle('etkin', g > 0.35); }
  });
  y3?.pus(PUS_RENK[pi], pg, M[pi]._alt);
  hat.style.setProperty('--ilerleme', (u / 7).toFixed(4));
  if (yeni !== etkin) {
    etkin = yeni; kadraj.dataset.ton = DURAKLAR[yeni].ton;
    HA.forEach((a, i) => (i === yeni ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
    resimler?.forEach((r, i) => (r.style.opacity = i === yeni ? 1 : 0)); ustTon(); dugmeler();
  }
  HA.forEach((a, i) => a.classList.toggle('gecti', u > i + 0.02));
  let t = TAKIP[0]; for (const x of TAKIP) if (u >= x[0]) t = x;
  const durum = oynuyor && !hazir() ? 'Sahne hazırlanıyor' : t[2];
  if (durumE.textContent !== durum) durumE.textContent = durum; if (vakitE.textContent !== t[1]) vakitE.textContent = t[1];
}
/** Üst bant sahnenin üstündeyken durağın tonunu alır; takip bandı altına girince düz olur ki yazılar üst üste binmesin */
const bant = $('.takip'), ustTon = () => { const t = bant.getBoundingClientRect().top > ust.offsetHeight ? DURAKLAR[Math.max(0, etkin)].ton : 'dolu'; if (ust.dataset.ton !== t) ust.dataset.ton = t; };
const hazir = () => !!(y3 || resimler);
function kare(simdi) {
  requestAnimationFrame(kare);
  const dt = Math.min(0.1, (simdi - sonKare) / 1000 || 0.016); sonKare = simdi;
  if (kayma) { kayma.t += dt; yer = kayma.a + (kayma.b - kayma.a) * gec(0, kayma.sure, kayma.t); if (kayma.t >= kayma.sure) kayma = null; } else if (oynuyor) oynat(dt);
  const fark = yer - s;
  if (!gorunur && Math.abs(fark) < 0.001) return;
  if (Math.abs(fark) > 1.5 && !gecis) { gecis = true; kadraj.classList.add('gecis'); setTimeout(() => { s = yer; setTimeout(() => { kadraj.classList.remove('gecis'); gecis = false; }, 60); }, 190); }
  if (!gecis) { if (sakin || Math.abs(fark) < 0.0004) s = yer; else { s += fark * (1 - Math.exp(-dt * 8)); sonHareket = simdi; } }
  u = uBul(s); yerlestir();
  if (!y3 || !gorunur || document.hidden) return;
  zaman += dt;
  if (simdi - sonHareket > 5000 && (tekKare ^= 1)) return; // hareketsizken yarı hız: pil ve ısı
  imlec[0] += (hedefImlec[0] - imlec[0]) * 0.05; imlec[1] += (hedefImlec[1] - imlec[1]) * 0.05;
  y3.ciz(u, zaman, imlec, dt); hizOlc(simdi);
}
/* yavaş aygıtta görüntü kalitesini kademe kademe düşür: [kalite, en çok piksel yoğunluğu] */
const kucuk = matchMedia('(pointer: coarse)').matches || innerWidth < 900, SEV = kucuk ? [[1, 1.75], [1, 1.25], [0, 1.1]] : [[2, 2], [1, 1.6], [1, 1.1], [0, 1]];
let sv = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 3 ? SEV.length - 1 : 0, sayac = -6, bas = 0, onceki = 0, sabit = false;
const boyutla = () => y3.boyut(kadraj.clientWidth, kadraj.clientHeight, devicePixelRatio), uygula = () => { y3.seviye(...SEV[sv]); boyutla(); sayac = -6; };
function hizOlc(t) {
  if (sabit) return; if (t - sonHareket > 5000) { sayac = -2; return; }
  if (sayac++ < 1) { bas = t; return; }
  if (sayac < 5 || (sayac < 50 && t - bas < 900)) return; const ort = (t - bas) / (sayac - 1); sayac = 0;
  if (onceki && ort > onceki * 0.85 && ort < 38) { sv--; sabit = true; uygula(); } // düşürmek hızlandırmadı: ekran 30 karede sabitlenmiş (güç tasarrufu)
  else if (ort > 27 && sv < SEV.length - 1) { onceki = ort; sv++; uygula(); }
  else if (ort > 75 && !zorla) resimliMod(); // en düşük kalitede bile takılıyor
  else onceki = 0;
}

/* ---------- üç boyutlu sahne, olmazsa duraklardan resimler ---------- */
let resimler, ad = null; const zorla = /[?&]3b/.test(location.search);
function resimliMod() {
  if (resimler) return; y3 = null; KOK.classList.remove('uc3'); $('canvas', sahne)?.remove();
  const yon = innerWidth / innerHeight > 1.05 ? 'y' : 'd';
  resimler = DURAKLAR.map((_, i) => { const r = new Image(); r.className = 'kare'; r.alt = ''; r.decoding = 'async'; r.loading = i < 2 ? 'eager' : 'lazy'; r.src = new URL(`../gorsel/durak-${i}-${yon}.webp`, import.meta.url); r.style.opacity = i === Math.max(0, etkin) ? 1 : 0; sahne.append(r); return r; });
}
async function sahneAc() {
  try {
    const t = document.createElement('canvas'); t.id = 'tuval'; if (!t.getContext) throw 0;
    const dene = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !zorla }); if (!dene) throw 0; dene.getExtension('WEBGL_lose_context')?.loseContext();
    sahne.append(t);
    const [{ yolculuk }] = await Promise.all([import('./sahne/yolculuk.js'), document.fonts.load('40px Konteyner', 'İĞŞ')]);
    const y = yolculuk(t, { kalite: SEV[sv][0], enCokDpr: SEV[sv][1] }); y.boyut(kadraj.clientWidth, kadraj.clientHeight, devicePixelRatio);
    if (ad) y.yaz(ad);
    t.addEventListener('webglcontextlost', (e) => { e.preventDefault(); resimliMod(); });
    await y.hazirla(); y3 = y; yerlestir(); y.ciz(u, 0, [0, 0], 0.016); requestAnimationFrame(() => { t.classList.add('hazir'); KOK.classList.add('uc3'); });
  } catch { resimliMod(); }
}

/* ---------- oynatıcı ---------- */
let oynuyor = false; const OKU = [0.9, 7, 6.5, 7.5, 7.5, 7, 9, 6], DUG = $$('[data-oynat]'), ANA_DUG = $('.takip-oynat');
function oynat(dt) {
  if (!hazir()) return; // sahne daha inmedi: yolculuk beklesin
  let i = 0; while (i < 7 && yer >= B[i + 1]) i++;
  const d = DURAKLAR[i]; yer += dt * (yer - B[i] < d.dur ? d.dur / OKU[i] : resimler ? 1.1 : 0.17); // durakta okuma süresi kadar kalır
  if (yer >= toplam - 0.02) { yer = toplam; durdur(); }
}
function dugmeler() {
  const m = oynuyor ? 'Durdur' : yer > toplam - 0.4 ? 'Baştan başlat' : yer > 0.05 ? 'Sürdür' : 'Yolculuğu başlat';
  DUG.forEach((b) => { b.classList.toggle('oynuyor', oynuyor); const y = b.querySelector('[data-oynat-ad]'); if (y) y.textContent = oynuyor ? 'Durdur' : 'Yolculuğu başlat'; else { b.setAttribute('aria-label', m); b.title = m; } });
}
function durdur() { if (oynuyor) { oynuyor = false; dugmeler(); } }
function baslat() {
  if (yer > toplam - 0.4) git(0);
  oynuyor = true; dugmeler(); ac();
  if (Math.abs(yol.getBoundingClientRect().top) > 2) yol.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth' });
  ANA_DUG.focus({ preventScroll: true }); // ilk düğme yazıyla birlikte kaybolur
}
DUG.forEach((b) => b.addEventListener('click', () => (oynuyor ? durdur() : baslat())));

/* ---------- duraklar: oynarken basılırsa oradan sürer ---------- */
function duragaGit(i) { i = kis(i, 0, 7); ac(); git(oynuyor ? B[i] : durakYeri(i), Math.abs(i - etkin) < 2); } // komşu durağa süzülür, uzağa kararıp açılarak geçer
HA.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); duragaGit(+a.dataset.git); }));
$('[data-bastan]').addEventListener('click', () => { durdur(); git(0); ANA_DUG.focus({ preventScroll: true }); });

/* ---------- tam ekran: derste göstermek için. Oklar ve sunum kumandası durak değiştirir ---------- */
const TE = $('[data-tam]'), tamMi = () => document.fullscreenElement === yol; TE.hidden = !document.fullscreenEnabled;
TE.addEventListener('click', () => (tamMi() ? document.exitFullscreen() : yol.requestFullscreen()));
document.addEventListener('fullscreenchange', () => { TE.setAttribute('aria-label', tamMi() ? 'Tam ekrandan çık' : 'Tam ekran göster'); TE.title = TE.getAttribute('aria-label'); ANA_DUG.focus({ preventScroll: true }); });
const TUS = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
addEventListener('keydown', (e) => { if (!TUS[e.key] || !tamMi() || $('dialog[open]')) return; e.preventDefault(); duragaGit(etkin + TUS[e.key]); });

/* ---------- konteynere ad yazma ---------- */
const adK = $('#ad-kutu'), adG = $('#ad-gir'), adO = $('[data-ad-onizle]');
const duzelt = (t) => BUYUK(t).replace(/[^A-ZÇĞİÖŞÜÂÎÛ0-9 .&’'/-]/g, '').replace(/\s+/g, ' ').slice(0, 20);
const onizle = () => { const t = duzelt(adG.value).trim() || 'EMRE İPEKÇİ'; adO.textContent = t; adO.style.fontSize = ''; const k = adO.parentElement.clientWidth * 0.86; if (adO.offsetWidth > k) adO.style.fontSize = `${(10 * k) / adO.offsetWidth}cqi`; };
function adVer(t, sakla = true) { ad = t || null; try { if (sakla) t ? localStorage.setItem('kutu-adi', t) : localStorage.removeItem('kutu-adi'); } catch {} y3?.yaz(ad || 'EMRE İPEKÇİ'); $$('[data-ad-ac]').forEach((b) => (b.textContent = ad ? 'Konteynerdeki adı değiştirin' : 'Konteynere adınızı yazın')); }
try { const t = localStorage.getItem('kutu-adi'); if (t) adVer(duzelt(t), false); } catch {}
let sonra;
const adAc = (f) => { sonra = f; durdur(); adG.value = ad || ''; adK.returnValue = ''; adK.showModal(); document.fonts.load('40px Konteyner', 'İĞŞ').then(onizle); onizle(); adG.focus(); };
adG.addEventListener('input', onizle);
$$('[data-ad-ac]').forEach((b) => b.addEventListener('click', () => adAc()));
adK.addEventListener('close', () => { if (adK.returnValue === 'yaz') adVer(duzelt(adG.value).trim()); else if (adK.returnValue === 'sil') adVer(''); if (adK.returnValue && sonra) sonra(); sonra = null; });

/* ---------- hatıra görseli ---------- */
const hK = $('#hatira'), hR = $('[data-hatira-resim]'), hI = $('[data-hatira-indir]'); let dosya;
async function hatira() {
  const { hatiraCiz } = await import('./parca/hatira.js');
  let foto = null; if (y3) { foto = y3.foto(1, 1080, 720); boyutla(); }
  const blob = await hatiraCiz(ad || 'EMRE İPEKÇİ', foto);
  dosya = new File([blob], 'findik-yolculugu.jpg', { type: 'image/jpeg' }); if (hR.src) URL.revokeObjectURL(hR.src); hR.src = URL.createObjectURL(blob);
  if (KOK.classList.contains('sam')) { // Samsung koyu modda resmi soldurur, tuvali soldurmaz
    const b = await createImageBitmap(blob), k = $('canvas', hK) || document.createElement('canvas'); k.width = b.width; k.height = b.height; k.className = hR.className; k.getContext('2d').drawImage(b, 0, 0);
    if (!k.isConnected) { k.setAttribute('role', 'img'); k.setAttribute('aria-label', hR.alt); hR.after(k); hR.hidden = true; }
  }
  hI.textContent = navigator.canShare?.({ files: [dosya] }) && matchMedia('(pointer: coarse)').matches ? 'Paylaş ya da kaydet' : 'Görseli indir';
  if (!hK.open) hK.showModal();
}
$('[data-hatira]').addEventListener('click', () => { durdur(); if (ad) hatira(); else adAc(hatira); });
$('[data-hatira-ad]').addEventListener('click', () => { hK.close(); adAc(hatira); });
hI.addEventListener('click', async () => {
  if (hI.textContent.startsWith('Paylaş')) { try { await navigator.share({ files: [dosya] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = hR.src; a.download = dosya.name; a.click();
});

/* ---------- başlat ---------- */
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { hedefImlec = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; sonHareket = performance.now(); } }, { passive: true });
addEventListener('scroll', ustTon, { passive: true });
new ResizeObserver(() => { olc(); ustTon(); if (y3) { boyutla(); sonHareket = performance.now(); } }).observe(kadraj);
addEventListener('gorunum', () => document.fonts.ready.then(olc));
new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (e.intersectionRatio < 0.35) durdur(); }, { threshold: [0, 0.35] }).observe(yol); // sayfada aşağı inilince yolculuk bekler
document.fonts.ready.then(olc);
if (/^#durak-\d$/.test(location.hash)) { yer = s = durakYeri(kis(+location.hash.slice(-1), 0, 7)); requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' })); }
requestAnimationFrame(kare);
let acilis; const resimYeter = sakin || navigator.connection?.saveData || 'bak' in KOK.dataset; // yönetimdeki önizlemede de resimler yeter
const ac = () => (acilis ??= resimYeter ? resimliMod() ?? true : sahneAc());
if (resimYeter) ac(); else { const bosta = () => (window.requestIdleCallback || ((f) => setTimeout(f, 120)))(ac, { timeout: 900 }); if (document.readyState === 'complete') bosta(); else addEventListener('load', bosta, { once: true }); }
window.__yol = { git, uBul, durakYeri, bilgi: () => ({ s, u, yer, oynuyor, hazir: !!y3, resim: !!resimler, kalite: y3?.kalite }) };
