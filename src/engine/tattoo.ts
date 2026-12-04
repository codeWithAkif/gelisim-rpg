// Dövme sistemi (Faz 5): rünleri derine yazarsın. Yer sayısı hikâyeyle açılır; iki kalıp vardır.
//  · Lonca kalıbı: hızlı güç, ama her gün dünyaya borç yazar; G17–19'da kilitlenir (silinemez).
//  · Kendi rünün: yavaş başlar, gün geçtikçe güçlenir, borçsuz.
// Saf kural dosyası (DOM yok). Güç, kaynak.ts'teki büyü çarpanına ve eğrideki oyuncu gücüne girer (dört sahne aynı değeri okur).
import type { GameState } from "./state";
import { gorevNo as yeniNo, egriNo } from "./curve";
/** Dövme eşikleri eski (32 görevli) sırayla yazıldı: yeni numara eski sıraya çevrilir. */
const gorevNo = (s: GameState) => egriNo(yeniNo(s));
import { borcEkle } from "./borc";

export type Kalip = "lonca" | "kendi";
export interface Dovme { id: number; kalip: Kalip; gun: number }
export const DOVMECI_YER = "karacam";
export const FIYAT: Record<Kalip, number> = { lonca: 25, kendi: 40 };
export const SILME_FIYAT = 20;
export const LONCA_GUC = 3, LONCA_BORC_GUN = 0.7, KENDI_BASLA = 0.5, KENDI_ARTIS_GUN = 0.12, KENDI_TAVAN = 4, BUYU_CARPAN_LONCA = 0.08, BUYU_CARPAN_KENDI = 0.05;

/** Görev numarasına göre yer sayısı: G4→1, G12→3, G22→6, final→8. */
export function yerSayisi(s: GameState): number {
  if ((s.story?.reached ?? []).includes("e_final")) return 8;
  const g = gorevNo(s); return g >= 22 ? 6 : g >= 12 ? 3 : g >= 4 ? 1 : 0;
}
export const dovmeler = (s: GameState): Dovme[] => s.dovmeler ?? [];
export const bosYer = (s: GameState) => yerSayisi(s) - dovmeler(s).length;
/** Lonca kalıpları G17–19'da kilitli: silinemez. */
export const loncaKilitli = (s: GameState) => { const g = gorevNo(s); return g >= 17 && g <= 19; };

export function dovmeYaptir(s: GameState, kalip: Kalip): { ok: true } | { ok: false; hata: string } {
  if (s.location !== DOVMECI_YER) return { ok: false, hata: "Dövmeci Karaçam'da." };
  if (bosYer(s) <= 0) return { ok: false, hata: yerSayisi(s) === 0 ? "Henüz dövme yeri açılmadı." : "Boş yerin yok." };
  if (s.money < FIYAT[kalip]) return { ok: false, hata: `${FIYAT[kalip]} bakır gerekir.` };
  if (kalip === "lonca" && gorevNo(s) >= 17 && gorevNo(s) <= 19) return { ok: false, hata: "Lonca yeni kalıp vermiyor." };
  s.money -= FIYAT[kalip]; s.dovmeler ??= []; s.dovmeSeq = (s.dovmeSeq ?? 0) + 1; s.dovmeler.push({ id: s.dovmeSeq, kalip, gun: s.day }); return { ok: true };
}
export function dovmeSil(s: GameState, id: number): { ok: true } | { ok: false; hata: string } {
  const d = dovmeler(s).find(x => x.id === id); if (!d) return { ok: false, hata: "Böyle bir dövme yok." };
  if (s.location !== DOVMECI_YER) return { ok: false, hata: "Dövmeci Karaçam'da." };
  if (d.kalip === "lonca" && loncaKilitli(s)) return { ok: false, hata: "Lonca kalıbı kilitli; silinmiyor." };
  if (s.money < SILME_FIYAT) return { ok: false, hata: `Silmek ${SILME_FIYAT} bakır.` };
  s.money -= SILME_FIYAT; s.dovmeler = dovmeler(s).filter(x => x.id !== id); return { ok: true };
}
/** Bir dövmenin güç puanı (eğri ölçeğinde). */
export function dovmeGuc(s: GameState, d: Dovme): number {
  // DÖN dövmeye yazılır (G23): ilk dengeli DÖN atışından sonra kendi rünün tavanı 1,5 kat
  return d.kalip === "lonca" ? LONCA_GUC : Math.min(KENDI_TAVAN * (s.story?.flags.don_ilk !== undefined ? 1.5 : 1), KENDI_BASLA + KENDI_ARTIS_GUN * Math.max(0, s.day - d.gun) * (s.story?.flags.don_ilk !== undefined ? 1.5 : 1));
}
export const toplamDovmeGuc = (s: GameState) => dovmeler(s).reduce((a, d) => a + dovmeGuc(s, d), 0);
/** Büyü çarpanı (kaynakGuc ile çarpılır): tüm sahneler aynı. */
export const dovmeCarpan = (s: GameState) => 1 + dovmeler(s).reduce((a, d) => a + (d.kalip === "lonca" ? BUYU_CARPAN_LONCA : BUYU_CARPAN_KENDI * (dovmeGuc(s, d) / KENDI_TAVAN * 2)), 0);
/** Uykuda: Lonca dövmeleri dünyaya borç yazar. */
export function dovmeGun(s: GameState) { const n = dovmeler(s).filter(d => d.kalip === "lonca").length; if (n) borcEkle(s, n * LONCA_BORC_GUN); }
