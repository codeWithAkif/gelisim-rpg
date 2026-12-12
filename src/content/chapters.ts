// Bölüm 2–4 içeriği: yerler, yollar, kişiler, düşmanlar, savaş haritaları, görevler ve hikâye sayfaları.
// Ana hikâye: kurgunun tek kaynağı docs/hikaye-omurgasi.md.
//  B2 Karaçam: kor taşları, işaretli arabalar, Derya'nın hesabı → annem yaşıyor; hesabı Sungur'la birlikte yazmış.
//  B3 Ayazkale: beyin sofrası (Sungur "çocuğu" istiyor), yardım kervanı, aşağı köyün taşları, annemle kavuşma ve yarım cevap,
//     defterin sesi annemin eliyle yazıyor → Soğuk Ocak susar, annem kilidin başında kalır. Üç büyük seçim finalde geri döner.
//  B4 Ardıç: yangını söndüren çocuk bendim; Sungur ve defterin planı borcu bana yazmak → final seçimi.
import { _t } from "../i18n";
import type { Place, Road } from "./map";
import type { Npc, QuestDef, BattleMap, EnemyDef, WeakPoint } from "./world";
import type { SecimEtki } from "./taspinar";

/* ---------- yerler ---------- */
// Şehir içi yerler ana şehrin çevresinde kümelenir; ülke ölçeğinde yalnız "merkez" (hub) görünür.
export const CHAPTER_PLACES: Place[] = [
  { id: "karacam", name: _t("Karaçam çarşısı"), x: 796, y: 864, region: "karacam", hub: true, unlock: "mektup", icon: "sehir", chapter: _t("Bölüm 2"), desc: _t("Surlu tüccar şehri. Çarşıda baharat, deri ve kehribar renginde taşlar satılıyor; herkes kalın kürk giymiş.") },
  { id: "karacam_han", name: _t("Kervan hanı"), x: 772, y: 884, region: "karacam", unlock: "mektup", icon: "ev", desc: _t("Kapısı hiç kapanmayan bir han. Hancı Yaren her yolcunun hikâyesini bilir.") },
  { id: "karacam_sarnic", name: _t("Eski sarnıç"), x: 818, y: 886, region: "karacam", unlock: "mektup", icon: "dere", desc: _t("Şehrin altında, artık kullanılmayan taş kemerli bir su deposu. Kimse inmez; inenler de konuşmaz.") },
  { id: "karacam_lonca", name: _t("Isı Loncası deposu"), x: 824, y: 842, region: "karacam", unlock: "mektup", icon: "ocak", desc: _t("Muhafızların beklediği büyük bir ambar. Kapısında kar tanesi mührü.") },

  { id: "ayaz_gecit", name: _t("Kar geçidi"), x: 560, y: 410, region: "ayazkale", unlock: "k_defter", icon: "dag", desc: _t("Kuzeye çıkan tek yol. Yazın ortasında bile diz boyu kar; donmuş kervanlar yol kenarında duruyor.") },
  { id: "ayazkale", name: _t("Ayazkale kapısı"), x: 606, y: 314, region: "ayazkale", hub: true, unlock: "k_defter", icon: "kale", chapter: _t("Bölüm 3"), desc: _t("Buzla kaplı surlar. Kapıdan içeri girmek için bir sebebin olmalı.") },
  { id: "ayaz_mutfak", name: _t("Kale mutfağı"), x: 632, y: 330, region: "ayazkale", unlock: "k_defter", icon: "ocak", desc: _t("Kalede tek sıcak yer. Aşçı Gülizar her şeyi görür, az konuşur.") },
  { id: "ayaz_kule", name: _t("Soğuk Ocak kulesi"), x: 588, y: 292, region: "ayazkale", unlock: "a_merdiven", icon: "kale", desc: _t("Kalenin ortasındaki kule. Dibinden mavi bir soğuk sızıyor; duvarlarına dokunan eli yapışıyor.") },

  { id: "ardic", name: _t("Ardıç kapısı"), x: 370, y: 1099, region: "ardic", hub: true, unlock: "a_ocak", icon: "sehir", chapter: _t("Bölüm 4"), desc: _t("Yanık surların yerine yenileri örülmüş. Başkent küllerinin üstüne kurulmuş, ama sokaklar hâlâ is kokuyor.") },
  { id: "ardic_kul", name: _t("Kül mahallesi"), x: 340, y: 1078, region: "ardic", unlock: "a_ocak", icon: "ev", desc: _t("Yangından kalan yıkıntıların arasında yaşayanlar. Burada Ölçer adı fısıltıyla anılır.") },
  { id: "ardic_saray", name: _t("Saray avlusu"), x: 400, y: 1080, region: "ardic", unlock: "d_yaren", icon: "kale", desc: _t("Vezir Sungur'un muhafızları her köşede. Kral yıllardır görülmedi.") },
  { id: "ardic_dehliz", name: _t("Ocak dehlizi"), x: 384, y: 1124, region: "ardic", unlock: "d_saray", icon: "ocak", desc: _t("Sarayın altına inen dehliz. Taşları buz gibi, ama derinden bir uğultu geliyor.") },
];

