// Yazı konuları, tarih yazımı ve konteyner numarası: hem sunucuda hem tarayıcıda kullanılır
// kod: [ad, adresteki kısa ad, kutu rengi]
export const KONULAR = {
  Q: ['Soru cevap', 'soru-cevap', '#f4efe2'],
  D: ['Deniz yolu', 'denizyolu', '#1f63a8'],
  K: ['Kara yolu', 'karayolu', '#e0762f'],
  H: ['Hava yolu', 'havayolu', '#83bcc2'],
  R: ['Demir yolu', 'demiryolu', '#8c3b2b'],
  M: ['İntermodal', 'intermodal', '#cf3a21'],
  T: ['Tedarik zinciri', 'tedarik-zinciri', '#17808a'],
  P: ['Depo', 'depo', '#efb32a'],
  Y: ['Yeşil lojistik', 'yesil-lojistik', '#2f7d52'],
  U: ['Gümrük', 'gumruk', '#8a5f3c'],
  N: ['Kavramlar', 'kavramlar', '#b93a78'],
  O: ['Lojistik bölümü', 'lojistik-bolumu', '#dd9f86'],
  S: ['Seminerler', 'seminerler', '#8a9a4b'],
  G: ['Sektör ve gündem', 'sektor', '#6c7f87'],
};

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const tarih = (t, yil = true) => { const [y, a, g] = t.split('-'); return `${+g} ${AYLAR[a - 1]}${yil ? ` ${y}` : ''}`; };

/** ISO 6346 kontrol basamağı: ilk 10 karakterden 11.'yi bulur */
export function kontrol(on) {
  let top = 0;
  for (let i = 0; i < 10; i++) {
    const c = on[i]; let d = c >= '0' && c <= '9' ? +c : c.charCodeAt(0) - 55;
    if (d >= 10) d += Math.floor((d - 1) / 10); // A=10, B=12 … 11'in katları atlanır
    top += d * 2 ** i;
  }
  return (top % 11) % 10;
}
/** Her yazının konteyner numarası: EMRU + yıl + yıl içindeki sıra + kontrol basamağı */
export function kutuNolari(yazilar) {
  const sira = {}, o = {};
  for (const y of [...yazilar].reverse()) {
    const yil = y[3].slice(0, 4), n = (sira[yil] = (sira[yil] || 0) + 1) % 100, on = `EMRU${yil}${String(n).padStart(2, '0')}`;
    o[y[1]] = `${on.slice(0, 4)} ${on.slice(4)} ${kontrol(on)}`;
  }
  return o;
}
