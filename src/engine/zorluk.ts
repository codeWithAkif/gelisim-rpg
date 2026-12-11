// Zorluk: dört mevsim. Güz bugünkü (eski) oyundur; Yaz ve Bahar kolaylaştırır, Kış sertleştirir.
// Hikâye, ödül ve fiyat değişmez; yalnız tehlike ve dayanıklılık. Kural tek yerde: dört savaş sahnesi
// (altıgen savaş, barikat, nöbet, harabe) düşman canını, hasarını ve sayısını buradan okur. DOM yok.
import { _t } from "../i18n";
import type { GameState } from "./state";

export type Zorluk = "yaz" | "bahar" | "guz" | "kis";
export interface ZorlukAyar {
  id: Zorluk; ad: string; not: string;
  /** düşmanın oyuncuya (ve yanındakilere) verdiği hasar */ hasar: number;
  /** düşman canı */ can: number;
  /** gerçek zamanlı sahnelerde (barikat, nöbet, harabe baskını) gelen düşman sayısı */ sayi: number;
  /** açlık ve yorgunluk hızı */ aclik: number;
  /** mini oyunların hata payına eklenen kolaylık (ease) */ pay: number;
  /** yenilince canın en çok kaçta kaçıyla kalkılır (0: 1 can, eskisi gibi) */ kalkCan: number;
  /** harabede ölünce çantanın ne kadarı (ve bakırın) elde kalır (0: eskisi gibi düşer) */ cantaKalir: number;
}
export const ZORLUKLAR: Record<Zorluk, ZorlukAyar> = {
  yaz: { id: "yaz", ad: _t("Yaz"), not: _t("Yol açık, kurtlar uzakta. Hikâyeyi rahat okumak isteyene."), hasar: 0.6, can: 0.7, sayi: 0.7, aclik: 0.7, pay: 0.15, kalkCan: 0.5, cantaKalir: 1 },
  bahar: { id: "bahar", ad: _t("Bahar"), not: _t("Soğuk uzakta, ocak sıcak. Dengeli bir yolculuk."), hasar: 0.8, can: 0.85, sayi: 0.85, aclik: 0.85, pay: 0.07, kalkCan: 0.25, cantaKalir: 0.5 },
  guz: { id: "guz", ad: _t("Güz"), not: _t("Kış yaklaşıyor; her öğün, her dal hesapta."), hasar: 1, can: 1, sayi: 1, aclik: 1, pay: 0, kalkCan: 0, cantaKalir: 0 },
  kis: { id: "kis", ad: _t("Kış"), not: _t("Kışın en karanlık günleri. Hata affetmez."), hasar: 1.25, can: 1.2, sayi: 1.2, aclik: 1.15, pay: -0.07, kalkCan: 0, cantaKalir: 0 },
};
export const ZORLUK_SIRA: Zorluk[] = ["yaz", "bahar", "guz", "kis"];
/** Kayıttaki zorluk; eski kayıtlar Güz (bugünkü oyun). */
export const zorluk = (s: Pick<GameState, "zorluk"> | undefined): ZorlukAyar => ZORLUKLAR[s?.zorluk ?? "guz"] ?? ZORLUKLAR.guz;
/** Gelen düşman sayısı: en az 1, yuvarlanır. */
export const dusmanSayisi = (s: Pick<GameState, "zorluk"> | undefined, n: number) => n <= 0 ? n : Math.max(1, Math.round(n * zorluk(s).sayi));
/** Mini oyun kolaylığı (0–1 aralığında kalır). */
export const zorlukPay = (s: Pick<GameState, "zorluk"> | undefined, ease: number) => Math.max(0, Math.min(1, ease + zorluk(s).pay));
/** Yenilince kalkılan can: eskisi gibi 1, kolay mevsimlerde azami canın bir kısmı. */
export const yenilgiCan = (s: Pick<GameState, "zorluk"> | undefined, maxHp: number, eski = 1) => Math.max(eski, Math.round(maxHp * zorluk(s).kalkCan));
