// Gemi haritası. Önce sitenin kendi dünya haritası görünür; düğmeye basılınca seçili yerin MarineTraffic haritası onun üstüne açılır.
// Basılmadan MarineTraffic'e hiçbir istek gitmez.
import { KARA } from '../veri/dunya.mjs';
import { YERLER, merkator, gomme, disAdres } from '../veri/gemi.mjs';
import { renk, SAM, temaDegisince, yaziTipi } from './parca/tema.js';

const $ = (s) => document.querySelector(s), K = $('#gh'), H = $('[data-harita]'), T = $('[data-dunya]'), c = T.getContext('2d'), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = YERLER.map((y) => ({ ...y, x: y.boylam, y: merkator(y.enlem) })), kutular = [...document.querySelectorAll('input[name=yer]')];
const KIYI = new Path2D(KARA), X = N.map((n) => n.x), Y = N.map((n) => n.y), X0 = Math.min(...X), X1 = Math.max(...X), Y0 = Math.min(...Y), Y1 = Math.max(...Y);
const HEP = 'gemi-haritasi-acik', oku = () => { try { return localStorage.getItem(HEP) === '1'; } catch { return false; } }, yaz = (a) => { try { a ? localStorage.setItem(HEP, '1') : localStorage.removeItem(HEP); } catch { /* saklama kapalı */ } };

/* ---------- dünya haritası ---------- */
let yer = N[0], kutu = { x: yer.x, y: yer.y }, yol = null, ust = null, s = 1, kx = 0, ky = 0, d = 1, dar = false, zemin, R, sira = 0;
const nokta = (n) => [n.x * s + kx, n.y * s + ky];
function hazirla() {
  const g = H.clientWidth, b = H.clientHeight; if (!g || !b) return;
  d = Math.min(3, devicePixelRatio || 1); dar = g < 640; T.width = Math.round(g * d); T.height = Math.round(b * d);
  const [sol, sag, yu, al] = dar ? [34, 34, 46, 30] : [90, 90, 74, 62]; // etiketlere kalan pay
  s = Math.min((g - sol - sag) / (X1 - X0), (b - yu - al) / (Y1 - Y0));
  kx = sol + (g - sol - sag - (X1 - X0) * s) / 2 - X0 * s; ky = yu + (b - yu - al - (Y1 - Y0) * s) / 2 - Y0 * s;
  R = { su: renk('--su'), kara: renk('--kara'), kiyi: renk('--cubuk'), yazi: renk('--yazi'), kirmizi: renk('--kirmizi'), sari: renk('--sari'), bas: yaziTipi('--ara') === 'Arial' ? yaziTipi('--bas') : yaziTipi('--ara'), met: yaziTipi('--met') };
  zemin = document.createElement('canvas'); zemin.width = T.width; zemin.height = T.height; const z = zemin.getContext('2d');
  z.fillStyle = R.su; z.fillRect(0, 0, T.width, T.height); z.lineJoin = 'round';
  for (const k of [-360, 0, 360]) { z.setTransform((s * d) / 10, 0, 0, (s * d) / 10, (kx + k * s) * d, ky * d); z.fillStyle = R.kara; z.fill(KIYI); z.globalAlpha = 0.55; z.strokeStyle = R.kiyi; z.lineWidth = 9 / s; z.stroke(KIYI); z.globalAlpha = 1; }
  ciz();
}
const TON = () => (dar ? 0.72 : 0.92); // kırmızı kutunun ölçeği
/** Yazının altında çoğunlukla kara mı var, deniz mi: harflerin çevresi o renkle açılır */
const zeminRengi = (x, u, y) => { let k = 0; for (let i = 0; i < 7; i++) if (c.isPointInPath(KIYI, (((x + (u * i) / 6 - kx) / s) * 10), ((y - ky) / s) * 10)) k++; return k > 3 ? R.kara : R.su; };
/** Etiketin yeri: önce listede yazan yön, orada başka bir noktanın ya da adın üstüne geliyorsa ya da dışarı taşıyorsa en boş yön → [x, y, en, boy] */
function yerles(n, buyuk, dolu) {
  const [x, y] = nokta(n), b = buyuk ? (dar ? 17 : 21) : 15, g = T.width / d, h = T.height / d, yan = buyuk ? 31 * TON() + 8 : 13, dik = (buyuk ? 13 * TON() : 6) + b / 2 + 6;
  c.font = buyuk ? `800 ${b}px ${R.bas}` : `600 ${b}px ${R.met}`; const u = c.measureText(n.ad).width, orta = Math.max(8, Math.min(g - 8 - u, x - u / 2));
  const Y4 = { g: [x + yan, y], s: [x - yan - u, y], u: [orta, y - dik], a: [orta, y + dik] }; if (!dolu) return [...Y4[n.yon], u, b];
  let en = 1e9, sonuc; // dolu: haritada yazılı adlar, [x, y, en, boy]
  for (const [i, k] of [...new Set([n.yon, ...'gsau'])].entries()) {
    const [a, z] = Y4[k], tasma = Math.max(0, 8 - a, a + u - g + 8, b / 2 + 4 - z, z + b / 2 + 4 - h), ust_ = N.filter((m) => m !== n).filter((m) => { const [p, q] = nokta(m); return p > a - 6 && p < a + u + 6 && Math.abs(q - z) < b / 2 + 6; }).length + dolu.filter(([p, q, w, t]) => p < a + u + 4 && p + w > a - 4 && Math.abs(q - z) < (b + t) / 2 + 2).length;
    const puan = i * 0.4 + ust_ + (tasma ? 5 + tasma : 0); if (puan < en) { en = puan; sonuc = [a, z, u, b]; }
  } return sonuc;
}
function yazi(n, buyuk, dolu) {
  const [x, y, u] = yerles(n, buyuk, dolu); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = buyuk ? 7 : 5; c.strokeStyle = zeminRengi(x, u, y); c.strokeText(n.ad, x, y); c.fillStyle = R.yazi; c.fillText(n.ad, x, y);
}
function noktaCiz(n, r) { const [x, y] = nokta(n); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = R.sari; c.fill(); c.lineWidth = 2; c.strokeStyle = '#10242b'; c.stroke(); }
function ciz(t = 0) {
  if (!zemin) return; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(zemin, 0, 0); c.setTransform(d, 0, 0, d, 0, 0);
  for (const n of N) noktaCiz(n, dar ? 5 : 6.5);
  const adlar = dar ? [] : N.filter((n) => n !== yer && n !== ust && n.grup); for (const n of adlar) yazi(n); // Karadeniz çevresindekiler birbirine çok yakın, adları üstlerine gelince görünür
  const yazili = adlar.map((n) => yerles(n)); if (!yol) yazi(yer, true, yazili);
  const [x, y] = nokta(kutu), g = TON(); // kırmızı kutu; harita gelirken suda sallanır
  c.save(); c.translate(x, y + (t ? Math.sin(t / 260) * 3 : 0)); if (t) c.rotate(Math.sin(t / 410) * 0.07); c.scale(g, g);
  c.fillStyle = R.kirmizi; c.fillRect(-31, -13, 62, 26); c.fillStyle = 'rgba(0,0,0,.28)'; for (let a = -24; a < 28; a += 9) c.fillRect(a, -11, 4, 22); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(-31, -13, 62, 26); c.restore();
  if (ust && ust !== yer) { noktaCiz(ust, 9); yazi(ust, false, [...yazili, yerles(yer, true, yazili), [x - 31 * g, y, 62 * g, 26 * g]]); }
}
/** Kutu yeni yere süzülür, sonra harita gelene kadar yerinde sallanır */
function kare(t) {
  if (yol) { yol.t0 ??= t; const p = Math.min(1, (t - yol.t0) / yol.sure), q = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; kutu = { x: yol.a.x + (yol.b.x - yol.a.x) * q, y: yol.a.y + (yol.b.y - yol.a.y) * q }; if (p === 1) yol = null; }
  const geliyor = K.dataset.hal === 'geliyor' && !sakin; ciz(geliyor && !yol ? t : 0); sira = yol || geliyor ? requestAnimationFrame(kare) : 0;
}
const oynat = () => { if (!sira) sira = requestAnimationFrame(kare); };

