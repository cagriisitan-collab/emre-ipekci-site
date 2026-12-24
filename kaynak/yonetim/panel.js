// Yönetim sayfası hazırlanıyor. Şimdilik yalnız eski siteyi taşıma ekranı var: /yonetim/tasima#<tek kullanımlık kod>
const P = document.querySelector('#panel'), yaz = (ad, m) => { const e = document.createElement(ad); e.textContent = m; return e; };
const kod = location.hash.slice(1), basla = location.pathname === '/yonetim/tasima' && kod.length >= 32;
if (!basla) P.replaceChildren(yaz('h1', 'Yönetim sayfası hazırlanıyor'), yaz('p', 'Haber ve yazı ekleme ekranı yakında burada olacak.'));
else {
  const o = yaz('pre', 'Başlıyor…'); P.replaceChildren(yaz('h1', 'Eski site taşınıyor'), o);
  const iste = async (yol, s = {}) => { const r = await fetch(`/yonetim/api/${yol}`, { ...s, headers: { 'x-yonetim': '1', 'x-tasima': kod, ...(s.body && typeof s.body === 'string' ? { 'content-type': 'application/json' } : {}), ...(s.headers || {}) } }); if (!r.ok) { const y = await r.json().catch(() => ({})); throw Object.assign(new Error(y.hata || `Hata ${r.status}`), { durum: r.status, ek: y }); } return r; };
  const goster = (d) => { o.textContent = `${d.adim}\nYazı: ${d.yapilan} / ${d.toplam}\nResim ve dosya: ${d.resim}\nYorum: ${d.yorum}\nSorun: ${d.sorunlar.length}\n${d.sorunlar.slice(-40).join('\n')}`; document.title = d.bitti ? 'Taşıma bitti' : `${d.yapilan} / ${d.toplam}`; };
  import('./tasima.js').then(({ tasi }) => tasi(iste, goster)).catch((h) => { o.textContent += `\nDURDU: ${h.message}`; document.title = 'Taşıma durdu'; });
}
