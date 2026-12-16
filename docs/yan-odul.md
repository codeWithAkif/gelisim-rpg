# Yan oyun ödülleri

Başlık ekranındaki yan oyunlar (Sonsuz gece, Kart düellosu, Kervan kaçışı, Derin harabe) ana kaydı oyun içinde değiştirmez; bitince ana oyuna **az** bir şey getirir. Kural `src/engine/yan-odul.ts`, ekran parçaları `src/ui/yan-odul-view.ts`, testler `tests/yan-odul.test.ts`. Mangala kendi içinde ödüllüdür (bahis, beceri), bu sisteme girmez.

- **Küçük ödül** (`odulVer`): bakır keseye, eşya çantaya. Miktarlar bilinçli küçük:
  - Sonsuz gece: şafağına varılan her gece 2–3 bakır, ara ara 2 ok ya da sargı bezi (`GECE_ODUL`).
  - Kart düellosu: galibiyet başına seviyenin dörtte biri kadar bakır (1–8, `kartOdulu`).
  - Kervan kaçışı: varınca 2–6 bakır (`kacisOdulu`).
  - Derin harabe: sağ çıkınca derinlik kadar bakır (en çok 8) ve çantanın en değerli eşyasından bir tane (`derinOdulu`). Çantanın geri kalanı yalnız puana yazılır.
- **Günlük sınır** (`GUNLUK`, `basariSay`): oyun günü başına gece 1 (o günün en çok gecesini aşan geceler), kart 5 galibiyet, kervan 3 varış, derin 2 çıkış. Fazlası oynanır, ödül getirmez; ekranda "Bugünlük … ödülü bitti" yazar.
- **Emanet sandığı** (`s.emanet`, `emanetKoy`, `emanetAl`): çantaya sığmayan ödül kaybolmaz, sandıkta bekler. Ana oyunda Çanta sayfasının altında "Emanet sandığı": her eşyanın yanında **Al**; sığdığı kadar çantaya girer, kalanı bekler.
- **Büyük ödül hakkı** (`s.buyukBekleyen`):
  - Kervan: her 5 sayılan varışta bir (`BUYUK_HER`, `buyugeKalan`). Kart düellosu bu sayacı kullanmaz; kendi seviye ödülleri var (aşağıda).
  - Sonsuz gece: 5., 10., 15. … gecenin sabahını görmek; Derin harabe: 5., 10., 15. … derinliği geçmek. Her eşik ömür boyu bir kez (`esikOdulu`, `gece.buyukGece`, `derin.buyukDerin`).
- **Büyük ödül seçimi** (`buyukSecenekler`, `buyukAl`): oyuncunun durumuna göre en çok üç seçenek, biri alınır:
  - **Silah:** elindekinden (kuşanılmış, çanta, emanet) güçlü en zayıf yakın dövüş silahı (`ODUL_SILAH`: hançer → el yapımı bıçak → mızrak → odun baltası → bekçibaşı kılıcı). Hikâye silahları ödül olmaz.
  - **Yay:** yayın yoksa av yayı ve 15 ok; varsa 15 ok.
  - **Büyü:** bilinen büyülerden bir üst seviyeye en yakın olanı bir seviye atlar (`buyuPuan` eşiğe çekilir). Sv4 "gizli dördüncü seviye"dir; yeteneği seçenekte yazar.
  - Hiçbiri yoksa 25 bakır ve yara merhemi.
  Seçim yan oyunun sonuç ekranında ya da ana oyunda emanet sandığında yapılır; hak bekler.

## Dünyadaki yerleri ve İlan panosu
Yan oyunlar başlık ekranından başka dünyada da oynanır (`engine/ilan.ts` `OYUN_YERLERI`, yerin "buradasın" kartında "Oyna"):
- Sonsuz gece: Hasan'ın yaylası (kurtlar işi bitince).
- Kart düellosu: Karaçam Kervan hanı.
- Derin harabe: Karaçam Eski sarnıç.
- Kervan kaçışı: Kar geçidi. Ayrıca kervan eşliğinde pusuda "Atları kamçıla, geçide kaç" seçilirse kaçış oynanır: varırsan yük sarsıntıda az dökülür, yakalanırsan haydutlar çoğunu alır (`engine/kervan-eslik.ts` `eslikPusuSonuc`).
- Mangala: yerlerin masaları (`masaRakipleri`).