const at = (id: string): [number, number] => { const p = CHAPTER_PLACES.find(q => q.id === id)!; return [p.x, p.y]; };
const short = (a: string, b: string): Road => ({ a, b, kind: "yol", pts: [at(a), [(at(a)[0] + at(b)[0]) / 2, (at(a)[1] + at(b)[1]) / 2 + 4], at(b)] });
export const CHAPTER_ROADS: Road[] = [
  short("karacam", "karacam_han"), short("karacam", "karacam_sarnic"), short("karacam", "karacam_lonca"),
  short("ayaz_gecit", "ayazkale"), short("ayazkale", "ayaz_mutfak"), short("ayaz_mutfak", "ayaz_kule"),
  short("ardic", "ardic_kul"), short("ardic", "ardic_saray"), short("ardic_saray", "ardic_dehliz"),
];

/* ---------- kişiler ---------- */
export const CHAPTER_NPCS: Npc[] = [
  { id: "yaren", name: _t("Hancı Yaren"), role: _t("Hancı"), region: "karacam", giver: "koylu", teaches: ["muzik"], fee: 4, minRep: 3, note: _t("Sazıyla yolcuların dilini çözer. Herkesin borcunu, herkesin sırrını bilir.") },
  { id: "selim", name: _t("Tüccar Selim"), role: _t("Kor taşı tüccarı"), region: "karacam", giver: "tuccar", teaches: ["hitabet_ders"], fee: 6, minRep: 8, note: _t("Pazarlığı sever, soruyu sevmez. Dükkânı şehrin en sıcak yeri.") },
  { id: "derya", name: _t("Usta Derya"), role: _t("Saklanan Ölçer"), region: "karacam", giver: "lonca", teaches: ["satranc"], fee: 5, minRep: 6, note: _t("Annenin eski yol arkadaşı. On iki yıldır sarnıçta, suyun sesini dinleyerek yaşıyor.") },
  { id: "gulizar", name: _t("Aşçı Gülizar"), role: _t("Kale aşçısı"), region: "ayazkale", giver: "koylu", note: _t("Kayhan Bey'in mutfağını yirmi yıldır çeviriyor. Kardeşi geçitte donarak öldü.") },
  { id: "leyla", name: _t("Ölçer Leyla"), role: _t("Annen"), region: "ayazkale", giver: "lonca", note: _t("On iki yıldır Soğuk Ocak'ın başında; Lonca onu tutsak sanıyor. Kilidi bırakmıyor. Defterinin kalan sayfaları onun aklında.") },
  { id: "kulana", name: _t("Kül Ana"), role: _t("Yıkıntıların sesi"), region: "ardic", giver: "muhtar", teaches: ["anatomi"], fee: 3, minRep: 4, note: _t("Yangın gecesi üç torununu kaybetti. Ölçerleri suçlamayan tek kişi.") },
];
export const CHAPTER_NPC_PLACE: Record<string, string> = { yaren: "karacam_han", selim: "karacam", derya: "karacam_sarnic", gulizar: "ayaz_mutfak", leyla: "ayaz_kule", kulana: "ardic_kul" };

