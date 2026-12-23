import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
const kalem = (i, v = ['', '', '', '']) => `<div class="kalem" data-kalem><span class="kalem-no">${i}.</span>${[['Boy (cm)', 'boy'], ['En (cm)', 'en'], ['Yükseklik (cm)', 'yuk'], ['Adet', 'adet']].map(([a, n], j) => `<label>${a}<input type="number" inputmode="decimal" min="0" step="any" data-${n} value="${v[j]}"></label>`).join('')}<button type="button" class="kalem-sil" data-sil aria-label="${i}. kalemi sil">Sil</button></div>`;
export default {
  dosya: 'ucrete-esas-agirlik.html', ust: 'araclar.html', baslik: 'Ücrete esas ağırlık (chargeable weight)', js: ['ucrete-esas-agirlik'],
  aciklama: 'Yükünüzün ölçüsünü ve tartısını yazın; deniz, kara ve hava yolunda navlunun hangi ağırlık üzerinden hesaplanacağını görün.',
  govde: `${kutuBaslik({ ad: 'Ücrete esas ağırlık', renk: 'var(--mavi)', sira: 3 })}
<section class="orta uc">
<div class="uc-sol"><p class="uc-giris">Navlunu bazen tartı belirler, bazen kaplanan yer. İkisinden ağır basan, ücrete esas ağırlıktır.</p>
<form id="uc-form" novalidate><fieldset><legend>Yük kalemleri</legend><div data-kalemler>${kalem(1, [120, 80, 100, 3])}</div><button type="button" class="dugme cizgi" data-ekle>Kalem ekle</button></fieldset>
<label class="uc-kg">Toplam tartı (kg)<input type="number" inputmode="decimal" min="0" step="any" name="kg" value="600"></label></form>
<p class="uc-toplam">Toplam hacim <b data-m3></b>, üst üste konamazsa dorsede <b data-ldm></b> lademetre yer tutar.</p></div>
<div class="uc-sag">
<fieldset class="uc-yol"><legend class="gizli">Taşıma türü</legend>${['Deniz yolu', 'Kara yolu', 'Hava yolu'].map((y, i) => `<label class="sec"><input type="radio" name="yol" value="${i}"${i === 1 ? ' checked' : ''}><span>${y}</span></label>`).join('')}</fieldset>
<svg class="terazi" viewBox="0 0 520 330" role="img" aria-labelledby="terazi-ad"><title id="terazi-ad">Tartı ile hacmi karşılaştıran terazi</title>
<path d="M246 86h28l10 206h-48z" fill="#0b3f47"/><rect x="170" y="292" width="180" height="18" fill="#0b3f47"/>
<g class="kol" data-kol><path d="M58 72 260 58l202 14v14L260 82 58 86z" fill="#10242b"/><circle cx="260" cy="72" r="15" fill="#efb32a"/></g>
<g class="kefe" data-kefe="0"><path d="M72 80 24 190M72 80l48 110" stroke="#10242b" stroke-width="3"/><path d="M14 190h116l-18 18H32z" fill="#10242b"/><g data-agirlik><path d="M42 190v-34q0-8 8-8h44q8 0 8 8v34z" fill="#5d6f76"/><path d="M62 148v-10q0-10 10-10t10 10v10" fill="none" stroke="#5d6f76" stroke-width="7"/><text x="72" y="177" text-anchor="middle" fill="#fff" font-size="21" font-weight="750">kg</text></g></g>
<g class="kefe" data-kefe="1"><path d="M448 80l-48 110M448 80l48 110" stroke="#10242b" stroke-width="3"/><path d="M390 190h116l-18 18h-80z" fill="#10242b"/><g data-kutu><path d="M414 128h68v62h-68z" fill="#d39c5c"/><path d="M414 128h68v62h-68zM442 128h12v20h-12z" fill="none" stroke="#7a4d1c" stroke-width="3"/><text x="448" y="177" text-anchor="middle" fill="#3b240b" font-size="21" font-weight="750">m³</text></g></g>
<g class="terazi-yazi" text-anchor="middle" font-size="19"><text x="72" y="262">Tartı</text><text x="72" y="288" font-weight="750" data-t0></text><text x="448" y="262">Hacmin karşılığı</text><text x="448" y="288" font-weight="750" data-t1></text></g></svg>
<p class="uc-sonuc" aria-live="polite"><span data-yol-ad>Kara yolunda</span> ücrete esas ağırlık <b data-esas></b><small data-neden></small></p>
<ul class="ucret-sonuc" data-uc-hepsi aria-label="Üç taşıma türü birlikte"></ul></div>
</section>
${aracAlt({
    baslik: 'Neden iki ölçü var?',
    metin: `<p>Bir kilo pamukla bir kilo demir aynı ağırlıktadır ama pamuk çok daha fazla yer kaplar. Araç ya ağırlık sınırına ya hacim sınırına önce ulaşır. Parsiyel taşımada aynı aracı paylaşan yükler arasında navlunu adil bölmek için her yükün iki değeri karşılaştırılır, büyük olan alınır.</p>
<p>Bir metreküp deniz yolunda 1000 kg, kara yolunda 333 kg, hava yolunda 167 kg sayılır. Kargo firmalarının desi hesabı da aynı mantıkla çalışır.</p>
<p>Hava yolunda bir ayrıntı daha var: yükün çevresine başka ürün konamıyorsa ölçüler, konteynerin iç ölçülerine kadar uzatılarak hesaplanabilir.</p>
<p class="kaynak">Emre İpekçi’nin 2 Nisan 2019 tarihli yazısından özetlendi. Lademetre: taban alanı bölü 2,4 metre dorse genişliği.</p>`,
    yazilar: ['ucrete-esas-agirlik-chargeable-weight', 'kara-operasyon-sureci-html', 'tasimacilik-modelleri-ve-intermodal-tasimacilik'], bu: 'ucrete-esas-agirlik.html',
  })}
<template id="kalem-kalip">${kalem(0)}</template>`,
};
