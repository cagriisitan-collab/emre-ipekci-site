// ISO 6346 konteyner numarası: biçimlendirme, denetim, çözümleme
import { kontrol } from '../../veri/yazilar.mjs';

export const temizle = (s) => s.replace(/[İı]/g, 'I').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
export const bicim = (n) => [n.slice(0, 4), n.slice(4, 10), n.slice(10)].filter(Boolean).join(' ');
export const TUR = { U: 'yük konteyneri', J: 'sökülebilir konteyner donanımı', Z: 'dorse ya da şasi' };

/** @returns {{durum:'eksik'|'bicim'|'tut'|'tutmaz'|'on', dogru?:number, mesaj:string}} */
export function denetle(n) {
  if (!n) return { durum: 'eksik', mesaj: 'Dört harf ve yedi rakam yazın.' };
  const harf = n.slice(0, 4), rakam = n.slice(4);
  if (/[^A-Z]/.test(harf)) return { durum: 'bicim', mesaj: 'İlk dört hane harf olmalı: üçü sahibin kodu, dördüncüsü donanımın türü.' };
  if (/[^0-9]/.test(rakam)) return { durum: 'bicim', mesaj: 'Harflerden sonra yalnızca rakam gelir: altı haneli seri numarası ve kontrol basamağı.' };
  if (n.length === 4 && !TUR[n[3]]) return { durum: 'bicim', mesaj: 'Dördüncü harf U, J ya da Z olur. Yük konteynerlerinde U’dur.' };
  if (n.length < 10) return { durum: 'eksik', mesaj: `${11 - n.length} hane daha var.` };
  const dogru = kontrol(n);
  if (!TUR[n[3]]) return { durum: 'bicim', dogru, mesaj: 'Dördüncü harf U, J ya da Z olmalı. Yük konteynerlerinde U’dur.' };
  if (n.length === 10) return { durum: 'on', dogru, mesaj: `Son hane ${dogru} olmalı.` };
  return +n[10] === dogru ? { durum: 'tut', dogru, mesaj: `Numara tutuyor: kontrol basamağı ${dogru}.` } : { durum: 'tutmaz', dogru, mesaj: `Tutmuyor: son hane ${n[10]} yazılmış, ${dogru} olmalı. Bir hane yanlış okunmuş olabilir.` };
}

export function kur(kok, degisti) {
  const f = kok.querySelector('[data-no-form]'), g = f.querySelector('input'), o = f.querySelector('[data-no-sonuc]'), y = document.createElement('span'); o.replaceChildren(y);
  const yap = () => {
    const sonda = g.selectionStart === g.value.length, n = temizle(g.value), b = bicim(n);
    if (sonda && g.value !== b) g.value = b;
    const r = denetle(n); y.textContent = r.mesaj; o.dataset.durum = r.durum; g.setAttribute('aria-invalid', r.durum === 'tutmaz' || r.durum === 'bicim'); degisti?.(n, r);
  };
  g.addEventListener('input', yap); g.addEventListener('blur', () => { g.value = bicim(temizle(g.value)); });
  f.addEventListener('submit', (e) => e.preventDefault()); yap();
  return { yaz(s) { g.value = bicim(temizle(s)); yap(); } };
}
