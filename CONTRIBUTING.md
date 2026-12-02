# Katkı rehberi

## Akış

1. [TASKS.md](TASKS.md) ya da Issues'tan bir görev seç, issue'ya "bende" yaz.
2. `main`'den dal aç: `gorev/<no>-kisa-ad` (ör. `gorev/12-sarhos-yazi`).
3. Küçük commit'ler, Türkçe mesaj: `sıvı: kabarcık eklendi`.
4. PR aç, açıklamaya **ekran görüntüsü/kısa video** koy, `Closes #<no>` yaz.
5. Biri gözden geçirip birleştirir. `main`'e doğrudan push yok.

## Yerel çalıştırma

Derleme yok. Klasörde `python -m http.server 8000`, tarayıcıda http://localhost:8000. Değişiklikten sonra sayfayı yenile (gerekirse önbelleksiz: Ctrl+Shift+R).

## PR'dan önce kontrol

- [ ] Konsolda hata yok
- [ ] Masaüstü (≥900 px) ve telefon genişliğinde (390 px) denendi
- [ ] Lobi → oda → geri dönüş çalışıyor; shot ve sohbet bozulmadı
- [ ] Yeni dış kütüphane yok (gerekiyorsa önce issue'da konuş); three.js sürümü sabit (0.170.0)
- [ ] Anahtar/şifre/kişisel veri commit edilmedi

## Kod düzeni

- Her şişe tek dosya: `src/bottles/<id>.js`. Ortak kod `src/core/`.
- Sohbet servisi değişirse yalnız `src/chat.js` değişir; arayüz (history/send/onMessage/leave) korunur.
- Sahne sürekli çizilir: kare başına yeni nesne üretme, büyük işi `frameN % k` ile seyrelt.
- Yorumlar Türkçe ve kısa: "neden"i yaz, "ne"yi kod zaten söylüyor.

## Yapay zekâ ile çalışıyorsan

[AGENTS.md](AGENTS.md) ajan talimatlarını içerir; Claude Code, Codex, Cursor vb. otomatik okur.
