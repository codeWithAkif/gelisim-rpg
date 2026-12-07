# Gelişim planı: "Eksik Rün" (yeni kurgu, dövmeler, kendi rünün, güç eğrisi)

Bu belge bir plandır; kodlama henüz başlamadı. Her faz ayrı bir sürüm olarak yayınlanır. Kararlar bu konuşmalarda alındı.

## Verilmiş kararlar
1. **Lonca dövmeleri kilitlenir** (silinmez). Oyuncunun para ve malzeme verip yaptırdığı dövme boşa gitmez. Güç kaybı G17–19'da kilitlenmeyle olur: kalıp gücünü Büyük Ocak'tan çektiği için Ayazkale'de söner (`tattoo.ts` `LONCA_SONME`: gücün %55'i, %45'i, %20'si kalır; büyü çarpanı da aynı oranda). Üç kalıplı oyuncunun gücü 15 → 11 → 10 → 8 iner (`tests/tattoo.test.ts`). Kendi rününü seçen bu kaybı yaşamaz. G22'den sonra borçsuz biçimde yeniden açılır.
2. **Görev sayısı 32.** Dağılım: Bölüm 1 → 8, Bölüm 2 → 8, Bölüm 3 → 6, Bölüm 4 → 10. Mevcut kilometre taşları (varis … d_bahar, ~31) buna uydurulur; yan hikâye taşlarından bir kısmı birleşir.
3. **AI en sonda ve isteğe bağlı.** Çekirdek sistem (rün dili, rün stüdyosu, dövmeler) AI olmadan tam çalışır.
4. `docs/modlar.md` içindeki "kalıcı güçlenme eklenmez" kuralı **yalnız harabe için** geçerlidir; dövme sınırlı bir istisnadır (sınırlı yer, silmek bedelli).

## Kurgu özeti
Dünya, rünlerle yazılan kurallarla işliyor. Isı Loncası çocuklara 12 yaşında hazır kalıp dövmesi yaptırıyor; kalıplar gücü Büyük Ocak'tan çekiyor. Oyuncu dövmesiz doğdu (annesi onu Lonca'dan sakladı) ve sıfır güçle başlıyor.

- **Ana cümle (ilk Ölçer Barlas):** "Hiçbir şey yoktan çıkmaz, hiçbir şey yok olmaz. Birinin kazancı, başkasının kaybıdır." Yalnız açılışta ve finalde duyulur.
- **Büyük gerçek:** Büyük Ocak yoktan ısı üretmiyor; geleceğin yazlarının ısısını ödünç alıyor. Uzayan kış, bu borcun faturası.
- **Annen:** kaçırılmadı, kendini Soğuk Ocak'a kilitledi; borcu kendi bedenine yazıp erteledi. Zinciri kırarsan fatura bir anda gelir.
- **Sungur:** borcu öne çekip çocuklara bırakmak istiyor; bu şimdilik insanları ölümden kurtarıyor. Asıl planı: bütün borcu hesabı temiz tek birine, yani dövmesiz oyuncuya yazmak.
- **Final (üç seçenek):** (1) ertele, (2) borcu kendi hesabına yaz, (3) borcu herkese yay (yalnız yasaklı **DÖN** rünüyle). Defterin son sayfasına oyuncunun kendi çizdiği rün yazılır.
- **Defter:** annenin bıraktığı bir "ses" var (programlanmış kopya); DÖN'ün ilk adımı o. Silmek ya da silmemek oyuncunun seçimi.

## Üslup kuralları (hikâye metni)
- Kısa ve açık cümle, değişen ritim, anlatıcının iç sesi. Bilmece ve "kurt geliyor, borç ödeniyor" gibi söz oyunu yok.
- Kurgu `docs/hikaye-omurgasi.md`, yazım kuralı `docs/anlatim-rehberi.md` içinde.
- Ana cümle tek yerde, tek kişinin ağzından, açık biçimde.
- Mektuplar ve notlar da aynı dilde ("Karaçam'daki Lonca kayıt defterine bak. Neden gittiğimi orada anlarsın.").

