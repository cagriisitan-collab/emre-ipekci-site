// Ana sayfadaki ve Araçlar sayfasındaki rota kutusu: yer önerileri ilk dokunuşta yüklenir, gönderince rota sayfası açılır
import { tumunuSec } from './metin.js';
export function kur(F) {
  if (!F) return; let hazir; const g = (k) => F.querySelector(`#ya-${k}`), ilk = { n: g('n').value, v: g('v').value };
  const yukle = () => (hazir ??= Promise.all([import('./yer-ara.js'), import('../../veri/rota.mjs')]).then(([m, { ORNEK }]) => {
    const A = {}; ['n', 'v'].forEach((k, i) => { const yazili = g(k).value; A[k] = m.yerAlani(F.querySelector(`[data-yer=${k}]`), () => {}); if (yazili === ilk[k]) A[k].yaz(m.yerOku(ORNEK[0][i])); });
    m.yerler('_').catch(() => {}); const a = document.activeElement; if (a === g('n') || a === g('v')) (a.value === ilk[a.name] ? a.select() : a.dispatchEvent(new Event('input'))); // yüklenirken yazılmış olabilir
    return { m, A };
  }).catch((h) => { hazir = null; throw h; }));
  F.addEventListener('focusin', () => yukle().catch(() => {})); for (const x of [g('n'), g('v')]) tumunuSec(x);
  F.querySelector('[data-degis]').addEventListener('click', async () => { try { const { A } = await yukle(), { n, v } = { n: A.n.yer, v: A.v.yer }; if (n && v) { A.n.yaz(v); A.v.yaz(n); return; } } catch { /* öneriler yüklenemediyse yalnız yazılar değişir */ } [g('n').value, g('v').value] = [g('v').value, g('n').value]; });
  F.addEventListener('submit', async (e) => {
    e.preventDefault(); let n = g('n').value, v = g('v').value; try { const { m, A } = await yukle(), Y = await Promise.all([A.n.coz(), A.v.coz()]); [n, v] = [n, v].map((x, i) => (Y[i] ? m.yerYaz(Y[i]) : x)); } catch { /* rota sayfası adı kendisi arar */ }
    location.href = `${F.getAttribute('action')}?${new URLSearchParams({ n, v })}`;
  });
}
