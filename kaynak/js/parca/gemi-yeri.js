// Konteynerin gemideki yeri: bay, row, tier. Örnek gemi 13 adet 40'lık baydan kurulu; ölçüleri gerçek bir gemiye ait değildir.
// Kural, Emre İpekçi'nin "Konteyner Operasyonları" ders notundan (69-72. sayfalar).
export const BAYLAR = Array.from({ length: 13 }, (_, i) => 2 + i * 4); // 02, 06, 10 … 50: baştan kıça
/** Baya göre: güvertede kaç sıra, güvertede kaç kat, ambarda katların sıra sayısı (alttan üste) */
const SEKIL = [
  [5, 2, []], [7, 3, [0, 0, 1, 3]], [9, 4, [0, 1, 3, 5]], [11, 5, [1, 3, 5, 7]], [11, 6, [3, 5, 7, 9]], [11, 6, [5, 7, 9, 9]], [11, 6, [5, 7, 9, 9]], [11, 6, [5, 7, 9, 9]], [11, 6, [5, 7, 9, 9]], [11, 6, [5, 7, 9, 9]], [11, 6, [3, 7, 9, 9]], [11, 5, [1, 5, 7, 9]], [9, 4, [0, 1, 5, 7]],
];
export const KOPRU = 42; // yaşam mahalli ve köprü bu bayın arkasında
const iki = (n) => String(n).padStart(2, '0');
/** Ortadan yana kaçıncı: 0 orta, + sancak, - iskele ↔ row numarası */
export const rowNo = (k) => (k === 0 ? 0 : k > 0 ? 2 * k - 1 : -2 * k), rowYer = (r) => (r === 0 ? 0 : r % 2 ? (r + 1) / 2 : -r / 2);
/** 40'lık bayın sırası ve bölümü. 33 → {ana: 34, yarim: -1 (öndeki)}, 35 → {ana: 34, yarim: 1} */
export function bayCoz(b) { if (b % 2 === 0) return BAYLAR.includes(b) ? { ana: b, yarim: 0 } : null; for (const y of [-1, 1]) if (BAYLAR.includes(b - y)) return { ana: b - y, yarim: y }; return null; }
/** Bayın kesiti: [{tier, sira: yarı genişlik}] alttan üste */
export function kesit(ana) {
  const [en, kat, ambar] = SEKIL[BAYLAR.indexOf(ana)], L = []; ambar.forEach((n, i) => { if (n) L.push({ tier: 2 + i * 2, yari: (n - 1) / 2 }); }); for (let i = 0; i < kat; i++) L.push({ tier: 82 + i * 2, yari: (en - 1) / 2 }); return L;
}
export const varMi = (ana, row, tier) => { const k = kesit(ana).find((x) => x.tier === tier); return !!k && Math.abs(rowYer(row)) <= k.yari; };
/** Altı haneyi çözer. → {tamam, bay, row, tier, ana, yarim, hata: ['bay'|'row'|'tier', açıklama] | null} */
export function coz(s) {
  const d = String(s).replace(/\D/g, '').slice(0, 6); if (d.length < 6) return { eksik: 6 - d.length }; const [bay, row, tier] = [0, 2, 4].map((i) => +d.slice(i, i + 2)), b = bayCoz(bay);
  if (!b) return { bay, row, tier, hata: ['bay', `Bu gemide ${iki(bay)} numaralı bay yok. 40’lık yerler 02, 06, 10… diye dörder artar; her birinin önü ve arkası 20’lik yerdir: 01 ile 03, 05 ile 07.`] };
  if (tier % 2) return { bay, row, tier, ...b, hata: ['tier', `Kat numarası hep çifttir; ${iki(tier)} olmaz.`] };
  if (tier > 20 && tier < 80) return { bay, row, tier, ...b, hata: ['tier', 'Ambar katları 02’den, güverte katları 82’den başlar.'] };
  const K = kesit(b.ana), k = K.find((x) => x.tier === tier); if (!k) { const [a, z] = [Math.min(...K.map((x) => x.tier)), Math.max(...K.map((x) => x.tier))]; return { bay, row, tier, ...b, hata: ['tier', `Bu bayda ${iki(tier)} katı yok; en alttaki ${iki(a)}, en üstteki ${iki(z)}.`] }; }
  if (Math.abs(rowYer(row)) > k.yari) return { bay, row, tier, ...b, hata: ['row', `Bu katta ${iki(row)} sırası yok; en dıştaki sıralar ${iki(rowNo(-k.yari))} ve ${iki(rowNo(k.yari))}.`] };
  return { tamam: true, bay, row, tier, ...b, hata: null };
}
export const yaz = (bay, row, tier) => `${iki(bay)} ${iki(row)} ${iki(tier)}`;
/** Üç numaranın Türkçesi */
export function anlat({ bay, row, tier, ana, yarim }) {
  const n = BAYLAR.indexOf(ana) + 1, k = rowYer(row), kat = tier >= 82 ? (tier - 80) / 2 : tier / 2;
  return [
    yarim ? `20’lik yer: ${iki(ana)} numaralı 40’lık yerin ${yarim < 0 ? 'baş' : 'kıç'} tarafındaki yarısı. Tek sayılar 20’liktir.` : `40’lık yer, baştan ${n}. sırada. Çift sayılar 40’lıktır; aynı yere 20’lik konursa ${iki(bay - 1)} ve ${iki(bay + 1)} diye yazılır.`,
    k === 0 ? 'Tam ortadaki sıra.' : `Ortadan ${k > 0 ? 'sancağa (sağa)' : 'iskeleye (sola)'} doğru ${Math.abs(k)}. sıra. ${k > 0 ? 'Tek sayılar sancak' : 'Çift sayılar iskele'} tarafıdır.`,
    tier >= 82 ? `Güvertede ${kat}. kat. 80’den büyük numaralar güvertededir.` : `Ambarda, alttan ${kat}. kat. Numara 80’den küçükse konteyner güvertenin altındadır.`,
  ];
}
/** Rastgele dolu bir yer; onceki ile aynı olmasın */
export function rastgele(rnd = Math.random) { const ana = BAYLAR[Math.floor(rnd() * BAYLAR.length)], K = kesit(ana), k = K[Math.floor(rnd() * K.length)], r = rowNo(Math.floor(rnd() * (2 * k.yari + 1)) - k.yari), y = [0, 0, -1, 1][Math.floor(rnd() * 4)]; return { bay: ana + y, row: r, tier: k.tier, ana, yarim: y }; }
