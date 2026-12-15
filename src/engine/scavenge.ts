import { _t } from "../i18n";
import { zorluk, dusmanSayisi, yenilgiCan } from "./zorluk";
import { KADIM_KIND } from "../content/spells";
import { YAVRU_ID, YUKSEL, yavruPlan, yavruSeviye, yavruGuc } from "./onuncu";
import { buyuGuc, buyuDolma, buyuSay, buyuBosalt, acikYetenek, alanKat, zincirEk, type Yetenek } from "./buyugelisim";
// Harabe araması: yıkık bir yapıda odaları gezip saklı şeyleri ararsın. Bir yerde kolaydan zora birden çok
// harabe olabilir (oda, kat, bekçi ve baskın sayısı artar). Yan kesit: yürürsün, merdivenle kat değiştirirsin.
// İçeride bekçiler uyur; biri seni fark ederse ötekileri çağırır ve baskın sayacı başlar (baskın sayısı sınırlı).
// Bulduklarını çantana koyarsın; "Çıkış"a ulaşırsan hepsi senin. Ölürsen çanta düştüğün yerde kalır.
// Boşaltılan sandık boş kalır, açılan kapı açık kalır, öldürülen bekçi dönmez (kayıtta: s.harabe).
// Saf simülasyon (DOM yok): stepScav(dt) zamanı ilerletir.
import { zorlukOlcek, gucCarpan } from "./curve";
import { kaynakGuc, cevredenMi } from "./kaynak";
import { yeniAg, bagKur, bagDenetle, bedelOde, CEVRE_GUC, DUSMAN_YANMA, DUSMAN_DONMA, type BagAg, type Dugum, type Cins } from "./bag";
import type { Config } from "./config";
import type { GameState } from "./state";
import { DAY_MINUTES } from "./state";
import { applyGain, realUse, type GainReport } from "./progression";
import { maxHp } from "./combat";
import { Rng } from "./rng";
import { ENEMIES } from "../content/world";
import { addItem, removeItem, capacity } from "./inventory";
import { weaponSet, hasBow, totalArmor, slotsFor, gearOf } from "./gear";
import { spellOptions, SPELL_FX } from "./magic";
import { halkaIlerle, halkaBitti, halkaR, ATES_HALKASI, type YayilanHalka, boltStyle, combo, wets, bounces, BOUNCE_MUL, BOUNCE_RANGE, WET_SECS, ECHO_MUL, ECHO_DELAY, PATLAMA_R, KALICI_CARPAN, WALL_BOUNCE_MUL, MAX_WALL_BOUNCES, ROOM_CEIL, ITME, KAYA_SERSEM, PERDE, TUR_HASAR, type BoltStyle, type BuyuTuru } from "./spellfx";
import { trapsOwned, trapEffect } from "./engineering";
import { STRUCTURES } from "../content/engineering";
import { petMul } from "./pet";
import { healOf, healPower } from "./healing";
import { discover } from "./synthesis";
import { DASH_MAX, DASH_REGEN, LUNGE_GAP, raidPlan, RAID_PLANNED, raidBonus, wallLength, WALL_GAP, WALL_FIRE_SECS, OBJ_INFO, AVIZE_R, AVIZE_MUL, AVIZE_ROOT, AVIZE_PLAYER, BARUT_R, BARUT_MUL, BARUT_FUSE, BARUT_PLAYER, BARUT_DOOR, ZONE_R, ZONE_SECS, FIRE_DPS, SLIP_SECS, SLIP_COOLDOWN, MUD_PLAYER, OIL_PLAYER, reaction, inObjBand, zoneEffect, placeObjects, PACK_MIN, ALFA_SPEED, FEAR_SECS, FIRE_RECOIL, isWolf, pickAlfa, flankSecs, FLANK_LAND, FLANK_TIME, type RoomObj, type Zone, type ObjKind, type Cause } from "./roomobj";
import { borcKademe, borc, borcOde, borcKurtVar, borcEkle } from "./borc";
import { FOE_KINDS, rollKind, withKind, STRIKE_TIME, RECOVER_TIME, type FoeKind } from "./foekinds";
import { BOSS, ATILIS_REACH, bossPhase, bossTempo, chooseMove, inLane, type BossPat, type BossMove } from "./boss";
import { aciktir, yor } from "./yemek";

/** Harabede büyü karşılıkları: büyü türü, hasar çarpanı, patlama yarıçapı. */
export type SpellKind = BuyuTuru;
export const SPELL_KIND: Record<string, { kind: SpellKind; mul: number; r: number; cd: number }> = {
  ates_topu: { kind: "ates", mul: 3, r: 12, cd: 9 }, magma_akintisi: { kind: "ates", mul: 4.5, r: 16, cd: 16 },
  buz_duvari: { kind: "buz", mul: 0.8, r: 16, cd: 15 }, camur_tuzagi: { kind: "camur", mul: 0.4, r: 17, cd: 12 },
  simsek_zinciri: { kind: "simsek", mul: 3.5, r: 14, cd: 18 }, elektrik_golu: { kind: "simsek", mul: 2.2, r: 12, cd: 12 }, yildirim_firtinasi: { kind: "simsek", mul: 5.5, r: 26, cd: 30 },
  ...KADIM_KIND,
};

/** Harabede bir büyünün karşılığı: kitaptaki ve kadim büyüler tabloda; sentez büyüleri etkisinden türetilir
 * (alevli → ateş, zincir → şimşek, çamur → çamur, duvar ya da soğuk → buz, bağ → sarmaşık, körlük → karga, sersemletme → kılıç). */
export function scavSpellInfo(cfg: Config, id: string): { kind: SpellKind; mul: number; r: number; cd: number } | undefined {
  if (SPELL_KIND[id]) return SPELL_KIND[id];
  if (!id.startsWith("sy_")) return undefined;
  const sp = cfg.spell.get(id); const fx = SPELL_FX[id]; if (!sp || !fx) return undefined;
  const kind: SpellKind = fx.tur ?? (fx.chain ? "simsek" : fx.ignite ? "ates" : fx.mud ? "camur" : fx.root ? "sarmasik" : fx.blind ? "perde" : fx.stun ? "kaya" : "buz");
  const dmg = sp.damage ?? 10; const area = sp.area ?? 0;
  return { kind, mul: Math.max(0.4, Math.min(5.5, dmg / 6)), r: 10 + area * 1.2, cd: 8 + (sp.manaCost ?? 10) / 2 };
}

export const ROOM_W = 70;               // bir oda 70 birim genişlikte (dar odalar: kutular ve işler sık)
export const EXIT_X = 8;               // çıkış, zemin katın solunda
/** Yapının genişliği: oda sayısı × oda genişliği. */
export const siteW = (site: { rooms: number }) => site.rooms * ROOM_W;   // en dar (tüm odalar dar) toplam genişlik
/** Oda sınırları (x): ilk ve son oda hep ROOM_W (merdivenler orada); aradakiler dar (70), orta (100) ya da geniş salon (140). Yerleşim tohumundan, her girişte aynı. */
export const ROOM_WIDTHS = [70, 100, 140];
export function roomEdges(rooms: number, seed: number, wideAt?: number): number[] {
  const r = new Rng(seed ^ 0x1b873593); const e = [0];
  for (let k = 0; k < rooms; k++) { const mid = k > 0 && k < rooms - 1; const roll = r.next(); e.push(e[k] + (k === wideAt ? ROOM_WIDTHS[2] : mid ? (roll < 0.4 ? ROOM_WIDTHS[0] : roll < 0.75 ? ROOM_WIDTHS[1] : ROOM_WIDTHS[2]) : ROOM_W)); }
  return e;
}
/** Bu x hangi odada (0'dan). */
export const roomIndex = (edges: number[], x: number) => { for (let i = 0; i < edges.length - 1; i++) if (x < edges[i + 1]) return i; return Math.max(0, edges.length - 2); };
/** Katlar arası merdiven: çift aralıklarda sağda, tek aralıklarda solda. */
export const ladderAt = (w: number, gap: number) => (gap % 2 === 0 ? w - ROOM_W * 1.5 : ROOM_W * 1.5);

interface LootEntry { item?: string; money?: [number, number]; weapon?: boolean; w: number; n?: [number, number] }
/**
 * Bir harabe. Aynı yerde kolaydan zora birden çok harabe olabilir (tier 1–4). Oda ve kat çoğaldıkça
 * bekçi, baskın ve ödül de artar. Sandıklar bir kez boşaltılınca boş kalır (kayıtta tutulur).
 */
export interface ScavSite {
  id: string; place: string; name: string; tier: 1 | 2 | 3 | 4; desc: string;
  floors: number; rooms: number; vault: boolean;   // vault: her katta anahtarla açılan bir oda
  guards: number;                                  // içeride uyuyan bekçi sayısı
  raids: number; raidSize: number;                 // fark edilince gelecek baskın sayısı ve ilk baskının büyüklüğü
  foes: string[]; spotsPerFloor: number; names: string[]; loot: LootEntry[];
  unlock: (s: GameState) => string | null;
  asagi?: boolean;                                 // Derin harabe: zemin katın sağ ucunda aşağı inen merdiven (bir sonraki derinliğe)
}
export const TIER_NAMES = ["", _t("Kolay"), _t("Orta"), _t("Zor"), _t("Çok zor")] as const;
const done = (s: GameState, q: string) => (s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti";
const KORU_NAMES = [_t("Sandık"), _t("Yatak altı"), _t("Raf"), _t("Çuval"), _t("Ocak yanı"), _t("Fıçı"), _t("Dolap")];
export const SCAV_SITES: ScavSite[] = [
  { id: "koru_kulube", place: "koru", tier: 1, name: _t("Yıkık avcı kulübesi"),
    desc: _t("Korunun kıyısında, çatısı çökmüş tek katlı bir kulübe. Üç oda. İçeride iki kurt yatıyor; uyandırmazsan sessizce arayabilirsin."),
    floors: 1, rooms: 3, vault: false, guards: 2, raids: 1, raidSize: 2, foes: ["kurt"], spotsPerFloor: 4, names: KORU_NAMES,
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "deri", w: 4 }, { item: "ok", w: 4, n: [2, 3] }, { item: "ip", w: 3 }, { item: "kekik", w: 2 }, { item: "ekmek", w: 2 }, { item: "ceviz", w: 1 }, { item: "demir_parca", w: 1 }, { money: [1, 2], w: 3 }],
    unlock: s => done(s, "kurt") ? null : _t("Önce Hasan'ın kurt derdine yardım et") },
  { id: "koru_agil", place: "koru", tier: 2, name: _t("Terk edilmiş ağıl"),
    desc: _t("Eski bir çobanın iki katlı ağılı ve samanlığı. Dört oda. Kurtlar burayı yuva yapmış; uyanırlarsa sürünün geri kalanı da gelir."),
    floors: 2, rooms: 4, vault: false, guards: 4, raids: 2, raidSize: 2, foes: ["kurt"], spotsPerFloor: 4, names: KORU_NAMES,
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 1 }, { item: "deri", w: 4, n: [1, 2] }, { item: "ok", w: 3, n: [2, 4] }, { item: "ip", w: 3 }, { item: "demir_parca", w: 3 }, { item: "peynir", w: 1 }, { item: "yumurta", w: 1 }, { money: [1, 4], w: 3 }, { weapon: true, w: 1 }],
    unlock: s => done(s, "kurt") ? null : _t("Önce Hasan'ın kurt derdine yardım et") },
  { id: "koru_kule", place: "koru", tier: 3, name: _t("Eski korucu kulesi"),
    desc: _t("Ağaçların arasında yükselen üç katlı taş bir kule. Her katta kilitli bir oda var; anahtarlar başka katlarda. Kurtlar kalabalık."),
    floors: 3, rooms: 5, vault: true, guards: 6, raids: 3, raidSize: 3, foes: ["kurt"], spotsPerFloor: 4, names: KORU_NAMES,
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 2 }, { item: "deri", w: 3, n: [1, 2] }, { item: "ok", w: 3, n: [3, 5] }, { item: "ip", w: 2, n: [1, 2] }, { item: "demir_parca", w: 4, n: [1, 2] }, { money: [2, 6], w: 4 }, { item: "eski_sikke", w: 1 }, { weapon: true, w: 2 }],
    unlock: s => done(s, "kurt_izi") ? null : _t("Önce kurtların nereden geldiğini bul (Hasan'ın işi)") },
  { id: "koru_kosk", place: "koru", tier: 4, name: _t("Yanık beyler köşkü"),
    desc: _t("Korunun derinliğinde dört katlı, yarısı yanmış bir köşk. Yedi oda, kilitli odalar, bir sürü kurt. Kurtların başı buradan geliyordu."),
    floors: 4, rooms: 7, vault: true, guards: 9, raids: 4, raidSize: 3, foes: ["kurt"], spotsPerFloor: 4, names: [_t("Kömürleşmiş sandık"), _t("Dolap"), _t("Yatak"), _t("Kasa"), _t("Soba dibi"), _t("Raf")],
    loot: [{ item: "yara_merhemi", w: 3 }, { item: "sargi_bezi", w: 2 }, { item: "deri", w: 2, n: [2, 3] }, { item: "ok", w: 3, n: [4, 6] }, { item: "demir_parca", w: 4, n: [1, 3] }, { money: [4, 9], w: 5 }, { item: "eski_sikke", w: 1 }, { item: "kartal_tuyu", w: 1 }, { weapon: true, w: 2 }],
    unlock: s => done(s, "akyele") ? null : _t("Önce sürünün başını yen") },
  { id: "karacam_sarnic", place: "karacam_sarnic", tier: 3, name: _t("Sarnıç mahzeni"),
    desc: _t("Nemli taş katlar, aşağıya inen merdivenler. Eski depolar boş değil; haydutlar da bunu biliyor."),
    floors: 4, rooms: 7, vault: true, guards: 8, raids: 4, raidSize: 4, foes: ["haydut", "kurt"], spotsPerFloor: 4,
    names: [_t("Fıçı"), _t("Dolap"), _t("Sandık"), _t("Kasa"), _t("Taş niş")],
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 2 }, { item: "demir_parca", w: 4, n: [1, 2] }, { item: "ok", w: 3, n: [2, 5] }, { item: "ip", w: 3 }, { item: "peynir", w: 1 }, { item: "pastirma", w: 1 }, { item: "deri", w: 2 }, { money: [2, 6], w: 4 }, { item: "eski_sikke", w: 1 }, { weapon: true, w: 1 }],
    unlock: s => done(s, "sarnic") ? null : _t("Önce Selim'in sarnıç işini bitir") },
  { id: "ardic_kul", place: "ardic_kul", tier: 4, name: _t("Yanık evler"),
    desc: _t("Kül Yangını'ndan kalan beş katlı yıkık bir yapı. Isı hâlâ burada gibi. Muhafızlar da buraya göz kulak oluyor."),
    floors: 5, rooms: 7, vault: true, guards: 9, raids: 4, raidSize: 4, foes: ["muhafiz", "haydut"], spotsPerFloor: 4,
    names: [_t("Kömürleşmiş sandık"), _t("Dolap"), _t("Yatak"), _t("Kasa"), _t("Soba dibi")],
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 2 }, { item: "demir_parca", w: 3, n: [1, 3] }, { item: "ok", w: 3, n: [3, 6] }, { item: "balik", w: 2 }, { item: "peksimet", w: 2 }, { item: "deri", w: 2 }, { money: [4, 10], w: 5 }, { item: "eski_sikke", w: 1 }, { item: "kartal_tuyu", w: 1 }, { weapon: true, w: 1 }],
    unlock: s => done(s, "kul_ana") ? null : _t("Önce Kül Ana'yı dinle") },
];
export const scavSite = (id: string) => SCAV_SITES.find(x => x.id === id);
/** Her harabenin kendine özgü bir kuralı vardır (en kolay olanda yok): tekrar eden döngüyü değiştirir. */
export interface SiteRule { id: "camur" | "boss" | "tuzak" | "karanlik" | "duman"; name: string; desc: string }
export const SITE_RULES: Record<string, SiteRule> = {
  koru_agil: { id: "camur", name: _t("Çamur"), desc: _t("Zemin katı çamurlu: sen de kurtlar da %20 yavaşsın.") },
  koru_kule: { id: "boss", name: _t("Bekçibaşı"), desc: _t("En üst katta kocaman bir kurt yatıyor: çok can, sert vuruş; ölünce bakır düşer (bir kez).") },
  koru_kosk: { id: "tuzak", name: _t("Tuzaklı kutular"), desc: _t("Bazı kutular tuzaklı: aramanın ortasında fark edersin; sürdürürsen can gider.") },
  karacam_sarnic: { id: "karanlik", name: _t("Karanlık"), desc: _t("Görüş kısa; bekçiler de seni geç fark eder (yakından uyanırlar).") },
  ardic_kul: { id: "duman", name: _t("Duman"), desc: _t("Dumandan arama %30 yavaş.") },
};
// Derin harabe (yan oyun, engine/derin-harabe.ts): katlar sırayla bu kuralları alır; kural aynı, adı derin_<kural>.
for (const [k, v] of [["derin_camur", "koru_agil"], ["derin_karanlik", "karacam_sarnic"], ["derin_tuzak", "koru_kosk"], ["derin_duman", "ardic_kul"]]) SITE_RULES[k] = SITE_RULES[v];
export const siteRule = (site: { id: string }): SiteRule | undefined => SITE_RULES[site.id];
const ruleOf = (n: { site: { id: string } }) => SITE_RULES[n.site.id]?.id;
/** Bir yerdeki harabeler, kolaydan zora. */
export const sitesAt = (place: string) => SCAV_SITES.filter(x => x.place === place).sort((a, b) => a.tier - b.tier);

