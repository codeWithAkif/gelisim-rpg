// Usta işi: Demirci Kemal kuşandığın silahı parayla yeniden döver. Geç oyunda biriken para güce dönüşür.
// Her kademe kalıcı +%5 silah hasarı; kademeler hikâyeyle açılır (eğriyi aşmasın diye) ve pahalılaşır.
// Bileme (hazirlik.ts) gibi silah çarpanına (gear.ts honeMul) girer: dört sahne aynı değeri okur. Saf kural dosyası (DOM yok).
import { _t } from "../i18n";
import type { GameState } from "./state";
import { ledger } from "./finance";

export const USTA_YER = "demirhane";
/** Kademeler: bedel, hasar payı ve açıldığı hikâye taşı (Karaçam, Kar geçidi, Ardıç, Defterin planı). */
export const USTA_KADEME: readonly { fiyat: number; pay: number; tas: string; yer: string }[] = [
  { fiyat: 60, pay: 0.05, tas: "k_varis", yer: _t("Karaçam'a vardıktan sonra") },
  { fiyat: 120, pay: 0.05, tas: "a_gecit", yer: _t("Kar geçidinden sonra") },
  { fiyat: 200, pay: 0.05, tas: "d_varis", yer: _t("Ardıç'a vardıktan sonra") },
  { fiyat: 300, pay: 0.05, tas: "e_kayit", yer: _t("Defterin planından sonra") },
];
export const ustaSeviye = (s: GameState) => Math.max(0, Math.min(USTA_KADEME.length, s.usta ?? 0));
export const ustaPay = (s: GameState) => USTA_KADEME.slice(0, ustaSeviye(s)).reduce((a, k) => a + k.pay, 0);
export const ustaSiradaki = (s: GameState) => USTA_KADEME[ustaSeviye(s)];
export function ustaYapilir(s: GameState): { ok: true; fiyat: number } | { ok: false; reason: string } {
  const k = ustaSiradaki(s); if (!k) return { ok: false, reason: _t("Kemal: \"Bundan iyisini ben de dövemem.\"") };
  if (!(s.story?.reached ?? []).includes(k.tas)) return { ok: false, reason: _t`Sıradaki kademe ${k.yer} açılır` };
  if (s.location !== USTA_YER) return { ok: false, reason: _t("Kemal'in demirhanesine git") };
  if (!s.equipped.weapon) return { ok: false, reason: _t("Elinde silah yok") };
  if (s.money < k.fiyat) return { ok: false, reason: _t`${k.fiyat} bakır gerekir; cebinde ${s.money} var` };
  return { ok: true, fiyat: k.fiyat };
}
export function ustaIsi(s: GameState): { ok: true; seviye: number } | { ok: false; reason: string } {
  const c = ustaYapilir(s); if (!c.ok) return c;
  s.money -= c.fiyat; s.usta = ustaSeviye(s) + 1; ledger(s, _t`Kemal silahını yeniden dövdü (${s.usta}. kademe)`, -c.fiyat);
  return { ok: true, seviye: s.usta };
}
