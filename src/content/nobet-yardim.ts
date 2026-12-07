// Nöbette köyden gelen yardım: defter sayfası dolunca biri koşarak kuleye gelir ve bir şey getirir
// (Hasan büyü tomarı, Ayşe kazık, Kemal ok…). Kartın kuralı engine/nobet.ts içinde; burada kim, ne getirir.
export type YardimRol = "coban" | "muhtar" | "demirci" | "sifaci" | "usta" | "buyu";
/** Her kart: getireni hangi rolden, getirdiği şey (kısa, "getirdim" cümlesine girer). */
export const GETIRILEN: Record<string, { rol: YardimRol; ne: string }> = {
  cift: { rol: "demirci", ne: "bir demet yeni ok" },
  delici: { rol: "demirci", ne: "demir uçlu oklar" },
  ates: { rol: "usta", ne: "ok uçlarına sarmak için katranlı bez" },
  zincir: { rol: "demirci", ne: "bir makara bakır tel" },
  buz: { rol: "sifaci", ne: "bir kese kırağı tozu" },
  kazik: { rol: "muhtar", ne: "bir araba sivri kazık" },
  kopek: { rol: "coban", ne: "Karabaş'a bir kemik" },
  kritik: { rol: "coban", ne: "kurtların zayıf yerini bilen bir avcının sözü" },
  kan: { rol: "coban", ne: "sırtına bir kurt postu" },
  kese: { rol: "muhtar", ne: "boş çuvallar" },
  diken: { rol: "muhtar", ne: "dikenli çalı demetleri" },
  restorasyon: { rol: "usta", ne: "harç ve tahta" },
  sans: { rol: "sifaci", ne: "bir nazarlık" },
  gorus: { rol: "usta", ne: "yüksek bir gözcü iskelesi" },
  ofke: { rol: "sifaci", ne: "sıcak pekmez" },
  hiz_hasar: { rol: "demirci", ne: "hafif bir yay kirişi" },
  hasar_hiz: { rol: "demirci", ne: "kalın bir yay kirişi" },
  top_guc: { rol: "buyu", ne: "annenin defterinden kopya bir büyü tomarı" },
  top_alan: { rol: "buyu", ne: "annenin defterinden kopya bir büyü tomarı" },
  top_hiz: { rol: "buyu", ne: "annenin defterinden kopya bir büyü tomarı" },
  duvar_uzun: { rol: "buyu", ne: "ateş duvarı üstüne bir büyü tomarı" },
  duvar_kor: { rol: "buyu", ne: "ateş duvarı üstüne bir büyü tomarı" },
  duvar_hiz: { rol: "buyu", ne: "ateş duvarı üstüne bir büyü tomarı" },
  nefes: { rol: "sifaci", ne: "bir demlik ada çayı" },
};
/** Nöbet yerine göre kim gelir. */
export const YARDIMCILAR: Record<string, Record<YardimRol, string>> = {
  yayla: { coban: "Hasan", muhtar: "Ayşe", demirci: "Kemal", sifaci: "Zehra", usta: "Nuri", buyu: "Hasan" },
  karacam_han: { coban: "Han seyisi", muhtar: "Yaren", demirci: "Lonca çırağı", sifaci: "Yaren", usta: "Selim", buyu: "Selim" },
  ayaz_mutfak: { coban: "Kale avcısı", muhtar: "Gülizar", demirci: "Kale demircisi", sifaci: "Gülizar", usta: "Kale avcısı", buyu: "Gülizar" },
  ardic_kul: { coban: "Kül Ana'nın torunu", muhtar: "Kül Ana", demirci: "Kül çırağı", sifaci: "Kül Ana", usta: "Kül çırağı", buyu: "Kül Ana" },
};
/** Ulağın kuleye koşma hızı (alan birimi / sn). */
export const ULAK_HIZ = 26;
export function getiren(place: string, card: string): { kim: string; ne: string } {
  const g = GETIRILEN[card] ?? { rol: "muhtar" as YardimRol, ne: "köyden bir yardım" };
  return { kim: (YARDIMCILAR[place] ?? YARDIMCILAR.yayla)[g.rol], ne: g.ne };
}