/* ---------- kalıcı durum: boşaltılan sandık boş kalır ---------- */
export interface HarabeSave { stages: Record<number, number>; opened: number[]; keys: number[]; killed: number[]; ground: { item: string; x: number; floor: number }[]; doors?: Record<string, number>; level?: number; picked?: number[]; readyDay?: number }
export function harabeSave(s: GameState, siteId: string): HarabeSave {
  const all = (s.harabe ??= {}); return (all[siteId] ??= { stages: {}, opened: [], keys: [], killed: [], ground: [] });
}
/** Yerleşim her kayıtta aynıdır: aynı harabeye girince aynı odalar, aynı sandıklar. */
export const layoutSeed = (s: GameState, siteId: string, level = 1) => { let h = s.seed | 0; for (const c of siteId) h = Math.imul(h ^ c.charCodeAt(0), 16777619); if (level > 1) h = Math.imul(h ^ (level * 0x9e3779b1), 16777619); return h >>> 0; };
/** Derinleşme seviyesi: bir harabeyi tamamen boşaltınca yeniden dolar ve bir seviye zorlaşır (1, 2, 3…). Kapı seviyeleri ve yerdeki eşyalar kalır. */
export const siteLevel = (s: GameState, siteId: string) => s.harabe?.[siteId]?.level ?? 1;
/** Her 5. seviyede mühürlü sandıktan eşsiz bir ödül: ilkinde o harabenin eşyası, ikincisinde büyü parşömeni, sonrakilerde bol bakır. */
/** Harabe bakırı bilerek az: harabe güç ve malzeme kaynağıdır, para finansın (kervan, adamlar) işidir. Bakır çarpanı ve seviye başına artış (eskiden ×0,2). */
export const LOOT_MONEY = 0.4, LEVEL_MONEY = 0.05;
/** Tam boşaltılan harabe bu kadar oyun günü sonra yenilenir ve bir seviye zorlaşır. */
export const RENEW_DAYS = 1;
export interface SiteReward { item?: string; scroll?: string; money?: number; mat?: string; n?: number }
export const SITE_REWARDS: Record<string, SiteReward[]> = {
  koru_kulube: [{ scroll: "sy_el_simsek_top" }],
  koru_agil: [{ item: "cobanin_cizmesi" }, { scroll: "sy_el_toprak_firlat" }],
  koru_kule: [{ item: "bekcibasi_kilici" }, { scroll: "sy_c_buz_firlat" }],
  koru_kosk: [{ item: "komurlesmis_yay" }, { scroll: "sy_obsidyen_firlat" }],
  karacam_sarnic: [{ item: "sarnic_feneri" }, { scroll: "sy_saganak_perde" }],
  ardic_kul: [{ item: "kul_maskesi" }, { scroll: "sy_plazma_zincir" }],
};
export const CHEST_ID = 9000;
export function rewardFor(siteId: string, level: number, tier: number): SiteReward | null {
  if (level % 5 !== 0) return null; const k = level / 5;
  return SITE_REWARDS[siteId]?.[k - 1] ?? { mat: "demir_parca", n: 3 + 2 * k + tier };   // listede kalmayan seviyelerde bakır değil malzeme
}
/** Aranacak kutu sayısı ve kaçının boşaltıldığı (açılmış odalar dahil). */
export function siteProgress(s: GameState, site: ScavSite): { done: number; total: number } {
  const total = site.floors * (site.spotsPerFloor + (site.vault ? 3 : 0)) + (siteLevel(s, site.id) % 5 === 0 ? 1 : 0);   // 5. seviyede mühürlü sandık da sayılır
  const st = s.harabe?.[site.id]?.stages ?? {};
  return { done: Object.values(st).filter(v => v >= SPOT_STAGES).length, total };
}
export const SCAV_ENERGY = 8;
export function canStartScav(s: GameState, siteId: string): { ok: boolean; reason?: string } {
  const site = scavSite(siteId); if (!site) return { ok: false, reason: _t("Burada aranacak harabe yok") };
  if (s.location !== site.place) return { ok: false, reason: _t("Oraya git") };
  const lock = site.unlock(s); if (lock) return { ok: false, reason: lock };
  if (s.journey) return { ok: false, reason: _t("Yoldasın") };
  if (s.energy < SCAV_ENERGY + 6) return { ok: false, reason: _t("Çok yorgunsun") };
  const rd = s.harabe?.[siteId]?.readyDay; if (rd && s.day < rd) return { ok: false, reason: _t`Yeni boşaltıldı: ${rd - s.day} gün sonra yeniden dolar` };
  if (DAY_MINUTES - s.minute < 60) return { ok: false, reason: _t("Çok geç; önce uyu") };
  return { ok: true };
}

/* ---------- vücudun harabedeki karşılığı ---------- */
// Harabede ayrı kart ya da güçlenme yok: hız, arama, dayanma, büyü hepsi karakterin özelliklerinden gelir.
// Gelişim harabede kazanılmaz, harabede sınanır. 10 başlangıç seviyesidir; her 30 puan bir basamak (en çok 3).
export const step = (lv: number) => Math.max(0, Math.min(3, (lv - 10) / 30));
/** Odak bu seviyelere gelince harabede büyü üst üste 2, sonra 3 kez salınır. */
export const SCAV_SHOTS_AT = [55, 85];
export interface ScavTraits {
  walk: number; climb: number; search: number; melee: number; hp: number; bagCap: number; ammoCap: number;
  firstRaid: number; spellCd: number; spellPow: number; spellShots: number;
}
export interface TraitLine { name: string; from: string; value: string }
const avgLv = (s: GameState, ids: string[]) => ids.reduce((a, id) => a + (s.attrs[id]?.level ?? 0), 0) / ids.length;
/** Karakterin özelliklerinden harabe çarpanları (saf). */
export function scavTraits(cfg: Config, s: GameState): ScavTraits {
  const t = (...ids: string[]) => step(avgLv(s, ids));
  const od = s.attrs.odak?.level ?? 0;
  return {
    walk: 1 + t("bacak", "esneklik") * 0.12,
    climb: 1 + t("kavrama", "esneklik") * 0.12,
    search: Math.pow(0.75, t("el_becerisi", "analiz")),
    melee: 1 + t("kilic", "ust_govde") * 0.15,
    hp: 1 + t("agri", "core") * 0.15,
    bagCap: Math.max(8, capacity(cfg, s)),
    ammoCap: Math.round(12 + t("okculuk") * 6),
    firstRaid: 40 + Math.round(t("isitme", "cevresel") * 10),
    spellCd: Math.pow(0.8, t("nefes")),
    spellPow: 1 + t("mana") * 0.3,
    spellShots: 1 + SCAV_SHOTS_AT.filter(v => od >= v).length,
  };
}
/** Başlamadan önce gösterilen özet: hangi özellik neyi değiştiriyor. */
export function traitLines(cfg: Config, s: GameState, withSpell: boolean, withBow: boolean): TraitLine[] {
  const tr = scavTraits(cfg, s); const pct = (m: number) => Math.round(Math.abs(m - 1) * 100) === 0 ? "temel" : `${m >= 1 ? "+" : "−"}${Math.round(Math.abs(m - 1) * 100)}%`;
  const out: TraitLine[] = [
    { name: _t("Yürüyüş"), from: _t("Bacak kası, esneklik"), value: pct(tr.walk) },
    { name: _t("Tırmanma"), from: _t("Kavrama gücü, esneklik"), value: pct(tr.climb) },
    { name: _t("Arama süresi"), from: _t("El becerisi, analiz"), value: pct(tr.search) },
    { name: _t("Vuruş"), from: _t("Kılıç ustalığı, üst gövde"), value: pct(tr.melee) },
    { name: _t("Dayanma"), from: _t("Ağrı toleransı, gövde"), value: pct(tr.hp) },
    { name: "Çanta", from: _t("Kuşandığın çanta"), value: _t`${tr.bagCap} göz` },
    { name: _t("İlk baskın"), from: _t("İşitme, çevresel farkındalık"), value: `${tr.firstRaid} sn` },
  ];
  if (withBow) out.push({ name: _t("Sadak"), from: _t("Okçuluk"), value: _t`en çok ${tr.ammoCap} ok` });
  if (withSpell) out.push({ name: _t("Büyü dolumu"), from: _t("Nefes kapasitesi"), value: pct(tr.spellCd) },
    { name: _t("Büyü gücü"), from: _t("Mana"), value: pct(tr.spellPow) }, { name: _t("Üst üste büyü"), from: _t("Odak"), value: `${tr.spellShots}` });
  return out;
}

/* ---------- bulunan silahlar ---------- */
export interface FoundWeapon { id: string; name: string; kind: "melee" | "bow"; dmg: number; parts: string[] }
export const FOUND_WEAPONS: FoundWeapon[] = [
  { id: "pasli_kilic", name: _t("Paslı kılıç"), kind: "melee", dmg: 9, parts: ["demir_parca"] },
  { id: "eski_mizrak", name: _t("Eski mızrak"), kind: "melee", dmg: 8, parts: ["odun", "demir_parca"] },
  { id: "civili_sopa", name: _t("Çivili sopa"), kind: "melee", dmg: 7, parts: ["odun", "demir_parca"] },
  { id: "kemik_balta", name: _t("Kemik saplı balta"), kind: "melee", dmg: 11, parts: ["demir_parca", "odun"] },
  { id: "avci_yayi", name: _t("Eski avcı yayı"), kind: "bow", dmg: 9, parts: ["odun", "ip"] },
  { id: "kisa_yay", name: _t("Kısa kompozit yay"), kind: "bow", dmg: 12, parts: ["odun", "ip", "deri"] },
];

/* ---------- başlangıç seçimi: yalnız TEK şey götürürsün ---------- */
export type LoadKind = "yumruk" | "melee" | "bow" | "dog" | "trap" | "spell";
/** Giriş teçhizatı. kind/id/off eski tek seçimdir; bow, trap, dog ve spells ile yanına ek şeyler alırsın (silah + yay + tuzak + köpek + en çok 2 büyü). */
export interface Loadout { kind: LoadKind; id?: string; off?: string; q?: number; bow?: boolean; trap?: string; dog?: boolean; spells?: string[]; qs?: number[]; heals?: Record<string, number> }   // q/qs: büyünün girişte çizilen dizisinin kalitesi (0–1)
export const MAX_SPELLS = 2;
/** Yanına alacağın iyileştirme (sargı bezi, yara merhemi) en çok bu kadar; harabede bulduklarının sınırı yok. */
export const MAX_HEALS = 3; export const HEAL_IDS = ["sargi_bezi", "yara_merhemi"];
export interface LoadOption { kind: LoadKind; id?: string; off?: string; label: string; note: string }
export const hasBowItem = (s: GameState) => !!s.equipped.bow || Object.keys(s.inventory).some(id => (s.inventory[id] ?? 0) > 0 && slotsFor(id).includes("bow"));
export function loadoutOptions(cfg: Config, s: GameState): LoadOption[] {
  const out: LoadOption[] = [];
  const ids = new Set<string>(); if (s.equipped.weapon) ids.add(s.equipped.weapon);
  for (const id of Object.keys(s.inventory)) if ((s.inventory[id] ?? 0) > 0 && slotsFor(id).includes("weapon")) ids.add(id);
  for (const id of ids) { const d = weaponSet(cfg, { ...s, equipped: { weapon: id } } as GameState); out.push({ kind: "melee", id, label: d.name, note: _t`yakın dövüş · vuruş ${+d.dmg.toFixed(1)}${s.equipped.weapon === id ? " · elinde" : ""}` }); }
  // çift elli: iki tek elli silahın varsa (aynı bıçaktan iki tane de olur) ikisini birden tutarsın
  const one = [...new Set([...ids, ...(s.equipped.offhand ? [s.equipped.offhand] : [])])].filter(id => gearOf(id).hands === 1 && slotsFor(id).includes("offhand") && !gearOf(id).shield && ((s.inventory[id] ?? 0) > 0 || s.equipped.weapon === id || s.equipped.offhand === id))
    .sort((a, b) => weaponSet(cfg, { ...s, equipped: { weapon: b } } as GameState).dmg - weaponSet(cfg, { ...s, equipped: { weapon: a } } as GameState).dmg);
  if (one.length) { const a = one[0]; const b = one.length > 1 ? one[1] : (s.inventory[a] ?? 0) >= 2 ? a : undefined;
    if (b) { const d = weaponSet(cfg, { ...s, equipped: { weapon: a, offhand: b } } as GameState); out.push({ kind: "melee", id: a, off: b, label: d.name, note: _t`çift elli · vuruş ${+d.dmg.toFixed(1)} · biraz daha yavaş` }); } }
  if (hasBowItem(s)) { const ok = Math.min(12, s.inventory.ok ?? 0); out.push({ kind: "bow", label: _t("Yay"), note: ok ? _t`uzaktan · ${ok} ok` : _t("okun yok; kutulardan ok bulursan atarsın") }); }
  if (s.pet) out.push({ kind: "dog", label: s.pet.name, note: _t("arada koşup düşmanla dövüşür") });
  for (const tp of trapsOwned(s)) out.push({ kind: "trap", id: tp.id, label: _t`Tuzak: ${STRUCTURES.find(d => d.id === tp.id)?.name ?? tp.id.replace(/_/g, " ")}`, note: _t`${Math.min(3, tp.n)} tane taşırsın; tetiklenince dolana kadar bekler` });
  for (const o of spellOptions(cfg, { ...s, mana: 999 } as GameState)) if (o.ok && scavSpellInfo(cfg, o.spell.id)) out.push({ kind: "spell", id: o.spell.id, label: o.spell.name, note: _t("büyü; her kullanımdan sonra dolması gerekir") });
  return out;
}
/** Seçilen iyileştirmelerden envanterde olan ve en çok MAX_HEALS tanesini yanına alır. */
export function carryOf(s: GameState, heals: Record<string, number>): Record<string, number> {
  let left = MAX_HEALS; const out: Record<string, number> = {};
  for (const id of HEAL_IDS) { const k = Math.min(left, Math.max(0, heals[id] ?? 0), s.inventory[id] ?? 0); if (k > 0) { out[id] = k; left -= k; } }
  return out;
}
export function defaultLoadout(cfg: Config, s: GameState): Loadout {
  const o = loadoutOptions(cfg, s); const w = o.find(x => x.kind === "melee" && !x.off && x.id === s.equipped.weapon) ?? o.find(x => x.kind === "melee" && !x.off);
  const base: Loadout = w ? { kind: "melee", id: w.id } : { kind: "yumruk" };
  { let left = MAX_HEALS; const heals: Record<string, number> = {}; for (const id of HEAL_IDS) { const k = Math.min(left, s.inventory[id] ?? 0); if (k > 0) { heals[id] = k; left -= k; } } base.heals = heals; }   // evdeki iyileştirmelerden en çok 3 tanesi gelir
  if (o.some(x => x.kind === "bow") && (s.inventory.ok ?? 0) > 0) base.bow = true;   // okun varsa yay da gelir
  return base;
}

/* ---------- durum ---------- */
export interface Stage { kind: "empty" | "item" | "money" | "weapon" | "key" | "unique"; spell?: string; key?: number; item?: string; n?: number; money?: number; weapon?: string; time: number }
export interface Spot { fuse?: number; trapped?: boolean; seen?: boolean; vault?: boolean; id: number; x: number; floor: number; name: string; stages: Stage[]; stage: number; prog: number; done: boolean }
export interface SFoe { alfa?: boolean; fear?: number; flankT?: number; over?: boolean; flankX?: number; slipT?: number; q?: number; pat?: BossPat; bossCd?: number; lastMove?: BossMove; windT?: number; strikeT?: number; kind?: FoeKind; lungeW?: number; lungeT?: number; boss?: boolean; wind?: number; wet?: number; idle?: boolean; id: number; def: string; x: number; floor: number; hp: number; max: number; speed: number; dmg: number; cd: number; human: boolean; climbT: number; toFloor: number; hitT: number; root: number; slow: number; burn: number }
export type SFx =
  | { k: "loot"; text: string; x: number; floor: number } | { k: "full"; x: number; floor: number } | { k: "hit"; x: number; floor: number; dmg: number; crit: boolean }
  | { k: "hurt"; dmg: number } | { k: "raid"; n: number; last: boolean } | { k: "alarm"; human: boolean } | { k: "shot"; from: number; to: number; floor: number; toFloor?: number } | { k: "die"; x: number; floor: number }
  | { k: "spot"; x: number; floor: number } | { k: "trap"; x: number; floor: number } | { k: "dodge"; x: number; floor: number } | { k: "key"; x: number; floor: number } | { k: "unlock"; x: number; floor: number } | { k: "locked"; x: number; floor: number } | { k: "door"; x: number; floor: number; open?: boolean } | { k: "combo"; tag: string; x: number; floor: number } | { k: "dash"; x: number; floor: number } | { k: "doorhit"; x: number; floor: number; dmg: number } | { k: "doorbreak"; x: number; floor: number } | { k: "fortify"; x: number; floor: number; level: number } | { k: "cast"; kind: SpellKind; x: number; floor: number } | { k: "spell"; kind: SpellKind; x: number; floor: number; r: number; bolt?: BoltStyle | null; sid?: string } | { k: "weapon"; name: string; x: number; floor: number } | { k: "bite"; x: number; floor: number } | { k: "clean"; label: string; money: number; x: number; floor: number } | { k: "lunge"; x: number; floor: number } | { k: "bosswarn"; move: BossMove; x: number; floor: number } | { k: "slam"; x: number; floor: number; r: number }
  | { k: "bag"; x: number; floor: number; etki: "don" | "tutus" | "kurur" | "yut"; metin: string }
  | { k: "cekis"; yol: Dugum[]; yon: "ice" | "disari" }   // bağlı büyünün gücü zincirden akar (ui/bag-ciz.ts cekisCiz)
  | { k: "yem"; x: number; floor: number } | { k: "obj"; what: "dus" | "patla" | "dok" | "yan"; kind: ObjKind; x: number; floor: number; r: number } | { k: "flank"; x: number; floor: number } | { k: "pack"; x: number; floor: number };
