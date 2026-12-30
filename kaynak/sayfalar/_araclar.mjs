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
import { kutuRenk } from '../veri/renk.mjs';
import { TUR, yolRenk } from '../veri/rota.mjs';
import { ROTA_ORNEK as RO } from '../veri/rota-ornek.gen.mjs';
import { sureYaz, salimYaz } from '../js/parca/rota-yazi.js';

const cizgi = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
/** Rota formunun iki yeri ve aralarındaki değiştirme düğmesi. Sayfada bir kez kullanılır */
export const rotaYerleri = (n = '', v = '') => { const al = (ad, id, d) => `<div class="ya" data-yer="${id}"><label for="ya-${id}">${ad}</label><input id="ya-${id}" name="${id}" type="text" value="${d}" placeholder="Kent ya da liman" autocomplete="off"></div>`; return `<div class="rt-yerler">${al('Nereden', 'n', n)}
<button type="button" class="rt-degis" data-degis aria-label="Nereden ile nereye yer değiştirsin" title="Yer değiştir">${cizgi('<path d="M7 19V4M7 4 3.5 8M7 4l3.5 4M17 5v15M17 20l3.5-4M17 20l-3.5-4"/>')}</button>
${al('Nereye', 'v', v)}</div>`; };
/** Ana sayfada gemi haritasının yanında, Araçlar sayfasında en üstte duran rota kutusu */
export const rotaKutu = (v) => `<div class="rota-kutu" style="${kutuRenk('rota')}">
<div class="rk-sol"><h2 id="rota-b"><a href="rota.html">${v.metin('rotab')}</a></h2><p>${v.metin('rotap')}</p>
<form class="rk-form" action="${v.canli ? '/rota/' : 'rota.html'}" data-rota-kutu>${rotaYerleri(RO.nereden, RO.nereye)}<button class="dugme sari">Yolları karşılaştırın</button></form></div>
<table class="rk-ornek"><caption>${RO.nereden} – ${RO.nereye}, ${RO.ton} ton yük</caption><thead class="gizli"><tr><th scope="col">Yol</th><th scope="col">Süre</th><th scope="col">Salım</th></tr></thead><tbody>${RO.satir.map(([t, saat, , co2]) => `<tr data-t="${t}" style="${yolRenk(t)}"><th scope="row">${TUR[t][0]}</th><td>${sureYaz(saat)}</td><td>${salimYaz(co2)} CO₂</td></tr>`).join('')}</tbody></table>
</div>`;
/** Ana sayfada ve Araçlar sayfasında en üstte duran oyun kutusu */
export const oyunKutu = (v) => `<a class="oyun-kutu" href="lojistik-oyunu.html" style="${kutuRenk('oyun')}"><img data-canli src="varlik/gorsel/oyun-gumruk.webp" alt="Oyundan bir an: gümrük memuru masasında evrakları bekliyor, arkasında yüklü konteyner" width="1440" height="800" loading="lazy"><span class="oyk-ic"><span class="tz-ad">${v.metin('oyunb')}</span><span>${v.metin('oyunp')}</span><span class="dugme sari">Oyunu açın</span></span></a>`;
export const KONT = [
  ['20’lik', '5,900 m', '2,352 m', '2,395 m', '2,340 × 2,292 m', '33,2 m³', '28.130 kg'],
  ['40’lık', '12,032 m', '2,352 m', '2,395 m', '2,340 × 2,292 m', '67,7 m³', '28.750 kg'],
  ['40’lık yüksek', '12,032 m', '2,350 m', '2,700 m', '2,340 × 2,597 m', '76,3 m³', '28.600 kg'],
  ['Tır dorsesi', '13,60 m', '2,45 m', '2,70 m', 'yandan ve arkadan', '90 m³', '26.000 kg'],
];
/** Sayfanın altındaki araç bağlantıları; araç sayfasında kendisi dışındakiler */
function araclarSirasi(bu) {
  const L = ARACLAR.filter((a) => a.dosya !== bu);
  return `<nav class="oteki${L.length > 3 && L.length % 3 ? ' dort' : ''}" aria-label="${L.length > 3 ? 'Araçlar' : 'Diğer araçlar'}"><div class="orta">${L.map((a) => `<a href="${a.dosya}"><b>${a.ad}</b><span>${a.kisa}</span></a>`).join('')}</div></nav>`;
}
/** Araç sayfalarının ortak alt bölümü: açıklama, tablo, ilgili yazılar, öteki araçlar */
export const aracAlt = (v, { baslik, metin, tablo = '', yazilar, bu }) => `<section class="arac-alt"><div class="orta arac-alt-ic">
<div class="arac-metin"><h2>${baslik}</h2>${metin}</div>
<aside><h3>Emre Hoca’nın yazıları</h3><ul class="arac-yazi">${yazilar.map(v.yazi).filter(Boolean).map(([b, s, , t]) => `<li><a ${v.git(v.canli ? v.adres(s) : `https://www.emreipekci.com/${s}/`)}>${kacir(b)}</a><time datetime="${t}">${tarih(t)}</time></li>`).join('')}</ul></aside>
${tablo ? `<div class="arac-tablo">${tablo}</div>` : ''}
</div></section>
${araclarSirasi(bu)}`;

const aracKisa = (d) => ARACLAR.find((a) => a.dosya === d).kisa;
/** Araçların tanıtımı: ikisi çalışan küçük hâliyle. bas: en üste konacak kutu */
export const tezgah = (bas = '') => `<div class="tezgah-ic">
${bas}<a class="tz-yukle" href="konteyner-yukleme.html"><img data-canli src="varlik/gorsel/yukleme.webp" alt="Kolilerle dolmakta olan açık kapılı bir konteyner" width="1200" height="800" loading="lazy"><span class="tz-ad">Konteyner yükleme</span><span class="tz-kisa">${aracKisa('konteyner-yukleme.html')}</span></a>
<div class="tz-no" id="mini-no"><h3><a href="konteyner-no.html">Konteyner numarası</a></h3>${noFormu(true)}</div>
<div class="tz-ucret" id="mini-ucret"><h3><a href="ucrete-esas-agirlik.html">Ücrete esas ağırlık</a></h3>${ucretFormu(true)}</div>
<a class="tz-inco" href="incoterms.html"><span class="tz-ad">Incoterms 2020</span><span class="tz-harf" aria-hidden="true">${['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map((t, i) => `<i style="--y:${i}">${t}</i>`).join('')}</span><span class="tz-kisa">${aracKisa('incoterms.html')}</span></a>
${[['parsiyel-yuk', 'parsiyel'], ['liman-masrafi', 'liman'], ['gemide-yer', 'gemide'], ['terminal-plani', 'terminal']].map(([d, r]) => `<a class="tz-kucuk" href="${d}.html"><img data-canli src="varlik/gorsel/arac-${r}.svg" alt="" width="320" height="150" loading="lazy"><span class="tz-ad">${ARACLAR.find((a) => a.dosya === `${d}.html`).ad}</span><span class="tz-kisa">${aracKisa(`${d}.html`)}</span></a>`).join('\n')}
</div>`;
