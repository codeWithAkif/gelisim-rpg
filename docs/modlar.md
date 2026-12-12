# Oyun modları: hangisi neden var?

Gezgin Defteri'nin vaadi tek cümle: **koştukça daha hızlı koşarsın.** Güç karakterin vücudundan ve
bilgisinden gelir; ayrı puan, kart ya da kalıcı güçlenme ağacı yoktur. Bir mod bu vaatle çelişiyorsa
değiştirilir ya da kaldırılır.

## Çekirdek döngü

Günü planla → bir şey yap (çalış / keşfet / savaş) → uyu ve geliş → hikâyede ilerle.

## Karar ölçütü

Her mod için üç soru:

1. **Gelişimi besliyor mu?** Sonucu karakterin vücudu ve bilgisi mi belirliyor, yoksa modun kendi puanı mı?
2. **Hikâyeye bağlı mı?** Bir görev ya da bölüm onu gerektiriyor mu?
3. **Kendine özgü mü?** Yoksa başka bir modun tekrarı mı?

## Kararlar

| Mod | Karar | Durum |
|---|---|---|
| Plan + altıgen savaş | Tut, çekirdek | Değişmedi. Zayıf noktalar, rüzgâr, ışık ve anatomi burada. |
| Gizlenme | Tut | Değişmedi. Algısal özellikleri (koku, işitme) anlamlı kılan yer. |
| Barikat (kuşatma) | Tut | Ağıl gecesi, Hanın gecesi, Mutfak kapısı. Tekrarlandıkça zorlaşır (aşağıda). |
| Nöbet | Geri geldi, değişti | Sonsuz dalga ve nöbet içi güçlenmeler (kırıntı, yükseltme, kart) geri geldi; hepsi yalnız o nöbet için. "Nöbet izi" ve kalıcı güçlenmeler yok. Kalan: rekor, beşer dalgada kese, karakterin gerçek kullanımla gelişimi. |
| Harabe | Dönüştürüldü | Arama içi kartlar kaldırıldı; her etki bir özellikten gelir (aşağıda). |
| Savaş içi jestler | Tut | Değişmedi. |
| Odak mini oyunları | Tut, isteğe bağlı | En iyi oyunla verim ×1,5 (önceden ×2); oynamamak cezalandırılmaz. |
| Etrafa bak | Tut | Değişmedi. |
| Diyar | Küçültüldü | Sekme "Köy dostu" rütbesinde açılır. İşletme ve görev panosu Bölüm 2'de (Karaçam'a varış) gelir. |
| Finans (ortaklık) | Ertelendi | Ortaklıklar Karaçam'a varınca açılır. Pazarda satış her zaman açık. |
| Evcil hayvan | Tut, küçük | Köpek ve şahin yetenekleri kuşatmada işler. |

## Kademeli açılım (odak)
Oyuncu ilk dakikalarda yalnız hikâyeyi, çalışmayı ve kavgayı görür. Öteki sistemler silinmedi; her biri kendi hikâye anında açılır ve o an deftere bir kez "Yeni sayfa" olarak işlenir. Kural tek yerde: `engine/unlocks.ts` (`UNLOCKS`, `kademe: true`; arayüz ve yer kartı `acik(s, id)` sorar).

| Sistem | Açıldığı an | Nerede görünür |
|---|---|---|
| Av | Sürünün bekçisi (ilk kurt kavgası) | Yer kartı: Ava çık |
| Etrafı ara + Koleksiyon | Annenin izi (Zehra) | Yer kartı, Defter → Koleksiyon |
| Harabeler | Soğuyan fırın (koruda dal) | Koru kartı |
| Günlük istekler | Donan oluk | Yer kartı, Defter → Görevler |
| El işi | Lonca'nın iğneleri (Kemal) | Çanta → El işi |
| Nöbet | Veli'nin barikatı | Yayla kartı |
| İşareti oku | İlk element (Ateş) | Yer kartı |
| Ev kur, adam tut | Diyar açılınca (Köy dostu) | Yer kartı |

Pazar, evcil, Ölçer işi, Diyar, ortaklık ve işletme zaten kendi anlarında açılıyordu. **Eski kayıtlar:** yeni oyun `acilim_v1` bayrağıyla başlar; bu bayrağı olmayan ve açılışı geçmiş kayıtta (`save.ts` → `acilimGoc`) bütün kademeli sistemler açık sayılır, tanıtım penceresi çıkmaz.

## Köyün hazırlıkları (Bölüm 1, büyüsüz dönem)
Güçsüz başlarsın; büyü 17. görevde gelir. O zamana kadar köy işleri seni kurtlara karşı **emekle** güçlendirir: her iş, teşekkürü alınınca kalıcı bir hazırlık bırakır (`engine/hazirlik.ts`, sayılar yalnız orada). Görev kartı işi almadan önce, ödül penceresi iş bitince hazırlığı yazar; savaş hazırlığı ekranı elindekileri sayar.

| İş | Kimden | Hazırlık | Nerede işler |
|---|---|---|---|
| Soğuyan fırın | Fadime | Fırının közü: meşale bedava | Altıgen savaşın hazırlığı (meşale yalnız orada var) |
| Lonca'nın iğneleri | Kemal | Bilenmiş silah: hasar +%15 | Dört sahne (`gear.ts` `honeMul` → `weaponSet`) |
| Çeşme oluğu | Veli | Fazla kazık: +1 | İlk barikat, kuşatma, nöbet (`engineering.ts` `kazikSayisi`) |
| Kaybolan keçi | Hasan | İz okuma: keşif zaman ve enerji almaz | Altıgen savaşın hazırlığı |
| El merhemi | Zehra | İki yara merhemi | Eşya; dört sahnede aynı iyileştirme kuralı |

**Kurt baskınları** (`b_kapi`, `b_agil`, `b_bahce`; `hazirlik.ts` `BASKINLAR`): köy işlerinin arasına giren kısa savaşlar. Her biri hemen önceki işin hazırlığını sınar; sıradaki köy işi baskından sonra açılır (`requires`). Görev kartı "Sınanan hazırlık: … ✓ / (sende yok)" yazar. Ana görev sayısı (25) ve eğri numaraları değişmez; baskınlar kilometre taşı değildir.

| Baskın | Ne zaman | Savaş | Sınanan |
|---|---|---|---|
| Fırının kapısı | Fırından sonra | Gece, iki kurt, patika | Fırının közü |
| Gündüz baskını | Kemal'den sonra | Gündüz, iki kurt, mera | Bilenmiş silah |
| Şifacının bahçesi | Zehra'dan sonra | Gece, iki kurt, patika | İz okuma, merhem |

Ölçü savaşları (saf oyuncu: bekler, yanına geleni vurur; kaçınma oyununu, savunmayı ve araziyi kullanmaz, gerçek oyuncu belirgin daha iyidir): Sürünün bekçisi ~%28, Fırının kapısı (köz, meşale) ~%30, Gündüz baskını ~%35, Şifacının bahçesi ~%39, Gece gezintisi ~%36; kazananın canı ~%25–30 kalır. **İlk barikat** (G15, üç dalga 2/3/4 kurt) tek kazıkla ~%28, Veli'nin kazığı ve bilemeyle ~%52. Hedef: gerçek oyuncu kıl payı kazanır, hata yaparsa kaybeder.

**Erken kurtlar (oyuncu geri bildirimi: baştaki savaşlar kolaydı):** (1) erken zayıflık kalktı (`curve.ts` `ERKEN_ZAYIF` = 1), kurtlar baştan tam güçte, dört sahne; (2) ilk sefer yazıldığı kadar kurt gelir, gece fazlası yalnız tekrarlarda (`encounter.ts` `rollFoes`; eskiden ilk sefer bir eksik gelebiliyordu); (3) sürü baskısı: oyuncunun yanında başka bir kurt varken ısıran kurdun isabeti +8 (`curve.ts` `suruIsabet`, yalnız bir yandaş sayılır), barikat ve altıgen savaş aynı; (4) kurdun ısırığı canı gibi zorlukla büyür (altıgen ve barikat aynı); (5) **Gerçekçi kurt** (oyuncu isteği, ayrıntı aşağıda "Gerçekçi kurt").

