// Yolculuk: yerler arası en kısa yol, süre ve yorgunluk. Yürümek bacağı ve dayanıklılığı geliştirir.
import { _t } from "../i18n";
import type { Config } from "./config";
import { type GameState, DAY_MINUTES, log, minutesLeft } from "./state";
import { applyGain, type GainReport } from "./progression";
import { PLACES, ROADS, NPC_PLACE, ACTIVITY_PLACES, type Place } from "../content/map";
import { teacherOf } from "../content/world";
import { markSeen, isSeen } from "./explore";
import { atHiz } from "./at";
import { aciktir, yor } from "./yemek";
import { Rng } from "./rng";
import { rastlantiDene } from "./rastlanti";

export const place = (id: string) => PLACES.find(p => p.id === id);
export const here = (s: GameState): Place => place(s.location) ?? PLACES[0];
const len = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** Harita birimi → dakika (yayladan meydana yaklaşık bir saat). */
export const MIN_PER_UNIT = 0.36;

/** Yer açık mı: bölüm kilidi olan yerler hikâyede o sayfaya ulaşınca açılır. */
export function isOpen(p: Place, s?: GameState) { return !p.unlock || !!s?.story.reached.includes(p.unlock); }
/** Bir yere varmak: konum, bölge, görülen yerler ve "buraya gittim" kaydı. */
export function arrive(s: GameState, to: string) {
  const p = place(to); s.location = to; markSeen(s, to);
  if (p) s.region = p.region;
  s.story.flags["v_" + to] ??= s.day;
  rastlantiDene(s, to, new Rng((s.seed * 53 + s.day * 811 + Math.round(s.minute) * 17) | 0), "var");   // ahdin başı varınca çıkabilir
}

/** En kısa yol: yer sırası ve çizilecek noktalar. */
export function route(from: string, to: string, s?: GameState): { places: string[]; pts: [number, number][]; length: number } | null {
  const dist = new Map<string, number>([[from, 0]]); const prev = new Map<string, { via: string; road: (typeof ROADS)[number]; rev: boolean }>();
  const open = new Set(PLACES.filter(p => isOpen(p, s)).map(p => p.id)); open.add(from); open.add(to);
  const q = [from]; const done = new Set<string>();
  while (q.length) {
    q.sort((a, b) => dist.get(a)! - dist.get(b)!); const cur = q.shift()!; if (done.has(cur)) continue; done.add(cur);
    if (cur === to) break;
    for (const r of ROADS) {
      const next = r.a === cur ? r.b : r.b === cur ? r.a : null;
      if (!next || !open.has(next) || done.has(next)) continue;
      const d = dist.get(cur)! + len(r.pts);
      if (d < (dist.get(next) ?? Infinity)) { dist.set(next, d); prev.set(next, { via: cur, road: r, rev: r.b === cur }); q.push(next); }
    }
  }
  if (!dist.has(to)) return null;
  const places = [to]; const pts: [number, number][] = [];
  let k = to;
  while (k !== from) { const p = prev.get(k)!; const seg = p.rev ? [...p.road.pts].reverse() : p.road.pts; pts.unshift(...seg.slice(1)); places.unshift(p.via); k = p.via; }
  pts.unshift(place(from) ? [place(from)!.x, place(from)!.y] : [0, 0]);
  return { places, pts, length: dist.get(to)! };
}

export interface TravelPlan { ok: boolean; reason?: string; minutes: number; energy: number; pts: [number, number][] }
export function planTravel(cfg: Config, s: GameState, to: string): TravelPlan {
  const p = place(to);
  if (!p) return { ok: false, reason: _t("Böyle bir yer yok"), minutes: 0, energy: 0, pts: [] };
  if (!isOpen(p, s)) return { ok: false, reason: _t`${p.chapter ?? _t("İleride")} açılacak`, minutes: 0, energy: 0, pts: [] };
  if (to === s.location) return { ok: false, reason: _t("Zaten buradasın"), minutes: 0, energy: 0, pts: [] };
  if (!isSeen(s, to)) return { ok: false, reason: _t("Henüz bilmediğin bir yer"), minutes: 0, energy: 0, pts: [] };
  const r = route(s.location, to, s); if (!r) return { ok: false, reason: _t("Oraya yol yok"), minutes: 0, energy: 0, pts: [] };
  const speed = 1 + ((s.attrs.bacak?.level ?? 10) - 10) / 80 + ((s.attrs.kardiyo?.level ?? 10) - 10) / 160;
  const at = atHiz(s);   // atla daha kısa ve daha az yorucu
  const minutes = Math.max(5, Math.round(r.length * MIN_PER_UNIT / speed * at.sure));
  const energy = Math.round(minutes / 60 * 5 * 10 * at.enerji) / 10;
  if (s.session) return { ok: false, reason: _t("Çalışırken yola çıkamazsın"), minutes, energy, pts: r.pts };
  if (s.journey) return { ok: false, reason: _t("Zaten yoldasın"), minutes, energy, pts: r.pts };
  if (minutes > minutesLeft(s)) return { ok: false, reason: _t("Bu saatte oraya varamazsın; önce uyu"), minutes, energy, pts: r.pts };
  if (energy > s.energy) return { ok: false, reason: _t("Yürüyecek gücün yok"), minutes, energy, pts: r.pts };
  return { ok: true, minutes, energy, pts: r.pts };
}

export function travel(cfg: Config, s: GameState, to: string): { gains: GainReport; minutes: number } | null {
  const p = planTravel(cfg, s, to); if (!p.ok) return null;
  const h = p.minutes / 60; const gains: GainReport = {};
  applyGain(cfg, s, "bacak", 0.15 * h, gains); applyGain(cfg, s, "kardiyo", 0.1 * h, gains); applyGain(cfg, s, "mekansal", 0.05 * h, gains);
  s.minute = Math.min(DAY_MINUTES, s.minute + p.minutes);
  yor(s, p.energy); aciktir(s, h * 4);
  arrive(s, to);
  log(s, _t`Vardın: ${place(to)!.name} (${p.minutes} dk yol).`, "info");
  return { gains, minutes: p.minutes };
}

/** Bir çalışma bu yerde yapılabilir mi? Değilse nereye gitmeli. */
export function activityPlace(actId: string): string[] | null {
  const t = teacherOf(actId);
  if (t) return [NPC_PLACE[t.id]];
  return ACTIVITY_PLACES[actId] ?? null;
}
/** Bir çalışmanın yapıldığı yerlerden en az biri açık mı? Yeri olmayan her yerde yapılır. */
export function activityOpen(s: GameState, actId: string): boolean {
  const ps = activityPlace(actId); if (!ps) return true;
  return ps.some(id => { const p = place(id); return !!p && isOpen(p, s); });
}
/** Bu çalışma şu an bulunduğun yerde yapılabilir mi? (yeri olmayan her yerde) */
export function activityHere(s: GameState, actId: string): boolean {
  const ps = activityPlace(actId); return !ps || ps.includes(s.location);
}
export function npcHere(s: GameState, npcId: string) { return NPC_PLACE[npcId] === s.location; }
export function peopleAt(placeId: string) { return Object.entries(NPC_PLACE).filter(([, p]) => p === placeId).map(([n]) => n); }
