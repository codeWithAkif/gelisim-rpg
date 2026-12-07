// Rün stüdyosu (Faz 4): bildiğin bir büyüye kendi adını verirsin (makro rün). Ad her yerde görünür: savaş listesi, defter, anlatım.
// Saf kural dosyası (DOM yok). Adlar kayıtta (s.adlar: büyü kimliği → ad) tutulur; uygulaAdlar() çalışma anında config'e yazar.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";

export const AD_EN_AZ = 2, AD_EN_COK = 16;
/** Adlandırma hakkı: bildiğin büyü sayısı kadar değil, ilerledikçe açılır (ilk büyüden sonra 2, her 4 büyüde +1). */
export const adHakki = (s: GameState) => 2 + Math.floor((s.spellbook?.length ?? 0) / 4);
export function adTemizle(ad: string): string { return ad.replace(/\s+/g, " ").replace(/[<>&"]/g, "").trim().slice(0, AD_EN_COK); }

export function adVer(cfg: Config, s: GameState, spellId: string, ad: string): { ok: true; ad: string } | { ok: false; hata: string } {
  const sp = cfg.spell.get(spellId); if (!sp) return { ok: false, hata: _t("Böyle bir büyü yok.") };
  if (!(s.spellbook ?? []).includes(spellId) && !cfg.spell.has(spellId)) return { ok: false, hata: _t("Bu büyüyü henüz bilmiyorsun.") };
  const t = adTemizle(ad);
  if (t.length < AD_EN_AZ) return { ok: false, hata: _t`Ad en az ${AD_EN_AZ} harf olmalı.` };
  s.adlar ??= {};
  const baskasi = Object.entries(s.adlar).find(([id, a]) => id !== spellId && a.toLocaleLowerCase("tr") === t.toLocaleLowerCase("tr"));
  if (baskasi) return { ok: false, hata: _t("Bu adı başka bir büyüne verdin.") };
  if (!(spellId in s.adlar) && Object.keys(s.adlar).length >= adHakki(s)) return { ok: false, hata: _t`Şimdilik ${adHakki(s)} büyüye ad verebilirsin; yeni büyü öğrendikçe artar.` };
  s.adlar[spellId] = t; uygulaAdlar(cfg, s); return { ok: true, ad: t };
}
export function adSil(cfg: Config, s: GameState, spellId: string, orijinal: string) { if (s.adlar) delete s.adlar[spellId]; const sp = cfg.spell.get(spellId); if (sp) sp.name = orijinal; }
/** Kayıttaki adları config'e yazar (açılışta ve adlandırınca). Özgün ad ASIL'da saklanır. */
const ASIL: Record<string, string> = {};
export function uygulaAdlar(cfg: Config, s: GameState) {
  for (const [id, ad] of Object.entries(s.adlar ?? {})) { const sp = cfg.spell.get(id); if (!sp) continue; ASIL[id] ??= sp.name; sp.name = ad; }
}
export const asilAd = (cfg: Config, id: string) => ASIL[id] ?? cfg.spell.get(id)?.name ?? id;
/** NPC'ler ve anlatım için: büyünün senin verdiğin adı (yoksa özgün ad). */
export const buyuAdi = (cfg: Config, s: GameState, id: string) => s.adlar?.[id] ?? cfg.spell.get(id)?.name ?? id;
