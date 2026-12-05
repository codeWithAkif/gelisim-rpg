# Kod haritası

Otomatik üretilir: `node tools/harita.mjs`. Elle düzenleme. Dosya, satır sayısı, görevi (dosyanın ilk yorumu) ve dışa aktardığı adlar (`ad:satır`).

## src/content

- **attr-use.ts** (53 satır) — Her özellik oyunda ne işe yarar: çalışma ekranında ve Vücut sayfasında tek cümle. Config editöründe karşılığı yok. Yalnızca kodda gerçekten işleyen etkiler yazı
  ATTR_USE:4, attrUse:52
- **attrs.ts** (9 satır) — Editörde karşılığı olmayan ek beceriler; config'e buradan eklenir.
  EXTRA_ATTRS:4
- **chapters.ts** (217 satır) — Bölüm 2–4 içeriği: yerler, yollar, kişiler, düşmanlar, savaş haritaları, görevler ve hikâye sayfaları. Ana hikâye: Annem bir Ölçer'di. On iki yıl önce başkent A
  CHAPTER_PLACES:12, CHAPTER_ROADS:31, CHAPTER_NPCS:38, CHAPTER_NPC_PLACE:46, CHAPTER_ENEMIES:56, CHAPTER_MAPS:77, CHAPTER_QUESTS:135, CHAPTER_RELICS:210
- **engineering.ts** (49 satır) — Mühendislik: kalıcı yapılar (barikat, tuzak, ileride kuşatma silahları). Bir kez yapılır, tükenmez; sökülünce malzemesinin çoğu geri gelir; türün seviyesi atöly
  StructKind:6, StructureDef:7, STRUCTURES:17, structure:39
