# Rota verisi

Rota hesabı hiçbir dış servise bağlanmaz. Dünyanın deniz, kara ve demir yolu ağı, limanları, havalimanları ve kentleri önceden küçültülüp `varlik/veri/rota/` klasörüne yazılır; yol ziyaretçinin tarayıcısında aranır (`kaynak/js/parca/rota-motor.js`).

Veriyi baştan kurmak için:

```
sh kaynak/rota-veri/hepsi.sh ~/rota-veri
```

Ham dosyalar (yaklaşık 200 MB) verilen klasöre iner, sonuç `varlik/veri/rota/` klasörüne yazılır. `python3` (numpy, scipy, shapely, pillow), bir C derleyicisi, `node` ve `curl` gerekir; bir iki dakika sürer. Aynı ham dosyalar hep aynı sonucu verir.

| Betik | Ne yapar |
| --- | --- |
| `indir.sh` | Ham dosyaları indirir |
| `yerler.py` | Kentleri okur, Türkçe adlarını koyar |
| `kara_demir.py` | Kara ve demir yolu ağını kurar. Sonradan açılan yollar ve kapalı sınırlar `yolhazir.py` ile `raykur.py` içinde |
| `deniz_kur.py` | Limanları su üstünden deniz ağına bağlar, ağı küçültür. Boğaz ve kanallar `deniz.py` içinde |
| `yaz.py`, `gar.py`, `hub.py` | Ağları, limanları ve aktarma noktalarını sitenin okuduğu kısa metne çevirir (`kod.py`) |
| `yeryaz.py` | Aranabilir yer listeleri: kentler, limanlar, havalimanları |
| `harita.mjs` | Haritanın kıyıları, sınırları ve ülke adları |

Konteyner limanları `kont_liman.py`, limanların görünen adları `liman_ad.py` içinde elle tutulur. Kaynaklar ve lisanslar `LISANS.txt` dosyasında; bu dosya verinin yanına da kopyalanır.
