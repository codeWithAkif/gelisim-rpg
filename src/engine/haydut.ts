// Haydut yatakları: dolu yatak yanından geçen kervan yollarına sık pusu kurar ve ağır basar. Basıp boşaltırsan
// KAMP_DOLMA gün sonra yeniden dolar. Saf kural dosyası (DOM yok); baskın savaşı ui/app.ts içinde.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { KAMPLAR, KAMP_DOLMA, kamp, BASKIN_EN_AZ_ENERJI, type Kamp } from "../content/kervan";
import type { Region } from "../content/trade";
import { addItem, itemInfo } from "./inventory";
import { Rng } from "./rng";
import { basari, basariPayi } from "./encounter";
import { place, isOpen } from "./travel";

const bosaldi = (s: GameState, id: string) => s.haydut?.[id];
/** Yatak dolu mu (hiç basılmadıysa ya da boşaltılalı KAMP_DOLMA gün olduysa). */
export function kampDolu(s: GameState, id: string): boolean { const d = bosaldi(s, id); return d === undefined || s.day >= d + KAMP_DOLMA; }
/** Yeniden dolmasına kaç gün var (doluysa 0). */
export const kampKalan = (s: GameState, id: string) => kampDolu(s, id) ? 0 : bosaldi(s, id)! + KAMP_DOLMA - s.day;
/** Bu yolun üstündeki yataklar. */
export const yolKamplari = (a: Region, b: Region): Kamp[] => KAMPLAR.filter(k => k.yollar.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
/** Yoldaki yatakların doluluk oranı (0 boş … 1 hepsi dolu); yatak yoksa 0.5. */
export function yolDoluluk(s: GameState, a: Region, b: Region): number {
  const ks = yolKamplari(a, b); if (!ks.length) return 0.5;
  return ks.filter(k => kampDolu(s, k.id)).length / ks.length;
}
/** Pusu olasılığına çarpan: boş yataklar yolu sakinleştirir, dolular azdırır. */
export const pusuCarpan = (doluluk: number) => 0.35 + 1.15 * doluluk;
/** Pusuyu püskürtmek için gereken güce çarpan: dolu yataktan çok adam iner. */
export const gucCarpan = (doluluk: number) => 0.75 + 0.5 * doluluk;

/** Haritada açılmış yataklar (yatağın yeri hikâyede açıldıysa). */
export const acikKamplar = (s: GameState) => KAMPLAR.filter(k => { const p = place(k.yer); return !!p && isOpen(p, s); });
export const kampAt = (placeId: string) => KAMPLAR.find(k => k.yer === placeId);

export function baskinYapilir(s: GameState, id: string): { ok: boolean; reason?: string } {
  const k = kamp(id); if (!k) return { ok: false, reason: _t("Böyle bir yatak yok") };
  if (s.location !== k.yer) return { ok: false, reason: _t("Oraya git") };
  if (s.journey) return { ok: false, reason: _t("Yoldayken olmaz") };
  if (!kampDolu(s, id)) return { ok: false, reason: _t`Yatak boş; ${kampKalan(s, id)} gün sonra yeniden dolar` };
  if (s.energy < BASKIN_EN_AZ_ENERJI) return { ok: false, reason: _t("Dinç değilsin; önce dinlen") };
  return { ok: true };
}
/** Baskında karşına çıkanlar: gece daha kalabalık. */
export function kampDusman(s: GameState, id: string, gece: boolean): string[] {
  const k = kamp(id)!; return gece ? [...k.foes, "haydut"] : [...k.foes];
}
/** Baskın kazanıldı: yatak boşalır, ganimet çantaya. Kısa metin döner.
 *  Temiz baskın (encounter.ts BASARI, görev savaşlarıyla aynı eşikler): kayıp = savaşta giden can / en yüksek can; az yarayla kazanan haydutların kesesini de toplar. */
export function kampBosalt(cfg: Config, s: GameState, id: string, kayip?: number): { text: string; money: number; dropped: number; basari?: string } {
  const k = kamp(id)!; const rng = new Rng((s.seed * 53 + s.day * 101 + id.length * 7) | 0);
  (s.haydut ??= {})[id] = s.day;
  const ham = rng.int(k.ganimet.money[0], k.ganimet.money[1]); const pay = basariPayi(ham, kayip); const money = ham + pay; s.money += money;
  const b = basari(kayip); const ad = pay && b ? b.ad : undefined;
  let dropped = 0; const got: string[] = [];
  for (const [it, n] of Object.entries(k.ganimet.items)) { const d = addItem(cfg, s, it, n); dropped += d; if (n - d > 0) got.push(`${n - d} ${itemInfo(cfg, it).name}`); }
  return { ...(ad ? { basari: ad } : {}), text: _t`${k.ad} boşaldı. ${money} bakır${ad ? ` (${ad}: ${pay > 0 ? "+" : "−"}${Math.abs(pay)})` : ""}${got.length ? ", " + got.join(", ") : ""} aldın. Yatak ${KAMP_DOLMA} gün sonra yeniden dolar; o zamana kadar yanındaki yollar sakin.`, money, dropped };
}
