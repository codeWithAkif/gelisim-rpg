// Tek karelik düşman çizimlerini canlandırır (yürüme sekmesi, saldırı öncesi çömelme, saldırıda atılma, darbede geri savrulma).
// Saf hesap: çizim tarafı sonucu tuvalde dönüşüm olarak uygular. Ayrı kare sayfası (anim_*_yuru) olmayan her düşman için çalışır.
import { STRIKE_TIME, RECOVER_TIME, type FoeKind } from "../engine/foekinds";
export { STRIKE_TIME, RECOVER_TIME };

export interface Pose { dx: number; dy: number; rot: number; sx: number; sy: number }   // dx: dünya birimi; dy: boyun oranı (−yukarı); rot: radyan (ekran uzayı); sx, sy: ölçek
export interface PoseIn {
  kind?: FoeKind; now: number; seed: number; moving: boolean;
  wind: number; windT: number;        // saldırı hazırlığı: kalan ve toplam süre (sn)
  strikeT: number;                    // saldırıdan sonra kalan süre (0–0,45): önce öne atılma (0,2 sn), sonra toparlanma (0,25 sn)
  lunging: boolean;                   // yırtıcının sıçrayışı sürüyor
  hitT: number;                       // darbe aldıktan sonra kalan süre (0–0,2)
  toward: 1 | -1;                     // çizim hangi yöne bakıyor (1: sağa)
}
const STYLE: Record<string, { hz: number; bob: number; sway: number; lean: number; thrust: number; crouch: number }> = {
  hizli: { hz: 7.5, bob: 0.07, sway: 0.01, lean: 0.07, thrust: 4.2, crouch: 0.16 },
  agir: { hz: 2.4, bob: 0.04, sway: 0.04, lean: 0.0, thrust: 2.2, crouch: 0.07 },
  kalin: { hz: 3.8, bob: 0.05, sway: 0.02, lean: 0.02, thrust: 3.0, crouch: 0.1 },
  normal: { hz: 4.6, bob: 0.055, sway: 0.02, lean: 0.03, thrust: 3.2, crouch: 0.1 },
};
/** Saldırı sayfasının kare numarası (0 hazırlık, 1 atılma, 2 ısırma, 3 toparlanma); saldırıda değilse null. */
export function attackFrame(i: { wind: number; lunging: boolean; strikeT: number }): 0 | 1 | 2 | 3 | null {
  if (i.strikeT > RECOVER_TIME + STRIKE_TIME / 2) return 1;
  if (i.strikeT > RECOVER_TIME) return 2;
  if (i.strikeT > 0) return 3;
  if (i.lunging) return 1;
  if (i.wind > 0) return 0;
  return null;
}
/** Sıfır hareket. */
export const REST: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
export function foePose(i: PoseIn): Pose {
  const st = STYLE[i.kind ?? "normal"]; const p: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  // yürüme: ayak vuruşuyla sekme ve yalpa; ağır kurtta basış (ezilme), yırtıcıda öne eğik koşu
  if (i.moving && i.wind <= 0 && !i.lunging) {
    const ph = (i.now / 1000) * st.hz * Math.PI + i.seed; const s = Math.sin(ph);
    p.dy = -Math.abs(s) * st.bob; p.rot = s * st.sway + i.toward * st.lean; p.sy = 1 - (1 - Math.abs(s)) * (i.kind === "agir" ? 0.035 : 0.012);
  }
  // saldırı hazırlığı: çömelir, geri çekilir, kafa kalkar (ilerledikçe belirginleşir)
  if (i.wind > 0 && i.windT > 0) {
    const w = Math.min(1, Math.max(0, 1 - i.wind / i.windT));
    p.sy *= 1 - st.crouch * w; p.sx *= 1 + st.crouch * 0.5 * w; p.dx -= i.toward * 1.6 * w; p.rot -= i.toward * (0.05 + st.crouch * 0.6) * w;
  }
  // sıçrama: uzayıp öne yatar
  if (i.lunging) { p.sx *= 1.16; p.sy *= 0.9; p.rot += i.toward * 0.12; p.dy -= 0.05; }
  // saldırı anı: öne atılma
  const thrust = i.strikeT - RECOVER_TIME;
  if (thrust > 0) { const q = Math.sin((Math.min(STRIKE_TIME, thrust) / STRIKE_TIME) * Math.PI); p.dx += i.toward * st.thrust * q; p.sx *= 1 + 0.12 * q; p.sy *= 1 - 0.06 * q; p.rot += i.toward * 0.1 * q; }
  // darbe: geri savrulur
  if (i.hitT > 0) { const q = Math.min(1, i.hitT / 0.2); p.dx -= i.toward * 1.3 * q; p.rot -= i.toward * 0.05 * q; }
  return p;
}