## Görev teslimi ve yol azığı
- İş, veren başka yerdeyken biterse (görevde `teslim: true`) öğrendiklerin ve kadim eşya hemen gelir; teşekkür (itibar, eşya, para, dostluk, köpek) işi verenin yanına dönünce verilir (`engine/quests.ts` `teslimEt`). İşin hikâye sahnesi de orada, teslimden sonra oynar (teslim bekleyen iş `done` sayılmaz).
- Teslimli işler: kurt_izi, akyele, t_firin, t_boya, t_keci, t_un, kervan, saray_yolu, gk_ambar, gk_son. "Sıradaki adım" teslim bekleyen işi önce gösterir.
- Yol azığı (`azik`): iş başka yerde bitiyorsa veren azığı yola çıkarken bir kez verir (Hasan'ın ekmek-peyniri, `mesaj`).

## Görev setleri ve simgeleri
- Her iş bir sete ait (`content/gorev-setleri.ts`, `engine/quests.ts` `gorevSeti`): Ana hikâye (kırmızı mühür, kıvılcım), Gece Kedileri · hırsızlar (kara kedi), Sarnıç Okulu · büyücüler (mavi damla, rün), Gülizar'ın kardeşi (mühürlü mektup), Yan hikâye (yaprak-tüy), Yan iş (çekiç), Günlük istek (güneş). Simgeler `ui/sketch.ts` `SET_ICONS`.
- Diziler kimlik önekiyle tanınır (`gk_`, `so_`, `gz_`); dizinin her işi yan hikâyedir (sonu hayati olsa da ana hikâye sayılmaz). Yeni dizi: önek + `GOREV_SETLERI` + simge.
- Simge Görevler sayfasında (başlık, set etiketi, dizide ilerleme 2/5, set süzgeci), Sıradaki adım kartında ve yer kartındaki iş satırlarında görünür.

## Harabeler: kolaydan zora, tükenen sandıklar

Bir yerde birden çok harabe olabilir (`src/engine/scavenge.ts` içindeki `SCAV_SITES`). Korudaki dört harabe:

| Harabe | Zorluk | Kat · oda | Bekçi | Baskın | Açılış |
|---|---|---|---|---|---|
| Yıkık avcı kulübesi | Kolay | 1 · 3 | 2 | 1 | Kurt derdi |
| Terk edilmiş ağıl | Orta | 2 · 4 | 4 | 2 | Kurt derdi |
| Eski korucu kulesi | Zor | 3 · 5 (kilitli odalar) | 6 | 3 | Kurtların izi |
| Yanık beyler köşkü | Çok zor | 4 · 7 (kilitli odalar) | 9 | 4 | Sürünün başı |

- **Bekçiler uyur.** Biri seni fark ederse (yaklaşınca ya da vurulunca) ötekileri çağırır: kurtlar ulur, insanlar ıslık çalar. Baskın sayacı ancak o an başlar; fark edilmezsen baskın gelmez.
- **Baskın sayısı sınırlı** ve harabeye göre büyür; sonuncusu "Son baskın" diye duyurulur.
- **Tükenen sandık.** Yerleşim her kayıtta sabittir; boşaltılan sandık boş, açılan kapı açık kalır, öldürülen bekçi dönmez (`s.harabe`). Aynı harabeden sürekli ödül alınamaz.
- **Ölünce** çanta düştüğün yerde kalır; geri dönüp alabilirsin.
- Ödül harabenin zorluğuyla artar (daha çok sandık, kilitli odalar, daha değerli eşya).

## Tekrar eden savunmalar (eski nöbet)

`src/engine/siege.ts` içindeki `escalate(def, kez)`: aynı gece görevini kaçıncı kez kazandığına göre

- her tekrarda düşman sayısı %20 artar, dalga aralığı kısalır,
- 2. tekrardan sonra bir dalga eklenir,
- 3. tekrardan sonra son dalgaya bir lider katılır (Ağıl: Akyele, Han ve Mutfak: muhafız),
- 4 tekrarda tavan yapar.

Oyuncunun gücü yalnızca karakterden gelir; tekrar yalnızca düşmanı artırır.

**Kurt saldırısı (barikat):** yanına yapışan kurt 1,2 sn'de bir ısırır (insan düşman 1,9 sn). Yanında duran her başka kurt isabeti +8 artırır (sürü: biri oyalar, öbürü ısırır). Kurdun hasarı da canı gibi eğri zorluğuyla büyür. Sürü dalganın %80'i düşünce kaçar (önceden %60). Değerler `KURT_ISIRIK`, `SURU_ISABET`, `MORAL_ESIK`; test `tests/siege.test.ts` "kurt: yanına yapışınca ısırır". Bu yüzden Ağıl gecesi 3/3/4, Mutfak kapısındaki kar kurtları 2'şer.
Nöbet kulesi görselleri (`kule_*.webp`) sonsuz nöbetin giriş penceresinde.

## Sonsuz nöbet (geri geldi)

"Ne kadar dayanacaksın" oyunu: dört kule (yayla, han, Ayazkale suru, Kül mahallesi damı), sonsuz ve gittikçe zorlaşan
dalgalar, her beşinci dalgada bir lider ve bir kese. Kırıntıyla hasar, atış hızı, can, yenilenme ve menzil yükseltilir;
defter sayfası dolunca üç karttan biri seçilir. **Bunların hepsi o nöbetle biter.** İlk çıkarılış sebebi (ayrı para birimi
ve kalıcı güçlenme ağacının gelişim sistemiyle yarışması) böylece ortadan kalktı. Büyü burada da çizilir; çizerken ve
hedefe dokunana kadar zaman durur.

**Ok tek başına yetmez (`nobet.ts` `ATIS_TAVAN`, `HASAR_ADIM`, `BUYU_ADIM`):** atış hızı en çok 1,5 ok/sn (yükseltme ×1,06, "Hasar için hız" kartı ×1,10; tavanda yükseltme açılmaz).
Hasar yükseltmesi oku ve kılıcı ×1,09, büyüyü ve çizilen şeridi ayrıca ×1,04 daha güçlendirir (`buyuHasar`). Bot ölçümü (yayla, 6 koşu):
büyüsüz dengeli ~14 dalga, büyüyle ~18; yalnız atış hızına yüklenen büyüsüz ~7, büyüyle ~10 (önce büyüsüz 24 dalgaya çıkılıyordu).

**Oklar kulenin malı (`nobet.ts` `OK_STOK`, `OK_YARDIM`):** yay oyuncunun çantasındaki okları harcamaz; kulenin sınırlı stoğundan atar (çift ok kartı atış başına iki ok yer).
Stok bitince yay susar (yakın dövüş ve büyü sürer). Nöbet sürerken ortalama 11 sn'de bir köyden biri (yaylada Kemal) koşarak gelir ve birkaç ok getirir.
Aynı kulede her yeni nöbette başlangıç stoğu (30, 36, 42… en çok 90) ve getirilen ok (8-12, 10-14… en çok 30) artar; giriş sayısı `NobetSave.giris`.
Bot ölçümü: ilk girişte orta/iyi oyuncunun nöbet geliri ~%10 düşer, üçüncü girişten sonra stok neredeyse hiç bitmez.

**Kulenin dibi (`content/kule-cizim.ts`):** kule motorda bir yer noktasıdır (`TOWER`, yarıçap 7); resim tabanından bu noktaya oturur
(`taban`), kahraman resmin üst katında durur (`ust`), ok ve büyü onun elinden çıkar görünür. Kurtların dayandığı yer kesik çizgili halkayla
gösterilir; kulenin arkasındaki düşman kuleden önce çizilir ve kulenin üstüne silik izi düşer; kule vurulunca vurulan yerde kırmızı pençe izi çıkar.
Kazık halkası kartı barikatla aynı kazıkları (`ui/kazik-ciz.ts`) kulenin dibine dizer. Yeni kule resmi gelince oturuşu buraya eklenir.

Büyü barikat savaşındakiyle aynı kuralla uygulanır (`spellAim`): ateş topu, meteor ve zincir büyüleri kuleden ileri
atılır (ok ve düşeceği yer önizlenir, menzil sınırlı); duvar büyüleri yere çizilir (ateş duvarı patlamaz: çizilen şerit
yanar, içinden geçen tutuşur ve çıktıktan sonra da yanar; buz duvarı dondurur, taş duvarı yavaşlatır); gerisi hedefe
dokunarak. Büyü avuçtayken zaman durur; Vazgeç düğmesi var.

Kartlar bildiğin büyülere göre süzülür: Zincir şimşek şimşek sayfası, Ayaz halkası ayaz sayfası, Ateşli ok ateş sayfası
ister. Büyüye özel kartlar yalnız o büyü elindeyse çıkar: ateş topu için Kızgın top (+%25 hasar), Geniş patlama
(+%15 alan), Çabuk top (%20 daha çabuk dolar); ateş duvarı için Uzun şerit (+%20 boy), Kor şerit (+%25 yakış, +1 sn),
Çabuk duvar (%20 daha çabuk dolar).

Uzun dayanmanın karşılığı (güç değil, gelişim, bilgi, ün ve para):
- Gelişim dalgayla azalan hızla büyür (atış karşılığı 5. dalgada 60, 20.de 120, 30.da ~147); okçuluk 5/20/30 dalgada ≈ +2,8 / +5,5 / +6,7.
- Her beşinci dalganın lideri, o düşmanın açılmamış bir zayıf noktasını Gözlemler'e yazdırır.
- Bir kulede ilk kez 10, 20, 30. dalgayı geçmek o bölgede tanınırlık ve güven verir (bir kez).
- Kese dalgayla belirgin büyür (yaylada 30 dalga ≈ 100 bakır; handa iki katı).

- **Kurulum molası:** nöbette bir yapı (barikat, tuzak) seçince zaman durur (`Nobet.insa`); dalga sürerken de kurulur, geri alınır. "Devam" ya da seçili yapıya yeniden dokunmak oyunu sürdürür.
- **Atış hızı tavanı görünür:** tavana (`ATIS_TAVAN`) varınca yükseltme düğmesi "en hızlı" yazar ve kapanır (`atisTavanda`); önceden açık görünüp basınca hiçbir şey olmuyordu.
## Barikat hazırlık ister (akif'in kuralı)
Barikat yalnız düşmana sen gittiğinde seçilir (iş, av, haydut baskını): kazık çakacak vaktin olur. Yolda üstüne gelirlerse (yol pususu) barikat kapalıdır ("Üstüne geldiler; kazık çakacak vakit yok."); göğüs göğüse ya da gizlenip kaçarak karşılanır. Kural `engine/encounter.ts` `modeOptions` (`BARIKAT_BASKIN`).

## Altıgen haritalar her sefer başka
Yol pususu ve av: bölgeye göre (Taşpınar yayla, Karaçam koru, Ardıç bayırı, Ayazkale kar) her sefer yeni harita üretilir; içinde hep ağaç, su ve kaya olur (çevre büyüsünün kaynakları), kapalı köşe çıkmaz. Görev haritaları elle çizildiği gibi kalır ama her sefer otlar oynar, bir iki ağaç/kaya belirir, yön adı geçmeyenler aynalanır (`mera`, `kervan_yolu` aynalanmaz). Aynı gün aynı iş aynı haritada. Kural `engine/harita-uret.ts` (`haritaOf`, `seferlik`); harita aramak için `MAPS[...]` yerine `haritaOf` kullan.

## Av (hikâyeden bağımsız savaş)

Altıgen savaş, barikat ve gizlenme eskiden yalnız görev ya da yol pususunda açılıyordu. **Av:** vahşi yerlerde (Hasan'ın yaylası, Meşe korusu; `content/hunt.ts`) Harita kartında "Ava çık" ile istediğin zaman kurtlarla karşılaşırsın; yine üç yoldan biriyle: göğüs göğüse (altıgen), barikat ya da gizlenip pusu. 30 dk ve 10 enerji alır, kazanınca deri düşer, savaş gelişimi verir. Hikâye ilerlemesine bağlı değildir.

## Harabe: kurallar, saldırı işareti, baskın sayacı

- **Her harabenin bir kuralı var** (en kolay olanda yok; giriş kartında ve girerken yazar): Ağıl **Çamur** (zemin katta sen ve düşmanlar %20 yavaş), Kule **Bekçibaşı** (üst katta 3 kat canlı dev kurt; ölünce bir kez bakır), Köşk **Tuzaklı kutular** (~%30 kutu tuzaklı; aramanın %60'ında "Tuzak var!" uyarısı çıkar, sürdürürsen can gider), Sarnıç **Karanlık** (görüş kısa, bekçiler yakından uyanır), Yanık evler **Duman** (arama %30 yavaş). Kod: `SITE_RULES`.
- **Saldırı işareti:** düşman vurmadan önce 0,45 sn başında kırmızı "!" çıkar. Bu sürede menzilden çıkarsan vuruş boşa gider; yakında kalırsan yer.
- **Baskın sayacı:** "BASKIN 24 · 3×" — kaç saniye sonra ve kaç düşmanla geleceği.

## Büyü taktiği (dört sahnede aynı; kural `engine/spellfx.ts`)

- **Islak:** buz ve çamur büyüsü hedefi 6 sn ıslatır (altıgen savaşta yağmur ve su/çamur zemini de ıslaktır).
- **İletken:** ıslak hedefe şimşek ×1,7. **Buhar:** ıslak hedefe ateş ×0,6 ve alev söner (tutuşturmaz). **Çatlama:** yanan hedefe buz ×1,5.
- **Sekme:** ateş ve buz topu çarptığı yerden bir kez sekip en yakın ikinci düşmana %60 güçle vurur (harabe/nöbet/barikat 16 birim, altıgen savaşta 2 altıgen). Harabede uçan ateş/buz topu **odadan çıkmaz**: oda duvarına (kapı açık da olsa), tavana, tabana ve kapıya çarpınca sekip odada kalır; her sekmede %15 güç kaybeder, en çok 4 sekme, sonra patlar. Açılı atınca tavandan tabandan sektirerek köşedeki düşmana vurabilirsin.
- **Madde türü (`fx.tur`, sentezde maddeden gelir):** her büyünün türü maddesinden çıkar; `fxKind` önce bunu okur.
  - **Su** (su, sağanak, buhar): ıslatır ve düştüğü yerden dışa **iter** (1 itme = 9 birim, altıgen savaşta 1 altıgen).
  - **Rüzgâr** (hava, kum fırtınası): az vurur (×0,6), **seni merkez alıp dışa savurur** (2 itme). Harabede duvar ve kapalı kapıdan geçirmez.
  - **Kaya** (toprak, obsidyen, mıknatıs): ağır vurur (×1,15), 1,2 sn **sersemletir** (patron yarı süre).
  - **Buz** (ayaz, buz, tipi, don): yavaşlatır, ıslatır, sekip ikinciye vurur (eski kural).
  - **Perde** (sis biçimi ya da sis maddesi): az vurur (×0,35), içindekileri 3 sn yavaşlatır, 1 sn şaşırtır (saldıramaz); bulut 4 sn durur.
  - Sayılar `spellfx.ts` `ITME`, `KAYA_SERSEM`, `PERDE`, `TUR_HASAR`.
- **Görünüş:** buz kristal ve kırağı, su dalga halkası ve damla, kaya çatlak ve uçan taş, rüzgâr girdap ve yaprak, perde yere çöken bulut;
  çizim ortak `ui/spell-paint.ts`, renk maddeden (`buyuRenk`: el_su mavi, sağanak gri mavi, obsidyen kara mor…). Ateş (`fire-fx.ts`) ve şimşek (`lightning.ts`) kendi dosyalarında.
- **Kadim büyüler** (kadim eşyayla öğrenilir; `SPELL_FX` içinde `tur` taşır): atılmaz, hedefin yerinde belirir (`YERINDE`).
  Sarmaşık bağı yerden kıvrılan filizler ve dolanan halka; Karga sürüsü gökten dalıp dönen kara kuşlar, düşen tüyler; Yer kılıçları yarılan topraktan
  yükselen kılıç ağızları (nöbette çizgi boyunca sıra, öbür sahnelerde öbek, harabede yan yana). Çizim `ui/spell-paint.ts`, dört sahnede aynı.
- Yeni büyü ya da sahne eklerken bu fonksiyonları (`combo`, `wets`, `bounces`, `fxKind`, `buyuRenk`) çağır; sayıları yalnız orada değiştir.

## Harabe: derinleşme seviyeleri ve eşsiz ödüller

- **Seviye:** bir harabenin tüm kutuları (5. seviyede mühürlü sandık da) boşalınca, sağ salim çıkınca harabe **yeniden dolar ve seviyesi artar** (1, 2, 3…). Her seviyede +%12 düşman gücü, bekçi (2 seviyede bir +1, en çok +4), baskın (3 seviyede bir +1, en çok +3), baskın büyüklüğü (2 seviyede bir +1), bakır ödülü +%20. Yerleşim seviyeye göre yeniden dağılır. Kapı seviyeleri ve yerde bırakılan eşyalar kalır. Giriş kartında "seviye N" yazar. Yarım bırakırsan seviye atlamaz.
- **Her 5. seviyede mühürlü sandık:** üst katta (kilitli odalı harabede kilitli odanın ortasında) üç aşamalı sandık; son aşama eşsiz ödül. Eşya çantaya girer, yer yoksa ya da ölürsen **yerde kalır** (kaybolmaz). Büyü parşömeni okunur okunmaz öğrenilir (ölsen de).

| Harabe | 5. seviye (eşya) | 10. seviye (parşömen) | Etkisi (yalnız harabede) |
|---|---|---|---|
| Yıkık avcı kulübesi | — | Şimşek oku | — |
| Terk edilmiş ağıl | Çobanın çizmesi | Kaya yağmuru | Çamur yavaşlatmaz |
| Eski korucu kulesi | Bekçibaşının kılıcı | Dolu | Vurduğunu ıslatır (iletken, çatlama) |
| Yanık beyler köşkü | Kömürleşmiş yay | Cam yağmuru | Ok ikinci düşmana sekip vurur |
| Sarnıç mahzeni | Sarnıç feneri | Sağanak perdesi | Bekçiler %25 daha yakından uyanır |
| Yanık evler | Kül maskesi | Akkor zincir | Duman aramayı yavaşlatmaz |

15, 20… seviyelerde bol bakır (40 × zorluk × k). Kod: `SITE_REWARDS`, `rewardFor`, `siteLevel` (`engine/scavenge.ts`); eşyalar `content/gear.ts`.

## Harabe: sıklık ve çekim (boş yürüyüş kalmasın)

- **Dar odalar:** oda 100 yerine 70 birim (`ROOM_W`); kutular ve kapılar sıklaştı, yürüyüş kısaldı. Bekçiler 38 birimden uyanır (karanlıkta 24).
- **Yolda küçük ödüller:** her katta 2 tane; üzerinden geçince kendiliğinden alınır (bakır, ok, ip/demir parça). Alınanlar kayıtta tutulur, bir sonraki girişte yoktur; seviye atlayınca yeniden çıkar.
- **Uzaktan görünen hedefler:** aranmamış kutular altın nabızla parlar; ekran dışındaki en yakın kutu, uyuyan bekçi, kilitli oda ya da merdiven (ve işin bitince çıkış) ekran kenarında yön okuyla gösterilir.

## Harabe: teçhizat, dönen menü, oda genişliği, kurt çeşitleri
- **Giriş teçhizatı artık tek şey değil:** silah (ya da yumruk) + yay + tuzak + köpek + **en çok 2 büyü** birlikte alınır. Varsayılan: silah ve (oku varsa) yay. Seçim bölümleri: Silah / Yay / Büyü / Tuzak / Yoldaş. Zamanlama açıksa seçilen her büyünün dizisi girişte sırayla çizilir. Kod: `Loadout` (`kind/id/off` eski tek seçim; `bow`, `trap`, `dog`, `spells`, `qs` ek).
- **Eylem düğmeleri hep açık:** sağ altta büyü 1, büyü 2, ok ve tuzak düğmeleri alttan yukarı dizilir (hangisi varsa; ana düğme yok). Büyü ve ok basıp sürükleyerek açılı atılır; bekleme süreleri düğmenin üstünde sayı olarak görünür. Ara, kapı, Çıkış düğmeleri bunların soluna dizilir.
- **İki büyü ayrı bekleme süresiyle çalışır:** `castSpell(n, aim, 1|2)`; her atış kendi büyüsüyle fırlar (kural yine `spellfx.ts`).
- **Odalar farklı genişlikte:** ilk ve son oda 70 birim (merdivenler orada, kapılardan en az 35 uzak); aradakiler 70 (dar), 100 (orta) ya da 140 (geniş salon). Dağılım yerleşim tohumundan gelir, her girişte aynıdır (`roomEdges`). Geniş salonun duvar resmi birkaç parçaya bölünüp aynalanır.
- **Kurt çeşitleri** (`engine/foekinds.ts`; bekçilerde ve baskınlarda ~%30, derinleştikçe artar; bekçibaşı çeşitsizdir ve en güçlü bekçiden en az 1,5 kat canlıdır):
  - **Yırtıcı (hızlı):** can ×0,6, hız ×1,55; uzaktan (9-28 birim) hazırlanıp (0,32 sn, "!") sıçrar. Atılarak sıyrılırsın.
  - **Ağır kurt:** can ×2,3, hız ×0,6, vuruş ×1,9; saldırı hazırlığı 0,85 sn, iki saldırı arası 2,4 sn. Gelişini görüp kaçmak kolay, yakalanınca ağır.
  - **Kalın postlu:** can ×1,6; yakın vuruş ve ok hasarı ×0,55; büyü ve yanma tam vurur (büyüyü ödüllendirir).
  - Çizim dosyaları (`src/assets/art`): `dusman_kurt_<çeşit>.webp` (tek resim), `anim_kurt_<çeşit>_yuru.webp` (2×2 yürüme), `anim_kurt_<çeşit>_saldir.webp` (2×2 saldırı: 1 hazırlık, 2 atılma/sıçrama, 3 ısırma, 4 toparlanma). Hangisi yoksa bir alttakine düşülür: saldırı sayfası → yürüme sayfası → tek resim + `foe-pose` hareketi → temel kurt ve renk süzgeci. Çeşitler `<çeşit>` = `hizli`, `agir`, `kalin`.
  - **Kare sayfası kuralı:** tüm kareler SOLA bakar; gövde karenin genişliğinin %80'i, ayak çizgisi karenin %85'idir (`sheetHeight`). Yürüme hızı çeşide bağlı (`fps`: yırtıcı 13, ağır 6, kalın 8,5). Saldırı kareleri `SFoe.strikeT` ile seçilir (`attackFrame`): hazırlıkta 1, öne atılmada 2, ısırmada 3, toparlanmada 4 (0,2 + 0,25 sn). Görsel üreticiden gelen sayfalar `tools/kare-sayfasi.py` ile temizlenir (kâğıt zemini kesilir, yazı etiketleri silinir, kareler ortak ölçeğe dizilir). Düşmanın üstünde çeşit adı yazar. Yeni çizimler gerçek şeffaflık için zeminden kesilip 640 px genişliğe indirilir (görsel üreticiler damalı deseni piksele gömer, bu yüzden dışarıdan başlayan taşırma ile temizlenir).
  - **Tek kareli çizimin hareketi** (`ui/foe-pose.ts`, saf hesap; kare sayfası olmayan durumlar için; sayfa varsa yalnız öne atılma ve geri savrulma kalır): yürürken ayak vuruşuyla sekme ve yalpa (yırtıcı hızlı ve öne eğik, ağır kurt yavaş ve ezilerek basar); saldırı hazırlığında çömelir, geri çekilir; saldırı anında (`SFoe.strikeT`, 0,2 sn) öne atılır ve uzar; yırtıcının sıçrayışında uzayıp yatar; darbe alınca geri savrulur. Boy, çizimin en-boy oranına göre ayarlanır (yan yatmış ve ayakta çizimler aynı iri görünür).
  - Tutarlılık notu: çeşitler şimdilik yalnız harabede; altıgen savaş ve Av'a da taşınacak.

## Harabe: bekçibaşı (patron) kalıpları
Kural kaynağı `engine/boss.ts`; işleyiş `scavenge.ts` içinde `bossAct`. Koru Kulesi'nin bekçibaşısı ağır kurt çizimiyle çizilir (hazırlıkta arka ayaklar üstüne kalkar) ve girişin en uzağındaki **geniş salonda** (140 birim) durur.
- **Her kalıp önce uyarı verir** (zemine kırmızı alan, üstünde adı, titreşim): oyuncunun kaçacak zamanı var. Uyarı bitince icra olur, sonra **boss sersemler** (açık hedef: aldığı hasar ×1,5), sonra kısa bekleme.
- **Yer vuruşu** (yakındayken; 0,9 sn uyarı, daire r=17): içindekini ezer (hasar ×2). Daireden çıkarak, atılarak ya da kapalı kapının arkasına geçerek kaçılır. Sersemleme kısa (0,7 sn).
- **Atılış** (uzaktayken; 0,8 sn uyarı): kilitlendiği yönde ~40 birimlik şeritte koşar (hasar ×1,8); yön uyarıda kilitlenir, yani şeridin dışında, arkasında ya da ucunun ötesinde durmak güvenlidir. Duvar ya da kapalı kapıya çarpınca durur ve uzun sersemler (1,3 sn): en iyi vuruş fırsatı. Art arda iki atılış yapmaz.
- **Evreler:** can %60 ve %30'un altına inince uyarı ve bekleme kısalır (×0,85, ×0,7); son evrede yer vuruşu menzili geniş (26).
- Kaçış araçları: **atılma** (sırasında vurulmazsın), uzaklaşmak, kapalı kapı (kapı ve boss atılışı durdurur). Buz ve benzeri etkiler uyarıyı dondurur.
- Çizim: atılış ve yer vuruşu hazırlığında saldırı sayfasının 1. karesi, icrada 2-3, sersemlerken 4. kare.

## Harabe: yatay ekran
- Ekran genişliği yüksekliğin 1,15 katından fazlaysa yatay düzen devreye girer; dikey düzen aynen kalır (aynı formüller).
- **Kat görünümü yatayda da aynıdır** (oyuncunun katı + üst katın dörtte biri); ayrı bir yatay ölçek yoktur. Yalnız şeritler ve düğmeler yatay için yer değiştirir.
- Üst ve alt şeritler sahnenin üstüne biner (duraklat + sayaçlar solda üstte, silah/ok ve Çanta sağ üstte), sahne bütün ekranı kaplar; `.siege` 520 px sınırı yatayda kalkar. Joystick solda, Eylem ve Atıl sağda altta.
- **Ekran yönü (`ui/orientation.ts`):** uygulama dikey kilitli başlar (`AndroidManifest.xml` aynen kalır). Harabeye girince `@capacitor/screen-orientation` ile ekran **kendiliğinden yatay kilitlenir** (`lockLandscape`; telefon hangi yana çevrilirse o yönde), çıkınca yeniden dikeye kilitlenir; uygulama harabede kapanırsa sonraki açılış zaten dikeydir. Ayar: "Harabede ekranı yana çevir" (varsayılan açık; kapalıysa dikey kalır, düzen dikeyde de çalışır). Yalnız telefonda çalışır; eklenti `native-version.txt` 5 ile geldi, yeni APK yeterlidir (ek native değişiklik yok).

## Harabe: yakın çekim, sıra olma, yavaşlama, kapı ve ateş topu
- **Yakın çekim:** ekranda oyuncunun katı ve bir üst katın dörtte biri görünür (`VIS_FLOORS` = 1,25; kat ≈ 40 birim, ölçek kat yüksekliğine bağlı); kamera oyuncunun katını izler, kat değişince yumuşak kayar. Dikey ve yatay ekranda aynı. Görüş alanı dar olduğundan (dikeyde ~33 birim) ekran dışındaki uyanık düşmanlar için kenarda kırmızı ok ve sayı çıkar ("Kurt ×2"). Daha az yakın isteniyorsa tek sayı: `VIS_FLOORS` büyütülür.
- **En çok 3 düşman yan yana saldırır (`separateFoes`, `MAX_ABREAST`=3):** aynı katta oyuncunun her yanında en yakın üç düşman kısa aralıkla (5,5 birim) yan yana durur ve üçü de vurabilir (arkadakinin erişimi 6 birim uzar: kurdun başı öne uzanır). Dördüncüsü ve sonrası 11 birim arkada bekler, vuramaz; öndeki ölünce sıra ilerler. Çizimde sıradaki kurtlar çapraz durur: biraz yukarıda (1,2 birim), biraz küçük (%6) ve koyu (%8) çizilir ve her düşmanın altında bir yer gölgesi vardır; böylece üç dört kurt tek kurt gibi görünmez ama havada da asılı kalmaz. Sıçrayan yırtıcı ve patron sıraya girmez.
- **Sıçrarken sahne yavaşlar:** yırtıcı kurt sıçramaya başlayınca zaman 0,3 sn (gerçek) boyunca ×0,45 akar, hafif sarsıntı ve "vuş" sesi (`SLOWMO`, `SLOWMO_TIME`). Vuruş duraksaması (hitStop) ayrıdır ve önceliklidir.
- **Ateş ve buz topu:** yalnız kapalı kapıya, kilitli odaya, tavana ve tabana çarpınca sekip kalır. Kapı açık ya da kırıksa top yan odaya geçer (artık orada kapı varmış gibi sekmez).
- **Kapılar:** sen geçince kapanır; gelenler kırmaya çalışır. Bir kurt da olsa dört kurt da olsa kapıya aynı anda en çok 3 kurt vurur (bir kurt 1 vuruş, dört kurt 3 vuruş); fazlası arkada bekler. Kapı gücü ve maliyeti için "Harabe kapıları" bölümüne bak.

## Harabe taktiği: oda nesneleri, şeritler ve kurt sürüsü
Kural kaynağı `engine/roomobj.ts` (sayılar ve tepki tablosu); işleyiş `scavenge.ts` (`hitObject`, `blastAt`, `stepObjects`, `packStep`); çizim `ui/scav-view.ts` `roomObjects` (alev çizimi ortak: `ui/fire-fx.ts`). Odada not ya da ipucu yoktur: nesneler çizimden tanınır, yaklaşınca adı ve kısa tepkisi çıkar; oyuncu keşfeder.
- **Nesneler** (oda başına ~%45, geniş salonda iki; ayrı tohumla yerleşir): **avize** (tavanda; yalnız yukarı açılı atışla vurulur, düz atış altından geçer; düşünce r=9'daki herkese ağır hasar ve 2,2 sn sersemletme, altındaysan sen de yersin; yağ şeridine düşerse tutuşturur), **barut fıçısı** (ok, ateş ya da şimşek patlatır; r=16, hasar ×7 ve yanma, kapalı kapıyı kırar, sana en çok %20 can; yakındaki barut, avize ve yağ zincirleme), **yağ fıçısı** (dökülür: içindeki kayar ve yavaşlar; ateş değerse tutuşur), **çamur fıçısı** (yavaşlatır, ıslatır), **su fıçısı** (ıslatır; yanan şeridi söndürür).
- **Şeritler** yere dökülür: yağ (kalıcı), çamur ve su (30 sn), yanan yağ (6 sn). Şerit düşmanı ve seni etkiler (çamurda yürüme ×0,55, yağda ×0,75). **Su şeridi** şimşeği iletir: içindeki herkes çarpılır; ıslakken zaten ×1,7. **Yanan şerit** kurtları durdurur (kenarında dururlar, arkasındakine vuramazlar), içine giren yanar (sen de), ıslak olan buharla söner.
- **Ok yolu:** ok yoldaki ilk nesneye çarpar (önündeki fıçı oku keser): fıçı önünde dururken kurda ok atmak onu da tetikler. Büyü topu da nesneye değince tepki verir.
- **Sürü (3+ uyanık kurt):** en canlısı **alfa** olur (büyük çizilir, "Alfa" yazar); alfa yaşadıkça ötekiler ×1,12 hızlı. **Alfa düşünce sürü dağılır** (2,5 sn kaçarlar); 20 sn yeni alfa çıkmaz. **Ateşten ürkme:** ateş büyüsü kurdu 1 sn geri sıçratır, kurt yanan şeride girmez (insan düşman ürkmez). **Kanat:** sıradaki (bekleyen) kurt, 6-10 sn'de bir (hızlı çeşit 3,5-7,5 sn) "!" verip oyuncunun üstünden arkaya atlar; arkan duvar ya da kapalıysa atlayamaz.
- **Ekonomi (harabe para değil, güç ve malzeme kaynağıdır):** finans sistemi (kervan, adamlar, ev) asıl para kaynağıdır; harabe onu gölgede bırakmasın diye: (1) **bakır az**: kutulardaki, yerdeki ve bekçibaşı bakırı `LOOT_MONEY` = ×0,4; seviye başına artış %20 değil %5 (`LEVEL_MONEY`); baskın ödülü de ×0,4. Köşk 10. seviye bakırı ~450'den ~70'e indi. (2) **Yenilenme bekler:** tam boşaltılan harabe `RENEW_DAYS` = 1 oyun günü sonra (ertesi gün) yeniden dolar ve bir seviye zorlaşır; bekleme süresince girilmez ("Yeni boşaltıldı: N gün sonra yeniden dolar"). (3) **Ödül güç ve malzemedir:** mühürlü sandığın ilk aşaması bakır değil demir parça, listede kalmayan seviyelerde ödül bakır değil malzeme; bekçibaşı bakırın yanında ip ve demir parça bırakır (yere düşer); yerdeki "mat" ödülü %25'ten %35'e çıktı. (4) **Finans ihtiyacı korunur:** geçiş beratı (150) ve nöbet çizelgesi (250) aynen; bunlara ulaşmanın hızlı yolu kervandır. `eski_sikke` değeri 18'den 6'ya indi (kutudan çıkış sıklığı yarıya): bakır gibi satılan eşya olmasın. Not: eşya satışı hâlâ gelirdir ama pazar doygunluğu (aynı maldan her satışta %15 düşüş) ve yolculuk bunu sınırlar.
- **Tuzaklı kutu:** tuzağı fark edip (aramanın %60'ı) kutuyu bırakırsan fitil yanar (`TRAP_FUSE` 1,2 sn) ve tuzak kendiliğinden patlar: yanındaysan (`TRAP_R` 7) hasar, uzaktaysan yok; geri dönünce kutu güvenlidir ve aramaya kaldığın yerden devam edersin. Atılma da hasarı boşa çıkarır.
- **İyileştirme sınırı (bilinçli taşıma):** yanında (çanta + getirdiğin) aynı anda en çok `MAX_HEALS` = 3 iyileştirme bulunur. Kutudan çıkan fazlası yanına sığmaz: kaybolmaz, çıkışta eve götürülür (ölürsen gitmez); yerdeki iyileştirmeyi de ancak yerin varsa alırsın. Kullandıkça yer açılır.
- **5. seviye:** her harabede (yalnız Koru Kulesi'nde değil) en üst katın geniş salonunda **bekçibaşı** çıkar ve **mühürlü sandık** onun salonunda durur; bekçibaşı ayaktayken sandık açılmaz ("Mühürlü: önce bekçibaşını yen"). Sandığın son aşaması eşsiz ödüldür.
- **Atılma = 3 soluk** (`DASH_MAX`, `DASH_REGEN` 4,5 sn'de bir dolar, atılmalar arası 0,35 sn; kural `roomobj.ts`). Hak bitince atılamazsın; atılma alanında ●●● olarak görünür. Botla ölçüm: koşu başına atılma ~80'den ~30'a indi. **Sürüde sıçramalar art arda gelir** (`LUNGE_GAP` 0,75 sn): aynı anda iki kurt hazırlanmaz, ilkini atılarak geçersen ikincisine hakkını düşünerek karşılık verirsin; kanat atlayışı da aynı aralığı paylaşır.
- **Hazırlık ve baskın:** baskın sayacı artık hazırlık süresidir. Yer önceden bellidir (`raidPlan`, tohum ve dalgadan türer, rastgele değil): üstteki hapta "BASKIN 18 · 3× · ← 2. kat", o kattaysan ekranda "baskın buradan" oku. Düşmanların %75'i o yerden gelir, kalanı rastgele. Kapıyı güçlendir, tuzak kur, yağ dök, barutun yanında bekle. **Ödül** (`raidBonus`): baskın bitince en çok can kaybın ≤ %15 ise "Temiz savunma" (tam: (6 + 4×zorluk) × (1 + 0,15×dalga) bakır), ≤ %40 ise "Savundun" (yarısı), fazlasında yok. Hazırlıksız kaçarak kazanmak yine mümkün ama ödül vermez.
- **Duvar büyüsü (ateş/buz duvarı):** artık top gibi uçmaz (`placeWall`, kural siege.ts `castWall` ile aynı): oyuncunun önüne 8 birim uzağa uzun bir şerit kurar (boy 14 + duvar gücü × 3). **Ateş duvarı** yanan şerittir (7 sn): içindekini tutuşturur ve vurur, kurtlar girmez ve arkasından vuramaz, yağı tutuşturur. **Buz duvarı** (ve öteki duvarlar) 9 sn kurtları durduran engeldir, içindekini 1,5 sn kıpırdatmaz. Kapalı kapıya çarpmaz, önünde biter; yer yoksa kurulmaz.
- **Nişan (esnek):** düğmeye basıp sürükle, ters yöne fırlar. Açı sürekli: yatay çekersen düz, çapraz çekersen o açıyla (en dik ~72°, ±0,1 rad düz sayılır), yalnız dikey çekersen bakılan yönde dik açıyla gider. Sürükleme yarıçapı 90 px, 0,15'ten küçük çekiş otomatik nişan (`AIM_MIN`, `AIM_FLAT`, `AIM_MAX`). Nişan alırken oyuncu yay tutar: sürükledikçe yay gerilir (1→3. kare), atış açısına doğru eğilir ve bakışı sürüklenen yöne döner; büyüde el kalkar.
- **Kapıyı aç/kapat** (`toggleDoor`): kapının yanında "Kapıyı aç/kapat" düğmesi çıkar (kırık kapıda yok). Açık kapıdan kurtlar içeri akar: tuzağa ya da barutun önüne çekmek için; kapatınca nefes alırsın. Sen geçince kapanma kuralı aynen sürer.
- **Kapı sesi:** `feel.ts woodHit`: tok darbe + çatırtı + hafif gıcırtı, perde her seferinde rastgele, güçlü kapı daha tok; aynı anda gelen vuruşlar tek sesle birleşir.
- **Merdiven ve çıkış:** bulunduğun katta yukarı/aşağı merdiven ve (zemin katta) çıkış her zaman yeşil kenar okuyla gösterilir; ekrandaysa üstünde yazı çıkar.
- **Tutarlılık notu:** nesneler ve şeritler yalnız harabede; altıgen savaş, barikat ve nöbette karşılığı yok (büyü kuralları `spellfx.ts` ortak: ıslak, iletken, buhar aynı).

## Harabe: giriş ekranı
Yanına alacakların büyük karolar halindedir (Silah, Yay, Büyü, Tuzak, Yoldaş): resim, ad ve kısa not; seçili karo yeşil çerçeveli ve işaretlidir. Altta yapışkan bir şerit seçilenlerin özetini ("Yanında: ...") ve Kapat / Gir düğmelerini gösterir; pencere kaydırılsa da Gir hep görünür. Seçim yapınca ekran yeniden çizilir ama kaydırma konumu korunur (başa dönmez). Karolar: silah (çift elli ise iki silah resmi), yay, büyü (elementin rengiyle parlayan küre), tuzak (yapı resmi, gerçek adıyla), köpek, **iyileştirme**. İyileştirme (sargı bezi, yara merhemi): yanına en çok 3 tane alınır (`MAX_HEALS`); karoya dokundukça adet artar, sınıra ya da elindeki sayıya gelince sıfıra döner. Varsayılan: evdeki ilk üçü. Harabede bulduklarının sınırı yoktur; kullanılan envanterden düşer, kullanılmayan evde kalır.

## Harabe: tempo ve atılma

Harabe hızlı aksiyon gibi hissettirmeli:
- **Tempo ×1,3:** yürüme, arama, baskın sayacı ve bekleme süreleri %30 hızlı akar (`TEMPO`). Aramalar arası ara 1,1 → 0,5 sn.
- **Atılma (eylem düğmelerinin yanındaki "kaydır" alanında ya da karakterin üstünde sağa/sola sürükle; joystick basılıyken ikinci parmakla da olur):** sürüklediğin yöne kısa ve çok hızlı sıçrayış (yaklaşık 40 birim); sırasında hiçbir vuruş sana değmez, soğuma 1,1 sn. Düşmanın başındaki "!" işaretini boşa çıkarmanın yolu.
- **Vuruşa ağırlık:** her vuruşta zaman kısa süre neredeyse durur (kritikte daha uzun) ve ekran hafif sarsılır; düşman ölünce de sarsılır.

## Harabe: açılı atış ve gerçekçilik

- **Yay otomatik atmaz:** oklar sayılı olduğu için yalnız ok düğmesine basınca (dokunuş: otomatik nişan, sürükleme: açılı) atılır. Yakındaki düşmana yalnız yakın vuruş kendiliğinden yapılır.

Harabe gerçekçi bir mekân: **kapalı kapıdan, tavandan ve katlar arasındaki döşemeden hiçbir şey geçmez.**

- Büyü ve ok düğmesini hem yatay hem dikey çekince atış **açılı** gider (yukarı çekmek yükseltir, aşağı çekmek alçaltır). Atış elden başlar, kat atlayamaz: oda tavanına ya da zemine çarpınca ok düşer, top patlar. Yalnız yatay çekmek düz gider; **merdiven açıklığında** çapraz çekmek eskisi gibi bir üst/alt kata atar (açıklıktan geçer).
- **Kapalı kapı ve kilitli kapı** ok, büyü ve yakın vuruşu durdurur; patlama da kapının ötesine ulaşmaz. Açık kapı geçirir. Sen geçince kapı kapanır; düşman kırmadan ötesine vuramazsın.
- **Ateş ve buz topu** odadan hiç çıkmaz: oda duvarına (kapı açık da olsa), tavana, tabana ve kapıya çarpınca sekip kalır (%15 güç kaybı, en çok 4 sekme). Açılı atınca tavandan tabandan sektirerek köşedeki düşmana vurulur (bank atışı).
- Okun yüksekliği: yakındaki düşman gövdesine denk gelirse vurur, uzağa giden açılı ok tavana çarpıp düşer. Kural `engine/scavenge.ts` (`wallBetween`, `aimShot`).

## Harabe kapıları

- Odalar arasında (her katta) kapı vardır. Başta açıktır; **sen geçince arkandan kapanır**. Kilitli oda kapısı ayrıdır (anahtarla açılır).
- Gelen düşmanlar kapalı kapıdan geçemez: önünde durup kapıyı döver (vuruş başına düşman hasarının 1,2 katı). Kapı kırılınca yolu açar.
- Kapının önünde durup **Güçlendir**: her seferinde +200 dayanıklılık, en çok 2000 (10 seviye); seviye yükseldikçe süre uzar (2 sn + seviye × 0,35 sn). **Bedel:** önce evden getirdiğin malzemeden (girişte envanterindeki ip ve demir parçadan en çok 6'şar kendiliğinden yanına alınır; harcadığın çıkışta envanterinden düşer), sonra çantada bulduğundan gider; kutuların her aşamasında ~%16 ip ya da demir parça çıkar: ilk dört seviye 1 ip, sonraki beş seviye 1 demir parça (toplam 4 ip + 5 demir parça); onarım 1 ip. Malzeme yoksa düğme kapalı, kutulardan bulman gerekir; harcadığın, çıkışta eve götürdüğünden eksilir. Hareket edersen yarıda kalır. Kırık kapı aynı düğmeyle onarılır.
- Kapı seviyesi harabe kaydında kalır; hasar kalmaz, her girişte kapı tam dayanıklılıkla başlar.
- **Çift elli:** iki tek elli silahın varsa (aynı bıçaktan iki tane de olur) harabe girişinde "çift elli" seçeneği çıkar: vuruş = ana silah + yedek silahın yarısı (savaştaki kuralla aynı), vuruşlar biraz yavaşlar.
- Kod: `engine/scavenge.ts` (`Door`, `beginFortify`, `walls`/`moveFoe`), çizim `ui/scav-view.ts`.

## Harabe: hangi özellik neyi değiştirir

`src/engine/scavenge.ts` içindeki `scavTraits`. 10 başlangıç seviyesidir, her 30 puan bir basamaktır (en çok 3).

| Etki | Özellik | Basamak başına |
|---|---|---|
| Yürüyüş hızı | Bacak kası, esneklik | +%12 |
| Tırmanma hızı | Kavrama gücü, esneklik | +%12 |
| Arama süresi | El becerisi, analiz | ×0,75 |
| Yakın dövüş vuruşu | Kılıç ustalığı, üst gövde | +%15 |
| Harabedeki can | Ağrı toleransı, gövde | +%15 |
| Çanta | Kuşandığın çanta | gözü kadar (en az 8) |
| Sadak | Okçuluk | +6 ok (12'den başlar) |
| İlk baskına kalan süre | İşitme, çevresel farkındalık | +10 sn (40'tan başlar) |
| Büyü dolumu | Nefes kapasitesi | ×0,8 |
| Büyü gücü | Mana | +%30 |
| Üst üste büyü | Odak | 1,5 basamakta 2, 2,5 basamakta 3 |

Harabe giriş ekranındaki "Vücudun burada ne yapar?" bölümü bu tabloyu oyuncuya gösterir.

## Bekleme ritmi

Karar: **başlat, bırak, bildirimle dön.** Çalışma başlayınca ekran "Arka plana al" ile kapanır; üst şeritte
kalan süre görünür. Bu arada Defter, Vücut, Çanta ve Harita'ya bakılabilir; bir şey yapmak (yola çıkmak,
savaşmak, uyumak, yemek) çalışmanın bitmesini bekler. Uygulama kapalıyken de süre işler, bitince bildirim gelir.
Odak turları isteğe bağlı bir ikramdır: en çok ×1,5.

## Ölçer işi (prototip)

Annenin büyüsü "dua değil hesap": `src/engine/olcer.ts`. Küçük bir ısı ağında her hamle bir birim ısıyı
yolla bağlı komşuya taşır; **toplam ısı hiç değişmez**. Bazı yerlerin ısısı ölçülmeden görünmez; ölçmeden
boş bir yerden taşımaya kalkan hamlesini boşa harcar. "Soğuk çeken taş" her iki hamlede bir en sıcak
komşusundan ısı alır: ısı kaybolmaz, bir yere toplanır (Soğuk Ocak'ın küçük bir habercisi).

- Yer: köy meydanı, annenin defterinden ilk sayfa öğrenilince ("Annemin işi" tanıtımı).
- Üç iş: Donmuş pınar (5 hamle), Ağılın gecesi (6), Soğuk çeken taş (9). Her biri temel karakterle tam
  bütçede çözülür, bir eksikle çözülmez (testte çözücüyle kanıtlı).
- Karakter: odak her 20 puanda +1 hamle, analiz her 15 puanda +1 ölçüm.
- Kazanç: analiz, odak, mana, ateş; ilk çözümde Taşpınar'da güven +1.

Sonraki adım (karar bekliyor): bu kural savaşa ve Soğuk Ocak bölümüne taşınacak mı, mevcut büyü kartlarının yerine mi geçecek?

## Çevre bağları (ısı yönü; kural `engine/bag.ts`)
- Çizginin yönü ısının yönüdür. Buz büyüsü: benden kaynağa (kaynak tutuşur). Diğer bütün büyüler: kaynaktan bana (canlı kaynak donar ya da kurur).
- Zincirin ucu bedeli öder: canlı (ağaç, ot) zarar görür ve "iz" bırakır; büyük (su, kaya, kar, çamur) bedeli yutar, kapasitesi biter; yanıcı (yağ, barut) ısı gelince tutuşur; düşman (3. bağ) yanar ya da yavaşlar.
- Bağ düğmesi yok (akif): önce büyü seçilir/çizilir, sonra istersen iki şeye sırayla dokunursun: ilk dokunduğun seçilir, ikincisine bağ kurulur, aynı şeye yeniden dokunmak seçimi kaldırır, boşa dokunmak sıradan atıştır (`bagDokun`). Sürükleme denendi, zor bulundu. Senden başlayan bağ yalnız buzda; düşmana dokunmak hep atış. Harabede büyü seçimi olmadığı için suya/fıçıya dokunarak başlanır, seçiliyken zaman durur. "Bağı çöz" (altıgen, barikat, nöbette Vazgeç'in yerinde) kurulan bağları kaldırır; vazgeçince ve her bağlı büyüden sonra bağlar çözülür. Mana yetmese de büyü seçilir; bağ kurarsan çevreden çeker.
- Güç görünür: bağlı atışta ısı zincirden akar, "×2" yazar (`ui/bag-ciz.ts` `cekisCiz`); atılan top iri ve parlak uçar (`spell-paint.ts` `guclu`).
- Bağlı büyü mana harcamaz, gücü ×2 (`CEVRE_GUC`). Bağ sayısı hikâyeyle açılır: `kivilcim` 1, `mektup` 2, `e_kendi` 3 ve düşmana bağ.
- Dört sahne aynı kuralı kullanır (`hexBagKur`, `siegeBagKur`, `nobetBagKur`, `scavBagKur`); çizim `ui/bag-ciz.ts`. Gerçek zamanlı sahnelerde bağ kurarken zaman durur.
- Eski VER/TUT/BAĞLA/EĞER/DÖN işlemleri kaldırıldı; "Borç" oyuncuya "İz" diye görünür.

## Dondurma kuralı (kaldırıldı)

Yeni mod eklenmez kuralı iki bilinçli istisnayla kaldırıldı: kervan ticareti (finans ve adamlar) ve büyü sentezi.
Tasarım: `docs/finans-ve-buyu.md`. Kalıcı güçlenme ya da kart sistemi yine eklenmez; güç karakterden ve bilgisinden gelir.

## Tutarlılık: aynı büyü her savaş sahnesinde aynı çalışır ve aynı görünür

Dört savaş sahnesi var: altıgen savaş, barikat (gece savunması), sonsuz nöbet, harabe. Bir büyü ya da mekanik birine
eklendiyse dördünde de aynı kuralla çalışır. Kurallar tek yerde durur, sahneler yalnız onu okur:

| Kural | Nerede | İçeriği |
|---|---|---|
| Nasıl uygulanır | `engine/siege.ts` `spellAim` | duvar yere çizilir; top, fırlatma ve zincir kahramandan ileri atılır; gerisi hedefe dokunarak |
| Şimşek | `engine/spellfx.ts` `boltStyle` | **zincir** kahramanın elinden çıkar, hedeften hedefe atlar; **yıldırım** üstten aşağı düşer; duvar biçimi şerit olarak kalır |
| Ateş | `ui/fire-fx.ts` | alev çizimi ortak; yanma: tutuşur, birkaç saniye belirli hasar yer |
| Atılan top | motor `engine/spellfx.ts` `ucusSn`, `ucar`; çizim `ui/spell-paint.ts` `ucusEkle` (altıgen savaşta `battle-render` `animProjectile`) | ok gibi düz değil, top gibi kavis çizer, yerde gölgesi gider. **Vuruş da top inince olur:** barikat ve nöbette motor topu havada tutar (`inis` kuyruğu), düşmanlar ancak top yere inince vurulur ve ölür; çizim motorun verdiği süreyi kullanır (harabe yandan görünüşte, kendi uçuşu var) |
| Kazık barikat | `engine/siege.ts` `placeBarricade`, `engine/nobet.ts` `placeBarLine`; çizim `ui/kazik-ciz.ts` | sürükleyerek çizilir (yön ve boy çizgiden, nöbette 5-20 birim); iki kütük, düşmana eğik sivri kazıklar; hasar aldıkça kazık eksilir. Kısa dokunuş kurulu olanı kaldırır |
| Madde türü | `engine/spellfx.ts` `fxKind`, `ui/spell-paint.ts` | su iter, rüzgâr savurur, kaya sersemletir, perde bulut; çizim ve renk ortak |
| Avuçta zaman | her sahnede | büyü hazırken zaman durur; Vazgeç |
| Nişan önizlemesi | her sahnede | atılan büyüde ok ve düşeceği yer; duvarda çizgi |
| Kadim büyüler | `content/spells.ts` `KADIM_KIND` (nöbet, harabe), `engine/magic.ts` `SPELL_FX` (altıgen, barikat) | sarmaşık, karga, kılıç yerinde belirir; ahitlerin yeni yedi büyüsü var olan türü kullanır (su, rüzgâr, şimşek, ateş, buz) ve o türün kuralıyla atılır ya da düşer. Ahdi tamamlanan büyü 1,25 kat güçlü (`engine/ahit.ts`), görünüşü `ui/spell-paint.ts` `AHIT_TAMAM` |
| Yavrular (10. Ahd) | `engine/onuncu.ts` `yavruPlan` | gelen her yavrunun parçası var olan türle vurur (ateş, buz, kaya, şimşek; birleşimde çamur, su, rüzgâr, perde). Altıgen `magic.ts` `yavruHex`, barikat `siege.ts` `cast` (`SPELL_FX.yv_*`), nöbet `nobet.ts` `useSpell` (geçici parça büyüsü), harabe `scavenge.ts` `castWith` (art arda atış). Fırtınanın **toplaması** (su, `push: -1`) altıgen, barikat ve nöbette var; harabe tek boyutlu olduğundan orada yalnız ıslatır |
| Yükselme (kaya sütunu) | `engine/onuncu.ts` `YUKSEL` | toprak yavrusu gelince kahraman yükselir: altıgende 2 tur (menzil +1 altıgen, isabet +15, bitişik düşman vuramaz), barikat ve harabede 6 sn (yakın vuruş değmez), nöbette 6 sn kule yayı menzili ×1,3 |
| Ses | `engine/ses.ts` `BUYU_SESI`, çalan `ui/feel.ts` `buyuSesi`, `atisSesi` | her büyü türünün kendi kaydı vardır ve vuruş anında çalar (atılan top inince, yerinde büyü belirince, şimşek düşünce); atılan büyü havalanırken ayrıca savrulma sesi gelir; ateş topu havada kendi sesiyle uğuldar (uçuş süresine göre kısa ya da uzun, `atisKaydi`). Bir olayın birden çok kaydı varsa (`alt`: ateş, buz) her seferinde biri rastgele çalar. Yay ve ok `sfx("ok")`, ısırık `sfx("bite")`. Sahne büyü sesini kendisi seçmez |
| Zorluk (mevsim) | `engine/zorluk.ts` `zorluk`, `dusmanSayisi`, `yenilgiCan` | Yaz, Bahar, Güz (eski oyun, çarpanlar 1), Kış. Düşman canı `zorlukOlcek × can` (dört sahnede `zk`), oyuncuya ve yanındakine gelen hasar `× hasar`, gerçek zamanlı sahnelerde gelen sayı `dusmanSayisi` (barikat dalgaları, nöbet dalgası, harabe baskını), yenilince kalkılan can `yenilgiCan`; harabede ölünce çantanın elde kalan kısmı `cantaKalir`. Açlık ve yorgunluk `yemek.ts` `aciktir`/`yor`, mini oyun payı `timing.ts` `skillEase`. Yeni sahne eklerken bu dördünü oku |
| Düşük can, yön | `engine/ses.ts` `kalpDurumu`, `ekranYon`; çalan `ui/feel.ts` `kalp` | can %30'un altına inince kalp atar (70 → 130 vuruş/dk), efekt ve ortam boğuklaşır (müzik değil); her sahne karesinde `kalp(can/en çok)`, kapanışta `kalp(null)` der (altıgen savaşta 0,4 sn'de bir). Büyü vuruşu, yakın dövüş ve ısırık ekrandaki yerine göre sağdan ya da soldan duyulur (en çok ±0,6) |

| Kadim yardım (ahdin son savaşı) | `engine/kadim-yardim.ts` `kadimDusuk`, `kadimEtki`, `TAKVIYE`; altıgen `combat.ts takviyeGelsin`/`kadimSaldirsin`, barikat `siege.ts kadimGelsin`; veri `content/ahitler.ts` `AHIT_YARDIM` | ilk takım (barikatta son dalga) bitince iki karşı kenardan üçer kişilik iki takım gelir (`gelis` olayı / `takviye` fx); bir tur (6 sn) sonra ya da can %40'ın altına inince karşı taraf önce A takımına, sonraki turda (2,5 sn) B takımına saldırır, vurulanlar kaçar ve dönmez. Ahdin büyüsünün etkisi: kör (karga), bağ (sarmaşık), sersem (su, kılıç, sürü, dağ), yavaş (ninni), 9 hasar (yıldırım, alev, dağ). Altıgende tur; barikatta vurulan zaten kaçtığı için kısa bir sarsıntı. Çizim oyuncunun atışıyla aynı (gök yıldırımı, zincir, yerinde boya ya da yukarıdan düşen atış). Görev savaşı yalnız altıgen, barikat ya da gizlenme (altıgene düşer) olabildiğinden nöbet ve harabede karşılığı yok |
Yeni büyü ya da mekanik eklerken: önce bu tabloya bak, dört sahneyi de tara, ortak yere koy, her sahne için test yaz.
Tek sahnede yapılan bir şey tutarsızlıktır; sonradan düzeltmek eklemekten pahalıdır.

## Özelliklerin ne işe yaradığı

Her özelliğin tek cümlelik açıklaması `src/content/attr-use.ts` içinde; çalışma ekranında ("Ne kadar çalışacaksın?"
penceresinde açık, çalışma listesinde "Ne işe yarar?" altında) ve Vücut sayfasında görünür. Sıradaki açılış
(`5'de: Ateş topu büyüsünü yapabilirsin`) mevcut eşik verisinden (`engine/thresholds.ts` `nextThreshold`) gelir; keşfedilmemiş
sentez büyüleri açık edilmez.

Yalnızca kodda gerçekten işleyen etkiler yazılır. Önceden etkisiz olan üç özellik bağlandı: **Görgü** olumlu itibar/güven
kazancını artırır (`state.ts addRep`, en çok %25); **Aldatma** gizlenmede kuşkunun dolma hızını düşürür (`stealth.ts
stealthSkill`); **İz sürme** yolculukta pusu/sürpriz ihtimalini azaltır (`journey.ts`, en çok %25). Hitabet ve İnsan okuma
pazarda satış fiyatını artırır. Bir özelliğe etki verirken ya da çıkarırken `attr-use.ts`'i güncelle
(`tests/synthesis.test.ts` her özelliğin açıklamasının olduğunu denetler).

## Birebir dövüşte isabet ve hedef noktaları
- **İsabet ihtimali** özellik farkından gelir (kurdun isabeti − senin kaçınman, `engine/combat.ts`); **mini oyun skoru** bunu orantılı değiştirir: kaçınmada skor (0–1) × `DODGE_MINI_ISABET` (30) puan düşer, saldırıda skor × `ATTACK_MINI_ISABET` (25) puan artar (`engine/timing.ts`). Zayıf noktadan geçen kesik +35 (`ZAYIF_NOKTA_ISABET`). **Seri koruması** (`seriKesin`, `seriSayac`): "Açığı buldun" / "Tam kaçış" (skor ≥ 0,95) üst üste iki kez zar yüzünden boşa gittiyse üçüncüsü zarsız tutar; kılıç, ok ve kaçış aynı kural. Iskada isabet yüzdesi günlüğe yazılır. Her zorlukta aynı; zorluk hasar, can ve doğru an aralığını değiştirir (0.1.255, oyuncu isteği: "açığı buldum ama hep ıska").
- **Hedef noktaları** taban değerde %25 büyük (`HEDEF_PAY`); refleksle gelen büyüme (`skillEase`) üstüne biner. Kaçınma penceresi, yönlü kaçış toleransı ve saldırı açığı halkası aynı çarpanı kullanır.

## Eksik Rün sistemleri (Faz 2–9)
- **Büyü kaynağı** (`engine/kaynak.ts`): kendi manan (borçsuz) ya da çevre (%25 güçlü, atış başına borç). TUT: %20 güçlü, borç ×1,5. VER: gücü %10 kısar, borcun yarısını öder. Dört sahne aynı fonksiyonu okur.
- **Denge borcu** (`engine/borc.ts`): kademe 3/8/15; harabe baskınına +1 düşman/kademe, kademe 2'de kurtlu sahnelerde +1 kurt (`borcKurtVar`); uyku 0,5, temiz savunma 2 öder.
- **Dövme** (`engine/tattoo.ts`): yer G4→1, G12→3, G22→6, final→8; Lonca kalıbı +3 güç ama günde 0,7 borç, G17–19'da silinemez; kendi rünün yavaş artar, borçsuz.
- **Eğri** (`engine/curve.ts`): 32 görev (`GOREVLER`), `zorlukOlcek` (düşman canı), `gucCarpan` (can ve hasar), G23+ eski yerler ×0,7, mikro güç (G20–22), DÖN `e_kendi` ile açılır.
- **Bölüm 5** (`content/story.ts` b5): e_kayit … e_sonra; **kenar notları** (`content/notlar.ts`).
- **BAĞLA / EĞER** (`engine/kaynak.ts`, yalnız çevre kaynağıyla): BAĞLA alanı ×1,3 ve borcu ×1,2; EĞER hedef ıslak/yanıksa ×1,7, değilse ×0,85. Dört sahne `egerMul` ve `alanCarpan` okur.
- **Yem** (harabe): peynir (en çok 2) bırakılır; yakındaki kurtlar 5 sn oyalanır (boss ve insanlar değil).
- **Sahne seçimi**: `Beat { t: "sec" }`; Bölüm 5 finalinde üç iddia (Sungur'u kanıtla çürütme) ve ocağı kapat / dengeyi kur seçimi.

## Faz 10: dünyayı okuma ve kelime çözücü
- **Rün işaretleri** (`content/okuma.ts`, `engine/okuma.ts`): yayla, meydan, dere, koru ve demirhanede birer işaret var. Maddelerini biliyorsan yerde "İşareti oku" çıkar; okuyunca kısa bir sahne oynar, Defter → Büyüler'de "Okuduğum işaretler" altında işaretin gösterdiği dizi görünür. Dizi ipucudur ve deneyin bedelini düşürür (aşağıda "Deney bedeli").
- **Deney bedeli** (`engine/synthesis.ts` `deneyBedeli`, `deneyKazanc`, `cizimDeneyi`): doğru dizi büyüyü tek seferde açmaz. Her büyünün bir kavrayış bedeli var (60 + madde başına 30 + top dışı biçim 15); her deneme (10 mana, 20 dk) analiz ve odağa göre 15–45 öder, yarım kalan `s.deney`'de birikir. O büyünün rün işareti okunduysa bedel ×0,35, annenin sayfası eldeyse ×0,6. Savaşta bilinmeyen diziyi çizmek de aynı kuralla bir denemedir (dört sahnede): bedel dolmadan büyü tutmaz.
- **Kelime çözücü** (`engine/cevirmen.ts`): Deney'deki yazı kutusuna "çevreden ateş topu bağla" gibi bir cümle yazılır; çözücü madde ve biçimi seçer, çevre/TUT/BAĞLA/VER/EĞER kelimelerini işler (çevre kaynağı açıksa). Etkiyi `runes.ts` `derle()` hesaplar; çözücü yalnız öneri üretir. Tamamen çevrimdışı; AI çevirmeni yapılmadı.

## DÖN ve final seçimleri
- **DÖN** (`engine/don.ts`, `engine/kaynak.ts`): e_kendi sonrası, çevre kaynağıyla Büyüler sayfasında seçilir. İki VER ile borç sıfırsa (dengeli) güç ×1,5 ve alan %25 büyür; VER yetmezse borç ×2. Dört sahne `kaynakGuc`, `castBorc` ve `alanCarpan` üzerinden aynı kuralı okur. İlk dengeli atış `don_ilk` bayrağını yazar: eğri güç endeksine +6 (G22) ve kendi rün dövmesinin tavanı ×1,5 (G23).
- **Final**: üç seçenek: ertele, borcu kendi hesabıma yaz, borcu herkese yay. Üçüncüsü `don_ilk` ve `ikna_tamam` bayraklarını ister, yoksa kapalı görünür ve nedeni yazar (`GEREK_NOT`). Ana cümle yalnız açılışta ve finalde annenin sesiyle duyulur.
- **Kanıt ve ikna** (`engine/final.ts`): Sungur'un üç iddiasına doğru kanıt (`kanit_N_dogru`) ve Ayazkale sofrasından alınan mektup (`sofra_mektup`) ikna puanıdır. 2 ve üstü `ikna_tamam` yazar (`engine/secim.ts` `finalSecimIsle`): kalabalık inanır, muhafızlar kılıç bırakır, Sungur yargılanır; yoksa kalabalık Sungur'un yanında susar, Sungur kaçırılır.
- **Sonrası** (`engine/final.ts`, kurallar finalden önce hiçbir şeyi değiştirmez): ertele borç erimesini yarıya indirir; kendi hesabın fazladan kurdu bir kademe geciktirir (`kurtKademe`); yay büyünün yazdığı borcu yarıya indirir. Kayıt kanıtı pazarda alışı %10 ucuzlatır (Lonca üyeliğiyle üst üste binmez); kayıtsız yay %15 pahalılaştırır. Rün kanıtı borç erimesine +yarım ekler; sayfa kanıtı Kül Ana dostluğunu +2 yapar. "Sonrası" sahnesinden sonra kenar notu (`finalOzet`) bunları düz yazar.
- **Büyük seçimler geri döner**: sahnelerde `{ t: "eger", bayrak, beats, yoksa }` koşullu satırdır. Bölüm 3 (sofra, aşağı köy, defterin sesi), Gece Kedileri, Sarnıç Okulu ve Taşpınar konuşması finalde (`e_final`) ve sonrasında (`SONRA_IZ`) birer satırla geri döner; `tests/final.test.ts` her seçimin bir yerde geri döndüğünü denetler. Seçimli sahneler kilometre taşına bağlıdır; iş sahneleri de aynı `sahneOpts` ile oynar, seçim her yerde kaydedilir.

## Kurallar yavaş açılır
`engine/kaynak.ts` `KURAL_ACILIS`: VER (Annenin mektubu), TUT ve kelime çözücü (Su), BAĞLA (Annem), EĞER (O gece), DÖN (Kendi rünün). Kilitliyken kural dört sahnede de etkisizdir ve Büyüler sayfasında düğmesi görünmez; sayfada "yeni kural açılacak" notu çıkar. Açılışlar kilometre taşı metinlerinde söylenir.

## Ekonomi (iyi oynayan daha çok kazanır)

Kural: para oyuncunun becerisiyle ve emeğiyle gelsin; oturup beklemek oynamaktan az getirsin. Test `tests/ekonomi.test.ts`.

- **Savaşın temizliği** (`encounter.ts` `BASARI`, `basariPayi`): görev savaşında giden can / en yüksek can ≤ %15 "Temiz iş" ×1,4; ≤ %40 "İyi iş" ×1,15; ≤ %75 ×1; fazlası "Ucu ucuna" ×0,7 (ödülün en az 1 bakırı kalır). Küçük ödüllerde fark en az 5 bakır üstünden hesaplanır. Altıgen savaş, barikat ve gizlenme aynı kuralı kullanır; harabe baskınındaki "Temiz savunma" aynı eşiklerdedir.
- **Temiz baskın** (`haydut.ts` `kampBosalt`): haydut yatağının kesesi de aynı kuralla ölçeklenir (baskında giden can / en yüksek can). Geç bölümlerin para kaynağı olduğu için beceri ödülü oraya da taşınır.
- **Temiz dalga** (`nobet.ts`): nöbette her beş dalgalık kese, o beş dalgada kulenin aldığı yara / kulenin en yüksek canı ile aynı eşiklerde ölçeklenir. Uzun dayanan zaten çok kazanır; temiz dayanan daha da çok.
- **Ortaklıklar** (`finance.ts`): beklenen getiri yaklaşık yarıya indi; getiri ortakla dostluğa göre ×0,6–1,4 (`ortakCarpan`). Pencerede günlük getiri ve pusu/kötü geceyi hesaba katan "Beklenen" görünür. Dostluk 5'te dördünün en çok parayla toplamı günde ~11 bakır.
- **Kervan planı** (`trade.ts` `beklenenKar`): "Pususuz kâr" yanında pusuyu ve korumaların gücünü hesaba katan "Beklenen" kâr. Taşpınar → Karaçam tek araba deri: korumasız ~−2, iki muhafızla ~+12. Kâr etmeyecek seferde uyarı çıkar.
- **Ayazkale kapı önü tezgâhı** (`gear.ts`, Bölüm 3): Kürk kalpak (koruma 3, 34 bakır) ve Kar çizmesi (koruma 3, 42 bakır), ayrıca azık. Önceden Bölüm 3'te para harcanacak tezgâh yoktu.
- **Usta işi** (`usta.ts`): Kemal'in demirhanesinde silah dört kademe yeniden dövülür (60/120/200/300 bakır, her biri kalıcı +%5 hasar, Karaçam, Kar geçidi, Ardıç ve Defterin planından sonra açılır). Silah çarpanına (`gear.ts` `honeMul`) girer, dört sahne aynı.

### Bütün oyunun para akışı (`tools/para-akisi.ts`, `tests/para-akisi.test.ts`)
Oyun baştan sona bir bütçe olarak oynanır: görev ödülleri gerçek `completeQuest` ile (savaşın temizliği dahil), harabe ve nöbet gelirleri botlarla gerçekten oynanarak (`tools/harabe-bot.ts`, `tools/nobet-bot.ts`), haydut kesesi, kervan (`planCaravan`) ve ortaklık (`ortakBeklenen`) motorun kendi kurallarıyla. Harcama: bölümün istek listesi (kuşam, usta işi, belge, ev, hayvan, araba); liste bitince artan para Zengin sofraya gider. Üç oyuncu tipi: zayıf, orta, iyi (`PROFIL`).
- Tablo: `npx vite-node tools/ekonomi.ts` (`--beceri orta`, `--json x.json`).
- Varsayımlar: bölümde geçen gün (30 / 16 / 14 / 28), günde bir para işi, günde bir ekmek ve beceriye göre sargı. Gerçek oyuncu verisi gelince `BOLUMLER` güncellenir.
- Bantlar: hiçbir bölümde zorunlu belge için ek gün beklenmez ve parasız gün ≤ 3 (meteliksiz değil); Bölüm 2'den sonra her oyuncunun alamadığı bir şey kalır, orta oyuncu bütün isteklerin %30–80'ini alır (zırh mı usta mı); bölüm sonundaki para bir sonraki bölümün isteklerinin yarısını ve biriktirilen sıradaki isteği geçmez (parayla yüzülmez); iyi oynayan her bölümde zayıftan en az 1,5 kat kazanır ve savaşın temizliği her bölümde işler; ortaklık geliri oynayarak kazanılanın yarısından az.
- Ölçüm (temiz baskın, temiz dalga ve Ayazkale tezgâhıyla): bölüm gelirleri zayıf 223 / 214 / 128 / 531, orta 426 / 297 / 247 / 795, iyi 580 / 376 / 467 / 1243 bakır. Bölüm 1'de para harabeden, Bölüm 2–4'te nöbetten gelir; görev parası her bölümde gelirin %10–30'u.
- Bilinen boşluk: Ayazkale'den yalnız Karaçam'a kürk (6 muhafızla), Ardıç'tan hiçbir yöne kârlı kervan yolu yok; geç oyunda ticaret zayıf.

## Görev içi küçük oyunlar (alakalı oyun)
Kural ve puan `engine/minioyun.ts` (DOM yok), çizim `ui/minigame.ts`. Görev oyunu `tema` taşıyabilir (`dal`, `buz`, `yont`, `otlar`, `keci`, `kurt`, `insan`, `yavru`, `cuval`, `terazi`, `araba`); tema yalnız söz ve ipucunu değiştirir, kural aynı.
- **Kütük yarma (derinleşti):** 7 kütük, lif yönü, budak (budağa vuran puan kaybeder), kenara vurma cezası, kısa vuruş cezası; büyük kütük iki vuruş ister; yol gösterici çizgi yalnız ilk iki kütükte; zaman çubuğu. Yeni eşlemelerde kullanılmaz.
- **İz sürme (`iz`):** çatallarda doğru izi seç (keçi, kurt, insan, karaca, köpek birbirine benzer, `IZ_BENZER`). Keçi kaçtı, kurt izi, okçunun izi, toprak izi.
- **Yaklaşma (`yaklas`):** ürkek hayvana sessizce yaklaş, bakınca dur (`YAKLAS`). Köpek yavrusu.
- **Denge (`denge`):** iğneyi bölgede tut, parmak kaymanın tersine (`DENGE`). Un çuvalı, terazi, arabalar.
- Eşlemeler: fırın odunu dal toplama, değirmen oluğu buz kırma, hazırlık kazık yontma, otlar ayıklama.

## Yolun yaptırımları (`engine/yol.ts`)
Yolda verilen kararlar iz bırakır (`s.yol`):
- **Kaybedilen yol savaşı:** eşyalardan biri düşer, yara kalır (azami can ×0.8, uyuyunca geçer), +60 dk (`KAYIP`). "Sıyrıldın" sonu hariç.
- **Islanma:** sağanakta devam edersen ilk uykuda enerji −15, soğuk geceyse ayaz (`ISLAK`).
- **Köye varış:** emaneti teslim eden güven +1 / onur +0.5; bakırı alanın %50 ihtimalle 6 gün içinde güveni −0.5; yaşlıya yardım eden ekmek ve tanınırlık alır. "Yolun hatırası" penceresi gösterir.
- **Geri kaçılan kurt:** aynı yolda 3 sefer kalır, karşılaşma ağırlığı 4 (`KURT_KALIR`, `KURT_AGIRLIK`).
- Seçimden önce risk yazılır (`secimRiski`, ör. "%35 geri kaçış").

## Gerçekçi kurt (dört sahne)
Hedef: sopayla isabet ~%40–50, kurt yapışınca ~%70–80; kurt canı yarıya inince kaçabilir ama oraya kanlar içinde varılır. Küçük oyunlar sonucu biraz değiştirir, belirleyici değildir.
- **Kurt isabeti** 72 (kar kurdu 76, Akyele 68): kaçınma ~5 ile ~%67, yanında ikinci kurt +8, arkadan dalma +12 (tavan %92).
- **Kanama** (`curve.ts` `KANAMA`): her ısırık 2 kanama biriktirir (en çok 6); altıgen savaşta her tur, barikatta her 3 sn 1 can. Zırh kanamayı keser (`kanamaPayi`: her 3 koruma bir pay; deri takım ~0, zincir 0).
- **Zırh** ısırığı en çok yarıya indirir (`zirhliIsirik`, `ZIRH_TABAN` 0,5): kurt kol ve bacağa saldırır. İnsan düşmanda eski kural (düz çıkarma).
- **Arkadan dalma** (`ARKADAN`, `arkadanMi`): iki kurt oyuncunun iki ayrı yanındaysa (yan yana değiller) ısıran kurdun isabeti +12, hasarı ×1,3. Ağaca, kayaya ya da dereye yaslanan oyuncuya dalınamaz (`yaslandi`). Barikatta yok: kazıklar arkanı korur.
- **Kaçış** (`KACIS`): kurt %40 canda, sürü bozulunca ya da ateşten ürkünce %50 canda kaçar; kaçan kurt sürü dövüşürken 2 tur sonra bir kez döner ve bu kez kaçmaz (`DONUS_TUR`).
- **Küçük oyunların payı** (`timing.ts`): kaçış oyunu isabeti en çok 30 puan düşürür, hasarı ×0,6'ya indirir; kesik oyunu isabeti en çok 25 puan artırır, hasarı ×1,15; seri koruması üçüncü kusursuz hamleyi kesinleştirir. Kusursuz kesik (≥ 0,95) kurdu sindirir: %10 erken kaçar (`KACIS.kesik`). Zayıf noktadan geçen kesik ya da burna nişan bir tur sersemletir.
- Barikatta ısırık aralığı 1,8 sn (`KURT_ISIRIK`).
- Ölçüm (Fırının kapısı, gece, 2 kurt, meşale atılmış, 300 savaş; kazanma / kazanınca kalan can): değnek oyunsuz %14 / %28, orta %27 / %37, iyi %54 / %42; bıçak orta %49; balta orta %65; dedenin kılıcı orta %75; bıçak + kalkan orta %70; değnek + deri takım orta %66; kılıç + zincir zırh orta %94.

## Yer düzeni: köşeler (0.1.259)
Bir yerdeki işler alt alta dizilmez (oyuncu isteği). `engine/yer-duzeni.ts` `yerDuzeni` işleri ikiye ayırır:
- **Ana liste:** o yerdeki görevler, teslimler, arama, mola, kamp, harabe, av, nöbet, baskın, ölçer, annenin sayfaları; konaklanacak yer yoksa "Dinlen ya da kamp kur".
- **Köşeler** (`content/yer-kose.ts`): Konaklama (ev kur, konakla, belge), Ocak (pişir, tarif, zengin sofra), Pazar (pazar, at, yavru, kervan, ortaklık), İlan tahtası (adam tut), Örs (usta işi), İşaretler (rün oku), Çalışma (dersler, başka çalışmalar).
Köşenin sahibi o yerde duran kişiyse (Muhtar Esme, Hancı Yaren, Muhtar Gülbahar, Fırıncı Fadime, Aşçı Gülizar, Demirci Kemal, Tüccar Selim) köşe konuşma olarak açılır: resmi, sözü, seçenekleri. Sahibi yoksa nesne olarak açılır; ilan tahtasında işler iğnelenmiş kâğıtlardır. Köşeler haritada pinin üstünde yay çizen işaretlerdir; dokununca aynı köşe açılır. Bütün bölgeler aynı kural (test: `tests/yer-duzeni.test.ts`, her yerde hiçbir iş kaybolmaz).
Köşe sahibinin sözü saate ve hikâyeye göre değişir (`kisiSozu`, sözler `content/yer-kose.ts` `KISI_SOZLER`): hikâyede bekleyen bir dert (`once`, ör. Fadime'nin soğuk fırını) varsa o söylenir; yoksa en yeni hikâye sözü (`sonra`), evle ilgili söz (`ev`) ve günün dilimine uyan söz (sabah/öğle/akşam/gece) arasında güne ve dilime göre döner.
