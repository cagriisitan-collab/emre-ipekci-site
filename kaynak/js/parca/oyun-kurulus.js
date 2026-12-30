// Oyunun açılış ekranı: sayfada hazır durur (sayfalar/lojistik-oyunu.mjs), "Adı ve rengi değiştir" deyince betik yeniden kurar.
import { SIRKET_RENK } from '../../veri/oyun.mjs';
import { kacir } from './metin.js';
export const sirketRengi = (k) => `--r:${SIRKET_RENK.find((s) => s[0] === k)[2]};--c:url(#o-${k})`;
export const kurulus = ({ ad = '', renk = 'kirmizi', duzenle = false } = {}) => `<div class="oy-ekran">
<h2 tabindex="-1">${duzenle ? 'Adı ve rengi değiştirin' : 'Şirketinizi kurun'}</h2>
${duzenle ? '' : '<p>Siparişi okuyup taşıma yolunu ve aracı siz seçeceksiniz. Yükleme talimatını verecek, gümrük memuruna doğru evrakları uzatacak, yolda çıkan işleri çözüp malı zamanında teslim edeceksiniz.</p>'}
<form class="oy-kur" data-kur novalidate>
<label for="oy-ad">Şirketinizin adı</label><input id="oy-ad" name="ad" type="text" maxlength="22" autocomplete="off" spellcheck="false" placeholder="Örneğin: Karadeniz Lojistik" value="${kacir(ad)}" aria-describedby="oy-ad-hata"><p class="hata" id="oy-ad-hata" data-hata hidden>Şirketinizin adını yazın.</p>
<fieldset class="oy-renk"><legend>Rengi</legend>${SIRKET_RENK.map(([k, a]) => `<label style="${sirketRengi(k)}"><input type="radio" name="renk" value="${k}"${k === renk ? ' checked' : ''}><span>${a}</span></label>`).join('')}</fieldset>
<div class="oy-eylem"><button class="dugme kirmizi">${duzenle ? 'Kaydet' : 'Şirketi kur'}</button>${duzenle ? '<button type="button" class="dugme cizgi" data-vazgec>Vazgeç</button>' : ''}</div>
</form>
</div>`;
