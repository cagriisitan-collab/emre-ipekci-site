// Rota sayfası: formu okur, hesabı yaptırır, seçenekleri ve haritayı gösterir. Hesap parca/rota-motor.js'te, harita parca/rota-harita.js'te.
import { kur, hesapla, HIZ } from './parca/rota-motor.js';
import { haritaKur } from './parca/rota-harita.js';
import { aglariAl, zeminAl } from './parca/rota-veri.js';
import { yerAlani, yerYaz, yerOku, bul, altYazi } from './parca/yer-ara.js';
import { TUR, KAPANIR, GECIT, TAKIM, ORNEK, yolRenk } from '../veri/rota.mjs';
import { ULKE } from '../veri/ulkeler.mjs';
import { kacir, sayi } from './parca/metin.js';
import { sureYaz as sure, yolYaz as yol, salimYaz as co2 } from './parca/rota-yazi.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], F = $('#rt-form'), VF = $('#rv-form'), DURUM = $('[data-durum]'), SONUC = $('[data-sonuc]'), LISTE = $('[data-liste]'), SIRALA = $('[data-sirala]');
const alan = { n: yerAlani($('[data-yer=n]'), () => degisti()), v: yerAlani($('[data-yer=v]'), () => degisti()) };
const H = haritaKur($('[data-harita]'), { gecitler: KAPANIR, gecitTikla: (k) => { const x = F.querySelector(`input[name=k][value=${k}]`); x.checked = !x.checked; $('[data-gecit]').open = true; degisti(); } });

/* ---------- yazılış ---------- */
const ARAC = { deniz: 'gemiyle', demir: 'trenle', kara: 'tırla', hava: 'uçakla' };
/** Seçeneğin asıl türleri: uçlardaki kısa bacaklar sayılmaz */
const asil = (h) => { const L = h.bacaklar.filter((b) => b.km >= Math.max(60, h.km * 0.04)).map((b) => b.tur), T = [...new Set(L.length ? L : h.turler)]; return h.tur === 'karma' ? T : [h.tur]; };
const adi = (h) => { const T = asil(h); return T.length === 1 ? TUR[T[0]][1] : `${T.map((t, i) => (i ? TUR[t][0].toLocaleLowerCase('tr') : TUR[t][0])).join(' ve ')} yolu`; }, aracla = (h) => { const T = asil(h); return T.length === 1 ? ARAC[T[0]] : T.map((t, i) => (i < T.length - 1 ? { deniz: 'gemi', demir: 'tren', kara: 'tır', hava: 'uçak' }[t] : ARAC[t])).join(' ve '); };
const ULKELER = (h) => { const L = []; for (const b of h.bacaklar) for (const c of b.ulkeler) if (ULKE[c] && L[L.length - 1] !== ULKE[c] && !L.includes(ULKE[c])) L.push(ULKE[c]); return L; };
/** Kartın ikinci satırı: hangi kapılardan geçiyor */
function ozet(h) {
  if (h.tur === 'hava') { const u = h.bacaklar.find((b) => b.tur === 'hava'), k = (a) => a.ad.replace(/ Havalimanı$/, ''); return `${k(u.bas)} – ${k(u.son)}`; }
  const g = h.bacaklar.filter((b) => b.tur === 'deniz'); if (h.tur === 'kara' || h.tur === 'demir') return `${ULKELER(h).join(', ')}${g.length ? '; Hazar’ı gemiyle geçer' : ''}`; return g.map((b) => `${b.bas.ad} – ${b.son.ad}`).join(', ');
}

