import { _t } from "../i18n";
import type { Besin } from "../engine/besin";
import { TASPINAR_NPCS, TASPINAR_QUESTS, TASPINAR_OYUN, TASPINAR_KAZANC, type Oyun } from "./taspinar";
import { YAN_QUESTS, YAN_NPCS } from "./yan-hikaye";
import { CHAPTER_MAPS, CHAPTER_QUESTS, CHAPTER_NPCS, CHAPTER_ENEMIES } from "./chapters";
import { AHIT_MAPS } from "./ahitler";
// Oyun tarafı içerik: config editöründe henüz ekranı olmayan veriler.
// İleride editöre "Dünya" sekmesi eklenince buradan taşınacak.

export type ItemKind = "Silah" | "Zırh" | "Takı" | "Yiyecek" | "Malzeme" | "Çanta" | "Eşya";
export interface GameItem {
  id: string; name: string; slot: ItemKind;
  damage?: number;        // silah: taban hasar
  armor?: number;         // zırh: hasar azaltma
  satiety?: number;       // yiyecek: tokluk
  besin?: Besin;          // yiyecek: besleyicilik (gece gelişimi besler; engine/besin.ts)
  tur?: import("./yemek").Tokluk;   // yiyecek: ne kadar tok tutar (engine/yemek.ts); yoksa atıştırma
  dayanim?: number;       // pişmiş yemek: kaç gün bozulmaz
  heal?: number;          // yara bakımı: iyileştirdiği can
  critBonus?: number;
  capacity?: number;      // çanta: göz sayısı
  stack?: number;         // bir gözde kaç tane
  price?: number;         // köy pazarında bakır
  desc: string;
}
/** Config'deki ekipmanlara ek olarak oyun tarafında tanımlı eşyalar. */
export const GAME_ITEMS: Record<string, GameItem> = {
  degnek: { id: "degnek", name: _t("Çoban değneği"), slot: "Silah", damage: 4, desc: _t("Kuru meşe. Hafif, kırılmaz ama keskin değil.") },
  el_yapimi_bicak: { id: "el_yapimi_bicak", name: _t("El yapımı bıçak"), slot: "Silah", damage: 6, critBonus: 3, desc: _t("Hasan'ın verdiği, sapı sicimle sarılı bıçak. Kısa ama keskin.") },
  temiz_giysi: { id: "temiz_giysi", name: _t("Temiz yün giysi"), slot: "Zırh", armor: 1, desc: _t("Kalın yün. Isıtır, sıyrıkları biraz tutar.") },
  ekmek: { id: "ekmek", name: _t("Ekmek"), slot: "Yiyecek", satiety: 35, stack: 5, price: 2, desc: _t("Taş fırında pişmiş arpa ekmeği.") },
  peynir: { id: "peynir", name: _t("Peynir"), slot: "Yiyecek", satiety: 20, besin: { kas: 2 }, stack: 5, price: 3, desc: _t("Keçi peyniri. Ekmek kadar doyurmaz ama kası besler.") },
  // besleyici yiyecekler: az doyurur, gece gelişimi besler (kas, dayanıklılık, zihin)
  yumurta: { id: "yumurta", name: _t("Haşlanmış yumurta"), slot: "Yiyecek", satiety: 12, besin: { kas: 2 }, stack: 6, price: 2, desc: _t("Köy tavuklarından. Küçük ama kası besler.") },
  yogurt: { id: "yogurt", name: _t("Yoğurt"), slot: "Yiyecek", satiety: 15, besin: { kas: 1, dayaniklilik: 1 }, stack: 4, price: 2, desc: _t("Testide mayalanmış keçi yoğurdu.") },
  pastirma: { id: "pastirma", name: _t("Pastırma"), slot: "Yiyecek", satiety: 25, besin: { kas: 3 }, stack: 5, price: 6, desc: _t("Çemenli, kurutulmuş et. Pahalı ama güç verir.") },
  bal: { id: "bal", name: _t("Petek bal"), slot: "Yiyecek", satiety: 10, besin: { dayaniklilik: 3 }, stack: 4, price: 5, desc: _t("Yayla çiçeklerinden. Uzun yola, uzun nefese iyi gelir.") },
  pekmez: { id: "pekmez", name: _t("Dut pekmezi"), slot: "Yiyecek", satiety: 12, besin: { dayaniklilik: 2 }, stack: 4, price: 3, desc: _t("Koyu, tatlı. Yorgun bacaklara kuvvet.") },
  ceviz: { id: "ceviz", name: _t("Ceviz"), slot: "Yiyecek", satiety: 10, besin: { zihin: 2, kas: 1 }, stack: 8, price: 3, desc: _t("Beyne benzer; derler ki beyne de iyi gelir.") },
  balik: { id: "balik", name: _t("Kurutulmuş alabalık"), slot: "Yiyecek", satiety: 20, besin: { zihin: 2, kas: 2 }, stack: 5, price: 5, desc: _t("Dere alabalığı, tuzlanıp kurutulmuş. Hem kası hem kafayı besler.") },
  leblebi: { id: "leblebi", name: _t("Leblebi"), slot: "Yiyecek", satiety: 15, besin: { kas: 1 }, stack: 8, price: 2, desc: _t("Kavrulmuş nohut. Cebe sığar, biraz da kas yapar.") },
  // yalnız doyuranlar
  peksimet: { id: "peksimet", name: _t("Peksimet"), slot: "Yiyecek", satiety: 25, stack: 10, price: 2, desc: _t("İki kez pişmiş kuru ekmek. Bozulmaz, yol azığıdır; sadece karın doyurur.") },
  elma: { id: "elma", name: _t("Yaban elması"), slot: "Yiyecek", satiety: 12, stack: 5, desc: _t("Ekşi, küçük ama tok tutar.") },
  deri: { id: "deri", name: _t("Tabaklanmış deri"), slot: "Malzeme", stack: 10, price: 3, desc: _t("Keçi derisi. Çanta, kemer, kın yapılır.") },
  ip: { id: "ip", name: _t("Kenevir ipi"), slot: "Malzeme", stack: 10, price: 1, desc: _t("Sağlam bir sicim. Dikiş ve tuzak için.") },
  bez_torba: { id: "bez_torba", name: _t("Bez torba"), slot: "Çanta", capacity: 8, desc: _t("Omza asılan kaba bir torba. 8 göz.") },
  deri_canta: { id: "deri_canta", name: _t("Deri çanta"), slot: "Çanta", capacity: 12, desc: _t("Kendi diktiğin, iki bölmeli deri çanta. 12 göz.") },
  cadir: { id: "cadir", name: _t("Yol çadırı"), slot: "Eşya", price: 12, desc: _t("Keçe ve iki sırık. Açıkta uyumaktan iyidir: yağmuru, rüzgârı keser.") },
  ok: { id: "ok", name: _t("Ok"), slot: "Malzeme", stack: 20, price: 1, desc: _t("Kaz tüylü, demir uçlu av oku. Atınca çoğu zaman kaybolur.") },
  kurt_postu: { id: "kurt_postu", name: _t("Akyele'nin postu"), slot: "Zırh", armor: 2, desc: _t("Kalın, beyaz yeleli bir post. Soğuğu ve dişleri tutar.") },
  // keşifle toplananlar (content/explore.ts)
  kekik: { id: "kekik", name: _t("Kekik"), slot: "Malzeme", stack: 10, desc: _t("Yaylanın taşlarında biter. Zehra çayına katar.") },
  sargi_bezi: { id: "sargi_bezi", name: _t("Sargı bezi"), slot: "Eşya", heal: 20, stack: 5, price: 3, desc: _t("Temiz keten şerit. Yarayı sarar, kanı durdurur.") },
  yara_merhemi: { id: "yara_merhemi", name: _t("Yara merhemi"), slot: "Eşya", heal: 40, stack: 5, price: 8, desc: _t("Isırgan ve kekikten. Yarayı çabuk kapatır.") },
  isirgan: { id: "isirgan", name: _t("Isırgan"), slot: "Malzeme", stack: 10, desc: _t("Dere kenarında, eldivensiz toplanmaz. Yara merhemine girer.") },
  nane: { id: "nane", name: _t("Yabani nane"), slot: "Malzeme", stack: 10, desc: _t("Suyun kıyısında. Kokusu parmağında kalır.") },
  adacayi: { id: "adacayi", name: _t("Adaçayı"), slot: "Malzeme", stack: 10, desc: _t("Gümüşi yapraklı. Zehra'nın bahçesinin çevresinde yabanisi var.") },
  mantar: { id: "mantar", name: _t("Kanlıca mantarı"), slot: "Yiyecek", satiety: 10, stack: 6, desc: _t("Çam altında. Doğru olanı tanımak bilgi ister.") },
  yaban_mersini: { id: "yaban_mersini", name: _t("Yaban mersini"), slot: "Yiyecek", satiety: 8, besin: { zihin: 1 }, stack: 8, desc: _t("Koruda, gölgede biten mor taneler.") },
  kartal_tuyu: { id: "kartal_tuyu", name: _t("Kartal tüyü"), slot: "Eşya", stack: 5, desc: _t("Uzun ve sert. Nuri fırça yapar, avcılar ok yeleği.") },
  eski_sikke: { id: "eski_sikke", name: _t("Eski sikke"), slot: "Eşya", stack: 5, desc: _t("Üstünde silik bir taç. Ardıç'tan kalma olabilir.") },
  annenin_heybesi: { id: "annenin_heybesi", name: _t("Annenin heybesi"), slot: "Çanta", capacity: 16, desc: _t("Eski ama sağlam; iç cebine Ölçer işareti dikilmiş. 16 göz.") },
};

