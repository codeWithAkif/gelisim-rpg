// At: pahalı alınır, her gece yem ister. Atla yolculuk kısa sürer ve az yorar; basılan kervana yalnız atlı yetişir.
// Yemsiz kalan at önce koşmaz, sonra kaçar. Saf kural dosyası (DOM yok).
import { _t } from "../i18n";
import type { GameState } from "./state";
import { AT } from "../content/kervan";
import { ledger } from "./finance";

export interface AtDurum { ad: string; gun: number; ac: number }
export const atVar = (s: GameState) => !!s.at;
/** Binilebilir mi: yemsiz kalan at koşmaz. */
export const atHazir = (s: GameState) => !!s.at && s.at.ac < AT.acEnCok;

export function atAlabilir(s: GameState): { ok: boolean; reason?: string } {
  if (s.at) return { ok: false, reason: _t("Zaten bir atın var") };
  if (s.location !== AT.yer) return { ok: false, reason: _t("At Karaçam çarşısındaki ahırda satılır") };
  if (s.journey) return { ok: false, reason: _t("Yoldasın") };
  if (s.money < AT.fiyat) return { ok: false, reason: _t`${AT.fiyat} bakır gerekir; cebinde ${s.money} var` };
  return { ok: true };
}
export function atAl(s: GameState): { ok: boolean; reason?: string; ad?: string } {
  const c = atAlabilir(s); if (!c.ok) return c;
  const ad = AT.adlar[(s.seed + s.day) % AT.adlar.length];
  s.money -= AT.fiyat; s.at = { ad, gun: s.day, ac: 0 }; ledger(s, _t`At aldın: ${ad}`, -AT.fiyat);
  return { ok: true, ad };
}
export function atSat(s: GameState): { ok: boolean; reason?: string; para?: number } {
  if (!s.at) return { ok: false, reason: _t("Atın yok") };
  if (s.journey) return { ok: false, reason: _t("Yoldayken atını satamazsın") };
  const para = s.at.ac ? Math.round(AT.satis / 2) : AT.satis;
  s.money += para; ledger(s, _t`${s.at.ad} satıldı`, para); s.at = undefined;
  return { ok: true, para };
}
/** Her gece: yem parası ödenir; ödenemezse at acıkır, en sonunda kaçar. Defter satırı döner. */
export function atGece(s: GameState): string | null {
  const a = s.at; if (!a) return null;
  if (s.money >= AT.bakim) { s.money -= AT.bakim; ledger(s, _t`${a.ad}: yem ve ahır`, -AT.bakim); const was = a.ac; a.ac = 0; return was ? _t`${a.ad} doydu; yine koşar.` : null; }
  a.ac++;
  if (a.ac >= AT.kacar) { s.at = undefined; return _t`${a.ad} günlerdir aç kaldı; bir gece ipini koparıp gitti.`; }
  return a.ac >= AT.acEnCok ? _t`${a.ad} aç; yem alamazsan koşmaz (${AT.bakim} bakır).` : _t`${a.ad} için yem parası yoktu.`;
}
/** Yolculuk: atla süre ve yorgunluk çarpanı. */
export const atHiz = (s: GameState) => atHazir(s) ? { sure: 1 / AT.hiz, enerji: AT.yorgunluk } : { sure: 1, enerji: 1 };
