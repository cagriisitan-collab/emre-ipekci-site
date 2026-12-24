/** Kullanıcıya gösterilecek hata: durum kodu, ileti ve isteğe bağlı ek bilgi */
export class Hata extends Error {
  constructor(durum, ileti, ek = {}) { super(ileti); this.durum = durum; this.ek = ek; }
}
