// Tek parça belgeler: sözlük, özgeçmiş, sayfa metinleri, görünüm, ayarlar. Her birinin varsayılanı kodda, değiştirilmiş hâli veri tabanındadır.
import { SOZLUK } from '../veri/sozluk.mjs';
import { HOCA } from '../veri/hoca.mjs';
import { METINLER, METIN, metinGuncel } from '../veri/metinler.mjs';
import { KONULAR } from '../veri/konu.mjs';
import { SEHIR } from '../veri/harita.mjs';
import { ARACLAR, YAN_MENU } from '../veri/site.mjs';
import { bagTemiz, gorselTemiz } from '../govde.mjs';
import { gorunumKisa } from '../gorunum.mjs';
import { belgeTemiz } from '../dosya.mjs';
import { Hata } from './hata.mjs';

const yazi = (x, n, ad, zorunlu = false) => { const m = String(x ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').replace(/\s*\n\s*/g, ' ').trim(); if (zorunlu && !m) throw new Hata(400, `${ad} boş kalamaz.`); if (m.length > n) throw new Hata(400, `${ad} en çok ${n} karakter olabilir, şu an ${m.length}.`); return m; };
const liste = (x, n, ad) => { if (!Array.isArray(x)) throw new Hata(400, `${ad} okunamadı.`); if (x.length > n) throw new Hata(400, `${ad} en çok ${n} satır olabilir.`); return x; };
const yil = (x, ad) => { const n = +x; if (!Number.isInteger(n) || n < 1950 || n > 2100) throw new Hata(400, `${ad} yılı dört rakam olmalı.`); return n; };
const baglanti = (x, ad) => { const m = yazi(x, 500, ad); if (!m) return ''; const u = /^https?:\/\//i.test(m) ? bagTemiz(m) : null; if (!u) throw new Hata(400, `${ad} için https:// ile başlayan tam adresi yazın.`); return u; };
/** Satırın sonuna, varsa, eklenen dosyanın adresi */
const ekli = (x) => { const a = belgeTemiz(x); return a ? [a] : []; };
/** Özgeçmiş fotoğrafı: yalnız bu siteye yüklenmiş resim. ana: ana sayfadaki tanıtımda da görünsün */
const fotoTemiz = (f) => { const src = gorselTemiz(f?.src), n = (x) => (Number.isInteger(+x) && +x > 0 && +x < 8001 ? +x : 0); return src ? { src, en: n(f.en), boy: n(f.boy), ana: f.ana === true } : null; };
const kisaAdres = (x) => yazi(x, 200, 'Yazı').replace(/^https?:\/\/(www\.)?emreipekci\.com\//i, '').replace(/^\/|\/$/g, '');

export const BELGE = {
  sozluk: {
    ad: 'Sözlük', varsayilan: { onayli: false, terimler: SOZLUK },
    temiz: (d) => ({
      onayli: !!d.onayli,
      terimler: liste(d.terimler, 1500, 'Sözlük').map((t) => {
        const ad = yazi(t[0], 80, 'Terim', true), k = KONULAR[t[3]] ? t[3] : 'N', ham = String(t[4] ?? '').trim();
        const b = !ham ? '' : ARACLAR.some((a) => a.dosya === ham) ? ham : /^[a-z0-9-]{2,200}$/.test(kisaAdres(ham)) ? kisaAdres(ham) : baglanti(ham, `“${ad}” teriminin bağlantısı`);
        return [ad, yazi(t[1], 160, `“${ad}” için başka adları`), yazi(t[2], 900, `“${ad}” teriminin tanımı`, true), k, ...(b ? [b, yazi(t[5], 160, 'Bağlantı metni') || ad] : [])];
      }),
    }),
  },
  ozgecmis: {
    ad: 'Özgeçmiş', varsayilan: HOCA,
    temiz: (d) => ({
      unvan: yazi(d.unvan, 90, 'Unvan ve ad', true), tanitim: yazi(d.tanitim, 500, 'Tanıtım', true), arastirma: yazi(d.arastirma, 700, 'Araştırma metni', true), kaynak: yazi(d.kaynak, 200, 'Kaynak notu'), foto: fotoTemiz(d.foto),
      profil: Object.fromEntries([['yok', 'YÖK Akademik'], ['scholar', 'Google Scholar'], ['orcid', 'ORCID'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['facebook', 'Facebook'], ['notlar', 'Ders notları klasörü']].map(([k, ad]) => [k, baglanti(d.profil?.[k], ad)])),
      durak: liste(d.durak, 40, 'Yolculuk').map((x) => { const sehir = yazi(x.sehir, 40, 'Şehir', true); if (!SEHIR[sehir]) throw new Hata(400, `“${sehir}” haritada yok. Listeden bir il seçin.`); return { sehir, yil: yazi(x.yil, 30, 'Yıl', true), bas: yazi(x.bas, 80, 'Durak başlığı', true), metin: yazi(x.metin, 500, 'Durak metni') }; }),
      seminer: liste(d.seminer, 200, 'Seminerler').map((x) => { const s = yazi(x[0], 40, 'Şehir', true); if (!SEHIR[s]) throw new Hata(400, `“${s}” haritada yok. Listeden bir il seçin.`); return [s, yazi(x[1], 40, 'İl') || s, yazi(x[2], 160, 'Seminerin adı', true), yil(x[3], 'Seminerin'), kisaAdres(x[4]), ...ekli(x[5])]; }),
      tez: liste(d.tez, 10, 'Tezler').map((x) => [yazi(x[0], 60, 'Tezin türü ve yılı', true), yazi(x[1], 300, 'Tezin adı', true), yazi(x[2], 200, 'Üniversite'), ...ekli(x[3])]),
      makale: liste(d.makale, 400, 'Makaleler').map((x) => { const ad = yazi(x[1], 400, 'Makalenin adı', true), doi = yazi(x[5], 200, 'DOI').replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, ''); if (doi && !/^10\.\d{4,9}\/[^\s"<>]+$/.test(doi)) throw new Hata(400, `“${ad.slice(0, 50)}…” için DOI 10. ile başlamalı.`); return [yil(x[0], 'Makalenin'), ad, yazi(x[2], 300, 'Yazarlar', true), yazi(x[3], 300, 'Dergi', true), yazi(x[4], 40, 'Dizin'), doi, ...ekli(x[6])]; }).sort((a, b) => b[0] - a[0]),
    }),
  },
  metinler: {
    ad: 'Sayfa metinleri', varsayilan: METIN, oku: metinGuncel,
    temiz: (d) => Object.fromEntries(METINLER.map(([k, bolum, alan, v, n]) => [k, yazi(d[k] ?? v, n, `${bolum}, ${alan.toLocaleLowerCase('tr')}`, true)])),
  },
  gorunum: { ad: 'Görünüm', varsayilan: {}, sahip: true, temiz: gorunumKisa }, // yalnız özgünden farklı olanlar durur
  ayarlar: {
    ad: 'Ayarlar', varsayilan: { yorumlar: true, bildirim: '', yan: Object.fromEntries(YAN_MENU.map(([k]) => [k, true])) }, sahip: true,
    temiz: (d) => { const b = yazi(d.bildirim, 200, 'E-posta adresi'); if (b && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(b)) throw new Hata(400, 'E-posta adresi eksik ya da yanlış yazılmış.'); return { yorumlar: d.yorumlar !== false, bildirim: b, yan: Object.fromEntries(YAN_MENU.map(([k]) => [k, d.yan?.[k] !== false])) }; },
  },
};
/** Veri tabanındaki belge metni → nesne */
export const belgeAc = (ad, j) => { const d = JSON.parse(j); return BELGE[ad].oku ? BELGE[ad].oku(d) : d; };
export const belgeOku = async (db, ad) => { const r = await db.prepare('SELECT deger, surum, degisti FROM belge WHERE ad = ?').bind(ad).first(); return r ? { deger: belgeAc(ad, r.deger), surum: r.surum, degisti: r.degisti } : { deger: BELGE[ad].varsayilan, surum: 0, degisti: null }; };
