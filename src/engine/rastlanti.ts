// Rastlantı: kadim bir ahdin başı görevle gelmez; doğru yerde karşına çıkar (content/ahitler.ts AHIT_IZ).
// İki yol: Taşpınar'da etrafı ararken ("ara", engine/explore.ts) ya da uzak bir yere varınca ("var", engine/travel.ts arrive).
// Her denemede bir şans; en geç RASTLANTI_KESIN'inci denemede kesin çıkar. Çıkınca bayrak düşer, ahdin ilk sahnesi oynar.
import type { GameState } from "./state";
import type { Rng } from "./rng";
import { AHIT_IZ } from "../content/ahitler";

/** Her aramada rastlantı şansı (%). */
export const RASTLANTI_SANS = 40;
/** En geç bu aramada çıkar (şanssız oyuncu da bulur). */
export const RASTLANTI_KESIN = 3;

// ilk görev alındıysa ya da bittiyse (eski kayıt) rastlantı artık beklenmez
const basladi = (s: GameState, q: string) => (s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "aktif" || s.quests[q]?.status === "bitti";

/** Bu yerde bekleyen rastlantılar: sayfası açılmış, henüz çıkmamış, eşyası alınmamış. */
export function bekleyenIz(s: GameState, yer: string, nasil?: "ara" | "var") {
  return AHIT_IZ.filter(r => r.yer === yer && (!nasil || (r.nasil ?? "ara") === nasil) && s.story.reached.includes(r.after) && s.story.flags[r.bayrak] === undefined && !(s.relics ?? []).includes(r.nisan) && !basladi(s, r.ilk));
}
/** Etrafı ararken ya da bir yere varınca bir kez denenir: rastlantı çıktıysa ahdin kimliği döner (bayrak düşer). */
export function rastlantiDene(s: GameState, yer: string, rng: Rng, nasil: "ara" | "var" = "ara"): string | undefined {
  for (const r of bekleyenIz(s, yer, nasil)) {
    const say = "ara_" + r.bayrak; const n = (s.story.flags[say] ?? 0) + 1; s.story.flags[say] = n;
    if (n >= RASTLANTI_KESIN || rng.chance(RASTLANTI_SANS)) { s.story.flags[r.bayrak] = s.day; return r.id; }
  }
  return undefined;
}
