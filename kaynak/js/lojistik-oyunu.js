// Lojistik oyunu: şirket kuruluşu, iş panosu ve bir işin siparişten teslime akışı.
// Kurallar parca/oyun-kural.js'te, üç boyutlu sahne sahne/oyun.js'te; burası ekranları kurar ve ikisini sırayla çağırır.
import * as K from './parca/oyun-kural.js';
import { ISLER, YER, MOD, ARAC, ARACLARI, YUK, EVRAK } from './parca/oyun-kural.js';
import { SIRKET_RENK, ACILIR, DENIZ_NOT } from '../veri/oyun.mjs';
import { konusma, belge, isEmri, serit, aracCizim, yildizlar, gorsel } from './parca/oyun-ekran.js';
import { kurulus, sirketRengi } from './parca/oyun-kurulus.js';
import { oyunHarita } from './parca/oyun-harita.js';
import { sesKur } from './parca/oyun-ses.js';
import { renk, temaDegisince, SAM } from './parca/tema.js';
import { kacir, sayi, BUYUK } from './parca/metin.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const oy = $('#oy'), panel = $('[data-panel]', oy), kap = $('[data-sahne]', oy), tuval = $('canvas', kap), alt = $('[data-alt]', oy), ust = $('[data-ust]', oy), kart = $('#oy-belge'), birakK = $('#oy-birak');
const OKU = JSON.parse(oy.dataset.oku || '{}'); // işin sonunda önerilen yazılar: sayfa yalnız yayında olanları yazar
const SAKIN = matchMedia('(prefers-reduced-motion: reduce)').matches, { avro, gunYaz } = K;

/* ---------- kayıt: yalnız bu tarayıcıda ---------- */
const ANAHTAR = 'lojistik-oyunu'; let kayit = { ad: '', renk: 'kirmizi', isler: {}, serbest: 0, serbestKar: 0, hizli: false, ses: false };
try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k && typeof k === 'object') { kayit = { ...kayit, ...k, isler: { ...k.isler } }; if (!SIRKET_RENK.some((r) => r[0] === kayit.renk)) kayit.renk = 'kirmizi'; } } catch { /* kayıt okunamazsa baştan başlanır */ }
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* saklanamazsa oyun yine sürer */ } };
const biten = () => ISLER.filter((i) => kayit.isler[i.kimlik]).length, yildiz = () => ISLER.reduce((s, i) => s + (kayit.isler[i.kimlik]?.n || 0), 0), kasa = () => ISLER.reduce((s, i) => s + (kayit.isler[i.kimlik]?.kar || 0), kayit.serbestKar);
const renkKodu = () => SIRKET_RENK.find((r) => r[0] === kayit.renk)[2], sirketAdi = () => BUYUK(kayit.ad.trim());

/* ---------- sahne: üç boyut açılana kadar, açılamazsa hep, aynı adımlar durgun resimlerle geçer ---------- */
const ses = sesKur(), HIZ = () => (kayit.hizli ? 2.6 : 1); let kosu = 0, hiz = HIZ();
const bekle = (ms) => { const bu = kosu; return new Promise((c) => setTimeout(() => bu === kosu && c(), ms)); };
const UZUN = { arac: 500, yukle: 1800, kapa: 300, gumruge: 1100, masa: 200, evrakVer: 250, bak: 420, muayene: 600, gec: 300, cikis: 1200, sonraki: 500, yola: 1500, surdur: 1200, teslim: 900 };
const RESIM = { avlu: (n, o) => (o?.yakin ? '' : 'depo'), arac: () => 'depo', yukle: () => 'yukleme', gumruge: () => 'gumruk', cikis: (m) => (m === 'kara' ? '' : `cikis-${m}`), sonraki: () => 'cikis-hava', yola: (m) => `yol-${m}`, teslim: () => 'teslim' }, afis = $('.oy-afis', kap);
function resimle(ad) { if (!ad || afis.dataset.ad === ad) return; afis.dataset.ad = ad; const r = new Image(); r.src = new URL(`../gorsel/oyun/${ad}.webp`, import.meta.url).href; r.decode().then(() => { if (afis.dataset.ad === ad) { $('source', kap)?.remove(); afis.src = r.src; } }, () => {}); }
const DUZ = new Proxy({}, { get: (_, k) => (k === 'sayac' ? (sure, f) => ilerlet(sure * 320, f) : k === 'yukle' ? ({ sayac }) => { resimle('yukleme'); return ilerlet(UZUN.yukle, sayac); } : (...a) => { resimle(RESIM[k]?.(...a)); return UZUN[k] ? bekle(UZUN[k] / (hiz > 20 ? 20 : hiz)) : Promise.resolve(); }) });
function ilerlet(ms, f) { const bu = kosu, t0 = performance.now(), son = ms / (hiz > 20 ? 20 : hiz); return new Promise((c) => { const g = (t) => { if (bu !== kosu) return; const q = Math.min(1, Math.max(0, (t - t0) / son)); f(q); q < 1 ? requestAnimationFrame(g) : c(); }; requestAnimationFrame(g); }); }
let S = DUZ, gelen = null, D = null;
/** Hazır olan sahneye yalnız iş başlamamışken geçilir */
const sahneyeGec = () => { if (gelen && (!D || !D.arac)) { S = gelen; gelen = null; S.hiz(hiz); S.sirket(sirketAdi() || 'ŞİRKETİNİZ', renkKodu()); S.avlu(biten(), { yakin: oy.dataset.ekran === 'kurulus', hemen: true }); if (D?.mod === 'hava') D.gelis = S.arac('kamyon', {}); const s = S; s.ilkKare().then(() => { if (S === s) kap.classList.add('hazir'); }); /* o ana kadar durgun resim görünür */ } };
const hizla = (n) => { hiz = n; S.hiz(n); };

/* ---------- ekran ---------- */
let kok = $('.oy-ekran', panel), acildi = false;
const basaDon = () => { const u = $('.ust')?.offsetHeight || 0, y = Math.max(0, Math.round(oy.getBoundingClientRect().top + scrollY - u)); if (document.fullscreenElement === oy) panel.scrollTop = 0; else if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); };
/** Paneli değiştirir. izle: sahne oynuyor, telefonda büyür, hız düğmeleri görünür */
function ekran(ad, html, { izle = false } = {}) {
  oy.dataset.ekran = ad; oy.toggleAttribute('data-izle', izle); alt.textContent = ''; if (!izle && hiz > 20) hizla(HIZ());
  const y = document.createElement('div'); y.className = 'oy-ekran'; y.innerHTML = html; kok.replaceWith(y); kok = y; if (acildi) { basaDon(); $('h2', kok)?.focus({ preventScroll: true }); } acildi = true; return kok;
}
/** Seçiciye uyan düğmeye basılmasını bekler. Ekran değişince eski dinleyiciler de gider */
const tik = (sec, k = kok) => new Promise((c) => { const f = (e) => { const b = e.target.closest(sec); if (b && k.contains(b) && !b.disabled) { k.removeEventListener('click', f); if (b.matches('.dugme')) b.disabled = true; c(b); } }; k.addEventListener('click', f); });
const gor = (e) => e?.scrollIntoView({ block: 'nearest', behavior: SAKIN ? 'instant' : 'smooth' });
const izleBitti = () => (SAKIN && S !== DUZ ? bekle(1300) : Promise.resolve());

