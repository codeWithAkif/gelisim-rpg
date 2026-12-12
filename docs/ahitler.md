# Ahitler: İlk Ölçer Temür'ün izi (yan hikâye dizisi, taslak)

> Durum: taslak, yön onaylandı. Sahne satırı örnekleri `docs/anlatim-rehberi.md` kuralına uyar (roman dili, en çok 220 karakter).

## Öz

Kadim büyüler bedelsiz değildir, ama bedelleri çoktan ödenmiştir. Her kadim eşya, çok eski bir zamanda bir insanla bir canlı, bir yer ya da bir güç arasında verilmiş bir sözün nişanıdır. Eşyayı taşıyan çağırdığında, söz hâlâ tutulur.

Bütün bu sözleri tek bir kişi almıştır: **Temür**, ilk Ölçer. Ondan önce herkes büyüyü ezberden okurdu; sözcükleri bilir, nedenini bilmezdi. Temür ilk kez ölçtü. Karşısındakini anladığı için onunla anlaşabildi. Ondan sonra da insanlar ezberlemeye devam etti; Lonca'nın dövme kalıpları, ezberin bugünkü hâlidir.

Dizinin kalbi bir aşk hikâyesidir. Temür ölçerdi, **Ilgın** ezberlerdi; Ilgın, eski sözleri kuşaktan kuşağa saklayan Söz Evi'nin sesiydi. Birbirlerini tamamladılar, ama kavuşamadılar: Ilgın kuzeye gitti ve hâlâ orada, Kış'a ninni söylüyor. Temür ömrünün geri kalanını onu geri getirecek ikinci bir ahdi aramakla geçirdi. Sonu bilinmiyor.

## Akış: rastlantı, iz, bilmece, savaş, eşya

Kadim eşya bir görevle verilmez; oyuncu onu bir hikâyenin sonunda hak eder.

1. **Rastlantı.** Ahdin sayfası (bir bölüm taşı) açıldıktan sonra doğru yerde garip bir şey olur: kargalar paranı kapar, dere tersine akar, açık havada şimşek çakar. Taşpınar'da *Etrafı ara* yaparken, uzak yerlerde oraya varınca; her denemede %40, en geç üçüncüde kesin (`engine/rastlanti.ts`, `AHIT_IZ`). Rastlantının sahnesi biter bitmez ilk iş kendiliğinden üstlenilir.
2. **İz.** Garipliğin peşine düşülür (bir mini oyun). Eşya bulunur ama gelmez: taşa gömülür, yanar, buzdadır ("henüz değil").
3. **Hikâye ve bilmece.** İki üç parça; anı sahnelerinde Temür ve Ilgın. En az bir parçada zor bir bilmece (`bilmece` ya da `sirala` sahne adımı): yanlışta o seçenek kapanır ve ipucu gelir; sıralama bilmecelerinin tek çözümü testte denetlenir.
4. **Son savaş.** Eşyayı ya da yeri tehdit eden zor düşmanlar. İlk takım bitince haritanın iki karşı kenarından birer takım daha gelir (üçer kişi, ilk takımın türünden). Bir tur sonra (barikatta 6 sn) ahdin karşı tarafı bir yandan yetişir: önce birinci takıma büyünün kendi etkisini uygular, onlar kaçar; bir sonraki turda (2,5 sn) öbür takıma, onlar da kaçar. Savaş kurtarılarak biter; kaçanlar dönmez. Can %40'ın altına inerse yardım beklemeden o an önündeki takıma saldırır (`engine/kadim-yardim.ts`, `AHIT_YARDIM` `takviye`/`metin`/`ikinci`).
5. **Eşya.** Savaş kazanılınca eşya gelir, ahit de tamamlanır: büyü bir kez güçlenir, görünüşü hikâyeyi gösterir.

Hikâyeler ana görev zincirinden bağımsızdır; yalnızca Temür'ün ömrü sırasına göre bazı anılar ancak öncekiler görülünce yerine oturur.

## Ana hikâyeye bağı (ateş ahdi)

- Temür'ün ateşle ahdi bin yıldır tutuluyor: ateş yalnızca kendisine verileni yakar, yaşayandan ısı almaz. Ölçerlerin "Büyü dua değil, hesaptı" sözünün kökü budur.
- Temür'den önce Söz Evi'nin bir kış ayini vardı: her kış bir genç seçilir, ocağın ortasına oturtulur, ateş onun ısısıyla bütün köyü ısıtırdı. Temür'ün ahdi bu ayini bitirdi.
- Sungur'un Ocak'ı, o eski ayinin ölçülüp büyütülmüş hâlidir: ateşe verilmeyeni, yaşayanların ısısını alır, yani ahdi bozar. Ateş sözünü tutmayınca dengenin öbür yarısı da gevşer: Kış her yıl biraz daha uyanır, kışlar uzar, kuzeydeki göller yazın da çözülmez.
- Ilgın hâlâ söylüyor, ama Kış artık ninniyi her yıl biraz daha az duyuyor.
- Bu, ana hikâyenin gizli gerçeğini (ısıyı çeken kim) değiştirmez ve açık etmez; yalnızca kışların **neden** uzadığına bir kök ekler. Ateş ve kış ahitlerinin hikâyeleri oyuncu Ocak'ı gördükten sonra açılır.
- Annemin defterinin son cümlesi, "Birinin kazancı başkasının kaybıdır.", Temür'ün ateş ahdinin tersidir; annem bunu bir uyarı olarak yazmıştır.

## Ahitler

