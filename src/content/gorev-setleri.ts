// Görev setleri: hangi hikâyeyi takip ettiğin bir bakışta anlaşılsın. Her setin adı, kısa tanımı ve rengi;
// simgesi ui/sketch.ts SET_ICONS. Yan hikâye dizileri (yan-hikaye.ts) kimliklerinin önekiyle tanınır.
import { _t } from "../i18n";
export type GorevSetId = "ana" | "ah" | "gk" | "so" | "gz" | "hikaye" | "yan" | "gunluk";
export interface GorevSeti { ad: string; alt: string; renk: string }
export const GOREV_SETLERI: Record<GorevSetId, GorevSeti> = {
  ana:    { ad: _t("Ana hikâye"), alt: _t("Kıvılcım: annemin izi"), renk: "#9E3423" },
  ah:     { ad: _t("Ahitler"), alt: _t("İlk Ölçer'in kadim büyüleri"), renk: "#5B3A6E" },
  gk:     { ad: _t("Gece Kedileri"), alt: _t("Hırsızlar loncası"), renk: "#3B3340" },
  so:     { ad: _t("Sarnıç Okulu"), alt: _t("Büyücüler okulu"), renk: "#2E4C7A" },
  gz:     { ad: _t("Gülizar'ın kardeşi"), alt: _t("Ayazkale"), renk: "#8A5A2B" },
  hikaye: { ad: _t("Yan hikâye"), alt: _t("Kendi içinde biten hikâye"), renk: "#3F6B2A" },
  yan:    { ad: _t("Yan iş"), alt: _t("Tekrarlanan ya da küçük iş"), renk: "#6B6357" },
  gunluk: { ad: _t("Günlük istek"), alt: _t("Her sabah yenilenir"), renk: "#A0761C" },
};
/** Yan hikâye dizileri: kimlik öneki → set. */
export const DIZI_ONEK: Record<string, GorevSetId> = { ah_: "ah", gk_: "gk", so_: "so", gz_: "gz" };
/** Bir iş ya da hikâye adımı kimliği bir diziye mi ait? */
export const diziOf = (id: string): GorevSetId | undefined => Object.entries(DIZI_ONEK).find(([p]) => id.startsWith(p))?.[1];
