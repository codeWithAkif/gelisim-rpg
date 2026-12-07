# Kod haritası

Otomatik üretilir: `node tools/harita.mjs`. Elle düzenleme. Dosya, satır sayısı, görevi (dosyanın ilk yorumu) ve dışa aktardığı adlar (`ad:satır`).

## src/content

- **attr-use.ts** (53 satır) — Her özellik oyunda ne işe yarar: çalışma ekranında ve Vücut sayfasında tek cümle. Config editöründe karşılığı yok. Yalnızca kodda gerçekten işleyen etkiler yazı
  ATTR_USE:4, attrUse:52
- **attrs.ts** (9 satır) — Editörde karşılığı olmayan ek beceriler; config'e buradan eklenir.
  EXTRA_ATTRS:4
- **chapters.ts** (231 satır) — Bölüm 2–4 içeriği: yerler, yollar, kişiler, düşmanlar, savaş haritaları, görevler ve hikâye sayfaları. Ana hikâye: kurgunun tek kaynağı docs/hikaye-omurgasi.md.
  CHAPTER_PLACES:11, CHAPTER_ROADS:30, CHAPTER_NPCS:37, CHAPTER_NPC_PLACE:45, CHAPTER_ENEMIES:55, CHAPTER_MAPS:76, CHAPTER_QUESTS:134, CHAPTER_RELICS:224
- **engineering.ts** (49 satır) — Mühendislik: kalıcı yapılar (barikat, tuzak, ileride kuşatma silahları). Bir kez yapılır, tükenmez; sökülünce malzemesinin çoğu geri gelir; türün seviyesi atöly
  StructKind:6, StructureDef:7, STRUCTURES:17, structure:39
