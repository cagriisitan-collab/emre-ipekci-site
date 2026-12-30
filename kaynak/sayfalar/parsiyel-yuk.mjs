import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { MASRAF, KONTEYNER, KAP, ORNEK, paylar } from '../js/parca/parsiyel.js';
import { TERIM } from '../veri/incoterms.mjs';

const O = ORNEK[0], P = paylar(O.terim), sayac = (ad, k, v) => `<label>${ad}<input type="number" inputmode="decimal" min="0" step="any" data-${k} value="${v}"></label>`;
const yuk = (y, i) => `<div class="pr-yuk" data-parti><b class="pr-harf" aria-hidden="true">${'ABCDEFGH'[i]}</b><label class="pr-kap">Kap<select data-kap>${Object.entries(KAP).map(([k, [ad]]) => `<option value="${k}"${k === y.kap ? ' selected' : ''}>${ad}</option>`).join('')}</select></label>${sayac('Adet', 'adet', y.adet)}${sayac('Boy (cm)', 'boy', y.boy)}${sayac('En (cm)', 'en', y.en)}${sayac('Yükseklik (cm)', 'yuk', y.yuk)}${sayac('Birinin tartısı (kg)', 'kg', y.kg)}<label class="tik"><input type="checkbox" data-tek${y.tek ? ' checked' : ''}> İstiflenemez</label><button type="button" class="kalem-sil" data-sil aria-label="${'ABCDEFGH'[i]} yükünü sil">Sil</button></div>`;
export default (v) => ({
  dosya: 'parsiyel-yuk.html', ust: 'araclar.html', baslik: 'Parsiyel yük masrafı', js: ['parsiyel-yuk'],
  aciklama: 'Bir konteyneri paylaşan yükleri yazın; her birinin hacme mi tartıya mı göre ücretlendiğini, teslim şekline göre satıcının ve alıcının ne ödediğini görün.',
  govde: `${kutuBaslik({ ad: 'Parsiyel yük masrafı', kutu: 'parsiyel', sira: 10 })}
<section class="orta pr">
<p class="uc-giris">Konteynerini tek başına dolduramayanlar aynı kutuyu paylaşır. Masraf, her yükün kapladığı yere ya da tartısına göre bölünür; hangisi büyükse ona.</p>
<form id="pr-form" novalidate>
<fieldset class="pr-terim"><legend>Teslim şekli</legend><div class="inco-grup">${Object.keys(TERIM).map((k) => `<label class="inco-sec"><input type="radio" name="terim" value="${k}"${k === O.terim ? ' checked' : ''}><span>${k}</span></label>`).join('')}</div></fieldset>
<fieldset class="pr-masraf"><legend>Ton ya da metreküp başına masraf (USD)</legend><ol>${MASRAF.map(([ad], i) => `<li class="${P[i] === 'S' ? 'S' : 'A'}" data-masraf><label>${ad}<input type="number" inputmode="decimal" min="0" step="any" name="f${i}" value="${O.fiyat[i]}"></label><span data-kim>${P[i] === 'S' ? 'satıcı öder' : 'alıcı öder'}</span></li>`).join('')}</ol><p class="pr-not" data-not></p></fieldset>
<fieldset class="pr-yukler"><legend>Konteyneri paylaşan yükler</legend><div data-yukler>${O.yukler.map(yuk).join('')}</div>
<p class="pr-dugme"><button type="button" class="dugme cizgi" data-ekle>Yük ekle</button><span>Ders notundaki örnekler:</span>${ORNEK.map((o, i) => `<button type="button" class="pr-ornek" data-ornek="${i}">${o.ad}</button>`).join('')}</p></fieldset>
<fieldset class="pr-kont"><legend>Konteyner</legend>${Object.entries(KONTEYNER).map(([k, [ad]]) => `<label class="sec"><input type="radio" name="kont" value="${k}"${k === O.kont ? ' checked' : ''}><span>${ad}</span></label>`).join('')}</fieldset>
</form>
<div class="pr-cizim"><canvas id="pr-tuval" role="img" aria-label="Konteynerin yandan kesiti; her yük hacmi kadar yer kaplar"></canvas><p data-dolu aria-live="polite"></p></div>
<div class="pr-sonuc"><div class="tablo-kap" tabindex="0" role="region" aria-label="Yüklerin masrafı"><table class="pr-tablo"><thead><tr><th scope="col">Yük</th><th scope="col">Hacim</th><th scope="col">Tartı</th><th scope="col">Ücrete esas</th><th scope="col">Satıcı öder</th><th scope="col">Alıcı öder</th></tr></thead><tbody data-satirlar></tbody><tfoot data-toplam></tfoot></table></div>
<div class="pr-cozum" data-cozum aria-live="polite"></div></div>
</section>
${aracAlt(v, {
    baslik: 'Hesap nasıl yapılıyor?',
    metin: `<p>Deniz yolunda bir metreküp, bir ton sayılır. Hafif ama iri yük hacminden, küçük ama ağır yük tartısından ücretlenir. Çıkan sayı, ton ya da metreküp başına masrafla çarpılır.</p>
<p>İstiflenemeyen yükün üstüne başka bir şey konamaz. Bu yüzden yüksekliği, konteynerin iç yüksekliği kadar sayılır: 40’lık yüksek konteynerde 2,69 metre. Çizimdeki taralı alan, kullanılamayan ama parası ödenen yerdir.</p>
<p>Hangi masrafı kimin ödediğini teslim şekli belirler. CPT, CIP, CFR ve CIF’te varış ülkesindeki lokal masraf taşıma sözleşmesine bağlıdır; burada alıcıya yazıldı. Her iki taraf kendi deposundaki yüklemeyi ve boşaltmayı kendisi yapar, gümrük vergisi ve sigorta hesaba katılmaz.</p>
<p class="kaynak">Yöntem ve iki örnek, Emre İpekçi’nin Konteyner Operasyonları ders notundan. Teslim şekillerinin ayrıntısı <a href="incoterms.html">Incoterms 2020</a> sayfasında.</p>`,
    yazilar: ['konteyner-tasimaciligi-html', 'ucrete-esas-agirlik-chargeable-weight', 'freight-forwarder-nedir-html'], bu: 'parsiyel-yuk.html',
  })}
<template id="yuk-kalip">${yuk({ kap: 'koli', adet: 10, boy: 60, en: 40, yuk: 40, kg: 15 }, 0)}</template>`,
});