export interface Craft { id: string; product: string; needs: Record<string, number>; skill: Record<string, number>; minutes: number; gains: Record<string, number> }
/** El işleri: malzeme + beceri + zaman. */
export const CRAFTS: Craft[] = [
  { id: "merhem_yap", product: "yara_merhemi", needs: { isirgan: 2, kekik: 1 }, skill: {}, minutes: 20, gains: { odak: 0.1 } },
  { id: "sargi_yap", product: "sargi_bezi", needs: { deri: 1, ip: 1 }, skill: {}, minutes: 10, gains: { el_becerisi: 0.1 } },
  { id: "canta_dik", product: "deri_canta", needs: { deri: 2, ip: 2 }, skill: { el_becerisi: 12 }, minutes: 60, gains: { el_becerisi: 0.8, odak: 0.2 } },
];
/** Köy pazarında satılanlar. */
export const SHOP = ["ekmek", "peynir", "yumurta", "yogurt", "pekmez", "bal", "sargi_bezi", "yara_merhemi", "deri", "ip", "ok", "av_yayi"];
/** Pazarlar: nerede ne satılır. Şehir pazarı daha zengin, daha pahalı. */
export const MARKETS: Record<string, { name: string; items: string[] }> = {
  koy_meydani: { name: _t("Köy pazarı"), items: [...SHOP, "cadir"] },
  karacam: { name: _t("Karaçam çarşısı"), items: ["ekmek", "peynir", "peksimet", "yumurta", "pastirma", "balik", "ceviz", "leblebi", "bal", "sargi_bezi", "yara_merhemi", "ok", "av_yayi", "deri", "ip", "deri_zirh", "cadir"] },
  ardic_kul: { name: _t("Kül mahallesi tezgâhı"), items: ["ekmek", "peksimet", "leblebi", "ok"] },
};
/** Config eşyalarının köy pazarındaki fiyatı. */
export const CONFIG_PRICES: Record<string, number> = { av_yayi: 24, deri_zirh: 40 };

