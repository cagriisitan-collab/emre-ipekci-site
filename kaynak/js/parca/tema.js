// Tuvale çizilen parçaların renkleri temadan gelir. Samsung İnternet sayfayı zorla karartabildiği, tuvale ise dokunmadığı için
// orada zemin de tuvale çizilir: petrol zemin, sayfa aydınlıkken de karartılmışken de okunur.
const KOK = document.documentElement;
export const SAM = KOK.classList.contains('sam');
const SABIT = { '--sahne': '#0b3f47', '--su': '#0b3f47', '--komsu': '#13525b', '--kara': '#2a727d', '--yazi': '#ffffff', '--cubuk': '#83bcc2' };
export const renk = (n) => (SAM ? SABIT[n] : getComputedStyle(KOK).getPropertyValue(n).trim());
export const temaDegisince = (f) => matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', f);
