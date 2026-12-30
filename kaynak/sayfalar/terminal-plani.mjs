import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { SISTEM, VINC } from '../js/parca/terminal.js';
import { sayi } from '../js/parca/metin.js';

const say = (ad, n, v, adim, enAz = 0) => `<label>${ad}<input type="number" inputmode="numeric" min="${enAz}" step="${adim}" name="${n}" value="${v}"></label>`;
const kat = (k) => Object.entries(k).map(([n, y]) => `${n} kat: ${sayi(y)}`).join(', ');
export default (v) => ({
  dosya: 'terminal-plani.html', ust: 'araclar.html', baslik: 'Konteyner terminali planı', js: ['terminal-plani'],
  aciklama: 'Gemideki hareket sayısını, vinçleri ve sahada duracak konteyneri yazın; geminin kaç saatte biteceğini, kaç çekici ve istif vinci gerektiğini, sahanın kaç hektar tuttuğunu beş ayrı düzende görün.',
  govde: `${kutuBaslik({ ad: 'Terminal planı', kutu: 'terminal', sira: 13 })}
<section class="orta tp">
<p class="uc-giris">Aynı yük, seçtiğiniz ekipmana göre çok farklı büyüklükte bir saha ister. Rıhtımı ve yükü yazın, beş saha düzenini karşılaştırın.</p>
<form id="tp-form" novalidate>
<fieldset class="tp-rihtim"><legend>Rıhtım</legend><div class="tp-tur">${Object.entries(VINC).map(([k, [ad]], i) => `<label class="sec"><input type="radio" name="vinc" value="${k}"${i ? '' : ' checked'}><span>${ad}</span></label>`).join('')}</div>${say('Gemideki hareket (yükleme ve boşaltma)', 'hareket', 1200, 50, 1)}${say('Vinç sayısı', 'adet', 3, 1, 1)}<label class="tp-hiz"><span>Bir vincin saatteki hareketi: <output data-hiz>27</output></span><input type="range" name="hiz" min="25" max="30" value="27"></label></fieldset>
<fieldset class="tp-saha"><legend>Saha</legend>${say('Aynı anda duracak konteyner (TEU)', 'teu', 6000, 250, 1)}<p>20’lik konteyner 1 TEU, 40’lık 2 TEU sayılır.</p></fieldset>
<fieldset class="tp-sis"><legend>Saha düzeni</legend>${Object.entries(SISTEM).map(([k, s], i) => `<label class="tp-sec"><input type="radio" name="sis" value="${k}"${i === 2 ? ' checked' : ''}><span><b>${s.ad}</b><em>${s.kisa}</em><i data-cubuk="${k}"></i><small data-ozet="${k}"></small></span></label>`).join('')}</fieldset>
<fieldset class="tp-kat"><legend>İstif yüksekliği</legend><div data-katlar></div></fieldset>
</form>
<div class="tp-cizim"><canvas id="tp-tuval" role="img" aria-label="Terminalin ölçekli kuşbakışı planı"></canvas></div>
<dl class="tp-sonuc" data-sonuc aria-live="polite"></dl>
<p class="tp-yorum" data-yorum></p>
</section>
${aracAlt(v, {
    baslik: 'Rakamlar nereden geliyor?',
    metin: `<p>Raylı sahil vinci saatte 25-30, mobil liman vinci 15-20 hareket yapar. Geminin rıhtımda kalacağı süre, toplam hareketin vinç sayısı ile hıza bölünmesidir; yanaşma, bağlama ve vardiya araları buna eklenir.</p>
<p>Vinç gemiden indirir, çekici ya da sürücüsüz araç taşır, istif makinesi dizer. Biri yetişemezse vinç bekler. Bu yüzden ekipman sahil vinci başına planlanır.</p>
<p>Saha, sahada aynı anda duracak konteynerin bir hektara sığan sayıya bölünmesiyle çıkar. Yollar ve istif araları bu sayının içindedir; kapı, bina ve bakım alanı değildir.</p>
<p class="kaynak">Değerler Emre İpekçi’nin Konteyner Operasyonları ders notundan. Gerçek bir terminalde mesafeler, vardiya, yükün cinsi ve bekleme süreleri de hesaba katılır.</p>`,
    tablo: `<div class="tablo-kap" tabindex="0" role="region" aria-label="Saha düzenlerinin karşılaştırması"><table class="tp-tablo"><caption>Beş saha düzeni</caption><thead><tr><th>Düzen</th><th>Vinç başına taşıma</th><th>Vinç başına istif</th><th>Bir hektarda TEU</th><th>Üstün yanı</th><th>Zayıf yanı</th></tr></thead><tbody>${Object.values(SISTEM).map((s) => `<tr><th scope="row">${s.ad}</th><td data-ad="Vinç başına taşıma">${s.tasi ? `${s.tasi[0]}-${s.tasi[1]} ${s.tasi[2]}` : 'aynı araç'}</td><td data-ad="Vinç başına istif">${s.istif[0] === s.istif[1] ? s.istif[0] : `${s.istif[0]}-${s.istif[1]}`} ${s.istif[2]}</td><td data-ad="Bir hektarda TEU">${kat(s.kat)}</td><td data-ad="Üstün yanı">${s.arti}</td><td data-ad="Zayıf yanı">${s.eksi}</td></tr>`).join('')}</tbody></table></div>`,
    yazilar: ['konteyner-tasimaciligi-html', 'turkiyede-konteyner-tasimaciligi', 'denizyolu-tasimaciligi-html'], bu: 'terminal-plani.html',
  })}`,
});