/* ---------- hesap ---------- */
let W = null, S = [], secili = null, son = null, saat = 0, ilk = true, KARSI = null;
const girdi = () => { const d = new FormData(F), t = parseFloat(String(d.get('t')).replace(',', '.')), T = TAKIM[new FormData(VF).get('takim')] || TAKIM.glec, hiz = { ...HIZ }; for (const x of $$('[data-v]', VF)) { const n = parseFloat(x.value.replace(',', '.')); if (n >= 0 && Number.isFinite(n) && (n > 0 || !['deniz', 'demir', 'kara', 'hava', 'gunluk'].includes(x.dataset.v))) hiz[x.dataset.v] = x.dataset.v === 'gunluk' ? Math.min(22, n) : n; } return { ton: t > 0 && Number.isFinite(t) ? Math.min(500000, t) : 0, modlar: Object.fromEntries(Object.keys(TUR).map((k) => [k, d.getAll('m').includes(k)])), kapali: d.getAll('k'), kuzey: d.get('kuzey') === '1', katsayi: { kara: T.kara, demir: T.demir, deniz: T.deniz, hava: T.hava, feribot: T.feribot }, hiz }; };
const durum = (m, oran = null) => { DURUM.innerHTML = m ? `<p>${m}</p>${oran === null ? '' : `<span class="rt-yukle" style="--p:${Math.round(oran * 100)}%"></span>`}` : ''; };
function adresYaz(o) { const p = new URLSearchParams(); p.set('n', yerYaz(alan.n.yer)); p.set('v', yerYaz(alan.v.yer)); if (o.ton !== 20) p.set('t', o.ton); const m = Object.keys(TUR).filter((k) => o.modlar[k]); if (m.length < 4) p.set('m', m.join('-')); if (o.kapali.length) p.set('k', o.kapali.join('-')); if (o.kuzey) p.set('kuzey', '1'); history.replaceState(history.state, '', `${location.pathname}?${p}`); }
/** Hesap yapılamıyorsa: nedenini söyler, eski sonucu ve haritadaki yolu kaldırır */
const bosalt = (m) => { durum(m); SONUC.hidden = true; S = []; secili = null; H.goster([], -1); };
const eksik = () => { const L = Object.values(alan).filter((a) => !a.yer && a.yazili).map((a) => `“${kacir(a.yazili)}”`); return L.length ? `${L.join(' ve ')} adıyla bir yer bulunamadı. Yakınındaki daha büyük bir kenti deneyin.` : 'Nereden nereye gideceğini yazın, listeden seçin.'; };
/** Formdaki her değişiklikten sonra: kısa bekleme, yeniden hesap */
function degisti() { clearTimeout(saat); saat = setTimeout(hesap, 180); }
function hesap() {
  const o = girdi(), n = alan.n.yer, v = alan.v.yer; H.kapaliYaz(o.kapali); if (!W || !n || !v) { if (W) bosalt(eksik()); return; }
  if (Math.abs(n.x - v.x) < 1e-6 && Math.abs(n.y - v.y) < 1e-6) { bosalt('İki yer aynı. Birini değiştirin.'); return; }
  if (!Object.values(o.modlar).some(Boolean)) { bosalt('En az bir taşıma türü seçin.'); return; }
  if (!o.ton) { durum('Yükün kaç ton olduğunu yazın.'); return; }
  const R = hesapla(W, n, v, o); son = { n, v, o, R }; S = R.secenek; KARSI = null; if (!ilk) adresYaz(o); durum(''); ciz(true); if (ilk) ornekler();
}
/** Sayfa boş adresle açılınca: gösterilen yolun örnek olduğu ve başka örnekler */
function ornekler() { DURUM.innerHTML = `<p class="rt-ornek">Başka örnekler: ${ORNEK.slice(1).map((o, i) => `<button type="button" data-ornek="${i + 1}">${o.map((y) => kacir(yerOku(y).ad)).join(' – ')}</button>`).join(' ')}</p>`; }
DURUM.addEventListener('click', (e) => { const b = e.target.closest('[data-ornek]'); if (!b) return; const [n, v] = ORNEK[+b.dataset.ornek].map(yerOku); alan.n.yaz(n); alan.v.yaz(v); ilk = false; hesap(); });