/* ---------- üst gösterge ---------- */
const ADIM = ['Sipariş', 'Araç', 'Yükleme', 'Gümrük', 'Yol', 'Teslim'], adimlar = (is) => (is.ithalat ? ['Sipariş', 'Araç', 'Yükleme', 'Yol', 'Gümrük', 'Teslim'] : ADIM);
function adim(ad) { const L = adimlar(D.is), n = L.indexOf(ad); ust.hidden = false; $('[data-adim]', ust).innerHTML = L.map((a, i) => `<li class="${i < n ? 'bitti' : i === n ? 'simdi' : ''}"${i === n ? ' aria-current="step"' : ''}><span>${a}</span></li>`).join(''); goster(); }
function goster() { const g = $('[data-gun]', ust), k = $('[data-kar]', ust), h = D.mod && D.arac ? K.hesapla(D.is, D) : null; g.innerHTML = `<b>${sayi(D.gun, 1)}</b> / ${sayi(D.is.sure)} gün`; g.classList.toggle('kotu', D.gun > D.is.sure + 0.05); k.innerHTML = h ? `Kâr <b>${avro(h.kar)}</b>` : `Ücret <b>${avro(D.is.gelir)}</b>`; k.classList.toggle('kotu', !!h && h.kar < 0); }
const masraf = (ad, para, gun = 0) => { if (para) D.ceza.push([ad, para]); D.gun += gun; goster(); };
const ogren = (s) => { if (s && !D.not.includes(s)) D.not.push(s); };
const etki = (gun, para) => [gun ? `+${gunYaz(gun)}` : '', para ? `${para > 0 ? '+' : ''}${avro(para)}` : ''].filter(Boolean).map((x) => `<em>${x}</em>`).join('');

/* ---------- kuruluş ve iş panosu ---------- */
function kur(duzenle) {
  if (duzenle || !$('[data-kur]', kok)) { ekran('kurulus', kurulus({ ...kayit, duzenle }).replace(/^<div class="oy-ekran">|<\/div>$/g, '')); } ust.hidden = true; const F = $('[data-kur]', kok), E = F.elements, eski = { ad: kayit.ad, renk: kayit.renk };
  const dene = () => S.sirket(BUYUK(E.ad.value.trim()) || 'ŞİRKETİNİZ', SIRKET_RENK.find((r) => r[0] === E.renk.value)[2]); S.avlu(biten(), { yakin: true }); dene();
  F.addEventListener('input', () => { dene(); $('[data-hata]', F).hidden = true; });
  F.addEventListener('submit', (e) => { e.preventDefault(); const ad = E.ad.value.trim().replace(/\s+/g, ' '); if (!ad) { $('[data-hata]', F).hidden = false; E.ad.focus(); return; } kayit.ad = ad; kayit.renk = E.renk.value; sakla(); ses.cal('korna'); pano(); });
  $('[data-vazgec]', F)?.addEventListener('click', () => { Object.assign(kayit, eski); pano(); });
}
const isSatiri = (is, i) => {
  const b = kayit.isler[is.kimlik], acik = K.acikMi(i, biten()), y = YUK[is.yuk], kutu = `<i class="oy-kutu ${b ? 'dolu' : acik ? 'acik' : 'kilit'}"${b ? ` style="${sirketRengi(kayit.renk)}"` : ''} aria-hidden="true"></i>`, alt_ = `${YER[is.n].ad} – ${YER[is.v].ad}, ${y.kisa.toLocaleLowerCase('tr')}`;
  return acik ? `<li><button type="button" data-is="${i}">${kutu}<span><b>${is.ad}</b><small>${alt_}</small></span>${b ? yildizlar(b.n) : `<span class="oy-yeni">${sayi(is.sure)} gün<br>${avro(is.gelir)}</span>`}</button></li>` : `<li class="kilitli"><div>${kutu}<span><b>${is.ad}</b><small>${sayi(ACILIR[i])} iş bitince açılır</small></span></div></li>`;
};
async function pano() {
  kosu++; S.birak?.(); D = null; ust.hidden = true; sahneyeGec(); const y = yildiz(), d = K.duzey(y), n = biten();
  ekran('pano', `<h2 tabindex="-1" class="oy-sirket">${kacir(kayit.ad)}</h2>
<p class="oy-durum"><b>${d.ad}</b><span>${sayi(y)} / ${ISLER.length * 3} yıldız</span><span>Toplam kâr ${avro(kasa())}</span></p>
<i class="oy-cubuk" style="--p:${(100 * Math.min(1, y / (d.sonraki?.[0] || y || 1))).toFixed(0)}%" aria-hidden="true"></i>${d.sonraki ? `<p class="oy-ince">${d.sonraki[1]} olmak için ${sayi(d.sonraki[0] - y)} yıldız daha gerekiyor.</p>` : '<p class="oy-ince">En üst göreve geldiniz.</p>'}
<h3>İş panosu</h3>
<ol class="oy-isler">${ISLER.map(isSatiri).join('')}</ol>
<div class="oy-serbest">${n >= 3 ? `<button type="button" class="dugme petrol" data-serbest>Serbest iş al</button><p>Rastgele bir sipariş gelir. Yükü, ülkesi ve teslim şekli her seferinde değişir.</p>` : `<p>Üç iş bitince serbest işler de açılır: yükü, ülkesi, teslim şekli her seferinde değişen siparişler.</p>`}</div>
<p class="oy-ayar"><button type="button" data-duzenle>Adı ve rengi değiştir</button><button type="button" data-sifirla>Baştan başla</button></p>`);
  S.sirket(sirketAdi(), renkKodu()); S.avlu(n);
  const b = await tik('[data-is], [data-serbest], [data-duzenle], [data-sifirla]');
  if (b.dataset.is) return isiYap(ISLER[b.dataset.is], +b.dataset.is); if ('duzenle' in b.dataset) return kur(true);
  if ('serbest' in b.dataset) { let is = null; for (let t = (Date.now() % 1e6) + kayit.serbest * 7; !is; t += 13) is = K.serbest(t); return isiYap(is, 20 + kayit.serbest); }
  const p = b.closest('p'); p.innerHTML = '<span>Bütün işler ve yıldızlar silinecek.</span><button type="button" data-evet>Evet, sil</button><button type="button" data-hayir>Vazgeç</button>'; $('[data-hayir]', p).focus();
  if ('evet' in (await tik('[data-evet], [data-hayir]')).dataset) { kayit = { ...kayit, isler: {}, serbest: 0, serbestKar: 0 }; sakla(); } pano();
}

