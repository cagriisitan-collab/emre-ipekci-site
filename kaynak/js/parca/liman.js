// Liman masrafları: kalemler, neyle çarpıldıkları ve KDV durumu Emre İpekçi'nin "Konteyner Operasyonları" ders notundan (178-179. sayfalar).
// [kimlik, ad, kısa anlatım, birim (k konteyner, b konşimento), KDV'li mi, örnek tutar, oluşursa mı]
export const IHRACAT = [
  ['yukleme', 'Yükleme', 'Konteynerin istiften alınıp gemiye konması', 'k', 0, 90], ['thc', 'THC', 'Terminalin elleçleme ücreti', 'k', 0, 150], ['kabul1', 'Geçici kabul', 'Boş konteyneri dolum için liman dışına almanın bedeli', 'k', 1, 60], ['isps1', 'ISPS', 'Liman güvenliği', 'k', 1, 10], ['muhur', 'Mühür', 'Kapıya takılan numaralı mühür', 'k', 1, 10],
  ['kons', 'Konşimento', 'Taşıma belgesinin düzenlenmesi', 'b', 1, 50], ['ens', 'ENS, AMS, ISF', 'Yük bilgisinin varış ülkesine önceden bildirilmesi', 'b', 1, 35], ['telex', 'Telex release', 'Malın, asıl konşimento gönderilmeden teslim edilmesi', 'b', 1, 40, 1],
];
export const ITHALAT = [
  ['tahliye', 'Tahliye', 'Konteynerin gemiden indirilip istife alınması', 'k', 0, 90], ['nezaret', 'Tahliye nezaret', 'Boşaltmanın gözetimi', 'k', 0, 15], ['kabul2', 'Geçici kabul', 'Dolu konteyneri liman dışına çıkarmanın bedeli', 'k', 1, 60], ['isps2', 'ISPS', 'Liman güvenliği', 'k', 1, 10], ['denetim', 'Ekipman denetim', 'Dönen konteynerin hasar kontrolü', 'k', 1, 20],
  ['ordino', 'Ordino', 'Malı limandan çekebilmek için alınan teslim belgesi', 'b', 1, 75], ['bildirim', 'Gümrük yük bildirim', 'Yükün gümrüğe bildirilmesi', 'b', 1, 30],
];
/** Gün hesabıyla çıkan üç masraf: [kimlik, ad, kime ödenir, serbest gün, günlük örnek tutar] */
export const GUN = { ardiye: ['Ardiye', 'terminale', 'Konteyner limanda durdukça', 4, 12], demuraj: ['Demuraj', 'hatta', 'Konteyner serbest süreden uzun limanda kalınca', 7, 40], detention: ['Detention', 'hatta', 'Boş konteyner geç dönünce', 5, 40] };

const gunFark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Tarihlerden günler. İlk gün de son gün de sayılır → {ardiye|demuraj|detention: {gun, serbest, ucretli}} */
export function gunler({ tahliye, cikis, donus }, serbest) {
  const limanda = Math.max(0, gunFark(tahliye, cikis) + 1), disarida = Math.max(0, gunFark(cikis, donus) + 1), al = (k, gun) => ({ gun, serbest: serbest[k], ucretli: Math.max(0, gun - serbest[k]) });
  return { ardiye: al('ardiye', limanda), demuraj: al('demuraj', limanda), detention: al('detention', disarida) };
}
/** Bir listenin toplamı. L: [[tutar, birim, kdvli, acik]], kont ve bl: adetler */
export function topla(L, { kont, bl, oran }) {
  const S = L.map(([tutar, birim, kdvli, acik = true]) => { const ara = acik ? tutar * (birim === 'k' ? kont : bl) : 0; return { ara, kdv: kdvli ? (ara * oran) / 100 : 0 }; }), ara = S.reduce((s, x) => s + x.ara, 0), kdv = S.reduce((s, x) => s + x.kdv, 0);
  return { satir: S, ara, kdv, toplam: ara + kdv };
}
