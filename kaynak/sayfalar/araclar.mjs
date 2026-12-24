import { kutuBaslik } from './_kabuk.mjs';
import { tezgah } from './_araclar.mjs';
export default (v) => ({
  dosya: 'araclar.html', baslik: 'Araçlar', js: ['araclar'],
  aciklama: 'Konteyner yükleme, Incoterms 2020, ücrete esas ağırlık ve konteyner numarası: derste ve stajda işe yarayan dört lojistik aracı.',
  govde: `${kutuBaslik({ ad: 'Araçlar', renk: '#0b3f47', sira: 1, alt: `<p>${v.metin('tezgahp')}</p>` })}
<section class="tezgah tezgah-sayfa"><div class="orta"><h2 class="gizli">Dört araç</h2>${tezgah()}</div></section>`,
});
