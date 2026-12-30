// Siteyi derler.
//   node kaynak/derle.mjs         kaynak/ → depo kökü (html) ve varlik/ (js, css): GitHub Pages'teki tasarım önerisi
//   node kaynak/derle.mjs yayin   ayrıca yayin/ klasörü: Cloudflare'in sunduğu dosyalar, içinde yönetim sayfasının betiği de var
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync, cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname, basename } from 'node:path';
import { kabuk, JS_BETIK } from './sayfalar/_kabuk.mjs';
import { ZIRH } from './veri/zirh.mjs';
import { baglam, VARSAYILAN } from './baglam.mjs';

const KAYNAK = dirname(fileURLToPath(import.meta.url)), KOK = join(KAYNAK, '..'), YAYIN = process.argv[2] === 'yayin';
const JS = join(KOK, 'varlik/js'), CSS = join(KOK, 'varlik/css');
mkdirSync(JS, { recursive: true }); mkdirSync(CSS, { recursive: true });
/** Klasörde bu derlemeden kalmayan dosyaları siler. Klasör baştan boşaltılmaz: o sırada siteyi sunan bir şey varsa dosyasız kalmasın */
const artik = (k, m) => { const yeni = new Set(Object.keys(m.outputs).map((y) => basename(y))); for (const d of readdirSync(k)) if (!yeni.has(d)) rmSync(join(k, d), { force: true }); };

mkdirSync(join(KOK, 'varlik/lisans'), { recursive: true }); copyFileSync(join(KOK, 'node_modules/three/LICENSE'), join(KOK, 'varlik/lisans/three.txt'));