- **estate.ts** (75 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbeler. Veri burada; kurallar engine/estate.ts içinde.
  RankDef:6, RANKS:8, HouseLevel:18, HOUSES:19, HOME_PLACES:24, VentureDef:27, VENTURES:28, HeroRole:36, ROLE_NAMES:37, HeroDef:38, HEROES:39, heroDef:49, JobDef:52, JOBS:53, jobDef:68
- **explore.ts** (65 satır) — Keşif içeriği: her yerde etrafı arayınca neler bulunabilir, defterin koleksiyon sayfaları ve köylülerin günlük küçük istekleri. (Config editöründe karşılığı yok
  CollKind:4, Collectible:5, COLLECTIBLES:11, COLL_KIND_NAMES:28, Find:31, FINDS:32, RelicFind:42, RELIC_FINDS:43, FINDS_PER_DAY:48, SEARCH_MINUTES:49, RequestDef:52, REQUESTS:53, REQUESTS_PER_DAY:64
- **gear.ts** (81 satır) — Giyim ve silah kuşamı: hangi eşya nereye takılır, ne kadar korur, neyi güçlendirir. Baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), 
  WearPart:6, GearMeta:7, GEAR:17, GEAR_CRAFTS:71
- **guides.ts** (43 satır) — İlk girişte kısa öğütler: barikat, gizlenme, harabe ve Ölçer işi. Sayfa sayfa gösterilir, bir kez. Kim söylüyor, hangi portreyle. Savaştaki adım adım dersler (H
  Guide:3, GUIDES:4
- **hunt.ts** (9 satır) — Av: hikâyeden bağımsız, istediğin zaman çıkıp yabanda dövüşmek (altıgen savaş, barikat ya da gizlenme). Yalnız vahşi yerlerde; her sefer biraz zaman ve enerji a
  Hunt:3, HUNTS:4, HUNT_MINUTES:8
- **map.ts** (54 satır) — Dünya haritası: yerler, yollar ve kim nerede. Koordinatlar ülke haritası birimidir (1000 × 1400). Taşpınar vadisi haritanın ortasında; uzak yerler sonraki bölüm
  Place:7, PLACES:15, Road:25, ROADS:31, NPC_PLACE:46, REGION_NAMES:47, ACTIVITY_PLACES:49, SHOP_PLACE:52, START_PLACE:53
- **mother-pages.ts** (31 satır) — Annenin deney sayfaları: defterden kopup dünyaya dağılmış bilmeceler. Her biri bir imza büyüyü anlatır; cevabı oyuncu kendisi bulur (Defter → Büyüler → Deney ya
  MotherPage:3, MOTHER_PAGES:7, motherPage:30
- **notlar.ts** (53 satır) — Defterin kenar notları (Faz 8): oyuncunun seçimine ve keşfine göre defter kendi kendine not düşer. Düz cümleler, tek fikir.
  Not:5, NOTLAR:6
- **okuma.ts** (12 satır) — Dünyayı okuma: yerlerde taşa, ağaca, duvara kazınmış rün işaretleri. Kaynağı okuyabilmek için işaretteki maddeleri bilmek gerekir. Okuyunca kısa bir not düşer v
  Isaret:3, ISARETLER:4, isaret:11
- **pets.ts** (25 satır) — Evcil hayvan türleri: kim ne iş görür, nereden alınır. Köpek hikâyeden (Hasan), diğerleri yavru olarak alınır. Savaşta kullanılan istatistikler ENEMIES içine de
  PetType:5, PET_TYPES:11
- **relics.ts** (39 satır) — Kadim eşyalar: nadir bulunan, bulununca güçte ani sıçrama yaratan eşyalar. Etkileri kalıcıdır ve doğrudan seviyeye eklenir (çalışmanın azalan getirisi işlemez).
  Relic:5, RELICS:6
- **scenes.ts** (922 satır) — Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatı
  MOTTO:6, Voice:8, AmbCue:9, Beat:10, Spot:22, Scene:23, sahneSec:32, SCENES:36, SPEAKERS:891, sisSides:909, fill:921
- **spells.ts** (16 satır) — Kadim çağrılar: element sayfasıyla değil, kadim bir eşyayı bulunca öğrenilen büyüler. Editörde karşılıkları yok; config'e buradan eklenir. Kaynak element yalnız
  EXTRA_SPELLS:6, RELIC_SPELLS:15
- **story.ts** (215 satır) — Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.  Özet (oyuncuya parça parça açılır): Annen bir Ölçer'di: büyüyü dua değil hesap olarak gören, ateşi
  IntroPage:15, INTRO:16, Milestone:23, Chapter:36, CHAPTERS:41, ELEMENT_PAGES:207
- **synthesis.ts** (134 satır) — Büyü sentezi: madde × biçim. "Büyü dua değil, hesap." Bir büyünün gücü maddenin fiziğinden gelir. Madde: annenin elementleri ve birleşimleri (birleşimler config
  FormId:7, Form:8, FORMS:9, form:17, Matter:20, MATTERS:23, matter:48, CLASHES:50, Fx:54, formMismatch:56, BOOK_CELLS:66, SIGNATURES:72, generateSpell:99, synthSpells:125
- **taspinar-sahne.ts** (155 satır) — Taşpınar tanışma sahneleri (Bölüm 1, G6–G25): her köylünün bir huyu var; cümleler kısa ve düz.
  TASPINAR_SPEAKERS:14, TASPINAR_SCENES:19
- **taspinar.ts** (113 satır) — Taşpınar akışı (Bölüm 1, 25 görev): köylüleri tanıma; büyü 17. görevde. Günler enerji bitince uyumakla kendiliğinden geçer; gün kilidi yok. Bu dosya yalnız tür 
  Oyun:7, TASPINAR_OYUN:8, TASPINAR_KAZANC:27, TASPINAR_NPCS:36, TASPINAR_NPC_PLACE:41, TASPINAR_QUESTS:46, SecimEtki:102, SECIM_ETKI:103
- **trade.ts** (60 satır) — Kervan ticareti: mallar, ticaret yerleri, yollar ve belgeler (parayla alınan, hikâyenin kapısını açan kâğıtlar). Kurallar engine/trade.ts içinde. Editörde karşı
  Region:5, Good:6, GOODS:8, good:20, TRADE_POSTS:23, REGION_NAMES:24, Route:27, ROUTES:28, route:36, CART_CAP:39, CART_COSTS:40, Paper:43, PAPERS:44, paper:54, FEAST_BONUS:58, FEAST_COST:59
- **travel-events.ts** (30 satır) — Yolda karşına çıkabilecekler. Her olayın koşulu, ağırlığı ve seçenekleri var; sonuçları engine/journey.ts uygular.
  TravelEventDef:3, TRAVEL_EVENTS:8
- **world.ts** (275 satır)
  ItemKind:6, GameItem:7, GAME_ITEMS:20, Craft:48, CRAFTS:50, SHOP:56, MARKETS:58, CONFIG_PRICES:64, CONFIG_WEAPON_DAMAGE:67, CONFIG_ARMOR:68, Npc:70, NPCS:71, teacherOf:79, Terrain:81, TerrainInfo:82, TERRAIN:83, WeakPoint:94, FoeWords:95, WOLF_WORDS:96, EnemyDef:97, ENEMIES:104, AMBUSH_MAP:124, QuestDef:126, QUESTS:144, MapStart:205, BattleMap:206, MAPS:208, MAP_CHARS:268

## src/engine

- **actions.ts** (138 satır) — Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
  PlaceAction:26, placeActions:31, nextHint:80, NextStep:90, nextStep:93
- **borc.ts** (31 satır) — Denge borcu: büyü dışarıdan güç çekince dünyada borç birikir (rün dili, kaynak k_cevre/k_ocak). Saf kural dosyası (DOM yok). Borç oyuncunun kendi mana'sından ay
  BORC_ESIK:6, BORC_TAVAN:7, BORC_GUNLUK_AZALMA:8, borc:10, borcKademe:11, borcEkle:15, borcOde:22, borcGun:26, borcBaski:28, borcKurtVar:30
- **boss.ts** (25 satır) — Bekçibaşı (harabe patronu) saldırı kalıpları: hazırlık (uyarı), icra, sersemleme. Saf veri ve küçük yardımcılar (DOM yok). Oyuncu kalıbı görüp kaçabilir: atılma
  BossMove:3, BossPat:4, BOSS:5, ATILIS_REACH:13, bossPhase:14, bossTempo:16, chooseMove:18, inLane:24
- **buyugelisim.ts** (60 satır) — Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır. Kural tek yerde: dört savaş sahnesi (altıgen, bari
  ESIK:7, SV_MAX:8, SV_GUC:9, SV_DOLMA:10, Yetenek:11, YetenekBilgi:12, yetenekler:28, buyuPuan:34, svOf:35, buyuSv:36, acikYetenek:38, yetenekVar:39, buyuGuc:40, buyuDolma:41, buyuKaydet:43, buyuSay:51, buyuBosalt:52, GENIS_R:55, zincirEk:56, alanKat:57, sureKat:58, etkiKat:59
- **cevirmen.ts** (42 satır) — Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı). Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini 
  Cevri:20, cevir:24
- **coach.ts** (66 satır) — İlk savaşta Hasan'ın dersi: oyuncu bir şey yaptıkça bir sonraki adıma geçilir. DOM yok; balon ui/battle-view.ts içinde.
  CoachStep:2, CoachEvent:4, CoachLine:6, coachLine:8, coachNext:20, coachLearned:31, SpellStep:34, SpellEvent:35, spellCoachLine:36, spellCoachNext:45, caravanTip:57
- **combat.ts** (791 satır) — Altıgen haritada sıra tabanlı taktik savaş. Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler. Kritik vuruş: silah ustalığı + 
  Weather:22, XY:23, Unit:24, BattleEvent:32, Battle:47, key:72, inside:73, neighbors:74, dist:79, behind:84, planar:89, WIND_NAMES:90, Scenario:94, Plan:95, DEFAULT_PLAN:96, foeWords:99, cap:100, makeScenario:104, PrepOption:114, prepOptions:115, doPrep:126, prepDone:134, planCost:137, Advice:146, assessPlan:148, player:187, allies:188, enemies:189, unitAt:190, unitById:191, maxHp:193, enemySpots:203, createBattle:217, weatherEnv:280, ctxAt:287, moveRange:293, sightRange:298, visible:304, knownWeakPoints:311, discoverable:316 … (+31)
- **config.ts** (80 satır) — Config editöründen gelen oyun config'inin tipleri ve hızlı erişim indeksleri.
  Link:7, Attribute:8, Activity:16, Derived:22, Environment:26, Item:30, Category:35, Giver:36, Importance:37, RepDim:38, Element:39, Combo:40, Spell:41, GameConfig:43, Config:50, config:79
- **curve.ts** (78 satır) — Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu. Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu
  EGRI:9, GOREV_SAYISI:14, egriNo:17, hedefZorluk:25, hedefGuc:26, hedefFark:28, GUC_OZELLIKLERI:31, GUC_OLCEK:32, MIKRO:34, DON_MIKRO:35, mikroGuc:36, oyuncuGucu:38, Gorev:43, GOREVLER:52, gorevNo:61, ZORLUK_ADIM:66, ERKEN_ZAYIF:68, erkenCarpan:69, zorlukOlcek:70, GUC_HISSI:76, gucCarpan:77
- **derived.ts** (59 satır) — Türetilmiş değerler (kritik, kaçınma, isabet…) = taban + Σ katsayı × özellik, sonra ekipman bonusu, sonra ortam yüzdesi. Anatomi bilgisi hedefin türüne göre seç
  Context:7, envPct:16, effectiveAttr:28, DerivedBreakdown:33, derived:35, maxMana:56
- **don.ts** (8 satır) — DÖN: Lonca'nın yasakladığı döngü rünü. Çevre kaynağıyla ve e_kendi sonrası açılır. Dengeli DÖN (iki VER ile borç sıfır) güçlü ve geniştir; dengesiz DÖN borcu ka
  DON_GUC:4, donAcikMi:5, donSecili:6, donDengeli:7
- **dostluk.ts** (39 satır) — Dostluk: köylülere yardım ettikçe artar (0–10). Ustaların ders ücreti dostlukla iner, en sonda bedava olur.
  Tepki:7, BUYU_TEPKI:8, TEPKI_METIN:9, buyuAcikMi:13, tepki:14, DOST_ENFAZLA:15, DOST_ESIK:17, dostluk:18, dostArttir:19, dersCarpan:30, dersUcreti:35, dostRozet:38
- **encounter.ts** (96 satır) — Karşılaşmalar: kaç düşman çıkar, gece ne değişir, hangi savaş şekilleriyle karşılanır. Her karşılaşmada (görev savaşı ya da yolda pusu) oyuncu nasıl savaşacağın
  isBoss:10, isHuman:11, encounterSeed:14, rollFoes:24, Bonus:37, bonusOf:38, bonusMoney:41, Mode:46, Context:47, ModeOption:48, stealthGoal:53, barikatAcik:58, BARIKAT_KILIT:59, modeOptions:60, BARIKAT_CARPAN:75, siegeFromFoes:76, groundOf:92
- **engineering.ts** (105 satır) — Mühendislik atölyesi: kalıcı yapılar yapılır, geliştirilir, sökülür. DOM yok. Yapılar tükenmez: kuşatmada ve savaş hazırlığında kullanılır, sonra yerinde durur.
  REFUND:11, Yapi:12, yapiOf:13, owned:14, levelOf:15, engLevel:18, Check:25, canBuild:26, build:36, upgradeNeed:48, canUpgrade:53, upgrade:61, refundOf:71, dismantle:76, barricadeMul:87, CIVI_ARALIK:89, civiHasar:90, FREE_STAKES:92, barricadeCount:93, TrapEffect:94, trapEffect:95, trapsOwned:102
- **estate.ts** (249 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbe. DOM yok. Adamlar evde yaşar; yanında gezenler (en çok 2) savaşta yardım eder. Yanında
  Hero:13, HeroSkill:16, SKILL_NAMES:17, heroSkill:19, practice:20, Mission:21, Venture:22, Estate:23, est:25, score:29, rankOf:35, rankNo:39, diyarOpen:41, VENTURE_GATE:43, venturesOpen:44, Check:47, canBuyHouse:54, buyHouse:66, houseOf:71, homeBed:73, heroLimit:76, heroStats:77, heroOf:81, candidatesAt:82, canHire:83, hire:93, dismiss:98, xpFor:103, gainXp:104, heroFree:109, PARTY_MAX:112, partyHeroes:113, togglePartyCheck:114, toggleParty:123, etaTo:131, callable:135, callHero:140, callMany:146, afterBattle:152, jobsFor:165 … (+12)
- **explore.ts** (170 satır) — Keşif: etrafı aramak, koleksiyon, günlük istekler ve gezdikçe açılan harita (DOM yok).
  markSeen:17, isSeen:24, seenCount:32, collected:38, collectible:43, SearchResult:46, searchInfo:49, canSearch:53, findChance:63, beginSearch:70, collectFind:88, searchHere:120, RequestView:139, dailyRequests:140, deliverRequest:156
- **finance.ts** (156 satır) — Küçük çaplı para düzeni: satış (günlük fiyat, aynı malı çok satınca düşen fiyat) ve ortaklıklar (birine para koyup her gece payını almak; risk var, para batabil
  ITEM_VALUES:12, KEEPSAKES:18, itemValue:19, dayFactor:33, sellPrice:39, SellCheck:44, canSell:45, sell:53, Partner:64, PARTNERS:74, partner:92, partnerAt:93, stake:94, FINANCE_GATE:96, financeOpen:97, partnerLock:98, invest:103, withdraw:116, NightLine:124, nightlyFinance:126, ledger:152
- **foekinds.ts** (45 satır) — Harabede kurt çeşitleri: her biri farklı hızda, dayanıklılıkta ve saldırı şeklinde. Saf veri ve küçük yardımcılar (DOM yok); harabe motoru (scavenge.ts) kullanı
  FoeKind:3, FoeKindDef:4, FOE_KINDS:15, rollKind:22, withKind:28, kindArt:33, kindSheet:34, kindAttack:36, STRIKE_TIME:38, WOLF_BODY:40, stillHeight:42, sheetHeight:44
- **gear.ts** (93 satır) — Kuşam: baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), yay. İki elli silah sol eli de kaplar. Yay ayrı yuvadadır: kılıçla birlikte t
  GearSlot:9, WEAR_SLOTS:10, HAND_SLOTS:11, SLOT_NAMES:12, gearOf:16, isTwoHanded:25, wornIds:26, totalArmor:31, totalDodge:37, gearBonus:39, WeaponSet:43, honeMul:46, weaponSet:47, hasBow:61, slotsFor:64, equipGear:75, unequipGear:87, normalizeGear:89
- **gesture.ts** (124 satır) — Parmak hareketlerini okumak (DOM yok): kaydırma yönü, kesik çizgisi, işaret (rün) tanıma. Noktalar ekran pikseli; t milisaniye.
  P:5, pathLength:8, Swipe:13, swipeOf:15, angleDiff:21, dirScore:23, strokeHits:35, slashScore:44, RUNES:56, ELEMENT_RUNES:71, FORM_RUNES:72, runeScore:99, recognize:106, spellRunes:112, castQuality:123
- **healing.ts** (28 satır) — Yara bakımı: sargı bezi, merhem gibi eşyalar canı doldurur (DOM yok).
  healOf:9, aidMul:11, HERBAL:13, herbMul:14, healPower:16, restHealBonus:18, useHeal:20
- **inventory.ts** (147 satır) — Çanta: göz sayısı kuşanılan çantaya bağlı; eşyalar yığın hâlinde göz kaplar. Kuşanılan silah, giysi ve çanta göz kaplamaz.
  ItemInfo:11, itemInfo:12, DEFAULT_BAG:19, bagOf:20, POUCH_SHARE:22, pouchSlots:23, pouchesOf:24, capacity:25, attachPouch:31, detachPouch:39, InvTab:47, INV_TABS:48, inTab:55, Stack:58, stacks:59, slotsUsed:69, addItem:72, removeItem:84, freeCount:89, equip:93, unequip:112, drop:118, buy:123, craftCheck:134, craftById:139, completeCraft:141
- **journey.ts** (171 satır) — Yolculuk haritada gerçek zamanlı ama sıkıştırılmış ilerler: oyunda 1 saatlik yol ≈ 10 sn. Oyun saati yolun gerçek süresi kadar ilerler. Yolda sürprizler çıkar; 
  JourneyEvent:13, MS_PER_GAME_MIN:15, Journey:17, startJourney:40, journeyProgress:63, journeyLeftMs:68, journeyPoint:73, dueEvent:82, pauseJourney:88, resumeJourney:89, canUseChoice:91, EventOutcome:96, resolveEvent:98, finishJourney:148, turnBack:161
- **kaynak.ts** (38 satır) — Büyünün kaynağı (rün dilindeki AL): kendi manan ya da çevre. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Çevre: büyü daha güç
  KaynakId:7, KAYNAK_AYAR:8, TUT_GUC:14, KURAL_ACILIS:17, Kural:18, kuralAcik:19, Eger:20, EGER_VAR:21, egerSecili:22, baglaAcik:23, alanCarpan:24, egerMul:25, kaynakAcik:26, kaynakId:27, kaynakGuc:30, castBorc:32, donAcik:37
- **kendirun.ts** (31 satır) — Rün stüdyosu (Faz 4): bildiğin bir büyüye kendi adını verirsin (makro rün). Ad her yerde görünür: savaş listesi, defter, anlatım. Saf kural dosyası (DOM yok). A
  AD_EN_AZ:6, adHakki:8, adTemizle:9, adVer:11, adSil:22, uygulaAdlar:25, asilAd:28, buyuAdi:30
- **magic.ts** (191 satır)
  SPELL_FX:19, baseElements:38, hexRange:44, hexArea:45, SpellOption:48, spellOptions:50, areaHexes:75, SpellPreview:81, previewSpell:82, castSpell:101, failedCast:186
- **nobet.ts** (596 satır)
  NFIELD:31, TOWER:32, NobetSite:36, NOBET_SITES:38, nobetSite:44, NobetSave:47, nobetSave:49, StatId:52, STAT_NAMES:53, upgradeCost:54, Card:57, CARDS:58, NFoe:87, Shot:88, NFx:89, Nobet:93, Bar:111, Trap:112, BAR_LEN:113, createNobet:115, statValue:134, buyUpgrade:135, availableCards:145, rerollCards:153, canCallWave:163, callWave:164, SUPPLIES:169, useSupply:170, pickCard:174, placePet:196, petGuard:201, SpellKind:203, SpellId:204, NSpell:205, NLine:207, SPELL_KIND:209, addNobetSpell:232, spellReady:240, NobetAim:246, nobetAim:247 … (+21)
- **notlar.ts** (13 satır) — Defterin kenar notları: koşulu sağlanan not bir kez düşülür, günlüğe yazılır. Saf (DOM yok).
  notlariIsle:7, notListesi:12
- **okuma.ts** (23 satır) — Dünyayı okuma: bulunduğun yerdeki rün işaretini okursun. Maddeleri bilmiyorsan okuyamazsın. Saf TS.
  okundu:5, isaretlerAt:7, bilinmeyen:8, okunabilir:9, oku:17, okunanSayi:22
- **olcer.ts** (148 satır) — Ölçer işi: annenin büyüsü dua değil hesaptır. "Sönen her ateş, başka bir ocakta yanar." Küçük bir ısı ağı: düğümler (ocak, pınar, ağıl...) ve aralarındaki yolla
  HNode:11, HLevel:18, OLCER_LEVELS:20, olcerLevel:48, HState:50, bonusMoves:56, bonusMeasures:57, createPuzzle:59, totalHeat:65, linked:66, nodeOk:68, allOk:69, measure:72, MoveResult:87, transfer:89, solve:101, OLCER_PLACE:123, OLCER_MINUTES:124, olcerOpen:125, solvedLevels:126, nextLevel:128, canStartOlcer:129, finishOlcer:137
- **pet.ts** (125 satır) — Evcil hayvan: yaşar, acıkır, keyfi değişir; bakım bağı büyütür, bağ yetenek açar. Bir seferde tek hayvan yanında gezer; evin varsa diğerleri evde yaşar. DOM yok
  Pet:8, petType:10, fill:13, companion:17, homePets:18, homeSlots:20, petMul:24, moodWord:28, perksOf:29, doing:31, tickPets:41, Act:56, feed:57, caress:68, play:75, rename:86, canAdopt:92, adopt:100, swapWithHome:108, sendHome:115, release:122
- **progression.ts** (139 satır) — Gerçekçi gelişim: yaptığın şeyde gelişirsin, özellikler birbirini besler,
  DEFERRED_CATEGORIES:13, GainReport:16, applyGain:19, ActivityCheck:35, canDoActivity:37, ActivityResult:60, doActivity:63, realUse:81, summarize:89, SleepReport:95, sleep:99, lastNight:125, sinceStart:127, eat:132
- **quests.ts** (97 satır) — Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
  npc:13, QuestView:15, questList:16, barikatYapildi:30, acceptQuest:31, RewardReport:42, completeQuest:43, isEnerji:75, walkQuest:77, itemName:91, QuestKind:94, questKind:95, KIND_ORDER:96
- **relics.ts** (22 satır) — Kadim eşya kazanmak: seviyeye doğrudan, kalıcı sıçrama.
  hasRelic:7, grantRelic:9
- **rest.ts** (112 satır) — Uyku ve dinlenme: nerede uyuduğun önemli. Seni misafir eden birinin evinde güvenle dinlenirsin; çadırda ya da açıkta uyumak tehlikelidir (hırsız, kurt, soğuk, y
  Lodging:18, LODGINGS:19, lodgingAt:28, SleepKind:36, SleepOption:37, sleepOptions:38, campRisk:54, NightEvent:61, SleepResult:62, sleepAt:64, RestResult:98, rest:100
- **rng.ts** (14 satır) — Tekrarlanabilir rastgelelik (mulberry32). Savaş durumu tohumla birlikte kaydedilir.
  Rng:2
- **roomobj.ts** (105 satır) — Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde. Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çam
  ObjKind:6, RoomObj:7, ZoneKind:9, Zone:10, OBJ_INFO:12, AVIZE_R:20, BARUT_R:21, ZONE_R:22, ZONE_SECS:23, wallLength:25, WALL_GAP:26, FIRE_DPS:27, SLIP_SECS:28, MUD_PLAYER:29, OBJ_BAND:30, Cause:32, Reaction:33, reaction:35, bandOf:42, inObjBand:43, zoneEffect:46, PlaceArgs:54, placeObjects:57, PACK_MIN:77, ALFA_SPEED:78, FEAR_SECS:79, FIRE_RECOIL:80, isWolf:81, pickAlfa:83, flankSecs:87, FLANK_LAND:88, FLANK_TIME:89, DASH_MAX:93, LUNGE_GAP:95, raidPlan:97, RAID_PLANNED:101, CLEAN_LOSS:103, raidBonus:104
- **runes.ts** (58 satır) — Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu. Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × 
  OPERATORLER:9, Operator:10, KAYNAKLAR:12, Kaynak:13, KOSULLAR:15, KOSUL_CARPAN:16, TUT_SURE:17, Cumle:19, Derleme:20, Hata:21, Secenek:22, ayristir:26, derle:43
- **save.ts** (45 satır) — Offline kayıt: tarayıcı/uygulama deposu. Capacitor web görünümünde de kalıcıdır.
  load:6, save:13, reset:14, freezeSaves:22, encodeBackup:25, BackupInfo:28, decodeBackup:30, currentBackup:39, restoreBackup:42
- **scavenge.ts** (1144 satır)
  SpellKind:32, SPELL_KIND:33, scavSpellInfo:42, ROOM_W:51, EXIT_X:52, siteW:54, ROOM_WIDTHS:56, roomEdges:57, roomIndex:63, ladderAt:65, ScavSite:72, TIER_NAMES:80, SCAV_SITES:83, scavSite:117, SiteRule:119, SITE_RULES:120, siteRule:127, sitesAt:130, HarabeSave:133, harabeSave:134, layoutSeed:138, siteLevel:140, LOOT_MONEY:143, RENEW_DAYS:145, SiteReward:146, SITE_REWARDS:147, CHEST_ID:155, rewardFor:156, siteProgress:161, SCAV_ENERGY:166, canStartScav:167, step:181, SCAV_SHOTS_AT:183, ScavTraits:184, TraitLine:188, scavTraits:191, traitLines:209, FoundWeapon:227, FOUND_WEAPONS:228, LoadKind:238 … (+84)
- **secim.ts** (17 satır) — Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI).
  secimUygula:9
- **session.ts** (157 satır) — Gerçek zamanlı çalışma oturumları, sıkıştırılmış: 1 gerçek saniye = oyunda 1 dakika. Oyunda 1 saat çalışma (gerçekte 1 dk) bir tam oturumun kazancını verir. Otu
  TIME_SCALE:15, SessionOption:17, SESSION_OPTIONS:18, Session:26, boostOf:28, roundsLeft:30, recordPlay:32, wounded:40, SessionPlan:42, planSession:43, startSession:77, startCraft:83, sessionProgress:94, SessionResult:118, finishSession:120, fmtDur:148
- **siege.ts** (450 satır) — Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir. Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çe
  ARENA:27, CX:28, PLAYER_R:29, SiegeWave:31, SiegeDef:32, Barricade:34, Foe:35, Zone:37, Arrow:38, SiegeFx:39, Siege:44, guardOf:62, weaponPower:63, barricadeBudget:65, createSiege:66, placeBarricade:86, removeBarricade:97, placePet:101, startWave:104, BOW_COOLDOWN:121, canShoot:122, shoot:130, SiegeSpell:143, siegeSpells:144, SiegeAim:154, spellAim:155, THROW_RANGE:161, wallLen:163, castThrow:174, castWall:180, cast:202, ignite:257, step:267, restBetween:381, finishSiege:392, SIEGE_LEADER:412, MAX_ESCALATION:413, escalate:414, SIEGES:427
- **soundscape.ts** (67 satır) — Ses haritası: bulunduğun yerde hangi ortam kaydı ve hangi müzik çalar. Yalnız karar; çalma ui/feel.ts ve ui/music.ts içinde. Kaydı ya da müzik dosyası olmayan k
  ScapeKind:5, Scape:6, scapeOf:9, AmbId:17, AmbLayer:18, AmbPlan:19, ambientPlan:25, playableLayers:46, MusicContext:49, musicCandidates:54, pickTrack:63
- **spellfx.ts** (81 satır) — Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe). Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILD
  BoltStyle:8, boltStyle:12, WET_SECS:28, ECHO_MUL:30, ECHO_DELAY:31, PATLAMA_R:32, BOUNCE_MUL:33, BOUNCE_RANGE:34, BOUNCE_HEX:35, FoeState:36, Combo:37, wets:38, bounces:39, combo:40, fxKind:47, WALL_BOUNCE_MUL:52, MAX_WALL_BOUNCES:53, ROOM_CEIL:54, WPt:57, WSeg:58, HALKA_YARICAP:59, wallParcalari:61, KALICI_CARPAN:80
- **state.ts** (154 satır) — Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
  SAVE_VERSION:9, DAY_START_HOUR:10, DAY_MINUTES:11, NIGHT_START:12, AttrState:14, LogEntry:20, QuestState:21, GameState:23, newGame:85, migrate:102, level:128, repOf:130, addRep:131, clock:138, hourOf:143, minutesLeft:144, isNight:146, minutesToDark:148, log:150
- **stealth.ts** (206 satır) — Gizlenme (gerçek zamanlı): aşağıdan başlarsın, yukarıdaki hedefe görünmeden varmalısın. İnsanlar gözle görür (önlerinde bir görüş konisi; gece kısalır), kurtlar
  FIELD:14, PLAYER_R:15, Block:16, Watcher:17, StealthGoal:24, StealthFx:25, Stealth:26, stealthSkill:36, createStealth:43, lineOfSight:99, inBush:102, sight:104, canSee:109, canSmell:117, moveTo:125, stop:126, throwStone:128, stepStealth:138, suspicion:190, finishStealth:193
- **story.ts** (43 satır) — Hikâye ilerleyişi: kilometre taşları koşulları sağlanınca açılır ve etkilerini uygular.
  advanceStory:9, openSideStories:32, currentChapter:36, nextMilestone:39
- **synthesis.ts** (82 satır) — Büyü sentezi kuralları: çizilen element işaretlerinden madde, son işaretten biçim; ikisinden büyü. Keşif: yeni bir hücre ilk kez başarıyla yapılınca deftere yaz
  elementName:10, matterOf:13, cellSpellId:22, spellSequence:26, SynthResult:32, synthesize:34, discover:45, discovered:48, EXPERIMENT:51, ExperimentResult:52, experiment:53, cellCount:69, pageFound:72, pageSolved:73, pagesAt:75, pagesWaiting:77, takePage:78
- **tattoo.ts** (52 satır) — Dövme sistemi (Faz 5): rünleri derine yazarsın. Yer sayısı hikâyeyle açılır; iki kalıp vardır. · Lonca kalıbı: hızlı güç, ama her gün dünyaya borç yazar; G17–19
  Kalip:11, Dovme:12, DOVMECI_YER:13, FIYAT:14, SILME_FIYAT:15, LONCA_GUC:16, yerSayisi:19, dovmeler:23, bosYer:24, loncaKilitli:26, dovmeYaptir:28, dovmeSil:35, dovmeGuc:43, toplamDovmeGuc:47, dovmeCarpan:49, dovmeGun:51
- **thresholds.ts** (88 satır) — Eşikler: bir özellik belli bir seviyeye gelince açılan somut şey. Yeni kural yok; oyunda zaten var olan kapılar (zayıf noktalar, el işi, yapılar, büyüler, harab
  Threshold:12, allThresholds:21, met:45, crossedThresholds:52, nextThreshold:65, CORE_ATTRS:76, attrShown:81
- **timing.ts** (118 satır) — Zamanlama ve mini oyun hesapları (DOM yok). Oyuncunun eli ustalaştıkça değil, karakterin becerisi arttıkça "doğru an" genişler: refleksi yüksek karakterde savuş
  MiniKind:6, MINI_NAMES:23, miniFor:27, skillEase:31, miniEase:34, Grade:37, grade:42, HEDEF_PAY:51, DODGE_MINI_ISABET:53, attackWindow:55, attackTimingMods:64, dodgeWindow:73, dodgeMods:80, dodgeMod:88, rhythmScore:92, sessionRounds:106, MAX_FOCUS_BONUS:108, sessionBoost:113
- **trade.ts** (172 satır) — Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir. Yolun tehlikesi yola çıkmadan görünür: izci 
  Caravan:12, TradeState:13, tradeOf:15, tradeOpen:18, postAt:20, openPosts:25, goodValue:31, buyPrice:35, routeDanger:37, sellTotal:41, capacity:48, nextCartCost:49, buyCart:50, cartsBusy:59, cartsFree:60, guardPower:65, ambushChance:71, repelNeed:73, CaravanPlan:75, planCaravan:76, sendCaravan:97, CaravanReport:109, nightlyTrade:110, hasPaper:144, papersAt:146, buyPaper:147, feastHere:159, feast:164
- **travel.ts** (93 satır) — Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
  place:9, here:10, MIN_PER_UNIT:13, isOpen:16, arrive:18, route:25, TravelPlan:47, planTravel:48, travel:65, activityPlace:77, activityOpen:83, activityHere:88, npcHere:91, peopleAt:92
- **unlocks.ts** (33 satır) — Sistemlerin tanıtımı: bir sistem ilk kez açıldığında deftere bir kez "Yeni sayfa" olarak işlenir. Hikâye sayfalarıyla aynı anda gösterilir (arayüzde storyTick).
  Unlock:9, UNLOCKS:10, isUnlocked:25, newUnlocks:28

## src

- **fatal.ts** (74 satır) — Telefonda bir şey ters giderse boş ekran yerine ne olduğunu gösterir. Ayrıca açılışta arayüzün gerçekten ekranda olduğunu denetler; değilse tanı bilgisini göste
  showProblem:9, installErrorScreen:29, checkLayout:60
- **main.ts** (46 satır)
- **notify.ts** (35 satır) — Telefon bildirimi: çalışma/el işi bittiğinde haber verir (uygulama kapalı olsa da). Eski APK'da eklenti yoksa sessizce atlanır.
  notifyAt:9, clearNotify:27
- **update.ts** (127 satır) — Açılışta güncelleme: GitHub'daki son sürümü kontrol eder. - Yeni web paketi (dist.zip) varsa indirip uygular; uygulama bir kez yeniden yüklenir. - Yeni yerel sü
  RELEASE_REPO:8, APP_VERSION:9, APK_URL:10, newer:15, UpdateStatus:23, lastUpdateStatus:25, updateLog:27, note:28, markReady:37, UpdateHooks:50, checkForUpdates:78
- **vite-env.d.ts** (4 satır) — / <reference types="vite/client" />

## src/ui

- **anim.ts** (38 satır) — Hareketli çizimler: "anim_<ad>.webp" 2×2 kareli bir sayfadır (soldan sağa, yukarıdan aşağıya 4 kare). anim_kahraman_yuru  – kahraman yürüyüşü          anim_kahr
  hasSheet:12, Quad:13, quad:15, quadG:20, walkFrame:25, bowFrame:27, gait:29, drawQuad:34
- **animseq.ts** (27 satır) — Sekanslı animasyonlar: Gifer paketinden gelen ızgaralı sayfa + kare sırası ve süreleri (src/content/anim-sekanslar.json, 0-tabanlı). Saf mantık (DOM yok): zaman
  Sekans:5, DURMA_SEKANSLARI:8, sekansVar:9, SEKANS_OLCEK:11, oynatmaListesi:13, sekansSuresi:18, sekansKaresi:20, rastgeleTekrar:26
- **app.ts** (805 satır) — Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
  startApp:83
- **art.ts** (61 satır) — Çizilmiş görseller: src/assets/art altındaki dosyalar ada göre bulunur. portre_<npc>.webp, yer_<yer>.webp, esya_<eşya>.webp Görseli olmayanlar sketch.ts'teki es
  artUrl:10, personPic:13, itemPic:21, structPic:28, motherPic:34, placePic:40, spriteHtml:49, petArt:54
- **battle-render.ts** (535 satır) — Savaş haritası çizici: eğik (3/4) bakış, ayakta duran figürler, arazi nesneleri ve canlandırmalar. Savaş ekranı ve hazırlık ekranı aynı çiziciyi kullanır.
  MapView:17, Overlay:25, MapRenderer:36
- **battle-view.ts** (390 satır) — Savaş ekranı: canlı harita (battle-render) + alt panelde düşman eskizi, olasılıklar ve hamleler. Motor her eylemde olay üretir; burada sırayla canlandırılır, bi
  openBattle:30
- **daylight.ts** (59 satır) — Gün ışığı: oyun saatine göre arayüzün renkleri kademeli değişir. Şafakta açılır, akşam önce sıcak alacakaranlığa sonra geceye kararır.
  darkness:15, phase:22, PHASE_ICONS:31, applyDaylight:40
- **diyar-screen.ts** (124 satır) — Diyar sayfası: rütbe, ev, işletmeler, adamlar, görev panosu. Karar sayfası.
  diyarScreen:20
- **feel.ts** (262 satır) — His: ses efektleri, ortam sesi ve titreşim. Sesler dosya değil, WebAudio ile anında üretilir (tamamen offline, paket büyümez).
  woodHit:42, Sfx:53, sfx:54, Buzz:101, buzz:102, ambientAvailable:120, ambience:167, sceneAmbience:175, bellCue:182, harabeAudio:202, travelSteps:216, stepsBurst:230, harabeSteps:235, howl:237, oneShot:243, audioOut:248, unlockAudio:251, note:257
- **fire-fx.ts** (28 satır) — Mürekkep ve sulu boya alev: barikat savaşında, nöbette ve ateş şeritlerinde aynı çizim. Sıcak hale, kavrulmuş toprak, titreşen dört alev dili, sarı öz; ara ara 
  Ember:3, drawFlames:5, drawEmbers:21
- **foe-pose.ts** (53 satır) — Tek karelik düşman çizimlerini canlandırır (yürüme sekmesi, saldırı öncesi çömelme, saldırıda atılma, darbede geri savrulma). Saf hesap: çizim tarafı sonucu tuv
  Pose:6, PoseIn:7, attackFrame:22, REST:31, foePose:32
- **gesture-view.ts** (404 satır) — Savaşta parmak hareketleri: kurdun üstünden kesik çekmek, atılan kurttan kaçmak, büyünün işaretini çizmek, kurdu sürükleyip itmek. Hepsi kısa bir katmanda oynan
  FoeArt:64, foeArt:65, slashPrompt:84, dodgePrompt:164, runePrompt:227, castDrawPrompt:268, pushPrompt:317, bowPrompt:346
- **guide.ts** (31 satır) — İlk girişte öğüt: konuşanın portresi, sayfa sayfa kısa cümleler, en sonda "Başla". Bir kez gösterilir (s.story.flags.ogretici_<anahtar>); sonra doğrudan oyuna g
  withGuide:9
- **intro.ts** (35 satır) — Giriş görselleri: çizilmiş sahne görseli varsa o, yoksa titrek çizgili eskiz (ana menüde kullanılır). Oyunun açılışı artık sahne olarak oynar: content/scenes.ts
  art:7
- **lightning.ts** (81 satır) — Şimşek efekti: kırılan ana hat + dallar, üç katman parlama, vuruş patlaması, kıvılcım. Geometri saf ve tohumludur (test edilir); çizim canvas'a eklemeli (lighte
  Pt:3, Bolt:4, bolt:16, chain:29, skyBolt:35, BoltFx:37, boltLife:40, drawBolt:42, Impact:51, impact:52, drawImpact:55, chainFx:69, skyFx:75
- **map-view.ts** (291 satır) — Dünya haritası: elle çizilmiş ülke haritası, sürükle/yakınlaştır, yer seçimi ve yürüyüş canlandırması.
  MapHooks:98, mountMap:107
- **minigame.ts** (795 satır) — Mini oyunlar: çalışma oturumunda "odak turu". Her iş kendine benzer bir oyunla oynanır (~20 sn), sonuç 0–1. Kolaylık (ease) karakterin becerisinden gelir: pence
  MiniOpts:18, playMini:741
- **music.ts** (50 satır) — Müzik: src/assets/music altındaki dosyalar ada göre bulunur (muzik_<bölge>.ogg gibi; ayrıntı README.md). Dosya yoksa sessiz kalınır. Parça kesintisiz döner, böl
  availableTracks:11, playMusic:36
- **nobet-view.ts** (469 satır) — Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler. Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart se
  lootText:27, openNobet:59, openNobetHub:468
- **olcer-view.ts** (86 satır) — Ölçer işi ekranı: annenin defterinden bir sayfa gibi çizilmiş ısı ağı. Bir yere dokun (kaynak), sonra yolla bağlı bir komşuya dokun: bir birim ısı taşınır. "Ölç
  OlcerEnd:12, openOlcer:85
- **orientation.ts** (33 satır) — Ekran yönü: uygulama dikey kilitli başlar (AndroidManifest). Harabeye girince ekran kendiliğinden yana döner (yatay kilit; telefon hangi yana çevrilirse), çıkın
  lockLandscape:23, rotateFree:28, lockPortrait:30
- **plan-view.ts** (113 satır) — Savaş öncesi hazırlık: araziyi oku, zamanı ve giriş noktasını seç, tuzak kur, meşale al. Her seçimin getirdiği avantaj/dezavantaj anında görünür; plan savaşı ge
  openPlan:16
- **scav-view.ts** (638 satır) — Harabe araması ekranı: yan kesit, çok katlı yapı. Dokun: oraya yürür; mercek simgesine dokun: arar; çıkışa varınca çıkarsın.
  openScav:120, openScavHub:637
- **scene-view.ts** (173 satır) — Sahne oynatıcı: hikâyenin büyük anlarını sinema gibi gösterir. Karanlık zemin, üstte ve altta şerit, yavaşça yakınlaşan görsel, satır satır beliren yazı, sahnen
  SceneOpts:10, playScene:12
- **screens.ts** (634 satır)
  UiState:48, gainList:55, Vital:65, vitals:66, Alert:77, alerts:78, DARK_WARN_MIN:91, timeNote:93, statusBar:102, nextCard:128, defterScreen:136, vucutScreen:236, cantaScreen:269, calisScreen:342, sessionSheet:388, KIND_NAMES:438, gorevlerPage:442, pazarSection:482, runeSvg:553
- **seek-view.ts** (113 satır) — Etrafa bak: yer resminin içine saklanmış şeyleri mercekle bulma oyunu. Mercek parmağını izler; içinde saklı şeyler büyür ve belirginleşir. Bırakırken merceğin o
  openSeek:20
- **session-view.ts** (94 satır) — Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
  openSessionSheet:13, openSessionRun:38
- **settings.ts** (24 satır) — Oyuncu ayarları (kayıttan ayrı tutulur; yeni oyun başlatmak ayarları silmez).
  Settings:2, BoolSetting:3, settings:8, saveSettings:13, applySettings:14, animScale:18
- **siege-view.ts** (317 satır)
  openSiege:316
- **sketch.ts** (273 satır) — Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi. Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
  esc:9, roughPath:14, roughEllipse:25, inkBar:32, portrait:44, WOLF_OUTLINE:61, wolfSketch:62, humanSketch:89, bodySketch:111, ICONS:160, itemIcon:172, VITAL_ICONS:225, ACT_ICONS:236, STRUCT_ICONS:267
- **stealth-view.ts** (191 satır) — Gizlenme ekranı: parmağını basılı tut, oraya doğru sinsice yürürsün; bırakınca durursun. "Koş" hızlı ama sesli. "Taş at": dokunduğun yere taş düşer, yakın bekçi
  openStealth:190
- **title.ts** (108 satır) — Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
  TitleOpts:10, showTitle:12
- **trade-view.ts** (72 satır) — Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
  openCaravan:13
