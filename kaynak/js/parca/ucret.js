// Ücrete esas ağırlık: tartı ile hacmin karşılığından büyük olan
import { sayi } from './metin.js';
export const YOLLAR = [['Deniz yolu', 1000, '#1f63a8'], ['Kara yolu', 333, '#e0762f'], ['Hava yolu', 167, '#83bcc2']];
export const oku = (g) => Math.max(0, parseFloat(String(g.value).replace(',', '.')) || 0);
export const hesap = (m3, kg) => YOLLAR.map(([ad, k, renk]) => { const h = m3 * k; return { ad, k, renk, hacim: h, esas: Math.max(h, kg), agir: Math.abs(h - kg) < 1e-6 ? 'esit' : h > kg ? 'hacim' : 'tarti' }; });

export function kur(kok) {
  const f = kok.querySelector('[data-ucret-form]'), o = f.querySelector('[data-ucret-sonuc]');
  const yap = () => {
    const R = hesap(oku(f.elements.hacim), oku(f.elements.kilo)), en = Math.max(...R.map((r) => r.esas), 1);
    o.innerHTML = R.map((r) => `<li style="--r:${r.renk};--c:url(#c${r.renk.slice(1)});--p:${((r.esas / en) * 100).toFixed(1)}%"><span>${r.ad}</span><b>${sayi(Math.round(r.esas))} kg</b><i></i><em>${r.agir === 'hacim' ? 'hacme göre' : r.agir === 'tarti' ? 'tartıya göre' : 'ikisi eşit'}</em></li>`).join('');
  };
  f.addEventListener('input', yap); f.addEventListener('submit', (e) => e.preventDefault()); yap();
}
