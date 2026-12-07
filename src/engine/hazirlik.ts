// Köyün hazırlıkları (Bölüm 1, büyüsüz dönem): Taşpınar'daki ayak işleri kurtlara karşı kalıcı bir hazırlık bırakır.
// Güçsüz başlayan oyuncu büyü gelmeden önce emekle güçlenir: Kemal silahını biler, Veli kazık verir, Fadime köz, Elif'in keçisi iz okumayı öğretir.
// Saf kural dosyası (DOM yok). Etkiler tek yerde: silah (gear.ts honeMul), kazık (engineering.ts barricadeCount), meşale ve keşif (combat.ts).
// Dört savaş sahnesi silahı ve kazığı aynı fonksiyonlardan okur; meşale ve keşif yalnız altıgen savaşın hazırlık ekranında vardır.
import type { GameState } from "./state";

export type HazirlikId = "bileme" | "tahta" | "kor" | "iz" | "merhem";
export interface Hazirlik { id: HazirlikId; gorev: string; kimden: string; ad: string; etki: string }
export const HAZIRLIKLAR: readonly Hazirlik[] = [
  { id: "kor", gorev: "t_firin", kimden: "Fadime", ad: "Fırının közü", etki: "Gece savaşında meşale bedava." },
  { id: "bileme", gorev: "t_demir", kimden: "Kemal", ad: "Bilenmiş silah", etki: "Silah hasarı +%15 (her savaşta)." },
  { id: "tahta", gorev: "t_dulger", kimden: "Veli", ad: "Fazla kazık", etki: "Barikatta +1 kazık." },
  { id: "iz", gorev: "t_keci", kimden: "Hasan", ad: "İz okuma", etki: "Araziyi keşfetmek zaman ve enerji almaz." },
  { id: "merhem", gorev: "t_otlar", kimden: "Zehra", ad: "Zehra'nın merhemi", etki: "İki yara merhemi." },
];
/** Kurt baskınları (content/taspinar.ts b_*): her biri hemen önceki işin hazırlığını sınar; görev kartı hangisinin sende olduğunu yazar. */
export const BASKINLAR: Record<string, readonly HazirlikId[]> = { b_kapi: ["kor"], b_agil: ["bileme"], b_bahce: ["iz", "merhem"] };
/** Sayılar yalnız burada. */
export const BILEME_KAT = 0.15, TAHTA_KAZIK = 1;

/** İş bitti ve teşekkürü alındı (teslim bekleyen iş henüz hazırlık vermez: hazırlığı veren kişidir). */
const bitti = (s: GameState, q: string) => ((s.quests?.[q]?.count ?? 0) > 0 || s.quests?.[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);
/** Bu iş bitince hangi hazırlığı bırakır (görev kartı ve ödül penceresi gösterir). */
export const isinHazirligi = (gorev: string) => HAZIRLIKLAR.find(h => h.gorev === gorev);
export const hazirlik = (id: HazirlikId) => HAZIRLIKLAR.find(h => h.id === id)!;
export const hazirlikVar = (s: GameState, id: HazirlikId) => bitti(s, hazirlik(id).gorev);
export const hazirliklar = (s: GameState) => HAZIRLIKLAR.filter(h => bitti(s, h.gorev));
/** Silah hasarına eklenen pay (honeMul içinde). */
export const bilemePay = (s: GameState) => hazirlikVar(s, "bileme") ? BILEME_KAT : 0;
/** Barikata eklenen kazık. */
export const tahtaKazik = (s: GameState) => hazirlikVar(s, "tahta") ? TAHTA_KAZIK : 0;