/** Odalar arası kapı: sen geçince kapanır, gelenler kırmaya çalışır. Seviye 1–10: dayanıklılık 200–2000. */
export interface Door { floor: number; x: number; level: number; hp: number; state: "open" | "closed" | "broken" }
export const DOOR_BASE = 200, DOOR_MAX_LEVEL = 10;
export const doorMax = (d: Door) => d.level * DOOR_BASE;
/** Güçlendirmek: kapının önünde durup beklenir; seviye yükseldikçe uzar. */
export const fortifySeconds = (d: Door) => d.state === "broken" ? 2.5 : 2 + d.level * 0.35;
/** Yolda toplanan küçük ödüller: üzerinden geçince kendiliğinden alınır (bakır, ok, ip/demir parça). */
export interface Drop { id: number; x: number; floor: number; kind: "coin" | "ok" | "mat"; item?: string; n: number }
export interface Lock { floor: number; x: number; side: "R" | "L"; key: number; open: boolean }
export interface GItem { id: number; item: string; x: number; floor: number }
export interface Proj { id: number; kind: SpellKind; sid?: string; x: number; floor: number; dir: 1 | -1; left: number; base: number; r: number; bolt?: BoltStyle | null; bounced?: boolean; y?: number; slope?: number; conf?: boolean; room?: number; nb?: number; ek?: number }   // conf: ateş/buz topu odadan çıkmaz   // y: açılı atışta kat cinsinden yükseklik; slope: x birimi başına kat (yukarı +)   // bolt: şimşek büyüsü zincir mi yıldırım mı (engine/spellfx.ts)
export interface TrapSlot { id: string; state: "hand" | "placed" | "cool"; x: number; floor: number; t: number }
export interface Dog { x: number; floor: number; state: "yanda" | "av" | "don"; t: number; cd: number; moving: boolean; face: 1 | -1; lag: number }
export interface SpellSlot { id: string; kind: SpellKind; name: string; cd: number; max: number; mul: number; r: number; bolt?: BoltStyle | null; wall?: number; yet?: Yetenek[]; yv?: { sv: number; guc: number } }
export interface Scav {
  asagiX?: number; asagi?: boolean;                // aşağı inen merdivenin yeri (site.asagi); inildiyse asagi
  yuksek?: number;                                 // 10. Ahd: toprak yavrusunun kaya sütunu, kalan saniye (yakın dövüşçü ulaşamaz)
  yem?: number; yemKul?: number; baits?: { x: number; floor: number; t: number }[];   // yem: peynir (en çok 2); kurtlar yemi yerken oyalanır
  ag?: BagAg;                                      // çevre büyüsünün ısı bağları (engine/bag.ts)
  halkalar?: (YayilanHalka & { floor: number; dmg: number; kt: number })[];   // ateş halkası (ateş duvarı Sv5): iki yana açılan alev cephesi; y kullanılmaz
  durum?: GameState;                               // oyun durumu: bağın iz yazması için (kaydedilmez)
  zk?: number;                                     // eğri zorluk çarpanı (curve.ts zorlukOlcek)
  borcK?: boolean;                                 // denge borcu kademe 2+: baskına bir kurt daha
  temiz?: number;                                  // temiz savunulan baskın sayısı (borç öder)
  dashN: number; lungeGap?: number; raidIds: number[]; raidHp0: number; raidMin: number;   // atılma hakları; sıçrama aralığı; son baskının düşmanları ve baskın boyunca en düşük can
  objs: RoomObj[]; zones: Zone[]; zid: number; zoneBurn?: number; alfaCd?: number; sealT?: number; stash?: Record<string, number>;   // oda nesneleri (avize, fıçılar) ve yere dökülen şeritler
  carry?: Record<string, number>;   // yanında getirdiğin iyileştirmeler (kalan); tanımsızsa eski davranış: envanterin hepsi
  site: ScavSite; seed: number; rng: Rng; time: number; phase: "play" | "over"; result?: "exit" | "dead"; load: Loadout;
  w: number; edges: number[]; alerted: boolean; guardCount: number; killed: number[];   // genişlik; bekçiler fark etti mi; ilk bekçi kimlikleri; öldürülen bekçiler
  px: number; py: number; floor: number; face: 1 | -1; moving: boolean; climbing: boolean; input: { dx: number; dy: number }; hp: number; maxHp: number;
  spots: Spot[]; searchId: number; searchWait: number; foes: SFoe[]; nextId: number; wave: number; raidT: number; raidHold: number; spellQ: { t: number; dir: 1 | -1; floor: number; slope?: number; sp?: SpellSlot }[];
  bag: Record<string, number>; bagCap: number; bowName: string; dual: boolean; drops: Drop[]; picked: number[]; mats: Record<string, number>; matsStart: Record<string, number>; hitStop: number; slowT: number; dashT: number; dashCd: number; dashDir: 1 | -1; level: number; perks: string[]; learned: string[]; money: number; ammo: number; ammoStart: number; bow: boolean; dmg: number; melee: number; rate: number; atkCd: number; atkFx: number; weaponName: string;
  foundWeapons: string[]; weaponId: string; castT: number; foundT: number; armor: number; tr: ScavTraits; searched: number; shots: number; kills: number; found: number; fx: SFx[];
  kullan?: Record<string, number>; ground: GItem[]; gid: number; proj: Proj[]; locks: Lock[]; doors: Door[]; fort: { d: Door; prog: number } | null; keys: number[]; traps: TrapSlot[]; trapFx: Record<string, { dmg: number; slow: number; fire: boolean }>; dog?: Dog; dogBond: number; dogMul: number; spell?: SpellSlot; spell2?: SpellSlot;
}
/** Çantada aynı eşyalar üst üste durur: bir göze en çok STACK tane sığar. */
export const STACK = 5;
const bagCount = (n: Scav) => Object.values(n.bag).reduce((a, b) => a + b, 0);
/** Çantada dolu göz sayısı (yığınlar sayılır). */
export const bagUsed = (n: Scav) => Object.values(n.bag).reduce((a, c) => a + Math.ceil(c / STACK), 0);
/** Bu eşyadan bir tane daha sığar mı: yarım yığın ya da boş göz. */
export const canStore = (n: Scav, id: string) => (n.bag[id] ?? 0) % STACK !== 0 || bagUsed(n) < n.bagCap;
export const bagItemCount = bagCount;
/** Elde ne var: yay (bulunan ya da götürülen) ve yakın dövüş silahı birlikte yazılır. */
const silahAdi = (ad: string) => ad === "Yumruk" ? _t("Yumruk") : ad === "Yay" ? _t("Yay") : ad;
export const weaponLabel = (n: Scav) => [n.bow ? silahAdi(n.bowName || "Yay") : "", n.bow && n.weaponName === "Yumruk" ? "" : n.weaponName === "Yay" ? "" : silahAdi(n.weaponName)].filter(Boolean).join(" + ") || _t("Yumruk");
/** Bir katta şu an girilebilen aralık (kilitli oda kapalıyken dışarıda kalır). */
export function freeRange(n: { locks: Lock[]; w: number }, floor: number): [number, number] {
  let lo = 0, hi = n.w; const lk = n.locks.find(l => l.floor === floor && !l.open);
  if (lk) { if (lk.side === "R") hi = lk.x - 3; else lo = lk.x + 3; } return [lo, hi];
}
/** Çantadan bir tane yere at (yer açar; eşya orada durur). */
export function dropBag(n: Scav, id: string): boolean { if (!n.bag[id]) return false; n.bag[id]--; if (n.bag[id] <= 0) delete n.bag[id]; n.ground.push({ id: n.gid++, item: id, x: n.px, floor: n.floor }); return true; }
/** Yakındaki (±8) yerdeki eşyalar, en yakın önce. */
export const groundNear = (n: Scav): GItem[] => n.climbing ? [] : n.ground.filter(g => g.floor === n.floor && Math.abs(g.x - n.px) <= 8).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px));
export const nearGround = (n: Scav): GItem | undefined => groundNear(n)[0];
/** Yerdekini çantaya al (yer varsa); id verilmezse en yakını. */
/** Şu an yanında taşıdığın iyileştirme (çanta + getirdiğin). */
export const healsHeld = (n: Scav) => HEAL_IDS.reduce((a, id) => a + (n.bag[id] ?? 0) + (n.carry?.[id] ?? 0), 0);
export function pickGround(n: Scav, gid?: number): "ok" | "full" | "none" {
  const g = gid ? groundNear(n).find(q => q.id === gid) : nearGround(n); if (!g) return "none"; if (HEAL_IDS.includes(g.item) && healsHeld(n) >= MAX_HEALS) return "none"; if (!canStore(n, g.item)) return "full";
  n.ground = n.ground.filter(q => q !== g); n.bag[g.item] = (n.bag[g.item] ?? 0) + 1; return "ok";
}
export const zoneAt = (n: Scav, x: number, floor: number, kind?: Zone["kind"]) => n.zones.find(z => z.floor === floor && Math.abs(z.x - x) <= z.r && (!kind || z.kind === kind));
export const speedOf = (n: Scav) => 32 * n.tr.walk * (n.climbing ? 1 : zoneAt(n, n.px, n.floor, "camur") ? MUD_PLAYER : zoneAt(n, n.px, n.floor, "yag") ? OIL_PLAYER : 1) * (ruleOf(n) === "camur" && !n.perks.includes("camur") && n.floor === 0 && !n.climbing ? 0.8 : 1);
export const CLIMB_SPEED = 0.5;      // kat/sn
export const SPOT_STAGES = 3;
/** Çıkacak şey basitse hızlı, değerliyse yavaş aranır. */
function stageTime(e: LootEntry | null, money?: number): number {
  if (!e) return 0.9; if (e.weapon) return 4.6; if (e.money) return (money ?? 0) <= 3 ? 1.2 : 2.2;
  return e.w >= 4 ? 1.3 : e.w >= 3 ? 1.9 : e.w >= 2 ? 2.7 : 4.0;
}
function rollStage(site: ScavSite, rng: Rng): Stage {
  if (rng.chance(12)) return { kind: "empty", time: stageTime(null) };
  // kapı güçlendirmek için ip ve demir parça sık çıkar (çok odalı yapılarda)
  if (site.rooms > 1 && rng.chance(16)) return { kind: "item", item: rng.chance(60) ? "ip" : "demir_parca", n: 1, time: 1.4 };
  const total = site.loot.reduce((a, e) => a + e.w, 0); let q = rng.next() * total; let pick = site.loot[0];
  for (const e of site.loot) { q -= e.w; if (q <= 0) { pick = e; break; } }
  if (pick.weapon) return { kind: "weapon", weapon: FOUND_WEAPONS[rng.int(0, FOUND_WEAPONS.length - 1)].id, time: stageTime(pick) };
  if (pick.money) { const m = rng.int(pick.money[0], pick.money[1]); return { kind: "money", money: m, time: stageTime(pick, m) }; }
  return { kind: "item", item: pick.item, n: pick.n ? rng.int(pick.n[0], pick.n[1]) : 1, time: stageTime(pick) };
}
export const searchMul = (n: Scav) => n.tr.search * (ruleOf(n) === "duman" && !n.perks.includes("maske") ? 1.3 : 1);
export const stageSeconds = (n: Scav, sp: Spot) => sp.stages[sp.stage] ? sp.stages[sp.stage].time * searchMul(n) : 0;

export function createScav(cfg: Config, s: GameState, site0: ScavSite, seed: number, load: Loadout = defaultLoadout(cfg, s)): Scav {
  // derinleşme: her seviyede biraz daha çok bekçi, baskın ve güçlü düşman; yerleşim seviyeye göre yeniden dağılır
  const level = siteLevel(s, site0.id); const L = level - 1;
  const site: ScavSite = { ...(L ? { ...site0, guards: site0.guards + Math.min(4, Math.floor(L / 2)), raids: site0.raids + Math.min(3, Math.floor(L / 3)), raidSize: site0.raidSize + Math.floor(L / 2) } : site0) };
  /* denge borcu: kademe başına baskına +1 düşman (engine/borc.ts) */ if (borcKademe(borc(s))) site.raidSize += borcKademe(borc(s));
  const borcK = borcKurtVar(s); const zk = zorlukOlcek(s, site.tier) * zorluk(s).can;
  const mats0: Record<string, number> = {}; for (const id of ["ip", "demir_parca"]) { const k = Math.min(6, s.inventory[id] ?? 0); if (k > 0) mats0[id] = k; }
  const worn = new Set(Object.values(s.equipped).filter((x): x is string => !!x));
  const perks = ["cobanin_cizmesi:camur", "bekcibasi_kilici:islatir", "komurlesmis_yay:yay_sek", "sarnic_feneri:fener", "kul_maskesi:maske"].filter(x => worn.has(x.split(":")[0])).map(x => x.split(":")[1]);
  // yerleşim (odalar, sandıklar, bekçiler) kayda bağlı sabit tohumdan; savaş ve baskınlar her girişte başka
  const rng = new Rng(layoutSeed(s, site.id, level)); const run = new Rng(seed); const spots: Spot[] = []; let id = 1; const locks: Lock[] = [];
  const bossOn = SITE_RULES[site.id]?.id === "boss" || level % 5 === 0;   // bekçibaşı: kurallı harabede hep, her harabede 5. seviyede (mühürlü sandığı o bekler)
  const bossRoom = bossOn && site.rooms >= 3 ? site.rooms - 2 : undefined;   // patronun geniş salonu: girişin en uzağındaki ara oda
  const edges = roomEdges(site.rooms, layoutSeed(s, site.id, level), bossRoom); const W = edges[edges.length - 1]; const ladders = Array.from({ length: Math.max(0, site.floors - 1) }, (_, g) => ladderAt(W, g));
  if (site.vault) for (let f = 0; f < site.floors; f++) { const side = f % 2 === 0 ? "R" : "L"; locks.push({ floor: f, side, x: side === "R" ? edges[site.rooms - 1] : edges[1], key: f, open: false }); }
  const lockOf = (f: number) => locks.find(l => l.floor === f);
  const vaultSpan = (f: number): [number, number] => { const l = lockOf(f)!; return l.side === "R" ? [l.x + 18, W - 18] : [18, l.x - 18]; };
  const freeSpan = (f: number): [number, number] => { const l = lockOf(f); return !l ? [f === 0 ? 40 : 24, W - 24] : l.side === "R" ? [f === 0 ? 40 : 24, l.x - 20] : [l.x + 20, W - 24]; };
  const place = (f: number, span: [number, number], count: number, vault: boolean) => {
    const xs: number[] = [];
    for (let k = 0; k < count; k++) {
      let x = 0; for (let t = 0; t < 40; t++) { x = span[0] + rng.next() * (span[1] - span[0]); if (xs.every(q => Math.abs(q - x) > (vault ? 14 : 24)) && ladders.every(l => Math.abs(l - x) > 16)) break; }
      xs.push(x);
      const roll = () => { const a = rollStage(site, rng); if (!vault) return a; const b = rollStage(site, rng); return b.time > a.time ? b : a; };
      spots.push({ id: id++, x, floor: f, vault, name: site.names[rng.int(0, site.names.length - 1)], stages: Array.from({ length: SPOT_STAGES }, () => roll()), stage: 0, prog: 0, done: false });
    }
  };
  for (let f = 0; f < site.floors; f++) { place(f, freeSpan(f), site.spotsPerFloor, false); if (site.vault) place(f, vaultSpan(f), 3, true); }
  // her kilitli odanın anahtarı başka bir katta, normal bir kutunun içinde saklıdır
  if (site.vault) for (let f = 0; f < site.floors; f++) {
    const kf = (f + 1) % site.floors; const cands = spots.filter(q => q.floor === kf && !q.vault); const sp = cands[rng.int(0, cands.length - 1)]; sp.stages[rng.int(0, SPOT_STAGES - 1)] = { kind: "key", key: f, time: 3.2 };
  }
  const tr = scavTraits(cfg, s); const mh = maxHp(cfg, s); const lv = (a: string) => s.attrs[a]?.level ?? 0; const fist = 2 + lv("ust_govde") / 10;
  let melee = fist, weaponName = "Yumruk", bowName = "", bow = false, ammo = 0, dual = false; const traps: TrapSlot[] = []; let dog: Dog | undefined; let spell: SpellSlot | undefined; let spell2: SpellSlot | undefined;
  if (load.kind === "melee" && load.id) { const d = weaponSet(cfg, { ...s, equipped: { weapon: load.id, ...(load.off ? { offhand: load.off } : {}) } } as GameState); dual = !!load.off; melee = (d.dmg + lv("ust_govde") / 10) * tr.melee; weaponName = d.name; }
  if (load.kind === "bow" || load.bow) { bow = true; ammo = Math.min(tr.ammoCap, s.inventory.ok ?? 0); bowName = "Yay"; }
  if ((load.kind === "dog" || load.dog) && s.pet) dog = { x: EXIT_X + 10, floor: 0, state: "yanda", t: 12, cd: 0, moving: false, face: 1, lag: 0 };
  { const tid = load.kind === "trap" ? load.id : load.trap; if (tid) { const own = trapsOwned(s).find(x => x.id === tid); for (let i = 0; i < Math.min(3, own?.n ?? 0); i++) traps.push({ id: tid, state: "hand", x: 0, floor: 0, t: 0 }); } }
  // büyüler: en çok iki tane; her biri kendi bekleme süresiyle (eski tek büyü kind: "spell" aynen çalışır)
  { const want: { id: string; q?: number }[] = []; if (load.kind === "spell" && load.id) want.push({ id: load.id, q: load.q });
    (load.spells ?? []).forEach((id, i) => { if (!want.some(x => x.id === id)) want.push({ id, q: load.qs?.[i] }); });
    const opts = spellOptions(cfg, { ...s, mana: 999 } as GameState); const slots: SpellSlot[] = [];
    for (const w of want.slice(0, MAX_SPELLS)) { const o = opts.find(x => x.spell.id === w.id && x.ok); const info = scavSpellInfo(cfg, w.id);
      if (o && info) { const m = o.spell.mastery ? s.attrs[o.spell.mastery]?.level ?? 0 : 0; slots.push({ id: w.id, kind: info.kind, name: o.spell.name, cd: 4, max: 5 * Math.max(0.8, 1 - m / 300) * buyuDolma(s, w.id), r: info.r * (bounces(info.kind) && acikYetenek(s, w.id).includes("patlama") ? PATLAMA_R : 1) * alanKat(acikYetenek(s, w.id)), yet: acikYetenek(s, w.id), mul: info.mul * kaynakGuc(s) * (1 + m / 100) * buyuGuc(s, w.id) * (w.q === undefined ? 1 : 0.8 + 0.4 * w.q), bolt: boltStyle(cfg, w.id), ...(SPELL_FX[w.id]?.wall ? { wall: SPELL_FX[w.id].wall } : {}), ...(w.id === YAVRU_ID ? { yv: { sv: yavruSeviye(s), guc: yavruGuc(s) } } : {}) }); } }
    spell = slots[0]; spell2 = slots[1]; }
  // içeride uyuyan bekçiler: yaklaşınca uyanır (kilitli odada daha güçlüler); girişin hemen yanında olmaz
  const guards: SFoe[] = []; let gid2 = 1; const kr = new Rng(layoutSeed(s, site.id, level) ^ 0x7f4a7c15);
  for (let k = 0; k < site.guards; k++) {
    const f = site.floors === 1 ? 0 : (k < site.floors ? k : rng.int(0, site.floors - 1));
    const vault = site.vault && k >= site.floors && rng.chance(35);
    const [lo, hi] = vault ? vaultSpan(f) : freeSpan(f);
    let x = lo + rng.next() * (hi - lo); if (f === 0 && !vault && x < 130) x = Math.min(hi, 130 + rng.next() * Math.max(10, hi - 130));
    const def = site.foes[rng.int(0, site.foes.length - 1)]; const d = ENEMIES[def]; const sc = (1 + f * 0.12 + (vault ? 0.2 : 0) + (site.tier - 1) * 0.08 + L * 0.12) * zk;
    guards.push(withKind({ idle: true, id: gid2++, def, x, floor: f, hp: d.hp * sc * 1.35, max: d.hp * sc * 1.35, speed: 9 + (d.move ?? 4) * 1.5 + rng.next() * 2.5, dmg: (d.damage[0] + d.damage[1]) / 2 * sc * 0.7, cd: 1.2, human: d.species === "insan", climbT: 0, toFloor: f, hitT: 0, root: 0, slow: 0, burn: 0 } as SFoe, rollKind(def, kr.next(), level)));
  }
  // kuralı olan harabeler: bekçibaşı (üst kat, çok can) ve tuzaklı kutular (ayrı tohum: yerleşim değişmez)
  const rid = SITE_RULES[site.id]?.id;
  if (bossOn) {
    const bf = site.floors - 1; const [, hi] = freeSpan(bf); const def = [...site.foes].sort((a, b) => ENEMIES[b].hp - ENEMIES[a].hp)[0]; const d = ENEMIES[def];
    const sc = (1 + bf * 0.12 + (site.tier - 1) * 0.08) * zk;
    const bhp = Math.max(d.hp * sc * 1.35 * 3.2, Math.max(0, ...guards.map(g => g.max)) * 1.5);   // bekçibaşı en güçlü bekçiden en az 1,5 kat canlı
    guards.push({ boss: true, idle: true, id: gid2++, def, x: bossRoom !== undefined ? Math.min(hi, (edges[bossRoom] + edges[bossRoom + 1]) / 2) : hi - 26, floor: bf, hp: bhp, max: bhp, speed: 11 + (d.move ?? 4) * 1.2, dmg: (d.damage[0] + d.damage[1]) / 2 * sc * 0.7 * 1.5, cd: 1.2, human: d.species === "insan", climbT: 0, toFloor: bf, hitT: 0, root: 0, slow: 0, burn: 0 });
  }
  // para ödülleri seviyeyle büyür
  for (const sp of spots) for (const st of sp.stages) if (st.kind === "money" && st.money) st.money = Math.max(1, Math.round(st.money * LOOT_MONEY * (1 + LEVEL_MONEY * L)));
  // 5. seviyenin katları: mühürlü sandık (üç aşama; sonuncusu eşsiz ödül)
  const rw = rewardFor(site.id, level, site.tier);
  if (rw) {
    const bf = site.floors - 1; const [flo2, fhi2] = freeSpan(bf); const x = bossRoom !== undefined ? Math.max(flo2 + 6, Math.min(fhi2 - 6, edges[bossRoom + 1] - 14)) : site.vault ? (vaultSpan(bf)[0] + vaultSpan(bf)[1]) / 2 : W - 40; const k = level / 5;   // sandık bekçibaşının salonunda durur
    const last: Stage = rw.item ? { kind: "unique", item: rw.item, time: 4.5 } : rw.scroll ? { kind: "unique", spell: rw.scroll, time: 4.5 } : rw.mat ? { kind: "item", item: rw.mat, n: rw.n ?? 3, time: 4 } : { kind: "money", money: rw.money ?? 10, time: 4 };
    spots.push({ id: CHEST_ID, x, floor: bf, vault: true, name: _t("Mühürlü sandık"), stages: [{ kind: "item", item: "demir_parca", n: 2 + k, time: 2.5 }, { kind: "item", item: "yara_merhemi", n: 2, time: 2.5 }, last], stage: 0, prog: 0, done: false });
  }
  if (rid === "tuzak") { const tr = new Rng(layoutSeed(s, site.id, level) ^ 0x5bd1e995); for (const sp of spots) if (!sp.vault && tr.chance(30)) sp.trapped = true; }
  // yolda küçük ödüller (ayrı tohum: yerleşim değişmez): katta 2 tane; üzerinden geçince alınır
  const dr = new Rng(layoutSeed(s, site.id, level) ^ 0x2545f491); const drops: Drop[] = []; let did = 8000;
  for (let f = 0; f < site.floors; f++) for (let k = 0; k < 2; k++) {
    const [lo, hi] = freeSpan(f); let x = lo + dr.next() * (hi - lo);
    for (let t = 0; t < 30 && (spots.some(q => q.floor === f && Math.abs(q.x - x) < 12) || ladders.some(l => Math.abs(l - x) < 10)); t++) x = lo + dr.next() * (hi - lo);
    const roll = dr.next(); const kind: Drop["kind"] = roll < 0.4 ? "coin" : roll < 0.65 ? "ok" : "mat";
    drops.push({ id: did++, x, floor: f, kind, ...(kind === "mat" ? { item: dr.chance(60) ? "ip" : "demir_parca" } : kind === "ok" ? { item: "ok" } : {}), n: kind === "coin" ? Math.max(1, Math.round((2 + site.tier) * LOOT_MONEY * (1 + LEVEL_MONEY * L))) : kind === "ok" ? 2 : 1 });
  }
  // oda nesneleri (ayrı tohum: yerleşim değişmez): avize, barut, yağ, çamur, su
  const objs = placeObjects({ rooms: site.rooms, edges, floors: site.floors, tier: site.tier + borcKademe(borc(s)), free: freeSpan, rng: new Rng(layoutSeed(s, site.id, level) ^ 0x7f4a7c15), avoid: (f, x) => spots.some(q => q.floor === f && Math.abs(q.x - x) < 12) || ladders.some(l => Math.abs(l - x) < 12) || edges.some(e => Math.abs(e - x) < 10) || (f === 0 && x < 30) || drops.some(d => d.floor === f && Math.abs(d.x - x) < 6) });
  // kayıtlı durum: boşaltılan sandık boş, açılan kapı açık, öldürülen bekçi yok, yerde bırakılanlar yerde
  const sv = harabeSave(s, site.id);
  for (const sp of spots) { const st = sv.stages[sp.id] ?? 0; sp.stage = Math.min(SPOT_STAGES, st); sp.done = st >= SPOT_STAGES; }
  for (const l of locks) if (sv.opened.includes(l.floor)) l.open = true;
  const doors: Door[] = [];
  for (let f = 0; f < site.floors; f++) for (let k = 1; k < site.rooms; k++) {
    const x = edges[k]; if (locks.some(l => l.floor === f && l.x === x)) continue;   // kilitli oda kapısı zaten kapı
    const level = Math.max(1, Math.min(DOOR_MAX_LEVEL, sv.doors?.[`${f}:${x}`] ?? 1)); doors.push({ floor: f, x, level, hp: level * DOOR_BASE, state: "open" });
  }
  const alive = guards.filter(g => !sv.killed.includes(g.id));
  const dropsLeft = drops.filter(d => !(sv.picked ?? []).includes(d.id));
  const ground: GItem[] = sv.ground.map((g, i) => ({ id: i + 1, ...g }));
  return {
    asagiX: site.asagi ? freeSpan(0)[1] - 8 : undefined,
    site, seed, rng: run, w: W, edges, alerted: false, drops: dropsLeft, picked: [], mats: { ...mats0 }, matsStart: { ...mats0 }, hitStop: 0, slowT: 0, dashT: 0, dashCd: 0, dashDir: 1, level, perks, learned: [], guardCount: site.guards + (bossOn ? 1 : 0), killed: [...sv.killed], time: 0, phase: "play", load, px: EXIT_X + 6, py: 0, floor: 0, face: 1, moving: false, climbing: false, input: { dx: 0, dy: 0 }, hp: Math.max(1, Math.round((s.hp || mh) * 1.4 * tr.hp)), maxHp: Math.round(mh * 1.4 * tr.hp),
    spots, searchId: 0, searchWait: 0, foes: alive, borcK, zk, ag: yeniAg(), durum: s, yem: Math.min(YEM_EN_COK, s.inventory.peynir ?? 0), yemKul: 0, baits: [], nextId: gid2, wave: 0, raidT: tr.firstRaid, raidHold: 0, spellQ: [], bag: {}, bagCap: tr.bagCap, money: 0, ammo, ammoStart: ammo, bow, dmg: (6 + lv("okculuk") / 4 + lv("ust_govde") / 10) * gucCarpan(cfg, s), melee: melee * gucCarpan(cfg, s), rate: 0.9 + lv("refleks") / 80,
    atkCd: 0, atkFx: 0, weaponName, dual, bowName, foundWeapons: [], weaponId: "", castT: 0, foundT: 0, armor: totalArmor(s), tr, searched: 0, shots: 0, kills: 0, found: 0, fx: [],
    carry: load.heals ? carryOf(s, load.heals) : undefined, objs, zones: [], zid: 1, dashN: DASH_MAX, raidIds: [], raidHp0: 0, raidMin: 0,
    ground, gid: ground.length + 1, proj: [], locks, doors, fort: null, keys: [...sv.keys], traps, trapFx: Object.fromEntries(trapsOwned(s).map(x => [x.id, trapEffect(s, x.id)])), dog, dogBond: s.pet?.bond ?? 0, dogMul: petMul(s), spell, spell2,
  };
}

