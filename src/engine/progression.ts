// Gerçekçi gelişim: yaptığın şeyde gelişirsin, özellikler birbirini besler,
import { _t } from "../i18n";
import { dersUcreti } from "./dostluk";
import { borcGun } from "./borc";
import { dovmeGun } from "./tattoo";
// getiri azalır, fiziksel kazanç dinlenirken işlenir. Körelme yok: kullanılmayan beceri kaybolmaz (oyuncu kararı).
import { FEAST_BONUS } from "../content/trade";
import { besinEkle, besinCarpan, bugunBesin } from "./besin";
import type { Config } from "./config";
import { type GameState, DAY_MINUTES, log, minutesLeft, repOf } from "./state";
import { teacherOf, GAME_ITEMS } from "../content/world";
import { maxMana } from "./derived";

/** Fiziksel kategori kazançları uykuda işlenir. */
export const DEFERRED_CATEGORIES = new Set(["fiziksel"]);
const LOW_ENERGY = 25;

export interface GainReport { [attrId: string]: number }

/** Ham kazancı bir özelliğe uygular (azalan getiri dahil). Gerçekleşen kazancı döner. */
export function applyGain(cfg: Config, s: GameState, attrId: string, raw: number, report: GainReport, depth = 0): number {
  const a = cfg.attr.get(attrId); const st = s.attrs[attrId];
  if (!a || !st || raw === 0) return 0;
  const max = a.max ?? 100;
  const effective = st.level + st.pending;
  const room = Math.max(0, 1 - effective / max);
  const g = Math.min(max - effective, raw * (a.learnRate ?? 1) * Math.pow(room, a.diminish ?? 1));
  if (g <= 0) return 0;
  if (DEFERRED_CATEGORIES.has(a.cat ?? "")) st.pending += g; else { st.level += g; st.peak = Math.max(st.peak, st.level); }
  st.lastUsedDay = s.day;
  report[attrId] = (report[attrId] ?? 0) + g;
  // özellikler arası aktarım: tek adım
  if (depth === 0) for (const t of a.transfers) applyGain(cfg, s, t.to, g * t.w, report, 1);
  return g;
}

export type ActivityCheck = { ok: true; fee: number } | { ok: false; reason: string };

export function canDoActivity(cfg: Config, s: GameState, actId: string): ActivityCheck {
  const act = cfg.act.get(actId);
  if (!act) return { ok: false, reason: _t("Bilinmeyen aktivite") };
  const dur = act.duration ?? 60;
  if (dur > minutesLeft(s)) return { ok: false, reason: _t("Bugün buna vakit kalmadı") };
  const fat = act.fatigue ?? 0;
  if (fat > 0 && s.energy < Math.min(fat, 10)) return { ok: false, reason: _t("Çok yorgunsun") };
  const el = act.params?.element;
  if (typeof el === "string" && !s.knownElements.includes(el)) return { ok: false, reason: _t("Defterinde bu sayfa yok") };
  let fee = 0;
  if (act.kind === "ders") {
    const t = teacherOf(actId);
    if (!t) return { ok: false, reason: _t("Bu bölgede öğretmen yok") };
    const need = act.teacherRep ?? 0;
    const have = repOf(s, s.region, "taninirlik");
    if (have < need) return { ok: false, reason: _t`${t.name} seni tanımıyor (tanınırlık ${Math.floor(have)}/${need})` };
    fee = dersUcreti(s, t);
    if (s.money < fee) return { ok: false, reason: _t`Ders ücreti ${fee} bakır` };
  }
  if (act.kind === "kullanim") return { ok: false, reason: _t("Bu, gerçek durumda kendiliğinden gelişir") };
  return { ok: true, fee };
}

export interface ActivityResult { gains: GainReport; minutes: number; energy: number; tired: boolean; fee: number }

/** Bir oturum aktivite/ders yapar. */
export function doActivity(cfg: Config, s: GameState, actId: string, mult = 1): ActivityResult | { error: string } {
  const chk = canDoActivity(cfg, s, actId);
  if (!chk.ok) return { error: chk.reason };
  const act = cfg.act.get(actId)!;
  const tired = s.energy < LOW_ENERGY;
  const eff = mult * (tired ? 0.6 : 1) * (s.satiety < 15 ? 0.7 : 1);
  const report: GainReport = {};
  for (const g of act.gains) applyGain(cfg, s, g.attribute, g.w * eff, report);
  const minutes = act.duration ?? 60, energy = act.fatigue ?? 0;
  s.minute = Math.min(DAY_MINUTES, s.minute + minutes);
  s.energy = Math.max(0, Math.min(100, s.energy - energy));
  s.satiety = Math.max(0, s.satiety - minutes / 60 * 4 - Math.max(0, energy) * 0.3);
  s.money -= chk.fee;
  log(s, `${act.name}: ${summarize(cfg, report)}`, "gain");
  return { gains: report, minutes, energy, tired, fee: chk.fee };
}

