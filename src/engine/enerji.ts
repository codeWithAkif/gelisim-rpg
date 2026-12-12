// Gün yorgunluğu ve mola (docs/yemek-plani.md "Enerji"): enerji çubuğunun bir tavanı var. Sabah dinçsin (100), öğleden sonra
// hafif düşer, akşam ağırlaşır; tavanı yalnız uyku sıfırlar. İşin yorgunluğu kalıcı değildir: kısa bir mola ya da yemek
// enerjiyi tavana doğru hızla doldurur, ama tavanı aşamaz. Bütün enerji değişimleri yemek.ts `yor` üzerinden tavana uyar. DOM yok.
import type { GameState } from "./state";
import { zorluk } from "./zorluk";
import type { Tokluk } from "../content/yemek";
import { _t } from "../i18n";

/** Saat (06:00 = 6, gece 02:00 = 26) → tavan. Arası doğrusal. */
export const TAVAN_NOKTA: readonly [number, number][] = [[6, 100], [12, 100], [13.5, 90], [15, 85], [19, 60], [21, 45], [22, 40], [24, 32], [28, 25]];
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
/** Tavan bunun üstündeyse gündüzdür: bitkinliğe mola yeter. Altında (yaklaşık 21:00 sonrası) uyku vakti. */
export const GUNDUZ_TAVAN = 45;
export const molaYeter = (s: GameState) => enerjiTavani(s) >= GUNDUZ_TAVAN;

/* ---------- bekleme ve uyku: kadranda seçilen saat ---------- */
/** Uyurken uyanma aralığı (gece yarısından dakika): sabah 06:00–12:00. Gün 06:00'da başlar. */
export const UYANMA = { en: 6 * 60, son: 12 * 60, varsayilan: 7 * 60 } as const;
export type Bekleme = { tur: "dinlen"; dk: number } | { tur: "uyku"; dk: number; uyan: number } | { tur: "olmaz"; neden: string };
/** Kadranda seçilen saat (gece yarısından dakika, 0–1439) şimdiye göre: aynı gün içindeyse dinlenme, sabah 06–12 ise o saate dek uyku.
 *  uyan: yeni günün `minute` değeri (06:00 = 0). */
export function beklemeHesapla(s: GameState, hedef: number, gunSonu: number): Bekleme {
  const simdi = 6 * 60 + s.minute; const h = ((Math.round(hedef) % 1440) + 1440) % 1440;
  const t = h < 6 * 60 ? h + 1440 : h;   // gece yarısından sonrası aynı günün devamı
  if (t > simdi && t <= 6 * 60 + gunSonu) return { tur: "dinlen", dk: t - simdi };
  if (h >= UYANMA.en && h <= UYANMA.son) return { tur: "uyku", dk: h + 1440 - simdi, uyan: h - 6 * 60 };
  return { tur: "olmaz", neden: h < UYANMA.en ? _t("Gün 06:00'da başlar: 06:00 ile 12:00 arasında uyanabilirsin.") : _t("Bu saat geçti: sabah 06:00 ile 12:00 arasında bir uyanma saati seç.") };
}
/** Uykunun süresi dinlenmeyi belirler: 8 saat tam, kısası eksik (4 saatte yarım). Uzun uyku fazladan dinlendirmez, yalnız zaman yer. */
export const uykuPayi = (saat: number) => Math.max(0.35, Math.min(1, saat / 8));
/** `dk` dakikalık dinlenmenin sonunda enerji ne kadar değişir: tavana doğru dolar, ama bitişteki tavanı aşamaz (akşamüstü uzun dinlenme eksiye düşebilir). */
export function dinlenmeOnizle(s: GameState, dk: number, iyiYer: boolean): number { return tavanaKadar(s, dk, molaKazanci(s, dk, iyiYer)); }
/** `dk` dakika sonra `kazanc` kadar dinlenen için enerji değişimi: bitişteki tavanı aşamaz. */
export function tavanaKadar(s: GameState, dk: number, kazanc: number): number {
  const m0 = s.minute; s.minute += dk; const t = enerjiTavani(s); s.minute = m0;
  return Math.min(s.energy + kazanc, t) - s.energy;
}
/** Uyku vakti: 22:00'den sonra hatırlatılır, 23:30'dan sonra ısrarla (sıradaki adım uyku olur). */
export const UYKU_SAATI = { hatirlat: 22, israr: 23.5 } as const;
export const uykuVakti = (s: GameState): 0 | 1 | 2 => { const h = 6 + s.minute / 60; return h >= UYKU_SAATI.israr ? 2 : h >= UYKU_SAATI.hatirlat ? 1 : 0; };
