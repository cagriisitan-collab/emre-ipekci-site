// Sitenin sabit sayfaları ve eski WordPress adreslerinin karşılıkları
import index from '../sayfalar/index.mjs';
import yazilar from '../sayfalar/yazilar.mjs';
import araclar from '../sayfalar/araclar.mjs';
import yukleme from '../sayfalar/konteyner-yukleme.mjs';
import incoterms from '../sayfalar/incoterms.mjs';
import ucret from '../sayfalar/ucrete-esas-agirlik.mjs';
import no from '../sayfalar/konteyner-no.mjs';
import rota from '../sayfalar/rota.mjs';
import parsiyel from '../sayfalar/parsiyel-yuk.mjs';
import liman from '../sayfalar/liman-masrafi.mjs';
import gemide from '../sayfalar/gemide-yer.mjs';
import terminal from '../sayfalar/terminal-plani.mjs';
import gemi from '../sayfalar/gemi-haritasi.mjs';
import oyun from '../sayfalar/lojistik-oyunu.mjs';
import sozluk from '../sayfalar/sozluk.mjs';
import hakkimda from '../sayfalar/hakkimda.mjs';
import soruSor from '../sayfalar/soru-sor.mjs';
import { haberlerSayfasi } from '../sayfalar/_yazi.mjs';

/** adres → şablon */
export const SAYFA = {
  '/': index, '/yazilar/': yazilar, '/araclar/': araclar, '/konteyner-yukleme/': yukleme, '/incoterms/': incoterms, '/ucrete-esas-agirlik/': ucret,
  '/konteyner-no/': no, '/rota/': rota, '/parsiyel-yuk/': parsiyel, '/liman-masrafi/': liman, '/gemide-yer/': gemide, '/terminal-plani/': terminal, '/gemi-haritasi/': gemi, '/lojistik-oyunu/': oyun, '/sozluk/': sozluk, '/hakkimda/': hakkimda, '/soru-sor/': soruSor, '/haberler/': haberlerSayfasi,
};
/** Yazıların alamayacağı kısa adresler */
export const SAYFALAR = new Set([...Object.keys(SAYFA).map((a) => a.slice(1, -1)).filter(Boolean), 'haber', 'yonetim', 'api', 'varlik', 'medya', 'dosya', 'index', 'category', 'kategori', 'etiket', 'icerik', 'tag', 'author', 'page', 'feed', 'iletisim', 'wp-json', 'wp-content', 'wp-admin', 'ders-notlari', 'lojistik-terimleri-sozlugum', 'lojistik-kulubunu-kaydet']);

/** Eski sitenin sayfa adresleri */
export const ESKI_SAYFA = { '/iletisim/': '/soru-sor/', '/lojistik-kulubunu-kaydet/': '/soru-sor/#kulup', '/lojistik-terimleri-sozlugum/': '/sozluk/', '/hakkinda/': '/hakkimda/', '/feed/': '/rss.xml', '/comments/feed/': '/rss.xml', '/sitemap_index.xml': '/sitemap.xml', '/wp-sitemap.xml': '/sitemap.xml', '/index.php': '/' };
