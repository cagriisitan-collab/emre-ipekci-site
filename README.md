# emre-ipekci-site

Dr. Öğr. Üyesi Emre İpekçi'nin sitesi: [emreipekci.com](https://www.emreipekci.com/). Cloudflare üzerinde çalışır; içerik veri tabanındadır, kod `main` dalından derlenip yayınlanır.

Aynı kaynak, içeriksiz bir tasarım önerisi de üretir: https://cagriisitan-collab.github.io/emre-ipekci-site/

## Sayfalar

| Adres | İçerik |
| --- | --- |
| `/` | Bir çuval fındığın Çarşamba Ovası'ndan Avrupa'ya üç boyutlu yolculuğu, dönen haber manşeti, arama, araçlar, gemi haritası ve yanında rota hesabı, yazılar |
| `/yazilar/` | Konuya, yıla ve sözcüğe göre süzülen yazı listesi. Her yazı eski sitedeki adresinde durur |
| `/haberler/` | Haberler: fotoğraflı kartlar, arama, tarih süzgeci, sayfa numaraları. Yayında haber yoksa menüde görünmez |
| `/araclar/` | Bütün araçlar bir arada |
| `/lojistik-oyunu/` | Lojistik oyunu: şirket kuruluşu, yükleme, gümrük, yolculuk ve teslim; üç boyutlu |
| `/rota/` | Dünyanın iki noktası arasında deniz, demir, kara ve hava yolu: mesafe, süre, CO₂ |
| `/konteyner-yukleme/` | Kolinin ya da paletin konteynere kaç tane sığdığını hesaplayan üç boyutlu araç |
| `/incoterms/` | On bir teslim şeklinde masraf ve risk |
| `/ucrete-esas-agirlik/` | Deniz, kara ve hava yolu için ücrete esas ağırlık |
| `/konteyner-no/` | ISO 6346 numarası ve kontrol basamağı |
| `/parsiyel-yuk/` | Aynı konteyneri paylaşan yüklerin masrafı; teslim şekline göre satıcı ve alıcı payı |
| `/liman-masrafi/` | Liman masrafları, ardiye, demuraj ve detention günleri |
| `/gemide-yer/` | Konteynerin gemideki yeri: bay, row, tier ve beş soruluk alıştırma |
| `/terminal-plani/` | Rıhtım süresi, ekipman sayısı ve saha büyüklüğü; beş saha düzeni ölçekli çizimle |
| `/gemi-haritasi/` | Canlı gemi haritası (MarineTraffic) ve haritanın nasıl okunduğu |
| `/sozluk/` | Lojistik sözlüğü (taslak tanımlar) |
| `/hakkimda/` | Özgeçmiş haritası, tezler, makaleler, seminer yazıları |
| `/soru-sor/` | Soru ve kulüp formu |
| `/yonetim` | Yönetim sayfası: haber, yazı ve dosya ekleme, sayfaları düzenleme, mesajlar |

## Yönetim sayfası

`/yonetim` adresinden girilir. Haberler, yazılar, dosyalar, sözlük, özgeçmiş, sayfa metinleri, sitenin görünümü, gelen mesajlar ve ayarlar oradan yönetilir. Yazarken kendiliğinden kaydeder; yayındaki bir yazıda yapılan değişiklik “Yayınla” denene kadar sitede görünmez. Her yayından önceki hâl saklanır ve geri getirilebilir.

- Hesabı olan herkes kendi kullanıcı adını ve şifresini kendisi belirler. Şifre sunucuya gönderilmez, tarayıcıda özetlenir.
- Girişte şifrenin yanında telefondaki doğrulama uygulamasının kodu da sorulur. Telefon yoksa hesap açılırken verilen tek kullanımlık yedek kodlar geçer.
- Yeni kişi, Güvenlik bölümünden tek kullanımlık davet bağlantısıyla eklenir. “Sahip” her şeyi, “yazar” yalnız içeriği yönetir.
- Sahip hem telefonunu hem yedek kodlarını kaybederse Cloudflare'de `KURULUM_KODU` için yeni bir değer tanımlanır ve `/yonetim/kurulum#kod` adresi açılır. Aynı kullanıcı adı yazılırsa o hesabın şifresi ve telefonu yenilenir, içeriğe dokunulmaz.

