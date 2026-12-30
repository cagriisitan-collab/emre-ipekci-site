import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
export default (v) => ({
  dosya: 'gemide-yer.html', ust: 'araclar.html', baslik: 'Bay, row, tier: konteynerin gemideki yeri', js: ['gemide-yer'],
  aciklama: 'Altı haneli yer numarasını yazın ya da geminin üstünde bir konteyner seçin; bay, row ve tier’ın ne dediğini görün, sonra beş soruyla kendinizi deneyin.',
  govde: `${kutuBaslik({ ad: 'Bay, row, tier', kutu: 'gemide', sira: 12 })}
<section class="orta gy" id="gy">
<p class="uc-giris">Gemideki her konteynerin altı haneli bir adresi vardır: önce bay, sonra row, sonra tier. Numarayı yazın ya da gemide bir konteyner seçin.</p>
<div class="gy-soru" data-soru hidden></div>
<div class="gy-gir" data-gir><label for="gy-no">Yer numarası</label><input id="gy-no" class="no-gir" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="8" value="34 02 86" aria-describedby="gy-hata"><fieldset class="gy-boy"><legend class="gizli">Konteyner boyu</legend><label class="sec"><input type="radio" name="boy" value="40" checked><span>40’lık</span></label><label class="sec"><input type="radio" name="boy" value="20"><span>20’lik</span></label></fieldset><button type="button" class="dugme kirmizi" data-denetle hidden>Denetle</button><p id="gy-hata" class="hata" data-hata role="alert"></p></div>
<div class="gy-yan" tabindex="0" role="group" aria-label="Geminin yandan görünüşü; dar ekranda yana kaydırılır"><canvas id="gy-yan" role="img" aria-label="Geminin yandan görünüşü: başı sağda, kıçı solda. Baylar baştan kıça numaralanır."></canvas></div>
<div class="gy-alt"><div class="gy-kesit"><canvas id="gy-kesit" role="img" aria-label="Seçilen bayın kesiti, geminin kıçından başa bakış: iskele solda, sancak sağda"></canvas></div>
<div class="gy-bilgi"><dl data-bilgi aria-live="polite"></dl>
<div class="gy-dene"><h2>Kendinizi deneyin</h2><p>Beş soru. Kiminde işaretli konteynerin numarasını yazarsınız, kiminde numarası verilen yeri gemide bulursunuz. Numaraların çoğu gizlenir.</p><button type="button" class="dugme kirmizi" data-basla>Soruları başlat</button></div></div></div>
</section>
${aracAlt(v, {
    baslik: 'Üç numara ne söyler?',
    metin: `<p><strong>Bay, geminin boyunca yeri söyler.</strong> Baştan kıça doğru büyür. Çift sayılar 40’lık, tek sayılar 20’lik konteyner içindir. 54 numaralı baya 20’lik konursa yerler 53 ve 55 diye yazılır; bu yüzden 40’lık baylar dörder dörder artar.</p>
<p><strong>Row, geminin enince yeri söyler.</strong> Ortadaki sıra 00’dır. Tek sayılar sancağa, çift sayılar iskeleye doğru gider. Yan yana sıra sayısı çift olan gemide 00 bulunmaz.</p>
<p><strong>Tier, yüksekliği söyler</strong> ve hep çifttir. Ambarda alttan 02 ile başlar, güvertede 82 ile. İlk hanesi 8 ya da 9 olan konteyner güvertededir.</p>
<p>Yükleme planı bu adreslerle yapılır: ağır olan alta, son limanda inecek olan dibe, soğutmalı olan prize yakın yere yazılır.</p>
<p class="kaynak">Kural, Emre İpekçi’nin Konteyner Operasyonları ders notundan. Çizimdeki gemi örnektir; bay, sıra ve kat sayısı gemiden gemiye değişir.</p>`,
    yazilar: ['konteyner-tasimaciligi-html', 'dunyada-konteyner-tasimaciligi-html', 'denizyolu-tasimaciligi-html'], bu: 'gemide-yer.html',
  })}`,
});
