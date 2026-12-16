# Kod haritası

Otomatik üretilir: `node tools/harita.mjs`. Elle düzenleme. Dosya, satır sayısı, görevi (dosyanın ilk yorumu) ve dışa aktardığı adlar (`ad:satır`).

## src/content

- **ahitler.ts** (1062 satır) — Ahitler: ilk Ölçer Temür'ün izi (docs/ahitler.md). Her kadim büyü, bin yıl önce verilmiş bir sözün nişanıyla gelir. Akış: rastlantı (ah_*_iz) → izi sürmek (ah_*
  Ahit:13, AHITLER:24, AhitIz:40, AHIT_IZ:42, KadimYardim:54, AHIT_YARDIM:55, AHIT_MAPS:67, AHIT_RELICS:103, AHIT_SECIM:114, AHIT_SPEAKERS:121, AHIT_QUESTS:129, AHIT_MILESTONES:311, TAHTA:428, AHIT_SCENES:1061
- **attr-use.ts** (54 satır) — Her özellik oyunda ne işe yarar: çalışma ekranında ve Vücut sayfasında tek cümle. Config editöründe karşılığı yok. Yalnızca kodda gerçekten işleyen etkiler yazı
  ATTR_USE:5, attrUse:53
- **attrs.ts** (10 satır) — Editörde karşılığı olmayan ek beceriler; config'e buradan eklenir.
  EXTRA_ATTRS:5
- **chapters.ts** (284 satır) — Bölüm 2–4 içeriği: yerler, yollar, kişiler, düşmanlar, savaş haritaları, görevler ve hikâye sayfaları. Ana hikâye: kurgunun tek kaynağı docs/hikaye-omurgasi.md.
  CHAPTER_PLACES:14, CHAPTER_ROADS:33, CHAPTER_NPCS:40, CHAPTER_NPC_PLACE:48, CHAPTER_ENEMIES:58, CHAPTER_MAPS:97, CHAPTER_QUESTS:164, ANA_SECIM:267, CHAPTER_RELICS:277
- **engineering.ts** (52 satır) — Mühendislik: kalıcı yapılar (barikat, tuzak, ileride kuşatma silahları). Bir kez yapılır, tükenmez; sökülünce malzemesinin çoğu geri gelir; türün seviyesi atöly
  StructKind:7, StructureDef:8, STRUCTURES:18, structure:40, CALISMA_URUNU:47
