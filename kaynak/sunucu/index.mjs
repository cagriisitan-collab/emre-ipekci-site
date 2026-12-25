// Cloudflare Worker: siteyi veri tabanındaki içerikle sunar, /yonetim altında yönetim sayfasını çalıştırır.
import { Hata } from './hata.mjs';
import { vt, geceTemizligi } from './db.mjs';
import { GIRIS, HESAP, oturumBul, sahip } from './oturum.mjs';
import { ICERIK, TASIMA, sinirliOku } from './icerik.mjs';
import { mesajAl, denemePostasi } from './mesaj.mjs';
import { site, icerik, tekSayfa, html, BAK_BASLIK } from './site.mjs';
import { SAYFA } from './adresler.mjs';
import { kabuk } from '../sayfalar/_kabuk.mjs';
import { DOSYA } from './surum.gen.mjs';
import { esit, ozet } from './guvenlik.mjs';

const UC = { ...HESAP, ...ICERIK, ...TASIMA, async 'POST bildirim/dene'({ env, oturum, girdi }) { sahip(oturum); const k = String(girdi.eposta ?? ''); if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(k)) throw new Hata(400, 'Önce e-posta adresini yazın.'); await denemePostasi(env, k); return {}; } };
const json = (v, durum = 200, cerezler = []) => { const b = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' }); for (const c of cerezler) b.append('set-cookie', c); return new Response(JSON.stringify(v), { status: durum, headers: b }); };

/** İstek bu sitenin kendi sayfasından mı geliyor? Değilse hiçbir değişiklik yapılamaz. */
function kendiSitemiz(istek, url) {
  const s = istek.headers.get('sec-fetch-site'); if (s && s !== 'same-origin') throw new Hata(403, 'İstek başka bir siteden geldi.');
  if (istek.method !== 'GET' && istek.headers.get('origin') !== url.origin) throw new Hata(403, 'İstek başka bir siteden geldi.');
}

/** Eski siteyi taşırken kullanılan geçici anahtar: yalnız taşıma uçlarını ve dosya yüklemeyi açar. TASIMA_KODU silinince kapanır. */
async function tasimaOturumu(istek, env, ad) {
  const k = istek.headers.get('x-tasima'); if (!k || typeof env.TASIMA_KODU !== 'string' || env.TASIMA_KODU.length < 32 || !(/^(GET|POST) tasi\//.test(ad) || ad === 'POST medya')) return null;
  return esit(await ozet(k), await ozet(env.TASIMA_KODU)) ? { ozet: '', dogrulandi: 0, hesap: { no: null, ad: 'Taşıma', kullanici: '', rol: 'sahip' } } : null;
}

async function api(istek, env, ctx, url) {
  kendiSitemiz(istek, url); if (istek.headers.get('x-yonetim') !== '1') throw new Hata(403, 'İstek eksik.');
  const ad = `${istek.method} ${url.pathname.slice('/yonetim/api/'.length)}`, acik = Object.hasOwn(GIRIS, ad), f = acik ? GIRIS[ad] : Object.hasOwn(UC, ad) ? UC[ad] : null;
  if (!f) throw new Hata(404, 'Böyle bir işlem yok.');
  const db = await vt(env), oturum = !acik || ad === 'GET durum' ? (await tasimaOturumu(istek, env, ad)) ?? (await oturumBul(db, istek)) : null;
  if (!acik && !oturum) throw new Hata(401, 'Oturumunuz kapandı. Yeniden giriş yapın.', { giris: true });
  let girdi = {};
  if (istek.method !== 'GET' && ad !== 'POST medya') {
    if (!/^application\/json\b/.test(istek.headers.get('content-type') || '')) throw new Hata(415, 'İstek okunamadı.');
    const m = new TextDecoder().decode(await sinirliOku(istek, 1_800_000)); if (m) { try { girdi = JSON.parse(m); } catch { throw new Hata(400, 'İstek okunamadı.'); } } if (!girdi || typeof girdi !== 'object' || Array.isArray(girdi)) throw new Hata(400, 'İstek okunamadı.');
  }
  const cerezler = [], r = await f({ istek, env, ctx, url, db, oturum, girdi, cerezler, sonra: (p) => ctx.waitUntil(p.catch(() => {})) });
  return r instanceof Response ? r : json(r, 200, cerezler);
}

const YONETIM_BASLIK = {
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'self' https://www.youtube-nocookie.com; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
  'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer',
};
/** Yönetim sayfasının iskeleti: içinde hiçbir bilgi yoktur, her şey oturum doğrulandıktan sonra istenir */
const yonetimSayfasi = () => html(`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Yönetim | Emre İpekçi</title>
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#072d34">
<link rel="icon" href="/varlik/gorsel/simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/varlik/gorsel/simge-180.png">
<link rel="preload" href="/varlik/yazi/baslik.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/varlik/yazi/metin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/${DOSYA['varlik/yonetim/panel.css']}">
</head>
<body>
<div id="panel"><noscript><p>Yönetim sayfası için tarayıcınızda JavaScript açık olmalı.</p></noscript></div>
<script type="module" src="/${DOSYA['varlik/yonetim/panel.js']}"></script>
</body>
</html>
`, 200, YONETIM_BASLIK);

/** Yayınlanmamış hâlin site görünümü */
async function onizleme(istek, env, url) {
  const db = await vt(env), o = await oturumBul(db, istek); if (!o) return new Response(null, { status: 302, headers: { location: '/yonetim', 'cache-control': 'no-store' } });
  const r = await db.prepare('SELECT * FROM icerik WHERE no = ?').bind(+url.pathname.split('/').pop() || 0).first(); if (!r) return html('<!doctype html><meta charset="utf-8"><p>Bu içerik artık yok.</p>', 404, YONETIM_BASLIK);
  const v = await icerik(env, istek, url), b = r.bekleyen ? JSON.parse(r.bekleyen) : null;
  return html(kabuk(await tekSayfa(db, v, { ...r, ...(b || {}) }, r.durum !== 'yayin' || !!b), v, { surum: (y) => DOSYA[y] || y }), 200, { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
}

/** Görünüm bölümünün canlı önizlemesi: sitenin kendi sayfası. /yonetim/bak/ ana sayfa, /yonetim/bak/yazilar/ yazılar, /yonetim/bak/yazi/ başlıklı bir yazı */
async function bak(istek, env, url) {
  const db = await vt(env); if (!(await oturumBul(db, istek))) return html('<!doctype html><meta charset="utf-8"><p>Oturumunuz kapandı.</p>', 401, BAK_BASLIK);
  const v = await icerik(env, istek, url), yol = url.pathname.slice('/yonetim/bak'.length) || '/'; v.canli.bak = true; let s = Object.hasOwn(SAYFA, yol) && SAYFA[yol](v);
  if (yol === '/yazi/') { const r = (await db.prepare(`SELECT * FROM icerik WHERE tur = 'yazi' AND durum = 'yayin' AND govde <> '' ORDER BY govde LIKE '%"heading"%' DESC, tarih DESC LIMIT 1`).first()); s = r ? await tekSayfa(db, v, r) : SAYFA['/yazilar/'](v); }
  if (!s) return html('<!doctype html><meta charset="utf-8"><p>Bu sayfa yok.</p>', 404, BAK_BASLIK);
  return html(kabuk(s, v, { surum: (y) => DOSYA[y] || y }), 200, BAK_BASLIK);
}

export default {
  async fetch(istek, env, ctx) {
    const url = new URL(istek.url), yol = url.pathname;
    try {
      if (yol.startsWith('/yonetim/api/')) return await api(istek, env, ctx, url);
      if (yol === '/api/mesaj') { if (istek.method !== 'POST') throw new Hata(405, 'Desteklenmiyor'); kendiSitemiz(istek, url); return json(await mesajAl(istek, env, ctx, url)); }
      if (yol === '/yonetim' || yol.startsWith('/yonetim/')) { if (istek.method !== 'GET') throw new Hata(405, 'Desteklenmiyor'); return /^\/yonetim\/onizle\/\d+$/.test(yol) ? await onizleme(istek, env, url) : yol.startsWith('/yonetim/bak/') ? await bak(istek, env, url) : yonetimSayfasi(); }
      return await site(istek, env, ctx, url);
    } catch (h) {
      const api_ = yol.startsWith('/yonetim/api/') || yol.startsWith('/api/');
      if (h instanceof Hata) return api_ ? json({ hata: h.message, ...h.ek }, h.durum) : new Response(h.message, { status: h.durum, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      console.error(yol, h.stack || h);
      return api_ ? json({ hata: 'Sunucuda beklenmeyen bir sorun oldu. Yeniden deneyin.' }, 500) : html('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Emre İpekçi</title><p>Sayfa şu an açılamadı. Birazdan yeniden deneyin.</p></html>', 500, { 'cache-control': 'no-store' });
    }
  },
  async scheduled(olay, env) { await geceTemizligi(await vt(env)); },
};
