// Yüklenecek resmi tarayıcıda küçültür: en çok 1600 piksel, WebP (Safari'de JPEG). Yeniden çizildiği için konum gibi gizli bilgiler de silinir.
const EN_COK = 1600;
export async function kucult(blob) {
  const r = await createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(() => null); if (!r) throw new Error('Bu resim açılamadı. JPG, PNG ya da WebP bir resim seçin.');
  const o = Math.min(1, EN_COK / Math.max(r.width, r.height)), en = Math.max(1, Math.round(r.width * o)), boy = Math.max(1, Math.round(r.height * o));
  const t = document.createElement('canvas'); t.width = en; t.height = boy; const c = t.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(r, 0, 0, en, boy); r.close?.();
  const yap = (tur, k) => new Promise((ok) => t.toBlob(ok, tur, k));
  let b = await yap('image/webp', 0.84); if (b?.type === 'image/webp') return { blob: b, en, boy, uzanti: 'webp' };
  // WebP yazamayan tarayıcı: saydamlık yoksa JPEG
  const d = c.getImageData(0, 0, en, boy).data; let saydam = false; for (let i = 3; i < d.length && !saydam; i += 4 * 97) saydam = d[i] < 250;
  b = await yap(saydam ? 'image/png' : 'image/jpeg', 0.86); return { blob: b, en, boy, uzanti: saydam ? 'png' : 'jpg' };
}
