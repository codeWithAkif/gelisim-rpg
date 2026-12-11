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
- **engineering.ts** (50 satır) — Mühendislik: kalıcı yapılar (barikat, tuzak, ileride kuşatma silahları). Bir kez yapılır, tükenmez; sökülünce malzemesinin çoğu geri gelir; türün seviyesi atöly
  StructKind:7, StructureDef:8, STRUCTURES:18, structure:40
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
- **world.ts** (295 satır)
  ItemKind:9, GameItem:10, GAME_ITEMS:24, Craft:63, CRAFTS:65, SHOP:71, MARKETS:73, CONFIG_PRICES:79, CONFIG_WEAPON_DAMAGE:82, CONFIG_ARMOR:83, Npc:85, NPCS:86, teacherOf:94, Terrain:96, TerrainInfo:97, TERRAIN:98, WeakPoint:109, FoeWords:110, WOLF_WORDS:111, EnemyDef:112, ENEMIES:119, AMBUSH_MAP:139, QuestDef:141, QUESTS:163, MapStart:225, BattleMap:226, MAPS:228, MAP_CHARS:288
- **yan-hikaye.ts** (539 satır) — Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar. Gece Kedileri (Karaçam, hırsızlar loncası): yo
  YAN_NPCS:23, YAN_NPC_PLACE:27, YAN_QUESTS:31, YAN_RELICS:115, YAN_SECIM:124, YAN_MILESTONES:141, YAN_SPEAKERS:195, YAN_SCENES:202

## src/engine

- **actions.ts** (163 satır) — Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
  PlaceAction:34, placeActions:40, nextHint:100, NextStep:110, nextStep:113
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
- **combat.ts** (895 satır) — Altıgen haritada sıra tabanlı taktik savaş. Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler. Kritik vuruş: silah ustalığı + 
  Weather:27, XY:28, Unit:29, BattleEvent:37, Battle:55, key:84, inside:85, neighbors:86, dist:91, behind:96, planar:101, WIND_NAMES:102, Scenario:106, Plan:107, DEFAULT_PLAN:108, foeWords:111, cap:112, makeScenario:116, PrepOption:128, prepOptions:129, doPrep:143, prepDone:151, planCost:154, Advice:163, assessPlan:165, player:206, allies:207, enemies:208, unitAt:209, unitById:210, maxHp:212, enemySpots:222, createBattle:236, weatherEnv:300, ctxAt:307, moveRange:313, sightRange:318, visible:324, knownWeakPoints:331, discoverable:336 … (+38)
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
- **engineering.ts** (109 satır) — Mühendislik atölyesi: kalıcı yapılar yapılır, geliştirilir, sökülür. DOM yok. Yapılar tükenmez: kuşatmada ve savaş hazırlığında kullanılır, sonra yerinde durur.
  REFUND:13, Yapi:14, yapiOf:15, owned:16, levelOf:17, engLevel:20, Check:27, canBuild:28, build:38, upgradeNeed:50, canUpgrade:55, upgrade:63, refundOf:73, dismantle:78, barricadeMul:89, CIVI_ARALIK:91, civiHasar:92, FREE_STAKES:94, kazikSayisi:96, barricadeCount:97, TrapEffect:98, trapEffect:99, trapsOwned:106
