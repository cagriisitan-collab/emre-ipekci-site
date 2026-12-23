import { kutuBaslik } from './_kabuk.mjs';
import { DURAK, SEMINER, TEZ, MAKALE } from '../veri/hoca.mjs';
import { GEN, YUK, TURKIYE, KOMSU, SEHIR } from '../veri/harita.mjs';
import { PROFIL } from '../veri/site.mjs';
const dis = 'target="_blank" rel="noopener"';
const nokta = (s) => SEHIR[s];
/** İki şehir arasında yay; uzun yolda daha çok kabarır */
const yay = (a, b, i) => { const [x1, y1] = nokta(a), [x2, y2] = nokta(b), dx = x2 - x1, dy = y2 - y1, u = Math.hypot(dx, dy); if (u < 1) return `M${x1} ${y1}`; const k = Math.min(0.3, 46 / u + 0.08) * (i % 2 ? 1 : -1) * (dx > 0 ? 1 : -1); return `M${x1} ${y1}Q${((x1 + x2) / 2 + dy * k).toFixed(1)} ${((y1 + y2) / 2 - dx * k).toFixed(1)} ${x2} ${y2}`; };
const yollar = DURAK.slice(1).map((d, i) => yay(DURAK[i].sehir, d.sehir, i));
const AD = { Samsun: [0, -20, 'middle'], Ankara: [0, 34, 'middle'], İstanbul: [-14, 32, 'middle'], Kırklareli: [6, -16, 'middle'], Hopa: [-4, -18, 'middle'], Görele: [6, 34, 'middle'] };
const yillar = [...new Set(MAKALE.map((m) => m[0]))];
export default {
  dosya: 'hakkimda.html', baslik: 'Hakkımda', js: ['hakkimda'],
  aciklama: 'Dr. Öğr. Üyesi Emre İpekçi: Samsun’dan başlayıp Samsun’a dönen yol, tezleri, makaleleri ve seminer yazıları.',
  govde: `${kutuBaslik({ ad: 'Hakkımda', renk: 'var(--kirmizi)', sira: 7 })}
<section class="orta hak-giris"><h2>Dr. Öğr. Üyesi Emre İpekçi</h2><p>Samsun Üniversitesi Siyasal Bilgiler Fakültesi, Denizcilik İşletmeleri Yönetimi Bölümü. Lojistiğe öğrenciyken başladı, DHL’de sürdürdü, on yıldır üniversitede anlatıyor.</p>
<nav class="hak-profil" aria-label="Akademik profiller ve ders notları"><a href="${PROFIL.yok}" ${dis}>YÖK Akademik</a><a href="${PROFIL.scholar}" ${dis}>Google Scholar</a><a href="${PROFIL.orcid}" ${dis}>ORCID</a><a href="${PROFIL.linkedin}" ${dis}>LinkedIn</a><a href="${PROFIL.notlar}" ${dis}>Ders notları</a></nav></section>
<section class="hak-yol" id="yolculuk" aria-label="Özgeçmiş"><div class="orta hak-yol-ic">
<div class="hak-harita"><svg viewBox="0 0 ${GEN} ${YUK}" role="img" aria-label="Samsun, Ankara, İstanbul, Kırklareli, Hopa, İstanbul, Görele ve yeniden Samsun: Türkiye haritası üzerinde güzergâh">
<defs><linearGradient id="yan"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="dik" x2="0" y2="1"><stop offset="0"/><stop offset=".14" stop-opacity="0"/><stop offset=".76" stop-opacity="0"/><stop offset="1"/></linearGradient><mask id="yumusak" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${GEN + 20}" height="${YUK + 20}"><path fill="url(#yan)" d="M-10-10h${GEN + 20}v${YUK + 20}h-${GEN + 20}z"/><path fill="url(#dik)" d="M-10-10h${GEN + 20}v${YUK + 20}h-${GEN + 20}z"/></mask></defs>
<g mask="url(#yumusak)"><path class="komsu" d="${KOMSU}"/></g><path class="tr" d="${TURKIYE}"/>
<g class="yollar">${yollar.map((y, i) => `<path d="${y}" pathLength="1" data-y="${i}"/>`).join('')}</g>
<g class="sem">${[...new Set(SEMINER.map((s) => s[0]))].map((s) => `<circle cx="${nokta(s)[0]}" cy="${nokta(s)[1]}" r="6"/>`).join('')}</g>
<g class="sehirler">${Object.entries(AD).map(([s, [x, y, a]]) => `<g data-s="${s}"><circle cx="${nokta(s)[0]}" cy="${nokta(s)[1]}" r="9"/><text x="${nokta(s)[0] + x}" y="${nokta(s)[1] + y}" text-anchor="${a}">${s}</text></g>`).join('')}</g>
<g class="kasa" data-kasa transform="translate(${nokta('Samsun').join(' ')})"><rect x="-31" y="-13" width="62" height="26" rx="2"/><path d="M-22-11v22M-13-11v22M-4-11v22M5-11v22M14-11v22M23-11v22"/></g></svg>
<p class="hak-acik"><i></i> Sarı noktalar: seminer yazıları</p></div>
<ol class="hak-durak">${DURAK.map((d, i) => `<li data-d="${i}"><p class="hak-yil">${d.yil}, ${d.sehir}</p><h3>${d.bas}</h3><p>${d.metin}</p></li>`).join('')}</ol>
</div></section>
<section class="orta hak-yayin" aria-labelledby="yayin-b"><div class="hak-metin"><h2 id="yayin-b">Araştırma</h2><p>Çalışmaları ulaştırmada emisyon verimliliği, limanlar, demir yolu, soğuk zincir ve üçüncü parti lojistik üzerinde yoğunlaşıyor. YÖK Akademik’te 33 yayın kaydı var; 14 makalesi aşağıda.</p></div>
<div class="hak-tez">${TEZ.map(([a, b, c]) => `<div><p class="hak-yil">${a}</p><h3>${b}</h3><p>${c}</p></div>`).join('')}</div>
${yillar.map((y) => `<div class="yz-yil"><h3 class="buyuk-yil">${y}</h3><ol class="makale">${MAKALE.filter((m) => m[0] === y).map(([, b, ya, d, i, doi]) => `<li>${doi ? `<a href="https://doi.org/${doi}" ${dis}>${b}</a>` : `<b>${b}</b>`}<p>${ya}. <cite>${d}</cite>${i ? ` <span class="dizin">${i}</span>` : ''}</p></li>`).join('')}</ol></div>`).join('')}
<p class="kaynak">Yayın listesi ve görevler YÖK Akademik’ten alındı, 23 Aralık 2026.</p></section>
<section class="hak-sem"><div class="orta"><h2>Seminer ve panel yazıları</h2><ul>${[...SEMINER].reverse().map(([, il, ad, y, s]) => `<li><a href="https://www.emreipekci.com/${s}/" ${dis}><b>${ad}</b><span>${il}, ${y}</span></a></li>`).join('')}</ul><p>Üniversitenizde seminer ya da panel mi düzenliyorsunuz? <a href="soru-sor.html#kulup">Emre Hoca’ya yazın</a>.</p></div></section>`,
};
