// Konteyner terminali: bir geminin rıhtımda kalacağı süre, vinç başına ekipman ve istif sahası.
// Değerler Emre İpekçi'nin "Konteyner Operasyonları" ders notundan (94-147. sayfalar).
/** Rıhtım vinçleri: [ad, saatteki hareket en az, en çok] */
export const VINC = { sts: ['Raylı sahil vinci (STS)', 25, 30], mhc: ['Mobil liman vinci (MHC)', 15, 20] };
/**
 * Saha sistemleri. tasi, istif: her sahil vincine düşen araç [en az, en çok, ad]; tasi yoksa taşıma ve istif aynı araçla yapılır.
 * kat: istif yüksekliği → hektara sığan TEU
 */
export const SISTEM = {
  crs: { ad: 'Çekici ve istif makinesi', kisa: 'CRS', tasi: [4, 5, 'terminal çekicisi'], istif: [3, 4, 'istif makinesi'], kat: { 3: 350, 4: 500, 5: 950 }, blok: [4, 14],
    arti: 'İlk yatırımı düşük, makinesi az arızalanır, kullanımı kolay öğrenilir.', eksi: 'Yavaştır, geniş saha ister. Kamyonlar saha içinde dolaşır, otomasyona uygun değildir.', kime: 'Trafiği az, küçük terminaller' },
  sc: { ad: 'Ayrık ayaklı taşıyıcı', kisa: 'SC', tasi: null, istif: [4, 5, 'ayrık ayaklı taşıyıcı'], kat: { 2: 500, 3: 750 }, blok: [1, 4],
    arti: 'Tek araç hem kaldırır, hem taşır, hem istifler; sahil vinci onu beklemez.', eksi: 'Bakımı ve enerjisi pahalıdır, operatörün kör noktası çoktur. İstifler arasında çok yol gerekir.', kime: 'Orta yoğunlukta, esneklik isteyen limanlar' },
  rtg: { ad: 'Çekici ve lastik tekerlekli istif vinci', kisa: 'RTG', tasi: [4, 5, 'terminal çekicisi'], istif: [2, 3, 'RTG'], kat: { 4: 1000 }, blok: [6, 9],
    arti: 'Sahayı sık kullanır; dünyada en yaygın düzenlerden biridir.', eksi: 'Vinç, çekici ve istif vinci birbirini bekler. Kamyonlar saha içinde trafik yapar.', kime: 'Yük trafiği yoğun terminaller' },
  agv: { ad: 'Sürücüsüz araç ve raylı istif vinci', kisa: 'AGV + RMG', tasi: [5, 6, 'sürücüsüz araç (AGV)'], istif: [2, 2, 'raylı istif vinci (RMG)'], kat: { 4: 1000 }, blok: [9, 8],
    arti: 'Tam otomasyona uygundur, iş gücü az, verim yüksektir.', eksi: 'Kurulumu çok pahalıdır, iyi yetişmiş ekip ister.', kime: 'Çok büyük, otomatik terminaller' },
  shc: { ad: 'Ayrık ayaklı besleyici ve raylı istif vinci', kisa: 'ShC + RMG', tasi: [2, 3, 'ayrık ayaklı besleyici (ShC)'], istif: [2, 2, 'raylı istif vinci (RMG)'], kat: { 4: 1000 }, blok: [9, 8],
    arti: 'Ekipmanlar birbirini beklemez; dışarıdan gelen kamyon sahaya girmez.', eksi: 'İlk yatırımı ve işletmesi pahalıdır.', kime: 'Aktarma yükü çok olan terminaller' },
};
/** girdi: {hareket, vinc: 'sts'|'mhc', adet, hiz, teu} → rıhtım süresi (saat) */
export const rihtim = ({ hareket, adet, hiz }) => hareket / Math.max(1e-9, adet * hiz);
/** Bir sistemin ekipmanı ve sahası */
export function plan(k, kat, { adet, teu }) { const s = SISTEM[k], y = s.kat[kat] ?? Object.values(s.kat)[0]; return { tasi: s.tasi && [s.tasi[0] * adet, s.tasi[1] * adet, s.tasi[2]], istif: [s.istif[0] * adet, s.istif[1] * adet, s.istif[2]], yogun: y, hektar: teu / y }; }
