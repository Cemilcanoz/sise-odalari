# 🍾 Şişe Odaları

**Canlı:** https://cemilcanoz.github.io/sise-odalari/

![Lobi](docs/lobi.png)

Her şişe bir sohbet odası. Lobide şişeni seç, odaya gir; şişeyi parmağınla ya da telefonunu eğerek çevir, içindeki sıvıyı çalkala, **Shot iç** de ve sarhoşluğun ekrana vurmasını izle. Odadakilerle sohbet et.

| Şişe | Oda | Hava |
|---|---|---|
| Jack Daniel's | **Gece Kuşları** | Geç saat muhabbeti, müzik, uykusuzlar |
| Gilbey's | **Sakin Masa** | Sohbet, dertleşme, kafa dinleme |
| Jägermeister | **Parti Odası** | Oyun, kaos, sabaha kadar |

> Oda adları taslak; değiştirmek için `src/bottles/<şişe>.js` içindeki `room` alanı.

![Şişeler yakından](docs/sise-detay.jpg)

![Oda](docs/oda.png)

## Ne çalışıyor

- Gerçek zamanlı 3B cam render (three.js): kırılma, ışık süpürmesi, yansıyan zemin, kostik ışık halkaları
- Şişeler koddan kurulur ve gerçek şişe fotoğraflarına göre ölçülendirildi: serbest boyun profili, kalın cam dibi, kabartmalı etiket baskısı, yaldızlı (metal) etiket bölgeleri, boyun kılıfı — her şişe tek dosya
- Cin berrak başlar, şişeyi çevirdikçe renklenir, durunca berraklaşır; viski kehribar, Jäger koyu
- Sıvı her açıda yere paralel kalır, sallayınca çalkalanır, döndürdükçe rengi değişir
- **Shot iç**: dökme animasyonu, ses, sıvı azalır; sarhoşluk efekti (çift görme, dalga, renk kayması, kamera salınımı), zamanla geçer; **Ayıl** ile sıfırlanır
- Telefonda eğim ve sallama sensörü (iOS'ta "Sensör" düğmesiyle izin)
- Sohbet paneli — **şimdilik demo**: mesajlar yalnız aynı tarayıcının sekmeleri arasında gider. Gerçek sunucu [TASKS.md](TASKS.md) #1

## Çalıştır

Derleme yok, paket yok. Herhangi bir statik sunucu yeter:

```bash
python -m http.server 8000      # ya da: npx serve .
```

Sonra http://localhost:8000 — telefonda sensör için HTTPS gerekir (GitHub Pages ya da `npx localtunnel`).

`#oda=gilbeys` gibi bir adresle doğrudan odaya girilir.

## Klasörler

```
index.html            arayüz iskeleti
src/main.js           lobi ↔ oda akışı, kontroller, shot, sahne döngüsü
src/chat.js           sohbet taşıyıcısı (demo) — gerçek sunucu aynı arayüzü uygular
src/style.css         arayüz stili (buzlu cam paneller)
src/core/bottle.js    şişe fabrikası (profil, cam, etiket, kapak)
src/core/liquid.js    canlı sıvı (düzlemle kesilen hacim, çalkalanma, renk)
src/core/drunk.js     sarhoşluk post efekti
src/core/studio.js    karanlık stüdyo ışığı + yansıyan zemin
src/bottles/*.js      her şişe = bir oda (ayar + etiket/kapak çizimi)
```

## Katkı

Görevler [TASKS.md](TASKS.md)'de ve GitHub Issues'ta. Nasıl çalışacağımız [CONTRIBUTING.md](CONTRIBUTING.md)'de; yeni şişe eklemek [docs/sise-ekleme.md](docs/sise-ekleme.md)'de.

## Not

Hayran işi, ticari olmayan bir eğlence projesi. Marka adları ve etiket tasarımları sahiplerine aittir; bu projenin hiçbir markayla bağlantısı yoktur. Ayrıntı: [NOTICE.md](NOTICE.md). Alkol teması nedeniyle 18+ içindir; sorumlu tüket.
