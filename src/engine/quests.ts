// Görevler ve mantıklı ödüller: ödülü verenin imkânı ve görevin onun için önemi belirler.
import { _t } from "../i18n";
import type { Config } from "./config";
import { type Bonus, bonusMoney, basari } from "./encounter";
import { type GameState, addRep, log, repOf, DAY_MINUTES, NIGHT_START } from "./state";
import { NPCS, QUESTS, GAME_ITEMS, type QuestDef } from "../content/world";
import { addItem } from "./inventory";
import { REGION_NAMES, NPC_PLACE } from "../content/map";
import { place } from "./travel";
import { applyGain, type GainReport } from "./progression";
import { dostArttir, dostluk, tepki } from "./dostluk";
import { grantRelic } from "./relics";
import type { Relic } from "../content/relics";
import { diziOf, type GorevSetId } from "../content/gorev-setleri";
import { CHAPTERS } from "../content/story";
import { isinHazirligi } from "./hazirlik";
import { aciktir, yor } from "./yemek";

export function npc(id: string) { return NPCS.find(n => n.id === id)!; }

export type QuestView = { def: QuestDef; status: "yeni" | "aktif" | "bitti" | "kilitli"; reason?: string };
export function questList(s: GameState): QuestView[] {
  return QUESTS.filter(def => !def.after || s.story.reached.includes(def.after) || s.quests[def.id]).map(def => {
    const st = s.quests[def.id]?.status;
    if (def.retiredBy && s.quests[def.retiredBy]?.status === "bitti") return { def, status: "bitti" as const };
    if (st === "bitti" && !def.repeatable) return { def, status: "bitti" };
    if (st === "aktif") return { def, status: "aktif" };
    if (def.siege && def.id !== "t_barikat" && !s.story.reached.includes("t_barikat")) return { def, status: "kilitli", reason: _t("Önce Veli'den barikat kurmayı öğren") };
    const missing = (def.requires ?? []).filter(r => s.quests[r]?.status !== "bitti");
    if (missing.length) return { def, status: "kilitli", reason: _t("Önce: ") + missing.map(m => QUESTS.find(q => q.id === m)?.title).join(", ") };
    return { def, status: "yeni" };
  });
}

/** İlk barikat: kuşatmaya, El işi'nden yaptığın barikat sayısı kadar kazıkla girilir; hiç yapmadıysan girilmez. */
export const barikatYapildi = (s: GameState) => (s.yapi?.kazik_barikat?.n ?? 0) > 0;
/** İşi üstlenir. Yol azığı verildiyse onun notunu döndürür (ekranda gösterilsin). */
export function acceptQuest(s: GameState, id: string): string | undefined {
  const def = QUESTS.find(q => q.id === id)!;
  s.quests[id] = { ...s.quests[id], status: "aktif" };
  if (id === "t_barikat" && !s.quests[id]?.count && !s.story.flags.barikat_malzeme) {   // Veli ilk barikatın malzemesini verir; kazığı sen yaparsın
    s.story.flags.barikat_malzeme = s.day; for (const [k, n] of Object.entries({ odun: 6, ip: 3, demir_parca: 1 })) s.inventory[k] = (s.inventory[k] ?? 0) + n;
    log(s, _t("Veli kazık için odun, ip ve demir parçası verdi. Çanta → El işi'nden kazık barikatı yap."), "quest");
  }
  if (!s.metNpcs.includes(def.giverNpc)) s.metNpcs.push(def.giverNpc);
  log(s, _t`${npc(def.giverNpc).name}: "${def.title}" işini üstlendin.`, "quest");
  // yol azığı: iş başka yerde bitiyorsa veren eline yola çıkarken verir; bir kez
  if (def.azik && !s.quests[id]?.count && !s.story.flags["azik_" + id]) {
    s.story.flags["azik_" + id] = s.day; for (const [k, n] of Object.entries(def.azik.items)) s.inventory[k] = (s.inventory[k] ?? 0) + n;
    log(s, def.azik.note, "quest"); return def.azik.note;
  }
}