/** Savaş gibi gerçek kullanım: aktivitenin realUse çarpanıyla, tekrar sayısı kadar. */
export function realUse(cfg: Config, s: GameState, actId: string, reps: number, scale = 1): GainReport {
  const act = cfg.act.get(actId); const report: GainReport = {};
  if (!act) return report;
  const m = (act.realUse ?? 1) * scale;
  for (let i = 0; i < reps; i++) for (const g of act.gains) applyGain(cfg, s, g.attribute, g.w * m, report);
  return report;
}

export function summarize(cfg: Config, r: GainReport, limit = 3): string {
  const parts = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, limit)
    .map(([id, v]) => `${cfg.attr.get(id)?.name ?? id} +${v < 0.1 ? v.toFixed(2) : v.toFixed(1)}`);
  return parts.join(", ") || _t("belirgin bir gelişme yok");
}

export interface SleepReport { applied: GainReport; decayed: GainReport; recovery: number; energy: number }

/** Günü bitirir: dinlenme kazancı işlenir, enerji yenilenir. Uyku hiçbir özelliği köreltmez. */
/** quality: uyunan yerin kalitesi (yatak 1, saman 0.9, çadır 0.8, açıkta 0.65). */
export function sleep(cfg: Config, s: GameState, quality = 1): SleepReport {
  // zengin sofra: o akşam kurulduysa gece işlenen gelişim fazla (para gelişime dönüşür)
  borcGun(s); dovmeGun(s);   // dünya borcu uykuda biraz erir
  const feast = s.feast === s.day ? FEAST_BONUS : 1; delete s.feast;
  const recovery = (s.satiety >= 40 ? 1 : s.satiety >= 15 ? 0.75 : 0.45) * quality * feast;
  // besleyici yiyecek: o gruptaki kazanç artar; zengin sofrayla üst üste binmez (büyüğü geçer)
  const besinNotu = feast > 1 ? "" : bugunBesin(s);
  const carpanlar = Object.fromEntries(Object.keys(s.attrs).map(id => [id, besinCarpan(s, id)])); delete s.besin;
  const besinCarpanOf = (id: string) => carpanlar[id] ?? 1;
  const applied: GainReport = {}, decayed: GainReport = {};
  for (const [id, st] of Object.entries(s.attrs)) {
    if (st.pending > 0) {
      const g = st.pending * recovery * Math.max(1, besinCarpanOf(id) / feast);
      st.level += g; st.peak = Math.max(st.peak, st.level); st.pending = 0;
      applied[id] = g;
    }
    // uyku köreltmez: dinlenme yalnız kazancı işler (oyuncu kararı)
  }
  const energy = Math.round((s.satiety >= 40 ? 100 : s.satiety >= 15 ? 85 : 65) * (0.55 + 0.45 * quality));
  s.energy = energy;
  s.mana = maxMana(cfg, s);
  s.satiety = Math.max(0, s.satiety - 30);
  s.day += 1; s.minute = 0;
  s.nightGains = { day: s.day, gains: applied };
  const parts = summarize(cfg, applied);
  log(s, recovery < 0.75 && quality >= 1 ? _t`Aç uyudun; kasların yarım dinlendi. ${parts}` : _t`İyi uyudun. Gece işlenen: ${parts}`, recovery < 1 ? "warn" : "gain");
  if (besinNotu && Object.keys(applied).length) log(s, _t`Besleyici yemekler gelişimini destekledi: ${besinNotu}.`, "gain");
  return { applied, decayed, recovery, energy };
}

/** Bu sabah görünen geceki gelişme (bugün uyanıldıysa). */
export function lastNight(s: GameState): Record<string, number> { return s.nightGains && s.nightGains.day === s.day ? s.nightGains.gains : {}; }
/** Oyunun başından bu yana gelişme: seviye − başlangıç değeri; en çok gelişenler önce. */
export function sinceStart(cfg: Config, s: GameState, limit = 3): { id: string; name: string; gain: number }[] {
  return cfg.data.attributes.map(a => ({ id: a.id, name: a.name, gain: (s.attrs[a.id]?.level ?? 0) - (a.base ?? 0) }))
    .filter(x => x.gain >= 0.05).sort((a, b) => b.gain - a.gain).slice(0, limit);
}

export function eat(s: GameState, itemId: string, satiety: number) {
  if (!s.inventory[itemId]) return false;
  s.inventory[itemId] -= 1; if (s.inventory[itemId] <= 0) delete s.inventory[itemId];
  s.satiety = Math.min(100, s.satiety + satiety);
  besinEkle(s, GAME_ITEMS[itemId]?.besin);
  s.minute = Math.min(DAY_MINUTES, s.minute + 15);
  return true;
}
