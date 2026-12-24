import { YAZILAR } from '../../veri/yazilar.mjs';
import { SOZLUK } from '../../veri/sozluk.mjs';
const adres = (s) => (s === 'ucrete-esas-agirlik-chargeable-weight' ? 'ucrete-esas-agirlik.html' : `https://www.emreipekci.com/${s}/`);
export const VERI = { yazilar: YAZILAR.map(([b, s, k, t]) => [b, adres(s), k, t]), sozluk: SOZLUK.map(([t, a, an]) => [t, a, an]), haberler: [] };