Dokuz ahit ve bir boş sayfa. Her ahit bir **güç büyüsü** verir; sonlara doğru gelenler iki elementi birleştirir. Var olan üç kadim büyü (sarmaşık bağı, karga sürüsü, yerden kılıçlar) yerinde kalır; bulunuşları bir meseleye dönüşür, hikâyeleri yazılır.

| # | Nişan | Kiminle | Bulunduğu yer (bölüm) | Hikâyenin açıldığı yer | Büyü | Element | Büyü aslında ne |
|---|---|---|---|---|---|---|---|
| 1 | Kara tüy | Kargalar | Rastlantı: yaylada etrafı ararken (1) | Yayla: yuva, kuru ağaç, kurtlar (1) | Karga sürüsü (var) | Hava | Kargaların dostlarının gözünü koruması |
| 2 | Yaşlı ardıç kökü | En yaşlı ardıç | Rastlantı: koruda etrafı ararken (1) | Koru: ağaç, Zehra, halkalar, baltacılar (1) | Sarmaşık bağı (var) | Toprak | Kırk gece avuçta tutulan tohum |
| 3 | Göl taşı | Kuruyan göl | Rastlantı: derede etrafı ararken (2) | Aynı yer, bent kalıntısı (2) | Göl uyanışı | Su | Bendin yıkıldığı gün yükselen su |
| 4 | Paslı kabza | Geçidi tutan bölük | Rastlantı: Kar geçidine varınca (2) | Tabya ve Ayazkale (2–3) | Yerden kılıçlar (var) | Toprak | Yeraltındaki bölüğün selam durması |
| 5 | Kurt dişi | Kurtlar | Rastlantı: Kar geçidine varınca (3) | Geçit köyü (3) | Sürü hücumu | Toprak + hava | Sürünün bir çocuğu evine taşıdığı gece |
| 6 | Gök çivisi | Fırtına | Rastlantı: Ayazkale'ye varınca (3) | Aynı tepe (3) | Fırtına yağmuru | Şimşek + hava | Serbest kalan fırtınanın sevinci |
| 7 | Dağ yüreği | Dağ | Rastlantı: Ayazkale'ye varınca (3) | Madenci köyü (3–4) | Dağın öfkesi | Toprak + ateş | Çöküş günü dağın öfkesi |
| 8 | İlk kor | Ateş | Rastlantı: Kül mahallesine varınca (4) | Aynı yer (4) | Ahdin alevi | Ateş | Ilgın'ı yakmayı reddeden ateş |
| 9 | Ilgın'ın saç teli | Kış | Rastlantı: Kar geçidine varınca (final sonrası) | Aynı yer | Kış ninnisi | Su + hava | Ilgın'ın ninnisi |
| 10 | Annenin gözyaşı | İrbis Ana | Ardıçtepe (üç ahitten sonra) | Aynı köy | Yavrular | Dördü | Kefaret: rünü oyuncu çizer (`docs/onuncu-ahit.md`) |
| — | Boş sayfa | Yazılmamış | Temür'ün kulübesi (final sonrası) | — | Ölçülmez | Hepsi | Bilinmiyor |

## Büyüler (güç)

Hepsi kadim büyü kuralıyla çalışır (`docs/modlar.md`: atılmaz, hedefin yerinde belirir) ve dört savaş sahnesinde aynı görünür. Her büyünün iki görünüşü var: hikâyeden önce ve ahit tamamlandıktan sonra.

- **Karga sürüsü (hava):** Önce: kara bir sürü hedefin gözlerine dalar. Sürünün içinde hep aynı ak kanatlı karga vardır. Sonra: sürü saldırmadan önce oyuncunun başının üstünde bir kez döner, ak kanatlı karga omzuna konar.
- **Sarmaşık bağı (toprak):** Önce: yerden sarmaşıklar fışkırıp hedefi bağlar. Sonra: sarmaşıklar bir avuç gibi kapanır; içinde bir an yeşil bir ışık yanar.
- **Göl uyanışı (su):** Hedefin altından bir su sütunu fışkırır, onu havaya kaldırıp çevresindekilerin üstüne düşürür. Önce: su sessizdir. Sonra: su yükselirken uzaktan bir şarkının tek bir notası duyulur.
- **Yerden kılıçlar (toprak):** Önce: yerden paslı kılıçlar çıkar, vurduğunu havaya fırlatır; çıktıkları anda bir an oyuncuya doğru eğilir. Sonra: kılıçlar önce bir sıra hâlinde ucu göğe, oyuncuya dönük yükselir, selam durur, sonra iner.
- **Sürü hücumu (toprak + hava):** Sisin içinden hayalet kurtlar sıra hâlinde koşar, yollarındaki her şeyi devirip geçer. Sonra: sürünün ortasında kurtların arasında koşan küçük bir insan gölgesi görülür.
- **Fırtına yağmuru (şimşek + hava):** Alana birkaç saniye boyunca yıldırım yağar; ıslak düşmana sekerek geçer. Sonra: yıldırımlar bir halka çizerek, dans eder gibi düşer.
- **Dağın öfkesi (toprak + ateş):** Yer yarılır, yarıktan kor akar; üstünden geçen yanar. Sonra: yarık kapanırken bir taş kendiliğinden yerine oturur.
- **Ahdin alevi (ateş):** Oyuncunun çevresinde büyük bir alev halkası yükselir; yalnızca düşmanı yakar, dostlar içinden geçebilir.
- **Kış ninnisi (su + hava):** Alandaki her şey yavaşlar, sonra donar; uzaktan kısa bir şarkı duyulur.
- **Ölçülmez (hepsi):** Her kullanışta başka bir elementin gücüyle çıkar; hangisinin çıkacağı ölçülemez ve açıklaması hiçbir zaman yapılmaz.

