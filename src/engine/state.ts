// Kaydedilen oyun durumu. Saf veri: JSON'a yazılıp okunabilir.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { Session } from "./session";
import type { Journey } from "./journey";
import { normalizeGear } from "./gear";
import { runeKaydet } from "./gesture";
import type { Pet } from "./pet";
import type { Estate } from "./estate";

export const SAVE_VERSION = 1;
export const DAY_START_HOUR = 6;     // uyanış
export const DAY_MINUTES = 22 * 60;  // 06:00 – 04:00 arası uyanık kalınabilir (gece tehlikeli)
export const NIGHT_START = 14 * 60;  // 20:00: gece başlar

export interface AttrState {
  level: number;      // işlenmiş seviye
  pending: number;    // dinlenince işlenecek kazanç (fiziksel)
  peak: number;       // ulaşılan en yüksek seviye (körelme kapalı; yalnız kayıt için)
  lastUsedDay: number;
}
export interface LogEntry { day: number; minute: number; text: string; kind?: "gain" | "quest" | "battle" | "info" | "warn" }
export interface QuestState { status: "yeni" | "aktif" | "bitti" | "basarisiz"; step?: number; count?: number }

export interface GameState {
  version: number;
  seed: number;
  day: number;
  minute: number;          // gün başından (06:00) beri geçen dakika
  energy: number;          // 0–100
  satiety: number;         // tokluk 0–100
  money: number;           // bakır
  region: string;
  location: string;                            // haritada bulunduğun yer
  attrs: Record<string, AttrState>;
  rep: Record<string, Record<string, number>>; // bölge → boyut → değer
  inventory: Record<string, number>;           // eşya → adet
  equipped: {                                  // kuşam (engine/gear.ts)
    weapon?: string; offhand?: string; bow?: string;                         // sağ el, sol el, yay
    head?: string; armor?: string; legs?: string; hands?: string; trinket1?: string; trinket2?: string; // baş, üst, alt, eller, takılar
    bag?: string; pouches?: string[];                                        // çanta ve ana çantaya dikilmiş ek bölmeler
  };
  familiarity: Record<string, number>;         // silah → alışkınlık (0–100)
  quests: Record<string, QuestState>;
  metNpcs: string[];
  hp: number;
  journal: Record<string, string[]>;           // düşman → deftere işlenmiş zayıf noktalar
  name: string;
  introDone: boolean;
  knownElements: string[];                     // annenin defterinden açılmış element sayfaları
  mana: number;
  notlar?: Record<string, number>;             // defterin kenar notları: id → düştüğü gün (engine/notlar.ts)
  dovmeler?: { id: number; kalip: "lonca" | "kendi"; gun: number; yer?: string; els?: string[]; form?: string }[]; dovmeSeq?: number;   // engine/tattoo.ts
  adlar?: Record<string, string>;              // eski kayıtlarda kalan büyü adları (adlandırma kaldırıldı; kullanılmaz)
  eger?: "c_islak" | "c_yanik"; bagla?: boolean; don?: boolean;   // rün cümlesi duruşu (engine/kaynak.ts)
  tut?: boolean; ver?: number;                 // rün cümlesi duruşu: TUT ve VER sayısı (engine/kaynak.ts)
  kaynak?: "k_mana" | "k_cevre";             // büyü kaynağı (engine/kaynak.ts)
  dost?: Record<string, number>;               // köylülerle dostluk puanı 0–10 (engine/dostluk.ts); eski kayıtta yok
  borc?: number;                               // denge borcu (engine/borc.ts); eski kayıtta yok = 0
  gece?: { enIyi: number; enSure?: number; kosu: number; odulGun?: number; odulGece?: number; buyukGece?: number };   // Sonsuz gece yan oyunu: en iyi puan, en uzun dayanılan saniye, koşu sayısı; ödülün verildiği gün ve o gün ödüllenen gece sayısı (engine/gece.ts)
  kart?: { galip: Record<string, number>; oyun: number };   // Kart düellosu yan oyunu: rakip başına galibiyet, oyun sayısı (engine/kart-deste.ts)
  kacis?: { enIyi: number; vardi: number; kosu: number; seviye?: number };   // Kervan kaçışı yan oyunu: en iyi puan, varış ve koşu sayısı, açık en yüksek seviye (engine/kervan-kacis.ts)
  derin?: { enIyi: number; enDerin: number; kosu: number; buyukDerin?: number };   // Derin harabe yan oyunu: en iyi puan, geçilen (çıkışına varılan) en derin kat, koşu sayısı (engine/derin-harabe.ts)
  yanOdul?: Partial<Record<"gece" | "kart" | "kervan" | "derin", { gun: number; bugun: number; sayi: number }>>;   // yan oyun başarıları: gün, o gün sayılan, toplam (engine/yan-odul.ts)
  emanet?: Record<string, number>;   // emanet sandığı: yan oyun ödüllerinden çantaya sığmayanlar
  buyukBekleyen?: number;            // seçilmeyi bekleyen büyük ödül hakkı
  buyukSira?: { oyun: "gece" | "kart" | "kervan" | "derin"; no: number }[];   // bekleyen hakların hangi oyunun kaçıncı ödülü olduğu (engine/yan-odul.ts YAN_ODULLER)
  buyukSayi?: Partial<Record<"gece" | "kart" | "kervan" | "derin", number>>;  // oyun başına verilen büyük ödül hakkı sayısı
  yanBuyu?: string[];                // yan oyun ödülüyle seviye atlatılan büyüler, eskiden yeniye (sıradaki büyü ödülü başkası olsun)
  kendiRun?: [number, number][];               // 10. Ahd: oyuncunun kendi çizdiği rün (engine/onuncu.ts), 0–1 kutusunda
  story: { reached: string[]; flags: Record<string, number> };
  /** Teslim bekleyen işler: iş bitti ama ödülü veren başka yerde; yanına varınca verir (engine/quests.ts teslimEt). */
  teslim?: { id: string; bonus?: import("./encounter").Bonus; puan?: number }[];
  session?: Session;
  journey?: Journey;                           // süren yolculuk                           // süren gerçek zamanlı çalışma
  alerts?: Record<string, boolean>;            // gösterilmiş uyarılar (tekrar etmesin)
  olcer?: { solved: string[] };                 // çözülen Ölçer işleri (ısı bulmacası)
  mangala?: { galip: Record<string, number>; oyun: Record<string, number> };   // mangala: rakibe göre yengi ve oyun sayısı
  harabe?: Record<string, { stages: Record<number, number>; opened: number[]; keys: number[]; killed: number[]; ground: { item: string; x: number; floor: number }[]; doors?: Record<string, number>; level?: number; picked?: number[]; readyDay?: number }>;   // harabelerde boşaltılan sandıklar, açılan kapılar, öldürülen bekçiler, yerde kalanlar
  nightGains?: { day: number; gains: Record<string, number> }; // son uykuda işlenen gelişme (sabah Vücut'ta parlar)
  prep?: Record<string, { day: number; scout?: boolean; readWind?: boolean }>; // savaş öncesi yapılmış keşifler
  seen?: string[];                             // haritada açılmış yerler (yoksa hepsi açık: eski kayıt)
  collection?: Record<string, number>;         // defterdeki koleksiyon: bulunan → ilk bulunduğu gün
  searched?: { day: number; found: Record<string, number>; tries: Record<string, number> };
  requests?: { day: number; ids: string[]; done: string[]; alinan?: string[] };   // alinan: kişiden üstlendiğin istekler (seçimle)
  ilan?: { gun: number; ids: string[]; alinan: string[]; biten: string[]; notlar?: string[] };   // İlan panosu: bugünkü ilanlar, üstlenilenler, bitenler (engine/ilan.ts)
  relics?: string[];                           // kadim eşyalar
  pet?: Pet; homePets?: Pet[];                   // evcil hayvan (yanında) ve evde yaşayanlar (engine/pet.ts)
  estate?: Estate;                               // Diyar: ev, işletme, adamlar (engine/estate.ts)
  market?: { day: number; sold: Record<string, number> };          // bugün ne sattın (fiyat düşer)
  partners?: Record<string, { amount: number; since: number; earned: number; acc?: number }>; // acc: henüz bütün bakıra varmamış pay // ortaklıklar
  yapi?: Record<string, { n: number; lv: number }>; // mühendislik: kalıcı yapılar (engine/engineering.ts)
  ledger?: { day: number; text: string; amount: number }[];         // hesap defteri
  trade?: import("./trade").TradeState;           // kervan ticareti: arabalar, yoldaki kervanlar (engine/trade.ts)
  feast?: number;
  agirIs?: { day: number; dk: number };       // bugün yapılan ağır bedensel iş, dakika (engine/agir-is.ts)
  mide?: import("./yemek").Mide;               // son yenen şeyin türü ve ne zamana dek tok tutacağı (engine/yemek.ts)
  zorluk?: import("./zorluk").Zorluk;          // mevsim (yaz, bahar, güz, kış); yoksa güz = eski oyun (engine/zorluk.ts)
  mutfak?: import("./yemek").Mutfak;           // bilinen tarifler, pişmiş yemeklerin tazeliği, kamp ateşi
  besin?: { day: number } & import("./besin").Besin;   // bugün yenen besleyici yiyecekler (engine/besin.ts)
  yol?: import("./yol").YolHafiza;              // yolda yapılan seçimlerin hatırası ve bedeli (engine/yol.ts)
  usta?: number;                               // Kemal'in usta işi kademesi (engine/usta.ts)
  at?: import("./at").AtDurum;                   // at: adı, alındığı gün, kaç gece yemsiz (engine/at.ts)
  deney?: Record<string, number>;               // yarım kalan deneyler: büyü → biriken kavrayış (engine/synthesis.ts)
  haydut?: Record<string, number>;              // haydut yatağı → boşaltıldığı gün (engine/haydut.ts)
  spellbook?: string[];
  buyuPuan?: Record<string, number>; buyuKart?: string[];   // büyü gelişimi (engine/buyugelisim.ts)
  nobet?: { best: Record<string, number>; runs: number; fame?: Record<string, number>; giris?: Record<string, number> };   // sonsuz nöbet: yalnız rekorlar (geçici güçlenmeler nöbette kalır)                           // keşfedilen büyüler (sentez; engine/synthesis.ts)                                 // zengin sofranın kurulduğu gün: o gece uykuda gelişim fazla
  log: LogEntry[];
}

