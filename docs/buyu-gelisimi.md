# Büyü gelişimi (uygulandı: 0.1.182–184)

Her büyü kullanıldıkça kendi seviyesini atlar (Sv1–4; ateş duvarı Sv5'e kadar). Seviye atlayınca yeni bir yetenek açılır; yetenek dört savaş sahnesinde (altıgen, barikat, nöbet, harabe) aynı çalışır. Kural tek yerde: `engine/buyugelisim.ts` (+ `spellfx.ts`).

## Seviye
- Her başarılı atış 1 puan; temiz çizim (kalite ≥ 0,8) 2 puan. Her büyünün puanı ayrı tutulur.
- Eşikler: Sv2 = 10, Sv3 = 30, Sv4 = 70, Sv5 = 140 puan. Büyünün tavanı yeteneği kadar (`svMax`): çoğu Sv4'te durur, beşinci yeteneği olan ateş duvarı Sv5'e çıkar.
- Seviye atlayınca kart açılır: "Ateş duvarı Sv2: Serbest çizim", nasıl kullanılacağı canlı gösterilir.
- Defter → Büyüler'de her büyünün seviye çubuğu ve yetenek listesi görünür (kilitliler soluk, ne zaman açılacağı yazar).

## Yetenekler (imza büyüler)
| Büyü | Sv2 | Sv3 | Sv4 |
|---|---|---|---|
| Ateş topu | Peş peşe 2 top (ikinci %60 güç) | İki ayrı hedefe: ikinci top en yakın başka düşmana gider | Patlayan top: çarpınca alan hasarı, çevreyi tutuşturur |
| Ateş duvarı | Serbest çizim: eğri ve kıvrık duvar | Halka: kapalı çizersen çevrende alev halkası | Kalıcı alev: süre ×2, geçen düşman tutuşur (Sv5: Ateş halkası, aşağıda) |
| Buz topu / duvarı | Peş peşe 2 top / duvar kalınlığı | İki hedef / serbest çizim | Çatlayan buz: kırılınca çevreye kıymık / halka |
| Şimşek zinciri | +1 sıçrama | +2 sıçrama | Çatallanır: her sıçramada iki kola ayrılır |
| Diğerleri (biçime göre) | Top: çift atış · Duvar: serbest çizim · Akıntı: geniş şerit · Perde: uzun süre | Top: iki hedef · Duvar: halka · Akıntı: yavaşlatma ×2 | Her biçimin kendi son yeteneği |

Seviye ayrıca küçük bir sayısal pay verir: Sv başına %5 güç, %5 daha az dolma süresi.

## Sıra (her adım ayrı yayın)
1. Çerçeve: puan, seviye, kart, Defter ekranı, test (yetenek yok, yalnız sayısal pay).
2. Top yetenekleri: çift atış, iki hedef, patlama (dört sahnede).
3. Duvar yetenekleri: serbest çizim, halka, kalıcı alev.
4. Zincir ve akıntı/perde yetenekleri.

## Sahne farkları (son durum)
- Harabe: çizim yok; halka duvarı iki yana birden kurar, zincir şimşek vurduğundan başkalarına atlar, iki hedefte ikinci top öbür yöne gider.
- Altıgen savaş: buz duvarı serbest (5 altıgen), halka (7) ve kalıcı (süre ×2) olur; ateşin yanma süresi "uzun" ile uzar; zincir daha uzak komşulara atlar.

## Ateş halkası (ateş duvarı Sv5)

Halkayı Sv3'teki gibi istediğin yere çizersin; Sv5'te o halka **çizdiğin yerde, çizdiğin boydan** başlayıp genişleyerek büyür. Cephe geçtiği her düşmanı bir kez yakar ve tutuşturur; en büyük yarıçapa varınca orada yanan bir çember olarak kalır (kalıcı yeteneğiyle süresi ×2). Kural `engine/spellfx.ts` (`ATES_HALKASI`, `halkaIlerle`, `halkaR`), çizim `ui/fire-fx.ts` (`drawAtesHalkasi`, `drawAtesCephe`).

- Barikat ve nöbet: kapalı daireyi nereye çizersen orada; yarıçap çizilen boydan 12 birim daha büyür (1,1 sn).
- Altıgen savaş (çizim yok): Sv3 gibi hedefi ve çevresini sarar, sonra 2 ve 3 altıgen uzağa sırayla yayılır. Senin altıgenin yanmaz. Yağmurda olmaz.
- Harabe (yandan görünüm, çizim yok): Sv3 halkası iki yanında kurulur; Sv5'te iki alev cephesi oradan dışa koşar. Kapalı kapının ötesine geçmez, sonunda iki uçta yanan şerit kalır.
