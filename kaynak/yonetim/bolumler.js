// Panelin bölümleri. Her bölüm {baslik, govde, ayril?, kirli?, kapat?} döndürür; çerçeve ekrana koyar.
import { KONULAR, tarih } from '../veri/konu.mjs';
import { METINLER } from '../veri/metinler.mjs';
import { SEHIR } from '../veri/harita.mjs';
import { ARACLAR, YAN_MENU } from '../veri/site.mjs';
import { sade } from '../js/parca/metin.js';
import { h, ikon, iste, haber, hataGoster, mesgul, dugme, alan, secim, anahtar, pencere, sor, formPenceresi, zaman, bugun, indir, sifreOzeti, bas } from './arac.js';
import { dosyaAlani } from './dosyalar.js';
import { yeniSifre, telefonKur, yedekKodlar, kopyala } from './giris.js';

const bagDugme = (yol, ad, sinif, simge) => h('a', { class: `dugme ${sinif}`, href: yol }, simge && ikon(simge, 20), ad);
const bolum = (ad, ...ic) => h('section', { class: 'bolum' }, h('h2', null, ad), ic);
const bos = (m) => h('p', { class: 'bos' }, m);
const gunler = (t) => tarih(t);
const tamZaman = (ms) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(ms);

/* ---------- genel bakış ---------- */
export async function genel({ rozet, hesap }) {
  const o = await iste('GET ozet'); rozet(o.yeniMesaj);
  const satir = (r, sag) => h('li', null, h('a', { href: `/yonetim/icerik/${r.no}` }, h('b', null, r.baslik || 'Başlıksız'), h('span', null, `${r.tur === 'haber' ? 'Haber' : 'Yazı'}, ${sag}`)));
  return { baslik: 'Genel bakış', govde: [
    bas('Genel bakış', `Sitede ${o.yazi} yazı${o.haber ? ` ve ${o.haber} haber` : ''} yayında.`, [bagDugme('/yonetim/haberler/yeni', 'Haber ekle', 'sari', 'arti'), bagDugme('/yonetim/yazilar/yeni', 'Yazı ekle', 'cizgi', 'arti')]),
    o.yedekKalan < 4 && h('p', { class: 'uyari' }, `Yedek giriş kodlarınız azaldı, ${o.yedekKalan} tane kaldı. `, h('a', { href: '/yonetim/guvenlik' }, 'Yenilerini alın')),
    h('div', { class: 'iki' },
      bolum(o.yeniMesaj ? `Yeni mesajlar (${o.yeniMesaj})` : 'Yeni mesajlar', o.mesajlar.length ? h('ul', { class: 'satirlar' }, o.mesajlar.map((m) => h('li', null, h('a', { href: '/yonetim/mesajlar' }, h('b', null, m.ad), h('span', null, `${zaman(m.zaman)}: ${m.metin}`))))) : bos('Yeni mesaj yok. “Soru sor” sayfasından yazılanlar buraya gelir.')),
      h('div', null,
        o.taslaklar.length > 0 && bolum('Yayınlanmayı bekleyenler', h('ul', { class: 'satirlar' }, o.taslaklar.map((r) => satir(r, `${r.durum === 'yayin' ? 'yayında, değişikliği bekliyor' : 'taslak'}, ${zaman(r.degisti)}`)))),
        bolum('Son yayınlananlar', h('ul', { class: 'satirlar' }, o.son.map((r) => satir(r, gunler(r.tarih))))))),
    hesap.rol !== 'sahip' && h('p', { class: 'ipucu' }, 'Hesabınız yazar yetkisinde: içerik ekleyip düzenleyebilirsiniz.'),
  ] };
}

/* ---------- haber ve yazı listesi ---------- */
const suzgecler = {}; // düzenleyiciden dönünce aynı liste görünsün
const DURUM = [['hepsi', 'Hepsi'], ['yayin', 'Yayında'], ['taslak', 'Bekleyen'], ['cop', 'Çöp']];
export async function icerikListesi(c, tur) {
  const { liste } = await iste(`GET icerik?tur=${tur}`), yazi = tur === 'yazi', S = (suzgecler[tur] ??= { durum: 'hepsi', ara: '', konu: '' });
  for (const r of liste) r.sade = sade(r.baslik);
  const ul = h('ul', { class: 'icerikler' }), sayi = h('p', { class: 'ipucu', role: 'status' });
  const uyar = (r) => (S.durum === 'cop' ? r.durum === 'cop' : r.durum !== 'cop' && (S.durum === 'hepsi' || (S.durum === 'yayin' ? r.durum === 'yayin' : r.durum === 'taslak' || r.bekleyen))) && (!S.konu || r.konu.includes(S.konu)) && sade(S.ara).split(/\s+/).every((s) => r.sade.includes(s));
  const ciz = () => {
    const L = liste.filter(uyar);
    ul.replaceChildren(...L.map((r) => h('li', null, h('a', { href: `/yonetim/icerik/${r.no}` },
      yazi && h('i', { class: 'renk', stil: { '--r': KONULAR[r.konu[0]]?.[2] || '#6c7f87' } }),
      h('b', null, r.baslik || 'Başlıksız'),
      r.durum === 'taslak' ? h('em', null, 'Taslak') : r.durum === 'cop' ? h('em', null, 'Çöpte') : r.bekleyen ? h('em', null, 'Değişikliği bekliyor') : !r.metin ? h('em', null, 'Metni yok') : null,
      h('time', { datetime: r.tarih }, gunler(r.tarih))))));
    sayi.textContent = L.length ? `${L.length} ${yazi ? 'yazı' : 'haber'}` : liste.length ? 'Bu seçimle eşleşen yok.' : yazi ? 'Henüz yazı yok.' : 'Henüz haber yok. İlk haberi yayınladığınızda site menüsüne “Haberler” eklenir.';
  };
  const sekme = h('div', { class: 'sekmeler', role: 'group', 'aria-label': 'Durum' }, DURUM.map(([k, ad]) => h('button', { type: 'button', 'aria-pressed': String(S.durum === k), onclick: (e) => { S.durum = k; for (const d of sekme.children) d.setAttribute('aria-pressed', String(d === e.currentTarget)); ciz(); } }, ad)));
  const ara = h('input', { type: 'search', placeholder: 'Başlıkta arayın', 'aria-label': 'Başlıkta arayın', value: S.ara, oninput: () => { S.ara = ara.value; ciz(); } });
  const konu = yazi && secim([['', 'Bütün konular'], ...Object.entries(KONULAR).map(([k, x]) => [k, x[0]])], S.konu, { 'aria-label': 'Konu', onchange: () => { S.konu = konu.value; ciz(); } });
  ciz();
  return { baslik: yazi ? 'Yazılar' : 'Haberler', govde: [bas(yazi ? 'Yazılar' : 'Haberler', null, bagDugme(`/yonetim/${yazi ? 'yazilar' : 'haberler'}/yeni`, yazi ? 'Yazı ekle' : 'Haber ekle', 'sari', 'arti')), h('div', { class: 'suzgec' }, sekme, h('div', { class: 'suzgec-ara' }, ara, konu)), sayi, ul] };
}