/* ---------- bir işin akışı ---------- */
async function isiYap(is, sira) {
  D = { is, sira, y: YUK[is.yuk], gun: 0, ceza: [], evrakHata: 0, planHata: 0, not: [], tohum: sira * 31 + 5 }; sahneyeGec(); S.sirket(sirketAdi(), renkKodu());
  await siparis(); await aracSec(); await talimatVer(); await yukle(); if (is.ithalat) { await cikis(); await yol(); await gumruk(); } else { await gumruk(); await cikis(); await yol(); } await varis(); await karne();
}
const pay = (q) => { D.gun += K.HAZIRLIK[D.mod] * q; goster(); };

/* sipariş ve taşıma yolu */
async function siparis() {
  const { is, y } = D, n = YER[is.n], v = YER[is.v], Y = K.yollar(is), yl = K.yolu(is); adim('Sipariş');
  ekran('siparis', `<h2 tabindex="-1">${is.ad}</h2>
${konusma('musteri', is.mektup, { ad: is.musteri })}
<dl class="oy-bilgi">${[['Yük', `${sayi(y.kap)} ${y.birim} ${y.ad}`], ['Ağırlık', K.kg(y.kg)], ['Hacim', K.m3(y.m3)], ['Süre', `${sayi(is.sure)} gün`], ['Alacağınız ücret', avro(is.gelir)], ['Teslim şekli', K.teslimYaz(is) || 'Satış yok, mal dönecek', ' data-teslim']].map(([a, b, ek = '']) => `<div><dt>${a}</dt><dd${ek}>${b}</dd></div>`).join('')}</dl>
<h3 id="oy-yol-b">Hangi yoldan gitsin?</h3>
<canvas class="oy-harita" role="img" aria-label="${n.ad} ile ${v.ad} arasındaki yolların haritası"></canvas>
<div class="oy-yollar" role="radiogroup" aria-labelledby="oy-yol-b"><p class="oy-yol-bas" aria-hidden="true"><span></span><span>Süre</span><span>Navlun</span><span>CO₂</span></p>${Y.map((s) => (s.engel ? `<div class="oy-yol kapali"><b><i style="--r:var(--yol-${s.mod});--c:url(#yl-${s.mod})"></i>${MOD[s.mod].ad}</b><p>${s.engel}</p></div>` : `<label class="oy-yol"><input type="radio" name="mod" value="${s.mod}"><span><b><i style="--r:var(--yol-${s.mod});--c:url(#yl-${s.mod})"></i>${MOD[s.mod].ad}</b><em><span class="gizli">Süre </span>${gunYaz(s.gun)}</em><em><span class="gizli">Navlun </span>${avro(s.para)}</em><em><span class="gizli">Salım </span>${s.co2 < 950 ? K.kg(Math.round(s.co2)) : `${sayi(s.co2 / 1000, 1)}\u00a0t`}</em></span></label>`)).join('')}</div>
<p class="oy-not" data-not aria-live="polite">Haritada görmek için bir yola dokunun.</p>
<div class="oy-eylem"><button type="button" class="dugme kirmizi" data-gonder disabled>Yolu seçin</button></div>`);
  const h = oyunHarita($('.oy-harita', kok), [n, v], Object.fromEntries(Y.filter((s) => !s.engel).map((s) => [s.mod, yl[s.mod].d]))), g = $('[data-gonder]', kok); D.harita = h;
  kok.addEventListener('change', (e) => { const s = Y.find((q) => q.mod === e.target.value); if (!s) return; h.sec(s.mod); const fark = is.sure - s.gun, sekil = K.teslimi(is, s.mod), kes = K.kesinti(is, -fark), kalan = is.gelir - s.para - K.SABIT.depo - K.SABIT.musavir - kes; g.disabled = false; g.textContent = `${{ deniz: 'Deniz', demir: 'Demir', kara: 'Kara', hava: 'Hava' }[s.mod]} yoluyla gönder`;
    $('[data-not]', kok).innerHTML = `${fark < 0 ? `Bu yol süreyi <b>${gunYaz(-fark)}</b> aşar; müşteri geciken her gün için ücretin yüzde ${sayi(K.GECIKME * 100)}’ini keser.` : fark < 0.6 ? 'Süreye ucu ucuna yetişir.' : `Sürenin bitmesine <b>${gunYaz(fark)}</b> kala varır.`} ${kalan < 0 ? `Bu işten <b>${avro(-kalan)}</b> zarar edersiniz.` : `Masraflar çıkınca <b>${avro(kalan)}</b> kalır.`}${sekil === is.teslim ? '' : ` ${is.teslim} deniz yolu kuralıdır; bu yolda sözleşme <b>${K.teslimYaz(is, s.mod)}</b> olur.`}`; if (is.teslim) $('[data-teslim]', kok).textContent = K.teslimYaz(is, s.mod); });
  await tik('[data-gonder]'); D.mod = $('[name=mod]:checked', kok).value; D.olay = K.olayi(is, D.mod); if (K.teslimi(is, D.mod) !== is.teslim) ogren(DENIZ_NOT);
}

/* araç, konteyner ya da ambalaj */
async function aracSec() {
  const { is, mod, y } = D, hava = mod === 'hava', L = ARACLARI[mod]; adim('Araç'); if (is.ithalat) S.tabela(`${BUYUK(YER[is.n].ad)} DEPOSU`); if (hava) D.gelis = S.arac('kamyon', {});
  ekran('arac', `<h2 tabindex="-1">${hava ? 'Hangi ambalajla?' : mod === 'kara' ? 'Hangi araçla?' : 'Hangi konteynerle?'}</h2>
<p>Yükünüz ${K.kg(y.kg)}, ${K.m3(y.m3)}${y.isi ? `, ${K.derece(y.isi)} derecede kalmalı` : ''}${y.tek && y.kap === 1 ? `. Ölçüsü ${y.tek.map((q) => K.metre(q)).join(' × ')} m` : ''}.</p>
<ul class="oy-araclar">${L.map((k) => { const a = ARAC[k], s = [a.m3 ? K.m3(a.m3) : '', a.kg ? K.kg(a.kg) : ''].filter(Boolean).join(', '); return `<li><button type="button" data-arac="${k}" aria-pressed="false">${aracCizim(k)}<span><b>${a.ad}</b><small>${a.ne}${s ? `. ${s}` : ''}</small></span></button></li>`; }).join('')}</ul>`);
  for (;;) {
    const b = await tik('[data-arac], [data-tamam]'); if ('tamam' in b.dataset) break; const k = b.dataset.arac, u = K.aracUyar(is, mod, k), li = b.closest('li'); if (D.deneyen === k) continue; D.deneyen = k;
    $('.oy-sonuc', kok)?.remove(); $$('[data-arac]', kok).forEach((x) => { x.setAttribute('aria-pressed', x === b); x.disabled = true; }); const s = document.createElement('div'); s.className = 'oy-sonuc'; s.setAttribute('aria-live', 'polite'); s.innerHTML = `<p class="oy-ince">${hava ? 'Depo ambalajı hazırlıyor.' : 'Araç rampaya yanaşıyor.'}</p>`; li.append(s); gor(li);
    if (!hava) await S.arac(k, { no: K.birimNo(is, D.sira, k), kod: ARAC[k].kod }); D.arac = null;
    if (u.ok === 'olmaz') { S.sigmaz(); ses.cal('olmaz'); D.planHata++; ogren(u.neden); masraf(hava ? 'Boşa giden ambalaj' : 'Boşa gelen araç', hava ? -40 : -60); s.innerHTML = konusma('depocu', u.neden, { ek: `<p class="oy-etki">${etki(0, hava ? -40 : -60)}</p>` }); }
    else { ses.cal('dogru'); D.arac = k; goster(); s.innerHTML = konusma('depocu', u.neden, { ek: `<button type="button" class="dugme kirmizi" data-tamam>${u.ok === 'iyi' ? 'Yükleme talimatına geçin' : 'Böyle kalsın'}</button>` }); D.uyum = u.ok; }
    $$('[data-arac]', kok).forEach((x) => { x.disabled = false; }); gor(s);
  }
  if (D.uyum === 'olur') { D.planHata++; ogren(K.aracUyar(is, mod, D.arac).neden); } D.bil = K.bilgiler(is, mod, D.arac, D.sira, kayit.ad); D.no = `260-${String((D.sira % 90) + 10)}`;
}

