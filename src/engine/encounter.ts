// Karşılaşmalar: kaç düşman çıkar, gece ne değişir, hangi savaş şekilleriyle karşılanır.
// Her karşılaşmada (görev savaşı ya da yolda pusu) oyuncu nasıl savaşacağını seçer:
// göğüs göğüse (altıgen taktik savaş), barikat kur (dalga savunması), gizlen (sız, pusu kur ya da kaç).
import { _t } from "../i18n";
import type { GameState } from "./state";
import { isNight } from "./state";
import { Rng } from "./rng";
import { ENEMIES } from "../content/world";
import type { SiegeDef } from "./siege";

export const isBoss = (id: string) => (ENEMIES[id]?.scale ?? 1) > 1;
export const isHuman = (id: string) => ENEMIES[id]?.species === "insan";

/** Karşılaşmanın tohumu: aynı gün aynı iş aynı sonucu verir (yeniden açınca değişmez); gece başkadır. */
export function encounterSeed(s: GameState, key: string): number {
  let h = (s.seed ^ (s.day * 2654435761) ^ ((s.quests[key]?.count ?? 0) * 40503) ^ (isNight(s) ? 0x9e37 : 0)) | 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}

/**
 * Bu sefer kaç düşman çıkıyor. Lider (büyük düşman) hep oradadır; sürü/devriye sayısı oynar:
 * ilk seferinde tam yazılan kadar, sonrakilerde bir eksik ya da bir fazla; tekrarlarda gece bir fazla gelir.
 */
export function rollFoes(s: GameState, ids: string[], key: string): string[] {
  const rng = new Rng(encounterSeed(s, key));
  const bosses = ids.filter(isBoss), regular = ids.filter(i => !isBoss(i));
  if (!regular.length) return [...ids];
  const first = (s.quests[key]?.count ?? 0) === 0;
  // ilk sefer yazıldığı kadar gelir (eskiden bir eksik gelebiliyordu, ilk savaşlar bu yüzden kolaydı); gece fazlası tekrarlarda
  let n = first ? regular.length : regular.length + rng.int(-1, 1);
  if (isNight(s) && !first) n += 1;
  n = Math.max(1, Math.min(regular.length + 2, n));
  const out = Array.from({ length: n }, (_, i) => regular[i] ?? rng.pick(regular));
  return [...bosses, ...out];
}

/** Gece işinin, fazladan düşmanın ve savaşın temizliğinin getirisi: daha çok (ya da daha az) para ve tanınırlık. */
export interface Bonus { night: boolean; extraFoes: number; kayip?: number }
/** Savaşın temizliği para ödülünü ölçekler: kayıp = savaşta giden can / en yüksek can. Dört sahne (altıgen, barikat, gizlenme, harabe baskını)
 *  aynı eşikleri kullanır; harabedeki "Temiz savunma" (scavenge.ts raidBonus) da %15 / %40'tır. İyi oynayan daha çok kazanır. */
export const BASARI: readonly { en: number; carpan: number; ad: string }[] = [
  { en: 0.15, carpan: 1.4, ad: _t("Temiz iş") }, { en: 0.4, carpan: 1.15, ad: _t("İyi iş") }, { en: 0.75, carpan: 1, ad: "" }, { en: Infinity, carpan: 0.7, ad: _t("Ucu ucuna") },
];
export const basari = (kayip?: number) => kayip === undefined ? null : BASARI.find(b => kayip <= b.en)!;
/** Küçük ödüllerde de fark hissedilsin: başarı payı en az 5 bakırlık ödül üstünden hesaplanır. */
export const BASARI_TABAN = 5;
export function basariPayi(baseMoney: number, kayip?: number): number {
  const b = basari(kayip); if (!b || b.carpan === 1 || baseMoney <= 0) return 0;
  const v = Math.round(Math.max(BASARI_TABAN, baseMoney) * (b.carpan - 1));
  return b.carpan > 1 ? Math.max(1, v) : Math.max(-(baseMoney - 1), Math.min(-1, v));   // ucu ucuna: ödülün en az 1 bakırı kalır
}
export function bonusOf(s: GameState, base: string[], actual: string[], kayip?: number): Bonus {
  return { night: isNight(s), extraFoes: Math.max(0, actual.length - base.length), ...(kayip === undefined ? {} : { kayip }) };
}
export function bonusMoney(baseMoney: number, b: Bonus): number {
  return (b.night ? Math.max(2, Math.ceil(baseMoney * 0.6)) : 0) + b.extraFoes * 2 + basariPayi(baseMoney, b.kayip);
}

/* ---------- savaş şekilleri ---------- */
export type Mode = "yakin" | "barikat" | "gizlen";
export type Context = "gorev" | "yol";
export interface ModeOption { id: Mode; name: string; desc: string; outcome: string; ok: boolean; reason?: string }
/**
 * Gizlenince ne olur: insan devriyesinden sızarsın (iş savaşsız biter), hayvana ya da lidere
 * gizlice yaklaşıp pusu kurarsın (savaş, onlar seni fark etmeden başlar). Yolda: sıyrılıp kaçarsın.
 */
