// Dil: oyuncuya görünen her metin _t ile geçer. Anahtar Türkçe metnin kendisidir (kaynak dil Türkçe);
// şablondaki ${…} yerleri {0}, {1}… olur. Çeviriler src/i18n/<dil>.json içinde; eksik çeviri Türkçe kalır.
// Dil oyun açılırken bir kez okunur (içerik modülleri yüklenirken metinler çevrilir); dil değişince sayfa yeniden yüklenir.
// Saf TS (DOM yok): localStorage yalnız varsa okunur. Testler ve araçlar DIL ortam değişkeniyle dil seçer.
// Araç: tools/ceviri.mjs (sarılmamış metni bulur, anahtarları çıkarır, eksik çevirileri sayar).
import en from "./en.json";

export type Dil = "tr" | "en" | "xx";   // xx: sahte dil, mantığın metne bağlı olmadığını denetlemek için (her metni değiştirir)
export const DILLER: { id: Dil; ad: string }[] = [{ id: "tr", ad: "Türkçe" }, { id: "en", ad: "English" }];
export const DIL_ANAHTAR = "gelisim-dil";
const SOZLUK: Record<string, Record<string, string>> = { en };

function ilkDil(): Dil {
  const g = globalThis as { process?: { env?: Record<string, string | undefined> }; localStorage?: Storage };
  const ortam = g.process?.env?.DIL;
  if (ortam === "en" || ortam === "tr" || ortam === "xx") return ortam;
  try { const d = g.localStorage?.getItem(DIL_ANAHTAR); if (d === "en" || d === "tr" || d === "xx") return d; } catch { /* yok */ }
  return "tr";
}
let dil: Dil = ilkDil();
let soz: Record<string, string> = SOZLUK[dil] ?? {};

/** Geçerli dil. */
export const dilNe = (): Dil => dil;
/** Dili değiştirir (yalnız testler ve araçlar için; oyunda dil değişince sayfa yeniden yüklenir, bkz. ui/settings.ts dilSec). */
export function dilAyarla(d: Dil) { dil = d; soz = SOZLUK[d] ?? {}; anahtarlar = new WeakMap(); }

let anahtarlar = new WeakMap<TemplateStringsArray, string>();
const anahtarOf = (s: TemplateStringsArray) => {
  let k = anahtarlar.get(s);
  if (k === undefined) { k = s.reduce((a, p, i) => a + (i ? `{${i - 1}}` : "") + p, ""); anahtarlar.set(s, k); }
  return k;
};
const doldur = (sablon: string, v: unknown[]) => v.length ? sablon.replace(/\{(\d+)\}/g, (m, i) => (+i < v.length ? String(v[+i]) : m)) : sablon;

/** Metni geçerli dile çevirir. Düz metin: _t("Tamam"). Şablon: _t`${ad} geldi.` (anahtar "{0} geldi."). */
export function _t(s: TemplateStringsArray | string, ...v: unknown[]): string {
  const k = typeof s === "string" ? s : anahtarOf(s);
  if (dil === "tr") return typeof s === "string" ? s : doldur(k, v);
  if (dil === "xx") return doldur(`‹${k}›`, v);
  return doldur(soz[k] ?? k, v);
}
/** Büyük/küçük harf ve tarih için yerel kod (Türkçede i → İ; İngilizcede i → I). */
export const yerel = (): string => dil === "tr" ? "tr" : "en";
/** Baş harfi büyüt (dile göre). */
export const basHarf = (x: string) => x.charAt(0).toLocaleUpperCase(yerel()) + x.slice(1);
/** Anahtarın bu dilde çevirisi var mı (Türkçede hep var). */
export const cevrildi = (k: string) => dil === "tr" || k in soz;
