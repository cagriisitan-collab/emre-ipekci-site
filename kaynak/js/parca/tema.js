// Tuvale çizilen parçaların renkleri temadan gelir. Samsung İnternet sayfayı zorla karartabildiği, tuvale ise dokunmadığı için
// orada zemin de tuvale çizilir: petrol zemin, sayfa aydınlıkken de karartılmışken de okunur.
const KOK = document.documentElement;
export const SAM = KOK.classList.contains('sam');
const SABIT = { '--sahne': '#0b3f47', '--su': '#0b3f47', '--komsu': '#13525b', '--kara': '#2a727d', '--yazi': '#ffffff', '--cubuk': '#83bcc2', '--yol-deniz': '#86c1f7', '--yol-demir': '#74d6a2', '--yol-kara': '#ff8469', '--yol-hava': '#ffca52' };
const oku = (n) => getComputedStyle(KOK).getPropertyValue(n).trim();
export const renk = (n) => (SAM && SABIT[n]) || oku(n);
/** Tuvalde kullanılacak yazı tipi: '--bas' başlık, '--met' metin */
export const yaziTipi = (n) => oku(n) || 'Arial';
/** Açık ve koyu görünüm arasında geçince; yönetimdeki önizlemede renk ya da yazı tipi değişince ('gorunum' olayı) */
export const temaDegisince = (f) => { matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', f); addEventListener('gorunum', f); };