- **estate.ts** (262 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbe. DOM yok. Adamlar evde yaşar; yanında gezenler (en çok 2) savaşta yardım eder. Yanında
  Hero:14, HeroSkill:17, SKILL_NAMES:18, heroSkill:20, practice:21, Mission:22, Venture:23, Estate:24, est:26, score:30, rankEksik:37, rankOf:45, rankNo:52, diyarOpen:54, VENTURE_GATE:56, venturesOpen:57, Check:60, canBuyHouse:67, buyHouse:79, houseOf:84, homeBed:86, heroLimit:89, heroStats:90, heroOf:94, candidatesAt:95, canHire:96, hire:106, dismiss:111, xpFor:116, gainXp:117, heroFree:122, PARTY_MAX:125, partyHeroes:126, togglePartyCheck:127, toggleParty:136, etaTo:144, callable:148, callHero:153, callMany:159, afterBattle:165 … (+13)
- **explore.ts** (171 satır) — Keşif: etrafı aramak, koleksiyon, günlük istekler ve gezdikçe açılan harita (DOM yok).
  markSeen:18, isSeen:25, seenCount:33, collected:39, collectible:44, SearchResult:47, searchInfo:50, canSearch:54, findChance:64, beginSearch:71, collectFind:89, searchHere:121, RequestView:140, dailyRequests:141, deliverRequest:157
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
- **inventory.ts** (151 satır) — Çanta: göz sayısı kuşanılan çantaya bağlı; eşyalar yığın hâlinde göz kaplar. Kuşanılan silah, giysi ve çanta göz kaplamaz.
  ItemInfo:12, itemInfo:13, DEFAULT_BAG:20, bagOf:21, POUCH_SHARE:23, pouchSlots:24, pouchesOf:25, capacity:26, attachPouch:32, detachPouch:40, InvTab:48, INV_TABS:49, turAdi:58, inTab:59, Stack:62, stacks:63, slotsUsed:73, addItem:76, removeItem:88, freeCount:93, equip:97, unequip:116, drop:122, buy:127, craftCheck:138, craftById:143, completeCraft:145
- **journey.ts** (179 satır) — Yolculuk haritada gerçek zamanlı ama sıkıştırılmış ilerler: oyunda 1 saatlik yol ≈ 10 sn. Oyun saati yolun gerçek süresi kadar ilerler. Yolda sürprizler çıkar; 
  JourneyEvent:15, MS_PER_GAME_MIN:17, Journey:19, startJourney:44, journeyProgress:69, journeyLeftMs:74, journeyPoint:79, dueEvent:88, pauseJourney:94, resumeJourney:95, canUseChoice:97, EventOutcome:102, resolveEvent:104, finishJourney:156, turnBack:169
- **kaynak.ts** (18 satır) — Büyünün gücünün kaynağı. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Kendi manan: normal güç, bedelsiz. Çevre: sahnede ısı ba
  kaynakGuc:9, cevredenMi:11, cevreCarpan:13, atisMana:15, cevirmenAcik:17
- **kervan-eslik.ts** (85 satır) — Eşlik: oyuncu kervanla birlikte yola çıkar. Kervan oyuncunun adımıyla (arabalar yüzünden daha yavaş) yürür; yolda pusu olursa haydutları oyuncu karşılar. Varınc
  eslikKervan:17, eslikDusman:19, eslikPlan:25, kervanlaGit:36, eslikPusuSonuc:59, eslikVaris:70
- **magic.ts** (325 satır)
  SPELL_FX:21, baseElements:51, hexRange:57, hexArea:58, SpellOption:61, spellOptions:63, areaHexes:88, SpellPreview:94, previewSpell:95, castSpell:124, failedCast:265, kilitliBuyular:272, kilitliHtml:275, BAG_MENZIL_HEX:281, hexDugumler:284, hexDugumAt:296, hexBagKur:301, hexBagDenetle:305
- **minioyun.ts** (94 satır) — İşe göre küçük oyunların saf kuralları (DOM yok): kütük yarma, iz sürme, yavaş yaklaşma, denge. Çizim ve dokunma ui/minigame.ts içinde; burada puan ve adım kura
  Nokta:4, Kutuk:8, BUDAK_R:9, kutukUret:11, YarmaNeden:17, yarmaPuani:19, IzTur:40, IZ_BENZER:42, Catal:44, catallar:45, izPuani:53, Yaklas:58, YAKLAS:59, yaklasBasla:60, yaklasAdim:62, yaklasPuani:76, Denge:79, DENGE:80, dengeBasla:81, dengeAdim:83, dengePuani:93
- **nobet.ts** (764 satır)
  NFIELD:37, TOWER:38, NobetSite:42, NOBET_SITES:44, nobetSite:50, NobetSave:53, nobetSave:55, OK_STOK:61, OK_YARDIM:63, kuleGirisi:65, okStok:66, okYardimi:67, StatId:70, ATIS_TAVAN:72, atisTavanda:74, HASAR_ADIM:77, buyuHasar:79, STAT_NAMES:80, upgradeCost:81, Card:84, CARDS:85, NFoe:114, Shot:115, NFx:116, Nobet:124, Bar:155, Trap:156, BAR_LEN:157, createNobet:159, statValue:179, buyUpgrade:180, availableCards:190, rerollCards:213, canCallWave:223, callWave:224, SUPPLIES:229, useSupply:230, pickCard:234, placePet:256, petGuard:261 … (+36)
- **notlar.ts** (14 satır) — Defterin kenar notları: koşulu sağlanan not bir kez düşülür, günlüğe yazılır. Saf (DOM yok).
  notlariIsle:8, notListesi:13
- **okuma.ts** (24 satır) — Dünyayı okuma: bulunduğun yerdeki rün işaretini okursun. Maddeleri bilmiyorsan okuyamazsın. Saf TS.
  okundu:6, isaretlerAt:8, bilinmeyen:9, okunabilir:10, oku:18, okunanSayi:23
- **olcer.ts** (149 satır) — Ölçer işi: annenin büyüsü dua değil hesaptır. "Sönen her ateş, başka bir ocakta yanar." Küçük bir ısı ağı: düğümler (ocak, pınar, ağıl...) ve aralarındaki yolla
  HNode:12, HLevel:19, OLCER_LEVELS:21, olcerLevel:49, HState:51, bonusMoves:57, bonusMeasures:58, createPuzzle:60, totalHeat:66, linked:67, nodeOk:69, allOk:70, measure:73, MoveResult:88, transfer:90, solve:102, OLCER_PLACE:124, OLCER_MINUTES:125, olcerOpen:126, solvedLevels:127, nextLevel:129, canStartOlcer:130, finishOlcer:138
- **onuncu.ts** (167 satır) — 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Saf kural dosyası (DOM yok). İrbis Ana (köylüler Karakoncolos der) her yenilgide bir zayıf noktasını ele ve
  YAVRU_ID:12, IRBIS:13, GOREV:14, IRBIS_IZ:18, IRBIS_IPUCU:20, irbisYenilgi:27, KOYLU_ORAN:36, KOYLU_SAYI:37, KEFARET_VEDA:41, kefaretAdaylari:62, kefaretEsya:66, kefaretOde:70, KENDI_RUN:78, Pt:79, runSablonu:81, runDenetle:95, kendiRunuYukle:107, kendiRunuKaydet:108, Yavru:111, YAVRULAR:113, YAVRU_ESIK:118, yavruSeviye:119, YAVRU_GUN:121, YAVRU_GUC:122, yavruGun:123, yavruGuc:124, yavruBoy:125, YUKSEL:128, Parca:130, YavruPlan:131, IKILI:140, yavruSec:150, yavruPlan:156
- **pet.ts** (126 satır) — Evcil hayvan: yaşar, acıkır, keyfi değişir; bakım bağı büyütür, bağ yetenek açar. Bir seferde tek hayvan yanında gezer; evin varsa diğerleri evde yaşar. DOM yok
  Pet:9, petType:11, fill:14, companion:18, homePets:19, homeSlots:21, petMul:25, moodWord:29, perksOf:30, doing:32, tickPets:42, Act:57, feed:58, caress:69, play:76, rename:87, canAdopt:93, adopt:101, swapWithHome:109, sendHome:116, release:123
- **progression.ts** (147 satır) — Gerçekçi gelişim: yaptığın şeyde gelişirsin, özellikler birbirini besler,
  DEFERRED_CATEGORIES:15, GainReport:18, applyGain:21, ActivityCheck:37, canDoActivity:39, ActivityResult:62, doActivity:65, realUse:83, summarize:91, SleepReport:97, sleep:101, lastNight:132, sinceStart:134, eat:139
- **quests.ts** (144 satır) — Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
  npc:17, QuestView:19, questList:20, barikatYapildi:34, acceptQuest:36, RewardReport:52, completeQuest:53, teslimGerek:75, teslimBurada:79, teslimEt:83, isEnerji:113, walkQuest:115, itemName:129, QuestKind:132, questKind:134, gorevSeti:136, adimSeti:138, setIlerleme:140, KIND_ORDER:143
- **relics.ts** (23 satır) — Kadim eşya kazanmak: seviyeye doğrudan, kalıcı sıçrama.
  hasRelic:8, grantRelic:10
- **rest.ts** (116 satır) — Uyku ve dinlenme: nerede uyuduğun önemli. Seni misafir eden birinin evinde güvenle dinlenirsin; çadırda ya da açıkta uyumak tehlikelidir (hırsız, kurt, soğuk, y
  Lodging:20, LODGINGS:21, lodgingAt:30, SleepKind:38, SleepOption:39, sleepOptions:40, campRisk:56, NightEvent:63, SleepResult:64, sleepAt:66, RestResult:102, rest:104
- **rng.ts** (14 satır) — Tekrarlanabilir rastgelelik (mulberry32). Savaş durumu tohumla birlikte kaydedilir.
  Rng:2
- **roomobj.ts** (106 satır) — Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde. Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çam
  ObjKind:7, RoomObj:8, ZoneKind:10, Zone:11, OBJ_INFO:13, AVIZE_R:21, BARUT_R:22, ZONE_R:23, ZONE_SECS:24, wallLength:26, WALL_GAP:27, FIRE_DPS:28, SLIP_SECS:29, MUD_PLAYER:30, OBJ_BAND:31, Cause:33, Reaction:34, reaction:36, bandOf:43, inObjBand:44, zoneEffect:47, PlaceArgs:55, placeObjects:58, PACK_MIN:78, ALFA_SPEED:79, FEAR_SECS:80, FIRE_RECOIL:81, isWolf:82, pickAlfa:84, flankSecs:88, FLANK_LAND:89, FLANK_TIME:90, DASH_MAX:94, LUNGE_GAP:96, raidPlan:98, RAID_PLANNED:102, CLEAN_LOSS:104, raidBonus:105
- **runes.ts** (59 satır) — Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu. Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × 
  OPERATORLER:10, Operator:11, KAYNAKLAR:13, Kaynak:14, KOSULLAR:16, KOSUL_CARPAN:17, TUT_SURE:18, Cumle:20, Derleme:21, Hata:22, Secenek:23, ayristir:27, derle:44
- **save.ts** (47 satır) — Offline kayıt: tarayıcı/uygulama deposu. Capacitor web görünümünde de kalıcıdır.
  load:8, save:15, reset:16, freezeSaves:24, encodeBackup:27, BackupInfo:30, decodeBackup:32, currentBackup:41, restoreBackup:44
- **scavenge.ts** (1203 satır)
  SpellKind:36, SPELL_KIND:37, scavSpellInfo:46, ROOM_W:55, EXIT_X:56, siteW:58, ROOM_WIDTHS:60, roomEdges:61, roomIndex:67, ladderAt:69, ScavSite:76, TIER_NAMES:84, SCAV_SITES:87, scavSite:121, SiteRule:123, SITE_RULES:124, siteRule:131, sitesAt:134, HarabeSave:137, harabeSave:138, layoutSeed:142, siteLevel:144, LOOT_MONEY:147, RENEW_DAYS:149, SiteReward:150, SITE_REWARDS:151, CHEST_ID:159, rewardFor:160, siteProgress:165, SCAV_ENERGY:170, canStartScav:171, step:185, SCAV_SHOTS_AT:187, ScavTraits:188, TraitLine:192, scavTraits:195, traitLines:213, FoundWeapon:231, FOUND_WEAPONS:232, LoadKind:242 … (+88)
- **secim.ts** (30 satır) — Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI, yan-hikaye.ts YAN_SECIM, chapters.ts ANA_SECIM). Final kanıtlarının so
  secimUygula:13, finalSecimIsle:25
- **ses.ts** (98 satır) — Kayıtlı efekt sesleri: hangi olay hangi kaydı çalar (src/assets/ses/efekt_<ad>.ogg, kaynaklar KAYNAKLAR.md). Kural tek yerde: bir büyü türü dört savaş sahnesind
  Kayit:7, BUYU_SESI:10, BILINMEYEN_BUYU:24, ATIS_SESI:26, ATES_UCUS:28, UCUS_ESIK:29, atisKaydi:31, buyuKaydi:36, DUNYA_SESI:41, perdeOyna:59, EN_COK_SES:62, AYNI_SES_ARA:63, calabilir:64, kayitSec:69, SesKanal:75, duzeyKazanc:77, KALP_ESIK:82, KalpDurumu:83, kalpDurumu:86, YON_EN_COK:93, ekranYon:94
- **session.ts** (158 satır) — Gerçek zamanlı çalışma oturumları, sıkıştırılmış: 1 gerçek saniye = oyunda 1 dakika. Oyunda 1 saat çalışma (gerçekte 1 dk) bir tam oturumun kazancını verir. Otu
  TIME_SCALE:16, SessionOption:18, SESSION_OPTIONS:19, Session:27, boostOf:29, roundsLeft:31, recordPlay:33, wounded:41, SessionPlan:43, planSession:44, startSession:78, startCraft:84, sessionProgress:95, SessionResult:119, finishSession:121, fmtDur:149
- **siege.ts** (522 satır) — Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir. Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çe
  ARENA:29, CX:30, PLAYER_R:31, KURT_ISIRIK:33, SiegeWave:36, SiegeDef:37, Barricade:39, Foe:40, Zone:42, Arrow:43, SiegeFx:44, Siege:52, guardOf:75, weaponPower:76, barricadeBudget:78, createSiege:79, placeBarricade:99, removeBarricade:110, placePet:114, startWave:117, BOW_COOLDOWN:134, canShoot:135, shoot:143, SiegeSpell:156, siegeSpells:157, siegeTur:168, SiegeAim:170, spellAim:171, THROW_RANGE:177, wallLen:179, castThrow:190, castWall:196, cast:218, hepsiIner:292, ignite:294, step:304, restBetween:427, finishSiege:438, SIEGE_LEADER:458, MAX_ESCALATION:459 … (+5)
- **soundscape.ts** (67 satır) — Ses haritası: bulunduğun yerde hangi ortam kaydı ve hangi müzik çalar. Yalnız karar; çalma ui/feel.ts ve ui/music.ts içinde. Kaydı ya da müzik dosyası olmayan k
  ScapeKind:5, Scape:6, scapeOf:9, AmbId:17, AmbLayer:18, AmbPlan:19, ambientPlan:25, playableLayers:46, MusicContext:49, musicCandidates:54, pickTrack:63
- **spellfx.ts** (127 satır) — Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe). Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILD
  BoltStyle:11, boltStyle:15, WET_SECS:31, ECHO_MUL:33, ECHO_DELAY:34, PATLAMA_R:35, UCUS_SN:38, ucusSn:39, ucar:41, BOUNCE_MUL:42, BOUNCE_RANGE:43, BOUNCE_HEX:44, FoeState:45, Combo:46, wets:47, bounces:48, combo:49, fxKind:56, ITME:64, ITME_HEX:65, KAYA_SERSEM:67, PERDE:69, TUR_HASAR:71, itilmis:73, Renk:79, MADDE_RENGI:81, buyuRenk:92, WALL_BOUNCE_MUL:98, MAX_WALL_BOUNCES:99, ROOM_CEIL:100, WPt:103, WSeg:104, HALKA_YARICAP:105, wallParcalari:107, KALICI_CARPAN:126
