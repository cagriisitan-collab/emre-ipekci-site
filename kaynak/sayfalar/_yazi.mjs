// Canlı sitede yazının ve haberin kendi sayfası, haber listesi. Düz HTML sürümünde yazılar eski sitede olduğu için kullanılmaz.
import { KONULAR, tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { kutuBaslik } from './_kabuk.mjs';
import { haberListesi } from './_haber.mjs';

const parlaklik = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Açık renkli kutunun üstüne koyu yazı gelir */
const koyuYazi = (renk) => parlaklik(renk) > 0.24;

/** Yazının başlığını taşıyan konteyner: rengi konusundan, numarası tarihinden */
const baslik = ({ ad, renk, no, alt }) => `<div class="kutu-bas"><div class="kutu yazi-kutu${koyuYazi(renk) ? ' koyu-yazi' : ''}" style="--renk:${renk};--c:url(#c${renk.slice(1)})"><h1>${kacir(ad)}</h1>${no ? `<p class="kutu-no" aria-hidden="true">${no}<br>45G1</p>` : ''}</div></div>
<p class="orta yazi-kunye">${alt}</p>`;

const komsu = (y, ad, sinif) => (y ? `<a class="${sinif}" href="${y.adres}" style="--r:${y.renk};--c:url(#c${y.renk.slice(1)})"><span>${ad}</span><b>${kacir(y.baslik)}</b></a>` : '<span></span>');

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
  const K = [...y.konu].filter((k) => KONULAR[k]), renk = KONULAR[K[0] || 'G'][2], yol = `/${y.kisa}/`;
  return {
    dosya: 'yazi', ust: 'yazilar.html', yol, baslik: y.baslik, aciklama: y.ozet || y.baslik, tur: 'article', gorsel: y.gorsel, gizli: y.onizleme,
    bas: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: y.baslik, datePublished: y.tarih, inLanguage: 'tr', author: { '@type': 'Person', name: 'Emre İpekçi', url: `${v.canli.kok}/hakkimda/` }, mainEntityOfPage: `${v.canli.kok}${yol}`, ...(y.gorsel ? { image: v.canli.kok + y.gorsel } : {}) }).replace(/</g, '\\u003c')}</script>\n`,
    govde: `${y.onizleme ? '<p class="onizleme-notu">Önizleme: bu hâli henüz yayında değil.</p>' : ''}<article class="yazi">
${baslik({ ad: y.baslik, renk, no: v.no[y.kisa], alt: `<time datetime="${y.tarih}">${tarih(y.tarih)}</time>${K.map((k) => `<a href="yazilar.html#${KONULAR[k][1]}">${KONULAR[k][0]}</a>`).join('')}` })}
<div class="orta yazi-ic"><div class="icerik">${y.html}</div>
<aside class="yazi-yan">${y.benzer?.length ? `<h2>Aynı konuda</h2><ul class="arac-yazi">${y.benzer.map((b) => `<li><a ${v.git(v.adres(b[1]))}>${kacir(b[0])}</a><time datetime="${b[3]}">${tarih(b[3])}</time></li>`).join('')}</ul>` : ''}<p class="yazi-sor">Aklınıza takılan mı var? <a href="soru-sor.html">Emre Hoca’ya sorun</a>.</p></aside></div>
<div class="orta">${yorumlar(y.yorum)}</div>
</article>
${y.onceki || y.sonraki ? `<nav class="orta yazi-komsu" aria-label="Önceki ve sonraki yazı">${komsu(y.onceki, 'Önceki yazı', 'onceki')}${komsu(y.sonraki, 'Sonraki yazı', 'sonraki')}</nav>` : ''}`,
  };
};

export const haberSayfasi = (v, y) => {
  const yol = `/haber/${y.kisa}/`, oteki = v.haberler.filter((h) => h.kisa !== y.kisa).slice(0, 5);
  return {
    dosya: 'haber', ust: 'haberler.html', yol, baslik: y.baslik, aciklama: y.ozet || y.baslik, tur: 'article', gorsel: y.gorsel, gizli: y.onizleme,
    bas: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: y.baslik, datePublished: y.tarih, inLanguage: 'tr', author: { '@type': 'Person', name: 'Emre İpekçi' }, mainEntityOfPage: `${v.canli.kok}${yol}`, ...(y.gorsel ? { image: v.canli.kok + y.gorsel } : {}) }).replace(/</g, '\\u003c')}</script>\n`,
    govde: `${y.onizleme ? '<p class="onizleme-notu">Önizleme: bu hâli henüz yayında değil.</p>' : ''}<article class="yazi">
${baslik({ ad: y.baslik, renk: '#0b3f47', alt: `<time datetime="${y.tarih}">${tarih(y.tarih)}</time><a href="haberler.html">Haberler</a>` })}
<div class="orta yazi-ic"><div class="icerik">${y.gorsel && !y.html.includes(`src="${y.gorsel}"`) ? `<figure><img src="${kacir(y.gorsel)}" alt=""></figure>` : ''}${y.html}</div>
<aside class="yazi-yan">${oteki.length ? `<h2>Öteki haberler</h2><ul class="arac-yazi">${oteki.map((h) => `<li><a href="/haber/${h.kisa}/">${kacir(h.baslik)}</a><time datetime="${h.tarih}">${tarih(h.tarih)}</time></li>`).join('')}</ul>` : ''}</aside></div>
</article>`,
  };
};

export const haberlerSayfasi = (v) => ({
  dosya: 'haberler.html', baslik: 'Haberler', aciklama: 'Emre İpekçi’den haberler: seminerler, yayınlar, duyurular.', gizli: !v.haberler.length,
  govde: `${kutuBaslik({ ad: 'Haberler', renk: '#0b3f47', sira: 9 })}
<section class="orta haberler-sayfa">${v.haberler.length ? haberListesi(v, v.haberler) : '<p class="yz-bos">Henüz haber yok.</p>'}</section>`,
});