- **estate.ts** (77 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbeler. Veri burada; kurallar engine/estate.ts içinde.
  RankKosul:7, RankDef:8, RANKS:10, HouseLevel:20, HOUSES:21, HOME_PLACES:26, VentureDef:29, VENTURES:30, HeroRole:38, ROLE_NAMES:39, HeroDef:40, HEROES:41, heroDef:51, JobDef:54, JOBS:55, jobDef:70
- **explore.ts** (65 satır) — Keşif içeriği: her yerde etrafı arayınca neler bulunabilir, defterin koleksiyon sayfaları ve köylülerin günlük küçük istekleri. (Config editöründe karşılığı yok
  CollKind:4, Collectible:5, COLLECTIBLES:11, COLL_KIND_NAMES:28, Find:31, FINDS:32, RelicFind:42, RELIC_FINDS:43, FINDS_PER_DAY:48, SEARCH_MINUTES:49, RequestDef:52, REQUESTS:53, REQUESTS_PER_DAY:64
- **gear.ts** (87 satır) — Giyim ve silah kuşamı: hangi eşya nereye takılır, ne kadar korur, neyi güçlendirir. Baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), 
  WearPart:6, GearMeta:7, GEAR:17, GEAR_CRAFTS:75
- **guides.ts** (43 satır) — İlk girişte kısa öğütler: barikat, gizlenme, harabe ve Ölçer işi. Sayfa sayfa gösterilir, bir kez. Kim söylüyor, hangi portreyle. Savaştaki adım adım dersler (H
  Guide:3, GUIDES:4
- **hunt.ts** (9 satır) — Av: hikâyeden bağımsız, istediğin zaman çıkıp yabanda dövüşmek (altıgen savaş, barikat ya da gizlenme). Yalnız vahşi yerlerde; her sefer biraz zaman ve enerji a
  Hunt:3, HUNTS:4, HUNT_MINUTES:8
- **kervan.ts** (65 satır) — Kervan yolunun çevresi: haydut yatakları, at ve kiralık muhafızlar. Kurallar engine/haydut.ts, engine/at.ts ve engine/trade.ts içinde. Editörde karşılığı yok.
  Kamp:9, KAMP_DOLMA:13, KAMPLAR:14, kamp:28, BASKIN_DAKIKA:30, KAMP_YERLERI:32, kampYollari:41, AT:49, KURTARMA:58, MUHAFIZ:62, ESLIK_YAVAS:64
- **kule-cizim.ts** (14 satır) — Nöbet kulesi resimlerinin oturuşu: resmin hangi satırı yere değer (taban), kahraman hangi satırda durur (ust). Oran, resmin yüksekliğine göre (0 üst, 1 alt). Ku
  KuleOturus:4, KULE_OTURUS:5, KULE_VARSAYILAN:11, EL_YUKSEK:13
- **map.ts** (57 satır) — Dünya haritası: yerler, yollar ve kim nerede. Koordinatlar ülke haritası birimidir (1000 × 1400). Taşpınar vadisi haritanın ortasında; uzak yerler sonraki bölüm
  Place:9, PLACES:17, Road:27, ROADS:33, NPC_PLACE:49, REGION_NAMES:50, ACTIVITY_PLACES:52, SHOP_PLACE:55, START_PLACE:56
- **mother-pages.ts** (31 satır) — Annenin deney sayfaları: defterden kopup dünyaya dağılmış bilmeceler. Her biri bir imza büyüyü anlatır; cevabı oyuncu kendisi bulur (Defter → Büyüler → Deney ya
  MotherPage:3, MOTHER_PAGES:7, motherPage:30
- **nobet-yardim.ts** (44 satır) — Nöbette köyden gelen yardım: defter sayfası dolunca biri koşarak kuleye gelir ve bir şey getirir (Hasan büyü tomarı, Ayşe kazık, Kemal ok…). Kartın kuralı engin
  YardimRol:3, GETIRILEN:5, YARDIMCILAR:32, ULAK_HIZ:39, getiren:40
- **notlar.ts** (53 satır) — Defterin kenar notları (Faz 8): oyuncunun seçimine ve keşfine göre defter kendi kendine not düşer. Düz cümleler, tek fikir.
  Not:5, NOTLAR:6
- **okuma.ts** (12 satır) — Dünyayı okuma: yerlerde taşa, ağaca, duvara kazınmış rün işaretleri. Kaynağı okuyabilmek için işaretteki maddeleri bilmek gerekir. Okuyunca kısa bir not düşer v
  Isaret:3, ISARETLER:4, isaret:11
- **pets.ts** (25 satır) — Evcil hayvan türleri: kim ne iş görür, nereden alınır. Köpek hikâyeden (Hasan), diğerleri yavru olarak alınır. Savaşta kullanılan istatistikler ENEMIES içine de
  PetType:5, PET_TYPES:11
- **relics.ts** (40 satır) — Kadim eşyalar: nadir bulunan, bulununca güçte ani sıçrama yaratan eşyalar. Etkileri kalıcıdır ve doğrudan seviyeye eklenir (çalışmanın azalan getirisi işlemez).
  Relic:6, RELICS:7
- **scenes.ts** (1066 satır) — Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatı
  MOTTO:6, Voice:8, AmbCue:9, Beat:10, Spot:23, Scene:24, sahneSec:34, SCENES:38, SPEAKERS:1034, sisSides:1053, fill:1065
- **spells.ts** (16 satır) — Kadim çağrılar: element sayfasıyla değil, kadim bir eşyayı bulunca öğrenilen büyüler. Editörde karşılıkları yok; config'e buradan eklenir. Kaynak element yalnız
  EXTRA_SPELLS:6, RELIC_SPELLS:15
- **story.ts** (231 satır) — Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.  Kurgunun tek kaynağı docs/hikaye-omurgasi.md (gizli gerçek, bölüm bölüm açılan sorular, karakter k
  IntroPage:12, INTRO:13, Milestone:20, Perde:36, Chapter:37, CHAPTERS:43, ELEMENT_PAGES:223
- **synthesis.ts** (158 satır) — Büyü sentezi: madde × biçim. "Büyü dua değil, hesap." Bir büyünün gücü maddenin fiziğinden gelir. Madde: annenin elementleri ve birleşimleri (birleşimler config
  FormId:7, Form:8, FORMS:9, form:17, Matter:20, MATTERS:23, matter:48, CLASHES:50, BuyuTuru:56, Fx:57, MADDE_TURU:59, turFx:67, formMismatch:75, BOOK_CELLS:85, SIGNATURES:91, generateSpell:118, synthSpells:149
- **taspinar-sahne.ts** (190 satır) — Taşpınar sahneleri (Bölüm 1, G6–G25): köylüler tek bir hikâyede buluşur. Lonca'nın sayımcısı dövmesizleri saymaya gelir; köy beni saklar, biri ihbar eder. Kurgu
  TASPINAR_SPEAKERS:15, TASPINAR_SCENES:20
- **taspinar.ts** (131 satır) — Taşpınar akışı (Bölüm 1, 25 görev): köylüler tek hikâyede buluşur (Lonca'nın sayımcısı); büyü 17. görevde. Günler enerji bitince uyumakla kendiliğinden geçer; g
  Oyun:7, TASPINAR_OYUN:8, TASPINAR_KAZANC:27, TASPINAR_NPCS:36, TASPINAR_NPC_PLACE:41, TASPINAR_QUESTS:46, SecimEtki:120, SECIM_ETKI:121
- **trade.ts** (60 satır) — Kervan ticareti: mallar, ticaret yerleri, yollar ve belgeler (parayla alınan, hikâyenin kapısını açan kâğıtlar). Kurallar engine/trade.ts içinde. Editörde karşı
  Region:5, Good:6, GOODS:8, good:20, TRADE_POSTS:23, REGION_NAMES:24, Route:27, ROUTES:28, route:36, CART_CAP:39, CART_COSTS:40, Paper:43, PAPERS:44, paper:54, FEAST_BONUS:58, FEAST_COST:59
- **travel-events.ts** (32 satır) — Yolda karşına çıkabilecekler. Her olayın koşulu, ağırlığı ve seçenekleri var; sonuçları engine/journey.ts uygular.
  TravelEventDef:3, TRAVEL_EVENTS:8
- **world.ts** (281 satır)
  ItemKind:7, GameItem:8, GAME_ITEMS:21, Craft:49, CRAFTS:51, SHOP:57, MARKETS:59, CONFIG_PRICES:65, CONFIG_WEAPON_DAMAGE:68, CONFIG_ARMOR:69, Npc:71, NPCS:72, teacherOf:80, Terrain:82, TerrainInfo:83, TERRAIN:84, WeakPoint:95, FoeWords:96, WOLF_WORDS:97, EnemyDef:98, ENEMIES:105, AMBUSH_MAP:125, QuestDef:127, QUESTS:149, MapStart:211, BattleMap:212, MAPS:214, MAP_CHARS:274
- **yan-hikaye.ts** (325 satır) — Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar. Gece Kedileri (Karaçam, hırsızlar loncası): yo
  YAN_NPCS:18, YAN_NPC_PLACE:21, YAN_QUESTS:25, YAN_RELICS:85, YAN_SECIM:92, YAN_MILESTONES:104, YAN_SPEAKERS:144, YAN_SCENES:148

## src/engine

- **actions.ts** (159 satır) — Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
  PlaceAction:32, placeActions:37, nextHint:97, NextStep:107, nextStep:110
- **at.ts** (42 satır) — At: pahalı alınır, her gece yem ister. Atla yolculuk kısa sürer ve az yorar; basılan kervana yalnız atlı yetişir. Yemsiz kalan at önce koşmaz, sonra kaçar. Saf 
  AtDurum:7, atVar:8, atHazir:10, atAlabilir:12, atAl:19, atSat:25, atGece:33, atHiz:41
- **borc.ts** (31 satır) — Denge borcu: büyü dışarıdan güç çekince dünyada borç birikir (rün dili, kaynak k_cevre/k_ocak). Saf kural dosyası (DOM yok). Borç oyuncunun kendi mana'sından ay
  BORC_ESIK:6, BORC_TAVAN:7, BORC_GUNLUK_AZALMA:8, borc:10, borcKademe:11, borcEkle:15, borcOde:22, borcGun:26, borcBaski:28, borcKurtVar:30
- **boss.ts** (25 satır) — Bekçibaşı (harabe patronu) saldırı kalıpları: hazırlık (uyarı), icra, sersemleme. Saf veri ve küçük yardımcılar (DOM yok). Oyuncu kalıbı görüp kaçabilir: atılma
  BossMove:3, BossPat:4, BOSS:5, ATILIS_REACH:13, bossPhase:14, bossTempo:16, chooseMove:18, inLane:24
- **buyugelisim.ts** (61 satır) — Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır. Kural tek yerde: dört savaş sahnesi (altıgen, bari
  ESIK:8, SV_MAX:9, SV_GUC:10, SV_DOLMA:11, Yetenek:12, YetenekBilgi:13, yetenekler:29, buyuPuan:35, svOf:36, buyuSv:37, acikYetenek:39, yetenekVar:40, buyuGuc:41, buyuDolma:42, buyuKaydet:44, buyuSay:52, buyuBosalt:53, GENIS_R:56, zincirEk:57, alanKat:58, sureKat:59, etkiKat:60
- **cevirmen.ts** (42 satır) — Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı). Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini 
  Cevri:20, cevir:24
- **coach.ts** (66 satır) — İlk savaşta Hasan'ın dersi: oyuncu bir şey yaptıkça bir sonraki adıma geçilir. DOM yok; balon ui/battle-view.ts içinde.
  CoachStep:2, CoachEvent:4, CoachLine:6, coachLine:8, coachNext:20, coachLearned:31, SpellStep:34, SpellEvent:35, spellCoachLine:36, spellCoachNext:45, caravanTip:57
- **combat.ts** (862 satır) — Altıgen haritada sıra tabanlı taktik savaş. Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler. Kritik vuruş: silah ustalığı + 
  Weather:24, XY:25, Unit:26, BattleEvent:34, Battle:50, key:75, inside:76, neighbors:77, dist:82, behind:87, planar:92, WIND_NAMES:93, Scenario:97, Plan:98, DEFAULT_PLAN:99, foeWords:102, cap:103, makeScenario:107, PrepOption:117, prepOptions:118, doPrep:132, prepDone:140, planCost:143, Advice:152, assessPlan:154, player:194, allies:195, enemies:196, unitAt:197, unitById:198, maxHp:200, enemySpots:210, createBattle:224, weatherEnv:287, ctxAt:294, moveRange:300, sightRange:305, visible:311, knownWeakPoints:318, discoverable:323 … (+37)
- **config.ts** (80 satır) — Config editöründen gelen oyun config'inin tipleri ve hızlı erişim indeksleri.
  Link:7, Attribute:8, Activity:16, Derived:22, Environment:26, Item:30, Category:35, Giver:36, Importance:37, RepDim:38, Element:39, Combo:40, Spell:41, GameConfig:43, Config:50, config:79
- **curve.ts** (92 satır) — Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu. Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu
  EGRI:10, GOREV_SAYISI:15, egriNo:18, hedefZorluk:26, hedefGuc:27, hedefFark:29, GUC_OZELLIKLERI:32, GUC_OLCEK:33, MIKRO:35, DON_MIKRO:36, mikroGuc:37, oyuncuGucu:39, Gorev:44, GOREVLER:53, gorevNo:62, SURU_ISABET:69, suruIsabet:70, KANAMA:72, kanamaPayi:74, ZIRH_TABAN:76, zirhliIsirik:77, ARKADAN:79, ZORLUK_ADIM:80, ERKEN_ZAYIF:82, erkenCarpan:83, zorlukOlcek:84, GUC_HISSI:90, gucCarpan:91
- **derived.ts** (59 satır) — Türetilmiş değerler (kritik, kaçınma, isabet…) = taban + Σ katsayı × özellik, sonra ekipman bonusu, sonra ortam yüzdesi. Anatomi bilgisi hedefin türüne göre seç
  Context:7, envPct:16, effectiveAttr:28, DerivedBreakdown:33, derived:35, maxMana:56
- **don.ts** (8 satır) — DÖN: Lonca'nın yasakladığı döngü rünü. Çevre kaynağıyla ve e_kendi sonrası açılır. Dengeli DÖN (iki VER ile borç sıfır) güçlü ve geniştir; dengesiz DÖN borcu ka
  DON_GUC:4, donAcikMi:5, donSecili:6, donDengeli:7
- **dostluk.ts** (39 satır) — Dostluk: köylülere yardım ettikçe artar (0–10). Ustaların ders ücreti dostlukla iner, en sonda bedava olur.
  Tepki:7, BUYU_TEPKI:8, TEPKI_METIN:9, buyuAcikMi:13, tepki:14, DOST_ENFAZLA:15, DOST_ESIK:17, dostluk:18, dostArttir:19, dersCarpan:30, dersUcreti:35, dostRozet:38
- **encounter.ts** (110 satır) — Karşılaşmalar: kaç düşman çıkar, gece ne değişir, hangi savaş şekilleriyle karşılanır. Her karşılaşmada (görev savaşı ya da yolda pusu) oyuncu nasıl savaşacağın
  isBoss:10, isHuman:11, encounterSeed:14, rollFoes:24, Bonus:38, BASARI:41, basari:44, BASARI_TABAN:46, basariPayi:47, bonusOf:52, bonusMoney:55, Mode:60, Context:61, ModeOption:62, stealthGoal:67, barikatAcik:72, BARIKAT_KILIT:73, modeOptions:74, BARIKAT_CARPAN:89, siegeFromFoes:90, groundOf:106
- **engineering.ts** (108 satır) — Mühendislik atölyesi: kalıcı yapılar yapılır, geliştirilir, sökülür. DOM yok. Yapılar tükenmez: kuşatmada ve savaş hazırlığında kullanılır, sonra yerinde durur.
  REFUND:12, Yapi:13, yapiOf:14, owned:15, levelOf:16, engLevel:19, Check:26, canBuild:27, build:37, upgradeNeed:49, canUpgrade:54, upgrade:62, refundOf:72, dismantle:77, barricadeMul:88, CIVI_ARALIK:90, civiHasar:91, FREE_STAKES:93, kazikSayisi:95, barricadeCount:96, TrapEffect:97, trapEffect:98, trapsOwned:105
- **estate.ts** (261 satır) — Diyar: ev, işletmeler, adamlar (işçi ve kahramanlar), görev panosu, rütbe. DOM yok. Adamlar evde yaşar; yanında gezenler (en çok 2) savaşta yardım eder. Yanında
  Hero:13, HeroSkill:16, SKILL_NAMES:17, heroSkill:19, practice:20, Mission:21, Venture:22, Estate:23, est:25, score:29, rankEksik:36, rankOf:44, rankNo:51, diyarOpen:53, VENTURE_GATE:55, venturesOpen:56, Check:59, canBuyHouse:66, buyHouse:78, houseOf:83, homeBed:85, heroLimit:88, heroStats:89, heroOf:93, candidatesAt:94, canHire:95, hire:105, dismiss:110, xpFor:115, gainXp:116, heroFree:121, PARTY_MAX:124, partyHeroes:125, togglePartyCheck:126, toggleParty:135, etaTo:143, callable:147, callHero:152, callMany:158, afterBattle:164 … (+13)
- **explore.ts** (170 satır) — Keşif: etrafı aramak, koleksiyon, günlük istekler ve gezdikçe açılan harita (DOM yok).
  markSeen:17, isSeen:24, seenCount:32, collected:38, collectible:43, SearchResult:46, searchInfo:49, canSearch:53, findChance:63, beginSearch:70, collectFind:88, searchHere:120, RequestView:139, dailyRequests:140, deliverRequest:156
- **finance.ts** (165 satır) — Küçük çaplı para düzeni: satış (günlük fiyat, aynı malı çok satınca düşen fiyat) ve ortaklıklar (birine para koyup her gece payını almak; risk var, para batabil
  ITEM_VALUES:13, KEEPSAKES:19, itemValue:20, dayFactor:35, sellPrice:41, SellCheck:46, canSell:47, sell:55, Partner:66, PARTNERS:76, partner:94, ORTAK_DOST_TABAN:97, ortakCarpan:98, ortakOran:99, ortakBeklenen:101, partnerAt:102, stake:103, FINANCE_GATE:105, financeOpen:106, partnerLock:107, invest:112, withdraw:125, NightLine:133, nightlyFinance:135, ledger:161
- **foekinds.ts** (45 satır) — Harabede kurt çeşitleri: her biri farklı hızda, dayanıklılıkta ve saldırı şeklinde. Saf veri ve küçük yardımcılar (DOM yok); harabe motoru (scavenge.ts) kullanı
  FoeKind:3, FoeKindDef:4, FOE_KINDS:15, rollKind:22, withKind:28, kindArt:33, kindSheet:34, kindAttack:36, STRIKE_TIME:38, WOLF_BODY:40, stillHeight:42, sheetHeight:44
- **gear.ts** (96 satır) — Kuşam: baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), yay. İki elli silah sol eli de kaplar. Yay ayrı yuvadadır: kılıçla birlikte t
  GearSlot:11, WEAR_SLOTS:12, HAND_SLOTS:13, SLOT_NAMES:14, gearOf:18, isTwoHanded:27, wornIds:28, totalArmor:33, totalDodge:39, gearBonus:41, WeaponSet:45, honeMul:49, weaponSet:50, hasBow:64, slotsFor:67, equipGear:78, unequipGear:90, normalizeGear:92
- **gesture.ts** (124 satır) — Parmak hareketlerini okumak (DOM yok): kaydırma yönü, kesik çizgisi, işaret (rün) tanıma. Noktalar ekran pikseli; t milisaniye.
  P:5, pathLength:8, Swipe:13, swipeOf:15, angleDiff:21, dirScore:23, strokeHits:35, slashScore:44, RUNES:56, ELEMENT_RUNES:71, FORM_RUNES:72, runeScore:99, recognize:106, spellRunes:112, castQuality:123
- **haydut.ts** (56 satır) — Haydut yatakları: dolu yatak yanından geçen kervan yollarına sık pusu kurar ve ağır basar. Basıp boşaltırsan KAMP_DOLMA gün sonra yeniden dolar. Saf kural dosya
  kampDolu:14, kampKalan:16, yolKamplari:18, yolDoluluk:20, pusuCarpan:25, gucCarpan:27, acikKamplar:30, kampAt:31, baskinYapilir:33, kampDusman:42, kampBosalt:47
- **hazirlik.ts** (32 satır) — Köyün hazırlıkları (Bölüm 1, büyüsüz dönem): Taşpınar'daki ayak işleri kurtlara karşı kalıcı bir hazırlık bırakır. Güçsüz başlayan oyuncu büyü gelmeden önce eme
  HazirlikId:7, Hazirlik:8, HAZIRLIKLAR:9, BASKINLAR:17, BILEME_KAT:19, isinHazirligi:24, hazirlik:25, hazirlikVar:26, hazirliklar:27, bilemePay:29, tahtaKazik:31
- **healing.ts** (28 satır) — Yara bakımı: sargı bezi, merhem gibi eşyalar canı doldurur (DOM yok).
  healOf:9, aidMul:11, HERBAL:13, herbMul:14, healPower:16, restHealBonus:18, useHeal:20
- **ilk-kavga.ts** (59 satır) — Açılış kavgası: dağ yolunda, akşam sisinde kurtlar. Oyunun ilk dakikası; kazanılmaz. Oyuncu elindeki tek şeyle, çobanın değneğiyle dövüşür: atılan kurttan yana 
  KavgaAdim:8, KAVGA:10, ISIRIK:21, BASARI:23, Kavga:25, kavgaBaslat:26, siradaki:27, onceSatir:29, kavgaIsle:35, sonSatir:52, kavgaIz:58
- **inventory.ts** (147 satır) — Çanta: göz sayısı kuşanılan çantaya bağlı; eşyalar yığın hâlinde göz kaplar. Kuşanılan silah, giysi ve çanta göz kaplamaz.
  ItemInfo:11, itemInfo:12, DEFAULT_BAG:19, bagOf:20, POUCH_SHARE:22, pouchSlots:23, pouchesOf:24, capacity:25, attachPouch:31, detachPouch:39, InvTab:47, INV_TABS:48, inTab:55, Stack:58, stacks:59, slotsUsed:69, addItem:72, removeItem:84, freeCount:89, equip:93, unequip:112, drop:118, buy:123, craftCheck:134, craftById:139, completeCraft:141
- **journey.ts** (178 satır) — Yolculuk haritada gerçek zamanlı ama sıkıştırılmış ilerler: oyunda 1 saatlik yol ≈ 10 sn. Oyun saati yolun gerçek süresi kadar ilerler. Yolda sürprizler çıkar; 
  JourneyEvent:14, MS_PER_GAME_MIN:16, Journey:18, startJourney:43, journeyProgress:68, journeyLeftMs:73, journeyPoint:78, dueEvent:87, pauseJourney:93, resumeJourney:94, canUseChoice:96, EventOutcome:101, resolveEvent:103, finishJourney:155, turnBack:168
- **kaynak.ts** (38 satır) — Büyünün kaynağı (rün dilindeki AL): kendi manan ya da çevre. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur. Çevre: büyü daha güç
  KaynakId:7, KAYNAK_AYAR:8, TUT_GUC:14, KURAL_ACILIS:17, Kural:18, kuralAcik:19, Eger:20, EGER_VAR:21, egerSecili:22, baglaAcik:23, alanCarpan:24, egerMul:25, kaynakAcik:26, kaynakId:27, kaynakGuc:30, castBorc:32, donAcik:37
- **kendirun.ts** (31 satır) — Rün stüdyosu (Faz 4): bildiğin bir büyüye kendi adını verirsin (makro rün). Ad her yerde görünür: savaş listesi, defter, anlatım. Saf kural dosyası (DOM yok). A
  AD_EN_AZ:6, adHakki:8, adTemizle:9, adVer:11, adSil:22, uygulaAdlar:25, asilAd:28, buyuAdi:30
- **kervan-eslik.ts** (84 satır) — Eşlik: oyuncu kervanla birlikte yola çıkar. Kervan oyuncunun adımıyla (arabalar yüzünden daha yavaş) yürür; yolda pusu olursa haydutları oyuncu karşılar. Varınc
  eslikKervan:16, eslikDusman:18, eslikPlan:24, kervanlaGit:35, eslikPusuSonuc:58, eslikVaris:69
- **magic.ts** (218 satır)
  SPELL_FX:19, baseElements:38, hexRange:44, hexArea:45, SpellOption:48, spellOptions:50, areaHexes:75, SpellPreview:81, previewSpell:82, castSpell:111, failedCast:205, kilitliBuyular:212, kilitliHtml:215
- **minioyun.ts** (94 satır) — İşe göre küçük oyunların saf kuralları (DOM yok): kütük yarma, iz sürme, yavaş yaklaşma, denge. Çizim ve dokunma ui/minigame.ts içinde; burada puan ve adım kura
  Nokta:4, Kutuk:8, BUDAK_R:9, kutukUret:11, YarmaNeden:17, yarmaPuani:19, IzTur:40, IZ_BENZER:42, Catal:44, catallar:45, izPuani:53, Yaklas:58, YAKLAS:59, yaklasBasla:60, yaklasAdim:62, yaklasPuani:76, Denge:79, DENGE:80, dengeBasla:81, dengeAdim:83, dengePuani:93
- **nobet.ts** (661 satır)
  NFIELD:33, TOWER:34, NobetSite:38, NOBET_SITES:40, nobetSite:46, NobetSave:49, nobetSave:51, StatId:54, ATIS_TAVAN:56, HASAR_ADIM:59, buyuHasar:61, STAT_NAMES:62, upgradeCost:63, Card:66, CARDS:67, NFoe:96, Shot:97, NFx:98, Nobet:102, Bar:124, Trap:125, BAR_LEN:126, createNobet:128, statValue:147, buyUpgrade:148, availableCards:158, rerollCards:181, canCallWave:191, callWave:192, SUPPLIES:197, useSupply:198, pickCard:202, placePet:224, petGuard:229, SpellKind:231, SpellId:232, NSpell:233, NLine:235, SPELL_KIND:237, addNobetSpell:260 … (+26)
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
- **quests.ts** (133 satır) — Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
  npc:15, QuestView:17, questList:18, barikatYapildi:32, acceptQuest:34, RewardReport:50, completeQuest:51, teslimGerek:73, teslimBurada:77, teslimEt:81, isEnerji:111, walkQuest:113, itemName:127, QuestKind:130, questKind:131, KIND_ORDER:132
- **relics.ts** (22 satır) — Kadim eşya kazanmak: seviyeye doğrudan, kalıcı sıçrama.
  hasRelic:7, grantRelic:9
- **rest.ts** (115 satır) — Uyku ve dinlenme: nerede uyuduğun önemli. Seni misafir eden birinin evinde güvenle dinlenirsin; çadırda ya da açıkta uyumak tehlikelidir (hırsız, kurt, soğuk, y
  Lodging:19, LODGINGS:20, lodgingAt:29, SleepKind:37, SleepOption:38, sleepOptions:39, campRisk:55, NightEvent:62, SleepResult:63, sleepAt:65, RestResult:101, rest:103
- **rng.ts** (14 satır) — Tekrarlanabilir rastgelelik (mulberry32). Savaş durumu tohumla birlikte kaydedilir.
  Rng:2
- **roomobj.ts** (105 satır) — Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde. Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çam
  ObjKind:6, RoomObj:7, ZoneKind:9, Zone:10, OBJ_INFO:12, AVIZE_R:20, BARUT_R:21, ZONE_R:22, ZONE_SECS:23, wallLength:25, WALL_GAP:26, FIRE_DPS:27, SLIP_SECS:28, MUD_PLAYER:29, OBJ_BAND:30, Cause:32, Reaction:33, reaction:35, bandOf:42, inObjBand:43, zoneEffect:46, PlaceArgs:54, placeObjects:57, PACK_MIN:77, ALFA_SPEED:78, FEAR_SECS:79, FIRE_RECOIL:80, isWolf:81, pickAlfa:83, flankSecs:87, FLANK_LAND:88, FLANK_TIME:89, DASH_MAX:93, LUNGE_GAP:95, raidPlan:97, RAID_PLANNED:101, CLEAN_LOSS:103, raidBonus:104
- **runes.ts** (58 satır) — Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu. Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × 
  OPERATORLER:9, Operator:10, KAYNAKLAR:12, Kaynak:13, KOSULLAR:15, KOSUL_CARPAN:16, TUT_SURE:17, Cumle:19, Derleme:20, Hata:21, Secenek:22, ayristir:26, derle:43
- **save.ts** (46 satır) — Offline kayıt: tarayıcı/uygulama deposu. Capacitor web görünümünde de kalıcıdır.
  load:7, save:14, reset:15, freezeSaves:23, encodeBackup:26, BackupInfo:29, decodeBackup:31, currentBackup:40, restoreBackup:43
- **scavenge.ts** (1155 satır)
  SpellKind:32, SPELL_KIND:33, scavSpellInfo:42, ROOM_W:51, EXIT_X:52, siteW:54, ROOM_WIDTHS:56, roomEdges:57, roomIndex:63, ladderAt:65, ScavSite:72, TIER_NAMES:80, SCAV_SITES:83, scavSite:117, SiteRule:119, SITE_RULES:120, siteRule:127, sitesAt:130, HarabeSave:133, harabeSave:134, layoutSeed:138, siteLevel:140, LOOT_MONEY:143, RENEW_DAYS:145, SiteReward:146, SITE_REWARDS:147, CHEST_ID:155, rewardFor:156, siteProgress:161, SCAV_ENERGY:166, canStartScav:167, step:181, SCAV_SHOTS_AT:183, ScavTraits:184, TraitLine:188, scavTraits:191, traitLines:209, FoundWeapon:227, FOUND_WEAPONS:228, LoadKind:238 … (+84)
- **secim.ts** (18 satır) — Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI).
  secimUygula:10
- **session.ts** (157 satır) — Gerçek zamanlı çalışma oturumları, sıkıştırılmış: 1 gerçek saniye = oyunda 1 dakika. Oyunda 1 saat çalışma (gerçekte 1 dk) bir tam oturumun kazancını verir. Otu
  TIME_SCALE:15, SessionOption:17, SESSION_OPTIONS:18, Session:26, boostOf:28, roundsLeft:30, recordPlay:32, wounded:40, SessionPlan:42, planSession:43, startSession:77, startCraft:83, sessionProgress:94, SessionResult:118, finishSession:120, fmtDur:148
- **siege.ts** (462 satır) — Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir. Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çe
  ARENA:27, CX:28, PLAYER_R:29, KURT_ISIRIK:31, SiegeWave:34, SiegeDef:35, Barricade:37, Foe:38, Zone:40, Arrow:41, SiegeFx:42, Siege:47, guardOf:65, weaponPower:66, barricadeBudget:68, createSiege:69, placeBarricade:89, removeBarricade:100, placePet:104, startWave:107, BOW_COOLDOWN:124, canShoot:125, shoot:133, SiegeSpell:146, siegeSpells:147, SiegeAim:157, spellAim:158, THROW_RANGE:164, wallLen:166, castThrow:177, castWall:183, cast:205, ignite:262, step:272, restBetween:391, finishSiege:402, SIEGE_LEADER:422, MAX_ESCALATION:423, escalate:424, SIEGES:437
- **soundscape.ts** (67 satır) — Ses haritası: bulunduğun yerde hangi ortam kaydı ve hangi müzik çalar. Yalnız karar; çalma ui/feel.ts ve ui/music.ts içinde. Kaydı ya da müzik dosyası olmayan k
  ScapeKind:5, Scape:6, scapeOf:9, AmbId:17, AmbLayer:18, AmbPlan:19, ambientPlan:25, playableLayers:46, MusicContext:49, musicCandidates:54, pickTrack:63
- **spellfx.ts** (120 satır) — Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe). Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILD
  BoltStyle:10, boltStyle:14, WET_SECS:30, ECHO_MUL:32, ECHO_DELAY:33, PATLAMA_R:34, BOUNCE_MUL:35, BOUNCE_RANGE:36, BOUNCE_HEX:37, FoeState:38, Combo:39, wets:40, bounces:41, combo:42, fxKind:49, ITME:57, ITME_HEX:58, KAYA_SERSEM:60, PERDE:62, TUR_HASAR:64, itilmis:66, Renk:72, MADDE_RENGI:74, buyuRenk:85, WALL_BOUNCE_MUL:91, MAX_WALL_BOUNCES:92, ROOM_CEIL:93, WPt:96, WSeg:97, HALKA_YARICAP:98, wallParcalari:100, KALICI_CARPAN:119
- **state.ts** (161 satır) — Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
  SAVE_VERSION:9, DAY_START_HOUR:10, DAY_MINUTES:11, NIGHT_START:12, AttrState:14, LogEntry:20, QuestState:21, GameState:23, newGame:92, migrate:109, level:135, repOf:137, addRep:138, clock:145, hourOf:150, minutesLeft:151, isNight:153, minutesToDark:155, log:157
- **stealth.ts** (206 satır) — Gizlenme (gerçek zamanlı): aşağıdan başlarsın, yukarıdaki hedefe görünmeden varmalısın. İnsanlar gözle görür (önlerinde bir görüş konisi; gece kısalır), kurtlar
  FIELD:14, PLAYER_R:15, Block:16, Watcher:17, StealthGoal:24, StealthFx:25, Stealth:26, stealthSkill:36, createStealth:43, lineOfSight:99, inBush:102, sight:104, canSee:109, canSmell:117, moveTo:125, stop:126, throwStone:128, stepStealth:138, suspicion:190, finishStealth:193
- **story.ts** (43 satır) — Hikâye ilerleyişi: kilometre taşları koşulları sağlanınca açılır ve etkilerini uygular.
  advanceStory:9, openSideStories:32, currentChapter:36, nextMilestone:39
- **synthesis.ts** (118 satır) — Büyü sentezi kuralları: çizilen element işaretlerinden madde, son işaretten biçim; ikisinden büyü. Keşif: yeni bir hücre ilk kez başarıyla yapılınca deftere yaz
  elementName:12, matterOf:15, cellSpellId:24, spellSequence:28, SynthResult:34, synthesize:36, discover:47, discovered:50, EXPERIMENT:55, KAVRAYIS:56, isaretOkundu:58, deneyBedeli:62, deneyIlerleme:69, deneyKazanc:71, ExperimentResult:75, experiment:76, cizimDeneyi:98, cellCount:105, pageFound:108, pageSolved:109, pagesAt:111, pagesWaiting:113, takePage:114
- **tattoo.ts** (92 satır) — Dövme sistemi (Faz 5): rünleri derine yazarsın. Yer sayısı hikâyeyle açılır; iki kalıp vardır. · Lonca kalıbı: hızlı güç, ama her gün dünyaya borç yazar; G17–19
  Kalip:12, Dovme:13, YERLER:15, ELEMENT_RENK:21, renkOf:22, DOVMECI_YER:23, FIYAT:24, SILME_FIYAT:25, LONCA_GUC:26, yerSayisi:29, dovmeler:33, bosYer:34, loncaKilitli:36, dovmeYaptir:38, dovmeSil:53, LONCA_SONME:63, loncaSonme:64, dovmeGuc:68, toplamDovmeGuc:72, dovmeCarpan:74, DOVME_ELEMENT:76, dovmeEslesme:77, dovmeBuyu:89, dovmeGun:91
- **thresholds.ts** (88 satır) — Eşikler: bir özellik belli bir seviyeye gelince açılan somut şey. Yeni kural yok; oyunda zaten var olan kapılar (zayıf noktalar, el işi, yapılar, büyüler, harab
  Threshold:12, allThresholds:21, met:45, crossedThresholds:52, nextThreshold:65, CORE_ATTRS:76, attrShown:81
- **timing.ts** (118 satır) — Zamanlama ve mini oyun hesapları (DOM yok). Oyuncunun eli ustalaştıkça değil, karakterin becerisi arttıkça "doğru an" genişler: refleksi yüksek karakterde savuş
  MiniKind:6, MINI_NAMES:23, miniFor:27, skillEase:31, miniEase:34, Grade:37, grade:42, HEDEF_PAY:51, DODGE_MINI_ISABET:53, attackWindow:55, attackTimingMods:64, dodgeWindow:73, dodgeMods:80, dodgeMod:88, rhythmScore:92, sessionRounds:106, MAX_FOCUS_BONUS:108, sessionBoost:113
- **trade.ts** (278 satır) — Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir. Yolun tehlikesi yola çıkmadan görünür: izci 
  CaravanDurum:17, Caravan:18, TradeState:22, tradeOf:24, tradeOpen:27, postAt:29, openPosts:34, goodValue:40, buyPrice:44, routeDanger:46, sellTotal:50, capacity:57, nextCartCost:58, buyCart:59, cartsBusy:68, cartsFree:69, guardPower:74, ambushChance:80, repelNeed:82, routeAmbush:84, routeNeed:87, muhafizUcret:89, CaravanOpt:91, CaravanPlan:92, planCaravan:93, beklenenKar:121, oyuncuGucu:129, sendCaravan:133, CaravanReport:146, satVaris:161, nightlyTrade:183, kurtarmaPlan:217, kurtarmayaGit:233, kurtarmaSonuc:238, hasPaper:250, papersAt:252, buyPaper:253, feastHere:265, feast:270
- **travel.ts** (95 satır) — Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
  place:10, here:11, MIN_PER_UNIT:14, isOpen:17, arrive:19, route:26, TravelPlan:48, planTravel:49, travel:67, activityPlace:79, activityOpen:85, activityHere:90, npcHere:93, peopleAt:94
- **unlocks.ts** (67 satır) — Sistemlerin kademeli açılışı ve tanıtımı: her sistem kendi hikâye anına kadar görünmez; açıldığı an deftere bir kez "Yeni sayfa" olarak işlenir (arayüzde storyT
  Unlock:10, UNLOCKS:17, isUnlocked:47, acik:49, ACILIM_BAYRAK:54, acilimGoc:55, newUnlocks:62
- **usta.ts** (31 satır) — Usta işi: Demirci Kemal kuşandığın silahı parayla yeniden döver. Geç oyunda biriken para güce dönüşür. Her kademe kalıcı +%5 silah hasarı; kademeler hikâyeyle a
  USTA_YER:7, USTA_KADEME:9, ustaSeviye:15, ustaPay:16, ustaSiradaki:17, ustaYapilir:18, ustaIsi:26
- **yol.ts** (80 satır) — Yolda karşına çıkanların bedeli ve hatırası (DOM yok): kaybedilen yol savaşı, muhtara ayrılan bakır, cebe konan bakır, yardım edilen yaşlı kadın, ıslak uyku, ge
  YolHafiza:10, yolOf:11, KAYIP:14, yaraCarpan:16, yolKaybi:18, ISLAK:29, yolUyku:30, KOY:39, SAHIP_SORAR:40, koyeVaris:42, yolAnahtar:56, KURT_KALIR:57, yolKurdu:59, geriKacisSans:63, tokezSans:64, secimRiski:66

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
- **app.ts** (934 satır) — Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
  startApp:92
- **art.ts** (61 satır) — Çizilmiş görseller: src/assets/art altındaki dosyalar ada göre bulunur. portre_<npc>.webp, yer_<yer>.webp, esya_<eşya>.webp Görseli olmayanlar sketch.ts'teki es
  artUrl:10, personPic:13, itemPic:21, structPic:28, motherPic:34, placePic:40, spriteHtml:49, petArt:54
- **battle-render.ts** (551 satır) — Savaş haritası çizici: eğik (3/4) bakış, ayakta duran figürler, arazi nesneleri ve canlandırmalar. Savaş ekranı ve hazırlık ekranı aynı çiziciyi kullanır.
  MapView:19, Overlay:27, MapRenderer:38
- **battle-view.ts** (395 satır) — Savaş ekranı: canlı harita (battle-render) + alt panelde düşman eskizi, olasılıklar ve hamleler. Motor her eylemde olay üretir; burada sırayla canlandırılır, bi
  openBattle:31
- **daylight.ts** (59 satır) — Gün ışığı: oyun saatine göre arayüzün renkleri kademeli değişir. Şafakta açılır, akşam önce sıcak alacakaranlığa sonra geceye kararır.
  darkness:15, phase:22, PHASE_ICONS:31, applyDaylight:40
- **diyar-screen.ts** (153 satır) — Diyar sayfası: rütbe, ev, işletmeler, adamlar, görev panosu. Karar sayfası.
  diyarScreen:23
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
- **ilk-kavga-view.ts** (44 satır) — Açılış kavgası ekranı: sahnenin içinde, savaştaki aynı parmak hareketleriyle (kaç, kes) oynanır. Kural ve satırlar engine/ilk-kavga.ts içinde; burada yalnız sır
  KavgaOpts:8, playKavga:19
- **intro.ts** (35 satır) — Giriş görselleri: çizilmiş sahne görseli varsa o, yoksa titrek çizgili eskiz (ana menüde kullanılır). Oyunun açılışı artık sahne olarak oynar: content/scenes.ts
  art:7
- **kazik-ciz.ts** (42 satır) — Kazık barikat çizimi: barikat savaşında ve nöbette aynı. İki yatay kütük, düşmana doğru eğik, ucu sivriltilmiş kazıklar; yerde gölge. Hasar aldıkça kazıklar eks
  KazikRenk:3, kazikCiz:12
- **lightning.ts** (81 satır) — Şimşek efekti: kırılan ana hat + dallar, üç katman parlama, vuruş patlaması, kıvılcım. Geometri saf ve tohumludur (test edilir); çizim canvas'a eklemeli (lighte
  Pt:3, Bolt:4, bolt:16, chain:29, skyBolt:35, BoltFx:37, boltLife:40, drawBolt:42, Impact:51, impact:52, drawImpact:55, chainFx:69, skyFx:75
- **map-view.ts** (291 satır) — Dünya haritası: elle çizilmiş ülke haritası, sürükle/yakınlaştır, yer seçimi ve yürüyüş canlandırması.
  MapHooks:98, mountMap:107
- **minigame.ts** (926 satır) — Mini oyunlar: çalışma oturumunda "odak turu". Her iş kendine benzer bir oyunla oynanır (~20 sn), sonuç 0–1. Kolaylık (ease) karakterin becerisinden gelir: pence
  MiniOpts:19, playMini:871
- **music.ts** (50 satır) — Müzik: src/assets/music altındaki dosyalar ada göre bulunur (muzik_<bölge>.ogg gibi; ayrıntı README.md). Dosya yoksa sessiz kalınır. Parça kesintisiz döner, böl
  availableTracks:11, playMusic:36
- **nobet-view.ts** (514 satır) — Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler. Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart se
  lootText:31, openNobet:63, openNobetHub:513
- **olcer-view.ts** (86 satır) — Ölçer işi ekranı: annenin defterinden bir sayfa gibi çizilmiş ısı ağı. Bir yere dokun (kaynak), sonra yolla bağlı bir komşuya dokun: bir birim ısı taşınır. "Ölç
  OlcerEnd:12, openOlcer:85
- **orientation.ts** (33 satır) — Ekran yönü: uygulama dikey kilitli başlar (AndroidManifest). Harabeye girince ekran kendiliğinden yana döner (yatay kilit; telefon hangi yana çevrilirse), çıkın
  lockLandscape:23, rotateFree:28, lockPortrait:30
- **plan-view.ts** (113 satır) — Savaş öncesi hazırlık: araziyi oku, zamanı ve giriş noktasını seç, tuzak kur, meşale al. Her seçimin getirdiği avantaj/dezavantaj anında görünür; plan savaşı ge
  openPlan:16
- **scav-view.ts** (644 satır) — Harabe araması ekranı: yan kesit, çok katlı yapı. Dokun: oraya yürür; mercek simgesine dokun: arar; çıkışa varınca çıkarsın.
  openScav:124, openScavHub:643
- **scene-view.ts** (186 satır) — Sahne oynatıcı: hikâyenin büyük anlarını sinema gibi gösterir. Karanlık zemin, üstte ve altta şerit, yavaşça yakınlaşan görsel, satır satır beliren yazı, sahnen
  SceneOpts:11, playScene:15
- **screens.ts** (704 satır)
  UiState:49, gainList:56, Vital:66, vitals:67, Alert:78, alerts:79, DARK_WARN_MIN:92, timeNote:94, statusBar:103, nextCard:129, defterScreen:137, vucutScreen:260, cantaScreen:293, calisScreen:375, sessionSheet:421, KIND_NAMES:471, gorevlerPage:475, pazarSection:528, runeSvg:599
- **seek-view.ts** (113 satır) — Etrafa bak: yer resminin içine saklanmış şeyleri mercekle bulma oyunu. Mercek parmağını izler; içinde saklı şeyler büyür ve belirginleşir. Bırakırken merceğin o
  openSeek:20
- **session-view.ts** (94 satır) — Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
  openSessionSheet:13, openSessionRun:38
- **settings.ts** (24 satır) — Oyuncu ayarları (kayıttan ayrı tutulur; yeni oyun başlatmak ayarları silmez).
  Settings:2, BoolSetting:3, settings:8, saveSettings:13, applySettings:14, animScale:18
- **siege-view.ts** (324 satır)
  openSiege:323
- **sketch.ts** (275 satır) — Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi. Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
  esc:9, roughPath:14, roughEllipse:25, inkBar:32, portrait:44, WOLF_OUTLINE:61, wolfSketch:62, humanSketch:89, bodySketch:111, ICONS:160, itemIcon:172, VITAL_ICONS:227, ACT_ICONS:238, STRUCT_ICONS:269
- **spell-paint.ts** (254 satır) — Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat, nöbet, harabe). Ateş ve şimşek kendi dosyaları
  Boya:6, BOYALI:8, YERINDE:10, boyaSure:11, boyaEkle:15, boyaCiz:19, Ucus:122, UCUS:124, ucusSure:125, ucusEkle:127, ucusNokta:131, ucusCiz:135
- **stealth-view.ts** (191 satır) — Gizlenme ekranı: parmağını basılı tut, oraya doğru sinsice yürürsün; bırakınca durursun. "Koş" hızlı ama sesli. "Taş at": dokunduğun yere taş düşer, yakın bekçi
  openStealth:190
- **title.ts** (108 satır) — Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
  TitleOpts:10, showTitle:12
- **trade-view.ts** (92 satır) — Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
  openCaravan:17
