// Büyünün kaynağı (rün dilindeki AL): kendi manan ya da çevre. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur.
// Çevre: büyü daha güçlü, ama her atış dünyaya borç yazar (engine/borc.ts). Seçim oyuncunundur (Büyüler sayfası), ilk kıvılcımdan sonra açılır.
import { dovmeCarpan } from "./tattoo";
import type { GameState } from "./state";

export type KaynakId = "k_mana" | "k_cevre";
export const KAYNAK_AYAR: Record<KaynakId, { ad: string; guc: number; borcOran: number; not: string }> = {
  k_mana: { ad: "Kendi manan", guc: 1, borcOran: 0, not: "Borçsuz." },
  k_cevre: { ad: "Çevre", guc: 1.25, borcOran: 0.15, not: "%25 daha güçlü; her atış borç yazar." },
};
/** Rün cümlesindeki TUT ve VER'in oyundaki karşılığı (savaşta çizmeden, Büyüler sayfasından kurulan duruş).
 *  TUT: büyüyü tutarak yapmak: %20 güçlü, borç ×1.5. VER: ısıyı geri vermek: her biri gücü %10 kısar, atış borcunun yarısını öder (en çok 2). */
export const TUT_GUC = 1.2, TUT_BORC = 1.5, VER_GUC = 0.9, VER_ODEME = 0.5, VER_EN_COK = 2;
export const kaynakAcik = (s: GameState) => s.story.reached.includes("kivilcim");
export const kaynakId = (s: GameState): KaynakId => (s.kaynak === "k_cevre" && kaynakAcik(s) ? "k_cevre" : "k_mana");
const tutAcik = (s: GameState) => kaynakId(s) === "k_cevre" && !!s.tut;
const verSayi = (s: GameState) => (kaynakId(s) === "k_cevre" ? Math.max(0, Math.min(VER_EN_COK, s.ver ?? 0)) : 0);
export const kaynakGuc = (s: GameState) => dovmeCarpan(s) * KAYNAK_AYAR[kaynakId(s)].guc * (tutAcik(s) ? TUT_GUC : 1) * Math.pow(VER_GUC, verSayi(s));
/** Bir atışın dünyaya yazdığı borç (manaCost'a göre); VER'ler yarısına kadar öder, en az 0. */
export const castBorc = (s: GameState, manaCost = 0) => {
  const ham = manaCost * KAYNAK_AYAR[kaynakId(s)].borcOran * (tutAcik(s) ? TUT_BORC : 1);
  return Math.round(Math.max(0, ham * (1 - VER_ODEME * verSayi(s))) * 10) / 10;
};
/** DÖN, Lonca'nın yasakladığı rün: kendi rününü yazınca (e_kendi) çözülür. */
export const donAcik = (s: GameState) => s.story.reached.includes("e_kendi");
