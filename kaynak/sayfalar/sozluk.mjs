import { KONULAR } from '../veri/konu.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { sade, kacir } from '../js/parca/metin.js';
import { r } from '../veri/renk.mjs';
const ALF = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', kimlik = (t) => sade(t).replace(/[^a-z0-9]+/g, '-');
export default (v) => {
  const S = [...v.sozluk].sort((a, b) => a[0].localeCompare(b[0], 'tr')), H = {}; for (const t of S) (H[/[0-9]/.test(t[0][0]) ? '0–9' : t[0][0].toLocaleUpperCase('tr')] ??= []).push(t);
  /** Terimin bağlantısı: araç sayfası, bu sitedeki bir yazı ya da başka bir site */
  const bag = (b) => (b.startsWith('http') || /^[a-z-]+\.html$/.test(b) ? b : v.adres(b));
  return {
  dosya: 'sozluk.html', baslik: 'Lojistik sözlüğü', js: ['sozluk'],
  aciklama: 'Konşimentodan lademetreye, sık geçen lojistik terimlerinin kısa ve düz Türkçe karşılıkları.',
  govde: `${kutuBaslik({ ad: 'Sözlük', renk: '#b4531c', sira: 6, alt: `<p>Derste, stajda ve teklif mektuplarında karşınıza çıkan ${v.sozluk.length} terim, düz Türkçe ile.</p>${v.ayar.sozlukOnayli ? '' : `<p class="taslak">Tanımlar taslaktır. Emre Hoca’nın yazılarından ve yaygın sektör kullanımından derlendi, onayını bekliyor.${v.canli ? '' : ' Yayındaki sitede kendi <a href="https://www.emreipekci.com/lojistik-terimleri-sozlugum/" target="_blank" rel="noopener">terimler sözlüğü</a> var.'}</p>`}` })}
<section class="orta sz">
<div class="sz-yan"><label for="sz-ara">Terim arayın</label><input type="search" id="sz-ara" autocomplete="off" placeholder="Örneğin: demuraj"><nav class="sz-harf" aria-label="Harfler">${['0–9', ...ALF].filter((h) => H[h]).map((h) => `<a href="#harf-${h === '0–9' ? '0' : h}">${h}</a>`).join('')}</nav></div>
<div class="sz-liste">${Object.entries(H).map(([h, l]) => `<section data-harf id="harf-${h === '0–9' ? '0' : h}"><h2>${h}</h2><dl>${l.map(([t, ad, an, k, b, bm]) => `<div id="${kimlik(t)}" data-m="${kacir(sade(`${t} ${ad} ${an}`))}" style="${r(KONULAR[k][2])}"><dt>${kacir(t)}<small>${kacir(ad)}</small></dt><dd><p>${kacir(an)}</p>${b ? `<p><a ${v.git(bag(b))}>${kacir(bm || b)}</a></p>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}
<p class="yz-bos" data-bos hidden>Bu terim henüz yok. <a href="soru-sor.html">Emre Hoca’ya sorun</a>, sözlüğe eklensin.</p></div>
</section>`,
  };
};
