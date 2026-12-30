import { BAYLAR, KOPRU, rowNo, rowYer, kesit, coz, anlat, yaz as kodYaz, rastgele } from './parca/gemi-yeri.js';
import { tuval, yaz, kutu } from './parca/tuval.js';
import { renk } from './parca/tema.js';

const $ = (s, k = document) => k.querySelector(s), G = $('#gy-no'), HATA = $('[data-hata]'), BILGI = $('[data-bilgi]'), SORU = $('[data-soru]'), GIR = $('[data-gir]'), DEN = $('[data-denetle]'), Y = $('#gy-yan'), K = $('#gy-kesit'), iki = (n) => String(n).padStart(2, '0');
const RENK = ['#2d6a72', '#4f8d94', '#7fa9ad', '#97894f', '#56728f', '#8a6a55'], karma = (a, b, c) => RENK[(Math.imul(a * 73 + b * 151 + c * 283, 2654435761) >>> 9) % RENK.length];
/** sec: gösterilen yer; bay seçili ama yer seçili değilse row null. oyun: alıştırma */
let sec = coz('34 02 86'), ust = null, oyun = null;
const boy20 = () => $('input[name=boy]:checked').value === '20';

/* ---------- yandan görünüş ---------- */
const EN = 1, ARA = 0.13, KPR = 1.15, BAS = 1.9, KIC = 1.35, BOY = BAS + KIC + BAYLAR.length * (EN + ARA) + KPR + ARA; let yanOlcu = null;
/** Bayın sol kenarı, geminin kıçından birim olarak */
const bayX = (ana) => { const i = BAYLAR.indexOf(ana); return BOY - BAS - (i + 1) * (EN + ARA) - (ana > KOPRU ? KPR + ARA : 0); };
const yanCiz = tuval(Y, (c, g, b) => {
  const s = g / (BOY + 0.5), x0 = s * 0.25, kt = Math.min(s * 0.3, (b - 74) / 14.2), gv = b - 26 - kt * 4.9, X = (u) => x0 + u * s, yz = renk('--yazi'), gizli = !!oyun && !oyun.bitti; yanOlcu = { X, s, kt, gv };
  c.fillStyle = renk('--su'); c.fillRect(0, b - 26 - kt * 1.5, g, b); // su
  c.beginPath(); c.moveTo(X(0.1), gv); c.lineTo(X(BOY - 0.75), gv); c.lineTo(X(BOY), gv - kt * 1.7); c.quadraticCurveTo(X(BOY - 0.55), gv + kt * 2.2, X(BOY - 1.15), gv + kt * 4.7); c.lineTo(X(0.75), gv + kt * 4.7); c.quadraticCurveTo(X(0.25), gv + kt * 3.4, X(0.1), gv); c.closePath(); c.fillStyle = '#0b3f47'; c.fill(); c.save(); c.clip(); c.fillStyle = '#cf3a21'; c.fillRect(0, gv + kt * 3.9, g, kt * 2); c.restore(); // tekne
  const kx = X(bayX(KOPRU) - KPR - ARA); c.fillStyle = '#e9efef'; c.fillRect(kx, gv - kt * 8.2, KPR * s, kt * 8.2); c.fillStyle = '#10242b'; c.fillRect(kx + s * 0.08, gv - kt * 7.7, KPR * s - s * 0.16, kt * 0.8); c.fillStyle = '#cf3a21'; c.fillRect(kx + s * 0.3, gv - kt * 9.7, s * 0.42, kt * 1.5); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(16,36,43,.3)'; c.fillRect(kx + s * 0.14, gv - kt * (6 - i * 1.15), KPR * s - s * 0.28, kt * 0.32); }
  for (const ana of BAYLAR) { const x = X(bayX(ana)), w = s, secB = sec && sec.ana === ana, L = kesit(ana), ustT = Math.max(...L.map((k) => k.tier));
    for (const k of L) { const ambar = k.tier < 80, y = ambar ? gv + kt * (4.45 - k.tier / 2) : gv - kt * (k.tier - 80) / 2, r = secB && sec.row !== null ? sec.row : rowNo(k.yari), bu = secB && sec.row !== null && sec.tier === k.tier; c.globalAlpha = bu ? 1 : secB ? 0.95 : ambar ? 0.34 : 0.62; const rk = karma(ana, r, k.tier);
      for (const h of [0, 1]) { const isaret = bu && (sec.yarim === 0 || (sec.yarim < 0) === (h === 1)); if (isaret) c.globalAlpha = 1; kutu(c, x + h * (w / 2), y, w / 2, kt - 1.5, isaret ? '#cf3a21' : rk, { oluk: s > 40 ? 4 : 0 }); if (isaret) c.globalAlpha = secB ? 0.95 : 0.62; }
      c.globalAlpha = 1; if (bu) { c.strokeStyle = '#fff'; c.lineWidth = 2; const q = sec.yarim === 0 ? [x, w] : [x + (sec.yarim < 0 ? w / 2 : 0), w / 2]; c.strokeRect(q[0] + 1, y + 1, q[1] - 2, kt - 3.5); } }
    const ty = gv - kt * ((ustT - 80) / 2) - 13, goster = !gizli || ana === BAYLAR[0] || ana === BAYLAR[BAYLAR.length - 1];
    if (secB) { const m = sec.yarim ? iki(sec.bay) : iki(ana); if (!gizli || goster) { const mx = x + w / 2 + (sec.yarim ? -sec.yarim * (w / 4) : 0); c.fillStyle = '#cf3a21'; c.fillRect(mx - 15, ty - 11, 30, 21); yaz(c, gizli ? iki(ana) : m, mx, ty, { boy: 14.5, kalin: 750, hiza: 'center', renk: '#fff' }); } else { c.fillStyle = '#cf3a21'; c.beginPath(); c.moveTo(x + w / 2 - 8, ty - 6); c.lineTo(x + w / 2 + 8, ty - 6); c.lineTo(x + w / 2, ty + 6); c.fill(); } }
    else if (goster) { if (boy20() && !gizli && s > 44) { yaz(c, iki(ana - 1), x + w * 0.75, ty, { boy: 12.5, kalin: 550, hiza: 'center' }); yaz(c, iki(ana + 1), x + w * 0.25, ty, { boy: 12.5, kalin: 550, hiza: 'center' }); } else yaz(c, iki(ana), x + w / 2, ty, { boy: 13.5, kalin: ust === ana ? 800 : 600, hiza: 'center' }); } }
  yaz(c, 'kıç', X(0.05), b - 11, { boy: 13.5, kalin: 600 }); yaz(c, 'baş', X(BOY - 0.05), b - 11, { boy: 13.5, kalin: 600, hiza: 'right' });
  if (!gizli) yaz(c, 'bay numaraları baştan kıça büyür', g / 2, b - 11, { boy: 13.5, kalin: 500, hiza: 'center' });
});
/* ---------- kesit ---------- */
let kesOlcu = null;
const kesCiz = tuval(K, (c, g, b) => {
  const yz = renk('--yazi'); if (!sec) return; const L = kesit(sec.ana), gizli = !!oyun && !oyun.bitti, w = Math.min((g - 96) / 11, 52), h = Math.min((b - 96) / 11.4, w * 0.82), gv = 44 + h * 6, X = (k) => g / 2 - 10 + k * w - w / 2, Yk = (t) => (t >= 80 ? gv - ((t - 80) / 2) * h : gv + 10 + (4 - t / 2) * h); kesOlcu = { X, Yk, w, h };
  const y1 = gv + 6; c.beginPath(); c.moveTo(X(-5) - 13, gv - 5); c.lineTo(X(-5) - 13, gv + h * 1.6); c.quadraticCurveTo(X(-4.6), gv + h * 4.9, X(-2), gv + h * 4.95); c.lineTo(X(3), gv + h * 4.95); c.quadraticCurveTo(X(5.6), gv + h * 4.9, X(6) + 13, gv + h * 1.6); c.lineTo(X(6) + 13, gv - 5); c.closePath(); c.fillStyle = '#0b3f47'; c.fill(); c.fillStyle = '#efb32a'; c.fillRect(X(-5) - 13, gv, X(6) - X(-5) + 26, 4); // tekne, ambar kapağı
  for (const k of L) for (let i = -k.yari; i <= k.yari; i++) { const r = rowNo(i), bu = sec.row === r && sec.tier === k.tier, uz = ust && ust.row === r && ust.tier === k.tier; c.globalAlpha = bu ? 1 : 0.8; kutu(c, X(i) + 1, Yk(k.tier) + 1, w - 2, h - 2, bu ? '#cf3a21' : karma(sec.ana, r, k.tier), { oluk: 0 }); c.globalAlpha = 1; if (bu || uz) { c.strokeStyle = bu ? '#fff' : yz; c.lineWidth = 2.5; c.strokeRect(X(i) + 2.2, Yk(k.tier) + 2.2, w - 4.4, h - 4.4); } }
  const ustKat = Math.max(...L.map((k) => k.tier)), genis = Math.max(...L.map((k) => k.yari)), ty = Yk(ustKat) - 13;
  for (let i = -genis; i <= genis; i++) { const r = rowNo(i), bu = sec.row === r; if (gizli && r !== 0) continue; if (bu && !gizli) { const q = Math.min(28, w); c.fillStyle = '#cf3a21'; c.fillRect(X(i) + w / 2 - q / 2, ty - 11, q, 21); } yaz(c, iki(r), X(i) + w / 2, ty, { boy: w < 24 ? 12.5 : 14, kalin: bu ? 750 : 600, hiza: 'center', renk: bu && !gizli ? '#fff' : yz }); }
  for (const k of L) { const bu = sec.tier === k.tier, x = X(6) + 36, y = Yk(k.tier) + h / 2; if (gizli && k.tier !== 82 && k.tier !== Math.min(...L.map((q) => q.tier))) continue; if (bu && !gizli) { const q = Math.min(21, h + 1); c.fillStyle = '#cf3a21'; c.fillRect(x - 14, y - q / 2, 28, q); } yaz(c, iki(k.tier), x, y, { boy: h < 19 ? 12.5 : 14, kalin: bu ? 750 : 600, hiza: 'center', renk: bu && !gizli ? '#fff' : yz }); }
  yaz(c, 'iskele', X(-5) - 13, b - 14, { boy: 13.5 }); yaz(c, 'sancak', X(6) + 13, b - 14, { boy: 13.5, hiza: 'right' }); yaz(c, 'kıçtan başa bakış', X(0) + w / 2, b - 14, { boy: 13.5, kalin: 500, hiza: 'center' });
});
const ciz = () => { yanCiz(); kesCiz(); };
/** Dar ekranda gemi yana kayar: seçilen bay görünür kalsın */
function yanaKay() { const Z = Y.parentElement; if (Z.scrollWidth <= Z.clientWidth + 2) return; const s = Y.clientWidth / (BOY + 0.5), x = s * 0.25 + (bayX(sec.ana) + EN / 2) * s; Z.scrollTo({ left: x - Z.clientWidth / 2, behavior: 'smooth' }); }