const enYakin = (e, pay) => { const b = T.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let en = pay, m = null; for (const n of N) { const [a, z] = nokta(n), u = Math.hypot(a - x, z - y); if (u < en) { en = u; m = n; } } return m; };
T.addEventListener('pointermove', (e) => { const m = e.pointerType === 'mouse' ? enYakin(e, 30) : null; if (m !== ust) { ust = m; T.style.cursor = m ? 'pointer' : ''; if (!sira) ciz(); } });
T.addEventListener('pointerleave', () => { if (ust) { ust = null; if (!sira) ciz(); } });
T.addEventListener('click', (e) => { const m = enYakin(e, 44); if (m) { ust = null; sec(m); } });

/* ---------- canlı harita ---------- */
const AC = $('[data-ac]'), TAM = $('[data-tam]'), KAPAT = $('[data-kapat-harita]'), BEKLE = $('[data-bekle]'), NOT = $('[data-not]'), HEPSI = $('[data-hep]'), DIS = $('[data-dis]'), ILK_NOT = NOT.textContent, ILK_DIS = DIS.textContent;
let acik = false, saat = 0, gorundu = 0, basildi = false; // basildi: görünen haritanın içine dokunuldu
const hal = (h, yazisi = '') => { K.dataset.hal = h; BEKLE.textContent = yazisi; if (h === 'geliyor' && !sakin) oynat(); };
addEventListener('blur', () => { if (gorundu && document.activeElement?.parentElement === H) basildi = true; });
const kaldir = () => { gorundu = 0; H.querySelector('iframe')?.remove(); H.querySelector('.gh-takil')?.remove(); };
/** Harita açıkken bir bağlantıya basıldı ve kutunun içinde başka bir sayfa açıldı. MarineTraffic haritadan başka sayfasını burada göstermez, kutu boş kalır: çıkış yolu verilir */
function takildi() {
  if (H.querySelector('.gh-takil')) return; const p = document.createElement('div'); p.className = 'gh-takil'; p.setAttribute('role', 'status');
  p.innerHTML = '<p>MarineTraffic bu sayfayı haritanın içinde göstermiyor. Gemiyi kendi sitesinde yeni sekmede açabilirsiniz.</p><div><a class="dugme sari" target="_blank" rel="noopener">MarineTraffic’te aç</a><button type="button" class="dugme cizgi">Haritaya dön</button></div>';
  p.querySelector('a').href = disAdres(yer); p.querySelector('button').addEventListener('click', () => { getir(); KAPAT.focus({ preventScroll: true }); }); H.append(p);
}
function getir() {
  clearTimeout(saat); kaldir(); hal('geliyor', 'Canlı harita geliyor…');
  saat = setTimeout(() => {
    // her yer için yeni çerçeve: var olanın adresi değiştirilseydi tarayıcının Geri düğmesi haritalar arasında dolaşırdı
    const f = document.createElement('iframe'), goster = () => { clearTimeout(saat); if (f.isConnected && K.dataset.hal === 'geliyor') { hal('acik'); gorundu = 1; basildi = false; } };
    f.title = `${yer.ad}, MarineTraffic canlı gemi haritası (İngilizce)`; f.referrerPolicy = 'strict-origin-when-cross-origin';
    // gemi kartındaki bağlantı MarineTraffic'in sayfasını yeni sekmede ya da bu sekmede açabilir; ikisine de izin var
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation'); f.src = gomme(yer, H.clientWidth < 520);
    f.addEventListener('load', () => { if (gorundu && basildi) { takildi(); return; } clearTimeout(saat); saat = setTimeout(goster, 1500); }); // sayfa yüklendikten sonra gemileri çizmesi bir iki saniye sürüyor
    H.append(f); saat = setTimeout(goster, 9000);
  }, 260);
}
function acKapat(a) {
  acik = a; AC.hidden = a; KAPAT.hidden = !a; TAM.hidden = !a || !document.fullscreenEnabled; NOT.textContent = a ? 'Bir geminin üstüne gelin ya da tıklayın: adı, bayrağı, hızı ve varış yeri çıkar. Haritanın dili İngilizcedir.' : ILK_NOT;
  // MarineTraffic bazı bağlantılara (VPN gibi) önce insan doğrulaması sorar; o sayfa başka sitede açılmadığı için çerçeve boş kalır ve buradan anlaşılamaz
  DIS.textContent = a ? 'Harita açılmadıysa MarineTraffic’in sitesinde açın' : ILK_DIS;
  if (a) getir(); else { clearTimeout(saat); kaldir(); hal('kapali'); if (document.fullscreenElement) document.exitFullscreen(); }
}
AC.addEventListener('click', () => { acKapat(true); KAPAT.focus({ preventScroll: true }); if (innerWidth < 832) H.scrollIntoView({ block: 'nearest', behavior: sakin ? 'auto' : 'smooth' }); });
KAPAT.addEventListener('click', () => { acKapat(false); AC.focus({ preventScroll: true }); });
TAM.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : K.requestFullscreen()).catch(() => {})); // tarayıcı izin vermezse sayfa olduğu gibi kalır
document.addEventListener('fullscreenchange', () => { TAM.querySelector('span').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran'; });
HEPSI.checked = oku(); HEPSI.addEventListener('change', () => yaz(HEPSI.checked));

/* ---------- yer seçimi ---------- */
function sec(n, { adres = true } = {}) {
  if (n === yer && adres) return; const once = yer; yer = n;
  const r = kutular.find((x) => x.value === n.kisa); r.checked = true;
  const L = r.closest('.gh-liste'), e = r.parentElement; if (L.scrollWidth > L.clientWidth) L.scrollTo({ left: e.offsetLeft - (L.clientWidth - e.offsetWidth) / 2, behavior: sakin ? 'auto' : 'smooth' }); // telefonda yerler yana kayan bir sıradadır
  $('[data-ad]').textContent = n.ad; $('[data-metin]').textContent = n.metin; DIS.href = disAdres(n);
  if (adres) history.replaceState(history.state, '', n === N[0] ? location.pathname + location.search : `#${n.kisa}`);
  if (sakin || once === n) { kutu = { x: n.x, y: n.y }; ciz(); } else { const [a, b] = [nokta(kutu), nokta(n)]; yol = { a: kutu, b: { x: n.x, y: n.y }, sure: 320 + Math.min(500, Math.hypot(a[0] - b[0], a[1] - b[1])) }; oynat(); }
  if (acik) getir();
}
for (const r of kutular) r.addEventListener('change', () => sec(N.find((n) => n.kisa === r.value)));
const adresten = () => N.find((n) => `#${n.kisa}` === location.hash);
addEventListener('hashchange', () => { const n = adresten(); if (n) sec(n); });

new ResizeObserver(hazirla).observe(H); temaDegisince(hazirla); document.fonts.ready.then(hazirla);
const n0 = adresten() || N.find((n) => n.kisa === kutular.find((x) => x.checked)?.value) || N[0]; sec(n0, { adres: false });
if (SAM) K.classList.add('gh-sam');
if (oku()) acKapat(true);
