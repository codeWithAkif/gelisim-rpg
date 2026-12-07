// Bekçibaşı (harabe patronu) saldırı kalıpları: hazırlık (uyarı), icra, sersemleme. Saf veri ve küçük yardımcılar (DOM yok).
// Oyuncu kalıbı görüp kaçabilir: atılma (sırasında vurulmaz), uzaklaşmak ya da kapalı kapının arkasına geçmek. Saldırıdan sonra boss sersemler ve ağır hasar yer.
import { _t } from "../i18n";
export type BossMove = "vurus" | "atilis";
export interface BossPat { move: BossMove; phase: "hazir" | "icra" | "sersem"; t: number; total: number; dir: 1 | -1; hit: boolean }
export const BOSS = {
  /** Yer vuruşu: yakındakini ezer (daire). Uzaklaşan ya da atılan kurtulur. */
  vurus: { tele: 0.9, r: 17, dmg: 2.0, icra: 0.15, stun: 0.7, name: _t("Yer vuruşu!") },
  /** Atılış: kilitlendiği yönde uzun bir koşu (şerit). Yana çıkılamaz (yan görünüm); atılmak ya da şeridin dışında durmak gerekir. */
  atilis: { tele: 0.8, speed: 95, dur: 0.42, dmg: 1.8, stun: 1.3, name: _t("Atılış!") },
  rest: 1.3,                 // iki kalıp arası bekleme (sn); can azaldıkça kısalır
  stunBonus: 1.5,            // sersemken aldığı hasar çarpanı
} as const;
export const ATILIS_REACH = BOSS.atilis.speed * BOSS.atilis.dur;   // şeridin uzunluğu (birim)
export const bossPhase = (hpFrac: number): 1 | 2 | 3 => (hpFrac > 0.6 ? 1 : hpFrac > 0.3 ? 2 : 3);
/** Evre arttıkça hazırlık ve bekleme kısalır. */
export const bossTempo = (phase: 1 | 2 | 3) => (phase === 1 ? 1 : phase === 2 ? 0.85 : 0.7);
/** Mesafeye göre kalıp: yakındaysa yer vuruşu, uzaktaysa atılış; son evrede biraz daha geniş yer vuruşu menzili. */
export function chooseMove(dist: number, last: BossMove | undefined, phase: 1 | 2 | 3): BossMove {
  const near = phase === 3 ? 26 : 18;
  if (dist <= near) return "vurus";
  return last === "atilis" && dist <= 34 ? "vurus" : "atilis";   // art arda iki atılış olmasın
}
/** Bu x, atılış şeridinde mi (boss'un önünde, ATILIS_REACH içinde)? */
export const inLane = (bx: number, dir: 1 | -1, x: number) => (x - bx) * dir >= -2 && Math.abs(x - bx) <= ATILIS_REACH;
