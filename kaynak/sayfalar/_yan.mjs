// Haber ve yazı sayfalarının yanındaki site içi menüler. Her menünün başlığı küçük bir konteynerdir, altında açıldığı bölümün bağlantıları durur.
// Kısa yazının yanına az, uzun yazının yanına çok menü gelir; sütun boyunca yayılır ve kaydırırken ekranda kalırlar (css/icerik.css, .yazi-yan).
// Yönetimdeki Ayarlar bölümünden tek tek kapatılabilirler (veri/site.mjs, YAN_MENU).
import { KONULAR, tarih } from '../veri/konu.mjs';
import { ARACLAR, TERCIH, YAN_MENU } from '../veri/site.mjs';
import { r, kutuRenk, konuKutu, koyuYazi } from '../veri/renk.mjs';
import { kacir, sade, sozcukler } from '../js/parca/metin.js';

const duzMetin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot);/g, ' ');

/** Yazının geniş ekranda kaplayacağı yaklaşık boy, piksel */
export function yaziBoyu(html) {
  let b = 0; const topla = (re, f) => { html = html.replace(re, (...m) => { b += f(...m); return ' '; }); }, satir = (h, n) => Math.ceil(duzMetin(h).trim().length / n);
  topla(/<table[\s\S]*?<\/table>/g, (m) => 40 + m.split('<tr').length * 44);
  topla(/<img[^>]*>/g, (m) => { const [en, boy] = ['width', 'height'].map((k) => +m.match(new RegExp(` ${k}="(\\d+)"`))?.[1]); return 40 + (en && boy ? (Math.min(en, 640) / en) * boy : 380); });
  topla(/<div class="video">[\s\S]*?<\/div>/g, () => 400);
  topla(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/g, (_, h) => 48 + satir(h, 34) * 34);
  topla(/<p[^>]*>([\s\S]*?)<\/p>/g, (_, h) => 20 + satir(h, 82) * 29.5);
  return b;
}

/* ---------- içeriğe göre seçim ---------- */
/** Haberin konusunu ele veren sözcükler */
const KONU_SOZ = {
  D: ['deniz', 'liman', 'gemi', 'konteyner', 'armator', 'denizcilik', 'rihtim', 'kanal'], K: ['karayolu', 'kara yolu', 'kamyon', 'tir ', 'dorse', 'otoyol'], H: ['havayolu', 'hava yolu', 'ucak', 'hava kargo', 'havalimani', 'havacilik'],
  R: ['demiryolu', 'demir yolu', 'tren', 'vagon', 'lokomotif'], M: ['intermodal', 'multimodal', 'kombine tasima'], T: ['tedarik'], P: ['depo', 'antrepo', 'stok', 'raf '], Y: ['yesil', 'karbon', 'emisyon', 'surdurulebilir', 'cevre'],
  U: ['gumruk', 'ihracat', 'ithalat', 'mevzuat'], S: ['seminer', 'konferans', 'kongre', 'panel', 'calistay', 'soylesi'], O: ['ogrenci', 'universite', 'tercih', 'bolum', 'staj', 'mezun'],
};
/** Haberin metnine en yakın yazılar: konusu tutan ve başlığındaki seyrek sözcükler metinde geçenler. Yakın yazı yoksa en yeniler */
export function yakinYazilar(v, baslik, metin, n = 4) {
  const M = ` ${sozcukler(metin).join(' ')} `, B = ` ${sozcukler(baslik).join(' ')} `, say = (m, s) => m.split(` ${s}`).length - 1;
  const konu = Object.entries(KONU_SOZ).map(([k, L]) => [k, L.reduce((t, s) => t + Math.min(6, say(M, s)) + 4 * say(B, s), 0)]).filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 2), enCok = konu[0]?.[1] || 1;
  const kok = (s) => s.slice(0, 6), basliklar = v.yazilar.map((y) => new Set(sozcukler(y[0]).filter((s) => s.length > 4).map(kok))), sayi = {}; for (const S of basliklar) for (const s of S) sayi[s] = (sayi[s] || 0) + 1;
  const L = v.yazilar.map((y, i) => [y, konu.reduce((t, [k, p]) => t + (y[2].includes(k) ? (3 * p) / enCok : 0), 0) + [...basliklar[i]].reduce((t, s) => t + (say(M, s) ? Math.log(v.n / sayi[s]) / 3 : 0), 0) + (y[3] > '2015' ? 0.4 : 0)]).sort((a, b) => b[1] - a[1]);
  return { yazilar: (L[0]?.[1] > 1.5 ? L.slice(0, n).map((x) => x[0]) : v.yazilar.slice(0, n)), konu: konu[0]?.[0] || null };
}

