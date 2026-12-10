// Büyü sentezi kuralları: çizilen element işaretlerinden madde, son işaretten biçim; ikisinden büyü.
// Keşif: yeni bir hücre ilk kez başarıyla yapılınca deftere yazılır (s.spellbook). Deney: savaş dışında,
// mana ve zaman harcayarak dener; doğru dizi kavrayış biriktirir (birkaç denemede açılır), yanlışı söner (ipucu)
// ya da elinde patlar. DOM yok.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { DAY_MINUTES } from "./state";
import { MOTHER_PAGES, motherPage, type MotherPage } from "../content/mother-pages";
import { ISARETLER } from "../content/okuma";
import { RELIC_SPELLS } from "../content/spells";
import { hasRelic } from "./relics";
import { spellRunes, ELEMENT_RUNES, FORM_RUNES } from "./gesture";
import { kendiRunuYukle } from "./onuncu";
import { MATTERS, FORMS, CLASHES, BOOK_CELLS, formMismatch, generateSpell, matter, form, type Matter, type FormId } from "../content/synthesis";

export const elementName = (cfg: Config, id: string) => cfg.element.get(id)?.name ?? id;

/** Çizilen element işaretlerinden madde (sıra önemsiz). */
export function matterOf(els: string[]): { matter?: Matter; reason?: string } {
  if (!els.length) return { reason: _t("Önce maddenin işaretlerini çiz.") };
  if (new Set(els).size !== els.length) return { reason: _t("Aynı işareti iki kez çizdin; madde koyulaşmaz, dağılır.") };
  const key = [...els].sort().join("|");
  const m = MATTERS.find(x => x.els.join("|") === key); if (m) return { matter: m };
  if (els.length === 2 && CLASHES[key]) return { reason: CLASHES[key] };
  return { reason: els.length > 3 ? _t("Bu kadar işareti aynı anda tutamazsın.") : _t("Bu karışımı kimse dengeleyemez; işaretler birbirini itiyor.") };
}
/** Hücrenin büyüsü: kitaptaki büyü ya da kuraldan çıkan. */
export function cellSpellId(m: Matter, f: FormId): string | null {
  return BOOK_CELLS[`${m.id}|${f}`] ?? (generateSpell(m, form(f)!) ? `sy_${m.id}_${f}` : null);
}
/** Bir büyünün çizilecek dizisi: element işaretleri, en sonda biçim işareti. */
export function spellSequence(spellId: string): { els: string[]; form: FormId } | null {
  for (const [k, id] of Object.entries(BOOK_CELLS)) if (id === spellId) { const [mm, ff] = k.split("|"); return { els: matter(mm)!.els, form: ff as FormId }; }
  const m = /^sy_(.+)_(top|duvar|akinti|zincir|perde|firlat)$/.exec(spellId); if (!m) return null;
  const mt = matter(m[1]); return mt ? { els: mt.els, form: m[2] as FormId } : null;
}

export interface SynthResult { ok: boolean; spellId?: string; reason?: string; matter?: Matter; form?: FormId }
/** Dizinin anlamı: bilgi şartları dahil (ustalık ve mana büyüyü yaparken bakılır). */
export function synthesize(s: GameState, els: string[], f: FormId): SynthResult {
  const mo = matterOf(els); if (!mo.matter) return { ok: false, reason: mo.reason };
  const m = mo.matter;
  const missing = m.els.filter(e => !s.knownElements.includes(e));
  if (missing.length) return { ok: false, matter: m, form: f, reason: _t("Defterinde bu işaretin sayfası yok.") };
  if (f === "firlat" && !s.knownElements.includes("el_hava")) return { ok: false, matter: m, form: f, reason: _t("Fırlatmak için havanın sayfası gerekir.") };
  const mis = formMismatch(m, f); if (mis) return { ok: false, matter: m, form: f, reason: mis };
  const id = cellSpellId(m, f); if (!id) return { ok: false, matter: m, form: f, reason: _t("Bu biçim bu maddeyle olmuyor.") };
  return { ok: true, spellId: id, matter: m, form: f };
}
/** Deftere yazar; yeni mi? */
export function discover(s: GameState, spellId: string): boolean {
  s.spellbook ??= []; if (s.spellbook.includes(spellId)) return false; s.spellbook.push(spellId);
  // Sungur'un mührü bulunduktan sonra kendi bulduğun ilk büyü: "Kendi rünün" sayfası (content/story.ts e_kendi)
  if (s.story.reached.includes("e_sungur")) s.story.flags.kendiBuyu ??= s.day;
  return true;
}
export const discovered = (s: GameState) => s.spellbook ?? [];