---

## 1. Kara tüy: kül yılı

**Akış (görevle verilmez; eşya en sonda gelir).** Bütün ahitler için kural: rastlantı → takip → zor bilmece → zor savaş (karşı taraf en son yetişir) → eşya. Kullanım eşiği yok.
1. **Rastlantı** (`ah_tuy_iz`, kıvılcımdan sonra): yaylada *Etrafı ara* yaparken ak kanatlı bir karga paranı kapıp uçuruma uçar. Her aramada %40, en geç üçüncü aramada kesin (`engine/rastlanti.ts`). Sahne biter bitmez sıradaki iş kendiliğinden üstlenilir (Milestone `accept`); hikâye kimseden görev beklemez.
2. **Parlak şey hırsızı** (tırmanma): yuvada köyün kayıp her şeyi; tüy yok. Karga kuru ağaca uçar.
3. **Ak kanatlı karga** (iz): kuru ağacın kovuğu, oyuncaklar, çentikli tahta.
4. **Kül yılı** (bilmece): Temür'ün tahtası dört haftalık çentik; işaretler yön değil, gök (doğan/batan güneş, öğle güneşi, kutup yıldızı). Soru 1: en çok hangi yönden düştüler (doğu 19, güney 18: bütün sıraları toplamak gerekir). Anı. Soru 2: köy nereye gitmeli (batı: hiç karga gelmeyen yönde kaçacak bir şey yok). Yanlışta ipucu, o seçenek kapanır.
5. **Kuru ağacın kurtları** (savaş, 3 kurt, `kuru_agac` haritası): can %40'ın altına inince kargalar bir kez yetişir, bütün kurtların gözü 3 tur kapanır (barikatta 4,5 sn sersem). Kural `engine/kadim-yardim.ts`, altıgende ve barikatta aynı; çizim büyünün kendi boyası. Kazanınca tüy verilir, ahit de tamamlanır.

**Hikâye.**
- **Yayladaki kuru ağaç.** Ak kanatlı karga oyuncuyu yayladaki kuru ağaca götürür. Ağacın kovuğunda, çürümüş bir torbanın içinde bir çocuğun tahta oyuncakları ve kargaların bıraktığı yüzlerce parlak şey birikmiş.
- **Kül yılı.** Anı: bin yıl önce doğuda bir dağ patlamış, gökyüzü bir yıl boyunca külle kapanmış. Kargalar köylere ölü düşmeye başlamış. Söz Evi'nin ezberi açıktı: "Karga kara haber getirir." Köylüler kargaları taşlayıp öldürmüş, çünkü külü onların getirdiğini sanmışlar.
- **Çocuk.** On iki yaşındaki Temür, düşen kargaları babasının ahırına saklamış. Her gün kaç tanesinin nereye düştüğünü bir tahtaya çentiklemiş. Bir ay sonra görmüş ki kargalar külü getirmiyor, külden kaçıyor; hep batıya, hep aynı yöne uçuyorlar.
- **Baba.** Temür'ün babası köyün ezberini en iyi bilen adammış. Ahırdaki kargaları bulunca onları boğmak istemiş. Temür önlerine geçmiş. O gece köyü batıya, kargaların uçtuğu yöne götürmek için yalvarmış; kimse dinlememiş. Ertesi hafta kül köyün üstüne çökmüş.
- **Göç.** Temür kargaların peşinden batıya yürümüş; arkasından önce annesi, sonra birkaç aile gelmiş. Babası köyde kalmış. Yolda ölen son karganın yanında Temür ilk kez ağlamış. Hayatta kalan kargalar onu bırakmamış: o kışın sonunda, temiz havaya vardıklarında, en yaşlısı Temür'ün avucuna bir tüy bırakmış. Ahdin sözü: "Gözümüz senin gözün."
- **Kapanış.** Ak kanatlı karga, Temür'ün ahırda iyileştirdiği ilk kargadan, kırkıncı kuşak. Kargalar o gün dostlarının gözünü korumaya söz vermişti; düşmanın gözüne dalmaları bu yüzden. Babasından kalan tek şey, ağacın kovuğundaki tahta oyuncaklar. Son satır: "Babası köyden hiç çıkmamıştı. Kargalar, onun mezarının üstüne her bahar bir parlak taş bırakıyormuş."

**Duygu:** Merak, sonra bir çocuğun babasına karşı durmasının hüznü.

## 2. Yaşlı ardıç kökü: kırk gece

**Akış.**
1. **Rastlantı** (`ah_kok_iz`, ateş ve kurttan sonra): koruda *Etrafı ara* yaparken patika yer değiştirir, bir sarmaşık bileğe dolanıp bırakır, yaşlı ardıç görünüp kaybolur.
2. **Yer değiştiren ağaç** (iz): ağaç bulunur; kök ele dokunup geri çekilir ("henüz değil"); gövdede taze balta izi.
3. **Ardıç Nine** (ayıklama, Zehra): türkü, "adlarımız halkasında".
4. **Halkalar** (sıralama bilmecesi): beş halka (Meşe, Çınar, Kayın, Söğüt, Ardıç) dört ipucuyla içten dışa dizilir; tek çözümü vardır (test). Ardından anı: Ardıç Nine, son tohum, kırk gece, şehrin adı. Sahne balta sesleriyle biter.
5. **Baltacılar** (savaş, 3 baltacı, `ardic_koru` haritası): Lonca'nın oduncuları. Can %40'ın altına inince kökler bir kez yetişir, hepsi 3 tur yere bağlanır. Kazanınca ağaç kökü bırakır; ahit tamamlanır.

