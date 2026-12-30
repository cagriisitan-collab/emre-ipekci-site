// Ana sayfanın ve birkaç sayfanın yönetim sayfasından değiştirilebilen metinleri.
// [anahtar, bölüm, alanın adı, varsayılan metin, en çok harf]. {n}: yazı sayısı.
export const METINLER = [
  ['d0b', '1. durak: Bahçe', 'Başlık', 'Lojistiği bir çuval fındıkla anlatalım', 60],
  ['d0p', '1. durak: Bahçe', 'Metin', 'Çarşamba Ovası’nda toplandı, Avrupa’da bir çikolatacıya gidecek. Başlatın, birlikte götürelim.', 220],
  ['d1b', '2. durak: Depo', 'Başlık', 'Depoda mal beklemez, hazırlanır', 60],
  ['d1p', '2. durak: Depo', 'Metin', 'Çuvallar ayıklanır, paletlenir, konteynere yerleşir. Depo yeri seçilirken gümrüğe, fabrikaya ve ticaret merkezine yakınlığa bakılır.', 220],
  ['d2b', '3. durak: Kara yolu', 'Başlık', 'Kapıdan kapıya tek başına giden yol', 60],
  ['d2p', '3. durak: Kara yolu', 'Metin', 'Gemi, tren ve uçak kapınıza gelemez; yolculuğun başında da sonunda da bir kamyon vardır.', 220],
  ['d3b', '4. durak: Gümrük', 'Başlık', 'Malın yanında evrakı da yolculuk eder', 60],
  ['d3p', '4. durak: Gümrük', 'Metin', 'Fatura, çeki listesi, menşe ve dolaşım belgeleri tamamsa bariyer kalkar. Biri eksikse mal bekler, bekledikçe masraf yazar.', 220],
  ['d4b', '5. durak: Deniz yolu', 'Başlık', 'Kapak bir kez kapanır', 60],
  ['d4p', '5. durak: Deniz yolu', 'Metin', 'Kırmızı kutu tırdan gemiye geçti, içindeki çuvala kimse dokunmadı. Taşıma türü değişirken yük birimi hiç açılmıyorsa adı intermodaldir.', 220],
  ['d5b', '6. durak: Hava yolu', 'Başlık', 'Acelesi olan yukarıdan gider', 60],
  ['d5p', '6. durak: Hava yolu', 'Metin', 'Hava kargo en hızlısı, en pahalısıdır. Fındık bekler; kesme çiçek, ilaç ve duran fabrikanın yedek parçası beklemez.', 220],
  ['d6b', '7. durak: Demir yolu', 'Başlık', 'Gece boyunca ray üstünde', 60],
  ['d6p', '7. durak: Demir yolu', 'Metin', 'Bir ton yükü bir kilometre taşımanın bedeli, gram CO₂ eşdeğeri:', 120],
  ['d7b', '8. durak: Teslim', 'Başlık', 'Fındık yerine ulaştı', 60],
  ['d7p', '8. durak: Teslim', 'Alıntı', 'Lojistik bir ürünün ihtiyaç duyulduğu noktaya teslimi ile ancak son bulur.', 200],
  ['merakb', 'Konular', 'Başlık', 'Neyi merak ediyorsunuz?', 60],
  ['tezgahb', 'Araçlar', 'Başlık', 'Okumak\u00a0yetmez, deneyin', 60],
  ['tezgahp', 'Araçlar', 'Metin', 'Derste ve stajda işe yarayacak hesaplar ve çizimler. Hepsi tarayıcınızda çalışır, girdiğiniz bilgi hiçbir yere gitmez.', 240],
  ['gemib', 'Gemi haritası', 'Başlık', 'Gemiler şu anda nerede?', 60],
  ['gemip', 'Gemi haritası', 'Metin', 'Karadeniz’den Süveyş’e, Samsun Limanı’ndan Şanghay’a, gemileri canlı haritada izleyin.', 240],
  ['rotab', 'Rota kutusu', 'Başlık', 'Hangi yoldan gitsin?', 60],
  ['rotap', 'Rota kutusu', 'Metin', 'Dünyanın iki noktasını yazın; deniz, demir, kara ve hava yolunu süresi ve karbon salımıyla karşılaştırın.', 240],
  ['sahab', 'Yazılar', 'Başlık', '{n}\u00a0yazı, {n}\u00a0konteyner', 60],
  ['sahap', 'Yazılar', 'Metin', 'Her kutu bir yazı, rengi konusu. Üstüne gelin ya da dokunun, içinde ne olduğunu görün.', 240],
  ['ogrencib', 'Öğrenciler', 'Başlık', 'Lojistik bölümünü mü düşünüyorsunuz?', 70],
  ['ogrencip', 'Öğrenciler', 'Metin', 'Tercih döneminde en çok sorulanlar ve yanıtları. Okuduktan sonra aklınızda kalan olursa sorun.', 240],
  ['hocab', 'Emre İpekçi', 'Başlık', 'Sektörden kürsüye', 60],
  ['hocap', 'Emre İpekçi', 'Metin', 'Dr. Öğr. Üyesi Emre İpekçi blogu Ocak 2010’da, lojistik öğrencisiyken açtı. Schenker Arkas’ta staj yaptı, DHL’de deniz yolu ve uluslararası tedarik zinciri işlerinde çalıştı. 2016’dan beri üniversitede ders veriyor; bugün Samsun Üniversitesi Denizcilik İşletmeleri Yönetimi Bölümünde.', 700],
  ['notlarb', 'Ders notları', 'Başlık', 'Ders notları', 60],
  ['notlarp', 'Ders notları', 'Metin', 'Derslerde kullanılan notların tamamı tek klasörde.', 200],
  ['kulupb', 'Kulüpler', 'Başlık', 'Lojistik kulübünüz mü var?', 60],
  ['kulupp', 'Kulüpler', 'Metin', 'Üniversitenizin kulübünü yazın, etkinlikler için iletişimde kalalım.', 200],
  ['yazilarp', 'Yazılar sayfası', 'Giriş', '2010’dan bu yana {n} yazı, her biri bir konteyner. Bir konu seçin ya da içinde geçen bir sözcüğü yazın.', 240],
  ['sorup', 'Soru sor sayfası', 'Giriş', 'Sorunuzu yazarken daha önce yanıtlanmış benzer yazılar belirir; belki cevabınız hazırdır.', 240],
  ['sorun', 'Soru sor sayfası', 'Formun yanındaki not', 'Yoğun dönemlerde yanıt gecikebilir.', 200],
];
export const METIN = Object.fromEntries(METINLER.map(([k, , , m]) => [k, m]));
/** Değişen varsayılanlar: kayıtlı metin eskisinin aynısıysa hiç değiştirilmemiş sayılır, yenisi gösterilir */
const ESKI = { tezgahp: 'Derste ve stajda işe yarayacak dört araç. Hepsi tarayıcınızda çalışır, girdiğiniz bilgi hiçbir yere gitmez.' };
export const metinGuncel = (d) => { for (const k in ESKI) if (d[k] === ESKI[k]) d[k] = METIN[k]; return d; };
