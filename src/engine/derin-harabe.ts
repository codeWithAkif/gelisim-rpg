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
import { yanBasari } from "./ilan";
import { basariSay, odulVer, esikOdulu, type Odul, type Verilen } from "./yan-odul";

/** Derinlik derinlik kural sırası (5'te bir kuralsız kat; seviye 5'in katlarında bekçibaşı da gelir). */
export const DERIN_KURAL = ["", "camur", "karanlik", "tuzak", "duman"] as const;
/** Kampta soluklanma: en çok canın bu payı. */
export const KAMP_SIFA = 0.25;
const ADLAR = [_t("Kırık sandık"), _t("Dolap"), _t("Fıçı"), _t("Taş niş"), _t("Çuval"), _t("Kasa")];

/** İlk DERIN_KOLAY derinlik giriş katı: tek kat, bir iki kurt; yalnız değnek ve yayla gelen de geçebilsin.
 *  Sonrası eski sıra: (d − DERIN_KOLAY). derinlik zorluğunda. */
export const DERIN_KOLAY = 2;
/** Derinliğin zorluk sırası (giriş katlarından sonra 1'den başlar). */
export const derinEtkin = (d: number) => Math.max(1, d - DERIN_KOLAY);
/** Bekçibaşı bu derinlikte mi (giriş katlarından sonra her 5.). */
export const bekcibasiDerin = (d: number) => d > DERIN_KOLAY && derinEtkin(d) % 5 === 0;
const LOOT = (d: number): ScavSite["loot"] => [{ item: "sargi_bezi", w: 3 }, { item: "yara_merhemi", w: 1 + Math.min(2, Math.floor(d / 3)) }, { item: "deri", w: 3, n: [1, 2] }, { item: "ok", w: 3, n: [2, 4] },
  { item: "ip", w: 2 }, { item: "demir_parca", w: 3, n: [1, 1 + Math.floor(d / 3)] }, { item: "eski_sikke", w: Math.min(3, Math.max(0, d - 1)) }, { money: [1 + d, 3 + 2 * d], w: 4 }];

/** d. derinliğin harabesi (1'den başlar). */
export function derinSite(d: number): ScavSite {
  if (d <= DERIN_KOLAY) return {
    id: "derin", place: "koru", tier: 1, name: _t`Derin harabe · ${d}. derinlik`, desc: "",
    floors: 1, rooms: 2 + d, vault: false, guards: d, raids: 1, raidSize: 1, foes: ["kurt"], spotsPerFloor: 4, names: ADLAR,
    loot: LOOT(1), unlock: () => null, asagi: true,
  };
  const e = derinEtkin(d);
  const kural = DERIN_KURAL[(e - 1) % DERIN_KURAL.length];
  const tier = Math.min(4, 1 + Math.floor((e - 1) / 3)) as 1 | 2 | 3 | 4;
  const foes = e <= 3 ? ["kurt"] : e <= 6 ? ["haydut", "kurt"] : e <= 9 ? ["muhafiz", "haydut", "kurt"] : ["muhafiz", "haydut"];
  return {
    id: kural ? `derin_${kural}` : "derin", place: e <= 3 ? "koru" : e <= 6 ? "karacam_sarnic" : "ardic_kul", tier,
    name: _t`Derin harabe · ${d}. derinlik`, desc: "",
    floors: Math.min(5, 1 + Math.ceil(e / 3)), rooms: Math.min(7, 3 + Math.ceil(e / 2)), vault: e >= 3,
    guards: 2 + Math.floor(e / 3), raids: Math.min(4, 1 + Math.floor(e / 3)), raidSize: 2,
    foes, spotsPerFloor: 4, names: ADLAR, loot: LOOT(e),
    unlock: () => null, asagi: true,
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
  k.s.harabe = {}; harabeSave(k.s, site.id).level = derinEtkin(k.derinlik);   // seviye kuralı (bekçi, baskın, bekçibaşı) zorluk sırasıyla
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

/** Sağ çıkışın ana oyundaki küçük ödülü: derinlik kadar bakır (en çok 8) ve çantadaki en değerli eşyadan bir tane.
 *  Çantanın kalanı aşağıda kalır (yan oyun ana kaydı beslemesin). */
export function derinOdulu(cfg: Config, k: DerinKosu): Odul {
  const en = Object.keys(k.canta).sort((a, b) => (itemInfo(cfg, b).price ?? 1) - (itemInfo(cfg, a).price ?? 1))[0];
  return { bakir: Math.min(8, k.derinlik), esya: en ? { [en]: 1 } : {} };
}
/** Rekoru ana kayda yaz; sağ çıktıysan küçük ödül (günde GUNLUK.derin kez), 5., 10., 15. … derinliği ilk geçişte büyük ödül. */
export function derinKaydet(cfg: Config, s: GameState, k: DerinKosu): { puan: number; rekor: boolean; verilen?: Verilen; sayildi: boolean; buyuk: number } {
  const puan = derinPuan(cfg, k); const r = s.derin ?? { enIyi: 0, enDerin: 0, kosu: 0 };
  const enDerin = k.sonuc === "cikti" ? k.derinlik : k.derinlik - 1;
  s.derin = { ...r, enIyi: Math.max(r.enIyi, puan), enDerin: Math.max(r.enDerin, enDerin), kosu: r.kosu + 1 };
  const e = esikOdulu(s, r.buyukDerin ?? 0, enDerin, "derin"); s.derin.buyukDerin = e.yeni;
  const out = { puan, rekor: puan > r.enIyi, sayildi: false, buyuk: e.hak };
  if (k.sonuc === "cikti") yanBasari(s, "derin", k.derinlik);   // üstlenilen ilan
  if (k.sonuc !== "cikti" || !basariSay(s, "derin", false).sayildi) return out;
  return { ...out, sayildi: true, verilen: odulVer(cfg, s, derinOdulu(cfg, k)) };
}
