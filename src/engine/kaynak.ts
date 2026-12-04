// Büyünün kaynağı (rün dilindeki AL): kendi manan ya da çevre. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur.
// Çevre: büyü daha güçlü, ama her atış dünyaya borç yazar (engine/borc.ts). Seçim oyuncunundur (Büyüler sayfası), ilk kıvılcımdan sonra açılır.
import type { GameState } from "./state";

export type KaynakId = "k_mana" | "k_cevre";
export const KAYNAK_AYAR: Record<KaynakId, { ad: string; guc: number; borcOran: number; not: string }> = {
  k_mana: { ad: "Kendi manan", guc: 1, borcOran: 0, not: "Borçsuz." },
  k_cevre: { ad: "Çevre", guc: 1.25, borcOran: 0.15, not: "%25 daha güçlü; her atış borç yazar." },
};
export const kaynakAcik = (s: GameState) => s.story.reached.includes("kivilcim");
export const kaynakId = (s: GameState): KaynakId => (s.kaynak === "k_cevre" && kaynakAcik(s) ? "k_cevre" : "k_mana");
export const kaynakGuc = (s: GameState) => KAYNAK_AYAR[kaynakId(s)].guc;
/** Bir atışın dünyaya yazdığı borç (manaCost'a göre). */
export const castBorc = (s: GameState, manaCost = 0) => Math.round(manaCost * KAYNAK_AYAR[kaynakId(s)].borcOran * 10) / 10;