/** Üretilen modülü yazar. Değişmediyse dokunmaz: 'wrangler dev' bu klasörü izlediği için yoksa durmadan yeniden derler */
const uretilen = (d, yeni) => { const y = join(KAYNAK, d); if (!existsSync(y) || readFileSync(y, 'utf8') !== yeni) writeFileSync(y, yeni); };
/** Rota hesabının veri dosyaları: içerik değişince adresleri de değişsin */
const veriOzet = (k) => { const h = createHash('sha1'), gez = (y) => { for (const d of readdirSync(y, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) d.isDirectory() ? gez(join(y, d.name)) : h.update(d.name).update(readFileSync(join(y, d.name))); }; gez(k); return h.digest('hex').slice(0, 8); };

/* lojistik oyununun yolları: süre, uzunluk, salım ve haritadaki çizgi rota hesabından çıkar. Uzun sürer; yer listesi, katsayılar ya da yol ağı değişmediyse yeniden hesaplanmaz.
   Oyunun betiği bu dosyayı içine aldığı için betiklerden önce üretilir */
{
  const { YER, ISLER, SERBEST } = await import('./veri/oyun.mjs'), cift = [...new Set([...ISLER.map((i) => `${i.n}-${i.v}`), ...SERBEST.yer.map((k) => `samsun-${k}`)])], d = 'veri/oyun-yol.gen.mjs', y = join(KAYNAK, d);
  const imza = createHash('sha1').update(JSON.stringify([cift, YER])).update(readFileSync(join(KAYNAK, 'js/parca/rota-motor.js'))).update(readFileSync(join(KAYNAK, 'oyun-yol.mjs'))).update(veriOzet(join(KOK, 'varlik/veri/rota'))).digest('hex').slice(0, 12);
  if (!existsSync(y) || !readFileSync(y, 'utf8').startsWith(`// derle.mjs üretti ${imza}`)) uretilen(d, `// derle.mjs üretti ${imza}\n${(await import('./oyun-yol.mjs')).uret(cift, YER, join(KOK, 'varlik/veri/rota'))}`);
}

const giris = readdirSync(join(KAYNAK, 'js')).filter((d) => d.endsWith('.js')).map((d) => join(KAYNAK, 'js', d));
const ortak = { bundle: true, minify: true, target: ['es2021', 'safari15.4', 'chrome100', 'firefox100'], logLevel: 'warning', legalComments: 'none', define: { __ROTA__: JSON.stringify(veriOzet(join(KOK, 'varlik/veri/rota'))) } };
const [j, c] = await Promise.all([
  build({ ...ortak, entryPoints: giris, outdir: JS, format: 'esm', splitting: true, chunkNames: 'p-[hash]', metafile: true }),
  build({ ...ortak, entryPoints: [join(KAYNAK, 'css/site.css')], outdir: CSS, external: ['*.woff2'], metafile: true }),
]);
artik(JS, j.metafile); artik(CSS, c.metafile);
const ozet = (d) => createHash('sha1').update('2').update(readFileSync(d)).digest('hex').slice(0, 8); // '2': önbellek kuralı değişince artırılır, eski kuralla saklanmış dosyalar bir daha kullanılmaz
const surum = (yol) => `${yol}?v=${ozet(join(KOK, yol))}`;

/* ana sayfadaki örnek yol: elle yazılmaz, rota hesabından çıkar */
{
  const { kur, hesapla } = await import('./js/parca/rota-motor.js'), { yerOku } = await import('./js/parca/yer-ara.js'), { ORNEK, TUR } = await import('./veri/rota.mjs'), [a, z] = ORNEK[0].map(yerOku), ton = 20;
  const S = hesapla(kur(Object.fromEntries(['deniz', 'kara', 'ray', 'liman', 'gar', 'hava', 'acik'].map((d) => [d, readFileSync(join(KOK, `varlik/veri/rota/${d}.txt`), 'utf8')]))), a, z, { ton }).secenek;
  uretilen('veri/rota-ornek.gen.mjs', `// derle.mjs üretti\nexport const ROTA_ORNEK = ${JSON.stringify({ nereden: a.ad, nereye: z.ad, ton, satir: Object.keys(TUR).map((t) => S.find((h) => h.tur === t)).filter(Boolean).map((h) => [h.tur, +h.saat.toFixed(1), Math.round(h.km), Math.round(h.co2)]) })};\n`);
}

const v = baglam(VARSAYILAN);
let n = 0;
for (const d of readdirSync(join(KAYNAK, 'sayfalar')).filter((d) => d.endsWith('.mjs') && !d.startsWith('_'))) {
  const s = (await import(`./sayfalar/${d}`)).default(v);
  writeFileSync(join(KOK, s.dosya), kabuk(s, v, { surum })); n++;
}
const kb = (m) => Object.entries(m.outputs).map(([a, o]) => [a.replace(/^.*varlik\//, ''), o.bytes]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([a, b]) => `${a} ${(b / 1024).toFixed(0)}`).join(', ');
console.log(`${n} sayfa. KB: ${kb(j.metafile)} | ${kb(c.metafile)}`);

if (YAYIN) {
  const Y = join(KOK, 'yayin'), P = join(Y, 'varlik/yonetim');
  mkdirSync(P, { recursive: true }); for (const k of ['js', 'css']) rmSync(join(Y, 'varlik', k), { recursive: true, force: true }); cpSync(join(KOK, 'varlik'), join(Y, 'varlik'), { recursive: true });
  for (const [k, d] of [['prosemirror-view', 'prosemirror'], ['uqr', 'uqr']]) copyFileSync(join(KOK, 'node_modules', k, 'LICENSE'), join(Y, 'varlik/lisans', `${d}.txt`));
  const [p, q] = await Promise.all([
    build({ ...ortak, entryPoints: [join(KAYNAK, 'yonetim/panel.js')], outdir: P, format: 'esm', splitting: true, chunkNames: 'y-[hash]', metafile: true }),
    build({ ...ortak, entryPoints: [join(KAYNAK, 'yonetim/panel.css')], outdir: P, external: ['*.woff2'], metafile: true }),
  ]);
  artik(P, { outputs: { ...p.metafile.outputs, ...q.metafile.outputs } });
  // Yayın değişirken yeni sayfa birkaç saniye eski sunucuya düşebilir ve eski dosyayı yeni adresiyle alır. Bu yüzden adı sabit dosyalar her açılışta sorulur;
  // bir yıl saklananlar, adı içeriğinden türeyen parçalardır (p-, y-). Resim ve yazı tipleri bir gün saklanır.
  writeFileSync(join(Y, '_headers'), ['/varlik/*\n  X-Content-Type-Options: nosniff\n  Cache-Control: public, max-age=86400', ...[['js/', 'max-age=0, must-revalidate'], ['css/', 'max-age=0, must-revalidate'], ['yonetim/', 'max-age=0, must-revalidate'], ['js/p-', 'max-age=31536000, immutable'], ['yonetim/y-', 'max-age=31536000, immutable']].map(([k, sure]) => `/varlik/${k}*\n  ! Cache-Control\n  Cache-Control: public, ${sure}`)].join('\n'));
  const dosyalar = [...giris.map((g) => `varlik/js/${g.split(/[\\/]/).pop()}`), 'varlik/css/site.css'], yonetim = ['varlik/yonetim/panel.js', 'varlik/yonetim/panel.css'];
  const betik = (m) => `sha256-${createHash('sha256').update(m).digest('base64')}`, zirh = ZIRH.match(/^<script>([\s\S]*)<\/script>$/)[1];
  const D = Object.fromEntries([...dosyalar.map((d) => [d, surum(d)]), ...yonetim.map((d) => [d, `${d}?v=${ozet(join(Y, d))}`])]);
  const yapi = createHash('sha1'); const gez = (k) => { for (const d of readdirSync(k, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { if (d.name.endsWith('.gen.mjs')) continue; const y = join(k, d.name); if (d.isDirectory()) gez(y); else yapi.update(d.name).update(readFileSync(y)); } }; gez(KAYNAK);
  uretilen('sunucu/surum.gen.mjs', `// derle.mjs üretti\nexport const YAPI = '${yapi.digest('hex').slice(0, 10)}';\nexport const DOSYA = ${JSON.stringify(D, null, 1)};\nexport const BETIK = ${JSON.stringify([betik(JS_BETIK), betik(zirh)])};\n`);
  console.log(`yayin/ hazır. Yönetim KB: ${kb(p.metafile)} | ${kb(q.metafile)}`);
}
