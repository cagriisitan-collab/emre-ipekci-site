import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
const kalem = (i, v = ['', '', '', '']) => `<div class="kalem" data-kalem><span class="kalem-no">${i}.</span>${[['Boy (cm)', 'boy'], ['En (cm)', 'en'], ['Yükseklik (cm)', 'yuk'], ['Adet', 'adet']].map(([a, n], j) => `<label>${a}<input type="number" inputmode="decimal" min="0" step="any" data-${n} value="${v[j]}"></label>`).join('')}<button type="button" class="kalem-sil" data-sil aria-label="${i}. kalemi sil">Sil</button></div>`;
export default (v) => ({
  dosya: 'ucrete-esas-agirlik.html', ust: 'araclar.html', baslik: 'Ücrete esas ağırlık (chargeable weight)', js: ['ucrete-esas-agirlik'],
  aciklama: 'Yükünüzün ölçüsünü ve tartısını yazın; deniz, kara ve hava yolunda navlunun hangi ağırlık üzerinden hesaplanacağını görün.',
  govde: `${kutuBaslik({ ad: 'Ücrete esas ağırlık', renk: '#1f63a8', sira: 3 })}
<section class="orta uc">
<div class="uc-sol"><p class="uc-giris">Navlunu bazen tartı belirler, bazen kaplanan yer. İkisinden ağır basan, ücrete esas ağırlıktır.</p>
<form id="uc-form" novalidate><fieldset><legend>Yük kalemleri</legend><div data-kalemler>${kalem(1, [120, 80, 100, 3])}</div><button type="button" class="dugme cizgi" data-ekle>Kalem ekle</button></fieldset>
<label class="uc-kg">Toplam tartı (kg)<input type="number" inputmode="decimal" min="0" step="any" name="kg" value="600"></label></form>
<p class="uc-toplam">Toplam hacim <b data-m3></b>, üst üste konamazsa dorsede <b data-ldm></b> lademetre yer tutar.</p></div>
<div class="uc-sag">
<fieldset class="uc-yol"><legend class="gizli">Taşıma türü</legend>${['Deniz yolu', 'Kara yolu', 'Hava yolu'].map((y, i) => `<label class="sec"><input type="radio" name="yol" value="${i}"${i === 1 ? ' checked' : ''}><span>${y}</span></label>`).join('')}</fieldset>
<canvas class="terazi" id="terazi" role="img" aria-label="Tartı ile hacmi karşılaştıran terazi; ağır basan kefe aşağı iner"></canvas>
<p class="uc-sonuc" aria-live="polite"><span data-yol-ad>Kara yolunda</span> ücrete esas ağırlık <b data-esas></b><small data-neden></small></p>
<ul class="ucret-sonuc" data-uc-hepsi aria-label="Üç taşıma türü birlikte"></ul></div>
</section>
${aracAlt(v, {
    baslik: 'Neden iki ölçü var?',
    metin: `<p>Bir kilo pamukla bir kilo demir aynı ağırlıktadır ama pamuk çok daha fazla yer kaplar. Araç ya ağırlık sınırına ya hacim sınırına önce ulaşır. Parsiyel taşımada aynı aracı paylaşan yükler arasında navlunu adil bölmek için her yükün iki değeri karşılaştırılır, büyük olan alınır.</p>
<p>Bir metreküp deniz yolunda 1000 kg, kara yolunda 333 kg, hava yolunda 167 kg sayılır. Kargo firmalarının desi hesabı da aynı mantıkla çalışır.</p>
<p>Hava yolunda bir ayrıntı daha var: yükün çevresine başka ürün konamıyorsa ölçüler, konteynerin iç ölçülerine kadar uzatılarak hesaplanabilir.</p>
<p class="kaynak">Emre İpekçi’nin 2 Nisan 2019 tarihli yazısından özetlendi. Lademetre: taban alanı bölü 2,4 metre dorse genişliği.</p>`,
    yazilar: ['ucrete-esas-agirlik-chargeable-weight', 'kara-operasyon-sureci-html', 'tasimacilik-modelleri-ve-intermodal-tasimacilik'], bu: 'ucrete-esas-agirlik.html',
  })}
<template id="kalem-kalip">${kalem(0)}</template>`,
});
