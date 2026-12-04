// Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu.
// Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu değiştirmez. Testler ve bot, gerçek oyunun eğriye uyup uymadığını buradan denetler.
import type { Config } from "./config";
import type { GameState } from "./state";
import { effectiveAttr } from "./derived";

/** Hedef eğri: [zorluk, güç], görev 1..32. G12 kolay yol, G17–19 güç kaybı, G20–22 mikro ilerleme, G23 gerçek güç. */
export const EGRI: readonly (readonly [number, number])[] = [
  [4, 1], [4, 1], [4, 1], [4, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 6], [9, 7], [10, 7], [11, 14],
  [12, 14], [13, 15], [15, 15], [16, 15], [17, 10], [18, 9], [19, 5], [20, 6], [20, 8], [20, 14], [21, 30], [22, 30],
  [23, 30], [24, 30], [25, 30], [26, 30], [27, 31], [28, 31], [29, 32], [31, 32],
];
export const GOREV_SAYISI = EGRI.length;
const sinir = (g: number) => Math.max(1, Math.min(GOREV_SAYISI, Math.round(g)));
export const hedefZorluk = (g: number) => EGRI[sinir(g) - 1][0];
export const hedefGuc = (g: number) => EGRI[sinir(g) - 1][1];
/** Güç − zorluk: eksiyse oyun öndedir (zor), artıysa oyuncu öndedir. */
export const hedefFark = (g: number) => hedefGuc(g) - hedefZorluk(g);

/** Güç endeksine giren savaş özellikleri; ortalama 10'da güç 1, 60'ta ~31. (Dövme ve rün gelince buraya eklenir.) */
export const GUC_OZELLIKLERI = ["kilic", "refleks", "bacak", "okculuk"] as const;
export const GUC_OLCEK = 0.6;
/** Oyuncunun güç endeksi (eğri ölçeğinde): savaş özelliklerinin ortalaması. Henüz hikâyeye bağlı sıçramalar (dövme, kilit) yok. */
export function oyuncuGucu(cfg: Config, s: GameState): number {
  const ort = GUC_OZELLIKLERI.reduce((a, id) => a + (effectiveAttr(cfg, s, id) || 10), 0) / GUC_OZELLIKLERI.length;
  return Math.max(1, 1 + (ort - 10) * GUC_OLCEK);
}
/** Hikâyede şimdiki görev numarası (1..32): ulaşılan ana kilometre taşlarının oranından; görev listesi 32'ye sabitlenince gerçek eşleme gelir. */
export function gorevNo(s: GameState, anaTasiSayisi: number): number {
  const k = s.story?.reached?.length ?? 0; return sinir(1 + (k * (GOREV_SAYISI - 1)) / Math.max(1, anaTasiSayisi));
}