/* ---------- seçmek ---------- */
const nokta = (T, e) => { const k = T.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
function yanBul(e) { const [x] = nokta(Y, e), { X, s } = yanOlcu; for (const ana of BAYLAR) { const a = X(bayX(ana)) - (ARA * s) / 2; if (x >= a && x < a + (1 + ARA) * s) return { ana, yarim: x > a + ((1 + ARA) * s) / 2 ? -1 : 1 }; } return null; }
function kesBul(e) { const [x, y] = nokta(K, e), { X, Yk, w, h } = kesOlcu; for (const k of kesit(sec.ana)) if (y >= Yk(k.tier) && y < Yk(k.tier) + h) { const i = Math.round((x - X(0) - w / 2) / w); if (Math.abs(i) <= k.yari) return { row: rowNo(i), tier: k.tier }; } return null; }
function goster(yazdir = true) { HATA.textContent = ''; if (yazdir) G.value = kodYaz(sec.bay, sec.row, sec.tier); $(`input[name=boy][value="${sec.yarim ? 20 : 40}"]`).checked = true; bilgi(); ciz(); yanaKay(); }
function bilgi() { const A = anlat(sec); BILGI.innerHTML = [['bay', 'Bay'], ['row', 'Row (sıra)'], ['tier', 'Tier (kat)']].map(([k, ad], i) => `<div><dt><b>${iki(sec[k])}</b> ${ad}</dt><dd>${A[i]}</dd></div>`).join(''); }
/** Yeni bayda aynı sıra ve kat yoksa en yakını alınır */
function yakin(ana, row, tier) { const L = kesit(ana), k = L.reduce((a, x) => (Math.abs(x.tier - tier) < Math.abs(a.tier - tier) ? x : a)), i = Math.max(-k.yari, Math.min(k.yari, rowYer(row))); return { row: rowNo(i), tier: k.tier }; }
Y.addEventListener('click', (e) => {
  const q = yanBul(e); if (!q) return; if (oyun) { if (oyun.tur !== 'bul' || oyun.bitti) return; oyun.bay = true; const y20 = oyun.dogru.yarim !== 0; sec = { ana: q.ana, yarim: y20 ? q.yarim : 0, bay: q.ana + (y20 ? q.yarim : 0), row: null, tier: null }; SORU.querySelector('[data-adim]').textContent = 'Şimdi kesitte yerini seçin.'; ciz(); K.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  const y = boy20() ? q.yarim : 0; sec = { tamam: true, ana: q.ana, yarim: y, bay: q.ana + y, ...yakin(q.ana, sec.row ?? 0, sec.tier ?? 82) }; goster();
});
K.addEventListener('click', (e) => {
  const q = kesBul(e); if (!q) return; if (!oyun) { Object.assign(sec, q); goster(); return; } if (oyun.tur !== 'bul' || oyun.bitti) return;
  if (!oyun.bay) { SORU.querySelector('[data-adim]').textContent = 'Önce yukarıdaki gemide bayını seçin.'; Y.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; } Object.assign(sec, q); sonuc();
});
for (const [T, bul] of [[Y, yanBul], [K, kesBul]]) { T.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || (T === K && !sec)) return; const q = bul(e), yeni = T === Y ? q?.ana ?? null : q; T.style.cursor = q && (!oyun || (oyun.tur === 'bul' && !oyun.bitti)) ? 'pointer' : ''; if (JSON.stringify(yeni) !== JSON.stringify(ust)) { ust = yeni; T === Y ? yanCiz() : kesCiz(); } }); T.addEventListener('pointerleave', () => { ust = null; ciz(); }); }
G.addEventListener('input', () => {
  const d = G.value.replace(/\D/g, '').slice(0, 6), b = d.replace(/(\d\d)(?=\d)/g, '$1 '); if (G.selectionStart === G.value.length && G.value !== b) G.value = b; if (oyun) return;
  const r = coz(d); if (r.eksik) { HATA.textContent = ''; G.removeAttribute('aria-invalid'); return; } G.toggleAttribute('aria-invalid', !r.tamam); if (r.tamam) { sec = r; goster(false); } else HATA.textContent = r.hata[1];
});
G.addEventListener('keydown', (e) => { if (e.key === 'Enter' && oyun?.tur === 'yaz' && !oyun.bitti) { e.preventDefault(); sonuc(); } });
for (const r of document.querySelectorAll('input[name=boy]')) r.addEventListener('change', () => { if (oyun) return; const y = boy20() ? -1 : 0; sec = { ...sec, yarim: y, bay: sec.ana + y }; goster(); });

