// Eski DÖN rününün oyundaki izi: Lonca'nın yasakladığı şey artık bedeli canlı bir düşmana yıkmak (engine/bag.ts üçüncü bağ).
// İlk kez yapılınca story.flags.don_ilk yazılır; final "Borcu herkese yay" ve kendi dövme tavanı bu bayrağı okur.
import type { GameState } from "./state";
export const donAcikMi = (s: GameState) => !!s.story?.reached.includes("e_kendi");
