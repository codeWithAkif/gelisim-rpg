# Rün düellosu (yan oyun)

Başlık ekranından açılır. Derya'nın sarnıcındaki su aynasında eski Ölçerlerin beş gölgesine karşı kart ve çizim düellosu.
Kural `src/engine/duello.ts`, ekran `src/ui/duello-view.ts`, testler `tests/duello.test.ts`, denge `npx vite-node tools/duello-denge.ts` (bot `tools/duello-bot.ts`).

- **Kart:** madde (ateş, su, toprak, hava, ayaz, şimşek) + biçim (Hilal: vur, yatay çizgi: koru). Oynamak için iki işareti çizersin (`runePrompt`, rehberli); kalite gücü çarpar (`cizimCarpan`: 0,3 altı dağılır, 0,4 + 0,9q). Tur başına 3 kut (3 kart), elde 4 kart.
- **Madde halkası** (`YENER`): şimşek › su › ateş › ayaz › hava › toprak › şimşek; her biri sağındakini yener.
- **Kalkana çarpma** (`carp`): karşı maddeyle vuruş kalkanı deler (×1,5); kalkanın maddesi vuruşu yenerse vuruş takılır ve yarısı geri döner; ilgisiz kalkan değeri kadar emer. Kalkanlar bir tur dayanır.
- **Gölgeler** (`GOLGELER`): Çırak, Kalfa, Ayaz kalfası, Şimşek ustası, Sınav ustası; her biri niyetini önceden gösterir (desen döner). Güç `GOLGE_GUC`, can `GOLGE_CAN` katıyla.
- **Koşu:** desteyi bildiğin maddelerden kurarsın (az bilen ateşle tamamlar). Her yengiden sonra üç ödülden biri: yeni kart (çoğunlukla sıradaki gölgeye karşı kalkan, `siradakiKarsi`), şifa ya da ustalık/güçlendirme. Can düellolar arasında taşınır. Kayda yalnız rekor yazılır (`s.duello`).
- **Denge** (bot, 200 koşu): iyi çizen (0,95) koşuların ~%20'sinde beşini de yener, kötü çizen (0,35) çoğunlukla ilk üçte kalır; bantlar `tests/duello.test.ts`.
