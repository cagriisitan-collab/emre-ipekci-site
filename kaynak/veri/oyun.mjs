// Lojistik oyununun verisi: yerler, taşıma yolları, araçlar, yükler, evrak, işler, yolda çıkan olaylar.
// Hangi belgenin gerektiği, hangi aracın uyduğu, masraf ve puan burada yazmaz; js/parca/oyun-kural.js hesaplar.
// Yolların uzunluğu, süresi ve salımı rota hesabından gelir: derle.mjs → veri/oyun-yol.gen.mjs

/** grup: ab gümrük birliği, sta serbest ticaret anlaşması (EUR.1), dis öteki ülkeler. e: "…’ya", d: "…’da". transit: AB dışında olup ortak transit sözleşmesine taraf; yok: haritada yol çıksa da kullanılmayan taşıma yolları ve nedeni */
export const YER = {
  samsun: { ad: 'Samsun', ulke: 'Türkiye', cc: 'TR', y: 41.29, x: 36.34, grup: 'tr', e: 'Samsun’a', d: 'Samsun’da' },
  hamburg: { ad: 'Hamburg', ulke: 'Almanya', cc: 'DE', y: 53.55, x: 9.99, grup: 'ab', e: 'Hamburg’a', d: 'Hamburg’da' },
  munih: { ad: 'Münih', ulke: 'Almanya', cc: 'DE', y: 48.14, x: 11.58, grup: 'ab', e: 'Münih’e', d: 'Münih’te' },
  stuttgart: { ad: 'Stuttgart', ulke: 'Almanya', cc: 'DE', y: 48.78, x: 9.18, grup: 'ab', e: 'Stuttgart’a', d: 'Stuttgart’ta' },
  hannover: { ad: 'Hannover', ulke: 'Almanya', cc: 'DE', y: 52.37, x: 9.73, grup: 'ab', e: 'Hannover’e', d: 'Hannover’de' },
  kostence: { ad: 'Köstence', ulke: 'Romanya', cc: 'RO', y: 44.18, x: 28.63, grup: 'ab', e: 'Köstence’ye', d: 'Köstence’de' },
  almati: { ad: 'Almatı', ulke: 'Kazakistan', cc: 'KZ', y: 43.25, x: 76.95, grup: 'dis', e: 'Almatı’ya', d: 'Almatı’da' },
  biskek: { ad: 'Bişkek', ulke: 'Kırgızistan', cc: 'KG', y: 42.87, x: 74.59, grup: 'dis', e: 'Bişkek’e', d: 'Bişkek’te' },
  yokohama: { ad: 'Yokohama', ulke: 'Japonya', cc: 'JP', y: 35.44, x: 139.64, grup: 'dis', e: 'Yokohama’ya', d: 'Yokohama’da' },
  sanghay: { ad: 'Şanghay', ulke: 'Çin', cc: 'CN', y: 31.22, x: 121.46, grup: 'dis', e: 'Şanghay’a', d: 'Şanghay’da' },
  // serbest işlerde çıkan yerler
  rotterdam: { ad: 'Rotterdam', ulke: 'Hollanda', cc: 'NL', y: 51.92, x: 4.48, grup: 'ab', e: 'Rotterdam’a', d: 'Rotterdam’da' },
  milano: { ad: 'Milano', ulke: 'İtalya', cc: 'IT', y: 45.46, x: 9.19, grup: 'ab', e: 'Milano’ya', d: 'Milano’da' },
  varsova: { ad: 'Varşova', ulke: 'Polonya', cc: 'PL', y: 52.23, x: 21.01, grup: 'ab', e: 'Varşova’ya', d: 'Varşova’da' },
  barselona: { ad: 'Barselona', ulke: 'İspanya', cc: 'ES', y: 41.39, x: 2.17, grup: 'ab', e: 'Barselona’ya', d: 'Barselona’da' },
  belgrad: { ad: 'Belgrad', ulke: 'Sırbistan', cc: 'RS', y: 44.79, x: 20.45, grup: 'sta', transit: true, e: 'Belgrad’a', d: 'Belgrad’da' },
  kazablanka: { ad: 'Kazablanka', ulke: 'Fas', cc: 'MA', y: 33.57, x: -7.59, grup: 'sta', e: 'Kazablanka’ya', d: 'Kazablanka’da', yok: { demir: 'Raylar İspanya’da biter, Fas’a tren geçmez.' } },
  iskenderiye: { ad: 'İskenderiye', ulke: 'Mısır', cc: 'EG', y: 31.2, x: 29.92, grup: 'sta', e: 'İskenderiye’ye', d: 'İskenderiye’de', yok: { demir: 'Mısır’a kadar kesintisiz ray yok.', kara: 'Mısır’a kara yoluyla gidecek bir taşımacı bulamadınız.' } },
  newyork: { ad: 'New York', ulke: 'ABD', cc: 'US', y: 40.71, x: -74.01, grup: 'dis', e: 'New York’a', d: 'New York’ta' },
};

/** Taşıma yolları. ile: "gemiyle gidiyor"; terminal: çıkışta aracın değiştiği yer */
export const MOD = {
  deniz: { ad: 'Deniz yolu', ile: 'gemiyle', arac: 'gemi', terminal: 'liman' },
  demir: { ad: 'Demir yolu', ile: 'trenle', arac: 'tren', terminal: 'yük garı' },
  kara: { ad: 'Kara yolu', ile: 'kara yoluyla', arac: 'tır', terminal: 'sınır kapısı' },
  hava: { ad: 'Hava yolu', ile: 'uçakla', arac: 'uçak', terminal: 'havalimanı' },
};

