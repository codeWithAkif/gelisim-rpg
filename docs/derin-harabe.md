# Derin harabe (yan oyun)

Başlık ekranından açılır. Sarnıcın dibindeki kapaktan aşağı aşağı inilir; her derinlik bir harabe araması (aynı motor ve ekran: `engine/scavenge.ts`, `ui/scav-view.ts openScav`).
Kural `src/engine/derin-harabe.ts`, ekran `src/ui/derin-view.ts`, testler `tests/derin-harabe.test.ts`, denge `npx vite-node tools/derin-denge.ts` (harabe botu `tools/harabe-bot.ts`).

- **Koşu kaydın kopyasıyla** (`derinBaslat`, Sonsuz gece gibi): karakterin özellikleri, silahı, büyüleri, sargıları gelir; ana kayda yalnız rekor yazılır (`s.derin`).
- **Giriş katları** (`DERIN_KOLAY` = 2): 1. ve 2. derinlik tek kat, 3–4 oda, 1–2 kurt, bir küçük baskın; yalnız değnek ve yayla gelen yeni oyuncu da çıkabilsin. Sonrası eski sıra, zorluk `derinEtkin(d) = d − 2`.
- **Derinlik** (`derinSite`, e = derinEtkin): kat 1 + ⌈e/3⌉ (en çok 5), oda 3 + ⌈e/2⌉ (en çok 7), bekçi 2 + ⌊e/3⌋, baskın 1 + ⌊e/3⌋; zorluk kademesi her üç derinlikte bir. 1–3 kurt (koru), 4–6 haydut ve kurt (sarnıç), 7–9 muhafız da (yanık evler), sonra muhafız ve haydut. Üstüne harabenin seviye kuralı: seviye = e (bekçi, baskın artışı; bekçibaşı ve mühürlü sandık 7., 12., 17. … derinlikte, `bekcibasiDerin`).
- **Kural sırası** (`DERIN_KURAL`): kuralsız, çamur, karanlık, tuzak, duman, sonra baştan. Kurallar ana harabelerinkiyle aynı (`SITE_RULES` `derin_<kural>`).
- **Merdiven ve çıkış** (`ScavSite.asagi`, `atStairs`, `descend`): zemin katın sağ ucunda aşağı inen merdiven (`asagiX`, kilitsiz alanın sonu). "Aşağı in": harabe biter, bulunanlar çantaya girer (`derinSonuc`), merdiven başında canın %25'i kadar soluklanırsın (`derinSoluklan`) ve oyundan çıkmadan sıradaki derinlik açılır (`derinIn`; ekranda derinlik levhası: kat, oda, kural, bekçibaşı, kazanılan can). Soldaki çıkış yukarı çıkar: çanta kurtulur, iniş biter (`derinCik`). Ara kamp ekranı yok.
- **Ölüm:** bu inişte toplanan bütün çanta ve bakır gider (mevsimin çanta kuralı burada yok).
- **Puan** (`derinPuan`): çıktıysan derinlik × 10 + çantanın değeri (bakır + eşya fiyatları, `cantaDeger`); öldüysen (derinlik − 1) × 5. Rekor: en iyi puan, geçilen en derin kat, iniş sayısı.
- **Ödül** (`derinOdulu`, `derinKaydet`; ortak kural `docs/yan-odul.md`): çantanın kendisi ana oyuna gitmez (yalnız puana yazılır); sağ çıkınca ana oyuna derinlik kadar bakır (en çok 8) ve çantanın en değerli eşyasından bir tane. Günde 2 çıkış sayılır. Büyük ödül: 5., 10., 15. … derinliği geçmek (her eşik bir kez, `derin.buyukDerin`).
- **Denge** (bot, her derinlik ayrı, can dolu; giriş katlarından sonraki sırayla, e): 1–2 hep çıkar, 3'te %70–80, 4'te %25–40; 5'te bekçibaşı botu her seferinde yener (ana harabelerin 5. seviyesinde de böyle; insan oyuncu atılma ve kalıp okumayla geçer).
