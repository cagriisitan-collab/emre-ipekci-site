const TR = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };
/** Küçük harf, Türkçe harflerin sade karşılığı: arama için */
export const sade = (s) => s.toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, (c) => TR[c]).replace(/[’']/g, '');
export const kacir = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const BUYUK = (s) => s.toLocaleUpperCase('tr');
export const sayi = (n, k = 0) => n.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });
/** Metinde aranan sözcükleri işaretler */
export function vurgula(s, sozler) {
  if (!sozler.length) return kacir(s);
  const d = sade(s), I = [];
  for (const w of sozler) { let i = -1; while ((i = d.indexOf(w, i + 1)) >= 0) I.push([i, i + w.length]); }
  if (!I.length || d.length !== s.length) return kacir(s);
  I.sort((a, b) => a[0] - b[0]); let o = '', p = 0;
  for (const [a, b] of I) { if (b <= p) continue; const x = Math.max(a, p); o += kacir(s.slice(p, x)) + '<mark>' + kacir(s.slice(x, b)) + '</mark>'; p = b; }
  return o + kacir(s.slice(p));
}
export const sozcukler = (s) => sade(s).split(/[^a-z0-9]+/).filter(Boolean);
/** Her aranan sözcük metinde bir sözcüğün başında geçmeli; puan yüksekse daha iyi */
export function puan(metin, sozler) {
  const W = sozcukler(metin); let t = 0;
  for (const s of sozler) { let en = 0; W.forEach((w, i) => { const p = w === s ? 5 : w.startsWith(s) ? 3 : s.length > 4 && w.startsWith(s.slice(0, Math.max(4, s.length - 2))) ? 1.4 : 0; if (p) en = Math.max(en, p + (i === 0 ? 1 : 0)); }); if (!en) return 0; t += en; }
  return t;
}
/** Alana girilince içindeki yazı seçilir, yazılan onun yerine geçer; aynı tıklama seçimi kaldırırsa yeniden seçer */
export function tumunuSec(g) {
  let yeni = false; g.addEventListener('focus', () => { yeni = true; g.select(); }); g.addEventListener('blur', () => { yeni = false; });
  g.addEventListener('click', () => { if (yeni && g.selectionStart === g.selectionEnd) g.select(); yeni = false; });
}
