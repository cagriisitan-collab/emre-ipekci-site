import { SOZLUK } from '../veri/sozluk.mjs';
import { KONULAR } from '../veri/yazilar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { sade } from '../js/parca/metin.js';
import { r } from '../veri/renk.mjs';
const ALF = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', kimlik = (t) => sade(t).replace(/[^a-z0-9]+/g, '-');
const S = [...SOZLUK].sort((a, b) => a[0].localeCompare(b[0], 'tr')), H = {}; for (const t of S) (H[/[0-9]/.test(t[0][0]) ? '0–9' : t[0][0].toLocaleUpperCase('tr')] ??= []).push(t);
export default {
  dosya: 'sozluk.html', baslik: 'Lojistik sözlüğü', js: ['sozluk'],
  aciklama: 'Konşimentodan lademetreye, sık geçen lojistik terimlerinin kısa ve düz Türkçe karşılıkları.',
  govde: `${kutuBaslik({ ad: 'Sözlük', renk: '#b4531c', sira: 6, alt: `<p>Derste, stajda ve teklif mektuplarında karşınıza çıkan ${SOZLUK.length} terim, düz Türkçe ile.</p><p class="taslak">Tanımlar taslaktır. Emre Hoca’nın yazılarından ve yaygın sektör kullanımından derlendi, onayını bekliyor. Yayındaki sitede kendi <a href="https://www.emreipekci.com/lojistik-terimleri-sozlugum/" target="_blank" rel="noopener">terimler sözlüğü</a> var.</p>` })}
<section class="orta sz">
<div class="sz-yan"><label for="sz-ara">Terim arayın</label><input type="search" id="sz-ara" autocomplete="off" placeholder="Örneğin: demuraj"><nav class="sz-harf" aria-label="Harfler">${['0–9', ...ALF].filter((h) => H[h]).map((h) => `<a href="#harf-${h === '0–9' ? '0' : h}">${h}</a>`).join('')}</nav></div>
<div class="sz-liste">${Object.entries(H).map(([h, l]) => `<section data-harf id="harf-${h === '0–9' ? '0' : h}"><h2>${h}</h2><dl>${l.map(([t, ad, an, k, b, bm]) => `<div id="${kimlik(t)}" data-m="${sade(`${t} ${ad} ${an}`)}" style="${r(KONULAR[k][2])}"><dt>${t}<small>${ad}</small></dt><dd><p>${an}</p>${b ? `<p><a href="${b.endsWith('.html') ? b : `https://www.emreipekci.com/${b}/`}"${b.endsWith('.html') ? '' : ' target="_blank" rel="noopener"'}>${bm}</a></p>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}
<p class="yz-bos" data-bos hidden>Bu terim henüz yok. <a href="soru-sor.html">Emre Hoca’ya sorun</a>, sözlüğe eklensin.</p></div>
</section>`,
};