/* ---------- mesajlar ---------- */
const KUTU = [['gelen', 'Gelen'], ['arsiv', 'Arşiv'], ['istenmeyen', 'İstenmeyen'], ['cop', 'Çöp']];
export async function mesajlar({ rozet }) {
  let kutu = 'gelen'; const ul = h('ul', { class: 'mesajlar' }), not = h('p', { class: 'ipucu' });
  const sekme = h('div', { class: 'sekmeler', role: 'group', 'aria-label': 'Kutu' }, KUTU.map(([k, ad]) => h('button', { type: 'button', 'data-k': k, onclick: mesgul(async () => { kutu = k; await yukle(); }) }, ad)));
  const NOT = { gelen: 'Mesajlar bir yıl sonra kendiliğinden silinir.', arsiv: 'Yanıtladığınız mesajları burada tutabilirsiniz.', istenmeyen: 'Robotların yolladığı düşünülen mesajlar. Yanlış ayrılan varsa gelen kutusuna alın.', cop: 'Çöpteki mesajlar bir ay sonra silinir.' };
  const BOS = { gelen: 'Gelen kutusu boş.', arsiv: 'Arşiv boş.', istenmeyen: 'İstenmeyen mesaj yok.', cop: 'Çöp boş.' };
  async function yukle() {
    const { liste, sayi } = await iste(`GET mesaj?kutu=${kutu}`); rozet(sayi.yeni || 0);
    for (const d of sekme.children) d.setAttribute('aria-pressed', String(d.dataset.k === kutu));
    not.textContent = liste.length ? NOT[kutu] : BOS[kutu]; ul.replaceChildren(...liste.map(satir));
  }
  const tasi = (m, durum, ileti) => dugmeYap(ileti[0], async () => { await iste('PUT mesaj', { no: m.no, durum }); haber(ileti[1]); await yukle(); }, ileti[2]);
  const dugmeYap = (ad, f, simge) => h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: mesgul(f) }, simge && ikon(simge, 18), ad);
  function satir(m) {
    const konu = m.tur === 'kulup' ? `${m.kulup || 'Lojistik kulübü'}` : 'Sorunuz', yanit = `mailto:${m.eposta}?subject=${encodeURIComponent(`Yanıt: ${konu}`)}&body=${encodeURIComponent(`Merhaba ${m.ad.split(' ')[0]},\n\n\n\n${tamZaman(m.zaman)} tarihinde yazdığınız:\n${m.metin.slice(0, 1200).replace(/^/gm, '> ')}`)}`;
    const d = h('details', { ontoggle: async () => { if (!d.open || m.durum !== 'yeni') return; m.durum = 'okundu'; d.removeAttribute('data-yeni'); try { await iste('PUT mesaj', { no: m.no, durum: 'okundu' }); rozet((await iste('GET mesaj?kutu=gelen')).sayi.yeni || 0); } catch (x) { hataGoster(x); } }, ...(m.durum === 'yeni' ? { 'data-yeni': true } : {}) },
      h('summary', null, h('b', null, m.ad), m.tur === 'kulup' && h('em', null, 'Kulüp'), h('span', { class: 'ilk' }, m.metin), h('time', null, zaman(m.zaman))),
      h('div', { class: 'mesaj-ic' },
        h('p', { class: 'mesaj-metin' }, m.metin),
        h('dl', null, h('dt', null, 'E-posta'), h('dd', null, m.eposta, ' ', h('button', { type: 'button', class: 'bag', onclick: () => kopyala(m.eposta) }, 'Kopyala')), m.uni && [h('dt', null, 'Üniversite'), h('dd', null, m.uni)], m.kulup && [h('dt', null, 'Kulüp'), h('dd', null, m.kulup)]),
        h('div', { class: 'dugmeler' },
          kutu !== 'istenmeyen' && kutu !== 'cop' && h('a', { class: 'dugme kucuk petrol', href: yanit }, ikon('yanit', 18), 'E-postayla yanıtla'),
          kutu === 'gelen' && [tasi(m, 'arsiv', ['Arşivle', 'Arşive alındı', 'kutu']), tasi(m, 'yeni', ['Okunmadı say', 'Okunmadı olarak işaretlendi']), tasi(m, 'cop', ['Çöpe at', 'Çöpe atıldı', 'cop'])],
          kutu === 'arsiv' && [tasi(m, 'okundu', ['Gelen kutusuna al', 'Gelen kutusuna alındı']), tasi(m, 'cop', ['Çöpe at', 'Çöpe atıldı', 'cop'])],
          (kutu === 'istenmeyen' || kutu === 'cop') && [tasi(m, 'okundu', ['Gelen kutusuna al', 'Gelen kutusuna alındı']), dugmeYap('Kalıcı olarak sil', async () => { if (!(await sor('Mesaj silinsin mi?', 'Bu mesaj geri getirilemez.', 'Sil', { tehlike: true }))) return; await iste(`DELETE mesaj?no=${m.no}`); await yukle(); }, 'cop')])));
    return h('li', null, d);
  }
  await yukle();
  return { baslik: 'Mesajlar', govde: [bas('Mesajlar', '“Soru sor” sayfasından yazılanlar.'), sekme, not, ul] };
}

