// Giriş, ilk kurulum, davet ve şifre yenileme ekranları. Arka plan mühürlü bir konteynerin arka kapağıdır; giriş yapılınca mühür kopar, kapılar açılır, içeri girilir.
import { h, iste, kapi, sifreOzeti, pencere, formPenceresi, alan, haber, indir } from './arac.js';

/* ---------- mühürlü kapak ---------- */
const kanat = (yan, ic) => h('div', { class: `kanat ${yan}` }, h('i', { class: 'cubuk' }), h('i', { class: 'cubuk' }), ic);
const sv = (ad, oz, ...ic) => { const e = document.createElementNS('http://www.w3.org/2000/svg', ad); for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v); e.append(...ic); return e; };
/** Cıvatalı mühür: iki kapağı tutan demirden geçer, kâğıt da ona asılıdır */
const muhur = () => {
  const d = (x, y, w, b, fill, ek = {}) => sv('rect', { x, y, width: w, height: b, fill, ...ek }), yazi = (m, y, boy) => { const t = sv('text', { x: 60, y, 'text-anchor': 'middle', 'font-size': boy, fill: '#10242b' }); t.textContent = m; return t; };
  return sv('svg', { class: 'muhur', viewBox: '0 0 120 128', 'aria-hidden': 'true' },
    sv('g', { class: 'mh-demir' }, d(6, 26, 108, 24, '#7d9096', { rx: 3 }), d(6, 26, 108, 9, '#c9d5d7', { rx: 3 }), ...[17, 103].map((x) => sv('circle', { cx: x, cy: 38, r: 4.5, fill: '#4f6168' })), d(48, 20, 24, 36, '#aebdc1', { rx: 4 }), d(54, 27, 12, 22, '#20272a', { rx: 2 })),
    sv('g', { class: 'mh-alt' }, d(57, 38, 6, 32, '#e6eeee'), d(57, 38, 2, 32, '#aebdc1'), d(41, 66, 38, 54, '#efb32a', { rx: 6 }), d(41, 66, 7, 54, 'rgba(255,255,255,.4)', { rx: 3 }), d(41, 72, 38, 2.5, 'rgba(0,0,0,.25)'), d(41, 111, 38, 2.5, 'rgba(0,0,0,.25)'), yazi('EMRU', 90, 8.6), yazi('2612', 103, 10.4)),
    sv('g', { class: 'mh-ust' }, d(57, 14, 6, 24, '#e6eeee'), d(57, 14, 2, 24, '#aebdc1'), d(44, 4, 32, 14, '#efb32a', { rx: 5 }), d(44, 4, 32, 5, 'rgba(255,255,255,.45)', { rx: 3 })),
    sv('g', { class: 'mh-catlak', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }, ...[[42, 38, 26, 38], [47, 28, 36, 17], [47, 48, 36, 59], [78, 38, 94, 38], [73, 28, 84, 17], [73, 48, 84, 59]].map(([x1, y1, x2, y2]) => sv('line', { x1, y1, x2, y2 }))));
};
const GOZ = 1200, BOY = 1150; // bakış uzaklığı ve konteynerin derinliği, piksel (panel.css'teki .ic ile aynı)
/** Kapağa mühürle asılı kâğıt. ac(): mühür kopar, kapılar açılır, arkadaki panele konteynerin içinden girilir. sars(): giriş olmadı, mühür yerinde */
export function kapak(ic) {
  const kagit = h('main', { class: 'kagit' }, ic), asili = h('div', { class: 'asili' }, muhur(), kagit), sahne = h('div', { class: 'ic-sahne' }, ['sol', 'sag', 'taban', 'tavan'].map((y) => h('i', { class: `duvar ${y}` })));
  const d = h('div', { class: 'kapak' },
    h('div', { class: 'ic', 'aria-hidden': 'true' }, sahne),
    h('div', { class: 'kapilar', 'aria-hidden': 'true' }, kanat('sol', h('p', { class: 'kanat-ad' }, 'Emre İpekçi')), kanat('sag', h('p', { class: 'kanat-no' }, 'EMRU 202612 4', h('br'), '45G1'))),
    h('div', { class: 'kagit-yer' }, asili));
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { d, kagit,
    sars() { if (sakin) return; asili.classList.remove('sarsil'); void asili.offsetWidth; asili.classList.add('sarsil'); },
    ac: () => new Promise((ok) => {
      const panel = document.querySelector('.panel'); let A = [], bitti = false; const OLAY = ['pointerdown', 'click', 'keydown'];
      const bitir = () => { if (bitti) return; bitti = true; for (const a of A) a.cancel(); panel?.classList.remove('iceride'); d.remove(); setTimeout(() => OLAY.forEach((o) => removeEventListener(o, atla, true)), 350); ok(); };
      const atla = (e) => { e.preventDefault(); e.stopPropagation(); bitir(); }; // dokunan ya da bir tuşa basan beklemez
      if (sakin) return bitir(); OLAY.forEach((o) => addEventListener(o, atla, true)); d.inert = true; d.classList.add('aciliyor'); panel?.classList.add('iceride');
      // içeri giriş: duvarlar bakana doğru gelir, arka duvar yerine duran panel aynı perspektifle büyür
      const E = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; }), Z = { duration: 1150, delay: 1000, fill: 'both' };
      A = [sahne.animate(E.map((e) => ({ transform: `translateZ(${(BOY * e).toFixed(1)}px)` })), Z), panel?.animate(E.map((e) => ({ transform: `scale(${(GOZ / (GOZ + BOY * (1 - e))).toFixed(4)})` })), Z)].filter(Boolean);
      A[0].finished.then(bitir, () => {}); setTimeout(bitir, 2700);
    }) };
}