/* ---------- deney: savaş dışında bir diziyi denemek ---------- */
// Doğru diziyi bulmak yetmez: büyünün bir kavrayış bedeli var ve her deneme (mana + zaman) onun bir kısmını öder.
// Birkaç denemede açılır. O büyünün yerdeki rün işaretini okuduysan ya da annenin sayfası elindeyse bedel düşer.
export const EXPERIMENT = { mana: 10, minutes: 20 };
export const KAVRAYIS = { taban: 60, madde: 30, bicim: 15, isaret: 0.35, sayfa: 0.6 };
/** Bu büyünün işareti okundu mu (yerdeki rün işaretlerinden biri bu hücreyi gösteriyorsa). */
export function isaretOkundu(s: GameState, spellId: string): boolean {
  return ISARETLER.some(i => { if (s.story.flags["okuma_" + i.id] === undefined) return false; const m = matterOf(i.els).matter; return !!m && cellSpellId(m, i.bicim as FormId) === spellId; });
}
/** Büyünün toplam kavrayış bedeli: madde karmaşıklaştıkça artar; işaret ve annenin sayfası düşürür. */
export function deneyBedeli(s: GameState, spellId: string): number {
  const q = spellSequence(spellId); if (!q) return KAVRAYIS.taban;
  let n = KAVRAYIS.taban + KAVRAYIS.madde * (q.els.length - 1) + (q.form === "top" ? 0 : KAVRAYIS.bicim);
  if (isaretOkundu(s, spellId)) n *= KAVRAYIS.isaret;
  if (MOTHER_PAGES.some(p => p.spell === spellId && pageFound(s, p.id))) n *= KAVRAYIS.sayfa;
  return Math.max(10, Math.round(n));
}
export const deneyIlerleme = (s: GameState, spellId: string) => s.deney?.[spellId] ?? 0;
/** Bir denemenin kazandırdığı kavrayış: analiz ve odak arttıkça çok. */
export function deneyKazanc(s: GameState): number {
  const lv = (a: string) => s.attrs[a]?.level ?? 10;
  return Math.round(Math.max(15, Math.min(45, 18 + (lv("analiz") + lv("odak") - 20) * 0.6)));
}
export interface ExperimentResult { kind: "yeni" | "ilerledi" | "bilinen" | "soner" | "patladi"; text: string; spellId?: string; hp?: number; ilerleme?: { now: number; total: number } }
export function experiment(cfg: Config, s: GameState, els: string[], f: FormId): ExperimentResult | { error: string } {
  if (!s.knownElements.length) return { error: _t("Defterinde büyü sayfası yok") };
  if (s.journey) return { error: _t("Yoldayken deney yapılmaz") };
  if (s.mana < EXPERIMENT.mana) return { error: _t`Mana yetmiyor (${Math.floor(s.mana)}/${EXPERIMENT.mana})` };
  if (s.minute + EXPERIMENT.minutes > DAY_MINUTES) return { error: _t("Gün bitiyor; önce uyu") };
  const r = synthesize(s, els, f);
  if (r.ok && (s.spellbook ?? []).includes(r.spellId!)) return { kind: "bilinen", spellId: r.spellId, text: _t`${cfg.spell.get(r.spellId!)?.name ?? _t("Bu büyü")}: bunu zaten biliyorsun.` };
  s.mana -= EXPERIMENT.mana; s.minute += EXPERIMENT.minutes;
  if (r.ok) {
    const id = r.spellId!; const total = deneyBedeli(s, id);
    const now = Math.min(total, deneyIlerleme(s, id) + deneyKazanc(s)); (s.deney ??= {})[id] = now;
    if (now < total) return { kind: "ilerledi", spellId: id, ilerleme: { now, total },
      text: _t`Avucunda bir şey şekillendi, sonra dağıldı. Yol bu; ama henüz tutamıyorsun (kavrayış ${now}/${total}).${isaretOkundu(s, id) ? "" : _t(" Bu dizinin rün işaretini bir yerde okursan çok daha çabuk kavrarsın.")}` };
    discover(s, id); delete s.deney![id]; const sp = cfg.spell.get(id);
    return { kind: "yeni", spellId: id, ilerleme: { now, total }, text: _t`${sp?.name ?? _t("Yeni bir büyü")}! Bu sefer avucunda durdu. Deftere yazdın.` };
  }
  // birbirini iten işaretler ya da tutulamayan karışım elde patlar
  if (!r.matter) { const dmg = 3; s.hp = Math.max(1, (s.hp || 1) - dmg); return { kind: "patladi", hp: dmg, text: _t`${r.reason} İşaretler avucunda patladı (−${dmg} can).` }; }
  return { kind: "soner", text: _t`Söndü. ${r.reason}` };
}
/** Savaşta bilinmeyen bir diziyi çizmek de bir denemedir (dört sahnede aynı kural): kavrayış biriktirir,
 *  bedel dolmadan büyü tutmaz. Bilinen büyüde hiçbir şey yapmaz. */