/** Taşıma birimleri. m3, kg: alabildiği; dara: kendi ağırlığı; pay: navlun çarpanı [deniz, demir] ya da kilometre ücreti (kara) */
export const ARAC = {
  dc20: { ad: '20’lik konteyner', kod: '22G1', m3: 33, kg: 28100, dara: 2250, pay: [1, 0.74], ne: 'Ağır, az yer tutan yük' },
  hc40: { ad: '40’lık yüksek konteyner', kod: '45G1', m3: 76, kg: 28600, dara: 3900, pay: [1.75, 1], ne: 'Hafif, çok yer tutan yük' },
  rf40: { ad: '40’lık soğutmalı konteyner', kod: '45R1', m3: 67, kg: 29000, dara: 4700, pay: [3.2, 2.2], ne: 'Donmuş ya da soğuk yük', soguk: true },
  ot40: { ad: '40’lık üstü açık konteyner', kod: '42U1', m3: 65, kg: 26500, dara: 4000, pay: [2.3, 1.5], ne: 'Vinçle üstten konan yük', ustten: true },
  fr40: { ad: '40’lık flat rack', kod: '42P1', kg: 39000, dara: 5400, pay: [2.7, 1.9], ne: 'Enine ya da boyuna taşan yük', acik: true },
  tk20: { ad: '20’lik tank konteyner', kod: '22T6', m3: 24, kg: 26000, dara: 3700, pay: [1.9, 1.4], ne: 'Dökme sıvı', tank: true },
  van: { ad: 'Panelvan', m3: 14, kg: 1250, pay: 0.62, ne: 'Küçük, acil parti' },
  kamyon: { ad: 'Kapalı kasa kamyon', m3: 40, kg: 6000, pay: 0.95, ne: 'Dorseyi doldurmayan yük' },
  tente: { ad: 'Tenteli dorse', m3: 90, kg: 24000, pay: 1.25, ne: 'Kolili ve paletli genel yük' },
  frigo: { ad: 'Frigorifik dorse', m3: 82, kg: 22000, pay: 1.65, ne: 'Donmuş ya da soğuk yük', soguk: true },
  lowbed: { ad: 'Lowbed', kg: 40000, pay: 3.1, ne: 'Yüksek ve geniş makine', acik: true },
  karton: { ad: 'Karton koli', ne: 'Hafif eşya' },
  sandik0: { ad: 'Damgasız ahşap sandık', ne: 'Yurt içi sevkiyat' },
  sandik15: { ad: 'ISPM 15 damgalı ahşap sandık', ne: 'Tek parça ağır eşya' },
  palet: { ad: 'Hava kargo paleti', ne: 'Çok sayıda koli, ağla bağlanır' },
  sogukuld: { ad: 'Soğutmalı hava konteyneri', ne: 'Donmuş ya da soğuk yük', soguk: true },
};
export const ARACLARI = { deniz: ['dc20', 'hc40', 'rf40', 'ot40', 'fr40', 'tk20'], demir: ['dc20', 'hc40', 'rf40', 'ot40', 'fr40', 'tk20'], kara: ['van', 'kamyon', 'tente', 'frigo', 'lowbed'], hava: ['karton', 'sandik0', 'sandik15', 'palet', 'sogukuld'] };

/** Yükler. tur: sanayi, tarim, hayvansal; gor: üç boyutlu görünüşü; tek: tek parçanın boyu, eni, yüksekliği (m) */
export const YUK = {
  findik: { ad: 'kavrulmuş iç fındık', kisa: 'Fındık', tur: 'tarim', kap: 700, birim: 'koli', kg: 17500, m3: 28, gor: 'koli', nem: true },
  tisort: { ad: 'pamuklu tişört', kisa: 'Tişört', tur: 'sanayi', kap: 600, birim: 'koli', kg: 8400, m3: 64, gor: 'koli' },
  disli: { ad: 'pres dişlisi, yedek parça', kisa: 'Yedek parça', tur: 'sanayi', kap: 1, birim: 'sandık', kg: 180, m3: 1.32, gor: 'sandik', tek: [1.2, 1, 1.1] },
  buzdolabi: { ad: 'buzdolabı', kisa: 'Buzdolabı', tur: 'sanayi', kap: 64, birim: 'koli', kg: 4800, m3: 63, gor: 'dolap', dik: true },
  boya: { ad: 'solvent bazlı boya', kisa: 'Boya', tur: 'sanayi', kap: 56, birim: 'varil', kg: 13440, m3: 21, gor: 'varil', un: 'UN 1263', sinif: '3' },
  fuar: { ad: 'fuar standı ve sergi makinesi', kisa: 'Fuar eşyası', tur: 'sanayi', kap: 9, birim: 'parça', kg: 1600, m3: 12, gor: 'fuar', gecici: true },
  somon: { ad: 'dondurulmuş Karadeniz somonu', kisa: 'Somon', tur: 'hayvansal', kap: 1000, birim: 'koli', kg: 22000, m3: 48, gor: 'balik', isi: -18 },
  pres: { ad: 'hidrolik pres', kisa: 'Pres makinesi', tur: 'sanayi', kap: 1, birim: 'parça', kg: 28000, m3: 76, gor: 'makine', tek: [6.2, 3.4, 3.6] },
  bisiklet: { ad: 'bisiklet parçası', kisa: 'Bisiklet parçası', tur: 'sanayi', kap: 820, birim: 'koli', kg: 11200, m3: 66, gor: 'koli' },
  // serbest işlerin yükleri
  cam: { ad: 'cam eşya', kisa: 'Cam eşya', tur: 'sanayi', kap: 540, birim: 'koli', kg: 9700, m3: 46, gor: 'koli', kirilir: true },
  mobilya: { ad: 'demonte mobilya', kisa: 'Mobilya', tur: 'sanayi', kap: 310, birim: 'koli', kg: 9300, m3: 62, gor: 'koli' },
  boru: { ad: 'bakır boru', kisa: 'Bakır boru', tur: 'sanayi', kap: 24, birim: 'sandık', kg: 19200, m3: 22, gor: 'sandik' },
  alabalik: { ad: 'dondurulmuş alabalık fileto', kisa: 'Alabalık', tur: 'hayvansal', kap: 900, birim: 'koli', kg: 18000, m3: 42, gor: 'balik', isi: -18 },
  corap: { ad: 'çorap', kisa: 'Çorap', tur: 'sanayi', kap: 210, birim: 'koli', kg: 2900, m3: 26, gor: 'koli' },
  cikolata: { ad: 'fındıklı çikolata', kisa: 'Çikolata', tur: 'islenmis', kap: 620, birim: 'koli', kg: 7400, m3: 27, gor: 'koli' },
  yedek: { ad: 'tıbbi cihaz yedek parçası', kisa: 'Cihaz parçası', tur: 'sanayi', kap: 1, birim: 'sandık', kg: 95, m3: 0.84, gor: 'sandik', tek: [1.1, 0.9, 0.85] },
};

