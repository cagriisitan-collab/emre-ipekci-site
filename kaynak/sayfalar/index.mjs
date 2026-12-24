import { YAZILAR, KONULAR, konuSay, adres, tarih } from '../veri/yazilar.mjs';
import { PROFIL } from '../veri/site.mjs';
import { DURAKLAR } from '../veri/duraklar.mjs';
import { saha } from './_saha.mjs';
import { r } from '../veri/renk.mjs';
import { tezgah } from './_araclar.mjs';

const dis = 'target="_blank" rel="noopener"';
const yazi = (s, m) => `<a href="https://www.emreipekci.com/${s}/" ${dis}>${m}</a>`;
const konu = (k, m) => `<a href="yazilar.html#${KONULAR[k][1]}">${m} ${konuSay(k)} yazı</a>`;
const EMISYON = [['Deniz yolu', 7], ['Demir yolu', 24], ['İç su yolu', 33], ['Kara yolu', 137], ['Hava yolu', 1036]];

const METIN = [
  `<h1>Lojistiği bir çuval fındıkla anlatalım</h1>
<p>Çarşamba Ovası’nda toplandı, Avrupa’da bir çikolatacıya gidecek. Kaydırın, birlikte götürelim.</p>
<div class="ilk-dugmeler"><button type="button" class="dugme sari" data-oynat><span class="ok" aria-hidden="true"></span><span data-oynat-ad>Yolculuğu oynat</span></button><button type="button" class="dugme cam" data-ad-ac>Konteynere adınızı yazın</button></div>`,
  `<h2>Depoda mal beklemez, hazırlanır</h2>
<p>Çuvallar ayıklanır, paletlenir, konteynere yerleşir. Depo yeri seçilirken gümrüğe, fabrikaya ve ticaret merkezine yakınlığa bakılır.</p>
<p class="baglar">${yazi('depo-yonetimi-ve-kurulum-sureci-html', 'Depo nasıl kurulur?')}<a href="konteyner-yukleme.html">Konteyneri kendiniz yükleyin</a></p>`,
  `<h2>Kapıdan kapıya tek başına giden yol</h2>
<p>Gemi, tren ve uçak kapınıza gelemez; yolculuğun başında da sonunda da bir kamyon vardır.</p>
<p class="baglar">${konu('K', 'Kara yolu üzerine')}<a href="ucrete-esas-agirlik.html">Navlun neye göre hesaplanır?</a></p>`,
  `<h2>Malın yanında evrakı da yolculuk eder</h2>
<p>Fatura, çeki listesi, menşe ve dolaşım belgeleri tamamsa bariyer kalkar. Biri eksikse mal bekler, bekledikçe masraf yazar.</p>
<p class="baglar">${yazi('dahilde-isleme-rejimi-html', 'Dahilde işleme rejimi')}<a href="incoterms.html">Masraf ve risk kimde?</a></p>`,
  `<h2>Kapak bir kez kapanır</h2>
<p>Kırmızı kutu tırdan gemiye geçti, içindeki çuvala kimse dokunmadı. Taşıma türü değişirken yük birimi hiç açılmıyorsa adı intermodaldir.</p>
<p class="baglar">${yazi('tasimacilik-modelleri-ve-intermodal-tasimacilik', 'Taşıma modelleri')}<a href="konteyner-no.html">Kutunun numarası ne anlatır?</a></p>`,
  `<h2>Acelesi olan yukarıdan gider</h2>
<p>Hava kargo en hızlısı, en pahalısıdır. Fındık bekler; kesme çiçek, ilaç ve duran fabrikanın yedek parçası beklemez.</p>
<p class="baglar">${konu('H', 'Hava yolu üzerine')}</p>`,
  `<h2>Gece boyunca ray üstünde</h2>
<p id="emisyon-ad">Bir ton yükü bir kilometre taşımanın bedeli, gram CO₂ eşdeğeri:</p>
<dl class="emisyon" aria-labelledby="emisyon-ad">${EMISYON.map(([a, g]) => `<div style="--p:${(g / 1036 * 100).toFixed(2)}%"${a === 'Demir yolu' ? ' class="vurgu"' : ''}><dt>${a}</dt><dd>${g.toLocaleString('tr-TR')}</dd></div>`).join('')}</dl>
<p class="kaynak"><a href="https://www.eea.europa.eu/en/analysis/publications/rail-and-waterborne-best-for-low-carbon-motorised-transport" ${dis}>Avrupa Çevre Ajansı</a>, AB-27 ortalaması, 2018</p>
<p class="baglar">${konu('R', 'Demir yolu üzerine')}${konu('Y', 'Yeşil lojistik üzerine')}</p>`,
  `<h2>Fındık yerine ulaştı</h2>
<blockquote><p>“Lojistik bir ürünün ihtiyaç duyulduğu noktaya teslimi ile ancak son bulur.”</p><footer>Emre İpekçi, ${yazi('tasimacilik-modelleri-ve-intermodal-tasimacilik', '11 Nisan 2019')}</footer></blockquote>
<div class="ilk-dugmeler"><button type="button" class="dugme kirmizi" data-hatira>Yolculuk hatıranızı alın</button><button type="button" class="dugme cam" data-bastan>Başa dön</button></div>
<p class="kaynak">Yolculuk temsilîdir; güzergâh ve süreler örnektir.</p>`,
];

