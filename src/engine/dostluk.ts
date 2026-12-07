// Dostluk: köylülere yardım ettikçe artar (0–10). Ustaların ders ücreti dostlukla iner, en sonda bedava olur.
import { _t } from "../i18n";
import type { GameState } from "./state";
import { log } from "./state";
import { NPCS } from "../content/world";

/** Büyü keşfedilince (kıvılcım) köylülerin tepkisi: korku (yardım azalır), uzak (indirim biter), ilgi (dostluk daha çabuk artar), sadık (değişmez). */
export type Tepki = "korku" | "uzak" | "ilgi" | "sadik" | "temkin";
export const BUYU_TEPKI: Record<string, Tepki> = { ayse: "korku", fadime: "korku", veli: "korku", kemal: "uzak", nuri: "ilgi", zehra: "temkin", hasan: "sadik", omer: "sadik" };
export const TEPKI_METIN: Record<Tepki, string> = {
  korku: _t("Büyüden korkuyor; işlerde eskisi kadar ödemiyor."), uzak: _t("Çırağa güvenmiyor artık; ders indirimi kalktı."),
  ilgi: _t("Merak ediyor; dostluğu daha çabuk artıyor."), sadik: _t("Hiç değişmedi."), temkin: _t("Temkinli ama yardım ediyor."),
};
export const buyuAcikMi = (s: GameState) => s.story.reached.includes("kivilcim");
export const tepki = (s: GameState, npc: string): Tepki | undefined => buyuAcikMi(s) ? BUYU_TEPKI[npc] : undefined;
export const DOST_ENFAZLA = 10;
/** Eşikler: 3'te ücret %25, 6'da %50, 10'da bedava. */
export const DOST_ESIK: readonly (readonly [number, number])[] = [[10, 0], [6, 0.5], [3, 0.75]];
export const dostluk = (s: GameState, npc: string) => s.dost?.[npc] ?? 0;
export function dostArttir(s: GameState, npc: string, n = 1): number {
  s.dost ??= {};
  const t = tepki(s, npc); n *= t === "ilgi" ? 1.5 : t === "korku" ? 0.5 : 1;
  const once = s.dost[npc] ?? 0, simdi = Math.max(0, Math.min(DOST_ENFAZLA, once + n));
  s.dost[npc] = simdi;
  const ad = NPCS.find(x => x.id === npc)?.name;
  if (ad && Math.floor(simdi) > Math.floor(once) && DOST_ESIK.some(([e]) => once < e && simdi >= e))
    log(s, simdi >= 10 ? _t`${ad} artık seni dostu sayıyor: dersleri bedava.` : _t`${ad} sana ders ücretinde indirim yaptı.`, "quest");
  return simdi;
}
/** Ders ücreti çarpanı: dostluk arttıkça 1 → 0,75 → 0,5 → 0. */
export function dersCarpan(s: GameState, npc: string): number {
  if (tepki(s, npc) === "uzak") return 1;
  const d = dostluk(s, npc); for (const [e, c] of DOST_ESIK) if (d >= e) return c; return 1;
}
/** Ustanın saatlik ders ücreti (bakır), dostluğa göre. */
export function dersUcreti(s: GameState, t: { id: string; fee?: number }): number {
  return Math.round((t.fee ?? 0) * dersCarpan(s, t.id) * 100) / 100;
}
export const dostRozet = (s: GameState, npc: string) => { const d = Math.floor(dostluk(s, npc)); return "♥".repeat(Math.min(5, Math.floor(d / 2))) + "♡".repeat(5 - Math.min(5, Math.floor(d / 2))); };