/* ---------- komutlar ---------- */
export function setInput(n: Scav, dx: number, dy: number) { n.input = { dx: Math.max(-1, Math.min(1, dx)), dy: Math.max(-1, Math.min(1, dy)) }; }
export const atExit = (n: Scav) => !n.climbing && n.floor === 0 && n.px <= EXIT_X + 3;
export function leave(n: Scav): boolean { if (!atExit(n) || n.phase === "over") return false; n.phase = "over"; n.result = "exit"; return true; }
/** Aşağı inen merdivenin başında mı (Derin harabe). */
export const atStairs = (n: Scav) => n.asagiX !== undefined && !n.climbing && n.floor === 0 && Math.abs(n.px - n.asagiX) <= 5;
/** Merdivenden aşağı in: harabe çıkış gibi biter (bulunanlar alınır), sonuçta asagi işaretli. */
export function descend(n: Scav): boolean { if (!atStairs(n) || n.phase === "over") return false; n.phase = "over"; n.result = "exit"; n.asagi = true; return true; }
/** Yakındaki (±8 birim) bitmemiş arama noktası. */
/** Mühürlü sandık: bekçibaşı ayaktayken açılmaz. */
export const sealed = (n: Scav, q: Spot) => q.id === CHEST_ID && n.foes.some(f => f.boss);
/** Tuzaklı kutu fark edilip bırakılırsa tuzak kısa süre sonra kendiliğinden patlar: uzaktaysan hasar yok, geri dönünce kutu güvenlidir. */
export const TRAP_FUSE = 1.2, TRAP_R = 7;
export function nearSpot(n: Scav): Spot | undefined {
  if (n.climbing) return undefined;
  return n.spots.filter(q => !q.done && q.fuse === undefined && !sealed(n, q) && q.floor === n.floor && Math.abs(q.x - n.px) <= 8).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px))[0];
}
/** Yakındaki (±7) kapı. */
export const doorNear = (n: Scav): Door | undefined => n.climbing ? undefined : n.doors.filter(d => d.floor === n.floor && Math.abs(d.x - n.px) <= 7).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px))[0];
/** Kapıyı kendin aç ya da kapat (kırık değilse): açık kapıdan kurtlar içeri akar; tuzağa, barutun önüne çekmek ya da kapatıp nefes almak için. */
export function toggleDoor(n: Scav): "acildi" | "kapandi" | "none" {
  const d = doorNear(n); if (!d || d.state === "broken" || n.phase !== "play") return "none";
  d.state = d.state === "open" ? "closed" : "open"; n.fort = null; n.fx.push({ k: "door", x: d.x, floor: d.floor, open: d.state === "open" }); return d.state === "open" ? "acildi" : "kapandi";
}
export const canFortify = (d: Door) => d.state === "broken" || d.level < DOOR_MAX_LEVEL;
/** Güçlendirmenin bedeli çantandaki (bu girişte bulduğun) malzemeden gider: ilk dört seviye ip, sonrası demir parça; onarım bir ip. */
export const fortifyCost = (d: Door): { item: string; n: number } => d.state === "broken" ? { item: "ip", n: 1 } : { item: d.level < 5 ? "ip" : "demir_parca", n: 1 };
/** Kapı malzemesi: önce evden getirdiğin (en çok 6'şar), sonra çantada bulduğun. */
export const matCount = (n: Scav, id: string) => (n.mats[id] ?? 0) + (n.bag[id] ?? 0);
export const canAffordFortify = (n: Scav, d: Door) => matCount(n, fortifyCost(d).item) >= fortifyCost(d).n;
function spend(n: Scav, item: string, k: number) {
  const fromMats = Math.min(k, n.mats[item] ?? 0); if (fromMats) n.mats[item] -= fromMats; k -= fromMats;
  if (k > 0) { n.bag[item] = (n.bag[item] ?? 0) - k; if (n.bag[item] <= 0) delete n.bag[item]; }
}
/** Kapının önünde dururken güçlendirmeye ya da onarmaya başla. */
export function beginFortify(n: Scav): "ok" | "max" | "none" | "cost" {
  const d = doorNear(n); if (!d || n.phase !== "play") return "none"; if (!canFortify(d)) return "max"; if (!canAffordFortify(n, d)) return "cost";
  n.fort = { d, prog: 0 }; n.searchId = 0; return "ok";
}
/** Bir katta, x'in iki yanındaki kapalı kapıların sınırı (düşman geçemez). */
function walls(n: Scav, floor: number, x: number) {
  let lo = -Infinity, hi = Infinity; let dl: Door | undefined, dr: Door | undefined;
  for (const d of n.doors) { if (d.floor !== floor || d.state !== "closed") continue; if (d.x <= x) { if (d.x + 3 > lo) { lo = d.x + 3; dl = d; } } else if (d.x - 3 < hi) { hi = d.x - 3; dr = d; } }
  return { lo, hi, dl, dr };
}
function hitDoor(n: Scav, d: Door, dmg: number) {
  d.hp -= dmg; n.fx.push({ k: "doorhit", x: d.x, floor: d.floor, dmg: Math.round(dmg) });
  if (d.hp <= 0) { d.hp = 0; d.state = "broken"; n.fx.push({ k: "doorbreak", x: d.x, floor: d.floor }); }
}
/** Düşmanı hedefe doğru yürüt; kapalı kapıya çarparsa kapıyı döver. Gerçek yürüme mesafesi döner. */
/** Patronun saldırısı oyuncuya değerse: atılırken vurulmazsın, zırh hasarı azaltır. */
function bossHitPlayer(n: Scav, f: SFoe, mul: number) {
  if (n.dashT > 0) { n.fx.push({ k: "dodge", x: n.px, floor: n.floor }); return; }
  const dm = f.dmg * mul * zorluk(n.durum).hasar * Math.max(0.35, 1 - n.armor / 40); n.hp -= dm; n.fx.push({ k: "hurt", dmg: Math.round(dm) });
}
/** Patron kalıbı: hazırlık (uyarı) → icra → sersemleme. true dönerse bu karede başka bir şey yapmaz. */
function bossAct(n: Scav, f: SFoe, dt: number, d: number): boolean {
  const ph = bossPhase(f.hp / f.max); let p = f.pat;
  if (!p) {
    f.bossCd = (f.bossCd ?? BOSS.rest * 0.6) - dt;
    if (f.bossCd > 0 || Math.abs(d) > 60) return false;      // uzaktaysa ve beklemedeyse normal yürüyüş
    const move = chooseMove(Math.abs(d), f.lastMove, ph); const tele = BOSS[move].tele * bossTempo(ph);
    p = f.pat = { move, phase: "hazir", t: tele, total: tele, dir: d >= 0 ? 1 : -1, hit: false }; f.lastMove = move; f.wind = tele; f.windT = tele;
    n.fx.push({ k: "bosswarn", move, x: f.x, floor: f.floor });
  }
  if (p.phase === "hazir") {
    p.t -= dt; f.wind = Math.max(0, p.t);
    if (p.t > 0) return true;
    p.phase = "icra"; p.hit = false; f.wind = 0; f.strikeT = STRIKE_TIME + RECOVER_TIME; p.t = p.move === "atilis" ? BOSS.atilis.dur : BOSS.vurus.icra; return true;
  }
  if (p.phase === "icra") {
    if (p.move === "atilis") {
      const x0 = f.x; moveFoe(n, f, f.x + p.dir * 1000, BOSS.atilis.speed * dt, dt, freeRange(n, f.floor)); p.t -= dt;
      if (!p.hit && n.floor === f.floor && !n.climbing && inLane(x0, p.dir, n.px) && Math.abs(n.px - f.x) <= 6) { p.hit = true; bossHitPlayer(n, f, BOSS.atilis.dmg); }
      const blocked = Math.abs(f.x - x0) < BOSS.atilis.speed * dt * 0.25;   // duvar ya da kapı
      if (p.t <= 0 || blocked) { p.phase = "sersem"; p.t = BOSS.atilis.stun * bossTempo(ph); }
    } else {
      if (!p.hit) { p.hit = true; n.fx.push({ k: "slam", x: f.x, floor: f.floor, r: BOSS.vurus.r }); if (n.floor === f.floor && !n.climbing && Math.abs(n.px - f.x) <= BOSS.vurus.r && wallBetween(n, f.floor, f.x, n.px) === undefined) bossHitPlayer(n, f, BOSS.vurus.dmg); }
      p.t -= dt; if (p.t <= 0) { p.phase = "sersem"; p.t = BOSS.vurus.stun * bossTempo(ph); }
    }
    return true;
  }
  p.t -= dt;                                                  // sersemleme: açık hedef
  if (p.t <= 0) { f.pat = undefined; f.bossCd = BOSS.rest * bossTempo(ph); }
  return true;
}
/** Düşmanlar üst üste binmesin: her katta, oyuncunun her yanında en yakın olan yerinde kalır, ötekiler arkasında FOE_SEP aralıkla sıraya girer
 * (duvar ya da kapı yoksa). Sıçrayan yırtıcı ve patron hariç. */
function separateFoes(n: Scav) {
  for (const f of n.foes) f.q = 0;   // sıra numarası: 0 en önde; çizim arkadakileri biraz yukarı kaydırır (derinlik)
  const byFloor = new Map<number, SFoe[]>();
  for (const f of n.foes) { if (f.climbT > 0 || f.idle || f.boss || (f.lungeT ?? 0) > 0 || (f.lungeW ?? 0) > 0) continue; const a = byFloor.get(f.floor); if (a) a.push(f); else byFloor.set(f.floor, [f]); }
  for (const [fl, arr] of byFloor) for (const side of [-1, 1] as const) {
    const grp = arr.filter(f => (side < 0 ? f.x < n.px : f.x >= n.px)).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px));
    let last = -Infinity;
    let rank = 0;
    for (const f of grp) {
      f.q = Math.min(MAX_ABREAST, rank++); const d = Math.abs(f.x - n.px);
      const want = last === -Infinity ? d : Math.max(d, last + (rank - 1 <= MAX_ABREAST - 1 ? FRONT_SEP : WAIT_SEP));
      if (want > d) { const nx = n.px + side * want; const w = walls(n, fl, f.x); if (nx >= w.lo && nx <= w.hi) f.x = nx; }
      last = Math.abs(f.x - n.px);
      // kapı: oyuncu ile arasındaki kapalı kapıya, ilk MAX_ABREAST düşman (erişimi içindeyse) vurur
      if (fl === n.floor && f.q < MAX_ABREAST && f.cd <= 0) {
        const w = walls(n, fl, f.x); const door = n.px > f.x ? w.dr : w.dl;
        if (door && (door.x - f.x) * (n.px - f.x) > 0 && Math.abs(door.x - f.x) < Math.abs(n.px - f.x) && Math.abs(f.x - door.x) <= 3.6 + FRONT_SEP * f.q + 0.4) { f.cd = 1.5; hitDoor(n, door, f.dmg * 1.2); }
      }
    }
  }
}
function moveFoe(n: Scav, f: SFoe, target: number, step: number, dt: number, free: [number, number]) {
  const w = walls(n, f.floor, f.x); const lo = Math.max(free[0], w.lo), hi = Math.min(free[1], w.hi);
  const want = f.x + Math.sign(target - f.x) * Math.min(Math.abs(target - f.x), step);
  f.x = Math.max(lo, Math.min(hi, want));
  const door = want > f.x + 0.01 ? w.dr : want < f.x - 0.01 ? w.dl : undefined;
  if (door && Math.abs(f.x - door.x) <= 3.6 && f.cd <= 0) { f.cd = 1.5; hitDoor(n, door, f.dmg * 1.2); }
}
export function beginSearch(n: Scav): boolean { const sp = nearSpot(n); if (!sp || n.phase !== "play") return false; n.searchId = sp.id; n.searchWait = 0; n.fort = null; return true; }
export function placeTrap(n: Scav): boolean {
  const tr = n.traps.find(q => q.state === "hand"); if (!tr || n.phase !== "play" || n.climbing) return false;
  tr.state = "placed"; tr.x = n.px; tr.floor = n.floor; return true;
}
export const trapsInHand = (n: Scav) => n.traps.filter(q => q.state === "hand").length;
export const TRAP_RECHARGE = 25;
/** Nişan: dx yön, dy dikey (merdiven açıklığında bir üst/alt kata). Dönen: hedef kat ve yön. */
export function aimTarget(n: Scav, aim?: { dx: number; dy: number }): { floor: number; dir: 1 | -1 } {
  const lowF = n.climbing ? Math.floor(n.py) : n.floor; const highF = n.climbing ? Math.ceil(n.py) : n.floor;
  let floor = n.floor;
  if (aim && Math.abs(aim.dy) > 0.5) {
    const up = aim.dy < 0; const gap = up ? (n.climbing ? lowF : n.floor) : (n.climbing ? lowF : n.floor - 1);
    if (gap >= 0 && gap < n.site.floors - 1 && (n.climbing || Math.abs(n.px - ladderAt(n.w, gap)) <= 9)) floor = up ? (n.climbing ? highF : n.floor + 1) : (n.climbing ? lowF : n.floor - 1);
  } else if (n.climbing) floor = Math.round(n.py);
  let dir: 1 | -1 = n.face;
  if (aim && Math.abs(aim.dx) > 0.25) dir = aim.dx > 0 ? 1 : -1;
  else { const near = n.foes.filter(f => f.floor === floor && f.climbT <= 0 && Math.abs(f.x - n.px) <= 140).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px))[0]; if (near) dir = near.x > n.px ? 1 : -1; }
  return { floor, dir };
}
/** Açılı atış: yatay ve dikey birlikte çekilince top (ya da ok) o açıyla yükselir/alçalır ve üst/alt kattaki düşmana ulaşır.
 * Eğim, x birimi başına kat cinsindendir; 45° çizgi bir kat çıkmak için FLOOR_X birim yatay gider. Yalnız dikey çekmek eskisi gibi
 * merdiven açıklığında bir üst/alt kata atar; yalnız yatay çekmek düz gider. */
