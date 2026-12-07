// Dünyayı okuma: bulunduğun yerdeki rün işaretini okursun. Maddeleri bilmiyorsan okuyamazsın. Saf TS.
import { _t } from "../i18n";
import type { GameState } from "./state";
import { ISARETLER, isaret, type Isaret } from "../content/okuma";
import { matterOf, cellSpellId } from "./synthesis";
export const okundu = (s: GameState, id: string) => s.story.flags["okuma_" + id] !== undefined;
/** Yerde henüz okunmamış işaretler. */
export const isaretlerAt = (s: GameState, yer: string): Isaret[] => ISARETLER.filter(i => i.yer === yer && !okundu(s, i.id));
export const bilinmeyen = (s: GameState, i: Isaret) => i.els.filter(e => !s.knownElements.includes(e));
export function okunabilir(s: GameState, id: string): { ok: boolean; reason?: string } {
  const i = isaret(id); if (!i) return { ok: false, reason: _t("Böyle bir işaret yok.") };
  if (okundu(s, id)) return { ok: false, reason: _t("Bunu zaten okudun.") };
  if (s.location !== i.yer) return { ok: false, reason: _t("Oraya git.") };
  const b = bilinmeyen(s, i); if (b.length) return { ok: false, reason: _t("Bu işaretleri henüz tanımıyorsun.") };
  return { ok: true };
}
/** İşareti oku: bayrak düşer, işaretin gösterdiği büyü kimliği döner. */
export function oku(s: GameState, id: string): { ok: true; isaret: Isaret; buyuId: string } | { ok: false; reason: string } {
  const c = okunabilir(s, id); if (!c.ok) return { ok: false, reason: c.reason ?? "" };
  const i = isaret(id)!; const m = matterOf(i.els).matter; const b = m ? cellSpellId(m, i.bicim as never) : null; if (!b) return { ok: false, reason: _t("İşaret silinmiş.") };
  s.story.flags["okuma_" + id] = s.day; return { ok: true, isaret: i, buyuId: b };
}
export const okunanSayi = (s: GameState) => ISARETLER.filter(i => okundu(s, i.id)).length;
