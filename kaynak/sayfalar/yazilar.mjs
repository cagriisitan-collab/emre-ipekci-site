import { YAZILAR, KONULAR, konuSay, adres, tarih, NO } from '../veri/yazilar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { saha } from './_saha.mjs';
import { r } from '../veri/renk.mjs';
const yil = {}; for (const y of YAZILAR) (yil[y[3].slice(0, 4)] ??= []).push(y);
const sira = Object.entries(yil).sort((a, b) => b[0] - a[0]);
export default {
  dosya: 'yazilar.html', baslik: 'Yazılar', js: ['yazilar'],
  aciklama: '2010’dan bu yana lojistik ve tedarik zinciri üzerine 108 yazı. Konuya, yıla ya da sözcüğe göre bulun.',
  govde: `${kutuBaslik({ ad: 'Yazılar', renk: '#1f63a8', sira: 5, alt: '<p>2010’dan bu yana 108 yazı, her biri bir konteyner. Bir konu seçin ya da içinde geçen bir sözcüğü yazın.</p>' })}
<section class="orta yz-ara"><div class="yz-konular" role="group" aria-label="Konuya göre süz"><button type="button" aria-pressed="true" data-konu="">Hepsi <span>108</span></button>${Object.entries(KONULAR).map(([k, [ad, kisa, renk]]) => `<button type="button" aria-pressed="false" data-konu="${k}" data-kisa="${kisa}" style="${r(renk)}">${ad} <span>${konuSay(k)}</span></button>`).join('')}</div>
<label class="gizli" for="yz-soz">Yazı başlıklarında ara</label><input type="search" id="yz-soz" placeholder="Başlıkta ara: staj, konteyner, liman" autocomplete="off"></section>
<section class="saha-bolum yz-saha" aria-label="Yıllara göre yazılar"><div class="orta">${saha()}</div></section>
<section class="orta yz-liste" aria-label="Yazı listesi"><p class="yz-sayi" data-yz-sayi aria-live="polite">108 yazı</p>
${sira.map(([y, l]) => `<div class="yz-yil" data-yil="${y}"><h2>${y}</h2><ol>${l.map(([b, s, k, t]) => `<li data-k="${k}"><a href="${adres(s)}"${adres(s).startsWith('http') ? ' target="_blank" rel="noopener"' : ''} style="${r(KONULAR[k[0]][2])}">${b}</a><span>${[...k].map((x) => KONULAR[x][0]).join(', ')}</span><time datetime="${t}">${tarih(t, false)}</time></li>`).join('')}</ol></div>`).join('')}
<p class="yz-bos" data-yz-bos hidden>Bu aramaya uyan yazı yok. Sözcüğü kısaltın, konuyu “Hepsi” yapın ya da <a href="soru-sor.html">Emre Hoca’ya sorun</a>.</p></section>`,
};