/** Config'deki ekipmanların silah değerleri (config'de hasar alanı gelene kadar). */
export const CONFIG_WEAPON_DAMAGE: Record<string, number> = { dede_kilici: 10, av_yayi: 7 };
export const CONFIG_ARMOR: Record<string, number> = { deri_zirh: 3, zincir_zirh: 7 };

export interface Npc { id: string; name: string; role: string; giver: string; teaches?: string[]; fee?: number; minRep?: number; note: string; region?: string }
export const NPCS: Npc[] = [
  { id: "hasan", name: _t("Hasan"), role: _t("Çoban"), giver: "koylu", note: _t("Köyün yukarısında koyun güder. Az konuşur.") },
  { id: "ayse", name: _t("Muhtar Esme"), role: _t("Köy muhtarı"), giver: "muhtar", minRep: 3, note: _t("Köyün işlerini o çevirir; yabancıya mesafeli.") },
  { id: "nuri", name: _t("Ressam Nuri"), role: _t("Ressam"), giver: "koylu", teaches: ["resim"], fee: 3, minRep: 5, note: _t("Şehirden kaçmış bir ressam. Kimseye ders vermiyor… şimdilik.") },
  { id: "kemal", name: _t("Demirci Kemal"), role: _t("Demirci"), giver: "koylu", teaches: ["demirci"], fee: 2, minRep: 5, note: _t("Çırak arıyor ama güvenmediği birini ocağına sokmaz.") },
  { id: "zehra", name: _t("Şifacı Zehra"), role: _t("Şifacı"), giver: "koylu", teaches: ["anatomi", "botanik"], fee: 4, minRep: 15, note: _t("Yaralı hayvanlara da bakar. Bilgisini kolay paylaşmaz.") },
];
/** Ders tipi aktiviteyi kimin verdiği. */
export function teacherOf(activityId: string): Npc | undefined { return NPCS.find(n => n.teaches?.includes(activityId)); }