/* ---------- ortak parçalar ---------- */
/** Şifre kutusu, yanında "Göster" düğmesi */
export function sifreAlani(etiket, { yeni = false, ipucu } = {}) {
  const g = h('input', { type: 'password', autocomplete: yeni ? 'new-password' : 'current-password', maxlength: 200, autocapitalize: 'none', spellcheck: 'false' });
  const d = h('button', { type: 'button', class: 'goster', onclick: () => { const ac = g.type === 'password'; g.type = ac ? 'text' : 'password'; d.textContent = ac ? 'Gizle' : 'Göster'; g.focus(); } }, 'Göster');
  const a = alan(etiket, g, { ipucu }), kap = h('div', { class: 'sifre' }); g.before(kap); kap.append(g, d);
  return { a, g, goster: () => { g.type = 'text'; d.textContent = 'Gizle'; } };
}
const kodKutusu = () => h('input', { class: 'kod-kutu', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, pattern: '[0-9 ]*', placeholder: '000 000' });
const rakam = (s) => s.replace(/\D/g, '');

/** Hata satırı ve meşgul düğmesi olan form */
function form(ic, dugme, gonder, alt) {
  const hata = h('p', { class: 'hata', role: 'alert' }), d = h('button', { type: 'submit', class: 'dugme petrol' }, dugme);
  const f = h('form', { novalidate: true, onsubmit: async (e) => {
    e.preventDefault(); if (d.disabled) return; d.disabled = true; d.textContent = 'Bekleyin…'; hata.textContent = '';
    try { await gonder(); } catch (x) { if (!x?.vazgecildi) { hata.textContent = x.message; f.dispatchEvent(new Event('olmadi', { bubbles: true })); } } d.disabled = false; d.textContent = dugme;
  } }, ic, hata, h('div', { class: 'dugmeler' }, d, alt));
  f.gonder = () => f.requestSubmit(); return f;
}
const ilet = (m) => { throw new Error(m); };

