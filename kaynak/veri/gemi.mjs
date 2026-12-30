// Gemi haritasındaki yerler ve MarineTraffic adresleri. Yer eklemek için listeye bir satır yazmak yeter; dünya haritası resmi `node kaynak/dunya.mjs` ile yenilenir.
export const GRUPLAR = ['Karadeniz ve Boğazlar', 'Dünya geçitleri', 'Büyük limanlar'];
// [kısa ad, ad, grup, enlem, boylam, yakınlık, adının noktaya göre yeri (s: sol, g: sağ, u: üst, a: alt), anlatım]
export const YERLER = [
  ['karadeniz', 'Karadeniz', 0, 43, 34.5, 6, 'g', 'Altı ülkenin kıyısı var. Buradan açık denize çıkan her gemi İstanbul ve Çanakkale boğazlarından geçer.'],
  ['samsun', 'Samsun Limanı', 0, 41.3, 36.38, 11, 'g', 'Ana sayfadaki fındık çuvalı gemiye burada biniyor. Limanın demir yolu bağlantısı da var.'],
  ['istanbul', 'İstanbul Boğazı', 0, 41.1, 29.05, 10, 'g', 'En dar yerinde iki yakanın arası 698 metredir. Girişlerde demirli duran gemilerin bir bölümü geçiş sırası bekler.'],
  ['canakkale', 'Çanakkale Boğazı', 0, 40.15, 26.4, 10, 'g', 'Marmara’yı Ege’ye bağlar. Karadeniz’den çıkan gemi, İstanbul’dan sonra buradan da geçmek zorundadır.'],
  ['suveys', 'Süveyş Kanalı', 1, 30.2, 32.5, 9, 's', 'Avrupa ile Asya arasındaki gemiyi Afrika’yı dolaşmaktan kurtarır. Uzunluğu 193 kilometredir, gemiler kafile hâlinde geçer.'],
  ['babulmendep', 'Babülmendep', 1, 12.6, 43.4, 8, 'g', 'Kızıldeniz’in güney kapısı. Süveyş ile Hint Okyanusu arasında gidip gelen her gemi buradan geçer.'],
  ['hurmuz', 'Hürmüz Boğazı', 1, 26.4, 56.5, 8, 'g', 'Basra Körfezi’nin tek çıkışı. Körfez limanlarında yüklenen petrol ve doğal gaz dünyaya bu boğazdan gider.'],
  ['malakka', 'Malakka ve Singapur', 1, 1.22, 103.8, 10, 'a', 'Hint Okyanusu ile Büyük Okyanus arasındaki kısa yol. Ucundaki Singapur bir aktarma limanıdır: kutuların çoğu bir gemiden inip ötekine biner.'],
  ['cebelitarik', 'Cebelitarık Boğazı', 1, 35.95, -5.5, 9, 's', 'Akdeniz’in Atlas Okyanusu’na açıldığı yer. En dar yerinde Avrupa ile Afrika arası 14 kilometre kadardır.'],
  ['panama', 'Panama Kanalı', 1, 9.1, -79.75, 9, 'a', 'Atlas Okyanusu’nu Büyük Okyanus’a bağlar. Gemiler havuzlarda 26 metre yükselip göle çıkar, öbür yanda yeniden iner.'],
  ['umit-burnu', 'Ümit Burnu', 1, -34.6, 18.8, 7, 's', 'Süveyş’i kullanamayan gemi Afrika’yı buradan dolaşır. Asya ile Avrupa arasındaki yol on gün kadar uzar.'],
  ['rotterdam', 'Rotterdam', 2, 51.95, 4.15, 10, 'u', 'Avrupa’nın en büyük limanı. Gemiden inen kutuların bir bölümü mavnayla Ren Nehri boyunca içerilere gider.'],
  ['sanghay', 'Şanghay', 2, 31.2, 122.2, 9, 'u', 'Dünyanın en çok konteyner elleçleyen limanı. Yangtze Nehri’nin ağzında nehir gemileriyle okyanus gemileri yan yanadır.'],
].map(([kisa, ad, grup, enlem, boylam, yakin, yon, metin]) => ({ kisa, ad, grup, enlem, boylam, yakin, yon, metin }));

/** Enlemin Mercator'daki yeri, derece; yukarısı eksi */
export const merkator = (e) => (-Math.log(Math.tan(Math.PI / 4 + (e * Math.PI) / 360)) * 180) / Math.PI;

export const KAYNAK = 'https://www.marinetraffic.com';
/** MarineTraffic'in başka sitelere konmak için sunduğu harita (marinetraffic.com/en/p/embed-map). Türkçe adresi (/tr/) boş geliyor */
export const gomme = (y, dar = false) => `${KAYNAK}/en/ais/embed/zoom:${y.yakin - (dar ? 1 : 0)}/centery:${y.enlem}/centerx:${y.boylam}/maptype:4/shownames:false/mmsi:0/shipid:0/fleet:/fleet_id:/vtypes:/showmenu:/remember:false`;
/** Aynı yer, MarineTraffic'in kendi sayfasında */
export const disAdres = (y) => `${KAYNAK}/en/ais/home/centerx:${y.boylam}/centery:${y.enlem}/zoom:${y.yakin}`;

/** Haritadaki renkler; adlar MarineTraffic'in kendi süzgecinden: [kimlik, renk, Türkçesi, İngilizcesi] */
export const RENKLER = [
  ['konteyner', '#fdb714', 'Konteyner gemisi', 'Container'],
  ['yuk', '#7fe57f', 'Kuru yük gemisi', 'Dry Cargo'],
  ['tanker', '#ee2f24', 'Tanker', 'Tanker'],
  ['roro', '#12777c', 'Ro-ro', 'RO-RO'],
  ['yolcu', '#2362ff', 'Yolcu gemisi', 'Passenger'],
  ['hizmet', '#2ae0e6', 'Römorkör ve hizmet teknesi', 'Service'],
  ['acik', '#27a6b1', 'Açık deniz hizmet gemisi', 'Offshore'],
  ['balik', '#f59076', 'Balıkçı teknesi', 'Fishing'],
  ['gezi', '#dd3be4', 'Yat ve gezi teknesi', 'Pleasure Craft'],
  ['belirsiz', '#c4c8cb', 'Türü bilinmiyor', 'Unspecified'],
];