/* ---------- düşmanlar ---------- */
// İnsan zayıf noktaları anatomi_insan ile açılır; resim dersi (anatomi_insan) ve Kül Ana'nın dersi işe yarar.
const HUMAN_WEAK: WeakPoint[] = [
  { id: "diz", name: _t("Diz"), need: { anatomi_insan: 3 }, critBonus: 8, effect: "slow", at: [0.5, 0.82], artAt: [0.5, 0.74] },
  { id: "bilek", name: _t("Silah bileği"), need: { anatomi_insan: 6, analiz: 12 }, critBonus: 6, at: [0.3, 0.5], artAt: [0.16, 0.44] },
  { id: "boyun", name: _t("Boyun"), need: { anatomi_insan: 10, analiz: 15 }, critBonus: 14, at: [0.55, 0.22], artAt: [0.56, 0.2] },
];
const HUMAN = { species: "insan" as const, weakPoints: HUMAN_WEAK, anatomyOf: "insan" };
export const CHAPTER_ENEMIES: Record<string, EnemyDef> = {
  haydut: { id: "haydut", name: _t("Haydut"), ...HUMAN, hp: 18, damage: [3, 6], move: 3, evasion: 14, accuracy: 58, armor: 1, tint: "hue-rotate(160deg) saturate(.7) brightness(.85)",
    words: { one: _t("bir haydut"), pl: _t("haydutlar"), rest: _t("kampta uyukluyor"), hunt: _t("nöbette, tetikte"), den: _t("kampa") },
    desc: _t("Kervan yolunun soyguncuları. Kor taşı taşıyan arabaları seçiyorlar; biri onlara hangisinin dolu olduğunu söylüyor.") },
  muhafiz: { id: "muhafiz", name: _t("Muhafız"), ...HUMAN, hp: 24, damage: [3, 7], move: 3, evasion: 12, accuracy: 62, armor: 3, tint: "hue-rotate(200deg) saturate(.5) brightness(.75)",
    words: { one: _t("bir muhafız"), pl: _t("muhafızlar"), rest: _t("nöbet yerinde uyukluyor"), hunt: _t("meşalelerle dolaşıyor"), den: _t("nöbet yerine") },
    desc: _t("Zırhlı, düzenli, yorgun. Para için çalışıyorlar; kaybedecekleri bir şey görürlerse kaçarlar.") },
  kar_kurdu: { id: "kar_kurdu", name: _t("Kar kurdu"), species: "hayvan", hp: 26, damage: [4, 7], move: 4, evasion: 18, accuracy: 76, armor: 1, anatomyOf: "kurt", weakPoints: [], tint: "brightness(1.5) saturate(.15)",
    words: { one: _t("bir kar kurdu"), pl: _t("kar kurtları"), rest: _t("karın içinde yatıyor"), hunt: _t("açlıktan çıldırmış"), den: _t("ine") },
    desc: _t("Kuzeyin beyaz kurdu. Soğuk onları da aşağı itiyor; geçitte donan her şeyi yiyorlar.") },
  kayhan: { id: "kayhan", name: _t("Kayhan Bey"), ...HUMAN, hp: 80, damage: [6, 11], move: 3, evasion: 16, accuracy: 72, armor: 4, scale: 1.15, tint: "hue-rotate(190deg) saturate(.4) brightness(1.2)",
    words: { one: _t("Kayhan Bey"), pl: _t("Kayhan Bey'in adamları"), rest: _t("ocağın başında"), hunt: _t("seni bekliyor"), den: _t("ocağa") },
    desc: _t("Ayazkale'nin beyi. Kılıcı buz gibi; elleri hiç ısınmıyor. Soğuk Ocak'ın taşlarıyla zenginleşti.") },
  sungur: { id: "sungur", name: _t("Vezir Sungur"), ...HUMAN, hp: 95, damage: [7, 12], move: 3, evasion: 18, accuracy: 74, armor: 3, scale: 1.15, tint: "hue-rotate(250deg) saturate(.6) brightness(.9)",
    words: { one: _t("Vezir Sungur"), pl: _t("Sungur'un muhafızları"), rest: _t("ocağın başında"), hunt: _t("seni bekliyor"), den: _t("ocağa") },
    desc: _t("Kralın gölgesi. Büyük Ocak'ı annenle birlikte kurdu; yangından sonra suçu Ölçerlere yükledi. Bir kış daha kimse donmasın istiyor; bedelini kimin ödeyeceği umurunda değil.") },
  // 10. Ahd (content/onuncu-ahit.ts): İrbis Ana zayıf noktalarını yalnız yenilgilerle ele verir (engine/onuncu.ts IRBIS_IZ sırası).
  irbis: { id: "irbis", name: _t("Karakoncolos"), species: "hayvan", hp: 150, damage: [7, 13], move: 5, evasion: 22, accuracy: 78, armor: 2, scale: 1.55, tint: "brightness(1.45) saturate(.2)",
    words: { one: _t("Karakoncolos"), pl: _t("Karakoncolos"), rest: _t("ahırların arasında dolanıyor"), hunt: _t("kapı kapı ahırları yokluyor"), den: _t("ahırlara") },
    desc: _t("Köylülerin Karakoncolos dediği, kış geceleri ahırları yoklayan kocaman, gümüş tüylü bir yırtıcı. Hayvanlara dokunmuyor; bir şey arıyor."),
    weakPoints: [
      { id: "sag_on_ayak", name: _t("Sağ ön ayak (topal)"), need: { analiz: 60 }, critBonus: 8, effect: "slow", at: [0.3, 0.8], artAt: [0.28, 0.76] },
      { id: "gogus", name: _t("Göğüs (kükremeden önce açılır)"), need: { analiz: 60 }, critBonus: 16, at: [0.32, 0.55], artAt: [0.3, 0.55] },
      { id: "ense_oku", name: _t("Ensedeki ok ucu"), need: { analiz: 60 }, critBonus: 12, effect: "bleed", at: [0.4, 0.32], artAt: [0.4, 0.35] },
      { id: "sol_goz", name: _t("Sol göz"), need: { analiz: 60 }, critBonus: 20, at: [0.12, 0.4], artAt: [0.08, 0.38] },
    ] },
  avci: { id: "avci", name: _t("Avcı"), ...HUMAN, hp: 22, damage: [3, 7], move: 3, evasion: 16, accuracy: 64, armor: 1, tint: "hue-rotate(60deg) saturate(.6) brightness(.8)",
    words: { one: _t("bir avcı"), pl: _t("avcılar"), rest: _t("ahırın dibinde bekliyor"), hunt: _t("yayları gergin"), den: _t("ahıra") },
    desc: _t("Ardıçtepe'nin avcıları. Yavruları kafese koyup ovaya satacaklardı; kürkü değerli, dişi daha değerli.") },
  avcibasi: { id: "avcibasi", name: _t("Avcı Bayram"), ...HUMAN, hp: 60, damage: [5, 10], move: 3, evasion: 18, accuracy: 70, armor: 3, scale: 1.12, tint: "hue-rotate(40deg) saturate(.5) brightness(.75)",
    words: { one: _t("Avcı Bayram"), pl: _t("Bayram'ın avcıları"), rest: _t("ahırın başında"), hunt: _t("seni bekliyor"), den: _t("ahıra") },
    desc: _t("Köyün en iyi avcısı. Yavruları o yakaladı; anasının ensesindeki ok onun okuydu.") },
  koylu: { id: "koylu", name: _t("Köylü"), ...HUMAN, weakPoints: [], hp: 16, damage: [2, 5], move: 3, evasion: 10, accuracy: 55, armor: 0, tint: "sepia(.5) brightness(.95)",
    desc: _t("Ardıçtepe'nin köylüleri: dirgen, tırpan, meşale.") },
};
// kurt zayıf noktaları kar kurduna da geçer (aynı anatomi)