- **estate.ts** (78 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbeler. Veri burada; kurallar engine/estate.ts içinde.
  RankKosul:8, RankDef:9, RANKS:11, HouseLevel:21, HOUSES:22, HOME_PLACES:27, VentureDef:30, VENTURES:31, HeroRole:39, ROLE_NAMES:40, HeroDef:41, HEROES:42, heroDef:52, JobDef:55, JOBS:56, jobDef:71
- **explore.ts** (64 satır) — Keşif içeriği: her yerde etrafı arayınca neler bulunabilir, defterin koleksiyon sayfaları ve köylülerin günlük küçük istekleri. (Config editöründe karşılığı yok
  CollKind:5, Collectible:6, COLLECTIBLES:12, COLL_KIND_NAMES:30, Find:33, FINDS:34, RelicFind:44, RELIC_FINDS:46, FINDS_PER_DAY:47, SEARCH_MINUTES:48, RequestDef:51, REQUESTS:52, REQUESTS_PER_DAY:63
- **gear.ts** (88 satır) — Giyim ve silah kuşamı: hangi eşya nereye takılır, ne kadar korur, neyi güçlendirir. Baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), 
  WearPart:7, GearMeta:8, GEAR:18, GEAR_CRAFTS:76
- **gece-gorsel.ts** (20 satır) — Sonsuz gece görselleri: kâğıt kesik diorama. Dosya adı `gece_<kimlik>.webp`; gelmeyen görselde sahne eski kod çizimine döner. İstemler docs/gorsel-istekleri-gec
  GeceGorsel:3, GECE_GORSEL:4
- **gorev-setleri.ts** (20 satır) — Görev setleri: hangi hikâyeyi takip ettiğin bir bakışta anlaşılsın. Her setin adı, kısa tanımı ve rengi; simgesi ui/sketch.ts SET_ICONS. Yan hikâye dizileri (ya
  GorevSetId:4, GorevSeti:5, GOREV_SETLERI:6, DIZI_ONEK:17, diziOf:19
- **guides.ts** (49 satır) — İlk girişte kısa öğütler: barikat, gizlenme, harabe ve Ölçer işi. Sayfa sayfa gösterilir, bir kez. Kim söylüyor, hangi portreyle. Savaştaki adım adım dersler (H
  Guide:4, GUIDES:5
- **hunt.ts** (10 satır) — Av: hikâyeden bağımsız, istediğin zaman çıkıp yabanda dövüşmek (altıgen savaş, barikat ya da gizlenme). Yalnız vahşi yerlerde; her sefer biraz zaman ve enerji a
  Hunt:4, HUNTS:5, HUNT_MINUTES:9
- **kervan.ts** (70 satır) — Kervan yolunun çevresi: haydut yatakları, at ve kiralık muhafızlar. Kurallar engine/haydut.ts, engine/at.ts ve engine/trade.ts içinde. Editörde karşılığı yok.
  Kamp:10, KAMP_DOLMA:14, KAMPLAR:15, kamp:29, BASKIN_DAKIKA:31, KAMP_YERLERI:33, kampYollari:42, AT:54, KURTARMA:63, MUHAFIZ:67, ESLIK_YAVAS:69
- **kule-cizim.ts** (14 satır) — Nöbet kulesi resimlerinin oturuşu: resmin hangi satırı yere değer (taban), kahraman hangi satırda durur (ust). Oran, resmin yüksekliğine göre (0 üst, 1 alt). Ku
  KuleOturus:4, KULE_OTURUS:5, KULE_VARSAYILAN:11, EL_YUKSEK:13
- **map.ts** (61 satır) — Dünya haritası: yerler, yollar ve kim nerede. Koordinatlar ülke haritası birimidir (1000 × 1400). Taşpınar vadisi haritanın ortasında; uzak yerler sonraki bölüm
  Place:10, PLACES:18, Road:30, ROADS:36, NPC_PLACE:53, REGION_NAMES:54, ACTIVITY_PLACES:56, SHOP_PLACE:59, START_PLACE:60
- **mother-pages.ts** (32 satır) — Annenin deney sayfaları: defterden kopup dünyaya dağılmış bilmeceler. Her biri bir imza büyüyü anlatır; cevabı oyuncu kendisi bulur (Defter → Büyüler → Deney ya
  MotherPage:4, MOTHER_PAGES:8, motherPage:31
- **nobet-yardim.ts** (45 satır) — Nöbette köyden gelen yardım: defter sayfası dolunca biri koşarak kuleye gelir ve bir şey getirir (Hasan büyü tomarı, Esme kazık, Kemal ok…). Kartın kuralı engin
  YardimRol:4, GETIRILEN:6, YARDIMCILAR:33, ULAK_HIZ:40, getiren:41
- **notlar.ts** (57 satır) — Defterin kenar notları (Faz 8): oyuncunun seçimine ve keşfine göre defter kendi kendine not düşer. Düz cümleler, tek fikir.
  Not:6, NOTLAR:7
- **okuma.ts** (13 satır) — Dünyayı okuma: yerlerde taşa, ağaca, duvara kazınmış rün işaretleri. Kaynağı okuyabilmek için işaretteki maddeleri bilmek gerekir. Okuyunca kısa bir not düşer v
  Isaret:4, ISARETLER:5, isaret:12
- **onuncu-ahit.ts** (152 satır) — 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Ana hikâyeden bağımsız, Taşpınar'da başlayan bir yan dizi. Ardıçtepe'ye her gece Karakoncolos iner; aslında
  ONUNCU_NPCS:13, ONUNCU_NPC_PLACE:16, ONUNCU_SPEAKERS:17, ONUNCU_RELICS:22, ONUNCU_QUESTS:28, ONUNCU_ESIK:46, onuncuAcik:47, ONUNCU_MILESTONES:50, ONUNCU_SCENES:83
- **pazar.ts** (30 satır) — Pazar tezgâhları: pazarın sattığı mallar türüne göre tezgâhlara dağılır; oyuncu çarşıda tezgâhtan tezgâha gezer (ui/pazar-view.ts). Hangi pazar ne satar `MARKET
  Tezgah:5, TEZGAHLAR:13, SEYYAR:27, TUCCAR:29
- **pets.ts** (26 satır) — Evcil hayvan türleri: kim ne iş görür, nereden alınır. Köpek hikâyeden (Hasan), diğerleri yavru olarak alınır. Savaşta kullanılan istatistikler ENEMIES içine de
  PetType:6, PET_TYPES:12
- **relics.ts** (41 satır) — Kadim eşyalar: nadir bulunan, bulununca güçte ani sıçrama yaratan eşyalar. Etkileri kalıcıdır ve doğrudan seviyeye eklenir (çalışmanın azalan getirisi işlemez).
  Relic:7, RELICS:8
- **scenes.ts** (1263 satır) — Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatı
  MOTTO:7, Voice:9, AmbCue:10, Beat:11, kosul:28, GEREK_NOT:30, acBeats:32, Spot:35, Scene:36, sahneSec:69, SCENES:73, SPEAKERS:1230, sisSides:1250, fill:1262
- **spells.ts** (46 satır) — Kadim çağrılar: element sayfasıyla değil, kadim bir eşyayı bulunca öğrenilen büyüler. Editörde karşılıkları yok; config'e buradan eklenir. Kaynak element yalnız
  EXTRA_SPELLS:8, RELIC_SPELLS:36, KADIM_KIND:39
- **story.ts** (245 satır) — Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.  Kurgunun tek kaynağı docs/hikaye-omurgasi.md (gizli gerçek, bölüm bölüm açılan sorular, karakter k
  IntroPage:14, INTRO:15, Milestone:22, Perde:40, Chapter:41, CHAPTERS:47, ELEMENT_PAGES:237
- **synthesis.ts** (159 satır) — Büyü sentezi: madde × biçim. "Büyü dua değil, hesap." Bir büyünün gücü maddenin fiziğinden gelir. Madde: annenin elementleri ve birleşimleri (birleşimler config
  FormId:8, Form:9, FORMS:10, form:18, Matter:21, MATTERS:24, matter:49, CLASHES:51, BuyuTuru:57, Fx:58, MADDE_TURU:60, turFx:68, formMismatch:76, BOOK_CELLS:86, SIGNATURES:92, generateSpell:119, synthSpells:150
- **taspinar-sahne.ts** (194 satır) — Taşpınar sahneleri (Bölüm 1, G6–G25): köylüler tek bir hikâyede buluşur. Lonca'nın sayımcısı dövmesizleri saymaya gelir; köy beni saklar, biri ihbar eder. Kurgu
  TASPINAR_SPEAKERS:16, TASPINAR_SCENES:21
- **taspinar.ts** (132 satır) — Taşpınar akışı (Bölüm 1, 25 görev): köylüler tek hikâyede buluşur (Lonca'nın sayımcısı); büyü 17. görevde. Günler enerji bitince uyumakla kendiliğinden geçer; g
  Oyun:8, TASPINAR_OYUN:9, TASPINAR_KAZANC:28, TASPINAR_NPCS:37, TASPINAR_NPC_PLACE:42, TASPINAR_QUESTS:47, SecimEtki:121, SECIM_ETKI:122
- **trade.ts** (61 satır) — Kervan ticareti: mallar, ticaret yerleri, yollar ve belgeler (parayla alınan, hikâyenin kapısını açan kâğıtlar). Kurallar engine/trade.ts içinde. Editörde karşı
  Region:6, Good:7, GOODS:9, good:21, TRADE_POSTS:24, REGION_NAMES:25, Route:28, ROUTES:29, route:37, CART_CAP:40, CART_COSTS:41, Paper:44, PAPERS:45, paper:55, FEAST_BONUS:59, FEAST_COST:60
- **travel-events.ts** (33 satır) — Yolda karşına çıkabilecekler. Her olayın koşulu, ağırlığı ve seçenekleri var; sonuçları engine/journey.ts uygular.
  TravelEventDef:4, TRAVEL_EVENTS:9
- **world.ts** (302 satır)
  ItemKind:10, GameItem:11, GAME_ITEMS:27, Craft:66, CRAFTS:68, SHOP:74, MARKETS:76, CONFIG_PRICES:82, CONFIG_WEAPON_DAMAGE:85, CONFIG_ARMOR:86, Npc:88, NPCS:89, teacherOf:97, Terrain:99, TerrainInfo:100, TERRAIN:101, WeakPoint:112, FoeWords:113, WOLF_WORDS:114, EnemyDef:115, ENEMIES:122, AMBUSH_MAP:142, QuestDef:144, QUESTS:166, MapStart:228, BattleMap:229, MAPS:231, MAP_CHARS:291
- **yan-hikaye.ts** (539 satır) — Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar. Gece Kedileri (Karaçam, hırsızlar loncası): yo
  YAN_NPCS:23, YAN_NPC_PLACE:27, YAN_QUESTS:31, YAN_RELICS:115, YAN_SECIM:124, YAN_MILESTONES:141, YAN_SPEAKERS:195, YAN_SCENES:202
- **yemek.ts** (233 satır) — Mutfak: malzemeler, kap kacak, pişmiş yemekler, tarifler, ocaklar (kural engine/yemek.ts; plan docs/yemek-plani.md). Her tarifin adımları gerçek yapılışıdır: ba
  Tokluk:8, Kap:9, AdimTur:10, Adim:11, Tarif:24, TARIFLER:85, tarif:220, HAZIR_OCAK:223, KAMP:231, KAP_ADI:232
- **yer-kose.ts** (87 satır) — Bir yerin köşeleri: işler yerin içindeki sahibine ya da nesnesine dağılır (oyuncu isteği: meydanda her şey alt alta dizilmesin). Kural engine/yer-duzeni.ts için
  KoseId:6, KoseTanim:7, KOSELER:12, KOSE_SIRA:21, Dilim:23, Soz:26, KISI_SOZLER:29

## src/engine

- **actions.ts** (191 satır) — Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
  PlaceAction:39, konaklanir:45, placeActions:49, nextHint:125, NextStep:135, nextStep:138
- **agir-is.ts** (33 satır) — Ağır bedensel iş (odun, tırmanma, demirci, koşu, kılıç idmanı…): ne kadar dayanacağın vücuduna bağlı. Kası zayıf biri günde bir buçuk saatten fazla ağır işe day
  BEDEN_OZELLIK:10, bedenGucu:11, AGIR_FIZ_PAY:14, agirMi:15, AGIR:23, agirKapasite:24, agirYorgunluk:29, agirYapilan:30, agirKalan:31, agirIsle:32
- **ahit.ts** (29 satır) — Ahitler: kadim büyülerin kökü (docs/ahitler.md). Her kadim eşya, ilk Ölçer Temür'ün bir ahdinin nişanıdır. Akış: rastlantı (engine/rastlanti.ts) → takip → bilme
  AHIT_GUC:9, ahit:12, ahitOfSpell:13, ahitBulundu:14, ahitTamam:15, ahitGuc:17, tamamTurler:21, ahitSayac:25
- **at.ts** (43 satır) — At: pahalı alınır, her gece yem ister. Atla yolculuk kısa sürer ve az yorar; basılan kervana yalnız atlı yetişir. Yemsiz kalan at önce koşmaz, sonra kaçar. Saf 
  AtDurum:8, atVar:9, atHazir:11, atAlabilir:13, atAl:20, atSat:26, atGece:34, atHiz:42
- **bag.ts** (184 satır) — Çevre büyüsü: ısı bağları. Saf kural dosyası (DOM yok); dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Fikir: çevreden çekilen g
  DugumTur:14, Cins:16, CINS:17, Dugum:29, Bag:31, BagAg:33, yeniAg:34, CEVRE_GUC:36, BAG_ACILIS:38, bagSiniri:39, cevreAcik:40, dusmanaBaglanir:41, IZ_CANLI:43, IsiYonu:45, isiYonu:48, isiBuyusu:50, kalan:52, Uzaklik:56, bagKur:59, ad:74, bagSok:76, bagBaslar:79, BagDokunus:85, bagDokun:86, bagTemizle:91, zincir:94, bagli:104, Etki:106, Bedel:107, bedelOde:121, bedelMetni:135, DUSMAN_YANMA:148, bagDenetle:150, ARENA_MENZIL:159, arenaCevre:160, duzUzak:170, odeyen:172, onizleMetni:177
- **besin.ts** (45 satır) — Besleyicilik: bazı yiyecekler yalnız karın doyurur (ekmek), bazıları daha az doyurur ama gece uykuda gelişimi besler (peynir kası, bal dayanıklılığı, ceviz zihn
  BesinTuru:8, BESIN_TURLERI:9, BESIN_YUZDE:15, BESIN_TAVAN:16, Besin:18, besinEkle:21, besinYuzde:27, besinCarpan:32, besinYazi:37, bugunBesin:42
- **borc.ts** (30 satır) — Dünyadaki iz (eski adıyla denge borcu): çevreden çekilen güç canlı bir şeye zarar verince iz düşer (engine/bag.ts). Saf kural dosyası (DOM yok). İz ağırlaşınca 
  BORC_ESIK:6, BORC_TAVAN:7, BORC_GUNLUK_AZALMA:8, borc:10, borcKademe:11, borcEkle:15, borcOde:21, borcGun:25, borcBaski:27, borcKurtVar:29
- **boss.ts** (26 satır) — Bekçibaşı (harabe patronu) saldırı kalıpları: hazırlık (uyarı), icra, sersemleme. Saf veri ve küçük yardımcılar (DOM yok). Oyuncu kalıbı görüp kaçabilir: atılma
  BossMove:4, BossPat:5, BOSS:6, ATILIS_REACH:14, bossPhase:15, bossTempo:17, chooseMove:19, inLane:25
- **buyugelisim.ts** (69 satır) — Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır. Kural tek yerde: dört savaş sahnesi (altıgen, bari
  ESIK:10, SV_MAX:11, SV_GUC:12, SV_DOLMA:13, Yetenek:14, YetenekBilgi:15, yetenekler:32, buyuPuan:38, svOf:39, svMax:41, svBuyu:43, buyuSv:44, acikYetenek:46, yetenekVar:47, buyuGuc:49, buyuDolma:50, buyuKaydet:52, buyuSay:60, buyuBosalt:61, GENIS_R:64, zincirEk:65, alanKat:66, sureKat:67, etkiKat:68
- **cevirmen.ts** (52 satır) — Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı). Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini 
  Cevri:34, cevir:38
- **coach.ts** (67 satır) — İlk savaşta Hasan'ın dersi: oyuncu bir şey yaptıkça bir sonraki adıma geçilir. DOM yok; balon ui/battle-view.ts içinde.
  CoachStep:3, CoachEvent:5, CoachLine:7, coachLine:9, coachNext:21, coachLearned:32, SpellStep:35, SpellEvent:36, spellCoachLine:37, spellCoachNext:46, caravanTip:58
- **combat.ts** (975 satır) — Altıgen haritada sıra tabanlı taktik savaş. Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler. Kritik vuruş: silah ustalığı + 
  Weather:30, XY:31, Unit:32, BattleEvent:41, Battle:62, key:95, inside:96, neighbors:97, dist:102, behind:107, planar:112, WIND_NAMES:113, Scenario:117, Plan:118, DEFAULT_PLAN:119, foeWords:122, cap:123, makeScenario:127, PrepOption:139, prepOptions:140, doPrep:154, prepDone:162, planCost:165, Advice:174, assessPlan:176, player:217, allies:218, enemies:219, unitAt:220, unitById:221, CAN_UYARI:224, canDusuk:225, maxHp:226, enemySpots:236, createBattle:250, weatherEnv:314, ctxAt:321, moveRange:327, sightRange:332, visible:338 … (+40)
- **config.ts** (94 satır) — Config editöründen gelen oyun config'inin tipleri ve hızlı erişim indeksleri.
  Link:8, Attribute:9, Activity:17, Derived:23, Environment:27, Item:31, Category:36, Giver:37, Importance:38, RepDim:39, Element:40, Combo:41, Spell:42, GameConfig:44, Config:51, config:93
- **curve.ts** (98 satır) — Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu. Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu
  EGRI:11, GOREV_SAYISI:16, egriNo:20, hedefZorluk:28, hedefGuc:29, hedefFark:31, GUC_OZELLIKLERI:34, GUC_OLCEK:35, MIKRO:37, DON_MIKRO:38, mikroGuc:39, oyuncuGucu:41, Gorev:47, GOREVLER:57, gorevNo:67, SURU_ISABET:74, suruIsabet:75, KANAMA:77, kanamaPayi:79, ZIRH_TABAN:81, zirhliIsirik:82, ARKADAN:84, ZORLUK_ADIM:85, ERKEN_ZAYIF:88, erkenCarpan:89, zorlukOlcek:90, GUC_HISSI:96, gucCarpan:97
- **derin-harabe.ts** (120 satır) — Derin harabe (yan oyun): aynı harabe aramasıyla (scavenge.ts, scav-view.ts) aşağı aşağı inilir. Her derinlik bir harabe: daha çok kat, oda, bekçi, baskın; kurtl
  DERIN_KURAL:17, KAMP_SIFA:19, DERIN_KOLAY:24, derinEtkin:26, bekcibasiDerin:28, derinSite:33, DerinKosu:53, derinBaslat:64, derinHazirla:71, derinSonuc:79, derinSoluklan:87, derinIn:92, derinCik:94, cantaDeger:97, derinPuan:101, derinOdulu:105, derinKaydet:110
- **derived.ts** (59 satır) — Türetilmiş değerler (kritik, kaçınma, isabet…) = taban + Σ katsayı × özellik, sonra ekipman bonusu, sonra ortam yüzdesi. Anatomi bilgisi hedefin türüne göre seç
  Context:7, envPct:16, effectiveAttr:28, DerivedBreakdown:33, derived:35, maxMana:56
- **don.ts** (5 satır) — Eski DÖN rününün oyundaki izi: Lonca'nın yasakladığı şey artık bedeli canlı bir düşmana yıkmak (engine/bag.ts üçüncü bağ). İlk kez yapılınca story.flags.don_ilk
  donAcikMi:4
- **dostluk.ts** (40 satır) — Dostluk: köylülere yardım ettikçe artar (0–10). Ustaların ders ücreti dostlukla iner, en sonda bedava olur.
  Tepki:8, BUYU_TEPKI:9, TEPKI_METIN:10, buyuAcikMi:14, tepki:15, DOST_ENFAZLA:16, DOST_ESIK:18, dostluk:19, dostArttir:20, dersCarpan:31, dersUcreti:36, dostRozet:39
- **encounter.ts** (115 satır) — Karşılaşmalar: kaç düşman çıkar, gece ne değişir, hangi savaş şekilleriyle karşılanır. Her karşılaşmada (görev savaşı ya da yolda pusu) oyuncu nasıl savaşacağın
  isBoss:11, isHuman:12, encounterSeed:15, rollFoes:25, Bonus:39, BASARI:42, basari:45, BASARI_TABAN:47, basariPayi:48, bonusOf:53, bonusMoney:56, Mode:61, Context:62, ModeOption:63, stealthGoal:68, barikatAcik:73, BARIKAT_KILIT:74, BARIKAT_BASKIN:77, modeOptions:78, BARIKAT_CARPAN:94, siegeFromFoes:95, groundOf:111
- **enerji.ts** (63 satır) — Gün yorgunluğu ve mola (docs/yemek-plani.md "Enerji"): enerji çubuğunun bir tavanı var. Sabah dinçsin (100), öğleden sonra hafif düşer, akşam ağırlaşır; tavanı 
  TAVAN_NOKTA:10, enerjiTavani:13, tavanaUy:22, MOLA:25, molaKazanci:27, YEMEK_ENERJI:33, GUNDUZ_TAVAN:35, molaYeter:36, UYANMA:40, Bekleme:41, beklemeHesapla:44, uykuPayi:52, dinlenmeOnizle:54, tavanaKadar:56, UYKU_SAATI:61, uykuVakti:62
- **engineering.ts** (110 satır) — Mühendislik atölyesi: kalıcı yapılar yapılır, geliştirilir, sökülür. DOM yok. Yapılar tükenmez: kuşatmada ve savaş hazırlığında kullanılır, sonra yerinde durur.
  REFUND:14, Yapi:15, yapiOf:16, owned:17, levelOf:18, engLevel:21, Check:28, canBuild:29, build:39, upgradeNeed:51, canUpgrade:56, upgrade:64, refundOf:74, dismantle:79, barricadeMul:90, CIVI_ARALIK:92, civiHasar:93, FREE_STAKES:95, kazikSayisi:97, barricadeCount:98, TrapEffect:99, trapEffect:100, trapsOwned:107
- **estate.ts** (265 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbe. DOM yok. Adamlar evde yaşar; yanında gezenler (en çok 2) savaşta yardım eder. Yanında
  Hero:14, HeroSkill:17, SKILL_NAMES:18, heroSkill:20, practice:21, Mission:22, Venture:23, Estate:24, est:26, score:30, rankEksik:37, rankOf:45, rankNo:52, DIYAR_GATE:55, diyarOpen:56, VENTURE_GATE:59, venturesOpen:60, Check:63, canBuyHouse:70, buyHouse:82, houseOf:87, homeBed:89, heroLimit:92, heroStats:93, heroOf:97, candidatesAt:98, canHire:99, hire:109, dismiss:114, xpFor:119, gainXp:120, heroFree:125, PARTY_MAX:128, partyHeroes:129, togglePartyCheck:130, toggleParty:139, etaTo:147, callable:151, callHero:156, callMany:162 … (+14)
- **etkiler.ts** (36 satır) — Oyuncunun savaştaki durum etkileri (kanama, yanma, savunma, yorgunluk): dört savaş sahnesi (altıgen savaş, barikat, nöbet, harabe) sağ üstte aynı listeyi göster
  EtkiId:6, Etki:7, EtkiGirdi:8, OK_AZ:19, YORGUN:21, oyuncuEtkileri:22
- **explore.ts** (185 satır) — Keşif: etrafı aramak, koleksiyon, günlük istekler ve gezdikçe açılan harita (DOM yok).
  markSeen:20, isSeen:27, seenCount:35, collected:41, collectible:46, SearchResult:49, searchInfo:52, canSearch:56, findChance:66, beginSearch:73, collectFind:93, searchHere:125, RequestView:144, dailyRequests:145, istekAl:162, deliverRequest:170
- **final.ts** (56 satır) — Final ve sonrası: kanıtlar, büyük seçimler ve final seçimi dünyada kalıcı iz bırakır. Saf kural dosyası (DOM yok). Sahne seçimleri hikâye bayrağı olarak kaydedi
  FinalYol:11, KANITLAR:12, IKNA_ESIK:14, dogruKanit:17, ikna:19, inandilar:20, finalYol:21, borcErimeCarpan:28, borcYazCarpan:33, kurtKademe:35, alisCarpan:38, finalOzet:44
- **finance.ts** (166 satır) — Küçük çaplı para düzeni: satış (günlük fiyat, aynı malı çok satınca düşen fiyat) ve ortaklıklar (birine para koyup her gece payını almak; risk var, para batabil
  ITEM_VALUES:14, KEEPSAKES:20, itemValue:21, dayFactor:36, sellPrice:42, SellCheck:47, canSell:48, sell:56, Partner:67, PARTNERS:77, partner:95, ORTAK_DOST_TABAN:98, ortakCarpan:99, ortakOran:100, ortakBeklenen:102, partnerAt:103, stake:104, FINANCE_GATE:106, financeOpen:107, partnerLock:108, invest:113, withdraw:126, NightLine:134, nightlyFinance:136, ledger:162
- **foekinds.ts** (46 satır) — Harabede kurt çeşitleri: her biri farklı hızda, dayanıklılıkta ve saldırı şeklinde. Saf veri ve küçük yardımcılar (DOM yok); harabe motoru (scavenge.ts) kullanı
  FoeKind:4, FoeKindDef:5, FOE_KINDS:16, rollKind:23, withKind:29, kindArt:34, kindSheet:35, kindAttack:37, STRIKE_TIME:39, WOLF_BODY:41, stillHeight:43, sheetHeight:45
- **gear.ts** (97 satır) — Kuşam: baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), yay. İki elli silah sol eli de kaplar. Yay ayrı yuvadadır: kılıçla birlikte t
  GearSlot:12, WEAR_SLOTS:13, HAND_SLOTS:14, SLOT_NAMES:15, gearOf:19, isTwoHanded:28, wornIds:29, totalArmor:34, totalDodge:40, gearBonus:42, WeaponSet:46, honeMul:50, weaponSet:51, hasBow:65, slotsFor:68, equipGear:79, unequipGear:91, normalizeGear:93
- **gece-cevre.ts** (51 satır) — Sonsuz gece çevresi: harita sonsuz; ağaç, çalı, kaya, gölet 40 birimlik karelere tohumla serpilir (aynı kare hep aynı). Yollar ve yapılar (harabe, baraka, ağıl,
  PARSEL:12, CevreNesne:13, BAG_CINS:15, BAG_YAKIN:17, parsel:21, yakinKaynaklar:32, bagKaynaklari:40
- **gece-hazirlik.ts** (139 satır) — Sonsuz gece: gündüz hazırlığı. Malzeme yerinde durur (gece-yer.ts): harabede barut fıçısı, barakada ve kırık arabada odun, ağılda ve barakada kazık. Alınan şafa
  ToplanirTur:18, GeceOcak:19, GeceKazik:20, GeceFici:21, GeceYatak:22, Hazirlik:23, yeniHazirlik:34, YIGIN:37, TASIMA_EN:38, TOPLA_R:39, DINLEN:41, KAZIK_BOY:42, ganimetVar:45, safakSerp:47, geceInerken:53, hazirlikAdim:56, ocakKur:81, kazikCak:86, ficiKoy:96, ficiVur:101, ficiDegdi:113, engel:116, segUzak:133, TOPLANIR_AD:138
- **gece-isik.ts** (24 satır) — Sonsuz gece ışığı: karanlığın koyuluğu (zamanla artar, ay çıkınca açılır) ve bir noktanın ne kadar aydınlık olduğu. Saf hesap; çizim ui/gece-view.ts geceCiz. Ku
  Isik:5, KAR_SN:7, GUNDUZ_KARANLIK:9, AY_DONGU:11, ayAcik:12, karanlik:14, isikDuzeyi:20
- **gece-yer.ts** (118 satır) — Sonsuz gece: haritanın yerleşimi. Gerçek bir yer: kıvrılan toprak yollar ve yol boyunca insan izleri. · Yıkık taş ev (harabe): duvarları yer yer çökmüş, kapısı 
  YOL_ARA:12, YapiTur:13, GanimetTur:14, Ganimet:15, Duvar:17, Yapi:18, Kalip:21, KALIP:22, kalipDunya:28, yatayYol:31, dikeyYol:32, yolUzak:35, yapilar:95, yapiUstunde:104, duvarUzak:106, duvardanIt:111
- **gece.ts** (555 satır) — Sonsuz gece: ana oyunun yanında, ara ara açılan kısa bir hayatta kalma koşusu (yan oyun). Barikattan farkı: sen yürürsün (parmakla), sürüler gelir, öldürdükleri
  OYUNCU_R:28, CIZIM_ZAMAN:30, GECE_CAN:32, ONDER_SN:34, GECE_SN:36, gunEvresi:38, GUNDUZ:44, GeceDusman:46, GeceKor:47, GeceSerit:49, GeceAlan:50, GeceOk:51, GeceYuva:52, DostTur:55, GeceDost:56, YerTur:61, GeceKisi:62, GeceYer:63, KULE_R:65, KORUMA_R:67, KOPEK_ARA:69, YOLCULAR:70, GeceFx:71, GeceKosu:83, GecePerk:103, PERKLER:107, gecePerk:132, geceBaslat:137, korGerek:146, geceRun:150, geceSuru:167, geceIsirik:171, vur:185, BUYU_MENZIL:201, yuvaAlan:202, yuvaHazir:204, geceBag:208, geceBuyuAt:230, geceOtoHedef:246, geceOtoAt:257 … (+13)
- **gesture.ts** (179 satır) — Parmak hareketlerini okumak (DOM yok): kaydırma yönü, kesik çizgisi, işaret (rün) tanıma. Noktalar ekran pikseli; t milisaniye.
  P:6, pathLength:9, Swipe:14, swipeOf:16, angleDiff:22, dirScore:24, strokeHits:36, slashScore:45, RUNES:57, ELEMENT_RUNES:72, FORM_RUNES:73, runeKaydet:100, runeScore:102, girdapSkoru:118, recognize:146, spellRunes:152, castQuality:163, ornekKacis:170, ornekKesik:175
- **harita-uret.ts** (172 satır) — Altıgen savaş haritaları her sefer aynı olmasın. - Yol pususu ve av: bölgeye göre (yayla, koru, ardıç bayırı, karlı yamaç) her sefer yeni harita üretilir. Her h
  Biyom:11, bolgeBiyom:26, bagli:42, uretHarita:117, varyant:135, seferlik:154, haritaOf:162
- **haydut.ts** (57 satır) — Haydut yatakları: dolu yatak yanından geçen kervan yollarına sık pusu kurar ve ağır basar. Basıp boşaltırsan KAMP_DOLMA gün sonra yeniden dolar. Saf kural dosya
  kampDolu:15, kampKalan:17, yolKamplari:19, yolDoluluk:21, pusuCarpan:26, gucCarpan:28, acikKamplar:31, kampAt:32, baskinYapilir:34, kampDusman:43, kampBosalt:48
- **hazirlik.ts** (33 satır) — Köyün hazırlıkları (Bölüm 1, büyüsüz dönem): Taşpınar'daki ayak işleri kurtlara karşı kalıcı bir hazırlık bırakır. Güçsüz başlayan oyuncu büyü gelmeden önce eme
  HazirlikId:8, Hazirlik:9, HAZIRLIKLAR:10, BASKINLAR:18, BILEME_KAT:20, isinHazirligi:25, hazirlik:26, hazirlikVar:27, hazirliklar:28, bilemePay:30, tahtaKazik:32
- **healing.ts** (29 satır) — Yara bakımı: sargı bezi, merhem gibi eşyalar canı doldurur (DOM yok).
  healOf:10, aidMul:12, HERBAL:14, herbMul:15, healPower:17, restHealBonus:19, useHeal:21
- **ilan.ts** (91 satır) — İlan panosu: köy meydanında ve Karaçam çarşısında her gün birkaç ilan. İlan bir yan oyunu (Sonsuz gece, Kart düellosu, Derin harabe, Kervan kaçışı) dünyadaki ye
  OyunYeri:13, OYUN_YERLERI:15, oyunlarBurada:22, IlanDef:24, ILANLAR:26, PANOLAR:35, PANO_ILAN:37, IlanKayit:39, oyunYeri:53, IlanView:55, panoIlanlari:57, alinanIlanlar:63, ilanAl:67, yanBasari:77, ilanNotlari:90
- **ilk-kavga.ts** (62 satır) — Açılış kavgası: dağ yolunda, akşam sisinde kurtlar. Oyunun ilk dakikası; kazanılmaz. Oyuncu elindeki tek şeyle, çobanın değneğiyle dövüşür: atılan kurttan yana 
  KavgaAdim:9, KAVGA:11, ISIRIK:22, BASARI:24, Kavga:26, kavgaBaslat:27, siradaki:28, gosterimVar:30, onceSatir:32, kavgaIsle:38, sonSatir:55, kavgaIz:61
- **inventory.ts** (153 satır) — Çanta: göz sayısı kuşanılan çantaya bağlı; eşyalar yığın hâlinde göz kaplar. Kuşanılan silah, giysi ve çanta göz kaplamaz.
  ItemInfo:14, itemInfo:15, DEFAULT_BAG:22, bagOf:23, POUCH_SHARE:25, pouchSlots:26, pouchesOf:27, capacity:28, attachPouch:34, detachPouch:42, InvTab:50, INV_TABS:51, turAdi:60, inTab:61, Stack:64, stacks:65, slotsUsed:75, addItem:78, removeItem:90, freeCount:95, equip:99, unequip:118, drop:124, buy:129, craftCheck:140, craftById:145, completeCraft:147
- **journey.ts** (181 satır) — Yolculuk haritada gerçek zamanlı ama sıkıştırılmış ilerler: oyunda 1 saatlik yol ≈ 10 sn. Oyun saati yolun gerçek süresi kadar ilerler. Yolda sürprizler çıkar; 
  JourneyEvent:16, MS_PER_GAME_MIN:18, Journey:20, startJourney:45, journeyProgress:70, journeyLeftMs:75, journeyPoint:80, dueEvent:89, pauseJourney:95, resumeJourney:96, canUseChoice:98, EventOutcome:103, resolveEvent:105, finishJourney:158, turnBack:171
- **kadim-yardim.ts** (47 satır) — Kadim yardım: ahdin son savaşında, can azalınca ahdin karşı tarafı (kargalar, yaşlı ardıç, göl, bölük, sürü…) bir kez yetişir. Büyünün kendi etkisini (engine/ma
  KADIM_ESIK:9, KADIM_TUR:11, KADIM_SN:13, KADIM_HASAR:15, kadimOf:17, kadimDusuk:19, kadimGelir:21, TAKVIYE:30, KADIM_GECIKME_TUR:31, KADIM_GECIKME_SN:32, KADIM_ARA_SN:33, KadimEvre:34, KadimEtki:37, kadimEtki:38
- **kart-deste.ts** (320 satır) — Kart düellosu desteleri: oyuncunun destesi kayıttan kurulur (büyüler, silah, yay, adamlar, evcil, kuşam, şifa), rakiplerin desteleri sabit. Ağırlık kartın temel
  DESTE:17, dostAgirlik:21, etkiAgirlik:25, silahAgirlik:38, dost:41, buyu:44, cagir:47, silah:50, ustalikEki:59, buyuKarti:62, silahKarti:81, evcilKarti:89, adamKarti:97, temelKartlar:111, oyuncuDestesi:129, oyuncuGucu:161, Rakip:169, SEVIYE_SAYI:237, RAKIPLER:247, rakip:250, KartKayit:253, kartKayit:254, rakipAcik:256, AVANTAJ_CAN:261, rakipAvantaj:262, rakipMasasi:264, kartOdulu:267, ODUL_ARALIK:269, odulSeviyesi:270, KartOdul:271, KART_ODULLERI:272, kartOdulleri:286, alinanOduller:292, alinanYuvalar:295, bekleyenOdul:297, kartOdulAl:299, kartKaydet:311
- **kart.ts** (253 satır) — Kart düellosu (yan oyun): karşılıklı kart oyunu. İki kahraman, her birinin destesi, eli ve masası. Her tur nefes bir artar (en çok 10); kartın ağırlığı kadar ne
  KTip:7, Etki:9, GucTur:12, Guc:13, Ozellik:16, Fx:18, KartDef:19, Birim:26, ElKart:27, Taraf:28, Hedef:34, Olay:35, Mac:42, NEFES_MAX:44, macBaslat:50, cek:61, turBitir:76, hasar:89, hedefIster:102, buyuHedefleri:104, oynanabilir:111, kartOyna:114, gucKullanabilir:146, gucHedefIster:150, gucHedefleri:152, gucKullan:157, saldirabilir:169, saldiriHedefleri:176, saldir:182, yzAdim:199, yzTur:252
- **kaynak.ts** (18 satır) — Büyünün gücünün kaynağı. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Kendi manan: normal güç, bedelsiz. Çevre: sahnede ısı ba
  kaynakGuc:9, cevredenMi:11, cevreCarpan:13, atisMana:15, cevirmenAcik:17
- **kervan-eslik.ts** (98 satır) — Eşlik: oyuncu kervanla birlikte yola çıkar. Kervan oyuncunun adımıyla (arabalar yüzünden daha yavaş) yürür; yolda pusu olursa haydutları oyuncu karşılar. Varınc
  eslikKervan:17, eslikDusman:19, eslikPlan:25, kervanlaGit:36, kacisSeviyesi:59, kacisKaybi:64, eslikPusuSonuc:66, eslikVaris:83
- **kervan-kacis.ts** (247 satır) — Kervan kaçışı (yan oyun): gece, dar geçit. Kervan sağa, geçidin ağzına koşar; kurtlar, sonra haydutlar arkadan kovalar. Üç şerit: kaya, kütük, çukur şeridi kapa
  CIZIM_ESIK:15, cizimCarpan:16, KBOY:19, SEVIYE_EN:21, seviyeBoy:22, acikSeviye:24, KHIZ:26, KURT_YAKLAS:28, HAYDUT_ORAN:30, haydutX:31, HAYDUT_X:32, TAKIP_MAX:34, KOVA_EN:36, ISIRIK:38, OK_DOLUM:40, ALEV_R:42, SERIT_M:44, SERIT:45, SARS:47, SARS_HIZ:48, HASAR:49, OK_SURE:51, RUN_MAX:52, KTur:54, ENGEL:55, KEngel:56, KOk:57, KKova:59, KMermi:61, KDuvar:64, KHedef:66, KBuyu:69, KBUYULER:70, KBUYU_RUN:71, KBUYU_AD:72, KBUYU_NE:73, KOlay:77, Kacis:83, kacisBuyulari:93, kacisBaslat:98 … (+12)
- **magic.ts** (342 satır)
  SPELL_FX:22, baseElements:52, hexRange:58, hexArea:59, SpellOption:62, spellOptions:64, areaHexes:89, SpellPreview:95, previewSpell:96, castSpell:125, failedCast:280, kilitliBuyular:287, yapilabilirOnce:291, kilitliHtml:292, BAG_MENZIL_HEX:298, hexDugumler:301, hexDugumAt:313, hexBagKur:318, hexBagDenetle:322
- **mangala.ts** (127 satır) — Mangala: Anadolu'nun taş ve kuyu oyunu (yan oyun; çizim ui/mangala-view.ts). Saf kural, yapay zekâ ve sonuç; DOM yok. Tahta: 0–5 senin kuyuların (soldan sağa), 
  KUYU:18, Mangala:19, MOlay:21, mangalaBaslat:24, karsi:27, hamleler:29, oyna:32, kazanan:53, Tarz:57, mangalaSec:72, Rakip:82, RAKIPLER:83, rakip:101, masaRakipleri:102, MANGALA_DAKIKA:103, mangalaKayit:104, mangalaOturur:106, bahisSecenek:113, mangalaBitir:115
- **minioyun.ts** (94 satır) — İşe göre küçük oyunların saf kuralları (DOM yok): kütük yarma, iz sürme, yavaş yaklaşma, denge. Çizim ve dokunma ui/minigame.ts içinde; burada puan ve adım kura
  Nokta:4, Kutuk:8, BUDAK_R:9, kutukUret:11, YarmaNeden:17, yarmaPuani:19, IzTur:40, IZ_BENZER:42, Catal:44, catallar:45, izPuani:53, Yaklas:58, YAKLAS:59, yaklasBasla:60, yaklasAdim:62, yaklasPuani:76, Denge:79, DENGE:80, dengeBasla:81, dengeAdim:83, dengePuani:93
- **nobet.ts** (783 satır)
  NFIELD:39, TOWER:40, NobetSite:44, NOBET_SITES:46, nobetSite:52, NobetSave:55, nobetSave:57, OK_STOK:63, OK_YARDIM:65, kuleGirisi:67, okStok:68, okYardimi:69, StatId:72, ATIS_TAVAN:74, atisTavanda:76, HASAR_ADIM:79, buyuHasar:81, STAT_NAMES:82, upgradeCost:83, Card:86, CARDS:87, NFoe:116, Shot:117, NFx:118, dipteki:127, Nobet:128, Bar:161, Trap:162, BAR_LEN:163, createNobet:165, statValue:185, buyUpgrade:186, availableCards:196, rerollCards:219, canCallWave:229, callWave:230, SUPPLIES:235, useSupply:236, pickCard:240, placePet:262 … (+37)
- **notlar.ts** (14 satır) — Defterin kenar notları: koşulu sağlanan not bir kez düşülür, günlüğe yazılır. Saf (DOM yok).
  notlariIsle:8, notListesi:13
- **okuma.ts** (24 satır) — Dünyayı okuma: bulunduğun yerdeki rün işaretini okursun. Maddeleri bilmiyorsan okuyamazsın. Saf TS.
  okundu:6, isaretlerAt:8, bilinmeyen:9, okunabilir:10, oku:18, okunanSayi:23
- **olcer.ts** (150 satır) — Ölçer işi: annenin büyüsü dua değil hesaptır. "Sönen her ateş, başka bir ocakta yanar." Küçük bir ısı ağı: düğümler (ocak, pınar, ağıl...) ve aralarındaki yolla
  HNode:13, HLevel:20, OLCER_LEVELS:22, olcerLevel:50, HState:52, bonusMoves:58, bonusMeasures:59, createPuzzle:61, totalHeat:67, linked:68, nodeOk:70, allOk:71, measure:74, MoveResult:89, transfer:91, solve:103, OLCER_PLACE:125, OLCER_MINUTES:126, olcerOpen:127, solvedLevels:128, nextLevel:130, canStartOlcer:131, finishOlcer:139
- **onuncu.ts** (167 satır) — 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Saf kural dosyası (DOM yok). İrbis Ana (köylüler Karakoncolos der) her yenilgide bir zayıf noktasını ele ve
  YAVRU_ID:12, IRBIS:13, GOREV:14, IRBIS_IZ:18, IRBIS_IPUCU:20, irbisYenilgi:27, KOYLU_ORAN:36, KOYLU_SAYI:37, KEFARET_VEDA:41, kefaretAdaylari:62, kefaretEsya:66, kefaretOde:70, KENDI_RUN:78, Pt:79, runSablonu:81, runDenetle:95, kendiRunuYukle:107, kendiRunuKaydet:108, Yavru:111, YAVRULAR:113, YAVRU_ESIK:118, yavruSeviye:119, YAVRU_GUN:121, YAVRU_GUC:122, yavruGun:123, yavruGuc:124, yavruBoy:125, YUKSEL:128, Parca:130, YavruPlan:131, IKILI:140, yavruSec:150, yavruPlan:156
- **pazar.ts** (21 satır) — Pazar tezgâhları: bir pazarın sattığı mallar tezgâhlara dağılır (content/pazar.ts). DOM yok.
  PazarTezgahi:4, pazarTezgahlari:6, satisToplami:16
- **pet.ts** (127 satır) — Evcil hayvan: yaşar, acıkır, keyfi değişir; bakım bağı büyütür, bağ yetenek açar. Bir seferde tek hayvan yanında gezer; evin varsa diğerleri evde yaşar. DOM yok
  Pet:10, petType:12, fill:15, companion:19, homePets:20, homeSlots:22, petMul:26, moodWord:30, perksOf:31, doing:33, tickPets:43, Act:58, feed:59, caress:70, play:77, rename:88, canAdopt:94, adopt:102, swapWithHome:110, sendHome:117, release:124
- **progression.ts** (144 satır) — Gerçekçi gelişim: yaptığın şeyde gelişirsin, özellikler birbirini besler,
  DEFERRED_CATEGORIES:17, GainReport:20, applyGain:23, ActivityCheck:39, canDoActivity:41, ActivityResult:64, doActivity:67, realUse:85, summarize:93, SleepReport:99, sleep:103, lastNight:135, sinceStart:137, eat:143
- **quests.ts** (167 satır) — Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
  npc:19, QuestView:21, questList:22, barikatYapildi:36, acceptQuest:38, RewardReport:54, completeQuest:55, teslimGerek:77, teslimBurada:81, teslimEt:85, isEnerji:115, walkQuest:117, itemName:131, QuestKind:134, questKind:136, gorevSeti:138, adimSeti:140, setIlerleme:142, KIND_ORDER:145, secimli:166
- **rastlanti.ts** (28 satır) — Rastlantı: kadim bir ahdin başı görevle gelmez; doğru yerde karşına çıkar (content/ahitler.ts AHIT_IZ). İki yol: Taşpınar'da etrafı ararken ("ara", engine/explo
  RASTLANTI_SANS:9, RASTLANTI_KESIN:11, bekleyenIz:17, rastlantiDene:21
- **relics.ts** (23 satır) — Kadim eşya kazanmak: seviyeye doğrudan, kalıcı sıçrama.
  hasRelic:8, grantRelic:10
- **rest.ts** (124 satır) — Uyku ve dinlenme: nerede uyuduğun önemli. Seni misafir eden birinin evinde güvenle dinlenirsin; çadırda ya da açıkta uyumak tehlikelidir (hırsız, kurt, soğuk, y
  Lodging:22, LODGINGS:23, lodgingAt:32, SleepKind:40, SleepOption:41, sleepOptions:42, campRisk:58, NightEvent:65, SleepResult:66, sleepAt:68, iyiMolaYeri:108, RestResult:109, rest:111
- **rng.ts** (14 satır) — Tekrarlanabilir rastgelelik (mulberry32). Savaş durumu tohumla birlikte kaydedilir.
  Rng:2
- **roomobj.ts** (106 satır) — Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde. Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çam
  ObjKind:7, RoomObj:8, ZoneKind:10, Zone:11, OBJ_INFO:13, AVIZE_R:21, BARUT_R:22, ZONE_R:23, ZONE_SECS:24, wallLength:26, WALL_GAP:27, FIRE_DPS:28, SLIP_SECS:29, MUD_PLAYER:30, OBJ_BAND:31, Cause:33, Reaction:34, reaction:36, bandOf:43, inObjBand:44, zoneEffect:47, PlaceArgs:55, placeObjects:58, PACK_MIN:78, ALFA_SPEED:79, FEAR_SECS:80, FIRE_RECOIL:81, isWolf:82, pickAlfa:84, flankSecs:88, FLANK_LAND:89, FLANK_TIME:90, DASH_MAX:94, LUNGE_GAP:96, raidPlan:98, RAID_PLANNED:102, CLEAN_LOSS:104, raidBonus:105
- **runes.ts** (59 satır) — Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu. Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × 
  OPERATORLER:10, Operator:11, KAYNAKLAR:13, Kaynak:14, KOSULLAR:16, KOSUL_CARPAN:17, TUT_SURE:18, Cumle:20, Derleme:21, Hata:22, Secenek:23, ayristir:27, derle:44
- **save.ts** (47 satır) — Offline kayıt: tarayıcı/uygulama deposu. Capacitor web görünümünde de kalıcıdır.
  load:8, save:15, reset:16, freezeSaves:24, encodeBackup:27, BackupInfo:30, decodeBackup:32, currentBackup:41, restoreBackup:44
- **scavenge.ts** (1245 satır)
  SpellKind:38, SPELL_KIND:39, scavSpellInfo:48, ROOM_W:57, EXIT_X:58, siteW:60, ROOM_WIDTHS:62, roomEdges:63, roomIndex:69, ladderAt:71, ScavSite:78, TIER_NAMES:87, SCAV_SITES:90, scavSite:124, SiteRule:126, SITE_RULES:127, siteRule:136, sitesAt:139, HarabeSave:142, harabeSave:143, layoutSeed:147, siteLevel:149, LOOT_MONEY:152, RENEW_DAYS:154, SiteReward:155, SITE_REWARDS:156, CHEST_ID:164, rewardFor:165, siteProgress:170, SCAV_ENERGY:175, canStartScav:176, step:190, SCAV_SHOTS_AT:192, ScavTraits:193, TraitLine:197, scavTraits:200, traitLines:218, FoundWeapon:236, FOUND_WEAPONS:237, LoadKind:247 … (+90)
- **secim.ts** (30 satır) — Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI, yan-hikaye.ts YAN_SECIM, chapters.ts ANA_SECIM). Final kanıtlarının so
  secimUygula:13, finalSecimIsle:25
- **ses.ts** (99 satır) — Kayıtlı efekt sesleri: hangi olay hangi kaydı çalar (src/assets/ses/efekt_<ad>.ogg, kaynaklar KAYNAKLAR.md). Kural tek yerde: bir büyü türü dört savaş sahnesind
  Kayit:7, BUYU_SESI:10, BILINMEYEN_BUYU:24, ATIS_SESI:26, ATES_UCUS:28, UCUS_ESIK:29, atisKaydi:31, buyuKaydi:36, DUNYA_SESI:41, perdeOyna:60, EN_COK_SES:63, AYNI_SES_ARA:64, calabilir:65, kayitSec:70, SesKanal:76, duzeyKazanc:78, KALP_ESIK:83, KalpDurumu:84, kalpDurumu:87, YON_EN_COK:94, ekranYon:95
- **session.ts** (178 satır) — Gerçek zamanlı çalışma oturumları, sıkıştırılmış: 1 gerçek saniye = oyunda 1 dakika. Oyunda 1 saat çalışma (gerçekte 1 dk) bir tam oturumun kazancını verir. Otu
  TIME_SCALE:20, SessionOption:22, SESSION_OPTIONS:23, Session:31, boostOf:33, roundsLeft:35, recordPlay:37, wounded:45, saatYaz:48, DINLENDIREN_CARPAN:50, SessionPlan:55, planSession:56, startSession:92, startCraft:98, sessionProgress:109, SessionResult:136, finishSession:138, fmtDur:169
- **siege.ts** (584 satır) — Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir. Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çe
  ARENA:32, CX:33, PLAYER_R:34, KURT_ISIRIK:36, SiegeWave:39, SiegeDef:40, Barricade:42, Foe:43, Zone:45, Arrow:46, SiegeFx:47, Siege:57, guardOf:118, weaponPower:119, barricadeBudget:121, createSiege:126, placeBarricade:146, removeBarricade:157, placePet:161, startWave:164, BOW_COOLDOWN:181, canShoot:182, shoot:190, SiegeSpell:203, siegeSpells:204, siegeTur:215, SiegeAim:217, spellAim:218, THROW_RANGE:224, wallLen:226, castThrow:237, castWall:243, cast:271, hepsiIner:345, ignite:347, step:357, restBetween:489, finishSiege:500, SIEGE_LEADER:520, MAX_ESCALATION:521 … (+5)
- **soundscape.ts** (87 satır) — Ses haritası: bulunduğun yerde hangi ortam kaydı ve hangi müzik çalar. Yalnız karar; çalma ui/feel.ts ve ui/music.ts içinde. Kaydı ya da müzik dosyası olmayan k
  ScapeKind:5, Scape:6, scapeOf:9, AmbId:17, AmbLayer:18, AmbTek:20, AmbPlan:21, ambientPlan:27, savasPlan:52, playableLayers:66, MusicContext:69, musicCandidates:74, pickTrack:83
- **spellfx.ts** (154 satır) — Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe). Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILD
  BoltStyle:11, boltStyle:15, WET_SECS:31, ECHO_MUL:33, ECHO_DELAY:34, PATLAMA_R:35, UCUS_SN:38, ucusSn:39, ucar:41, BOUNCE_MUL:42, BOUNCE_RANGE:43, BOUNCE_HEX:44, FoeState:45, Combo:46, wets:47, bounces:48, combo:49, fxKind:56, ITME:64, ITME_HEX:65, KAYA_SERSEM:67, PERDE:69, TUR_HASAR:71, itilmis:73, Renk:79, MADDE_RENGI:81, buyuRenk:92, WALL_BOUNCE_MUL:98, MAX_WALL_BOUNCES:99, ROOM_CEIL:100, WPt:103, WSeg:104, HALKA_YARICAP:105, wallParcalari:107, KALICI_CARPAN:126, HALKA_HEX:133, ATES_HALKASI:134, YayilanHalka:135, halkaR:137, halkaBitti:138 … (+2)
- **state.ts** (182 satır) — Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
  SAVE_VERSION:11, DAY_START_HOUR:12, DAY_MINUTES:13, NIGHT_START:14, AttrState:16, LogEntry:22, QuestState:23, GameState:25, newGame:112, migrate:129, level:156, repOf:158, addRep:159, clock:166, hourOf:171, minutesLeft:172, isNight:174, minutesToDark:176, log:178
- **stealth.ts** (207 satır) — Gizlenme (gerçek zamanlı): aşağıdan başlarsın, yukarıdaki hedefe görünmeden varmalısın. İnsanlar gözle görür (önlerinde bir görüş konisi; gece kısalır), kurtlar
  FIELD:15, PLAYER_R:16, Block:17, Watcher:18, StealthGoal:25, StealthFx:26, Stealth:27, stealthSkill:37, createStealth:44, lineOfSight:100, inBush:103, sight:105, canSee:110, canSmell:118, moveTo:126, stop:127, throwStone:129, stepStealth:139, suspicion:191, finishStealth:194
- **story.ts** (44 satır) — Hikâye ilerleyişi: kilometre taşları koşulları sağlanınca açılır ve etkilerini uygular.
  advanceStory:10, openSideStories:33, currentChapter:37, nextMilestone:40
- **synthesis.ts** (151 satır) — Büyü sentezi kuralları: çizilen element işaretlerinden madde, son işaretten biçim; ikisinden büyü. Keşif: yeni bir hücre ilk kez başarıyla yapılınca deftere yaz
  elementName:17, matterOf:20, cellSpellId:29, spellSequence:33, SynthResult:39, synthesize:41, discover:52, discovered:58, EXPERIMENT:63, KAVRAYIS:64, isaretOkundu:66, deneyBedeli:70, deneyIlerleme:77, deneyKazanc:79, ExperimentResult:83, experiment:84, cizimDeneyi:106, cellCount:113, pageFound:116, pageSolved:117, pagesAt:119, pagesWaiting:121, takePage:122, kadimDiziler:129, cizimIsaretleri:134, kadimHemen:141, cizimdenBuyu:145
- **tanidik.ts** (14 satır) — Defterdeki Tanıdıklar: kim görünür, kim tanınır. Kural tek yerde (ui/screens.ts defterScreen okur). - Tanıştığın kişi (metNpcs: görev verdi, sahnede karşılaştın
  TanidikDurum:8, tanidikDurum:9
- **tattoo.ts** (93 satır) — Dövme sistemi (Faz 5): rünleri derine yazarsın. Yer sayısı hikâyeyle açılır; iki kalıp vardır. · Lonca kalıbı: hızlı güç, ama her gün dünyaya borç yazar; G17–19
  Kalip:13, Dovme:14, YERLER:16, ELEMENT_RENK:22, renkOf:23, DOVMECI_YER:24, FIYAT:25, SILME_FIYAT:26, LONCA_GUC:27, yerSayisi:30, dovmeler:34, bosYer:35, loncaKilitli:37, dovmeYaptir:39, dovmeSil:54, LONCA_SONME:64, loncaSonme:65, dovmeGuc:69, toplamDovmeGuc:73, dovmeCarpan:75, DOVME_ELEMENT:77, dovmeEslesme:78, dovmeBuyu:90, dovmeGun:92
- **thresholds.ts** (99 satır) — Eşikler: bir özellik belli bir seviyeye gelince açılan somut şey. Yeni kural yok; oyunda zaten var olan kapılar (zayıf noktalar, el işi, yapılar, büyüler, harab
  Threshold:14, allThresholds:25, met:52, crossedThresholds:61, nextThreshold:76, CORE_ATTRS:87, attrShown:92
- **timing.ts** (139 satır) — Zamanlama ve mini oyun hesapları (DOM yok). Oyuncunun eli ustalaştıkça değil, karakterin becerisi arttıkça "doğru an" genişler: refleksi yüksek karakterde savuş
  MiniKind:8, MINI_NAMES:25, miniFor:29, BECERI_TAVAN:33, skillEase:36, miniEase:42, Grade:45, grade:50, HEDEF_PAY:59, DODGE_MINI_ISABET:62, ZAYIF_NOKTA_ISABET:64, IYI_HAMLE:66, seriKesin:69, seriSayac:71, attackWindow:76, attackTimingMods:85, dodgeWindow:94, dodgeMods:101, dodgeMod:109, rhythmScore:113, sessionRounds:127, MAX_FOCUS_BONUS:129, sessionBoost:134
- **trade.ts** (281 satır) — Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir. Yolun tehlikesi yola çıkmadan görünür: izci 
  CaravanDurum:20, Caravan:21, TradeState:25, tradeOf:27, tradeOpen:30, postAt:32, openPosts:37, goodValue:43, buyPrice:47, routeDanger:49, sellTotal:53, capacity:60, nextCartCost:61, buyCart:62, cartsBusy:71, cartsFree:72, guardPower:77, ambushChance:83, repelNeed:85, routeAmbush:87, routeNeed:90, muhafizUcret:92, CaravanOpt:94, CaravanPlan:95, planCaravan:96, beklenenKar:124, oyuncuGucu:132, sendCaravan:136, CaravanReport:149, satVaris:164, nightlyTrade:186, kurtarmaPlan:220, kurtarmayaGit:236, kurtarmaSonuc:241, hasPaper:253, papersAt:255, buyPaper:256, feastHere:268, feast:273
- **travel.ts** (100 satır) — Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
  place:14, here:15, MIN_PER_UNIT:18, isOpen:21, arrive:23, route:31, TravelPlan:53, planTravel:54, travel:72, activityPlace:84, activityOpen:90, activityHere:95, npcHere:98, peopleAt:99
- **unlocks.ts** (72 satır) — Sistemlerin kademeli açılışı ve tanıtımı: her sistem kendi hikâye anına kadar görünmez; açıldığı an deftere bir kez "Yeni sayfa" olarak işlenir (arayüzde storyT
  Unlock:11, UNLOCKS:20, isUnlocked:52, acik:54, ACILIM_BAYRAK:59, acilimGoc:60, newUnlocks:67
- **usta.ts** (32 satır) — Usta işi: Demirci Kemal kuşandığın silahı parayla yeniden döver. Geç oyunda biriken para güce dönüşür. Her kademe kalıcı +%5 silah hasarı; kademeler hikâyeyle a
  USTA_YER:8, USTA_KADEME:10, ustaSeviye:16, ustaPay:17, ustaSiradaki:18, ustaYapilir:19, ustaIsi:27
- **yan-odul.ts** (173 satır) — Yan oyun ödülleri: başlık ekranındaki yan oyunlar (Sonsuz gece, Kart düellosu, Kervan kaçışı, Derin harabe) ana oyuna az bir şey getirir. Küçük ödül bakır ve sa
  YanOyun:13, YanKayit:14, GUNLUK:16, BUYUK_HER:18, Odul:20, Verilen:21, odulVer:24, emanet:30, emanetKoy:31, emanetAl:33, emanetVar:39, basariSay:42, yanKayit:50, buyugeKalan:52, buyukHakVer:54, OdulTanim:63, YAN_ODULLER:65, buyuAdayi:92, buyuAtlat:103, tanimSecenek:110, siraSecenekleri:118, ODUL_SILAH:126, ODUL_YAY:127, BuyukSecenek:128, buyukSecenekler:137, buyukAl:153, esikOdulu:168
- **yemek-oyun.ts** (49 satır) — Yemek yapma mini oyununun puanları (çizim ui/mutfak-view.ts). Her adım tarifin gerçek işidir; puan 0–1. El alışkanlığı (ease 0–0.3) pencereleri genişletir. DOM 
  dograPuan:7, yogurPuan:13, YIRTIK:17, acPuan:18, eklePuan:23, aralikPuan:25, karistirPuan:27, KAVUR:32, kavurIlerle:34, kavurPuan:35, ALTIN:37, yuzPuan:38, yemekPuani:44
- **yemek.ts** (196 satır) — Yemek: öğün saatleri, tok tutma süresi, enerji ve açlık çarpanı, ocak ve kamp, pişirme (docs/yemek-plani.md). Kural tek yerde: bütün açlık ve yorgunluk düşüşler
  saatDk:13, mutlak:15, Ogun:17, OGUNLER:18, ogunVakti:24, TOKLUK:27, ATLANDI:35, Mide:37, Mutfak:38, mutfakOf:49, tokMu:52, atlananOgun:54, mideCarpan:60, aciktir:65, yor:69, yiyecekTuru:75, KALITE:82, kaliteAdi:83, kaliteCarpan:87, YemeSonuc:89, ye:91, ziyafetKur:112, tarifAcik:119, tarifBilinir:120, ogrenilebilir:121, tarifOgren:124, Ocak:130, ocakBurada:132, kampKurabilir:138, kampKur:145, pisirebilir:153, elAliskanligi:164, PisirSonuc:166, pisir:168, tazeIsaretle:182, bozulmaGunu:187
- **yer-duzeni.ts** (55 satır) — Bir yerin düzeni: placeActions'ın döndürdüğü işler ana listeye ya da yerin köşelerine (Konak, Ocak, Pazar, İlan tahtası, Örs, İşaretler, Çalışma) dağılır. Ana l
  Kose:10, YerDuzeni:11, koseOf:14, koseSahibi:28, dilimOf:32, kisiSozu:37, yerDuzeni:48
- **yol.ts** (82 satır) — Yolda karşına çıkanların bedeli ve hatırası (DOM yok): kaybedilen yol savaşı, muhtara ayrılan bakır, cebe konan bakır, yardım edilen yaşlı kadın, ıslak uyku, ge
  YolHafiza:12, yolOf:13, KAYIP:16, yaraCarpan:18, yolKaybi:20, ISLAK:31, yolUyku:32, KOY:41, SAHIP_SORAR:42, koyeVaris:44, yolAnahtar:58, KURT_KALIR:59, yolKurdu:61, geriKacisSans:65, tokezSans:66, secimRiski:68
- **zorluk.ts** (33 satır) — Zorluk: dört mevsim. Güz bugünkü (eski) oyundur; Yaz ve Bahar kolaylaştırır, Kış sertleştirir. Hikâye, ödül ve fiyat değişmez; yalnız tehlike ve dayanıklılık. K
  Zorluk:7, ZorlukAyar:8, ZORLUKLAR:18, ZORLUK_SIRA:24, zorluk:26, dusmanSayisi:28, zorlukPay:30, yenilgiCan:32

## src

- **fatal.ts** (75 satır) — Telefonda bir şey ters giderse boş ekran yerine ne olduğunu gösterir. Ayrıca açılışta arayüzün gerçekten ekranda olduğunu denetler; değilse tanı bilgisini göste
  showProblem:10, installErrorScreen:30, checkLayout:61
- **main.ts** (49 satır)
- **notify.ts** (35 satır) — Telefon bildirimi: çalışma/el işi bittiğinde haber verir (uygulama kapalı olsa da). Eski APK'da eklenti yoksa sessizce atlanır.
  notifyAt:9, clearNotify:27
- **update.ts** (128 satır) — Açılışta güncelleme: GitHub'daki son sürümü kontrol eder. - Yeni web paketi (dist.zip) varsa indirip uygular; uygulama bir kez yeniden yüklenir. - Yeni yerel sü
  RELEASE_REPO:9, APP_VERSION:10, APK_URL:11, newer:16, UpdateStatus:24, lastUpdateStatus:26, updateLog:28, note:29, markReady:38, UpdateHooks:51, checkForUpdates:79
- **vite-env.d.ts** (4 satır) — / <reference types="vite/client" />

## src/i18n

- **index.ts** (49 satır) — Dil: oyuncuya görünen her metin _t ile geçer. Anahtar Türkçe metnin kendisidir (kaynak dil Türkçe); şablondaki ${…} yerleri {0}, {1}… olur. Çeviriler src/i18n/<
  Dil:8, DILLER:9, DIL_ANAHTAR:10, dilNe:24, dilAyarla:26, _t:37, yerel:44, basHarf:46, cevrildi:48

## src/ui

- **anim.ts** (38 satır) — Hareketli çizimler: "anim_<ad>.webp" 2×2 kareli bir sayfadır (soldan sağa, yukarıdan aşağıya 4 kare). anim_kahraman_yuru  – kahraman yürüyüşü          anim_kahr
  hasSheet:12, Quad:13, quad:15, quadG:20, walkFrame:25, bowFrame:27, gait:29, drawQuad:34
- **animseq.ts** (27 satır) — Sekanslı animasyonlar: Gifer paketinden gelen ızgaralı sayfa + kare sırası ve süreleri (src/content/anim-sekanslar.json, 0-tabanlı). Saf mantık (DOM yok): zaman
  Sekans:5, DURMA_SEKANSLARI:8, sekansVar:9, SEKANS_OLCEK:11, oynatmaListesi:13, sekansSuresi:18, sekansKaresi:20, rastgeleTekrar:26
- **app.ts** (1126 satır) — Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
  startApp:117
- **art.ts** (68 satır) — Çizilmiş görseller: src/assets/art altındaki dosyalar ada göre bulunur. portre_<npc>.webp, yer_<yer>.webp, esya_<eşya>.webp Görseli olmayanlar sketch.ts'teki es
  artUrl:11, personPic:14, itemPic:22, relicPic:29, structPic:35, motherPic:41, placePic:47, spriteHtml:56, petArt:61
- **bag-ciz.ts** (100 satır) — Çevre büyüsünün ısı bağları: dört savaş sahnesi (altıgen, barikat, nöbet, harabe) bağı aynı çizer (kural engine/bag.ts). Titrek mürekkep çizgisi, akış yönünde o
  DUGUM_RENK:7, bagCizgisi:11, dugumHalkasi:30, kiragi:35, cevreNesnesi:43, Cekis:65, CEKIS_MS:67, cekisEkle:68, cekisCiz:77
- **battle-render.ts** (574 satır) — Savaş haritası çizici: eğik (3/4) bakış, ayakta duran figürler, arazi nesneleri ve canlandırmalar. Savaş ekranı ve hazırlık ekranı aynı çiziciyi kullanır.
  MapView:23, Overlay:32, MapRenderer:46
- **battle-view.ts** (449 satır) — Savaş ekranı: canlı harita (battle-render) + alt panelde düşman eskizi, olasılıklar ve hamleler. Motor her eylemde olay üretir; burada sırayla canlandırılır, bi
  openBattle:36
- **buyu-resim.ts** (48 satır) — Büyüler sayfasındaki küçük resimler: her büyü savaşta nasıl görünüyorsa öyle çizilir (aynı boya, alev ve şimşek çizimleri). Kural tek yerde: tür ve renk engine/
  buyuResmi:14, buyuResimleriCiz:41
- **daylight.ts** (67 satır) — Gün ışığı: oyun saatine göre arayüzün renkleri kademeli değişir. Şafakta açılır, akşam önce sıcak alacakaranlığa sonra geceye kararır.
  darkness:22, phase:30, PHASE_ICONS:39, applyDaylight:48
- **derin-view.ts** (66 satır) — Derin harabe ekranı (yan oyun): giriş, her derinlik bir harabe araması (scav-view.ts openScav). Harabenin sağ ucundaki merdivenden inersen oyundan çıkmadan sıra
  openDerin:16
- **diyar-screen.ts** (154 satır) — Diyar sayfası: rütbe, ev, işletmeler, adamlar, görev panosu. Karar sayfası.
  diyarScreen:24
- **etki-hud.ts** (37 satır) — Oyuncunun durum etkileri sağ üstte (engine/etkiler.ts): dört savaş sahnesi aynı rozetleri gösterir. Rozete dokununca ne yaptığı yazar. Her karede yeniden çizmem
  etkiHudHtml:17, etkiHudBagla:21
- **feel.ts** (349 satır) — His: ses efektleri, ortam sesi ve titreşim. Dünya sesleri (vuruş, büyü, para…) gerçek kayıttır (src/assets/ses/efekt_*.ogg, hangi olayın hangi kaydı çaldığı eng
  woodHit:58, buyuSesi:91, atisSesi:96, Sfx:98, sfx:100, Buzz:152, buzz:153, ambientAvailable:171, ambience:220, sceneAmbience:228, bellCue:235, harabeAudio:258, travelSteps:273, stepsBurst:287, harabeSteps:292, howl:294, oneShot:300, audioOut:305, kalp:321, unlockAudio:338, note:344
- **fire-fx.ts** (42 satır) — Mürekkep ve sulu boya alev: barikat savaşında, nöbette ve ateş şeritlerinde aynı çizim. Sıcak hale, kavrulmuş toprak, titreşen dört alev dili, sarı öz; ara ara 
  Ember:3, drawFlames:5, drawEmbers:21, drawAtesHalkasi:30, drawAtesCephe:38
- **foe-pose.ts** (53 satır) — Tek karelik düşman çizimlerini canlandırır (yürüme sekmesi, saldırı öncesi çömelme, saldırıda atılma, darbede geri savrulma). Saf hesap: çizim tarafı sonucu tuv
  Pose:6, PoseIn:7, attackFrame:22, REST:31, foePose:32
- **gece-view.ts** (625 satır) — Sonsuz gece (yan oyun): giriş sayfası, koşu ekranı, sonuç. Kurallar engine/gece.ts'te; burada çizim ve dokunma. Yürümek: arenada parmağını sürükle (sanal çubuk)
  openGece:37
- **gesture-view.ts** (481 satır) — Savaşta parmak hareketleri: kurdun üstünden kesik çekmek, atılan kurttan kaçmak, büyünün işaretini çizmek, kurdu sürükleyip itmek. Hepsi kısa bir katmanda oynan
  FoeArt:87, foeArt:88, slashPrompt:107, dodgePrompt:192, runePrompt:263, castDrawPrompt:304, pushPrompt:357, bowPrompt:387, kendiRunPrompt:448
- **guide.ts** (32 satır) — İlk girişte öğüt: konuşanın portresi, sayfa sayfa kısa cümleler, en sonda "Başla". Bir kez gösterilir (s.story.flags.ogretici_<anahtar>); sonra doğrudan oyuna g
  withGuide:10
- **ilk-kavga-view.ts** (47 satır) — Açılış kavgası ekranı: sahnenin içinde, savaştaki aynı parmak hareketleriyle (kaç, kes) oynanır. Kural ve satırlar engine/ilk-kavga.ts içinde; burada yalnız sır
  KavgaOpts:9, playKavga:20
- **intro.ts** (35 satır) — Giriş görselleri: çizilmiş sahne görseli varsa o, yoksa titrek çizgili eskiz (ana menüde kullanılır). Oyunun açılışı artık sahne olarak oynar: content/scenes.ts
  art:7
- **kart-fx.ts** (154 satır) — Kart düellosu efektleri (tuval): alev topu (fire-fx.ts ile, barikat ve nöbetteki alevin aynısı), ok, buz, kaya, su, rüzgâr mermileri; ısırık, pençe, kılıç, yumr
  Nokta:6, MERMI:12, MERMI_SN:13, mermiCiz:16, vurusCiz:52, simsekCiz:102, sifaCiz:115, zirhCiz:121, sayiCiz:128, fxIkon:135
- **kart-view.ts** (282 satır) — Kart düellosu ekranı (yan oyun): rakip seçimi ve deste önizlemesi; masa (üstte rakip, altta sen), elin altta. Kartına dokun: seçilir; yine dokun ya da masana do
  kartYazi:23, gucYazi:42, kartHtml:52, openKart:59
- **kazik-ciz.ts** (42 satır) — Kazık barikat çizimi: barikat savaşında ve nöbette aynı. İki yatay kütük, düşmana doğru eğik, ucu sivriltilmiş kazıklar; yerde gölge. Hasar aldıkça kazıklar eks
  KazikRenk:3, kazikCiz:12
- **kervan-view.ts** (482 satır) — Kervan kaçışı ekranı (yan oyun): kamera arabanın arkasında (üçüncü şahıs); yol ufka doğru daralır, engeller ufuktan üstümüze gelir. Kurtlar, sonra atlı haydutla
  openKervan:29, kervanKacisiOyna:76
- **lightning.ts** (81 satır) — Şimşek efekti: kırılan ana hat + dallar, üç katman parlama, vuruş patlaması, kıvılcım. Geometri saf ve tohumludur (test edilir); çizim canvas'a eklemeli (lighte
  Pt:3, Bolt:4, bolt:16, chain:29, skyBolt:35, BoltFx:37, boltLife:40, drawBolt:42, Impact:51, impact:52, drawImpact:55, chainFx:69, skyFx:75
- **mangala-view.ts** (137 satır) — Mangala masası: defter sayfasına çizilmiş tahta, iki sıra kuyu ve iki hazine. Kendi kuyuna dokun: taşlar teker teker düşer. Kural ve rakibin aklı engine/mangala
  MangalaEnd:15, openMangala:136
- **map-view.ts** (326 satır) — Dünya haritası: elle çizilmiş ülke haritası, sürükle/yakınlaştır, yer seçimi ve yürüyüş canlandırması.
  MapHooks:101, mountMap:110
- **minigame.ts** (930 satır) — Mini oyunlar: çalışma oturumunda "odak turu". Her iş kendine benzer bir oyunla oynanır (~20 sn), sonuç 0–1. Kolaylık (ease) karakterin becerisinden gelir: pence
  MiniOpts:20, playMini:874
- **music.ts** (50 satır) — Müzik: src/assets/music altındaki dosyalar ada göre bulunur (muzik_<bölge>.ogg gibi; ayrıntı README.md). Dosya yoksa sessiz kalınır. Parça kesintisiz döner, böl
  availableTracks:11, playMusic:36
- **mutfak-view.ts** (360 satır) — Yemek yapma mini oyunu: tarifin adımları sırayla oynanır (doğra, yoğur, aç, ekle, kavur, karıştır, kaynat, çevir). Her adım gerçek işin hareketidir; puanlar eng
  nasilYapilir:252, playYemek:296
- **nobet-view.ts** (566 satır) — Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler. Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart se
  lootText:37, openNobet:72, openNobetHub:565
- **olcer-view.ts** (87 satır) — Ölçer işi ekranı: annenin defterinden bir sayfa gibi çizilmiş ısı ağı. Bir yere dokun (kaynak), sonra yolla bağlı bir komşuya dokun: bir birim ısı taşınır. "Ölç
  OlcerEnd:13, openOlcer:86
- **orientation.ts** (33 satır) — Ekran yönü: uygulama dikey kilitli başlar (AndroidManifest). Harabeye girince ekran kendiliğinden yana döner (yatay kilit; telefon hangi yana çevrilirse), çıkın
  lockLandscape:23, rotateFree:28, lockPortrait:30
- **pazar-view.ts** (80 satır) — Pazar: tezgâhlar yan yana bir çarşı şeridinde durur; birine dokununca malları tezgâhın üstünde büyük resimlerle görünür. Bir mala dokunmak satın almaz: mal kart
  pazarHtml:34, malKarti:64
- **plan-view.ts** (115 satır) — Savaş öncesi hazırlık: araziyi oku, zamanı ve giriş noktasını seç, tuzak kur, meşale al. Her seçimin getirdiği avantaj/dezavantaj anında görünür; plan savaşı ge
  openPlan:18
- **saat-kadran.ts** (57 satır) — Saat kadranı (uyu ya da dinlen): 24 saatlik defter çizimi. Gece yarısı altta, öğlen üstte; ibreyi sürükleyerek uyanacağın ya da dinlenmeyi bitireceğin saati seç
  saatStr:17, kadranIbre:33, kadranHtml:40, kadranBagla:44
- **scav-view.ts** (692 satır) — Harabe araması ekranı: yan kesit, çok katlı yapı. Dokun: oraya yürür; mercek simgesine dokun: arar; çıkışa varınca çıkarsın.
  openScav:128, openScavHub:691
- **scene-view.ts** (230 satır) — Sahne oynatıcı: hikâyenin büyük anlarını sinema gibi gösterir. Karanlık zemin, üstte ve altta şerit, yavaşça yakınlaşan görsel, satır satır beliren yazı, sahnen
  SceneOpts:12, playScene:16
- **screens.ts** (892 satır)
  UiState:62, gainList:73, Vital:83, vitals:84, Alert:95, alerts:96, DARK_WARN_MIN:113, timeNote:115, statusBar:124, nextCard:150, defterScreen:231, vucutScreen:367, cantaScreen:400, calisScreen:485, sessionSheet:531, KIND_NAMES:590, setChip:592, gorevlerPage:598, saglarHtml:645, pazarSection:658, runeSvg:729, ADIM_ADI:852, mideNotu:854, mutfakSection:862
- **seek-view.ts** (114 satır) — Etrafa bak: yer resminin içine saklanmış şeyleri mercekle bulma oyunu. Mercek parmağını izler; içinde saklı şeyler büyür ve belirginleşir. Bırakırken merceğin o
  openSeek:21
- **session-view.ts** (95 satır) — Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
  openSessionSheet:14, openSessionRun:39
- **settings.ts** (33 satır) — Oyuncu ayarları (kayıttan ayrı tutulur; yeni oyun başlatmak ayarları silmez).
  Settings:3, VolSetting:5, BoolSetting:6, settings:11, saveSettings:16, applySettings:17, animScale:21, dilSec:29
- **siege-view.ts** (365 satır)
  openSiege:364
- **sketch.ts** (446 satır) — Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi. Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
  esc:10, roughPath:15, roughEllipse:26, inkBar:33, portrait:45, WOLF_OUTLINE:62, wolfSketch:63, HUMAN_OUTLINE:90, humanSketch:116, bodySketch:159, ICONS:208, SEG_ICONS:221, DEFTER_ICONS:235, KOSE_ICONS:253, itemIcon:264, VITAL_ICONS:330, ACT_ICONS:341, STRUCT_ICONS:372, SET_ICONS:381
- **spell-paint.ts** (273 satır) — Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat, nöbet, harabe). Ateş ve şimşek kendi dosyaları
  Boya:6, BOYALI:8, YERINDE:10, AHIT_TAMAM:12, ahitGorunus:13, boyaSure:14, boyaEkle:18, boyaCiz:22, Ucus:125, UCUS:127, ucusSure:128, ucusEkle:131, ucusNokta:136, ucusCiz:140
- **stealth-view.ts** (192 satır) — Gizlenme ekranı: parmağını basılı tut, oraya doğru sinsice yürürsün; bırakınca durursun. "Koş" hızlı ama sesli. "Taş at": dokunduğun yere taş düşer, yakın bekçi
  openStealth:191
- **title.ts** (149 satır) — Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
  TitleOpts:13, showTitle:15
- **trade-view.ts** (93 satır) — Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
  openCaravan:18
- **yan-odul-view.ts** (55 satır) — Yan oyun ödüllerinin görünüşü: ana oyuna götürülen küçük ödül, büyük ödül seçimi, emanet sandığı (çanta ekranında). Kural engine/yan-odul.ts.
  esyaYazi:13, verilenHtml:16, buyukHtml:25, buyukSec:33, buyukBagla:40, emanetHtml:49
