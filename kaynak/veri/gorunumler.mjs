// Görünüm bölümündeki hazır görünümler. Her biri bir başlangıçtır; seçildikten sonra bütün ayrıntıları değiştirilebilir.
export const HAZIR = [
  { ad: 'Konteyner', not: 'Sitenin özgün görünümü', g: {} },
  { ad: 'Liman', not: 'Lacivert ve şamandıra turuncusu', g: {
    kose: 4, baslik: { yazi: 'saira', kalin: 750, en: 104, aralik: -1 }, metin: { yazi: 'opensans' }, marka: { en: 118 },
    renk: { baslik: ['#14315c', ''], bag: ['#0b5c8a', ''], ton: ['#dbe7f2', ''] }, alan: { petrol: ['#14315c', ''], kirmizi: ['#c8420e', ''], sari: ['#a9d4ea', ''], alt: ['#0c1e3a', ''] },
    kutu: { haberler: '#0c1e3a', yazilar: '#14315c', araclar: '#0f6a86', sozluk: '#c8420e', hakkimda: '#14315c', soru: '#0f6a86', incoterms: '#c8420e', numara: '#0f6a86', ucret: '#14315c', rota: '#0f6a86', parsiyel: '#c8420e', liman: '#0f6a86', gemide: '#14315c', terminal: '#c8420e' } } },
  { ad: 'Ova', not: 'Çarşamba Ovası: yeşil, buğday, toprak', g: {
    kose: 10, baslik: { yazi: 'bricolage', kalin: 750 }, metin: { yazi: 'nunito' }, dugme: { kose: 14 },
    renk: { baslik: ['#1d4a32', ''], bag: ['#2b6b45', ''], ton: ['#e3ebd6', ''] }, alan: { petrol: ['#1d4a32', ''], kirmizi: ['#a8432a', ''], sari: ['#ecc868', ''], alt: ['#123121', ''] },
    kutu: { haberler: '#123121', yazilar: '#1d4a32', araclar: '#4d6b1f', sozluk: '#a8432a', hakkimda: '#1d4a32', soru: '#4d6b1f', incoterms: '#a8432a', numara: '#4d6b1f', ucret: '#1d4a32', rota: '#4d6b1f', parsiyel: '#a8432a', liman: '#4d6b1f', gemide: '#1d4a32', terminal: '#a8432a' } } },
  { ad: 'Demiryolu', not: 'Antrasit ve işaret kırmızısı, dar büyük harfler', g: {
    kose: 0, baslik: { yazi: 'oswald', kalin: 600, buyuk: true, aralik: 1 }, ara: { buyuk: false }, metin: { yazi: 'roboto' }, marka: { boy: 118 }, menu: { buyuk: true, aralik: 3, boy: 94 },
    renk: { ton: ['#e6e8ea', ''], bag: ['#b01226', ''] }, alan: { petrol: ['#25292d', ''], kirmizi: ['#b01226', ''], sari: ['#ffc83d', ''], alt: ['#16191c', ''] },
    kutu: { haberler: '#25292d', yazilar: '#b01226', araclar: '#25292d', sozluk: '#4a5259', hakkimda: '#b01226', soru: '#4a5259', incoterms: '#b01226', numara: '#4a5259', ucret: '#25292d', rota: '#4a5259', parsiyel: '#4a5259', liman: '#25292d', gemide: '#b01226', terminal: '#b01226' } } },
  { ad: 'Kürsü', not: 'Akademik: tırnaklı yazı, çivit ve bordo', g: {
    kose: 2, baslik: { yazi: 'sourceserif4', kalin: 700, aralik: -1 }, metin: { yazi: 'sourceserif4', satir: 104 }, menu: { yazi: 'inter', boy: 94 }, dugme: { yazi: 'inter' },
    renk: { baslik: ['#2a2c5c', ''], bag: ['#7f1a3c', ''], ton: ['#e6e8f1', ''] }, alan: { petrol: ['#2a2c5c', ''], kirmizi: ['#7f1a3c', ''], sari: ['#c9d3ea', ''], alt: ['#191a3a', ''] },
    kutu: { haberler: '#191a3a', yazilar: '#2a2c5c', araclar: '#3f5a86', sozluk: '#7f1a3c', hakkimda: '#2a2c5c', soru: '#3f5a86', incoterms: '#7f1a3c', numara: '#3f5a86', ucret: '#2a2c5c', rota: '#3f5a86', parsiyel: '#7f1a3c', liman: '#3f5a86', gemide: '#2a2c5c', terminal: '#7f1a3c' } } },
  { ad: 'Gece vardiyası', not: 'Hep koyu; sodyum lambası ve stop ışığı', g: {
    mod: 'koyu', kose: 3, baslik: { yazi: 'bigshoulders', kalin: 800, buyuk: true, boy: 114, aralik: 1 }, ara: { buyuk: false }, metin: { yazi: 'inter' }, marka: { boy: 122 },
    renk: { zemin: ['', '#15181d'], ton: ['', '#1f242b'], yazi: ['', '#e9e6df'], baslik: ['', '#ffc370'], bag: ['', '#ffc370'] }, alan: { petrol: ['#2b323c', ''], kirmizi: ['#c93a32', ''], sari: ['#ffb14e', ''], alt: ['#0d0f12', ''] },
    kutu: { haberler: '#2b323c', yazilar: '#2b323c', araclar: '#8a5312', sozluk: '#c93a32', hakkimda: '#2b323c', soru: '#8a5312', incoterms: '#c93a32', numara: '#8a5312', ucret: '#2b323c', rota: '#8a5312', parsiyel: '#c93a32', liman: '#8a5312', gemide: '#2b323c', terminal: '#c93a32' } } },
];