export type Terrain = "cayir" | "uzun_ot" | "camur" | "kaya" | "tepe" | "su" | "agac" | "kar";
export interface TerrainInfo { name: string; cost: number; env?: string; color: string; ink: string; blocks?: boolean; cover?: number }
export const TERRAIN: Record<Terrain, TerrainInfo> = {
  cayir: { name: _t("Çayır"), cost: 1, color: "#C9CB98", ink: "#8E9154" },
  uzun_ot: { name: _t("Uzun ot"), cost: 1, env: "uzun_ot", color: "#A9B774", ink: "#6E7C3C", cover: 1 },
  camur: { name: _t("Çamur"), cost: 2, env: "camur", color: "#A08A66", ink: "#6B5534" },
  kaya: { name: _t("Kayalık"), cost: 1, env: "kayalik", color: "#B7B2A4", ink: "#76705F" },
  tepe: { name: _t("Yüksek zemin"), cost: 2, env: "yuksek_zemin", color: "#C7B583", ink: "#8C7744" },
  su: { name: _t("Dere"), cost: 99, color: "#8DB3BF", ink: "#4E7F8F", blocks: true },
  agac: { name: _t("Ağaçlık"), cost: 2, color: "#7F9A62", ink: "#4D6837", cover: 2 },
  kar: { name: _t("Derin kar"), cost: 2, color: "#E9EDF0", ink: "#9AA8B4" },
};

export interface WeakPoint { id: string; name: string; need: Record<string, number>; critBonus: number; effect?: "slow" | "bleed"; at: [number, number]; artAt?: [number, number] /* dusman_kurt görselinde (0–1) */ }
export interface FoeWords { one: string; pl: string; rest: string; hunt: string; den: string }
export const WOLF_WORDS: FoeWords = { one: _t("bir kurt"), pl: _t("kurtlar"), rest: _t("inde dinleniyor"), hunt: _t("avda ve uyanık"), den: _t("ine") };
export interface EnemyDef {
  id: string; name: string; species: "hayvan" | "insan"; hp: number; damage: [number, number];
  move: number; evasion: number; accuracy: number; armor: number; weakPoints: WeakPoint[]; desc: string;
  anatomyOf?: string;   // zayıf nokta bilgisi hangi türle ortak (deftere aynı sayfaya işlenir)
  words?: FoeWords;     // savaş metinlerinde nasıl anılır
  scale?: number; tint?: string; // savaşta çizim: boy ve renk
}
export const ENEMIES: Record<string, EnemyDef> = {
  kurt: {
    id: "kurt", name: _t("Kurt"), species: "hayvan", hp: 22, damage: [3, 6], move: 4, evasion: 16, accuracy: 72, armor: 0,
    desc: _t("Aç ve cesur. Sürüyle avlanır, yandan dolanmayı sever."),
    weakPoints: [
      { id: "boyun", name: _t("Boyun"), need: { analiz: 12, anatomi_hayvan: 3 }, critBonus: 12, at: [0.25, 0.42], artAt: [0.24, 0.47] },
      { id: "arka_bacak", name: _t("Sol arka bacak (eski yara)"), need: { analiz: 18 }, critBonus: 6, effect: "slow", at: [0.78, 0.78], artAt: [0.8, 0.74] },
      { id: "burun", name: _t("Burun"), need: { anatomi_hayvan: 8 }, critBonus: 8, at: [0.08, 0.5], artAt: [0.03, 0.39] },
    ],
  },
};

