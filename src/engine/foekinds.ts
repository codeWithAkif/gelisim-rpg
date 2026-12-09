// Harabede kurt çeşitleri: her biri farklı hızda, dayanıklılıkta ve saldırı şeklinde.
// Saf veri ve küçük yardımcılar (DOM yok); harabe motoru (scavenge.ts) kullanır, çizim sprite adını buradan türetir.
import { _t } from "../i18n";
export type FoeKind = "hizli" | "agir" | "kalin";
export interface FoeKindDef {
  name: string; note: string;
  hp: number; speed: number; dmg: number;   // temel kurda göre çarpanlar
  wind: number; cd: number;                  // saldırı hazırlığı (sn; "!" gösterilir) ve iki saldırı arası bekleme
  scale: number;                             // çizim boyu
  resist: number;                            // yakın vuruş ve okun hasar çarpanı (büyü ve yanma etkilenmez)
  lunge?: boolean;                           // uzaktan atılarak kapanır (hazırlık + hızlı sıçrayış)
  fps: number;                               // yürüme karelerinin hızı (kare/sn)
  tint: string;                              // çizim dosyası yoksa kullanılan renk süzgeci
  tag: string;                               // düşmanın üstündeki küçük yazı rengi
}
export const FOE_KINDS: Record<FoeKind, FoeKindDef> = {
  hizli: { name: _t("Yırtıcı"), note: _t("Hızlı ve çevik; uzaktan sıçrar. Az canı var."), hp: 0.6, speed: 1.55, dmg: 0.75, wind: 0.22, cd: 1.1, scale: 0.85, resist: 1, lunge: true, fps: 13, tint: "sepia(.5) saturate(1.4) brightness(1.15)", tag: "#E8B93A" },
  agir: { name: _t("Ağır kurt"), note: _t("Yavaş ama çok sert vurur; vuruşu geç gelir, atılıp kaçmak kolaydır."), hp: 2.3, speed: 0.6, dmg: 1.9, wind: 0.85, cd: 2.4, scale: 1.3, resist: 1, fps: 6, tint: "brightness(.6) saturate(.7)", tag: "#E0583A" },
  kalin: { name: _t("Kalın postlu"), note: _t("Yakın vuruş ve ok az işler; büyü ve yanma tam vurur."), hp: 1.6, speed: 0.9, dmg: 1, wind: 0.45, cd: 1.5, scale: 1.0, resist: 0.55, fps: 8.5, tint: "brightness(.85) saturate(.4) contrast(1.1)", tag: "#8FB6D9" },
};
const WOLVES = new Set(["kurt", "kar_kurdu"]);
/** Çeşit ihtimali derinleşme seviyesiyle artar. roll: 0–1 arası zar. Yalnız kurtlarda. */
export function rollKind(def: string, roll: number, level: number): FoeKind | undefined {
  if (!WOLVES.has(def)) return undefined;
  const p = 0.3 + Math.min(0.2, level * 0.04); if (roll >= p) return undefined;
  const r = roll / p; return r < 0.4 ? "hizli" : r < 0.7 ? "agir" : "kalin";
}
/** Düşman gövdesine çeşidin çarpanlarını uygular. */
export function withKind<T extends { kind?: FoeKind; hp: number; max: number; speed: number; dmg: number }>(f: T, kind: FoeKind | undefined): T {
  if (!kind) return f; const k = FOE_KINDS[kind];
  f.kind = kind; f.hp *= k.hp; f.max *= k.hp; f.speed *= k.speed; f.dmg *= k.dmg; return f;
}
/** Çizim dosyası adı: dusman_kurt_hizli (yoksa temel kurt çizimi ve renk süzgeci kullanılır). */
export const kindArt = (def: string, kind: FoeKind) => `dusman_${def}_${kind}`;
export const kindSheet = (def: string, kind: FoeKind) => `anim_${def}_${kind}_yuru`;
/** Saldırı sayfası (2×2): 1 hazırlık, 2 atılma/sıçrama, 3 ısırma, 4 toparlanma. */
export const kindAttack = (def: string, kind: FoeKind) => `anim_${def}_${kind}_saldir`;
/** Saldırı anının süreleri (sn): öne atılma ve ardından toparlanma. Çizim kareleri ve poz bunlara göre seçilir. */
export const STRIKE_TIME = 0.2, RECOVER_TIME = 0.25;
/** Çizim boyutu: temel kurdun gövde uzunluğu 9 × (640/393) birimdir. Kare sayfalarında gövde, karenin genişliğinin %80'idir. */
export const WOLF_BODY = 9 * (640 / 393), SHEET_BODY = 0.8;
/** Tek resim: gövde genişliği ölçeğe eşit olacak yükseklik. */
export const stillHeight = (scale: number, aspect: number) => (WOLF_BODY * scale) / aspect;
/** Kare sayfası: bir karenin yüksekliği (aspect: kare genişliği / yüksekliği). */
export const sheetHeight = (scale: number, aspect: number) => (WOLF_BODY * scale) / SHEET_BODY / aspect;
