// Dönen haber manşeti. Kareler tarayıcının kendi yana kaydırmasıyla değişir: parmakla da sürüklenir, betiksiz de çalışır.
// Kendiliğinden döner; fare üstündeyken, klavyeyle içindeyken, parmak değerken, ekranda ya da sekmede görünmezken bekler.
const SURE = 7000, ELLE = 16000; // elle geçilen haber daha uzun kalır
const uyu = (ms) => new Promise((ok) => setTimeout(ok, ms));

export function kur(k) {
  const ray = k?.querySelector('.mn-ray'), K = ray ? [...ray.children] : [], n = K.length, kum = k?.querySelector('.mn-kumanda'); if (n < 2 || !kum) return;
  const D = [...kum.querySelectorAll('[data-i]')], hat = kum.querySelector('.mn-hat'), dur = kum.querySelector('[data-dur]'), ses = k.querySelector('[data-mn-ses]');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, bekleten = new Set(['ekran']); let i = 0, oynuyor = !sakin, saat = 0, sure = SURE, sira = 0;

  /** Sıradaki haberin resmi önceden iner ki geçerken boş kare görünmesin */
  const hazirla = (j) => { const r = K[(j + n) % n].querySelector('img'); if (!r) return Promise.resolve(); r.loading = 'eager'; return Promise.race([r.decode().catch(() => {}), uyu(4000)]); };
  const yaz = () => { D.forEach((d, j) => (j === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))); };
  const kurSaat = () => { clearTimeout(saat); if (oynuyor && !bekleten.size) saat = setTimeout(async () => { const s = sira; await hazirla(i + 1); if (s === sira && oynuyor && !bekleten.size) git(i + 1); }, sure); };
  const beklet = (ad, v) => { if (v === bekleten.has(ad)) return; v ? bekleten.add(ad) : bekleten.delete(ad); kurSaat(); };

  async function git(j, elle) {
    j = (j + n) % n; const s = ++sira, yer = () => K[j].offsetLeft - K[0].offsetLeft; sure = elle ? ELLE : SURE;
    if (elle) ses.textContent = `${j + 1} / ${n}: ${K[j].querySelector('a').textContent}`;
    if (Math.abs(j - i) < 2 || sakin) ray.scrollTo({ left: yer(), behavior: sakin ? 'instant' : 'smooth' });
    else { k.classList.add('gecis'); await Promise.all([uyu(180), hazirla(j)]); if (s === sira) ray.scrollTo({ left: yer(), behavior: 'instant' }); await uyu(60); k.classList.remove('gecis'); } // uzaktaki habere aradakileri göstermeden, kararıp açılarak geçer
    if (s === sira) kurSaat();
  }

  ray.addEventListener('scroll', () => {
    const x = ray.scrollLeft / K[0].getBoundingClientRect().width, y = Math.min(n - 1, Math.max(0, Math.round(x))); hat.style.setProperty('--x', x.toFixed(4)); // kırmızı kutu kareyle birlikte yürür
    if (y !== i) { i = y; yaz(); hazirla(i + 1); kurSaat(); }
  }, { passive: true });

  D.forEach((d, j) => d.addEventListener('click', () => git(j, true)));
  kum.querySelectorAll('[data-yon]').forEach((b) => b.addEventListener('click', () => git(i + +b.dataset.yon, true)));
  kum.addEventListener('keydown', (e) => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (y) { e.preventDefault(); git(i + y, true); } });
  const durYaz = () => { dur.classList.toggle('oynuyor', oynuyor); dur.setAttribute('aria-label', oynuyor ? 'Haberlerin dönmesini durdur' : 'Haberleri döndür'); dur.title = oynuyor ? 'Durdur' : 'Döndür'; };
  dur.addEventListener('click', () => { oynuyor = !oynuyor; sure = SURE; durYaz(); kurSaat(); });

  k.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') beklet('fare', true); }); k.addEventListener('pointerleave', () => beklet('fare', false));
  k.addEventListener('focusin', (e) => beklet('odak', e.target.matches(':focus-visible'))); k.addEventListener('focusout', (e) => { if (!k.contains(e.relatedTarget)) beklet('odak', false); });
  ray.addEventListener('touchstart', () => { sure = ELLE; beklet('parmak', true); }, { passive: true }); for (const o of ['touchend', 'touchcancel']) ray.addEventListener(o, () => beklet('parmak', false), { passive: true });
  document.addEventListener('visibilitychange', () => beklet('sekme', document.hidden));
  new IntersectionObserver(([e]) => { if (e.isIntersecting) hazirla(i + 1); beklet('ekran', e.intersectionRatio < 0.5); }, { threshold: [0, 0.5] }).observe(k);
  kum.hidden = false; yaz(); durYaz();
}
