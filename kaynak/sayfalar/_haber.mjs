import { tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';

/** Haber satırları: solda görsel, yanında tarih, başlık ve özet. bas: başlık düzeyi */
export const haberListesi = (v, L, bas = 'h2') => `<ol class="haber-liste">${L.map((h) => `<li${h.gorsel ? '' : ' class="resimsiz"'}><a href="/haber/${h.kisa}/">${h.gorsel ? `<img src="${kacir(h.gorsel)}" alt="" loading="lazy" width="480" height="320">` : ''}<span class="haber-ic"><time datetime="${h.tarih}">${tarih(h.tarih)}</time><${bas}>${kacir(h.baslik)}</${bas}>${h.ozet ? `<span class="haber-ozet">${kacir(h.ozet)}</span>` : ''}</span></a></li>`).join('')}</ol>`;