export interface RewardReport { items: Record<string, number>; money: number; rep: number; note: string; dropped: Record<string, number>; gains: GainReport; relics: Relic[]; after?: string; bonus?: string; dost?: { ad: string; n: number; toplam: number }; puan?: number; teslim?: { kim: string; yer: string }; hazirlik?: { ad: string; etki: string } }
export function completeQuest(cfg: Config, s: GameState, id: string, bonus?: Bonus, puan?: number): RewardReport {
  const def = QUESTS.find(q => q.id === id)!;
  const count = (s.quests[id]?.count ?? 0) + 1;
  s.quests[id] = { status: "bitti", count };
  // yaşadığın her şey (öğrendiklerin, bulduğun kadim eşya) hemen; teşekkür (itibar, eşya, para, dostluk) işi verenden gelir
  const gains: GainReport = {};
  for (const [a, n] of Object.entries(def.rewards.gains ?? {})) applyGain(cfg, s, a, n * (puan === undefined ? 1 : 0.6 + 0.8 * puan), gains);
  const relics: Relic[] = [];
  for (const r of def.rewards.relics ?? []) { const g = grantRelic(cfg, s, r, gains); if (g) relics.push(g); }
  for (const n of [def.giverNpc, "ayse"]) if (!s.metNpcs.includes(n)) s.metNpcs.push(n);
  if (id === "annenin_izi" && !s.metNpcs.includes("zehra")) s.metNpcs.push("zehra");
  if (def.afterText && count === 1) log(s, def.afterText, "quest");
  const after = count === 1 ? def.afterText : undefined;
  if (teslimGerek(s, def)) {
    (s.teslim ??= []).push({ id, bonus, puan });
    const yer = NPC_PLACE[def.giverNpc]; const giver = npc(def.giverNpc);
    log(s, _t`İş bitti. ${giver.name} ${place(yer)?.name ?? ""} tarafında bekliyor; ödülünü oraya varınca alırsın.`, "quest");
    return { puan, items: {}, money: 0, rep: 0, note: _t`${giver.name} burada değil. Ödülün onda: ${place(yer)?.name ?? ""} tarafına dönünce teslim edersin.`, dropped: {}, gains, relics, after, teslim: { kim: giver.name, yer: place(yer)?.name ?? "" } };
  }
  return { ...tesekkur(cfg, s, def, count, bonus), puan, gains, relics, after };
}
/** İşi veren, işin bittiği yerde değilse ödül ona dönünce verilir (görevde `teslim: true`). */
export function teslimGerek(s: GameState, def: QuestDef): boolean {
  const yer = NPC_PLACE[def.giverNpc]; return !!def.teslim && !!yer && yer !== s.location;
}
/** Teslim bekleyen işlerden, bu yerdeki kişinin verecekleri. */
export function teslimBurada(s: GameState): string[] {
  return (s.teslim ?? []).filter(t => { const d = QUESTS.find(q => q.id === t.id); return d && NPC_PLACE[d.giverNpc] === s.location; }).map(t => t.id);
}
/** İşi verenin yanına vardın: ödülü verir. */
export function teslimEt(cfg: Config, s: GameState, id: string): RewardReport | null {
  const i = (s.teslim ?? []).findIndex(t => t.id === id); if (i < 0) return null;
  const t = s.teslim!.splice(i, 1)[0]; const def = QUESTS.find(q => q.id === id)!;
  return { ...tesekkur(cfg, s, def, s.quests[id]?.count ?? 1, t.bonus), puan: t.puan, gains: {}, relics: [] };
}
/** İşi verenin teşekkürü: itibar, eşya, para, dostluk. */
function tesekkur(cfg: Config, s: GameState, def: QuestDef, count: number, bonus?: Bonus) {
  const imp = cfg.importance(def.importance);
  // tekrarlanan iş aynı tanınırlığı her seferinde vermez
  const rep = (imp?.repGain ?? 1) / (def.repeatable ? Math.min(4, count) : 1) * (bonus?.night ? 1.3 : 1);
  addRep(s, s.region, "taninirlik", rep);
  addRep(s, s.region, "guven", rep * 0.6);
  if (def.importance !== "basit") addRep(s, s.region, "onur", rep * 0.5);
  const items = def.rewards.items ?? {};
  const dropped: Record<string, number> = {};
  for (const [k, v] of Object.entries(items)) { const d = addItem(cfg, s, k, v); if (d) dropped[k] = d; }
  const extra = bonus ? bonusMoney(def.rewards.money ?? 0, bonus) : 0;
  const para = Math.round((def.rewards.money ?? 0) * (tepki(s, def.giverNpc) === "korku" ? 0.5 : 1));
  s.money += para + extra;
  const neden = [bonus?.night ? _t("Gece işi") : "", bonus?.extraFoes ? _t("beklenenden kalabalıktı") : "", basari(bonus?.kayip)?.ad ?? ""].filter(Boolean).join(", ");
  const bonusText = extra && neden ? _t`${neden.charAt(0).toUpperCase()}${neden.slice(1)}: ${extra > 0 ? "+" : "−"}${Math.abs(extra)} bakır.` : undefined;
  if (def.rewards.pet && !s.pet) s.pet = { id: def.rewards.pet, name: _t("Karabaş"), bond: 5 };
  const dostOnce = dostluk(s, def.giverNpc); const dostSon = dostArttir(s, def.giverNpc, def.repeatable ? 0.5 : def.importance === "hayati" ? 3 : 2);
  const giver = npc(def.giverNpc);
  log(s, _t`${giver.name} teşekkür etti. ${def.rewards.note} ${REGION_NAMES[s.region as keyof typeof REGION_NAMES] ?? _t("Burada")} tanınırlığın ${Math.floor(repOf(s, s.region, "taninirlik"))}.`, "quest");
  const hz = count === 1 ? isinHazirligi(def.id) : undefined;
  return { dost: { ad: giver.name, n: +(dostSon - dostOnce).toFixed(1), toplam: +dostSon.toFixed(1) }, items, money: para + extra, rep, note: def.rewards.note, dropped, bonus: bonusText, ...(hz ? { hazirlik: { ad: hz.ad, etki: hz.etki } } : {}) };
}

