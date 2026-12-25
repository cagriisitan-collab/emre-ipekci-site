// Panelin çerçevesi: menü, sayfalar arası geçiş, kaydedilmemiş iş uyarısı
import { h, ikon, iste, pencere, hataGoster, bas } from './arac.js';
import * as B from './bolumler.js';
import { dosyalar } from './dosyalar.js';

// [adres, ad, simge, sayfa, yalnız sahip]
const MENU = [
  ['', 'Genel bakış', 'genel', B.genel],
  ['haberler', 'Haberler', 'haber', (c) => B.icerikListesi(c, 'haber')],
  ['yazilar', 'Yazılar', 'yazi', (c) => B.icerikListesi(c, 'yazi')],
  ['mesajlar', 'Mesajlar', 'mesaj', B.mesajlar],
  ['dosyalar', 'Dosyalar', 'dosya', dosyalar],
  ['metinler', 'Sayfa metinleri', 'metin', B.metinler],
  ['ozgecmis', 'Özgeçmiş', 'kisi', B.ozgecmis],
  ['sozluk', 'Sözlük', 'sozluk', B.sozluk],
  ['gorunum', 'Görünüm', 'gorunum', async () => (await import('./gorunum.js')).gorunum(), true],
  ['ayarlar', 'Ayarlar', 'ayar', B.ayarlar, true],
  ['guvenlik', 'Güvenlik', 'kilit', B.guvenlik],
  ['yedek', 'Yedek', 'yedek', B.yedek, true],
];
const duzenle = async (c, s) => (await import('./duzenleyici.js')).duzenle(c, s);

