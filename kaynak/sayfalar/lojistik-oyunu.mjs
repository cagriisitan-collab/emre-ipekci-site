import { aracAlt } from './_araclar.mjs';
import { kurulus } from '../js/parca/oyun-kurulus.js';
import { EVRAK, OKU } from '../veri/oyun.mjs';
import { kacir } from '../js/parca/metin.js';

const svg = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Belgeler öğrencinin arayacağı sırayla: önce her sevkiyatta olanlar */
const SIRA = ['fatura', 'ceki', 'atr', 'eur1', 'mense', 'cmr', 'cim', 'awb', 'konsimento', 'tir', 'ata', 'ordino', 'saglik', 'bitki', 'tehlike', 'istif', 'izin', 'proforma'];
export default (v) => {
  const oku = Object.fromEntries(Object.entries(OKU).map(([m, L]) => [m, L.filter(([t, a]) => t === 'sayfa' || v.yazi(a)).map(([t, a, ad]) => [t === 'yazi' ? v.adres(a) : v.canli ? `/${a.replace('.html', '')}/` : a, ad])]));
  return {
    dosya: 'lojistik-oyunu.html', baslik: 'Lojistik oyunu', sinif: 'genis', js: ['lojistik-oyunu'],
    aciklama: 'Kendi lojistik şirketinizi kurun: siparişi okuyun, taşıma yolunu ve aracı seçin, yükleme talimatını verin, gümrük memuruna doğru evrakları uzatın, malı zamanında teslim edin. Tarayıcıda çalışan üç boyutlu eğitim oyunu.',
    govde: `<section class="oy" id="oy" data-ekran="kurulus" data-oku="${kacir(JSON.stringify(oku))}">
<div class="oy-panel" data-panel><h1>Lojistik oyunu</h1><noscript><p class="oy-yok">Oyun tarayıcınızda çalışır, bunun için JavaScript açık olmalı.</p></noscript>${kurulus()}</div>
<div class="oy-sahne" data-sahne><picture><source media="(prefers-color-scheme: dark)" srcset="varlik/gorsel/oyun-koyu.webp"><img class="oy-afis" src="varlik/gorsel/oyun.webp" alt="" width="1600" height="1000" fetchpriority="high"></picture><canvas role="img" aria-label="Şirketinizin deposu, araçları ve yükün yolculuğu, üç boyutlu"></canvas>
<div class="oy-ust" data-ust hidden><ol class="oy-adim" data-adim aria-label="İşin adımları"></ol><p class="oy-gosterge"><span data-gun></span><span data-kar></span><button type="button" data-birak>İşi bırak</button></p></div>
<p class="oy-alt" data-alt aria-live="polite"></p>
<div class="oy-hiz"><button type="button" data-hizli aria-pressed="false">Hızlı</button><button type="button" data-atla>Atla</button></div>
<div class="oy-kose"><button type="button" data-ses aria-pressed="false">${svg('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9q2 3 0 6M19 6.5q3.5 5.5 0 11"/>')}<span>Ses kapalı</span></button><button type="button" data-tam hidden>${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}<span>Tam ekran</span></button></div>
</div>
<dialog class="oy-belge" id="oy-belge" aria-label="Belge"><div data-ic></div><div class="oy-belge-alt"><p data-bilgi aria-live="polite"></p><div class="oy-eylem"><button type="button" class="dugme kirmizi" data-duzelt hidden>Bu satırı düzelttir</button><button type="button" class="dugme cizgi" data-kapat>Kapat</button></div></div></dialog>
<dialog class="oy-birak" id="oy-birak" aria-label="İşi bırak"><p>Bu işi bırakırsanız baştan başlamanız gerekir. Bitirdiğiniz işler ve yıldızlarınız kalır.</p><div class="oy-eylem"><button type="button" class="dugme kirmizi" data-birak-evet>İşi bırak</button><button type="button" class="dugme cizgi" data-kapat>Oyuna dön</button></div></dialog>
</section>
<section class="orta oy-belgeler" aria-labelledby="oy-bel-b">
<h2 id="oy-bel-b">Oyundaki belgeler ne işe yarar?</h2>
<dl>${SIRA.map((b) => { const E = EVRAK[b]; return `<div id="belge-${b}"><dt>${E.ad} <span lang="en">${E.en}</span></dt><dd class="kim"><span>Düzenleyen:</span> ${E.kim}</dd><dd>${E.ne}</dd></div>`; }).join('')}</dl>
</section>
${aracAlt(v, {
      baslik: 'Oyun nasıl kuruldu?',
      metin: `<p>Dokuz iş var; her biri başka bir yük, başka bir yol ve başka bir evrak takımı ister. İki iş bitince üç yeni iş, beş iş bitince üç iş daha açılır. Üç işten sonra rastgele siparişler de gelir.</p>
<p>Her işte üç yıldız alabilirsiniz: malı süresinde teslim ederseniz, memur evrakı ilk seferde uygun bulursa, araç ve yol kararlarınız yerinde olup iş kârla kapanırsa. İşin sonundaki karneyi resim olarak indirebilirsiniz.</p>
<p>Süreler, mesafeler ve karbon salımı bu sitedeki <a href="rota.html">rota hesabından</a> gelir. Navlun, ceza ve ücretler örnektir. Belge listeleri eğitim için sadeleştirildi; gerçek bir sevkiyatta malın gümrük tarife numarasına ve varış ülkesine göre başka belgeler de istenebilir, gümrük müşavirinize sorun.</p>
<p>Şirketinizin adı ve yıldızlarınız yalnız bu tarayıcıda saklanır, hiçbir yere gönderilmez. Derste perdeye yansıtırken sahnenin köşesindeki “Tam ekran” düğmesini kullanın.</p>`,
      yazilar: ['kara-operasyon-sureci-html', 'tasimacilik-modelleri-ve-intermodal-tasimacilik', 'lojistik-staj-html'], bu: 'lojistik-oyunu.html',
    })}`,
  };
};
