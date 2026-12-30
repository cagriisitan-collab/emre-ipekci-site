// Araç formları: hem kendi sayfalarında hem ana sayfadaki küçük hâlleriyle kullanılır
export const noFormu = (mini) => `<form class="no-form${mini ? ' mini' : ''}" data-no-form novalidate>
<label for="no-gir">${mini ? 'Kutunun yan yüzündeki on bir hane' : 'Konteyner numarası'}</label>
<input id="no-gir" class="no-gir" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="15" value="MSCU 639870 5" aria-describedby="no-sonuc">
<p id="no-sonuc" class="no-sonuc" data-no-sonuc aria-live="polite"></p>
</form>`;

export const ucretFormu = (mini) => `<form class="ucret-form${mini ? ' mini' : ''}" data-ucret-form novalidate>
<div class="alanlar"><label>Hacim (m³)<input type="number" inputmode="decimal" name="hacim" min="0" step="0.01" value="4"></label><label>Tartı (kg)<input type="number" inputmode="decimal" name="kilo" min="0" step="1" value="900"></label></div>
<ul class="ucret-sonuc" data-ucret-sonuc aria-live="polite"></ul>
</form>`;

import { tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { ARACLAR } from '../veri/site.mjs';
import { r } from '../veri/renk.mjs';
export const KONT = [
  ['20’lik', '5,900 m', '2,352 m', '2,395 m', '2,340 × 2,292 m', '33,2 m³', '28.130 kg'],
  ['40’lık', '12,032 m', '2,352 m', '2,395 m', '2,340 × 2,292 m', '67,7 m³', '28.750 kg'],
  ['40’lık yüksek', '12,032 m', '2,350 m', '2,700 m', '2,340 × 2,597 m', '76,3 m³', '28.600 kg'],
  ['Tır dorsesi', '13,60 m', '2,45 m', '2,70 m', 'yandan ve arkadan', '90 m³', '26.000 kg'],
];
/** Araç sayfalarının ortak alt bölümü: açıklama, tablo, ilgili yazılar, öteki araçlar */
export const aracAlt = (v, { baslik, metin, tablo = '', yazilar, bu }) => `<section class="arac-alt"><div class="orta arac-alt-ic">
<div class="arac-metin"><h2>${baslik}</h2>${metin}</div>
<aside><h3>Emre Hoca’nın yazıları</h3><ul class="arac-yazi">${yazilar.map(v.yazi).filter(Boolean).map(([b, s, , t]) => `<li><a ${v.git(v.canli ? v.adres(s) : `https://www.emreipekci.com/${s}/`)}>${kacir(b)}</a><time datetime="${t}">${tarih(t)}</time></li>`).join('')}</ul></aside>
${tablo ? `<div class="arac-tablo">${tablo}</div>` : ''}
</div></section>
<nav class="oteki" aria-label="Diğer araçlar"><div class="orta">${ARACLAR.filter((a) => a.dosya !== bu).map((a) => `<a href="${a.dosya}"><b>${a.ad}</b><span>${a.kisa}</span></a>`).join('')}</div></nav>`;

const aracKisa = (d) => ARACLAR.find((a) => a.dosya === d).kisa;
/** Beş aracın tanıtımı: ikisi çalışan küçük hâliyle */
export const tezgah = () => `<div class="tezgah-ic">
<a class="tz-yukle" href="konteyner-yukleme.html"><img data-canli src="varlik/gorsel/yukleme.webp" alt="Kolilerle dolmakta olan açık kapılı bir konteyner" width="1200" height="800" loading="lazy"><span class="tz-ad">Konteyner yükleme</span><span class="tz-kisa">${aracKisa('konteyner-yukleme.html')}</span></a>
<div class="tz-no" id="mini-no"><h3><a href="konteyner-no.html">Konteyner numarası</a></h3>${noFormu(true)}</div>
<div class="tz-ucret" id="mini-ucret"><h3><a href="ucrete-esas-agirlik.html">Ücrete esas ağırlık</a></h3>${ucretFormu(true)}</div>
<a class="tz-gemi" href="gemi-haritasi.html" style="${r('D')}"><img data-canli src="varlik/gorsel/dunya.svg" alt="" width="1080" height="500" loading="lazy"><span class="tz-ad">Gemi haritası</span><span class="tz-kisa">${aracKisa('gemi-haritasi.html')}</span></a>
<a class="tz-inco" href="incoterms.html"><span class="tz-ad">Incoterms 2020</span><span class="tz-harf" aria-hidden="true">${['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map((t, i) => `<i style="--y:${i}">${t}</i>`).join('')}</span><span class="tz-kisa">${aracKisa('incoterms.html')}</span></a>
</div>`;
