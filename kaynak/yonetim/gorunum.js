// Görünüm bölümü: yazı tipleri, renkler, boylar. Yanında sitenin kendisi durur; her seçim orada anında görünür, Kaydet'e basılınca yayına girer.
import { h, ikon, haber, mesgul } from './arac.js';
import { belgeSayfasi } from './bolumler.js';
import { OZGUN, SINIR, gorunumTam, gorunumKisa, gorunumCss, gorunumZirh, renkTakimi, araTam, markaTam, okunur, karsitlik, ustYazi } from '../gorunum.mjs';
import { YAZILAR, TURLER, YEDEK } from '../veri/yazitipleri.mjs';
import { HAZIR } from '../veri/gorunumler.mjs';
import { KUTULAR } from '../veri/renk.mjs';
import { KONULAR } from '../veri/konu.mjs';

const kopya = (x) => JSON.parse(JSON.stringify(x)), ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SAYFALAR = [['/', 'Ana sayfa'], ['/yazi/', 'Bir yazı'], ['/yazilar/', 'Yazılar'], ['/araclar/', 'Araçlar'], ['/incoterms/', 'Incoterms'], ['/sozluk/', 'Sözlük'], ['/hakkimda/', 'Hakkımda'], ['/soru-sor/', 'Soru sor'], ['/haberler/', 'Haberler']];
const ALANLAR = { petrol: ['Arama bölümü ve koyu düğmeler', '#0b3f47'], kirmizi: ['Öne çıkan düğme ve Incoterms kartı', '#cf3a21'], sari: ['Öğrenci bölümü ve sarı düğmeler', '#efb32a'], alt: ['Sayfanın altındaki bant', '#072d34'] };

/** Önizlemede dokunulan yerin hangi ayara ait olduğu. En içteki eşleşme geçerlidir. [grup, seçici, ad, o gruptaki satır] */
const YERLER = [
  ['marka', '.marka, .alt-ad', 'Site adı'], ['marka', '.menu, .ara-dugme, .menu-dugme', 'Menü', 'menu'], ['dugme', '.dugme, .takip-oynat', 'Düğme'],
  ['bag', 'main :is(p, dd, .icerik, .yazi-kunye, .hak-profil) a:not(.dugme)', 'Bağlantı'], ['baslik', 'h1, h2', 'Başlık'], ['ara', 'h3, h4, .tz-ad, .saha-etiket b, .yazi-komsu b, .yorumlar summary, .sz-liste dt, .oteki b', 'Küçük başlık'],
  ['konu', '.konular a, .yz-konular button[data-konu]:not([data-konu=""]), .istif a', 'Konu renkleri'], ['kutu', '.kutu', 'Sayfa başlığı kutusu'], ['alan', '.merak, .tz-ucret, .cekmece', ALANLAR.petrol[0], 'petrol'], ['alan', '.tz-inco', ALANLAR.kirmizi[0], 'kirmizi'], ['alan', '.ogrenci, .tz-no, .hak-sem', ALANLAR.sari[0], 'sari'], ['alan', '.alt', ALANLAR.alt[0], 'alt'],
  ['metin', 'p, li, dd, td, th, time, label, blockquote', 'Metin'], ['zemin', '.saha-bolum, .hak-yol, .tz-yukle, .oteki', 'Tonlu alan', 'ton'], ['zemin', '.ust', 'Üst bant', 'ust'], ['zemin', 'body', 'Sayfa zemini', 'zemin'],
];

/** Yazı tiplerinin adını kendi harfleriyle göstermek için küçük örnek dosyalar; liste açılınca iner */
const ornekler = new Map();
const ornekAile = (k) => { if (!ornekler.has(k)) { const y = new FontFace(`ornek-${k}`, `url(/varlik/yazi/${YAZILAR[k].ornek})`); document.fonts.add(y); y.load().catch(() => {}); ornekler.set(k, y); } return `ornek-${k}, ${YEDEK[YAZILAR[k].tur]}`; };

export async function gorunum() {
  let kapat = () => {};
  const s = await belgeSayfasi({
    ad: 'gorunum', baslik: 'Görünüm', giris: 'Önizleme sitenizin kendisidir. Değiştirmek istediğiniz yere dokunun ya da listeden seçin. Siz kaydedene kadar ziyaretçiler bir değişiklik görmez.',
    kur: (d, degisti) => { const e = ekran(d, degisti); kapat = e.kapat; return e; },
  });
  return { ...s, sinif: 'genis-sayfa gorunum-sayfa', kapat: () => kapat() };
}

