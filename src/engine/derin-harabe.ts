// Derin harabe (yan oyun): aynı harabe aramasıyla (scavenge.ts, scav-view.ts) aşağı aşağı inilir.
// Her derinlik bir harabe: daha çok kat, oda, bekçi, baskın; kurtlardan haydutlara, muhafızlara. Katlar sırayla bir kural alır
// (çamur, karanlık, tuzak, duman); her 5. derinlikte bekçibaşı ve mühürlü sandık (scavenge.ts seviye kuralı).
// Çıkışa varınca kamp: bulduğun çantaya eklenir; ya daha derine inersin ya yukarı çıkıp çantayı kurtarırsın.
// Ölürsen bu inişte topladığın bütün çanta gider. Can derinlikten derinliğe taşınır; kampta biraz soluklanırsın.
// Koşu kaydın kopyasıyla oynanır (gece.ts gibi): ana kayda yalnız rekor yazılır. Saf TypeScript (DOM yok).
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { type ScavSite, type ScavResult, harabeSave } from "./scavenge";
import { maxHp } from "./combat";
import { itemInfo } from "./inventory";

/** Derinlik derinlik kural sırası (5'te bir kuralsız kat; seviye 5'in katlarında bekçibaşı da gelir). */
export const DERIN_KURAL = ["", "camur", "karanlik", "tuzak", "duman"] as const;
/** Kampta soluklanma: en çok canın bu payı. */
export const KAMP_SIFA = 0.25;
const ADLAR = [_t("Kırık sandık"), _t("Dolap"), _t("Fıçı"), _t("Taş niş"), _t("Çuval"), _t("Kasa")];

/** d. derinliğin harabesi (1'den başlar). */
export function derinSite(d: number): ScavSite {
  const kural = DERIN_KURAL[(d - 1) % DERIN_KURAL.length];
  const tier = Math.min(4, 1 + Math.floor((d - 1) / 3)) as 1 | 2 | 3 | 4;
  const foes = d <= 3 ? ["kurt"] : d <= 6 ? ["haydut", "kurt"] : d <= 9 ? ["muhafiz", "haydut", "kurt"] : ["muhafiz", "haydut"];
  return {
    id: kural ? `derin_${kural}` : "derin", place: d <= 3 ? "koru" : d <= 6 ? "karacam_sarnic" : "ardic_kul", tier,
    name: _t`Derin harabe · ${d}. derinlik`, desc: "",
    floors: Math.min(5, 1 + Math.ceil(d / 3)), rooms: Math.min(7, 3 + Math.ceil(d / 2)), vault: d >= 3,
    guards: 2 + Math.floor(d / 3), raids: Math.min(4, 1 + Math.floor(d / 3)), raidSize: 2,
    foes, spotsPerFloor: 4, names: ADLAR,
    loot: [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 1 + Math.min(2, Math.floor(d / 3)) }, { item: "deri", w: 3, n: [1, 2] }, { item: "ok", w: 3, n: [2, 4] },
      { item: "ip", w: 2 }, { item: "demir_parca", w: 3, n: [1, 1 + Math.floor(d / 3)] }, { item: "eski_sikke", w: Math.min(3, d - 1) }, { money: [1 + d, 3 + 2 * d], w: 4 }],
    unlock: () => null,
  };
}

export interface DerinKosu {
  s: GameState;                       // kaydın kopyası
  derinlik: number;                   // şimdiki (ya da az önce bitirilen) derinlik
  canta: Record<string, number>;      // bu inişte bulunanlar (ölünce gider)
  bakir: number;
  faz: "in" | "kamp" | "bitti"; sonuc?: "cikti" | "oldu";
  kayip?: { canta: Record<string, number>; bakir: number };   // ölünce giden (gösterim için)
  oldurme: number; aranan: number;
}

/** Koşuyu başlat: kaydın kopyası, can dolu, gün sabah. */
export function derinBaslat(cfg: Config, kayit: GameState): DerinKosu {
  const s: GameState = structuredClone(kayit);
  s.harabe = {}; s.journey = undefined; s.hp = maxHp(cfg, s);
  return { s, derinlik: 1, canta: {}, bakir: 0, faz: "in", oldurme: 0, aranan: 0 };
}

/** Sıradaki inişe hazırla: o derinliğin harabesi yeni; yorgunluk ve saat sıfırlanır (koşu zamana bağlı değil). */
export function derinHazirla(k: DerinKosu): ScavSite {
  const site = derinSite(k.derinlik);
  k.s.harabe = {}; harabeSave(k.s, site.id).level = k.derinlik;
  k.s.energy = 100; k.s.minute = 8 * 60; k.s.satiety = Math.max(k.s.satiety, 70);
  k.faz = "in"; return site;
}

/** Harabe bitince: çıktıysan bulduğun çantaya eklenir ve kampa geçilir; öldüysen iniş biter, çanta gider. */
export function derinSonuc(k: DerinKosu, r: ScavResult) {
  k.oldurme += r.kills; k.aranan += r.searched;
  if (r.result === "dead") { k.kayip = { canta: { ...k.canta, ...topla(k.canta, r.lostItems) }, bakir: k.bakir }; k.canta = {}; k.bakir = 0; k.faz = "bitti"; k.sonuc = "oldu"; return; }
  k.canta = topla(k.canta, r.items); k.bakir += r.money; k.faz = "kamp";
}
const topla = (a: Record<string, number>, b: Record<string, number>) => { const o = { ...a }; for (const [id, n] of Object.entries(b)) if (n > 0) o[id] = (o[id] ?? 0) + n; return o; };

/** Kampta soluklan (her kampta bir kez): canın KAMP_SIFA'sı kadar. Kazanılan can. */
export function derinSoluklan(cfg: Config, k: DerinKosu): number {
  if (k.faz !== "kamp") return 0;
  const m = maxHp(cfg, k.s), once = k.s.hp; k.s.hp = Math.min(m, k.s.hp + Math.round(m * KAMP_SIFA)); return k.s.hp - once;
}
/** Daha derine in. */
export function derinIn(k: DerinKosu) { if (k.faz === "kamp") { k.derinlik++; k.faz = "in"; } }
/** Yukarı çık: çanta kurtulur, koşu biter. */
export function derinCik(k: DerinKosu) { if (k.faz === "kamp") { k.faz = "bitti"; k.sonuc = "cikti"; } }

/** Çantanın değeri: bakır + eşyaların fiyatı (fiyatı olmayan 1). */
export function cantaDeger(cfg: Config, canta: Record<string, number>, bakir: number): number {
  return bakir + Object.entries(canta).reduce((t, [id, n]) => t + Math.max(1, itemInfo(cfg, id).price ?? 1) * n, 0);
}
/** Puan: çıktıysan derinlik × 10 ve çantanın değeri; öldüysen yalnız derinlik × 5. */
export const derinPuan = (cfg: Config, k: DerinKosu) => k.sonuc === "cikti" ? k.derinlik * 10 + cantaDeger(cfg, k.canta, k.bakir) : (k.derinlik - 1) * 5;

/** Rekoru ana kayda yaz. */
export function derinKaydet(cfg: Config, s: GameState, k: DerinKosu): { puan: number; rekor: boolean } {
  const puan = derinPuan(cfg, k); const r = s.derin ?? { enIyi: 0, enDerin: 0, kosu: 0 };
  const enDerin = k.sonuc === "cikti" ? k.derinlik : k.derinlik - 1;
  s.derin = { enIyi: Math.max(r.enIyi, puan), enDerin: Math.max(r.enDerin, enDerin), kosu: r.kosu + 1 };
  return { puan, rekor: puan > r.enIyi };
}