const RUTIN = new Set(['Lojistik']); // her yazıda geçer
const kisaltma = (s) => s.length < 6 && s === s.toLocaleUpperCase('tr') && /\p{L}/u.test(s);
/** Metinde geçen sözlük terimleri, geçiş sırasıyla */
export function gecenTerimler(v, metin) {
  const S = ` ${sade(metin).replace(/[^a-z0-9]+/g, ' ')} `;
  return v.sozluk.filter((t) => !RUTIN.has(t[0])).map((t) => {
    const ilk = t[0].split(' ')[0], ad = [t[0], ...String(t[1] || '').split(','), ...(kisaltma(ilk) ? [ilk] : [])].map((s) => s.trim()).filter((s) => s.length > 2);
    const yer = ad.map((s) => (kisaltma(s) ? metin.search(new RegExp(`(?<![\\p{L}\\d])${s.replace(/[/\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'u')) : S.indexOf(` ${sade(s).replace(/[^a-z0-9]+/g, ' ').trim()}`))).filter((i) => i >= 0);
    return yer.length ? [Math.min(...yer), t] : null;
  }).filter(Boolean).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

/* ---------- menüler ---------- */
const kutu = (k, ad, stil, ic, { koyu = false, etiket = 'nav' } = {}) => `<div class="yan-yer"><${etiket} class="yan yan-${k}" aria-labelledby="yan-${k}"><div class="kutu yan-kutu${koyu ? ' koyu-yazi' : ''}" style="${stil}"><h2 id="yan-${k}">${ad}</h2></div>${ic}</${etiket}></div>`;
const ana = '--renk:var(--kirmizi);--kyz:var(--kirmizi-y);--c:url(#r-kirmizi)';
const terimAdresi = (t) => `sozluk.html#${sade(t[0]).replace(/[^a-z0-9]+/g, '-')}`;
const SIRA = ['D', 'K', 'H', 'R', 'M', 'P', 'T', 'Y', 'U', 'N', 'O', 'Q'];

const YUKLE = ARACLAR.find((a) => a.dosya === 'konteyner-yukleme.html');
const MENU = {
  yazilar: (v, L, ad, konu) => L.length && { boy: 50 + L.length * 84, html: kutu('ilgili', ad, konu ? konuKutu(konu) : kutuRenk('yazilar'), `<ul class="yan-liste">${L.map((y) => `<li><a ${v.git(v.adres(y[1]))} style="${r(y[2][0])}"><b>${kacir(y[0])}</b><time datetime="${y[3]}">${tarih(y[3])}</time></a></li>`).join('')}</ul>`, { koyu: !!konu && koyuYazi(v.gorunum?.konu?.[konu] || KONULAR[konu][2]) }) },
  haberler: (v, L, ad) => L.length && { boy: 50 + L.length * 92, html: kutu('haberler', ad, kutuRenk('haberler'), `<ul class="yan-liste yan-haber">${L.map((h) => `<li><a href="/haber/${h.kisa}/">${h.gorsel ? `<img src="${kacir(h.gorsel)}" alt="" loading="lazy" decoding="async" width="72" height="72">` : ''}<span><b>${kacir(h.baslik)}</b><time datetime="${h.tarih}">${tarih(h.tarih)}</time></span></a></li>`).join('')}</ul>`) },
  terim: (v, L) => { // tanımlar hocanın onayından geçmediyse yalnız adları görünür, sözlük sayfası taslak olduklarını söyler
    if (L.length < 2) return null; // tek terim menü olmaz
    if (v.ayar.sozlukOnayli) { const T = L.slice(0, 3); return { boy: 50 + T.length * 125, html: kutu('terim', 'Geçen terimler', kutuRenk('sozluk'), `<ul class="yan-liste yan-tanim">${T.map((t) => `<li><a href="${terimAdresi(t)}" style="${r(t[3])}"><b>${kacir(t[0])}</b><span>${kacir(t[2])}</span></a></li>`).join('')}</ul>`) }; }
    const T = L.slice(0, 7); return { boy: 80 + Math.ceil(T.length / 1.7) * 44, html: kutu('terim', 'Geçen terimler', kutuRenk('sozluk'), `<ul class="yan-konu">${T.map((t) => `<li><a href="${terimAdresi(t)}" style="${r(t[3])}">${kacir(t[0])}</a></li>`).join('')}</ul>`) };
  },
  tercih: (v, simdi) => { const L = TERCIH.filter(([s]) => s !== simdi && v.yazi(s)).slice(0, 5); return L.length > 1 && { boy: 75 + L.length * 52, html: kutu('tercih', v.metin('ogrencib'), ana, `<ul class="yan-liste">${L.map(([s, ad]) => `<li><a ${v.git(v.adres(s))} style="${r('O')}"><b>${ad}</b></a></li>`).join('')}</ul>`) }; },
  araclar: () => ({ boy: 455, html: kutu('araclar', 'Araçlar', kutuRenk('araclar'), `<a class="yan-arac" href="${YUKLE.dosya}"><img src="varlik/gorsel/yukleme.webp" alt="" width="1200" height="800" loading="lazy" decoding="async"><b>${YUKLE.ad}</b><span>${YUKLE.kisa}</span></a><ul class="yan-liste">${ARACLAR.filter((a) => a !== YUKLE).slice(0, 3).map((a) => `<li><a href="${a.dosya}"><b>${a.ad}</b></a></li>`).join('')}<li><a href="araclar.html"><b>Bütün araçlar</b></a></li></ul>`) }),
  konular: (v, tercihVar) => ({ boy: 380, html: kutu('konular', 'Konular', tercihVar ? kutuRenk('yazilar') : ana, `<ul class="yan-konu">${SIRA.map((k) => [k, v.konuSay(k)]).filter((x) => x[1]).map(([k, n]) => `<li><a href="yazilar.html#${KONULAR[k][1]}" style="${r(k)}">${KONULAR[k][0]} <span>${n}</span></a></li>`).join('')}</ul>`) }),
  sor: () => ({ boy: 180, html: kutu('sor', 'Soru sor', kutuRenk('soru'), '<div class="yan-ic"><p>Aklınıza takılan bir şey mi var?</p><p><a class="dugme petrol" href="soru-sor.html">Emre Hoca’ya sorun</a></p></div>', { etiket: 'section' }) }),
};
const ARA = 32;

/** İlk menü ile soru kutusu her zaman gelir; aradakiler sırayla, yazının boyuna sığdıkça */
function sec(boy, L) {
  L = L.filter(Boolean); if (L.length < 3) return L;
  let kalan = boy - L[0].boy - L.at(-1).boy - ARA; return L.filter((m, i) => { if (!i || i === L.length - 1) return true; if (m.boy + ARA > kalan) return false; kalan -= m.boy + ARA; return true; });
}
const yan = (S) => (S.length ? `<aside class="yazi-yan" aria-label="Sitede gezinin">${S.map((m) => m.html).join('')}</aside>` : '');
const acik = (v) => Object.fromEntries(YAN_MENU.map(([k]) => [k, v.ayar.yan?.[k] !== false]));

/** Haberin yanı. ek: metnin dışında kalan kapak görselinin boyu */
export function haberYani(v, y, ek = 0) {
  const A = acik(v), metin = `${y.baslik}. ${duzMetin(y.html)}`, yakin = yakinYazilar(v, y.baslik, metin);
  return yan(sec(yaziBoyu(y.html) + ek, [
    A.ilgili && MENU.yazilar(v, yakin.yazilar, 'İlgili yazılar', yakin.konu),
    A.terim && MENU.terim(v, gecenTerimler(v, metin)),
    A.araclar && MENU.araclar(),
    A.konular && MENU.konular(v),
    A.sor && MENU.sor(),
  ]));
}
/** Yazının yanı */
export function yaziYani(v, y) {
  const A = acik(v), K = [...y.konu].filter((k) => KONULAR[k]), tercih = A.tercih && K.some((k) => k === 'O' || k === 'Q') && MENU.tercih(v, y.kisa), metin = `${y.baslik}. ${duzMetin(y.html)}`;
  const ayni = y.benzer || [], terimler = A.terim && gecenTerimler(v, metin);
  const kur = (L, ad) => sec(yaziBoyu(y.html) + (y.yorum?.length ? 90 : 0), [
    A.ilgili && MENU.yazilar(v, L.slice(0, 4), ad, K[0]),
    tercih,
    terimler && MENU.terim(v, terimler),
    A.haberler && MENU.haberler(v, v.haberler.slice(0, 3), 'Son haberler'),
    A.araclar && MENU.araclar(),
    A.konular && MENU.konular(v, !!tercih),
    A.sor && MENU.sor(),
  ]);
  if (ayni.length < 2) return yan(kur(yakinYazilar(v, y.baslik, metin, 5).yazilar.filter((x) => x[1] !== y.kisa), 'İlgili yazılar')); // konusunda başka yazı yoksa metne en yakınlar
  const S = kur(ayni, 'Aynı konuda'); if (!tercih || !S.includes(tercih)) return yan(S);
  const baska = ayni.filter((x) => !TERCIH.some(([s]) => s === x[1])); return yan(kur(baska.length > 1 ? baska : ayni, 'Aynı konuda')); // tercih menüsündekiler bir daha yazılmaz
}
