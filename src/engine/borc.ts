// Denge borcu: büyü dışarıdan güç çekince dünyada borç birikir (rün dili, kaynak k_cevre/k_ocak).
// Saf kural dosyası (DOM yok). Borç oyuncunun kendi mana'sından ayrıdır; ödenmezse dünya geri alır.
import { donDengeli } from "./don";
import { borcErimeCarpan, borcYazCarpan, kurtKademe } from "./final";
import type { GameState } from "./state";

export const BORC_ESIK = [0, 3, 8, 15] as const;   // kademe 0 temiz, 1 hafif, 2 ağır, 3 tehlikeli
export const BORC_TAVAN = 30;
export const BORC_GUNLUK_AZALMA = 0.5;               // her gün kendiliğinden bu kadar erir (yavaş)

export const borc = (s: GameState) => s.borc ?? 0;
export function borcKademe(b: number): 0 | 1 | 2 | 3 {
  let k = 0; for (let i = 1; i < BORC_ESIK.length; i++) if (b >= BORC_ESIK[i]) k = i; return k as 0 | 1 | 2 | 3;
}
/** Büyü borcu ekler (derle().borc). Tavanı geçmez. */
export function borcEkle(s: GameState, n: number): number {
  s.borc = Math.min(BORC_TAVAN, borc(s) + Math.max(0, n) * borcYazCarpan(s));   // final sonrası: Yay borcu paylaştırır
  if (s.story && donDengeli(s)) s.story.flags.don_ilk ??= s.day;   // ilk dengeli DÖN atışı (G22)
  if (s.story) s.story.flags.borcEn = Math.max(s.story.flags.borcEn ?? 0, s.borc);   // hikâye: dünya borcu gördü mü
  return s.borc;
}
/** Borç öder (VER, harabe baskısını savuşturmak, yerel iş). Ödenen miktarı döndürür. */
export function borcOde(s: GameState, n: number): number {
  const o = Math.min(borc(s), Math.max(0, n)); s.borc = borc(s) - o; return o;
}
/** Gün geçince borç biraz erir. */
export function borcGun(s: GameState, gun = 1) { s.borc = Math.max(0, borc(s) - BORC_GUNLUK_AZALMA * borcErimeCarpan(s) * gun); }   // final sonrası değişir
/** Borç baskısı: harabe baskınlarına ve sürülere çarpan (kademe başına +%12). */
export const borcBaski = (s: GameState) => 1 + 0.12 * borcKademe(borc(s));
/** Kademe 2 (final "kendi hesabın" sonrası 3) ve üstünde kurt gelen her sahne (altıgen, barikat, nöbet, harabe) bir kurt fazla getirir: tek kural. */
export const borcKurtVar = (s: GameState) => borcKademe(borc(s)) >= kurtKademe(s);   // final "kendi hesabın" sonrası 3