function ekran(d, degisti) {
  let g = gorunumTam(d), mod = g.mod === 'koyu' ? 1 : g.mod === 'acik' ? 0 : matchMedia('(prefers-color-scheme: dark)').matches ? 1 : 0, dar = matchMedia('(max-width: 62rem)').matches; // dar: telefon önizlemesi; telefondan girilince öyle açılır
  const T = []; // ekrandaki denetimleri ayarlara uyduran işlevler
  const geri = [], ileri = []; let sonAn = 0, sonAd = '', kayitli = gorunumKisa(g); // kayitli: sunucudaki hâli

  /* ---------- değişiklik ---------- */
  /** Aynı kaydırıcının peş peşe hareketleri tek adım sayılır */
  function degis(ad, f) {
    const once = JSON.stringify(g); f(g); g = gorunumTam(g); if (JSON.stringify(g) === once) return tazele();
    if (ad !== sonAd || Date.now() - sonAn > 900) { geri.push(once); if (geri.length > 80) geri.shift(); } sonAn = Date.now(); sonAd = ad; ileri.length = 0;
    degisti(!ayni(gorunumKisa(g), kayitli)); tazele();
  }
  const adim = (a, b) => { if (!a.length) return; b.push(JSON.stringify(g)); g = gorunumTam(JSON.parse(a.pop())); sonAd = ''; degisti(!ayni(gorunumKisa(g), kayitli)); tazele(); };
  function tazele() { if (g.mod !== 'oto') mod = g.mod === 'koyu' ? 1 : 0; for (const f of T) f(); boya(); }

  /* ---------- denetimler ---------- */
  const satir = (ad, ...ic) => h('div', { class: 'gr-satir' }, h('span', { class: 'gr-ad' }, ad), ic);
  const sifirla = (ad, f) => h('button', { type: 'button', class: 'simge gr-sifirla', 'aria-label': `${ad}: özgün hâline döndür`, title: 'Özgün hâline döndür', onclick: f }, ikon('ozgun', 18));
  /** al(): ayardaki değer, son(): sitede geçerli olan, ver(x) */
  function kaydirici(ad, { al, son = al, ver, sinir, adim: a = 1, goster, ozgun, gizle }) {
    const o = h('output', { class: 'gr-deger' }), i = h('input', { type: 'range', step: a, 'aria-label': ad, oninput: () => degis(ad, () => ver(+i.value)) }), z = sifirla(ad, () => degis(`${ad}-ozgun`, () => ver(ozgun)));
    const e = h('div', { class: 'gr-satir gr-kaydir' }, h('span', { class: 'gr-ad' }, ad), o, z, i);
    T.push(() => { if (gizle) { e.hidden = gizle(); if (e.hidden) return; } const [x, y] = typeof sinir === 'function' ? sinir() : sinir; i.min = x; i.max = y; const v = son(); i.value = v; o.textContent = goster(v); i.setAttribute('aria-valuetext', goster(v)); z.style.setProperty('visibility', al() === ozgun ? 'hidden' : 'visible'); });
    return e;
  }
  /** Yan yana düğmeler. L: [değer, ad][] */
  function secenek(ad, L, al, ver) {
    const D = L.map(([v, m]) => h('button', { type: 'button', onclick: () => degis(ad, () => ver(v)) }, m)); T.push(() => D.forEach((b, i) => b.setAttribute('aria-pressed', String(al() === L[i][0]))));
    return satir(ad, h('div', { class: 'gr-secenek', role: 'group', 'aria-label': ad }, D));
  }
  /** Açılıp kapanan biçimler: eğik, büyük harf */
  function bicimler(L) {
    const D = L.map(([m, al, ver, sinif]) => { const b = h('button', { type: 'button', class: sinif || '', onclick: () => degis(m, () => ver(!al())) }, m); T.push(() => b.setAttribute('aria-pressed', String(!!al()))); return b; });
    return satir('Biçim', h('div', { class: 'gr-secenek', role: 'group', 'aria-label': 'Biçim' }, D));
  }
  /**
   * Renk satırı. al(): seçilen renk ya da '', son(): sitede geçerli renk, zemin(): okunurluğun ölçüleceği zemin (yazı renklerinde)
   */
  function renk(ad, { al, son, ver, zemin, kendi = '', id }) {
    const r = h('input', { type: 'color', 'aria-label': ad, list: 'gr-renkler', oninput: () => degis(ad, () => ver(r.value)) });
    const m = h('input', { type: 'text', class: 'gr-kod', maxlength: 7, spellcheck: 'false', autocapitalize: 'none', autocomplete: 'off', 'aria-label': `${ad}, renk kodu`, oninput: (e) => { const x = m.value.trim().toLowerCase(), t = x.startsWith('#') ? x : `#${x}`; const v = /^#[0-9a-f]{3}$/.test(t) ? `#${[...t.slice(1)].map((c) => c + c).join('')}` : t; e.stopPropagation(); if (/^#[0-9a-f]{6}$/.test(v)) degis(ad, () => ver(v)); }, onblur: () => tazele() });
    const z = sifirla(ad, () => degis(`${ad}-ozgun`, () => ver(''))), n = h('p', { class: 'gr-not' });
    const e = h('div', { class: 'gr-satir gr-renk', ...(id ? { 'data-yer': id } : {}) }, h('span', { class: 'gr-ad' }, ad), h('span', { class: 'gr-kutucuk' }, r), m, z, n);
    T.push(() => {
      const v = al(), s = son(); r.value = s; if (document.activeElement !== m) m.value = s; e.toggleAttribute('data-kendi', !v); z.style.setProperty('visibility', v ? 'visible' : 'hidden');
      const k = zemin && v ? karsitlik(s, zemin()) : 21; n.replaceChildren(...(k < 4.5 ? [k < 3 ? 'Bu zeminde okunmaz. ' : 'Bu zeminde zor okunur. ', h('button', { type: 'button', class: 'bag', onclick: () => degis(`${ad}-okunur`, () => ver(okunur(s, zemin(), 4.6))) }, 'Okunur yap')] : v ? [] : [typeof kendi === 'function' ? kendi() : kendi])); n.toggleAttribute('data-uyari', k < 4.5);
    });
    return e;
  }
  /** Yazı tipi listesi. bos: boş bırakılınca uyulacak yazının adı */
  function yaziSec(ad, { al, son = al, ver, bos }) {
    const kim = `yt${Math.random().toString(36).slice(2, 8)}`, liste = h('div', { class: 'gr-yazilar', role: 'radiogroup', 'aria-label': ad, hidden: true }), b = h('b'), k = h('small'), d2 = h('button', { type: 'button', class: 'gr-yazi-dugme', 'aria-expanded': 'false', onclick: () => ac(liste.hidden) }, h('span', null, b, k), ikon('acilir', 20));
    const ortala = () => { const l = liste.querySelector(':checked')?.closest('label'); if (l) liste.scrollTop = l.offsetTop - 50; };
    function ac(x) {
      liste.hidden = !x; d2.setAttribute('aria-expanded', String(x)); if (!x) return; if (liste.childElementCount) { ortala(); return; }
      const sec = (v, ...ic) => h('label', null, h('input', { type: 'radio', name: kim, value: v, checked: al() === v, onchange: () => degis(ad, () => ver(v)) }), ...ic);
      if (bos) liste.append(sec('', h('span', { class: 'gr-ayni' }, bos)));
      for (const [t, tur] of TURLER) liste.append(h('p', { class: 'gr-tur' }, tur), ...Object.entries(YAZILAR).filter(([, y]) => y.tur === t).map(([a, y]) => sec(a, h('span', { class: 'gr-ornek', stil: { 'font-family': ornekAile(a) } }, 'Lojistik ve tedarik zinciri'), h('small', null, h('b', null, y.ad), ` ${y.not}`))));
      ortala();
    }
    T.push(() => { const s = son(); b.textContent = YAZILAR[s].ad; b.style.setProperty('font-family', ornekAile(s)); k.textContent = bos && !al() ? bos : YAZILAR[s].not; for (const i of liste.querySelectorAll('input')) i.checked = i.value === al(); });
    return h('div', { class: 'gr-satir gr-yazi' }, h('span', { class: 'gr-ad' }, ad), d2, liste);
  }
  const yuzde = (x) => `%${x}`, aralikYaz = (x) => (x === 0 ? 'Yok' : `${x > 0 ? '+' : '−'}${Math.abs(x)}`), KALIN = [[350, 'İnce'], [450, 'Normal'], [550, 'Orta'], [650, 'Yarı kalın'], [770, 'Kalın'], [860, 'Çok kalın'], [999, 'En kalın']];
  const kalinYaz = (x) => KALIN.find(([n]) => x < n)[1];
  const dosyali = (k) => YAZILAR[k].yuz.some((x) => typeof x[1] === 'number');
  /** Yazı tipinin elverdiği kalınlıklar; ayrı dosyalı yazılarda yalnız eldekiler */
  const kalinlik = (ad, G, son, ozgun) => kaydirici(ad, { al: () => G().kalin, son: () => { const [a, b] = YAZILAR[son().yazi].k; return Math.min(b, Math.max(a, son().kalin || ozgun(son().yazi))); }, ver: (v) => { G().kalin = v; }, sinir: () => YAZILAR[son().yazi].k, adim: 10, goster: kalinYaz, ozgun: 0, gizle: () => dosyali(son().yazi) && YAZILAR[son().yazi].yuz.filter((x) => !x[2]).length < 2 });
  const genislik = (G, son, ozgun) => kaydirici('Genişlik', { al: () => G().en, son: () => { const y = YAZILAR[son().yazi]; return y.g ? Math.min(y.g[1], Math.max(y.g[0], son().en || ozgun)) : 100; }, ver: (v) => { G().en = v; }, sinir: () => YAZILAR[son().yazi].g || [50, 150], goster: yuzde, ozgun: 0, gizle: () => !YAZILAR[son().yazi].g });
  const aralik = (G, son = G, oz = 0) => kaydirici('Harf aralığı', { al: () => G().aralik, son: () => son().aralik ?? oz, ver: (v) => { G().aralik = v; }, sinir: SINIR.aralik, goster: aralikYaz, ozgun: null });

  /** Açık ve koyu görünümde ayrı seçilebilen renk */
  const cift = (ad, k, { zemin, son, kendi, id } = {}) => renk(ad, {
    al: () => g.renk[k][mod], ver: (v) => { g.renk[k][mod] = v; }, id, zemin,
    son: () => son(renkTakimi(g, mod).degisken), kendi: () => (mod && g.renk[k][0] && k !== 'zemin' && k !== 'ton' ? 'açık görünümdekinden türetildi' : kendi || ''),
  });
  const takim = () => renkTakimi(g, mod);
  const hangi = () => { const p = h('p', { class: 'gr-hangi' }); T.push(() => { p.textContent = g.mod !== 'oto' ? '' : mod ? 'Koyu görünümün renkleri. Seçmediğiniz renk açık görünümdekinden kendiliğinden türetilir.' : 'Açık görünümün renkleri. Koyu görünüm bunlardan türetilir; ayrı seçmek için önizlemeyi Koyu yapın.'; p.hidden = g.mod !== 'oto'; }); return p; };

  /* ---------- gruplar ---------- */
  const G = {};
  /** yol: gruptaki ayarların kayıttaki yeri; hepsi özgünse gruptaki "döndür" düğmesi gizlenir */
  function grup(id, ad, yol, ...ic) {
    const nokta = h('i', { class: 'gr-nokta', title: 'Değiştirildi' }), don = yol.length > 0 && h('button', { type: 'button', class: 'dugme kucuk cizgi', onclick: () => degis(`${id}-ozgun`, () => { for (const y of yol) { const [a, b] = y.split('.'); if (b) g[a][b] = kopya(OZGUN[a][b]); else g[a] = kopya(OZGUN[a]); } }) }, 'Bu bölümü özgün hâline döndür');
    const e = h('details', { class: 'gr-grup', name: 'gr' }, h('summary', null, h('span', null, ad), nokta), h('div', { class: 'gr-ic' }, ic, don)); G[id] = e;
    T.push(() => { const x = yol.some((y) => { const [a, b] = y.split('.'); return !ayni(b ? g[a][b] : g[a], b ? OZGUN[a][b] : OZGUN[a]); }); nokta.hidden = !x; if (don) don.hidden = !x; });
    return e;
  }

  const hazirlar = h('div', { class: 'gr-hazir' }, HAZIR.map((x) => {
    const t = gorunumTam(x.g), m = t.mod === 'koyu' ? 1 : 0, R = renkTakimi(t, m).degisken, A = (k) => t.alan[k][0] || ALANLAR[k][1], kutu = t.kutu.yazilar || KUTULAR.yazilar[1];
    const b = h('button', { type: 'button', onclick: () => degis('hazir', () => { g = gorunumTam(x.g); }) },
      h('span', { class: 'gr-hz', stil: { '--z': R.zemin, '--t': R.saha, '--k': kutu, '--ky': ustYazi(kutu), '--a': A('petrol'), '--b': A('kirmizi'), '--c': A('sari') } }, h('span', { class: 'gr-hz-kutu' }, h('b', { stil: { 'font-family': ornekAile(t.baslik.yazi), ...(t.baslik.buyuk ? { 'text-transform': 'uppercase' } : {}) } }, x.ad)), h('span', { class: 'gr-hz-renk' }, h('i'), h('i'), h('i'), h('i'))),
      h('span', { class: 'gr-hz-not' }, h('b', null, x.ad), h('small', null, x.not)));
    T.push(() => b.setAttribute('aria-pressed', String(ayni(gorunumKisa(g), gorunumKisa(x.g))))); return b;
  }));
  const b = () => g.baslik, a = () => g.ara, at = () => araTam(g), r = () => g.marka, rt = () => markaTam(g), n = () => g.menu, t = () => g.metin, du = () => g.dugme;
  const enIyi = (y) => (y === 'anybody' ? 820 : YAZILAR[y].b);
  const gruplar = [
    grup('hazir', 'Hazır görünümler', [], h('p', { class: 'ipucu' }, 'Birini seçip beğenmediğiniz yerini aşağıdan değiştirebilirsiniz.'), hazirlar),
    grup('baslik', 'Başlıklar', ['baslik', 'renk.baslik'],
      yaziSec('Yazı tipi', { al: () => b().yazi, ver: (v) => { b().yazi = v; b().kalin = 0; b().en = 0; } }),
      cift('Renk', 'baslik', { son: (x) => x.bc || x.yazi, zemin: () => takim().zemin, kendi: 'metinle aynı' }), hangi(),
      kaydirici('Boyut', { al: () => b().boy, ver: (v) => { b().boy = v; }, sinir: SINIR['baslik.boy'], goster: yuzde, ozgun: 100 }),
      kalinlik('Kalınlık', b, b, enIyi), genislik(b, b, 112), aralik(b, b, -1),
      bicimler([['Eğik', () => b().egik, (v) => { b().egik = v; }, 'gr-egik'], ['BÜYÜK HARF', () => b().buyuk, (v) => { b().buyuk = v; }]])),
    grup('ara', 'Küçük başlıklar', ['ara', 'renk.ara'], h('p', { class: 'ipucu' }, 'Kart ve liste başlıkları, sözlük terimleri. Değiştirmediğiniz her ayarda büyük başlıklara uyar.'),
      yaziSec('Yazı tipi', { al: () => a().yazi, son: () => at().yazi, ver: (v) => { a().yazi = v; a().kalin = 0; a().en = 0; }, bos: 'Başlıklarla aynı' }),
      cift('Renk', 'ara', { son: (x) => x.ac || x.yazi, zemin: () => takim().zemin, kendi: 'başlıklarla aynı' }), hangi(),
      kaydirici('Boyut', { al: () => a().boy, son: () => at().boy, ver: (v) => { a().boy = v; }, sinir: SINIR['ara.boy'], goster: yuzde, ozgun: 0 }),
      kalinlik('Kalınlık', a, at, enIyi), genislik(a, at, 106), aralik(a, at, -1),
      bicimler([['Eğik', () => at().egik, (v) => { a().egik = v; }, 'gr-egik'], ['BÜYÜK HARF', () => at().buyuk, (v) => { a().buyuk = v; }]])),
    grup('metin', 'Metin', ['metin', 'renk.yazi', 'renk.ikinci'],
      yaziSec('Yazı tipi', { al: () => t().yazi, ver: (v) => { t().yazi = v; t().kalin = 0; } }),
      cift('Renk', 'yazi', { son: (x) => x.yazi, zemin: () => takim().zemin }), cift('Tarih ve notların rengi', 'ikinci', { son: (x) => x.ikinci, zemin: () => takim().zemin }), hangi(),
      kaydirici('Yazı sayfalarında boyut', { al: () => t().boy, ver: (v) => { t().boy = v; }, sinir: SINIR['metin.boy'], goster: yuzde, ozgun: 100 }),
      kaydirici('Satır aralığı', { al: () => t().satir, ver: (v) => { t().satir = v; }, sinir: SINIR['metin.satir'], goster: yuzde, ozgun: 100 }),
      kaydirici('Kalınlık', { al: () => t().kalin, son: () => Math.max(YAZILAR[t().yazi].k[0], t().kalin || 400), ver: (v) => { t().kalin = v; }, sinir: () => [YAZILAR[t().yazi].k[0], Math.min(600, YAZILAR[t().yazi].k[1])], adim: 10, goster: kalinYaz, ozgun: 0, gizle: () => dosyali(t().yazi) }), aralik(t),
      secenek('Hizalama', [['sol', 'Sola'], ['iki', 'İki yana']], () => t().hiza, (v) => { t().hiza = v; })),
    grup('bag', 'Bağlantılar', ['bag', 'renk.bag'],
      cift('Renk', 'bag', { son: (x) => x.lc || x.yazi, zemin: () => takim().zemin, kendi: 'metinle aynı' }), hangi(),
      secenek('Altı çizili', [[true, 'Her zaman'], [false, 'Üstüne gelince']], () => g.bag.cizgi, (v) => { g.bag.cizgi = v; }),
      kaydirici('Yazı içinde kalınlık', { al: () => g.bag.kalin, son: () => g.bag.kalin || 600, ver: (v) => { g.bag.kalin = v; }, sinir: [400, 800], adim: 10, goster: kalinYaz, ozgun: 0 })),
    grup('marka', 'Site adı ve menü', ['marka', 'menu', 'renk.marka', 'renk.menu'], h('h2', null, 'Site adı'),
      yaziSec('Yazı tipi', { al: () => r().yazi, son: () => rt().yazi, ver: (v) => { r().yazi = v; r().kalin = 0; r().en = 0; }, bos: 'Başlıklarla aynı' }),
      cift('Renk', 'marka', { son: (x) => x.rc || x['ust-y'] || x.yazi, zemin: () => takim().ust, kendi: 'kendiliğinden' }),
      kaydirici('Boyut', { al: () => r().boy, ver: (v) => { r().boy = v; }, sinir: SINIR['marka.boy'], goster: yuzde, ozgun: 100 }), kalinlik('Kalınlık', r, rt, enIyi), genislik(r, rt, 128), aralik(r),
      bicimler([['Eğik', () => r().egik, (v) => { r().egik = v; }, 'gr-egik'], ['BÜYÜK HARF', () => r().buyuk, (v) => { r().buyuk = v; }]]),
      h('h2', { 'data-yer': 'menu' }, 'Menü'),
      yaziSec('Yazı tipi', { al: () => n().yazi, son: () => n().yazi || t().yazi, ver: (v) => { n().yazi = v; n().kalin = 0; }, bos: 'Metinle aynı' }),
      cift('Renk', 'menu', { son: (x) => x.nc || x['ust-y'] || x.yazi, zemin: () => takim().ust, kendi: 'kendiliğinden' }),
      kaydirici('Boyut', { al: () => n().boy, ver: (v) => { n().boy = v; }, sinir: SINIR['menu.boy'], goster: yuzde, ozgun: 100 }), kalinlik('Kalınlık', n, () => ({ ...n(), yazi: n().yazi || t().yazi }), () => 650), aralik(n),
      bicimler([['Eğik', () => n().egik, (v) => { n().egik = v; }, 'gr-egik'], ['BÜYÜK HARF', () => n().buyuk, (v) => { n().buyuk = v; }]])),
    grup('dugme', 'Düğmeler', ['dugme'],
      yaziSec('Yazı tipi', { al: () => du().yazi, son: () => du().yazi || t().yazi, ver: (v) => { du().yazi = v; du().kalin = 0; }, bos: 'Metinle aynı' }),
      kalinlik('Kalınlık', du, () => ({ ...du(), yazi: du().yazi || t().yazi }), () => 700), aralik(du),
      kaydirici('Köşe yuvarlaklığı', { al: () => du().kose, son: () => du().kose ?? g.kose, ver: (v) => { du().kose = v; }, sinir: SINIR['dugme.kose'], goster: (x) => (x ? `${x} px` : 'Köşeli'), ozgun: null }),
      bicimler([['Eğik', () => du().egik, (v) => { du().egik = v; }, 'gr-egik'], ['BÜYÜK HARF', () => du().buyuk, (v) => { du().buyuk = v; }]]), h('p', { class: 'ipucu' }, 'Düğmelerin renkleri “Renkli bölümler” başlığında.')),
    grup('zemin', 'Sayfa zemini', ['renk.zemin', 'renk.ton', 'renk.ust'],
      cift('Sayfanın zemini', 'zemin', { son: (x) => x.zemin, id: 'zemin' }), cift('Tonlu alanlar', 'ton', { son: (x) => x.saha, id: 'ton', kendi: 'kendiliğinden' }), cift('Üst bant', 'ust', { son: (x) => x['ust-z'] || x.zemin, id: 'ust', kendi: 'sayfa zemini' }), hangi()),
    grup('alan', 'Renkli bölümler', ['alan'], Object.entries(ALANLAR).map(([k, [ad, oz]]) => h('div', { class: 'gr-ikili', 'data-yer': k }, h('h2', null, ad),
      renk('Zemin', { al: () => g.alan[k][0], son: () => g.alan[k][0] || oz, ver: (v) => { g.alan[k][0] = v; } }),
      renk('Yazı', { al: () => g.alan[k][1], son: () => g.alan[k][1] || (g.alan[k][0] ? ustYazi(g.alan[k][0]) : k === 'sari' ? '#10242b' : '#ffffff'), ver: (v) => { g.alan[k][1] = v; }, zemin: () => g.alan[k][0] || oz, kendi: 'kendiliğinden' })))),
    grup('kutu', 'Sayfa başlığı kutuları', ['kutu'], h('p', { class: 'ipucu' }, 'Sayfaların adını taşıyan konteynerler. Yazı sayfalarındaki kutunun rengi yazının konusundan gelir.'),
      renk('Kutulardaki yazı', { al: () => g.kutu.yazi, son: () => g.kutu.yazi || '#fffdf6', ver: (v) => { g.kutu.yazi = v; }, kendi: 'kendiliğinden' }),
      Object.entries(KUTULAR).map(([k, [ad, oz]]) => renk(ad, { al: () => g.kutu[k], son: () => g.kutu[k] || oz, ver: (v) => { g.kutu[k] = v; } }))),
    grup('konu', 'Konu renkleri', ['konu'], h('p', { class: 'ipucu' }, 'Yazıların kutuları, konu düğmeleri ve sözlükteki şeritler bu renkleri kullanır.'), Object.entries(KONULAR).map(([k, [ad, , oz]]) => renk(ad, { al: () => g.konu[k], son: () => g.konu[k] || oz, ver: (v) => { g.konu[k] = v; } }))),
    grup('genel', 'Genel', ['mod', 'boy', 'kose'],
      secenek('Açık ve koyu', [['oto', 'Aygıta uyar'], ['acik', 'Hep açık'], ['koyu', 'Hep koyu']], () => g.mod, (v) => { g.mod = v; }),
      kaydirici('Bütün yazıların boyu', { al: () => g.boy, ver: (v) => { g.boy = v; }, sinir: SINIR.boy, goster: yuzde, ozgun: 100 }),
      kaydirici('Köşe yuvarlaklığı', { al: () => g.kose, ver: (v) => { g.kose = v; }, sinir: SINIR.kose, goster: (x) => (x ? `${x} px` : 'Köşeli'), ozgun: 3 })),
  ];
  G.hazir.open = true;
  // önizlemede dokunulan yerin ayarları
  function goster(id, yer) {
    const e = G[id]; for (const x of Object.values(G)) x.open = x === e; const y = yer && e.querySelector(`[data-yer="${yer}"]`); (y || e).scrollIntoView({ block: 'start' });
    const p = y || e.querySelector('summary'); p.classList.remove('gr-parla'); void p.offsetWidth; p.classList.add('gr-parla');
  }

  /* ---------- önizleme ---------- */
  const cerceve = h('iframe', { class: 'gr-site', title: 'Sitenin önizlemesi', src: `/yonetim/bak${dar ? '/yazi/' : '/'}` }), cizgi = h('div', { class: 'gr-secili', hidden: true }, h('span')), yer = h('div', { class: 'gr-yer', ...(dar ? { 'data-dar': true } : {}) }, cerceve, cizgi); let k = 1;
  const belge = () => { try { const x = cerceve.contentDocument; return x?.documentElement?.hasAttribute('data-bak') ? x : null; } catch { return null; } };
  let sira = 0;
  /** Ayarları önizlemeye uygular; aynı kare içinde birkaç değişiklik olsa da bir kez boyar */
  function boya() {
    cancelAnimationFrame(sira); sira = requestAnimationFrame(() => {
      const x = belge(), s = x?.getElementById('gorunum'); if (!s) return; const css = gorunumCss(g, { zorla: mod }); if (s.textContent === css) return; s.textContent = css;
      cerceve.contentWindow.dispatchEvent(new cerceve.contentWindow.Event('gorunum')); cizgi.hidden = true; if (x.documentElement.classList.contains('sam')) suzgecler(x);
    });
  }
  /** Samsung İnternet'te renkli yüzeyler rengini SVG süzgecinden alır (veri/zirh.mjs): süzgeçler de yenilenir */
  function suzgecler(x) {
    const Z = Object.fromEntries(gorunumZirh(g).split(' ').filter(Boolean).map((s) => { const [ad, p, q] = s.split(':'); return [ad, [p, q || p]]; })), renk3 = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
    for (const f of x.querySelectorAll('filter')) { const F = [...f.querySelectorAll('feFuncR, feFuncG, feFuncB')]; f._oz ??= F.map((y) => [y.getAttribute('slope'), y.getAttribute('intercept')]); const z = Z[f.id]; F.forEach((y, i) => { const [s, o] = z ? [renk3(z[1])[i] - renk3(z[0])[i], renk3(z[0])[i]] : f._oz[i]; y.setAttribute('slope', s); y.setAttribute('intercept', o); }); }
  }
  const boyutla = () => { const W = yer.clientWidth; if (!W) return; yer.style.setProperty('max-height', dar ? 'none' : `${Math.round(W / 1.1)}px`); /* pencere yatay kalsın: ana sayfa dik pencerede telefon düzenine geçer */ const H = yer.clientHeight, en = dar ? 390 : 1280; k = Math.min(1, W / en); const S = cerceve.style; S.setProperty('width', `${en}px`); S.setProperty('height', `${H / k}px`); S.setProperty('transform', `scale(${k})`); S.setProperty('left', `${Math.max(0, (W - en * k) / 2)}px`); cizgi.hidden = true; };
  /** Dokunulan yer yazının üstünde mi? Başlığın yanındaki boşluk başlık değil, arkasındaki yüzeydir */
  const yazida = (x, e) => { const r = x.ownerDocument.createRange(); r.selectNodeContents(x); return [...r.getClientRects()].some((q) => e.clientX >= q.left - 6 && e.clientX <= q.right + 6 && e.clientY >= q.top - 4 && e.clientY <= q.bottom + 4); };
  const bul = (e) => { for (let x = e.target?.nodeType === 1 ? e.target : e.target?.parentElement; x; x = x.parentElement) { const y = YERLER.find((z) => x.matches(z[1])); if (y && (!['baslik', 'ara', 'metin'].includes(y[0]) || yazida(x, e))) return [x, y]; } return null; };
  function isaretle(x, ad) { const q = x.getBoundingClientRect(), s = cizgi.style, sol = parseFloat(cerceve.style.left) || 0, ust = Math.max(0, q.top); for (const [a, v] of [['left', sol + Math.max(0, q.left) * k], ['top', ust * k], ['width', Math.min(q.right, cerceve.clientWidth) * k - Math.max(0, q.left) * k], ['height', Math.max(0, Math.min(q.bottom, cerceve.clientHeight) - ust) * k]]) s.setProperty(a, `${v}px`); cizgi.firstChild.textContent = ad; cizgi.toggleAttribute('data-alta', ust * k < 26); cizgi.hidden = false; }
  cerceve.addEventListener('load', () => {
    const x = belge(); if (!x) return; boya();
    const dur = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
    x.addEventListener('click', (e) => { dur(e); const y = bul(e); if (!y) return; isaretle(y[0], y[1][2]); goster(y[1][0], y[1][3]); }, true);
    for (const o of ['submit', 'mousedown', 'pointerdown', 'keydown']) x.addEventListener(o, (e) => { if (o !== 'keydown' || e.key === 'Enter' || e.key === ' ' || e.key === '/') dur(e); }, true);
    x.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const y = bul(e); if (y) isaretle(y[0], y[1][2]); }, { passive: true });
    x.addEventListener('scroll', () => { cizgi.hidden = true; }, { passive: true }); x.documentElement.addEventListener('pointerleave', () => { cizgi.hidden = true; });
    const st = x.createElement('style'); st.textContent = '*{cursor:pointer!important}'; x.head.append(st);
    const m = cerceve.clientHeight < 520 && x.querySelector('.merak'); if (m) x.defaultView.scrollTo(0, m.getBoundingClientRect().top + x.defaultView.scrollY + 40); // alçak önizlemede yolculuk sahnesi sıkışır, altından başlanır
  });
  const sayfa = h('select', { 'aria-label': 'Önizlenen sayfa', 'data-gecici': true, onchange: () => { cizgi.hidden = true; cerceve.contentWindow.location.replace(`/yonetim/bak${sayfa.value}`); } }, SAYFALAR.map(([y, ad]) => h('option', { value: y, selected: dar && y === '/yazi/' }, ad)));
  const ikili = (L, al, ver) => { const D = L.map(([v, s, ad]) => h('button', { type: 'button', 'aria-label': ad, title: ad, onclick: () => { ver(v); isaretci(); } }, ikon(s, 20), h('span', null, ad))), isaretci = () => D.forEach((x, i) => x.setAttribute('aria-pressed', String(al() === L[i][0]))); T.push(isaretci); return h('div', { class: 'gr-ikili-dugme', role: 'group' }, D); };
  const gd = h('button', { type: 'button', class: 'simge', 'aria-label': 'Geri al', title: 'Geri al', onclick: () => adim(geri, ileri) }, ikon('geri', 20)), yd = h('button', { type: 'button', class: 'simge', 'aria-label': 'Yinele', title: 'Yinele', onclick: () => adim(ileri, geri) }, ikon('ileri', 20));
  const modDugme = ikili([[0, 'gunes', 'Açık'], [1, 'ay', 'Koyu']], () => mod, (v) => { mod = v; tazele(); });
  T.push(() => { gd.disabled = !geri.length; yd.disabled = !ileri.length; modDugme.hidden = g.mod !== 'oto'; });
  const ust = h('div', { class: 'gr-ust' }, sayfa, ikili([[false, 'ekran', 'Bilgisayar'], [true, 'telefon', 'Telefon']], () => dar, (v) => { dar = v; yer.toggleAttribute('data-dar', v); boyutla(); }), modDugme, h('div', { class: 'gr-geri' }, gd, yd));
  const izle = new ResizeObserver(boyutla); izle.observe(yer);
  const tus = (e) => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.target.closest?.('input[type=text], dialog')) return; const z = e.key.toLowerCase(); if (z === 'z' && !e.shiftKey) { e.preventDefault(); adim(geri, ileri); } else if (z === 'y' || (z === 'z' && e.shiftKey)) { e.preventDefault(); adim(ileri, geri); } }; document.addEventListener('keydown', tus);

  const palet = h('datalist', { id: 'gr-renkler' }, ['#0b3f47', '#14315c', '#1f63a8', '#1d4a32', '#2f7d52', '#efb32a', '#e0762f', '#cf3a21', '#7f1a3c', '#b93a78', '#2a2c5c', '#40565e', '#10242b', '#000000', '#ffffff'].map((x) => h('option', { value: x })));
  tazele();
  return {
    dugum: h('div', { class: 'gr' }, h('div', { class: 'gr-onizle' }, ust, yer), h('div', { class: 'gr-ayarlar' }, gruplar), palet),
    al: () => gorunumKisa(g),
    /** Kaydedilince, vazgeçilince ya da eski sürüm açılınca: y yeni hâl, asil: sunucudaki hâl de bu mu */
    yenile: (y, asil) => { const once = JSON.stringify(g); g = gorunumTam(y); if (asil) kayitli = gorunumKisa(g); if (JSON.stringify(g) !== once) { geri.push(once); ileri.length = 0; sonAd = ''; } tazele(); }, kapat: () => { izle.disconnect(); document.removeEventListener('keydown', tus); cancelAnimationFrame(sira); },
  };
}
