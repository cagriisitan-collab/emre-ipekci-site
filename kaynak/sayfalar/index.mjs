import { KONULAR, tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { DURAKLAR } from '../veri/duraklar.mjs';
import { saha } from './_saha.mjs';
import { r } from '../veri/renk.mjs';
import { tezgah, rotaKutu, oyunKutu } from './_araclar.mjs';
import { hocaFoto } from './hakkimda.mjs';
import { manset, mansetBol, haberIzgara } from './_haber.mjs';
import { TERCIH } from '../veri/site.mjs';

const dis = 'target="_blank" rel="noopener"';
const EMISYON = [['Deniz yolu', 7], ['Demir yolu', 24], ['İç su yolu', 33], ['Kara yolu', 137], ['Hava yolu', 1036]];

/** Yolculuğun sekiz durağının metni */
const metinler = (v) => {
  const m = v.metin, yazi = v.yaziBag, konu = (k, ad) => `<a href="yazilar.html#${KONULAR[k][1]}">${ad} ${v.konuSay(k)} yazı</a>`;
  return [
    `<h1>${m('d0b')}</h1>
<p>${m('d0p')}</p>
<div class="ilk-dugmeler"><button type="button" class="dugme sari" data-oynat><span class="ok" aria-hidden="true"></span><span data-oynat-ad>Yolculuğu başlat</span></button><button type="button" class="dugme cam" data-ad-ac>Konteynere adınızı yazın</button></div>`,
    `<h2>${m('d1b')}</h2>
<p>${m('d1p')}</p>
<p class="baglar">${yazi('depo-yonetimi-ve-kurulum-sureci-html', 'Depo nasıl kurulur?')}<a href="konteyner-yukleme.html">Konteyneri kendiniz yükleyin</a></p>`,
    `<h2>${m('d2b')}</h2>
<p>${m('d2p')}</p>
<p class="baglar">${konu('K', 'Kara yolu üzerine')}<a href="ucrete-esas-agirlik.html">Navlun neye göre hesaplanır?</a></p>`,
    `<h2>${m('d3b')}</h2>
<p>${m('d3p')}</p>
<p class="baglar">${yazi('dahilde-isleme-rejimi-html', 'Dahilde işleme rejimi')}<a href="incoterms.html">Masraf ve risk kimde?</a></p>`,
    `<h2>${m('d4b')}</h2>
<p>${m('d4p')}</p>
<p class="baglar">${yazi('tasimacilik-modelleri-ve-intermodal-tasimacilik', 'Taşıma modelleri')}<a href="gemi-haritasi.html">Canlı gemi haritası</a><a href="konteyner-no.html">Kutunun numarası ne anlatır?</a></p>`,
    `<h2>${m('d5b')}</h2>
<p>${m('d5p')}</p>
<p class="baglar">${konu('H', 'Hava yolu üzerine')}</p>`,
    `<h2>${m('d6b')}</h2>
<p id="emisyon-ad">${m('d6p')}</p>
<dl class="emisyon" aria-labelledby="emisyon-ad">${EMISYON.map(([a, g]) => `<div style="--p:${(g / 1036 * 100).toFixed(2)}%"${a === 'Demir yolu' ? ' class="vurgu"' : ''}><dt>${a}</dt><dd>${g.toLocaleString('tr-TR')}</dd></div>`).join('')}</dl>
<p class="kaynak"><a href="https://www.eea.europa.eu/en/analysis/publications/rail-and-waterborne-best-for-low-carbon-motorised-transport" ${dis}>Avrupa Çevre Ajansı</a>, AB-27 ortalaması, 2018</p>
<p class="baglar">${konu('R', 'Demir yolu üzerine')}${konu('Y', 'Yeşil lojistik üzerine')}</p>`,
    `<h2>${m('d7b')}</h2>
<blockquote><p>“${m('d7p')}”</p><footer>Emre İpekçi, ${yazi('tasimacilik-modelleri-ve-intermodal-tasimacilik', '11 Nisan 2019') || '11 Nisan 2019'}</footer></blockquote>
<div class="ilk-dugmeler"><button type="button" class="dugme kirmizi" data-hatira>Yolculuk hatıranızı alın</button><button type="button" class="dugme cam" data-bastan>Başa dön</button></div>
<p class="kaynak">Yolculuk temsilîdir; güzergâh ve süreler örnektir.</p>`,
  ];
};

/** Metnin sonundaki "sorun" sözcüğü soru formuna götürür; metin değiştirildiyse sona bağlantı eklenir */
const sorBagi = (m) => (/sorun\.$/.test(m) ? m.replace(/sorun\.$/, '<a href="soru-sor.html">sorun</a>.') : `${m} <a href="soru-sor.html">Soru sorun</a>.`);

/** Yayında haber varsa yolculuğun altında manşet döner */
const haberler = (v) => {
  if (!v.haberler.length) return ''; const [m, k] = mansetBol(v.haberler);
  return `<section class="haberler" aria-labelledby="haber-b">
<div class="orta">
<header class="haber-bas"><h2 id="haber-b">Haberler</h2>${v.haberler.length > 1 ? '<a class="dugme petrol" href="haberler.html">Bütün haberler</a>' : ''}</header>
${manset(m)}
${k.length ? haberIzgara(k, 'h3', { sinif: 'uclu' }) : ''}
</div>
</section>

`;
};

/** Canlı gemi haritasına götüren kutu, sağında rota hesabı */
const haritalar = (v) => `<section class="gemi-bolum" aria-labelledby="gemi-b rota-b"><div class="orta harita-cift">
<a class="gemi-kutu" href="gemi-haritasi.html" style="${r('D')}"><img data-canli src="varlik/gorsel/dunya.svg" alt="" width="1080" height="500" loading="lazy"><h2 id="gemi-b">${v.metin('gemib')}</h2><p>${v.metin('gemip')}</p><span class="dugme sari">Gemi haritasını açın</span></a>
${rotaKutu(v)}
</div></section>

`;

export default (v) => ({
  dosya: 'index.html', baslik: 'Emre İpekçi | Lojistik ve tedarik zinciri', tema: '#0d3b45', sinif: 'ana', js: ['ana'],
  aciklama: `Bir çuval fındıkla Çarşamba Ovası’ndan Avrupa’ya üç boyutlu bir lojistik yolculuğu. 2010’dan bu yana ${v.n} yazı, hesaplama araçları ve sözlük.`,
  bas: `<link rel="preload" as="image" href="varlik/gorsel/durak-0-y.webp" media="(min-aspect-ratio: 21/20)" fetchpriority="high">
<link rel="preload" as="image" href="varlik/gorsel/durak-0-d.webp" media="(max-aspect-ratio: 21/20)" fetchpriority="high">
`,
  govde: `<div class="yol" id="yol">
<div class="kadraj" data-ton="acik">
<div class="sahne" id="sahne" role="img" aria-label="Çarşamba Ovası’ndan Avrupa’daki bir çikolatacıya giden kırmızı konteynerin üç boyutlu yolculuğu"><picture><source media="(min-aspect-ratio: 21/20)" srcset="varlik/gorsel/durak-0-y.webp"><img id="afis" src="varlik/gorsel/durak-0-d.webp" alt="" width="900" height="1800"></picture></div>
${DURAKLAR.map((d, i) => `<div class="pus" style="--pus:${d.pus}${i ? '' : ';--g:1'}"></div>`).join('')}
<div class="metinler" aria-live="polite">
${metinler(v).map((m, i) => `<section class="metin" id="durak-${i}" data-ton="${DURAKLAR[i].ton}"${i ? '' : ' style="--g:1"'}>\n${m}\n</section>`).join('\n')}
</div>
<div class="takip">
<button type="button" class="takip-oynat" data-oynat aria-label="Yolculuğu başlat"><span class="ok" aria-hidden="true"></span></button>
<nav class="hat" aria-label="Duraklar"><span class="hat-dolu" aria-hidden="true"></span>${DURAKLAR.map((d, i) => `<a href="#durak-${i}" data-git="${i}" style="--x:${(i / 7 * 100).toFixed(2)}%"><span>${d.ad}</span></a>`).join('')}<span class="hat-kutu" aria-hidden="true"></span></nav>
<p class="takip-yazi" aria-hidden="true"><b data-durum>Fındık toplandı</b><span data-vakit>1. gün, şafak</span></p>
<button type="button" class="takip-tam" data-tam hidden aria-label="Tam ekran göster" title="Tam ekran göster"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
</div>
</div>
</div>

${haberler(v)}<section class="merak" aria-labelledby="merak-b">
<div class="orta">
<h2 id="merak-b">${v.metin('merakb')}</h2>
<button type="button" class="buyuk-ara" data-ara><span>Örneğin: konşimento, staj</span></button>
<ul class="konular">${['D', 'K', 'H', 'R', 'M', 'P', 'T', 'Y', 'U', 'N', 'O', 'Q'].map((k) => `<li><a href="yazilar.html#${KONULAR[k][1]}" style="${r(k)}">${KONULAR[k][0]} <span>${v.konuSay(k)}</span></a></li>`).join('')}</ul>
</div>
</section>

<section class="tezgah" aria-labelledby="tezgah-b">
<div class="orta">
<header class="bolum-bas"><h2 id="tezgah-b">${v.metin('tezgahb')}</h2><p>${v.metin('tezgahp')}</p></header>
${tezgah(`${oyunKutu(v)}\n`)}
</div>
</section>

${haritalar(v)}<section class="saha-bolum" aria-labelledby="saha-b">
<div class="orta">
<header class="bolum-bas"><h2 id="saha-b">${v.metin('sahab')}</h2><p>${v.metin('sahap')}</p></header>
${saha(v)}
<div class="son-yazilar"><h3>Son yazılar</h3><ol>${v.yazilar.slice(v.canli ? 0 : 1, v.canli ? 5 : 6).map(([b, s, , t]) => `<li><a ${v.git(v.adres(s))}>${kacir(b)}</a><time datetime="${t}">${tarih(t)}</time></li>`).join('')}</ol><p><a class="dugme petrol" href="yazilar.html">${v.n} yazının tamamı</a></p></div>
</div>
</section>

<section class="ogrenci" aria-labelledby="ogrenci-b">
<div class="orta">
<h2 id="ogrenci-b">${v.metin('ogrencib')}</h2>
<p>${sorBagi(v.metin('ogrencip'))}</p>
<ul class="ogrenci-liste">${TERCIH.map(([s, ad]) => v.yaziBag(s, ad)).filter(Boolean).map((b) => `<li>${b}</li>`).join('')}</ul>
</div>
</section>

<section class="hoca" aria-labelledby="hoca-b">
<div class="orta">
<div class="hoca-ic">
${v.hoca.foto?.ana ? hocaFoto(v.hoca, 'ana-foto') : ''}<h2 id="hoca-b">${v.metin('hocab')}</h2>
<p>${v.metin('hocap')}</p>
<p><a class="dugme petrol" href="hakkimda.html">Hikâyesi ve yayınları</a></p>
</div>
<div class="hoca-yan">
${v.hoca.profil.notlar ? `<div><h3>${v.metin('notlarb')}</h3><p>${v.metin('notlarp')}</p><p><a class="dugme sari" ${v.git(v.hoca.profil.notlar)}>Notları aç</a></p></div>
` : ''}<div><h3>${v.metin('kulupb')}</h3><p>${v.metin('kulupp')}</p><p><a class="dugme sari" href="soru-sor.html#kulup">Kulübünüzü yazın</a></p></div>
</div>
</div>
</section>

<dialog class="ad-kutu" id="ad-kutu" aria-labelledby="ad-b"><form method="dialog"><h2 id="ad-b">Bu kutu kimin?</h2><p>Yazdığınız ad yolculuk boyunca kırmızı konteynerin üstünde durur. Yalnızca bu tarayıcıda kalır.</p><label for="ad-gir">Adınız ya da kulübünüz</label><input id="ad-gir" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Örneğin: Ayşe Yılmaz"><p class="ad-onizle" aria-hidden="true"><span data-ad-onizle>EMRE İPEKÇİ</span></p><div class="ilk-dugmeler"><button class="dugme kirmizi" value="yaz">Konteynere yaz</button><button class="dugme cizgi" value="sil" formnovalidate>Emre İpekçi kalsın</button></div></form></dialog>
<dialog class="hatira-kutu" id="hatira" aria-labelledby="hatira-b"><h2 id="hatira-b">Yolculuk hatıranız</h2><img alt="Yolculuk hatırası görseli" data-hatira-resim width="1080" height="1350"><div class="ilk-dugmeler"><button type="button" class="dugme kirmizi" data-hatira-indir>Görseli indir</button><button type="button" class="dugme cizgi" data-hatira-ad>Adı değiştir</button><button type="button" class="dugme cizgi" data-kapat>Kapat</button></div></dialog>`,
});
