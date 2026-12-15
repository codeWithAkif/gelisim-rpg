# Derin harabe (yan oyun)

Başlık ekranından açılır. Sarnıcın dibindeki kapaktan aşağı aşağı inilir; her derinlik bir harabe araması (aynı motor ve ekran: `engine/scavenge.ts`, `ui/scav-view.ts openScav`).
Kural `src/engine/derin-harabe.ts`, ekran `src/ui/derin-view.ts`, testler `tests/derin-harabe.test.ts`, denge `npx vite-node tools/derin-denge.ts` (harabe botu `tools/harabe-bot.ts`).

- **Koşu kaydın kopyasıyla** (`derinBaslat`, Sonsuz gece gibi): karakterin özellikleri, silahı, büyüleri, sargıları gelir; ana kayda yalnız rekor yazılır (`s.derin`).
- **Derinlik** (`derinSite`): kat 1 + ⌈d/3⌉ (en çok 5), oda 3 + ⌈d/2⌉ (en çok 7), bekçi 2 + ⌊d/3⌋, baskın 1 + ⌊d/3⌋; zorluk kademesi her üç derinlikte bir. 1–3 kurt (koru), 4–6 haydut ve kurt (sarnıç), 7–9 muhafız da (yanık evler), sonra muhafız ve haydut. Üstüne harabenin seviye kuralı: seviye = derinlik (bekçi, baskın artışı; her 5. derinlikte bekçibaşı ve mühürlü sandık).
- **Kural sırası** (`DERIN_KURAL`): kuralsız, çamur, karanlık, tuzak, duman, sonra baştan. Kurallar ana harabelerinkiyle aynı (`SITE_RULES` `derin_<kural>`).
- **Kamp:** çıkışa varınca bulunanlar çantaya girer (`derinSonuc`), canın %25'i kadar soluklanırsın (`derinSoluklan`); sıradaki derinliğin tarifi görünür. Daha derine in (`derinIn`) ya da yukarı çık (`derinCik`): çanta kurtulur.
- **Ölüm:** bu inişte toplanan bütün çanta ve bakır gider (mevsimin çanta kuralı burada yok).
- **Puan** (`derinPuan`): çıktıysan derinlik × 10 + çantanın değeri (bakır + eşya fiyatları, `cantaDeger`); öldüysen (derinlik − 1) × 5. Rekor: en iyi puan, geçilen en derin kat, iniş sayısı.
- **Denge** (bot, her derinlik ayrı, can dolu): 1–2 hep çıkar, 3'te %70–80, 4'te %25–40; 5'te bekçibaşı botu her seferinde yener (ana harabelerin 5. seviyesinde de böyle; insan oyuncu atılma ve kalıp okumayla geçer).