/** Kolay tahmin edilen şifreye neden kabul edilmediğini söyler; sorun yoksa boş döner */
export function sifreSorunu(s, ...kisisel) {
  if (s.length < 12) return `Şifre en az 12 karakter olmalı, şu an ${s.length}.`;
  let k = s.toLocaleLowerCase('tr'); for (const x of kisisel.flatMap((y) => String(y || '').toLocaleLowerCase('tr').split(/[^\p{L}\d]+/u))) if (x.length > 2) k = k.replaceAll(x, '');
  k = k.replace(/emre|ipek[cç]i|hoca|lojistik|samsun(spor)?|galatasaray|fenerbah[cç]e|be[sş]ikta[sş]|trabzon(spor)?|[sş]ifre|parola|password|admin|y[oöo]netim|qwerty|asdfg?h?|abcd?e?f?|0?123+4*5*6*7*8*9*0*|(19|20)\d\d/g, '');
  return new Set(k).size < 5 ? 'Bu şifre kolay tahmin edilir. İçine birbiriyle ilgisiz birkaç sözcük koyun.' : '';
}
const SOZCUK = 'liman gemi vapur kamyon palet depo vagon kanat bulut deniz dalga rota halat fener pusula motor dingil kasa teker direk yelken filika kaptan makas peron istif koli kutu harita tarla kiraz elma armut nohut mercan levrek hamsi kefal lodos poyraz meltem boran tipi dolu sabah gece ikindi hafta takvim saat zaman kalem defter kitap silgi cetvel masa dolap raf lamba perde kapak pencere duvar tavan bahar temmuz nisan mart ekim orman tepe vadi dere nehir kaya kum toprak maden demir kemer roket uydu gezegen merkez kule kale saray meydan sokak cadde durak bilet valiz bavul terminal hangar pilot balon paten kayak kano bisiklet tramvay metro otogar garaj levha tabela sinyal anten radyo kamera ekran klavye fare kablo priz fatura makbuz senet banka kasap manav bakkal terzi berber marangoz ressam heykel tablo palto kazak eldiven bere terlik kolye keman piyano davul gitar nota beste koro sahne tiyatro sinema roman masal destan bulmaca dama tavla zar hedef madalya kupa stadyum kaleci hakem maraton disk yumurta peynir zeytin ekmek pide simit limon portakal muz kivi incir nar ceviz badem leblebi helva lokum kahve salep ayran boza tabak tava tencere cezve demlik termos rende merdane tepsi minder yorgan kilim sepet kova hortum kazma testere tornavida pense somun vida kilit anahtar zincir kanca makara terazi kantar metre litre hacim nokta daire kare kenar eksen tren lokomotif makinist tayfa amiral pasaport vize bayrak marka patent seminer panel kongre fuar stant katalog dergi gazete haber mektup zarf pul posta kargo kurye navlun rampa antrepo tersane iskele marina kanal baraj pil batarya koza tohum fidan yaprak kavak meyve badana boya cam ayna bardak kavanoz'.split(' ');
/** Akılda kalan ama tahmin edilemeyen öneri: dört sözcük ve iki rakam */
export const sifreOner = () => { const r = crypto.getRandomValues(new Uint32Array(5)); return [...r.slice(0, 4)].map((x) => SOZCUK[x % SOZCUK.length]).concat(String(10 + (r[4] % 90))).join('-'); };

/** Yeni şifre için iki kutu ve öneri düğmesi. al(): denetlenmiş şifre ya da hata */
export function yeniSifre(kisisel = () => []) {
  const a = sifreAlani('Yeni şifre', { yeni: true, ipucu: 'En az 12 karakter. Birbiriyle ilgisiz dört sözcük, karışık harflerden daha iyi akılda kalır.' }), b = sifreAlani('Yeni şifre, bir daha', { yeni: true });
  const oner = h('button', { type: 'button', class: 'bag', onclick: () => { a.g.value = b.g.value = sifreOner(); a.goster(); b.goster(); a.g.focus(); } }, 'Bana bir şifre öner');
  return { dugum: [a.a, b.a, h('p', null, oner)], al: () => { const s = sifreSorunu(a.g.value, ...kisisel()); if (s) { a.g.focus(); ilet(s); } if (a.g.value !== b.g.value) { b.g.focus(); ilet('İki kutudaki şifre aynı değil.'); } return a.g.value; } };
}

