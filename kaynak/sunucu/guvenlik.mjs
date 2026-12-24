// Şifreleme, imza ve tek kullanımlık kod işleri. Hiçbir gizli değer kaynak kodda durmaz:
//   ANAHTAR       sunucunun gizli anahtarı (Cloudflare'de "secret"). Bütün alt anahtarlar bundan türetilir.
//   KURULUM_KODU  ilk hesabı açan tek kullanımlık kod (Cloudflare'de "secret").
const te = new TextEncoder(), td = new TextDecoder();

export const b64 = (u) => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const b64coz = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const rastgele = (n) => crypto.getRandomValues(new Uint8Array(n));
export const ozet = async (m) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', typeof m === 'string' ? te.encode(m) : m)));

/** Süresi içeriğe bağlı olmayan karşılaştırma */
export function esit(a, b) {
  const x = te.encode(String(a)), y = te.encode(String(b)); let f = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) f |= x[i] ^ y[i % (y.length || 1)];
  return f === 0;
}

let sakli; // aynı ANAHTAR için türetilmiş anahtarlar
/** @returns {Promise<{imza: CryptoKey, kutu: CryptoKey}|null>} ANAHTAR tanımlı değilse null */
export async function anahtarlar(env) {
  const a = env.ANAHTAR; if (typeof a !== 'string' || a.length < 32) return null;
  if (sakli?.a === a) return sakli.k;
  const ana = await crypto.subtle.importKey('raw', te.encode(a), 'HKDF', false, ['deriveKey']);
  const turet = (ne, alg, is) => crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('emreipekci.com'), info: te.encode(ne) }, ana, alg, false, is);
  const k = { imza: await turet('imza-1', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']), kutu: await turet('kutu-1', { name: 'AES-GCM', length: 256 }, ['encrypt', 'decrypt']) };
  sakli = { a, k }; return k;
}

/** Sunucu anahtarıyla imza. ilk parça her zaman imzanın ne için olduğudur, böylece bir yerin imzası başka yerde geçmez. */
export const imzala = async (k, ...parca) => b64(new Uint8Array(await crypto.subtle.sign('HMAC', k.imza, te.encode(JSON.stringify(parca.map(String))))));

/** Şifrelenmiş, amacı belli, istenirse süreli paket. İçini yalnız bu sunucu açabilir. */
export async function paketle(k, amac, veri, omurSn = 0) {
  const iv = rastgele(12), d = te.encode(JSON.stringify({ v: veri, son: omurSn ? Date.now() + omurSn * 1000 : 0 }));
  const s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(amac) }, k.kutu, d));
  const o = new Uint8Array(12 + s.length); o.set(iv); o.set(s, 12); return b64(o);
}
/** Paketi açar; amacı tutmuyorsa, kurcalanmışsa ya da süresi geçmişse null */
export async function paketAc(k, amac, p) {
  try {
    const u = b64coz(String(p)), d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: te.encode(amac) }, k.kutu, u.slice(12));
    const { v, son } = JSON.parse(td.decode(d)); return son && son < Date.now() ? null : v;
  } catch { return null; }
}

/* ---- iki adımlı giriş: RFC 6238, 30 saniye, 6 hane ---- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function b32(u) { let o = '', b = 0, n = 0; for (const x of u) { b = (b << 8) | x; n += 8; while (n >= 5) { o += B32[(b >>> (n - 5)) & 31]; n -= 5; } b &= (1 << n) - 1; } return n ? o + B32[(b << (5 - n)) & 31] : o; }
export async function totp(gizli, sayac) {
  const k = await crypto.subtle.importKey('raw', gizli, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']), d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(sayac));
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, d.buffer)), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
/** Kod tutuyorsa kodun ait olduğu 30 saniyelik dilim, yoksa 0. son: en son kullanılan dilim; aynı kod ikinci kez geçmez. */
export async function totpBak(gizli, kod, son = 0) {
  const s = Math.floor(Date.now() / 30000); let bulundu = 0;
  for (const i of [0, -1, 1]) if (esit(kod, await totp(gizli, s + i)) && s + i > son && !bulundu) bulundu = s + i;
  return bulundu;
}

/** Yedek kod: 10 karakter, karışan harfler yok (0/O, 1/I/L) */
export const yedekKod = () => { const H = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let o = ''; while (o.length < 10) for (const b of rastgele(16)) if (b < 248 && o.length < 10) o += H[b % 31]; return `${o.slice(0, 5)}-${o.slice(5)}`; };
export const yedekSade = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