İlan panosu Taşpınar meydanında ve Karaçam çarşısında, İlan tahtası köşesinde durur. Her gün her panoda en çok iki ilan çıkar (oyunun yeri açıksa). İlanı panoda üstlenirsin; oyunun yerinde hedefi tutturunca (gece sayısı, rakip sırası, derinlik, seviye) ilanın bakırı ve bölgede güven gelir. Bu, oyunun günlük ödül sınırından bağımsızdır. Bitirmediğin ilan ertesi gün de durur.

## Seçimli işler
Ana hikâye işleri ve ana sayfaların beklediği işler kendiliğinden gelir. Yan işler, yan hikâyeler, ahitler ve günlük istekler veren kişide "İş teklifi" olarak bekler; üstlenmezsen kişinin yanına dönünce yine alırsın (`engine/quests.ts` `secimli`).

## Kart düellosunun seviye ödülleri
30 seviye (7 rakip ailesi; aile içinde ileri seviyede kahraman +2 can her adımda, dostlar 2. adımdan +1 can, 4. adımda +1 saldırı). Her 3. seviye (3, 6, … 30) bir ödül seviyesidir ve kendi üç ödülünü sunar (`KART_ODULLERI`, `kartOdulleri`); ok ve merhem dışında hiçbir eşya iki seviyede çıkmaz:
  - 3: hançer, deri eldiven, 3 sargı bezi · 6: deri başlık, kurt dişi kolye, 20 ok · 9: av mızrağı, deri tozluk, büyü
  - 12: ağaç kalkan, bakır yüzük, 3 yara merhemi · 15: odun baltası, demir eldiven, yol çadırı · 18: kürk kalpak, gümüş küpe, büyü
  - 21: demir miğfer, 5 pastırma, 30 ok ve 2 merhem · 24: çobanın çizmesi, büyü, 40 bakır · 27: bekçibaşının kılıcı, 5 merhem, 60 bakır · 30: kar çizmesi, büyü, 100 bakır
  - "Büyü": o an bir üst seviyeye en yakın büyün bir seviye atlar; atlanacak büyün yoksa 10 + seviye bakır.
Seviyeyi her yenişte alınmamış ödüllerden biri seçilir (`kartOdulAl`, `kart.odul`, `kart.bekleyen`); üçü de alınınca seviye yalnız bakır getirir. Ödül hakkı günlük sınıra bağlı değildir. Bir seviyeyi bir kez yendikten sonra her tekrar girişte rakip tek bir avantajla başlar: +3 can (`rakipAvantaj`; yenişlerle büyümez).

## Ödüller tekrar etmez
- Sonsuz gece, Derin harabe ve Kervan kaçışının büyük ödülleri sıralıdır (`YAN_ODULLER`, `s.buyukSira`, `s.buyukSayi`): oyunun 1. hakkı listenin 1. satırını, 2. hakkı 2. satırını sunar. Bir oyunda hiçbir eşya iki kez çıkmaz. Liste (6 satır) bitince son satır sunulur, bakırı her seferinde %25 artar. Seçim ekranı ödülün hangi oyunun kaçıncı ödülü olduğunu yazar.
- Büyü ödülü (her oyunda, kart dahil) yan oyunlarda daha önce atlatılmamış büyüyü seçer (`buyuAdayi`, `s.yanBuyu`); hepsi verildiyse en eski verileni. Tek büyü bilen oyuncuya aynı büyünün bir üst seviyesi gelir. Atlanacak büyü yoksa yerine bakır.
- Eski kayıttaki sayısız haklar (`buyukBekleyen` sırasız) eski genel seçimle (silah, yay/ok, büyü, bakır) açılır.
