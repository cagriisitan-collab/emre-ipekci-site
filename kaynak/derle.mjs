// Siteyi derler: kaynak/ → depo kökü (html) ve varlik/ (js, css)
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { kabuk } from './sayfalar/_kabuk.mjs';

const KAYNAK = dirname(fileURLToPath(import.meta.url)), KOK = join(KAYNAK, '..');
const JS = join(KOK, 'varlik/js'), CSS = join(KOK, 'varlik/css');
rmSync(JS, { recursive: true, force: true }); rmSync(CSS, { recursive: true, force: true }); mkdirSync(JS, { recursive: true }); mkdirSync(CSS, { recursive: true });

mkdirSync(join(KOK, 'varlik/lisans'), { recursive: true }); copyFileSync(join(KOK, 'node_modules/three/LICENSE'), join(KOK, 'varlik/lisans/three.txt'));

const giris = readdirSync(join(KAYNAK, 'js')).filter((d) => d.endsWith('.js')).map((d) => join(KAYNAK, 'js', d));
const ortak = { bundle: true, minify: true, target: ['es2021', 'safari15.4', 'chrome100', 'firefox100'], logLevel: 'warning', legalComments: 'none' };
const [j, c] = await Promise.all([
  build({ ...ortak, entryPoints: giris, outdir: JS, format: 'esm', splitting: true, chunkNames: 'p-[hash]', metafile: true }),
  build({ ...ortak, entryPoints: [join(KAYNAK, 'css/site.css')], outdir: CSS, external: ['*.woff2'], metafile: true }),
]);
const ozet = (d) => createHash('sha1').update(readFileSync(d)).digest('hex').slice(0, 8);
const surum = (yol) => `${yol}?v=${ozet(join(KOK, yol))}`;

let n = 0;
for (const d of readdirSync(join(KAYNAK, 'sayfalar')).filter((d) => d.endsWith('.mjs') && !d.startsWith('_'))) {
  const s = (await import(`./sayfalar/${d}?t=${Date.now()}`)).default;
  writeFileSync(join(KOK, s.dosya), kabuk(s, { surum, varMi: (y) => existsSync(join(KOK, y)) })); n++;
}
const kb = (m) => Object.entries(m.outputs).map(([a, o]) => [a.replace(/^.*varlik\//, ''), o.bytes]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([a, b]) => `${a} ${(b / 1024).toFixed(0)}`).join(', ');
console.log(`${n} sayfa. KB: ${kb(j.metafile)} | ${kb(c.metafile)}`);
