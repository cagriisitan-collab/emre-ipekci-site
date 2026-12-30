// Rota hesabının veri dosyaları: yol ağları, limanlar, havalimanları, harita zemini. Sürümü derlemede yazılır.
const KOK = new URL('../veri/rota/', import.meta.url);
export const veriAdresi = (d) => `${KOK}${d}?v=${__ROTA__}`;
const metin = (d) => fetch(veriAdresi(`${d}.txt`)).then((r) => { if (!r.ok) throw new Error(`${d}: ${r.status}`); return r.text(); });
export const zeminAl = () => metin('harita');
const AG = ['deniz', 'kara', 'ray', 'liman', 'gar', 'hava', 'acik'];
/** Yol ağlarının hepsi. ilerle(biten, toplam) */
export async function aglariAl(ilerle) { let n = 0; const L = await Promise.all(AG.map((d) => metin(d).then((m) => { ilerle?.(++n, AG.length); return [d, m]; }))); return Object.fromEntries(L); }
