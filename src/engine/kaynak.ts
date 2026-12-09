// Büyünün gücünün kaynağı. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur.
// Kendi manan: normal güç, bedelsiz. Çevre: sahnede ısı bağı kurulmuşsa (engine/bag.ts) büyü mana harcamaz ve CEVRE_GUC kat vurur;
// bedeli zincirin ucundaki şey öder. Eski VER/TUT/BAĞLA/EĞER/DÖN duruşları bu tek kuralla değişti.
import { dovmeCarpan } from "./tattoo";
import type { GameState } from "./state";
import { bagli, CEVRE_GUC, type BagAg } from "./bag";

/** Bütün büyülere ortak çarpan (dövmeler). */
export const kaynakGuc = (s: GameState) => dovmeCarpan(s);
/** Bu atış çevreden mi gelir? (bağ kurulmuş ve büyünün ısı yönüne uyuyor) */
export const cevredenMi = (ag: BagAg | undefined, kind: string, ben = "ben") => bagli(ag, kind, ben);
/** Atışın güç çarpanı: çevreden gelirse CEVRE_GUC. */
export const cevreCarpan = (ag: BagAg | undefined, kind: string, ben = "ben") => (cevredenMi(ag, kind, ben) ? CEVRE_GUC : 1);
/** Atışın mana bedeli: çevreden gelirse 0. */
export const atisMana = (ag: BagAg | undefined, kind: string, mana: number, ben = "ben") => (cevredenMi(ag, kind, ben) ? 0 : mana);
/** Rün çevirmeni (Büyüler sayfası) Derya'dan sonra açılır. */
export const cevirmenAcik = (s: GameState) => !!s.story?.reached.includes("k_derya");