/* ---------- belgeler: sözlük, özgeçmiş, sayfa metinleri, görünüm, ayarlar ---------- */
/**
 * Kaydet çubuğu, çakışma ve eski sürümler hepsinde aynıdır.
 * kur(deger, degisti): {dugum, al(), yenile?(deger), kapat?()}. degisti(): bir alan değişti.
 * yenile varsa sayfa baştan çizilmez ve bir şeyin değişip değişmediğini kendisi söyler: degisti(false) eski hâle dönüldü demektir
 */
export async function belgeSayfasi({ ad, baslik, giris, kur, ustDugme }) {
  let b = await iste(`GET belge?ad=${ad}`), kirli = false, f;
  const yer = h('div', { class: 'belge' }), hata = h('p', { class: 'hata', role: 'alert' });
  const cubuk = h('div', { class: 'kaydet-cubugu', hidden: true }, h('p', null, 'Kaydedilmemiş değişiklik var.'), hata, h('div', { class: 'dugmeler' }, dugme('Kaydet', () => kaydet(), 'sari'), dugme('Vazgeç', async () => { if (await sor('Değişiklikler silinsin mi?', 'Son kaydettiğiniz hâle dönülür.', 'Değişiklikleri sil', { tehlike: true })) ciz(b.deger); }, 'cam')));
  const degisti = (x = true) => { kirli = x; cubuk.hidden = !x; };
  const ciz = (deger, yeni = false) => { if (f?.yenile) { f.yenile(structuredClone(deger), !yeni); degisti(yeni); hata.textContent = ''; return; } f = kur(structuredClone(deger), degisti); yer.replaceChildren(...[f.dugum].flat(9).filter(Boolean)); kirli = yeni; cubuk.hidden = !yeni; hata.textContent = ''; };
  yer.addEventListener('input', (e) => { if (!f.yenile && !e.target.closest('[data-gecici]')) degisti(); });
  async function kaydet(surum = b.surum) {
    hata.textContent = '';
    try { b = await iste('PUT belge', { ad, surum, deger: f.al() }); ciz(b.deger); haber('Kaydedildi, sitede görünüyor'); return true; }
    catch (x) {
      if (x?.vazgecildi) return false;
      if (x.ek?.cakisma) { if (await sor('Bu bölüm bu arada değiştirilmiş', `${x.ek.kim || 'Başka biri'}, ${zaman(x.ek.zaman)} kaydetmiş. Sizinki kaydedilirse onun yaptığı değişiklikler silinir; eski sürümlerden geri getirilebilir.`, 'Benimkini kaydet', { tehlike: true })) return kaydet(x.ek.surum); return false; }
      hata.textContent = x.message; return false;
    }
  }
  const eskiler = async () => {
    const { liste } = await iste(`GET gecmis?nerede=belge:${ad}`);
    const p = pencere('Eski sürümler', liste.length ? h('ul', { class: 'surumler' }, liste.map((s, i) => h('li', null, h('span', null, h('b', null, i ? zaman(s.zaman) : `Şimdiki hâli, ${zaman(s.zaman)}`), s.ad ? ` ${s.ad}` : ' İlk hâli'), i > 0 && dugme('Geri getir', async () => { const { deger } = await iste(`GET gecmis/tek?no=${s.no}`); p.kapat(); ciz(deger, true); haber('Eski sürüm açıldı. Yayına almak için Kaydet’e basın.'); }, 'kucuk cizgi')))) : h('p', null, 'Bu bölüm henüz hiç değiştirilmedi.'));
  };
  ciz(b.deger);
  return { baslik, govde: [bas(baslik, giris, [ustDugme?.(() => f), dugme('Eski sürümler', eskiler, 'cizgi')]), yer, cubuk], kirli: () => kirli, ayril: async () => !kirli || sor('Kaydedilmemiş değişiklikler var', 'Kaydetmeden çıkarsanız bu değişiklikler silinir.', 'Kaydetmeden çık', { tehlike: true, hayir: 'Sayfada kal' }) };
}
/** Uzunluğu sayan metin kutusu */
function metinAlani(etiket, deger, enCok, { satir = 1, ipucu, tur = 'text' } = {}) {
  const g = satir > 1 ? h('textarea', { rows: satir, maxlength: enCok, value: deger ?? '' }) : h('input', { type: tur, maxlength: enCok, value: deger ?? '' });
  const a = alan(etiket, g, { ipucu });
  if (enCok <= 1000) { const s = h('span', { class: 'sayac', 'aria-hidden': 'true' }), say = () => { s.textContent = `${g.value.length} / ${enCok}`; s.toggleAttribute('data-dolu', g.value.length > enCok * 0.9); }; g.addEventListener('input', say); say(); a.querySelector('label').after(s); a.classList.add('sayili'); }
  return { a, g, al: () => g.value };
}