/* ---------- alıştırma ---------- */
const SAYI = 5;
$('[data-basla]').addEventListener('click', () => { oyun = { no: 0, puan: 0 }; document.querySelector('#gy').classList.add('oyunda'); soru(); $('#gy').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
function soru() {
  const d = rastgele(); Object.assign(oyun, { no: oyun.no + 1, dogru: d, tur: oyun.no % 2 ? 'bul' : 'yaz', bitti: false, bay: false }); HATA.textContent = ''; BILGI.innerHTML = ''; G.value = ''; G.removeAttribute('aria-invalid');
  const yaziMi = oyun.tur === 'yaz'; sec = yaziMi ? { ...d } : { ana: BAYLAR[6], bay: BAYLAR[6], yarim: 0, row: null, tier: null }; GIR.classList.toggle('gizle', !yaziMi); SORU.hidden = false;
  SORU.innerHTML = `<p class="gy-no">Soru ${oyun.no} / ${SAYI}</p><p class="gy-metin">${yaziMi ? `Kırmızı ${d.yarim ? '20’lik' : '40’lık'} konteynerin yer numarası ne?` : `<b>${kodYaz(d.bay, d.row, d.tier)}</b> nerede?`}</p><p data-adim>${yaziMi ? 'Altı haneyi aşağıya yazın.' : 'Önce gemide bayını seçin.'}</p><div class="gy-dugme"><button type="button" class="dugme cizgi" data-cik>Alıştırmadan çık</button></div>`; DEN.hidden = !yaziMi; ciz(); if (yaziMi) yanaKay(); if (yaziMi && matchMedia('(hover: hover)').matches) G.focus({ preventScroll: true });
}
function sonuc() {
  const d = oyun.dogru; let v; if (oyun.tur === 'yaz') { const s = G.value.replace(/\D/g, ''); if (s.length < 6) { SORU.querySelector('[data-adim]').textContent = 'Altı hane yazın.'; G.focus(); return; } v = { bay: +s.slice(0, 2), row: +s.slice(2, 4), tier: +s.slice(4) }; } else v = sec;
  const Y3 = [['bay', 'Bay'], ['row', 'Row'], ['tier', 'Tier']].filter(([k]) => v[k] !== d[k]), tam = !Y3.length; oyun.bitti = true; DEN.hidden = true; if (tam) oyun.puan++;
  const A = anlat(d), son = oyun.no >= SAYI; sec = { ...d }; BILGI.innerHTML = [['bay', 'Bay'], ['row', 'Row (sıra)'], ['tier', 'Tier (kat)']].map(([k, ad], i) => `<div class="${v[k] === d[k] ? 'dogru' : 'yanlis'}"><dt><b>${iki(d[k])}</b> ${ad}${v[k] === d[k] ? '' : `, siz ${iki(v[k])} dediniz`}</dt><dd>${A[i]}</dd></div>`).join('');
  SORU.innerHTML = `<p class="gy-no">Soru ${oyun.no} / ${SAYI}</p><p class="gy-metin">${tam ? 'Doğru' : 'Olmadı'}: <b>${kodYaz(d.bay, d.row, d.tier)}</b></p><p>${tam ? 'Üç numara da yerinde.' : `${Y3.map(([, a], i) => (i ? a.toLocaleLowerCase('tr') : a)).join(', ').replace(/, ([^,]*)$/, ' ve $1')} yanlış. Açıklaması aşağıda.`}${son ? ` ${SAYI} soruda ${oyun.puan} doğru.` : ''}</p><div class="gy-dugme"><button type="button" class="dugme kirmizi" data-sonraki>${son ? 'Yeni beş soru' : 'Sıradaki soru'}</button><button type="button" class="dugme cizgi" data-cik>Alıştırmadan çık</button></div>`;
  ciz(); yanaKay(); SORU.querySelector('[data-sonraki]').focus({ preventScroll: true });
}
DEN.addEventListener('click', sonuc);
SORU.addEventListener('click', (e) => { if (e.target.closest('[data-sonraki]')) { if (oyun.no >= SAYI) oyun = { no: 0, puan: 0 }; soru(); } else if (e.target.closest('[data-cik]')) { oyun = null; SORU.hidden = true; DEN.hidden = true; GIR.classList.remove('gizle'); $('#gy').classList.remove('oyunda'); sec = coz('34 02 86'); goster(); } });
goster();
