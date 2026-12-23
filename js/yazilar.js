{
const KONULAR = [['', 'Tümü', ''], ['Q', 'Soru cevap', 'soru-cevap'], ['D', 'Deniz yolu', 'denizyolu'], ['K', 'Kara yolu', 'karayolu'], ['H', 'Hava yolu', 'havayolu'], ['R', 'Demir yolu', 'demiryolu'], ['M', 'İntermodal', 'intermodal'], ['T', 'Tedarik zinciri', 'tedarik-zinciri'], ['P', 'Depo', 'depo'], ['Y', 'Yeşil lojistik', 'yesil-lojistik'], ['U', 'Gümrük', 'gumruk'], ['N', 'Kavramlar', 'kavramlar'], ['O', 'Lojistik bölümü', 'lojistik-bolumu'], ['S', 'Seminerler', 'seminerler'], ['G', 'Sektör ve gündem', 'sektor']];
const $ = (id) => document.getElementById(id);
const kucuk = (s) => s.toLocaleLowerCase('tr');
let konu = '', hepsi = false;

function ciz() {
  const kelimeler = kucuk($('ara').value).split(/\s+/).filter(Boolean);
  const bulunan = POSTS.filter((p) => (!konu || p[2].includes(konu)) && kelimeler.every((k) => kucuk(p[0]).includes(k)));
  const gorunen = hepsi ? bulunan : bulunan.slice(0, 17);
  const yillar = new Map();
  for (const p of gorunen) {
    const y = p[3].slice(-4);
    if (!yillar.has(y)) yillar.set(y, []);
    const adres = p[1] === 'ucrete-esas-agirlik-chargeable-weight' ? 'ucrete-esas-agirlik.html' : `https://www.emreipekci.com/${p[1]}/`;
    const ad = KONULAR.find((k) => k[0] === p[2][0])[1];
    yillar.get(y).push(`<li><a href="${adres}"><strong>${p[0]}</strong><span>${ad}, ${p[3].slice(0, -5)}</span></a></li>`);
  }
  $('liste').innerHTML = [...yillar].map(([y, l]) => `<div class="yil"><h2>${y}</h2><ul>${l.join('')}</ul></div>`).join('');
  $('ozet').textContent = bulunan.length + ' yazı';
  $('bos').hidden = bulunan.length > 0;
  $('kalan').hidden = gorunen.length === bulunan.length;
  $('kalan').textContent = `Kalan ${bulunan.length - gorunen.length} yazıyı göster`;
  document.querySelectorAll('#konular button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === konu));
}
function adrestenOku() {
  const k = KONULAR.find((x) => x[2] === location.hash.slice(1));
  konu = k ? k[0] : ''; hepsi = false; ciz();
}
$('konular').innerHTML = KONULAR.map((k) => `<button type="button" data-k="${k[0]}">${k[1]}</button>`).join('');
$('konular').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  konu = b.dataset.k; hepsi = false;
  const ek = KONULAR.find((k) => k[0] === konu)[2];
  history.replaceState(null, '', ek ? '#' + ek : location.pathname);
  ciz();
});
$('ara').addEventListener('input', () => { hepsi = false; ciz(); });
$('kalan').addEventListener('click', () => { hepsi = true; ciz(); });
addEventListener('hashchange', adrestenOku);
adrestenOku();
}