- **state.ts** (166 satır) — Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
  SAVE_VERSION:11, DAY_START_HOUR:12, DAY_MINUTES:13, NIGHT_START:14, AttrState:16, LogEntry:22, QuestState:23, GameState:25, newGame:96, migrate:113, level:140, repOf:142, addRep:143, clock:150, hourOf:155, minutesLeft:156, isNight:158, minutesToDark:160, log:162
- **stealth.ts** (206 satır) — Gizlenme (gerçek zamanlı): aşağıdan başlarsın, yukarıdaki hedefe görünmeden varmalısın. İnsanlar gözle görür (önlerinde bir görüş konisi; gece kısalır), kurtlar
  FIELD:14, PLAYER_R:15, Block:16, Watcher:17, StealthGoal:24, StealthFx:25, Stealth:26, stealthSkill:36, createStealth:43, lineOfSight:99, inBush:102, sight:104, canSee:109, canSmell:117, moveTo:125, stop:126, throwStone:128, stepStealth:138, suspicion:190, finishStealth:193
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
- **trade.ts** (280 satır) — Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir. Yolun tehlikesi yola çıkmadan görünür: izci 
  CaravanDurum:19, Caravan:20, TradeState:24, tradeOf:26, tradeOpen:29, postAt:31, openPosts:36, goodValue:42, buyPrice:46, routeDanger:48, sellTotal:52, capacity:59, nextCartCost:60, buyCart:61, cartsBusy:70, cartsFree:71, guardPower:76, ambushChance:82, repelNeed:84, routeAmbush:86, routeNeed:89, muhafizUcret:91, CaravanOpt:93, CaravanPlan:94, planCaravan:95, beklenenKar:123, oyuncuGucu:131, sendCaravan:135, CaravanReport:148, satVaris:163, nightlyTrade:185, kurtarmaPlan:219, kurtarmayaGit:235, kurtarmaSonuc:240, hasPaper:252, papersAt:254, buyPaper:255, feastHere:267, feast:272
