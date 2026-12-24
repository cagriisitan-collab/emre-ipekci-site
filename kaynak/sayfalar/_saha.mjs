import { YAZILAR, KONULAR, tarih, adres, NO } from '../veri/yazilar.mjs';
import { kacir } from './_kabuk.mjs';
import { r } from '../veri/renk.mjs';

/** Yıllara göre istiflenmiş 108 konteyner: yatayda yıl, her kutu bir yazı */
export function saha() {
  const yil = {};
  for (const y of [...YAZILAR].reverse()) (yil[y[3].slice(0, 4)] ??= []).push(y);
  return `<div class="saha" data-saha>
<p class="saha-etiket" data-saha-etiket aria-live="polite"><span>Bir kutu seçin.</span></p>
<ol class="saha-yillar" style="--en-cok:${Math.max(...Object.values(yil).map((l) => l.length))}">${Object.entries(yil).map(([y, l]) => `<li><div class="istif" aria-hidden="true">${l.map(([b, s, k, t]) => `<a tabindex="-1" href="${adres(s)}" style="${r(KONULAR[k[0]][2])}" data-k="${k}" data-t="${tarih(t)}" data-n="${NO[s]}" data-b="${kacir(b)}"></a>`).join('')}</div><p><b>${y}</b> <span>${l.length} yazı</span></p></li>`).join('')}</ol>
</div>`;
}
