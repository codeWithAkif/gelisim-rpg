// Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI).
import type { Config } from "./config";
import type { GameState } from "./state";
import { applyGain, type GainReport } from "./progression";
import { dostArttir } from "./dostluk";
import { SECIM_ETKI } from "../content/taspinar";
import { YAN_SECIM } from "../content/yan-hikaye";

/** Seçimin etkisini uygular; gösterilecek kısa metni döner (etkisi yoksa undefined). Aynı seçim iki kez işlenmez. */
export function secimUygula(cfg: Config, s: GameState, flag: string): string | undefined {
  const e = SECIM_ETKI[flag] ?? YAN_SECIM[flag]; if (!e || s.story.flags["secim_" + flag] !== undefined) return undefined;
  s.story.flags["secim_" + flag] = s.day;
  const g: GainReport = {};
  for (const [a, n] of Object.entries(e.gains ?? {})) applyGain(cfg, s, a, n, g);
  for (const [k, n] of Object.entries(e.dost ?? {})) dostArttir(s, k, n);
  return e.metin;
}
