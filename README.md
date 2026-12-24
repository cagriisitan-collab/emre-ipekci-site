# emre-ipekci-site

Dr. Öğr. Üyesi Emre İpekçi'nin blogu [emreipekci.com](https://www.emreipekci.com/) için hazırlanan yeni site önerisi.

Canlı hâli: https://cagriisitan-collab.github.io/emre-ipekci-site/

Bu bir tasarım önerisidir. Yazıların tamamı Emre İpekçi'nindir ve yayındaki sitede durur; buradaki listeler oraya bağlanır. Arama motorlarına kapalıdır (`noindex`).

## Sayfalar

| Dosya | İçerik |
| --- | --- |
| `index.html` | Bir çuval fındığın Çarşamba Ovası'ndan Avrupa'ya üç boyutlu yolculuğu, arama, araçlar, 108 yazı |
| `yazilar.html` | Konuya, yıla ve sözcüğe göre süzülen yazı listesi |
| `konteyner-yukleme.html` | Kolinin ya da paletin konteynere kaç tane sığdığını hesaplayan üç boyutlu araç |
| `incoterms.html` | On bir teslim şeklinde masraf ve risk |
| `ucrete-esas-agirlik.html` | Deniz, kara ve hava yolu için ücrete esas ağırlık |
| `konteyner-no.html` | ISO 6346 numarası ve kontrol basamağı |
| `sozluk.html` | Lojistik sözlüğü (taslak tanımlar) |
| `hakkimda.html` | Özgeçmiş haritası, tezler, makaleler, seminer yazıları |
| `soru-sor.html` | Soru ve kulüp formu (henüz bir adrese bağlı değil) |

## Düzenleme

Site düz HTML, CSS ve JavaScript'tir; sunucu gerektirmez. Kökteki `.html` dosyaları ile `varlik/js` ve `varlik/css` klasörleri `kaynak/` klasöründen üretilir, elle düzenlenmez.

```
npm install
npm run derle
```

| Ne değişecek | Nerede |
| --- | --- |
| Yeni yazı eklemek | `kaynak/veri/yazilar.mjs` |
| Sözlük tanımları | `kaynak/veri/sozluk.mjs` |
| Özgeçmiş, tezler, makaleler | `kaynak/veri/hoca.mjs` |
| Yolculuk durakları ve metinleri | `kaynak/veri/duraklar.mjs`, `kaynak/sayfalar/index.mjs` |
| Menü ve profil bağlantıları | `kaynak/veri/site.mjs` |
| Üç boyutlu sahne | `kaynak/js/sahne/` |
| Açık ve koyu tema renkleri | `kaynak/css/temel.css` |

### Koyu mod

Aygıt koyu moddaysa site kendi koyu temasını kullanır. Samsung İnternet ise koyu modda siteleri kendisi karartır ve renkleri bozar; bu yüzden yalnız o tarayıcıda konteynerler, düğmeler ve grafikler rengini bir SVG süzgecinden alır (`kaynak/veri/renk.mjs`, `kaynak/css/zirh.css`), harita ile terazi de tuvale çizilir. Bu kipi başka bir tarayıcıda görmek için adresin sonuna `?sam` ekleyin.

## Kaynaklar

- Görevler, tezler ve makaleler: [YÖK Akademik](https://akademik.yok.gov.tr/academician-details?authorGuidId=24AA1C34910080D0), 23 Aralık 2026
- Emisyon değerleri: [Avrupa Çevre Ajansı](https://www.eea.europa.eu/en/analysis/publications/rail-and-waterborne-best-for-low-carbon-motorised-transport), AB-27 ortalaması, 2018
- Konteyner iç ölçüleri: Hapag-Lloyd'un örnek değerleri
- Teslim şekilleri: ICC Incoterms 2020 kurallarından sadeleştirildi
- Harita sınırları: Natural Earth (kamu malı)

## Lisanslar

- Yazı tipleri [Anybody](https://github.com/Etcetera-Type-Co/Anybody) ve [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License 1.1; metinleri `varlik/yazi/` klasöründe
- Üç boyutlu çizim [three.js](https://threejs.org/), MIT; metni `varlik/lisans/` klasöründe
- Yazılar, ad ve özgeçmiş Emre İpekçi'ye aittir
