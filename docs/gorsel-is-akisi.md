# Görsel animasyon iş akışı (Gifer ile)

Karar: karakter, kurt ve sonraki bütün hareketli görseller **Gifer çıktısıyla** gelir; elle kare kesme ve temizleme yapılmaz. Değişim yavaş yavaş yapılır, hepsi bir anda değil.

## Akış
1. Görsel üretici ham sayfayı verir (beyaz zemin, 2×2 ya da 4×4).
2. Gifer ile paket üretilir: `anim_<karakter>_<kimlik>.webp`, `<karakter>_<kimlik>.sekans.json`, `rapor.json`, `onizleme.gif`.
3. Önizleme ve rapor kontrol edilir (ayak %85, boy %80, benzersiz poz sayısı, döngü kapanışı).
4. Paket klasörü oyun tarafına teslim edilir. Oyun tarafı yalnız: sayfayı `src/assets/art/`'a koyar, sekansı kaydeder, `tests/art.test.ts` adlandırmasını denetler.

## Sıra (yavaş yavaş)
1. Kahraman: durma animasyonları (`durus_defter` hazır), sonra koşu, atılma, vuruşlar, büyü.
2. Kurtlar (hızlı, ağır, kalın): yürüme ve saldırı sayfaları Gifer çıktısıyla yenilenir.
3. Evcil hayvanlar ve düşmanlar.
Mevcut `anim_kahraman_yuru` ve `anim_kahraman_yay` sayfaları ayak çizgisi kuralına uymuyor (%96–97); `gifer yeniden-diz` ile düzeltilir.

## Gifer'de bilinen iki kusur (düzeltilecek)
- `--sira` ve `--dongu` numaraları tekrar kare atıldıktan sonra yeniden eşlenmiyor (döngü bir kare kayıyor).
- İki bacak arası gibi kapalı küçük arka plan boşluklarında birkaç piksel beyaz kalıyor.
Çıktı bunlarla da kullanılabilir; döngü aralığı elle düzeltilir.

## Tasarruf kuralı
Görsel işi için sohbete kare kare görsel koymak yerine: Gifer paketi + `rapor.json` yeter. Rapor temizse görsele ayrıca bakılmaz.