/** Karekod: her zaman beyaz üstüne siyah, koyu modda da okunur */
export async function karekod(metin) {
  const { encode } = await import('uqr'), q = encode(metin, { ecc: 'M', border: 3 }), N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), y = (e, o) => { const d = document.createElementNS(N, e); for (const [k, v] of Object.entries(o)) d.setAttribute(k, v); return d; };
  s.setAttribute('viewBox', `0 0 ${q.size} ${q.size}`); s.setAttribute('class', 'karekod'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Doğrulama uygulaması için karekod');
  let d = ''; q.data.forEach((r, i) => r.forEach((v, j) => { if (v) d += `M${j} ${i}h1v1h-1z`; }));
  s.append(y('rect', { width: q.size, height: q.size, fill: '#fff' }), y('path', { d, fill: '#000', 'shape-rendering': 'crispEdges' })); return s;
}
/** Doğrulama uygulamasını tanıtan karekod, bağlantı ve elle yazılacak anahtar */
export async function telefonKur(kullanici, gizli) {
  const elde = matchMedia('(pointer: coarse)').matches; // sayfa telefonda açılmış: kendi ekranındaki karekodu okutamaz
  const adres = `otpauth://totp/${encodeURIComponent(`emreipekci.com:${kullanici}`)}?secret=${gizli}&issuer=emreipekci.com`, bol = gizli.match(/.{1,4}/g).join(' ');
  return [
    h('ol', { class: 'yonerge' },
      h('li', null, 'Telefonunuza ', h('b', null, 'Google Authenticator'), ' ya da ', h('b', null, 'Microsoft Authenticator'), ' uygulamasını kurun. İkisi de ücretsizdir.'),
      h('li', null, elde ? 'Aşağıdaki düğmeyle uygulamayı açın. Sayfayı başka bir cihazda açtıysanız karekodu okutun.' : 'Uygulamada artı işaretine basıp karekodu okutun.'),
      h('li', null, 'Uygulamada görünen 6 haneli kodu aşağıya yazın.')),
    elde && h('p', null, h('a', { class: 'dugme cizgi', href: adres }, 'Bu telefondaki uygulamada aç')),
    h('div', { class: 'karekod-yer' }, await karekod(adres), h('div', null,
      !elde && h('p', null, 'Bu sayfayı telefonda mı açtınız? ', h('a', { href: adres }, 'Uygulamada aç')),
      h('p', null, elde ? 'Uygulama açılmazsa oraya şu anahtarı yazın:' : 'Karekod okunmazsa uygulamaya şu anahtarı yazın:'), h('p', { class: 'anahtar-metin' }, bol),
      h('button', { type: 'button', class: 'bag', onclick: () => kopyala(gizli) }, 'Anahtarı kopyala'))),
  ];
}
export const kopyala = async (m) => { try { await navigator.clipboard.writeText(m); haber('Kopyalandı'); } catch { haber('Kopyalanamadı, elle seçip kopyalayın.', 'kotu'); } };

