// DÖN: Lonca'nın yasakladığı döngü rünü. Çevre kaynağıyla ve e_kendi sonrası açılır. Dengeli DÖN (iki VER ile borç sıfır) güçlü ve geniştir;
// dengesiz DÖN borcu katlar. Dört savaş sahnesi kuralı engine/kaynak.ts üzerinden okur; bu dosya yalnız koşulu verir (döngüsel içe aktarma olmasın diye ayrı).
import type { GameState } from "./state";
export const DON_GUC = 1.5, DON_ALAN = 1.25, DON_BORC = 2, DON_VER = 2;
export const donAcikMi = (s: GameState) => !!s.story?.reached.includes("e_kendi");
export const donSecili = (s: GameState) => !!s.don && s.kaynak === "k_cevre" && donAcikMi(s) && !!s.story.reached.includes("kivilcim");
export const donDengeli = (s: GameState) => donSecili(s) && (s.ver ?? 0) >= DON_VER;
