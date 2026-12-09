// Görev setleri: hangi hikâyeyi takip ettiğin bir bakışta anlaşılsın. Her setin adı, kısa tanımı ve rengi;
// simgesi ui/sketch.ts SET_ICONS. Yan hikâye dizileri (yan-hikaye.ts) kimliklerinin önekiyle tanınır.
export type GorevSetId = "ana" | "gk" | "so" | "gz" | "hikaye" | "yan" | "gunluk";
export interface GorevSeti { ad: string; alt: string; renk: string }
export const GOREV_SETLERI: Record<GorevSetId, GorevSeti> = {
  ana:    { ad: "Ana hikâye", alt: "Kıvılcım: annemin izi", renk: "#9E3423" },
  gk:     { ad: "Gece Kedileri", alt: "Hırsızlar loncası", renk: "#3B3340" },
  so:     { ad: "Sarnıç Okulu", alt: "Büyücüler okulu", renk: "#2E4C7A" },
  gz:     { ad: "Gülizar'ın kardeşi", alt: "Ayazkale", renk: "#8A5A2B" },
  hikaye: { ad: "Yan hikâye", alt: "Kendi içinde biten hikâye", renk: "#3F6B2A" },
  yan:    { ad: "Yan iş", alt: "Tekrarlanan ya da küçük iş", renk: "#6B6357" },
  gunluk: { ad: "Günlük istek", alt: "Her sabah yenilenir", renk: "#A0761C" },
};
/** Yan hikâye dizileri: kimlik öneki → set. */
export const DIZI_ONEK: Record<string, GorevSetId> = { gk_: "gk", so_: "so", gz_: "gz" };
/** Bir iş ya da hikâye adımı kimliği bir diziye mi ait? */
export const diziOf = (id: string): GorevSetId | undefined => Object.entries(DIZI_ONEK).find(([p]) => id.startsWith(p))?.[1];