/* ---------- liste ---------- */
const NEDEN = { deniz: { baglanti: 'uygun liman ya da açık geçit yok', verimsiz: 'öteki yollardan hem uzun hem yavaş hem daha çok salımlı' }, demir: { baglanti: 'kesintisiz ray bağlantısı yok', verimsiz: 'öteki yollardan hem uzun hem yavaş hem daha çok salımlı' }, kara: { baglanti: 'kesintisiz kara bağlantısı yok', verimsiz: 'öteki yollardan hem uzun hem yavaş hem daha çok salımlı' }, hava: { baglanti: 'mesafe uçağa göre kısa ya da yakında havalimanı yok', verimsiz: 'havalimanına git gel derken kara yolundan yavaş' } };
function ciz(oynat) {
  SONUC.hidden = !S.length; $('[data-baslik]').textContent = `${son.n.ad} – ${son.v.ad}`;
  if (!S.length) { durum('Bu iki yer arasında, seçtiğiniz taşıma türleri ve açık geçitlerle yol bulunamadı.'); H.goster([], -1); return; }
  const olcut = SIRALA.value; S.sort((a, b) => a[olcut] - b[olcut] || a.saat - b.saat); if (oynat || !S.includes(secili)) secili = S[0];
  const en = (k) => { const L = [...S].sort((a, b) => a[k] - b[k]); return S.length > 1 && L[1][k] > L[0][k] * 1.005 ? L[0] : null; }, ROZET = [['co2', 'En az salım'], ['saat', 'En hızlı'], ['km', 'En kısa']].map(([k, a]) => [en(k), a]), cok = Math.max(...S.map((h) => h.co2));
  LISTE.innerHTML = S.map((h, i) => { const ac = h === secili, r = ROZET.filter(([x]) => x === h).map(([, a]) => `<em>${a}</em>`).join('');
    return `<li class="rt-kart${ac ? ' acik' : ''}"><button type="button" data-i="${i}" aria-expanded="${ac}" aria-controls="rt-ic-${i}"><span class="rt-ad"><b>${adi(h)}</b>${r}</span><span class="rt-serit" aria-hidden="true">${h.bacaklar.map((b) => `<i style="${yolRenk(b.tur)};flex-grow:${Math.max(1, b.km).toFixed(0)}"></i>`).join('')}</span><span class="rt-olcu"><span>${sure(h.saat)}</span><span>${yol(h.km)}</span><span>${co2(h.co2)} CO₂e</span></span><span class="rt-cubuk" aria-hidden="true"><i style="--p:${((h.co2 / cok) * 100).toFixed(2)}%"></i></span><small>${kacir(ozet(h))}</small></button><div class="rt-ic" id="rt-ic-${i}"${ac ? '' : ' hidden'}>${ac ? ayrinti(h) : ''}</div></li>`; }).join('');
  $('[data-yok]').innerHTML = son.R.yok.filter((y) => son.o.modlar[y.tur]).map((y) => `<li><b>${TUR[y.tur][1]}</b> ${NEDEN[y.tur][y.neden]}.</li>`).join('');
  $('[data-kiyas]').textContent = kiyas(); H.goster(S, S.indexOf(secili), { oynat }); if (secili) karsi(secili);
}
/** Bacaklar: duraklar ve aralarındaki yol, alt alta */
function ayrinti(h) {
  const durak = (u, uc, bekle) => `<b>${kacir(u.ad)}</b>${uc && ULKE[u.cc] ? ` <span>${ULKE[u.cc]}</span>` : ''}${bekle ? ` <span>aktarma ${sure(bekle)}</span>` : ''}`;
  const B = h.bacaklar.map((b, i) => { const gec = b.tur === 'deniz' ? b.gecitler.map((g) => GECIT[g]) : b.ulkeler.length > 1 ? ULKELER({ bacaklar: [b] }) : [], ek = [b.feribot > 5 ? `${yol(b.feribot)} kadarı feribotla` : '', b.kapi ? `${b.kapi} sınır kapısında bekleme` : '', b.tur === 'kara' && b.saat > son.o.hiz.gunluk * 1.4 ? 'sürücünün dinlenmesi süreye katıldı' : ''].filter(Boolean);
    return `<li style="${yolRenk(b.tur)}"><p>${durak(b.bas, !i, i ? h.bekle[i - 1] : 0)}</p><div><p>${TUR[b.tur][1]}, ${yol(b.km)}, ${sure(b.saat)}, ${co2(b.co2)}</p>${gec.length ? `<p class="rt-gec">${gec.map(kacir).join(', ')}</p>` : ''}${ek.length ? `<p class="rt-gec">${ek.join(', ')}</p>` : ''}</div></li>`; }).join('');
  return `<ol class="rt-yol">${B}<li class="rt-var"><p>${durak(h.bacaklar[h.bacaklar.length - 1].son, true)}</p></li></ol><p class="rt-karsi" data-karsi></p>`;
}
function kiyas() {
  if (S.length < 2) return ''; const L = [...S].sort((a, b) => a.co2 - b.co2), a = L[0], z = L[L.length - 1], k = z.co2 / a.co2; if (k < 1.3) return '';
  const hizli = z.saat < a.saat * 0.9; return `Bu yükü ${aracla(z)} göndermek, ${aracla(a)} göndermenin ${sayi(k, k < 10 ? 1 : 0)} katı CO₂ salar.${hizli ? ` Karşılığında yük ${sure(a.saat)} yerine ${sure(z.saat)} içinde varır.` : ''}`;
}
/** Seçili yol Süveyş ya da Panama'dan geçiyorsa: orası kapansa ne olurdu */
function karsi(h) {
  const k = ['suveys', 'panama'].find((g) => h.bacaklar.some((b) => b.gecitler.includes(g))), yer = $('[data-karsi]', LISTE); if (!k || !yer) return; const ad = KAPANIR.find((x) => x[0] === k)[2];
  KARSI ??= hesapla(W, son.n, son.v, { ...son.o, modlar: { deniz: true, demir: false, kara: false, hava: false }, kapali: [...son.o.kapali, k] }).secenek.find((x) => x.tur === 'deniz') || 0; const x = KARSI, bas = `${ad} kapansaydı`;
  const nere = x && ['umit', 'horn', 'kuzey', 'panama', 'suveys'].map((g) => (x.bacaklar.some((b) => b.gecitler.includes(g)) ? g : null)).find(Boolean), dolas = { umit: 'gemi Ümit Burnu’nu dolaşırdı', horn: 'gemi Güney Amerika’yı dolaşırdı', kuzey: 'gemi Kuzey Deniz Rotası’ndan giderdi', panama: 'gemi Panama’dan geçerdi', suveys: 'gemi Süveyş’ten geçerdi' }[nere] || 'yol değişirdi';
  yer.innerHTML = x ? `${bas} ${dolas}: deniz yolu ${yol(x.km)}, ${sure(x.saat)}, ${co2(x.co2)} CO₂e. <button type="button" data-kapat-gecit="${k}">${k === 'suveys' ? 'Süveyş’i kapatın' : 'Panama’yı kapatın'}</button>` : `${bas} bu iki yer arasında deniz yolu kalmazdı.`;
}
LISTE.addEventListener('click', (e) => {
  const g = e.target.closest('[data-kapat-gecit]'); if (g) { F.querySelector(`input[name=k][value=${g.dataset.kapatGecit}]`).checked = true; $('[data-gecit]').open = true; hesap(); return; }
  const b = e.target.closest('button[data-i]'); if (!b) return; const h = S[+b.dataset.i]; if (h === secili) return; secili = h; const y = scrollY, once = b.getBoundingClientRect().top; ciz(false); H.goster(S, S.indexOf(h)); const yeni = $(`button[data-i="${S.indexOf(h)}"]`, LISTE); yeni.focus({ preventScroll: true }); scrollTo({ top: y + yeni.getBoundingClientRect().top - once, behavior: 'instant' });
});
SIRALA.addEventListener('change', () => { if (S.length) ciz(false); });
F.addEventListener('submit', async (e) => { e.preventDefault(); for (const a of Object.values(alan)) { const y = await a.coz(); if (y) a.yaz(y); } ilk = false; hesap(); });
F.addEventListener('change', (e) => { if (!e.target.closest('.ya')) { ilk = false; degisti(); } }); F.addEventListener('input', (e) => { ilk = false; if (e.target.name === 't') degisti(); }); VF.addEventListener('input', degisti); VF.addEventListener('submit', (e) => e.preventDefault());
$('[data-degis]').addEventListener('click', () => { const { n, v } = { n: alan.n.yer, v: alan.v.yer }; alan.n.yaz(v); alan.v.yaz(n); ilk = false; hesap(); });
$('[data-buyut]').addEventListener('click', () => H.olcekle(1.8)); $('[data-kucult]').addEventListener('click', () => H.olcekle(1 / 1.8)); $('[data-sigdir]').addEventListener('click', () => H.sigdir());
$('[data-kopyala]').addEventListener('click', async () => { const m = $('[data-kopya]'); if (alan.n.yer && alan.v.yer) adresYaz(girdi()); try { await navigator.clipboard.writeText(location.href); m.textContent = 'Kopyalandı.'; } catch { m.textContent = 'Kopyalanamadı; adres çubuğundaki bağlantıyı kopyalayın.'; } setTimeout(() => { m.textContent = ''; }, 5000); });