export function newGame(cfg: Config, seed = Date.now() % 2147483647): GameState {
  const attrs: Record<string, AttrState> = {};
  for (const a of cfg.data.attributes) {
    const lv = a.base ?? 0;
    attrs[a.id] = { level: lv, pending: 0, peak: lv, lastUsedDay: 0 };
  }
  const s: GameState = {
    version: SAVE_VERSION, seed, day: 1, minute: 60, energy: 90, satiety: 70, money: 6,
    region: "taspinar", location: "yayla", attrs, rep: {}, inventory: { ekmek: 1, degnek: 1, bez_torba: 1 },
    equipped: { weapon: "degnek", bag: "bez_torba" }, familiarity: { degnek: 30 }, quests: {}, metNpcs: [],
    hp: 0, journal: {}, name: _t("Yolcu"), introDone: false, knownElements: [], mana: -1,
    story: { reached: [], flags: { acilim_v1: 1 } }, log: [], seen: ["yayla", "zehra_evi", "koru"], collection: {},
  };
  return s;
}

/** Config'e sonradan eklenen özellikleri eski kayda ekler. */
export function migrate(cfg: Config, s: GameState): GameState {
  s.journal ??= {};
  if (s.kendiRun?.length) runeKaydet("kendi_run", _t("Kendi rünün"), s.kendiRun);   // 10. Ahd: kendi rünün tanıyıcıya (engine/onuncu.ts)
  // eski kayıt (Bölüm 1 sekiz görevliydi): kıvılcımı geçmiş oyuncu tanışma görevlerini yapmış sayılır
  if (s.story?.reached?.includes("kivilcim") && !s.story.reached.includes("t_gece")) {
    for (const id of ["t_firin", "t_degirmen", "t_demir", "t_boya", "t_dulger", "t_keci", "t_otlar", "t_pazar", "t_un", "t_barikat", "t_gece", "t_fisilti"]) {
      if (!s.story.reached.includes(id)) s.story.reached.push(id);
      s.quests[id] ??= { status: "bitti", count: 1 };
    }
  }
  if (s.quests?.akyele && !s.story.reached.includes("t_hazirlik")) { s.story.reached.push("t_hazirlik"); s.quests.t_hazirlik ??= { status: "bitti", count: 1 }; }
  s.location ??= "koy_meydani"; // eski kayıtlar köyde
  if (!s.equipped.bag) { s.equipped.bag = "bez_torba"; s.inventory.bez_torba = (s.inventory.bez_torba ?? 0) + 1; }
  normalizeGear(s);
  s.name ??= _t("Yolcu");
  // eski kayıtlar: açılışı zaten geçmiş say
  s.introDone ??= true;
  s.knownElements ??= [];
  s.mana ??= -1;
  s.borc ??= 0;
  s.story ??= { reached: [], flags: {} };
  for (const a of cfg.data.attributes) {
    if (!s.attrs[a.id]) { const lv = a.base ?? 0; s.attrs[a.id] = { level: lv, pending: 0, peak: lv, lastUsedDay: s.day }; }
  }
  return s;
}