export const FLOOR_X = 55;
/** Nişan: bu kadar küçük sürükleme otomatik nişandır; ±0,1 rad içi düz sayılır; en dik açı 1,25 rad (~72°). */
export const AIM_MIN = 0.15, AIM_FLAT = 0.1, AIM_MAX = 1.25;
export function aimShot(n: Scav, aim?: { dx: number; dy: number }): { floor: number; dir: 1 | -1; slope: number } {
  const base = aimTarget(n, aim);
  if (!aim || n.climbing || base.floor !== n.floor) return { ...base, slope: 0 };   // merdiven açıklığında alt/üst kata nişan eskisi gibi
  if (Math.hypot(aim.dx, aim.dy) < AIM_MIN) return { ...base, slope: 0 };
  // sürükleme açısı sürekli: yatay çekince düz, çapraz çekince o açıyla, yalnız dikey çekince bakılan yönde dik açıyla gider
  const dir: 1 | -1 = Math.abs(aim.dx) > AIM_MIN * 0.6 ? (aim.dx > 0 ? 1 : -1) : base.dir;
  const ang = Math.max(-AIM_MAX, Math.min(AIM_MAX, Math.atan2(-aim.dy, Math.max(Math.abs(aim.dx), 0.001))));   // yukarı çekmek (dy<0) yükseltir
  return { floor: n.floor, dir, slope: Math.abs(ang) < AIM_FLAT ? 0 : Math.tan(ang) / FLOOR_X };
}
/** Büyü: nişan aldığın yöne (açılı, ya da merdiven açıklığında alt/üst kata) bir top fırlatır; çarpınca patlar. */
/** Yem: bulunduğun yere peynir bırakırsın; yakındaki kurtlar yemeğe gidip YEM_SURE saniye oyalanır (boss ve insanlar ilgilenmez). */
export const YEM_EN_COK = 2, YEM_SURE = 5, YEM_MENZIL = 70;
export function dropBait(n: Scav): boolean {
  if (n.phase !== "play" || n.climbing || (n.yem ?? 0) <= 0) return false;
  n.yem!--; n.yemKul = (n.yemKul ?? 0) + 1; (n.baits ??= []).push({ x: n.px, floor: n.floor, t: YEM_SURE }); n.fx.push({ k: "yem", x: n.px, floor: n.floor }); return true;
}
export function castSpell(n: Scav, aim?: { dx: number; dy: number }, which: 1 | 2 = 1): boolean {
  const sp = which === 2 ? n.spell2 : n.spell; if (!sp || sp.cd > 0 || n.phase !== "play") return false;
  const { floor, dir, slope } = aimShot(n, aim); n.face = dir; n.searchId = 0; n.searchWait = 1.2;
  buyuSay(n.kullan ??= {}, sp.id); sp.cd = sp.max * n.tr.spellCd; n.castT = 0.6;
  // çevre: bağ kurulmuşsa büyü iki kat vurur, bedeli zincirin ucu öder (engine/bag.ts)
  scavBagDenetle(n); if (cevredenMi(n.ag, sp.kind)) { scavBedel(n, sp.kind, n.dmg * sp.mul * spellMul(n)); return castWith(n, { ...sp, mul: sp.mul * CEVRE_GUC }, dir, floor, slope); }
  return castWith(n, sp, dir, floor, slope);
}
function castWith(n: Scav, sp: SpellSlot, dir: 1 | -1, floor: number, slope: number): boolean {
  if (sp.yv) {   // 10. Ahd: gelen her yavru kendi türünde bir atış salar, art arda (engine/onuncu.ts)
    const plan = yavruPlan(sp.yv.sv, Math.floor(n.time * 997) + n.gid); const g = sp.yv.guc;
    plan.parcalar.forEach((pc, i) => n.spellQ.push({ t: i * 0.28, dir, floor, slope, sp: { ...sp, kind: pc.kind, mul: sp.mul * pc.mul * g, yv: undefined } }));
    n.fx.push({ k: "combo", tag: plan.ad, x: n.px, floor });
    if (plan.yuksel) { n.yuksek = YUKSEL.sn; n.fx.push({ k: "combo", tag: _t("Kaya sütunu!"), x: n.px, floor }); }
    n.fx.push({ k: "cast", kind: plan.parcalar[0].kind, x: n.px, floor }); return true;
  }
  // odaklı biri büyüyü üst üste 2-3 kez salar
  for (let i = 0; i < n.tr.spellShots; i++) n.spellQ.push({ t: i * 0.32, dir, floor, slope, sp });
  // büyü gelişimi: top art arda ikinci kez çıkar; iki hedefte ikincisi öbür yöne gider (kural engine/spellfx.ts)
  if (!sp.wall && bounces(sp.kind) && sp.yet?.includes("cift")) n.spellQ.push({ t: ECHO_DELAY, dir: sp.yet.includes("iki_hedef") ? (dir === 1 ? -1 : 1) : dir, floor, slope: sp.yet.includes("iki_hedef") ? undefined : slope, sp: { ...sp, mul: sp.mul * ECHO_MUL } });
  n.fx.push({ k: "cast", kind: sp.kind, x: n.px, floor }); return true;
}
const spellMul = (n: Scav) => n.tr.spellPow;
function launchSpell(n: Scav, q: { dir: 1 | -1; floor: number; slope?: number; sp?: SpellSlot }) {
  const sp = q.sp ?? n.spell; if (!sp) return; const wide = n.tr.spellShots >= 3 ? 1.3 : 1;
  if (sp.wall) { placeWall(n, q.dir, sp); return; }   // duvar büyüsü top gibi uçmaz: önüne şerit olarak kurulur (kural siege.ts castWall ile aynı)
  n.proj.push({ id: n.gid++, kind: sp.kind, sid: sp.id, ek: sp.kind === "simsek" ? zincirEk(sp.yet ?? []) : 0, x: n.px + q.dir * 5, floor: q.floor, dir: q.dir, ...(bounces(sp.kind) ? { conf: true, room: roomIndex(n.edges, n.px + q.dir * 5) } : {}), ...(q.slope ? { y: q.floor + HAND_Y, slope: q.slope } : {}), left: 150, base: n.dmg * sp.mul * 0.5 * spellMul(n), r: sp.r * 0.9 * spellMul(n) * wide, bolt: sp.bolt });
}
/** Duvar büyüsü: oyuncunun önüne (WALL_GAP uzakta) uzun bir şerit. Ateş duvarı yanan şerittir (içindekini tutuşturur, kurtlar girmez, yağı tutuşturur); buz ve öteki duvarlar kurtları durduran engeldir. Kapalı kapıya ya da kilide çarpmaz, önünde biter. */
function placeWall(n: Scav, dir: 1 | -1, sp: SpellSlot, yanki = false) {
  // ateş halkası (Sv5): harabede çizim yok; Sv3 halkası iki yanında kurulur, Sv5'te o halka dışa genişler (kural engine/spellfx.ts)
  if (sp.kind === "ates" && sp.yet?.includes("yayilan")) {
    (n.halkalar ??= []).push({ x: n.px, y: 0, t: 0, r0: WALL_GAP, rMax: WALL_GAP + wallLength(sp.wall ?? 3), vurdu: [], floor: n.floor, dmg: n.dmg * sp.mul * 0.5 * spellMul(n) * ATES_HALKASI.hasar * 2, kt: sp.yet.includes("kalici") ? KALICI_CARPAN : 1 });
    n.fx.push({ k: "combo", tag: _t("Ateş halkası"), x: n.px, floor: n.floor }); return;
  }
  // halka (Sv3): harabede çizim yok; duvar iki yanına birden kurulur
  if (!yanki && sp.yet?.includes("halka")) placeWall(n, dir === 1 ? -1 : 1, sp, true);
  const len = wallLength(sp.wall ?? 3); const [lo, hi] = freeRange(n, n.floor); const wall = wallBetween(n, n.floor, n.px, n.px + dir * (WALL_GAP + len));
  const far = wall !== undefined ? Math.abs(wall - n.px) - 2 : Infinity; const span = Math.min(len, far - WALL_GAP);
  if (span < 4) { n.fx.push({ k: "combo", tag: _t("Yer dar"), x: n.px, floor: n.floor }); return; }
  let cx = n.px + dir * (WALL_GAP + span / 2); cx = Math.max(lo + span / 2, Math.min(hi - span / 2, cx));
  const fire = sp.kind === "ates"; const base = n.dmg * sp.mul * 0.5 * spellMul(n);
  n.zones.push({ id: n.zid++, kind: fire ? "ates" : "buz", x: cx, floor: n.floor, r: span / 2, t: (fire ? WALL_FIRE_SECS : ZONE_SECS.buz) * (sp.yet?.includes("kalici") ? KALICI_CARPAN : 1), pow: Math.max(0.5, sp.mul / 3) });
  n.fx.push({ k: "combo", tag: fire ? _t("Ateş duvarı") : _t("Duvar"), x: cx, floor: n.floor });
  if (fire) { igniteZones(n, cx, n.floor, span / 2);
    for (const f of [...n.foes]) if (f.floor === n.floor && f.climbT <= 0 && Math.abs(f.x - cx) <= span / 2) strike(n, f, "ates", base * 0.6); }
  else for (const f of n.foes) if (f.floor === n.floor && f.climbT <= 0 && Math.abs(f.x - cx) <= span / 2) { f.root = Math.max(f.root, 1.5); if (wets(sp.kind)) f.wet = WET_SECS; }
}
/** Gerçekçilik: iki x arasında bu katta kapalı kapı ya da kilitli kapı varsa en yakınının x'i. Ok, büyü ve vuruş kapalı kapıdan geçmez. */
export function wallBetween(n: Scav, floor: number, xa: number, xb: number): number | undefined {
  const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  const xs = [...n.doors.filter(d => d.floor === floor && d.state === "closed").map(d => d.x), ...n.locks.filter(l => l.floor === floor && !l.open).map(l => l.x)].filter(x => x > lo && x < hi);
  if (!xs.length) return undefined; return xs.sort((a, b) => Math.abs(a - xa) - Math.abs(b - xa))[0];
}
/** Okun/topun yüksekliği: elden başlar (0,12 kat), oda tavanına (ROOM_CEIL) ya da zemine çarparsa durur; kat atlayamaz. */
export const HAND_Y = 0.12;
const inBand = (rel: number) => rel >= -0.1 && rel <= 0.5;   // düşman gövdesi: zeminden 0,5 kata kadar
/** Atılma: bulunduğun yönde kısa, çok hızlı bir sıçrayış; sırasında vurulmazsın (düşmanın "!" işaretini boşa çıkarmanın yolu). */
export const DASH_TIME = 0.2, DASH_COOLDOWN = 0.35, DASH_MUL = 6;
export { DASH_MAX, DASH_REGEN };
export function dash(n: Scav, dir?: 1 | -1): boolean {
  if (n.phase !== "play" || n.climbing || n.dashCd > 0 || n.dashT > 0 || n.dashN < 1) return false;
  n.dashN -= 1;
  n.dashDir = dir ?? (Math.abs(n.input.dx) > 0.2 ? (n.input.dx > 0 ? 1 : -1) : n.face); n.dashT = DASH_TIME; n.dashCd = DASH_COOLDOWN; n.searchId = 0; n.fort = null; n.face = n.dashDir;
  n.fx.push({ k: "dash", x: n.px, floor: n.floor }); return true;
}
/** Elle ok atışı: nişan aldığın yönde/katta ilk düşmana vurur. */
export function shootArrow(n: Scav, aim?: { dx: number; dy: number }): boolean {
  if (!n.bow || n.ammo <= 0 || n.atkCd > 0 || n.phase !== "play") return false;
  const { floor, dir, slope } = aimShot(n, aim); n.face = dir; n.searchId = 0; n.searchWait = 1.5; n.ammo--; n.shots++; n.atkCd = 1 / n.rate; n.atkFx = 0.25;
  // ok kapalı kapıdan ve tavandan geçmez: kapıda ya da tavanda/zeminde düşer; açılı okta düşman gövdesine denk gelen ilk hedef
  const wall = wallBetween(n, floor, n.px, n.px + dir * 90); let reach = wall !== undefined ? Math.abs(wall - n.px) : 90;
  if (slope) { const dxEnd = slope > 0 ? (ROOM_CEIL - HAND_Y) / slope : (-0.05 - HAND_Y) / slope; reach = Math.min(reach, dxEnd); }
  const tgt = n.foes.filter(f => f.climbT <= 0 && (f.x - n.px) * dir > 0 && Math.abs(f.x - n.px) <= reach && (slope ? f.floor === n.floor && inBand(HAND_Y + slope * Math.abs(f.x - n.px)) : f.floor === floor)).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px))[0];
  const ob = objOnRay(n, floor, dir, reach, slope); const obHit = ob && (!tgt || ob.dist < Math.abs(tgt.x - n.px) ? ob : undefined);   // yoldaki fıçı ya da avize oku keser
  const endX = obHit ? obHit.o.x : tgt ? tgt.x : n.px + dir * reach;
  n.fx.push({ k: "shot", from: n.px, to: endX, floor, ...(slope ? { toFloor: n.floor + HAND_Y + slope * Math.abs(endX - n.px) } : {}) });
  if (obHit) { hitObject(n, obHit.o, "ok"); return true; }
  if (tgt) { const crit = n.rng.chance(8); const dm = n.dmg * (crit ? 1.8 : 1) * (0.9 + n.rng.next() * 0.2); hurtFoe(n, tgt, dm, crit, false, true);
    // Kömürleşmiş yay: ok ikinci bir düşmana sekip vurur
    if (n.perks.includes("yay_sek")) { const nx = n.foes.filter(f => f !== tgt && f.floor === tgt.floor && f.climbT <= 0 && Math.abs(f.x - tgt.x) <= BOUNCE_RANGE).sort((a, b) => Math.abs(a.x - tgt.x) - Math.abs(b.x - tgt.x))[0]; if (nx) { n.fx.push({ k: "combo", tag: _t("Sekti!"), x: nx.x, floor: nx.floor }); hurtFoe(n, nx, dm * BOUNCE_MUL, false, false, true); } } }
  return true;
}
/** Büyü bir düşmana değer: önce birleşik tepki (iletken, buhar, çatlama), sonra etki ve hasar. Kural engine/spellfx.ts'te. */
/** Su ve rüzgâr itmesi: patlama noktasından uzağa, kapalı kapıya ve oda kenarına kadar. */
function itScav(n: Scav, f: SFoe, from: number, d: number) {
  const dir = f.x >= from ? 1 : -1; let x = f.x + dir * d;
  const w = wallBetween(n, f.floor, f.x, x); if (w !== undefined) x = w - dir * 2;
  f.x = Math.max(1, Math.min(n.w - 1, x));
}
function strike(n: Scav, f: SFoe, kind: SpellKind, base: number, from?: number) {
  const st = { wet: (f.wet ?? 0) > 0, burn: f.burn > 0 }; const c = combo(kind, st);
  if (kind === "ates" && !c?.quench) { f.burn = Math.max(f.burn, 4); if (!f.human && !f.boss) f.fear = Math.max(f.fear ?? 0, FIRE_RECOIL); }   // hayvan ateşten ürker
  if (c?.quench) { f.burn = 0; f.wet = 0; }
  if (kind === "buz" || kind === "sarmasik") f.root = Math.max(f.root, 3.5);
  if (kind === "camur") f.slow = Math.max(f.slow, 5);
  if (kind === "karga") f.root = Math.max(f.root, 2.5);
  if (kind === "kilic") f.root = Math.max(f.root, 2);
  if (kind === "kaya") f.root = Math.max(f.root, KAYA_SERSEM * (f.boss ? 0.5 : 1));
  if (kind === "perde") { f.root = Math.max(f.root, PERDE.sasir); f.slow = Math.max(f.slow, PERDE.yavas); }
  if (kind === "su" || kind === "ruzgar") itScav(n, f, from ?? n.px, ITME * (kind === "ruzgar" ? 2 : 1) * (f.boss ? 0.4 : 1));
  if (wets(kind)) f.wet = WET_SECS;
  if (c) n.fx.push({ k: "combo", tag: c.tag, x: f.x, floor: f.floor });
  hurtFoe(n, f, base * (TUR_HASAR[kind] ?? 1) * (c?.mul ?? 1), false);
}
/** Top bu düşmanla aynı hizada mı: düzde aynı kat, açılıda yükseklik farkı 0,3 kattan az. */
const isConf = (pj: Proj) => pj.conf ?? bounces(pj.kind);
const onFloor = (f: SFoe, pj: Proj) => f.floor === pj.floor && (pj.y === undefined || inBand(pj.y - f.floor));
function explode(n: Scav, pj: Proj) {
  const hits = n.foes.filter(f => onFloor(f, pj) && f.climbT <= 0 && Math.abs(f.x - pj.x) <= pj.r + 4 && wallBetween(n, f.floor, pj.x, f.x) === undefined);
  const rest = n.foes.filter(f => !hits.includes(f) && onFloor(f, pj) && f.climbT <= 0 && wallBetween(n, f.floor, pj.x, f.x) === undefined && Math.abs(f.x - pj.x) <= pj.r + 4 + BOUNCE_RANGE).sort((a, b) => Math.abs(a.x - pj.x) - Math.abs(b.x - pj.x));
  for (const f of hits) strike(n, f, pj.kind, pj.base, pj.x);
  // büyü gelişimi: zincir şimşek, vurduğu düşmandan başkalarına da atlar (kural buyugelisim.ts zincirEk; barikat ve nöbetle aynı)
  if (pj.kind === "simsek" && pj.ek && hits.length) for (const f of n.foes.filter(q => !hits.includes(q) && q.floor === pj.floor && q.climbT <= 0 && Math.abs(q.x - hits[0].x) < 24).sort((a, b) => Math.abs(a.x - hits[0].x) - Math.abs(b.x - hits[0].x)).slice(0, pj.ek)) { n.fx.push({ k: "combo", tag: _t("Atladı!"), x: f.x, floor: f.floor }); strike(n, f, "simsek", pj.base * 0.5); }
  // sekme: çarpan top bir kez daha sekip en yakın ikinci düşmana vurur
  if (bounces(pj.kind) && hits.length && rest[0] && n.foes.includes(rest[0])) { n.fx.push({ k: "combo", tag: _t("Sekti!"), x: rest[0].x, floor: rest[0].floor }); strike(n, rest[0], pj.kind, pj.base * BOUNCE_MUL); }
  if (pj.kind === "ates") igniteZones(n, pj.x, pj.floor, pj.r);   // yağ şeridi tutuşur
  if (pj.kind === "simsek") {   // su şeridi şimşeği iletir: içindeki herkes çarpılır
    const wet = n.zones.filter(z => z.kind === "su" && z.floor === pj.floor && Math.abs(z.x - pj.x) <= z.r + pj.r);
    const hit2 = n.foes.filter(f => !hits.includes(f) && f.climbT <= 0 && wet.some(z => z.floor === f.floor && Math.abs(f.x - z.x) <= z.r));
    if (hit2.length) n.fx.push({ k: "combo", tag: _t("Elektrik!"), x: pj.x, floor: pj.floor });
    for (const f of hit2) strike(n, f, "simsek", pj.base * 0.7);
  }
  n.fx.push({ k: "spell", kind: pj.kind, x: pj.x, floor: pj.floor, r: pj.r * 2, bolt: pj.bolt, sid: pj.sid });
}


