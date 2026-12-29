// Canlı sitede yazının ve haberin kendi sayfası, haber listesi. Düz HTML sürümünde yazılar eski sitede olduğu için kullanılmaz.
import { KONULAR, tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { r, kutuRenk, konuKutu, koyuYazi } from '../veri/renk.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { haberListesi } from './_haber.mjs';
import { haberYani, yaziYani } from './_yan.mjs';

/** Yazının başlığını taşıyan konteyner: rengi konusundan, numarası tarihinden. renk: satır içi stil, koyu: üstündeki yazı koyu mu */
const baslik = ({ ad, renk, koyu, no, alt }) => `<div class="kutu-bas"><div class="kutu yazi-kutu${koyu ? ' koyu-yazi' : ''}" style="${renk}"><h1>${kacir(ad)}</h1>${no ? `<p class="kutu-no" aria-hidden="true">${no}<br>45G1</p>` : ''}</div></div>
<p class="orta yazi-kunye">${alt}</p>`;

const komsu = (y, ad, sinif) => (y ? `<a class="${sinif}" href="${y.adres}" style="${r(y.konu)}"><span>${ad}</span><b>${kacir(y.baslik)}</b></a>` : '<span></span>');

/** Eski sitedeki okur yorumları: yalnız okunur */
const yorumlar = (L) => {
  if (!L?.length) return '';
  const alt = (ust) => L.filter((y) => (y.ust || 0) === ust);
  const satir = (y) => `<li><p class="yorum-ad"><b>${kacir(y.ad)}</b> <time datetime="${y.tarih}">${tarih(y.tarih)}</time></p>${y.metin.split(/\n+/).map((p) => `<p>${kacir(p)}</p>`).join('')}${alt(y.no).length ? `<ol>${alt(y.no).map(satir).join('')}</ol>` : ''}</li>`;
  const var_ = new Set(L.map((y) => y.no)), kok = L.filter((y) => !y.ust || !var_.has(y.ust)).map((y) => ({ ...y }));
  return `<details class="yorumlar"><summary>Okurlardan ${L.length} yorum</summary><ol>${kok.map(satir).join('')}</ol><p class="kaynak">Yorumlar eski siteden taşındı ve yeni yoruma kapalı. <a href="soru-sor.html">Emre Hoca’ya soru sorabilirsiniz</a>.</p></details>`;
};

/**
 * @param {object} y {baslik, kisa, konu, tarih, html, ozet, gorsel, yorum[], onceki, sonraki, benzer[], onizleme}
 */
export const yaziSayfasi = (v, y) => {
  const K = [...y.konu].filter((k) => KONULAR[k]), ana = K[0] || 'G', yol = `/${y.kisa}/`;
  return {
    dosya: 'yazi', ust: 'yazilar.html', yol, baslik: y.baslik, aciklama: y.ozet || y.baslik, tur: 'article', gorsel: y.gorsel, gizli: y.onizleme,
    bas: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: y.baslik, datePublished: y.tarih, inLanguage: 'tr', author: { '@type': 'Person', name: 'Emre İpekçi', url: `${v.canli.kok}/hakkimda/` }, mainEntityOfPage: `${v.canli.kok}${yol}`, ...(y.gorsel ? { image: v.canli.kok + y.gorsel } : {}) }).replace(/</g, '\\u003c')}</script>\n`,
    govde: `${y.onizleme ? '<p class="onizleme-notu">Önizleme: bu hâli henüz yayında değil.</p>' : ''}<article class="yazi">
${baslik({ ad: y.baslik, renk: konuKutu(ana), koyu: koyuYazi(v.gorunum?.konu?.[ana] || KONULAR[ana][2]), no: v.no[y.kisa], alt: `<time datetime="${y.tarih}">${tarih(y.tarih)}</time>${K.map((k) => `<a href="yazilar.html#${KONULAR[k][1]}">${KONULAR[k][0]}</a>`).join('')}` })}
<div class="orta yazi-ic"><div class="yazi-sol"><div class="icerik">${y.html}</div>${yorumlar(y.yorum)}</div>
${yaziYani(v, { ...y, konu: K })}</div>
</article>
${y.onceki || y.sonraki ? `<nav class="orta yazi-komsu" aria-label="Önceki ve sonraki yazı">${komsu(y.onceki, 'Önceki yazı', 'onceki')}${komsu(y.sonraki, 'Sonraki yazı', 'sonraki')}</nav>` : ''}`,
  };
};

export const haberSayfasi = (v, y) => {
  const yol = `/haber/${y.kisa}/`, kapak = y.gorsel && !y.html.includes(`src="${y.gorsel}"`);
  return {
    dosya: 'haber', ust: 'haberler.html', yol, baslik: y.baslik, aciklama: y.ozet || y.baslik, tur: 'article', gorsel: y.gorsel, gizli: y.onizleme,
    bas: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: y.baslik, datePublished: y.tarih, inLanguage: 'tr', author: { '@type': 'Person', name: 'Emre İpekçi' }, mainEntityOfPage: `${v.canli.kok}${yol}`, ...(y.gorsel ? { image: v.canli.kok + y.gorsel } : {}) }).replace(/</g, '\\u003c')}</script>\n`,
    govde: `${y.onizleme ? '<p class="onizleme-notu">Önizleme: bu hâli henüz yayında değil.</p>' : ''}<article class="yazi">
${baslik({ ad: y.baslik, renk: kutuRenk('haberler'), koyu: koyuYazi(v.gorunum?.kutu?.haberler || '#0b3f47'), alt: `<time datetime="${y.tarih}">${tarih(y.tarih)}</time><a href="haberler.html">Haberler</a>` })}
<div class="orta yazi-ic"><div class="yazi-sol"><div class="icerik">${kapak ? `<figure><img src="${kacir(y.gorsel)}" alt=""></figure>` : ''}${y.html}</div></div>
${haberYani(v, y, kapak ? 430 : 0)}</div>
</article>`,
  };
};

export const haberlerSayfasi = (v) => ({
  dosya: 'haberler.html', baslik: 'Haberler', aciklama: 'Emre İpekçi’den haberler: seminerler, yayınlar, duyurular.', gizli: !v.haberler.length,
  govde: `${kutuBaslik({ ad: 'Haberler', kutu: 'haberler', sira: 9 })}
<section class="orta haberler-sayfa">${v.haberler.length ? haberListesi(v, v.haberler) : '<p class="yz-bos">Henüz haber yok.</p>'}</section>`,
});