export const metinler = () => belgeSayfasi({
  ad: 'metinler', baslik: 'Sayfa metinleri', giris: 'Ana sayfadaki ve öteki sayfalardaki başlıklar ve kısa metinler. {n} yazan yere yazı sayısı gelir.',
  kur(d) {
    const K = METINLER.map(([k, bolumAd, ad, v, n]) => ({ k, bolumAd, v, ...metinAlani(ad, d[k] ?? v, n, { satir: n > 300 ? 5 : n > 100 ? 2 : 1 }) })), G = Map.groupBy ? Map.groupBy(K, (x) => x.bolumAd) : K.reduce((m, x) => m.set(x.bolumAd, [...(m.get(x.bolumAd) || []), x]), new Map());
    return { dugum: [...G].map(([ad, L]) => h('fieldset', null, h('legend', null, ad), L.map((x) => x.a))), al: () => Object.fromEntries(K.map((x) => [x.k, x.g.value.trim() ? x.g.value : x.v])) };
  },
});

/** Eklenip silinen, sırası değişen satırlar. Her satır kendi penceresinde düzenlenir. */
function satirlar({ ad, ekleAd, L, goster, alanlar, sirali = true, basa = false, degisti }) {
  const ul = h('ul', { class: 'duzen' });
  const ciz = () => ul.replaceChildren(...L.map((x, i) => { const [b, s] = goster(x); return h('li', null, h('div', null, h('b', null, b), s && h('span', null, s)), h('div', { class: 'duzen-dugme' },
    sirali && [simge('yukari', 'Yukarı taşı', () => kay(i, -1), i === 0), simge('asagi', 'Aşağı taşı', () => kay(i, 1), i === L.length - 1)],
    simge('duzen', `Düzenle: ${b}`, () => ac(i)), simge('cop', `Sil: ${b}`, async () => { if (await sor('Silinsin mi?', b, 'Sil', { tehlike: true })) { L.splice(L.indexOf(x), 1); degisti(); ciz(); } }))); }));
  const simge = (s, m, f, disabled = false) => h('button', { type: 'button', class: 'simge', 'aria-label': m, title: m.split(':')[0], onclick: mesgul(f), disabled }, ikon(s, 20));
  const kay = (i, y) => { L.splice(i + y, 0, L.splice(i, 1)[0]); degisti(); ciz(); ul.children[i + y]?.querySelectorAll('.simge')[y < 0 ? 0 : 1]?.focus(); };
  const ac = (i) => { const F = alanlar(i < 0 ? null : L[i]); const p = formPenceresi(i < 0 ? ekleAd : 'Düzenle', F.dugum, i < 0 ? 'Ekle' : 'Tamam', () => { const y = F.al(); if (i < 0) basa ? L.unshift(y) : L.push(y); else L[i] = y; degisti(); ciz(); }); p.d.querySelector('input, textarea, select')?.focus(); };
  ciz(); return h('section', { class: 'bolum' }, h('div', { class: 'bolum-ust' }, h('h2', null, ad), h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: () => ac(-1) }, ikon('arti', 18), ekleAd)), ul);
}
const gerek = (g, ad) => { const m = g.value.trim(); if (!m) { g.focus(); throw new Error(`${ad} boş kalamaz.`); } return m; };
const SEHIRLER = Object.keys(SEHIR).sort((a, b) => a.localeCompare(b, 'tr')).map((s) => [s, s]);