/** Yedek kodlar bir kez gösterilir. bitti(): kullanıcı kaydettiğini söyledi */
export function yedekKodlar(kodlar, bitti, dugme = 'Devam et') {
  const metin = `emreipekci.com yönetim sayfası, yedek kodlar\n${new Date().toLocaleDateString('tr-TR')}\n\n${kodlar.join('\n')}\n\nTelefonunuz yanınızda değilken giriş yapmak içindir. Her kod bir kez geçer.\n`;
  const onay = h('input', { type: 'checkbox', onchange: () => { d.disabled = !onay.checked; } }), d = h('button', { type: 'button', class: 'dugme petrol', disabled: true, onclick: bitti }, dugme);
  return [
    h('p', null, 'Telefonunuz kaybolursa ya da bozulursa giriş yapmanın tek yolu bu kodlardır. Her kod bir kez geçer ve bu liste ', h('b', null, 'bir daha gösterilmez'), '.'),
    h('ul', { class: 'yedek-kodlar' }, kodlar.map((k) => h('li', null, k))),
    h('div', { class: 'dugmeler' }, h('button', { type: 'button', class: 'dugme cizgi', onclick: () => indir(new Blob([metin], { type: 'text/plain;charset=utf-8' }), 'emreipekci-yedek-kodlar.txt') }, 'Dosyaya kaydet'), h('button', { type: 'button', class: 'dugme cizgi', onclick: () => kopyala(metin) }, 'Kopyala'), h('button', { type: 'button', class: 'dugme cizgi', onclick: () => print() }, 'Yazdır')),
    h('label', { class: 'onay' }, onay, h('span', null, 'Kodları telefonumdan ayrı, güvenli bir yere kaydettim')), h('div', { class: 'dugmeler' }, d),
  ];
}

/* ---------- giriş ---------- */
async function ozetle(kullanici, sifre) { const { tuz, yineleme } = await iste('POST giris/hazirla', { kullanici }); return sifreOzeti(sifre, tuz, yineleme); }

/** İki adımlı giriş formu. bitti(hesap): giriş tamam */
function girisFormu(bitti, { baslik = 'Yönetim', kullanici = '' } = {}) {
  const yer = h('div', { class: 'adim' }), koy = (odak, ...D) => { yer.replaceChildren(...D.filter(Boolean)); odak?.focus(); };
  const birinci = (not) => {
    const k = h('input', { type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 64, value: kullanici }), s = sifreAlani('Şifre');
    koy(kullanici ? s.g : k, h('h1', null, baslik), not && h('p', { class: 'hata' }, not), form([alan('Kullanıcı adı', k), s.a], 'Giriş yap', async () => {
      kullanici = k.value.trim(); if (!kullanici) { k.focus(); ilet('Kullanıcı adınızı yazın.'); } if (!s.g.value) { s.g.focus(); ilet('Şifrenizi yazın.'); }
      const { paket } = await iste('POST giris/sifre', { kullanici, k: await ozetle(kullanici, s.g.value) }, { sessiz: true }); ikinci(paket);
    }), h('details', { class: 'yardim' }, h('summary', null, 'Şifremi unuttum'), h('p', null, 'Sitede sahip yetkisi olan başka biri, Güvenlik bölümünden size sıfırlama bağlantısı gönderebilir. Güvenlik için e-postayla şifre yenileme yoktur.')));
  };
  const ikinci = (paket, yedek = false) => {
    const g = yedek ? h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 14, placeholder: 'ABCDE-12345' }) : kodKutusu(), kalsin = h('input', { type: 'checkbox' });
    const f = form([alan(yedek ? 'Yedek kod' : 'Telefonunuzdaki kod', g, { ipucu: yedek ? 'Hesabı açarken kaydettiğiniz kodlardan biri. Her kod bir kez geçer.' : 'Doğrulama uygulamasında emreipekci.com için görünen 6 hane.' }), h('label', { class: 'onay' }, kalsin, h('span', null, 'Bu cihazda 30 gün açık kalsın', h('small', null, 'Yalnız kendi cihazınızda işaretleyin.')))], 'Devam et', async () => {
      if (yedek ? !g.value.trim() : rakam(g.value).length !== 6) { g.focus(); ilet(yedek ? 'Yedek kodu yazın.' : '6 haneli kodu yazın.'); }
      try {
        const r = await iste('POST giris/kod', { paket, kalsin: kalsin.checked, ...(yedek ? { yedek: g.value } : { kod: rakam(g.value) }) }, { sessiz: true });
        if (r.yedekKalan !== undefined) haber(r.yedekKalan ? `Yedek kod kullanıldı, ${r.yedekKalan} kod kaldı.` : 'Son yedek kodunuzu kullandınız. Güvenlik bölümünden yenilerini alın.', r.yedekKalan > 2 ? 'iyi' : 'kotu');
        await bitti(r.hesap);
      } catch (x) { if (x.ek?.bastan) return birinci(x.message); g.select(); throw x; }
    });
    if (!yedek) g.addEventListener('input', () => { if (rakam(g.value).length === 6) f.gonder(); });
    koy(g, h('h1', null, baslik), f, h('p', { class: 'adim-alt' }, h('button', { type: 'button', class: 'bag', onclick: () => ikinci(paket, !yedek) }, yedek ? 'Telefonumdaki kodu yazacağım' : 'Telefonum yanımda değil, yedek kod kullanacağım'), h('button', { type: 'button', class: 'bag', onclick: () => birinci() }, 'Başa dön')));
  };
  birinci(); return yer;
}

