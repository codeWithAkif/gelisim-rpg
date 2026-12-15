# Oyunun akışı: neyden sonra ne geliyor

`npx vite-node tools/akis.ts` bütün oyunu "Sıradaki adım"ı izleyerek ekransız oynar ve bu listeyi basar
(savaşlar kazanılmış sayılır). İçerik değişince yenile:
`{ sed -n '1,/^```$/p' docs/oyun-akisi.md; npx vite-node tools/akis.ts; echo '```'; } > x && mv x docs/oyun-akisi.md`

İşaretler:
- • iş (yeri ve türü)
- 📖 hikâye sayfası ve sahnesi
- ✨ yeni sayfa (açılan sistem)
- 🎁 ödülü işi verene dönünce alınan iş
- (oyuncu: …) bir göreve bağlı olmayan adım (büyü çalış, dövme yaptır…)

```

## Bölüm 1: Kıvılcım
   ✨ Yeni sayfa: Pazar
• Muhtara haber  [Taşpınar meydanı, mini oyun]
   📖 İlk iş  (sahne: ayse)
• Ağılda nöbet  [Hasan'ın yaylası, mini oyun]
   📖 Donmuş kuzu  (sahne: donmus_kuzu)
• Sürüye dadanan kurtlar  [Hasan'ın yaylası, savaş]
   📖 Sürünün bekçisi  (sahne: suru)
   ✨ Yeni sayfa: Ava çıkmak
• Annenin izi  [Zehra'nın evi, mini oyun]
   📖 Annenin izi  (sahne: zehra)
   ✨ Yeni sayfa: Etrafa bakmak
• Soğuyan fırın  [Meşe korusu, mini oyun]  → ödül işi verende
   ✨ Yeni sayfa: Harabeler
   🎁 Teslim: Soğuyan fırın (Taşpınar meydanı)
   📖 Soğuyan fırın  (sahne: t_firin)
   ✨ Yeni sayfa: Mutfak
• Fırının kapısı  [Taşpınar meydanı, savaş]
• Donan oluk  [Dere kenarı, mini oyun]
   📖 Donan oluk  (sahne: t_degirmen)
   ✨ Yeni sayfa: Küçük istekler
• Lonca'nın iğneleri  [Kemal'in demirhanesi, mini oyun]
   📖 Lonca'nın iğneleri  (sahne: t_demir)
   ✨ Yeni sayfa: El işi
• Gündüz baskını  [Hasan'ın yaylası, savaş]
• Mor mürekkep  [Meşe korusu, mini oyun]  → ödül işi verende
   🎁 Teslim: Mor mürekkep (Nuri'nin evi)
   📖 Mor mürekkep  (sahne: t_boya)
• Çeşme oluğu  [Taşpınar meydanı, mini oyun]
   📖 Çeşme oluğu  (sahne: t_dulger)
• Kaybolan keçi  [Meşe korusu, mini oyun]  → ödül işi verende
   🎁 Teslim: Kaybolan keçi (Hasan'ın yaylası)
   📖 Kaybolan keçi  (sahne: t_keci)
• El merhemi  [Zehra'nın evi, mini oyun]
   📖 El merhemi  (sahne: t_otlar)
• Şifacının bahçesi  [Zehra'nın evi, savaş]
• Sayım günü  [Taşpınar meydanı, mini oyun]
   📖 Sayım günü  (sahne: t_pazar)
• Sayımcının defteri  [Taşpınar meydanı, mini oyun]  → ödül işi verende
   🎁 Teslim: Sayımcının defteri (Dere kenarı)
   📖 Sayımcının defteri  (sahne: t_un)
   (El işi: kazık barikatı yapıldı)
• Veli'nin barikatı  [Hasan'ın yaylası, barikat]
   📖 Veli'nin barikatı  (sahne: t_barikat)
   ✨ Yeni sayfa: Gözetleme kulesi
   ✨ Yeni sayfa: Adım duyuldu
• Gece gezintisi  [Hasan'ın yaylası, savaş]
   📖 Gece gezintisi  (sahne: t_gece)
   ✨ Yeni sayfa: Taştaki işaretler
   ✨ Yeni sayfa: Annemin işi
   (oyuncu: İlk kıvılcım: Ateş çalış: Ateş büyün 5 olunca avucunda ilk alev yanar. Her yerde çalışabilirsin.)
• Aynı gece  [Hasan'ın yaylası, savaş]
   📖 Ateş ve kurt  (sahne: ates_kurt)
• Köyün konuşması  [Taşpınar meydanı]
   📖 Köyün konuşması  (sahne: t_fisilti)
• Kurtlar nereden geliyor?  [Meşe korusu, mini oyun]  → ödül işi verende
   🎁 Teslim: Kurtlar nereden geliyor? (Hasan'ın yaylası)
   📖 Kurtlar nereden geliyor?  (sahne: t_kurt_izi)
• Donmuş karaca  [Zehra'nın evi, mini oyun]
   📖 Donmuş karaca  (sahne: t_donmus_av)
• Öksüz yavru  [Hasan'ın yaylası, mini oyun]
   📖 Öksüz yavru  (sahne: t_kopek)
   ✨ Yeni sayfa: Yol arkadaşı
• Kazık yontmak  [Kemal'in demirhanesi, mini oyun]
   📖 Kazık yontmak  (sahne: t_hazirlik)
• Sürünün başı  [Meşe korusu, savaş]  → ödül işi verende
   🎁 Teslim: Sürünün başı (Taşpınar meydanı)
   📖 Sürünün başı  (sahne: suru_basi)
   📖 Annenin mektubu  (sahne: mektup)

## Bölüm 2: Karaçam
→ Yolculuk: Karaçam çarşısı
   📖 Karaçam  (sahne: k_varis)
   ✨ Yeni sayfa: Ortaklık
   ✨ Yeni sayfa: İşletme ve görev panosu
• Kor taşları  [Karaçam çarşısı]
   📖 Kar tanesi mührü  (sahne: k_muhur)
• Hanın sazı  [Kervan hanı, mini oyun]
• İşaretli arabalar  [Kervan hanı]
   📖 İşaretli arabalar  (sahne: tebesir)
• Kervan yolu  [Kervan hanı, savaş]  → ödül işi verende
   🎁 Teslim: Kervan yolu (Karaçam çarşısı)
   📖 Selim'in sözü  (sahne: k_selim)
   (teklifi aldı: Kesilen kese)
• Kesilen kese  [Karaçam çarşısı, mini oyun]
   📖 Gece Kedileri  (sahne: gk_kese)
   (teklifi aldı: Kedinin sınavı)
• Kedinin sınavı  [Isı Loncası deposu, mini oyun]
   📖 Kedinin sınavı  (sahne: gk_sinav)
   (teklifi aldı: Ambar gecesi)
• Ambar gecesi  [Isı Loncası deposu, savaş]  → ödül işi verende
   🎁 Teslim: Ambar gecesi (Karaçam çarşısı)
   📖 Ambar gecesi  (sahne: gk_ambar)
   (teklifi aldı: Çentikler)
• Çentikler  [Karaçam çarşısı, mini oyun]
   📖 Çentikler  (sahne: gk_cetele)
   (teklifi aldı: Kırık tebeşir)
• Kırık tebeşir  [Isı Loncası deposu, mini oyun]
   📖 Kırık tebeşir  (sahne: gk_tebesir)
   (teklifi aldı: Damdaki ihtiyar)
• Damdaki ihtiyar  [Isı Loncası deposu, mini oyun]
   📖 Damdaki ihtiyar  (sahne: gk_tekir)
   (teklifi aldı: İs Gecesi)
• İs Gecesi  [Karaçam çarşısı, mini oyun]
   📖 İs Gecesi  (sahne: gk_yangin)
   (teklifi aldı: Gün ışığında)
• Gün ışığında  [Isı Loncası deposu, savaş]  → ödül işi verende
   🎁 Teslim: Gün ışığında (Karaçam çarşısı)
   📖 Gün ışığında  (sahne: gk_son)
• Sarnıçtaki ses  [Eski sarnıç]
   📖 Su  (sahne: k_derya)
   (teklifi aldı: Sarnıçtaki ders)
• Sarnıçtaki ders  [Eski sarnıç, mini oyun]
   📖 Sarnıç Okulu  (sahne: so_ders)
   (teklifi aldı: Sıcak sarnıç)
• Sıcak sarnıç  [Eski sarnıç, mini oyun]
   📖 Sıcak sarnıç  (sahne: so_sicak)
   (teklifi aldı: Melek'in evi)
• Melek'in evi  [Isı Loncası deposu, mini oyun]
   📖 Kayıp öğrenci  (sahne: so_melek)
   (teklifi aldı: Sarnıç baskını)
• Sarnıç baskını  [Eski sarnıç, savaş]
   📖 Sarnıç baskını  (sahne: so_baskin)
   (teklifi aldı: Muhbir)
• Muhbir  [Kervan hanı, mini oyun]
   📖 Muhbir  (sahne: so_toprak)
   (teklifi aldı: Sarnıcın dibi)
• Sarnıcın dibi  [Eski sarnıç, mini oyun]
   📖 Sarnıcın dibi  (sahne: so_ocak)
• Derya'nın hesabı  [Eski sarnıç, mini oyun]
• Loncanın defteri  [Isı Loncası deposu, savaş]
   📖 Annem yaşıyor  (sahne: k_defter)

## Bölüm 3: Ayazkale
   (para biriktir: Geçiş beratı)
   (satın al: Geçiş beratı)
   📖 Demirin şarkısı  (sahne: ah_kabza_iz)
   (teklifi aldı: Demirin şarkısı)
• Kar geçidi  [Kar geçidi, savaş]
   📖 Kar geçidi  (sahne: a_gecit)
• Demirin şarkısı  [Kar geçidi, mini oyun]
   📖 Taştaki kılıç  (sahne: ah_kabza_bul)
   (teklifi aldı: Duvardaki çentikler)
• Duvardaki çentikler  [Kar geçidi, mini oyun]
   📖 Yüz kırk üç gün  (sahne: ah_kabza_1)
   (teklifi aldı: Gönderilmemiş mektuplar)
• Gönderilmemiş mektuplar  [Kar geçidi, mini oyun]
   📖 Gönderilmemiş mektuplar  (sahne: ah_kabza_2)
   (teklifi aldı: Beyin sofrası)
• Beyin sofrası  [Kale mutfağı, mini oyun]
   📖 Beyin sofrası  (sahne: ah_kabza_3)
   (teklifi aldı: Mezar soyguncuları)
   📖 Sıra hâlinde sürü  (sahne: ah_kurt_iz)
   (teklifi aldı: Öldürmeyen sürü)
• Mezar soyguncuları  [Kar geçidi, savaş]
   📖 Ad ad  (sahne: ah_kabza_4)
• Öldürmeyen sürü  [Kar geçidi, mini oyun]
   📖 Öldürmeyen sürü  (sahne: ah_kurt_bul)
   (teklifi aldı: Kıtlık kışı)
• Kıtlık kışı  [Kar geçidi, mini oyun]
   📖 Kıtlık kışı  (sahne: ah_kurt_1)
   (teklifi aldı: Dişi kurdun ini)
• Dişi kurdun ini  [Kar geçidi, mini oyun]
   📖 Dişi kurdun ini  (sahne: ah_kurt_2)
   (teklifi aldı: Kurt avcıları)
• Kurt avcıları  [Kar geçidi, savaş]
   📖 Gece koşusu  (sahne: ah_kurt_3)
• Kalenin mutfağı  [Kale mutfağı]
   📖 Kalenin içinde  (sahne: a_iceride)
   (teklifi aldı: Geçitteki araba)
• Geçitteki araba  [Kar geçidi, savaş]
   📖 Gülizar'ın kardeşi  (sahne: gz_gecit)
   (teklifi aldı: Okun sahibi)
• Okun sahibi  [Kale mutfağı, mini oyun]
   📖 Okun sahibi  (sahne: gz_ok)
   (teklifi aldı: On bir mektup)
• On bir mektup  [Kale mutfağı]
   📖 On bir mektup  (sahne: gz_mektup)
• Beyin sofrası  [Kale mutfağı, mini oyun]
   📖 Beyin sofrası  (sahne: a_sofra)
   📖 Açık havada şimşek  (sahne: ah_civi_iz)
   (teklifi aldı: Tepeden ayrılmayan fırtına)
• Yardım kervanı  [Ayazkale kapısı, mini oyun]
• Tepeden ayrılmayan fırtına  [Ayazkale kapısı, mini oyun]
   📖 Tepeden ayrılmayan fırtına  (sahne: ah_civi_bul)
   (teklifi aldı: Çivilenmiş fırtına)
• Çivilenmiş fırtına  [Ayazkale kapısı, mini oyun]
   📖 Çivilenmiş fırtına  (sahne: ah_civi_1)
   (teklifi aldı: Demir avcıları)
• Demir avcıları  [Ayazkale kapısı, savaş]
   📖 Yaylanın öbür yanı  (sahne: ah_on_soylenti)
   📖 Yıldırımla yarış  (sahne: ah_civi_2)
   (teklifi aldı: Karakoncolos)
• Karakoncolos  [Ardıçtepe, savaş]
   📖 Ardıçtepe'nin geceleri  (sahne: ah_on_gozyasi)
   (teklifi aldı: Ahırın altı)
• Ahırın altı  [Ardıçtepe, savaş]
   📖 Dört kafes  (sahne: ah_on_yavrular)
   (oyuncu: kefaret için bir kadim eşya seç)
   📖 Kefaret  (sahne: ah_on_kefaret)
   (teklifi aldı: Onuncu ahit)
• Onuncu ahit  [Ardıçtepe]
   📖 Onuncu ahit  (sahne: ah_on_ahit)
• Aşağı köy  [Ayazkale kapısı, savaş]
   📖 Aşağı köy  (sahne: a_koy)
• Gizli merdiven  [Kale mutfağı]
   📖 Gizli merdiven  (sahne: merdiven)
• Kuledeki kadın  [Soğuk Ocak kulesi, savaş]
   📖 Annem  (sahne: a_anne)
• Annemle bir gece  [Soğuk Ocak kulesi]
• Kilidin hesabı  [Soğuk Ocak kulesi, mini oyun]
   📖 Defterin sesi  (sahne: a_ses)
• Soğuk Ocak  [Soğuk Ocak kulesi, savaş]
   📖 Soğuk Ocak  (sahne: a_ocak)

## Bölüm 4: Ardıç
→ Yolculuk: Ardıçtepe
→ Yolculuk: Ardıç kapısı
   📖 Ardıç  (sahne: d_varis)
• Kül mahallesi  [Kül mahallesi]
   📖 O gece  (sahne: d_kul)
   (teklifi aldı: Okulu taşımak)
• Okulu taşımak  [Kül mahallesi, mini oyun]
   📖 Okulu taşımak  (sahne: so_tasima)
• Sazın sesi  [Kül mahallesi]
   📖 Sazın sahibi  (sahne: yaren)
   (satın al: Nöbet çizelgesi)
• Saray yolu  [Saray avlusu, savaş]  → ödül işi verende
   🎁 Teslim: Saray yolu (Kül mahallesi)
   📖 Dehlizin ağzı  (sahne: d_saray)
• Büyük Ocak  [Ocak dehlizi, savaş]
   📖 Ocak'ın kalbi  (sahne: d_bahar)
   📖 Defterin planı  (sahne: e_kayit)
   (oyuncu: Çevreden çekip canlı bir şeyi dondur; dünyadaki izin 3'e çıksın, hesabı gör.)
   📖 Kurtların sebebi  (sahne: e_hesap)
   (oyuncu: Karaçam'da bir dövme yaptır; Lonca kalıbı izi tanır.)
   📖 İlk dövme  (sahne: dovmeci_ilk)
   📖 Derinin altındaki yazı  (sahne: e_sungur)
   (oyuncu: Deney'de kendin yeni bir büyü bul; defterine kendi elinle yaz (Defter → Büyüler → Deney).)
   📖 Kendi rünün  (sahne: e_kendi)
   (oyuncu: Dünyadaki izini kapat: uyu ya da baskını temiz savun.)
   📖 Sungur'un planı  (sahne: e_plan)
   (oyuncu: Karaçam'da kendi rününü dövme yaptır; kanıtın üçü tamam olsun.)
   📖 Aramızda  (sahne: e_kanit)
   📖 Final seçimi  (sahne: e_final)
   (oyuncu: Bir gün geçsin.)
   📖 Sonrası  (sahne: e_sonra)
   (oyuncu: Hasan'ın yaylası yerinde etrafı ara; rastlantı çıktı)
   (oyuncu: Meşe korusu yerinde etrafı ara; rastlantı çıktı)
   (oyuncu: Dere kenarı yerinde etrafı ara; rastlantı çıktı)
   (oyuncu: Ayazkale kapısı yerine var; rastlantı çıktı)
   (oyuncu: Kül mahallesi yerine var; rastlantı çıktı)
   (oyuncu: Kar geçidi yerine var; rastlantı çıktı)
   📖 Ak kanatlı hırsız  (sahne: ah_tuy_iz)
   📖 Kıpırdayan yol  (sahne: ah_kok_iz)
   📖 Tersine akan dere  (sahne: ah_gol_iz)
   📖 İnleyen yer  (sahne: ah_dag_iz)
   📖 Külün içindeki halka  (sahne: ah_kor_iz)
   📖 Yukarı yağan kar  (sahne: ah_sac_iz)
   (teklifi aldı: Parlak şey hırsızı)
   (teklifi aldı: Yer değiştiren ağaç)
   (teklifi aldı: Göl yatağındaki ses)
   (teklifi aldı: İnleyen maden)
   (teklifi aldı: Okulun mahzeni)
   (teklifi aldı: Kuzeyden gelen şarkı)
• Okulun mahzeni  [Kül mahallesi, mini oyun]
   📖 Okulun mahzeni  (sahne: ah_kor_bul)
   (teklifi aldı: Yanık sıralar)
• Yanık sıralar  [Kül mahallesi, mini oyun]
   📖 Yanık sıralar  (sahne: ah_kor_1)
   (teklifi aldı: Seçilen)
• Seçilen  [Kül mahallesi, mini oyun]
   📖 Seçilen  (sahne: ah_kor_2)
   (teklifi aldı: Mühür)
• Mühür  [Kül mahallesi, savaş]
   📖 Ateşin sözü  (sahne: ah_kor_3)
• Parlak şey hırsızı  [Hasan'ın yaylası, mini oyun]
   📖 Parlak şey hırsızı  (sahne: ah_tuy_bul)
   (teklifi aldı: Ak kanatlı karga)
• Ak kanatlı karga  [Hasan'ın yaylası, mini oyun]
   📖 Kuru ağaç  (sahne: ah_tuy_1)
   (teklifi aldı: Kül yılı)
• Kül yılı  [Hasan'ın yaylası]
   📖 Kül yılı  (sahne: ah_tuy_2)
   (teklifi aldı: Kuru ağacın kurtları)
• Kuru ağacın kurtları  [Hasan'ın yaylası, savaş]
   📖 Gözümüz senin gözün  (sahne: ah_tuy_3)
• Yer değiştiren ağaç  [Meşe korusu, mini oyun]
   📖 Yer değiştiren ağaç  (sahne: ah_kok_bul)
   (teklifi aldı: Ardıç Nine)
• Ardıç Nine  [Meşe korusu, mini oyun]
   📖 Ardıç Nine  (sahne: ah_kok_1)
   (teklifi aldı: Halkalar)
• Halkalar  [Meşe korusu]
   📖 Halkalar  (sahne: ah_kok_2)
   (teklifi aldı: Baltacılar)
• Baltacılar  [Meşe korusu, savaş]
   📖 Bunu taşı  (sahne: ah_kok_3)
• Göl yatağındaki ses  [Dere kenarı, mini oyun]
   📖 Göl yatağındaki ses  (sahne: ah_gol_bul)
   (teklifi aldı: Yıkık bent)
• Yıkık bent  [Dere kenarı, mini oyun]
   📖 Yıkık bent  (sahne: ah_gol_1)
   (teklifi aldı: Yağmur şarkısı)
• Yağmur şarkısı  [Dere kenarı, mini oyun]
   📖 Yağmur şarkısı  (sahne: ah_gol_2)
   (teklifi aldı: Su tüccarının adamları)
• Su tüccarının adamları  [Dere kenarı, savaş]
   📖 Bendin yıkıldığı gün  (sahne: ah_gol_3)
• İnleyen maden  [Ayazkale kapısı, mini oyun]
   📖 İnleyen maden  (sahne: ah_dag_bul)
   (teklifi aldı: Madenciler)
• Kuzeyden gelen şarkı  [Kar geçidi, mini oyun]
   📖 Kuzeyden gelen şarkı  (sahne: ah_sac_bul)
   (teklifi aldı: Kış'ın gelişi)
• Kış'ın gelişi  [Kar geçidi, mini oyun]
   📖 Kış'ın gelişi  (sahne: ah_sac_1)
   (teklifi aldı: Duvar)
• Duvar  [Kar geçidi, savaş]
   📖 Duvar  (sahne: ah_sac_2)
   (teklifi aldı: Taş kulübe)
• Taş kulübe  [Kar geçidi, mini oyun]
   📖 Boş sayfa  (sahne: ah_bos)
• Madenciler  [Kemal'in demirhanesi, mini oyun]
   📖 Madenciler  (sahne: ah_dag_1)
   (teklifi aldı: Çöküş)
• Çöküş  [Ayazkale kapısı, mini oyun]
   📖 Çöküş  (sahne: ah_dag_2)
   (teklifi aldı: Dağın kalbi)
• Dağın kalbi  [Ayazkale kapısı, savaş]
   📖 Ekmek  (sahne: ah_dag_3)

(son: sıradaki adım yok)

Yapılmayan işler (0): 
```
