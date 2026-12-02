// Şişe = oda. Yeni şişe eklemek için: bu klasöre <id>.js yaz (gilbeys.js örnek), sonra buraya ekle.
import gilbeys from './gilbeys.js';
import jack from './jack-daniels.js';
import jager from './jagermeister.js';

export const BOTTLES = [jack, gilbeys, jager];   // lobide soldan sağa sıra

// Etiket çizimlerinin ihtiyaç duyduğu fontlar (index.html'de de yüklenir)
export const FONTS = [
  '900 100px "Playfair Display"', 'italic 400 40px "Playfair Display"', '74px "Pinyon Script"',
  '400 22px "Josefin Sans"', '600 22px "Josefin Sans"', '400 60px "Rye"', '400 60px "UnifrakturMaguntia"',
];
