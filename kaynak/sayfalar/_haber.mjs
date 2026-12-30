// Haberin göründüğü yerler: ana sayfada dönen manşet, kart ızgarası (ana sayfa, Haberler sayfası, haberin altı). Biçimi: css/haber.css
import { tarih } from '../veri/konu.mjs';
import { kacir } from '../js/parca/metin.js';
import { kutuRenk } from '../veri/renk.mjs';

const MANSET = 5; // manşette en çok bu kadar haber döner
/** En yeni haberler manşette, onlardan sonraki üçü altında kart olur. Az haberde önce manşet dolar; kart sırası hiç eksik kalmaz */
export function mansetBol(L) { const k = L.length > MANSET ? Math.min(MANSET, Math.max(3, L.length - 3)) : L.length; return [L.slice(0, k), L.slice(k, k + 3)]; }

/** Resimsiz haberde resmin yerinde konteynerin yan yüzü durur. Dik resim (afiş) ile küçük resim kırpılıp büyütülmez, konteynerin üstüne asılır */
const bicim = (h) => (!h.gorsel ? ' resimsiz' : h.en && (h.en / h.boy < 1.2 || h.en < 700) ? ' asili' : '');
const resim = (h, hemen) => (h.gorsel ? `<img src="${kacir(h.gorsel)}" alt="" width="${h.en || 1600}" height="${h.boy || 1067}"${hemen ? '' : ' loading="lazy"'} decoding="async">` : '<b class="oluk-ad" aria-hidden="true">EMRE İPEKÇİ</b>');
const bag = (h) => `<a href="/haber/${h.kisa}/">${kacir(h.baslik)}</a>`, gun = (h) => `<time datetime="${h.tarih}">${tarih(h.tarih)}</time>`;

/** Başlığın bağlantısı bütün kareyi kaplar, bu düğme de aynı yere gider. Gerçek bağlantı olmalı: fare üstüne gelince kalkıp başlığın bağlantısının önüne geçiyor */
const oku = (h, sinif) => `<a class="${sinif}" href="/haber/${h.kisa}/" tabindex="-1" aria-hidden="true">Devamını oku</a>`;

const OK = (y) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="${y}"/></svg>`;
/** Dönen manşet. Betik çalışmazsa yana kaydırılan bir sıradır; düğmeleri js/parca/manset.js açar */
export const manset = (L, bas = 'h3') => `<div class="manset${L.length > 1 ? '' : ' tek'}" data-manset role="group" aria-label="Son haberler" style="${kutuRenk('haberler')}">
<ol class="mn-ray">${L.map((h) => `<li class="mn-kare${bicim(h)}"><div class="mn-foto oluk">${resim(h)}</div><div class="mn-yazi">${gun(h)}<${bas}>${bag(h)}</${bas}>${h.ozet ? `<p>${kacir(h.ozet)}</p>` : ''}${oku(h, 'dugme sari')}</div></li>`).join('')}</ol>
${L.length > 1 ? `<div class="mn-kumanda" hidden><button type="button" class="mn-ok" data-yon="-1" aria-label="Önceki haber">${OK('M15 4 7 12l8 8')}</button><div class="mn-hat" style="--n:${L.length}">${L.map((h, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}. haber: ${kacir(h.baslik)}"></button>`).join('')}<span class="mn-kutu" aria-hidden="true"></span></div><button type="button" class="mn-ok" data-yon="1" aria-label="Sonraki haber">${OK('m9 4 8 8-8 8')}</button><button type="button" class="mn-dur" data-dur><span class="ok" aria-hidden="true"></span></button></div>
<p class="gizli" aria-live="polite" data-mn-ses></p>
` : ''}</div>`;

/** Haber kartları. sinif 'uclu': en çok üç kartlık sıra (ana sayfa, haberin altı). hemen: ilk kaç resim beklemeden yüklensin. 'ilk' kart telefonda büyük durur */
export const haberIzgara = (L, bas = 'h2', { sinif = '', hemen = 0 } = {}) => `<ol class="haber-izgara${sinif ? ` ${sinif}` : ''}" data-n="${Math.min(3, L.length)}" style="${kutuRenk('haberler')}">${L.map((h, i) => `<li class="haber-kart${bicim(h)}${i || sinif ? '' : ' ilk'}" data-t="${h.tarih}"><div class="hk-resim oluk">${resim(h, i < hemen)}</div><div class="hk-yazi">${gun(h)}<${bas}>${bag(h)}</${bas}>${h.ozet ? `<p>${kacir(h.ozet)}</p>` : ''}${oku(h, 'hk-oku')}</div></li>`).join('')}</ol>`;
