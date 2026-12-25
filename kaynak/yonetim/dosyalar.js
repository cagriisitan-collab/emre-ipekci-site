// Belgeler (PDF, Word, Excel, sunum): yükleme, daha önce yüklenenlerden seçme, form alanı ve "Dosyalar" bölümü
import { h, ikon, iste, haber, hataGoster, mesgul, dugme, pencere, sor, zaman, yukle, dosyaSec, bas } from './arac.js';
import { kopyala } from './giris.js';
import { sade } from '../js/parca/metin.js';
import { KABUL, EN_COK_BELGE, belgeTuru, belgeAdi, boyutYaz } from '../dosya.mjs';

const MB = EN_COK_BELGE / 1e6;
/** Dosyanın türünü yazan küçük kutu */
export const turu = (adres) => { const t = belgeTuru(adres); return h('span', { class: 'ek-tur', 'data-t': t }, t); };
/** Yollamadan önce tür ve boy denetimi: büyük dosya boşuna yüklenmesin */
function denetle(f) {
  if (/^image\//.test(f.type)) throw new Error(`“${f.name}” bir resim. Resimleri metne “Resim ekle” ile koyun.`);
  const ad = belgeAdi(f.name, f.type); if (!ad) throw new Error(`“${f.name}” eklenemez. PDF, Word, Excel ya da PowerPoint seçin.`);
  if (!f.size) throw new Error(`“${f.name}” boş.`);
  if (f.size > EN_COK_BELGE) throw new Error(`“${f.name}” ${boyutYaz(f.size)}. Dosya en çok ${MB} MB olabilir; büyüğünü Google Drive’a koyup bağlantısını ekleyin.`);
  return ad === f.name ? f : new File([f], ad, { type: f.type });
}

/** Uygun olanları ayırır, olmayanların nedenini söyler */
export const uygunlar = (F) => F.flatMap((f) => { try { return [denetle(f)]; } catch (x) { hataGoster(x); return []; } });
/** Yükleme hatasında hangi dosya olduğu da yazsın */
export const yuklenmedi = (f, x) => { if (!x?.vazgecildi) hataGoster(Object.assign(x, { message: `“${f.name}” yüklenmedi. ${x.message}` })); };

/** Dosya seçme düğmesi ve bırakma alanı. Yüklenen her dosyayı geldi() ile verir; sırada dosya kalmayınca, en az biri yüklendiyse bitti() */
function yukleyici(geldi, { coklu = true, odak = false, bitti } = {}) {
  const sira = h('ul', { class: 'yukleniyor', 'aria-live': 'polite' }), kesici = new AbortController(); let suren = 0, gelen = 0;
  async function al(F) {
    const L = uygunlar(coklu ? F : F.slice(0, 1)).map((f) => [f, h('progress', { max: 1, 'aria-label': f.name }), h('span')]);
    const S = L.map(([f, cubuk, yuzde]) => h('li', null, h('b', null, f.name), yuzde, cubuk)); sira.append(...S); suren++;
    for (const [i, [f, cubuk, yuzde]] of L.entries()) {
      try { geldi(await yukle(f, (x) => { cubuk.value = x; yuzde.textContent = x < 1 ? `%${Math.floor(x * 100)}` : 'Kaydediliyor'; }, kesici.signal)); gelen++; } catch (x) { yuklenmedi(f, x); } S[i].remove();
    }
    if (!--suren && gelen && !kesici.signal.aborted) { gelen = 0; bitti(); }
  }
  const dosyali = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  const dugum = h('div', { class: 'birak',
    ondragover: (e) => { if (dosyali(e)) { e.preventDefault(); dugum.dataset.ustunde = ''; } }, ondragleave: (e) => { if (!dugum.contains(e.relatedTarget)) delete dugum.dataset.ustunde; },
    ondrop: (e) => { if (!dosyali(e)) return; e.preventDefault(); delete dugum.dataset.ustunde; al([...e.dataTransfer.files]).catch(hataGoster); } },
  dugme('Cihazdan dosya seç', async () => al(await dosyaSec(KABUL, coklu)), 'petrol', { autofocus: odak }),
  h('p', { class: 'ipucu' }, `PDF, Word, Excel ya da PowerPoint, en çok ${MB} MB.`, h('span', { class: 'fareli' }, ' Dosyaları buraya sürükleyip de bırakabilirsiniz.')), sira);
  return { dugum, kes: () => kesici.abort(), suruyor: () => suren > 0 };
}

/** Adında aranan bütün kelimeler geçenler */
const suz = (L, q) => { const s = sade(q).split(/\s+/).filter(Boolean); return L.filter((m) => { const t = sade(m.ad); return s.every((x) => t.includes(x)); }); };
/** Yeni dosya yükleme ya da daha önce yüklenenlerden seçme. @returns {Promise<{adres: string, ad: string, boyut: number}[]>} */
export const belgeSec = (coklu = true) => new Promise((ok) => {
  const sonuc = [], Y = yukleyici((d) => sonuc.push(d), { coklu, odak: true, bitti: () => p.kapat() }), eski = h('div', { class: 'eski-dosya' });
  const p = pencere('Dosya ekle', [Y.dugum, eski], { sinif: 'genis', kapaninca: () => { Y.kes(); ok(sonuc); } });
  iste('GET dosya').then(({ liste }) => {
    if (!liste.length) return;
    const ul = h('ul', { class: 'dosyalar secmeli' }), ciz = (L) => ul.replaceChildren(...L.map((m) => h('li', null, h('button', { type: 'button', onclick: () => { sonuc.push(m); p.kapat(); } }, turu(m.adres), h('span', null, h('b', null, m.ad), h('small', null, `${boyutYaz(m.boyut)}, ${zaman(m.zaman)}`))))));
    ciz(liste); eski.append(...[h('h3', null, 'Daha önce yüklenenler'), liste.length > 7 && h('input', { type: 'search', placeholder: 'Dosya arayın', 'aria-label': 'Dosya arayın', oninput: (e) => ciz(suz(liste, e.target.value)) }), ul].filter(Boolean));
  }).catch(hataGoster);
});

/** Formda dosya alanı: makale, tez ve seminer satırları için. deger: dosyanın adresi ya da '' */
export function dosyaAlani(etiket, deger, ipucu) {
  let adres = deger || '', ad = '', silinmis = false; const yer = h('div', { class: 'dosya-alani' });
  const sec = async () => { const [d] = await belgeSec(false); if (d) { ({ adres, ad } = d); silinmis = false; ciz(); yer.querySelector('button').focus(); } };
  const ciz = () => yer.replaceChildren(...[
    silinmis ? h('p', { class: 'hata' }, 'Bu dosya silinmiş. Yenisini ekleyin ya da kaldırın.') : adres && h('a', { href: adres, target: '_blank', rel: 'noopener' }, turu(adres), h('span', null, ad || adres.split('/').pop())),
    h('div', { class: 'dugmeler' }, dugme(adres ? 'Değiştir' : 'Dosya ekle', sec, 'kucuk cizgi'), adres && dugme('Kaldır', () => { adres = ''; silinmis = false; ciz(); yer.querySelector('button').focus(); }, 'kucuk cizgi'))].filter(Boolean));
  ciz();
  // adreste dosyanın asıl adı yok; listeden bulunur
  if (adres) iste('GET dosya').then(({ liste }) => { const m = liste.find((x) => x.adres === deger); if (adres !== deger) return; ad = m?.ad || ''; silinmis = !m; ciz(); }).catch(() => {});
  return { a: h('div', { class: 'alan', role: 'group', 'aria-label': etiket }, h('b', null, etiket), yer, ipucu && h('p', { class: 'ipucu' }, ipucu)), al: () => adres };
}

/** "Dosyalar" bölümü: yüklenen her belge, nerede kullanıldığı, depoda kalan yer */
export async function dosyalar({ hesap }) {
  let V = await iste('GET dosya');
  const ul = h('ul', { class: 'dosyalar' }), sayi = h('p', { class: 'ipucu', role: 'status' }), dolu = h('progress', { max: 1, 'aria-label': 'Dolu alan' }), alan = h('span'), ara = h('input', { type: 'search', placeholder: 'Dosya arayın', 'aria-label': 'Dosya arayın', oninput: () => ciz() });
  const simge = (s, m, f) => h('button', { type: 'button', class: 'simge', 'aria-label': m, title: m.split(':')[0], onclick: mesgul(f) }, ikon(s, 20));
  const sil = async (m) => {
    const y = m.yer.map((x) => `“${x.ad}”`).join(', ');
    if (!(await sor('Dosya silinsin mi?', m.yer.length ? `“${m.ad}” şurada kullanılıyor: ${y}. Silerseniz oradaki bağlantı çalışmaz ve dosya geri getirilemez.` : `“${m.ad}” geri getirilemez.`, 'Sil', { tehlike: true }))) return;
    await iste(`DELETE dosya?anahtar=${m.anahtar}`); haber('Dosya silindi'); await yenile();
  };
  function ciz() {
    const L = suz(V.liste, ara.value);
    ul.replaceChildren(...L.map((m) => h('li', null, turu(m.adres),
      h('div', null, h('b', null, m.ad), h('span', null, `${boyutYaz(m.boyut)}, ${zaman(m.zaman)}`), h('span', null, m.yer.length ? ['Kullanıldığı yer: ', m.yer.map((x, i) => [i > 0 && ', ', h('a', { href: x.yol }, x.ad)])] : 'Henüz bir yere eklenmedi')),
      h('div', { class: 'duzen-dugme' }, simge('kopya', `Bağlantıyı kopyala: ${m.ad}`, () => kopyala(location.origin + m.adres)), h('a', { class: 'simge', href: m.adres, target: '_blank', rel: 'noopener', 'aria-label': `Aç: ${m.ad}`, title: 'Aç' }, ikon('dis', 20)), (hesap.rol === 'sahip' || m.kim === hesap.no) && simge('cop', `Sil: ${m.ad}`, () => sil(m))))));
    ara.hidden = V.liste.length < 6; sayi.textContent = !V.liste.length ? 'Henüz dosya yok.' : L.length === V.liste.length ? `${L.length} dosya` : L.length ? `${L.length} / ${V.liste.length} dosya` : 'Eşleşen dosya yok.';
    dolu.value = V.alan.dolu / V.alan.sinir; alan.textContent = `Resimlerle birlikte ${boyutYaz(V.alan.sinir)} alanın ${boyutYaz(V.alan.dolu)}’ı dolu.`;
  }
  const yenile = async () => { V = await iste('GET dosya'); ciz(); }, Y = yukleyici(() => {}, { bitti: () => { haber('Yüklendi'); yenile().catch(hataGoster); } });
  ciz();
  return { baslik: 'Dosyalar', govde: [bas('Dosyalar', 'Haberlere, yazılara ve yayınlara eklenen dosyalar. Buradan yükleyip bağlantısını da paylaşabilirsiniz.'), Y.dugum, h('p', { class: 'alan-olcer' }, dolu, alan), h('div', { class: 'suzgec' }, h('div', { class: 'suzgec-ara' }, ara), sayi), ul], kapat: Y.kes, kirli: Y.suruyor,
    ayril: async () => !Y.suruyor() || sor('Yükleme sürüyor', 'Bölümden çıkarsanız yarım kalan dosya yüklenmez.', 'Yine de çık', { hayir: 'Bekle' }) };
}