/** Yanıtlanan sorunun altındaki açıklama */
const yanitla = (kutu, s, dogru, L, b) => { $$('button', kutu).forEach((x, i) => { x.disabled = true; if (x === b) x.classList.add(s.iyi === 2 ? 'dogru' : s.iyi ? 'olur' : 'yanlis'); else if (!dogru && L[i].iyi === 2) x.classList.add('cozum'); }); ses.cal(dogru ? 'dogru' : 'yanlis'); };
const secenekler = (L, gorsel_) => `<ul class="oy-sec${gorsel_ ? ' resimli' : ''}">${L.map((s, i) => `<li><button type="button" data-sec="${i}">${s.e ? `<img src="${gorsel(gorsel_ === 'etiket' ? `sinif-${s.e}` : s.e)}" alt="" width="100" height="100">` : ''}<span>${s.y}</span></button></li>`).join('')}</ul>`;

/* yükleme talimatı */
async function talimatVer() {
  const { is, mod, y, bil: { B } } = D, T = K.talimat(is, mod, D.arac).map((t, i) => ({ ...t, L: ['esas', 'vgm'].includes(t.k) ? t.secenek : K.karistir(t.secenek, D.tohum + i * 7 + 2) })); adim('Yükleme'); let kalan = T.length;
  ekran('talimat', `<h2 tabindex="-1">Yükleme talimatı</h2>
<div class="oy-form"><ul class="oy-satir">${[['Kime', is.ithalat ? `${YER[is.n].d}ki satıcının deposu` : 'Depo şefi'], ['Yük', `${B.kap} ${B.mal}`], ['Ağırlık, hacim', `${B.kg}, ${B.m3}`], [ARAC[D.arac].kod ? 'Konteyner' : mod === 'hava' ? 'Ambalaj' : 'Araç', ARAC[D.arac].kod ? B.birim : mod === 'hava' ? ARAC[D.arac].ad : `${ARAC[D.arac].ad}, ${B.birim}`], ['Varış', B.varis]].map(([a, b]) => `<li><span>${a}</span><b>${kacir(b)}</b></li>`).join('')}</ul>
${T.length ? `<p class="oy-doldur">${T.length > 1 ? `Kalan ${{ 2: 'iki', 3: 'üç' }[T.length]} satırı siz doldurun.` : 'Kalan satırı siz doldurun.'}</p>` : ''}
${T.map((t, i) => `<div class="oy-soru" role="group" aria-labelledby="oy-t${i}" data-soru="${i}"><h3 id="oy-t${i}">${t.ad}</h3><p>${t.soru}</p>${secenekler(t.L, t.gor)}<div class="oy-yanit" aria-live="polite"></div></div>`).join('')}</div>
<div class="oy-eylem"><button type="button" class="dugme kirmizi" data-ver${kalan ? ' disabled' : ''}>Yükleme talimatını ver</button></div>`);
  while (kalan) {
    const b = await tik('[data-sec]'), q = b.closest('[data-soru]'), t = T[q.dataset.soru], s = t.L[b.dataset.sec], dogru = s.iyi === 2; yanitla(q, s, dogru, t.L, b); $('.oy-yanit', q).innerHTML = `<p>${s.s}</p>`; if (!dogru) { D.planHata++; ogren(t.L.find((x) => x.iyi === 2).s.replace(/^Doğru\. /, '')); } if (s.para) masraf(s.not, s.para); kalan--;
  }
  const v = $('[data-ver]', kok); v.disabled = false; gor(v); await tik('[data-ver]');
}
async function yukle() {
  const { y, mod, bil: { B } } = D, a = ARAC[D.arac], hacim = mod === 'hava' ? 40 : a.m3, tek = y.kap === 1 && y.gor === 'sandik';
  ekran('yukle', `<h2 tabindex="-1">Yükleniyor</h2><p class="oy-sayac"><b data-kap>0</b> / ${B.kap}</p>${[['hacim', 'Hacim', hacim && mod !== 'hava' ? y.m3 / hacim : 0, hacim && mod !== 'hava' ? `${sayi(y.m3)} / ${sayi(hacim)} m³` : ''], ['agir', 'Ağırlık', a.kg ? y.kg / a.kg : 0, a.kg ? `${sayi(y.kg)} / ${sayi(a.kg)} kg` : '']].filter(([, , q]) => q).map(([k, ad, q, m]) => `<p class="oy-bar" data-bar="${k}" data-q="${q}"><span>${ad}</span><i></i><b>${m}</b></p>`).join('')}<p class="oy-ince">${a.kod ? (y.kap === 1 ? 'Tek parça yük tabanın ortasına oturur. Bir uca yakın durursa konteyner vinçte eğilir.' : 'Ağır kaplar tabana, hafifler üste. Ağırlık uzunluğa eşit dağılmalı, yoksa konteyner vinçte eğilir.') : mod === 'hava' ? (tek ? 'Hava kargoda her sandığın altı forklift çatalı girecek kadar yüksek olur.' : 'Koliler paletin kenarından taşmamalı; taşan koli uçağın kapısına sürter.') : 'Ağırlık dingillere eşit dağılmalı. Öne yığılan yük frende kabine dayanır.'}</p>`, { izle: true });
  if (y.sinif && !['fr40', 'lowbed'].includes(D.arac)) S.etiket(y.sinif); const n = $('[data-kap]', kok), ss = (q) => { n.textContent = sayi(Math.round(y.kap * q)); $$('[data-bar]', kok).forEach((x) => x.style.setProperty('--p', `${Math.min(100, x.dataset.q * q * 100).toFixed(1)}%`)); };
  await D.gelis; /* hava yolunda kamyon arka planda yanaşır */ await S.yukle({ gor: y.gor, oran: hacim ? Math.min(1, y.m3 / (hacim * 0.92)) : 1, tek, sayac: ss }); ss(1); $('h2', kok).textContent = 'Yüklendi'; alt.textContent = D.arac === 'lowbed' ? 'İzin levhaları takıldı, makine yola hazır.' : 'Kapılar kapandı, mühür takıldı.'; await S.kapa(); pay(0.45); await izleBitti();
}

