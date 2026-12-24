import { kutuBaslik } from './_kabuk.mjs';
export default () => ({
  dosya: '404.html', baslik: 'Sayfa bulunamadı', aciklama: 'Aradığınız sayfa bulunamadı.',
  govde: `${kutuBaslik({ ad: 'Kayıp yük', renk: '#40565e', sira: 404, alt: '<p>Bu adreste bir sayfa yok. Bağlantı eskimiş ya da eksik kopyalanmış olabilir.</p><p class="ilk-dugmeler"><button type="button" class="dugme kirmizi" data-ara>Sitede arayın</button><a class="dugme cizgi" href="./">Ana sayfaya dönün</a></p>' })}`,
});
