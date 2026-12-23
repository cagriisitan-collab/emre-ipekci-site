{
// 1 m³ yükün taşıma moduna göre kilogram karşılığı
const MODLAR = [['Deniz yolu', 1000, '#7fb7bd'], ['Kara yolu', 333, '#f0b429'], ['Hava yolu', 167, '#f3f1ea']];
const $ = (id) => document.getElementById(id);
const oku = (id) => Math.max(0, parseFloat($(id).value.replace(',', '.')) || 0);
const yaz = (x, d = 0) => x.toLocaleString('tr-TR', { maximumFractionDigits: d });
function hesapla() {
  const hacim = oku('en') * oku('boy') * oku('yuk') * oku('adet') / 1e6;
  const brut = oku('kg');
  const s = MODLAR.map(([ad, k, renk]) => ({ ad, k, renk, h: hacim * k, sonuc: Math.max(hacim * k, brut) }));
  const enBuyuk = Math.max(...s.map((m) => m.sonuc), 1);
  $('hacim').textContent = yaz(hacim, 2);
  $('modlar').innerHTML = s.map((m) => `<div>
<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 16px"><strong style="font-size:20px">${m.ad}</strong><strong style="font-size:34px;line-height:1.1;font-weight:800">${yaz(m.sonuc)} kg</strong></div>
<div style="height:22px;margin:8px 0 6px;background:#12505a"><div style="height:22px;width:${(m.sonuc / enBuyuk * 100).toFixed(1)}%;background:${m.renk}"></div></div>
<div style="font-size:16px;color:#dcebec">${m.h > brut ? `Hacim belirliyor: ${yaz(hacim, 2)} m³ × ${yaz(m.k)} kg, brüt ${yaz(brut)} kg’dan büyük` : `Brüt ağırlık belirliyor: hacim karşılığı ${yaz(m.h)} kg`}</div>
</div>`).join('');
}
['en', 'boy', 'yuk', 'adet', 'kg'].forEach((id) => $(id).addEventListener('input', hesapla));
hesapla();
}
