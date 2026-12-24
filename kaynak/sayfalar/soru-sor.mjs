import { kutuBaslik } from './_kabuk.mjs';
export default (v) => ({
  dosya: 'soru-sor.html', baslik: 'Soru sor', js: ['soru-sor'],
  aciklama: 'Lojistik, staj ya da bölüm tercihi üzerine sorunuzu yazın; yazarken daha önce yanıtlanmış benzer sorular belirir.',
  govde: `${kutuBaslik({ ad: 'Soru sor', renk: '#2f7d52', sira: 8, alt: `<p>${v.metin('sorup')}</p>` })}
<section class="orta ss">
<form id="ss-form" novalidate><fieldset class="ss-tur"><legend class="gizli">Ne göndermek istiyorsunuz?</legend><label class="sec"><input type="radio" name="tur" value="soru" checked><span>Soru sormak istiyorum</span></label><label class="sec"><input type="radio" name="tur" value="kulup"><span>Lojistik kulübümüzü yazmak istiyorum</span></label></fieldset>
<label class="ss-metin"><span data-metin-ad>Sorunuz</span><textarea name="metin" rows="5" required placeholder="Örneğin: Staj için hangi firmalara başvurmalıyım?"></textarea></label>
<div class="ss-kulup" data-kulup hidden><label>Üniversite<input type="text" name="uni" autocomplete="organization"></label><label>Kulübün adı<input type="text" name="kulup"></label></div>
<div class="ss-iki"><label>Adınız<input type="text" name="ad" autocomplete="name" required></label><label>E-posta adresiniz<input type="email" name="eposta" autocomplete="email" required></label></div>
${v.canli ? '<label class="ss-tuzak" aria-hidden="true">Bu alanı boş bırakın<input type="text" name="web" tabindex="-1" autocomplete="off"></label><p class="ss-gizlilik">Adınız, e-posta adresiniz ve mesajınız yalnızca size yanıt vermek için saklanır, bir yıl sonra silinir.</p>' : ''}<div><button class="dugme kirmizi" data-gonder>Soruyu gönder</button></div><p class="ss-durum" data-durum role="status"></p></form>
<aside class="ss-yan"><h2 data-oneri-ad>Buradan başlayabilirsiniz</h2><ul class="arac-yazi" data-oneri aria-live="polite"></ul><p>${v.metin('sorun')}${v.hoca.profil.facebook ? ` <a ${v.git(v.hoca.profil.facebook)}>Facebook sayfasından</a> da yazabilirsiniz.` : ''}</p></aside>
</section>`,
});
