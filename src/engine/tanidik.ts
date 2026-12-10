// Defterdeki Tanıdıklar: kim görünür, kim tanınır. Kural tek yerde (ui/screens.ts defterScreen okur).
// - Tanıştığın kişi (metNpcs: görev verdi, sahnede karşılaştınız) her zaman adıyla görünür.
// - Ünle tanınan kişi (minRep'i olan: muhtar, şifacı, usta…) bölgede "?" olarak bekler; ünün yetince adı açılır.
// - Ünle tanınmayan kişi (minRep'i yok: fırıncı, değirmenci, başka köyün muhtarı…) tanışmadan listede hiç görünmez.
import type { Npc } from "../content/world";
import type { GameState } from "./state";

export type TanidikDurum = "tanidik" | "bilinmiyor" | "gizli";
export function tanidikDurum(s: GameState, n: Npc, un: number, bolge: string): TanidikDurum {
  if (s.metNpcs.includes(n.id)) return "tanidik";
  if ((n.region ?? "taspinar") !== bolge || n.minRep === undefined) return "gizli";
  return un >= n.minRep ? "tanidik" : "bilinmiyor";
}
