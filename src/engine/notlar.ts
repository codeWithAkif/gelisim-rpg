// Defterin kenar notları: koşulu sağlanan not bir kez düşülür, günlüğe yazılır. Saf (DOM yok).
import { _t } from "../i18n";
import type { GameState } from "./state";
import { log } from "./state";
import { NOTLAR, type Not } from "../content/notlar";

/** Yeni düşen notları işler ve döndürür (her çağrıda bir kez). */
export function notlariIsle(s: GameState): Not[] {
  s.notlar ??= {}; const yeni: Not[] = [];
  for (const n of NOTLAR) if (!(n.id in s.notlar) && n.ne(s)) { s.notlar[n.id] = s.day; yeni.push(n); log(s, _t`Kenar notu: ${n.metin}`, "info"); }
  return yeni;
}
export const notListesi = (s: GameState) => NOTLAR.filter(n => s.notlar && n.id in s.notlar).sort((a, b) => (s.notlar![a.id] - s.notlar![b.id]));
