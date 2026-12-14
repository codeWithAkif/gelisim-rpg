# Mangala (yan oyun)

Anadolu'nun taş ve kuyu oyunu; masalarda tanıdıklara karşı bakırına oynanır. Kural ve rakibin aklı `src/engine/mangala.ts`, masa `src/ui/mangala-view.ts`, testler `tests/mangala.test.ts`.

- **Kural:** 2 × 6 kuyu, her kuyuda 4 taş, iki hazine. Kuyudaki bütün taşlar alınır; biri aynı kuyuya, kalanı saat yönünün tersine birer birer (tek taş yanına geçer). Rakibin hazinesi atlanır.
  Son taş kendi hazinene düşerse bir daha oynarsın; rakibin kuyusunu çift yaparsa hepsi senin; kendi boş kuyuna düşer, karşısı doluysa ikisi de senin. Bir yanın kuyuları boşalınca biter; kuyuları boşalan öbür yandakileri alır.
- **Masalar ve rakipler** (`RAKIPLER`): Taşpınar meydanında Muhtar Esme (telaşlı: 1 hamle ileri, sık dalgın), Kervan hanında Tüccar Selim (açgözlü: 2 hamle, anında alacağına düşkün, 10 bakıra dek) ve Hancı Yaren (sabırlı: 5 hamle, taş biriktirir), Kale mutfağında Aşçı Gülizar (tuzakçı: 7 hamle, hiç dalmaz). Her birinin başlangıç, alma, verme, tekrar, kazanma ve yenilme lafları var.
- **Yapay zekâ** (`mangalaSec`): alfa-beta arama; değer hazine farkı + tarzın biriktirme ağırlığı; açgözlüye anlık kazanç eklenir; `hata` olasılığıyla rastgele oynar.
- **Görünüş:** tahta `mangala_tahta` (Gemini, istem `docs/gorsel-istekleri-mangala.md`), taşlar `mangala_tas_1–8`; kuyuların yeri resimden ölçülü (`T_ALT`, `T_UST`, `tYer`). Resim yoksa titrek çizgili eski tahta.
- **Masada** (`mangalaBitir`): 30 dakika, biraz yorgunluk; bahis el değiştirir (masadan kalkmak yenilgidir); taktik, analiz, hafıza ve insan okuma gelişir (rakip derinse daha çok). Bir rakibi ilk yenişinde o yörede tanınırlık ve saygı +1. Kayıt `s.mangala` (rakibe göre yengi ve oyun).
