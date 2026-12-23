import { aracAlt } from './_araclar.mjs';
import { kutuBaslik } from './_kabuk.mjs';
import { ADIM, TERIM } from '../veri/incoterms.mjs';
const I = {
  paket: '<path d="M5 10 16 5l11 5v12l-11 5-11-5zM5 10l11 5 11-5M16 15v12"/>',
  yukle: '<path d="M4 23h15V11h-6l-3 6H4zM19 25h9M22 6v19M22 14h7v7h-7"/><circle cx="8" cy="25" r="2.4"/><circle cx="16" cy="25" r="2.4"/>',
  on: '<path d="M2 9h17v13H2zM19 13h5l5 5v4H19z"/><circle cx="8" cy="24" r="2.6"/><circle cx="24" cy="24" r="2.6"/>',
  ihr: '<path d="M5 27V8M5 11l22-4M9 27h14M8 4h17"/><path d="M21 14h7v9h-7z"/>',
  gemiye: '<path d="M16 3v7M11 14l5-4 5 4M9 14h14v8H9zM3 28h26"/>',
  ana: '<path d="M3 19h26l-3 7H7zM8 19v-5h6v5M14 19v-8h6v8M20 19v-4h5v4M2 29c3-2 5-2 7 0 3-2 5-2 7 0 3-2 5-2 7 0 3-2 5-2 7 0"/>',
  bosalt: '<path d="M5 28V5h22M22 5v6M18 11h9v7h-9zM2 28h28M9 21h9v7H9z"/>',
  ith: '<path d="M27 27V8M27 11 5 7M9 27h14M7 4h17"/><path d="M4 14h7v9H4z"/>',
  son: '<path d="M2 11h16v12H2zM18 14h6l5 5v4H18z"/><circle cx="8" cy="24" r="2.6"/><circle cx="23" cy="24" r="2.6"/>',
  indir: '<path d="M4 28V12L16 5l12 7v16M10 28V17h12v11M10 22h12"/>',
};
const ikon = (k) => `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
const dug = (k) => `<label class="inco-sec"><input type="radio" name="terim" value="${k}"${k === 'FOB' ? ' checked' : ''}><span>${k}</span></label>`;
const AD = { S: 'satıcı', A: 'alıcı', K: 'sözleşmeye bağlı' };
const her = Object.keys(TERIM).filter((k) => !TERIM[k][2]), deniz = Object.keys(TERIM).filter((k) => TERIM[k][2]);
export default {
  dosya: 'incoterms.html', ust: 'araclar.html', baslik: 'Incoterms 2020', js: ['incoterms'], tema: '#ffffff',
  aciklama: 'On bir teslim şeklini seçin; masrafı ve riski satıcının nereye kadar taşıdığını, alıcının nerede devraldığını adım adım görün.',
  govde: `${kutuBaslik({ ad: 'Incoterms 2020', renk: 'var(--kirmizi)', sira: 2 })}
<section class="orta inco" id="inco">
<p class="inco-giris">Bir teslim şekli seçin. Kırmızı satıcının, sarı alıcının payını gösterir.</p>
<fieldset class="inco-secim"><legend class="gizli">Teslim şekli</legend><div><p>Her taşıma türünde</p><div class="inco-grup">${her.map(dug).join('')}</div></div><div><p>Yalnız deniz ve iç su yolunda</p><div class="inco-grup">${deniz.map(dug).join('')}</div></div></fieldset>
<div class="inco-ozet" aria-live="polite"><h2><span data-kod>FOB</span> <span data-tr>${TERIM.FOB[1]}</span></h2><p data-ozet>${TERIM.FOB[5]}</p></div>
<div class="inco-hat" role="img" aria-label="Seçilen teslim şeklinde masraf ve riskin adımlara dağılımı. Ayrıntısı aşağıdaki tabloda.">
<div class="inco-ad"><b></b><b>Masraf</b><b>Risk</b></div>
${ADIM.map(([k, a], i) => `<div class="inco-adim" data-i="${i}"><p>${ikon(k)}<span>${a}</span></p><i data-m></i><i data-r></i></div>`).join('')}
</div>
<ul class="inco-acik" aria-hidden="true"><li class="S">Satıcı</li><li class="A">Alıcı</li><li class="K">Taşıma sözleşmesine bağlı</li></ul>
<dl class="inco-bilgi"><div><dt>Risk ne zaman geçer?</dt><dd data-risk>${TERIM.FOB[6]}</dd></div><div><dt>İhracat gümrüğü</dt><dd data-ihr></dd></div><div><dt>İthalat gümrüğü</dt><dd data-ith></dd></div><div><dt>Yük sigortası</dt><dd data-sig-b></dd></div><div><dt>Özgün adı</dt><dd data-en lang="en">${TERIM.FOB[0]}</dd></div></dl>
</section>
<section class="orta inco-tum" aria-labelledby="tum-b"><h2 id="tum-b">On biri bir arada</h2><p>Masraf dağılımı. Koyu çizgi riskin alıcıya geçtiği yerdir.</p>
<table class="inco-tablo"><thead><tr><td></td>${ADIM.map(([k, a]) => `<th scope="col"><span class="gizli">${a}</span>${ikon(k)}</th>`).join('')}</tr></thead><tbody>${[...her, ...deniz].map((k) => `<tr><th scope="row"><button type="button" data-terim="${k}">${k}</button></th>${[...TERIM[k][3]].map((c, i) => `<td class="${c}${TERIM[k][4] === i ? ' risk' : ''}"><span class="gizli">${AD[c]}${TERIM[k][4] === i ? ', risk burada geçer' : ''}</span></td>`).join('')}</tr>`).join('')}</tbody></table></section>
${aracAlt({
    baslik: 'Sık karıştırılan üç nokta',
    metin: `<p><strong>Masraf ile risk ayrı yerde geçebilir.</strong> C ile başlayan kurallarda satıcı navlunu varışa kadar öder, risk ise yolun başında alıcıya geçer. Gemi battığında zararı alıcı karşılar.</p>
<p><strong>Konteynerde FOB yerine FCA.</strong> Konteyner gemiye değil terminale teslim edilir. Uluslararası Ticaret Odası bu yüzden konteyner yükünde FOB, CFR ve CIF yerine FCA, CPT ve CIP kullanılmasını önerir.</p>
<p><strong>Incoterms mülkiyeti anlatmaz.</strong> Malın ne zaman alıcının olduğu, ödemenin nasıl yapılacağı satış sözleşmesinde ayrıca yazılır. Sözleşmeye kuralın yanına yeri ve yılı da yazın: “FCA Samsun Limanı, Incoterms 2020”.</p>
<p class="kaynak">Tablo, ICC’nin Incoterms 2020 kurallarından sadeleştirildi. FCA’da teslim yeri taşıyıcının terminali, CPT ve CIP’de varış yeri varış terminali kabul edildi. Bağlayıcı olan kuralların resmî metnidir.</p>`,
    yazilar: ['lojistik-ve-dis-ticaret-html', 'dis-ticaretde-yeni-pazarlar-html', 'dahilde-isleme-rejimi-html'], bu: 'incoterms.html',
  })}`,
};
