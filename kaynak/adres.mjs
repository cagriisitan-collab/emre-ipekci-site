// Haber, yazı ve dosya adresleri: sunucu ve yönetim sayfası aynı kuralı kullanır
import { sade } from './js/parca/metin.js';

/** Başlıktan ya da dosya adından adres: "Çarşamba’da Fındık" → carsambada-findik. Uzunsa kelime ortasından kesilmez */
export const kisalt = (x, n = 90) => {
  const s = sade(String(x ?? '').normalize('NFC')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ve ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); if (s.length <= n) return s;
  const i = s.lastIndexOf('-', n); return s.slice(0, i > n / 2 ? i : n);
};