/** Evcil köpek savaşta düşman tanımı biçimini kullanır (çizim, isabet). */
ENEMIES.kopek = { ...ENEMIES.kurt, id: "kopek", name: _t("Karabaş"), hp: 14, damage: [2, 4], accuracy: 55, evasion: 22, weakPoints: [], scale: 0.78, tint: "sepia(.9) saturate(1.6) brightness(.62)", desc: _t("Hasan'ın verdiği çoban köpeği.") };
ENEMIES.akyele = {
  ...ENEMIES.kurt, id: "akyele", name: _t("Akyele"), hp: 50, damage: [5, 9], evasion: 22, accuracy: 68, armor: 1, anatomyOf: "kurt", scale: 1.3, tint: "brightness(1.35) saturate(.4)",
  desc: _t("Boynunda beyaz bir yele. Kuzeyden inen sürünün başı; açlığı onu cesur, yaşı onu kurnaz yapmış."),
};

/** Yol pususu için küçük harita. */
export const AMBUSH_MAP = "patika";

export interface QuestDef {
  id: string; title: string; giverNpc: string; importance: "basit" | "onemli" | "hayati";
  text: string; minutes: number; battle?: { enemies: string[]; map: string }; siege?: string;
  rewards: { items?: Record<string, number>; money?: number; note: string; gains?: Record<string, number>; relics?: string[]; pet?: string };
  /** Yol azığı: işi veren, işin yeri kendi yanı değilse, eline yola çıkarken verir (iş alınınca çantaya girer). */
  azik?: { items: Record<string, number>; note: string };
  /** Ödülü veren işin yerinde değil: iş bitince ona dönülür, ödül ve teşekkür onun yanında verilir. */
  teslim?: boolean;
  requires?: string[];
  repeatable?: boolean;
  after?: string;        // bu hikâye sayfasına ulaşılmadan görünmez (bölüm kilidi)
  retiredBy?: string;    // bu iş bitince görev listeden kalkar (ör. sürü dağılınca devriye)
  afterText?: string;    // bitince ne öğrendin (hikâye)
  at: string;            // işin yapıldığı yer (haber verilecek kişi ya da savaş alanı)
  doneText?: string;     // yerinde yapılınca düğme metni
  story?: boolean;       // ana hikâyenin işi: "Ana görev" diye görünür, ödül penceresi yerine sahne gelir
  night?: boolean;       // gece yapılır: gündüz başlanırsa akşam beklenir (saat ilerler)
  scene?: string;        // bitince ödül penceresi yerine bu sahne oynar (content/scenes.ts)
  before?: string;       // savaştan önce bir kez oynanan sahne (ör. Hasan pusuyu öğretir)
  oyun?: Oyun;           // görevi mini oyunla yap (content/taspinar.ts)
  needPaper?: string;    // bu iş için parayla alınan bir belge gerekir (content/trade.ts PAPERS)
}
export const QUESTS: QuestDef[] = [
  {
    id: "mesaj", title: _t("Muhtara haber"), giverNpc: "hasan", importance: "basit", story: true, minutes: 15, at: "koy_meydani", doneText: _t("Esme'ye anlat"),
    text: _t("Hasan sürüyü bırakamıyor. Her gece eksilen kuzuları köydeki muhtar Esme'ye anlatmanı istiyor. Yayladan köy meydanına inmen gerek."),
    azik: { items: { ekmek: 1, peynir: 1 }, note: _t("Hasan heybesinden bir ekmekle bir parça peynir çıkarıp eline tutuşturdu: \"Yolda yersin. Verebileceğim bu kadar.\"") },
    rewards: { note: _t("Muhtar Esme seni sonuna kadar dinledi. Köy artık seni tanıyor.") },
  },
  {
    id: "agil_nobet", title: _t("Ağılda nöbet"), giverNpc: "hasan", importance: "onemli", story: true, night: true, minutes: 120, requires: ["mesaj"], at: "yayla", doneText: _t("Nöbet tut"),
    text: _t("Muhtar Esme kurdu kendi gözünle görmeni istedi. Hasan'la gece ağılın başında bekleyeceksin."),
    rewards: { items: { ekmek: 1 }, note: _t("Sabah Hasan ateşte bir tas çorba ısıttı, yanına ekmek koydu.") },
  },
  {
    id: "kurt", title: _t("Sürüye dadanan kurtlar"), giverNpc: "hasan", importance: "onemli", story: true, before: "pusu", minutes: 90, requires: ["agil_nobet"], at: "yayla",
    text: _t("Donmuş kuzunun yanındaki izler meradaki kayalıklara gidiyor. Hasan: \"Yarın gece orada pusu kuralım.\""),
    battle: { enemies: ["kurt", "kurt"], map: "mera" },
    rewards: { items: { temiz_giysi: 1, el_yapimi_bicak: 1 }, note: _t("Temiz giysi ve kendi yaptığı bıçak. Bir çoban için büyük fedakârlık.") },
  },
  {
    id: "annenin_izi", title: _t("Annenin izi"), giverNpc: "ayse", importance: "onemli", story: true, minutes: 30, requires: ["kurt"], at: "zehra_evi", doneText: _t("Zehra'yla konuş"),
    text: _t("Muhtar Esme, on iki yıl önce köye gelen defterli kadının Şifacı Zehra'ya bir şey bıraktığını söylüyor. Zehra köyün en üst evinde, otların arasında yaşıyor."),
    rewards: { items: { annenin_heybesi: 1 }, note: _t("Zehra'nın sandığından annenin elinden çıkmış bir sayfa ve onun eski heybesi.") },
  },
  {
    id: "devriye", title: _t("Meraya devriye"), giverNpc: "hasan", importance: "basit", minutes: 60, requires: ["kurt"], repeatable: true, retiredBy: "akyele", at: "yayla",
    text: _t("Kurtlar tamamen gitmedi; biri ölünce yenisi geliyor. Hasan geceleri meraya bir göz atmanı istiyor."),
    battle: { enemies: ["kurt", "kurt"], map: "mera" },
    rewards: { items: { deri: 1 }, money: 2, note: _t("Hasan kurdun postundan bir parça tabaklayıp verdi, üstüne iki bakır.") },
  },
  {
    id: "agil_gecesi", title: _t("Ağıl gecesi"), giverNpc: "hasan", importance: "onemli", minutes: 120, requires: ["kurt"], repeatable: true, at: "yayla", siege: "agil",
    text: _t("\"Bu gece dolunay,\" diyor Hasan. \"Kurtlar dört yandan ağıla iner. Ortada dur, etrafa kazık çak; dalga dalga gelirler.\""),
    rewards: { items: { deri: 1, peynir: 1 }, money: 3, note: _t("Sabah Hasan ağılı saydı: tek kuzu eksik değil. Bir deri, bir peynir ve üç bakır.") },
  },
  {
    id: "kurt_izi", teslim: true, title: _t("Kurtlar nereden geliyor?"), giverNpc: "hasan", importance: "onemli", scene: "karaca", minutes: 60, requires: ["kurt"], after: "t_fisilti", at: "koru", doneText: _t("İzleri sür"),
    text: _t("\"Bu dağda otuz yıldır çobanım, hiç bu kadar kurt görmedim,\" diyor Hasan. İzler Meşe korusunun kuzeyine çıkıyor. Nereden geldiklerini bul."),
    rewards: { money: 3, gains: { iz_surme: 1.5, koku: 0.8 }, note: _t("İzleri sürmek sana iz okumayı öğretti. Hasan üç bakır verdi.") },
    afterText: _t("İzler korunun kuzeyinde, eski bir kaya yarığında bitiyor. Yarığın ağzında, yazın ortasında donmuş bir karaca yatıyor; tüyleri kırağı tutmuş. Kurtlar avlarının peşinden aşağı inmiş."),
  },
  {
    id: "kopek", title: _t("Öksüz yavru"), giverNpc: "hasan", importance: "basit", minutes: 20, requires: ["donmus_av"], at: "yayla", doneText: _t("Yavruyu al"),
    text: _t("Kurtlar Hasan'ın çoban köpeğini parçalamış; geriye bir yavru kalmış. \"Bana bakacak gücüm yok,\" diyor Hasan. \"Sen gezersin, o da seninle gezsin.\""),
    rewards: { pet: "kopek", items: { ekmek: 1 }, note: _t("Kara kulaklı bir yavru. Adı Karabaş. Hasan bir ekmek de sıkıştırdı.") },
    afterText: _t("Karabaş ilk gün peşinden ayrılmadı. Burnu senin göremediğin şeyleri buluyor; büyüdükçe kurtlara karşı da yanında duracak."),
  },
  {
    id: "donmus_av", title: _t("Donmuş karaca"), giverNpc: "zehra", importance: "onemli", scene: "akyele_haber", minutes: 30, requires: ["kurt_izi", "annenin_izi"], at: "zehra_evi", doneText: _t("Zehra'ya anlat"),
    text: _t("Yazın ortasında donmuş bir hayvan. Zehra'ya ne gördüğünü anlat."),
    rewards: { money: 4, gains: { anatomi_hayvan: 1.5, analiz: 1 }, note: _t("Zehra karacanın nasıl öldüğünü gösterirken kurtların yapısını da anlattı.") },
    afterText: _t("Zehra uzun süre sustu. \"Kuzeyde ısı çekiliyor. Önce otlar, sonra karacalar, sonra kurtlar iniyor. Sürüyü Akyele dediğimiz yaşlı bir dişi yönetiyor; boynunda beyaz yele var. O düşerse sürü dağılır, yoksa her gece yenisi gelir.\""),
  },
  {
    id: "akyele", title: _t("Sürünün başı"), teslim: true, giverNpc: "ayse", importance: "hayati", minutes: 120, requires: ["donmus_av"], after: "t_hazirlik", at: "koru",
    text: _t("Muhtar Esme köyü topladı: kurtlar artık köyün tavuklarına iniyor. Akyele'nin inine git ve sürüyü dağıt. Kolay olmayacak; hazırlanmadan gitme."),
    battle: { enemies: ["akyele", "kurt", "kurt"], map: "in" },
    rewards: { items: { kurt_postu: 1 }, money: 15, relics: ["akyele_disi"], note: _t("Köy on beş bakır topladı. Akyele'nin postu artık senin.") },
    afterText: _t("Akyele düşünce sürü kuzeye kaçtı; geceler sessizleşti."),
  },
];

