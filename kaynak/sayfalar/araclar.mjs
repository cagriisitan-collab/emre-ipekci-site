import { kutuBaslik } from './_kabuk.mjs';
import { tezgah } from './_araclar.mjs';
export default (v) => ({
  dosya: 'araclar.html', baslik: 'Araçlar', js: ['araclar'],
  aciklama: 'Konteyner yükleme, canlı gemi haritası, Incoterms 2020, ücrete esas ağırlık ve konteyner numarası: derste ve stajda işe yarayan beş lojistik aracı.',
  govde: `${kutuBaslik({ ad: 'Araçlar', kutu: 'araclar', sira: 1, alt: `<p>${v.metin('tezgahp')}</p>` })}
<section class="tezgah tezgah-sayfa"><div class="orta"><h2 class="gizli">Beş araç</h2>${tezgah()}</div></section>`,
});