/* ---------- oda nesneleri, şeritler ve sürü (kural: engine/roomobj.ts) ---------- */
const objFx = (n: Scav, what: "dus" | "patla" | "dok" | "yan", o: { kind: ObjKind; x: number; floor: number }, r = 0) => n.fx.push({ k: "obj", what, kind: o.kind, x: o.x, floor: o.floor, r });
const addZone = (n: Scav, kind: Zone["kind"], x: number, floor: number, r = ZONE_R) => { n.zones.push({ id: n.zid++, kind, x, floor, r, t: ZONE_SECS[kind] }); };
/** Yağ şeridi ateşe (ateş büyüsü, patlama, alev) değince tutuşur: yanan şerit olur; kurtlar yanan şeride girmez. */
function igniteZones(n: Scav, x: number, floor: number, r: number) {
  for (const z of n.zones) if (z.kind === "yag" && z.floor === floor && Math.abs(z.x - x) <= z.r + r) { z.kind = "ates"; z.t = ZONE_SECS.ates; objFx(n, "yan", { kind: "yag", x: z.x, floor }, z.r); }
}
/** Bir nesneye bir şey değdi: tepkisi reaction() ile belirlenir (avize düşer, barut patlar, fıçı döker). */
export function hitObject(n: Scav, o: RoomObj, by: Cause) {
  if (o.gone || o.fuse !== undefined) return; const re = reaction(o.kind, by); if (!re) return;
  if (re === "dus") dropChandelier(n, o);
  else if (re === "patla") { if (by === "patlama") o.fuse = BARUT_FUSE; else blastObj(n, o); }
  else { o.gone = true; spillObj(n, o, re === "yan"); }
}
function spillObj(n: Scav, o: RoomObj, fire: boolean) {
  if (o.kind === "yag") { addZone(n, fire ? "ates" : "yag", o.x, o.floor); objFx(n, fire ? "yan" : "dok", o, ZONE_R); }
  else if (o.kind === "camur") { addZone(n, "camur", o.x, o.floor); objFx(n, "dok", o, ZONE_R); }
  else {   // su: yanan şeridi söndürür (buhar), yoksa yere yayılır
    const hot = n.zones.filter(z => z.kind === "ates" && z.floor === o.floor && Math.abs(z.x - o.x) <= z.r + ZONE_R);
    if (hot.length) { n.zones = n.zones.filter(z => !hot.includes(z)); n.fx.push({ k: "combo", tag: _t("Buhar"), x: o.x, floor: o.floor }); }
    addZone(n, "su", o.x, o.floor); objFx(n, "dok", o, ZONE_R);
  }
}
const hurtPlayerFrac = (n: Scav, frac: number, x: number, floor: number) => {
  if (n.climbing || n.floor !== floor) return;
  if (n.dashT > 0) { n.fx.push({ k: "dodge", x: n.px, floor: n.floor }); return; }   // atılırken vurulmazsın
  const dm = n.maxHp * frac * Math.max(0.35, 1 - n.armor / 40); n.hp -= dm; n.fx.push({ k: "hurt", dmg: Math.round(dm) });
};
function dropChandelier(n: Scav, o: RoomObj) {
  o.gone = true; objFx(n, "dus", o, AVIZE_R);
  for (const f of [...n.foes]) if (f.floor === o.floor && f.climbT <= 0 && Math.abs(f.x - o.x) <= AVIZE_R) { hurtFoe(n, f, n.dmg * AVIZE_MUL, false); if (n.foes.includes(f)) f.root = Math.max(f.root, AVIZE_ROOT); }
  if (Math.abs(n.px - o.x) <= AVIZE_R * 0.55) hurtPlayerFrac(n, AVIZE_PLAYER, o.x, o.floor);
  igniteZones(n, o.x, o.floor, AVIZE_R * 0.6);   // mumlar yağı tutuşturur
}
function blastObj(n: Scav, o: RoomObj) { o.gone = true; objFx(n, "patla", o, BARUT_R); blastAt(n, o.x, o.floor, o.id); }
/** Barut patlaması: menzildeki düşmana (ve sana) hasar, kapalı kapıya büyük hasar, yakındaki fıçı/avize/yağa zincirleme. */
function blastAt(n: Scav, x: number, floor: number, skipId = -1) {
  n.hitStop = Math.max(n.hitStop, 0.1);
  for (const f of [...n.foes]) {
    const dx = Math.abs(f.x - x); if (f.floor !== floor || f.climbT > 0 || dx > BARUT_R || wallBetween(n, floor, x, f.x) !== undefined) continue;
    hurtFoe(n, f, n.dmg * BARUT_MUL * (1 - 0.5 * dx / BARUT_R), false); if (n.foes.includes(f)) { f.burn = Math.max(f.burn, 3); f.root = Math.max(f.root, 0.8); }
  }
  const pdx = Math.abs(n.px - x); if (pdx <= BARUT_R && wallBetween(n, floor, x, n.px) === undefined) hurtPlayerFrac(n, BARUT_PLAYER * (1 - 0.5 * pdx / BARUT_R), x, floor);
  for (const d of n.doors) if (d.floor === floor && d.state === "closed" && Math.abs(d.x - x) <= BARUT_R + 3) hitDoor(n, d, BARUT_DOOR);
  for (const o2 of n.objs) if (o2.id !== skipId && !o2.gone && o2.floor === floor && Math.abs(o2.x - x) <= BARUT_R) hitObject(n, o2, "patlama");
  igniteZones(n, x, floor, BARUT_R * 0.6);
}
/** Ok yolundaki ilk nesne: ok yükseklikte ona değiyorsa orada durur (düz atış alçak nesneye, yukarı açılı atış avizeye). */
function objOnRay(n: Scav, floor: number, dir: 1 | -1, reach: number, slope?: number): { o: RoomObj; dist: number } | undefined {
  let best: { o: RoomObj; dist: number } | undefined;
  for (const o of n.objs) { if (o.gone || o.floor !== floor) continue; const dist = (o.x - n.px) * dir; if (dist <= 2 || dist > reach) continue;
    const rel = HAND_Y + (slope ? slope * dist : 0); if (!inObjBand(o.kind, rel)) continue; if (!best || dist < best.dist) best = { o, dist }; }
  return best;
}
const fireBetween = (n: Scav, f: SFoe, x: number) => { const a = Math.min(f.x, x), b = Math.max(f.x, x); return n.zones.some(z => (z.kind === "ates" || z.kind === "buz") && z.floor === f.floor && z.x > a && z.x < b && Math.abs(f.x - z.x) > z.r); };
/** Kurtlar yanan şeride girmez: şeridin kenarında durur (şeridin içindekiler hariç). */
function foeFree(n: Scav, f: SFoe): [number, number] {
  let [lo, hi] = freeRange(n, f.floor);
  for (const z of n.zones) if (((z.kind === "ates" && !f.human) || z.kind === "buz") && z.floor === f.floor) { const a = z.x - z.r, b = z.x + z.r; if (f.x < a) hi = Math.min(hi, a - 1); else if (f.x > b) lo = Math.max(lo, b + 1); }
  return [lo, hi];
}
/** Şeritler ve nesneler her adımda: süreler, fitil, şeridin düşmana ve sana etkisi, yanan düşmanın çevreyi tutuşturması. */
function stepObjects(n: Scav, dt: number) {
  for (const o of n.objs) if (!o.gone && o.fuse !== undefined) { o.fuse -= dt; if (o.fuse <= 0) blastObj(n, o); }
  for (const z of n.zones) z.t -= dt; n.zones = n.zones.filter(z => z.t > 0);
  for (const f of n.foes) {
    if (f.slipT) f.slipT = Math.max(0, f.slipT - dt); if (f.climbT > 0) continue;
    for (const z of n.zones) { if (z.floor !== f.floor || Math.abs(z.x - f.x) > z.r) continue; const e = zoneEffect(z.kind);
      if (e.slow) f.slow = Math.max(f.slow, e.slow);
      if (e.wet && !f.boss) f.wet = WET_SECS; else if (e.wet) f.wet = WET_SECS;
      if (e.slip && !f.boss && !(f.slipT ?? 0)) { f.root = Math.max(f.root, SLIP_SECS); f.slipT = SLIP_COOLDOWN; n.fx.push({ k: "combo", tag: _t("Kaydı!"), x: f.x, floor: f.floor }); }
      if (e.burn) { if ((f.wet ?? 0) > 0) { f.wet = 0; f.burn = 0; n.fx.push({ k: "combo", tag: _t("Buhar"), x: f.x, floor: f.floor }); } else { f.burn = Math.max(f.burn, 3); hurtFoe(n, f, n.dmg * FIRE_DPS * (z.pow ?? 1) * dt, false, true); } } }
    if (f.burn > 0 && n.foes.includes(f)) { igniteZones(n, f.x, f.floor, 1); for (const o of n.objs) if (!o.gone && (o.kind === "barut" || o.kind === "yag") && o.floor === f.floor && Math.abs(o.x - f.x) <= 4) hitObject(n, o, "alev"); }
  }
  for (const z of n.zones) if (z.kind === "ates") for (const o of n.objs) if (!o.gone && (o.kind === "barut" || o.kind === "yag") && o.floor === z.floor && Math.abs(o.x - z.x) <= z.r) hitObject(n, o, "alev");
  if (!n.climbing && zoneAt(n, n.px, n.floor, "ates")) { n.zoneBurn = (n.zoneBurn ?? 0) + (3 + n.site.tier) * dt * Math.max(0.35, 1 - n.armor / 40); n.hp -= (3 + n.site.tier) * dt * Math.max(0.35, 1 - n.armor / 40);
    if (n.zoneBurn >= 1) { n.fx.push({ k: "hurt", dmg: Math.round(n.zoneBurn) }); n.zoneBurn = 0; } }
}
/** Sürü: üç ya da daha çok uyanık kurt varsa en canlısı alfa olur. Alfa yaşadıkça ötekiler hızlanır; alfa düşünce sürü dağılır (kısa süre kaçar). */
function packStep(n: Scav, dt: number): number {
  const wolves = n.foes.filter(f => !f.idle && !f.boss && !f.human && isWolf(f.def) && f.climbT <= 0);
  n.alfaCd = Math.max(0, (n.alfaCd ?? 0) - dt);
  if (wolves.length >= PACK_MIN && !n.foes.some(f => f.alfa) && !n.alfaCd) { const a = pickAlfa(wolves); if (a) { a.alfa = true; n.fx.push({ k: "pack", x: a.x, floor: a.floor }); } }
  return wolves.length;
}
function packBreak(n: Scav, alfa: SFoe) {
  n.alfaCd = 20; let any = false;
  for (const q of n.foes) if (q !== alfa && !q.boss && !q.human && isWolf(q.def)) { q.fear = FEAR_SECS; q.wind = 0; q.lungeW = 0; any = true; }
  if (any) n.fx.push({ k: "combo", tag: _t("Alfa düştü! Sürü dağıldı"), x: alfa.x, floor: alfa.floor });
}

/* ---------- arama, silah, baskın ---------- */
function applyStage(n: Scav, sp: Spot, st0: Stage) {
  const at = { x: sp.x, floor: sp.floor }; let st = st0;
  if (st.kind === "unique") {
    n.foundT = 0.7; n.fx.push({ k: "combo", tag: st.spell ? _t("Eşsiz parşömen!") : _t("Eşsiz eşya!"), ...at });
    if (st.spell) { n.learned.push(st.spell); n.fx.push({ k: "loot", text: _t("Büyü parşömenini okudun"), ...at }); return; }
    st = { kind: "item", item: st.item, n: 1, time: st.time };   // eşya çantaya girer; yer yoksa yerde kalır (kaybolmaz)
  }
  if (st.kind === "key") { n.keys.push(st.key!); n.fx.push({ k: "key", ...at }); return; }
  if (st.kind !== "empty") n.foundT = 0.7;
  if (st.kind === "empty") { n.fx.push({ k: "loot", text: "boş", ...at }); return; }
  if (st.kind === "money") { n.money += st.money ?? 0; n.fx.push({ k: "loot", text: _t`+${st.money} bakır`, ...at }); return; }
  if (st.kind === "weapon") {
    const w = FOUND_WEAPONS.find(x => x.id === st.weapon)!;
    if (w.kind === "melee") { if (w.dmg > n.melee) { n.melee = w.dmg * n.tr.melee; n.weaponName = w.name; n.weaponId = w.id; } }
    else if (!n.bow) { n.bow = true; n.dmg = Math.max(n.dmg, w.dmg); n.ammo += 6; n.bowName = w.name; n.weaponId = w.id; }
    else { if (w.dmg > n.dmg) n.bowName = w.name; n.dmg = Math.max(n.dmg, w.dmg); }
    n.foundWeapons.push(w.id); n.fx.push({ k: "weapon", name: w.name, ...at }); return;
  }
  const c = st.n ?? 1; const id = st.item!;
  if (id === "ok" && n.bow) { n.ammo += c; n.fx.push({ k: "loot", text: _t`+${c} ok`, ...at }); n.found += c; return; }
  if (HEAL_IDS.includes(id)) {   // iyileştirme bilinçli taşınır: yanındaki en çok MAX_HEALS; fazlası yanına sığmaz, eve götürülür
    const room = Math.max(0, MAX_HEALS - healsHeld(n)); const take = Math.min(c, room); const extra = c - take;
    if (take) { n.bag[id] = (n.bag[id] ?? 0) + take; n.found += take; n.fx.push({ k: "loot", text: `+${take} ${id}`, ...at }); }
    if (extra) { n.stash = n.stash ?? {}; n.stash[id] = (n.stash[id] ?? 0) + extra; n.fx.push({ k: "loot", text: _t`${extra} ${id}: yanına sığmaz, eve götürülür`, ...at }); }
    return;
  }
  let got = 0; let spilled = 0; for (let i = 0; i < c; i++) { if (!canStore(n, id)) { n.ground.push({ id: n.gid++, item: id, x: sp.x + (spilled * 5 - 3), floor: sp.floor }); spilled++; continue; } n.bag[id] = (n.bag[id] ?? 0) + 1; got++; }
  if (spilled) n.fx.push({ k: "full", ...at });
  if (got) { n.found += got; n.fx.push({ k: "loot", text: `+${got} ${id}`, ...at }); }
}
export const danger = (n: Scav) => 5 + n.wave * 2;
/** Kalan baskın sayısı. */
export const raidsLeft = (n: Scav) => Math.max(0, n.site.raids - n.wave);
/** Sıradaki baskında kaç düşman gelecek (sayaç yanında gösterilir). */
export const nextRaidCount = (n: Scav) => Math.min(7, n.site.raidSize + n.wave);
/** Bekçiler fark etti: kurtlar ulur (insanlar ıslık çalar), baskın sayacı başlar. */
function alarm(n: Scav, f?: SFoe) {
  if (n.alerted) return; n.alerted = true; n.raidT = n.site.raids > 0 ? n.tr.firstRaid : Infinity;
  n.fx.push({ k: "alarm", human: f ? f.human : n.site.foes.every(d => ENEMIES[d]?.species === "insan") });
}
/** Sıradaki baskının çıkacağı yer (kat ve x): plan raidPlan'dan; ekranda hazırlık süresince gösterilir. */
export function raidSpot(n: Scav, wave = n.wave): { floor: number; x: number; side: -1 | 1 } {
  const p = raidPlan(n.seed, wave, n.site.floors); const [lo, hi] = freeRange(n, p.floor);
  return { floor: p.floor, side: p.side, x: p.side < 0 ? lo + 25 : hi - 20 };
}
function spawnRaid(n: Scav) {
  if (raidsLeft(n) <= 0) { n.raidT = Infinity; return; }
  n.wave++; const count = dusmanSayisi(n.durum, Math.min(7, n.site.raidSize + n.wave - 1)) + (n.borcK && n.site.foes.includes("kurt") ? 1 : 0);   /* borç kurt çeker */ const scale = 1 + n.wave * 0.1 + (n.site.tier - 1) * 0.08 + (n.level - 1) * 0.1; const scaleZ = scale * (n.zk ?? 1);
  for (let i = 0; i < count; i++) {
    const def = n.site.foes[n.rng.int(0, n.site.foes.length - 1)]; const d = ENEMIES[def];
    const floor = n.rng.chance(60) ? n.floor : n.rng.int(0, n.site.floors - 1); const [lo, hi] = freeRange(n, floor); const x = n.rng.chance(50) ? hi - 6 - n.rng.next() * 30 : lo + 10 + n.rng.next() * 30;
    const planned = i < Math.ceil(count * RAID_PLANNED); const rp = planned ? raidSpot(n, n.wave - 1) : null;   // çoğu planlanan yerden gelir (hazırlık süresinde görünür)
    n.foes.push(withKind({ id: n.nextId++, def, x: rp ? rp.x + (n.rng.next() - 0.5) * 10 : x, floor: rp ? rp.floor : floor, hp: d.hp * scaleZ * 1.35, max: d.hp * scaleZ * 1.35, speed: 9 + (d.move ?? 4) * 1.5 + n.rng.next() * 2.5, dmg: (d.damage[0] + d.damage[1]) / 2 * scale * 0.7, cd: 1 + n.rng.next(), human: d.species === "insan", climbT: 0, toFloor: floor, hitT: 0, root: 0, slow: 0, burn: 0 } as SFoe, rollKind(def, n.rng.next(), n.level)));
    n.raidIds.push(n.nextId - 1);
  }
  n.raidHp0 = n.hp; n.raidMin = n.hp;
  const last = raidsLeft(n) <= 0; n.raidHold = 10; n.raidT = last ? Infinity : Math.max(14, 20 - n.wave * 2); n.fx.push({ k: "raid", n: count, last });
}
function hurtFoe(n: Scav, f: SFoe, dmg: number, crit: boolean, quiet = false, phys = false) {
  if (f.pat?.phase === "sersem") dmg *= BOSS.stunBonus;   // saldırıdan sonra sersemleyen patron açıktır
  if (phys && f.kind) dmg *= FOE_KINDS[f.kind].resist;   // kalın postlu: yakın vuruş ve ok az işler
  if (f.idle) { f.idle = false; alarm(n, f); }
  if (!quiet) n.hitStop = Math.max(n.hitStop, crit ? 0.09 : 0.04);
  f.hp -= dmg; f.hitT = 0.2; if (!quiet) n.fx.push({ k: "hit", x: f.x, floor: f.floor, dmg: Math.round(dmg), crit });
  if (f.hp <= 0 && n.foes.includes(f)) { n.foes = n.foes.filter(q => q !== f); if (f.alfa) packBreak(n, f); n.kills++; if (f.id <= n.guardCount && !n.killed.includes(f.id)) n.killed.push(f.id); n.fx.push({ k: "die", x: f.x, floor: f.floor });
    if (f.boss) { const bonus = Math.max(2, Math.round(12 * n.site.tier * LOOT_MONEY)); n.money += bonus; n.fx.push({ k: "loot", text: _t`+${bonus} bakır (bekçibaşı)`, x: f.x, floor: f.floor });
      for (let i = 0; i < 2 + n.site.tier; i++) n.ground.push({ id: n.gid++, item: i % 2 ? "ip" : "demir_parca", x: f.x + (i - 1.5) * 5, floor: f.floor }); n.fx.push({ k: "combo", tag: _t("Bekçibaşı malzeme bıraktı"), x: f.x, floor: f.floor }); } }
}