export function stealthGoal(ids: string[], ctx: Context): "sizma" | "pusu" | "kacis" {
  if (ctx === "yol") return "kacis";
  return ids.every(isHuman) && !ids.some(isBoss) ? "sizma" : "pusu";
}
/** Barikat savaş modu, Dülger Veli'den "İlk barikat" öğrenilene dek kapalı (dört sahne: kuşatma, nöbet, harabe kapısı, devriye). */
export const barikatAcik = (s: GameState) => s.story.reached.includes("t_barikat");
export const BARIKAT_KILIT = _t("Önce Dülger Veli'den barikat kurmayı öğren (Veli'nin barikatı işi).");
/** Barikat hazırlık ister: düşmana sen gidiyorsan (iş, av) kazık çakacak vaktin olur; yolda üstüne gelirlerse
 *  (baskın) olmaz, göğüs göğüse ya da gizlenerek karşılanır. akif'in kuralı. */
export const BARIKAT_BASKIN = _t("Üstüne geldiler; kazık çakacak vakit yok.");
export function modeOptions(s: GameState, ids: string[], ctx: Context): ModeOption[] {
  const baskin = ctx === "yol";
  const human = ids.some(isHuman); const goal = stealthGoal(ids, ctx);
  const tired = s.energy < 15 ? _t("Bu yorgunlukla olmaz; dinlen.") : undefined;
  return [
    { id: "yakin", name: _t("Göğüs göğüse"), desc: _t("Araziyi oku, nereden gireceğini seç, sırayla vuruş."), outcome: _t("Hepsini yenersen iş biter."), ok: !tired, reason: tired },
    { id: "barikat", name: _t("Barikat kur"), desc: _t`Kazık çak, ${s.pet ? _t("köpeğini yerleştir, ") : ""}dalga dalga gelenleri ok ve büyüyle karşıla.`,
      outcome: _t("Dalgaları kırarsan iş biter. Barikat görünce yenileri de gelir."), ok: !tired && barikatAcik(s) && !baskin, reason: !barikatAcik(s) ? BARIKAT_KILIT : baskin ? BARIKAT_BASKIN : tired },
    { id: "gizlen", name: goal === "kacis" ? _t("Gizlenip kaç") : goal === "sizma" ? _t("Gizlenip sız") : _t("Gizlenip pusu kur"),
      desc: human ? _t("Muhafızların bakışından uzak dur; çalıların ardından, duvar diplerinden geç.") : _t("Rüzgârın altından git; kurtlar gözden önce kokunu alır."),
      outcome: goal === "kacis" ? _t("Görünmeden geçersen savaş olmaz.") : goal === "sizma" ? _t("Görünmeden içeri girersen iş savaşsız biter.") : _t("Görünmeden yaklaşırsan savaş, onlar seni fark etmeden başlar."),
      ok: true },
  ];
}

/** Barikat savaşı: karşılaşmanın düşmanlarından dalgalar kurar. Barikat görünce sürüye yenileri katılır. */
export const BARIKAT_CARPAN = 6;   // barikat görünce sürü büyür: her düşman bu kadar gelir (kolay mod dengesi)
export function siegeFromFoes(name: string, ids: string[], ground: SiegeDef["ground"]): SiegeDef {
  const bosses = ids.filter(isBoss), regular = ids.filter(i => !isBoss(i));
  const kinds = [...new Set(regular.length ? regular : ids)];
  const pool = regular.length ? regular : ids;
  const total = Math.round((pool.length + (bosses.length ? 1 : 0)) * BARIKAT_CARPAN) + (bosses.length ? 3 : 0);
  const waveCount = Math.min(6, Math.max(3, 2 + Math.ceil(total / 4)));
  const sizes = Array.from({ length: waveCount }, (_, i) => Math.floor(total / waveCount) + (i < total % waveCount ? 1 : 0)).sort((x, y) => x - y);
  let k = 0;
  const waves = sizes.map((n, w) => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < n; i++) { const d = pool[k % pool.length] ?? kinds[k % kinds.length]; k++; counts[d] = (counts[d] ?? 0) + 1; }
    if (w === waveCount - 1) for (const b of bosses) counts[b] = (counts[b] ?? 0) + 1;
    return { foes: Object.entries(counts).map(([def, count]) => ({ def, count })), interval: Math.max(1.2, 2.6 - w * 0.3) };
  });
  return { id: "karsilasma", name, ground, waves };
}
export function groundOf(region: string, ids: string[]): SiegeDef["ground"] {
  if (region === "ayazkale" || ids.includes("kar_kurdu")) return "kar";
  return ids.some(isHuman) ? "tas" : "cayir";
}
