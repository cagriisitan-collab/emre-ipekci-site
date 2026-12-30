// Haber ve yazı düzenleme sayfası: kendiliğinden kaydeder, yayındaki içeriğe siz "yayınla" diyene kadar dokunmaz
import { KONULAR } from '../veri/konu.mjs';
import { kisalt } from '../adres.mjs';
import { ozetCikar, ilkGorsel } from '../govde.mjs';
import { h, ikon, iste, haber, hataGoster, mesgul, dugme, alan, pencere, sor, zaman, bugun } from './arac.js';
import { metinDuzenleyici, metinGoster, resimSec } from './metin.js';
import { belgeSec, turu } from './dosyalar.js';
import { kopyala } from './giris.js';

const BOS = (tur) => ({ no: 0, tur, durum: 'yeni', surum: 0, baslik: '', ozet: '', govde: null, gorsel: '', konu: '', tarih: bugun(), kisa: '', bekleyen: null });

export async function duzenle(c, { no, tur }) {
  let k = no ? await iste(`GET icerik/tek?no=${no}`) : BOS(tur); const haberMi = k.tur === 'haber', liste = haberMi ? '/yonetim/haberler' : '/yonetim/yazilar', ne = haberMi ? 'Haber' : 'Yazı';
  const ilk = () => ({ ...k, ...(k.bekleyen || {}) }); // ekrana gelen: varsa yayınlanmamış hâli
  let v = ilk(), kirli = false, elleAdres = !!no && !!v.kisa && !/^adsiz-/.test(v.kisa), saat, giden = null, kapandi = false;

  /* ---- alanlar ---- */
  const baslik = h('textarea', { class: 'dz-baslik', rows: 1, maxlength: 200, 'aria-label': 'Başlık', placeholder: `${ne} başlığı`, value: v.baslik, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); M.odak(); } }, oninput: () => { baslik.value = baslik.value.replace(/\n/g, ' '); boyla(); if (!elleAdres && k.durum !== 'yayin') adres.value = kisalt(baslik.value); degisti(); } });
  const boyla = () => { baslik.style.height = 'auto'; baslik.style.height = `${baslik.scrollHeight + 2}px`; };
  const M = metinDuzenleyici(v.govde, { degisti: () => { degisti(); dosyaCiz(); }, kaydet: () => kaydet().catch(hataGoster) });
  const tarihG = h('input', { type: 'date', value: v.tarih, required: true, max: '2100-01-01', oninput: () => tarihG.value && degisti() });
  const ozet = h('textarea', { rows: 3, maxlength: 400, value: v.ozet, oninput: () => degisti() });
  const adres = h('input', { type: 'text', value: v.kisa, maxlength: 200, spellcheck: 'false', autocapitalize: 'none', oninput: () => { elleAdres = true; degisti(); }, onblur: () => { adres.value = kisalt(adres.value, 200) || kisalt(baslik.value); } });
  let konu = v.konu; const konular = h('div', { class: 'konu-sec', role: 'group', 'aria-label': 'Konular' });
  const konuCiz = () => konular.replaceChildren(...Object.entries(KONULAR).map(([kod, [ad, , renk]]) => h('button', { type: 'button', 'aria-pressed': String(konu.includes(kod)), stil: { '--r': renk }, onclick: () => { if (konu.includes(kod)) konu = konu.replace(kod, ''); else if (konu.length >= 4) return haber('En çok dört konu seçebilirsiniz.', 'kotu'); else konu += kod; konuCiz(); degisti(); } }, h('i', { class: 'renk' }), ad, konu[0] === kod && h('small', null, 'kutunun rengi'))));
  let gorsel = v.gorsel; const kapak = h('div', { class: 'kapak-sec' });
  const kapakCiz = () => { if (!gorsel) olcuYaz(0, 0); kapak.replaceChildren(...[gorsel && h('img', { src: gorsel, alt: 'Kapak resmi', onload: ({ currentTarget: r }) => olcuYaz(r.naturalWidth, r.naturalHeight) }), h('div', { class: 'dugmeler' }, dugme(gorsel ? 'Değiştir' : 'Kapak resmi seç', async () => { const [r] = await resimSec(false); if (r) { gorsel = r.src; olcuYaz(r.en, r.boy); kapakCiz(); degisti(); } }, 'kucuk cizgi'), gorsel && dugme('Kaldır', () => { gorsel = ''; kapakCiz(); degisti(); }, 'kucuk cizgi'))].filter(Boolean)); };

  const dosyaL = h('ul', { class: 'dz-dosyalar' });
  const dosyaCiz = () => { const L = M.dosyalar(); dosyaL.hidden = !L.length; dosyaL.replaceChildren(...L.map((d) => h('li', null, h('button', { type: 'button', title: 'Metindeki yerine git', onclick: () => M.sec(d.yer) }, turu(d.adres), h('span', null, d.ad || 'Dosya'))))); };

  const deger = () => ({ baslik: baslik.value.trim(), ozet: ozet.value, govde: M.al(), gorsel, konu, tarih: tarihG.value || v.tarih, kisa: adres.value });
  /** Ekrandaki alanları verilen içerikle doldurur */
  const doldur = (d) => { baslik.value = d.baslik; ozet.value = d.ozet; M.koy(d.govde); gorsel = d.gorsel; konu = d.konu; tarihG.value = d.tarih; adres.value = d.kisa; konuCiz(); kapakCiz(); dosyaCiz(); boyla(); ozetYaz(); };

  /* ---- durum ---- */
  const durum = h('p', { class: 'dz-durum', role: 'status' }), yayinD = dugme('Yayınla', () => yayinla(), 'sari'), bakD = dugme('Önizle', () => onizle(), 'cizgi'), dahaD = h('button', { type: 'button', class: 'simge', 'aria-label': 'Diğer işlemler', title: 'Diğer işlemler', onclick: mesgul(() => dahasi()) }, ikon('diger'));
  const copte = () => k.durum === 'cop'; let icYer = null;
  function durumYaz(ek) {
    const farkli = kirli || !!k.bekleyen || k.durum !== 'yayin';
    durum.textContent = ek || (copte() ? 'Çöpte. Düzenlemek için geri alın.' : kirli ? 'Kaydedilecek…' : k.durum === 'yeni' ? 'Yazmaya başlayınca kendiliğinden kaydedilir.' : k.durum === 'yayin' ? (k.bekleyen ? 'Değişiklikleriniz kaydedildi, sitede henüz görünmüyor.' : 'Yayında.') : `Taslak, ${zaman(k.degisti)} kaydedildi.`);
    yayinD.textContent = farkli ? 'Yayınla' : 'Yayında'; yayinD.disabled = copte() || !farkli; yayinD.hidden = bakD.hidden = copte(); if (icYer) icYer.inert = copte();
  }
  const ozetYaz = () => { const g = M.al(); ozet.placeholder = ozetCikar(g) || 'Metnin başından kendiliğinden alınır'; kapakNot.textContent = `${haberMi ? 'Manşette, haber kartında ve paylaşınca görünür. En iyisi, en az 1200 piksel genişliğinde yatay bir fotoğraf.' : 'Yazı paylaşılınca görünür.'}${!gorsel && ilkGorsel(g) ? ' Seçmezseniz metindeki ilk resim kullanılır.' : ''}`; };
  const kapakNot = h('p', { class: 'ipucu' }), olcuNot = h('p', { class: 'ipucu', role: 'status' });
  /** Kapağın manşette nasıl duracağı seçilir seçilmez söylenir (sayfalar/_haber.mjs, bicim) */
  function olcuYaz(en, boy) {
    olcuNot.textContent = !haberMi || !en ? '' : en < 700 ? `Bu resim küçük (${en} × ${boy} piksel). Manşette büyütülmez, başlığın yanında durur.` : en / boy < 1.2 ? 'Bu resim dik ya da kare. Manşette kırpılmaz, başlığın yanında afiş gibi asılı durur.' : en < 1100 ? `Bu resim ${en} piksel genişliğinde, manşette biraz bulanık görünebilir.` : '';
  }
  function degisti() { if (kapandi || copte()) return; kirli = true; durumYaz(); clearTimeout(saat); saat = setTimeout(() => kaydet().catch((x) => { durumYaz('Kaydedilemedi.'); hataGoster(x); }), 1600); }
  function uygula(y) { const yeni = !k.no; k = y; if (yeni) c.adres(`/yonetim/icerik/${k.no}`); }

  /** Bekleyen değişikliği yollar. Yollanırken yeni değişiklik olursa ardından bir daha yollar. */
  async function kaydet() {
    clearTimeout(saat); if (giden) { await giden.catch(() => {}); if (!kirli) return; } if (!kirli) return;
    kirli = false; durumYaz('Kaydediliyor…'); const d = deger();
    giden = k.no ? iste('PUT icerik', { no: k.no, surum: k.surum, islem: 'kaydet', ...d }) : iste('POST icerik', { tur: k.tur, ...d });
    try { uygula(await giden); ozetYaz(); } catch (x) { kirli = true; if (x.ek?.cakisma) { giden = null; return cakisma(x, 'kaydet'); } if (x.ag) { clearTimeout(saat); saat = setTimeout(() => kaydet().catch(() => {}), 8000); return durumYaz('Bağlantı yok. Yazdıklarınız burada duruyor, bağlantı gelince kaydedilecek.'); } throw x; } finally { giden = null; }
    durumYaz();
  }
  /** Aynı içerik başka yerde değiştirilmiş */
  async function cakisma(x, islem) {
    const benim = await sor('Bu içerik bu arada değiştirilmiş', `${x.ek.kim || 'Başka biri'}, ${zaman(x.ek.zaman)} kaydetmiş. Başka bir sekmede ya da telefonda açık kalmış olabilir.`, 'Benim yazdığımı koru', { hayir: 'Öteki hâlini aç' });
    if (benim) { k.surum = x.ek.surum; return islem === 'yayinla' ? yayinla() : kaydet(); }
    k = await iste(`GET icerik/tek?no=${k.no}`); v = ilk(); doldur(v); clearTimeout(saat); kirli = false; durumYaz();
  }
  async function yayinla() {
    clearTimeout(saat); if (giden) await giden.catch(() => {}); if (!k.no) { kirli = true; await kaydet(); if (!k.no) return; }
    const ilkMi = k.durum !== 'yayin'; clearTimeout(saat); kirli = false; durumYaz('Yayınlanıyor…'); giden = iste('PUT icerik', { no: k.no, surum: k.surum, islem: 'yayinla', ...deger() });
    try { uygula(await giden); }
    catch (x) {
      giden = null; if (x.ek?.cakisma) { kirli = true; return cakisma(x, 'yayinla'); }
      degisti(); const g = { baslik, konu: konular.querySelector('button'), tarih: tarihG }[x.ek?.alan]; if (g) g.focus(); else if (x.ek?.alan === 'govde') M.odak(); throw x;
    } finally { giden = null; }
    if (!kirli) { adres.value = k.kisa; v = ilk(); } durumYaz();
    const yol = haberMi ? `/haber/${k.kisa}/` : `/${k.kisa}/`, p = pencere(ilkMi ? 'Yayında' : 'Değişiklikler yayında', [h('p', null, ilkMi ? `${ne} artık sitede görünüyor.` : `${ne} sitede yeni hâliyle görünüyor.`), h('div', { class: 'dugmeler' }, h('a', { class: 'dugme petrol', href: yol, target: '_blank', rel: 'noopener', onclick: () => p.kapat() }, 'Sitede aç'), dugme('Bağlantıyı kopyala', () => kopyala(location.origin + yol)), dugme('Kapat', () => p.kapat()))]);
  }
  async function onizle() { const s = window.open('about:blank', '_blank'); try { if (!k.no) kirli = true; await kaydet(); if (!k.no) throw new Error('Önizleme için önce bir şeyler yazın.'); if (s) s.location.replace(`/yonetim/onizle/${k.no}`); else location.assign(`/yonetim/onizle/${k.no}`); } catch (x) { s?.close(); throw x; } }

  /* ---- diğer işlemler ---- */
  const islem = async (ad, ileti, sonra) => { if (kirli && ad !== 'vazgec') await kaydet(); clearTimeout(saat); if (giden) await giden.catch(() => {}); try { const y = await iste('PUT icerik', { no: k.no, surum: k.surum, islem: ad, ...deger() }); kirli = false; if (!y.silindi) k = y; haber(ileti); if (sonra) return sonra(); durumYaz(); } catch (x) { if (x.ek?.cakisma) return cakisma(x, ad); throw x; } };
  async function dahasi() {
    const p = pencere('Diğer işlemler', h('ul', { class: 'islem-listesi' }, [
      k.durum === 'yayin' && ['dis', 'Sitede aç', () => window.open(haberMi ? `/haber/${k.kisa}/` : `/${k.kisa}/`, '_blank', 'noopener')],
      k.no && !copte() && ['saat', 'Eski sürümler', surumler],
      k.bekleyen && ['geri', 'Yayınlanmamış değişikliklerden vazgeç', async () => { if (await sor('Değişiklikler silinsin mi?', 'Yayındaki hâline dönülür.', 'Değişiklikleri sil', { tehlike: true })) await islem('vazgec', 'Yayındaki hâline dönüldü', () => { v = ilk(); doldur(v); durumYaz(); }); }],
      k.durum === 'yayin' && ['kutu', 'Yayından kaldır', async () => { if (await sor('Yayından kaldırılsın mı?', 'Sitede görünmez, taslak olarak burada kalır.', 'Yayından kaldır')) await islem('gericek', 'Yayından kaldırıldı, taslaklarda duruyor'); }],
      copte() && ['geri', 'Çöpten geri al', () => islem('gerial', 'Geri alındı, taslaklarda duruyor', () => c.git(`/yonetim/icerik/${k.no}`, { yerine: true }))],
      copte() ? ['cop', 'Kalıcı olarak sil', async () => { if (await sor('Kalıcı olarak silinsin mi?', 'Eski sürümleriyle birlikte silinir, geri getirilemez.', 'Sil', { tehlike: true })) await islem('sil', 'Silindi', () => c.git(liste, { yerine: true })); }]
        : k.no ? ['cop', 'Çöpe at', async () => { if (await sor(`${ne} çöpe atılsın mı?`, k.durum === 'yayin' ? 'Sitede artık görünmez. Çöpten 90 gün içinde geri alabilirsiniz.' : 'Çöpten 90 gün içinde geri alabilirsiniz.', 'Çöpe at', { tehlike: true })) await islem('cop', 'Çöpe atıldı', () => c.git(liste, { yerine: true })); }] : null,
    ].filter(Boolean).map(([s, ad, f]) => h('li', null, h('button', { type: 'button', onclick: mesgul(async () => { p.kapat(); await f(); }) }, ikon(s), ad)))));
    if (!p.d.querySelector('li')) p.d.querySelector('.islem-listesi').replaceWith(h('p', null, 'Önce bir şeyler yazın.'));
  }
  async function surumler() {
    const { liste: L } = await iste(`GET gecmis?nerede=icerik:${k.no}`); let g; const bak = h('div', { class: 'surum-bak' }), ul = h('ul', { class: 'surumler' });
    const p = pencere('Eski sürümler', L.length > 1 ? [h('p', { class: 'ipucu' }, 'Her yayınladığınızda bir sürüm saklanır.'), ul, bak] : h('p', null, 'Henüz eski sürüm yok. Yayındaki içeriği değiştirip yeniden yayınladığınızda önceki hâli burada durur.'), { sinif: 'genis', kapaninca: () => g?.kapat() });
    ul.append(...L.map((s, i) => h('li', null, h('span', null, h('b', null, i ? zaman(s.zaman) : `Şimdiki yayın, ${zaman(s.zaman)}`), s.ad ? ` ${s.ad}` : ''), i > 0 && dugme('Göster', async () => {
      const { deger: d } = await iste(`GET gecmis/tek?no=${s.no}`); g?.kapat(); g = metinGoster(d.govde);
      bak.replaceChildren(h('div', { class: 'dugmeler' }, dugme('Bu sürümü geri getir', async () => { p.kapat(); doldur(d); degisti(); haber('Eski sürüm açıldı. Sitede görünmesi için yayınlayın.'); }, 'petrol')), h('h3', null, d.baslik), g.yer); bak.scrollIntoView({ block: 'nearest' });
    }, 'kucuk cizgi'))));
  }

  konuCiz(); kapakCiz(); dosyaCiz(); ozetYaz();
  const govde = [
    h('div', { class: 'dz-ust' }, h('a', { class: 'geri', href: liste }, ikon('sol', 20), h('span', null, haberMi ? 'Haberler' : 'Yazılar')), durum, h('div', { class: 'dz-ust-dugme' }, copte() ? dugme('Çöpten geri al', () => islem('gerial', 'Geri alındı, taslaklarda duruyor', () => c.git(`/yonetim/icerik/${k.no}`, { yerine: true })), 'sari') : null, bakD, yayinD, dahaD)),
    icYer = h('div', { class: 'dz-ic' },
      h('div', { class: 'dz-ana' }, h('h1', { class: 'gizli' }, no ? `${ne} düzenle` : `${ne} ekle`), baslik, M.cubuk, M.yer),
      h('aside', { class: 'dz-yan', 'aria-label': 'Yayın bilgileri' },
        !haberMi && h('fieldset', null, h('legend', null, 'Konular'), konular),
        alan('Tarih', tarihG), h('fieldset', null, h('legend', null, 'Kapak resmi'), kapak, olcuNot, kapakNot),
        h('fieldset', null, h('legend', null, 'Dosyalar'), dosyaL, h('div', { class: 'dugmeler' }, dugme('Dosya ekle', async () => { const L = await belgeSec(); if (L.length) M.dosyaKoy(L); }, 'kucuk cizgi')), h('p', { class: 'ipucu' }, 'PDF, Word, Excel ya da PowerPoint. Metnin sonuna eklenir.', h('span', { class: 'fareli' }, ' Sürükleyerek başka yere taşıyabilirsiniz.'))),
        alan('Özet', ozet, { ipucu: haberMi ? 'Manşette, haber kartında ve haberin başında görünür. Boş bırakırsanız manşet ile kart metnin başını gösterir.' : 'Listelerde, aramada ve paylaşınca görünür.' }),
        alan('Adres', adres, { ipucu: `emreipekci.com${haberMi ? '/haber' : ''}/ adresinden sonra gelen kısım. Yayındayken değiştirirseniz eski adres yenisine yönlenir.` }))),
  ];
  durumYaz();
  return { baslik: v.baslik || `${ne} ekle`, sinif: 'genis-sayfa', bolum: haberMi ? 'haberler' : 'yazilar', govde,
    acildi: () => { boyla(); if (!no) baslik.focus(); addEventListener('resize', boyla); }, kirli: () => kirli || !!giden,
    ayril: async () => { if (!kirli && !giden) return true; try { await kaydet(); if (!kirli) return true; } catch (x) { if (x?.vazgecildi) return false; hataGoster(x); } return sor('Son değişiklikler kaydedilemedi', 'Çıkarsanız bu değişiklikler silinir.', 'Yine de çık', { tehlike: true, hayir: 'Sayfada kal' }); },
    kapat: () => { kapandi = true; clearTimeout(saat); removeEventListener('resize', boyla); M.kapat(); } };
}