/* gümrük */
const gumrukYeri = () => { const { is, mod } = D; return is.ithalat ? { deniz: 'SAMSUN LİMANI', hava: 'SAMSUN HAVALİMANI', demir: 'SAMSUN GARI', kara: 'SARP' }[mod] : { deniz: 'SAMSUN LİMANI', demir: 'SAMSUN GARI', hava: 'SAMSUN HAVALİMANI', kara: YER[is.v].x > 36 ? 'SARP' : 'KAPIKULE' }[mod]; };
/** Belgeyi büyük açar; satır düzelttirme burada */
function belgeAc(b) {
  const { bil, no } = D, hata = D.duzeldi ? null : bil.hata, ciz = (d) => { $('[data-ic]', kart).innerHTML = `<div class="oy-cift">${belge(b, bil.B, d ? null : hata, { secim: !d })}${isEmri(bil.B, no)}</div>`; }; let sec = null; ciz(false); kart.setAttribute('aria-label', EVRAK[b].ad);
  const m = $('[data-bilgi]', kart), g = $('[data-duzelt]', kart); m.textContent = 'Belgeyi iş emriyle karşılaştırın. Yanlış yazılmış satır bulursanız ona dokunun.'; g.hidden = true;
  $('[data-ic]', kart).onclick = (e) => { const x = e.target.closest('[data-alan]'); if (!x) return; $$('[data-alan]', kart).forEach((q) => q.setAttribute('aria-pressed', q === x)); sec = x; m.textContent = `${x.dataset.ad} satırını satıcıya düzelttirebilirsiniz. Satır doğruysa yeniden düzenleme ücreti 50 €.`; g.hidden = false; };
  g.onclick = () => { if (!sec) return; const k = sec.dataset.alan, ad = sec.dataset.ad; g.hidden = true; if (hata && hata.belge === b && hata.alan === k) { D.duzeldi = true; ses.cal('dogru'); ciz(true); m.innerHTML = `<b>Yanlışı yakaladınız.</b> ${ad} satırında ${kacir(hata.yanlis)} yazıyordu, doğrusu ${kacir(bil.B[k])}. Düzeltilmiş belge çantanızda.`; ogren(`Belgeler memura gitmeden iş emriyle karşılaştırılır. ${EVRAK[b].ad} üstündeki yanlışı böyle yakaladınız.`); } else { ses.cal('yanlis'); masraf('Boşuna düzeltme', -50); $$('[data-alan]', kart).forEach((q) => q.setAttribute('aria-pressed', 'false')); m.textContent = `${ad} satırı doğruydu. Belge boşuna yeniden düzenlendi, 50 € ödediniz.`; } sec = null; };
  kart.showModal();
}
async function gumruk() {
  const { is, mod, bil: { B, hata } } = D, g = K.gerekli(is, mod), kadin = D.sira % 2 === 0, resim = kadin ? 'memur-k' : 'memur', yer = gumrukYeri(), kirmizi = D.olay.an === 'muayene', canta = K.canta(is, mod, D.tohum); adim('Gümrük');
  ekran('gumruge', `<h2 tabindex="-1">Gümrüğe gidiyor</h2><p>${is.ithalat ? `${{ deniz: 'Gemi geldi, konteyner Samsun Limanı’nda indi.', demir: 'Tren geldi, konteyner Samsun garında indi.', hava: 'Uçak Samsun’a indi, yük kargo binasında.', kara: 'Tır Sarp sınır kapısına geldi.' }[mod]} Şimdi ithalat gümrüğü var.` : `${D.y.gecici ? 'ATA karnesi beyanname yerine geçer, ayrıca ihracat beyannamesi verilmedi.' : 'Müşaviriniz ihracat beyannamesini verdi.'} Araç şimdi ${{ deniz: 'limanın gümrük kapısına', demir: 'garın gümrük kapısına', hava: 'havalimanının gümrük kapısına', kara: `${yer === 'SARP' ? 'Sarp' : 'Kapıkule'} sınır kapısına` }[mod]} gidiyor.`}</p>`, { izle: true });
  await S.gumruge(yer, kadin, !!is.ithalat); S.hat(kirmizi ? 'kirmizi' : 'sari'); alt.textContent = D.y.gecici ? 'Memur belgelere bakacak.' : kirmizi ? 'Kırmızı hat: belgelere de mala da bakılacak.' : 'Sarı hat: mal açılmayacak, belgelere bakılacak.'; await S.masa(); pay(0.3); await izleBitti();
  const masada = [], geri = new Set(); let deneme = 0, fazla = '', soz = D.y.gecici ? `Kolay gelsin. ${B.kap} ${B.mal}, ${YER[is.v].e} gidecek ve geri dönecek. Evraklarınızı alayım.` : `${is.ithalat ? 'Hoş geldiniz' : 'Kolay gelsin'}. Beyannamede ${B.kap} ${B.mal} yazıyor${is.ithalat ? `, ${B.cikis} çıkışlı` : `, ${YER[is.v].e} gidecek`}. ${kirmizi ? 'Kırmızı hatta düştünüz; önce belgelere, sonra mala bakacağım.' : 'Sarı hatta düştünüz, yalnız belgelere bakacağım.'} Evraklarınızı alayım.`;
  for (;;) {
    ekran('evrak', `<h2 tabindex="-1">Evrakları verin</h2>${konusma('memur', soz, { resim })}
<p class="oy-ince">Çantanızda bu sevkiyatta gerekmeyen belgeler de var. Gerekenleri seçin; vermeden önce “İncele” ile açıp iş emriyle karşılaştırın.</p>
<ul class="oy-canta">${canta.map((b) => { const m = masada.includes(b), r = geri.has(b); return `<li class="${m ? 'masada' : r ? 'geri' : ''}"><label style="${serit(b)}"><input type="checkbox" value="${b}"${m ? ' checked' : ''}${m || r ? ' disabled' : ''}><i aria-hidden="true"></i><span><b>${EVRAK[b].ad.replace('şahadetnamesi', 'şahadet&shy;namesi')}</b><small>${m ? 'Memurda, uygun' : r ? 'Geri verildi' : EVRAK[b].en}</small></span></label>${m || r ? '' : `<button type="button" data-incele="${b}" aria-label="İncele: ${EVRAK[b].ad}">İncele</button>`}</li>`; }).join('')}</ul>
<div class="oy-eylem yapis"><button type="button" class="dugme kirmizi" data-uzat disabled>Belge seçin</button></div>`);
    const uz = $('[data-uzat]', kok), secili = () => $$('[type=checkbox]:checked:not(:disabled)', kok).map((x) => x.value); kok.addEventListener('change', () => { const n = secili().length; uz.disabled = !n; uz.textContent = n ? `${sayi(n)} belgeyi memura verin` : 'Belge seçin'; ses.cal('kagit'); }); kok.addEventListener('click', (e) => { const b = e.target.closest('[data-incele]'); if (b) belgeAc(b.dataset.incele); });
    await tik('[data-uzat]'); const V = secili(); deneme++;
    ekran('kontrol', `<h2 tabindex="-1">Memur bakıyor</h2><ul class="oy-kontrol" aria-live="polite">${V.map((b) => `<li data-b="${b}" style="${serit(b)}"><b>${EVRAK[b].ad}</b><span></span></li>`).join('')}</ul>`); S.yuz(0.5); await S.evrakVer(V.length); let hatali = 0;
    for (const b of V) {
      const li = $(`[data-b="${b}"]`, kok), ok = g.includes(b), yanlis = ok && hata && hata.belge === b && !D.duzeldi, yaz = (d, m) => { li.className = d; $('span', li).textContent = m; }; li.className = 'bakiyor'; gor(li); await S.bak(ok && !yanlis); if (S === DUZ) ses.cal(ok && !yanlis ? 'damga' : 'olmaz');
      if (yanlis) { const ad = K.ALANLAR[b].find((a) => a[1] === hata.alan)[0]; yaz('duzeldi', `${ad}: belgede “${hata.yanlis}”, beyannamede “${B[hata.alan]}” yazıyor. Satıcı düzeltilmişini gönderene kadar beklediniz.`); D.duzeldi = true; D.evrakHata++; masraf('Yanlış yazılmış belge', -150, 1); ogren(`${EVRAK[b].ad}: ${K.kucuk(ad.replace(/^\d+\. /, ''))} yanlış yazılmıştı. Belgeler memura gitmeden iş emriyle karşılaştırılır.`); masada.push(b); await bekle(SAKIN ? 0 : 900 / Math.min(hiz, 3)); }
      else if (ok) { yaz('uygun', 'Uygun'); masada.push(b); } else { const n = K.iade(is, mod, b); yaz('iade', n); geri.add(b); hatali++; if (D.not.length < 7) ogren(n); await bekle(SAKIN ? 0 : 700 / Math.min(hiz, 3)); }
    }
    const eksik = g.filter((b) => !masada.includes(b)); if (!eksik.length && !hatali) break;
    if (!eksik.length) { S.yuz(0.55); D.evrakHata++; masraf('Gereksiz belge, bekleme', -60, 0.25); fazla = etki(0.25, -60); break; }
    D.evrakHata++; masraf('Eksik ya da yanlış evrak, bekleme', -60, 0.25); S.yuz(0.3); soz = deneme < 2 ? eksik.slice(0, 2).map((b) => K.ipucu(is, mod, b)).join(' ') : `Eksiğiniz: ${eksik.map((b) => EVRAK[b].ad).join(', ')}.`;
    const e = document.createElement('div'); e.className = 'oy-son'; e.innerHTML = `${konusma('memur', soz, { resim, ek: `<p class="oy-etki">${etki(0.25, -60)}</p>` })}<button type="button" class="dugme kirmizi" data-tekrar>Çantaya dönün</button>`; kok.append(e); gor(e); await tik('[data-tekrar]');
  }
  g.filter((b) => ['atr', 'eur1', 'mense', 'ata', 'tir', 'saglik'].includes(b)).slice(0, D.evrakHata ? 2 : 1).forEach((b) => ogren(`${EVRAK[b].ad}: ${EVRAK[b].ne}`));
  await S.basSalla(); const e = document.createElement('div'); e.className = 'oy-son'; e.innerHTML = `${konusma('memur', kirmizi ? 'Belgeler tamam. Şimdi kapıyı açalım, mala bakacağım.' : `Evrak tamam. ${is.ithalat ? 'Vergiler de ödenmiş, malınızı çekebilirsiniz.' : mod === 'deniz' ? 'Yük gemiye binebilir. Konşimentonuzu acente yüklemeden sonra verir.' : 'Yolunuz açık olsun.'}`, { resim, ek: fazla && `<p class="oy-etki">${fazla}</p>` })}<button type="button" class="dugme kirmizi" data-gec>${kirmizi ? 'Kapıyı açın' : is.ithalat ? 'Malı çekin' : 'Çıkış yapın'}</button>`; kok.append(e); gor(e); await tik('[data-gec]');
  if (kirmizi) { ekran('muayene', '<h2 tabindex="-1">Muayene</h2><p>Memur kapıları açtırdı, içeri bakıyor.</p>', { izle: true }); await S.muayene(true); await izleBitti(); await olaySor(resim); ekran('muayene', '<h2 tabindex="-1">Muayene bitti</h2><p>Kapılar kapandı, gümrük kendi mührünü taktı.</p>', { izle: true }); await S.muayene(false); await izleBitti(); }
  if (is.ithalat) { ekran('cikis', `<h2 tabindex="-1">Mal serbest</h2><p>${{ deniz: 'Yeşil yandı, konteyner limandan çıkıyor. Boş kutu hatta geri dönecek.', demir: 'Yeşil yandı, konteyner gardan çıkıyor. Boş kutu sahibine geri dönecek.', hava: 'Yeşil yandı, yük havalimanından çıkıyor.', kara: 'Yeşil yandı, tır Samsun’a doğru yola çıkıyor.' }[mod]}</p>`, { izle: true }); await S.gec(); await izleBitti(); }
}