/** Savaş haritaları: satırlar üstten alta, her karakter bir altıgen. */
export interface MapStart { name: string; at: [number, number]; note: string }
export interface BattleMap { name: string; rows: string[]; starts: MapStart[]; enemies: [number, number][]; flock: [number, number] }
/** Savaş haritaları: satırlar kuzeyden güneye, her karakter bir altıgen. */
export const MAPS: Record<string, BattleMap> = {
  // . çayır  , uzun ot  ~ çamur  ^ kaya  T tepe  = su  * ağaç
  mera: {
    name: _t("Hasan'ın merası"),
    rows: [
      "**,,,**",
      "*,,.,,*",
      ",,..,..",
      "..,~~.^",
      ".~~~,.^",
      "..~,,TT",
      "==.,,.T",
      ".=...,.",
      "..^.,,*",
      ".^^..**",
      "..^..,*",
    ],
    starts: [
      { name: _t("Güney çayırı"), at: [3, 10], note: _t("Açık arazi; sürünün yanında. Her yönden gelinebilir.") },
      { name: _t("Doğu tepesi"), at: [6, 5], note: _t("Yüksek zemin. Önünde kuru ot şeridi var.") },
      { name: _t("Dere kenarı"), at: [0, 7], note: _t("Arkan ve solun dere; kurtlar ancak önden gelebilir. Önü çamur.") },
    ],
    enemies: [[2, 1], [4, 1]],
    flock: [3, 9],
  },
  in: {
    name: _t("Akyele'nin ini"),
    rows: [
      "^^*^^**",
      "^,..,^*",
      "*,~.,,^",
      "*..^..*",
      ",,.,.,*",
      "*,.,,.*",
      "**.,.**",
      "*,...,*",
    ],
    starts: [
      { name: _t("Yarığın ağzı"), at: [3, 7], note: _t("Dar giriş; kurtlar ancak önden gelir ama geri çekilecek yer yok.") },
      { name: _t("Yan kayalık"), at: [5, 4], note: _t("Kayaların arkası; pusu kurmaya uygun, ama ağaçlar görüşü kapatır.") },
    ],
    enemies: [[3, 1], [1, 2], [5, 2]],
    flock: [3, 7],
  },
  patika: {
    name: _t("Patika"),
    rows: [
      "*,,..**",
      ",,..,.*",
      ".,.~..,",
      "..^..,.",
      ".,...^.",
      "*..,..,",
      "**..,,*",
    ],
    starts: [{ name: _t("Patika"), at: [3, 5], note: _t("Yolun ortası.") }],
    enemies: [[3, 3], [5, 2], [1, 2]],
    flock: [3, 6],
  },
};
export const MAP_CHARS: Record<string, Terrain> = { ".": "cayir", ",": "uzun_ot", "~": "camur", "^": "kaya", T: "tepe", "=": "su", "*": "agac", k: "kar" };
Object.assign(MAPS, CHAPTER_MAPS, AHIT_MAPS);
QUESTS.push(...TASPINAR_QUESTS, ...CHAPTER_QUESTS, ...YAN_QUESTS);
for (const q of QUESTS) { if (TASPINAR_OYUN[q.id]) q.oyun = TASPINAR_OYUN[q.id]; if (TASPINAR_KAZANC[q.id]) q.rewards.gains = { ...TASPINAR_KAZANC[q.id], ...q.rewards.gains }; }
NPCS.push(...TASPINAR_NPCS, ...CHAPTER_NPCS, ...YAN_NPCS);
Object.assign(ENEMIES, CHAPTER_ENEMIES);
/** Ardıç kökü ahdinin son savaşı: Lonca'nın baltacıları (content/ahitler.ts ah_kok_3). Haydutla aynı beden; baltası ağır, adımı yavaş. */
ENEMIES.baltaci = { ...ENEMIES.haydut, id: "baltaci", name: _t("Baltacı"), hp: 22, damage: [4, 7], move: 3, evasion: 10, accuracy: 60, armor: 1, tint: "sepia(.6) saturate(.9) brightness(.8)",
  words: { one: _t("bir baltacı"), pl: _t("baltacılar"), rest: _t("ağacın dibinde soluklanıyor"), hunt: _t("ağaca yürüyor"), den: _t("korunun girişine") },
  desc: _t("Lonca'nın oduncuları. Kor taşının yerini tutsun diye yaşlı ağaçları kesiyorlar; ağacın ne olduğunu sormuyorlar.") };
for (const id of ["kar_kurdu"]) ENEMIES[id].weakPoints = ENEMIES.kurt.weakPoints;