/* ---------- savaş haritaları ---------- */
// . çayır  , uzun ot  ~ çamur  ^ kaya/duvar/sandık  T yüksek zemin  = su  * ağaç  k kar
export const CHAPTER_MAPS: Record<string, BattleMap> = {
  kervan_yolu: {
    name: _t("Kervan yolu"),
    rows: ["*,..,**", ",,.^.,*", ".,...,.", "..~~..^", ".,..,.^", "^,.TT..", "..,..,*", "*..,..*"],
    starts: [
      { name: _t("Arabaların yanı"), at: [3, 6], note: _t("Kervanın yanında; haydutlar arabaya gelirken önüne çıkarsın.") },
      { name: _t("Doğu tümseği"), at: [4, 5], note: _t("Yüksek zemin. Yolu yukarıdan görürsün.") },
    ],
    enemies: [[2, 1], [5, 2]], flock: [3, 6],
  },
  depo: {
    name: _t("Lonca deposu"),
    rows: ["^^^^^^^", "^..^..^", "^.,..,^", "^^..^.^", "^..,..^", "^.^..^^", "^.....^", "^^^.^^^"],
    starts: [
      { name: _t("Arka kapı"), at: [3, 7], note: _t("Dar kapı; içeri sessizce girersin ama geri çekilecek yer yok.") },
      { name: _t("Çatı penceresi"), at: [5, 4], note: _t("Sandıkların arasına inersin; muhafızlara yakın ama gizli.") },
    ],
    enemies: [[2, 1], [5, 1]], flock: [3, 2],
  },
  gecit: {
    name: _t("Kar geçidi"),
    rows: ["^kk^kk^", "kk.kk^k", "k^kkk.k", "kk.^kkk", "k.kk.k^", "^kk.kkk", "kk.kk^k", "^k.k.kk"],
    starts: [
      { name: _t("Patika"), at: [3, 7], note: _t("Karı ezilmiş patika; yürümek kolay ama her yerden görünürsün.") },
      { name: _t("Kaya siperi"), at: [5, 5], note: _t("Kayaların dibi; rüzgâr kesik, kokun az gider.") },
    ],
    enemies: [[2, 1], [5, 2], [1, 3]], flock: [3, 1],
  },
  asagi_koy: {
    name: _t("Aşağı köy"),
    rows: ["^k^.^k^", "k..k..k", "^.k.k.^", "k.....k", ".kT.^k.", "k.....k", "^k.k.k^", "kk...kk"],
    starts: [
      { name: _t("Köy meydanı"), at: [3, 5], note: _t("Evlerin ortası; kurtlar hangi kapıya giderse görürsün.") },
      { name: _t("Ahırın damı"), at: [2, 4], note: _t("Yüksek ve dar; kurtlar sana tek tek gelir ama kapılar uzak kalır.") },
    ],
    enemies: [[1, 1], [5, 1]], flock: [3, 3],
  },
  kule: {
    name: _t("Soğuk Ocak kulesi"),
    rows: ["^^k^k^^", "^k...k^", "k..T..k", "^.~.~.^", "k.....k", "^k.^.k^", "^.....^", "^^^.^^^"],
    starts: [
      { name: _t("Merdiven başı"), at: [3, 7], note: _t("Dar merdivenden çıkarsın; ocağın soğuğu yüzüne vurur.") },
      { name: _t("Mutfak geçidi"), at: [1, 6], note: _t("Gülizar'ın gösterdiği gizli kapı; muhafızlar seni beklemiyor.") },
    ],
    enemies: [[3, 2], [1, 3], [5, 3]], flock: [3, 2],
  },
  sokak: {
    name: _t("Saray sokağı"),
    rows: ["^^.^.^^", "^.,..,^", "..^..^.", ".,...,.", "^..^..^", ".,...,.", "^.^.^.^", "^..,..^"],
    starts: [
      { name: _t("Kül mahallesi ağzı"), at: [3, 7], note: _t("Yıkıntıların arasından; arkan güvenli, önün açık.") },
      { name: _t("Damlar"), at: [6, 5], note: _t("Yıkık damların üstünden; muhafızları yukarıdan görürsün.") },
    ],
    enemies: [[2, 1], [4, 1], [3, 2]], flock: [3, 0],
  },
  dehliz: {
    name: _t("Büyük Ocak"),
    rows: ["^^^.^^^", "^k.T.k^", "^.~.~.^", "k.....k", "^.^.^.^", "k..,..k", "^.....^", "^^^.^^^"],
    starts: [
      { name: _t("Dehliz ağzı"), at: [3, 7], note: _t("Uğultunun içine dosdoğru yürürsün.") },
      { name: _t("Yan galeri"), at: [1, 5], note: _t("Kül Ana'nın torunlarının açtığı dar galeri; Sungur seni geç fark eder.") },
    ],
    enemies: [[3, 1], [1, 3], [5, 3]], flock: [3, 1],
  },
};

