// Şablonların kullandığı içerik. Aynı şablonlar iki yerde çalışır:
//  - derle.mjs, varsayılan içerikle düz HTML dosyaları üretir (GitHub Pages'teki tasarım önerisi)
//  - sunucu/, veri tabanındaki içerikle sayfayı istek geldikçe kurar (Cloudflare)
import { YAZILAR } from './veri/yazilar.mjs';
import { SOZLUK } from './veri/sozluk.mjs';
import { HOCA } from './veri/hoca.mjs';
import { METIN } from './veri/metinler.mjs';
import { BLOG } from './veri/site.mjs';
import { kutuNolari } from './veri/konu.mjs';
import { kacir } from './js/parca/metin.js';

/**
 * @param {object} i
 * @param {Array}  i.yazilar  [başlık, kısa adres, konu kodları, tarih, metni bu sitede mi][], en yeni en üstte
 * @param {Array}  i.haberler {kisa, baslik, ozet, tarih, gorsel, en, boy}[], en yeni en üstte; en ve boy kapağın pikseli, bilinmiyorsa 0
 * @param {object|null} i.gorunum yönetimde seçilen yazı tipi ve renkler (gorunum.mjs); yoksa özgün görünüm
 * @param {object|null} i.canli sunucuda çalışırken {surum, resmi}; düz HTML üretilirken null
 */
export function baglam({ yazilar, haberler = [], sozluk, hoca, metin, ayar = {}, gorunum = null, canli = null }) {
  const var_ = new Map(yazilar.map((y) => [y[1], y])), no = kutuNolari(yazilar);
  const adres = (kisa) => {
    if (canli) return var_.get(kisa)?.[4] ? `/${kisa}/` : `${BLOG}${kisa}/`;
    return kisa === 'ucrete-esas-agirlik-chargeable-weight' ? 'ucrete-esas-agirlik.html' : `${BLOG}${kisa}/`;
  };
  /** Bağlantının öznitelikleri: başka siteye gidiyorsa yeni sekmede açılır */
  const git = (u) => (u.startsWith('http') ? `href="${kacir(u)}" target="_blank" rel="noopener"` : `href="${kacir(u)}"`);
  return {
    yazilar, haberler, sozluk, hoca, ayar, gorunum, canli, no, adres, git,
    n: yazilar.length,
    yazi: (kisa) => var_.get(kisa),
    /** Yazı yayındaysa ona bağlantı, değilse hiçbir şey */
    yaziBag: (kisa, m) => (var_.has(kisa) ? `<a ${git(adres(kisa))}>${m}</a>` : ''),
    konuSay: (k) => yazilar.filter((y) => y[2].includes(k)).length,
    metin: (k) => kacir((metin[k] ?? METIN[k]).replaceAll('{n}', yazilar.length)),
  };
}

export const VARSAYILAN = { yazilar: YAZILAR, haberler: [], sozluk: SOZLUK, hoca: HOCA, metin: METIN };