Eski kayıt: eşyası zaten olan ya da ilk işi alan oyuncuda rastlantı beklenmez; sayfası kendiliğinden açılır.

**Hikâye.**
- **Ardıç'ın adı.** Halkaların anısında öğrenilir: başkentin adı, bin yıl önce orada duran ormandan gelir. Ormanın halkı ağaçlarla konuşurmuş. Orman yanmış, halk dağılmış.
- **Son tohum.** Anı: yanan ormandan son ardıç tohumunu, ormanın son yaşlısı Ardıç Nine, genç bir yolcunun avucuna koymuş: "Bunu taşı. Beni değil." Yolcu Temür'müş; yıllar sonra, kargaları bırakıp dünyayı dolaştığı yıllarda.
- **Kırk gece.** Temür tohumu dağların öbür yanına taşımış. Her gece ateşe tutmuş, her sabah kara gömmüş, ve neyin onu canlı tuttuğunu böyle ölçmüş. Ölçmek kelimesini ilk kez kendi defterine burada yazmış.
- **Ekmek.** Kırkıncı gecenin sabahı, tohumu bugünkü Koru'nun yerine ekmiş. Taşpınar o zaman yokmuş; köy, ağacın gölgesine yerleşen ilk ailelerle kurulmuş.
- **Halka.** Oyuncu sarmaşık bağını ağacın gövdesine dokundurunca ağacın halkaları bir an ışır. Her halkanın içinde, ormanın halkından bir adın kazındığı görülür; Ardıç Nine'nin halkı unutulmamış, ağacın içinde.
- **Kapanış.** Sarmaşıkların düşmanı bir avuç gibi tutması, tohumu kırk gece avucunda tutan elin hatırası. O köylü kadın Ardıç Nine'nin halkından birinin soyundan gelir.

**Duygu:** Huzur. Dizinin sessiz, yeşil hikâyesi.

## 3. Göl taşı: Ilgın

