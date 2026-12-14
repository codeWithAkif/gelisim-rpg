# Sonsuz gece (yan oyun, prototip)

Ana menüde **Sonsuz gece** düğmesi (kayıt varsa). Ara ara açılıp birkaç dakika oynanan hayatta kalma koşusu. Barikattan farkı: sen yürürsün, harita sonsuz, sürüler gelir, yolda yerler bulursun.

- **Motor:** `src/engine/gece.ts` (kendi simülasyonu; büyü verisi ve ustalık ana oyundan). **Ekran:** `src/ui/gece-view.ts`. Deneme kancası `window.__gece`.
- **Kayıt:** koşu kaydın `structuredClone` kopyasıyla oynanır; ana kayda yalnız `s.gece = { enIyi, enSure, kosu }` yazılır.
- **Başlangıç:** yalnız yay. Ok sınırsız, hep en yakındakine kendiliğinden atılır (yürürken de); her atışta kahraman yayı gerer (`anim_kahraman_yay`). Kılıç, büyü ve köpek haritada bulunur.
- **Yürümek:** arenada parmağı sürükle (sanal çubuk). Kamera kahramanı izler; çevre 40 birimlik karelere tohumla serpilir.
- **Sürü:** zamanla sıklaşır (`geceSuru`): kurt → haydut (40 sn) → baltacı (90) → kar kurdu (150) → avcı (220); yarım dakikada bir seçme, her gecenin sonunda (130/320/510/700. sn) önder. Can ana oyundakinin %45'iyle başlar, zamanla (karesel) artar. Ekranda en çok 45 düşman: sayı az kalır, güç artar. Isırık %60'tan başlar, 150 sn'de bir katı daha artar (`geceIsirik`, önder ×1,5); hız da zamanla artar (400 sn'de iki kat). Geç dakikada durmak öldürür, kaçmak gerekir.
- **Kor ve seviye:** düşenin koru çekilir (16 birim); kor dolunca oyun durur, üç güçlenmeden biri seçilir (`PERKLER`, her biri 2–3 kademe; son kademede "son kademe" yazar). Seçilecek güç kalmazsa "Soluklan" (canın yarısı) gelir. Gereken kor her seviye artar (`korGerek`: 1. seviye 5, 10. seviye 48, 20. seviye 143). Kor şifası kor başına kademe×0,3 can. Büyü, kılıç, köpek güçlenmeleri ancak onlar bulununca gelir.
- **Yerler** (`yerKoy`, yürüdüğün yöne, ekranın dışında; ekran kenarında ok gösterir):
  - **Rün taşı:** bir rün yuvası açar (en çok 3). Rün çizince büyü yuvaya oturur; yuvaya dokunup haritada hedefe dokunursun (`geceBuyuAt`): büyü kahramandan uçar (menzil `BUYU_MENZIL`), inince vurur; şimşek elden çakar. Kendiliğinden atılmaz. Rün çizerken oyun durur; nişan alırken zaman yavaşlar (`CIZIM_ZAMAN`). Gece sahnesinde deney bedeli yok.
  - **Kule:** üstündeyken ısırılmazsın, kule sarsılır ve yıkılır; kuledeyken bir ok fazla, menzil uzun, kor iki kat. Çıkınca kuşatma gelir.
  - **Kazıklı barikat:** 12 parçalı halka, iki gedik. Dışarıdan gelen kazığa takılır, can kaybeder, kazığı kemirir; gedikten girer.
  - **Korumak = yanında beklemek** (`KORUMA_R` halkası): içindeyken sayaç akar, sürü sana gelir; dışına çıkınca sayaç durur ("yanına gel"). Korunanlar ölmez.
  - **Yolcular:** 2–3 kişi; bir dakika yanlarında beklersen bir kuleye girerler, oradan ara ara ok atarlar (okçu kulesi).
  - **Karabaş** (kayıttaki evcil köpekse onun adı): yarım dakika yanında beklersen kurtulur. Peşine takılmaz; 20 sn'de bir kenardan koşa koşa gelir, 4 kurdu (kademeyle 5–7) teker teker tek ısırıkta indirir (önderi yalnız yaralar), kırmızı pençe izi bırakır, gider (`dostAdim`, "Sadık diş").
  - **Şahin** (Ayaz; kayıttaki evcil şahinse onun adı): kanadı yaralı; yarım dakika yanında beklersen kurtulur. 24 sn'de bir gökten en güçlüsüne (önce önder) dalar, sert vurur, çevresini sersemletir; gölgesi yerde görünür ("Gök avcısı").
  - **Terk edilmiş kervan:** kılıç (yakın dövüş).
- **Puan:** saniye + av × 5.
- **Görünüş:** kâğıt kesik diorama. Ağaç, çalı, kaya, gölet, kule, rün taşı, kervan, kamp ocağı, yolcular ve yer lekeleri `gece_*` görselleriyle gelir (`src/content/gece-gorsel.ts`, istemler `docs/gorsel-istekleri-gece.md`, bölme `tools/gorsel-bol.py` 7–10). Kesikler hafif gölgeyle masaya yapışık durur; görsel yoksa eski kod çizimi.
- **Gece ve gündüz** (`gunEvresi`): 150 sn gece, 40 sn gündüz. Gündüz karanlık kalkar (6 sn şafak/alacakaranlık geçişi), sürü üç kat seyrek ve teker teker gelir, seçme ve önder yok, ısırık yarı (`GUNDUZ`). Gece başlarken uluma ve "N. gece başlıyor" yazısı.
- **Duvar büyüsü** (ateş, buz, taş duvarı): yuvayı seç, haritaya parmakla kıvrık ya da düz çiz (başı büyü menzilinde); dokunursan hedefte sana dik düz şerit. Barikat ve nöbetle aynı kural (`wallParcalari`, `geceDuvarAt`): ateş geçeni tutuşturur, buz dondurur, taş yavaşlatır, 7 sn sürer; nöbetteki gibi alev alev çizilir ve ışık verir.
- **Rün çizerken** oyun tamamen durur, sahne de çizilmez (çizim akıcı kalsın). Büyüyle nişan alırken zaman yavaşlar.
- **Gece:** karanlık ayrı katmanda (`engine/gece-isik.ts`, `geceCiz`); ışığı kahramanın çevresi, kamp ateşi, kulelerin meşalesi, ateş alanları, yanan düşman, haydutların meşalesi, uçan ateş büyüsü ve rün taşı verir. Karanlıktaki kurtların yalnız kırmızı gözleri görünür (ara ara kırpılır). Karanlık zamanla koyulaşır; ay 100 sn'de bir 14 sn bulutun arkasından çıkar; 4. dakikada kar başlar; sis bantları kayar; ağaçlar rüzgârda, kurt geçince kıpırdar; karanlıktan ara ara uluma gelir (ortam: gece, rüzgâr, sonra kar). Kurtarılan yolcular kuleye yürüyüp girer, sonra tepede okçu olur.
- **Ses:** ok atışı gerçek yay kaydı (`efekt_yay`, `efekt_yay_2`), dört savaş sahnesinde aynı.
- **Sonra:** kadim yardımcılar, günlük tohum, geceler arası kalıcı ilerleme.