/* olay ve varış soruları */
async function sor({ baslik, kim, resim, ad, soz, soru, secenek, ogret, devam, tohum }) {
  const L = K.karistir(secenek, tohum); ekran('olay', `<h2 tabindex="-1">${baslik}</h2>${konusma(kim, soz, { resim, ad })}<div class="oy-soru" role="group" aria-labelledby="oy-s"><h3 id="oy-s">${soru}</h3>${secenekler(L)}<div class="oy-yanit" aria-live="polite"></div></div>`);
  const b = await tik('[data-sec]'), s = L[b.dataset.sec], dogru = s.iyi === 2, q = $('.oy-soru', kok); yanitla(q, s, dogru, L, b); const e = etki(s.gun, s.para);
  $('.oy-yanit', q).innerHTML = `<p>${s.s}</p>${e ? `<p class="oy-etki">${e}</p>` : ''}<p class="oy-ogret">${ogret}</p><button type="button" class="dugme kirmizi" data-devam>${devam}</button>`; gor($('.oy-yanit', q)); return { s, dogru };
}
async function olaySor(resim) {
  const o = D.olay, r = await sor({ baslik: o.ad, kim: o.kim, resim, ad: o.kim === 'musteri' ? D.is.musteri : '', soz: o.metin, soru: o.soru, secenek: o.secenek, ogret: o.ogret, devam: { yol: 'Yola devam', muayene: 'Kapıyı kapatın', varis: 'Devam' }[o.an], tohum: D.tohum + 3 });
  if (r.s.iyi === 0) D.planHata++; ogren(o.ogret); masraf(o.ad, r.s.para, r.s.gun); D.karar = r.s; await tik('[data-devam]'); return r.s.iyi > 0;
}
/* terminalden çıkış ve yol */
async function cikis() {
  const { is, mod, y, olay } = D; if (mod === 'kara') { adim('Yol'); pay(0.25); if (!is.ithalat) { alt.textContent = ''; S.gec(); } return; }
  adim('Yol'); ekran('cikis', `<h2 tabindex="-1">${{ deniz: 'Limanda', demir: 'Garda', hava: 'Havalimanında' }[mod]}</h2><p>${{ deniz: 'Rıhtım vinci konteyneri tırdan alıp gemideki yerine koyacak.', demir: 'Köprü vinci konteyneri tırdan alıp vagona koyacak.', hava: 'Yük, makaslı yükleyiciyle uçağın alt ambarına girecek.' }[mod]}</p>`, { izle: true });
  if (!is.ithalat) await S.gec(); const ad = is.ithalat ? { deniz: `${BUYUK(YER[is.n].ad)} LİMANI`, demir: `${BUYUK(YER[is.n].ad)} GARI`, hava: `${BUYUK(YER[is.n].ad)} HAVALİMANI` }[mod] : gumrukYeri();
  await S.cikis(mod, { ad, gor: y.gor, tek: y.kap === 1, depodan: !!is.ithalat, yerKalmadi: olay.k === 'yer' }); pay(0.25); await izleBitti();
  if (olay.k === 'yer') { await olaySor(); ekran('cikis', '<h2 tabindex="-1">Yükleniyor</h2><p>Sandık bu kez uçağa giriyor.</p>', { izle: true }); await S.sonraki(); }
}
async function yol() {
  const { is, mod, olay } = D, Y = K.yolu(is)[mod], n = YER[is.n], v = YER[is.v], yolda = olay.an === 'yol' && olay.k !== 'yer', g0 = D.gun; let taban = g0, cizgi = Y.d, h;
  const ac = (bas, m) => { ekran('yol', `<h2 tabindex="-1">${bas}</h2><p>${m}</p><canvas class="oy-harita" role="img" aria-label="${n.ad} ile ${v.ad} arasında yükün yeri"></canvas><p class="oy-gunler"><b data-gunler></b></p>`, { izle: true }); h = oyunHarita($('.oy-harita', kok), [n, v], { [mod]: cizgi }); h.sec(mod); }, git = (sure, a, b) => S.sayac(sure, (q) => { const u = a + (b - a) * q; h.konum(u); D.gun = taban + Y.gun * u; $('[data-gunler]', kok).textContent = `${sayi(Math.floor(D.gun) + 1)}. gün`; goster(); });
  ac({ deniz: 'Gemi yolda', demir: 'Tren yolda', kara: `${{ van: 'Panelvan', kamyon: 'Kamyon' }[D.arac] || 'Tır'} yolda`, hava: 'Uçak havada' }[mod], mod === 'deniz' && !is.ithalat ? 'Acente konşimentoyu yüklemeden sonra düzenledi. Aslı kimdeyse varışta malı o çeker.' : `${n.ad} ile ${v.ad} arası ${sayi(Y.km)} kilometre.`);
  await Promise.all([S.yola(mod, yolda ? olay.gor : ''), git(5.4, 0, yolda ? 0.52 : 0.6)]); await izleBitti(); let iyi = true;
  if (yolda) { const u = D.gun; iyi = await olaySor(); taban += D.gun - u; if (olay.k === 'kanal' && Y.d2) cizgi = Y.d2; ac('Yola devam', D.karar.s); h.konum(olay.k === 'kanal' && Y.d2 ? 0.42 : 0.52); }
  await Promise.all([S.surdur(mod, yolda ? olay.gor : '', iyi), git(4.6, yolda ? (olay.k === 'kanal' && Y.d2 ? 0.42 : 0.52) : 0.6, 1)]); D.gun = taban + Y.gun; goster(); await izleBitti();
}
async function varis() {
  const { is, olay } = D, v = YER[is.v], [ad, tip, r] = is.kapi; adim('Teslim'); ekran('teslim', `<h2 tabindex="-1">${v.d}</h2><p>Araç alıcının kapısına yanaşıyor.</p>`, { izle: true }); await S.teslim({ ad, sehir: BUYUK(v.ad), tip, renk: r }); await izleBitti(); if (olay.an === 'varis') await olaySor();
  const q = K.varisi(is, D.mod, olay.k, D.tohum), s = await sor({ baslik: D.y.gecici ? 'Bir soru daha' : 'Mal teslim edildi', kim: q.kim, ad: q.kim === 'musteri' ? is.musteri : '', soz: q.metin, soru: q.soru, secenek: q.secenek, ogret: q.ogret, devam: 'Karneyi görün', tohum: D.tohum + 9 }); if (!s.dogru) D.planHata++; ogren(q.ogret); await tik('[data-devam]');
}

