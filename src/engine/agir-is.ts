// Ağır bedensel iş (odun, tırmanma, demirci, koşu, kılıç idmanı…): ne kadar dayanacağın vücuduna bağlı.
// Kası zayıf biri günde bir buçuk saatten fazla ağır işe dayanamaz ve çabuk yorulur; çalıştıkça kas gelişir (uykuda işlenir),
// ertesi gün daha uzun ve daha az yorularak çalışırsın. Kural tek yerde: session.ts plan ve uygulama buradan okur. DOM yok.
import type { Config, Activity } from "./config";
import type { GameState } from "./state";
import { effectiveAttr } from "./derived";
import { DEFERRED_CATEGORIES } from "./progression";

/** Vücut gücünü oluşturan özellikler: üst gövde, bacak, karın-sırt, kondisyon. */
export const BEDEN_OZELLIK = ["ust_govde", "bacak", "core", "kardiyo"] as const;
export const bedenGucu = (cfg: Config, s: GameState) => BEDEN_OZELLIK.reduce((a, id) => a + (effectiveAttr(cfg, s, id) || 0), 0) / BEDEN_OZELLIK.length;
/** Saatte 10 enerjiden çok yoran, bedeni geliştiren çalışma ağırdır. */
/** Ağır iş sayılmak için kazancın bedenden gelen en küçük payı (koşu 0,95, kılıç idmanı 0,39, ateş çalışması 0,11). */
export const AGIR_FIZ_PAY = 0.3;
export function agirMi(cfg: Config, act: Activity): boolean {
  const perHour = (act.fatigue ?? 0) * 60 / (act.duration ?? 60);
  // kazancın en az %30'u bedenden gelmeli: büyü çalışması nefes de geliştirir ama ağır iş değildir (oyuncu isteği 0.1.260)
  const top = act.gains.reduce((a, g) => a + g.w, 0);
  const fiz = act.gains.filter(g => DEFERRED_CATEGORIES.has(cfg.attr.get(g.attribute)?.cat ?? "")).reduce((a, g) => a + g.w, 0);
  return perHour >= 10 && top > 0 && fiz / top >= AGIR_FIZ_PAY;
}
/** Günlük ağır iş kapasitesi (dakika, 15'lik): başlangıç bedeni (10) 1,5 saat, 20 → ~3, 30 → ~5, 45 → ~7,5 saat; en çok 9. */
export const AGIR = { taban: 1.5, adim: 0.17, en: 1, tavan: 9, yorgunBas: 1.4, yorgunAdim: 0.015, yorgunEn: 0.8 } as const;
export function agirKapasite(cfg: Config, s: GameState): number {
  const saat = Math.max(AGIR.en, Math.min(AGIR.tavan, AGIR.taban + (bedenGucu(cfg, s) - 10) * AGIR.adim));
  return Math.round(saat * 4) * 15;
}
/** Ağır işin yorma çarpanı: zayıf beden ×1.4, 30'da ×1.1, güçlü beden ×0.8. */
export const agirYorgunluk = (cfg: Config, s: GameState) => Math.max(AGIR.yorgunEn, Math.min(AGIR.yorgunBas, AGIR.yorgunBas - (bedenGucu(cfg, s) - 10) * AGIR.yorgunAdim));
export const agirYapilan = (s: GameState) => s.agirIs?.day === s.day ? s.agirIs.dk : 0;
export const agirKalan = (cfg: Config, s: GameState) => Math.max(0, agirKapasite(cfg, s) - agirYapilan(s));
export function agirIsle(s: GameState, dk: number) { s.agirIs = { day: s.day, dk: agirYapilan(s) + dk }; }