/** Görevin enerji bedeli: iş uzadıkça yorar (60 dk ≈ 28, 90 dk ≈ 37); günde 2–3 iş sonrası uyku gerekir. */
export const isEnerji = (def: { minutes: number }) => Math.round(10 + def.minutes * 0.3);
/** Savaşsız görevi yerinde bitirir (yolculuk ayrıca haritadan yapılır). */
export function walkQuest(cfg: Config, s: GameState, id: string, puan?: number): RewardReport | { error: string } {
  const def = QUESTS.find(q => q.id === id)!;
  if (s.journey) return { error: _t("Yoldasın") };
  // gece işi: gündüz başlanırsa akşam beklenir (gece yarısına doğru başlar)
  if (def.night) {
    const startAt = Math.max(s.minute, NIGHT_START + 180);
    if (DAY_MINUTES - startAt < def.minutes) return { error: _t("Bu gece için çok geç; yarın akşam gel") };
    aciktir(s, (startAt - s.minute) / 60 * 3); s.minute = startAt;
  }
  if (DAY_MINUTES - s.minute < def.minutes) return { error: _t("Bugün buna vakit yok") };
  s.minute += def.minutes; yor(s, isEnerji(def)); aciktir(s, 3);
  return completeQuest(cfg, s, id, undefined, puan);
}

export function itemName(cfg: Config, id: string) { return GAME_ITEMS[id]?.name ?? cfg.item.get(id)?.name ?? id; }

/** Görevin türü: neyi takip edeceğin anlaşılsın. */
export type QuestKind = "ana" | "hikaye" | "yan";
// yan hikâye dizisinin her işi (ilki basit, sonu hayati olsa da) yan hikâyedir: set karışmasın
export const questKind = (def: { id?: string; importance: string; repeatable?: boolean; story?: boolean }): QuestKind => def.id && diziOf(def.id) ? "hikaye" : def.importance === "hayati" || def.story ? "ana" : def.repeatable || def.importance === "basit" ? "yan" : "hikaye";
/** İşin seti (hangi hikâyeyi takip ettiğin): dizi önekiyle, yoksa türüyle. Simgesi ui/sketch.ts SET_ICONS. */
export const gorevSeti = (def: { id: string; importance: string; repeatable?: boolean; story?: boolean }): GorevSetId => diziOf(def.id) ?? questKind(def);
/** Hikâye adımının seti: dizi adımıysa dizisi, yan adımsa yan hikâye, değilse ana hikâye. */
export const adimSeti = (m: { id: string; side?: boolean }): GorevSetId => diziOf(m.id) ?? (m.side ? "hikaye" : "ana");
/** Setteki işlerden kaçı bitti (yalnız diziler için anlamlı). */
export function setIlerleme(s: GameState, set: GorevSetId): { bitti: number; toplam: number } {
  const qs = QUESTS.filter(q => gorevSeti(q) === set); return { bitti: qs.filter(q => s.quests[q.id]?.status === "bitti").length, toplam: qs.length };
}
export const KIND_ORDER: Record<QuestKind, number> = { ana: 0, hikaye: 1, yan: 2 };

/* ---------- seçimle alınan işler ----------
 * Ana hikâye işleri kendiliğinden gelir (hikâye sayfası üstlendirir, Görevler'de görünür). Geri kalan her iş (yan iş, yan hikâye,
 * diziler, ahitler) veren kişinin yanında teklif edilir: alırsan Görevler'de görünür, almazsan teklif onda bekler.
 * Ana hikâyenin bir işi gerektirdiği yan işler (requires zinciri) ve ana sayfaların üstlendirdikleri ana yoldadır, seçimli değildir. */
let anaYol: Set<string> | undefined;
function anaYolu(): Set<string> {
  if (anaYol) return anaYol;
  const set = new Set<string>(); const ekle = (id: string) => { if (set.has(id)) return; set.add(id); for (const r of QUESTS.find(q => q.id === id)?.requires ?? []) ekle(r); };
  for (const q of QUESTS) if (questKind(q) === "ana") ekle(q.id);
  const ids = new Set(QUESTS.map(q => q.id));
  for (const ch of CHAPTERS) for (const m of ch.milestones) {
    if (m.side || diziOf(m.id)) continue;
    if (m.accept) ekle(m.accept);
    // ana sayfanın beklediği işler: reached içinde adı geçen iş kimlikleri (done(s, "kopek") gibi)
    for (const x of m.reached.toString().matchAll(/["'`]([a-z0-9_]+)["'`]/g)) if (ids.has(x[1])) ekle(x[1]);
  }
  return (anaYol = set);
}
/** Bu iş seçimle mi alınır (teklif edilir, kendiliğinden gelmez)? */
export const secimli = (def: QuestDef) => !anaYolu().has(def.id);
