# Kervan kaçışı (yan oyun)

Başlık ekranından açılır. Gece, dar geçit: kervan sağa, geçidin ağzına koşar; kurtlar, yolun yarısından sonra haydutlar arkadan kovalar.
Kural `src/engine/kervan-kacis.ts`, ekran `src/ui/kervan-view.ts`, testler `tests/kervan-kacis.test.ts`, denge `npx vite-node tools/kervan-denge.ts` (bot `tools/kervan-bot.ts`).

- **Yol:** `KBOY` = 1200 adım, üç şerit. Yol önden üretilir (`uret`): sıralar arası 15 adımdan 9'a iner; bir sırada en çok iki şerit kapanır, biri hep açık. Boş şeride ara ara sandık (mal) ya da rün taşı (büyü hakkı, en çok `RUN_MAX` = 3) düşer.
- **Şerit:** yolun kervanın üstüne dokun ya da yukarı kaydır: üst şerit; altına: alt şerit (klavyede ok tuşları). Çarpma atın göğsünde (`k.x + 1`); ekran kervanı buna göre çizer.
- **Çarpma** (`SARS`, `HASAR`): kaya 1 sn sarsıntı ve 9 yük, kütük 0,8 sn ve 7, çukur 0,6 sn ve 5. Sarsılırken hız `SARS_HIZ` katı.
- **Kovalayan** (`kovaHiz`): 9,3 adım/sn'den başlar, saniyede 0,014 artar; haydutlar (`HAYDUT_X` = 420) katılınca +0,5. Kervan 10 adım/sn. Başta 24 adım geride, en çok 40. Yetişirse yakalanırsın; yük biterse araba dağılır.
- **Okçular:** haydutlar katılınca şeridine nişan alır: gölgesi düşer, `OK_SURE` = 1,3 sn sonra ok iner (10 yük). Şerit değiştiren kurtulur. Aralık 3,6 sn'den 1,6'ya iner.
- **Büyüler** (bildiğin maddelerden, hiçbiri yoksa alev; bir rün hakkı, bir işaret çizimi; güç `cizimCarpan`, düelloyla aynı): Alev şeridi (kovalayanı 9 adım iter, 3 sn yavaşlatır), Ayaz (2,6 sn dondurur), Toprak yarığı (öndeki 35 adımın kayasını, kütüğünü, çukurunu kırar), Rüzgâr (3 sn ×1,5 hız, havadaki okları savurur). Çizim dağılırsa hak boşa gider. Çizerken oyun durur.
- **Puan** (`kacisPuan`): gidilen yol / 10; varırsan kalan yük ve sandık başına 15, varamazsan sandık başına 5. Kayda yalnız rekor yazılır (`s.kacis`).
- **Denge** (bot, 200 koşu): iyi oyuncu %86 varır, orta %51, zayıf %12. Bantlar `tests/kervan-kacis.test.ts`.
- **Görsel:** kaya, sandık, kurt, haydut mevcut çizimler; at ve araba titrek mürekkeple elde çizilir (`kervan`). Yandan atlı örtülü araba için Gifer isteği `docs/gorsel-istekleri-kervan.md`.