/* ---------- açılış ---------- */
(async () => {
  const p = new URLSearchParams(location.search), oku = async (k) => { const s = p.get(k); if (!s) return null; return s.includes('_') ? yerOku(s) : (await bul(s, 1).catch(() => []))[0] || null; };
  let [n, v] = await Promise.all([oku('n'), oku('v')]); ilk = !n && !v; if (ilk) [n, v] = ORNEK[0].map(yerOku); for (const [k, y] of [['n', n], ['v', v]]) if (y) alan[k].yaz(y); else if (p.get(k)) alan[k].metin(p.get(k).slice(0, 60));
  const t = parseFloat(p.get('t')); if (t > 0) F.elements.t.value = t; if (p.get('m')) for (const x of $$('input[name=m]', F)) x.checked = p.get('m').split('-').includes(x.value); for (const k of (p.get('k') || '').split('-')) { const x = k && F.querySelector(`input[name=k][value="${CSS.escape(k)}"]`); if (x) { x.checked = true; $('[data-gecit]').open = true; } } if (p.get('kuzey') === '1') { F.elements.kuzey.checked = true; $('[data-gecit]').open = true; }
  H.kapaliYaz(girdi().kapali); zeminAl().then(H.zemin, () => {});
  durum('Dünya yol ağı iniyor', 0.04);
  let olmadi = false; try { const D = await aglariAl((k, m) => olmadi || durum('Dünya yol ağı iniyor', k / m)); durum('Yollar birleştiriliyor', 1); setTimeout(() => { W = kur(D); hesap(); }, 30); }
  catch (h) { olmadi = true; console.error(h); DURUM.innerHTML = '<p>Yol ağı indirilemedi. Bağlantınızı kontrol edin.</p><button type="button" class="dugme petrol">Yeniden dene</button>'; $('button', DURUM).addEventListener('click', () => location.reload()); }
})();
