// Aramanın ve önerilerin kullandığı içerik. Canlı sitede sunucudan, düz HTML sürümünde betikle birlikte gelir.
const ADRES = document.documentElement.dataset.canli;
export const CANLI = !!ADRES;
let soz;
/** @returns {Promise<{yazilar: string[][], sozluk: string[][], haberler: string[][]}>} yazı ve haberler: [başlık, adres, konu kodları, tarih], sözlük: [terim, başka adları, tanım] */
export const veriAl = () => (soz ??= CANLI ? fetch(ADRES).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((h) => { soz = null; throw h; }) : import('./veri-yerel.js').then((m) => m.VERI));
/** Site içi sayfa bağlantısı: canlı sitede yazilar.html#deniz → /yazilar/#deniz */
export const sayfa = (d) => (CANLI ? `/${d.replace('.html', '/')}` : d);
