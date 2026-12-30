// Rota hesabının sayfada görünen adları ve katsayı takımları
/** Taşıma türleri: [ad, "… yolu" hâli, Samsung süzgeci]. Renkleri css/temel.css'te: --yol-deniz … */
export const TUR = { deniz: ['Deniz', 'Deniz yolu', 'mavi'], demir: ['Demir', 'Demir yolu', 'yesil'], kara: ['Kara', 'Kara yolu', 'kirmizi'], hava: ['Hava', 'Hava yolu', 'sari'] };
/** Satır içi stil: taşıma türünün rengi */
export const yolRenk = (t) => `--r:var(--yol-${t});--c:url(#r-${TUR[t][2]})`;
/** Haritada kapatılabilen geçitler: [kimlik, ad, "… kapansa" hâli, enlem, boylam] */
export const KAPANIR = [
  ['bogazlar', 'Türk Boğazları', 'Türk Boğazları', 41.12, 29.07], ['suveys', 'Süveyş Kanalı', 'Süveyş', 30.45, 32.35], ['babulmendep', 'Babülmendep', 'Babülmendep', 12.6, 43.35], ['hurmuz', 'Hürmüz Boğazı', 'Hürmüz', 26.5, 56.45],
  ['malakka', 'Malakka Boğazı', 'Malakka', 2.6, 101.3], ['cebelitarik', 'Cebelitarık Boğazı', 'Cebelitarık', 35.95, -5.6], ['panama', 'Panama Kanalı', 'Panama', 9.1, -79.75],
];
/** Yolun geçtiği yerlerin adları */
export const GECIT = { ...Object.fromEntries(KAPANIR.map(([k, a]) => [k, a])), umit: 'Ümit Burnu', horn: 'Macellan Boğazı', kuzey: 'Kuzey Deniz Rotası', kiel: 'Kiel Kanalı', mans: 'Manş Denizi', sunda: 'Sunda Boğazı' };
/** Ton-kilometre başına gram CO₂e (kuyudan tekerleğe). İki sayı: kısa ve uzun yol; sınırı denizde 3000, havada 1500 km */
export const TAKIM = {
  glec: { ad: 'GLEC 3.2 (2025)', kara: 101, demir: 18.4, deniz: [16, 7.2], hava: [1363, 788], feribot: 42.5 },
  aca: { ad: 'Avrupa Çevre Ajansı (AB, 2018)', kara: 137, demir: 24, deniz: 7, hava: 1036, feribot: 42.5 },
};
/** Sayfa açılınca gösterilen ve örnek olarak sunulan yollar: [nereden, nereye]; yer: ad_ülke_enlem_boylam_tür_kod */
export const ORNEK = [
  ['Samsun_TR_41.29_36.34_s_', 'Hamburg_DE_53.55_9.99_s_'],
  ['Şanghay_CN_31.22_121.46_s_', 'Rotterdam_NL_51.92_4.48_s_'],
  ['Mersin_TR_36.81_34.64_s_', 'New York_US_40.71_-74.01_s_'],
  ['Ankara_TR_39.92_32.85_s_', 'Almatı_KZ_43.25_76.95_s_'],
  ['İstanbul_TR_41.01_28.95_s_', 'Sidney_AU_-33.87_151.21_s_'],
];
