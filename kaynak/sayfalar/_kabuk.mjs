import { MENU, PROFIL, ADRES, BLOG } from '../veri/site.mjs';
import { kontrol } from '../veri/yazilar.mjs';
import { ZIRH } from '../veri/renk.mjs';

export const kacir = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dis = 'target="_blank" rel="noopener"';

/** Sayfa başlığını taşıyan konteyner. sira: sayfanın kutu numarası */
export const kutuBaslik = ({ ad, renk, sira, alt = '' }) => {
  const on = `EMRU${String(260000 + sira)}`;
  return `<div class="kutu-bas" style="--renk:${renk};--c:url(#c${renk.slice(1)})"><div class="kutu"><h1 data-sig>${ad}</h1><p class="kutu-no" aria-hidden="true">${on.slice(0, 4)} ${on.slice(4)} ${kontrol(on)}<br><span class="k45">45G1</span><span class="k22">22G1</span></p></div></div>${alt ? `<div class="orta giris-metni">${alt}</div>` : ''}`;
};

const buyutec = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.6 15.6 5 5"/></svg>';

export function kabuk(s, { surum, varMi }) {
  const ana = s.dosya === 'index.html', baslik = ana ? s.baslik : `${s.baslik} | Emre İpekçi`;
  const menu = MENU.map(([d, a]) => `<a href="${d}"${s.dosya === d || s.ust === d ? ' aria-current="page"' : ''}>${a}</a>`).join('');
  const kok = s.dosya === '404.html' ? '<script>document.write(\'<base href="\'+(/github\\.io$/.test(location.hostname)?"/"+location.pathname.split("/")[1]+"/":"/")+\'">\')</script>\n' : '';
  return `<!doctype html>
<html lang="tr"${s.sinif ? ` class="${s.sinif}"` : ''}>
<head>
<meta charset="utf-8">
${kok}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${kacir(baslik)}</title>
<meta name="description" content="${kacir(s.aciklama)}">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
${ana ? `<meta name="theme-color" content="${s.tema}">` : '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#0b181c" media="(prefers-color-scheme: dark)">'}
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Emre İpekçi">
<meta property="og:title" content="${kacir(ana ? 'Emre İpekçi: lojistik ve tedarik zinciri' : s.baslik)}">
<meta property="og:description" content="${kacir(s.aciklama)}">
<meta property="og:url" content="${ADRES}${ana ? '' : s.dosya}">
<meta property="og:image" content="${ADRES}varlik/gorsel/paylasim.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="varlik/gorsel/simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="varlik/gorsel/simge-180.png">
<link rel="preload" href="varlik/yazi/baslik.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="varlik/yazi/metin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${surum('varlik/css/site.css')}">
<script>document.documentElement.classList.add('js')</script>
${s.bas || ''}</head>
<body>
${ZIRH}
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust">
<a class="marka" href="./"${ana ? ' aria-current="page"' : ''}>Emre İpekçi</a>
<nav class="menu" aria-label="Ana menü">${menu}</nav>
<button class="ara-dugme" type="button" data-ara aria-label="Sitede ara">${buyutec}<kbd aria-hidden="true">/</kbd></button>
<button class="menu-dugme" type="button" data-menu aria-expanded="false" aria-controls="cekmece">Menü</button>
</header>
<main id="icerik">
${s.govde}
</main>
<footer class="alt">
<div class="alt-ic">
<p class="alt-ad" aria-hidden="true" data-sig>Emre İpekçi</p>
<nav class="alt-baglar" aria-label="Site"><a href="./">Ana sayfa</a>${MENU.map(([d, a]) => `<a href="${d}">${a}</a>`).join('')}</nav>
<nav class="alt-baglar" aria-label="Profiller"><a href="${PROFIL.yok}" ${dis}>YÖK Akademik</a><a href="${PROFIL.scholar}" ${dis}>Google Scholar</a><a href="${PROFIL.orcid}" ${dis}>ORCID</a><a href="${PROFIL.linkedin}" ${dis}>LinkedIn</a><a href="${PROFIL.x}" ${dis}>X</a><a href="${PROFIL.facebook}" ${dis}>Facebook</a></nav>
<p class="alt-not">Bu sayfa bir tasarım önerisidir. Yayındaki site: <a href="${BLOG}">www.emreipekci.com</a></p>
</div>
</footer>
<dialog class="cekmece" id="cekmece" aria-label="Menü"><button type="button" class="kapat" data-kapat>Kapat</button><nav><a href="./">Ana sayfa</a>${menu}</nav></dialog>
<dialog class="ara-kutu" id="ara" aria-label="Sitede ara"></dialog>
<script type="module" src="${surum('varlik/js/ortak.js')}"></script>
${(s.js || []).map((j) => `<script type="module" src="${surum(`varlik/js/${j}.js`)}"></script>`).join('\n')}
</body>
</html>
`;
}
