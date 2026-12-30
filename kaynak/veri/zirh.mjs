// Samsung İnternet koyu modda siteleri zorla karartır ve bunu kapatmanın bir yolu yoktur. Yalnız o tarayıcıda (html.sam) renkli
// parçalar, rengi kendi kimlikli SVG süzgecinden alır: süzgeç karartmadan sonra uygulandığı için renk olduğu gibi kalır (css/zirh.css).
// Tek renkli süzgeç ne gelirse o renge, iki renkli süzgeç (z-…) siyah zemini birinciye, beyaz yazıyı ikinciye çevirir.
import { KONULAR } from './konu.mjs';
import { KUTULAR } from './renk.mjs';
import { RENKLER } from './gemi.mjs';
import { YUK_RENK } from './renk.mjs';
import { SIRKET_RENK } from './oyun.mjs';

const SUZGEC = {
  'r-petrol': '0b3f47', 'r-kirmizi': 'cf3a21', 'r-sari': 'efb32a', 'r-dugme': '14606b', 'r-mavi': '1f63a8', 'r-yesil': '2f7d52', 'r-gri': '40565e', 'r-cubuk': '17808a', 'r-cubuk2': '6f969c', 'r-beyaz': 'ffffff', 'r-murekkep': '10242b',
  's-kirmizi': 'cf3a21', 's-sari': 'efb32a', // yolculuk sahnesinin değişmeyen renkleri
  'z-kirmizi': 'cf3a21:ffffff', 'z-dugme': '14606b:ffffff', 'z-sari': 'efb32a:10242b', 'z-secim': 'cf3a21:ffffff', 'z-gece': '10242b:ffffff', 'y-sari': '10242b',
  'z-PDF': 'cf3a21:ffffff', 'z-WORD': '1f63a8:ffffff', 'z-EXCEL': '2a7049:ffffff', 'z-SUNUM': 'b4531c:ffffff', // dosya türleri
  ...Object.fromEntries(RENKLER.map(([k, x]) => [`g-${k}`, x.slice(1)])), // gemi türleri
  'yl-deniz': '7cbcf5', 'yl-demir': 'a5efc8', 'yl-kara': 'ef5b3e', 'yl-hava': 'efb32a', // rota kutusundaki taşıma türleri
  ...Object.fromEntries(YUK_RENK.map((x, i) => [`p-${i}`, `${x.slice(1)}:ffffff`])), // konteyneri paylaşan yükler
  ...Object.fromEntries(SIRKET_RENK.map(([k, , x]) => [`o-${k}`, `${x.slice(1)}:ffffff`])), // oyundaki şirketin rengi
  ...Object.fromEntries(Object.entries(KUTULAR).map(([k, x]) => [`k-${k}`, x[1].slice(1)])), ...Object.fromEntries(Object.entries(KONULAR).map(([k, x]) => [`t-${k}`, x[2].slice(1)])),
};
/** Betiğin metni sabittir (güvenlik kuralı özetini tanır); değiştirilmiş renkler <html data-z="kimlik:renk …"> ile gelir */
export const ZIRH = `<script>(function(){if(!/SamsungBrowser/i.test(navigator.userAgent)&&!/[?&]sam\\b/.test(location.search))return;var k=document.documentElement,z={};k.classList.add('sam');var h=function(c){return[0,2,4].map(function(i){return parseInt(c.substr(i,2),16)/255})},f=function(id,a,b){a=h(a);b=h(b);return'<filter id="'+id+'" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feComponentTransfer>'+['R','G','B'].map(function(k,i){return'<feFunc'+k+' type="linear" slope="'+(b[i]-a[i]).toFixed(4)+'" intercept="'+a[i].toFixed(4)+'"/>'}).join('')+'</feComponentTransfer></filter>'};('${Object.entries(SUZGEC).map((x) => x.join(':')).join(' ')} '+(k.dataset.z||'')).split(' ').forEach(function(s){s=s.split(':');if(/^[a-zA-Z0-9-]+$/.test(s[0])&&/^[0-9a-f]{6}$/.test(s[1]))z[s[0]]=[s[1],/^[0-9a-f]{6}$/.test(s[2])?s[2]:s[1]]});document.write('<svg aria-hidden="true" width="0" height="0" style="position:absolute">'+Object.keys(z).map(function(i){return f(i,z[i][0],z[i][1])}).join('')+'<filter id="zg" color-interpolation-filters="sRGB"><feComponentTransfer>'+['R','G','B'].map(function(k){return'<feFunc'+k+' type="linear" slope="1.55" intercept="-.06"/>'}).join('')+'</feComponentTransfer></filter></svg>')})()</script>`;
