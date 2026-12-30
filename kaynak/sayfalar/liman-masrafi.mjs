import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { IHRACAT, ITHALAT, GUN } from '../js/parca/liman.js';

const say = (ad, n, v, ek = '') => `<label>${ad}<input type="number" inputmode="decimal" min="0" step="any" name="${n}" value="${v}"${ek}></label>`;
const kalem = ([k, ad, ne, birim, kdv, tutar, varsa]) => `<li data-kalem="${k}" data-birim="${birim}"${kdv ? ' data-kdv' : ''}${varsa ? ' class="kapali"' : ''}><span class="lm-ad">${varsa ? `<label class="tik"><input type="checkbox" data-acik> ${ad}</label>` : `<b>${ad}</b>`}<small>${ne}${varsa ? ', istenirse' : ''}</small></span><label class="lm-tutar"><span class="gizli">${ad}, birim tutar</span><input type="number" inputmode="decimal" min="0" step="any" name="${k}" value="${tutar}"></label><span class="lm-carp" data-carp>× ${birim === 'k' ? '3 konteyner' : '1 konşimento'}</span><span class="lm-kdv">${kdv ? 'KDV’li' : 'KDV’siz'}</span><b class="lm-ara" data-ara></b></li>`;
const gunKalem = (k) => `<li data-gun="${k}" class="kapali"><span class="lm-ad"><b>${GUN[k][0]}</b><small>${GUN[k][2]}; ${GUN[k][1]} ödenir</small></span><span class="lm-gun" data-gunler></span><span class="lm-kdv">KDV’siz</span><b class="lm-ara" data-ara></b></li>`;
const fis = (id, ad, alt, L, ek = '') => `<section class="lm-fis" aria-labelledby="lm-${id}"><h2 id="lm-${id}">${ad}</h2><p>${alt}</p><ul data-fis="${id}">${L.map(kalem).join('')}${ek}</ul><dl class="lm-top" data-top="${id}" aria-live="polite"></dl></section>`;
export default (v) => ({
  dosya: 'liman-masrafi.html', ust: 'araclar.html', baslik: 'Liman masrafları', js: ['liman-masrafi'],
  aciklama: 'İhracatta ve ithalatta konteyner başına ya da konşimento başına çıkan liman masraflarını KDV’siyle toplayın; ardiye, demuraj ve detention günlerini tarihlerden hesaplayın.',
  govde: `${kutuBaslik({ ad: 'Liman masrafları', kutu: 'liman', sira: 11 })}
<section class="orta lm">
<p class="uc-giris">Limanda çıkan masrafların bir bölümü konteyner başına, bir bölümü konşimento başına yazılır. Kiminde KDV vardır, kiminde yoktur.</p>
<form id="lm-form" novalidate>
<fieldset class="lm-genel"><legend class="gizli">Sevkiyat</legend>${say('Konteyner sayısı', 'kont', 3)}${say('Konşimento sayısı', 'bl', 1)}${say('KDV oranı (%)', 'oran', 20)}<label>Para birimi<select name="para"><option>USD</option><option>EUR</option><option>TL</option></select></label></fieldset>
<div class="lm-iki">${fis('ihr', 'Yükleme limanında', 'İhracatta çıkan masraflar', IHRACAT)}${fis('ith', 'Varış limanında', 'İthalatta çıkan masraflar', ITHALAT, Object.keys(GUN).map(gunKalem).join(''))}</div>
<p class="lm-not">Tutarlar örnektir. Limandan limana, hattan hatta değişir; aldığınız teklifteki sayıları yazın.</p>
<section class="lm-sure" aria-labelledby="lm-sure-b"><h2 id="lm-sure-b">Kaç gün ücretli?</h2>
<div class="lm-tarih"><label>Tahliye başladı<input type="date" name="gun-tahliye"></label><label>Limandan çıktı<input type="date" name="gun-cikis"></label><label>Boş konteyner döndü<input type="date" name="gun-donus"></label></div>
<div class="lm-cizelge" data-cizelge role="img" aria-label="Günlerin çizelgesi"></div>
<ul class="lm-gunler">${Object.entries(GUN).map(([k, [ad, , , serbest, tutar]]) => `<li data-hesap="${k}"><h3>${ad}</h3><div>${say('Serbest gün', `s-${k}`, serbest)}${say('Günlük tutar', `t-${k}`, tutar)}</div><p data-yaz></p></li>`).join('')}</ul>
<p class="hata" data-hata role="alert"></p></section>
</form>
</section>
${aracAlt(v, {
    baslik: 'Hangi masraf neden ayrı?',
    metin: `<p>Yükleme, tahliye ve THC konteynerin limandaki hareketinin karşılığıdır; üç konteyner varsa üç kez yazılır. Konşimento, ordino ve gümrük yük bildirimi belge işidir; üç konteyner tek konşimentoyla gidiyorsa bir kez yazılır.</p>
<p><strong>Ardiye, demuraj ve detention aynı şey değildir.</strong> Ardiye terminalin yer ücretidir: tahliyenin başladığı gün başlar, konteynerin teslim edildiği gün biter. Demurajı hat ister, çünkü konteyner onundur ve limanda bekledikçe başka işe gidemez. Detention da hattındır; konteyner sizin deponuzdayken işler, boş dönünce durur.</p>
<p>Burada ilk gün de son gün de sayıldı. Serbest süre ve sayma biçimi hattan hatta değişir, tarife çoğu zaman gün geçtikçe artar. Kimi hat demurajla detention’ı birleştirir. Ödemeden önce konşimentonun koşullarına ve tarifeye bakın.</p>
<p class="kaynak">Masraf kalemleri, birimleri ve KDV durumu Emre İpekçi’nin Konteyner Operasyonları ders notundan. Ders notundaki KDV oranı %18’di; bugünkü genel oran %20 olduğu için hesap onunla açılır.</p>`,
    yazilar: ['konteyner-tasimaciligi-html', 'denizyolu-tasimaciligi-html', 'freight-forwarder-nedir-html'], bu: 'liman-masrafi.html',
  })}`,
});