/** Zamanı ilerlet. */
/** Harabenin hızı: tüm süreler (yürüme, arama, baskın, bekleme) bu kadar hızlı akar; vuruşta zaman kısa süre neredeyse durur. */
export const TEMPO = 1.3;
/** Yırtıcı kurt atılırken zaman bu kadar yavaşlar (çarpan) ve bu kadar sürer (sn, gerçek zaman). */
export const SLOWMO = 0.45, SLOWMO_TIME = 0.3;
/** Aynı yandan en çok MAX_ABREAST düşman yan yana (FRONT_SEP aralıkla) saldırır; fazlası WAIT_SEP aralıkla arkada bekler. Kapıda da aynı: kapıya en çok 3 vurur.
 * Arkadaki saldırganın erişimi REACH_STEP kadar uzar (kurt başı öne uzanır), böylece yan yana üç kurt da vurabilir. */
export const MAX_ABREAST = 3, FRONT_SEP = 5.5, WAIT_SEP = 11, REACH_STEP = 6;
const reachOf = (f: SFoe) => 5.5 + REACH_STEP * Math.min(MAX_ABREAST - 1, f.q ?? 0);
export function stepScav(n: Scav, dt: number) {
  if (n.phase !== "play") return; dt = Math.min(dt, 0.05);
  if (n.hitStop > 0) { n.hitStop = Math.max(0, n.hitStop - dt); dt *= 0.15; }   // vuruşa ağırlık: kısa duraksama
  else if (n.slowT > 0) { n.slowT = Math.max(0, n.slowT - dt); dt *= SLOWMO; }   // kurt atlarken sahne biraz yavaşlar (aksiyon anı)
  dt *= TEMPO; n.dashT = Math.max(0, n.dashT - dt); n.dashCd = Math.max(0, n.dashCd - dt); n.dashN = Math.min(DASH_MAX, n.dashN + dt / DASH_REGEN); n.lungeGap = Math.max(0, (n.lungeGap ?? 0) - dt);
  if (n.raidIds.length) n.raidMin = Math.min(n.raidMin, n.hp);
  n.time += dt; if ((n.yuksek ?? 0) > 0) n.yuksek = Math.max(0, n.yuksek! - dt); n.atkFx = Math.max(0, n.atkFx - dt); n.castT = Math.max(0, n.castT - dt); n.foundT = Math.max(0, n.foundT - dt);
  // baskın sayacı yalnız bekçiler fark edince işler; baskından sonra 10 sn durur
  if (n.alerted) { if (n.raidHold > 0) n.raidHold = Math.max(0, n.raidHold - dt); else { n.raidT -= dt; if (n.raidT <= 0) spawnRaid(n); } }
  if (n.halkalar?.length) {
    for (const h of n.halkalar) {
      const hedef = n.foes.filter(f => f.floor === h.floor && f.climbT <= 0 && f.hp > 0 && wallBetween(n, h.floor, h.x, f.x) === undefined).map(f => ({ id: f.id, x: f.x, y: 0, r: 2 }));
      for (const id of halkaIlerle(h, dt, hedef)) { const f = n.foes.find(q => q.id === id); if (f) strike(n, f, "ates", h.dmg); }
      if (halkaBitti(h)) {   // en dışta iki yanda yanan birer şerit kalır (kapalı kapının ötesine geçmez)
        const [lo, hi] = freeRange(n, h.floor);
        for (const d of [-1, 1]) { const w = wallBetween(n, h.floor, h.x, h.x + d * h.rMax); const x = Math.max(lo + 3, Math.min(hi - 3, w !== undefined ? w - d * 3 : h.x + d * halkaR(h)));
          n.zones.push({ id: n.zid++, kind: "ates", x, floor: h.floor, r: 3, t: WALL_FIRE_SECS * h.kt, pow: 1 }); igniteZones(n, x, h.floor, 3); }
      }
    }
    n.halkalar = n.halkalar.filter(h => !halkaBitti(h));
  }
  for (const q of [...n.spellQ]) { q.t -= dt; if (q.t <= 0) { n.spellQ = n.spellQ.filter(x => x !== q); launchSpell(n, q); } }
  if (n.spell) n.spell.cd = Math.max(0, n.spell.cd - dt);
  if (n.spell2) n.spell2.cd = Math.max(0, n.spell2.cd - dt);
  // yönlendirme
  let { dx, dy } = n.input; if (n.dashT > 0) { dx = n.dashDir; dy = 0; } const moveIn = Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2; n.moving = false;
  if (moveIn && n.searchId) n.searchId = 0;
  if (moveIn && n.fort) n.fort = null;
  const px0 = n.px;
  const onLadder = Math.abs(n.py - Math.round(n.py)) > 0.02;
  if (!n.searchId) {
    if (onLadder) {
      const gap = Math.floor(n.py); n.px = ladderAt(n.w, gap);
      if (Math.abs(dy) > 0.25) n.py = Math.max(gap, Math.min(gap + 1, n.py - Math.sign(dy) * CLIMB_SPEED * dt * n.tr.climb));
      if (Math.abs(n.py - Math.round(n.py)) <= 0.02) n.py = Math.round(n.py);
    } else {
      if (Math.abs(dx) > 0.2) {
        const [lo, hi] = freeRange(n, n.floor); let nx = n.px + dx * speedOf(n) * (n.dashT > 0 ? DASH_MUL : 1) * dt; n.face = dx > 0 ? 1 : -1; n.moving = true;
        const lk = n.locks.find(l => l.floor === n.floor && !l.open && ((l.side === "R" && nx >= l.x - 3) || (l.side === "L" && nx <= l.x + 3)));
        if (lk) { const ki = n.keys.indexOf(lk.key); if (ki >= 0) { n.keys.splice(ki, 1); lk.open = true; n.fx.push({ k: "unlock", x: lk.x, floor: lk.floor }); } else { n.fx.push({ k: "locked", x: lk.x, floor: lk.floor }); nx = lk.side === "R" ? lk.x - 3 : lk.x + 3; } }
        n.px = Math.max(lo, Math.min(hi, nx));
        for (const d of n.doors) if (d.floor === n.floor && d.state === "open" && ((px0 < d.x && n.px >= d.x) || (px0 > d.x && n.px <= d.x))) { d.state = "closed"; n.fx.push({ k: "door", x: d.x, floor: d.floor }); }
      }
      if (Math.abs(dy) > 0.25) {
        const up = dy < 0; const gap = up ? n.floor : n.floor - 1;
        if (gap >= 0 && gap < n.site.floors - 1 && Math.abs(n.px - ladderAt(n.w, gap)) <= 6) { n.px = ladderAt(n.w, gap); n.py = n.floor + (up ? 0.04 : -0.04); }
      }
    }
  }
  n.climbing = Math.abs(n.py - Math.round(n.py)) > 0.02; n.floor = Math.round(n.py); if (n.climbing) n.moving = false;
  // yolda küçük ödüller: üzerinden geçince alınır (çanta doluysa ok ve malzeme yerde kalır)
  if (!n.climbing) for (const d of [...n.drops]) {
    if (d.floor !== n.floor || Math.abs(d.x - n.px) > 5) continue;
    if (d.kind === "coin") { n.money += d.n; n.fx.push({ k: "loot", text: _t`+${d.n} bakır`, x: d.x, floor: d.floor }); }
    else if (d.kind === "ok" && n.bow) { n.ammo += d.n; n.fx.push({ k: "loot", text: _t`+${d.n} ok`, x: d.x, floor: d.floor }); }
    else { const id = d.item!; if (!canStore(n, id)) continue; n.bag[id] = (n.bag[id] ?? 0) + d.n; n.fx.push({ k: "loot", text: `+${d.n} ${id}`, x: d.x, floor: d.floor }); }
    n.drops = n.drops.filter(q => q !== d); n.picked.push(d.id); n.found += d.kind === "coin" ? 0 : d.n;
  }
  // fark edilmiş tuzaklı kutu bırakılırsa fitil yanar; patlayınca yakındaysan hasar, uzaktaysan yok
  for (const sp of n.spots) {
    if (sp.trapped && sp.seen && sp.fuse === undefined && n.searchId !== sp.id) { sp.fuse = TRAP_FUSE; n.fx.push({ k: "combo", tag: _t("Tuzak kuruldu, uzaklaş!"), x: sp.x, floor: sp.floor }); }
    if (sp.fuse !== undefined) { sp.fuse -= dt; if (sp.fuse <= 0) { sp.fuse = undefined; sp.trapped = false; n.fx.push({ k: "trap", x: sp.x, floor: sp.floor });
      if (!n.climbing && n.floor === sp.floor && Math.abs(n.px - sp.x) <= TRAP_R && n.dashT <= 0) { const dm = (3 + n.site.tier * 2) * Math.max(0.35, 1 - n.armor / 40); n.hp -= dm; n.fx.push({ k: "hurt", dmg: Math.round(dm) }); } } }
  }
  // mühürlü sandığın yanında bekçibaşı ayaktaysa hatırlat
  { const ch = n.spots.find(q => q.id === CHEST_ID && !q.done); if (ch && !n.climbing && sealed(n, ch) && n.floor === ch.floor && Math.abs(n.px - ch.x) <= 9 && n.time - (n.sealT ?? -9) > 4) { n.sealT = n.time; n.fx.push({ k: "combo", tag: _t("Mühürlü: önce bekçibaşını yen"), x: ch.x, floor: ch.floor }); } }
  // arama: kutunun yanında durunca kendiliğinden başlar; hareket edince bırakılır; her aşama arasında kısa bir ara vardır
  n.searchWait = Math.max(0, n.searchWait - dt);
  if (n.fort) {
    if (n.climbing || n.fort.d !== doorNear(n)) n.fort = null;
    else {
      n.fort.prog += dt / fortifySeconds(n.fort.d);
      if (n.fort.prog >= 1) {
        const d = n.fort.d; n.fort = null;
        if (canAffordFortify(n, d)) {
          const c = fortifyCost(d); spend(n, c.item, c.n);
          if (d.state === "broken") { d.state = "closed"; d.hp = doorMax(d); } else { d.level++; d.hp = Math.min(doorMax(d), d.hp + DOOR_BASE); }
          n.fx.push({ k: "fortify", x: d.x, floor: d.floor, level: d.level });
        }
      }
    }
  }
  if (!n.searchId && !n.fort && !moveIn && !n.climbing && n.searchWait <= 0 && nearSpot(n)) beginSearch(n);
  if (n.searchId) {
    const sp = n.spots.find(q => q.id === n.searchId);
    if (!sp || sp.done || n.climbing) n.searchId = 0;
    else {
      sp.prog += dt / Math.max(0.3, stageSeconds(n, sp));
      if (sp.trapped && !sp.seen && sp.prog >= 0.6) { sp.seen = true; n.fx.push({ k: "combo", tag: _t("Tuzak var!"), x: sp.x, floor: sp.floor }); }
      if (sp.prog >= 1) {
        if (sp.trapped) { sp.trapped = false; const dm = (3 + n.site.tier * 2) * Math.max(0.35, 1 - n.armor / 40); n.hp -= dm; n.fx.push({ k: "hurt", dmg: Math.round(dm) }); n.fx.push({ k: "combo", tag: _t("Tuzak!"), x: sp.x, floor: sp.floor }); }
        const st = sp.stages[sp.stage]; sp.stage++; sp.prog = 0; n.searchId = 0; n.searchWait = 0.5; applyStage(n, sp, st); n.fx.push({ k: "spot", x: sp.x, floor: sp.floor });
        if (sp.stage >= SPOT_STAGES) { sp.done = true; n.searchId = 0; n.searched++; }
      }
    }
  }
  // büyü topları
  for (const pj of [...n.proj]) {
    const st = 95 * dt; const x0 = pj.x; pj.x += pj.dir * st; pj.left -= st;
    // sekme: kayıp güçle yön değiştirir; sınıra ulaşınca patlar
    const wallBounce = (axis: "x" | "y"): boolean => {
      if ((pj.nb ?? 0) >= MAX_WALL_BOUNCES) return false;
      pj.nb = (pj.nb ?? 0) + 1; pj.bounced = true; pj.base *= WALL_BOUNCE_MUL; pj.left += 25;
      if (axis === "x") { pj.dir = (-pj.dir) as 1 | -1; pj.x = x0; } else pj.slope = -pj.slope!;
      n.fx.push({ k: "combo", tag: _t("Sekti!"), x: pj.x, floor: pj.floor }); return true;
    };
    if (isConf(pj)) {
      // ateş/buz topu: kapalı kapıya ya da kilitli odaya, tavana ve tabana çarpınca sekip kalır; kapı açık ya da kırıksa yoluna devam eder
      if (pj.y !== undefined) { pj.y += pj.slope! * st; const lo = pj.floor - 0.05, hi = pj.floor + ROOM_CEIL;
        if (pj.y > hi || pj.y < lo) { pj.y = pj.y > hi ? 2 * hi - pj.y : 2 * lo - pj.y; if (!wallBounce("y")) { n.proj = n.proj.filter(q => q !== pj); explode(n, pj); continue; } } }
      const hit0 = n.foes.some(f => onFloor(f, pj) && f.climbT <= 0 && Math.abs(f.x - pj.x) <= 5);
      if (!hit0 && roomIndex(n.edges, pj.x) !== (pj.room ?? roomIndex(n.edges, x0))) {
        if (wallBetween(n, pj.floor, x0, pj.x) === undefined) pj.room = roomIndex(n.edges, pj.x);   // kapı yok, açık ya da kırık: yan odaya geçer
        else { if (!wallBounce("x")) { n.proj = n.proj.filter(q => q !== pj); explode(n, pj); } continue; }
      }
    } else {
      // ateş/buz dışındakiler kapalı kapıdan ve tavandan/zeminden geçemez: çarptığı yerde patlar
      const w = wallBetween(n, pj.floor, x0, pj.x);
      if (w !== undefined) { pj.x = w - pj.dir * 1; n.proj = n.proj.filter(q => q !== pj); explode(n, pj); continue; }
      if (pj.y !== undefined) { pj.y += pj.slope! * st; if (pj.y > pj.floor + ROOM_CEIL || pj.y < pj.floor - 0.05) { pj.y = Math.max(pj.floor - 0.05, Math.min(pj.floor + ROOM_CEIL, pj.y)); n.proj = n.proj.filter(q => q !== pj); explode(n, pj); continue; } }
    }
    { const rel = pj.y === undefined ? HAND_Y : pj.y - pj.floor; const ob = n.objs.find(o => !o.gone && o.floor === pj.floor && Math.abs(o.x - pj.x) <= 3.5 && inObjBand(o.kind, rel) && reaction(o.kind, pj.kind));
      if (ob) { hitObject(n, ob, pj.kind); n.proj = n.proj.filter(q => q !== pj); explode(n, pj); continue; } }
    const hit = n.foes.some(f => onFloor(f, pj) && f.climbT <= 0 && Math.abs(f.x - pj.x) <= 5);
    if (hit || pj.left <= 0 || pj.x < 0 || pj.x > n.w) { n.proj = n.proj.filter(q => q !== pj); explode(n, pj); }
  }
  // tuzaklar
  for (const tr of n.traps) {
    if (tr.state === "cool") { tr.t -= dt; if (tr.t <= 0) tr.state = "hand"; }
    else if (tr.state === "placed") {
      const hit = n.foes.find(f => f.floor === tr.floor && f.climbT <= 0 && Math.abs(f.x - tr.x) <= 7);
      if (hit) {
        const eff = n.trapFx[tr.id] ?? { dmg: 6, slow: 2, fire: false };
        for (const f of n.foes.filter(q => q.floor === tr.floor && Math.abs(q.x - tr.x) <= 12)) { hurtFoe(n, f, eff.dmg * (1 + n.wave * 0.1) * 1.6, false); f.root = Math.max(f.root, eff.slow); if (eff.fire) f.burn = Math.max(f.burn, 4); }
        n.fx.push({ k: "trap", x: tr.x, floor: tr.floor }); tr.state = "cool"; tr.t = TRAP_RECHARGE;
      }
    }
  }
  stepObjects(n, dt);
  const wolfN = packStep(n, dt);
  // düşmanlar
  const pf = n.floor; const exposed = !n.climbing || Math.abs(n.py - pf) < 0.3;
  for (const f of [...n.foes]) {
    f.hitT = Math.max(0, f.hitT - dt); if (f.strikeT) f.strikeT = Math.max(0, f.strikeT - dt); f.cd -= dt; if (f.wet) f.wet = Math.max(0, f.wet - dt); f.root = Math.max(0, f.root - dt); f.slow = Math.max(0, f.slow - dt);
    if (f.burn > 0) { f.burn -= dt; hurtFoe(n, f, n.dmg * 0.12 * dt, false, true); if (!n.foes.includes(f)) continue; }
    if (f.idle) { if (f.floor === n.floor && Math.abs(f.x - n.px) <= (ruleOf(n) === "karanlik" ? 24 : 38) * (n.perks.includes("fener") ? 0.75 : 1) && !n.climbing) { f.idle = false; alarm(n, f); } else continue; }   // bekçi: yaklaşınca uyanır, ötekileri çağırır
    if (f.climbT > 0) { f.climbT -= dt; if (f.climbT <= 0) f.floor = f.toFloor; continue; }
    if (f.root > 0) continue;
    const sp = f.speed * (f.slow > 0 ? 0.45 : 1) * (ruleOf(n) === "camur" && f.floor === 0 ? 0.8 : 1) * (!f.alfa && !f.human && isWolf(f.def) && n.foes.some(q => q.alfa) ? ALFA_SPEED : 1);
    if ((f.fear ?? 0) > 0) { f.fear! -= dt; if (f.floor === pf) moveFoe(n, f, f.x - Math.sign(n.px - f.x || 1) * 60, sp * dt * 0.9, dt, foeFree(n, f)); continue; }   // ürküp kaçar
    if (!f.boss && !f.human && isWolf(f.def)) {   // yem: kurt yemeğe gider ve oyalanır
      const yem = n.baits?.find(b => b.t > 0 && b.floor === f.floor && Math.abs(b.x - f.x) < YEM_MENZIL);
      if (yem) { if (Math.abs(yem.x - f.x) > 3) moveFoe(n, f, yem.x, sp * dt, dt, foeFree(n, f)); else yem.t -= dt * 0.5; if (!(f.floor === pf && Math.abs(f.x - n.px) < 10)) continue; }
    }
    if (f.floor !== pf) {
      const gap = pf > f.floor ? f.floor : f.floor - 1; const lx = ladderAt(n.w, gap); const d = lx - f.x;
      if (Math.abs(d) > 1) moveFoe(n, f, lx, Math.min(Math.abs(d), sp * dt), dt, [-Infinity, Infinity]);
      else { f.x = lx; f.toFloor = pf > f.floor ? f.floor + 1 : f.floor - 1; f.climbT = 1.6; }
      continue;
    }
    const d = n.px - f.x; const kd = f.kind ? FOE_KINDS[f.kind] : undefined;
    if (f.boss && exposed && bossAct(n, f, dt, d)) continue;   // patronun kendine özgü saldırı kalıpları
    const blocked = fireBetween(n, f, n.px) && (!f.human || n.zones.some(z => z.kind === "buz" && z.floor === f.floor));   // arada yanan şerit var: kurt vuramaz
    if (!f.human && !f.boss && isWolf(f.def) && wolfN >= PACK_MIN && (f.q ?? 0) >= 1 && exposed && !f.over && !blocked && (f.lungeW ?? 0) <= 0 && (f.lungeT ?? 0) <= 0) {   // kanat: sıradaki kurt oyuncunun üstünden arkaya atlar
      f.flankT = (f.flankT ?? flankSecs(f.id, n.time, !!kd?.lunge)) - dt;
      if (f.flankT <= 0) { const tx = n.px + Math.sign(d || 1) * FLANK_LAND; const [flo, fhi] = foeFree(n, f);
        if ((n.lungeGap ?? 0) <= 0 && Math.abs(d) <= 40 && tx >= flo && tx <= fhi && wallBetween(n, f.floor, f.x, tx) === undefined) { f.over = true; n.lungeGap = LUNGE_GAP; f.flankX = tx; f.lungeW = 0.45; f.wind = 0.45; f.flankT = undefined; n.fx.push({ k: "flank", x: f.x, floor: f.floor }); } else f.flankT = 1.5; }
    }
    if ((kd?.lunge || f.over) && exposed) {   // yırtıcı: uzaktan hazırlanıp sıçrar (hazırlıkta "!" çıkar; atılarak sıyrılabilirsin)
      if ((f.lungeW ?? 0) > 0) { f.lungeW! -= dt; f.wind = Math.max(0, f.lungeW!); if (f.lungeW! <= 0) { f.lungeW = 0; f.lungeT = f.over ? FLANK_TIME : 0.25; n.slowT = Math.max(n.slowT, SLOWMO_TIME); n.fx.push({ k: "lunge", x: f.x, floor: f.floor }); } continue; }
      if ((f.lungeT ?? 0) > 0) { f.lungeT! -= dt; if (f.over) moveFoe(n, f, f.flankX ?? n.px, Math.min(Math.abs((f.flankX ?? n.px) - f.x), sp * 6 * dt), dt, foeFree(n, f)); else moveFoe(n, f, n.px, Math.max(0, Math.min(Math.abs(d) - 4, sp * 3.6 * dt)), dt, foeFree(n, f)); if (f.lungeT! <= 0) { f.lungeT = 0; f.over = false; f.cd = Math.max(f.cd, 0.4); } continue; }
      if (f.cd <= 0 && !blocked && !f.over && (n.lungeGap ?? 0) <= 0 && Math.abs(d) > 9 && Math.abs(d) <= 28) { f.lungeW = 0.32; f.wind = 0.32; n.lungeGap = LUNGE_GAP; continue; }
    }
    if (Math.abs(d) > reachOf(f)) { f.wind = 0; moveFoe(n, f, n.px, Math.min(Math.abs(d) - (reachOf(f) - 0.5), sp * dt), dt, foeFree(n, f)); }
    else if (!blocked && ((f.wind ?? 0) > 0 || (f.cd <= 0 && exposed))) { if ((f.wind ?? 0) <= 0) { f.wind = kd?.wind ?? 0.45; continue; } f.wind! -= dt; if (f.wind! > 0) continue; f.wind = 0; f.cd = kd?.cd ?? 1.5; f.strikeT = STRIKE_TIME + RECOVER_TIME; if (!exposed) continue;
      if (n.dashT > 0 || (n.moving && n.rng.chance(60))) { n.fx.push({ k: "dodge", x: n.px, floor: n.floor }); continue; }   // koşarken yanından sıyrılırsın
      if ((n.yuksek ?? 0) > 0) { n.fx.push({ k: "dodge", x: n.px, floor: n.floor }); continue; }   // kaya sütununun üstündesin: ulaşamaz
      const dm = f.dmg * zorluk(n.durum).hasar * Math.max(0.35, 1 - n.armor / 40); n.hp -= dm; n.fx.push({ k: "hurt", dmg: Math.round(dm) }); }
  }
  separateFoes(n);
  // baskın bitti mi: hazırlıkla kazandıysan (az can kaybı) ödül; kaçarak kazanırsan ödül az ya da yok
  if (n.raidIds.length && !n.foes.some(f => n.raidIds.includes(f.id))) { const loss = Math.max(0, (n.raidHp0 - n.raidMin) / n.maxHp); const b = raidBonus(n.site.tier, n.wave, loss); n.raidIds = [];
    if (b?.label === _t("Temiz savunma")) n.temiz = (n.temiz ?? 0) + 1;   // temiz savunma dünya borcunu öder
    if (b) { n.money += b.money; n.fx.push({ k: "clean", label: b.label, money: b.money, x: n.px, floor: n.floor }); } }
  if (n.hp <= 0) { n.hp = 0; n.phase = "over"; n.result = "dead"; return; }
  // köpek: yanında durur, arada çıkıp düşmanla dövüşür
  const dg = n.dog;
  if (dg) {
    dg.moving = false; dg.cd -= dt; dg.t -= dt;
    if (dg.state === "yanda") {
      if (dg.floor !== n.floor && !n.climbing) { dg.lag += dt; if (dg.lag > 1.5) { dg.floor = n.floor; dg.x = n.px; dg.lag = 0; } } else dg.lag = 0;
      const want = n.px - n.face * 7; const d = want - dg.x; if (Math.abs(d) > 1.5 && dg.floor === n.floor) { dg.x += Math.sign(d) * Math.min(Math.abs(d), 26 * dt); dg.face = d > 0 ? 1 : -1; dg.moving = true; }
      if (dg.t <= 0) { const tgt = n.foes.find(f => f.floor === dg.floor); if (tgt) { dg.state = "av"; dg.t = 9; } else dg.t = 3; }
    } else if (dg.state === "av") {
      const tgt = n.foes.filter(f => f.floor === dg.floor && f.climbT <= 0).sort((a, b) => Math.abs(a.x - dg.x) - Math.abs(b.x - dg.x))[0];
      if (!tgt || dg.t <= 0) { dg.state = "don"; dg.t = 6; }
      else { const d = tgt.x - dg.x; dg.face = d > 0 ? 1 : -1;
        if (Math.abs(d) > 4) { dg.x += Math.sign(d) * Math.min(Math.abs(d) - 3, 30 * dt); dg.moving = true; }
        else if (dg.cd <= 0) { dg.cd = 0.9; hurtFoe(n, tgt, (3 + n.dogBond / 20) * n.dogMul * (1 + n.wave * 0.05), false, false, true); tgt.slow = Math.max(tgt.slow, 0.8); n.fx.push({ k: "bite", x: tgt.x, floor: tgt.floor }); } }
    } else {
      const d = n.px - dg.x; if (Math.abs(d) > 3 && dg.floor === n.floor) { dg.x += Math.sign(d) * Math.min(Math.abs(d), 28 * dt); dg.face = d > 0 ? 1 : -1; dg.moving = true; } else { dg.state = "yanda"; dg.t = 14; }
      if (dg.t <= 0) { dg.state = "yanda"; dg.t = 14; dg.floor = n.floor; dg.x = n.px; }
    }
  }
  // oyuncu saldırısı
  n.atkCd -= dt;
  if (n.atkCd <= 0 && !n.climbing && !n.searchId) {
    const same = n.foes.filter(f => f.floor === n.floor && f.climbT <= 0 && wallBetween(n, n.floor, n.px, f.x) === undefined).sort((a, b) => Math.abs(a.x - n.px) - Math.abs(b.x - n.px));
    const t = same[0];
    if (t) {
      const dist = Math.abs(t.x - n.px); const crit = n.rng.chance(8);
      // yay otomatik atmaz: oklar sayılı, ne zaman atacağına sen karar verirsin (ok düğmesi, shootArrow); yakındaki düşmana yalnız yakın vuruş otomatik
      if (dist <= 8) { n.atkCd = n.dual ? 0.95 : 0.85; n.atkFx = 0.25; n.face = t.x > n.px ? 1 : -1; hurtFoe(n, t, n.melee * (crit ? 1.8 : 1) * (0.9 + n.rng.next() * 0.2), crit, false, true); if (n.perks.includes("islatir") && n.foes.includes(t)) t.wet = WET_SECS; }
    }
  }
}