**Akış.**
1. **Rastlantı** (`ah_gol_iz`, Karaçam'dan sonra): derede *Etrafı ara* yaparken dere bir an tersine akar, göl yatağından bir kadın sesi gelir.
2. **Göl yatağındaki ses** (ezgi, gece): yosunlu taş bulunur, çatlağa gömülür.
3. **Yıkık bent** (iz): beyin arması, susuz köy.
4. **Yağmur şarkısı** (bilmece): Ilgın ile Temür tanışır; Temür'ün üç günlük sızıntı çizelgesi (sol 2,2,2 · orta 3,5,8 · sağ 6,6,6 · dip 4,4,4). Çok sızan değil, her gün daha çok sızan taş pes eder: ortadaki.
5. **Su tüccarının adamları** (savaş, 2 haydut + baltacı, `patika`): kaynağı yeniden tıkamaya gelirler. Göl yükselir, hepsi 2 tur sersemler. Kaynak fışkırır, taş gelir.

**Hikâye.**
- **Bent.** Göl yatağının ağzında yıkılmış eski bir bent. Taşlarının üstünde bir beyin arması.
- **Susuz köy.** Anı: bin yıl önce bu göl bir köyü doyururmuş. Bir bey gölün kaynağının önüne bent yaptırmış, suyu şehre satmaya başlamış. Göl kurumuş, köyün çocukları hastalanmış.
- **Ilgın.** Söz Evi köye yağmur getirsin diye en genç sesini göndermiş. Ilgın kıyıda eski bir yağmur şarkısını söylerken Temür oraya varmış. Şarkı o kadar güzelmiş ki Temür dibe inmeden önce sonuna kadar dinlemiş. Yağmur gelmemiş.
- **Ölçmek ve söylemek.** Temür kaynağı aramış, bendi bulmuş, ama bendi tek başına yıkamazmış; beyin adamları başında bekliyormuş. Ilgın şarkısını değiştirmiş: yağmur şarkısını bırakıp köylülere eski bir isyan türküsünü söylemiş. Bütün köy bendin başına yürümüş.
- **Yıkılış.** Temür bendin hangi taşından çatlayacağını ölçmüş, köylüler o taşa vurmuş. Su göğe kadar yükselmiş. Göl dolarken su, Ilgın'ın sesini dinler gibi kıyıya kadar gelmiş. Ilgın ilk kez söylediği bir şeyin işe yaradığını görmüş ve gülmüş.
- **Bedel.** Söz Evi, Ilgın'ı eski bir türküyü yerinden başka bir iş için söylediği için cezalandırmış: bir yıl boyunca şarkı söylemesi yasaklanmış. Ilgın o yıl Temür'le yürümüş, ve tek kelime söylemeden.
- **Kapanış.** Göl, Ilgın'ın sesine ve Temür'ün eline söz vermiş. Su sütunu, bendin yıkıldığı gün göğe kadar yükselen sudur. Temür'ün defterinden bir satır: "Bugün bir şarkının ne işe yaradığını ölçemedim. İlk kez ölçmek istemedim."

**Duygu:** Aşkın başlangıcı. Oyuncu Ilgın'ı burada sevmeli.

## 4. Paslı kabza: yüz kırk üç gün

**Akış.**
1. **Rastlantı** (`ah_kabza_iz`, Bölüm 2'nin sonundan sonra): Kar geçidine varınca yıkık tabyadan demirin şarkısı, duvarda "Kim var orada?" diyen bir gölge.
2. **Taştaki kılıç** (savuşturma, gece): kabza taştan çıkmaz; ağzında "Tuğrul".
3. **Duvardaki çentikler** (bilmece): on yedili öbek + dokuz yedili öbek ve beş + kapı taşında sekiz çentik (üçü "yanlış saydım" diye çizilmiş) = 143.
4. **Gönderilmemiş mektuplar**, **Beyin sofrası**.
5. **Mezar soyguncuları** (savaş, gece, 2 haydut + muhafız, `gecit`): kılıçlar kalkar, hepsi 2 tur sersemler. Ferman okunur, taş yarılır, kabza gelir.

**Hikâye.**
- **Geçidi tutun.** Anı: bin yıl önce iki bey bir geçit için savaşıyormuş. Beylerden biri yedi köyden yetmiş delikanlıyı toplayıp bir bölük kurmuş, başlarına köylerden birinin demirci çırağı Tuğrul'u koymuş. Emir tekmiş: "Geçidi tutun. Ben gelene kadar bırakmayın."
- **Barış.** Savaş o sonbahar bitmiş; iki bey geçidi bölüşüp barışmış. Ama bölüğe kimse haber vermemiş. Barışı yapan bey, yetmiş delikanlının yaşayıp yaşamadığıyla değil, bölüğe söz verdiği altınla ilgileniyormuş; sustukça altın kendisinde kalacakmış.
- **Kış.** Bölük o kış geçidi tutmuş. Erzak bitmiş, kar yolu kapatmış. Tuğrul her gün kılıcının kabzasına bir çentik atmış; nöbet listesi, kardeşine yazdığı ama gönderemediği mektuplar, hepsi taş duvara kazınmış. Karşı tepede de aynı şeyi yapan, onlar gibi unutulmuş bir başka bölük varmış; baharın ilk günü iki bölük, aç ve yarı donmuş, birbirine saldırmış.
- **Yüz kırk üçüncü gün.** Son nöbetçi Tuğrul'muş. Duvardaki son satır: "Yüz kırk üç. Emir gelmedi. Bırakmadık."
- **Temür ve Ilgın.** Baharın sonunda Temür ile Ilgın geçitten geçerken tabyada nöbet yerlerinde donmuş askerleri bulmuşlar. Temür duvardaki çentikleri saymış, ne olduğunu anlamış. Geceleri ölülerin rahat etmediğini, tabyadan hâlâ nöbet sesleri geldiğini görmüş: emri bekliyorlarmış.
- **Bey.** Temür barışı yapan beyin sarayına gitmiş ve barış fermanını istemiş. Bey vermemiş. Ilgın beyin sofrasında, yedi köyün ezberinden, yetmiş delikanlının adını tek tek okumuş; bey adların her birinde biraz daha eğilmiş, sonunda fermanı masaya bırakmış.
- **Ad ad gömmek.** Temür fermanı tabyada yüksek sesle okumuş: "Savaş bitti. Eve dönebilirsiniz." O gece nöbet sesleri susmuş. Mezarları Temür kazmış, adları Ilgın söylemiş; Söz Evi o köyden çıkan herkesin adını ezberden saklıyormuş. Hiçbir asker adsız gömülmemiş. Temür o gün ezberin de bir ölçü olduğunu anlamış: zamanın ölçüsü.
- **Mektup.** Tuğrul'un kardeşine yazdığı mektupları Temür kendi eliyle götürmüş. Kardeşi kırk yaşındaymış ve her bahar geçidin yoluna bakarmış.
- **Ahit.** Ölüler gömülmeden önce, son kez, kılıçlarını göğe kaldırmışlar. Sözleri: "Bir daha kimsenin emrini beklemeyeceğiz. Ama seni, ve senin izinden yürüyeni gördüğümüzde kalkacağız." Tuğrul'un kabzası Temür'e kalmış.
- **Kapanış.** Yerden çıkan kılıçlar, yeraltındaki bölüğün kılıçlarıdır. Oyuncuya eğilmeleri bir selamdır. Ahit tamamlandıktan sonra kılıçlar önce bir sıra hâlinde, ucu göğe dönük yükselir, selam durur, sonra iner. Son satır: "Yetmiş kılıç, yetmiş ad; bir daha hiçbiri bir emri beklemeyecekti, ama hepsi bir dostu bekliyordu."

**Duygu:** Hüzün ve saygı. Dizinin en ağır, en uzun hikâyesi; ezberi tümden küçümsememek için de burada.

## 5. Kurt dişi: kurtların büyüttüğü kız

**Akış.**
1. **Rastlantı** (`ah_kurt_iz`, geçitten sonra): Kar geçidine varınca bir sürü yolu sıra hâlinde geçer; en arkada iki ayaklı küçük bir gölge.
2. **Öldürmeyen sürü** (yaklaşma; bırak ya da dövüş seçimi): sürü başı diş vermez.
3. **Kıtlık kışı** (iz).
4. **Dişi kurdun ini** (bilmece): dört iz; koşan çocuğunki küçük, topuksuz, parmak ucu derin, adımları uzun olandır.
5. **Kurt avcıları** (savaş, gece, 3 avcı, `in`): sürü yetişir, hepsi 2 tur sersemler. Sürü başı diş bırakır.

**Hikâye.**
- **Kıtlık.** Anı: bir kıtlık kışında geçit köyünün insanları ve kurtları aynı sürüyü avlarmış. Köylüler ormanı zehirlemeye karar vermiş.
- **Kayıp kız.** O kış muhtarın beş yaşındaki kızı Ayaz ormanda kaybolmuş. Ölü sanılmış; köy yas tutmuş, zehir hazırlığına öfkeyle devam etmiş.
- **Sürünün içinde.** Temür zehirli yemleri toplamak için ormana girdiğinde kızı bulmuş: bir dişi kurdun inindeymiş, yavrularla birlikte, onların sıcaklığıyla kışı geçirmiş. Kurtlar ona dokunmamış.
- **Çizgi.** Temür kurtların av yollarını ölçmüş, köyün sürüsünün otladığı yerle kurtların avladığı yeri iki ayrı çizgiyle ayırmış. Ama köylüler onu dinlemek için önce kızlarını görmek istemiş.
- **Gece koşusu.** Kızı köye kurtlar getirmiş. Köylüler meşaleleriyle beklerken sürü karanlıktan sıra hâlinde koşarak gelmiş; ortalarında, onlarla birlikte koşan küçük kız. Kimse taş atmamış. Sürü kızı köyün ortasına bırakıp geri dönmüş.
- **Ahit.** Kurtlar o kış köyün tek kuzusuna dokunmamış, köylüler de bir daha ormanın derinine tuzak kurmamış. Dişi kurt Temür'e bir diş bırakmış. Ayaz büyüyünce köy ile sürü arasında konuşan kişi olmuş.
- **Ana hikâyeyle yan yana (açıklamadan):** Temür'ün notu: "Kurtlar sözü unutmaz. Söz bozulunca, bozulduğu yere gelirler." Taşpınar'daki "Bu kurtlar aç değil" satırıyla yan yana okunur; hiçbir şey açıklanmaz.
- **Kapanış.** Sürü hücumu, kurtların bir çocuğu evine taşıdığı gecedir; kurtların arasındaki küçük gölge Ayaz'dır.

**Duygu:** Cesaret, sonra bir eve dönüşün sevinci.

## 6. Gök çivisi: fırtınanın sevinci

**Akış.**
1. **Rastlantı** (`ah_civi_iz`, kaleye girdikten sonra): Ayazkale'ye varınca açık havada tepeye tek bir şimşek iner, gürültüde bir kahkaha.
2. **Tepeden ayrılmayan fırtına** (tırmanma): çivi kor gibi yanar.
3. **Çivilenmiş fırtına** (bilmece): şimşekle gürültü arası 9, 6, 3 sayı; sıradaki tam tepeye düşer.
4. **Demir avcıları** (savaş, 3 muhafız, `kule`): fırtına iner, her muhafıza 9 hasar. Çivi soğur, gelir.

**Hikâye.**
- **Çivilenmiş fırtına.** Anı: Söz Evi'nin ezberinde bir dua varmış, fırtınayı bir tepeye çivileyip vadiyi korumak için. Vadi korunmuş, ama tepeye çivilenmiş fırtına her yıl öfkeyle kendi kendini yemiş; tepede ne kuş kalmış ne ot.
- **Yarış.** Temür ile Ilgın tepeye bir fırtına gecesi çıkmış. Temür yıldırımların düşüş aralığını ölçmüş, Ilgın fırtınaya eski duanın tersini söylemiş. İkisi birlikte, yıldırımların arasından koşarak çiviye varmış.
- **En mutlu an.** Ilgın fırtınanın ortasında gülüyormuş, saçları ıslak, sesi gök gürültüsünü bastırıyormuş. Temür hesabını bırakıp ona bakmış; yıldırımın nereye düşeceğini o gün ilk kez yanlış ölçmüş. Yıldırım yanlarına düşmüş, ikisi de yere savrulmuş, ve yerde, ıslak taşların üstünde, ilk kez öpüşmüşler.
- **Serbest.** Çivi çekilince fırtına bin yıl sonra ilk kez tepeden ayrılmış, vadinin üstünde dans eder gibi dönmüş, ve giderken çiviyi Temür'e bırakmış: onu kaldıran çağırdığında bir an için geri gelecekmiş.
- **Kapanış.** Fırtına yağmuru, serbest kalan fırtınanın sevinç dansıdır.

**Duygu:** Coşku, aşkın en mutlu anı. Sonraki hüznün ağırlığı buradan gelir.

## 7. Dağ yüreği: kimi kurtarırsın

**Akış.**
1. **Rastlantı** (`ah_dag_iz`, köyden sonra): Ayazkale'ye varınca yer bir insan gibi inler.
2. **İnleyen maden** (koşu): taş kayaya gömülü, kaya bırakmaz.
3. **Madenciler** (ocak, Kemal'in sandığı).
4. **Çöküş** (bilmece): Temür'ün çizelgesi (alev kısalırsa yarım gün, tavan tozarsa bir gün, duvar sızarsa üç gün); önce doğu boşaltılır. Doruk dipteydi.
5. **Dağın kalbi** (savaş, 2 muhafız + haydut, `dehliz`): Lonca kazıcıları. Dağ uyanır: 9 hasar ve 2 tur sersem. Kaya açılır, taş gelir.

**Hikâye.**
- **Madenciler.** Anı: bir bey dağın kalbindeki kor damarını kazdırıyormuş. Dağ her kazmada biraz daha titriyormuş. Madencilerin başı Kara Selvi, dul bir kadın, oğlu Doruk'la birlikte madende çalışıyormuş; başka bir işleri, başka ekmekleri yokmuş.
- **Seçim.** Temür dağın çökeceğini ölçmüş. Madeni kapatırsa madenciler aç kalacak, kapatmazsa dağ hepsini gömecekmiş. Madencileri dışarı çıkarmaya çalışmış; Kara Selvi onu kovmuş.
- **Çöküş.** Dağ çökmüş. Temür içeride kalanların yarısını çıkarabilmiş. Doruk çıkamamış.
- **Öfke.** Kara Selvi Temür'e lanet etmiş: "Ölçtün, ama kurtaramadın." Temür buna bir cevap verememiş. Defterine: "Herkesi kurtaramıyorum. Kimi kurtardığımı ben seçiyorum. Bu da bir hesap. Ve ben bu hesaptan nefret ediyorum."
- **Af.** Temür dağla ahitleşmiş: dağ bir daha çökmeyecek, insanlar da onun kalbine değil, yalnızca yüzeyine dokunacak. Madencilere ölçmeyi öğretmiş; taşın, suyun, havanın ne zaman tehlikeli olduğunu. İlk Ölçer öğrencileri bu madencilermiş. Yıllar sonra Kara Selvi, Temür'ün öğrencilerinin ilk sınıfına kendi elleriyle ekmek getirmiş, bir şey demeden.
- **Kapanış.** Dağın öfkesi, çöküş gününün öfkesidir. Yarık kapanırken yerine oturan taş, dağın sözüdür.

**Duygu:** Öfke, sonra af. Temür'ün kusursuz olmadığını gösterir.

## 8. İlk kor: ateşin reddi

**Akış.**
1. **Rastlantı** (`ah_kor_iz`, Bölüm 4'ün baharından sonra): Kül mahallesine varınca mahzenden ışık sızar, külde kimsenin yakmadığı bir kor halkası.
2. **Okulun mahzeni** (mum; isi ya da odun seçimi): kor uyanır ama verilmez.
3. **Yanık sıralar** (bilmece): dokuz parmak kor, her gece üç söner, her sabah bir tutuşur: dördüncü gece söner.
4. **Seçilen** (ocak).
5. **Mühür** (savaş, gece, 3 muhafız, `sokak`): alev halkası, her muhafıza 9 hasar. Kor külden çıkıp gelir.

**Hikâye.**
- **Kış ayini.** Anı: Temür'den önce Söz Evi'nin bir kış ayini varmış. Her kış bir genç seçilir, ocağın ortasına oturtulur, ateş onun ısısıyla bütün köyü bir kış boyunca ısıtırmış. Seçilen bahara çıkmazmış.
- **Seçilen.** Fırtına tepesinden bir yıl sonra, ilk uzun kışta, Söz Evi o yıl Ilgın'ı seçmiş. Ezber açıkmış, ve Ilgın ezberi en iyi bilen kişiymiş; kendisi de karşı çıkmamış.
- **Temür.** Temür ayin gecesi ocağın önüne gelmiş. Ateşi ölçmüş: ateş istediği için değil, ona öyle öğretildiği için yaşayandan alıyormuş. Ateşin önüne diz çökmüş: "Yalnızca sana verileni yak. Yaşayan hiçbir şeyden alma. Karşılığında, sana her ocakta, her kış, yakacak vereceğiz."
- **Ret.** Ateş Ilgın'ın çevresinde bir halka olup yükselmiş, ama ona dokunmamış. Köylüler odunlarını getirmiş; ateş odunu yakmış, Ilgın'ı yakmamış.
- **Bedel.** Söz Evi bunu bağışlamamış. Ilgın'ın Söz Evi'ndeki yeri elinden alınmış, adı ezberden silinmiş. Temür'e de ahdi bozduğu suçu yüklenmiş: "Ateşi bağladın; Kış gelirse senin yüzünden."
- **Kapanış.** Ahdin alevi, Ilgın'ı yakmayı reddeden ateştir; halkanın dostları yakmaması bu yüzden. Sungur'un Ocak'ı ise o eski ayinin, Temür'ün bitirdiği şeyin, ölçülüp büyütülmüş hâlidir.

**Duygu:** Gurur ve ağırlık.

## 9. Ilgın'ın saç teli: kış ninnisi (final sonrası)

**Akış.**
1. **Rastlantı** (`ah_sac_iz`, finalden sonra): Kar geçidine varınca kar yukarı yağar, kuzeyden bir ninni.
2. **Kuzeyden gelen şarkı** (ezgi): saç teli buzdadır, buz kırılmaz.
3. **Kış'ın gelişi** (sıralama bilmecesi): ninninin beş dizesi beş ipucuyla dizilir (tek çözüm, test).
4. **Duvar** (savaş, 3 kar kurdu, `gecit`): ninni yükselir, kurtlar donar (1 tur sersem, 4 tur yavaş). Buz erir, saç teli gelir.

**Hikâye.**
- **Kış'ın gelişi.** Anı: ateş ahdinden sonraki kış, Kış'ın kendisi gelmiş, her zamankinden büyük. Söz Evi bunu Temür'ün ahdine yüklemiş. Temür Kış'ı ölçmeye çalışmış; ama Kış ölçülemeyecek kadar büyükmüş, bütün hesapları boş çıkmış.
- **Ninni.** Kış'ı uyutan eski bir ninni varmış. Söz Evi onu yüzyıllardır ezberden saklıyormuş, ama artık kimse anlamını bilmiyormuş. Ilgın biliyormuş, adı ezberden silinmiş olsa da.
- **Gidiş.** Ilgın bir gece Temür'e bir şey söylemeden kuzeye yürümüş. Giderken Temür'ün defterinin arasına bir saç teli bırakmış. Buzun ortasına oturup ninniyi söylemeye başlamış. Kış uyumuş, bahar gelmiş, ve o hiç dönmemiş; dönemezmiş, çünkü susarsa Kış uyanacakmış.
- **Duvar.** Temür kuzeye vardığında Ilgın'ı görebiliyormuş, ama ona dokunamıyormuş; aralarında, Ilgın'ın sesiyle örülmüş bir kar duvarı varmış. Ilgın şarkısını kesmeden ona gülümsemiş.
- **Son.** Oyuncu saç teline dokununca şarkı bir an, yalnızca bir an, durur, ve kuzeyde bir yerde buz çatırdar.
- **Kapanış.** Kış ninnisi, Ilgın'ın ninnisidir: her şeyi yavaşlatıp uyutur.

**Duygu:** Dizinin en hüzünlü sahnesi. Oyuncu Ilgın'ı kurtaramaz; bu ciltte kimse kurtaramaz.

## Boş sayfa: Temür'ün kulübesi

- **Yer:** Kuzeyde, ninninin duyulduğu yerin biraz gerisinde, yarısı kara gömülü bir taş kulübe.
- **Sahne:** Masada açık bir defter. Son sayfanın üst satırında "Ilgın için" yazıyor; karşı tarafın adının yazılacağı yer boş. Mürekkep hokkası dolu, ve mürekkep kurumamış.
- **Son satır:** "Kalemin ucu ıslaktı; sanki biri az önce yazmayı bırakmış, birazdan da dönecekmiş gibi. Hâlâ yazıyor mu acaba?"
- **Ödül:** Ölçülmez. Ve oyuncunun kendi defterinde ilk boş ahit satırı: oyunda var olan "kendi büyüm" anı, artık ikinci bir ahit olarak yazılır. Kiminle yapıldığı, oyuncunun neyi ölçtüğüne bağlıdır.

## 10. Ahd: Annenin gözyaşı

Temür'ün dokuz ahdinden ayrı, ana hikâyeye bağlı olmayan bir dizi. Üç ahit tamamlanınca Hasan Ardıçtepe söylentisini getirir (`onuncuAcik`, `ONUNCU_ESIK`).
Bu ahit teşekkür değil kefarettir: oyuncu bir kadim eşyasını verir (eşya ve büyüsü gider), rünü kendisi çizer. Ayrıntı
`docs/onuncu-ahit.md`; kural `engine/onuncu.ts`, içerik `content/onuncu-ahit.ts`. Ahit sayacında sayılmaz (`kendi: true`).

## Oynanış

- **Defterde "Ahitler" sayfası:** dokuz satır ve bir boş sayfa. Bulunan her nişan satırı yarım doldurur (yalnız eşya ve büyü); hikâye bitince satır tamamlanır (karşı taraf ve tek satırlık anı). Köşede iki sayaç: "Bulunan 4/9 · Tamamlanan 2/9".
- **Görev seti:** "Ahitler", kendi simgesiyle (iki elin tuttuğu bir terazi) görev listesinde ve haritada. Set sistemi zaten var (`src/content/gorev-setleri.ts`).
- **Hikâyenin kapısı:** her büyünün kullanılma sayısı tutulur; eşik aşılınca ya da bir sonraki bölüm açılınca o ahdin hikâyesinin ilk adımı belirir.
- **Ahdin tamamlanması:** büyü bir kez güçlenir ve görünüşü değişir (yukarıdaki "Sonra" görünüşleri).
- **Seçimler:** kurt ahdinin bulunmasında (saldır ya da bırak) ve ateş ahdinin bulunmasında (ateşe ne verilecek). Sonuç büyüyü değiştirmez, hikâyenin tonunu değiştirir.

## Uygulama sırası (öneri)

1. Var olan üç kadim büyünün hikâyesi: önce **Paslı kabza** (en güçlü örnek), sonra **Kara tüy** ve **Ardıç kökü**. Bulunuşları bir meseleye dönüşür, kullanım sayacı ve "sonra" görünüşleri eklenir.
2. Göl taşı ve Gök çivisi: aşk hikâyesinin ilk yarısı.
3. Kurt dişi ve Dağ yüreği.
4. İlk kor (ana hikâyenin Bölüm 4'üyle birlikte), sonra final sonrası Ilgın'ın saç teli ve boş sayfa.

## Kodda

- İçerik `src/content/ahitler.ts` (AHITLER, görevler, sayfalar, sahneler); kural `src/engine/ahit.ts`.
- Her ahdin başı bir rastlantıdır (`AHIT_IZ`: yer, bölüm taşı, `nasil` "ara" ya da "var"; `engine/rastlanti.ts`, varış `engine/travel.ts arrive`).
  Görevler sırayla açılır (sayfa sahnesi bitince sıradaki üstlenilir); son görev bir savaştır ve eşyayı verir.
  Son savaşta kadim yardım `AHIT_YARDIM` + `engine/kadim-yardim.ts kadimEtki` (büyünün `SPELL_FX`'inden). Son görev bitince ahit tamamdır: büyü `AHIT_GUC` = 1,25 kat güçlenir
  (`buyugelisim.ts buyuGuc`), kılıç, karga ve sarmaşığın görünüşü değişir (`ui/spell-paint.ts AHIT_TAMAM`).
- Yeni yedi büyü var olan türleri kullanır (su, rüzgâr, şimşek, ateş, buz); dört sahnede o türün kuralıyla çalışır
  (`content/spells.ts KADIM_KIND`, `engine/magic.ts SPELL_FX`).
- Defterde "Ahitler" sayfası; görev listesinde "Ahitler" seti (`ah_` öneki). Para akışı hesabı ahit görevlerini saymaz.
- Test: `tests/ahitler.test.ts` bütün ahitleri baştan sona oynar.

## Açık kararlar

- Söz Evi bugün hâlâ var mı? Lonca'nın içinde, ezberi saklayan bir kol olarak yaşıyor olabilir. (Öneri: Cilt 2'ye bırak.)