/* karne */
async function karne() {
  const { is, mod } = D, h = K.hesapla(is, D), once = K.duzey(yildiz()), eski = kayit.isler[is.kimlik], i = ISLER.indexOf(is); if (is.serbest) { kayit.serbest++; kayit.serbestKar += h.kar; } else kayit.isler[is.kimlik] = { n: Math.max(eski?.n || 0, h.n), kar: Math.max(eski?.kar ?? -1e9, h.kar) }; sakla(); const simdi = K.duzey(yildiz()), sonraki = ISLER.findIndex((x, k) => k !== i && !kayit.isler[x.kimlik] && K.acikMi(k, biten()));
  ust.hidden = true; ekran('karne', `<h2 tabindex="-1">${h.gec > 0.05 ? 'Geç teslim edildi' : ['İş bitti', 'İş bitti', 'İyi iş', 'Kusursuz teslim'][h.n]}</h2>
${simdi.sira > once.sira ? `<p class="oy-terfi">Yeni göreviniz: <b>${simdi.ad}</b></p>` : ''}
<ul class="oy-uc">${[['Zaman', h.yildiz.zaman, `${gunYaz(D.gun)} sürdü, süre ${sayi(is.sure)} gündü.`], ['Evrak', h.yildiz.evrak, D.evrakHata ? `${sayi(D.evrakHata)} kez evrak yüzünden beklediniz.` : 'Memur hepsini ilk seferde uygun buldu.'], ['Plan', h.yildiz.plan, h.kar <= 0 ? 'Bu işten zarar ettiniz.' : D.planHata ? `${sayi(D.planHata)} kararınız en uygunu değildi.` : 'Araç, talimat ve kararlar yerindeydi.']].map(([a, ok, m]) => `<li class="${ok ? 'var' : ''}">${yildizlar(+ok, 1)}<b>${a}</b><span>${m}</span></li>`).join('')}</ul>
<table class="oy-hesap"><caption>İşin hesabı</caption><tbody>${h.satir.map(([a, p]) => `<tr><th scope="row">${a}</th><td>${p > 0 ? '' : '−'}${avro(Math.abs(p))}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">${h.kar < 0 ? 'Zarar' : 'Kâr'}</th><td>${avro(Math.abs(h.kar))}</td></tr></tfoot></table>
${D.not.length ? `<h3>Bu işten kalanlar</h3><ul class="oy-notlar">${D.not.slice(-6).map((n) => `<li>${kacir(n)}</li>`).join('')}</ul>` : ''}
${OKU[mod]?.length ? `<p class="oy-oku">Okumak için: ${OKU[mod].map(([a, m]) => `<a href="${kacir(a)}" target="_blank" rel="noopener">${kacir(m)}</a>`).join(', ')}</p>` : ''}
<div class="oy-eylem">${sonraki >= 0 && !is.serbest ? `<button type="button" class="dugme kirmizi" data-sonraki>Sıradaki iş</button>` : ''}<button type="button" class="dugme ${sonraki >= 0 && !is.serbest ? 'cizgi' : 'kirmizi'}" data-pano>İş panosu</button><button type="button" class="dugme cizgi" data-yeniden>Aynı işi yeniden yapın</button><button type="button" class="dugme cizgi" data-indir>Karneyi indirin</button></div>`);
  S.kutla(h.n); if (S === DUZ && h.n === 3) ses.cal('alkis'); const d = D; $('[data-indir]', kok).addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; try { const { karneCiz } = await import('./parca/oyun-karne.js'), k = await karneCiz({ sirket: sirketAdi(), renk: renkKodu(), is, d, h, gorev: simdi.ad }), a = document.createElement('a'); a.href = URL.createObjectURL(k); a.download = `${is.serbest ? 'serbest-is' : is.kimlik}-karnesi.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } finally { b.disabled = false; } });
  const b = await tik('[data-sonraki], [data-pano], [data-yeniden]'); if ('sonraki' in b.dataset) return isiYap(ISLER[sonraki], sonraki); if ('yeniden' in b.dataset) return isiYap(is, D.sira); pano();
}