/* ---------- görevler ---------- */
export const CHAPTER_QUESTS: QuestDef[] = [
  // Bölüm 2: Karaçam
  { id: "selim_dukkan", after: "k_varis", title: _t("Kor taşları"), giverNpc: "yaren", importance: "basit", story: true, minutes: 30, at: "karacam", doneText: _t("Selim'le konuş"),
    text: _t("Hancı Yaren güldü: \"Selim'i mi arıyorsun? Çarşıdaki en sıcak dükkân onunki. Ama dikkat et, sorulardan hoşlanmaz.\""),
    rewards: { money: 2, gains: { insan_okuma: 1, hitabet: 0.6 }, note: _t("Selim sana bir şey söylemedi, ama yüzü çok şey söyledi.") },
    afterText: _t("Selim annenin adını duyunca durdu, sonra güldü: \"Tanımam.\" Tezgâhta kehribar renginde taşlar duruyor; ellerin onlara yaklaşınca ısınıyor. Her birinin altında aynı mühür: bir kar tanesi. Ayazkale'nin mührü.") },
  { id: "yaren_saz", after: "k_muhur", title: _t("Hanın sazı"), giverNpc: "yaren", importance: "onemli", story: true, minutes: 45, at: "karacam_han", doneText: _t("Sazı dinle"), scene: "k_saz",
    oyun: { kind: "ezgi", ad: _t("Ezgiyi izle"), beceri: "hafiza" },
    text: _t("Selim: \"Hanın sazına kulak ver. Yaren her kervanın ne taşıdığını bilir.\" Akşam hana git, Yaren'i dinle."),
    rewards: { money: 2, gains: { isitme: 0.8, insan_okuma: 0.8 }, note: _t("Yaren sana bir tas çorba koydu; parasını almadı.") } },
  { id: "isaretli_arabalar", after: "k_muhur", requires: ["yaren_saz"], title: _t("İşaretli arabalar"), giverNpc: "selim", importance: "onemli", story: true, night: true, minutes: 90, at: "karacam_han", doneText: _t("Avluyu kolla"),
    text: _t("Selim: \"Haydutlar hangi arabanın dolu olduğunu nereden biliyor?\" Gece hanın avlusunda, yola çıkacak arabaların arasında bekle."),
    rewards: { gains: { gorus: 0.6, isitme: 0.6 }, note: _t("Gece boyunca avluyu kolladın; gözün karanlığa alıştı.") } },
  { id: "kervan", after: "k_tebesir", teslim: true, title: _t("Kervan yolu"), giverNpc: "selim", importance: "onemli", story: true, before: "kervan_once", minutes: 120, at: "karacam_han",
    text: _t("Selim işaretleri silmedi. \"Bırak gelsinler. Kervan bu gece çıkıyor; sen işaretli arabada ol.\""),
    battle: { enemies: ["haydut", "haydut"], map: "kervan_yolu" },
    rewards: { money: 12, items: { ok: 6 }, note: _t("Selim on iki bakır ve bir deste ok verdi; sözünü de tuttu.") },
    afterText: _t("Haydutların heybesinde kor taşları ve bir not: \"Kuzeye, Kayhan Bey'in adamlarına.\" Selim notu okuyunca sesini alçalttı: \"Annen on iki yıl önce buraya geldi. Taşları ilk o tanıdı: 'Bunlar ısıyı yerden çalıyor.' Sonra kayboldu. Eski sarnıca in; Ölçerlerden biri orada saklanıyor.\"") },
  { id: "han_gecesi", after: "k_selim", title: _t("Hanın gecesi"), giverNpc: "yaren", importance: "onemli", minutes: 150, repeatable: true, at: "karacam_han", siege: "han",
    text: _t("\"Selim'in kervanını korudun diye haydutlar hana diş biledi,\" diyor Yaren. \"Bu gece avluya girecekler. Avlunun ortasında dur, kapılara barikat çek.\""),
    rewards: { money: 14, items: { ok: 6 }, note: _t("Yaren on dört bakır ve bir deste ok verdi; hanın kapısı artık sana hep açık.") } },
  { id: "sarnic", after: "k_selim", title: _t("Sarnıçtaki ses"), giverNpc: "selim", importance: "onemli", story: true, minutes: 40, at: "karacam_sarnic", doneText: _t("Sarnıca in"),
    text: _t("Şehrin altındaki eski sarnıca in. Selim, \"Suyun sesini takip et,\" dedi."),
    rewards: { money: 3, gains: { isitme: 1, odak: 0.8 }, note: _t("Karanlıkta suyun sesini takip etmek kulağını açtı.") },
    afterText: _t("Sarnıcın dibinde, mumla aydınlanmış bir köşede yaşlı bir kadın: Usta Derya. Annenin defterini görünce ağladı. \"Su ısıyı emer, taşır ve geri verir. Annen bunu bana öğretti.\" Defterine yeni bir sayfa ekledi: SU.") },
  { id: "derya_ders", after: "k_derya", title: _t("Derya'nın hesabı"), giverNpc: "derya", importance: "onemli", story: true, minutes: 60, at: "karacam_sarnic", doneText: _t("Dersi dinle"), scene: "k_hesap",
    oyun: { kind: "denge", ad: _t("Teraziyi dengele"), beceri: "analiz", tema: "terazi" },
    text: _t("Derya: \"Yarın gel. Sana annenin hesabını anlatacağım. Bir kısmını.\" Sarnıca in."),
    rewards: { money: 3, gains: { analiz: 1, su_buyu: 0.6 }, note: _t("Derya tebeşirini sana verdi: \"Hesabı kendin tut.\"") } },
  { id: "lonca_defteri", after: "k_derya", requires: ["derya_ders"], title: _t("Loncanın defteri"), giverNpc: "derya", importance: "hayati", story: true, minutes: 90, at: "karacam_lonca",
    text: _t("\"Isı Loncası her ay kuzeye boş taş yollar, dolu taş geri alır,\" diyor Derya. \"Kayıtlar depoda. Gece gir, defteri al. Muhafızlar var; hazırlanmadan gitme.\""),
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 10, items: { deri_zirh: 1 }, relics: ["olcer_muhuru"], note: _t("Depoda bir deri zırh ve annenin eski Ölçer mühürü.") },
    afterText: _t("Defterin son sayfasında, titrek bir yazıyla: \"Ölçer L. — Soğuk Ocak'ta çalıştırılıyor. Kayhan Bey'in emriyle. Kaçarsa taş akışı durur.\" Annen yaşıyor. Ayazkale'de.") },

  // Bölüm 3: Ayazkale
  { id: "gecit", after: "k_defter", title: _t("Kar geçidi"), giverNpc: "derya", importance: "onemli", story: true, before: "gecit_once", needPaper: "berat", minutes: 120, at: "ayaz_gecit",
    text: _t("\"Ayazkale'ye tek yol geçitten geçer,\" diyor Derya. \"Kar kurtları donan kervanları yiyor; seni de yemeye kalkacaklar. Ateşin varsa yak.\" Geçidin ağzında gümrük var: Isı Loncası'nın beratı olmadan geçilmez."),
    battle: { enemies: ["kar_kurdu", "kar_kurdu"], map: "gecit" },
    rewards: { money: 4, gains: { kardiyo: 1, agri: 1 }, note: _t("Geçidi aştın. Soğuk ciğerlerine işledi ama seni güçlendirdi.") },
    afterText: _t("Geçidin tepesinde Ayazkale göründü: buza gömülü surlar ve ortada mavi bir soğuk sızan kule. Yol kenarında donmuş bir kervan; arabaların hepsi kor taşıyla dolu.") },
  { id: "mutfak", after: "a_gecit", title: _t("Kalenin mutfağı"), giverNpc: "gulizar", importance: "onemli", story: true, minutes: 180, at: "ayaz_mutfak", doneText: _t("Mutfakta çalış"),
    text: _t("Kapıdaki muhafız seni aşçı yamağı sandı. Gülizar sana bir önlük attı: \"Üç saat odun taşı, ocak yak, sus. Sonra konuşuruz.\""),
    rewards: { money: 2, items: { ekmek: 2, peynir: 1 }, gains: { ust_govde: 1, ates: 0.5, el_becerisi: 0.5 }, note: _t("Gülizar sana sıcak ekmek ve peynir verdi; kimse yamağa bakmıyor.") },
    afterText: _t("Gülizar kapıyı kapadı: \"Kulede bir kadın var. On iki yıldır. Geceleri duvarlara formül yazıyor; muhafızlar siliyor, o yine yazıyor. Kardeşim geçitte dondu; Kayhan'ın ocağı yüzünden. Sana kulenin gizli kapısını göstereceğim.\"") },
  { id: "mutfak_kapisi", after: "a_iceride", title: _t("Mutfak kapısı"), giverNpc: "gulizar", importance: "onemli", minutes: 150, repeatable: true, at: "ayaz_mutfak", siege: "mutfak",
    text: _t("\"Muhafızlar mutfakta yabancı olduğunu sezdi,\" diyor Gülizar. \"Kar kurtları da kokuya geliyor. Kapıları tut; dalga dalga gelecekler.\""),
    rewards: { money: 10, items: { ekmek: 2 }, gains: { stres: 1 }, note: _t("Gülizar sıcak ekmek ve on bakır verdi.") } },
  { id: "sofra", after: "a_iceride", title: _t("Beyin sofrası"), giverNpc: "gulizar", importance: "onemli", story: true, night: true, minutes: 90, at: "ayaz_mutfak", doneText: _t("Sofraya hizmet et"),
    oyun: { kind: "hafiza", ad: _t("Sofrayı aklında tut"), beceri: "hafiza" },
    text: _t("Gülizar: \"Bu gece Ardıç'tan bir konuk var. Sofraya sen taşıyacaksın. Kimin kadehi boşalırsa doldur, kim ne derse aklında tut. Yamağın yüzüne bakmazlar.\""),
    rewards: { money: 3, items: { ekmek: 1 }, gains: { insan_okuma: 0.8, hafiza: 0.6 }, note: _t("Sofradan artan ekmeği Gülizar sana sardı.") } },
  { id: "yardim_kervani", after: "a_sofra", title: _t("Yardım kervanı"), giverNpc: "gulizar", importance: "onemli", story: true, minutes: 90, at: "ayazkale", doneText: _t("Taşları dağıt"), scene: "a_kervan",
    oyun: { kind: "denge", ad: _t("Arabaları boşalt"), beceri: "ust_govde", tema: "araba" },
    text: _t("Gülizar: \"Kuleye çıkmadan önce bir şey gör.\" Sabah kale kapısına Sungur'un yardım kervanı geliyor; köylülere taş dağıtmaya yardım et."),
    rewards: { money: 4, items: { pastirma: 1 }, gains: { ust_govde: 0.8, insan_okuma: 0.8 }, note: _t("Kervancı sana da bir taş uzattı. Almadın.") } },
  { id: "asagi_koy", after: "a_sofra", requires: ["yardim_kervani"], title: _t("Aşağı köy"), giverNpc: "gulizar", importance: "onemli", story: true, night: true, before: "koy_once", minutes: 120, at: "ayazkale",
    text: _t("Gülizar: \"Kervanın taşları köyün her evinde. Gece taşların soğuğu kar kurtlarını çağırır. Çocuklar uyurken kapıda biri durmalı.\""),
    battle: { enemies: ["kar_kurdu", "kar_kurdu"], map: "asagi_koy" },
    rewards: { money: 6, items: { ekmek: 1, bal: 1 }, gains: { kardiyo: 0.6, irade: 0.6 }, note: _t("Köylüler sabah kapına bir tas sıcak çorba ve bir kavanoz bal bıraktı.") } },
  { id: "gizli_merdiven", after: "a_koy", title: _t("Gizli merdiven"), giverNpc: "gulizar", importance: "onemli", story: true, night: true, minutes: 60, at: "ayaz_mutfak", doneText: _t("Merdivene in"),
    text: _t("Gülizar: \"Gece yarısı kilerin arkasına gel. Sessiz ol; kulenin dibine kadar ineceğiz.\""),
    rewards: { gains: { isitme: 0.5, mekansal: 0.5 }, note: _t("Karanlık merdivende her basamağı saydın.") } },
  { id: "kule", after: "a_merdiven", title: _t("Kuledeki kadın"), giverNpc: "gulizar", importance: "hayati", story: true, before: "kule_once", minutes: 90, at: "ayaz_kule",
    text: _t("Gizli kapı mutfaktan kuleye çıkıyor. Kulede üç muhafız var. Annen orada."),
    battle: { enemies: ["muhafiz", "muhafiz", "muhafiz"], map: "kule" },
    rewards: { money: 6, relics: ["annenin_kalemi"], note: _t("Annen zincirlerinden kurtuldu. Elindeki kalemi sana uzattı.") },
    afterText: _t("Annen seni görünce önce tanımadı. Sonra defteri gördü. \"Neden?\" diye sordun. \"Çünkü kolunda dövme yoktu,\" dedi. \"Bunu herkesten saklamam gerekiyordu. Senden de.\"") },
  { id: "anne_gece", after: "a_anne", title: _t("Annemle bir gece"), giverNpc: "leyla", importance: "onemli", story: true, night: true, minutes: 60, at: "ayaz_kule", doneText: _t("Annenle kal"), scene: "a_gece",
    text: _t("Annen: \"Bu gece burada kal. Sana anlatabildiğim kadarını anlatayım.\""),
    rewards: { gains: { ayaz_buyu: 1, analiz: 0.6 }, note: _t("Annen pencerenin buzuna bir terazi çizdi. Sabah hâlâ duruyordu.") } },
  { id: "kilit_hesabi", after: "a_anne", requires: ["anne_gece"], title: _t("Kilidin hesabı"), giverNpc: "leyla", importance: "onemli", story: true, minutes: 90, at: "ayaz_kule", doneText: _t("Hesabı tut"),
    oyun: { kind: "denge", ad: _t("Kilidi dengede tut"), beceri: "analiz", tema: "terazi" },
    text: _t("Annen: \"Kayhan'ın ocağını susturursam kilit sarsılır. Hesabı birlikte tutalım: ocağın payını ben keserim, kilidin payını sen dengede tutarsın.\""),
    rewards: { gains: { analiz: 0.8, ayaz_buyu: 0.6 }, note: _t("Annen hesabın kenarına bir not düştü: \"İyi tuttun.\"") } },
  { id: "soguk_ocak", after: "a_ses", requires: ["kilit_hesabi"], title: _t("Soğuk Ocak"), giverNpc: "leyla", importance: "hayati", story: true, before: "ocak_once", minutes: 120, at: "ayaz_kule",
    text: _t("\"Ocağı kapatmazsak kaçtığımızı anlarlar,\" diyor annen. \"Kayhan ocağın başında. Ben formülü bozarım; sen onu oyala.\""),
    battle: { enemies: ["kayhan", "muhafiz"], map: "kule" },
    rewards: { money: 25, items: { zincir_zirh: 1 }, relics: ["ayaz_cekirdegi"], note: _t("Kayhan'ın zincir zırhı ve ocağın donmuş çekirdeği.") },
    afterText: _t("Kayhan dizlerinin üstüne çöktü; Soğuk Ocak çatlayarak sustu. Kalenin buzları ilk kez damladı. Kayhan'ın son sözleri: \"Ben sadece taşıyıcıyım. Taşları Vezir Sungur alır. On iki yıl önce Ardıç'ı yakan da onun ocağıydı.\"") },

  // Bölüm 4: Ardıç
  { id: "kul_ana", after: "d_varis", title: _t("Kül mahallesi"), giverNpc: "kulana", importance: "onemli", story: true, minutes: 60, at: "ardic_kul", doneText: _t("Kül Ana'yı dinle"),
    text: _t("Yıkıntıların arasında yaşlı bir kadın ateş yakmış. \"Ölçer çocuğu,\" dedi seni görünce. \"Gel otur. Sana o geceyi anlatayım.\""),
    rewards: { money: 2, gains: { hafiza: 1, insan_okuma: 1 }, note: _t("Kül Ana'nın anlattıklarını defterine yazdın.") },
    afterText: _t("\"O gece gökten şimşek inmedi,\" dedi Kül Ana. \"Toprak yarıldı, sarayın altından mavi bir ışık çıktı, sonra her şey tutuştu. Ölçerler yangını söndürmeye koştu; Sungur onları kundakçı diye astırdı.\" Elini defterine koydu: \"Annenin bana bıraktığı son sayfa bu.\" ŞİMŞEK.") },
  { id: "saz_sesi", after: "d_kul", title: _t("Sazın sesi"), giverNpc: "kulana", importance: "onemli", story: true, night: true, minutes: 45, at: "ardic_kul", doneText: _t("Sesi izle"),
    text: _t("Gece Kül mahallesinde bir saz çalıyor. Bu ezgiyi Karaçam'da, bir han kapısında duymuştun."),
    rewards: { gains: { isitme: 0.5, insan_okuma: 0.6 }, note: _t("Karanlıkta bir ezginin peşinden gittin.") } },
  { id: "saray_yolu", after: "d_yaren", teslim: true, title: _t("Saray yolu"), giverNpc: "kulana", importance: "hayati", story: true, before: "saray_once", needPaper: "cizelge", minutes: 90, at: "ardic_saray",
    text: _t("Yaren avludan dehlize inen yolu gösterdi; Kül Ana'nın torunları seni damlardan götürecek. Avluda muhafızlar var; mutfağın ışığı yanık."),
    battle: { enemies: ["muhafiz", "muhafiz", "muhafiz"], map: "sokak" },
    rewards: { money: 12, relics: ["kul_ana_muskasi"], note: _t("Kül Ana'nın torunları muhafızların anahtarını getirdi; Kül Ana boynuna bir muska taktı.") },
    afterText: _t("Avlunun dibinde, nöbetçilerin bile bakmadığı bir kapı: dehlizin ağzı. İçeriden uğultu geliyor; duvarlarda kırağı, ama hava sıcak. Isı buraya akıyor.") },
  { id: "buyuk_ocak", after: "d_saray", title: _t("Büyük Ocak"), giverNpc: "kulana", importance: "hayati", story: true, before: "buyuk_once", minutes: 120, at: "ardic_dehliz",
    text: _t("Dehlizin dibinde Büyük Ocak: bütün ülkenin ısısını içine çeken mavi bir girdap. Başında Vezir Sungur. \"Senin yüzünü on iki yıldır arıyorum,\" diyor."),
    battle: { enemies: ["sungur", "muhafiz", "muhafiz"], map: "dehliz" },
    rewards: { money: 40, relics: ["buyuk_kor"], note: _t("Sungur yenildi. Ocak'ın kenarından kopan son kor avucunda; Ocak hâlâ yanıyor.") },
    afterText: _t("Sungur dizlerinin üstüne çöktü. Ocak'ı kırmak için elini kaldırdın; kolunun içinde bir şey Ocak'la birlikte kıpırdadı. Kırmadın.") },
];

