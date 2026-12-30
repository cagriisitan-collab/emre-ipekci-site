import { MENU, ADRES, BLOG } from '../veri/site.mjs';
import { kontrol } from '../veri/konu.mjs';
import { ZIRH } from '../veri/zirh.mjs';
import { kutuRenk } from '../veri/renk.mjs';
import { gorunumBas, yaziYuzu } from '../gorunum.mjs';
import { kacir } from '../js/parca/metin.js';

const PROFILLER = [['yok', 'YÖK Akademik'], ['scholar', 'Google Scholar'], ['orcid', 'ORCID'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['facebook', 'Facebook']];
export const JS_BETIK = "document.documentElement.classList.add('js')";

/** Sayfa başlığını taşıyan konteyner. kutu: rengi (veri/renk.mjs KUTULAR), sira: sayfanın kutu numarası */
export const kutuBaslik = ({ ad, kutu, sira, alt = '' }) => {
  const on = `EMRU${String(260000 + sira)}`;
  return `<div class="kutu-bas" style="${kutuRenk(kutu)}"><div class="kutu"><h1 data-sig>${ad}</h1><p class="kutu-no" aria-hidden="true">${on.slice(0, 4)} ${on.slice(4)} ${kontrol(on)}<br><span class="k45">45G1</span><span class="k22">22G1</span></p></div></div>${alt ? `<div class="orta giris-metni">${alt}</div>` : ''}`;
};

const OZGUN_GORUNUM = {};
const buyutec = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.6 15.6 5 5"/></svg>';

/** Canlı sitede dosya adları yerine düz adresler kullanılır: yazilar.html → /yazilar/ */
export const canliYol = (d) => (d === 'index.html' || d === './' ? '/' : `/${d.replace(/\.html$/, '')}/`);
const canliBag = (h) => h.replace(/\b(href|src|srcset)="(?:(\.\/)|([a-z-]+\.html)|(varlik\/[^"]*))(#[^"]*)?"/g, (_, o, kok, sayfa, varlik, capa = '') => `${o}="${kok ? '/' : sayfa ? canliYol(sayfa) : `/${varlik}`}${capa}"`);

/**
 * Sayfanın bütün HTML'i.
 * @param {object} s sayfa: {dosya, baslik, aciklama, govde, js, sinif, tema, bas, ust, yol, gorsel, tur}
 * @param {object} v içerik (baglam.mjs)
 */
export function kabuk(s, v, { surum }) {
  const ana = s.dosya === 'index.html', c = v.canli, baslik = ana ? s.baslik : `${s.baslik} | Emre İpekçi`;
  const g = gorunumBas(v.gorunum || OZGUN_GORUNUM), [acikBant, koyuBant] = g.bant, ekYazi = (s.tipler || []).filter((k) => !g.tipler.includes(k)).map(yaziYuzu).join(''); // yönetimdeki Görünüm bölümünde seçilenler
  const MENULER = c && v.haberler.length ? [['haberler.html', 'Haberler'], ...MENU] : MENU;
  const menu = MENULER.map(([d, a]) => `<a href="${d}"${s.dosya === d || s.ust === d ? ' aria-current="page"' : ''}>${a}</a>`).join('');
  const kok = !c && s.dosya === '404.html' ? '<script>document.write(\'<base href="\'+(/github\\.io$/.test(location.hostname)?"/"+location.pathname.split("/")[1]+"/":"/")+\'">\')</script>\n' : '';
  const taban = c ? `${c.kok}/` : ADRES, adres = c ? `${c.kok}${s.yol ?? canliYol(s.dosya)}` : `${ADRES}${ana ? '' : s.dosya}`, gizli = !c || !c.resmi || s.gizli;
  const not = !c ? `Bu sayfa bir tasarım önerisidir. Yayındaki site: <a href="${BLOG}">www.emreipekci.com</a>` : !c.resmi ? `Bu, yeni sitenin deneme adresidir. Yayındaki site: <a href="${BLOG}">www.emreipekci.com</a>` : 'Yazılar ve ders notları Emre İpekçi’nindir. Kaynak göstererek alıntılayabilirsiniz.';
  const html = `<!doctype html>
<html lang="tr"${s.sinif ? ` class="${s.sinif}"` : ''}${c ? ` data-canli="/arama.json?v=${c.surum}"` : ''}${g.zirh ? ` data-z="${g.zirh}"` : ''}${c?.bak ? ' data-bak' : ''}>
<head>
<meta charset="utf-8">
${kok}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${kacir(baslik)}</title>
<meta name="description" content="${kacir(s.aciklama)}">
${gizli ? '<meta name="robots" content="noindex">\n' : ''}<meta name="color-scheme" content="${g.sema}">
${ana ? `<meta name="theme-color" content="${s.tema}">` : `<meta name="theme-color" content="${acikBant}" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="${koyuBant}" media="(prefers-color-scheme: dark)">`}
<meta property="og:type" content="${s.tur || 'website'}">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Emre İpekçi">
<meta property="og:title" content="${kacir(ana ? 'Emre İpekçi: lojistik ve tedarik zinciri' : s.baslik)}">
<meta property="og:description" content="${kacir(s.aciklama)}">
<meta property="og:url" content="${kacir(adres)}">
${s.gorsel ? `<meta property="og:image" content="${kacir(taban.slice(0, -1) + s.gorsel)}">` : `<meta property="og:image" content="${taban}varlik/gorsel/paylasim.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`}
<meta name="twitter:card" content="summary_large_image">
${c ? `<link rel="canonical" href="${kacir(adres)}">
<link rel="alternate" type="application/rss+xml" title="Emre İpekçi" href="/rss.xml">
` : ''}<link rel="icon" href="varlik/gorsel/simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="varlik/gorsel/simge-180.png">
${g.yazilar.map((y) => `<link rel="preload" href="varlik/yazi/${y}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${surum('varlik/css/site.css')}">
${g.css || c?.bak ? `<style id="gorunum">${g.css}</style>\n` : ''}${ekYazi ? `<style>${ekYazi}</style>\n` : ''}<script>${JS_BETIK}</script>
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
<nav class="alt-baglar" aria-label="Site"><a href="./">Ana sayfa</a>${MENULER.map(([d, a]) => `<a href="${d}">${a}</a>`).join('')}</nav>
<nav class="alt-baglar" aria-label="Profiller">${PROFILLER.filter(([k]) => v.hoca.profil[k]).map(([k, a]) => `<a ${v.git(v.hoca.profil[k])}>${a}</a>`).join('')}</nav>
<p class="alt-not">© 2026 emreipekci.com. Sitedeki bütün araçların hakları emreipekci.com’a aittir, izinsiz kopyalanamaz ve yayımlanamaz. Harita verileri ve açık kaynaklı parçalar kendi lisanslarıyla kullanılır.</p>
<p class="alt-not ikinci">${not}</p>
</div>
</footer>
<dialog class="cekmece" id="cekmece" aria-label="Menü"><button type="button" class="kapat" data-kapat>Kapat</button><nav><a href="./">Ana sayfa</a>${menu}</nav></dialog>
<dialog class="ara-kutu" id="ara" aria-label="Sitede ara"></dialog>
<script type="module" src="${surum('varlik/js/ortak.js')}"></script>
${(s.js || []).map((j) => `<script type="module" src="${surum(`varlik/js/${j}.js`)}"></script>`).join('\n')}
</body>
</html>
`;
  return c ? canliBag(html) : html;
}
