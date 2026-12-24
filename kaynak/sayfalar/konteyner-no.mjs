import { aracAlt, noFormu } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
export default (v) => ({
  dosya: 'konteyner-no.html', ust: 'araclar.html', baslik: 'Konteyner numarası', js: ['konteyner-no'],
  aciklama: 'Konteynerin yan yüzündeki on bir hanelik numarayı çözün, kontrol basamağını ISO 6346 kuralına göre adım adım doğrulayın.',
  govde: `${kutuBaslik({ ad: 'Konteyner numarası', renk: '#2f7d52', sira: 4 })}
<section class="orta kn" id="kn">
<div class="kn-gir">${noFormu(false)}<p class="kn-ornek"><span>Örnekler:</span> <button type="button" data-ornek="MSCU6398705">MSCU 639870 5</button> <button type="button" data-ornek="CSQU3054383">CSQU 305438 3</button> <button type="button" data-ornek="EMRU2010019">EMRU 201001 9</button> <button type="button" data-ornek="MSCU6393705">hatalı bir numara</button></p></div>
<div class="kn-cozum"><div class="kn-parca" data-parca aria-hidden="true"></div><dl class="kn-acik" data-acik></dl></div>
<div class="kn-adim"><h2>Kontrol basamağı nasıl çıkar?</h2><p>Her harfin bir sayı değeri vardır. Değerler sırayla 1, 2, 4, 8… ile çarpılır, toplam 11’e bölünür. Kalan, son hanedir; kalan 10 ise 0 yazılır.</p><div class="tablo-kap" tabindex="0" role="region" aria-label="Hesap adımları"><table class="kn-tablo" role="table" data-tablo></table></div><p class="kn-toplam" data-toplam aria-live="polite"></p></div>
<div class="kn-kod"><h2>Altındaki dört hane ne der?</h2><p>Numaranın altında bir de ölçü ve tip kodu yazar.</p><fieldset class="kn-kodlar"><legend class="gizli">Ölçü ve tip kodu</legend>${['22G1', '42G1', '45G1', '22R1', '45R1', '22U1', '42P1', '22T1'].map((k) => `<label class="sec"><input type="radio" name="kod" value="${k}"${k === '45G1' ? ' checked' : ''}><span>${k}</span></label>`).join('')}</fieldset><dl class="kn-kod-acik" data-kod-acik aria-live="polite"></dl></div>
</section>
${aracAlt(v, {
    baslik: 'Bir hane neden bu kadar önemli?',
    metin: `<p>Aynı limanda binlerce kutu birbirine benzer. Numaradaki tek bir yanlış, kutunun yanlış yere gitmesine ya da gümrük beyanının tutmamasına yol açabilir. Kontrol basamağı, elle yazarken ya da telefonda okurken yapılan yanlışların çoğunu anında yakalar.</p>
<p>Bu araç numaranın yalnız biçimini doğrular; konteynerin nerede olduğunu ya da gerçekten var olup olmadığını söylemez.</p>
<p>Bu sitedeki yazıların da birer kutu numarası var. EMRU, Emre İpekçi’nin adından uydurduğumuz bir koddur, gerçek bir sahip kodu değildir.</p>
<p class="kaynak">Kural: ISO 6346. MSCU ve CSQU ile başlayanlar yalnız hesap örneğidir.</p>`,
    yazilar: ['konteyner-tasimaciligi-html', 'dunyada-konteyner-tasimaciligi-html', 'turkiyede-konteyner-tasimaciligi'], bu: 'konteyner-no.html',
  })}`,
});