/** Evrak: ad, İngilizcesi, kim düzenler, ne işe yarar */
export const EVRAK = {
  fatura: { ad: 'Ticari fatura', en: 'Commercial invoice', kim: 'Satıcı', ne: 'Malın cinsini, miktarını, bedelini ve teslim şeklini gösterir. Gümrük değeri buradan hesaplanır.' },
  ceki: { ad: 'Çeki listesi', en: 'Packing list', kim: 'Satıcı', ne: 'Kaç kap olduğunu, her birinin içini, ölçüsünü ve ağırlığını yazar. Muayenede sayım buna göre yapılır.' },
  atr: { ad: 'A.TR dolaşım belgesi', en: 'A.TR movement certificate', kim: 'İhracatçı doldurur, oda onaylar, gümrük vize eder', ne: 'Sanayi ürünü ile işlenmiş tarım ürününün Türkiye ve Avrupa Birliği arasında gümrük vergisi ödemeden dolaşmasını sağlar. Menşe belgesi değildir, malın serbest dolaşımda olduğunu gösterir.' },
  eur1: { ad: 'EUR.1 dolaşım belgesi', en: 'EUR.1 movement certificate', kim: 'İhracatçı doldurur, oda onaylar, gümrük vize eder', ne: 'Malın Türk menşeli olduğunu kanıtlar, vergi indirimi sağlar. Serbest ticaret anlaşması olan ülkelerde, AB’ye giden tarım ve kömür-çelik ürünlerinde kullanılır.' },
  mense: { ad: 'Menşe şahadetnamesi', en: 'Certificate of origin', kim: 'İhracatçı doldurur, oda onaylar', ne: 'Malın hangi ülkede üretildiğini gösterir. Vergi indirimi sağlamaz; alıcı ülkenin gümrüğü kota ve ek vergi için ister.' },
  cmr: { ad: 'CMR belgesi', en: 'CMR consignment note', kim: 'Gönderen ile taşımacı imzalar', ne: 'Uluslararası kara yolu taşımasının senedi. Yükle birlikte gider, alıcı teslimde imzalar.' },
  cim: { ad: 'CIM/SMGS taşıma belgesi', en: 'Rail consignment note', kim: 'Gönderen ile demir yolu işletmesi', ne: 'Demir yolu taşımasının senedi. CIM Avrupa’da, SMGS doğudaki geniş hatlarda geçer; ikisinin birleşik biçimi sınırda yeniden belge düzenletmez.' },
  awb: { ad: 'Hava konşimentosu', en: 'Air waybill', kim: 'Hava yolu ya da acentesi', ne: 'Hava taşımasının senedi. Ciro edilemez; malı temsil etmez, yalnız taşıma sözleşmesini gösterir.' },
  konsimento: { ad: 'Konşimento', en: 'Bill of lading', kim: 'Hat ya da acentesi, yüklemeden sonra', ne: 'Deniz taşımasının senedi. Malı temsil eder, ciro edilebilir; aslı kimdeyse malı o çeker.' },
  tir: { ad: 'TIR karnesi', en: 'TIR carnet', kim: 'TOBB’un yetkili odaları', ne: 'Mühürlü aracın geçtiği ülkelerdeki vergiyi teminat altına alır. Araç her sınırda açılmadan yoluna gider.' },
  ata: { ad: 'ATA karnesi', en: 'ATA carnet', kim: 'TOBB’un yetkili odaları', ne: 'Geri dönecek eşyanın vergi ödemeden girip çıkmasını sağlar: fuar malı, numune, mesleki alet. En çok bir yıl geçerlidir.' },
  saglik: { ad: 'Sağlık sertifikası', en: 'Health certificate', kim: 'Tarım ve Orman İl Müdürlüğü', ne: 'Hayvansal ürünün onaylı bir tesiste işlendiğini ve insan tüketimine uygun olduğunu gösterir.' },
  tehlike: { ad: 'Tehlikeli madde beyanı', en: 'Dangerous goods declaration', kim: 'Yükleten', ne: 'UN numarasını, tehlike sınıfını, ambalaj grubunu ve acil durum telefonunu yazar. Gemi, limandaki yerini buna göre planlar.' },
  istif: { ad: 'Konteyner paketleme sertifikası', en: 'Container packing certificate', kim: 'Konteyneri dolduran', ne: 'Tehlikeli yükün konteynere kurallara uygun istiflendiğini, sabitlendiğini ve etiketlendiğini beyan eder.' },
  izin: { ad: 'Özel yük taşıma izni', en: 'Abnormal load permit', kim: 'Karayolları Genel Müdürlüğü', ne: 'Eni, yüksekliği ya da ağırlığı sınırı aşan yükün hangi yoldan, hangi saatte geçeceğini belirler.' },
  ordino: { ad: 'Ordino', en: 'Delivery order', kim: 'Gemi acentesi', ne: 'Varış limanında malın kime teslim edileceğini yazan talimat. Acente düzenler, liman ister; gümrük aramaz.' },
  proforma: { ad: 'Proforma fatura', en: 'Proforma invoice', kim: 'Satıcı, satıştan önce', ne: 'Bir tekliftir. Satışın yapıldığını göstermez, ticari faturanın yerini tutmaz.' },
  bitki: { ad: 'Bitki sağlık sertifikası', en: 'Phytosanitary certificate', kim: 'Tarım ve Orman İl Müdürlüğü', ne: 'Taze meyve, sebze, tohum ve bitkinin zararlı organizma taşımadığını gösterir.' },
};

