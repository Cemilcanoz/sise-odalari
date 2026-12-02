# Ajan talimatları — Şişe Odaları

- Statik site: derleme ve paket yöneticisi yok. three.js 0.170.0 CDN importmap ile gelir; sürümü değiştirme.
- Bir görev = bir dal = bir PR. Görev listesi TASKS.md; kapsam dışına çıkma.
- Şişe eklerken `docs/sise-ekleme.md`'yi izle; `src/core/` arayüzlerini bozma.
- Sohbet servisi yalnız `src/chat.js` üzerinden; arayüz: `joinRoom(id) → {history, send, onMessage, leave}`.
- Gizli anahtar, token, `.env` commit etme. Herkese açık anahtar gerekiyorsa `src/config.js` ve satır güvenliği kuralları.
- Transmission'lı cam içindeki nesneler opak olmalı (yalnız opak nesneler camın içinden görünür).
- Değişiklikten sonra masaüstü ve 390 px genişlikte dene; konsol hatasız olsun; PR'a ekran görüntüsü ekle.
- Kullanıcıya görünen metinler Türkçe.