export function cizimDeneyi(s: GameState, spellId: string): { yeni: boolean; tutmadi?: string } {
  if (!spellId.startsWith("sy_") || (s.spellbook ?? []).includes(spellId)) return { yeni: false };
  const total = deneyBedeli(s, spellId); const now = Math.min(total, deneyIlerleme(s, spellId) + deneyKazanc(s));
  if (now < total) { (s.deney ??= {})[spellId] = now; return { yeni: false, tutmadi: _t`Şekillendi ama tutmadı; bu diziyi henüz kavramadın (${now}/${total}).` }; }
  discover(s, spellId); if (s.deney) delete s.deney[spellId]; return { yeni: true };
}
/** Bütün geçerli hücrelerin sayısı (defterin "kaç büyü var" sayacı). */
export function cellCount(): number { let n = 0; for (const m of MATTERS) for (const f of FORMS) if (cellSpellId(m, f.id)) n++; return n; }

/* ---------- annenin deney sayfaları ---------- */
export const pageFound = (s: GameState, id: string) => s.story.flags["sayfa_" + id] !== undefined;
export const pageSolved = (s: GameState, p: MotherPage) => (s.spellbook ?? []).includes(p.spell);
/** Bu yerde alınabilecek sayfalar (hikâye o noktaya geldiyse, henüz alınmadıysa). */
export const pagesAt = (s: GameState, placeId: string) => MOTHER_PAGES.filter(p => p.place === placeId && s.story.reached.includes(p.after) && !pageFound(s, p.id));
/** Açılmış ama henüz alınmamış sayfalar (nerede olduklarını söylemek için). */
export const pagesWaiting = (s: GameState) => MOTHER_PAGES.filter(p => s.story.reached.includes(p.after) && !pageFound(s, p.id));
export function takePage(s: GameState, id: string): MotherPage | null {
  const p = motherPage(id); if (!p || pageFound(s, id) || s.location !== p.place || !s.story.reached.includes(p.after)) return null;
  s.story.flags["sayfa_" + id] = s.day; return p;
}

/* ---------- çizimden büyü: dört savaş sahnesi (altıgen savaş, barikat, nöbet, harabe) aynı kuralı kullanır ---------- */
/** Kadim büyüler (eşyayla gelir) biçimsizdir: kaynağının işareti tek başına çizilir (karga sürüsü: Girdap). */
export function kadimDiziler(cfg: Config, s: GameState): { id: string; runes: string[] }[] {
  kendiRunuYukle(s);   // 10. Ahd: oyuncunun kendi çizdiği rün (Yavrular büyüsünün işareti)
  return Object.entries(RELIC_SPELLS).filter(([, r]) => hasRelic(s, r)).map(([id]) => ({ id, runes: spellRunes(cfg, cfg.spell.get(id)?.sources.map(x => x.id) ?? []) })).filter(k => k.runes.length > 0);
}
/** Çizim alanında tanınacak işaretler: bilinen maddeler, kadim büyülerin işaretleri ve biçimler. */
export function cizimIsaretleri(cfg: Config, s: GameState): string[] {
  const k = new Set(kadimDiziler(cfg, s).flatMap(x => x.runes));
  return [...ELEMENT_RUNES.filter(r => s.knownElements.includes(r) || k.has(r)), ...[...k].filter(r => !ELEMENT_RUNES.includes(r)), ...FORM_RUNES];
}
const ayniDizi = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
/** Çizilen işaretler kendiliğinden bir kadim büyü mü: maddesini bilmiyorsan başka bir büyünün başı olamaz, çizim hemen biter.
 * Maddeyi biliyorsan (sonradan biçim de eklenebilir) çizim "Bitir" ile biter. */
export function kadimHemen(cfg: Config, s: GameState, runes: string[]): boolean {
  return kadimDiziler(cfg, s).some(k => ayniDizi(k.runes, runes) && !k.runes.every(r => s.knownElements.includes(r)));
}
/** Çizilen işaret dizisinin büyüsü: son işaret biçimse sentez, biçim yoksa kadim büyü. */
export function cizimdenBuyu(cfg: Config, s: GameState, runes: string[]): { ok: true; spellId: string; kadim: boolean } | { ok: false; reason: string } {
  const son = runes[runes.length - 1];
  if (son?.startsWith("f_")) { const r = synthesize(s, runes.filter(x => !x.startsWith("f_")), son.slice(2) as FormId); return r.ok ? { ok: true, spellId: r.spellId!, kadim: false } : { ok: false, reason: r.reason ?? _t("Bu dizi bir büyü etmiyor.") }; }
  const k = kadimDiziler(cfg, s).find(x => ayniDizi(x.runes, runes));
  return k ? { ok: true, spellId: k.id, kadim: true } : { ok: false, reason: _t("Biçimsiz büyü dağıldı.") };
}
