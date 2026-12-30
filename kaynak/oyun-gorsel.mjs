// Lojistik oyununun küçük resimleri: konuşan kişiler, tehlike etiketleri, koli işaretleri → varlik/gorsel/oyun/*.svg
// Dosya olarak durmalarının nedeni: Samsung İnternet koyu modda sayfadaki çizimin rengini değiştirir, resim dosyasına dokunmaz.
// Değiştirince elle çalıştırın: node kaynak/oyun-gorsel.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
const D = new URL('../varlik/gorsel/oyun/', import.meta.url); mkdirSync(D, { recursive: true });
const yaz = (ad, kutu, ic) => writeFileSync(new URL(`${ad}.svg`, D), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${kutu}">${ic}</svg>\n`);

/* ---------- kişiler: üç boyutlu sahnedekilerin yakın çekimi ---------- */
const kisi = ({ zemin, ust, ten = '#dfae84', sac = '#2b1d14', uzun, baslik = '', yaka = '', biyik, gozluk = '' }) => `<path fill="${zemin}" d="M0 0h64v64H0z"/>
${uzun ? `<path fill="${sac}" d="M15 24c0-12 7-18 17-18s17 6 17 18v20H15z"/>` : ''}
<path fill="${ust}" d="M5 64c0-13 9-18 27-18s27 5 27 18z"/><path fill="${ten}" d="M26 38h12v10l-6 4-6-4z"/><path fill="#000" fill-opacity=".14" d="M26 41h12v3l-6 4-6-4z"/>
<path fill="${ten}" d="M19 17h26v14c0 7-5 12-13 12s-13-5-13-12z"/><path fill="#000" fill-opacity=".08" d="M32 17h13v14c0 7-5 12-13 12z"/>
<path fill="${sac}" d="M18 25V15c0-7 6-10 14-10s14 3 14 10v10l-2.500-7H20.500z"/>
<path fill="#1c1a19" d="M24.500 26h3.600v4h-3.600zM35.900 26h3.600v4h-3.600z"/>${biyik ? `<path fill="${sac}" d="M25.500 34.200c2-1.700 11-1.700 13 0l1.500 2.600h-16z"/>` : `<path fill="none" stroke="#8d3f33" stroke-width="1.800" stroke-linecap="round" d="M27.500 35.500c2.500 2.300 6.500 2.300 9 0"/>`}${gozluk}${yaka}${baslik}`.replace(/(\.\d*?)0+(?=\D)/g, '$1');
const sapka = (r, b, r2 = '#10242b') => `<path fill="${r}" d="M12 14c0-8 9-11 20-11s20 3 20 11l-4 4H16z"/><path fill="${r2}" d="M16 17h32v4H16z"/><path fill="#10242b" d="M18 21h28l-3 4H21z"/>${b}`;
const KISI = {
  memur: { zemin: '#cfdfe1', ust: '#1d4f66', yaka: '<path fill="#fffdf6" d="m26 47 6 5 6-5 2 3-8 6-8-6z"/><path fill="#cf3a21" d="M30.200 52h3.600l1.400 12h-6.400z"/>', baslik: sapka('#17333c', '<path fill="#efb32a" d="M29.500 7h5v5l-2.500 2-2.500-2z"/>'), biyik: true },
  'memur-k': { zemin: '#cfdfe1', ust: '#1d4f66', uzun: true, sac: '#3a2417', yaka: '<path fill="#fffdf6" d="m26 47 6 5 6-5 2 3-8 6-8-6z"/><path fill="#cf3a21" d="M30.200 52h3.600l1.400 12h-6.400z"/>', baslik: sapka('#17333c', '<path fill="#efb32a" d="M29.500 7h5v5l-2.500 2-2.500-2z"/>') },
  kaptan: { zemin: '#c5dcea', ust: '#10242b', yaka: '<path fill="#fffdf6" d="m26 47 6 6 6-6 2 3-8 8-8-8z"/><path fill="#efb32a" d="M8 55h8v2H8zM8 58.500h8v2H8zM48 55h8v2h-8zM48 58.500h8v2h-8z"/>', baslik: sapka('#fffdf6', '<circle cx="32" cy="10" r="3.200" fill="#efb32a"/>'), sac: '#8f8a82', biyik: true },
  sofor: { zemin: '#dfe6cf', ust: '#2f7d52', yaka: '<path fill="#256543" d="m25 47 7 7 7-7 3 3-10 9-10-9z"/>', baslik: '<path fill="#10242b" d="M17 16c0-8 6-12 15-12s15 4 15 12z"/><path fill="#cf3a21" d="M17 14.500h30V17H17z"/><path fill="#10242b" d="M17 17h30l4 3.500H17z"/>', sac: '#1f1712' },
  makinist: { zemin: '#d5dfd3', ust: '#2f5d86', yaka: '<path fill="#24486a" d="m25 47 7 7 7-7 3 3-10 9-10-9z"/>', baslik: '<path fill="#2f5d86" d="M16 17V8c4-3 10-4 16-4s12 1 16 4v9z"/><path fill="#24486a" d="M16 14h32v4H16z"/><path fill="#10242b" d="M18 18h28l-3 3.500H21z"/>', sac: '#6d5a48', biyik: true },
  acente: { zemin: '#e6dccb', ust: '#14606b', uzun: true, sac: '#1f1712', yaka: '<path fill="#fffdf6" d="m25 47 7 8 7-8 3 2-10 13-10-13z"/>', baslik: '<path fill="none" stroke="#10242b" stroke-width="2.600" d="M16 27V19C16 9 23 5 32 5s16 4 16 14v8"/><path fill="#10242b" d="M13.500 24h5v9h-5zM45.500 24h5v9h-5z"/><path fill="none" stroke="#10242b" stroke-width="1.800" d="M47.500 32c0 5-5 7-10 7"/>' },
  musteri: { zemin: '#ead9e4', ust: '#7a3f87', uzun: true, sac: '#8a5a2b', yaka: '<path fill="#fffdf6" d="m26 47 6 7 6-7 3 2-9 12-9-12z"/>' },
  depocu: { zemin: '#efe0c2', ust: '#e0762f', yaka: '<path fill="#d9e84a" d="M18 49.500 14 64h5l3.500-15.500zM46 49.500 50 64h-5l-3.500-15.500z"/>', baslik: '<path fill="#efb32a" d="M15 18C15 8 22 3 32 3s17 5 17 15z"/><path fill="#d99a16" d="M12 17h40v4H12z"/><path fill="#fff" fill-opacity=".35" d="M29 3.500h6V17h-6z"/>', sac: '#3b2a1c', biyik: true },
};
for (const [ad, k] of Object.entries(KISI)) yaz(ad, '64 64', kisi(k));

/* ---------- tehlike etiketleri ---------- */
const alev = 'M50 20c2 9 13 13 13 25 0 8-6 13-13 13s-13-5-13-13c0-5 3-8 5-12 1 4 3 5 5 6 1-7-1-12 3-19z';
const baklava = (ust, alt, y1, y2, no, simge) => `<path fill="#fffdf6" d="M50 0l50 50-50 50L0 50z"/><path fill="${ust}" d="M50 4l46 46H4z"/><path fill="${alt}" d="M4 50h92L50 96z"/><path fill="none" stroke="${y1}" stroke-width="1.600" d="M8.500 50 50 8.500 91.500 50"/><path fill="none" stroke="${y2}" stroke-width="1.600" d="M8.500 50 50 91.500 91.500 50"/>${simge}<text x="50" y="${no.length > 1 ? 80 : 86}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${no.length > 1 ? 14 : 20}" fill="${y2}">${no}</text>`;
yaz('sinif-3', '100 100', baklava('#cf2f1d', '#cf2f1d', '#fff', '#fff', '3', `<path fill="#fff" d="${alev}"/><path fill="#fff" d="M36 61h28v3H36z"/>`));
yaz('sinif-8', '100 100', baklava('#fffdf6', '#15181a', '#15181a', '#fff', '8', '<path fill="none" stroke="#15181a" stroke-width="3" stroke-linejoin="round" d="m31 24 8 5-3 5M69 24l-8 5 3 5"/><path fill="#15181a" d="M37 36h3v7h-3zM60 36h3v7h-3zM26 46h22v3H26zM54 45c4-4 14-3 18 0l3 1v3H54z"/>') + '<path fill="none" stroke="#15181a" stroke-width="1.600" d="M50 1 99 50 50 99 1 50z"/>');
yaz('sinif-2.2', '100 100', baklava('#2f8f4e', '#2f8f4e', '#fff', '#fff', '2.2', '<g fill="#fff" transform="rotate(38 50 40)"><rect x="43" y="24" width="14" height="36" rx="5"/><path d="M46.500 17h7v6h-7z"/></g>'));

/* ---------- koli işaretleri (ISO 780) ---------- */
const isaret = (ic) => `<path fill="#d9b27c" d="M0 0h100v100H0z"/><path fill="#c79f68" d="M0 46h100v8H0z" fill-opacity=".35"/><path fill="none" stroke="#1c1a19" stroke-width="4" d="M10 10h80v80H10z"/><g fill="#1c1a19">${ic}</g>`;
yaz('yukari', '100 100', isaret('<path d="M34 22 48 42H39v28H29V42H20zM66 22 80 42H71v28H61V42H52zM20 76h60v5H20z"/>'));
yaz('semsiye', '100 100', isaret('<path d="M50 28c17 0 29 11 30 27-4-4-9-4-12 0-4-4-9-5-14-2v21c0 10-14 10-14 0h5c0 4 4 4 4 0V53c-6-3-12-2-17 2-3-4-8-4-12 0 1-16 13-27 30-27zM30 16h3l-3 8h-3zM50 14h3l-3 8h-3zM70 16h3l-3 8h-3z"/>'));
yaz('istif', '100 100', isaret('<path d="M24 74h52v6H24zM30 54h40v16H30zM30 34h40v16H30z" fill-opacity=".85"/><path d="M47 18h6v9h7L50 34 40 27h7z"/>'));
yaz('kadeh', '100 100', isaret('<path d="M34 20h32c2 17-2 29-13 32v20h10v8H37v-8h10V52C36 49 32 37 34 20z"/><path fill="#d9b27c" d="m52 20-5 10 6 6-6 10 3-10-6-6 4-10z"/>'));
console.log('oyun resimleri yazıldı');
