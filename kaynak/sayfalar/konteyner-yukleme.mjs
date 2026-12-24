import { aracAlt, KONT } from './_araclar.mjs';
const sec = (v, a, ek = '') => `<label class="sec"><input type="radio" name="birim" value="${v}"${v === 'y40' ? ' checked' : ''}><span>${a}${ek ? `<small>${ek}</small>` : ''}</span></label>`;
const al = (ad, n, v, o = '') => `<label class="yk-al">${ad}<input type="number" inputmode="decimal" name="${n}" value="${v}" min="0" step="any"${o}></label>`;
export default (v) => ({
  dosya: 'konteyner-yukleme.html', ust: 'araclar.html', baslik: 'Konteyner yükleme', sinif: 'genis', js: ['konteyner-yukleme'],
  aciklama: 'Kolinizin ya da paletinizin ölçüsünü yazın; 20’lik, 40’lık, yüksek konteynere ve tır dorsesine kaç tane sığdığını üç boyutlu görün.',
  govde: `<section class="yk">
<div class="yk-sahne"><canvas id="yk-tuval" tabindex="0" role="img" aria-label="Yüklenen konteynerin üç boyutlu görünümü. Ok tuşlarıyla çevrilebilir."></canvas><p class="yk-ipucu">Çevirmek için sürükleyin</p><p class="yk-rozet" data-rozet aria-hidden="true"></p><button type="button" class="dugme petrol yk-yeniden" data-yeniden>Baştan yükle</button></div>
<div class="yk-sonuc"><h1>Konteyner yükleme</h1>
<p class="yk-sayi" data-sayi aria-live="polite"><b>550</b> koli</p><p class="yk-birim" data-birim-ad>40’lık konteyner</p>
<p class="yk-mesaj" data-mesaj aria-live="polite"></p>
<div class="yk-bar" data-hacim><strong>Hacim</strong><b></b><i></i><span></span></div>
<div class="yk-bar" data-agirlik><strong>Ağırlık</strong><b></b><i></i><span></span></div></div>
<form class="yk-form" id="yk-form" novalidate>
<fieldset class="yk-birimler"><legend>Neye yüklüyoruz?</legend>${sec('y20', '20’lik')}${sec('y40', '40’lık')}${sec('hc', '40’lık yüksek')}${sec('dorse', 'Tır dorsesi')}</fieldset>
<fieldset class="yk-kutu"><legend>Ne yüklüyoruz?</legend>
<label class="yk-al genis">Örnek yük<select name="hazir"><option value="koli">Koli, 60 × 40 × 40 cm</option><option value="buyuk">Büyük koli, 120 × 80 × 80 cm</option><option value="euro">Euro palet, 120 × 80 × 145 cm</option><option value="genis">Geniş palet, 120 × 100 × 145 cm</option><option value="ozel">Kendi ölçülerim</option></select></label>
${al('Boy (cm)', 'boy', 60)}${al('En (cm)', 'en', 40)}${al('Yükseklik (cm)', 'yuk', 40)}${al('Ağırlık (kg)', 'kg', 15)}${al('Adet', 'adet', '', ' placeholder="En çok"')}${al('Arada pay (cm)', 'pay', 0)}
</fieldset>
<fieldset class="yk-kural"><legend>Nasıl dizelim?</legend><label class="tik"><input type="checkbox" name="ustuste" checked> Üst üste konabilir</label><label class="tik"><input type="checkbox" name="yatir"> Yan yatırılabilir</label><button type="button" class="dugme cizgi" data-kopyala>Bu yüklemenin bağlantısını kopyala</button></fieldset>
</form>
</section>
${aracAlt(v, {
    baslik: 'Sayı ne söylüyor, ne söylemiyor?',
    metin: `<p>Araç kutuları ardı ardına dizerek kuramsal üst sınırı bulur. Üst üste konabiliyorsa en iyi katı tekrarlar; yan yatırılabiliyorsa kat kat, enine ve boyuna dizilimi deneyip en çok alanı seçer.</p>
<p>Gerçek yüklemede ağırlığın tabana dengeli dağılması, alttaki kutunun üsttekini taşıması ve yükün sabitlenmesi gerekir; bunlar burada hesaplanmaz. Kara yolunda izin verilen yüklü ağırlık da konteynerin kendi sınırından düşük olabilir: <a href="ucrete-esas-agirlik.html">Emre Hoca’nın yazısı</a> 40’lık konteyner için 26 ton der.</p>`,
    tablo: `<div class="tablo-kap" tabindex="0" role="region" aria-label="Taşıma birimlerinin ölçüleri"><table><caption>Hesapta kullanılan iç ölçüler</caption><thead><tr><th>Birim</th><th>Uzunluk</th><th>En</th><th>Yükseklik</th><th>Kapı, en × yükseklik</th><th>Hacim</th><th>Yük sınırı</th></tr></thead><tbody>${KONT.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((h, i) => `<td data-ad="${['Uzunluk', 'En', 'Yükseklik', 'Kapı, en × yükseklik', 'Hacim', 'Yük sınırı'][i]}">${h}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="kaynak">Konteyner değerleri Hapag-Lloyd’un örnek ölçüleridir; üreticiye ve yapım yılına göre birkaç santim değişir. Dorse ölçüleri yaklaşıktır.</p>`,
    yazilar: ['konteyner-tasimaciligi-html', 'intermodal-tasimacilik-konteyner', 'ucrete-esas-agirlik-chargeable-weight'], bu: 'konteyner-yukleme.html',
  })}`,
});
