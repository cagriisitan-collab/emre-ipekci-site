// Araçlar bölümündeki küçük kutuların resimleri: node kaynak/arac-resimleri.mjs → varlik/gorsel/arac-*.svg
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { kesit } from './js/parca/gemi-yeri.js';

const KOK = fileURLToPath(new URL('../varlik/gorsel/', import.meta.url)), G = 320, B = 150, PET = '#0b3f47', KIR = '#cf3a21', SARI = '#efb32a';
const RENK = ['#2d6a72', '#4f8d94', '#7fa9ad', '#97894f', '#56728f', '#8a6a55'], karma = (n) => RENK[(Math.imul(n + 7, 2654435761) >>> 11) % RENK.length], y = (n) => +n.toFixed(2);
const d = (x, u, g, b, r, ek = '') => `<rect x="${y(x)}" y="${y(u)}" width="${y(g)}" height="${y(b)}" fill="${r}"${ek}/>`, yaz = (ad, ic) => writeFileSync(`${KOK}arac-${ad}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${G} ${B}">${ic}</svg>\n`);
const oluk = (x, u, g, b, adim = 7) => Array.from({ length: Math.floor(g / adim) }, (_, i) => d(x + i * adim + adim * 0.45, u + 2, 1.8, b - 4, 'rgba(0,0,0,.2)')).join('');

/* parsiyel: konteyneri paylaşan yükler, sonuncusunun üstü kullanılamıyor */
{ const x = 34, u = 34, h = 76; let s = d(x, u, 252, h, 'rgba(131,188,194,.28)'), p = x; for (const [g, r, dolu] of [[52, '#1f63a8', 1], [34, '#2f7d52', 1], [70, '#b93a78', 1], [46, '#17808a', 0.62]]) { if (dolu < 1) s += `<clipPath id="k"><path d="M${p} ${u}h${g}v${h}h-${g}z"/></clipPath><g clip-path="url(#k)" stroke="${r}" stroke-width="3" opacity=".6">${Array.from({ length: 14 }, (_, i) => `<path d="M${p - 40 + i * 9} ${u + 34}l34-34"/>`).join('')}</g>`; s += d(p, u + h * (1 - dolu), g - 2, h * dolu, r); p += g; }
  yaz('parsiyel', `${s}${d(x - 5, u - 6, 262, 6, PET)}${d(x - 5, u + h, 262, 8, PET)}${d(x - 5, u, 6, h, PET)}${d(x + 251, u, 6, h, PET)}`); }
/* liman masrafları: günler ilerledikçe ücret işler */
{ let s = d(36, 24, 118, 52, KIR) + oluk(36, 24, 118, 52, 8) + d(36, 24, 118, 3.5, 'rgba(0,0,0,.25)') + d(36, 72.5, 118, 3.5, 'rgba(0,0,0,.25)'); s += d(172, 24, 112, 52, '#fff', ' stroke="#10242b" stroke-width="2.5"'); [[0, 62], [1, 44], [2, 74]].forEach(([i, g]) => { s += d(182, 34 + i * 12, g, 4.5, '#40565e') + d(264, 34 + i * 12, 12, 4.5, '#10242b'); }); for (let i = 0; i < 12; i++) s += i < 6 ? d(36 + i * 20.8, 92, 18.6, 34, '#83bcc2') : d(36 + i * 20.8, 92, 18.6, 34, KIR) + oluk(36 + i * 20.8, 92, 18.6, 34, 6.2); yaz('liman', s); }
/* gemideki yer: kesit, biri seçili */
{ const w = 17, h = 11.5, cx = G / 2, gv = 86, L = kesit(26); let s = `<path d="M${cx - 104} ${gv - 1}v14q4 40 58 41h92q54-1 58-41v-14z" fill="${PET}"/>${d(cx - 104, gv, 208, 2.6, SARI)}`; for (const k of L) for (let i = -k.yari; i <= k.yari; i++) { const u = k.tier >= 80 ? gv - ((k.tier - 80) / 2) * h : gv + 5 + (4 - k.tier / 2) * h, sec = i === -2 && k.tier === 88; s += d(cx + i * w - w / 2 + 0.7, u + 0.7, w - 1.4, h - 1.4, sec ? KIR : karma(k.tier * 17 + i * 5), sec ? ' stroke="#fff" stroke-width="1.6"' : ''); } yaz('gemide', s); }
/* terminal: kuşbakışı */
{ let s = `<path d="M46 27q14-16 40-16h196v32H86Q60 43 46 27z" fill="${PET}"/>`; for (let i = 0; i < 13; i++) for (let k = 0; k < 4; k++) s += d(88 + i * 14.6, 14.5 + k * 6.5, 12.8, 5.6, i === 10 ? '#e9efef' : karma(i * 7 + k)); s += d(16, 50, 288, 2.6, '#10242b'); for (let q = 0; q < 3; q++) for (let i = 0; i < 20; i++) for (let k = 0; k < 3; k++) s += d(18 + i * 14.3 + (i > 9 ? 1.5 : -1.5), 84 + q * 21 + k * 5, 12.8, 4.2, karma(q * 60 + i * 3 + k)); for (const x of [120, 196, 262]) s += d(x, 4, 3.6, 62, KIR) + d(x + 8, 4, 3.6, 62, KIR) + d(x - 3, 54, 18, 11, KIR, ' stroke="#10242b" stroke-width="1.4"'); for (const [x, u] of [[70, 81], [226, 102], [150, 123]]) s += d(x, u, 9, 19, SARI, ' stroke="#10242b" stroke-width="1.4"'); for (const x of [36, 84, 158, 232, 288]) s += d(x, 71, 15, 6, '#fff', ' stroke="#10242b" stroke-width="1.4"'); yaz('terminal', s); }
console.log('arac-parsiyel, arac-liman, arac-gemide, arac-terminal yazıldı');