export function level(s: GameState, id: string): number { return s.attrs[id]?.level ?? 0; }

export function repOf(s: GameState, region: string, dim: string): number { return s.rep[region]?.[dim] ?? 0; }
export function addRep(s: GameState, region: string, dim: string, v: number) {
  s.rep[region] ??= {};
  // Görgü: iyi davranış daha çok yankılanır (yalnız olumlu kazanç, en çok %+25)
  const gorgu = v > 0 ? 1 + Math.min(0.25, Math.max(0, (s.attrs.gorgu?.level ?? 10) - 10) / 200) : 1;
  s.rep[region][dim] = Math.max(-100, Math.min(100, (s.rep[region][dim] ?? 0) + v * gorgu));
}

export function clock(s: GameState): string {
  const total = DAY_START_HOUR * 60 + s.minute;
  const h = Math.floor(total / 60) % 24, m = Math.floor(total % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
export function hourOf(s: GameState): number { return (DAY_START_HOUR * 60 + s.minute) / 60; }
export function minutesLeft(s: GameState): number { return DAY_MINUTES - s.minute; }
/** Gece mi: 20:00'den sonra. Gece kurtlar avlanır, yollar tehlikeli, işler daha çok kazandırır. */
export function isNight(s: GameState): boolean { return s.minute >= NIGHT_START; }
/** Karanlığa (20:00) kaç dakika var; gece olduysa 0. */
export function minutesToDark(s: GameState): number { return Math.max(0, NIGHT_START - s.minute); }

export function log(s: GameState, text: string, kind?: LogEntry["kind"]) {
  s.log.unshift({ day: s.day, minute: s.minute, text, kind });
  if (s.log.length > 120) s.log.length = 120;
}
