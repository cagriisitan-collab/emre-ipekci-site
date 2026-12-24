// Samsung İnternet'in zorla koyu modu düğme renklerini bozar; site gibi yönetim sayfası da rengi SVG süzgecinden alır (bkz. veri/renk.mjs)
export function ZIRH_KUR() {
  if (!/SamsungBrowser/i.test(navigator.userAgent) && !/[?&]sam\b/.test(location.search)) return;
  const N = 'http://www.w3.org/2000/svg', y = (e, o, ...c) => { const d = document.createElementNS(N, e); for (const [k, v] of Object.entries(o)) d.setAttribute(k, v); d.append(...c); return d; };
  const renk = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const suzgec = (id, a, b) => { const x = renk(a), z = renk(b); return y('filter', { id, x: '-15%', y: '-15%', width: '130%', height: '130%', 'color-interpolation-filters': 'sRGB' }, y('feComponentTransfer', {}, ...['R', 'G', 'B'].map((k, i) => y(`feFunc${k}`, { type: 'linear', slope: (z[i] - x[i]).toFixed(4), intercept: x[i].toFixed(4) })))); };
  document.documentElement.classList.add('sam');
  document.body.prepend(y('svg', { 'aria-hidden': 'true', width: 0, height: 0, class: 'suzgecler' }, suzgec('zk', 'cf3a21', 'ffffff'), suzgec('zp', '14606b', 'ffffff'), suzgec('zs', 'efb32a', '10242b'), suzgec('ccf3a21', 'cf3a21', 'cf3a21')));
}
