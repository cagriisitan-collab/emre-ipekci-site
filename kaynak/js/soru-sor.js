import { tarih } from '../veri/konu.mjs';
import { CANLI, veriAl, sayfa } from './parca/veri.js';
import { sozcukler, kacir, sade } from './parca/metin.js';
const $ = (s) => document.querySelector(s), F = $('#ss-form'), E = F.elements, O = $('[data-oneri]'), D = $('[data-durum]'), acilis = Date.now();
let V = { yazilar: [], sozluk: [] };
const ILK = ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-genel-sorular', 'lojistik-staj-html', 'lojistik-is-imkanlari-html', 'lojistikte-yuksek-lisans-html', 'lojistik-ve-yabanci-dil-html'];
const ATLA = new Set('lojistik lojistikte lojistigi hocam merhaba nedir nasil icin daha olan veya bolumu bolumunu sektoru sektorunde hangi neler ile ben bir var mi mu ne'.split(' '));
const bag = (u, b, a) => `<li><a href="${kacir(u)}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${kacir(b)}</a><time>${a}</time></li>`;
function oner() {
  const S = [...new Set(sozcukler(E.metin.value))].filter((w) => w.length > 2 && !ATLA.has(w)).map((w) => w.slice(0, w.length > 6 ? w.length - 2 : w.length > 4 ? w.length - 1 : 4));
  const say = (m) => { const W = sozcukler(m); return S.filter((s) => W.some((w) => w.startsWith(s))).length; }, sirala = (L, m, k) => L.map((x) => [say(m(x)), x]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, k).map((x) => x[1]);
  const y = S.length ? sirala(V.yazilar, (p) => p[0], 5) : [], t = S.length ? sirala(V.sozluk, (x) => `${x[0]} ${x[1]}`, 2) : [], var_ = E.tur.value === 'soru' && y.length + t.length > 0;
  $('[data-oneri-ad]').textContent = var_ ? 'Bunlar cevabınız olabilir' : 'Buradan başlayabilirsiniz';
  O.innerHTML = var_ ? y.map((p) => bag(p[1], p[0], tarih(p[3]))).join('') + t.map((x) => bag(sayfa(`sozluk.html#${sade(x[0]).replace(/[^a-z0-9]+/g, '-')}`), x[0], 'Sözlük')).join('') : ILK.map((i) => V.yazilar.find((p) => p[1].endsWith(`/${i}/`))).filter(Boolean).map((p) => bag(p[1], p[0], tarih(p[3]))).join('');
}
function tur() { const k = E.tur.value === 'kulup'; $('[data-kulup]').hidden = !k; $('[data-metin-ad]').textContent = k ? 'Kulübünüzü anlatın' : 'Sorunuz'; E.metin.placeholder = k ? 'Ne yapıyorsunuz, kaç üyeniz var, ne planlıyorsunuz?' : 'Örneğin: Staj için hangi firmalara başvurmalıyım?'; $('[data-gonder]').textContent = k ? 'Kulübü gönder' : 'Soruyu gönder'; D.textContent = ''; oner(); }
F.addEventListener('change', (e) => { if (e.target.name === 'tur') tur(); });
E.metin.addEventListener('input', oner);
F.addEventListener('submit', async (e) => {
  e.preventDefault();
  const eksik = !E.metin.value.trim() ? [E.metin, E.tur.value === 'kulup' ? 'Önce kulübünüzü birkaç cümleyle anlatın.' : 'Önce sorunuzu yazın.'] : !E.ad.value.trim() ? [E.ad, 'Adınızı yazın.'] : !E.eposta.checkValidity() || !E.eposta.value ? [E.eposta, 'Yanıt alabileceğiniz bir e-posta adresi yazın.'] : null;
  if (eksik) { D.textContent = eksik[1]; eksik[0].focus(); return; }
  if (!CANLI) { D.textContent = 'Bu bir tasarım önerisi, mesajınız gönderilmedi. Form, Emre Hoca’nın seçeceği adrese bağlanınca çalışacak.'; return; }
  const g = $('[data-gonder]'); g.disabled = true; D.textContent = 'Gönderiliyor…';
  try {
    const r = await fetch('/api/mesaj', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tur: E.tur.value, metin: E.metin.value, ad: E.ad.value, eposta: E.eposta.value, uni: E.uni.value, kulup: E.kulup.value, web: E.web.value, sure: Date.now() - acilis }) });
    const y = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(y.hata);
    const soru = E.tur.value === 'soru', eposta = E.eposta.value; F.reset(); if (!soru) E.tur.value = 'kulup'; tur();
    D.textContent = `${soru ? 'Sorunuz' : 'Kulübünüzün bilgisi'} Emre Hoca’ya ulaştı. Yanıt ${eposta} adresine gelecek.`;
  } catch (h) { D.textContent = h.message && h.message !== 'Failed to fetch' ? h.message : 'Gönderilemedi. İnternet bağlantınızı kontrol edip yeniden deneyin; yazdıklarınız duruyor.'; }
  g.disabled = false;
});
if (location.hash === '#kulup') E.tur.value = 'kulup'; tur();
veriAl().then((v) => { V = v; oner(); }, () => {});
