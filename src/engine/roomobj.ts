// Harabe taktiği: oda nesneleri ve kurt sürüsü. Saf kural dosyası (DOM yok); işleyiş scavenge.ts içinde.
// Oyuncunun odayı okuması beklenir: avize, barut ve yağ/çamur/su fıçıları vardır; ok ya da büyüyle vurulunca ya da yanan bir şey değince tepki verir.
// Not yok: nesneler çizimden tanınır, oyuncu keşfeder.
import { _t } from "../i18n";
import type { Rng } from "./rng";

export type ObjKind = "avize" | "barut" | "yag" | "camur" | "su";
export interface RoomObj { id: number; kind: ObjKind; x: number; floor: number; gone?: boolean; fuse?: number }
/** Yere dökülen şerit: yağ (kaydırır, tutuşur), çamur (yavaşlatır), su (ıslatır), ateş (yanan yağ: yaklaşılmaz, yakar). */
export type ZoneKind = "yag" | "camur" | "su" | "ates" | "buz";
export interface Zone { id: number; kind: ZoneKind; x: number; floor: number; r: number; t: number; pow?: number }

export const OBJ_INFO: Record<ObjKind, { name: string; hint: string; high: boolean }> = {
  avize: { name: _t("Avize"), hint: _t("ipini vur: düşer"), high: true },
  barut: { name: _t("Barut fıçısı"), hint: _t("ok ya da ateş: patlar"), high: false },
  yag: { name: _t("Yağ fıçısı"), hint: _t("kaydırır, ateşle yanar"), high: false },
  camur: { name: _t("Çamur fıçısı"), hint: _t("yavaşlatır"), high: false },
  su: { name: _t("Su fıçısı"), hint: _t("ıslatır: şimşek iyi, ateş kötü"), high: false },
};

export const AVIZE_R = 9, AVIZE_MUL = 5, AVIZE_ROOT = 2.2, AVIZE_PLAYER = 0.15;       // düşünce: yarıçap, hasar (oyuncu hasarı × çarpan), sersemletme, oyuncuya can oranı
export const BARUT_R = 16, BARUT_MUL = 7, BARUT_FUSE = 0.25, BARUT_PLAYER = 0.2, BARUT_DOOR = 400;   // patlayınca: yarıçap, hasar, zincir gecikmesi, oyuncuya can oranı, kapıya hasar
export const ZONE_R = 7;
export const ZONE_SECS: Record<ZoneKind, number> = { yag: 999, camur: 30, su: 30, ates: 6, buz: 9 };
/** Duvar büyüsü (ateş/buz duvarı): oyuncunun önüne uzun bir şerit kurar; uzunluk 14 + duvar gücü × 3 (siege.ts wallLen ile aynı), en az WALL_GAP uzakta. Ateş duvarı yanan şerittir (7 sn), buz duvarı kurtları durdurur. */
export const wallLength = (wall: number) => 14 + wall * 3;
export const WALL_GAP = 8, WALL_FIRE_SECS = 7;
export const FIRE_DPS = 0.35;            // yanan şeritte duran: saniyede n.dmg × bu
export const SLIP_SECS = 0.9, SLIP_COOLDOWN = 3;   // yağda kayan düşman bu kadar yere düşer, sonra bu kadar süre bir daha kaymaz
export const MUD_PLAYER = 0.55, OIL_PLAYER = 0.75;  // oyuncunun yürüme çarpanı
export const OBJ_BAND: Record<"low" | "high", [number, number]> = { low: [-0.05, 0.35], high: [0.5, 0.9] };   // vurulabilir yükseklik (kat cinsinden)

export type Cause = "ok" | "ates" | "simsek" | "buz" | "camur" | "sarmasik" | "karga" | "kilic" | "su" | "kaya" | "ruzgar" | "perde" | "patlama" | "alev";
export type Reaction = "dus" | "patla" | "dok" | "yan" | null;
/** Bir nesneye ne vurursa ne olur. Avize: her şey ipini koparır. Barut: ateş, şimşek, ok, patlama, alev. Yağ: ateşle tutuşur, değilse dökülür. Çamur/su: dökülür. */
export function reaction(kind: ObjKind, by: Cause): Reaction {
  const fire = by === "ates" || by === "alev" || by === "patlama";
  if (kind === "avize") return "dus";
  if (kind === "barut") return fire || by === "simsek" || by === "ok" ? "patla" : null;
  if (kind === "yag") return fire ? "yan" : "dok";
  return "dok";
}
export const bandOf = (kind: ObjKind): [number, number] => OBJ_BAND[OBJ_INFO[kind].high ? "high" : "low"];
export const inObjBand = (kind: ObjKind, rel: number) => { const [a, b] = bandOf(kind); return rel >= a && rel <= b; };

/** Şerit etkisi (düşman başına): yavaşlama süresi, ıslaklık, kayma, yanma. */
export function zoneEffect(kind: ZoneKind): { slow?: number; wet?: boolean; slip?: boolean; burn?: boolean } {
  if (kind === "yag") return { slow: 0.25, slip: true };
  if (kind === "camur") return { slow: 0.3, wet: true };
  if (kind === "su") return { wet: true };
  if (kind === "buz") return {};
  return { burn: true };
}

