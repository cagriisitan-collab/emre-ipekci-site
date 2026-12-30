import { aracAlt } from './_araclar.mjs';
import { YERLER, GRUPLAR, RENKLER, KAYNAK, disAdres } from '../veri/gemi.mjs';
const ilk = YERLER[0], dis = `target="_blank" rel="noopener"`;
const yer = (y) => `<label class="gh-yer"><input type="radio" name="yer" value="${y.kisa}"${y === ilk ? ' checked' : ''}><span>${y.ad}</span></label>`;
const ok = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M22 2 14.5 22 11 13 2 9.5z"/></svg>';
const tamEkran = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
export default (v) => ({
  dosya: 'gemi-haritasi.html', baslik: 'Gemi haritası', sinif: 'genis', js: ['gemi-haritasi'], cerceve: KAYNAK,
  aciklama: 'Karadeniz’den Süveyş’e, Samsun Limanı’ndan Şanghay’a gemilerin şu anki yerini canlı haritada izleyin; renklerin ve kısaltmaların anlamını öğrenin.',
  govde: `<section class="gh" id="gh" data-hal="kapali">
<div class="gh-sol"><h1>Gemi haritası</h1>
<div class="gh-liste" role="group" aria-label="Haritada gösterilecek yer">${GRUPLAR.map((g, i) => `<fieldset><legend>${g}</legend>${YERLER.filter((y) => y.grup === i).map(yer).join('')}</fieldset>`).join('')}</div></div>
<noscript><ul class="gh-bag">${YERLER.map((y) => `<li><a href="${disAdres(y)}" ${dis}>${y.ad}</a></li>`).join('')}</ul></noscript>
<div class="gh-harita" data-harita><canvas data-dunya aria-hidden="true"></canvas><p class="gh-bekle" aria-live="polite" data-bekle></p></div>
<div class="gh-cubuk">
<div class="gh-anlat" aria-live="polite"><h2 data-ad>${ilk.ad}</h2><p data-metin>${ilk.metin}</p></div>
<div class="gh-dugme"><button type="button" class="dugme kirmizi" data-ac>Canlı haritayı aç</button><button type="button" class="dugme cizgi" data-tam hidden>${tamEkran}<span>Tam ekran</span></button><button type="button" class="dugme cizgi" data-kapat-harita hidden>Haritayı kapat</button></div>
<p class="gh-not"><span data-not>Canlı haritayı açınca MarineTraffic IP adresinizi görür, çerez bırakabilir.</span> <a data-dis href="${disAdres(ilk)}" ${dis}>MarineTraffic’in sitesinde açın</a></p>
<label class="tik gh-hep"><input type="checkbox" data-hep> Bundan sonra kendiliğinden açılsın</label>
<p class="gh-saglayan">Canlı haritayı <a href="${KAYNAK}/" ${dis}>MarineTraffic</a> sağlar. Eğitim içindir, ticari amaçla kullanılmaz. <span lang="en">Live map provided by MarineTraffic. For educational, non-commercial use only.</span></p>
</div>
</section>
<section class="orta gh-oku" aria-labelledby="gh-oku-b">
<h2 id="gh-oku-b">Harita nasıl okunur?</h2>
<div class="gh-uc">
<div><h3>Rengi türünü söyler</h3><ul class="gh-renk">${RENKLER.map(([k, r, tr, en]) => `<li style="--r:${r};--c:url(#g-${k})">${ok}<span>${tr}${en.toLowerCase() === tr.toLowerCase() ? '' : ` <span lang="en">${en}</span>`}</span></li>`).join('')}</ul></div>
<div><h3>Şekli durumunu söyler</h3><ul class="gh-sekil"><li>${ok}<span>Ok: gemi yolda, burnu gittiği yönü gösteriyor.</span></li><li><i></i><span>Yuvarlak: gemi duruyor; demirli ya da rıhtıma bağlı.</span></li><li><b></b><span>Beyaz alan deniz, gri alan karadır.</span></li></ul><p>Haritanın köşesinden açılan süzgeç (<span lang="en">Vessel filters</span>) türleri açıp kapatır. Yalnız <span lang="en">Container</span> seçili kalınca kutuların dünyadaki yolu ortaya çıkar.</p></div>
<div><h3>Gemi kartındaki sözcükler</h3><dl class="gh-soz"><dt lang="en">Destination</dt><dd>Varış yeri. Çoğu gemi beş harfli liman koduyla yazar; Samsun’un kodu TRSSX.</dd><dt lang="en">Speed / Course</dt><dd>Hız ve rota. 1 knot (kn) saatte 1,852 kilometredir.</dd><dt lang="en">Draught</dt><dd>Su çekimi, geminin suya batan derinliği. Yük aldıkça artar.</dd><dt lang="en">Underway, At anchor, Moored</dt><dd>Yolda, demirli, rıhtıma bağlı.</dd><dt lang="en">View vessel details</dt><dd>Geminin MarineTraffic’teki sayfasını açar: fotoğrafları, ölçüleri, son uğradığı limanlar.</dd></dl></div>
</div>
</section>
${aracAlt(v, {
    baslik: 'Gemi yerini nasıl bildiriyor?',
    metin: `<p>Gemilerde AIS adında bir verici bulunur; Türkçesi otomatik tanımlama sistemi. Yoldaki gemi yerini, hızını ve yönünü birkaç saniyede bir, adını ve varış limanını birkaç dakikada bir telsizle yayınlar. Kıyıdaki alıcılar ve uydular bu yayını toplar, harita da böyle çizilir.</p>
<p>Uluslararası sefer yapan 300 gros ton ve üstü gemiler, iç sefer yapan 500 gros ton ve üstü yük gemileri ve bütün yolcu gemileri bu cihazı taşımak zorundadır.</p>
<p>Haritada görünmeyen gemi yok demek değildir. Açık denizde yayın geç gelebilir, cihaz kapatılabilir. Varış limanını mürettebat elle yazdığı için eski sefer de kalmış olabilir. Harita öğrenmek ve izlemek içindir, seyirde kullanılmaz.</p>
<p class="kaynak">Canlı harita: <a href="${KAYNAK}/" ${dis}>MarineTraffic</a>. Taşıma zorunluluğu: IMO, SOLAS bölüm V, kural 19. Dünya haritasının kıyıları: Natural Earth.</p>`,
    yazilar: ['denizyolu-tasimaciligi-html', 'turkiyede-konteyner-tasimaciligi', 'dunyada-konteyner-tasimaciligi-html'], bu: 'gemi-haritasi.html',
  })}`,
});
