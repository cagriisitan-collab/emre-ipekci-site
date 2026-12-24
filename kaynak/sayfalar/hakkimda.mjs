import { kutuBaslik } from './_kabuk.mjs';
import { DURAK, SEMINER, TEZ, MAKALE } from '../veri/hoca.mjs';
import { GEN, YUK } from '../veri/harita.mjs';
import { PROFIL } from '../veri/site.mjs';
const dis = 'target="_blank" rel="noopener"';
const yillar = [...new Set(MAKALE.map((m) => m[0]))];
export default {
  dosya: 'hakkimda.html', baslik: 'Hakkımda', js: ['hakkimda'],
  aciklama: 'Dr. Öğr. Üyesi Emre İpekçi: Samsun’dan başlayıp Samsun’a dönen yol, tezleri, makaleleri ve seminer yazıları.',
  govde: `${kutuBaslik({ ad: 'Hakkımda', renk: '#cf3a21', sira: 7 })}
<section class="orta hak-giris"><h2>Dr. Öğr. Üyesi Emre İpekçi</h2><p>Samsun Üniversitesi Siyasal Bilgiler Fakültesi, Denizcilik İşletmeleri Yönetimi Bölümü. Lojistiğe öğrenciyken başladı, DHL’de sürdürdü, on yıldır üniversitede anlatıyor.</p>
<nav class="hak-profil" aria-label="Akademik profiller ve ders notları"><a href="${PROFIL.yok}" ${dis}>YÖK Akademik</a><a href="${PROFIL.scholar}" ${dis}>Google Scholar</a><a href="${PROFIL.orcid}" ${dis}>ORCID</a><a href="${PROFIL.linkedin}" ${dis}>LinkedIn</a><a href="${PROFIL.notlar}" ${dis}>Ders notları</a></nav></section>
<section class="hak-yol" id="yolculuk" aria-label="Özgeçmiş"><div class="orta hak-yol-ic">
<div class="hak-harita"><canvas id="harita" role="img" aria-label="Samsun, Ankara, İstanbul, Kırklareli, Hopa, İstanbul, Görele ve yeniden Samsun: Türkiye haritası üzerinde güzergâh" style="aspect-ratio:${GEN}/${YUK}"></canvas>
<p class="hak-acik"><i></i> Sarı noktalar: seminer yazıları</p></div>
<ol class="hak-durak">${DURAK.map((d, i) => `<li data-d="${i}"><p class="hak-yil">${d.yil}, ${d.sehir}</p><h3>${d.bas}</h3><p>${d.metin}</p></li>`).join('')}</ol>
</div></section>
<section class="orta hak-yayin" aria-labelledby="yayin-b"><div class="hak-metin"><h2 id="yayin-b">Araştırma</h2><p>Çalışmaları ulaştırmada emisyon verimliliği, limanlar, demir yolu, soğuk zincir ve üçüncü parti lojistik üzerinde yoğunlaşıyor. YÖK Akademik’te 33 yayın kaydı var; 14 makalesi aşağıda.</p></div>
<div class="hak-tez">${TEZ.map(([a, b, c]) => `<div><p class="hak-yil">${a}</p><h3>${b}</h3><p>${c}</p></div>`).join('')}</div>
${yillar.map((y) => `<div class="yz-yil"><h3 class="buyuk-yil">${y}</h3><ol class="makale">${MAKALE.filter((m) => m[0] === y).map(([, b, ya, d, i, doi]) => `<li>${doi ? `<a href="https://doi.org/${doi}" ${dis}>${b}</a>` : `<b>${b}</b>`}<p>${ya}. <cite>${d}</cite>${i ? ` <span class="dizin">${i}</span>` : ''}</p></li>`).join('')}</ol></div>`).join('')}
<p class="kaynak">Yayın listesi ve görevler YÖK Akademik’ten alındı, 23 Aralık 2026.</p></section>
<section class="hak-sem"><div class="orta"><h2>Seminer ve panel yazıları</h2><ul>${[...SEMINER].reverse().map(([, il, ad, y, s]) => `<li><a href="https://www.emreipekci.com/${s}/" ${dis}><b>${ad}</b><span>${il}, ${y}</span></a></li>`).join('')}</ul><p>Üniversitenizde seminer ya da panel mi düzenliyorsunuz? <a href="soru-sor.html#kulup">Emre Hoca’ya yazın</a>.</p></div></section>`,
};