### Giriş ekranı

Giriş, mühürlü bir konteyner kapısıdır. Şifre doğruysa mühür kopar, kapaklar açılır ve panele konteynerin içinden girilir; yanlışsa kart sallanır, mühür yerinde kalır. Ekrana dokununca ya da bir tuşa basınca geçiş atlanır, hareketi azaltmayı seçmiş aygıtta hiç oynamaz. Giriş denetimi bu gösteriden ayrıdır, sunucuda yapılır (`kaynak/yonetim/giris.js`).

### Özgeçmiş fotoğrafı

Özgeçmiş bölümündeki “Fotoğraf” alanından eklenir, değiştirilir, kaldırılır. Hakkımda sayfasında görünür; istenirse ana sayfadaki tanıtımda da.

### Görünüm

“Görünüm” bölümü bütün sitenin yazı tiplerini, renklerini, boyutlarını ve köşelerini değiştirir. Yanında sitenin canlı önizlemesi durur; önizlemede bir başlığa ya da düğmeye dokununca onun ayarı açılır. “Kaydet” denene kadar ziyaretçiler bir şey görmez, eski hâller geri getirilebilir. Bölümü yalnız “sahip” hesapları görür.

- Seçilen değerler `kaynak/gorunum.mjs` içinde CSS değişkenlerine çevrilir. Yalnız özgün hâlden farklı olanlar saklanır; hiçbir şey seçilmediyse sayfaya hiçbir şey eklenmez.
- Koyu modun renkleri açık moddakilerden türetilir ve yazılar okunur kalacak kadar açılır. Renkli alanların üstündeki yazı da zemine göre kendiliğinden beyaz ya da koyu olur. İkisi de elle seçilebilir.
- Yazı tiplerinin listesi `kaynak/veri/yazitipleri.mjs`, hazır görünümler `kaynak/veri/gorunumler.mjs` dosyasındadır. Yazı tipleri siteden sunulur, ziyaretçinin tarayıcısı başka bir adrese gitmez; sayfa yalnız seçili olanları indirir.
- Tek bir yazının içindeki renk, vurgu, boy, yazı tipi ve hizalama ise yazı düzenleyicisinden verilir.

### Dosyalar

PDF, Word, Excel ve PowerPoint dosyaları haberlere, yazılara, makalelere, tezlere ve seminerlere eklenebilir.

- Haberde ve yazıda düzenleyicinin yanındaki “Dosya ekle” düğmesi kullanılır ya da dosya metnin üstüne bırakılır. Makale, tez ve seminerde dosya alanı, Özgeçmiş bölümünde satırın düzenleme penceresindedir.
- “Dosyalar” bölümü yüklenenleri, nerede kullanıldıklarını ve ne kadar yer kaldığını gösterir. Silinen dosyanın bağlantısı hemen kapanır.
- Dosyalar resimlerle birlikte Cloudflare KV'de durur: dosya başına en çok 25 MB, toplam 1 GB. İkisi de ücretsiz planın sınırıdır ve `kaynak/dosya.mjs` içinde yazılıdır. Yer yetmezse depo Cloudflare R2'ye taşınabilir.
- Sunucu dosyanın türünü hem adından hem ilk baytlarından denetler. PDF tarayıcıda açılır, ötekiler iner.

## Haberler

Yönetimdeki “Haberler” bölümünden eklenir. Yayında haber yoksa site menüsünde ve ana sayfada görünmez.