/** Tam sayfa giriş. Giriş yapılınca hazirla(hesap) paneli arkaya kurar, sonra kapılar açılır. */
export function girisEkrani(kok, hazirla) {
  const k = kapak(null); k.d.addEventListener('olmadi', k.sars); k.kagit.append(girisFormu(async (hesap) => { await hazirla(hesap); await k.ac(); })); kok.append(k.d); k.d.querySelector('input')?.focus();
}

/** Çalışırken oturum kapandı ya da şifre yeniden soruluyor: yazılanlar kaybolmadan pencere içinde giriş */
export function kapilariKur(hesap) {
  kapi.giris = () => new Promise((ok, no) => {
    let tamam = false; const p = pencere('Oturumunuz kapandı', [h('p', null, 'Yazdıklarınız duruyor. Giriş yapınca kaldığınız yerden sürer.'), girisFormu(async (y) => { if (y.no !== hesap.no) return location.assign('/yonetim'); tamam = true; p.kapat(); }, { baslik: '', kullanici: hesap.kullanici })], { sinif: 'dar', kapaninca: () => (tamam ? ok() : no({ vazgecildi: true, message: 'Oturum kapalı.' })) });
    p.d.querySelector('input[type=password]')?.focus();
  });
  kapi.dogrula = () => new Promise((ok, no) => {
    let tamam = false; const s = sifreAlani('Şifre');
    formPenceresi('Şifrenizi yeniden yazın', [h('p', null, 'Hassas bir işlem yapmak üzeresiniz.'), h('input', { type: 'text', autocomplete: 'username', value: hesap.kullanici, hidden: true, tabindex: -1 }), s.a], 'Devam et', async () => { if (!s.g.value) ilet('Şifrenizi yazın.'); await iste('POST dogrula', { k: await ozetle(hesap.kullanici, s.g.value) }); tamam = true; }, { sinif: 'dar' }).d.addEventListener('close', () => (tamam ? ok() : no({ vazgecildi: true, message: 'Vazgeçildi.' })));
    s.g.focus();
  });
}

