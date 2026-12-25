// Görünüm bölümünde seçilebilen yazı tipleri. Hepsi açık lisanslıdır ve kendi sunucumuzdan gelir; lisansları varlik/lisans/yazi klasöründe.
// ad, tur, not: listede görünen; k: kalınlık aralığı; g: genişlik aralığı (varsa); b: başlıkta en iyi duran kalınlık
// yuz: [dosya, kalınlık, eğik mi]. Sayı dizisi yerine tek sayı verilirse o kalınlığın ayrı dosyası vardır.
const degisken = (d, egik = true) => (k, g) => [[`${d}.woff2`, k, false, g], ...(egik ? [[`${d}-i.woff2`, k, true, g]] : [])];
const tip = (ad, tur, not, d, { k, g, b = 700, egik = true, yuz, aile }) => ({ ad, tur, not, k, g, b, aile: aile || `yz-${d}`, yuz: yuz || degisken(d, egik)(k, g), ornek: `ornek/${d}.woff2` });

export const YAZILAR = {
  // düz
  archivo: tip('Archivo', 'duz', 'Sitenin özgün metin yazısı', 'archivo', { k: [400, 800], b: 750, aile: 'Metin', yuz: [['metin.woff2', [400, 800], false]] }),
  inter: tip('Inter', 'duz', 'Sade, ekranda çok net', 'inter', { k: [300, 900], b: 750 }),
  roboto: tip('Roboto', 'duz', 'Android telefonların yazısı', 'roboto', { k: [300, 900], g: [75, 100], b: 800 }),
  opensans: tip('Open Sans', 'duz', 'Açık ve ferah harfler', 'opensans', { k: [300, 800], g: [75, 100], b: 750 }),
  montserrat: tip('Montserrat', 'duz', 'Geniş, geometrik', 'montserrat', { k: [300, 900], b: 750 }),
  poppins: tip('Poppins', 'duz', 'Yuvarlak ve geometrik', 'poppins', { k: [400, 800], b: 600, yuz: [['poppins-400.woff2', 400, false], ['poppins-600.woff2', 600, false], ['poppins-800.woff2', 800, false], ['poppins-400i.woff2', 400, true], ['poppins-600i.woff2', 600, true]] }),
  nunito: tip('Nunito', 'duz', 'Uçları yuvarlak, sıcak', 'nunito', { k: [300, 900], b: 800 }),
  arimo: tip('Arimo', 'duz', 'Arial ile aynı ölçülerde', 'arimo', { k: [400, 700] }),
  // tırnaklı
  sourceserif4: tip('Source Serif 4', 'tirnakli', 'Akademik metin için', 'sourceserif4', { k: [300, 900] }),
  literata: tip('Literata', 'tirnakli', 'Uzun okumalar, kitap yazısı', 'literata', { k: [300, 900], b: 650 }),
  ebgaramond: tip('EB Garamond', 'tirnakli', 'Klasik kitap harfleri', 'ebgaramond', { k: [400, 800], b: 600 }),
  tinos: tip('Tinos', 'tirnakli', 'Times New Roman ile aynı ölçülerde', 'tinos', { k: [400, 700], yuz: [['tinos-400.woff2', 400, false], ['tinos-700.woff2', 700, false], ['tinos-400i.woff2', 400, true], ['tinos-700i.woff2', 700, true]] }),
  gelasio: tip('Gelasio', 'tirnakli', 'Georgia ile aynı ölçülerde', 'gelasio', { k: [400, 700], b: 650 }),
  bitter: tip('Bitter', 'tirnakli', 'Kalın tırnaklı, sağlam', 'bitter', { k: [300, 900] }),
  // başlıklık
  anybody: tip('Anybody', 'baslik', 'Sitenin özgün başlık yazısı', 'anybody', { k: [500, 900], g: [50, 150], b: 820, aile: 'Baslik', yuz: [['baslik.woff2', [500, 900], false, [50, 150]]] }),
  saira: tip('Saira', 'baslik', 'Konteyner ve makine yazısı gibi', 'saira', { k: [300, 900], g: [50, 125], b: 750, egik: false }),
  bricolage: tip('Bricolage Grotesque', 'baslik', 'Karakterli, çağdaş', 'bricolage', { k: [300, 800], g: [75, 100], b: 750, egik: false }),
  oswald: tip('Oswald', 'baslik', 'Dar ve uzun, afiş yazısı', 'oswald', { k: [300, 700], b: 600, egik: false }),
  bigshoulders: tip('Big Shoulders', 'baslik', 'Çok dar, tabela yazısı', 'bigshoulders', { k: [300, 900], b: 800, egik: false }),
  bodonimoda: tip('Bodoni Moda', 'baslik', 'İncesi kalını belirgin, dergi başlığı', 'bodonimoda', { k: [400, 900], b: 700 }),
  // el yazısı
  caveat: tip('Caveat', 'el', 'El yazısı', 'caveat', { k: [400, 700], egik: false }),
};
/** CSS font-family değeri */
export const aile = (k) => { const y = YAZILAR[k]; return `${y.aile}, ${YEDEK[y.tur]}`; };
export const TURLER = [['duz', 'Düz'], ['tirnakli', 'Tırnaklı'], ['baslik', 'Başlıklık'], ['el', 'El yazısı']];
/** Yazı gelene kadar ya da harfi eksikse kullanılacak yedekler */
export const YEDEK = { duz: 'Arial, sans-serif', tirnakli: 'Georgia, "Times New Roman", serif', baslik: '"Arial Black", Arial, sans-serif', el: 'cursive' };