## Güç ve zorluk eğrisi (hedef; `engine/curve.ts` bunu denetleyecek)
Zorluk / Güç: G1–3: 4/1 · G4: 4/5 · G5: 4/5 · G6: 5/5 · G7: 6/5 · G8: 7/5 · G9: 8/6 · G10: 9/7 · G11: 10/7 · **G12: 11/14** · G13: 12/14 · G14: 13/15 · G15: 15/15 · G16: 16/15 · **G17: 16/11** · G18: 16/10 · **G19: 16/8** · G20: 16/**9** · G21: 17/**10** · G22: 18/**14** · **G23: 21/30** · G24: 22/30 · G25: 23/30 · G26: 24/30 · G27: 25/30 · G28: 26/30 · G29: 27/31 · G30: 28/31 · G31: 29/32 · G32: 31/32.

Güç kaybı sırasında dünya bekler (0.1.19x dengesi): zorluk G16'nın 16'sında durur, güç 8'e iner; eski tabloda fark −14'tü ve botla bu görevler neredeyse geçilmiyordu.

Düz çizgi sorununu çözmek için G20–22'de güç artık sabit değil (kalın değerler): her görevde küçük, gerçek ilerleme olur.
- G20: annenin ilk deney sayfası (8 → 9)
- G21: yeni bir rün parçası bulunur (9 → 10)
- G22: ilk kez kendi DÖN'ünü çalıştırırsın (10 → 14)
- G23: DÖN dövmeye yazılır (14 → 30). 8 → 30 sıçraması üç adıma yayılır.

Güç yükselişleri hikâyeye bağlı: G12 kolay yol (Lonca kalıpları, borç gizli), G17–19 güç kaybı oyuncunun kendi seçimi (kalıplar kilitlenir), G23 gerçek güç (borçsuz, kendi rünü).

## Fazlar

**Faz 0 · Zemin.** Bu belge ve hikâye belgesi; `docs/modlar.md` kural güncellemesi; `SAVE_VERSION` artışı ve basit kayıt geçişi.

**Faz 1 · Eğriyi ölçülebilir yapmak (önce).** `engine/curve.ts` (saf): hedef tablo, `playerPower(state)`, `difficultyAt(görev)`. `tests/curve.test.ts` ve bot koşucu: her görev noktasında fark hedefle ±2. Görev listesi 32'ye sabitlenir, her göreve hedef güç, zorluk ve olay yazılır.

**Faz 2 · Rün dilinin çekirdeği.** `engine/runes.ts` (saf): AL, VER, TUT, BAĞLA, EĞER, DÖN, maddeler, biçimler; rün cümlesi derleyicisi. Mevcut madde × biçim sentezi bunun özel hâli olur (geriye uyum testi). Denge bilançosu (aldığı, verdiği, borç) `spellfx.ts` içinde, dört sahnede (altıgen, barikat, nöbet, harabe) aynı. Testler: determinizm, bilanço, güç tavanı.

**Faz 3 · Denge borcu ve Bölüm 1 sonucu.** Borç dünyaya yansır (çevre, düşman çekimi); harabe oda nesneleriyle birleşir. Borç göstergesi. Bölüm 1'in ilk büyü sahnesi sonucu gösterir.

**Faz 4 · Rün stüdyosu: kendi rününü yazmak.** Dizi kur, Dene, kaydet, adlandır, sözlüğe ekle (makro rün). Motor etkiyi ve bedeli hesaplar; maliyet, bekleme ve güç tavanı sınırı. NPC'ler büyüyü verdiğin adla anar.

**Faz 5 · Dövme sistemi.** `engine/tattoo.ts`. Yer sayısı: G4 → 1, G12 → 3, G22 → 6, final → 8. Dövmeci NPC (Karaçam), malzeme ve para (finans bağı), silmek bedelli. Lonca kalıbı: hızlı güç, borç taşır, G17–19'da kilitlenir. Kendi rünün dövmesi: yavaş başlar, güçlenir, borçsuz. Dört sahnede aynı kural. Karakter ekranında siluet üstünde.

**Faz 6 · Eğriyi gerçekleştirmek.** Yukarıdaki görev değerleri; G19–22 mikro ilerlemeler; "kolaylaşma" hissi (eski harabeler ve düşmanlar G23'ten sonra belirgin kolay, küçük geri dönüş ödülleri); DÖN rünü ve yasaklı rünün açılması.

**Faz 7 · Hikâye yazımı.** Bölüm 1–4 sahneleri baştan, düz üslupla. Sahneler: ahır ve ilk büyü, Lonca ustaları, kayıt defterinin hesabı, annenin kendini kilitlemesi, Sungur'un planı, final seçimi. Sungur'u çürütme: topladığın kanıtlarla (borç kayıtları, annenin sayfaları, kendi rünlerin) rün mantığıyla kanıt sunma mini oyunu. `tests/scenes.test.ts` denetler.

**Faz 8 · Defterin sesi.** Seçime ve keşfe bağlı ~40 kenar notu; ilk bölümde ısıttığın çocuk finalde bir şey geri verir; finalde "annenin sesi" seçimi.

**Faz 9 · Dengeleme ve yayın.** Botla tüm görevler yeniden ölçülür (final +1 civarı); harabe ekonomisi ve finans uyumu; rehber ve `docs/modlar.md` güncellenir.

**Faz 10 · Yapıldı (AI hariç).** Dünyayı okuma (rün işaretleri) ve anahtar kelime çözücü oyunda; AI çevirmeni sonraya (isteğe bağlı AI çevirmeni (doğal dil → rün dizisi; offline'da anahtar kelime çözücü yedek; etkiyi hep motor hesaplar; bayrakla kapalı).

## Sıra
0 → 1 → 2 → 3 → (4 ve 5 birlikte) → 6 → 7 → 8 → 9. Bölüm 1 sahnesi Faz 3'ten sonra yazılabilir.

## Riskler
- Kapsam büyük: her faz ayrı sürüm. Bölüm 1–4'ün baştan yazılması en pahalı kısım.
- Sentez motoruna geriye uyum (Faz 2'de eski büyüler aynı kalmalı).
- Kendi rünün güç tavanı dikkatle testlenmeli, yoksa eğri bozulur.
- Dört sahne tutarlılığı: dövme ve borç kuralları `spellfx.ts` ve `siege.ts` içinde tek yerde durmalı.

## Seri yapısı: 4 cilt, ayda bir bölüm
Hikâye bir seri olarak büyür: **4 cilt, toplam 15–18 bölüm.** Yayın temposu **"hazır olunca, yaklaşık ayda bir bölüm".** Ayrıntı ve cilt taslakları `docs/dunya-kitabi.md` içinde.
- **Cilt 1 · Denge (Bölüm 1–4):** bu belgedeki 32 görevlik hikâye. Kendi içinde kapanır, ama final serinin kapısını bilerek açık bırakır: defterin son sayfasına yazdığın rün dünyanın başka bir yerinde karşılık bulur. Final seçimleri (ertele, kendi hesabına yaz, herkese yay), defterin sesi kararı, adlandırdığın büyüler ve ısıttığın çocuk kayda geçer, sonraki ciltlerde sonuç verir.
- **Cilt 2–4:** her biri başka bir kuralı ve başka bir türü işler (taslak: Yön, Kayıt, Yazar). Her cildin kendi mini güç eğrisi ve başında yeni bir yetenek ailesi açan bir "kadim güç keşfi" vardır; sayıyı büyütmek yerine yeni rün türleri, dövme yerleri ve büyü biçimleri açılır. Zorluk seriyle birlikte yükselir ve her cildin sonunda oyuncuyu yakalar.
- **Üretim kuralları:** bir bölüm = ~8 görev, 4–6 sahne, bir yeni bölge ve harabe, 1–2 yeni rün ya da mekanik, çizimler, test ve denge. Her bölüm veri dosyalarıyla (`scenes.ts`, `story.ts`, `chapters.ts`, `world.ts`) yazılır ve web güncellemesiyle (OTA) gelir; yayınlanmamış bölümler `soon` bayrağıyla "yakında" görünür. Cilt 2 yayınlanmadan önce en az 2–3 bölümü hazır olur. Kayıt uyumu için her yayında `SAVE_VERSION` ve geçiş kuralı denetlenir.
- **Oyun bitince de oynanır:** harabe derinleşmesi, nöbet, Av, kervan, rün stüdyosu ve dövmeleri tamamlamak.

## Karakter ilerlemesi ve ölçek (tüm seri)
Ayrıntı `docs/dunya-kitabi.md` bölüm 3b'de. Özet: ilerleme dört eksendedir (anlayış, ölçek, ustalık, ağ); ölçek kademeleri 1–4 ciltlerle ilerler (kişisel → topluluk → kale ve ordu → dünya kuralı); büyük büyü büyük borçtur; Cilt 1'in finali kişisel güç değil Büyük Ocak'ın ve kurulan ağın etkisidir, bu yüzden Cilt 2'de oyuncu yeni bir kuralda acemi başlar. Plana etkisi: **Faz 1** güç endeksine ölçek kademesini ekler; **Faz 2** rün cümlesinin etki alanını ve borcunu hesaplar (dört sahne aynı değeri okur); **Faz 11** her cilt için yeni sahne türünü getirir (Cilt 2 gemi ve liman savunması, Cilt 3 komuta savaşı ve ortak ritüel, Cilt 4 kural değiştirme).

## Ek iş (oyun hissi): birebir dövüşte sıyırma ve hedef noktaları
Oyuncu geri bildirimi. YAPILDI (001cca5): isabet mini oyun skoruyla orantılı, hedef noktaları %25 büyük (`engine/timing.ts` HEDEF_PAY, DODGE_MINI_ISABET). Aşağıdaki özellik farkı ayrıntısı ilk tasarım notu.
- **Sıyırdı ve vurdu sonuçları özelliklere göre hesaplanacak** (rastgele ya da sabit değil). Mevcut durum: kurdun isabeti `engine/combat.ts` içinde `d.accuracy − (kaçınma + eşya) − kaçınma oyunu düzeltmesi` ile hesaplanıyor; oyuncunun vuruşu kılıç, refleks ve alışkanlığa göre. Yeni kural, oyuncunun örneğine göre şöyle:
  1. **Özellik farkı:** savunan ve saldıranın ilgili özelliklerine (bacak kası ve refleks gibi) bakılır. Fark ne kadar saldıranın lehineyse isabet ihtimali o kadar yüksek. Örnek: kurdun refleksi 20, oyuncununki 10 ise fark 10; fark × %10 = %100, yani oyuncu bu vuruştan kaçamaz.
  2. **Mini oyun düşürür:** çalım at ve kaç mini oyununun skoru (1–10) isabet ihtimalini düşürür. Örnek: skor 7 × %5 = %35; %100 − %35 = %65 isabet ihtimali kalır (oyuncunun sıyrılma ihtimali %35).
  3. **Aynı mantık saldırıda ters yönde:** oyuncunun vuruşu, onun özellikleriyle kurdun savunma özelliklerinin farkına ve saldırı mini oyununun skoruna göre hesaplanır.
  4. Katsayılar (%10, %5) örnek değerlerdir; kesin değerler ölçülerek belirlenir. İsabet ihtimali alt ve üst sınırla kısılır (en az %5, en çok %95 gibi), böylece hiçbir vuruş kesin ya da imkânsız olmaz.
  5. **Sonucun adı ihtimalden çıkar:** vuruş gerçekleşirse "vurdu"; gerçekleşmezse mini oyunun skoruna göre "sıyrıldı" ya da "ıska". "Sıyırdı"nın aşırı sık çıkması ayrıca, bu hesapla birlikte dengelenir.
  6. Kural `engine/combat.ts` içinde tek yerde durur; sahneler yalnız sonucu okur. Her adım için test yazılır (fark, mini oyun skoru, sınırlar).
  - Doğrulanacak: örnekteki "%65" değeri isabet ihtimali mi yoksa sıyrılma ihtimali mi olduğu; plan şu an isabet %65, sıyrılma %35 olarak okuyor.
- **Çalım at, kaç ve saldırı için çıkan noktaya dokunup çekmek zor.** Noktanın çapı refleksle zaten dinamik büyüyor (`skillEase`: kaçınma penceresi ve saldırı açığı çarpanla genişler); oyuncu bunu sabit sanıyordu. Bu yüzden iki katına çıkarmak yerine **başlangıç çapı %25 büyütülecek** (hem savunmada hem saldırıda aynı). %25 taban değere uygulanır, refleksle gelen büyüme aynen sürer; yani oyun biraz daha affedici başlar ama gelişim hissi bozulmaz. Doğrulama: refleks 10'da çap önceki değerin 1,25 katı olmalı, yükseldikçe oran korunmalı (test).
- Bakılacak yerler: `ui/gesture-view.ts` (gövdede parlayan açık ve halka, "Sıyırdı" etiketi, hedef çapı `body0` içindeki `r`) ve `ui/minigame.ts` ("Tam isabet / Sıyırdı / Iska" eşikleri). Hangi sahnenin "birebir dövüş" olduğu kod okunurken doğrulanır; kural tek yerde durmalı ve dört savaş sahnesinde tutarlı olmalı.
- Ölçüt: oyuncu denemesinde hedefe dokunma başarı oranı artar, sıyırdı oranı hedefin altına iner; testle eşikler denetlenir.
- Zamanlama: Faz 1'den bağımsız, küçük bir iş; istenirse tek sürümde yapılabilir.

## İlerleme durumu
- **Oyun hissi işi:** yapıldı (0.1.144): hedef noktaları %25 büyük, isabet mini oyun skoruyla orantılı (kaçınma 25, saldırı 15 puan; 50 puan ilk savaşı fazla kolaylaştırıyordu).
- **Faz 0:** belgeler tamam. `SAVE_VERSION` artışı kayıt şeması değişince (Faz 2/5) yapılır; şimdilik değişiklik yok, `migrate` zaten eksik alanları dolduruyor.
- **Faz 1:** `engine/curve.ts` (hedef tablo, `oyuncuGucu`, `gorevNo` iskeleti) ve `tests/curve.test.ts` eklendi. Eksik: görev listesinin 32'ye sabitlenmesi ve botla her görev noktasında ölçüm.
- **İlke (oyuncu geri bildirimi):** başlangıç **zor** olmalı; oyuncuda hırs yaratması önemli. Bu yüzden G1–3'te güç zorluğun gerisinde kalır (eğri −3) ve savaş değişiklikleri ilk sahneleri kolaylaştırmamalı.
- **Ertelendi:** Gifer ve animasyon işleri en sona bırakıldı.

## Faz 0'a eklenen iş
`docs/dunya-kitabi.md`: dünyanın kuralları, cilt taslakları, bölgeler, karakterler ve zaman çizelgesi. Yeni bölüm yazmadan önce bu belgeye bakılır ve çelişki yaratacak bir şey eklenirse önce belge güncellenir.

## Faz 11 · Sonraki ciltler (Cilt 2–4)
Cilt 1 yayınlandıktan sonra Cilt 2'nin bölümleri, dünya kitabındaki taslağa ve üretim şablonuna göre, hazır oldukça yaklaşık ayda bir yayınlanır. Her cilt için ayrı güç eğrisi tablosu (`engine/curve.ts`) ve dengeleme turu yapılır.
