// Besleyicilik: bazı yiyecekler yalnız karın doyurur (ekmek), bazıları daha az doyurur ama
// gece uykuda gelişimi besler (peynir kası, bal dayanıklılığı, ceviz zihni). Gün içinde yenen
// besin birikir; uykuda o gruptaki özelliklerin o günkü kazancı artar, sonra sıfırlanır.
// Zengin sofra zaten her şeyi beslediği için ikisi üst üste binmez (büyüğü geçer). DOM yok.
import { _t } from "../i18n";
import type { GameState } from "./state";

export type BesinTuru = "kas" | "dayaniklilik" | "zihin";
export const BESIN_TURLERI: Record<BesinTuru, { ad: string; attrs: string[] }> = {
  kas: { ad: _t("kas"), attrs: ["ust_govde", "bacak", "core", "kavrama"] },
  dayaniklilik: { ad: _t("dayanıklılık"), attrs: ["kardiyo", "nefes"] },
  zihin: { ad: _t("zihin"), attrs: ["odak", "hafiza", "analiz"] },
};
/** Bir besin puanı o grubun bu geceki kazancına %3 ekler; bir gecede en çok %15. */
export const BESIN_YUZDE = 3;
export const BESIN_TAVAN = 15;

export type Besin = Partial<Record<BesinTuru, number>>;

/** Yenen yiyeceğin besinini bugünün hesabına yazar. */
export function besinEkle(s: GameState, b: Besin | undefined) {
  if (!b) return;
  if (!s.besin || s.besin.day !== s.day) s.besin = { day: s.day };
  for (const [k, v] of Object.entries(b) as [BesinTuru, number][]) s.besin[k] = (s.besin[k] ?? 0) + v;
}
/** Bu gece bir türün kazanca eklediği yüzde (tavanlı). */
export function besinYuzde(s: GameState, t: BesinTuru): number {
  if (!s.besin || s.besin.day !== s.day) return 0;
  return Math.min(BESIN_TAVAN, (s.besin[t] ?? 0) * BESIN_YUZDE);
}
/** Bir özelliğin bu geceki besin çarpanı (1 = etkisiz). */
export function besinCarpan(s: GameState, attrId: string): number {
  for (const [t, d] of Object.entries(BESIN_TURLERI) as [BesinTuru, { attrs: string[] }][]) if (d.attrs.includes(attrId)) return 1 + besinYuzde(s, t) / 100;
  return 1;
}
/** Yiyeceğin besin yazısı: "kas +%6, zihin +%3". Besini yoksa boş. */
export function besinYazi(b: Besin | undefined): string {
  if (!b) return "";
  return (Object.entries(b) as [BesinTuru, number][]).filter(([, v]) => v > 0).map(([k, v]) => _t`${BESIN_TURLERI[k].ad} +%${v * BESIN_YUZDE}`).join(", ");
}
/** Bu günün birikmiş besini (uyku raporu ve ekranda). */
export function bugunBesin(s: GameState): string {
  return (Object.keys(BESIN_TURLERI) as BesinTuru[]).map(t => [t, besinYuzde(s, t)] as const).filter(([, y]) => y > 0).map(([t, y]) => _t`${BESIN_TURLERI[t].ad} +%${y}`).join(", ");
}
