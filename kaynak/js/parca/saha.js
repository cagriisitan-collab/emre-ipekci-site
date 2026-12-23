// Konteyner sahası: kutunun üstüne gelince ya da dokununca içindeki yazı görünür
import { kacir } from './metin.js';
export function kur(kok, { secince } = {}) {
  const S = kok.querySelector('[data-saha]'), E = S.querySelector('[data-saha-etiket]'), K = [...S.querySelectorAll('.istif a')]; let son;
  const goster = (a) => {
    if (a === son) return; son?.classList.remove('secili'); son = a; a.classList.add('secili');
    const d = a.dataset, dis = a.getAttribute('href').startsWith('http');
    E.innerHTML = `<b>${kacir(d.b)}</b><span>${d.t}, kutu no ${d.n} <a href="${a.getAttribute('href')}"${dis ? ' target="_blank" rel="noopener"' : ''}>Yazıyı aç</a></span>`; secince?.(a);
  };
  let tur = 'mouse';
  S.addEventListener('pointerdown', (e) => { tur = e.pointerType; });
  S.addEventListener('pointerover', (e) => { const a = e.target.closest('.istif a'); if (a && e.pointerType === 'mouse') goster(a); });
  S.addEventListener('click', (e) => { const a = e.target.closest('.istif a'); if (!a) return; if (tur !== 'mouse' || son !== a) { e.preventDefault(); goster(a); } else if (a.getAttribute('href').startsWith('http')) { e.preventDefault(); open(a.href, '_blank', 'noopener'); } });
  goster(K[K.length - 2]);
  return { suz: (f) => K.forEach((a) => a.classList.toggle('sonuk', !f(a))), K };
}