/** İşler sırayla açılır: önce ilk üçü, ikisi bitince sonraki üçü, beşi bitince son üçü. kapi: teslim yerinin tabelası, binanın türü, tabela rengi */
export const ISLER = [
  { kimlik: 'findik', ad: 'Fındık çikolataya gidiyor', yuk: 'findik', n: 'samsun', v: 'hamburg', teslim: 'FOB', sure: 20, gelir: 2150, mod: 'deniz', olay: 'firtina', musteri: 'Hamburg’daki çikolata fabrikası', kapi: ['ÇİKOLATA FABRİKASI', 'fabrika', '#5a3521'],
    mektup: 'Merhaba, Çarşamba’dan 17,5 ton kavrulmuş fındık aldık. Mal vakumlu kolilerde, deponuza teslim edildi. Yirmi gün içinde Hamburg’daki fabrikamızda olsun. Stokumuz var, acelemiz yok; navlunun düşük kalması bizim için daha önemli.' },
  { kimlik: 'tisort', ad: 'Raflar boş kalmasın', yuk: 'tisort', n: 'samsun', v: 'munih', teslim: 'DAP', sure: 7, gelir: 4700, mod: 'kara', olay: 'kuyruk', hata: ['ceki', 'kg'], musteri: 'Münih’teki giyim zinciri', kapi: ['GİYİM DEPOSU', 'magaza', '#1f63a8'],
    mektup: 'Yaz koleksiyonundan 600 koli tişört hazır. Mağazalarımız açılışı ilan etti. Mal yedi gün içinde Münih’teki depoda olmazsa raflar boş kalır.' },
  { kimlik: 'disli', ad: 'Fabrika durdu', yuk: 'disli', n: 'samsun', v: 'stuttgart', teslim: 'CIP', sure: 2, gelir: 1900, mod: 'hava', olay: 'yer', sonuc: 'Üretim öğleden sonra başladı.', musteri: 'Stuttgart’taki otomotiv fabrikası', kapi: ['OTOMOTİV FABRİKASI', 'fabrika', '#14606b'],
    mektup: 'Presin dişlisi kırıldı, baskı hattı durdu. Her saat para kaybediyoruz. Yedek parça Samsun’daki tedarikçimizde, tek sandık. İki gün içinde Stuttgart’ta lazım.' },
  { kimlik: 'buzdolabi', ad: 'Buzdolapları ayakta gitsin', yuk: 'buzdolabi', n: 'samsun', v: 'almati', teslim: 'CPT', sure: 16, gelir: 5200, mod: 'demir', olay: 'ray', hata: ['mense', 'kap'], musteri: 'Almatı’daki beyaz eşya mağazası', kapi: ['BEYAZ EŞYA', 'magaza', '#17808a'],
    mektup: 'Almatı’daki mağazamıza 64 buzdolabı göndereceğiz. On altı günümüz var. Kolilerin üstündeki işaretlere lütfen dikkat edin, geçen sefer yan yatırmışlardı.' },
  { kimlik: 'boya', ad: 'Variller Köstence’ye', yuk: 'boya', n: 'samsun', v: 'kostence', teslim: 'CIF', sure: 7, gelir: 2050, mod: 'deniz', olay: 'muayene', hata: ['tehlike', 'un'], musteri: 'Köstence’deki boya bayisi', kapi: ['BOYA BAYİSİ', 'magaza', '#b4531c'],
    mektup: 'Bayimize 56 varil solvent bazlı boya gidecek. Varillerin üstünde UN 1263 yazıyor. Yedi gün içinde Köstence’de olması gerekiyor.' },
  { kimlik: 'fuar', ad: 'Fuara git, geri dön', yuk: 'fuar', n: 'samsun', v: 'hannover', teslim: null, varis: 'karne', sure: 9, gelir: 4100, mod: 'kara', olay: 'fuar', musteri: 'Samsunlu makine üreticisi', kapi: ['FUAR MERKEZİ', 'fuar', '#1f63a8'],
    mektup: 'Hannover’deki fuara katılıyoruz. Standımızı ve sergi makinemizi siz götüreceksiniz. Fuar bitince hepsi geri gelecek. Dokuz gün sonra salonda kurulum başlıyor.' },
  { kimlik: 'somon', ad: 'Soğuk zincir kopmasın', yuk: 'somon', n: 'samsun', v: 'yokohama', teslim: 'CFR', sure: 36, gelir: 7600, mod: 'deniz', olay: 'isi', hata: ['saglik', 'kap'], musteri: 'Yokohama’daki balık toptancısı', kapi: ['BALIK HALİ', 'depo', '#1f63a8'],
    mektup: 'Samsun’da işlenen Karadeniz somonunu Yokohama’ya bekliyoruz. 22 ton, donmuş. Soğuk zincir bir kez koparsa bütün parti çöpe gider. Otuz altı günümüz var.' },
  { kimlik: 'pres', ad: 'Yol verin, geniş yük', yuk: 'pres', n: 'samsun', v: 'biskek', teslim: 'DDP', sure: 14, gelir: 19500, mod: 'kara', olay: 'kopru', hata: ['tir', 'birim'], musteri: 'Bişkek’teki metal fabrikası', kapi: ['METAL FABRİKASI', 'fabrika', '#a82c16'],
    mektup: 'Fabrikamıza 28 tonluk bir hidrolik pres gelecek. Tek parça: boyu 6,20, eni 3,40, yüksekliği 3,60 metre; sökülemiyor. On dört gün içinde temeline oturmalı, montaj ekibi bekliyor.' },
  { kimlik: 'bisiklet', ad: 'Şanghay’dan Samsun’a', yuk: 'bisiklet', n: 'sanghay', v: 'samsun', teslim: 'FOB', varis: 'iade', sure: 50, gelir: 5400, mod: 'deniz', olay: 'kanal', hata: ['konsimento', 'birim'], musteri: 'Samsun’daki bisikletçi', kapi: ['BİSİKLET DEPOSU', 'depo', '#2f7d52'], ithalat: true,
    mektup: 'Şanghay’dan 820 koli bisiklet parçası aldık, teslim şekli FOB Şanghay. Elli gün içinde Samsun’daki depomuzda olsun. Depomuz küçük, konteyneri limandan ancak on günde çekebiliyoruz.' },
];
/** Kaç iş bitince hangi sıradaki işler açılır */
export const ACILIR = [0, 0, 0, 2, 2, 2, 5, 5, 5];
/** Serbest işler: [yük, nereye, teslim şekli]; süre ve ücret kuraldan çıkar */
export const SERBEST = {
  yer: ['rotterdam', 'milano', 'varsova', 'barselona', 'belgrad', 'kazablanka', 'iskenderiye', 'newyork', 'hamburg', 'munih', 'kostence', 'almati', 'biskek', 'yokohama'],
  yuk: ['cam', 'mobilya', 'boru', 'alabalik', 'corap', 'cikolata', 'yedek', 'findik', 'tisort', 'buzdolabi', 'boya'],
  acilir: 3,
};

/**
 * Yolda çıkan olaylar. an: yol | muayene | varis. iyi: 2 doğru, 1 olur, 0 yanlış; gun ve para eklenir.
 * kim: konuşan (depocu, memur, kaptan, sofor, makinist, acente, musteri, polis)
 * Süslü ayraçlar işe göre dolar (oyun-kural.js olayi): {e} varış yeri, {kg} ağırlık, {birim} koli, {Kaplar} Koliler, {sonuc} işin sonucu; yol: taşıma yoluna göre değişen sözler
 */
