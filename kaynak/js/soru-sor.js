import { YAZILAR, adres, tarih } from '../veri/yazilar.mjs';
import { SOZLUK } from '../veri/sozluk.mjs';
import { sozcukler, kacir, sade } from './parca/metin.js';
const $ = (s) => document.querySelector(s), F = $('#ss-form'), E = F.elements, O = $('[data-oneri]');
const ILK = ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-genel-sorular', 'lojistik-staj-html', 'lojistik-is-imkanlari-html', 'lojistikte-yuksek-lisans-html', 'lojistik-ve-yabanci-dil-html'];
const ATLA = new Set('lojistik lojistikte lojistigi hocam merhaba nedir nasil icin daha olan veya bolumu bolumunu sektoru sektorunde hangi neler ile ben bir var mi mu ne'.split(' '));
const bag = (u, b, a) => `<li><a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${kacir(b)}</a><time>${a}</time></li>`;
function oner() {
  const S = [...new Set(sozcukler(E.metin.value))].filter((w) => w.length > 2 && !ATLA.has(w)).map((w) => w.slice(0, w.length > 6 ? w.length - 2 : w.length > 4 ? w.length - 1 : 4));
  const say = (m) => { const W = sozcukler(m); return S.filter((s) => W.some((w) => w.startsWith(s))).length; }, sirala = (L, m, k) => L.map((x) => [say(m(x)), x]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, k).map((x) => x[1]);
  const y = S.length ? sirala(YAZILAR, (p) => p[0] + (/[QO]/.test(p[2]) ? '' : ''), 5) : [], t = S.length ? sirala(SOZLUK, (x) => `${x[0]} ${x[1]}`, 2) : [], var_ = E.tur.value === 'soru' && y.length + t.length > 0;
  $('[data-oneri-ad]').textContent = var_ ? 'Bunlar cevabınız olabilir' : 'Buradan başlayabilirsiniz';
  O.innerHTML = var_ ? y.map((p) => bag(adres(p[1]), p[0], tarih(p[3]))).join('') + t.map((x) => bag(`sozluk.html#${sade(x[0]).replace(/[^a-z0-9]+/g, '-')}`, x[0], 'Sözlük')).join('') : ILK.map((i) => YAZILAR.find((p) => p[1] === i)).map((p) => bag(adres(p[1]), p[0], tarih(p[3]))).join('');
}
function tur() { const k = E.tur.value === 'kulup'; $('[data-kulup]').hidden = !k; $('[data-metin-ad]').textContent = k ? 'Kulübünüzü anlatın' : 'Sorunuz'; E.metin.placeholder = k ? 'Ne yapıyorsunuz, kaç üyeniz var, ne planlıyorsunuz?' : 'Örneğin: Staj için hangi firmalara başvurmalıyım?'; $('[data-gonder]').textContent = k ? 'Kulübü gönder' : 'Soruyu gönder'; $('[data-durum]').textContent = ''; oner(); }
F.addEventListener('change', (e) => { if (e.target.name === 'tur') tur(); });
E.metin.addEventListener('input', oner);
F.addEventListener('submit', (e) => {
  e.preventDefault(); const eksik = !E.metin.value.trim() ? [E.metin, 'Önce sorunuzu yazın.'] : !E.ad.value.trim() ? [E.ad, 'Adınızı yazın.'] : !E.eposta.checkValidity() || !E.eposta.value ? [E.eposta, 'Yanıt alabileceğiniz bir e-posta adresi yazın.'] : null;
  $('[data-durum]').textContent = eksik ? eksik[1] : 'Bu bir tasarım önerisi, mesajınız gönderilmedi. Form, Emre Hoca’nın seçeceği adrese bağlanınca çalışacak.'; eksik?.[0].focus();
});
if (location.hash === '#kulup') E.tur.value = 'kulup'; tur();