/* ---------- ana hikâyenin büyük seçimleri (Bölüm 3) ----------
   Kazanç ve dostluk hemen gelir; asıl sonuç finalde ve sonrasında görünür (content/scenes.ts "eger" satırları, engine/final.ts). */
export const ANA_SECIM: Record<string, SecimEtki> = {
  sofra_mektup: { gains: { el_becerisi: 0.5, aldatma: 0.4 }, metin: _t("Sungur'un emrini cebine koydun: El becerisi gelişti. Finalde bir kanıtın daha var.") },
  sofra_sus: { gains: { insan_okuma: 0.6 }, dost: { gulizar: 1 }, metin: _t("Sustun ve dinledin: İnsan okuma gelişti, Gülizar ile dostluk +1.") },
  koy_topla: { gains: { irade: 0.6 }, dost: { gulizar: 1 }, metin: _t("Taşları topladın, köyü kendin ısıttın: İrade gelişti, Gülizar ile dostluk +1.") },
  koy_birak: { gains: { hitabet: 0.5 }, metin: _t("Taşlar köyde kaldı; bu kış kimse donmayacak: Hitabet gelişti.") },
  ds_anlat: { gains: { irade: 0.4 }, dost: { leyla: 2 }, metin: _t("Annene sayfayı gösterdin: annenle dostluk +2.") },
  ds_sakla: { gains: { analiz: 0.6, odak: 0.4 }, metin: _t("Sayfayı sakladın: Analiz ve Odak gelişti. Defterdeki ses sana güveniyor.") },
};

