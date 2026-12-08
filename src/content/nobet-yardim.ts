// Nöbette köyden gelen yardım: defter sayfası dolunca biri koşarak kuleye gelir ve bir şey getirir
// (Hasan büyü tomarı, Eşme kazık, Kemal ok…). Kartın kuralı engine/nobet.ts içinde; burada kim, ne getirir.
import { _t } from "../i18n";
export type YardimRol = "coban" | "muhtar" | "demirci" | "sifaci" | "usta" | "buyu";
/** Her kart: getireni hangi rolden, getirdiği şey (kısa, "getirdim" cümlesine girer). */
export const GETIRILEN: Record<string, { rol: YardimRol; ne: string }> = {
  cift: { rol: "demirci", ne: _t("bir demet yeni ok") },
  delici: { rol: "demirci", ne: _t("demir uçlu oklar") },
  ates: { rol: "usta", ne: _t("ok uçlarına sarmak için katranlı bez") },
  zincir: { rol: "demirci", ne: _t("bir makara bakır tel") },
  buz: { rol: "sifaci", ne: _t("bir kese kırağı tozu") },
  kazik: { rol: "muhtar", ne: _t("bir araba sivri kazık") },
  kopek: { rol: "coban", ne: _t("Karabaş'a bir kemik") },
  kritik: { rol: "coban", ne: _t("kurtların zayıf yerini bilen bir avcının sözü") },
  kan: { rol: "coban", ne: _t("sırtına bir kurt postu") },
  kese: { rol: "muhtar", ne: _t("boş çuvallar") },
  diken: { rol: "muhtar", ne: _t("dikenli çalı demetleri") },
  restorasyon: { rol: "usta", ne: _t("harç ve tahta") },
  sans: { rol: "sifaci", ne: _t("bir nazarlık") },
  gorus: { rol: "usta", ne: _t("yüksek bir gözcü iskelesi") },
  ofke: { rol: "sifaci", ne: _t("sıcak pekmez") },
  hiz_hasar: { rol: "demirci", ne: _t("hafif bir yay kirişi") },
  hasar_hiz: { rol: "demirci", ne: _t("kalın bir yay kirişi") },
  top_guc: { rol: "buyu", ne: _t("annenin defterinden kopya bir büyü tomarı") },
  top_alan: { rol: "buyu", ne: _t("annenin defterinden kopya bir büyü tomarı") },
  top_hiz: { rol: "buyu", ne: _t("annenin defterinden kopya bir büyü tomarı") },
  duvar_uzun: { rol: "buyu", ne: _t("ateş duvarı üstüne bir büyü tomarı") },
  duvar_kor: { rol: "buyu", ne: _t("ateş duvarı üstüne bir büyü tomarı") },
  duvar_hiz: { rol: "buyu", ne: _t("ateş duvarı üstüne bir büyü tomarı") },
  nefes: { rol: "sifaci", ne: _t("bir demlik ada çayı") },
};
/** Nöbet yerine göre kim gelir. */
export const YARDIMCILAR: Record<string, Record<YardimRol, string>> = {
  yayla: { coban: _t("Hasan"), muhtar: _t("Eşme"), demirci: _t("Kemal"), sifaci: _t("Zehra"), usta: _t("Nuri"), buyu: _t("Hasan") },
  karacam_han: { coban: _t("Han seyisi"), muhtar: _t("Yaren"), demirci: _t("Lonca çırağı"), sifaci: _t("Yaren"), usta: _t("Selim"), buyu: _t("Selim") },
  ayaz_mutfak: { coban: _t("Kale avcısı"), muhtar: _t("Gülizar"), demirci: _t("Kale demircisi"), sifaci: _t("Gülizar"), usta: _t("Kale avcısı"), buyu: _t("Gülizar") },
  ardic_kul: { coban: _t("Kül Ana'nın torunu"), muhtar: _t("Kül Ana"), demirci: _t("Kül çırağı"), sifaci: _t("Kül Ana"), usta: _t("Kül çırağı"), buyu: _t("Kül Ana") },
};
/** Ulağın kuleye koşma hızı (alan birimi / sn). */
export const ULAK_HIZ = 26;
export function getiren(place: string, card: string): { kim: string; ne: string } {
  const g = GETIRILEN[card] ?? { rol: "muhtar" as YardimRol, ne: _t("köyden bir yardım") };
  return { kim: (YARDIMCILAR[place] ?? YARDIMCILAR.yayla)[g.rol], ne: g.ne };
}
