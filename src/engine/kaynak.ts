// Büyünün kaynağı (rün dilindeki AL): kendi manan ya da çevre. Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur.
// Çevre: büyü daha güçlü, ama her atış dünyaya borç yazar (engine/borc.ts). Seçim oyuncunundur (Büyüler sayfası), ilk kıvılcımdan sonra açılır.
import { _t } from "../i18n";
import { dovmeCarpan } from "./tattoo";
import type { GameState } from "./state";
import { donSecili, donDengeli, donAcikMi, DON_GUC, DON_ALAN, DON_BORC } from "./don";

export type KaynakId = "k_mana" | "k_cevre";
export const KAYNAK_AYAR: Record<KaynakId, { ad: string; guc: number; borcOran: number; not: string }> = {
  k_mana: { ad: _t("Kendi manan"), guc: 1, borcOran: 0, not: _t("Borçsuz.") },
  k_cevre: { ad: _t("Çevre"), guc: 1.25, borcOran: 0.15, not: _t("%25 daha güçlü; her atış borç yazar.") },
};
/** Rün cümlesindeki TUT ve VER'in oyundaki karşılığı (savaşta çizmeden, Büyüler sayfasından kurulan duruş).
 *  TUT: büyüyü tutarak yapmak: %20 güçlü, borç ×1.5. VER: ısıyı geri vermek: her biri gücü %10 kısar, atış borcunun yarısını öder (en çok 2). */
export const TUT_GUC = 1.2, TUT_BORC = 1.5, VER_GUC = 0.9, VER_ODEME = 0.5, VER_EN_COK = 2;
/** EĞER: hedef şu durumdaysa büyü ×1.7, değilse ×0.85 (ıslak + şimşek gibi). BAĞLA: alan ×1.3, borç ×1.2. Yalnız çevre kaynağıyla (rün cümlesi AL ile başlar). */
/** Kurallar hikâyeyle yavaş yavaş açılır: her biri bir kilometre taşından sonra. Dört savaş sahnesi aynı kapıyı okur. */
export const KURAL_ACILIS = { ver: "mektup", tut: "k_derya", cevirmen: "k_derya", bagla: "a_anne", eger: "d_kul", don: "e_kendi" } as const;
export type Kural = keyof typeof KURAL_ACILIS;
export const kuralAcik = (s: GameState, k: Kural) => !!s.story?.reached.includes(KURAL_ACILIS[k]);
export type Eger = "c_islak" | "c_yanik";
export const EGER_VAR = 1.7, EGER_YOK = 0.85, BAGLA_ALAN = 1.3, BAGLA_BORC = 1.2;
export const egerSecili = (s: GameState): Eger | undefined => (s.kaynak === "k_cevre" && s.story.reached.includes("kivilcim") && kuralAcik(s, "eger") ? s.eger : undefined);
export const baglaAcik = (s: GameState) => s.kaynak === "k_cevre" && s.story.reached.includes("kivilcim") && kuralAcik(s, "bagla") && !!s.bagla;
export const alanCarpan = (s: GameState) => (baglaAcik(s) ? BAGLA_ALAN : 1) * (donDengeli(s) ? DON_ALAN : 1);
export const egerMul = (eg: Eger | undefined, st: { wet: boolean; burn: boolean }) => !eg ? 1 : (eg === "c_islak" ? st.wet : st.burn) ? EGER_VAR : EGER_YOK;
export const kaynakAcik = (s: GameState) => s.story.reached.includes("kivilcim");
export const kaynakId = (s: GameState): KaynakId => (s.kaynak === "k_cevre" && kaynakAcik(s) ? "k_cevre" : "k_mana");
const tutAcik = (s: GameState) => kaynakId(s) === "k_cevre" && kuralAcik(s, "tut") && !!s.tut;
const verSayi = (s: GameState) => (kaynakId(s) === "k_cevre" && kuralAcik(s, "ver") ? Math.max(0, Math.min(VER_EN_COK, s.ver ?? 0)) : 0);
export const kaynakGuc = (s: GameState) => dovmeCarpan(s) * KAYNAK_AYAR[kaynakId(s)].guc * (tutAcik(s) ? TUT_GUC : 1) * Math.pow(VER_GUC, verSayi(s)) * (donDengeli(s) ? DON_GUC : 1);
/** Bir atışın dünyaya yazdığı borç (manaCost'a göre); VER'ler yarısına kadar öder, en az 0. */
export const castBorc = (s: GameState, manaCost = 0) => {
  const ham = manaCost * KAYNAK_AYAR[kaynakId(s)].borcOran * (tutAcik(s) ? TUT_BORC : 1) * (baglaAcik(s) ? BAGLA_BORC : 1) * (donSecili(s) && !donDengeli(s) ? DON_BORC : 1);
  return Math.round(Math.max(0, ham * (1 - VER_ODEME * verSayi(s))) * 10) / 10;
};
/** DÖN, Lonca'nın yasakladığı rün: kendi rününü yazınca (e_kendi) çözülür. */
export const donAcik = donAcikMi;