export const OLAY = {
  firtina: { an: 'yol', kim: 'kaptan', ad: 'Fırtına', gor: 'firtina', metin: 'Yolumuzun üstünde fırtına var. İki gün korunaklı suda bekleyeceğiz.', soru: 'Ne yaparsınız?', secenek: [
    { y: 'Müşteriyi hemen arar, yeni varış gününü söylerim.', iyi: 2, gun: 2, s: 'Müşteri planını iki gün kaydırdı, haber verdiğiniz için teşekkür etti.' },
    { y: 'Varınca söylerim, belki farkı kapatır.', iyi: 0, gun: 2, para: -250, s: 'Müşteri gecikmeyi limandan öğrendi. Boşaltma ekibi boşuna bekledi, parasını faturadan kesti.' },
    { y: 'Kaptana yola devam etmesini söylerim.', iyi: 0, gun: 2, s: 'Geminin emniyetine kaptan karar verir, kimse ona karışamaz. Gemi yine bekledi, müşteri de haber alamadı.' }],
    ogret: 'Gecikme olur. Müşteriye ilk haberi sizin vermeniz, gecikmenin kendisinden önemlidir.' },
  kanal: { an: 'yol', kim: 'kaptan', ad: 'Kızıldeniz kapalı', gor: 'kanal', metin: 'Babülmendep geçişe kapatıldı. Ne zaman açılacağını bilen yok. Afrika’yı dolanırsak {uzar} gün geç varırız.', soru: 'Hatta ne söylersiniz?', secenek: [
    { y: 'Ümit Burnu’ndan dolanın.', iyi: 2, gun: 'uzar', para: -350, s: 'Gemi Afrika’nın güneyinden dolandı. Yol uzadı, yakıt farkı faturaya eklendi, ama varış günü belli oldu.' },
    { y: 'Açılana kadar girişte bekleyin.', iyi: 0, gun: 'uzar2', para: -900, s: 'Geçit haftalarca açılmadı. Gemi beklerken masraf işledi, sonunda yine Ümit Burnu’ndan dolanıldı.' },
    { y: 'Yükü en yakın limanda indirip uçağa verin.', iyi: 1, gun: 4, para: -11000, s: 'Yük zamanında vardı. Navlun kârı yedi bitirdi, salım da kat kat arttı.' }],
    ogret: 'Süveyş ya da Babülmendep kapanınca Asya ile Avrupa arasındaki gemi Ümit Burnu’nu dolanır, yol iki üç hafta uzar.' },
  isi: { an: 'yol', kim: 'acente', ad: 'Sıcaklık alarmı', gor: 'alarm', metin: 'Konteynerinizden uyarı geldi: sıcaklık −18’den −13 dereceye çıktı ve yükseliyor.', soru: 'İlk işiniz ne olur?', secenek: [
    { y: 'Gemiye yazar, fişe ve kompresöre bakılmasını, sıcaklık kaydının gönderilmesini isterim.', iyi: 2, para: -80, s: 'Fiş yerinden oynamış. Gemi elektrikçisi yarım saatte düzeltti, sıcaklık −18’e indi. Kayıt dosyaya girdi.' },
    { y: 'Varışta bakarız, kapı kapalı kaldıkça bir şey olmaz.', iyi: 0, para: -4200, s: 'Balık yolda çözülmüş. Alıcı partiyi reddetti, sigorta kayıt tutulmadığı için zararın bir bölümünü ödemedi.' },
    { y: 'Konteynerin yolda açılıp yükün elle kontrol edilmesini isterim.', iyi: 0, para: -700, s: 'Güvertede açılan kapı içerideki soğuğu da kaçırdı. Bir sıra koli çözüldü.' }],
    ogret: 'Soğutmalı konteyner elektrikle çalışır; gemide, limanda ve tırda fişe takılı kalmalıdır. Sıcaklık kaydı, zincirin kopmadığının kanıtıdır.' },
  kuyruk: { an: 'yol', kim: 'sofor', ad: 'Kapıda kuyruk', gor: 'kuyruk', metin: 'Şefim, Kapıkule’de kuyruk on iki kilometre. Bu gidişle bir buçuk gün bekleriz.', soru: 'Şoföre ne dersiniz?', secenek: [
    { y: 'Hamzabeyli’ye dön, oradan Bulgaristan’a geç.', iyi: 2, gun: 0.4, para: -130, s: 'Seksen kilometre fazladan yol gitti ama akşam sınırı geçti.' },
    { y: 'Sırada kal, nasılsa ilerler.', iyi: 0, gun: 1.5, s: 'Kuyruk ilerledi, bir buçuk gün de gitti.' },
    { y: 'Pendik’e dön, ro-ro gemisiyle Trieste’ye geç.', iyi: 1, gun: 1.6, para: -650, s: 'Tır gemide dinlendi, sınırı hiç görmedi. Ama geminin kalkış gününü beklemek zaman aldı.' }],
    ogret: 'Avrupa’ya tek kapıdan çıkılmaz: Kapıkule, Hamzabeyli, İpsala ve ro-ro hatları vardır. Kuyruk bilgisi yola çıkmadan önce sorulur.' },
  sofor: { an: 'yol', kim: 'sofor', ad: 'Sürüş süresi doldu', gor: 'gece', metin: 'Şefim, dokuz saattir direksiyondayım, bugünkü sürem doldu. Müşteri arayıp duruyor, devam edeyim mi?', soru: 'Ne söylersiniz?', secenek: [
    { y: 'Hayır, park et ve dinlen. Müşteriyi ben ararım.', iyi: 2, gun: 0.3, s: 'Şoför sabah dinlenmiş yola çıktı. Müşteri varış saatini sizden öğrendi.' },
    { y: 'Takografı kapat, devam et.', iyi: 0, gun: 0.5, para: -1100, s: 'İlk denetimde yakalandı. Ceza kesildi, araç on bir saat bağlandı.' },
    { y: 'Bekle, ikinci bir şoför gönderiyorum.', iyi: 1, para: -320, s: 'Çift şoförle araç durmadan gitti. Pahalı ama kurala uygun.' }],
    ogret: 'Uluslararası yolda günlük sürüş süresi dokuz saattir, haftada iki gün ona çıkabilir. Dört buçuk saatte bir kırk beş dakika mola verilir. Takograf hepsini kaydeder.' },
  kopru: { an: 'yol', kim: 'sofor', ad: 'Alçak köprü', gor: 'kopru', metin: 'Şefim, önümde üst geçit var, tabelada 4,30 metre yazıyor. Bizim yükün tepesi yerden 4,50.', soru: 'Ne söylersiniz?', secenek: [
    { y: 'Dur. İzin belgesindeki öteki yoldan dolan, eskortu ben ayarlarım.', iyi: 2, gun: 0.8, para: -420, s: 'Araç geri döndü, yüksek yüke açık yoldan geçti. Pres çiziksiz.' },
    { y: 'Lastiklerin havasını indir, yavaşça geç.', iyi: 0, gun: 2, para: -2600, s: 'İnen on santim yetmedi. Presin üst kapağı köprüye sürttü, yol iki saat kapandı.' },
    { y: 'Tabelalar paylı yazılır, geç.', iyi: 0, gun: 3, para: -5200, s: 'Pres köprüye çarptı. Tabeladaki sayı, geçebilecek en yüksek araçtır.' }],
    ogret: 'Gabari dışı yükte yol önceden gezilir: köprü, tünel, tel ve viraj ölçülür. İzin belgesinde yazmayan yola girilmez.' },
  ray: { an: 'yol', kim: 'makinist', ad: 'Ray genişliği değişiyor', gor: 'ray', metin: 'Gürcistan sınırına geldik. Bizim ray 1.435 milimetre, buradan sonrası 1.520. Vagon devam edemez.', soru: 'Yük nasıl ilerler?', secenek: [
    { y: 'Konteyner vinçle geniş hattın vagonuna aktarılır.', iyi: 2, gun: 0.3, s: 'Ahılkelek’teki terminalde konteyner yarım saatte öteki vagona geçti. Mühür açılmadı.' },
    { y: '{Kaplar} elle boşaltılıp öteki vagona dizilir.', iyi: 0, gun: 2, para: -600, s: 'İki gün sürdü, dört {birim} ezildi. Konteynerin asıl faydası bu işi gereksiz kılmasıdır.' },
    { y: 'Yavaş gidilirse aynı vagon devam eder.', iyi: 0, gun: 1, para: -300, s: 'Aradaki fark 85 milimetre; tekerlekler raya oturmaz. Vagon sınırda kaldı, sonra yine aktarma yapıldı.' }],
    ogret: 'Türkiye ve Avrupa’da ray açıklığı 1.435, Gürcistan’dan doğuya 1.520 milimetredir. Bakü-Tiflis-Kars hattında yük Ahılkelek’te vagon değiştirir.' },
  yer: { an: 'yol', kim: 'acente', ad: 'Uçakta yer kalmadı', gor: 'sira', metin: 'Yolcu bavulları çok çıktı, yükünüz doğrudan uçuştan indirildi. Yarın aynı saatte yeni uçuş var.', soru: 'Ne yaparsınız?', secenek: [
    { y: 'İstanbul aktarmalı akşam uçuşuna aldırırım.', iyi: 2, gun: 0.3, para: -180, s: 'Yük gece İstanbul’da uçak değiştirdi, sabah {e} indi.{sonuc}' },
    { y: 'Yarınki uçuşu beklerim.', iyi: 0, gun: 1, s: 'Navlun değişmedi. Müşteri bir gün daha bekledi, bir daha da aramadı.' },
    { y: 'Yalnız bu yük için kargo uçağı kiralarım.', iyi: 1, para: -9500, s: 'Yük erken vardı. {kg} için koca bir uçak uçtu.' }],
    ogret: 'Yolcu uçağının altında önce bavula yer ayrılır. Acil yükte aktarmalı ikinci uçuş baştan araştırılır.' },
  sis: { an: 'yol', kim: 'acente', ad: 'Sis', gor: 'sis', metin: 'Varış havalimanı sis yüzünden kapandı. Uçak iki saat uzaktaki havalimanına indi.', soru: 'Yükü nasıl ulaştırırsınız?', secenek: [
    { y: 'Hava yolunun kamyonuyla kara yolundan devam ettiririm.', iyi: 2, gun: 0.2, para: -160, s: 'Kamyon yükü aynı gün getirdi. Hava yolları kısa aktarmaları zaten böyle yapar.' },
    { y: 'Sisin kalkmasını, uçağın yeniden kalkmasını beklerim.', iyi: 0, gun: 1, s: 'Sis ertesi gün kalktı. Yük kamyonla çoktan varmış olurdu.' },
    { y: 'Yükü geri getirtirim.', iyi: 0, gun: 2, para: -900, s: 'Yük iki kez uçtu, müşteriye hiç gitmedi. Sonra yeniden yola çıktı.' }],
    ogret: 'Hava yükünün önemli bir bölümü havalimanları arasında kamyonla taşınır. Belge yine hava konşimentosudur.' },
  vagon: { an: 'yol', kim: 'makinist', ad: 'Vagon arızası', gor: 'vagon', metin: 'Sizin vagonun tekerleği ısındı, trenden ayrıldı. Tamiri üç gün sürer.', soru: 'Ne yaparsınız?', secenek: [
    { y: 'Konteyneri yarınki trenin boş vagonuna aktartırım.', iyi: 2, gun: 1, para: -190, s: 'Vinç konteyneri yirmi dakikada öteki vagona koydu.' },
    { y: 'Tamirin bitmesini beklerim.', iyi: 0, gun: 3, s: 'Vagon üç gün sonra yola çıktı.' },
    { y: 'Konteyneri tıra yükletip kalan yolu kara yolundan giderim.', iyi: 1, gun: 0.6, para: -1300, s: 'Yük hızlandı, bütçe zorlandı.' }],
    ogret: 'Konteyner taşıttan taşıta içi açılmadan geçer. Vagon, gemi ya da tır değişir, mühür yerinde kalır.' },
  muayene: { an: 'muayene', kim: 'memur', ad: 'Kırmızı hat', gor: 'muayene', metin: 'Kapıyı açtık: iki palet arasında boşluk var, variller bağlanmamış. Bu hâliyle {binis}.', soru: 'Ne yaparsınız?', secenek: [
    { y: 'Boşluğa hava yastığı koydurur, varilleri kayışla bağlatırım.', iyi: 2, gun: 0.5, para: -140, s: 'Ekip iki saatte sabitledi. Muayene kapandı, kapı yeniden mühürlendi.' },
    { y: 'Yol kısa, bir şey olmaz; kapıyı kapatalım.', iyi: 0, gun: 1.5, para: -450, s: '{ret} Ertesi gün yine sabitleme yaptırdınız, üstüne bekleme parası ödediniz.' },
    { y: 'Varilleri boşaltıp boyayı tanka doldururum.', iyi: 0, gun: 1.5, para: -900, s: 'Yanıcı sıvıyı gümrük sahasında aktarmak yasaktır. Ekip sizi durdurdu, variller geri dizildi.' }],
    ogret: 'Kırmızı hatta belgelerle birlikte mal da muayene edilir. Tehlikeli yükte sabitleme, etiket kadar önemlidir.',
    yol: { deniz: { binis: 'gemiye binemez', ret: 'Liman yükü kabul etmedi.' }, demir: { binis: 'trene binemez', ret: 'Demir yolu yükü kabul etmedi.' }, kara: { binis: 'yola çıkamaz', ret: 'İlk yol denetiminde araç durduruldu.' } } },
  fuar: { an: 'varis', kim: 'musteri', ad: 'Fuarda bir alıcı çıktı', gor: 'fuar', metin: 'Fuarın ikinci günü. Bir firma sergi makinemizi yerinde satın almak istiyor, parası hazır.', soru: 'Müşterinize ne önerirsiniz?', secenek: [
    { y: 'Karneyle geri getirelim, sonra normal ihracatla satalım.', iyi: 2, s: 'Makine karneyle döndü, karne kapandı. İki hafta sonra faturası ve A.TR’siyle satıldı.' },
    { y: 'Hemen teslim edin, alıcı kaçmasın.', iyi: 0, para: -1800, s: 'Makine dönmeyince Alman gümrüğü vergiyi karneye kefil olan odadan istedi. Oda da sizden aldı.' },
    { y: 'Almanya’da ithalat beyannamesi verdirip karneyi öyle kapattıralım.', iyi: 2, para: -120, s: 'Oradaki gümrük müşaviri ithalatı yaptı, vergi ödendi, karneye işlendi. Bu da kurallı bir yoldur.' }],
    ogret: 'ATA karnesiyle giden eşya ya geri döner ya da orada ithalatı yapılır. İkisi de olmazsa vergiyi kefil oda öder ve karne sahibinden alır.' },
};
/** Serbest işte ve önerilmeyen yolda çıkan olaylar */
export const OLAY_HAVUZ = { deniz: ['firtina'], kara: ['sofor'], demir: ['vagon'], hava: ['sis'] };

