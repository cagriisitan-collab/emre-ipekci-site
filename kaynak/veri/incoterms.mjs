// Incoterms 2020: masraf ve risk dağılımı. S satıcı, A alıcı, K sözleşmeye bağlı
export const ADIM = [
  ['paket', 'Ambalaj ve hazırlık'], ['yukle', 'Satıcının kapısında yükleme'], ['on', 'Limana ya da terminale götürme'], ['ihr', 'İhracat gümrüğü'], ['gemiye', 'Gemiye yükleme'],
  ['ana', 'Ana taşıma'], ['bosalt', 'Varış terminalinde boşaltma'], ['ith', 'İthalat gümrüğü ve vergiler'], ['son', 'Alıcının yerine götürme'], ['indir', 'Alıcının yerinde boşaltma'],
];
// kod: [adı, Türkçesi, deniz mi, masraf dizisi, riskin geçtiği adım (bu adım bitince), özet, risk cümlesi, sigorta]
export const TERIM = {
  EXW: ['Ex Works', 'İş yerinde teslim', 0, 'SAAAAAAAAA', 0, 'Satıcı malı kendi kapısında hazır eder, araca bile yüklemez. İhracat gümrüğü dahil gerisi alıcının işidir.', 'Mal satıcının iş yerinde alıcının emrine bırakılınca', 'Zorunlu değil'],
  FCA: ['Free Carrier', 'Taşıyıcıya teslim', 0, 'SSSSAAAAAA', 3, 'Satıcı ihracat gümrüğünü yapar, malı alıcının seçtiği taşıyıcıya teslim eder. Teslim yeri satıcının kapısıysa yüklemeyi de o yapar.', 'Mal, belirlenen yerde taşıyıcıya teslim edilince', 'Zorunlu değil'],
  CPT: ['Carriage Paid To', 'Taşıma ödenmiş teslim', 0, 'SSSSSSKAAA', 3, 'Satıcı navlunu varış yerine kadar öder ama risk çok daha önce, ilk taşıyıcıda alıcıya geçer. Masraf ile risk aynı yerde el değiştirmez.', 'Mal ilk taşıyıcıya teslim edilince', 'Zorunlu değil'],
  CIP: ['Carriage and Insurance Paid To', 'Taşıma ve sigorta ödenmiş teslim', 0, 'SSSSSSKAAA', 3, 'CPT gibidir; satıcı ayrıca alıcı adına geniş kapsamlı sigorta yaptırır.', 'Mal ilk taşıyıcıya teslim edilince', 'Satıcı yaptırır, geniş kapsam (A klozu)'],
  DAP: ['Delivered at Place', 'Belirlenen yerde teslim', 0, 'SSSSSSSASA', 8, 'Satıcı malı alıcının yerine kadar götürür, boşaltmaya hazır bırakır. İthalat gümrüğü alıcıdadır.', 'Mal varış yerinde, araç üstünde boşaltmaya hazır olunca', 'Zorunlu değil'],
  DPU: ['Delivered at Place Unloaded', 'Belirlenen yerde boşaltılmış teslim', 0, 'SSSSSSSASS', 9, 'Malı boşaltmayı satıcının üstlendiği tek kuraldır. İthalat gümrüğü yine alıcıdadır.', 'Mal varış yerinde boşaltılınca', 'Zorunlu değil'],
  DDP: ['Delivered Duty Paid', 'Gümrük vergileri ödenmiş teslim', 0, 'SSSSSSSSSA', 8, 'Satıcının yükü en ağır kuraldır: ithalat gümrüğü ve vergiler de onun. Alıcıya yalnız boşaltma kalır.', 'Mal varış yerinde, araç üstünde boşaltmaya hazır olunca', 'Zorunlu değil'],
  FAS: ['Free Alongside Ship', 'Gemi doğrultusunda teslim', 1, 'SSSSAAAAAA', 3, 'Satıcı malı geminin yanına, rıhtıma kadar getirir. Yükleme ve sonrası alıcının.', 'Mal, yükleme limanında geminin yanına konunca', 'Zorunlu değil'],
  FOB: ['Free on Board', 'Gemide teslim', 1, 'SSSSSAAAAA', 4, 'Satıcı malı alıcının gemisine yükler, masraf da risk de orada biter.', 'Mal gemiye yüklenince', 'Zorunlu değil'],
  CFR: ['Cost and Freight', 'Mal bedeli ve navlun', 1, 'SSSSSSKAAA', 4, 'Satıcı navlunu varış limanına kadar öder; risk ise yükleme limanında, gemide alıcıya geçer.', 'Mal gemiye yüklenince', 'Zorunlu değil'],
  CIF: ['Cost, Insurance and Freight', 'Mal bedeli, sigorta ve navlun', 1, 'SSSSSSKAAA', 4, 'CFR gibidir; satıcı ayrıca alıcı adına en azından dar kapsamlı sigorta yaptırır.', 'Mal gemiye yüklenince', 'Satıcı yaptırır, en az dar kapsam (C klozu)'],
};
