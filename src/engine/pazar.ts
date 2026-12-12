// Pazar tezgâhları: bir pazarın sattığı mallar tezgâhlara dağılır (content/pazar.ts). DOM yok.
import { TEZGAHLAR, SEYYAR, type Tezgah } from "../content/pazar";

export interface PazarTezgahi { tezgah: Tezgah; mallar: string[] }
/** Pazarın malları tezgâhlarına göre, tezgâh sırasıyla; boş tezgâh gösterilmez, yerini bulamayan mal seyyar satıcıya düşer. */
export function pazarTezgahlari(mallar: readonly string[]): PazarTezgahi[] {
  const out: PazarTezgahi[] = []; const kalan = new Set(mallar);
  for (const t of TEZGAHLAR) { const m = mallar.filter(id => t.mallar.includes(id)); if (m.length) { out.push({ tezgah: t, mallar: m }); m.forEach(id => kalan.delete(id)); } }
  if (kalan.size) out.push({ tezgah: SEYYAR, mallar: [...kalan] });
  return out;
}
import type { Config } from "./config";
import type { GameState } from "./state";
import { sellPrice } from "./finance";
/** `n` tane satılırsa toplam ne gelir: aynı maldan her satış fiyatı düşürür (önizleme; durumu değiştirmez). */
export function satisToplami(cfg: Config, s: GameState, id: string, n: number): number {
  const m0 = s.market; s.market = { day: s.day, sold: { ...(m0?.day === s.day ? m0.sold : {}) } };
  let tot = 0; for (let i = 0; i < n; i++) { tot += sellPrice(cfg, s, id); s.market.sold[id] = (s.market.sold[id] ?? 0) + 1; }
  s.market = m0; return tot;
}
