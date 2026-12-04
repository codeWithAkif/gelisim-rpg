# Eğri ölçümü (bot)

Araç: `npx vite-node tools/bot.ts -- --site koru_agil --kosu 10 --beceri 1 --gorev 1,4,8,12,17,19,23,28`
Her görev için hikâye taşları ve dört savaş özelliği (kılıç, refleks, bacak, okçuluk) hedef güce ayarlanır; zorluk çarpanı `zorlukOlcek` ile o görevden gelir.

## İlk sonuç (10 koşu, becerikli bot)
| Harabe | G1 | G4 | G8 | G12 | G17 | G19 | G23 | G28 |
|---|---|---|---|---|---|---|---|---|
| koru_agil (çıktı/10) | 10 | 10 | 9 | 10 | 9 | 10 | 10 | 10 |
| koru_kule (çıktı/10) | 4 | 1 | 0 | 1 | 1 | 1 | 1 | 1 |

## Bulgu
- Güç endeksi (dört özellik ortalaması) harabede neredeyse hiç hissedilmiyor: ağılda hep kazanılıyor, kulede hep kaybediliyor; can ortalaması görevlerle değişmiyor.
- Zorluk çarpanı yalnız düşman canını artırıyor (G28'de ×1,55); bot ağılda yine kazanıyor.
- Sonuç: Faz 9'da (a) güç endeksine giren özellikler harabe sonucunu gerçekten değiştirecek şekilde (en çok `maxHp`, hasar) bağlanmalı, (b) zorluk çarpanı hasarı da etkilemeli, (c) bu tablo her denge değişikliğinde yeniden alınmalı.

## Faz 9 ayarı (GUC_HISSI 0.03, ZORLUK_ADIM 0.015)
Güç endeksi artık can ve silah hasarını da çarpıyor (`gucCarpan`, dört sahne aynı), zorluk çarpanı yumuşatıldı.
| Harabe | G1 | G4 | G8 | G12 | G17 | G19 | G23 | G28 |
|---|---|---|---|---|---|---|---|---|
| koru_kule (çıktı/10) | 4 | 2 | 1 | 3 | 0 | 1 | 4 | 4 |
| koru_agil (çıktı/10) | 10 | 10 | | 10 | 10 | | 10 | |

Okuma: kule başlangıçta zor (G1–8), G12'de kolay yol, G17–19'da güç kaybı yüzünden en zor, G23'ten sonra gerçek güç toparlanması. Ağıl (kademe 2) her görevde kazanılıyor; G23'te canla çıkış 79 (kolaylaşma hissi).
Sonraki ayar için araç: `npx vite-node tools/bot.ts -- --site koru_kule --kosu 10 --beceri 1 --gorev 1,4,8,12,17,19,23,28`.
