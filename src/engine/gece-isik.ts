// Sonsuz gece ışığı: karanlığın koyuluğu (zamanla artar, ay çıkınca açılır) ve bir noktanın ne kadar aydınlık olduğu.
// Saf hesap; çizim ui/gece-view.ts geceCiz. Kurtların gözü yalnız karanlıkta parlar (isikDuzeyi düşükken).

/** Işık kaynağı (dünya birimi): yarıçap r, güç g (0–1), sıcak = ateş rengi verir. */
export interface Isik { x: number; y: number; r: number; g: number; sicak: boolean }
/** Kar bu saniyeden sonra başlar. */
export const KAR_SN = 240;
/** Gündüzün koyuluğu (hafif bir gölge kalır). */
export const GUNDUZ_KARANLIK = 0.08;
/** Ay: her AY_DONGU saniyede bir AY_SURE saniye bulutun arkasından çıkar. */
export const AY_DONGU = 100, AY_SURE = 14;
export const ayAcik = (sn: number) => sn > 30 && (sn % AY_DONGU) < AY_SURE;
/** Karanlık katmanın koyuluğu (0–1): 0,90'dan başlar, 10. dakikada 0,96'ya varır; ay açıkken yumuşakça 0,25 azalır; gündüz (aydinlik 1) GUNDUZ_KARANLIK. */
export function karanlik(t: number, sn: number, aydinlik = 0): number {
  const taban = 0.9 + Math.min(0.06, t / 600 * 0.06);
  const m = sn % AY_DONGU, ay = sn > 30 && m < AY_SURE ? Math.min(1, m / 2, (AY_SURE - m) / 2) : 0;
  return (taban - ay * 0.25) * (1 - aydinlik) + GUNDUZ_KARANLIK * aydinlik;   // gündüz neredeyse aydınlık
}
/** Bir noktanın aydınlığı (0 karanlık … 1 tam aydınlık): kaynakların en güçlüsü, kenara doğru söner. */
export function isikDuzeyi(isiklar: Isik[], x: number, y: number): number {
  let en = 0; for (const s of isiklar) { const d = Math.hypot(x - s.x, y - s.y); if (d < s.r) en = Math.max(en, s.g * (d < s.r * 0.45 ? 1 : (s.r - d) / (s.r * 0.55))); }
  return en;
}