/* ---------- bitiş ---------- */
export interface ScavResult { asagi?: boolean; level: number; leveledUp?: number; learned: string[]; result: "exit" | "dead"; items: Record<string, number>; lostItems: Record<string, number>; money: number; dropped: Record<string, number>; minutes: number; gains: GainReport; kills: number; waves: number; searched: number; weaponParts: string[]; progress: { done: number; total: number } }
/** Harabedeki ilerlemeyi kayda yazar: sandıklar, kapılar, anahtarlar, öldürülen bekçiler, yerde kalanlar. */
function saveRun(s: GameState, n: Scav, dead: boolean) {
  const sv = harabeSave(s, n.site.id);
  for (const sp of n.spots) if (sp.stage > 0) sv.stages[sp.id] = Math.max(sv.stages[sp.id] ?? 0, sp.stage);
  sv.doors = Object.fromEntries(n.doors.filter(d => d.level > 1).map(d => [`${d.floor}:${d.x}`, d.level])); sv.opened = n.locks.filter(l => l.open).map(l => l.floor); sv.keys = [...n.keys]; sv.killed = [...n.killed];
  const ground = n.ground.map(g => ({ item: g.item, x: g.x, floor: g.floor }));
  // ölünce çanta düştüğün yerde kalır; geri gelip alabilirsin
  if (dead) for (const [item, k] of Object.entries(dusenCanta(n))) for (let i = 0; i < k; i++) ground.push({ item, x: n.px + (i % 5) * 3 - 6, floor: n.floor });
  sv.ground = ground.slice(-40); sv.picked = [...new Set([...(sv.picked ?? []), ...n.picked])];
}
/** Ölünce elde kalan (mevsime göre: Yaz hepsi, Bahar yarısı, Güz ve Kış hiçbiri) ve yerde kalan çanta. */
function kalanCanta(n: Scav): Record<string, number> {
  const ck = zorluk(n.durum).cantaKalir; const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(n.bag)) { const m = Math.floor(v * ck); if (m > 0) out[k] = m; }
  return out;
}
function dusenCanta(n: Scav): Record<string, number> {
  const kal = kalanCanta(n); const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(n.bag)) { const m = v - (kal[k] ?? 0); if (m > 0) out[k] = m; }
  return out;
}
export function finishScav(cfg: Config, s: GameState, n: Scav): ScavResult {
  const dead = n.result === "dead"; const gains: GainReport = {}; saveRun(s, n, dead);
  if (n.yemKul) removeItem(s, "peynir", n.yemKul);
  if (!dead && n.temiz) borcOde(s, n.temiz * 2);
  for (const [id, k] of Object.entries(n.matsStart)) { const used = k - (n.mats[id] ?? 0); if (used > 0) removeItem(s, id, used); }   // evden getirip harcadığın malzeme
  // okunan parşömenler ölsen de bilgi olarak kalır; harabe tamamen boşaldıysa yeniden dolar ve bir seviye zorlaşır
  buyuBosalt(s, n.kullan);
  const learned = n.learned.filter(id => discover(s, id));
  const prog = siteProgress(s, n.site); let leveledUp: number | undefined; { const pr = prog; if (!dead && pr.done >= pr.total) { const sv = harabeSave(s, n.site.id); sv.level = n.level + 1; sv.readyDay = s.day + RENEW_DAYS; sv.picked = []; sv.stages = {}; sv.opened = []; sv.keys = []; sv.killed = []; leveledUp = sv.level; } }
  // ölünce çanta düşer; kolay mevsimde bir kısmı (Yaz'da hepsi) elde kalır (engine/zorluk.ts)
  const kalan = dead ? kalanCanta(n) : { ...n.bag };
  const items: Record<string, number> = kalan; if (!dead) for (const [k, v] of Object.entries(n.stash ?? {})) items[k] = (items[k] ?? 0) + v; const lostItems = dead ? dusenCanta(n) : {}; const ck = zorluk(n.durum).cantaKalir; const money = dead ? Math.floor(n.money * (0.5 + 0.5 * ck)) : n.money;
  s.money += money; const dropped: Record<string, number> = {};
  for (const [k, v] of Object.entries(items)) { const d = addItem(cfg, s, k, v); if (d) dropped[k] = d; }
  // oklar: taşıdıkların harcanır, kalan (bulunanlar dahil) çıkışta cebine döner
  if (n.bow || n.ammoStart) { const ok0 = s.inventory.ok ?? 0; const left = dead ? 0 : n.ammo; const nv = Math.max(0, ok0 - n.ammoStart + left); if (nv > 0) s.inventory.ok = nv; else delete s.inventory.ok; }
  if (n.shots) Object.assign(gains, realUse(cfg, s, "okculuk_idman", Math.min(40, n.shots), 0.05));
  // bulunan silahlar kalmaz; yalnız onu oluşturan parçalardan biri cebe girer
  const weaponParts: string[] = [];
  if (!dead) for (const id of n.foundWeapons) { const w = FOUND_WEAPONS.find(x => x.id === id)!; const part = w.parts[Math.floor(Math.abs(Math.sin(n.seed + id.length)) * w.parts.length) % w.parts.length]; if (!addItem(cfg, s, part, 1)) weaponParts.push(part); }
  applyGain(cfg, s, "analiz", 0.05 + n.searched * 0.03, gains); applyGain(cfg, s, "gorus", 0.03 + n.searched * 0.02, gains); applyGain(cfg, s, "stres", 0.1 + n.wave * 0.04, gains);
  const k = 1.4 * n.tr.hp; s.hp = dead ? yenilgiCan(s, maxHp(cfg, s), Math.max(1, Math.round(n.maxHp / k * 0.2))) : Math.max(1, Math.min(maxHp(cfg, s), Math.round(n.hp / k)));   // harabede can 1,4 kat (dayanmayla daha çok) ölçeklidir
  const minutes = Math.min(120, 20 + Math.round(n.time / 3)); s.minute = Math.min(DAY_MINUTES, s.minute + minutes);
  yor(s, SCAV_ENERGY - Math.min(12, n.wave * 2)); aciktir(s, 5);
  return { asagi: n.asagi, level: n.level, leveledUp, learned, result: n.result ?? "exit", items, lostItems, money, dropped, minutes, gains, kills: n.kills, waves: n.wave, searched: n.searched, weaponParts, progress: prog };
}

/** Harabede yara sar: önce çantadan, yoksa cebinden; can 1,4 kat ölçeklidir. */
export function healRun(cfg: Config, s: GameState, n: Scav, id: string): { ok: boolean; healed?: number } {
  const h = healOf(cfg, id); if (!h || n.phase !== "play" || n.hp >= n.maxHp) return { ok: false };
  if (n.bag[id] > 0) { n.bag[id]--; if (n.bag[id] <= 0) delete n.bag[id]; }
  else if ((s.inventory[id] ?? 0) > 0 && (!n.carry || (n.carry[id] ?? 0) > 0)) { s.inventory[id]--; if (s.inventory[id] <= 0) delete s.inventory[id]; if (n.carry) { n.carry[id]--; if (n.carry[id] <= 0) delete n.carry[id]; } }
  else return { ok: false };
  const before = n.hp; n.hp = Math.min(n.maxHp, n.hp + healPower(cfg, s, id) * 1.4 * n.tr.hp); const g: GainReport = {}; applyGain(cfg, s, "ilk_yardim", 0.3, g); return { ok: true, healed: Math.round(n.hp - before) };
}
export const healItemsAvailable = (s: GameState, n: Scav) => HEAL_IDS.map(id => ({ id, n: (n.bag[id] ?? 0) + (n.carry ? Math.min(n.carry[id] ?? 0, s.inventory[id] ?? 0) : (s.inventory[id] ?? 0)) })).filter(x => x.n > 0);

/* ---------- çevre büyüsü: harabede ısı bağları (kural engine/bag.ts; altıgen savaş, barikat ve nöbet aynı) ---------- */
/** Bağın uzanabildiği mesafe (harabe birimi); başka kattaki şeye kat başına KAT_BIRIM eklenir. */
export const SCAV_MENZIL = 30, KAT_BIRIM = 40;
const OBJ_CINS: Partial<Record<ObjKind, Cins>> = { su: "su", camur: "camur", yag: "yag", barut: "barut" };
/** Bağlanabilen her şey: sen, fıçılar (su, çamur, yağ, barut), yere dökülmüş su ve çamur, düşmanlar. y = kat × KAT_BIRIM. */
export function scavDugumler(n: Scav): Dugum[] {
  const out: Dugum[] = [{ id: "ben", cins: "ben", x: n.px, y: n.floor * KAT_BIRIM }];
  for (const o of n.objs) { const c = OBJ_CINS[o.kind]; if (c && !o.gone && o.fuse === undefined) out.push({ id: "o" + o.id, cins: c, x: o.x, y: o.floor * KAT_BIRIM, ad: OBJ_INFO[o.kind].name }); }
  for (const z of n.zones) if (z.kind === "su" || z.kind === "camur") out.push({ id: "z" + z.id, cins: z.kind, x: z.x, y: z.floor * KAT_BIRIM, ad: z.kind === "su" ? _t("Dökülen su") : _t("Dökülen çamur") });
  for (const f of n.foes) if (f.hp > 0 && f.climbT <= 0) out.push({ id: "f" + f.id, cins: "dusman", x: f.x, y: f.floor * KAT_BIRIM });
  return out;
}
const scavUzak = (a: Dugum, b: Dugum) => Math.hypot(a.x - b.x, a.y - b.y);
export function scavBagKur(s: GameState, n: Scav, a: string, b: string) { n.ag ??= yeniAg(); return bagKur(s, n.ag, scavDugumler(n), a, b, scavUzak, SCAV_MENZIL); }
export function scavBagDenetle(n: Scav) { return n.ag ? bagDenetle(n.ag, scavDugumler(n), scavUzak, SCAV_MENZIL) : 0; }
function scavBedel(n: Scav, kind: string, dmg: number) {
  const s = n.durum; if (!s || !n.ag) return;
  const bd = bedelOde(s, n.ag, scavDugumler(n), kind); if (!bd) return; const d = bd.dugum; const floor = Math.round(d.y / KAT_BIRIM);
  n.fx.push({ k: "cekis", yol: bd.yol, yon: bd.yon });
  if (bd.tur === "yanici" && bd.etki === "tutus") { const o = n.objs.find(x => "o" + x.id === d.id); if (o) hitObject(n, o, "ates"); }
  else if (bd.tur === "buyuk" && bd.tukendi && d.id.startsWith("z")) n.zones = n.zones.filter(z => "z" + z.id !== d.id);   // dökülen su ısıyı yutup buharlaştı
  else if (bd.tur === "dusman") {
    const f = n.foes.find(x => "f" + x.id === d.id);
    if (f) { if (bd.etki === "tutus") { strike(n, f, "ates", dmg * DUSMAN_YANMA); f.burn = Math.max(f.burn, 3); } else { f.slow = Math.max(f.slow, DUSMAN_DONMA); f.root = Math.max(f.root, 0.8); } }
  }
  n.fx.push({ k: "bag", x: d.x, floor, etki: bd.tur === "buyuk" || (bd.tur === "yanici" && bd.etki === "don") ? "yut" : bd.etki, metin: bd.metin });
}