export const ozgecmis = () => belgeSayfasi({
  ad: 'ozgecmis', baslik: 'Özgeçmiş', giris: 'Hakkımda sayfası ve sayfaların altındaki profil bağlantıları.',
  kur(d, degisti) {
    const unvan = metinAlani('Unvan ve ad', d.unvan, 90), tanitim = metinAlani('Tanıtım', d.tanitim, 500, { satir: 3 }), arastirma = metinAlani('Araştırma alanları', d.arastirma, 700, { satir: 4, ipucu: '{n} yazan yere aşağıdaki makalelerin sayısı gelir.' }), kaynak = metinAlani('Listenin altındaki not', d.kaynak, 200);
    const P = [['yok', 'YÖK Akademik'], ['scholar', 'Google Scholar'], ['orcid', 'ORCID'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['facebook', 'Facebook'], ['notlar', 'Ders notları klasörü']].map(([k, ad]) => ({ k, ...metinAlani(ad, d.profil[k], 500, { tur: 'url' }) }));
    for (const p of P) { p.a.querySelector('.sayac')?.remove(); p.g.placeholder = 'https://'; }
    let foto = d.foto || null; const fotoYer = h('div', { class: 'foto-sec' }), anaG = h('input', { type: 'checkbox', checked: !!foto?.ana });
    const fotoCiz = () => fotoYer.replaceChildren(...[foto && h('img', { src: foto.src, alt: 'Seçtiğiniz fotoğraf' }), h('div', null,
      h('p', { class: 'ipucu' }, foto ? 'Hakkımda sayfasında, tanıtımın yanında durur.' : 'Hakkımda sayfasında, tanıtımın yanında görünür. Dik ya da kare bir fotoğraf en iyi durur. Eklemezseniz sayfa bugünkü gibi kalır.'),
      h('div', { class: 'dugmeler' }, dugme(foto ? 'Değiştir' : 'Fotoğraf seç', async () => { const { resimSec } = await import('./metin.js'), [r] = await resimSec(false); if (r) { foto = r; fotoCiz(); degisti(); } }, 'kucuk cizgi'), foto && dugme('Kaldır', () => { foto = null; fotoCiz(); degisti(); }, 'kucuk cizgi')),
      foto && h('label', { class: 'onay' }, anaG, h('span', null, 'Ana sayfadaki tanıtımda da görünsün')))].filter(Boolean)); fotoCiz();
    return {
      dugum: [
        h('section', { class: 'bolum' }, h('h2', null, 'Fotoğraf'), fotoYer),
        h('section', { class: 'bolum' }, h('h2', null, 'Tanıtım'), unvan.a, tanitim.a, arastirma.a, kaynak.a),
        h('section', { class: 'bolum' }, h('h2', null, 'Bağlantılar'), h('p', { class: 'ipucu' }, 'Boş bıraktığınız bağlantı sitede görünmez.'), h('div', { class: 'iki-alan' }, P.map((p) => p.a))),
        satirlar({ ad: 'Yolculuk', ekleAd: 'Durak ekle', L: d.durak, degisti, goster: (x) => [x.bas, `${x.yil}, ${x.sehir}`], alanlar: (x) => {
          const s = secim(SEHIRLER, x?.sehir ?? 'Samsun'), y = metinAlani('Yıl', x?.yil, 30, { ipucu: 'Örneğin: 2019–2023 ya da 2025’ten beri' }), b = metinAlani('Başlık', x?.bas, 80), m = metinAlani('Metin', x?.metin, 500, { satir: 4 });
          return { dugum: [alan('Şehir', s, { ipucu: 'Haritada bu şehir işaretlenir.' }), y.a, b.a, m.a], al: () => ({ sehir: s.value, yil: gerek(y.g, 'Yıl'), bas: gerek(b.g, 'Başlık'), metin: m.g.value.trim() }) }; } }),
        satirlar({ ad: `Makaleler (${d.makale.length})`, ekleAd: 'Makale ekle', L: d.makale, degisti, sirali: false, basa: true, goster: (x) => [x[1], [x[0], x[3], x[4], x[6] && 'dosyası var'].filter(Boolean).join(', ')], alanlar: (x) => {
          const ad = metinAlani('Makalenin adı', x?.[1], 400, { satir: 3 }), yz = metinAlani('Yazarlar', x?.[2] ?? 'İpekçi', 300, { ipucu: 'Soyadlarını virgülle ayırın.' }), de = metinAlani('Dergi, cilt ve sayı', x?.[3], 300), yil = h('input', { type: 'number', min: 1990, max: 2100, value: x?.[0] ?? new Date().getFullYear() }), di = metinAlani('Dizin', x?.[4], 40, { ipucu: 'SSCI, Scopus, TR Dizin gibi. Yoksa boş bırakın.' }), doi = metinAlani('DOI', x?.[5], 200, { ipucu: 'Örneğin: 10.31671/doujournal.1960295' }), dos = dosyaAlani('Makalenin dosyası', x?.[6], 'Sitede makalenin yanında açılır. Bazı dergiler basılı hâlinin başka sitede paylaşılmasına izin vermez, önce derginin koşullarına bakın.');
          return { dugum: [ad.a, yz.a, de.a, h('div', { class: 'yil-yan' }, alan('Yıl', yil), di.a), doi.a, dos.a], al: () => [+gerek(yil, 'Yıl'), gerek(ad.g, 'Makalenin adı'), gerek(yz.g, 'Yazarlar'), gerek(de.g, 'Dergi'), di.g.value.trim(), doi.g.value.trim(), dos.al()] }; } }),
        satirlar({ ad: 'Tezler', ekleAd: 'Tez ekle', L: d.tez, degisti, goster: (x) => [x[1], [x[0], x[2], x[3] && 'Dosyası var'].filter(Boolean).join('. ')], alanlar: (x) => {
          const t = metinAlani('Türü ve yılı', x?.[0], 60, { ipucu: 'Örneğin: Doktora, 2023' }), ad = metinAlani('Tezin adı', x?.[1], 300, { satir: 3 }), u = metinAlani('Üniversite ve danışman', x?.[2], 200), dos = dosyaAlani('Tezin dosyası', x?.[3]);
          return { dugum: [t.a, ad.a, u.a, dos.a], al: () => [gerek(t.g, 'Tür ve yıl'), gerek(ad.g, 'Tezin adı'), u.g.value.trim(), dos.al()] }; } }),
        satirlar({ ad: 'Seminerler', ekleAd: 'Seminer ekle', L: d.seminer, degisti, goster: (x) => [x[2], `${x[3]}, ${x[0] === x[1] ? x[0] : `${x[0]}, ${x[1]}`}${x[5] ? ', dosyası var' : ''}`], alanlar: (x) => {
          const ad = metinAlani('Seminerin adı', x?.[2], 160), s = secim(SEHIRLER, x?.[0] ?? 'Samsun'), yil = h('input', { type: 'number', min: 1990, max: 2100, value: x?.[3] ?? new Date().getFullYear() }), y = metinAlani('Üzerine yazdığınız yazı', x?.[4], 200, { ipucu: 'Varsa yazının adresini yapıştırın.' }), dos = dosyaAlani('Sunum ya da program', x?.[5]);
          return { dugum: [ad.a, h('div', { class: 'yil-yan' }, alan('Yıl', yil), alan('Şehir', s, { ipucu: 'Haritada bu şehir işaretlenir.' })), y.a, dos.a], al: () => [s.value, x?.[0] === s.value ? x[1] : s.value, gerek(ad.g, 'Seminerin adı'), +gerek(yil, 'Yıl'), y.g.value.trim(), dos.al()] }; } }),
      ],
      al: () => ({ foto: foto && { src: foto.src, en: foto.en, boy: foto.boy, ana: anaG.checked }, unvan: unvan.al(), tanitim: tanitim.al(), arastirma: arastirma.al(), kaynak: kaynak.al(), profil: Object.fromEntries(P.map((p) => [p.k, p.g.value.trim()])), durak: d.durak, seminer: d.seminer, tez: d.tez, makale: d.makale }),
    };
  },
});

export const sozluk = () => belgeSayfasi({
  ad: 'sozluk', baslik: 'Sözlük', giris: 'Sözlük sayfasındaki terimler. Sitede kendiliğinden alfabetik sıralanır.',
  kur(d, degisti) {
    const L = d.terimler, ul = h('ul', { class: 'duzen' }), sayi = h('p', { class: 'ipucu', role: 'status' }), ara = h('input', { type: 'search', placeholder: 'Terim arayın', 'aria-label': 'Terim arayın', oninput: () => ciz() });
    const ciz = () => {
      const s = sade(ara.value), G = L.filter((t) => !s || sade(`${t[0]} ${t[1]}`).includes(s)).sort((a, b) => a[0].localeCompare(b[0], 'tr')); sayi.textContent = s ? `${G.length} / ${L.length} terim` : `${L.length} terim`;
      ul.replaceChildren(...G.map((t) => h('li', null, h('div', null, h('b', null, h('i', { class: 'renk', stil: { '--r': KONULAR[t[3]][2] } }), t[0], t[1] && h('small', null, ` ${t[1]}`)), h('span', null, t[2])), h('div', { class: 'duzen-dugme' }, h('button', { type: 'button', class: 'simge', 'aria-label': `Düzenle: ${t[0]}`, onclick: () => ac(t) }, ikon('duzen', 20)), h('button', { type: 'button', class: 'simge', 'aria-label': `Sil: ${t[0]}`, onclick: mesgul(async () => { if (await sor('Terim silinsin mi?', t[0], 'Sil', { tehlike: true })) { L.splice(L.indexOf(t), 1); degisti(); ciz(); } }) }, ikon('cop', 20))))));
    };
    const ac = (t) => {
      const ad = metinAlani('Terim', t?.[0], 80), baska = metinAlani('Başka adları', t?.[1], 160, { ipucu: 'İngilizcesi, kısaltması. Aramada bunlarla da bulunur.' }), tanim = metinAlani('Tanım', t?.[2], 900, { satir: 5 }), konu = secim(Object.entries(KONULAR).map(([k, x]) => [k, x[0]]), t?.[3] ?? 'N'), bag = metinAlani('Bağlantı', ARACLAR.some((a) => a.dosya === t?.[4]) || !t?.[4] || /^https?:/.test(t[4]) ? t?.[4] : `/${t[4]}/`, 500, { ipucu: 'Bu sitedeki bir yazının ya da başka bir sayfanın adresi. Boş kalabilir.' }), bagAd = metinAlani('Bağlantının metni', t?.[5], 160);
      const p = formPenceresi(t ? 'Terimi düzenle' : 'Terim ekle', [ad.a, baska.a, tanim.a, alan('Konu', konu), bag.a, bagAd.a], t ? 'Tamam' : 'Ekle', () => {
        const y = [gerek(ad.g, 'Terim'), baska.g.value.trim(), gerek(tanim.g, 'Tanım'), konu.value, ...(bag.g.value.trim() ? [bag.g.value.trim(), bagAd.g.value.trim()] : [])];
        if (L.some((x) => x !== t && sade(x[0]) === sade(y[0]))) { ad.g.focus(); throw new Error('Bu terim sözlükte var.'); }
        if (t) L[L.indexOf(t)] = y; else L.push(y); degisti(); ciz();
      }); if (!t) ad.g.focus(); return p;
    };
    const onay = h('input', { type: 'checkbox', role: 'switch', checked: d.onayli }); ciz();
    return { dugum: [
      h('label', { class: 'anahtar' }, onay, h('span', null, h('b', null, 'Tanımları kontrol ettim'), h('small', null, 'Tanımların ilk hâli taslaktır ve sitede öyle yazar. İşaretleyince bu not kalkar.'))),
      h('div', { class: 'suzgec-ara', 'data-gecici': true }, ara, h('button', { type: 'button', class: 'dugme cizgi', onclick: () => ac(null) }, ikon('arti', 20), 'Terim ekle')), sayi, ul,
    ], al: () => ({ onayli: onay.checked, terimler: L }) };
  },
});

export const ayarlar = () => belgeSayfasi({
  ad: 'ayarlar', baslik: 'Ayarlar',
  kur(d) {
    const Y = YAN_MENU.map(([k, ad, not]) => [k, ad, not, h('input', { type: 'checkbox', role: 'switch', checked: d.yan?.[k] !== false })]), y = h('input', { type: 'checkbox', role: 'switch', checked: d.yorumlar }), e = h('input', { type: 'email', autocomplete: 'email', maxlength: 200, value: d.bildirim, placeholder: 'ad@ornek.com' });
    return { dugum: [
      h('section', { class: 'bolum' }, h('h2', null, 'Eski yorumlar'), h('label', { class: 'anahtar' }, y, h('span', null, h('b', null, 'Yazıların altında eski yorumlar görünsün'), h('small', null, 'Eski siteden gelen okur yorumları. Yeni yoruma kapalıdır.')))),
      h('section', { class: 'bolum' }, h('h2', null, 'Yazının yanındaki menüler'), h('p', null, 'Geniş ekranda haberin ve yazının sağında, telefonda altında durur. Kısa yazıda hepsi birden görünmez, sığanlar gelir.'), Y.map(([, ad, not, k]) => h('label', { class: 'anahtar' }, k, h('span', null, h('b', null, ad), h('small', null, not))))),
      h('section', { class: 'bolum' }, h('h2', null, 'Yeni mesaj haberi'), alan('E-posta adresi', e, { ipucu: '“Soru sor” sayfasından mesaj gelince bu adrese haber gider. Adresin bir kez Cloudflare’de onaylanması gerekir. Boş bırakırsanız mesajları yalnız bu panelde görürsünüz.' }), h('p', null, dugme('Deneme e-postası gönder', async () => { await iste('POST bildirim/dene', { eposta: e.value.trim() }); haber('Gönderildi, gelen kutunuza bakın.'); }, 'kucuk cizgi'))),
    ], al: () => ({ yorumlar: y.checked, bildirim: e.value.trim(), yan: Object.fromEntries(Y.map(([k, , , x]) => [k, x.checked])) }) };
  },
});

/* ---------- güvenlik ---------- */
const OLAY = {
  giris: 'Giriş yapıldı', 'giris-yedek': 'Yedek kodla giriş yapıldı', 'giris-yanlis': 'Yanlış şifre denendi', 'kod-yanlis': 'Şifre doğru, telefon kodu yanlış', 'hesap-acildi': 'Hesap açıldı', 'hesap-sifirlandi': 'Şifre ve telefon baştan kuruldu', 'oturum-kapatildi': 'Başka oturumlar kapatıldı',
  'sifre-degisti': 'Şifre değişti', 'telefon-degisti': 'Doğrulama telefonu değişti', 'yedek-kod-yenilendi': 'Yedek kodlar yenilendi', 'sifirlama-baglantisi': 'Sıfırlama bağlantısı oluşturuldu', davet: 'Davet oluşturuldu', 'yetki-degisti': 'Yetki değişti', 'hesap-acildi-yeniden': 'Hesap yeniden açıldı', 'hesap-kapatildi': 'Hesap kapatıldı',
  yayinlandi: 'Yayınlandı', guncellendi: 'Yayındaki içerik güncellendi', 'yayindan-kalkti': 'Yayından kaldırıldı', 'cope-atildi': 'Çöpe atıldı', 'copten-alindi': 'Çöpten geri alındı', silindi: 'Kalıcı olarak silindi', 'bolum-kaydedildi': 'Bölüm kaydedildi', 'yedek-alindi': 'Yedek indirildi', 'eski-site-tasindi': 'Eski site taşındı', 'dosya-eklendi': 'Dosya eklendi', 'dosya-silindi': 'Dosya silindi',
};
const SUPHELI = new Set(['giris-yanlis', 'kod-yanlis']);
export async function guvenlik(c) {
  const g = await iste('GET guvenlik'), sahip = c.hesap.rol === 'sahip', yenile = () => c.git('/yonetim/guvenlik', { yerine: true });
  const sifreDegis = async () => {
    const { tuz, yineleme, paket } = await iste('POST sifre/hazirla'), s = yeniSifre(() => [c.hesap.ad, c.hesap.kullanici]);
    formPenceresi('Yeni şifre', [h('input', { type: 'text', autocomplete: 'username', value: c.hesap.kullanici, hidden: true }), s.dugum], 'Şifreyi değiştir', async () => { await iste('POST sifre', { paket, k: await sifreOzeti(s.al(), tuz, yineleme) }); haber('Şifreniz değişti, öteki cihazlardaki oturumlar kapandı'); yenile(); });
  };
  const telefonDegis = async () => {
    const { gizli, kullanici, paket } = await iste('POST totp/basla'), k = h('input', { class: 'kod-kutu', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, placeholder: '000 000' });
    formPenceresi('Yeni telefon bağla', [await telefonKur(kullanici, gizli), alan('Uygulamadaki 6 haneli kod', k)], 'Bu telefonu kullan', async () => { await iste('POST totp/bitir', { paket, totp: k.value }); haber('Yeni telefonunuz bağlandı, eskisindeki kod artık geçmez'); yenile(); });
  };
  const kodYenile = async () => {
    if (!(await sor('Yeni yedek kodlar alınsın mı?', 'Elinizdeki eski kodlar geçersiz olur.', 'Yeni kod al'))) return;
    const { kodlar } = await iste('POST yedekkod'), p = pencere('Yeni yedek kodlar', yedekKodlar(kodlar, () => { p.kapat(); yenile(); }, 'Tamam'), { zorunlu: true });
  };
  const baglantiGoster = (r, ne) => { const p = pencere(ne, [h('p', null, `Bu bağlantıyı ${r.ad} adlı kişiye yollayın. Üç gün içinde, bir kez açılabilir. Kullanıcı adını ve şifresini kendisi belirler.`), h('p', { class: 'baglanti' }, r.adres), h('p', { class: 'ipucu' }, 'Bağlantıyı ele geçiren herkes bu hesabı açabilir. Yalnız kişinin kendisine yollayın.'), h('div', { class: 'dugmeler' }, dugme('Bağlantıyı kopyala', () => kopyala(r.adres), 'petrol'), dugme('Kapat', () => p.kapat()))], { kapaninca: yenile }); };
  const davetEt = () => {
    const ad = h('input', { type: 'text', maxlength: 80, autocomplete: 'off' }), rol = secim([['yazar', 'Yazar: içerik ekler ve düzenler'], ['sahip', 'Sahip: hesapları ve ayarları da yönetir']], 'yazar');
    formPenceresi('Kişi ekle', [alan('Adı', ad), alan('Yetkisi', rol)], 'Davet bağlantısı oluştur', async () => { const r = await iste('POST davet', { ad: ad.value, rol: rol.value }); baglantiGoster(r, 'Davet hazır'); }); ad.focus();
  };
  return { baslik: 'Güvenlik', govde: [
    bas('Güvenlik', `${c.hesap.ad}, kullanıcı adınız ${c.hesap.kullanici}.`),
    h('section', { class: 'bolum' }, h('h2', null, 'Giriş bilgileri'), h('ul', { class: 'islemler' },
      h('li', null, h('div', null, h('b', null, 'Şifre'), h('span', null, 'Değiştirince öteki cihazlardaki oturumlar kapanır.')), dugme('Değiştir', sifreDegis, 'kucuk cizgi')),
      h('li', null, h('div', null, h('b', null, 'Doğrulama telefonu'), h('span', null, 'Telefon değiştirdiyseniz yenisini bağlayın.')), dugme('Yeni telefon bağla', telefonDegis, 'kucuk cizgi')),
      h('li', null, h('div', null, h('b', null, 'Yedek kodlar'), h('span', null, `${g.yedekKalan} kullanılmamış kod var.`)), dugme('Yeni kod al', kodYenile, 'kucuk cizgi')))),
    h('section', { class: 'bolum' }, h('div', { class: 'bolum-ust' }, h('h2', null, 'Açık oturumlar'), g.oturumlar.length > 1 && dugme('Ötekilerin hepsini kapat', async () => { const { kapanan } = await iste('POST oturum/kapat', { hepsi: true }); haber(`${kapanan} oturum kapatıldı`); yenile(); }, 'kucuk cizgi')), h('ul', { class: 'islemler' }, g.oturumlar.map((o) => h('li', null, h('div', null, h('b', null, o.aygit, o.bu && ' (bu cihaz)'), h('span', null, [o.yer, `son kullanım ${zaman(o.gorulme)}`, o.uzun && '30 gün açık'].filter(Boolean).join(', '))), !o.bu && dugme('Kapat', async () => { await iste('POST oturum/kapat', { ozet: o.ozet }); haber('Oturum kapatıldı'); yenile(); }, 'kucuk cizgi'))))),
    sahip && h('section', { class: 'bolum' }, h('div', { class: 'bolum-ust' }, h('h2', null, 'Kişiler'), h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: davetEt }, ikon('arti', 18), 'Kişi ekle')), h('ul', { class: 'islemler' },
      g.hesaplar.map((k) => h('li', null, h('div', null, h('b', null, k.ad, k.no === c.hesap.no && ' (siz)'), h('span', null, [k.kullanici, k.rol === 'sahip' ? 'sahip' : 'yazar', k.acik ? (k.son_giris ? `son giriş ${zaman(k.son_giris)}` : 'henüz girmedi') : 'kapalı'].join(', '))), k.no !== c.hesap.no && h('div', { class: 'dugmeler' },
        dugme('Şifre sıfırlama bağlantısı', async () => baglantiGoster(await iste('POST davet', { hesap: k.no }), 'Sıfırlama bağlantısı hazır'), 'kucuk cizgi'),
        dugme(k.rol === 'sahip' ? 'Yazar yap' : 'Sahip yap', async () => { if (await sor(k.rol === 'sahip' ? `${k.ad} yazar yapılsın mı?` : `${k.ad} sahip yapılsın mı?`, k.rol === 'sahip' ? 'Hesapları ve ayarları yönetemez, içerik eklemeye devam eder.' : 'Hesapları, ayarları ve yedeği de yönetebilir.', 'Değiştir')) { await iste('POST hesap', { no: k.no, rol: k.rol === 'sahip' ? 'yazar' : 'sahip' }); yenile(); } }, 'kucuk cizgi'),
        dugme(k.acik ? 'Hesabı kapat' : 'Hesabı aç', async () => { if (!k.acik || (await sor(`${k.ad} artık giremesin mi?`, 'Açık oturumları da kapanır. Yazdıkları durur; hesabı sonra yeniden açabilirsiniz.', 'Hesabı kapat', { tehlike: true }))) { await iste('POST hesap', { no: k.no, acik: !k.acik }); yenile(); } }, 'kucuk cizgi')))),
      g.davetler.map((d) => h('li', null, h('div', null, h('b', null, d.ad), h('span', null, `${d.tur === 'sifirla' ? 'Sıfırlama bağlantısı' : 'Davet'} bekliyor, ${gunSaat(d.biter)} biter`)), dugme('İptal et', async () => { await iste('POST davet/sil', { ozet: d.ozet }); haber('Bağlantı iptal edildi'); yenile(); }, 'kucuk cizgi'))))),
    h('section', { class: 'bolum' }, h('h2', null, 'Son olaylar'), h('p', { class: 'ipucu' }, 'Tanımadığınız bir giriş görürseniz şifrenizi hemen değiştirin.'), h('ul', { class: 'olaylar' }, g.kayit.map((k) => h('li', SUPHELI.has(k.olay) ? { 'data-dikkat': true } : null, h('time', null, zaman(k.zaman)), h('div', null, h('b', null, OLAY[k.olay] || k.olay), h('span', null, [k.ayrinti, k.ad, k.aygit, k.yer].filter(Boolean).join(', '))))))),
  ] };
}
const gunSaat = (ms) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(ms);

