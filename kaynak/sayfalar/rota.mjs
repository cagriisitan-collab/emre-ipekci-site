import { aracAlt, rotaYerleri } from './_araclar.mjs';
import { TUR, KAPANIR, TAKIM, yolRenk } from '../veri/rota.mjs';
import { sayi } from '../js/parca/metin.js';

const kat = (k) => (Array.isArray(k) ? k.map((x) => sayi(x, x % 1 ? 1 : 0)).join(' / ') : sayi(k, k % 1 ? 1 : 0));
const say = (ad, ac, k, d, birim) => `<label class="rv-say"><span>${ac}</span><input type="number" inputmode="decimal" min="0" step="any" name="${ad}" data-v="${k}" value="${d}"><i>${birim}</i></label>`;
const svg = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
export default (v) => ({
  dosya: 'rota.html', ust: 'araclar.html', baslik: 'Rota ve CO₂ hesabı', sinif: 'genis', js: ['rota'],
  aciklama: 'Dünyanın iki noktası arasında deniz, demir, kara ve hava yolunu süre, mesafe ve karbon salımıyla karşılaştırın; Süveyş ya da Panama kapanınca yolun nasıl uzadığını görün.',
  govde: `<section class="rt" id="rt">
<div class="rt-sol">
<h1>Rota ve CO₂ hesabı</h1>
<form class="rt-form" id="rt-form" action="${v.canli ? '/rota/' : 'rota.html'}" novalidate>
${rotaYerleri()}
<div class="rt-sira1"><label class="rt-ton">Yük (ton)<input type="number" inputmode="decimal" name="t" min="0.1" max="500000" step="any" value="20"></label>
<fieldset class="rt-tur"><legend>Taşıma türleri</legend>${Object.entries(TUR).map(([k, [ad]]) => `<label class="sec" style="${yolRenk(k)}"><input type="checkbox" name="m" value="${k}" checked><span><i></i>${ad}</span></label>`).join('')}</fieldset></div>
<details class="rt-gecit" data-gecit><summary>Geçitleri kapatıp deneyin</summary><div class="rt-gecitler">${KAPANIR.map(([k, ad]) => `<label class="tik"><input type="checkbox" name="k" value="${k}"> ${ad}</label>`).join('')}<label class="tik rt-kuzey"><input type="checkbox" name="kuzey" value="1"> Kuzey Deniz Rotası açık olsun</label></div><p>İşaretlediğiniz yerden gemi geçemez. Haritadaki sarı noktalara dokunmak da aynı işi görür.</p></details>
</form>
<div class="rt-durum" data-durum aria-live="polite"><noscript>Hesap tarayıcınızda yapılır; çalışması için JavaScript açık olmalı.</noscript></div>
<div class="rt-sonuc" data-sonuc hidden>
<div class="rt-bas"><h2 data-baslik></h2><select class="rt-sirala" data-sirala aria-label="Sıralama"><option value="co2">Önce az salım</option><option value="saat">Önce hızlı</option><option value="km">Önce kısa</option><option value="aktarma">Önce az aktarma</option></select></div>
<ol class="rt-liste" data-liste></ol>
<ul class="rt-yok" data-yok></ul>
<p class="rt-kiyas" data-kiyas></p>
<p class="rt-pay"><button type="button" class="dugme cizgi" data-kopyala>Bu hesabın bağlantısını kopyala</button><span aria-live="polite" data-kopya></span></p>
</div>
</div>
<div class="rt-harita" data-harita role="group" aria-label="Rota haritası"><canvas role="img" aria-label="Seçilen yolun dünya haritasındaki çizgisi"></canvas>
<div class="rt-dugme"><button type="button" data-buyut aria-label="Yakınlaş" title="Yakınlaş">${svg('<path d="M12 5v14M5 12h14"/>')}</button><button type="button" data-kucult aria-label="Uzaklaş" title="Uzaklaş">${svg('<path d="M5 12h14"/>')}</button><button type="button" data-sigdir aria-label="Yolun tamamını göster" title="Yolun tamamını göster">${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}</button></div>
</div>
</section>
<section class="orta rt-varsay" aria-labelledby="rv-b">
<h2 id="rv-b">Hesabın varsayımları</h2>
<p>Sonuçlar öğrenmek ve kabaca karşılaştırmak içindir. Sayıları değiştirin, hesap yenilensin.</p>
<form id="rv-form" novalidate>
<fieldset class="rv-takim"><legend>Salım katsayıları</legend><div class="rv-sec">${Object.entries(TAKIM).map(([k, t], i) => `<label class="sec"><input type="radio" name="takim" value="${k}"${i ? '' : ' checked'}><span>${t.ad}</span></label>`).join('')}</div>
<div class="tablo-kap"><table class="rv-tablo"><caption>Bir tonu bir kilometre taşımanın salımı, gram CO₂e</caption><thead><tr><td></td>${Object.values(TAKIM).map((t) => `<th scope="col">${t.ad}</th>`).join('')}</tr></thead><tbody>
${[['Deniz, 3.000 km’ye kadar / üstü', 'deniz'], ['Demir yolu', 'demir'], ['Kara yolu, 34-40 tonluk tır', 'kara'], ['Hava, 1.500 km’ye kadar / üstü', 'hava']].map(([ad, k]) => `<tr><th scope="row">${ad}</th>${Object.values(TAKIM).map((t) => `<td data-ad="${t.ad}">${kat(t[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></fieldset>
<fieldset class="rv-hiz"><legend>Hız</legend>${say('h1', 'Gemi', 'deniz', 26, 'km/sa')}${say('h2', 'Tren', 'demir', 35, 'km/sa')}${say('h3', 'Tır', 'kara', 65, 'km/sa')}${say('h4', 'Tırın günlük sürüşü', 'gunluk', 9, 'saat')}${say('h5', 'Uçak', 'hava', 800, 'km/sa')}</fieldset>
<fieldset class="rv-hiz"><legend>Bekleme</legend>${say('b1', 'Limanda aktarma', 'liman', 24, 'saat')}${say('b2', 'Garda aktarma', 'gar', 12, 'saat')}${say('b3', 'Havalimanında aktarma', 'havalimani', 6, 'saat')}${say('b4', 'Sınır kapısı', 'sinir', 6, 'saat')}</fieldset>
</form>
</section>
${aracAlt(v, {
    baslik: 'Yol nasıl bulunuyor?',
    metin: `<p>Deniz yolu, gemilerin kullandığı hatlardan kurulmuş bir ağ üzerinde aranır; açık denizde gemi, yeryüzünde en kısa çizgi olan büyük çember boyunca gider. Kara ve demir yolu, ana yolların ve hatların ağında aranır. Uçak iki havalimanı arasında düz uçar, mesafesine salım hesaplarının kuralı gereği 95 km eklenir.</p>
<p>Gemi için iki uçtaki limanlar, kara yolu kısalacak biçimde seçilir. Gemilerin ve trenlerin sefer günleri, navlun, liman yoğunluğu ve gümrük işlemleri hesaba katılmaz. Limandaki elleçlemenin salımı da dışarıdadır.</p>
<p>Kapalı kara sınırları (Türkiye-Ermenistan, Ermenistan-Azerbaycan, Rusya-Ukrayna, Hindistan-Pakistan gibi) geçilmez, çatışma bölgelerinden kaçınılır. Avrupa Birliği içinde sınırda beklenmez. Sınırların durumu değişebilir; gerçek bir sevkiyattan önce taşıyıcıya sorun.</p>
<p class="kaynak">Deniz yolu ağı: Eurostat SeaRoute (EUPL 1.2). Kara ve demir yolları, kıyılar: Natural Earth. Limanlar: NGA World Port Index. Havalimanları: OurAirports. Kentler: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0). Salım katsayıları: Smart Freight Centre, GLEC Framework 3.2, Ekim 2025 (konteynerde kutu başına 10 ton); Avrupa Çevre Ajansı, 2018 ortalamaları.</p>`,
    yazilar: ['tasimacilik-modelleri-ve-intermodal-tasimacilik', 'denizyolu-tasimaciligi-html', 'kara-operasyon-sureci-html'], bu: 'rota.html',
  })}`,
});