/* ---------- kadim eşyalar (bölümler) ---------- */
export const CHAPTER_RELICS = {
  olcer_muhuru: { id: "olcer_muhuru", name: _t("Ölçer mühürü"), source: _t("Isı Loncası deposu"), desc: _t("Annenin adının baş harfi kazılı pirinç bir mühür. Elinde tutunca sesin daha emin çıkıyor; insanlar sana inanıyor."), boosts: { hitabet: 3, irade: 2, insan_okuma: 2 } },
  annenin_kalemi: { id: "annenin_kalemi", name: _t("Annenin kalemi"), source: _t("Soğuk Ocak kulesi"), desc: _t("On iki yıl duvarlara formül yazan kalem. Ucunda hâlâ kırağı var. Elinde düşüncelerin keskinleşiyor."), boosts: { odak: 3, hafiza: 3, analiz: 2, mana: 2 } },
  ayaz_cekirdegi: { id: "ayaz_cekirdegi", name: _t("Ayaz çekirdeği"), source: _t("Soğuk Ocak"), desc: _t("Ocağın donmuş kalbi. Avucunda erimiyor; ısıyı nasıl çektiğini sana gösteriyor."), boosts: { ayaz_buyu: 5, mana: 3, irade: 2 } },
  kul_ana_muskasi: { id: "kul_ana_muskasi", name: _t("Kül Ana'nın muskası"), source: _t("Kül mahallesi"), desc: _t("İçinde yangın gecesinden bir avuç kül. Takanı korkusuz yapar, derler."), boosts: { stres: 4, irade: 3, agri: 2 } },
  buyuk_kor: { id: "buyuk_kor", name: _t("Büyük Ocak'ın son koru"), source: _t("Büyük Ocak"), desc: _t("Ülkenin ısısını bir avuçta tutmanın ne demek olduğunu bilen tek kor. Ateşle, ayazla ve şimşekle aynı anda konuşuyor."), boosts: { ates: 5, ayaz_buyu: 3, simsek_buyu: 3, mana: 5 } },
};
