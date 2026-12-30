import { kutuBaslik } from './_kabuk.mjs';
import { tezgah, rotaKutu, oyunKutu } from './_araclar.mjs';
export default (v) => ({
  dosya: 'araclar.html', baslik: 'Araçlar', js: ['araclar'],
  aciklama: 'Lojistik oyunu, rota ve CO₂ hesabı, konteyner yükleme, Incoterms 2020, ücrete esas ağırlık, konteyner numarası, parsiyel yük ve liman masrafları, gemideki yer, terminal planı: derste ve stajda işe yarayan lojistik araçları.',
  govde: `${kutuBaslik({ ad: 'Araçlar', kutu: 'araclar', sira: 1, alt: `<p>${v.metin('tezgahp')}</p>` })}
<section class="tezgah tezgah-sayfa"><div class="orta"><h2 class="gizli">Bütün araçlar</h2>${tezgah(`${oyunKutu(v)}\n${rotaKutu(v)}\n`)}</div></section>`,
});
