// Her sayfada çalışan parçalar: menü, arama, konteyner yazısı
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];

/* menü */
const cekmece = $('#cekmece'), md = $('[data-menu]');
md?.addEventListener('click', () => { cekmece.showModal(); md.setAttribute('aria-expanded', 'true'); });
cekmece?.addEventListener('close', () => md.setAttribute('aria-expanded', 'false'));

/* pencereler: dışına dokununca ve Kapat düğmesiyle kapanır */
for (const d of $$('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); });

/* arama */
let arama;
const araAc = async (ilk) => { arama ??= import('./parca/arama.js').then((m) => m.kur($('#ara'))); (await arama).ac(ilk); };
for (const b of $$('[data-ara]')) b.addEventListener('click', () => araAc());
addEventListener('keydown', (e) => {
  const yaziyor = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !yaziyor && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); araAc(); }
});

/* Samsung İnternet koyu modda resimleri soldurur; tanıtım görselini tuvale alınca soldurmaz */
if (document.documentElement.classList.contains('sam')) for (const r of $$('img[data-canli]')) {
  const yap = () => { const t = document.createElement('canvas'); t.width = r.naturalWidth; t.height = r.naturalHeight; t.className = r.className; r.alt ? (t.setAttribute('role', 'img'), t.setAttribute('aria-label', r.alt)) : t.setAttribute('aria-hidden', 'true'); t.getContext('2d').drawImage(r, 0, 0); r.replaceWith(t); };
  r.complete && r.naturalWidth ? yap() : r.addEventListener('load', yap, { once: true });
}

/* üst bant: seçilen yazı tipi ya da boy menüyü sığmaz ettiyse menü bir düğmeye toplanır; telefonda site adı sığacak kadar küçülür */
const ust = $('.ust'), marka = $('.marka', ust ?? document);
const ustSigdir = () => {
  ust.classList.remove('dar-menu'); marka.style.fontSize = '';
  if (marka.scrollWidth > marka.clientWidth + 1 || ust.scrollWidth > ust.clientWidth + 1) ust.classList.add('dar-menu');
  for (let i = 0; i < 12 && marka.scrollWidth > marka.clientWidth + 1; i++) marka.style.fontSize = `${(parseFloat(getComputedStyle(marka).fontSize) * marka.clientWidth * 0.98) / marka.scrollWidth}px`;
};
if (ust && marka) { ustSigdir(); document.fonts.ready.then(ustSigdir); addEventListener('resize', ustSigdir); addEventListener('gorunum', () => { ustSigdir(); document.fonts.ready.then(ustSigdir); }); }

/* konteyner yazısı: her satır, harf genişliği değiştirilerek kutuya tam yerleştirilir */
function bol(ad) {
  const w = ad.split(' '); if (w.length < 2) return [ad];
  let en = 1e9, k = 1; for (let i = 1; i < w.length; i++) { const f = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (f < en) { en = f; k = i; } }
  return [w.slice(0, k).join(' '), w.slice(k).join(' ')];
}
function sigdir(el) {
  const ad = (el.dataset.ad ??= el.textContent.trim()), dar = el.tagName === 'H1' && el.clientWidth < 620;
  const S = dar && ad.length > 9 ? bol(ad) : [ad];
  el.replaceChildren(...S.flatMap((s, i) => { const n = document.createElement('span'); n.textContent = s; n.style.cssText = `display:${S.length > 1 ? 'block' : 'inline-block'};width:max-content;white-space:nowrap`; return i ? [' ', n] : [n]; }));
  el.style.fontSize = '';
  const W = el.clientWidth, enc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(el.tagName === 'H1' ? '--bs' : '--rs')) || 150;
  for (const n of el.children) {
    let a = 58, b = Math.max(a, enc); const olc = (v) => { n.style.fontStretch = `${v}%`; return n.offsetWidth; };
    if (olc(b) <= W) continue;
    if (olc(a) > W) { for (let k = 1, i = 0; i < 4 && n.offsetWidth > W; i++) { k *= (W / n.offsetWidth) * 0.99; n.style.fontSize = `${k}em`; } continue; } // harf aralığı yazıyla küçülmez: birkaç adımda oturur
    for (let i = 0; i < 9; i++) { const o = (a + b) / 2; if (olc(o) > W) b = o; else a = o; }
    olc(a);
  }
}
const yazilar = $$('[data-sig]');
if (yazilar.length) {
  const hepsi = () => yazilar.forEach(sigdir);
  const yukle = () => Promise.all(yazilar.map((e) => { const s = getComputedStyle(e); return document.fonts.load(`${s.fontStyle} ${s.fontWeight} 40px ${s.fontFamily}`, 'İşğ'); })).then(hepsi, hepsi);
  yukle(); addEventListener('gorunum', yukle);
  let g = innerWidth; addEventListener('resize', () => { if (innerWidth !== g) { g = innerWidth; hepsi(); } });
}
