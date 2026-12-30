// Sitenin renkli parçaları birer kimlikle anılır: t-D deniz yolu konusu, k-yazilar Yazılar sayfasının kutusu, r-sari sarı yüzeyler.
// Özgün renk burada yazar; yönetimdeki Görünüm bölümü aynı adlı CSS değişkenini (--t-D, --k-yazilar) vererek değiştirir (kaynak/gorunum.mjs).
import { KONULAR } from './konu.mjs';

/** Sayfa başlığı kutuları: [ad, özgün renk] */
export const KUTULAR = {
  haberler: ['Haberler', '#0b3f47'], yazilar: ['Yazılar', '#1f63a8'], araclar: ['Araçlar', '#0b3f47'], sozluk: ['Sözlük', '#b4531c'], hakkimda: ['Hakkımda', '#cf3a21'], soru: ['Soru sor', '#2f7d52'],
  oyun: ['Lojistik oyunu', '#0b3f47'], rota: ['Rota hesabı', '#2f7d52'], incoterms: ['Incoterms 2020', '#cf3a21'], numara: ['Konteyner numarası', '#2f7d52'], ucret: ['Ücrete esas ağırlık', '#1f63a8'], parsiyel: ['Parsiyel yük masrafı', '#b4531c'], liman: ['Liman masrafları', '#0b3f47'], gemide: ['Bay, row, tier', '#1f63a8'], terminal: ['Terminal planı', '#cf3a21'], yok: ['Bulunamayan sayfa', '#40565e'],
};
const parlaklik = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Açık renkli kutunun üstüne koyu yazı gelir */
export const koyuYazi = (renk) => parlaklik(renk) > 0.24;

/** Parsiyel yük aracında konteyneri paylaşan yükler. Satıcının kırmızısı ile alıcının sarısı burada kullanılmaz */
export const YUK_RENK = ['#1f63a8', '#2f7d52', '#b93a78', '#17808a', '#8a5f3c', '#b4531c', '#56728f', '#6f7d35'];
/** Satır içi stil, konu rengi: --r rengin kendisi, --c onu Samsung'da sabitleyen süzgeç */
export const r = (k) => `--r:var(--t-${k},${KONULAR[k][2]});--c:url(#t-${k})`;
/** Satır içi stil, sitenin ana renklerinden biri: petrol, kirmizi, sari */
export const rr = (ad) => `--r:var(--${ad});--c:url(#r-${ad})`;
/** Satır içi stil, sayfa başlığı kutusu */
export const kutuRenk = (ad) => `--renk:var(--k-${ad},${KUTULAR[ad][1]});--kyz:var(--ky-${ad},var(--ky,#fffdf6));--c:url(#k-${ad})`;
/** Satır içi stil, yazının kendi sayfasındaki kutu: rengi konusundan */
export const konuKutu = (k) => `--renk:var(--t-${k},${KONULAR[k][2]});--kyz:var(--ty-${k},var(--ky,${koyuYazi(KONULAR[k][2]) ? '#10242b' : '#fffdf6'}));--c:url(#t-${k})`;
