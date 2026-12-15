# Yan oyun ödülleri

Başlık ekranındaki yan oyunlar (Sonsuz gece, Kart düellosu, Kervan kaçışı, Derin harabe) ana kaydı oyun içinde değiştirmez; bitince ana oyuna **az** bir şey getirir. Kural `src/engine/yan-odul.ts`, ekran parçaları `src/ui/yan-odul-view.ts`, testler `tests/yan-odul.test.ts`. Mangala kendi içinde ödüllüdür (bahis, beceri), bu sisteme girmez.

- **Küçük ödül** (`odulVer`): bakır keseye, eşya çantaya. Miktarlar bilinçli küçük:
  - Sonsuz gece: şafağına varılan her gece 2–3 bakır, ara ara 2 ok ya da sargı bezi (`GECE_ODUL`).
  - Kart düellosu: galibiyet başına rakibin sırası kadar bakır (1–7, `kartOdulu`).
  - Kervan kaçışı: varınca 2–6 bakır (`kacisOdulu`).
  - Derin harabe: sağ çıkınca derinlik kadar bakır (en çok 8) ve çantanın en değerli eşyasından bir tane (`derinOdulu`). Çantanın geri kalanı yalnız puana yazılır.
- **Günlük sınır** (`GUNLUK`, `basariSay`): oyun günü başına gece 1 (o günün en çok gecesini aşan geceler), kart 5 galibiyet, kervan 3 varış, derin 2 çıkış. Fazlası oynanır, ödül getirmez; ekranda "Bugünlük … ödülü bitti" yazar.
- **Emanet sandığı** (`s.emanet`, `emanetKoy`, `emanetAl`): çantaya sığmayan ödül kaybolmaz, sandıkta bekler. Ana oyunda Çanta sayfasının altında "Emanet sandığı": her eşyanın yanında **Al**; sığdığı kadar çantaya girer, kalanı bekler.
- **Büyük ödül hakkı** (`s.buyukBekleyen`):
  - Kart ve kervan: her 5 sayılan başarıda bir (`BUYUK_HER`, `buyugeKalan`).
  - Sonsuz gece: 5., 10., 15. … gecenin sabahını görmek; Derin harabe: 5., 10., 15. … derinliği geçmek. Her eşik ömür boyu bir kez (`esikOdulu`, `gece.buyukGece`, `derin.buyukDerin`).
- **Büyük ödül seçimi** (`buyukSecenekler`, `buyukAl`): oyuncunun durumuna göre en çok üç seçenek, biri alınır:
  - **Silah:** elindekinden (kuşanılmış, çanta, emanet) güçlü en zayıf yakın dövüş silahı (`ODUL_SILAH`: hançer → el yapımı bıçak → mızrak → odun baltası → bekçibaşı kılıcı). Hikâye silahları ödül olmaz.
  - **Yay:** yayın yoksa av yayı ve 15 ok; varsa 15 ok.
  - **Büyü:** bilinen büyülerden bir üst seviyeye en yakın olanı bir seviye atlar (`buyuPuan` eşiğe çekilir). Sv4 "gizli dördüncü seviye"dir; yeteneği seçenekte yazar.
  - Hiçbiri yoksa 25 bakır ve yara merhemi.
  Seçim yan oyunun sonuç ekranında ya da ana oyunda emanet sandığında yapılır; hak bekler.
