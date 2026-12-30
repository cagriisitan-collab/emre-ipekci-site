// Süre, mesafe ve salımın yazılışı: rota sayfası ve ana sayfadaki kutu
import { sayi } from './metin.js';
export const sureYaz = (s) => (s < 1 ? `${Math.max(5, Math.round((s * 60) / 5) * 5)} dakika` : s < 48 ? `${sayi(Math.round(s))} saat` : `${sayi(s / 24, s < 240 ? 1 : 0)} gün`);
export const yolYaz = (km) => `${sayi(Math.max(1, Math.round(km)))} km`;
export const salimYaz = (kg) => (kg < 1000 ? `${sayi(Math.max(kg < 10 ? 0.1 : 1, kg), kg < 10 ? 1 : 0)} kg` : `${sayi(kg / 1000, kg < 1e4 ? 2 : kg < 1e5 ? 1 : 0)} ton`);
