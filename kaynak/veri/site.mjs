// Sayfaların ortak kullandığı metin ve bağlantılar
export const ADRES = 'https://cagriisitan-collab.github.io/emre-ipekci-site/';
export const BLOG = 'https://www.emreipekci.com/';
export const MENU = [
  ['yazilar.html', 'Yazılar'],
  ['araclar.html', 'Araçlar'],
  ['gemi-haritasi.html', 'Gemi haritası'],
  ['sozluk.html', 'Sözlük'],
  ['hakkimda.html', 'Hakkımda'],
  ['soru-sor.html', 'Soru sor'],
];
/** Canlı gemi haritası: araçlardan ayrı durur, üst menüde ve ana sayfada kendi yeri vardır. ara: site aramasında onu bulduran sözcükler */
export const GEMI = { dosya: 'gemi-haritasi.html', ad: 'Gemi haritası', kisa: 'Karadeniz’den Süveyş’e, gemilerin şu anki yerini canlı haritada izleyin.', ara: 'marinetraffic marine traffic ais canlı gemi takip takibi deniz trafiği konteyner gemisi tanker liman boğaz kanal samsun limanı istanbul boğazı çanakkale süveyş babülmendep hürmüz malakka singapur cebelitarık panama ümit burnu rotterdam şanghay' };
/** Bölüm seçecek öğrencilere yazılar: [yazı adresi, bağlantı metni] */
export const TERCIH = [
  ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-genel-sorular', 'Aklınıza takılan sorular, 1. bölüm'],
  ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-sorular-2', 'Aklınıza takılan sorular, 2. bölüm'],
  ['lojistik-bolumu-lisans-ve-onlisans-farki-html', 'Lisans ve ön lisans arasındaki fark'],
  ['lojistik-sektoru-ve-calisma-alanlari-html', 'Sektör ve çalışma alanları'],
  ['lojistik-staj-html', 'Staj nerede, nasıl yapılır?'],
  ['lojistikte-yuksek-lisans-html', 'Yüksek lisans'],
];
/** Haber ve yazı sayfalarının yanındaki menüler: [kimlik, yönetimdeki adı, yönetimdeki açıklaması] (sayfalar/_yan.mjs) */
export const YAN_MENU = [
  ['ilgili', 'İlgili yazılar', 'Yazının yanında aynı konudakiler, haberin yanında metne en yakın yazılar.'],
  ['haberler', 'Haberler', 'Yazının yanında son haberler. Haberin sayfasında öteki haberler zaten altta durur.'],
  ['terim', 'Geçen terimler', 'Metinde geçen sözlük terimleri.'],
  ['tercih', 'Bölüm tercihi', 'Yalnız lojistik bölümü ve soru cevap yazılarında.'],
  ['araclar', 'Araçlar', 'Hesaplama ve çizim araçları.'],
  ['konular', 'Konular', 'Yazı konuları ve her birindeki yazı sayısı.'],
  ['sor', 'Soru sor', 'Soru formuna götüren kutu.'],
];
export const ARACLAR = [
  { dosya: 'lojistik-oyunu.html', ad: 'Lojistik oyunu', kisa: 'Şirketinizi kurun, yükü yükletin, gümrükten geçirin, zamanında teslim edin.', ara: 'oyun simülasyon simülatör eğitim operasyon yöneticisi gümrük memuru evrak atr eur1 cmr tır ata karnesi menşe şahadetnamesi konşimento ordino yükleme talimatı lowbed frigo konteyner sipariş' },
  { dosya: 'rota.html', ad: 'Rota ve CO₂ hesabı', kisa: 'Dünyanın iki noktası arasında deniz, demir, kara ve hava yolunu karşılaştırın.', ara: 'rota hesaplama güzergah mesafe karbon salımı emisyon co2 karbon ayak izi kaç gün kaç km navigasyon süveyş kapanırsa ümit burnu intermodal liman havalimanı demiryolu orta koridor' },
  { dosya: 'konteyner-yukleme.html', ad: 'Konteyner yükleme', kisa: 'Kolinizin ölçüsünü yazın, konteynere kaç tane sığdığını üç boyutlu görün.', ara: 'yükleme simülasyonu palet koli kaç tane sığar doluluk 20lik 40lık high cube dorse istif' },
  { dosya: 'incoterms.html', ad: 'Incoterms 2020', kisa: 'On bir teslim şeklinde masrafı ve riski kimin, nereye kadar taşıdığını izleyin.', ara: 'teslim şekilleri exw fca fas fob cfr cif cpt cip dap dpu ddp risk masraf sigorta' },
  { dosya: 'ucrete-esas-agirlik.html', ad: 'Ücrete esas ağırlık', kisa: 'Tartı mı ağır basar, hacim mi? Deniz, kara ve hava yolu için hesaplayın.', ara: 'chargeable weight hacimsel ağırlık desi m3 navlun hesaplama' },
  { dosya: 'konteyner-no.html', ad: 'Konteyner numarası', kisa: 'On bir haneyi çözün, kontrol basamağının tutup tutmadığına bakın.', ara: 'iso 6346 kontrol basamağı check digit sahip kodu 45g1 22g1' },
  { dosya: 'parsiyel-yuk.html', ad: 'Parsiyel yük masrafı', kisa: 'Aynı konteyneri paylaşan yüklerden hangisi ne tutar, kim öder?', ara: 'lcl parsiyel konteyner chargeable weight cbm w/m istiflenemez palet euro iso fob ddp navlun paylaşım konsolidasyon' },
  { dosya: 'liman-masrafi.html', ad: 'Liman masrafları', kisa: 'THC’den ordinoya, ardiyeden demuraja; konteyner ve konşimento başına toplayın.', ara: 'thc isps ordino konşimento ens ams isf telex release geçici kabul mühür tahliye ardiye demuraj demurrage detention serbest süre free time lokal masraf kdv' },
  { dosya: 'gemide-yer.html', ad: 'Bay, row, tier', kisa: 'Konteynerin gemideki altı haneli yerini okuyun, gemide bulun, kendinizi deneyin.', ara: 'gemideki yeri yer numarası istif planı stowage bayplan iskele sancak güverte ambar konteyner pozisyonu' },
  { dosya: 'terminal-plani.html', ad: 'Terminal planı', kisa: 'Kaç vinç, kaç çekici, kaç hektar? Beş saha düzenini karşılaştırın.', ara: 'rtg rmg sts ssg mhc straddle carrier agv reach stacker crs çekici istif sahası teu hektar elleçleme ekipman rıhtım liman terminali' },
];