export interface PlaceArgs { rooms: number; edges: number[]; floors: number; tier: number; free: (floor: number) => [number, number]; avoid: (floor: number, x: number) => boolean; rng: Rng }
const KINDS: [ObjKind, number][] = [["avize", 24], ["barut", 22], ["yag", 20], ["su", 18], ["camur", 16]];
/** Odalara nesne koyar: oda başına ~%45 (zorlukla artar), geniş salonda iki. Ayrı tohum kullanılır, yerleşim değişmez. */
export function placeObjects(a: PlaceArgs): RoomObj[] {
  const out: RoomObj[] = []; let id = 7000; const total = KINDS.reduce((s, [, w]) => s + w, 0);
  for (let f = 0; f < a.floors; f++) {
    const [lo, hi] = a.free(f);
    for (let k = 0; k < a.rooms; k++) {
      const x0 = Math.max(lo, a.edges[k] + 9), x1 = Math.min(hi, a.edges[k + 1] - 9); if (x1 - x0 < 14) continue;
      const wide = a.edges[k + 1] - a.edges[k] >= 100; const cnt = (a.rng.chance(45 + a.tier * 5) ? 1 : 0) + (wide && a.rng.chance(60) ? 1 : 0);
      for (let c = 0; c < cnt; c++) {
        let r = a.rng.next() * total; let kind: ObjKind = "barut"; for (const [kd, w] of KINDS) { if (r < w) { kind = kd; break; } r -= w; }
        let x = x0 + a.rng.next() * (x1 - x0);
        for (let t = 0; t < 30 && (a.avoid(f, x) || out.some(o => o.floor === f && Math.abs(o.x - x) < 14)); t++) x = x0 + a.rng.next() * (x1 - x0);
        if (a.avoid(f, x) || out.some(o => o.floor === f && Math.abs(o.x - x) < 14)) continue;
        out.push({ id: id++, kind, x, floor: f });
      }
    }
  }
  return out;
}

/* ---------- kurt sürüsü ---------- */
export const PACK_MIN = 3;               // uyanık kurt sayısı bu kadar ya da fazlaysa sürü gibi davranırlar
export const ALFA_SPEED = 1.12;          // alfa yaşadıkça öteki kurtlar bu kadar hızlı
export const FEAR_SECS = 2.5;            // alfa düşünce sürü dağılır: kaçış süresi
export const FIRE_RECOIL = 1.0;          // ateş büyüsü vurunca kurt geri sıçrar
export const isWolf = (def: string) => def.includes("kurt");
/** Sürünün alfası: en canlı kurt (eşitse ilk doğan). */
export function pickAlfa<T extends { id: number; max: number }>(wolves: T[]): T | undefined {
  return [...wolves].sort((a, b) => b.max - a.max || a.id - b.id)[0];
}
/** Kanat atma (arkadan dolanma) beklemesi: sıradaki kurt bu sürede bir kez oyuncunun üstünden atlayıp arkaya geçer. Hızlı çeşit daha sık. */
export const flankSecs = (id: number, t: number, fast: boolean) => (fast ? 3.5 : 6) + (((id * 37 + Math.floor(t)) % 40) / 10);
export const FLANK_LAND = 6;             // arkaya iniş mesafesi
export const FLANK_TIME = 0.55;          // atlayış süresi

/* ---------- hazırlık ve baskın ---------- */
/** Atılma "soluk" haklarıyla çalışır: DASH_MAX hak, her biri DASH_REGEN sn'de dolar. Ardışık atılmalar arası kısa bekleme DASH_COOLDOWN. Hak bitince atılamazsın. */
export const DASH_MAX = 3, DASH_REGEN = 4.5;
/** Sürüde sıçramalar art arda gelir, aynı anda değil: biri hazırlanınca ötekiler bu kadar (oyun sn) bekler. Kaçışı tek atılmayla çözemezsin. */
export const LUNGE_GAP = 0.75;
/** Baskının nereden geleceği önceden bellidir (hazırlık süresinde görünür): tohum ve dalga sayısından türer, rastgele sayı çekmez. */
export function raidPlan(seed: number, wave: number, floors: number): { side: -1 | 1; floor: number } {
  const h = Math.imul((seed | 0) ^ Math.imul(wave + 1, 0x9e3779b1), 0x85ebca6b) >>> 0;
  return { side: (h & 1) ? 1 : -1, floor: Math.floor(h / 2) % Math.max(1, floors) };
}
export const RAID_PLANNED = 0.75;        // baskındaki düşmanların bu oranı planlanan yerden gelir, kalanı rastgele
/** Baskın bitince oyuncunun kaybı (can oranı): ≤ CLEAN_LOSS "temiz savunma" (tam ödül), ≤ OK_LOSS "savundun" (yarım), fazlası ödülsüz. */
export const CLEAN_LOSS = 0.15, OK_LOSS = 0.4;
export const raidBonus = (tier: number, wave: number, loss: number) => { const full = Math.max(2, Math.round((6 + 4 * tier) * (1 + 0.15 * wave) * 0.4));   /* harabe bakırı bilerek az (LOOT_MONEY) */ return loss <= CLEAN_LOSS ? { label: _t("Temiz savunma"), money: full } : loss <= OK_LOSS ? { label: _t("Savundun"), money: Math.round(full / 2) } : null; };