/* ---------- ilk kurulum, davet, sıfırlama ---------- */
/** /yonetim/kurulum#kod bağlantısı */
export async function kurulumEkrani(kok, kod, hazirla) {
  const k = kapak(null); kok.append(k.d);
  const yer = k.kagit, koy = (odak, ...D) => { yer.replaceChildren(h('div', { class: 'adim' }, D)); k.d.querySelector('.kagit-yer').scrollTop = 0; (odak || yer.querySelector('h1'))?.focus(); };
  const bas = (n, ad) => [h('p', { class: 'kacinci' }, `${n}. adım, toplam 3`), h('h1', { tabindex: -1 }, ad)];
  const durdu = (x) => koy(null, h('h1', { tabindex: -1 }, 'Bağlantı açılamadı'), h('p', null, x.message), h('div', { class: 'dugmeler' }, h('button', { type: 'button', class: 'dugme petrol', onclick: () => basla() }, 'Yeniden dene'), h('a', { class: 'dugme cizgi', href: '/yonetim' }, 'Giriş sayfası')));
  let b, bilgi = {};
  async function basla() { koy(null, h('h1', { tabindex: -1 }, 'Bağlantı açılıyor…')); try { b = await iste('POST kurulum/basla', { kod }, { sessiz: true }); } catch (x) { return durdu(x); } bilgi = { ad: bilgi.ad ?? b.ad, kullanici: b.kullanici || bilgi.kullanici || '' }; sifreAdimi(); }

  function sifreAdimi(hata) {
    const yenile = b.tur === 'sifirla', ad = h('input', { type: 'text', autocomplete: 'name', maxlength: 80, value: bilgi.ad || '' }), kul = h('input', { type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 32, value: bilgi.kullanici, ...(yenile ? { readonly: true } : {}) });
    const s = yeniSifre(() => [ad.value, kul.value]);
    const f = form([!yenile && alan('Adınız', ad, { ipucu: 'Yönetim sayfasında görünür, sitede görünmez.' }), alan('Kullanıcı adı', kul, yenile ? {} : { ipucu: 'En az 3 karakter: harf, rakam, nokta ya da tire.' }), s.dugum], 'Devam et', async () => {
      bilgi = { ad: ad.value.trim(), kullanici: kul.value.trim() };
      if (!yenile && bilgi.ad.length < 2) { ad.focus(); ilet('Adınızı yazın.'); } if (bilgi.kullanici.length < 3) { kul.focus(); ilet('Kullanıcı adı en az 3 karakter olmalı.'); }
      bilgi.k = await sifreOzeti(s.al(), b.tuz, b.yineleme); await telefonAdimi();
    });
    koy(yenile ? null : ad, ...bas(1, yenile ? 'Yeni şifrenizi belirleyin' : 'Kullanıcı adı ve şifre'), hata && h('p', { class: 'hata' }, hata), h('p', null, yenile ? `Merhaba ${b.ad}. Şifreniz ve telefonunuz baştan kurulacak, eskileri geçersiz olacak.` : 'Şifrenizi yalnız siz bileceksiniz. Siteye gönderilmez; tarayıcınız onu geri çevrilemeyen bir özete çevirir.'), f);
  }
  async function telefonAdimi() {
    const g = kodKutusu(), f = form([await telefonKur(bilgi.kullanici, b.gizli), alan('Uygulamadaki 6 haneli kod', g)], yenileMi() ? 'Şifreyi yenile' : 'Hesabı aç', async () => {
      if (rakam(g.value).length !== 6) { g.focus(); ilet('6 haneli kodu yazın.'); }
      try { const r = await iste('POST kurulum/bitir', { kod, paket: b.paket, ad: bilgi.ad, kullanici: bilgi.kullanici, k: bilgi.k, totp: rakam(g.value) }, { sessiz: true }); bilgi.k = null; history.replaceState(null, '', '/yonetim'); kodAdimi(r); }
      catch (x) { if (x.ek?.bastan) return basla(); if (x.ek?.alan === 'kullanici' || x.ek?.alan === 'ad') return sifreAdimi(x.message); g.select(); throw x; }
    }, h('button', { type: 'button', class: 'dugme cizgi', onclick: () => sifreAdimi() }, 'Geri'));
    koy(null, ...bas(2, 'Telefonunuzu bağlayın'), h('p', null, 'Girişte şifrenizin yanında telefonunuzdaki kod da sorulur. Şifreniz çalınsa bile siteye kimse giremez.'), f);
  }
  const yenileMi = () => b.tur === 'sifirla';
  function kodAdimi(r) { koy(null, ...bas(3, 'Yedek kodlarınızı saklayın'), ...yedekKodlar(r.kodlar, async (e) => { e.currentTarget.disabled = true; await hazirla(r.hesap); await k.ac(); }, 'Yönetim sayfasını aç')); }
  await basla();
}
