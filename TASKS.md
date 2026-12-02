# Görevler

Bir görevi almak için GitHub'da ilgili issue'ya "bende" yaz (ya da kendini ata), sonra `gorev/<no>-kisa-ad` dalında çalış. Bir PR = bir görev. Bağımlılığı olan görevler bağımlı olduğu bitince başlar.

Zorluk: 🟢 kolay · 🟡 orta · 🔴 zor

## Sohbet altyapısı

| # | Görev | Zorluk | Bağımlı | Bitti sayılır |
|---|---|---|---|---|
| 1 | **Gerçek zamanlı sohbet sunucusu.** `src/chat.js` arayüzünü (history/send/onMessage/leave) gerçek bir servisle uygula. Öneri: Supabase Realtime ya da Firebase (ücretsiz katman, sunucu yazmadan). Anahtarlar repoya girmez; yalnız herkese açık "anon" anahtarı ve satır güvenliği kuralları. | 🔴 | – | İki farklı telefondan aynı odaya yazılan mesaj anında görünüyor; demo notu kaldırıldı |
| 2 | Odada **çevrimiçi kişi sayısı** ve "… yazıyor" göstergesi (lobideki kartta da sayı) | 🟡 | 1 | Sayı gerçek bağlantıdan geliyor, uydurma sayı yok |
| 3 | **Moderasyon:** mesaj uzunluğu/hız sınırı, basit küfür filtresi, "bildir" düğmesi | 🟡 | 1 | Saniyede 1'den fazla mesaj engelli; filtre listesi ayrı dosyada |
| 4 | **18+ giriş kapısı:** ilk girişte yaş onayı + sorumlu tüketim notu (localStorage'da hatırlanır) | 🟢 | – | Onaysız lobi açılmıyor |

## Şişeler

| # | Görev | Zorluk | Bağımlı | Bitti sayılır |
|---|---|---|---|---|
| 5 | **Jack Daniel's etiketi** referans fotoğrafa göre: üst süsleme, filigran çerçeve, boyun etiketi, kapak. `src/bottles/jack-daniels.js` | 🟡 | – | Referansla yan yana ekran görüntüsü PR'da |
| 6 | **Jägermeister** etiket, geyik madalyonu ve kapak rengini referansa göre düzelt; koyu yeşil camda sıvının görünürlüğünü artır | 🟡 | – | Referansla yan yana ekran görüntüsü PR'da |
| 7 | Gilbey's **arka etiketi** (`backLabel`; cam içinden ters görünür) | 🟢 | – | Şişe dönünce arka etiket camın içinden okunuyor |
| 8 | **Yeni oda/şişe** (ör. rakı, votka, şarap). [docs/sise-ekleme.md](docs/sise-ekleme.md)'yi izle | 🟡 | – | Lobide 4. şişe, kendi odası |

## Animasyonlar

| # | Görev | Zorluk | Bağımlı | Bitti sayılır |
|---|---|---|---|---|
| 9 | **Odaya giriş geçişi:** kapak dönerek açılır, kamera boyundan içeri dalar, oda açılır (≈1,2 sn; reduced-motion'da kısa geçiş) | 🔴 | – | Geri dönüşte ters animasyon |
| 10 | **Shot bardağı:** dökme anında şişenin önünde bardak belirsin, sıvı akışı (parçacık/şerit) bardağı doldursun | 🔴 | – | Akış şişe açısına göre gerçekçi yönde |
| 11 | **Kadeh tokuşturma:** odada iki kişi 3 sn içinde shot içerse iki bardak ekranda çarpışır, "Şerefe!" | 🟡 | 1, 10 | İki cihazda denendi |
| 12 | **Sarhoş yazı:** sarhoşluk yüksekken gönderilen mesajda harfler kayar/yer değiştirir (yalnız görüntü, metin bozulmaz) | 🟢 | – | Ayıkken etkisiz |
| 13 | **Hıçkırık:** sarhoşken rastgele hıçkırık sesi + ekran zıplaması | 🟢 | – | Ses kapalıyken sessiz |
| 14 | Sıvıda **kabarcık ve köpük**: sallayınca yüzeyde köpük, dipten kabarcık | 🟡 | – | 60 fps telefonda düşmüyor |
| 15 | Lobide **boşta animasyon**: şişeler sırayla hafif zıplar, seçilince ışık halkası yanar | 🟢 | – | – |

## Deneyim ve kalite

| # | Görev | Zorluk | Bağımlı | Bitti sayılır |
|---|---|---|---|---|
| 16 | **GitHub Pages yayını** (Actions ile otomatik) ve README'ye canlı link | 🟢 | – | main'e her push'ta yayın güncelleniyor |
| 17 | **Ses ayarı:** aç/kapa düğmesi, oda başına ortam müziği (lisansı serbest) | 🟢 | – | Tercih hatırlanıyor |
| 18 | **Mobil performans:** zayıf cihazda yansıma/bloom kapansın, kalite seçimi; FPS ölçümü | 🟡 | – | Orta seviye Android'de akıcı |
| 19 | **Erişilebilirlik:** reduced-motion'da sarhoşluk efekti yumuşak, klavyeyle şişe çevirme, ekran okuyucu metinleri | 🟡 | – | Klavyeyle tüm akış yapılabiliyor |
| 20 | **Profil:** takma ad + kapak rengiyle avatar, mesajlarda görünür | 🟢 | 1 | – |
