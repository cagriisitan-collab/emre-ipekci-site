// Yolculuğun sekiz durağı. ton: yazı rengi (acik = koyu gökyüzünde beyaz yazı). dur, yol: durakta ve sonraki yolda geçen pay; oynatma süresi bunlardan hesaplanır.
export const DURAKLAR = [
  { ad: 'Bahçe', pus: '20 66 76', yer: 'Çarşamba Ovası', ton: 'acik', dur: 0.55, yol: 0.75 },
  { ad: 'Depo', pus: '246 219 176', yer: 'Tekkeköy', ton: 'koyu', dur: 0.6, yol: 0.8 },
  { ad: 'Kara yolu', pus: '208 232 232', yer: 'Samsun sahili', ton: 'koyu', dur: 0.6, yol: 0.8 },
  { ad: 'Gümrük', pus: '206 230 233', yer: 'Samsun Limanı girişi', ton: 'koyu', dur: 0.6, yol: 1.5 },
  { ad: 'Deniz yolu', pus: '222 232 222', yer: 'Karadeniz', ton: 'koyu', dur: 0.6, yol: 0.9 },
  { ad: 'Hava yolu', pus: '122 58 66', yer: 'Açık deniz', ton: 'acik', dur: 0.6, yol: 1.4 },
  { ad: 'Demir yolu', pus: '10 44 56', yer: 'Avrupa', ton: 'acik', dur: 0.75, yol: 1 },
  { ad: 'Teslim', pus: '214 234 236', yer: 'Çikolatacı', ton: 'koyu', dur: 0.7, yol: 0 },
];
/** [u, gün, vakit, durum] */
export const TAKIP = [
  [0, '1. gün, şafak', 'Fındık toplandı'],
  [0.35, '1. gün, sabah', 'Traktörle depoya gidiyor'],
  [0.9, '1. gün, sabah', 'Depoda konteynere yükleniyor'],
  [1.25, '1. gün, sabah', 'Tırla yola çıktı'],
  [1.75, '1. gün, öğlene doğru', 'Samsun sahilinden geçiyor'],
  [2.85, '1. gün, öğle', 'Gümrükte, evrak kontrolünde'],
  [3.12, '1. gün, öğle', 'Bariyer kalktı, limana giriyor'],
  [3.44, '1. gün, öğleden sonra', 'Vinçle gemiye yükleniyor'],
  [3.82, '1. gün, öğleden sonra', 'Gemi rıhtımdan ayrıldı'],
  [4.3, '5. gün', 'Denizde'],
  [4.8, '9. gün, gün batımı', 'Denizde'],
  [5.25, '12. gün, akşam', 'Varış limanına yanaşıyor'],
  [5.44, '12. gün, akşam', 'Gemiden trene aktarılıyor'],
  [5.78, '12. gün, gece', 'Trenle yolda'],
  [6.3, '13. gün, şafak', 'Kamyonete geçti, son kilometre'],
  [6.88, '13. gün, sabah', 'Teslim edildi'],
];
