// Site içi arama: araçlar, sözlük, yazılar
import { KONULAR, tarih } from '../../veri/konu.mjs';
import { ARACLAR, MENU } from '../../veri/site.mjs';
import { puan, sozcukler, vurgula, sade, kacir } from './metin.js';
import { veriAl, sayfa } from './veri.js';

const terimAdres = (t) => sayfa(`sozluk.html#${sade(t).replace(/[^a-z0-9]+/g, '-')}`);
let V = { yazilar: [], sozluk: [], haberler: [] };
const EK = { konsimento: 'deniz yolu belge', staj: '', tir: 'kara yolu', gemi: 'deniz yolu', ucak: 'hava yolu', tren: 'demir yolu' };

function ara(soru) {
  const S = sozcukler(soru); if (!S.length) return null;
  const sec = (L, metin, n) => L.map((x) => [Math.max(puan(metin(x), S), S.length === 1 && EK[S[0]] ? puan(metin(x), sozcukler(EK[S[0]])) * 0.4 : 0), x]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
  return { S, arac: sec(ARACLAR, (a) => `${a.ad} ${a.kisa} ${a.ara}`, 3), terim: sec(V.sozluk, (t) => `${t[0]} ${t[1]}`, 5), haber: sec(V.haberler, (h) => h[0], 4), yazi: sec(V.yazilar, (y) => `${y[0]} ${[...y[2]].map((k) => KONULAR[k][0]).join(' ')}`, 12) };
}
const dis = (u) => (u.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
const satir = (u, r, b, a) => `<a href="${kacir(u)}"${dis(u)} style="--r:${r};--c:url(#c${r.slice(1)})"><b>${b}</b>${a ? `<span>${a}</span>` : ''}</a>`;

export function kur(pencere) {
  pencere.innerHTML = '<div class="ara-ust"><input type="search" aria-label="Sitede ara" placeholder="Bir terim, konu ya da soru yazın" autocomplete="off" spellcheck="false"><button type="button">Kapat</button></div><div class="ara-sonuc" aria-live="polite"></div>';
  const g = pencere.querySelector('input'), o = pencere.querySelector('.ara-sonuc'); let sira = -1;
  const ciz = () => {
    const r = ara(g.value); sira = -1;
    if (!r) { o.innerHTML = `<h3>Araçlar</h3>${ARACLAR.map((a) => satir(sayfa(a.dosya), '#efb32a', a.ad, a.kisa)).join('')}<h3>Sayfalar</h3>${[...(V.haberler.length ? [['haberler.html', 'Haberler']] : []), ...MENU].map(([d, a]) => satir(sayfa(d), '#0b3f47', a)).join('')}`; return; }
    const { S } = r;
    const p = [
      r.arac.length && `<h3>Araçlar</h3>${r.arac.map((a) => satir(sayfa(a.dosya), '#efb32a', vurgula(a.ad, S), a.kisa)).join('')}`,
      r.terim.length && `<h3>Sözlük</h3>${r.terim.map((t) => satir(terimAdres(t[0]), '#cf3a21', vurgula(t[0], S), kacir(t[2]))).join('')}`,
      r.haber.length && `<h3>Haberler</h3>${r.haber.map((h) => satir(h[1], '#0b3f47', vurgula(h[0], S), tarih(h[3]))).join('')}`,
      r.yazi.length && `<h3>Yazılar</h3>${r.yazi.map((y) => satir(y[1], KONULAR[y[2][0]][2], vurgula(y[0], S), `${KONULAR[y[2][0]][0]}, ${tarih(y[3])}`)).join('')}`,
    ].filter(Boolean);
    o.innerHTML = p.join('') || `<p class="ara-bos">“${g.value.replace(/[<>&]/g, '')}” için sonuç yok. Daha kısa bir sözcük deneyin ya da <a href="${sayfa('soru-sor.html')}" style="display:inline;padding:0;text-decoration:underline">Emre Hoca’ya sorun</a>.</p>`;
  };
  g.addEventListener('input', ciz);
  pencere.querySelector('button').addEventListener('click', () => pencere.close());
  pencere.addEventListener('keydown', (e) => {
    const L = [...o.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!L.length) return; sira = (sira + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L.forEach((a, i) => a.classList.toggle('secili', i === sira)); L[sira].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && document.activeElement === g && L.length) { e.preventDefault(); L[Math.max(0, sira)].click(); }
  });
  ciz(); veriAl().then((v) => { V = v; ciz(); }, () => {});
  return { ac(ilk = '') { g.value = ilk; ciz(); if (!pencere.open) pencere.showModal(); g.focus(); } };
}