const O = ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-genel-sorular', 'lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-sorular-2', 'lojistik-bolumu-lisans-ve-onlisans-farki-html', 'lojistik-sektoru-ve-calisma-alanlari-html', 'lojistik-staj-html', 'lojistikte-yuksek-lisans-html'];
const OAD = ['Aklınıza takılan sorular, 1. bölüm', 'Aklınıza takılan sorular, 2. bölüm', 'Lisans ve ön lisans arasındaki fark', 'Sektör ve çalışma alanları', 'Staj nerede, nasıl yapılır?', 'Yüksek lisans'];

export default {
  dosya: 'index.html', baslik: 'Emre İpekçi | Lojistik ve tedarik zinciri', tema: '#0d3b45', sinif: 'ana', js: ['ana'],
  aciklama: 'Bir çuval fındıkla Çarşamba Ovası’ndan Avrupa’ya üç boyutlu bir lojistik yolculuğu. 2010’dan bu yana 108 yazı, hesaplama araçları ve sözlük.',
  bas: `<link rel="preload" as="image" href="varlik/gorsel/durak-0-y.webp" media="(min-aspect-ratio: 21/20)" fetchpriority="high">
<link rel="preload" as="image" href="varlik/gorsel/durak-0-d.webp" media="(max-aspect-ratio: 21/20)" fetchpriority="high">
`,
  govde: `<div class="yol" id="yol" style="--boy:${DURAKLAR.reduce((t, d) => t + d.dur + d.yol, 0) + 1}">
<div class="kadraj" data-ton="acik">
<div class="sahne" id="sahne" role="img" aria-label="Çarşamba Ovası’ndan Avrupa’daki bir çikolatacıya giden kırmızı konteynerin üç boyutlu yolculuğu"><picture><source media="(min-aspect-ratio: 21/20)" srcset="varlik/gorsel/durak-0-y.webp"><img id="afis" src="varlik/gorsel/durak-0-d.webp" alt="" width="900" height="1800"></picture></div>
${DURAKLAR.map((d, i) => `<div class="pus" style="--pus:${d.pus}${i ? '' : ';--g:1'}"></div>`).join('')}
<div class="metinler">
${METIN.map((m, i) => `<section class="metin" id="durak-${i}" data-ton="${DURAKLAR[i].ton}"${i ? '' : ' style="--g:1"'}>\n${m}\n</section>`).join('\n')}
</div>
<div class="takip">
<button type="button" class="takip-oynat" data-oynat aria-label="Yolculuğu oynat"><span class="ok" aria-hidden="true"></span></button>
<nav class="hat" aria-label="Duraklar"><span class="hat-dolu" aria-hidden="true"></span>${DURAKLAR.map((d, i) => `<a href="#durak-${i}" data-git="${i}" style="--x:${(i / 7 * 100).toFixed(2)}%"><span>${d.ad}</span></a>`).join('')}<span class="hat-kutu" aria-hidden="true"></span></nav>
<p class="takip-yazi" aria-hidden="true"><b data-durum>Fındık toplandı</b><span data-vakit>1. gün, şafak</span></p>
<button type="button" class="takip-tam" data-tam hidden aria-label="Tam ekran göster" title="Tam ekran göster"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
</div>
</div>
</div>

<section class="merak" aria-labelledby="merak-b">
<div class="orta">
<h2 id="merak-b">Neyi merak ediyorsunuz?</h2>
<button type="button" class="buyuk-ara" data-ara><span>Örneğin: konşimento, staj</span></button>
<ul class="konular">${['D', 'K', 'H', 'R', 'M', 'P', 'T', 'Y', 'U', 'N', 'O', 'Q'].map((k) => `<li><a href="yazilar.html#${KONULAR[k][1]}" style="${r(KONULAR[k][2])}">${KONULAR[k][0]} <span>${konuSay(k)}</span></a></li>`).join('')}</ul>
</div>
</section>

<section class="tezgah" aria-labelledby="tezgah-b">
<div class="orta">
<header class="bolum-bas"><h2 id="tezgah-b">Okumak&nbsp;yetmez, deneyin</h2><p>Derste ve stajda işe yarayacak dört araç. Hepsi tarayıcınızda çalışır, girdiğiniz bilgi hiçbir yere gitmez.</p></header>
${tezgah()}
</div>
</section>

<section class="saha-bolum" aria-labelledby="saha-b">
<div class="orta">
<header class="bolum-bas"><h2 id="saha-b">108&nbsp;yazı, 108&nbsp;konteyner</h2><p>Her kutu bir yazı, rengi konusu. Üstüne gelin ya da dokunun, içinde ne olduğunu görün.</p></header>
${saha()}
<div class="son-yazilar"><h3>Son yazılar</h3><ol>${YAZILAR.slice(1, 6).map(([b, s, , t]) => `<li><a href="${adres(s)}"${adres(s).startsWith('http') ? ` ${dis}` : ''}>${b}</a><time datetime="${t}">${tarih(t)}</time></li>`).join('')}</ol><p><a class="dugme petrol" href="yazilar.html">108 yazının tamamı</a></p></div>
</div>
</section>

<section class="ogrenci" aria-labelledby="ogrenci-b">
<div class="orta">
<h2 id="ogrenci-b">Lojistik bölümünü mü düşünüyorsunuz?</h2>
<p>Tercih döneminde en çok sorulanlar ve yanıtları. Okuduktan sonra aklınızda kalan olursa <a href="soru-sor.html">sorun</a>.</p>
<ul class="ogrenci-liste">${O.map((s, i) => `<li>${yazi(s, OAD[i])}</li>`).join('')}</ul>
</div>
</section>

<section class="hoca" aria-labelledby="hoca-b">
<div class="orta">
<div class="hoca-ic">
<h2 id="hoca-b">Sektörden kürsüye</h2>
<p>Dr. Öğr. Üyesi Emre İpekçi blogu Ocak 2010’da, lojistik öğrencisiyken açtı. Schenker Arkas’ta staj yaptı, DHL’de deniz yolu ve uluslararası tedarik zinciri işlerinde çalıştı. 2016’dan beri üniversitede ders veriyor; bugün Samsun Üniversitesi Denizcilik İşletmeleri Yönetimi Bölümünde.</p>
<p><a class="dugme petrol" href="hakkimda.html">Hikâyesi ve yayınları</a></p>
</div>
<div class="hoca-yan">
<div><h3>Ders notları</h3><p>Derslerde kullanılan notların tamamı tek klasörde.</p><p><a class="dugme sari" href="${PROFIL.notlar}" ${dis}>Notları aç</a></p></div>
<div><h3>Lojistik kulübünüz mü var?</h3><p>Üniversitenizin kulübünü yazın, etkinlikler için iletişimde kalalım.</p><p><a class="dugme sari" href="soru-sor.html#kulup">Kulübünüzü yazın</a></p></div>
</div>
</div>
</section>

<dialog class="ad-kutu" id="ad-kutu" aria-labelledby="ad-b"><form method="dialog"><h2 id="ad-b">Bu kutu kimin?</h2><p>Yazdığınız ad yolculuk boyunca kırmızı konteynerin üstünde durur. Yalnızca bu tarayıcıda kalır.</p><label for="ad-gir">Adınız ya da kulübünüz</label><input id="ad-gir" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Örneğin: Ayşe Yılmaz"><p class="ad-onizle" aria-hidden="true"><span data-ad-onizle>EMRE İPEKÇİ</span></p><div class="ilk-dugmeler"><button class="dugme kirmizi" value="yaz">Konteynere yaz</button><button class="dugme cizgi" value="sil" formnovalidate>Emre İpekçi kalsın</button></div></form></dialog>
<dialog class="hatira-kutu" id="hatira" aria-labelledby="hatira-b"><h2 id="hatira-b">Yolculuk hatıranız</h2><img alt="Yolculuk hatırası görseli" data-hatira-resim width="1080" height="1350"><div class="ilk-dugmeler"><button type="button" class="dugme kirmizi" data-hatira-indir>Görseli indir</button><button type="button" class="dugme cizgi" data-hatira-ad>Adı değiştir</button><button type="button" class="dugme cizgi" data-kapat>Kapat</button></div></dialog>`,
};
