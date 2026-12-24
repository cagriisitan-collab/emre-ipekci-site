// Yönetim sayfasının girişi: kurulum, giriş ya da panel. Panelin kendisi giriş yapılınca indirilir.
import { h, iste } from './arac.js';
import { girisEkrani, kurulumEkrani, kapilariKur } from './giris.js';
import { ZIRH_KUR } from './zirh.js';

const kok = document.querySelector('#panel'), kod = location.hash.slice(1), kurulum = location.pathname.replace(/\/$/, '') === '/yonetim/kurulum' && kod;
ZIRH_KUR();

/** Paneli arkaya kurar */
async function hazirla(hesap) { const { cerceve } = await import('./cerceve.js'); kapilariKur(hesap); await cerceve(kok, hesap); }
const bilgi = (baslik, metin, ...ek) => kok.replaceChildren(h('main', { class: 'tek-bilgi' }, h('h1', null, baslik), h('p', null, metin), h('div', { class: 'dugmeler' }, ek)));

async function basla() {
  if (kurulum) { kok.replaceChildren(); return kurulumEkrani(kok, kod, hazirla); }
  if (/(?:^|; )taze=1/.test(document.cookie)) import('./cerceve.js').catch(() => {}); // büyük olasılıkla oturum açık: paneli şimdiden indir
  let d; try { d = await iste('GET durum', undefined, { sessiz: true }); } catch (x) { return bilgi('Yönetim sayfası açılamadı', x.message, h('button', { type: 'button', class: 'dugme petrol', onclick: basla }, 'Yeniden dene')); }
  kok.replaceChildren();
  if (d.hesap) return hazirla(d.hesap);
  if (!d.kurulu) return bilgi('Henüz hesap açılmadı', 'İlk hesap, tek kullanımlık kurulum bağlantısıyla açılır. Bağlantı size gelmediyse siteyi kuran kişiden isteyin.', h('a', { class: 'dugme petrol', href: '/' }, 'Siteye git'));
  girisEkrani(kok, hazirla); import('./cerceve.js').catch(() => {});
}
basla();
// aynı sekmede başka bir kurulum bağlantısı açılırsa
addEventListener('hashchange', () => { if (location.pathname.startsWith('/yonetim/kurulum')) location.reload(); });
