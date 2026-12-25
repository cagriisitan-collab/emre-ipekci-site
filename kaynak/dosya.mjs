// Yüklenen belgeler (PDF, Word, Excel, sunum). Sunucu, sayfalar ve yönetim sayfası aynı listeyi kullanır.
import { kacir } from './js/parca/metin.js';

const OOXML = 'application/vnd.openxmlformats-officedocument', ODF = 'application/vnd.oasis.opendocument';
/** uzantı: [kutunun üstündeki yazı, içerik türü]. Kutunun rengi: css/icerik.css, .ek-tur */
export const BELGE_TUR = {
  pdf: ['PDF', 'application/pdf'],
  docx: ['WORD', `${OOXML}.wordprocessingml.document`], doc: ['WORD', 'application/msword'], odt: ['WORD', `${ODF}.text`],
  xlsx: ['EXCEL', `${OOXML}.spreadsheetml.sheet`], xls: ['EXCEL', 'application/vnd.ms-excel'], ods: ['EXCEL', `${ODF}.spreadsheet`],
  pptx: ['SUNUM', `${OOXML}.presentationml.presentation`], ppt: ['SUNUM', 'application/vnd.ms-powerpoint'], ppsx: ['SUNUM', `${OOXML}.presentationml.slideshow`], pps: ['SUNUM', 'application/vnd.ms-powerpoint'], odp: ['SUNUM', `${ODF}.presentation`],
};
/** Cloudflare KV'de bir değer en çok 25 MiB, ücretsiz planda bütün depo 1 GB */
export const EN_COK_BELGE = 25e6, ALAN_SINIRI = 1e9;
/** Dosya seçme penceresinin süzgeci: uzantılar ve, telefonlar için, içerik türleri */
export const KABUL = [...Object.keys(BELGE_TUR).map((u) => `.${u}`), ...new Set(Object.values(BELGE_TUR).map((x) => x[1]))].join(',');

export const uzanti = (ad) => (String(ad ?? '').match(/\.([a-z]{3,4})$/i)?.[1] || '').toLowerCase();
export const belgeMi = (ad) => Object.hasOwn(BELGE_TUR, uzanti(ad));
/** Saklanacak ad: tek satır, yön değiştiren gizli karakter yok, uzunsa uzantısı korunarak kısalır */
export function dosyaAdi(x, n = 160) {
  const ad = String(x ?? '').normalize('NFC').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\u0000-\u001f\s]+/g, ' ').trim(), son = ad.length > n && uzanti(ad);
  return ad.length > n ? `${ad.slice(0, n - (son ? son.length + 1 : 0)).replace(/[\ud800-\udbff]$/, '').trim()}${son ? `.${son}` : ''}` : ad;
}
/** Bazı telefonlar dosyayı uzantısız verir; uzantısı içerik türünden bulunur. Belge değilse boş */
export const belgeAdi = (ad, tur) => { if (belgeMi(ad)) return ad; const u = Object.keys(BELGE_TUR).find((k) => BELGE_TUR[k][1] === tur); return u ? `${ad || 'dosya'}.${u}` : ''; };
/** Yalnız bu siteye yüklenmiş belgeler */
export const belgeTemiz = (u) => (typeof u === 'string' && /^\/dosya\/[a-z0-9]{16,64}\/[a-z0-9-]{1,100}\.[a-z]{3,4}$/.test(u) && belgeMi(u) ? u : null);
/** Dosya adından okunur ad: "SDU_Lojistik-Gunleri_2025.pdf" → "SDU Lojistik-Gunleri 2025" */
export const adOner = (ad) => String(ad ?? '').normalize('NFC').replace(/\.[a-z]{3,4}$/i, '').replace(/[_\s]+/g, ' ').trim().slice(0, 160);
const ondalik = (x, n) => x.toFixed(n).replace(/\.0$/, '').replace('.', ',');
export const boyutYaz = (b) => (b >= 1e9 ? `${ondalik(b / 1e9, 1)} GB` : b >= 1e6 ? `${ondalik(b / 1e6, b < 1e7 ? 1 : 0)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/** Dosyanın türü: PDF, WORD, EXCEL ya da SUNUM */
export const belgeTuru = (adres) => BELGE_TUR[uzanti(adres)][0];

const kutu = (tur) => `<span class="ek-tur" data-t="${tur}">${tur}</span>`;
const hedef = (tur) => (tur === 'PDF' ? ' target="_blank" rel="noopener"' : ''); // PDF tarayıcıda açılır, ötekiler iner
/** Yazının içindeki dosya: türü, adı, boyu */
export const belgeKarti = ({ adres, ad, boyut }) => { const t = belgeTuru(adres); return `<p class="ek"><a href="${kacir(adres)}"${hedef(t)}>${kutu(t)}<b>${kacir(ad || 'Dosya')}</b>${boyut ? `<span class="ek-boy">${boyutYaz(boyut)}</span>` : ''}</a></p>`; };
/** Makale, tez ve seminer satırının altındaki dosya */
export const belgeBagi = (adres, ne) => { const t = belgeTuru(adres), is = t === 'PDF' ? 'Dosyayı aç' : 'Dosyayı indir'; return `<a class="ek-bag" href="${kacir(adres)}"${hedef(t)}>${kutu(t)} <span class="ek-ne">${is}</span><span class="gizli">: ${kacir(ne)}</span></a>`; };