- **Manşet:** Ana sayfada, yolculuğun hemen altında. En yeni haberler 7 saniyede bir kendiliğinden değişir (en çok beş haber). Oklarla, noktalarla ve parmakla da geçilir. Fare üstündeyken, klavyeyle içindeyken ve ekranda görünmezken bekler, düğmesiyle durdurulur. Hareketi azaltmayı seçmiş aygıtta kendiliğinden dönmez.
- **Kartlar:** Altıncı haberden sonra manşetin altında üç kart daha görünür. `/haberler/` sayfasında bütün haberler dokuzar dokuzar durur; arama ve tarih süzgeci dördüncü haberle gelir. Her haberin altında öteki üç haber vardır.
- **Resim:** Haberin kapağı, seçilmediyse metindeki ilk resim. Fotoğraf manşeti kaplar. Dik resim (afiş) ve 700 pikselden küçük resim kırpılmaz, konteyner yüzünün üstüne asılır; resimsiz haberde konteyner yüzü boş durur.

Şablonlar `kaynak/sayfalar/_haber.mjs`, biçim `kaynak/css/haber.css`, manşetin hareketi `kaynak/js/parca/manset.js`, liste sayfası `kaynak/js/haberler.js`.

## Gemi haritası

Üst menüde ve ana sayfada kendi yeri vardır, araçlardan sayılmaz. Sayfa önce sitenin kendi dünya haritasını gösterir. “Canlı haritayı aç” düğmesine basılınca seçili yerin [MarineTraffic](https://www.marinetraffic.com/en/p/embed-map) haritası onun üstüne açılır; basılmadan MarineTraffic'e istek gitmez. “Bundan sonra kendiliğinden açılsın” seçimi yalnız ziyaretçinin tarayıcısında durur.

- Yerler, koordinatları, anlatımları ve renklerin Türkçesi `kaynak/veri/gemi.mjs` dosyasındadır. Yeni yer eklendikten sonra `node kaynak/dunya.mjs` ana sayfadaki resmi yeniler.
- Bir yere doğrudan bağlantı verilebilir: `/gemi-haritasi/#suveys`, `/gemi-haritasi/#samsun`.
- Haritanın altında sağlayıcının adı ve “eğitim içindir, ticari amaçla kullanılmaz” yazar, Türkçe ve İngilizce.
- Sayfanın güvenlik kuralı MarineTraffic'e yalnız bu adreste izin verir (`kaynak/sunucu/site.mjs`).

## Lojistik oyunu

`/lojistik-oyunu/`. Öğrenci şirketine ad ve renk verir, panodan iş seçer; taşıma yolunu ve aracı belirler, yükleme talimatını doldurur, gümrük memuruna evrakları verir, yolda çıkan olaya karar verir, malı teslim edip karnesini alır. Oyun tarayıcıda çalışır, ad ve yıldızlar yalnız o tarayıcıda saklanır.

- **İşler, yükler, belgeler, sorular:** `kaynak/veri/oyun.mjs`. Yeni iş eklemek için `ISLER` listesine bir satır yazmak yeter; yeni bir varış yeri `YER` listesine eklenir, süresini, uzunluğunu ve salımını derleme rota hesabından çıkarır (`kaynak/veri/oyun-yol.gen.mjs`).
- **Kurallar:** `kaynak/js/parca/oyun-kural.js`. Hangi aracın yüke uyduğu, hangi belgenin gerektiği, memurun geri verme nedenleri, masraf ve puan burada hesaplanır.
- **Yola göre değişen sözler:** Aynı iş dört yoldan da gidebilir. FOB, CFR ve CIF deniz dışındaki yolda FCA, CPT ve CIP'e döner (`DENIZ_SEKLI`), varışta anlatılan hasar gidilen yola göre yazılır (`HASAR`). Olay metinlerindeki süslü ayraçlar (`{e}`, `{kg}`, `{birim}`) işe göre dolar.
- **Deneme:** `node kaynak/oyun-dene.mjs` bütün işleri ve 1.500 rastgele siparişi gidebildikleri her yolda dolaşır; o yola uymayan söz, eksik neden ya da uygun aracı olmayan iş varsa yazar. İş, olay ya da soru eklendikten sonra çalıştırılmalı.
- **Ekranlar:** `kaynak/js/lojistik-oyunu.js`. **Üç boyutlu sahne:** `kaynak/js/sahne/oyun.js`, araçlar `oyun-parca.js`, yerler `oyun-yer.js`.
- Üç boyut açılamayan aygıtta sahnenin yerini durgun resimler alır (`varlik/gorsel/oyun/*.webp`); `/lojistik-oyunu/?duz` bu hâli gösterir.
- Navlun, ceza ve ücretler örnektir, belge listeleri eğitim için sadeleştirilmiştir.
- Kişi, etiket ve koli işareti resimleri `node kaynak/oyun-gorsel.mjs` ile yenilenir.

## Rota ve CO₂ hesabı

Ana sayfada gemi haritasının sağındaki kutu ve `/rota/` sayfası. Yaklaşık 70 bin kent, 1.300 liman ve 3.200 havalimanı aranabilir. Yol tarayıcıda hesaplanır, yazılan yerler sunucuya gitmez.

- Deniz, demir, kara, hava yolu ve bunların birleşimleri aktarma süreleriyle karşılaştırılır. Süveyş, Panama, Türk Boğazları gibi geçitler kapatılıp yeni yol görülebilir.
- Süreler ortalama hızlardan, salım GLEC Framework'ün genel değerlerinden hesaplanır; istenirse Avrupa Çevre Ajansı'nın değerleri seçilir. Hızlar ve katsayılar `kaynak/js/parca/rota-motor.js` ile `kaynak/veri/rota.mjs` içinde, sayfanın altında da yazılı.
- Sonucun bağlantısı paylaşılabilir: `/rota/?n=Samsun&v=Hamburg&t=40`.
- Dünya verisinin nereden geldiği ve nasıl yeniden kurulduğu: [`kaynak/rota-veri/OKU.md`](kaynak/rota-veri/OKU.md).

## Ders notundan araçlar

Parsiyel yük, liman masrafı, bay-row-tier ve terminal planı araçlarının kuralları ve değerleri Emre İpekçi'nin Konteyner Operasyonları ders notundan alındı. Hesaplar `kaynak/js/parca/` içinde `parsiyel.js`, `liman.js`, `gemi-yeri.js` ve `terminal.js`. Liman masraflarındaki tutarlar örnektir.

## Klasörler

| Klasör | Ne var |
| --- | --- |
| `kaynak/sayfalar/` | Sayfa şablonları |
| `kaynak/veri/` | Varsayılan içerik: yazı künyeleri, sözlük, özgeçmiş, ana sayfa metinleri; yazı tipleri ve hazır görünümler |
| `kaynak/js/`, `kaynak/css/` | Tarayıcı betikleri ve stiller; üç boyutlu sahne `kaynak/js/sahne/` içinde |
| `kaynak/sunucu/` | Cloudflare Worker: sayfalar, giriş, içerik, mesajlar |
| `kaynak/yonetim/` | Yönetim sayfası ve eski siteyi taşıyan araç |
| `kaynak/rota-veri/` | Rota hesabının dünya verisini kuran betikler |
| `varlik/` | Resimler, yazı tipleri ve derlenmiş betikler |

Kökteki `.html` dosyaları ile `varlik/js` ve `varlik/css` klasörleri `npm run derle` ile üretilir, elle düzenlenmez.

## Yerelde çalıştırma

```
npm install
npm run derle     # tasarım önerisinin düz HTML dosyaları
npm run sunucu    # sitenin tamamı, http://localhost:8787
```

Yerelde deneme değerleri için `.dev.vars` dosyasına `ANAHTAR` ve `KURULUM_KODU` yazılır. Bu dosya depoya girmez.

## Gizli değerler

Kaynak kodda şifre, şifre özeti ya da anahtar yoktur. Üçü de Cloudflare'de "secret" olarak tanımlanır:

| Ad | Ne işe yarar |
| --- | --- |
| `ANAHTAR` | Sunucunun gizli anahtarı; hesap ve oturum bilgileri bununla korunur. Değişirse herkesin yeniden hesap açması gerekir |
| `KURULUM_KODU` | İlk hesabı açan ya da kilitlenen sahip hesabını kurtaran tek kullanımlık kod |
| `TASIMA_KODU` | Eski site taşınırken kullanılan geçici kod; taşıma bitince silinir |

### Yazının yanındaki menüler

Haberin ve yazının sağındaki sütunda site içi menüler durur: ilgili yazılar, haberler, metinde geçen sözlük terimleri, araçlar, konular ve soru kutusu. Kaç tanesinin görüneceği yazının boyuna bağlıdır; telefonda yazının altına iner. Yönetimdeki “Ayarlar” bölümünden tek tek kapatılabilirler (`kaynak/sayfalar/_yan.mjs`).

### Koyu mod

Aygıt koyu moddaysa site kendi koyu temasını kullanır. Samsung İnternet ise koyu modda siteleri kendisi karartır ve renkleri bozar; bu yüzden yalnız o tarayıcıda konteynerler, düğmeler ve grafikler rengini bir SVG süzgecinden alır (`kaynak/veri/zirh.mjs`, `kaynak/css/zirh.css`), harita ile terazi de tuvale çizilir. Bu kipi başka bir tarayıcıda görmek için adresin sonuna `?sam` ekleyin.

## Kaynaklar

- Görevler, tezler ve makaleler: [YÖK Akademik](https://akademik.yok.gov.tr/academician-details?authorGuidId=24AA1C34910080D0), 23 Aralık 2026
- Rota hesabının emisyon değerleri: GLEC Framework v3.2 (Smart Freight Centre, 2025)
- Ana sayfadaki emisyon karşılaştırması ve rota hesabının ikinci seçeneği: [Avrupa Çevre Ajansı](https://www.eea.europa.eu/en/analysis/publications/rail-and-waterborne-best-for-low-carbon-motorised-transport), AB-27 ortalaması, 2018
- Konteyner iç ölçüleri: Hapag-Lloyd'un örnek değerleri
- Teslim şekilleri: ICC Incoterms 2020 kurallarından sadeleştirildi
- Harita sınırları: Natural Earth (kamu malı)

## Haklar ve lisanslar

Sitedeki araçlar, çizimler ve sitenin kodu © 2026 emreipekci.com. Bütün hakları saklıdır; izinsiz kopyalanamaz, dağıtılamaz, başka sitede yayımlanamaz. Aşağıda sayılan parçalar bunun dışındadır, her biri kendi lisansıyla kullanılır.

- Rota hesabının deniz ağı (`varlik/veri/rota/deniz.txt`, `acik.txt`), Eurostat [SeaRoute](https://github.com/eurostat/searoute) ağından değiştirilerek türetildi ve EUPL 1.2 ile verilir; metni `varlik/lisans/eupl-1.2.txt`. Yer adları [GeoNames](https://www.geonames.org/), CC BY 4.0. Limanlar NGA World Port Index, havalimanları OurAirports, kara ve demir yolları Natural Earth, kamu malı. Dosya dosya dökümü `varlik/veri/rota/LISANS.txt`
- Özgün yazı tipleri [Anybody](https://github.com/Etcetera-Type-Co/Anybody) ve [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License 1.1; metinleri `varlik/yazi/` klasöründe
- Görünüm bölümünde seçilebilen öteki yazı tipleri (Arimo, Big Shoulders, Bitter, Bodoni Moda, Bricolage Grotesque, Caveat, EB Garamond, Gelasio, Inter, Literata, Montserrat, Nunito, Open Sans, Oswald, Poppins, Roboto, Saira, Source Serif 4, Tinos), SIL Open Font License 1.1; metinleri `varlik/lisans/yazi/` klasöründe. Dosyalar Türkçe ve Batı Avrupa harfleriyle sınırlandı, boyları birbirine yaklaştırıldı
- Üç boyutlu çizim [three.js](https://threejs.org/), MIT; metni `varlik/lisans/` klasöründe
- Yönetim sayfasındaki düzenleyici [ProseMirror](https://prosemirror.net/) ve karekod [uqr](https://github.com/unjs/uqr), MIT; metinleri sitede `/varlik/lisans/` altında
- Yazılar, ad ve özgeçmiş Emre İpekçi'ye aittir