/** Yalnız deniz ve iç su yolunda kullanılan teslim şekilleri ile öteki yollarda kullanılan karşılıkları (Incoterms 2020) */
export const DENIZ_SEKLI = { FOB: 'FCA', CFR: 'CPT', CIF: 'CIP' };
export const DENIZ_NOT = 'FOB, CFR ve CIF yalnız deniz ve iç su yolunda kullanılır. Kara, demir ve hava yolundaki karşılıkları FCA, CPT ve CIP’tir.';

/** Varışta görülen hasar, yükün gittiği yola göre; fırtına ve ray değişimi yolda çıktıysa onlar. {ezik}: "birkaç koli ezilmiş", {islak}: "birkaç koli ıslanmış" */
export const HASAR = {
  firtina: 'Fırtınada konteynere su girmiş, {islak}.', deniz: 'Konteyner limanda sert indirilmiş, {ezik}.', ray: 'Vagon değişirken {ezik}.', demir: 'Garda vagonlar birbirine sert çarpmış, {ezik}.',
  kara: 'Yolda sert bir frende yük kaymış, {ezik}.', hava: 'Havalimanında yük düşürülmüş, {ezik}.',
};

/** Varışta sorulan: teslim şekline göre masraf ve risk. {hasar}: HASAR, {yer}: çıkış yeri, {yerde}: "Samsun’da" */
export const VARIS = {
  FOB: { kim: 'musteri', metin: '{hasar} Zararı satıcı ödesin.', soru: 'Teslim şekli FOB\u00a0{yer}. Zarar kimin?', secenek: [
    { y: 'Alıcının. Risk, yük gemiye yüklenince ona geçti.', iyi: 2, s: 'Doğru. Alıcı kendi sigortasına başvurdu.' },
    { y: 'Satıcının. Mal alıcının eline geçene kadar o sorumludur.', iyi: 0, s: 'FOB’da risk varışta değil, yükleme limanında el değiştirir.' },
    { y: 'Yarısı satıcının, yarısı alıcının.', iyi: 0, s: 'Teslim şekilleri riski bölmez; belli bir noktada bütünüyle devreder.' }], ogret: 'FOB’da satıcının sorumluluğu, mal yükleme limanında gemiye yüklenince biter. Konteyner yükünde Milletlerarası Ticaret Odası bunun yerine FCA’yı önerir; kutu limana teslim edilince satıcının elinden zaten çıkmıştır.' },
  CFR: { kim: 'musteri', metin: 'Navlunu satıcı ödedi. Yük için sigorta poliçesi göremiyorum, kim yaptırmalıydı?', soru: 'Teslim şekli CFR. Ne dersiniz?', secenek: [
    { y: 'Kimse zorunlu değildi. Denizdeki risk sizde olduğu için yaptırmak size düşerdi.', iyi: 2, s: 'Doğru. CFR’de satıcı navlunu öder, sigorta yaptırmaz.' },
    { y: 'Satıcı yaptırmalıydı, navlunu o ödedi.', iyi: 0, s: 'Satıcının sigorta yaptırdığı kural CIF’tir. CFR’de böyle bir yükümlülük yok.' },
    { y: 'Gemi hattı her yükü sigortalar.', iyi: 0, s: 'Hattın sorumluluğu sınırlıdır ve yük sigortası yerine geçmez.' }], ogret: 'CFR’de navlunu satıcı öder, risk ise yükleme limanında alıcıya geçer. Sigorta isteyen alıcı kendisi yaptırır.' },
  CIF: { kim: 'musteri', metin: '{hasar} Poliçeye bakacağız. Sigortayı kim yaptırmıştı?', soru: 'Teslim şekli CIF. Ne dersiniz?', secenek: [
    { y: 'Satıcı, sizin adınıza. En az dar kapsamlı bir poliçe.', iyi: 2, s: 'Doğru. Dar kapsam her hasarı karşılamaz; geniş kapsam istenirse sözleşmeye yazılır.' },
    { y: 'Siz yaptırmalıydınız, risk sizdeydi.', iyi: 0, s: 'Risk alıcıdadır ama CIF’te poliçeyi onun adına satıcı yaptırır.' },
    { y: 'Taşıyıcı hat.', iyi: 0, s: 'CIF’teki I harfi sigortadır ve satıcının borcudur.' }], ogret: 'CIF’te satıcı navlunu da öder, alıcı adına sigorta da yaptırır. Risk yine yükleme limanında geçer.' },
  CPT: { kim: 'musteri', metin: '{hasar} Navlunu satıcı ödedi, zararı da o ödesin.', soru: 'Teslim şekli CPT. Zarar kimin?', secenek: [
    { y: 'Alıcının. Risk, mal {yerde} ilk taşıyıcıya verilince geçti.', iyi: 2, s: 'Doğru. CPT’de masraf ile risk aynı yerde el değiştirmez.' },
    { y: 'Satıcının. Navlunu kim öderse risk ondadır.', iyi: 0, s: 'C ile başlayan kurallarda navlunu satıcı öder ama risk çok daha önce geçer.' },
    { y: 'Taşıyıcının, her durumda.', iyi: 0, s: 'Taşıyıcıdan ayrıca istenebilir; satıcı ile alıcı arasında risk alıcıdadır.' }], ogret: 'CPT’de satıcı navlunu varış yerine kadar öder. Risk, mal ilk taşıyıcıya teslim edildiği anda alıcıya geçer.' },
  CIP: { kim: 'musteri', metin: 'Sigortacımız soruyor: bu yükün poliçesini kim yaptırdı?', soru: 'Teslim şekli CIP. Ne dersiniz?', secenek: [
    { y: 'Satıcı, sizin adınıza ve geniş kapsamlı.', iyi: 2, s: 'Doğru. CIP’te en geniş kapsam aranır (A klozu).' },
    { y: 'Satıcı, dar kapsamlı.', iyi: 0, s: 'Dar kapsam CIF’in en azıdır. CIP’te geniş kapsam aranır.' },
    { y: 'Siz yaptırmalıydınız.', iyi: 0, s: 'CIP’teki I harfi sigortadır ve satıcının borcudur.' }], ogret: 'CIP’te satıcı navlunu öder ve alıcı adına geniş kapsamlı sigorta yaptırır.' },
  DAP: { kim: 'musteri', metin: 'Araç kapıda. İthalat gümrüğünü siz mi yapıyorsunuz, biz mi?', soru: 'Teslim şekli DAP. Ne dersiniz?', secenek: [
    { y: 'Siz. Biz malı kapınıza kadar getirdik, ithalat gümrüğü ve vergi alıcınındır.', iyi: 2, s: 'Doğru. Alıcının müşaviri beyannameyi aynı gün verdi.' },
    { y: 'Biz. Satıcı kapıda teslim ediyorsa her masraf onundur.', iyi: 0, s: 'Vergiyi de satıcının ödediği kural DDP’dir.' },
    { y: 'Taşımacı yapar.', iyi: 0, s: 'Taşımacı sözleşmenin tarafı değildir; gümrük işini alıcı ya da satıcı yürütür.' }], ogret: 'DAP’ta satıcı malı varış yerine kadar götürür. Boşaltma, ithalat gümrüğü ve vergi alıcınındır.' },
  DDP: { kim: 'memur', metin: 'İthalat vergisi çıktı. Kimin adına yazayım?', soru: 'Teslim şekli DDP. Ne dersiniz?', secenek: [
    { y: 'Satıcının. DDP’de ithalat vergisi de onundur.', iyi: 2, s: 'Doğru. Vergi ödendi, alıcı malı teslim aldı.' },
    { y: 'Alıcının. İthalat vergisini hep alıcı öder.', iyi: 0, s: 'On bir kuraldan yalnız DDP’de ithalat vergisi satıcınındır.' },
    { y: 'Vergi yok, mal satıldı bile.', iyi: 0, s: 'Satış, vergiyi ortadan kaldırmaz.' }], ogret: 'DDP satıcının yükü en ağır kuraldır: taşıma, risk, ithalat gümrüğü ve vergi onundur.' },
  FCA: { kim: 'musteri', metin: 'Yurt dışına çıkış gümrüğünü kim yapacaktı?', soru: 'Teslim şekli FCA. Ne dersiniz?', secenek: [
    { y: 'Satıcı. İhracat gümrüğü onundur, ana taşıma sizindir.', iyi: 2, s: 'Doğru. Satıcı malı gümrüklenmiş olarak taşıyıcınıza teslim eder.' },
    { y: 'Siz. Taşıyıcıyı siz seçtiniz.', iyi: 0, s: 'İhracat gümrüğünün alıcıda olduğu tek kural EXW’dir.' },
    { y: 'Taşıyıcı.', iyi: 0, s: 'Taşıyıcı gümrük borcunun tarafı değildir.' }], ogret: 'FCA’da satıcı ihracat gümrüğünü yapar, malı alıcının seçtiği taşıyıcıya teslim eder.' },
  FCA_risk: { kim: 'musteri', metin: '{hasar} Zararı satıcı ödesin.', soru: 'Teslim şekli FCA\u00a0{yer}. Zarar kimin?', secenek: [
    { y: 'Alıcının. Risk, mal {yerde} taşıyıcıya verilince ona geçti.', iyi: 2, s: 'Doğru. Alıcı kendi sigortasına başvurdu.' },
    { y: 'Satıcının. Mal alıcının eline geçene kadar o sorumludur.', iyi: 0, s: 'FCA’da risk varışta değil, mal taşıyıcıya verilince el değiştirir.' },
    { y: 'Yarısı satıcının, yarısı alıcının.', iyi: 0, s: 'Teslim şekilleri riski bölmez; belli bir noktada bütünüyle devreder.' }], ogret: 'FCA’da satıcının sorumluluğu, malı alıcının seçtiği taşıyıcıya teslim edince biter. Tır, tren, uçak ya da gemi fark etmez.' },
  karne: { kim: 'musteri', metin: 'Makineyi buradan başka bir fuara da götürmek istiyoruz. Karne ne kadar geçerli?', soru: 'Ne dersiniz?', secenek: [
    { y: 'Verildiği günden başlayarak en çok bir yıl.', iyi: 2, s: 'Doğru. Bu süre içinde karneyi tanıyan başka ülkelere de girebilir.' },
    { y: 'Fuar bittiği gün biter.', iyi: 0, s: 'Karnenin kendi süresi vardır; gümrük girişte daha kısa bir kalış süresi verebilir.' },
    { y: 'Süresizdir, malla birlikte gezer.', iyi: 0, s: 'Karne en çok bir yıl için verilir, uzatılmaz.' }], ogret: 'ATA karnesi en çok bir yıl geçerlidir ve aynı eşyayla birden çok ülkede kullanılabilir.' },
  iade: { kim: 'acente', metin: 'Konteyneri limandan çektiniz ama deponuzda boşaltması uzadı. Boş kutuyu geç getirdiniz.', soru: 'Hattın bunun için aldığı paranın adı nedir?', secenek: [
    { y: 'Detention', iyi: 2, s: 'Doğru. Kutu liman dışında, sizin elinizde geciktiği için bunu öderdiniz. Bu kez serbest süreniz yetti.' },
    { y: 'Demuraj', iyi: 0, s: 'Demuraj, dolu konteyner limanda beklerken işler. Kutu liman dışındaysa adı detention olur.' },
    { y: 'Ardiye', iyi: 0, s: 'Ardiye, limanın kendi sahasını kullandırmasının karşılığıdır; hatta değil limana ödenir.' }], ogret: 'Dolu konteyner limanda beklerse hatta demuraj, limana ardiye ödenir. Boş kutu geç dönerse hatta detention ödenir.' },
};

