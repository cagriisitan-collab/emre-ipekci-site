import { KONULAR, tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { kutuBaslik } from './_kabuk.mjs';
import { saha } from './_saha.mjs';
import { r } from '../veri/renk.mjs';
export default (v) => {
  const yil = {}; for (const y of v.yazilar) (yil[y[3].slice(0, 4)] ??= []).push(y);
  const sira = Object.entries(yil).sort((a, b) => b[0] - a[0]);
  return {
  dosya: 'yazilar.html', baslik: 'Yazılar', js: ['yazilar'],
  aciklama: `2010’dan bu yana lojistik ve tedarik zinciri üzerine ${v.n} yazı. Konuya, yıla ya da sözcüğe göre bulun.`,
  govde: `${kutuBaslik({ ad: 'Yazılar', renk: '#1f63a8', sira: 5, alt: `<p>${v.metin('yazilarp')}</p>` })}
<section class="orta yz-ara"><div class="yz-konular" role="group" aria-label="Konuya göre süz"><button type="button" aria-pressed="true" data-konu="">Hepsi <span>${v.n}</span></button>${Object.entries(KONULAR).map(([k, [ad, kisa, renk]]) => `<button type="button" aria-pressed="false" data-konu="${k}" data-kisa="${kisa}" style="${r(renk)}">${ad} <span>${v.konuSay(k)}</span></button>`).join('')}</div>
<label class="gizli" for="yz-soz">Yazı başlıklarında ara</label><input type="search" id="yz-soz" placeholder="Başlıkta ara: staj, konteyner, liman" autocomplete="off"></section>
<section class="saha-bolum yz-saha" aria-label="Yıllara göre yazılar"><div class="orta">${saha(v)}</div></section>
<section class="orta yz-liste" aria-label="Yazı listesi"><p class="yz-sayi" data-yz-sayi aria-live="polite">${v.n} yazı</p>
${sira.map(([y, l]) => `<div class="yz-yil" data-yil="${y}"><h2>${y}</h2><ol>${l.map(([b, s, k, t]) => `<li data-k="${k}"><a ${v.git(v.adres(s))} style="${r(KONULAR[k[0]][2])}">${kacir(b)}</a><span>${[...k].map((x) => KONULAR[x][0]).join(', ')}</span><time datetime="${t}">${tarih(t, false)}</time></li>`).join('')}</ol></div>`).join('')}
<p class="yz-bos" data-yz-bos hidden>Bu aramaya uyan yazı yok. Sözcüğü kısaltın, konuyu “Hepsi” yapın ya da <a href="soru-sor.html">Emre Hoca’ya sorun</a>.</p></section>`,
  };
};
