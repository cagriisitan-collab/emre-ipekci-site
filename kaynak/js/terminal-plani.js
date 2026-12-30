import { SISTEM, VINC, plan, rihtim } from './parca/terminal.js';
import { sayi } from './parca/metin.js';
import { oku } from './parca/ucret.js';
import { tuval, yaz } from './parca/tuval.js';
import { renk } from './parca/tema.js';

const $ = (s, k = document) => k.querySelector(s), F = $('#tp-form'), E = F.elements; const KAT = Object.fromEntries(Object.entries(SISTEM).map(([k, s]) => [k, Object.keys(s.kat).at(k === 'crs' ? 1 : -1)]));
let D = null, P = null, vincOnce = 'sts';
const ar = ([a, b]) => (a === b ? sayi(a) : `${sayi(a)}-${sayi(b)}`), ha = (x) => `${sayi(x, x < 10 && x % 1 ? 1 : 0)} hektar`, ORT = ([a, b]) => Math.round((a + b) / 2);
const RENK = ['#2d6a72', '#4f8d94', '#7fa9ad', '#97894f', '#56728f', '#8a6a55'], karma = (n) => RENK[(Math.imul(n + 7, 2654435761) >>> 11) % RENK.length];
function yap() {
  const vinc = F.querySelector('input[name=vinc]:checked').value; if (vinc !== vincOnce) { const [, a, z] = VINC[vinc]; E.hiz.min = a; E.hiz.max = z; E.hiz.value = Math.round((a + z) / 2); vincOnce = vinc; }
  D = { vinc, hareket: oku(E.hareket), adet: Math.max(1, Math.min(12, Math.round(oku(E.adet)) || 1)), hiz: +E.hiz.value, teu: oku(E.teu), sis: F.querySelector('input[name=sis]:checked').value }; $('[data-hiz]').textContent = D.hiz;
  const H = Object.fromEntries(Object.keys(SISTEM).map((k) => [k, plan(k, KAT[k], D)])), cok = Math.max(...Object.values(H).map((h) => h.hektar), 1e-9);
  for (const k of Object.keys(H)) { $(`[data-cubuk=${k}]`).style.setProperty('--p', `${((H[k].hektar / cok) * 100).toFixed(1)}%`); $(`[data-ozet=${k}]`).textContent = `${ha(H[k].hektar)}, ${KAT[k]} kat istif`; }
  const s = SISTEM[D.sis], K = Object.keys(s.kat); F.querySelector('.tp-kat').hidden = K.length < 2; $('[data-katlar]').innerHTML = K.map((n) => `<label class="sec"><input type="radio" name="kat" value="${n}"${n === KAT[D.sis] ? ' checked' : ''}><span>${n} kat</span></label>`).join('');
  P = H[D.sis]; const saat = rihtim(D);
  $('[data-sonuc]').innerHTML = [['Rıhtımda', saat < 48 ? `${sayi(saat, saat < 10 ? 1 : 0)} saat` : `${sayi(saat / 24, 1)} gün`, `${sayi(D.hareket)} hareket ÷ (${D.adet} vinç × saatte ${D.hiz})`], P.tasi ? ['Taşıma', ar(P.tasi), `${P.tasi[2]}; vinç başına ${ar(s.tasi)}`] : null, [P.tasi ? 'İstif' : 'Taşıma ve istif', ar(P.istif), `${P.istif[2]}; vinç başına ${ar(s.istif)}`], ['Saha', ha(P.hektar), `${sayi(D.teu)} TEU; hektara ${['rtg', 'agv', 'shc'].includes(D.sis) ? 'en az ' : ''}${sayi(P.yogun)} TEU`]].filter(Boolean).map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b><span>${c}</span></dd></div>`).join('');
  $('[data-yorum]').innerHTML = `<b>${s.ad}.</b> ${s.arti} ${s.eksi} <b>Nerede?</b> ${s.kime}.`; ciz();
}
/* Kuşbakışı plan, ölçekli: üstte deniz ve gemi, altında rıhtım ve istif sahası. Saha tuvalin enini dolduracak biçimde yayılır.
   Çizim, boy ile eni yer değiştirmiş eksenlerde yapılır: x denizden karaya, y rıhtım boyunca */
const ciz = tuval($('#tp-tuval'), (c, g, b) => {
  if (!P) return; const alan = P.hektar * 1e4, on = 112, ic = b - 34, a = alan / (g - 16), s = Math.min(3.2, (-on + Math.sqrt(on * on + 4 * a * ic)) / (2 * a)), RIH = (g - 16) / s, der = alan / RIH, y0 = 8, H = g - 16, X = (m) => m * s, yz = renk('--yazi'), sx = X(on), dw = X(der), GEMI = Math.min(300, RIH * 0.84), D2 = D.sis;
  c.save(); c.transform(0, 1, 1, 0, 0, 0);
  c.fillStyle = renk('--su'); c.fillRect(0, 0, X(62), g); c.fillStyle = renk('--sis-koyu'); c.fillRect(X(62), 0, X(on - 62) + dw + 8, g); c.fillStyle = yz; c.fillRect(X(62) - 2, 0, 3, g); // su, saha betonu, rıhtım kenarı
  const gb = X(GEMI), gy = y0 + (H - gb) * 0.42, gx = X(14), gg = X(42), uc = gb * 0.13; c.fillStyle = '#0b3f47'; c.beginPath(); c.moveTo(gx + gg / 2, gy); c.quadraticCurveTo(gx + gg, gy + uc * 0.45, gx + gg, gy + uc); c.lineTo(gx + gg, gy + gb); c.lineTo(gx, gy + gb); c.lineTo(gx, gy + uc); c.quadraticCurveTo(gx, gy + uc * 0.45, gx + gg / 2, gy); c.fill(); // gemi
  const by = (gb - uc * 1.1) / 17; for (let i = 0; i < 17; i++) { const yy = gy + uc * 0.95 + i * by; if (i === 13) { c.fillStyle = '#e9efef'; c.fillRect(gx + gg * 0.08, yy, gg * 0.84, by * 0.82); continue; } for (let k = 0; k < 9; k++) { c.fillStyle = karma(i * 11 + k); c.fillRect(gx + gg * 0.07 + (gg * 0.86 * k) / 9, yy, (gg * 0.86) / 9 - 0.7, by * 0.84); } }
  /* istif blokları: [yan yana sıra, aradaki yol m]. dik: rıhtıma koşut uzun bloklar */
  c.save(); c.beginPath(); c.rect(sx, y0, dw, H); c.clip(); c.fillStyle = renk('--zemin'); c.fillRect(sx, y0, dw, H); const dik = D2 === 'rtg' || D2 === 'crs', [n, yol] = { rtg: [6, 9], crs: [4, 14], sc: [1, 1.7], agv: [9, 6], shc: [9, 6] }[D2], en = 2.5 * n, kol = Math.max(1, Math.floor(((dik ? der : RIH) - 4) / (en + yol))), ad = (dik ? der : RIH) / kol, pay = (ad - en) / 2; let blok = 0; // bloklar sahaya eşit aralıkla yayılır
  if (dik) { const boy = 190, kac = Math.max(1, Math.round(RIH / boy)), bb = RIH / kac; for (let x = pay, u = 0; u < kol; u++, x += ad) for (let q = 0; q < kac; q++) { blok++; for (let k = 0; k < n; k++) for (let y = q * bb + 8; y < (q + 1) * bb - 18; y += 13) { if (x + k * 2.5 + 2.4 > der) continue; c.fillStyle = karma(blok * 31 + k * 7 + y); c.fillRect(sx + X(x + k * 2.5), y0 + X(y), Math.max(0.6, X(2.3)), Math.max(1, X(12.2))); } } }
  else for (let y = pay, u = 0; u < kol; u++, y += ad) { blok++; for (let k = 0; k < n; k++) for (let x = 6; x < der - 13; x += 13) { c.fillStyle = karma(blok * 31 + k * 7 + x); c.fillRect(sx + X(x), y0 + X(y + k * 2.5), Math.max(1, X(12.2)), Math.max(0.6, X(2.3))); } }
  c.restore();
  /* ekipman: istif araçları sahada, taşıyanlar rıhtımla saha arasında */
  const kes = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = '#10242b'; c.lineWidth = 1.3; c.strokeRect(x - w / 2, y - h / 2, w, h); }, dal = (i, m) => (i + 0.5) / m, ns = ORT(P.istif), nt = P.tasi ? ORT(P.tasi) : 0, tut = (v, a1, a2) => Math.max(a1, Math.min(a2, v));
  for (let i = 0; i < ns; i++) { const ox = 0.1 + 0.8 * ((i * 0.618 + 0.3) % 1), qy = y0 + H * dal(i, ns);
    if (D2 === 'rtg') { const k = i % kol; kes(sx + X(pay + k * ad + en / 2), qy, X(en + 6), Math.max(7, X(8)), '#efb32a'); }
    else if (D2 === 'agv' || D2 === 'shc') { const k = Math.floor(dal(i, ns) * kol); kes(sx + dw * tut(ox, 0.08, 0.92), y0 + X(pay + k * ad + en / 2), Math.max(7, X(8)), X(en + 5), '#efb32a'); }
    else kes(sx + dw * ox, qy, Math.max(8, X(8)), Math.max(12, X(12)), '#efb32a'); }
  for (let i = 0; i < nt; i++) kes(X(62 + 30 + (i % 2) * 12), y0 + H * dal(i, nt), Math.max(6, X(5)), Math.max(12, X(14)), D2 === 'agv' ? '#83bcc2' : '#fff');
  const [vx, vb] = D.vinc === 'sts' ? [8, 84] : [30, 52]; for (let i = 0; i < D.adet; i++) { const y = gy + uc + (gb - uc * 1.2) * dal(i, D.adet), h = Math.max(7, X(11)); c.fillStyle = '#cf3a21'; c.fillRect(X(vx), y - h / 2, X(vb), h * 0.28); c.fillRect(X(vx), y + h * 0.22, X(vb), h * 0.28); kes(X(77), y, X(17), h * 1.4, '#cf3a21'); }
  c.restore();
  yaz(c, `Saha ${sayi(Math.round(RIH))} × ${sayi(Math.round(der))} m, ${ha(P.hektar)}. ${g < 560 ? 'Çizim ölçekli.' : 'Çizim ölçeklidir, sahanın biçimi örnektir.'}`, 10, b - 12, { boy: g < 560 ? 13 : 14.5, kalin: 600, en: g - 20 });
});
F.addEventListener('input', (e) => { if (e.target.name === 'kat') KAT[D.sis] = e.target.value; yap(); if (e.target.name === 'kat') F.querySelector(`input[name=kat][value="${e.target.value}"]`).focus(); }); F.addEventListener('submit', (e) => e.preventDefault()); yap();
