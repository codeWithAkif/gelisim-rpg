# Kod haritası

Otomatik üretilir: `node tools/harita.mjs`. Elle düzenleme. Dosya, satır sayısı, görevi (dosyanın ilk yorumu) ve dışa aktardığı adlar (`ad:satır`).

## src/content

- **ahitler.ts** (874 satır) — Ahitler: ilk Ölçer Temür'ün izi (docs/ahitler.md). Her kadim büyü, bin yıl önce verilmiş bir sözün nişanıyla gelir. Üç adım: eşyayı bulmak (ah_*_bul), büyüyü bi
  Ahit:13, AHITLER:24, AHIT_RELICS:40, AHIT_SECIM:51, AHIT_SPEAKERS:58, AHIT_QUESTS:66, AHIT_MILESTONES:237, AHIT_SCENES:873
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
- **gorev-setleri.ts** (20 satır) — Görev setleri: hangi hikâyeyi takip ettiğin bir bakışta anlaşılsın. Her setin adı, kısa tanımı ve rengi; simgesi ui/sketch.ts SET_ICONS. Yan hikâye dizileri (ya
  GorevSetId:4, GorevSeti:5, GOREV_SETLERI:6, DIZI_ONEK:17, diziOf:19
- **guides.ts** (44 satır) — İlk girişte kısa öğütler: barikat, gizlenme, harabe ve Ölçer işi. Sayfa sayfa gösterilir, bir kez. Kim söylüyor, hangi portreyle. Savaştaki adım adım dersler (H
  Guide:4, GUIDES:5
- **hunt.ts** (10 satır) — Av: hikâyeden bağımsız, istediğin zaman çıkıp yabanda dövüşmek (altıgen savaş, barikat ya da gizlenme). Yalnız vahşi yerlerde; her sefer biraz zaman ve enerji a
  Hunt:4, HUNTS:5, HUNT_MINUTES:9
- **kervan.ts** (66 satır) — Kervan yolunun çevresi: haydut yatakları, at ve kiralık muhafızlar. Kurallar engine/haydut.ts, engine/at.ts ve engine/trade.ts içinde. Editörde karşılığı yok.
  Kamp:10, KAMP_DOLMA:14, KAMPLAR:15, kamp:29, BASKIN_DAKIKA:31, KAMP_YERLERI:33, kampYollari:42, AT:50, KURTARMA:59, MUHAFIZ:63, ESLIK_YAVAS:65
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
- **onuncu-ahit.ts** (151 satır) — 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Ana hikâyeden bağımsız, Taşpınar'da başlayan bir yan dizi. Ardıçtepe'ye her gece Karakoncolos iner; aslında
  ONUNCU_NPCS:13, ONUNCU_NPC_PLACE:16, ONUNCU_SPEAKERS:17, ONUNCU_RELICS:22, ONUNCU_QUESTS:28, ilkAhitTamam:46, ONUNCU_MILESTONES:49, ONUNCU_SCENES:82
- **pets.ts** (26 satır) — Evcil hayvan türleri: kim ne iş görür, nereden alınır. Köpek hikâyeden (Hasan), diğerleri yavru olarak alınır. Savaşta kullanılan istatistikler ENEMIES içine de
  PetType:6, PET_TYPES:12
- **relics.ts** (41 satır) — Kadim eşyalar: nadir bulunan, bulununca güçte ani sıçrama yaratan eşyalar. Etkileri kalıcıdır ve doğrudan seviyeye eklenir (çalışmanın azalan getirisi işlemez).
  Relic:7, RELICS:8
- **scenes.ts** (1261 satır) — Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatı
  MOTTO:7, Voice:9, AmbCue:10, Beat:11, kosul:26, GEREK_NOT:28, acBeats:30, Spot:33, Scene:34, sahneSec:67, SCENES:71, SPEAKERS:1228, sisSides:1248, fill:1260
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
- **world.ts** (297 satır)
  ItemKind:9, GameItem:10, GAME_ITEMS:26, Craft:65, CRAFTS:67, SHOP:73, MARKETS:75, CONFIG_PRICES:81, CONFIG_WEAPON_DAMAGE:84, CONFIG_ARMOR:85, Npc:87, NPCS:88, teacherOf:96, Terrain:98, TerrainInfo:99, TERRAIN:100, WeakPoint:111, FoeWords:112, WOLF_WORDS:113, EnemyDef:114, ENEMIES:121, AMBUSH_MAP:141, QuestDef:143, QUESTS:165, MapStart:227, BattleMap:228, MAPS:230, MAP_CHARS:290
- **yan-hikaye.ts** (539 satır) — Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar. Gece Kedileri (Karaçam, hırsızlar loncası): yo
  YAN_NPCS:23, YAN_NPC_PLACE:27, YAN_QUESTS:31, YAN_RELICS:115, YAN_SECIM:124, YAN_MILESTONES:141, YAN_SPEAKERS:195, YAN_SCENES:202
- **yemek.ts** (233 satır) — Mutfak: malzemeler, kap kacak, pişmiş yemekler, tarifler, ocaklar (kural engine/yemek.ts; plan docs/yemek-plani.md). Her tarifin adımları gerçek yapılışıdır: ba
  Tokluk:8, Kap:9, AdimTur:10, Adim:11, Tarif:24, TARIFLER:85, tarif:220, HAZIR_OCAK:223, KAMP:231, KAP_ADI:232

## src/engine

- **actions.ts** (172 satır) — Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
  PlaceAction:36, placeActions:42, nextHint:109, NextStep:119, nextStep:122
- **ahit.ts** (33 satır) — Ahitler: kadim büyülerin kökü (docs/ahitler.md). Her kadim eşya, ilk Ölçer Temür'ün bir ahdinin nişanıdır. Üç adım: eşyayı bulmak (bir görev), büyüyü bir süre k
  AHIT_ESIK:9, AHIT_GUC:11, ahit:14, ahitOfSpell:15, ahitBulundu:16, ahitCagri:18, ahitTamam:19, ahitGuc:21, tamamTurler:25, ahitSayac:29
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
- **buyugelisim.ts** (64 satır) — Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır. Kural tek yerde: dört savaş sahnesi (altıgen, bari
  ESIK:10, SV_MAX:11, SV_GUC:12, SV_DOLMA:13, Yetenek:14, YetenekBilgi:15, yetenekler:31, buyuPuan:37, svOf:38, buyuSv:39, acikYetenek:41, yetenekVar:42, buyuGuc:44, buyuDolma:45, buyuKaydet:47, buyuSay:55, buyuBosalt:56, GENIS_R:59, zincirEk:60, alanKat:61, sureKat:62, etkiKat:63
- **cevirmen.ts** (52 satır) — Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı). Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini 
  Cevri:34, cevir:38
- **coach.ts** (67 satır) — İlk savaşta Hasan'ın dersi: oyuncu bir şey yaptıkça bir sonraki adıma geçilir. DOM yok; balon ui/battle-view.ts içinde.
  CoachStep:3, CoachEvent:5, CoachLine:7, coachLine:9, coachNext:21, coachLearned:32, SpellStep:35, SpellEvent:36, spellCoachLine:37, spellCoachNext:46, caravanTip:58
- **combat.ts** (896 satır) — Altıgen haritada sıra tabanlı taktik savaş. Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler. Kritik vuruş: silah ustalığı + 
  Weather:28, XY:29, Unit:30, BattleEvent:38, Battle:56, key:85, inside:86, neighbors:87, dist:92, behind:97, planar:102, WIND_NAMES:103, Scenario:107, Plan:108, DEFAULT_PLAN:109, foeWords:112, cap:113, makeScenario:117, PrepOption:129, prepOptions:130, doPrep:144, prepDone:152, planCost:155, Advice:164, assessPlan:166, player:207, allies:208, enemies:209, unitAt:210, unitById:211, maxHp:213, enemySpots:223, createBattle:237, weatherEnv:301, ctxAt:308, moveRange:314, sightRange:319, visible:325, knownWeakPoints:332, discoverable:337 … (+38)
- **config.ts** (94 satır) — Config editöründen gelen oyun config'inin tipleri ve hızlı erişim indeksleri.
  Link:8, Attribute:9, Activity:17, Derived:23, Environment:27, Item:31, Category:36, Giver:37, Importance:38, RepDim:39, Element:40, Combo:41, Spell:42, GameConfig:44, Config:51, config:93
- **curve.ts** (97 satır) — Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu. Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu
  EGRI:11, GOREV_SAYISI:16, egriNo:20, hedefZorluk:28, hedefGuc:29, hedefFark:31, GUC_OZELLIKLERI:34, GUC_OLCEK:35, MIKRO:37, DON_MIKRO:38, mikroGuc:39, oyuncuGucu:41, Gorev:47, GOREVLER:57, gorevNo:67, SURU_ISABET:74, suruIsabet:75, KANAMA:77, kanamaPayi:79, ZIRH_TABAN:81, zirhliIsirik:82, ARKADAN:84, ZORLUK_ADIM:85, ERKEN_ZAYIF:87, erkenCarpan:88, zorlukOlcek:89, GUC_HISSI:95, gucCarpan:96
- **derived.ts** (59 satır) — Türetilmiş değerler (kritik, kaçınma, isabet…) = taban + Σ katsayı × özellik, sonra ekipman bonusu, sonra ortam yüzdesi. Anatomi bilgisi hedefin türüne göre seç
  Context:7, envPct:16, effectiveAttr:28, DerivedBreakdown:33, derived:35, maxMana:56
- **don.ts** (5 satır) — Eski DÖN rününün oyundaki izi: Lonca'nın yasakladığı şey artık bedeli canlı bir düşmana yıkmak (engine/bag.ts üçüncü bağ). İlk kez yapılınca story.flags.don_ilk
  donAcikMi:4
- **dostluk.ts** (40 satır) — Dostluk: köylülere yardım ettikçe artar (0–10). Ustaların ders ücreti dostlukla iner, en sonda bedava olur.
  Tepki:8, BUYU_TEPKI:9, TEPKI_METIN:10, buyuAcikMi:14, tepki:15, DOST_ENFAZLA:16, DOST_ESIK:18, dostluk:19, dostArttir:20, dersCarpan:31, dersUcreti:36, dostRozet:39
- **encounter.ts** (115 satır) — Karşılaşmalar: kaç düşman çıkar, gece ne değişir, hangi savaş şekilleriyle karşılanır. Her karşılaşmada (görev savaşı ya da yolda pusu) oyuncu nasıl savaşacağın
  isBoss:11, isHuman:12, encounterSeed:15, rollFoes:25, Bonus:39, BASARI:42, basari:45, BASARI_TABAN:47, basariPayi:48, bonusOf:53, bonusMoney:56, Mode:61, Context:62, ModeOption:63, stealthGoal:68, barikatAcik:73, BARIKAT_KILIT:74, BARIKAT_BASKIN:77, modeOptions:78, BARIKAT_CARPAN:94, siegeFromFoes:95, groundOf:111
- **engineering.ts** (110 satır) — Mühendislik atölyesi: kalıcı yapılar yapılır, geliştirilir, sökülür. DOM yok. Yapılar tükenmez: kuşatmada ve savaş hazırlığında kullanılır, sonra yerinde durur.
  REFUND:14, Yapi:15, yapiOf:16, owned:17, levelOf:18, engLevel:21, Check:28, canBuild:29, build:39, upgradeNeed:51, canUpgrade:56, upgrade:64, refundOf:74, dismantle:79, barricadeMul:90, CIVI_ARALIK:92, civiHasar:93, FREE_STAKES:95, kazikSayisi:97, barricadeCount:98, TrapEffect:99, trapEffect:100, trapsOwned:107
- **estate.ts** (265 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbe. DOM yok. Adamlar evde yaşar; yanında gezenler (en çok 2) savaşta yardım eder. Yanında
  Hero:14, HeroSkill:17, SKILL_NAMES:18, heroSkill:20, practice:21, Mission:22, Venture:23, Estate:24, est:26, score:30, rankEksik:37, rankOf:45, rankNo:52, DIYAR_GATE:55, diyarOpen:56, VENTURE_GATE:59, venturesOpen:60, Check:63, canBuyHouse:70, buyHouse:82, houseOf:87, homeBed:89, heroLimit:92, heroStats:93, heroOf:97, candidatesAt:98, canHire:99, hire:109, dismiss:114, xpFor:119, gainXp:120, heroFree:125, PARTY_MAX:128, partyHeroes:129, togglePartyCheck:130, toggleParty:139, etaTo:147, callable:151, callHero:156, callMany:162 … (+14)
- **explore.ts** (172 satır) — Keşif: etrafı aramak, koleksiyon, günlük istekler ve gezdikçe açılan harita (DOM yok).
  markSeen:19, isSeen:26, seenCount:34, collected:40, collectible:45, SearchResult:48, searchInfo:51, canSearch:55, findChance:65, beginSearch:72, collectFind:90, searchHere:122, RequestView:141, dailyRequests:142, deliverRequest:158
- **final.ts** (56 satır) — Final ve sonrası: kanıtlar, büyük seçimler ve final seçimi dünyada kalıcı iz bırakır. Saf kural dosyası (DOM yok). Sahne seçimleri hikâye bayrağı olarak kaydedi
  FinalYol:11, KANITLAR:12, IKNA_ESIK:14, dogruKanit:17, ikna:19, inandilar:20, finalYol:21, borcErimeCarpan:28, borcYazCarpan:33, kurtKademe:35, alisCarpan:38, finalOzet:44
- **finance.ts** (166 satır) — Küçük çaplı para düzeni: satış (günlük fiyat, aynı malı çok satınca düşen fiyat) ve ortaklıklar (birine para koyup her gece payını almak; risk var, para batabil
  ITEM_VALUES:14, KEEPSAKES:20, itemValue:21, dayFactor:36, sellPrice:42, SellCheck:47, canSell:48, sell:56, Partner:67, PARTNERS:77, partner:95, ORTAK_DOST_TABAN:98, ortakCarpan:99, ortakOran:100, ortakBeklenen:102, partnerAt:103, stake:104, FINANCE_GATE:106, financeOpen:107, partnerLock:108, invest:113, withdraw:126, NightLine:134, nightlyFinance:136, ledger:162
- **foekinds.ts** (46 satır) — Harabede kurt çeşitleri: her biri farklı hızda, dayanıklılıkta ve saldırı şeklinde. Saf veri ve küçük yardımcılar (DOM yok); harabe motoru (scavenge.ts) kullanı
  FoeKind:4, FoeKindDef:5, FOE_KINDS:16, rollKind:23, withKind:29, kindArt:34, kindSheet:35, kindAttack:37, STRIKE_TIME:39, WOLF_BODY:41, stillHeight:43, sheetHeight:45
- **gear.ts** (97 satır) — Kuşam: baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), yay. İki elli silah sol eli de kaplar. Yay ayrı yuvadadır: kılıçla birlikte t
  GearSlot:12, WEAR_SLOTS:13, HAND_SLOTS:14, SLOT_NAMES:15, gearOf:19, isTwoHanded:28, wornIds:29, totalArmor:34, totalDodge:40, gearBonus:42, WeaponSet:46, honeMul:50, weaponSet:51, hasBow:65, slotsFor:68, equipGear:79, unequipGear:91, normalizeGear:93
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
- **ilk-kavga.ts** (62 satır) — Açılış kavgası: dağ yolunda, akşam sisinde kurtlar. Oyunun ilk dakikası; kazanılmaz. Oyuncu elindeki tek şeyle, çobanın değneğiyle dövüşür: atılan kurttan yana 
  KavgaAdim:9, KAVGA:11, ISIRIK:22, BASARI:24, Kavga:26, kavgaBaslat:27, siradaki:28, gosterimVar:30, onceSatir:32, kavgaIsle:38, sonSatir:55, kavgaIz:61
- **inventory.ts** (153 satır) — Çanta: göz sayısı kuşanılan çantaya bağlı; eşyalar yığın hâlinde göz kaplar. Kuşanılan silah, giysi ve çanta göz kaplamaz.
  ItemInfo:14, itemInfo:15, DEFAULT_BAG:22, bagOf:23, POUCH_SHARE:25, pouchSlots:26, pouchesOf:27, capacity:28, attachPouch:34, detachPouch:42, InvTab:50, INV_TABS:51, turAdi:60, inTab:61, Stack:64, stacks:65, slotsUsed:75, addItem:78, removeItem:90, freeCount:95, equip:99, unequip:118, drop:124, buy:129, craftCheck:140, craftById:145, completeCraft:147
- **journey.ts** (180 satır) — Yolculuk haritada gerçek zamanlı ama sıkıştırılmış ilerler: oyunda 1 saatlik yol ≈ 10 sn. Oyun saati yolun gerçek süresi kadar ilerler. Yolda sürprizler çıkar; 
  JourneyEvent:16, MS_PER_GAME_MIN:18, Journey:20, startJourney:45, journeyProgress:70, journeyLeftMs:75, journeyPoint:80, dueEvent:89, pauseJourney:95, resumeJourney:96, canUseChoice:98, EventOutcome:103, resolveEvent:105, finishJourney:157, turnBack:170
- **kaynak.ts** (18 satır) — Büyünün gücünün kaynağı. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Kendi manan: normal güç, bedelsiz. Çevre: sahnede ısı ba
  kaynakGuc:9, cevredenMi:11, cevreCarpan:13, atisMana:15, cevirmenAcik:17
- **kervan-eslik.ts** (85 satır) — Eşlik: oyuncu kervanla birlikte yola çıkar. Kervan oyuncunun adımıyla (arabalar yüzünden daha yavaş) yürür; yolda pusu olursa haydutları oyuncu karşılar. Varınc
  eslikKervan:17, eslikDusman:19, eslikPlan:25, kervanlaGit:36, eslikPusuSonuc:59, eslikVaris:70
- **magic.ts** (326 satır)
  SPELL_FX:22, baseElements:52, hexRange:58, hexArea:59, SpellOption:62, spellOptions:64, areaHexes:89, SpellPreview:95, previewSpell:96, castSpell:125, failedCast:266, kilitliBuyular:273, kilitliHtml:276, BAG_MENZIL_HEX:282, hexDugumler:285, hexDugumAt:297, hexBagKur:302, hexBagDenetle:306
- **minioyun.ts** (94 satır) — İşe göre küçük oyunların saf kuralları (DOM yok): kütük yarma, iz sürme, yavaş yaklaşma, denge. Çizim ve dokunma ui/minigame.ts içinde; burada puan ve adım kura
  Nokta:4, Kutuk:8, BUDAK_R:9, kutukUret:11, YarmaNeden:17, yarmaPuani:19, IzTur:40, IZ_BENZER:42, Catal:44, catallar:45, izPuani:53, Yaklas:58, YAKLAS:59, yaklasBasla:60, yaklasAdim:62, yaklasPuani:76, Denge:79, DENGE:80, dengeBasla:81, dengeAdim:83, dengePuani:93
- **nobet.ts** (765 satır)
  NFIELD:38, TOWER:39, NobetSite:43, NOBET_SITES:45, nobetSite:51, NobetSave:54, nobetSave:56, OK_STOK:62, OK_YARDIM:64, kuleGirisi:66, okStok:67, okYardimi:68, StatId:71, ATIS_TAVAN:73, atisTavanda:75, HASAR_ADIM:78, buyuHasar:80, STAT_NAMES:81, upgradeCost:82, Card:85, CARDS:86, NFoe:115, Shot:116, NFx:117, Nobet:125, Bar:156, Trap:157, BAR_LEN:158, createNobet:160, statValue:180, buyUpgrade:181, availableCards:191, rerollCards:214, canCallWave:224, callWave:225, SUPPLIES:230, useSupply:231, pickCard:235, placePet:257, petGuard:262 … (+36)
- **notlar.ts** (14 satır) — Defterin kenar notları: koşulu sağlanan not bir kez düşülür, günlüğe yazılır. Saf (DOM yok).
  notlariIsle:8, notListesi:13
- **okuma.ts** (24 satır) — Dünyayı okuma: bulunduğun yerdeki rün işaretini okursun. Maddeleri bilmiyorsan okuyamazsın. Saf TS.
  okundu:6, isaretlerAt:8, bilinmeyen:9, okunabilir:10, oku:18, okunanSayi:23
- **olcer.ts** (150 satır) — Ölçer işi: annenin büyüsü dua değil hesaptır. "Sönen her ateş, başka bir ocakta yanar." Küçük bir ısı ağı: düğümler (ocak, pınar, ağıl...) ve aralarındaki yolla
  HNode:13, HLevel:20, OLCER_LEVELS:22, olcerLevel:50, HState:52, bonusMoves:58, bonusMeasures:59, createPuzzle:61, totalHeat:67, linked:68, nodeOk:70, allOk:71, measure:74, MoveResult:89, transfer:91, solve:103, OLCER_PLACE:125, OLCER_MINUTES:126, olcerOpen:127, solvedLevels:128, nextLevel:130, canStartOlcer:131, finishOlcer:139
- **onuncu.ts** (167 satır) — 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Saf kural dosyası (DOM yok). İrbis Ana (köylüler Karakoncolos der) her yenilgide bir zayıf noktasını ele ve
  YAVRU_ID:12, IRBIS:13, GOREV:14, IRBIS_IZ:18, IRBIS_IPUCU:20, irbisYenilgi:27, KOYLU_ORAN:36, KOYLU_SAYI:37, KEFARET_VEDA:41, kefaretAdaylari:62, kefaretEsya:66, kefaretOde:70, KENDI_RUN:78, Pt:79, runSablonu:81, runDenetle:95, kendiRunuYukle:107, kendiRunuKaydet:108, Yavru:111, YAVRULAR:113, YAVRU_ESIK:118, yavruSeviye:119, YAVRU_GUN:121, YAVRU_GUC:122, yavruGun:123, yavruGuc:124, yavruBoy:125, YUKSEL:128, Parca:130, YavruPlan:131, IKILI:140, yavruSec:150, yavruPlan:156
- **pet.ts** (127 satır) — Evcil hayvan: yaşar, acıkır, keyfi değişir; bakım bağı büyütür, bağ yetenek açar. Bir seferde tek hayvan yanında gezer; evin varsa diğerleri evde yaşar. DOM yok
  Pet:10, petType:12, fill:15, companion:19, homePets:20, homeSlots:22, petMul:26, moodWord:30, perksOf:31, doing:33, tickPets:43, Act:58, feed:59, caress:70, play:77, rename:88, canAdopt:94, adopt:102, swapWithHome:110, sendHome:117, release:124
- **progression.ts** (143 satır) — Gerçekçi gelişim: yaptığın şeyde gelişirsin, özellikler birbirini besler,
  DEFERRED_CATEGORIES:16, GainReport:19, applyGain:22, ActivityCheck:38, canDoActivity:40, ActivityResult:63, doActivity:66, realUse:84, summarize:92, SleepReport:98, sleep:102, lastNight:134, sinceStart:136, eat:142
- **quests.ts** (145 satır) — Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
  npc:18, QuestView:20, questList:21, barikatYapildi:35, acceptQuest:37, RewardReport:53, completeQuest:54, teslimGerek:76, teslimBurada:80, teslimEt:84, isEnerji:114, walkQuest:116, itemName:130, QuestKind:133, questKind:135, gorevSeti:137, adimSeti:139, setIlerleme:141, KIND_ORDER:144
- **relics.ts** (23 satır) — Kadim eşya kazanmak: seviyeye doğrudan, kalıcı sıçrama.
  hasRelic:8, grantRelic:10
- **rest.ts** (117 satır) — Uyku ve dinlenme: nerede uyuduğun önemli. Seni misafir eden birinin evinde güvenle dinlenirsin; çadırda ya da açıkta uyumak tehlikelidir (hırsız, kurt, soğuk, y
  Lodging:21, LODGINGS:22, lodgingAt:31, SleepKind:39, SleepOption:40, sleepOptions:41, campRisk:57, NightEvent:64, SleepResult:65, sleepAt:67, RestResult:103, rest:105
- **rng.ts** (14 satır) — Tekrarlanabilir rastgelelik (mulberry32). Savaş durumu tohumla birlikte kaydedilir.
  Rng:2
- **roomobj.ts** (106 satır) — Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde. Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çam
  ObjKind:7, RoomObj:8, ZoneKind:10, Zone:11, OBJ_INFO:13, AVIZE_R:21, BARUT_R:22, ZONE_R:23, ZONE_SECS:24, wallLength:26, WALL_GAP:27, FIRE_DPS:28, SLIP_SECS:29, MUD_PLAYER:30, OBJ_BAND:31, Cause:33, Reaction:34, reaction:36, bandOf:43, inObjBand:44, zoneEffect:47, PlaceArgs:55, placeObjects:58, PACK_MIN:78, ALFA_SPEED:79, FEAR_SECS:80, FIRE_RECOIL:81, isWolf:82, pickAlfa:84, flankSecs:88, FLANK_LAND:89, FLANK_TIME:90, DASH_MAX:94, LUNGE_GAP:96, raidPlan:98, RAID_PLANNED:102, CLEAN_LOSS:104, raidBonus:105
- **runes.ts** (59 satır) — Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu. Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × 
  OPERATORLER:10, Operator:11, KAYNAKLAR:13, Kaynak:14, KOSULLAR:16, KOSUL_CARPAN:17, TUT_SURE:18, Cumle:20, Derleme:21, Hata:22, Secenek:23, ayristir:27, derle:44
- **save.ts** (47 satır) — Offline kayıt: tarayıcı/uygulama deposu. Capacitor web görünümünde de kalıcıdır.
  load:8, save:15, reset:16, freezeSaves:24, encodeBackup:27, BackupInfo:30, decodeBackup:32, currentBackup:41, restoreBackup:44
- **scavenge.ts** (1204 satır)
  SpellKind:37, SPELL_KIND:38, scavSpellInfo:47, ROOM_W:56, EXIT_X:57, siteW:59, ROOM_WIDTHS:61, roomEdges:62, roomIndex:68, ladderAt:70, ScavSite:77, TIER_NAMES:85, SCAV_SITES:88, scavSite:122, SiteRule:124, SITE_RULES:125, siteRule:132, sitesAt:135, HarabeSave:138, harabeSave:139, layoutSeed:143, siteLevel:145, LOOT_MONEY:148, RENEW_DAYS:150, SiteReward:151, SITE_REWARDS:152, CHEST_ID:160, rewardFor:161, siteProgress:166, SCAV_ENERGY:171, canStartScav:172, step:186, SCAV_SHOTS_AT:188, ScavTraits:189, TraitLine:193, scavTraits:196, traitLines:214, FoundWeapon:232, FOUND_WEAPONS:233, LoadKind:243 … (+88)
- **secim.ts** (30 satır) — Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI, yan-hikaye.ts YAN_SECIM, chapters.ts ANA_SECIM). Final kanıtlarının so
  secimUygula:13, finalSecimIsle:25
- **ses.ts** (99 satır) — Kayıtlı efekt sesleri: hangi olay hangi kaydı çalar (src/assets/ses/efekt_<ad>.ogg, kaynaklar KAYNAKLAR.md). Kural tek yerde: bir büyü türü dört savaş sahnesind
  Kayit:7, BUYU_SESI:10, BILINMEYEN_BUYU:24, ATIS_SESI:26, ATES_UCUS:28, UCUS_ESIK:29, atisKaydi:31, buyuKaydi:36, DUNYA_SESI:41, perdeOyna:60, EN_COK_SES:63, AYNI_SES_ARA:64, calabilir:65, kayitSec:70, SesKanal:76, duzeyKazanc:78, KALP_ESIK:83, KalpDurumu:84, kalpDurumu:87, YON_EN_COK:94, ekranYon:95
- **session.ts** (163 satır) — Gerçek zamanlı çalışma oturumları, sıkıştırılmış: 1 gerçek saniye = oyunda 1 dakika. Oyunda 1 saat çalışma (gerçekte 1 dk) bir tam oturumun kazancını verir. Otu
  TIME_SCALE:18, SessionOption:20, SESSION_OPTIONS:21, Session:29, boostOf:31, roundsLeft:33, recordPlay:35, wounded:43, SessionPlan:45, planSession:46, startSession:80, startCraft:86, sessionProgress:97, SessionResult:121, finishSession:123, fmtDur:154
- **siege.ts** (523 satır) — Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir. Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çe
  ARENA:30, CX:31, PLAYER_R:32, KURT_ISIRIK:34, SiegeWave:37, SiegeDef:38, Barricade:40, Foe:41, Zone:43, Arrow:44, SiegeFx:45, Siege:53, guardOf:76, weaponPower:77, barricadeBudget:79, createSiege:80, placeBarricade:100, removeBarricade:111, placePet:115, startWave:118, BOW_COOLDOWN:135, canShoot:136, shoot:144, SiegeSpell:157, siegeSpells:158, siegeTur:169, SiegeAim:171, spellAim:172, THROW_RANGE:178, wallLen:180, castThrow:191, castWall:197, cast:219, hepsiIner:293, ignite:295, step:305, restBetween:428, finishSiege:439, SIEGE_LEADER:459, MAX_ESCALATION:460 … (+5)
- **soundscape.ts** (87 satır) — Ses haritası: bulunduğun yerde hangi ortam kaydı ve hangi müzik çalar. Yalnız karar; çalma ui/feel.ts ve ui/music.ts içinde. Kaydı ya da müzik dosyası olmayan k
  ScapeKind:5, Scape:6, scapeOf:9, AmbId:17, AmbLayer:18, AmbTek:20, AmbPlan:21, ambientPlan:27, savasPlan:52, playableLayers:66, MusicContext:69, musicCandidates:74, pickTrack:83
- **spellfx.ts** (127 satır) — Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe). Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILD
  BoltStyle:11, boltStyle:15, WET_SECS:31, ECHO_MUL:33, ECHO_DELAY:34, PATLAMA_R:35, UCUS_SN:38, ucusSn:39, ucar:41, BOUNCE_MUL:42, BOUNCE_RANGE:43, BOUNCE_HEX:44, FoeState:45, Combo:46, wets:47, bounces:48, combo:49, fxKind:56, ITME:64, ITME_HEX:65, KAYA_SERSEM:67, PERDE:69, TUR_HASAR:71, itilmis:73, Renk:79, MADDE_RENGI:81, buyuRenk:92, WALL_BOUNCE_MUL:98, MAX_WALL_BOUNCES:99, ROOM_CEIL:100, WPt:103, WSeg:104, HALKA_YARICAP:105, wallParcalari:107, KALICI_CARPAN:126
- **state.ts** (168 satır) — Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
  SAVE_VERSION:11, DAY_START_HOUR:12, DAY_MINUTES:13, NIGHT_START:14, AttrState:16, LogEntry:22, QuestState:23, GameState:25, newGame:98, migrate:115, level:142, repOf:144, addRep:145, clock:152, hourOf:157, minutesLeft:158, isNight:160, minutesToDark:162, log:164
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
- **timing.ts** (119 satır) — Zamanlama ve mini oyun hesapları (DOM yok). Oyuncunun eli ustalaştıkça değil, karakterin becerisi arttıkça "doğru an" genişler: refleksi yüksek karakterde savuş
  MiniKind:7, MINI_NAMES:24, miniFor:28, skillEase:32, miniEase:35, Grade:38, grade:43, HEDEF_PAY:52, DODGE_MINI_ISABET:54, attackWindow:56, attackTimingMods:65, dodgeWindow:74, dodgeMods:81, dodgeMod:89, rhythmScore:93, sessionRounds:107, MAX_FOCUS_BONUS:109, sessionBoost:114
- **trade.ts** (281 satır) — Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir. Yolun tehlikesi yola çıkmadan görünür: izci 
  CaravanDurum:20, Caravan:21, TradeState:25, tradeOf:27, tradeOpen:30, postAt:32, openPosts:37, goodValue:43, buyPrice:47, routeDanger:49, sellTotal:53, capacity:60, nextCartCost:61, buyCart:62, cartsBusy:71, cartsFree:72, guardPower:77, ambushChance:83, repelNeed:85, routeAmbush:87, routeNeed:90, muhafizUcret:92, CaravanOpt:94, CaravanPlan:95, planCaravan:96, beklenenKar:124, oyuncuGucu:132, sendCaravan:136, CaravanReport:149, satVaris:164, nightlyTrade:186, kurtarmaPlan:220, kurtarmayaGit:236, kurtarmaSonuc:241, hasPaper:253, papersAt:255, buyPaper:256, feastHere:268, feast:273
- **travel.ts** (97 satır) — Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
  place:12, here:13, MIN_PER_UNIT:16, isOpen:19, arrive:21, route:28, TravelPlan:50, planTravel:51, travel:69, activityPlace:81, activityOpen:87, activityHere:92, npcHere:95, peopleAt:96
- **unlocks.ts** (72 satır) — Sistemlerin kademeli açılışı ve tanıtımı: her sistem kendi hikâye anına kadar görünmez; açıldığı an deftere bir kez "Yeni sayfa" olarak işlenir (arayüzde storyT
  Unlock:11, UNLOCKS:20, isUnlocked:52, acik:54, ACILIM_BAYRAK:59, acilimGoc:60, newUnlocks:67
- **usta.ts** (32 satır) — Usta işi: Demirci Kemal kuşandığın silahı parayla yeniden döver. Geç oyunda biriken para güce dönüşür. Her kademe kalıcı +%5 silah hasarı; kademeler hikâyeyle a
  USTA_YER:8, USTA_KADEME:10, ustaSeviye:16, ustaPay:17, ustaSiradaki:18, ustaYapilir:19, ustaIsi:27
- **yemek-oyun.ts** (45 satır) — Yemek yapma mini oyununun puanları (çizim ui/mutfak-view.ts). Her adım tarifin gerçek işidir; puan 0–1. El alışkanlığı (ease 0–0.3) pencereleri genişletir. DOM 
  dograPuan:7, yogurPuan:13, YIRTIK:17, acPuan:18, eklePuan:23, aralikPuan:25, karistirPuan:27, kavurPuan:31, ALTIN:33, yuzPuan:34, yemekPuani:40
- **yemek.ts** (192 satır) — Yemek: öğün saatleri, tok tutma süresi, enerji ve açlık çarpanı, ocak ve kamp, pişirme (docs/yemek-plani.md). Kural tek yerde: bütün açlık ve yorgunluk düşüşler
  saatDk:11, mutlak:13, Ogun:15, OGUNLER:16, ogunVakti:22, TOKLUK:25, ATLANDI:33, Mide:35, Mutfak:36, mutfakOf:47, tokMu:50, atlananOgun:52, mideCarpan:58, aciktir:63, yor:67, yiyecekTuru:72, KALITE:79, kaliteAdi:80, kaliteCarpan:84, YemeSonuc:86, ye:88, ziyafetKur:108, tarifAcik:115, tarifBilinir:116, ogrenilebilir:117, tarifOgren:120, Ocak:126, ocakBurada:128, kampKurabilir:134, kampKur:141, pisirebilir:149, elAliskanligi:160, PisirSonuc:162, pisir:164, tazeIsaretle:178, bozulmaGunu:183
- **yol.ts** (82 satır) — Yolda karşına çıkanların bedeli ve hatırası (DOM yok): kaybedilen yol savaşı, muhtara ayrılan bakır, cebe konan bakır, yardım edilen yaşlı kadın, ıslak uyku, ge
  YolHafiza:12, yolOf:13, KAYIP:16, yaraCarpan:18, yolKaybi:20, ISLAK:31, yolUyku:32, KOY:41, SAHIP_SORAR:42, koyeVaris:44, yolAnahtar:58, KURT_KALIR:59, yolKurdu:61, geriKacisSans:65, tokezSans:66, secimRiski:68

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
- **app.ts** (998 satır) — Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
  startApp:102
- **art.ts** (68 satır) — Çizilmiş görseller: src/assets/art altındaki dosyalar ada göre bulunur. portre_<npc>.webp, yer_<yer>.webp, esya_<eşya>.webp Görseli olmayanlar sketch.ts'teki es
  artUrl:11, personPic:14, itemPic:22, relicPic:29, structPic:35, motherPic:41, placePic:47, spriteHtml:56, petArt:61
- **bag-ciz.ts** (100 satır) — Çevre büyüsünün ısı bağları: dört savaş sahnesi (altıgen, barikat, nöbet, harabe) bağı aynı çizer (kural engine/bag.ts). Titrek mürekkep çizgisi, akış yönünde o
  DUGUM_RENK:7, bagCizgisi:11, dugumHalkasi:30, kiragi:35, cevreNesnesi:43, Cekis:65, CEKIS_MS:67, cekisEkle:68, cekisCiz:77
- **battle-render.ts** (568 satır) — Savaş haritası çizici: eğik (3/4) bakış, ayakta duran figürler, arazi nesneleri ve canlandırmalar. Savaş ekranı ve hazırlık ekranı aynı çiziciyi kullanır.
  MapView:23, Overlay:32, MapRenderer:46
- **battle-view.ts** (422 satır) — Savaş ekranı: canlı harita (battle-render) + alt panelde düşman eskizi, olasılıklar ve hamleler. Motor her eylemde olay üretir; burada sırayla canlandırılır, bi
  openBattle:34
- **buyu-resim.ts** (48 satır) — Büyüler sayfasındaki küçük resimler: her büyü savaşta nasıl görünüyorsa öyle çizilir (aynı boya, alev ve şimşek çizimleri). Kural tek yerde: tür ve renk engine/
  buyuResmi:14, buyuResimleriCiz:41
- **daylight.ts** (67 satır) — Gün ışığı: oyun saatine göre arayüzün renkleri kademeli değişir. Şafakta açılır, akşam önce sıcak alacakaranlığa sonra geceye kararır.
  darkness:22, phase:30, PHASE_ICONS:39, applyDaylight:48
- **diyar-screen.ts** (154 satır) — Diyar sayfası: rütbe, ev, işletmeler, adamlar, görev panosu. Karar sayfası.
  diyarScreen:24
- **feel.ts** (349 satır) — His: ses efektleri, ortam sesi ve titreşim. Dünya sesleri (vuruş, büyü, para…) gerçek kayıttır (src/assets/ses/efekt_*.ogg, hangi olayın hangi kaydı çaldığı eng
  woodHit:58, buyuSesi:91, atisSesi:96, Sfx:98, sfx:100, Buzz:152, buzz:153, ambientAvailable:171, ambience:220, sceneAmbience:228, bellCue:235, harabeAudio:258, travelSteps:273, stepsBurst:287, harabeSteps:292, howl:294, oneShot:300, audioOut:305, kalp:321, unlockAudio:338, note:344
- **fire-fx.ts** (28 satır) — Mürekkep ve sulu boya alev: barikat savaşında, nöbette ve ateş şeritlerinde aynı çizim. Sıcak hale, kavrulmuş toprak, titreşen dört alev dili, sarı öz; ara ara 
  Ember:3, drawFlames:5, drawEmbers:21
- **foe-pose.ts** (53 satır) — Tek karelik düşman çizimlerini canlandırır (yürüme sekmesi, saldırı öncesi çömelme, saldırıda atılma, darbede geri savrulma). Saf hesap: çizim tarafı sonucu tuv
  Pose:6, PoseIn:7, attackFrame:22, REST:31, foePose:32
- **gesture-view.ts** (481 satır) — Savaşta parmak hareketleri: kurdun üstünden kesik çekmek, atılan kurttan kaçmak, büyünün işaretini çizmek, kurdu sürükleyip itmek. Hepsi kısa bir katmanda oynan
  FoeArt:87, foeArt:88, slashPrompt:107, dodgePrompt:192, runePrompt:263, castDrawPrompt:304, pushPrompt:357, bowPrompt:387, kendiRunPrompt:448
- **guide.ts** (32 satır) — İlk girişte öğüt: konuşanın portresi, sayfa sayfa kısa cümleler, en sonda "Başla". Bir kez gösterilir (s.story.flags.ogretici_<anahtar>); sonra doğrudan oyuna g
  withGuide:10
- **ilk-kavga-view.ts** (47 satır) — Açılış kavgası ekranı: sahnenin içinde, savaştaki aynı parmak hareketleriyle (kaç, kes) oynanır. Kural ve satırlar engine/ilk-kavga.ts içinde; burada yalnız sır
  KavgaOpts:9, playKavga:20
- **intro.ts** (35 satır) — Giriş görselleri: çizilmiş sahne görseli varsa o, yoksa titrek çizgili eskiz (ana menüde kullanılır). Oyunun açılışı artık sahne olarak oynar: content/scenes.ts
  art:7
- **kazik-ciz.ts** (42 satır) — Kazık barikat çizimi: barikat savaşında ve nöbette aynı. İki yatay kütük, düşmana doğru eğik, ucu sivriltilmiş kazıklar; yerde gölge. Hasar aldıkça kazıklar eks
  KazikRenk:3, kazikCiz:12
- **lightning.ts** (81 satır) — Şimşek efekti: kırılan ana hat + dallar, üç katman parlama, vuruş patlaması, kıvılcım. Geometri saf ve tohumludur (test edilir); çizim canvas'a eklemeli (lighte
  Pt:3, Bolt:4, bolt:16, chain:29, skyBolt:35, BoltFx:37, boltLife:40, drawBolt:42, Impact:51, impact:52, drawImpact:55, chainFx:69, skyFx:75
- **map-view.ts** (293 satır) — Dünya haritası: elle çizilmiş ülke haritası, sürükle/yakınlaştır, yer seçimi ve yürüyüş canlandırması.
  MapHooks:100, mountMap:109
- **minigame.ts** (927 satır) — Mini oyunlar: çalışma oturumunda "odak turu". Her iş kendine benzer bir oyunla oynanır (~20 sn), sonuç 0–1. Kolaylık (ease) karakterin becerisinden gelir: pence
  MiniOpts:20, playMini:872
- **music.ts** (50 satır) — Müzik: src/assets/music altındaki dosyalar ada göre bulunur (muzik_<bölge>.ogg gibi; ayrıntı README.md). Dosya yoksa sessiz kalınır. Parça kesintisiz döner, böl
  availableTracks:11, playMusic:36
- **mutfak-view.ts** (317 satır) — Yemek yapma mini oyunu: tarifin adımları sırayla oynanır (doğra, yoğur, aç, ekle, kavur, karıştır, kaynat, çevir). Her adım gerçek işin hareketidir; puanlar eng
  playYemek:263
- **nobet-view.ts** (561 satır) — Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler. Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart se
  lootText:34, openNobet:69, openNobetHub:560
- **olcer-view.ts** (87 satır) — Ölçer işi ekranı: annenin defterinden bir sayfa gibi çizilmiş ısı ağı. Bir yere dokun (kaynak), sonra yolla bağlı bir komşuya dokun: bir birim ısı taşınır. "Ölç
  OlcerEnd:13, openOlcer:86
- **orientation.ts** (33 satır) — Ekran yönü: uygulama dikey kilitli başlar (AndroidManifest). Harabeye girince ekran kendiliğinden yana döner (yatay kilit; telefon hangi yana çevrilirse), çıkın
  lockLandscape:23, rotateFree:28, lockPortrait:30
- **plan-view.ts** (115 satır) — Savaş öncesi hazırlık: araziyi oku, zamanı ve giriş noktasını seç, tuzak kur, meşale al. Her seçimin getirdiği avantaj/dezavantaj anında görünür; plan savaşı ge
  openPlan:18
- **scav-view.ts** (677 satır) — Harabe araması ekranı: yan kesit, çok katlı yapı. Dokun: oraya yürür; mercek simgesine dokun: arar; çıkışa varınca çıkarsın.
  openScav:126, openScavHub:676
- **scene-view.ts** (192 satır) — Sahne oynatıcı: hikâyenin büyük anlarını sinema gibi gösterir. Karanlık zemin, üstte ve altta şerit, yavaşça yakınlaşan görsel, satır satır beliren yazı, sahnen
  SceneOpts:12, playScene:16
- **screens.ts** (805 satır)
  UiState:58, gainList:65, Vital:75, vitals:76, Alert:87, alerts:88, DARK_WARN_MIN:103, timeNote:105, statusBar:114, nextCard:140, defterScreen:188, vucutScreen:312, cantaScreen:345, calisScreen:429, sessionSheet:475, KIND_NAMES:525, setChip:527, gorevlerPage:533, pazarSection:592, runeSvg:663, ADIM_ADI:765, mideNotu:767, mutfakSection:775
- **seek-view.ts** (114 satır) — Etrafa bak: yer resminin içine saklanmış şeyleri mercekle bulma oyunu. Mercek parmağını izler; içinde saklı şeyler büyür ve belirginleşir. Bırakırken merceğin o
  openSeek:21
- **session-view.ts** (95 satır) — Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
  openSessionSheet:14, openSessionRun:39
- **settings.ts** (33 satır) — Oyuncu ayarları (kayıttan ayrı tutulur; yeni oyun başlatmak ayarları silmez).
  Settings:3, VolSetting:5, BoolSetting:6, settings:11, saveSettings:16, applySettings:17, animScale:21, dilSec:29
- **siege-view.ts** (358 satır)
  openSiege:357
- **sketch.ts** (355 satır) — Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi. Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
  esc:10, roughPath:15, roughEllipse:26, inkBar:33, portrait:45, WOLF_OUTLINE:62, wolfSketch:63, humanSketch:90, bodySketch:112, ICONS:161, itemIcon:173, VITAL_ICONS:239, ACT_ICONS:250, STRUCT_ICONS:281, SET_ICONS:290
- **spell-paint.ts** (273 satır) — Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat, nöbet, harabe). Ateş ve şimşek kendi dosyaları
  Boya:6, BOYALI:8, YERINDE:10, AHIT_TAMAM:12, ahitGorunus:13, boyaSure:14, boyaEkle:18, boyaCiz:22, Ucus:125, UCUS:127, ucusSure:128, ucusEkle:131, ucusNokta:136, ucusCiz:140
- **stealth-view.ts** (192 satır) — Gizlenme ekranı: parmağını basılı tut, oraya doğru sinsice yürürsün; bırakınca durursun. "Koş" hızlı ama sesli. "Taş at": dokunduğun yere taş düşer, yakın bekçi
  openStealth:191
- **title.ts** (127 satır) — Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
  TitleOpts:12, showTitle:14
- **trade-view.ts** (93 satır) — Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
  openCaravan:18