export async function cerceve(kok, hesap) {
  const menu = MENU.filter((m) => !m[4] || hesap.rol === 'sahip'), icerik = h('main', { id: 'icerik', tabindex: -1 }), rozetler = [], son = menu.findIndex((m) => m[0] === 'ayarlar' || m[0] === 'guvenlik'); // son: içerik bölümlerinin bittiği yer
  const cikis = async () => { if (simdi?.ayril && !(await simdi.ayril())) return; try { await iste('POST cikis', undefined, { sessiz: true }); } catch { /* oturum zaten kapalı */ } location.assign('/yonetim'); };
  const bag = ([yol, ad, simge], boy = 22) => h('a', { href: `/yonetim${yol && `/${yol}`}`, 'data-bolum': yol }, ikon(simge, boy), h('span', null, ad), yol === 'mesajlar' && rozetYap());
  function rozetYap() { const r = h('b', { class: 'rozet', hidden: true }); rozetler.push(r); return r; }
  const dahaFazla = h('button', { type: 'button', class: 'daha', onclick: () => {
    const p = pencere('Diğer bölümler', [h('nav', { class: 'daha-menu', 'aria-label': 'Diğer bölümler' }, menu.slice(4).map((m) => bag(m)), h('a', { href: '/', target: '_blank', rel: 'noopener' }, ikon('dis'), h('span', null, 'Siteyi aç')), h('button', { type: 'button', onclick: cikis }, ikon('cikis'), h('span', null, 'Çıkış yap')))], { sinif: 'alttan' });
    p.d.addEventListener('click', (e) => { if (e.target.closest('a')) p.kapat(); }); isaretle();
  } }, ikon('diger'), h('span', null, 'Diğer'));

  kok.append(
    h('a', { class: 'atla', href: '#icerik', onclick: (e) => { e.preventDefault(); icerik.focus(); } }, 'İçeriğe geç'),
    h('div', { class: 'panel' },
      h('header', { class: 'yan' },
        h('p', { class: 'yan-marka' }, 'Emre İpekçi'),
        h('nav', { class: 'yan-menu', 'aria-label': 'Yönetim' }, menu.slice(0, 4).map((m) => bag(m)), h('hr'), menu.slice(4, son).map((m) => bag(m)), h('hr'), menu.slice(son).map((m) => bag(m))),
        h('div', { class: 'yan-alt' }, h('a', { href: '/', target: '_blank', rel: 'noopener' }, ikon('dis'), h('span', null, 'Siteyi aç')), h('button', { type: 'button', onclick: cikis }, ikon('cikis'), h('span', null, 'Çıkış yap')), h('p', null, hesap.ad))),
      icerik,
      h('nav', { class: 'alt-menu', 'aria-label': 'Yönetim' }, menu.slice(0, 4).map((m) => { const a = bag(m, 24); a.querySelector('span').textContent = m[0] ? m[1] : 'Genel'; return a; }), dahaFazla)));

  let simdi = null, sira = 0;
  const bolumu = (yol) => yol.replace(/^\/yonetim\/?/, '').replace(/\/$/, '').split('/');
  function isaretle() { const b = simdi?.bolum ?? bolumu(location.pathname)[0]; for (const a of document.querySelectorAll('[data-bolum]')) a.dataset.bolum === b ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); dahaFazla.toggleAttribute('data-acik', menu.slice(4).some((m) => m[0] === b)); }

  const c = {
    hesap, git, cikis,
    /** Mesaj sayısı rozeti */
    rozet(n) { for (const r of rozetler) { r.hidden = !n; r.textContent = n > 99 ? '99+' : n; r.setAttribute('aria-label', `${n} yeni mesaj`); } },
    /** Adresi, sayfayı yeniden çizmeden değiştirir */
    adres(yol) { history.replaceState(null, '', yol); if (simdi) simdi.yol = location.pathname; },
  };
  async function sayfa(yol) {
    const [b, x] = bolumu(yol), m = menu.find((y) => y[0] === (b || ''));
    if (b === 'icerik' && /^\d+$/.test(x)) return duzenle(c, { no: +x });
    if (x === 'yeni' && (b === 'haberler' || b === 'yazilar')) return duzenle(c, { tur: b === 'haberler' ? 'haber' : 'yazi' });
    if (m && !x) return m[3](c);
    return { baslik: 'Sayfa bulunamadı', govde: [bas('Sayfa bulunamadı', 'Bu adreste bir bölüm yok.'), h('p', null, h('a', { href: '/yonetim' }, 'Genel bakışa dön'))] };
  }
  async function ciz(yol, odak = true) {
    const no = ++sira; icerik.setAttribute('aria-busy', 'true'); let s;
    try { s = await sayfa(yol); }
    catch (x) { if (no !== sira) return; if (!x?.vazgecildi) console.error(x); s = { baslik: 'Açılamadı', govde: [bas('Bu bölüm açılamadı', x.message || 'Beklenmeyen bir sorun oldu.'), h('div', { class: 'dugmeler' }, h('button', { type: 'button', class: 'dugme petrol', onclick: () => ciz(yol) }, 'Yeniden dene'))] }; }
    if (no !== sira) return s.kapat?.();
    simdi?.kapat?.(); simdi = s; simdi.yol = yol; icerik.className = s.sinif || ''; icerik.replaceChildren(...s.govde.flat(9).filter(Boolean)); icerik.removeAttribute('aria-busy');
    document.title = `${s.baslik} | Yönetim`; isaretle(); scrollTo(0, 0); s.acildi?.();
    if (odak && !icerik.contains(document.activeElement)) { const o = icerik.querySelector('h1'); if (o) { o.tabIndex = -1; o.focus({ preventScroll: true }); } }
  }
  /** Bölüm değiştirir; kaydedilmemiş iş varsa önce o halledilir */
  async function git(yol, { yerine = false } = {}) { if (simdi?.ayril && !(await simdi.ayril())) return; history[yerine ? 'replaceState' : 'pushState'](null, '', yol); await ciz(location.pathname); }

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || !/^\/yonetim(\/|$)/.test(a.pathname) || a.pathname.includes('/onizle/')) return;
    e.preventDefault(); git(a.pathname).catch(hataGoster);
  });
  addEventListener('popstate', async () => { if (simdi?.ayril && !(await simdi.ayril())) return history.pushState(null, '', simdi.yol); ciz(location.pathname); });
  // yanlış yere bırakılan dosyayı tarayıcı açar, sayfa da kaybolurdu
  for (const t of ['dragover', 'drop']) addEventListener(t, (e) => { if (!e.defaultPrevented && [...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'none'; } });
  addEventListener('beforeunload', (e) => { if (simdi?.kirli?.()) e.preventDefault(); });

  if (/^\/yonetim\/(kurulum|giris)/.test(location.pathname)) history.replaceState(null, '', '/yonetim');
  await ciz(location.pathname, false);
  if (bolumu(location.pathname)[0] && bolumu(location.pathname)[0] !== 'mesajlar') iste('GET ozet').then((o) => c.rozet(o.yeniMesaj)).catch(() => {});
}
