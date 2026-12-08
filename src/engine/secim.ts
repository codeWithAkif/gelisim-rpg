// Sahnedeki konuşma seçimlerinin sonucu: kazanç ve dostluk (content/taspinar.ts SECIM_ETKI, yan-hikaye.ts YAN_SECIM, chapters.ts ANA_SECIM).
// Final kanıtlarının sonucu engine/final.ts'te.
import type { Config } from "./config";
import type { GameState } from "./state";
import { applyGain, type GainReport } from "./progression";
import { dostArttir } from "./dostluk";
import { SECIM_ETKI } from "../content/taspinar";
import { YAN_SECIM } from "../content/yan-hikaye";
import { ANA_SECIM } from "../content/chapters";
import { inandilar } from "./final";

/** Seçimin etkisini uygular; gösterilecek kısa metni döner (etkisi yoksa undefined). Aynı seçim iki kez işlenmez. */
export function secimUygula(cfg: Config, s: GameState, flag: string): string | undefined {
  finalSecimIsle(s, flag);
  const e = SECIM_ETKI[flag] ?? YAN_SECIM[flag] ?? ANA_SECIM[flag]; if (!e || s.story.flags["secim_" + flag] !== undefined) return undefined;
  s.story.flags["secim_" + flag] = s.day;
  const g: GainReport = {};
  for (const [a, n] of Object.entries(e.gains ?? {})) applyGain(cfg, s, a, n, g);
  for (const [k, n] of Object.entries(e.dost ?? {})) dostArttir(s, k, n);
  return e.metin;
}

/** Final seçimlerinin bayrakları (seçim yazıldıktan sonra): kanıtlar yeterse "ikna_tamam" düşer (final seçeneğinin şartı ve sonrası sahnesi
 *  bunu okur, engine/final.ts); final seçilince annemin sayfalarını dinleyen Kül Ana'nın dostluğu bir kez artar. */
export function finalSecimIsle(s: GameState, flag: string) {
  const f = s.story.flags;
  if ((flag.startsWith("kanit_") || flag === "sofra_mektup") && inandilar(f)) f.ikna_tamam ??= s.day;
  if (flag.startsWith("final_") && f.kanit_3_dogru !== undefined && f.kul_ana_affi === undefined) { f.kul_ana_affi = s.day; dostArttir(s, "kulana", 2); }
}
