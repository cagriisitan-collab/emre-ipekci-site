import { kutuBaslik } from './_kabuk.mjs';
import { GEN, YUK, SEHIR } from '../veri/harita.mjs';
import { kacir } from '../js/parca/metin.js';
import { belgeBagi } from '../dosya.mjs';
/** Hocanın panelden eklediği fotoğraf; eklenmediyse boş */
export const hocaFoto = (H, sinif) => (H.foto?.src ? `<figure class="hoca-foto ${sinif}"><img src="${kacir(H.foto.src)}" alt="${kacir(H.unvan)}"${H.foto.en && H.foto.boy ? ` width="${H.foto.en}" height="${H.foto.boy}" style="--o:${Math.min(1.25, Math.max(0.75, H.foto.en / H.foto.boy)).toFixed(3)}"` : ''}></figure>` : '');
const PROFILLER = [['yok', 'YÖK Akademik'], ['scholar', 'Google Scholar'], ['orcid', 'ORCID'], ['linkedin', 'LinkedIn'], ['notlar', 'Ders notları']];
export default (v) => {
  const H = v.hoca, P = H.profil, yillar = [...new Set(H.makale.map((m) => m[0]))].sort((a, b) => b - a);
  // haritanın betiğine giden veri: yolun şehirleri ve seminer noktaları, haritadaki yerleriyle. Haritada olmayan yer: null
  const yer = (L) => kacir(JSON.stringify(L.map((s) => (SEHIR[s] ? [s, ...SEHIR[s]] : null))));
  const yol = H.durak.map((d) => d.sehir);
  return {
  dosya: 'hakkimda.html', baslik: 'Hakkımda', js: ['hakkimda'], gorsel: H.foto?.src,
  aciklama: 'Dr. Öğr. Üyesi Emre İpekçi: Samsun’dan başlayıp Samsun’a dönen yol, tezleri, makaleleri ve seminer yazıları.',
  govde: `${kutuBaslik({ ad: 'Hakkımda', kutu: 'hakkimda', sira: 7 })}
<section class="orta hak-giris${H.foto?.src ? ' fotolu' : ''}">${hocaFoto(H, 'hak-foto')}<h2>${kacir(H.unvan)}</h2><p>${kacir(H.tanitim)}</p>
<nav class="hak-profil" aria-label="Akademik profiller ve ders notları">${PROFILLER.filter(([k]) => P[k]).map(([k, a]) => `<a ${v.git(P[k])}>${a}</a>`).join('')}</nav></section>
<section class="hak-yol" id="yolculuk" aria-label="Özgeçmiş"><div class="orta hak-yol-ic">
<div class="hak-harita"><canvas id="harita" role="img" aria-label="${kacir(yol.filter((s, i) => s !== yol[i - 1]).join(', '))}: Türkiye haritası üzerinde güzergâh" data-yol="${yer(yol)}" data-sem="${yer([...new Set(H.seminer.map((s) => s[0]))])}" style="aspect-ratio:${GEN}/${YUK}"></canvas>
<p class="hak-acik"><i></i> Sarı noktalar: seminer yazıları</p></div>
<ol class="hak-durak">${H.durak.map((d, i) => `<li data-d="${i}"><p class="hak-yil">${kacir(d.yil)}, ${kacir(d.sehir)}</p><h3>${kacir(d.bas)}</h3><p>${kacir(d.metin)}</p></li>`).join('')}</ol>
</div></section>
<section class="orta hak-yayin" aria-labelledby="yayin-b"><div class="hak-metin"><h2 id="yayin-b">Araştırma</h2><p>${kacir(H.arastirma).replaceAll('{n}', H.makale.length)}</p></div>
<div class="hak-tez">${H.tez.map(([a, b, c, dos]) => `<div><p class="hak-yil">${kacir(a)}</p><h3>${kacir(b)}</h3><p>${kacir(c)}</p>${dos ? belgeBagi(dos, b) : ''}</div>`).join('')}</div>
${yillar.map((y) => `<div class="yz-yil"><h3 class="buyuk-yil">${y}</h3><ol class="makale">${H.makale.filter((m) => m[0] === y).map(([, b, ya, d, i, doi, dos]) => `<li>${doi ? `<a ${v.git(`https://doi.org/${doi}`)}>${kacir(b)}</a>` : `<b>${kacir(b)}</b>`}<p>${kacir(ya)}. <cite>${kacir(d)}</cite>${i ? ` <span class="dizin">${kacir(i)}</span>` : ''}</p>${dos ? belgeBagi(dos, b) : ''}</li>`).join('')}</ol></div>`).join('')}
${H.kaynak ? `<p class="kaynak">${kacir(H.kaynak)}</p>` : ''}</section>
<section class="hak-sem"><div class="orta"><h2>Seminer ve panel yazıları</h2><ul>${[...H.seminer].reverse().map(([, il, ad, y, s, dos]) => { const ic = `<b>${kacir(ad)}</b><span>${kacir(il)}, ${kacir(y)}</span>`; return `<li${dos ? ' class="ekli"' : ''}>${v.yazi(s) ? `<a ${v.git(v.adres(s))}>${ic}</a>` : `<div>${ic}</div>`}${dos ? belgeBagi(dos, ad) : ''}</li>`; }).join('')}</ul><p>Üniversitenizde seminer ya da panel mi düzenliyorsunuz? <a href="soru-sor.html#kulup">Emre Hoca’ya yazın</a>.</p></div></section>`,
  };
};
