// Ücrete esas ağırlık: tartı ile hacmin karşılığından büyük olan
import { sayi } from './metin.js';
import { r } from '../../veri/renk.mjs';
export const YOLLAR = [['Deniz yolu', 1000, 'D'], ['Kara yolu', 333, 'K'], ['Hava yolu', 167, 'H']];
export const oku = (g) => Math.max(0, parseFloat(String(g.value).replace(',', '.')) || 0);
export const hesap = (m3, kg) => YOLLAR.map(([ad, k, renk]) => { const h = m3 * k; return { ad, k, renk, hacim: h, esas: Math.max(h, kg), agir: Math.abs(h - kg) < 1e-6 ? 'esit' : h > kg ? 'hacim' : 'tarti' }; });

export function kur(kok) {
  const f = kok.querySelector('[data-ucret-form]'), o = f.querySelector('[data-ucret-sonuc]');
  const yap = () => {
    const R = hesap(oku(f.elements.hacim), oku(f.elements.kilo)), en = Math.max(...R.map((r) => r.esas), 1);
    o.innerHTML = R.map((x) => `<li style="${r(x.renk)};--p:${((x.esas / en) * 100).toFixed(1)}%"><span>${x.ad}</span><b>${sayi(Math.round(x.esas))} kg</b><i></i><em>${x.agir === 'hacim' ? 'hacme göre' : x.agir === 'tarti' ? 'tartıya göre' : 'ikisi eşit'}</em></li>`).join('');
  };
  f.addEventListener('input', yap); f.addEventListener('submit', (e) => e.preventDefault()); yap();
}