/* ---------- sahnenin düğmeleri ---------- */
const hizB = $('[data-hizli]', oy), sesB = $('[data-ses]', oy), tamB = $('[data-tam]', oy);
hizB.setAttribute('aria-pressed', kayit.hizli); hizB.addEventListener('click', () => { kayit.hizli = !kayit.hizli; hizB.setAttribute('aria-pressed', kayit.hizli); hizla(HIZ()); sakla(); }); $('[data-atla]', oy).addEventListener('click', () => hizla(60));
const sesYaz = () => { sesB.setAttribute('aria-pressed', ses.acik); sesB.querySelector('span').textContent = ses.acik ? 'Ses açık' : 'Ses kapalı'; }; sesB.addEventListener('click', async () => { await ses.ayarla(!ses.acik); kayit.ses = ses.acik; sakla(); sesYaz(); ses.cal('dugme'); });
if (oy.requestFullscreen) { tamB.hidden = false; tamB.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : oy.requestFullscreen())); }
$('[data-birak]', oy).addEventListener('click', () => birakK.showModal()); $('[data-birak-evet]', birakK).addEventListener('click', () => { birakK.close(); hizla(HIZ()); pano(); });
if (kayit.ses) addEventListener('pointerdown', () => ses.ayarla(true).then(sesYaz), { once: true }); // tarayıcı sese ancak dokunuştan sonra izin verir

/* ---------- üç boyutlu sahne ---------- */
const kucuk = matchMedia('(pointer: coarse)').matches || innerWidth < 900, SEV = kucuk ? [[1, 1.75], [1, 1.25], [0, 1]] : [[2, 2], [1, 1.5], [1, 1], [0, 1]]; let sv = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 3 ? SEV.length - 1 : 0;
async function sahneAc() {
  if (/[?&]duz\b/.test(location.search)) throw new Error('durgun resim istendi');
  const dene = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !/[?&]3b/.test(location.search) }); if (!dene) throw new Error('webgl2 yok'); dene.getExtension('WEBGL_lose_context')?.loseContext();
  const [{ oyunSahne }] = await Promise.all([import('./sahne/oyun.js'), document.fonts.load('40px Konteyner', 'İĞŞ')]), koyu = () => SAM || matchMedia('(prefers-color-scheme: dark)').matches, s = oyunSahne(tuval, { kalite: SEV[sv][0], enCokDpr: SEV[sv][1], sakin: SAKIN, zemin: renk('--sahne'), soyle: (m) => { if (oy.hasAttribute('data-izle')) alt.textContent = m; }, ses: ses.cal });
  const olc = () => s.boyut(kap.clientWidth, kap.clientHeight, devicePixelRatio); olc(); new ResizeObserver(olc).observe(kap); s.zemin(renk('--sahne'), koyu()); temaDegisince(() => s.zemin(renk('--sahne'), koyu()));
  tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (S === s) { S = DUZ; kap.classList.remove('hazir'); if (D) pano(); } }); s.hizOlc((o) => { if (hiz < 20 && o > 0.03 && sv < SEV.length - 1) { sv++; s.seviye(...SEV[sv]); olc(); } });
  let ekranda = true; const gorunur = () => s.gorunur(ekranda && !document.hidden); new IntersectionObserver(([e]) => { ekranda = e.isIntersecting; gorunur(); }).observe(kap); document.addEventListener('visibilitychange', gorunur);
  if (!kucuk) { kap.addEventListener('pointermove', (e) => { const k = kap.getBoundingClientRect(); s.imlec(((e.clientX - k.left) / k.width) * 2 - 1, ((e.clientY - k.top) / k.height) * 2 - 1); }); kap.addEventListener('pointerleave', () => s.imlec(0, 0)); }
  await s.hazirla(); gelen = s; sahneyeGec(); window.__oy.S = s;
}
window.__oy = { get D() { return D; }, K, get kayit() { return kayit; } };
if (kayit.ad) pano(); else kur(false); sahneAc().catch(() => {}); // açılamazsa durgun resimler kalır