/* ---------- yedek ---------- */
export const yedek = () => ({ baslik: 'Yedek', govde: [
  bas('Yedek', 'Sitedeki bütün içerik tek dosyada.'),
  h('section', { class: 'bolum' }, h('p', null, 'Dosyada yazılar, haberler, sözlük, özgeçmiş, sayfa metinleri, mesajlar ve yorumlar bulunur. Şifreler ve oturumlar yedeğe girmez. Resim ve dosyaların kendisi değil, adresleri yazılıdır.'), h('p', null, 'Dosyada mesaj yazanların e-posta adresleri de olduğu için onu kimseyle paylaşmayın.'),
    h('div', { class: 'dugmeler' }, dugme('Yedeği indir', async () => { const r = await iste('POST yedek', undefined, { ham: true }); indir(await r.blob(), `emreipekci-yedek-${bugun()}.json`); haber('Yedek indirildi'); }, 'petrol'))),
  h('section', { class: 'bolum' }, h('h2', null, 'Kendiliğinden alınan yedek'), h('p', null, 'Veri tabanı Cloudflare’de de saklanır ve son yedi gün içindeki herhangi bir ana geri döndürülebilir. Yayınladığınız her yazının ve kaydettiğiniz her bölümün son 25 sürümü de panelde durur.')),
] });
