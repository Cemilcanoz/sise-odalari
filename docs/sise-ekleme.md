# Yeni şişe (oda) ekleme

1. `src/bottles/gilbeys.js`'i kopyala: `src/bottles/<id>.js`.
2. Ayar nesnesini doldur:

| Alan | Ne |
|---|---|
| `id`, `name` | URL'deki kimlik (`#oda=<id>`) ve görünen ad |
| `room` | `title`, `tagline`, `accent` (arayüz vurgu rengi) |
| `dims` | mm cinsinden: `W` genişlik, `D` derinlik, `BODY` gövdenin bittiği yükseklik, `SH` omzun bittiği, `NECK` ağız; `neckR` boyun yarıçapı; `n` kesit köşeliliği (2 yuvarlak, 3–4 yuvarlak köşeli, 7 kare); `shoulderPow` omuz eğrisi |
| `dims.neck` | isteğe bağlı boyun profili `[[y, r], …]` (omuzdan ağza; şişkinlik, halka) — verilirse `neckR` yerine geçer |
| `dims.base` | cam dibinin kalınlığı (sıvı bunun üstünden başlar) |
| `glass` | `color`, `attenuationColor` + `attenuationDistance` (küçük = koyu renkli cam), `thickness` |
| `label` | `w`, `h`, `y0` (mm), `draw(g, W, H)` canvas çizimi, `texW`/`texH`; `foil(g, W, H)` yaldızlı (metal) bölgeleri çizer — renk atamadan, yalnız şekil; `bump` baskı kabartması |
| `backLabel` | isteğe bağlı arka etiket (camın içinden ters görünür) |
| `cap` | `r`, `y0`, `y1`, `draw` (yan yüz; `y0` düşük verilirse boyun kılıfı olur — Jack ve Jäger öyle), `flare`, `top` (`color`, `metalness`, `h`: metal tepe bandı), `tamper` (güvenlik halkası rengi) |
| `liquid` | `clear: true` berrak sıvı (cin, votka: çevirince renklenir); `hue`/`sat`/`light` (sRGB HSL), `hueSpeed` (dönünce renk kayma hızı), `hueRange` (verilirse renk bu aralıkta gidip gelir), `fill` |

3. `src/bottles/index.js` içindeki `BOTTLES` dizisine ekle; yeni font kullandıysan `FONTS`'a ve `index.html`'deki Google Fonts bağlantısına ekle.
4. Referans fotoğrafı lisansıyla birlikte dosyanın başına yaz (Wikimedia Commons iyi kaynak). Ölçüleri fotoğraftan çıkar: yüksekliği bilinen şişede piksel → mm oranı kur.
5. Lobide yan yana bak; odada her açıdan çevir; sıvı seviyesinin omuzda durduğunu kontrol et.

İpucu: etiketi önce `label.draw` içinde düz bir canvas'a çizip ayrı bir sayfada görmek hızlıdır.