/** Bitince gösterilen düzey: [yıldız, ad] */
export const DUZEY = [[0, 'Stajyer'], [4, 'Operasyon elemanı'], [9, 'Operasyon uzmanı'], [15, 'Operasyon müdürü'], [22, 'Lojistik müdürü']];

/** Şirketin rengi: [ad, renk]. Konteynere, araca ve depoya bu renk sürülür */
export const SIRKET_RENK = [['kirmizi', 'Kırmızı', '#cf3a21'], ['mavi', 'Mavi', '#1f63a8'], ['yesil', 'Yeşil', '#2f7d52'], ['turuncu', 'Turuncu', '#c65a17'], ['mor', 'Mor', '#7a3f87'], ['petrol', 'Petrol', '#14606b']];

/** İşin sonunda okunacaklar: [yazı ya da sayfa adresi, bağlantı metni] */
export const OKU = {
  deniz: [['yazi', 'denizyolu-tasimaciligi-html', 'Deniz yolu taşımacılığı'], ['yazi', 'konteyner-tasimaciligi-html', 'Konteyner taşımacılığı']],
  kara: [['yazi', 'karayolu-tasimaciligi-html', 'Kara yolu taşımacılığı'], ['yazi', 'kara-operasyon-sureci-html', 'Kara operasyon süreci']],
  hava: [['yazi', 'havayolu-tasimaciligi-html', 'Hava yolu taşımacılığı'], ['sayfa', 'ucrete-esas-agirlik.html', 'Ücrete esas ağırlık hesabı']],
  demir: [['yazi', 'intermodal-tasimacilik-konteyner', 'İntermodal taşımacılık ve konteyner'], ['sayfa', 'rota.html', 'Rota ve CO₂ hesabı']],
};
