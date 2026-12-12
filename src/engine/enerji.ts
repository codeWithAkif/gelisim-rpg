// Gün yorgunluğu ve mola (docs/yemek-plani.md "Enerji"): enerji çubuğunun bir tavanı var. Sabah dinçsin (100), öğleden sonra
// hafif düşer, akşam ağırlaşır; tavanı yalnız uyku sıfırlar. İşin yorgunluğu kalıcı değildir: kısa bir mola ya da yemek
// enerjiyi tavana doğru hızla doldurur, ama tavanı aşamaz. Bütün enerji değişimleri yemek.ts `yor` üzerinden tavana uyar. DOM yok.
import type { GameState } from "./state";
import { zorluk } from "./zorluk";
import type { Tokluk } from "../content/yemek";

/** Saat (06:00 = 6, gece 02:00 = 26) → tavan. Arası doğrusal. */
export const TAVAN_NOKTA: readonly [number, number][] = [[6, 100], [12, 100], [13.5, 90], [15, 88], [19, 72], [22, 52], [24, 40], [28, 30]];
const saat = (s: GameState) => 6 + s.minute / 60;
/** Bu saatte enerjinin en çok çıkabileceği yer. Mevsim oynatır: Kış'ta biraz alçak, Yaz'da biraz yüksek. */
export function enerjiTavani(s: GameState): number {
  const h = saat(s); let t = TAVAN_NOKTA[TAVAN_NOKTA.length - 1][1];
  for (let i = 1; i < TAVAN_NOKTA.length; i++) {
    const [h0, t0] = TAVAN_NOKTA[i - 1], [h1, t1] = TAVAN_NOKTA[i];
    if (h <= h1) { t = h <= h0 ? t0 : t0 + (t1 - t0) * (h - h0) / (h1 - h0); break; }
  }
  return Math.min(100, Math.round(t * (1 - 0.5 * (zorluk(s).aclik - 1))));
}
/** Enerji tavanın üstündeyse tavana iner (gün ilerledikçe yorgunluk kendiliğinden çöker). Asla yükseltmez. */
export function tavanaUy(s: GameState) { const t = enerjiTavani(s); if (s.energy > t) s.energy = t; }

/** Mola: her 10 dakika tavana kalan boşluğun bu payını kapatır (yarım saatte yarısı, bir saatte dörtte üçü). */
export const MOLA = { dk: 20, onDkPay: 0.22, disari: 0.8, ac: 0.5 } as const;
/** `dk` dakikalık molanın getireceği enerji. iyiYer: konak, ev ya da ocak başı; dışarıda biraz daha yavaş, açken yarı hızda. */
export function molaKazanci(s: GameState, dk: number, iyiYer: boolean): number {
  const bosluk = Math.max(0, enerjiTavani(s) - s.energy);
  const pay = MOLA.onDkPay * (iyiYer ? 1 : MOLA.disari) * (s.satiety < 15 ? MOLA.ac : 1);
  return bosluk * (1 - Math.pow(1 - pay, dk / 10));
}
/** Yemek de yorgunluğu alır (tavana kadar): öğün ve üstü belirgin, atıştırma az. */
export const YEMEK_ENERJI: Record<Tokluk, number> = { atistirma: 3, ogun: 10, besleyici: 12, ziyafet: 15 };
/** Tavan bunun üstündeyse gündüzdür: bitkinliğe mola yeter. Altında (yaklaşık 22:00 sonrası) uyku vakti. */
export const GUNDUZ_TAVAN = 55;
export const molaYeter = (s: GameState) => enerjiTavani(s) >= GUNDUZ_TAVAN;
