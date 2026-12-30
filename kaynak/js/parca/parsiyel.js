// Parsiyel (LCL) yükün masrafı: her yükün hacmi ile ağırlığından büyük olanı, teslim şekline göre satıcı ve alıcı payıyla çarpılır.
// Kurallar ve örnekler Emre İpekçi'nin "Konteyner Operasyonları" ders notundan (170-177. sayfalar).
import { TERIM } from '../../veri/incoterms.mjs';

/** Beş masraf ve her birinin Incoterms adımı (veri/incoterms.mjs ADIM sırası) */
export const MASRAF = [['Çıkış ülkesinde iç nakliye', 2], ['Çıkış ülkesinde lokal masraf', 4], ['Navlun', 5], ['Varış ülkesinde lokal masraf', 6], ['Varış ülkesinde iç nakliye', 8]];
/** Konteyner: [ad, iç yükseklik m (istiflenemeyen yük bu kadar yüksek sayılır), hacim m³, uzunluk m] */
export const KONTEYNER = { y20: ['20’lik', 2.39, 33.2, 5.9], y40: ['40’lık', 2.39, 67.7, 12.03], hc: ['40’lık yüksek', 2.69, 76.3, 12.03] };
/** Kap türleri: [ad, boy, en] (cm); boy yoksa ölçü elle yazılır */
export const KAP = { euro: ['Euro palet', 120, 80], iso: ['ISO palet', 120, 100], koli: ['Koli'], sandik: ['Sandık'], varil: ['Varil'], cuval: ['Çuval'] };
/** Teslim şekline göre beş masrafı kim öder: S satıcı, A alıcı. K: varışta sözleşmeye bağlı, burada alıcıya yazılır */
export const paylar = (terim) => MASRAF.map(([, i]) => TERIM[terim][3][i]);

/** Bir yük: {adet, boy, en, yuk (cm), kg, tek: istiflenemez} */
export function yukHesap(y, kont) {
  const h = y.tek ? KONTEYNER[kont][1] : y.yuk / 100, m3 = (y.boy / 100) * (y.en / 100) * h * y.adet, ton = (y.kg * y.adet) / 1000;
  return { h, m3, ton, esas: Math.max(m3, ton), agir: Math.abs(m3 - ton) < 1e-9 ? 'esit' : m3 > ton ? 'hacim' : 'tarti', gercek: (y.boy / 100) * (y.en / 100) * (y.yuk / 100) * y.adet };
}
/** Bütün hesap. fiyat: beş masrafın ton ya da m³ başına tutarı */
export function hesap({ terim, kont, fiyat, yukler }) {
  const P = paylar(terim), satici = fiyat.reduce((s, f, i) => s + (P[i] === 'S' ? f : 0), 0), alici = fiyat.reduce((s, f, i) => s + (P[i] === 'S' ? 0 : f), 0);
  const Y = yukler.map((y) => { const h = yukHesap(y, kont); return { ...h, satici: h.esas * satici, alici: h.esas * alici }; }), top = (k) => Y.reduce((s, y) => s + y[k], 0);
  return { paylar: P, satici, alici, yukler: Y, m3: top('m3'), ton: top('ton'), esas: top('esas'), saticiTop: top('satici'), aliciTop: top('alici'), doluluk: top('m3') / KONTEYNER[kont][2] };
}
/** Ders notundaki iki çözümlü örnek */
export const ORNEK = [
  { ad: 'FOB, Ambarlı – Şanghay', terim: 'FOB', kont: 'hc', fiyat: [60, 85, 85, 85, 85], yukler: [['euro', 4, 120, 80, 100, 200], ['koli', 12, 60, 50, 80, 25], ['sandik', 12, 200, 150, 50, 300], ['euro', 5, 120, 80, 190, 200, 1]] },
  { ad: 'DDP, Mersin – Shenzhen', terim: 'DDP', kont: 'hc', fiyat: [35, 105, 55, 70, 145], yukler: [['euro', 4, 120, 80, 50, 600], ['koli', 12, 60, 50, 100, 35], ['sandik', 4, 180, 150, 200, 300, 1], ['sandik', 3, 150, 100, 150, 2750]] },
].map((o) => ({ ...o, yukler: o.yukler.map(([kap, adet, boy, en, yuk, kg, tek]) => ({ kap, adet, boy, en, yuk, kg, tek: !!tek })) }));
