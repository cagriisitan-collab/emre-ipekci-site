{
const $ = (id) => document.getElementById(id);
const EK = ['lojistik-nedir-html', 'freight-forwarder-nedir-html', 'tercih-doneminde-lojistik-html', 'ucrete-esas-agirlik-chargeable-weight', 'konteyner-tasimaciligi-html', 'tedarik-zinciri-yonetimi'];
const ILK = ['lojistik-bolumunu-tercih-etmeyi-planlayan-ogrencilerin-aklina-takilan-genel-sorular', 'lojistik-staj-html', 'lojistik-is-imkanlari-html', 'lojistikte-yuksek-lisans-html', 'lojistik-ve-yabanci-dil-html'];
const ATLA = ['lojistik', 'lojistikte', 'lojistiği', 'hocam', 'merhaba', 'nedir', 'nasıl', 'için', 'daha', 'olan', 'veya', 'bölümü', 'bölümünü', 'sektörü', 'sektöründe'];
const ADAY = POSTS.filter((p) => /[QO]/.test(p[2]) || EK.includes(p[1]));
const parcala = (s) => s.toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/);
let kulup = false;

function oner() {
  const kokler = parcala($('soru').value).filter((w) => w.length > 3 && !ATLA.includes(w)).map((w) => w.slice(0, 5));
  const puanli = ADAY.map((p) => [kokler.filter((k) => parcala(p[0]).some((w) => w.startsWith(k))).length, p]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 5).map((x) => x[1]);
  const var_ = !kulup && puanli.length > 0;
  $('oneri-baslik').textContent = var_ ? 'Bunlar cevabınız olabilir' : 'Buradan başlayabilirsiniz';
  $('oneriler').innerHTML = (var_ ? puanli : ILK.map((i) => ADAY.find((p) => p[1] === i))).map((p) => `<li><a href="https://www.emreipekci.com/${p[1]}/">${p[0]}</a></li>`).join('');
}
function sec(k) {
  kulup = k;
  $('sec-soru').setAttribute('aria-pressed', !k);
  $('sec-kulup').setAttribute('aria-pressed', k);
  $('kulup-alani').hidden = $('kulup-alani').disabled = !k;
  $('soru-etiket').textContent = k ? 'Kulübünüzü anlatın' : 'Sorunuz';
  $('soru').placeholder = k ? '' : 'Örneğin: Staj için hangi firmalara başvurmalıyım?';
  $('gonder').textContent = k ? 'Kulübü kaydet' : 'Soruyu gönder';
  $('durum').textContent = '';
  oner();
}
$('sec-soru').addEventListener('click', () => sec(false));
$('sec-kulup').addEventListener('click', () => sec(true));
$('soru').addEventListener('input', () => { $('durum').textContent = ''; oner(); });
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  $('durum').textContent = 'Bu bir tasarım örneği, mesaj gönderilmedi. Form, siteye kurulduğunda çalışacak.';
});
sec(location.hash === '#kulup');
}