- **travel.ts** (96 satır) — Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
  place:11, here:12, MIN_PER_UNIT:15, isOpen:18, arrive:20, route:27, TravelPlan:49, planTravel:50, travel:68, activityPlace:80, activityOpen:86, activityHere:91, npcHere:94, peopleAt:95
- **unlocks.ts** (70 satır) — Sistemlerin kademeli açılışı ve tanıtımı: her sistem kendi hikâye anına kadar görünmez; açıldığı an deftere bir kez "Yeni sayfa" olarak işlenir (arayüzde storyT
  Unlock:11, UNLOCKS:20, isUnlocked:50, acik:52, ACILIM_BAYRAK:57, acilimGoc:58, newUnlocks:65
- **usta.ts** (32 satır) — Usta işi: Demirci Kemal kuşandığın silahı parayla yeniden döver. Geç oyunda biriken para güce dönüşür. Her kademe kalıcı +%5 silah hasarı; kademeler hikâyeyle a
  USTA_YER:8, USTA_KADEME:10, ustaSeviye:16, ustaPay:17, ustaSiradaki:18, ustaYapilir:19, ustaIsi:27
- **yol.ts** (81 satır) — Yolda karşına çıkanların bedeli ve hatırası (DOM yok): kaybedilen yol savaşı, muhtara ayrılan bakır, cebe konan bakır, yardım edilen yaşlı kadın, ıslak uyku, ge
  YolHafiza:11, yolOf:12, KAYIP:15, yaraCarpan:17, yolKaybi:19, ISLAK:30, yolUyku:31, KOY:40, SAHIP_SORAR:41, koyeVaris:43, yolAnahtar:57, KURT_KALIR:58, yolKurdu:60, geriKacisSans:64, tokezSans:65, secimRiski:67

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
- **app.ts** (983 satır) — Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
  startApp:99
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
- **feel.ts** (346 satır) — His: ses efektleri, ortam sesi ve titreşim. Dünya sesleri (vuruş, büyü, para…) gerçek kayıttır (src/assets/ses/efekt_*.ogg, hangi olayın hangi kaydı çaldığı eng
  woodHit:58, buyuSesi:91, atisSesi:96, Sfx:98, sfx:100, Buzz:151, buzz:152, ambientAvailable:170, ambience:217, sceneAmbience:225, bellCue:232, harabeAudio:255, travelSteps:270, stepsBurst:284, harabeSteps:289, howl:291, oneShot:297, audioOut:302, kalp:318, unlockAudio:335, note:341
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
- **nobet-view.ts** (560 satır) — Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler. Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart se
  lootText:34, openNobet:68, openNobetHub:559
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
- **screens.ts** (757 satır)
  UiState:58, gainList:65, Vital:75, vitals:76, Alert:87, alerts:88, DARK_WARN_MIN:101, timeNote:103, statusBar:112, nextCard:138, defterScreen:186, vucutScreen:310, cantaScreen:343, calisScreen:426, sessionSheet:472, KIND_NAMES:522, setChip:524, gorevlerPage:530, pazarSection:589, runeSvg:660
- **seek-view.ts** (114 satır) — Etrafa bak: yer resminin içine saklanmış şeyleri mercekle bulma oyunu. Mercek parmağını izler; içinde saklı şeyler büyür ve belirginleşir. Bırakırken merceğin o
  openSeek:21
- **session-view.ts** (95 satır) — Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
  openSessionSheet:14, openSessionRun:39
- **settings.ts** (33 satır) — Oyuncu ayarları (kayıttan ayrı tutulur; yeni oyun başlatmak ayarları silmez).
  Settings:3, VolSetting:5, BoolSetting:6, settings:11, saveSettings:16, applySettings:17, animScale:21, dilSec:29
- **siege-view.ts** (358 satır)
  openSiege:357
- **sketch.ts** (308 satır) — Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi. Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
  esc:10, roughPath:15, roughEllipse:26, inkBar:33, portrait:45, WOLF_OUTLINE:62, wolfSketch:63, humanSketch:90, bodySketch:112, ICONS:161, itemIcon:173, VITAL_ICONS:239, ACT_ICONS:250, STRUCT_ICONS:281, SET_ICONS:290
- **spell-paint.ts** (273 satır) — Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat, nöbet, harabe). Ateş ve şimşek kendi dosyaları
  Boya:6, BOYALI:8, YERINDE:10, AHIT_TAMAM:12, ahitGorunus:13, boyaSure:14, boyaEkle:18, boyaCiz:22, Ucus:125, UCUS:127, ucusSure:128, ucusEkle:131, ucusNokta:136, ucusCiz:140
- **stealth-view.ts** (192 satır) — Gizlenme ekranı: parmağını basılı tut, oraya doğru sinsice yürürsün; bırakınca durursun. "Koş" hızlı ama sesli. "Taş at": dokunduğun yere taş düşer, yakın bekçi
  openStealth:191
- **title.ts** (127 satır) — Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
  TitleOpts:12, showTitle:14
- **trade-view.ts** (93 satır) — Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
  openCaravan:18
