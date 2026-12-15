import { _t } from "../i18n";
import { buyuGuc, buyuKaydet, yetenekVar, acikYetenek, zincirEk, etkiKat, sureKat } from "./buyugelisim";
// Büyü: fizik kurallarına dayanır. Büyüyü yapabilmek için elementin defter sayfasını bilmek,
// ustalığın yetmesi ve mana gerekir. Odak dağılırsa büyü bozulur. Ortam elementi güçlendirir ya da
// zayıflatır (yağmurda ateş sönük, kuru otta yangın büyür).
import { kaynakGuc, cevreCarpan, atisMana, cevredenMi } from "./kaynak";
import { bagKur, bedelOde, bagDenetle, DUSMAN_YANMA, DUSMAN_DONMA, type Dugum, type Cins, type BagAg } from "./bag";
import type { Config, Spell } from "./config";
import type { GameState } from "./state";
import { effectiveAttr, envPct } from "./derived";
import { type Battle, type Unit, type XY, player, enemies, dist, neighbors, unitAt, ctxAt, moraleCheck, detect } from "./combat";
import { Rng } from "./rng";
import { ENEMIES, TERRAIN, type Terrain } from "../content/world";
import { RELIC_SPELLS } from "../content/spells";
import { synthSpells, type Fx } from "../content/synthesis";
import { hasRelic } from "./relics";
import { YAVRU_ID, YUKSEL, yavruPlan, yavruSeviye, yavruGuc, type Parca } from "./onuncu";
import { combo, wets, bounces, fxKind, BOUNCE_MUL, BOUNCE_HEX, ECHO_MUL, KALICI_CARPAN, ATES_HALKASI, HALKA_HEX, TUR_HASAR, ITME_HEX } from "./spellfx";
import { yor } from "./yemek";

/** Büyülerin fiziksel sonuçları (config'deki "Fiziksel etki" metninin oyun karşılığı). */
export const SPELL_FX: Record<string, Fx> = {
  ates_topu: { ignite: true },
  magma_akintisi: { ignite: true, slow: 2 },
  buz_duvari: { wall: 4 },
  buhar_perdesi: { blind: 2, slow: 1, tur: "perde" },
  sis_ortusu: { blind: 3, slow: 1, tur: "perde" },
  simsek_zinciri: { chain: true },
  elektrik_golu: { chain: true, slow: 1 },
  camur_tuzagi: { mud: true, slow: 3 },
  yildirim_firtinasi: { chain: true },
  sarmasik: { root: 2, tur: "sarmasik" },
  karga_surusu: { blind: 2, tur: "karga" },
  yer_kiliclari: { stun: 1, tur: "kilic" },
  gol_uyanisi: { push: 2, tur: "su" },
  suru_hucumu: { push: 2, stun: 1, tur: "ruzgar" },
  firtina_yagmuru: { chain: true },
  dagin_ofkesi: { ignite: true, stun: 1 },
  ahdin_alevi: { ignite: true },
  kis_ninnisi: { slow: 4, tur: "buz" },
  olculmez: { chain: true, ignite: true, slow: 2, stun: 1 },
  yavrular: { tur: "kaya" },
  // Yavrular büyüsünün parçaları (engine/onuncu.ts): barikat her parçayı bu etkilerle uygular; altıgen savaş yavruHex ile
  yv_ates: { ignite: true }, yv_buz: { slow: 2, tur: "buz" }, yv_kaya: { stun: 1, tur: "kaya" }, yv_simsek: { chain: true },
  yv_su: { push: -1, tur: "su" }, yv_camur: { mud: true, slow: 3 }, yv_ruzgar: { push: 2, tur: "ruzgar" }, yv_perde: { blind: 2, slow: 1, tur: "perde" },
};
// sentezden çıkan büyülerin etkileri
Object.assign(SPELL_FX, synthSpells().fx);
const IGNITE: Partial<Record<Terrain, number>> = { uzun_ot: 90, agac: 80, cayir: 45 };

/** Bir kaynağın (element ya da birleşim) dayandığı temel elementler. */
export function baseElements(cfg: Config, id: string, seen = new Set<string>()): string[] {
  if (cfg.element.has(id)) return [id];
  const c = cfg.combo.get(id); if (!c || seen.has(id)) return [];
  seen.add(id);
  return [...new Set(c.ingredients.flatMap(i => baseElements(cfg, i.id, seen)))];
}
export const hexRange = (sp: Spell) => Math.max(1, Math.round((sp.range ?? 5) / 5));
export const hexArea = (sp: Spell, k = 1) => Math.floor((sp.area ?? 0) * k / 5);
const mastery = (cfg: Config, s: GameState, sp: Spell) => sp.mastery ? (s.attrs[sp.mastery]?.level ?? 0) : 0;

export interface SpellOption { spell: Spell; known: boolean; ok: boolean; reason?: string }
/** Defterde sayfası olan elementlere dayanan büyüler; yapılabilir olanlar ok. */
export function spellOptions(cfg: Config, s: GameState, ag?: BagAg): SpellOption[] {
  return cfg.data.spells.map(sp => {
    const els = sp.sources.flatMap(src => baseElements(cfg, src.id));
    const relic = RELIC_SPELLS[sp.id];
    // sentez büyüleri ancak keşfedilince bilinir (deney ya da savaşta çizerek); fırlatma hava sayfası ister
    const synth = sp.id.startsWith("sy_");
    const known = relic ? hasRelic(s, relic) && (sp.id !== YAVRU_ID || !!s.kendiRun?.length) : els.length > 0 && els.every(e => s.knownElements.includes(e))
      && (!synth || ((s.spellbook ?? []).includes(sp.id) && (!sp.id.endsWith("_firlat") || s.knownElements.includes("el_hava"))));
    if (!known) return { spell: sp, known, ok: false, reason: relic ? _t("Kadim eşyası bulunmadı") : _t("Defterinde gereken sayfa yok") };
    const m = mastery(cfg, s, sp), need = sp.minMastery ?? 0;
    if (m < need) return { spell: sp, known, ok: false, reason: `${cfg.attr.get(sp.mastery ?? "")?.name ?? _t("Ustalık")} ${m.toFixed(1)}/${need}` };
    if (s.mana < atisMana(ag, fxKind(SPELL_FX[sp.id]), sp.manaCost ?? 0)) return { spell: sp, known, ok: false, reason: _t`Mana yetmiyor (${Math.floor(s.mana)}/${sp.manaCost})` };
    return { spell: sp, known, ok: true };
  }).filter(o => o.known);
}

/** Büyünün elementlerine ortamın yaptığı yüzde etkisi. */
function spellEnvPct(cfg: Config, s: GameState, b: Battle, sp: Spell): number {
  const ctx = ctxAt(cfg, s, b, player(b));
  const els = new Set(sp.sources.flatMap(src => [src.id, ...baseElements(cfg, src.id)]));
  let p = envPct(cfg, ctx, sp.id);
  for (const e of els) p += envPct(cfg, ctx, e);
  return p;
}

export function areaHexes(b: Battle, sp: Spell, tx: number, ty: number): [number, number][] {
  const r = hexArea(sp, b.alanC); const out: [number, number][] = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (dist(x, y, tx, ty) <= r) out.push([x, y]);
  return out;
}

export interface SpellPreview { inRange: boolean; hit: number; fizzle: number; dmg: [number, number]; envPct: number; targets: Unit[] }
export function previewSpell(cfg: Config, s: GameState, b: Battle, spellId: string, tx: number, ty: number): SpellPreview {
  const sp = cfg.spell.get(spellId)!; const p = player(b);
  const m = mastery(cfg, s, sp); const ctx = ctxAt(cfg, s, b, p);
  const inRange = dist(p.x, p.y, tx, ty) <= hexRange(sp) + ((b.yuksek ?? 0) > 0 ? YUKSEL.menzilHex : 0) && !(tx === p.x && ty === p.y);
  const area = areaHexes(b, sp, tx, ty);
  const targets = enemies(b).filter(e => area.some(([x, y]) => x === e.x && y === e.y));
  const single = hexArea(sp, b.alanC) === 0;
  const ev = targets[0] ? ENEMIES[targets[0].def!].evasion : 0;
  const unaware = targets[0] && !targets[0].alert ? 15 : 0;
  const hit = single ? Math.max(15, Math.min(97, 70 + effectiveAttr(cfg, s, "mekansal", ctx) * 0.4 + m * 0.4 - ev * 0.5 + unaware)) : 100;
  const adjacent = enemies(b).some(e => dist(e.x, e.y, p.x, p.y) === 1);
  const fizzle = Math.max(0, Math.min(80, ((sp.focusNeed ?? 10) - effectiveAttr(cfg, s, "odak", ctx) - m * 0.3) * 2.5 + (adjacent ? 15 : 0) + (s.energy < 25 ? 10 : 0)));
  const ep = spellEnvPct(cfg, s, b, sp);
  const base = (sp.damage ?? 0) * (0.55 + m / 50) * Math.max(0, 1 + ep / 100);
  return { inRange, hit, fizzle, dmg: [Math.round(base * 0.85), Math.round(base * 1.15)], envPct: ep, targets };
}

/** Büyüyü yapar. Mana bozulsa da yarısı harcanır; deneme ustalığı yine geliştirir. */
/** quality: işaret çiziminin kalitesi (0–1); verilmezse çizim oynanmamış sayılır. */
/** İtme (su, rüzgâr): hedef büyücüden uzağa, boş ve geçilebilir altıgenlere adım adım. Kaç adım gittiği döner. */
function itHex(b: Battle, e: Unit, from: XY, adim: number): number {
  let n = 0;
  for (let i = 0; i < adim * ITME_HEX; i++) {
    const d0 = dist(e.x, e.y, from[0], from[1]);
    const nx = neighbors(b, e.x, e.y).filter(([x, y]) => dist(x, y, from[0], from[1]) > d0 && !unitAt(b, x, y) && !TERRAIN[b.tiles[y][x]].blocks && !b.walls[x + "," + y]).sort((a, c) => dist(c[0], c[1], from[0], from[1]) - dist(a[0], a[1], from[0], from[1]))[0];
    if (!nx) break; e.x = nx[0]; e.y = nx[1]; n++;
  }
  return n;
}
export function castSpell(cfg: Config, s: GameState, b: Battle, spellId: string, tx: number, ty: number, quality?: number): string | null {
  const sp = cfg.spell.get(spellId); const p = player(b);
  if (!sp || b.phase !== "player" || p.acted) return null;
  const opt = spellOptions(cfg, s, b.ag).find(o => o.spell.id === spellId);
  if (!opt?.ok) return null;
  hexBagDenetle(b);
  const pv = previewSpell(cfg, s, b, spellId, tx, ty);
  if (!pv.inRange) return null;
  const rng = new Rng(b.seed); const fx = SPELL_FX[sp.id] ?? {};
  p.acted = true; if ((sp.castTime ?? 1) > 2) p.moveLeft = 0;
  b.stats.casts++; if (sp.mastery) b.stats.castMastery[sp.mastery] = (b.stats.castMastery[sp.mastery] ?? 0) + 1;
  yor(s, 3);
  let text: string;
  const hits: { uid: string; dmg: number }[] = [];
  const from: XY = [p.x, p.y];
  // işaret kötü çizildiyse büyü dağılır; iyi çizim odak kaymasını da azaltır
  const fizzle = quality === undefined ? rng.chance(pv.fizzle) : quality < 0.3 || rng.chance(pv.fizzle * (1 - quality));
  const kind0 = fxKind(fx); const cevre = cevredenMi(b.ag, kind0);
  const power = (quality === undefined ? 1 : 0.8 + 0.4 * quality) * kaynakGuc(s) * cevreCarpan(b.ag, kind0) * buyuGuc(s, sp.id);
  if (fizzle) {
    b.events.push({ k: "cast", spell: sp.id, from, to: [tx, ty], fizzle: true, hits });
    if (!cevre) s.mana = Math.max(0, s.mana - Math.ceil((sp.manaCost ?? 0) / 2));
    text = _t`${sp.name} elinde dağıldı; odağın kaydı.`;
  } else {
    s.mana = Math.max(0, s.mana - atisMana(b.ag, kind0, sp.manaCost ?? 0)); buyuKaydet(s, sp.id, quality);
    const parts: string[] = [];
    if (cevre) parts.push(hexBedel(s, b, kind0, Math.round((pv.dmg[0] + pv.dmg[1]) / 2 * power)));
    const single = hexArea(sp, b.alanC) === 0;
    b.events.push({ k: "cast", spell: sp.id, from, to: [tx, ty], fizzle: false, hits }); // hits aşağıda dolar
    if (sp.id === YAVRU_ID) parts.push(...yavruHex(s, b, rng, pv, power, tx, ty, hits));
    else {
    // birleşik tepkiler ve sekme: kural engine/spellfx.ts'te, dört sahnede aynı
    const kind = fxKind(fx); const rain = b.weather === "yagmur";
    const wetTile = (e: Unit) => ["su", "camur"].includes(b.tiles[e.y][e.x]);
    const cmb = (e: Unit) => combo(kind, { wet: (e.wet ?? 0) > 0 || wetTile(e) || (kind === "simsek" && rain), burn: !!b.fire[e.x + "," + e.y] });
    const strikes = [...pv.targets];
    if (bounces(kind) && pv.targets[0]) {
      const nxt = enemies(b).filter(o => !pv.targets.includes(o) && dist(o.x, o.y, pv.targets[0].x, pv.targets[0].y) <= BOUNCE_HEX).sort((a, c) => dist(a.x, a.y, pv.targets[0].x, pv.targets[0].y) - dist(c.x, c.y, pv.targets[0].x, pv.targets[0].y))[0];
      if (nxt) { const dm = Math.round(rng.int(pv.dmg[0], pv.dmg[1]) * power * BOUNCE_MUL); nxt.hp = Math.max(0, nxt.hp - dm); parts.push(_t`Sekti! ${nxt.name} ${dm} hasar aldı.`); hits.push({ uid: nxt.uid, dmg: dm }); if (fx.slow) nxt.slowed = Math.max(nxt.slowed, fx.slow); if (wets(kind)) nxt.wet = 3; }
    }
    for (const e of strikes) {
      if (single && !rng.chance(pv.hit)) { parts.push(_t`${e.name} son anda sıçradı.`); continue; }
      const cb = cmb(e); if (cb) parts.push(`${cb.tag}`);
      if (wets(kind)) e.wet = 3;
      const dmg = Math.round(rng.int(pv.dmg[0], pv.dmg[1]) * power * (kind !== "other" ? TUR_HASAR[kind] ?? 1 : 1) * (cb?.mul ?? 1));
      if (dmg > 0) { e.hp = Math.max(0, e.hp - dmg); parts.push(_t`${e.name} ${dmg} hasar aldı.`); hits.push({ uid: e.uid, dmg }); }
      if (fx.slow) e.slowed = Math.max(e.slowed, fx.slow * etkiKat(acikYetenek(s, spellId)));
      if (fx.blind) e.blind = Math.max(e.blind ?? 0, fx.blind);
      if (fx.root) { e.rooted = Math.max(e.rooted ?? 0, fx.root); parts.push(_t`${e.name} sarmaşıklara dolandı.`); }
      if (fx.stun && e.hp > 0) { e.stunned = Math.max(e.stunned ?? 0, fx.stun); parts.push(kind === "kaya" ? _t`${e.name} taşın altında sersemledi.` : _t`${e.name} havaya savruldu, sersemledi.`); }
      if (fx.push && e.hp > 0) { const n = itHex(b, e, from, fx.push); if (n) parts.push(kind === "ruzgar" ? _t`${e.name} ${n} adım geri savruldu.` : _t`Su ${e.name}'i ${n} adım geri itti.`); }
      if (fx.ignite && b.weather !== "yagmur" && !(cb?.quench) && ENEMIES[e.def!]?.species === "hayvan") e.scared = true; // kurtlar ateşten korkar; yağmurda alev cılız
      if (fx.chain) {
        const wet = b.weather === "yagmur" || ["su", "camur"].includes(b.tiles[e.y][e.x]);
        const ekZ = zincirEk(acikYetenek(s, spellId));   // büyü gelişimi: zincir daha uzağa atlar
        for (const o of enemies(b)) if (o !== e && (dist(o.x, o.y, e.x, e.y) === 1 || (ekZ > 0 && dist(o.x, o.y, e.x, e.y) <= 1 + ekZ))) {
          const cd = Math.round(dmg * (wet ? 0.8 : 0.5)); o.hp = Math.max(0, o.hp - cd); parts.push(_t`Şimşek ${o.name}'e atladı: ${cd}.`);
          parts.push(moraleCheck(b, o).trim());
        }
      }
      const m = moraleCheck(b, e); if (m) parts.push(m.trim());
    }
    // büyü gelişimi (engine/buyugelisim.ts): top art arda ikinci kez çıkar; patlayan top çevreye de vurur
    if (bounces(kind) && pv.targets[0] && !fx.wall) {
      const hexHit = (e: Unit, k: number, etiket: string) => { const dm = Math.round(rng.int(pv.dmg[0], pv.dmg[1]) * power * k); if (dm <= 0 || e.hp <= 0) return; e.hp = Math.max(0, e.hp - dm); parts.push(_t`${etiket} ${e.name} ${dm} hasar aldı.`); hits.push({ uid: e.uid, dmg: dm }); if (fx.slow) e.slowed = Math.max(e.slowed, fx.slow); const mm = moraleCheck(b, e); if (mm) parts.push(mm.trim()); };
      if (yetenekVar(s, spellId, "cift")) {
        const baska = yetenekVar(s, spellId, "iki_hedef") ? enemies(b).filter(o => !pv.targets.includes(o) && o.hp > 0).sort((x, y) => dist(x.x, x.y, tx, ty) - dist(y.x, y.y, tx, ty))[0] : undefined;
        for (const e of baska ? [baska] : pv.targets) hexHit(e, ECHO_MUL, _t("İkinci top!"));
      }
      if (yetenekVar(s, spellId, "patlama")) for (const o of enemies(b)) if (!pv.targets.includes(o) && dist(o.x, o.y, tx, ty) <= 1) hexHit(o, 0.5, _t("Patladı!"));
    }
    for (const [x, y] of areaHexes(b, sp, tx, ty)) {
      const k = x + "," + y;
      if (fx.ignite && b.weather !== "yagmur" && rng.chance(IGNITE[b.tiles[y][x]] ?? 0)) { b.fire[k] = Math.round(3 * sureKat(acikYetenek(s, spellId))); b.events.push({ k: "ignite", at: [x, y] }); parts.push(_t`${TERRAIN[b.tiles[y][x]].name} tutuştu.`); }
      if (fx.mud && !TERRAIN[b.tiles[y][x]].blocks) b.tiles[y][x] = "camur";
    }
    if (fx.wall) {
      // büyü gelişimi: serbest çizim duvarı genişletir (5 altıgen), halka hedefin çevresini sarar (6), kalıcı süreyi iki katlar
      const yet = acikYetenek(s, spellId); const kac = yet.includes("halka") ? 7 : yet.includes("serbest") ? 5 : 3;
      const spots = [[tx, ty] as [number, number], ...neighbors(b, tx, ty)].filter(([x, y]) => !unitAt(b, x, y) && !TERRAIN[b.tiles[y][x]].blocks).slice(0, kac);
      const els = baseElements(cfg, spellId); const alev = els.includes("el_ates") || !!fx.ignite;
      if (alev && yet.includes("yayilan") && b.weather !== "yagmur") {
        // ateş halkası (Sv5, kural engine/spellfx.ts): Sv3 halkası gibi hedefi ve çevresini sarar, halka halka dışa büyür; geçtiği düşmanı yakar
        const me = player(b), mx = tx, my = ty; const sure = Math.round(3 * sureKat(yet) * (yet.includes("kalici") ? KALICI_CARPAN : 1));
        for (let d = 1; d <= HALKA_HEX; d++) {
          const hexes: XY[] = [];
          for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if ((d === 1 ? dist(x, y, mx, my) <= 1 : dist(x, y, mx, my) === d) && !(x === me.x && y === me.y) && !TERRAIN[b.tiles[y][x]].blocks) { hexes.push([x, y]); b.fire[x + "," + y] = sure; }
          b.events.push({ k: "halka", at: [mx, my], hexes });
          for (const e of enemies(b)) if (e.hp > 0 && (d === 1 ? dist(e.x, e.y, mx, my) <= 1 : dist(e.x, e.y, mx, my) === d)) {
            const dm = Math.round(rng.int(pv.dmg[0], pv.dmg[1]) * power * ATES_HALKASI.hasar); e.hp = Math.max(0, e.hp - dm); hits.push({ uid: e.uid, dmg: dm });
            parts.push(_t`Halka ${e.name}'i yaktı: ${dm}.`); if (ENEMIES[e.def!]?.species === "hayvan") e.scared = true;
            const m = moraleCheck(b, e); if (m) parts.push(m.trim());
          }
        }
        parts.push(_t("Bir ateş halkası açıldı, genişleyerek büyüyor."));
      } else if (alev) {   // ateş duvarı: buz değil, yanan bir sıra; hayvanlar girmez, geçen yanar
        if (b.weather === "yagmur") parts.push(_t("Yağmur alevi bastırıyor."));
        else { spots.forEach(([x, y]) => { b.fire[x + "," + y] = Math.round(3 * sureKat(yet) * (yet.includes("kalici") ? KALICI_CARPAN : 1)); b.events.push({ k: "ignite", at: [x, y] }); }); parts.push(_t("Önünde bir sıra alev yandı.")); }
      } else {
        spots.forEach(([x, y]) => { b.walls[x + "," + y] = fx.wall! * (yet.includes("kalici") ? KALICI_CARPAN : 1); });
        parts.push(els.includes("el_toprak") ? _t("Önünde yerden bir duvar yükseldi.") : _t("Önünde buzdan bir duvar yükseldi."));
      }
    }
    if (b.weather === "yagmur" && fx.ignite) parts.push(_t("Yağmur alevi bastırıyor."));
    }
    text = `${sp.name}! ${parts.filter(Boolean).join(" ") || _t("Boşluğa çarptı.")}`;
  }
  b.seed = rng.seed; b.log.unshift(text);
  detect(b, true);
  if (player(b).hp <= 0) b.phase = "lost"; else if (enemies(b).length === 0) b.phase = "won";
  return text;
}

/** Yavrular (10. Ahd) altıgen savaşta: her parça hedefin çevresine kendi türüyle vurur; toprak yavrusu seni kaya sütununa kaldırır. */
function yavruHex(s: GameState, b: Battle, rng: Rng, pv: SpellPreview, power: number, tx: number, ty: number, hits: { uid: string; dmg: number }[]): string[] {
  const sv = yavruSeviye(s); const plan = yavruPlan(sv, b.seed + b.turn * 7919); const guc = yavruGuc(s);
  const out: string[] = [plan.ad + "."]; const r = sv >= 3 ? 2 : 1;
  const alan = (): [number, number][] => { const l: [number, number][] = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (dist(x, y, tx, ty) <= r) l.push([x, y]); return l; };
  for (const pc of plan.parcalar) out.push(...yavruParca(b, rng, pv, power * guc, pc, tx, ty, alan(), hits));
  if (plan.yuksel) { b.yuksek = YUKSEL.tur; out.push(_t("Altından bir kaya sütunu yükseldi; yakın dövüşçü sana ulaşamıyor.")); }
  if (plan.ana) out.push(_t("Yavruların üstünde bir an ananın silueti belirdi."));
  return out;
}
function yavruParca(b: Battle, rng: Rng, pv: SpellPreview, power: number, pc: Parca, tx: number, ty: number, alan: [number, number][], hits: { uid: string; dmg: number }[]): string[] {
  const out: string[] = []; const k = pc.kind; const rain = b.weather === "yagmur";
  const hedef = enemies(b).filter(e => alan.some(([x, y]) => x === e.x && y === e.y));
  for (const e of hedef) {
    if (pc.topla && e.hp > 0) {   // fırtına: düşmanları ortaya toplar
      const nx = neighbors(b, e.x, e.y).filter(([x, y]) => dist(x, y, tx, ty) < dist(e.x, e.y, tx, ty) && !unitAt(b, x, y) && !TERRAIN[b.tiles[y][x]].blocks)[0];
      if (nx) { e.x = nx[0]; e.y = nx[1]; }
    }
    const wet = (e.wet ?? 0) > 0 || ["su", "camur"].includes(b.tiles[e.y][e.x]) || (k === "simsek" && rain);
    const cb = combo(k, { wet, burn: !!b.fire[e.x + "," + e.y] }); if (cb) out.push(cb.tag);
    if (wets(k)) e.wet = 3;
    const dmg = Math.round(rng.int(pv.dmg[0], pv.dmg[1]) * power * pc.mul * (TUR_HASAR[k] ?? 1) * (cb?.mul ?? 1));
    if (dmg > 0 && e.hp > 0) { e.hp = Math.max(0, e.hp - dmg); out.push(_t`${e.name} ${dmg} hasar aldı.`); hits.push({ uid: e.uid, dmg }); }
    if (k === "buz") e.slowed = Math.max(e.slowed, 2);
    if (k === "camur") e.slowed = Math.max(e.slowed, 3);
    if (k === "perde") { e.blind = Math.max(e.blind ?? 0, 2); e.slowed = Math.max(e.slowed, 1); }
    if (k === "kaya" && e.hp > 0) e.stunned = Math.max(e.stunned ?? 0, 1);
    if (k === "ruzgar" && e.hp > 0) itHex(b, e, [tx, ty], 1);
    if (k === "ates" && !rain && !cb?.quench && ENEMIES[e.def!]?.species === "hayvan") e.scared = true;
    if (k === "simsek") for (const o of enemies(b)) if (o !== e && dist(o.x, o.y, e.x, e.y) === 1) { const cd = Math.round(dmg * (wet ? 0.8 : 0.5)); o.hp = Math.max(0, o.hp - cd); out.push(_t`Şimşek ${o.name}'e atladı: ${cd}.`); }
    const m = moraleCheck(b, e); if (m) out.push(m.trim());
  }
  for (const [x, y] of alan) {
    if (TERRAIN[b.tiles[y][x]].blocks || unitAt(b, x, y)?.side === "player") continue;
    if (k === "ates" && !rain) { b.fire[x + "," + y] = 3; b.events.push({ k: "ignite", at: [x, y] }); }   // köz yeri tutuşturur: alev zeminde kalır
    if (k === "camur") b.tiles[y][x] = "camur";
  }
  if (k === "ates" && rain) out.push(_t("Yağmur alevi bastırıyor."));
  return out;
}

/** Çizilen dizi bir büyü etmediyse: tur gider, biraz mana yanar (ezber zorlasın). */
export function failedCast(s: GameState, b: Battle, reason: string): string {
  const p = player(b); if (b.phase !== "player" || p.acted) return "";
  p.acted = true; s.mana = Math.max(0, s.mana - 3); b.stats.casts++;
  const text = _t`Büyü söndü. ${reason}`; b.log.unshift(text); return text;
}

/** Bildiğin ama ustalığı yetmediği için savaşta kullanamayacağın büyüler ve sebebi (dört sahnede aynı uyarı). Mana yokluğu sayılmaz. */
export function kilitliBuyular(cfg: Config, s: GameState): { id: string; name: string; reason: string }[] {
  return spellOptions(cfg, { ...s, mana: 999 } as GameState).filter(o => !o.ok && o.known && o.reason).map(o => ({ id: o.spell.id, name: o.spell.name, reason: o.reason! }));
}
/** Büyü dizisi: yapabildiklerin önce, bilip yapamadıkların (ustalık yetmiyor) sonda; kendi aralarında sıra korunur. Dört sahnede aynı. */
export function yapilabilirOnce<T>(l: T[], kilitli: (x: T) => boolean): T[] { return [...l.filter(x => !kilitli(x)), ...l.filter(kilitli)]; }
export const kilitliHtml = (cfg: Config, s: GameState, esc: (t: string) => string): string => {
  const k = kilitliBuyular(cfg, s); return k.length ? _t`<p class="tiny red" style="margin:4px 0 0"><b>Henüz kullanamazsın:</b> ${k.map(x => `${esc(x.name)} (${esc(x.reason)})`).join(", ")}. Çalışarak ustalığını artır.</p>` : "";
};

/* ---------- çevre büyüsü: altıgen savaşta ısı bağları (kural engine/bag.ts) ---------- */
/** Bağ en çok bu kadar altıgen uzağa uzanır. */
export const BAG_MENZIL_HEX = 2;
const TILE_CINS: Partial<Record<Terrain, Cins>> = { agac: "agac", uzun_ot: "ot", su: "su", kaya: "kaya", kar: "kar", camur: "camur" };
/** Sahnede bağlanabilen her şey: sen, düşmanlar, ağaç, ot, dere, kaya, kar, çamur. Donmuş canlı bağlanamaz. */
export function hexDugumler(b: Battle): Dugum[] {
  const p = player(b); const out: Dugum[] = [{ id: "ben", cins: "ben", x: p.x, y: p.y }];
  for (const e of enemies(b)) out.push({ id: e.uid, cins: "dusman", x: e.x, y: e.y, ad: e.name });
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const c = TILE_CINS[b.tiles[y][x]]; const k = x + "," + y;
    if (!c || b.frost?.[k] || b.fire[k]) continue; if (unitAt(b, x, y)) continue;
    out.push({ id: k, cins: c, x, y, ad: TERRAIN[b.tiles[y][x]].name });
  }
  return out;
}
const hexUzak = (a: Dugum, c: Dugum) => dist(a.x, a.y, c.x, c.y);
/** Altıgen seçimini düğüme çevirir (sen, düşman ya da arazi). */
export function hexDugumAt(b: Battle, x: number, y: number): Dugum | undefined {
  const p = player(b); if (p.x === x && p.y === y) return hexDugumler(b)[0];
  const u = enemies(b).find(e => e.x === x && e.y === y); if (u) return hexDugumler(b).find(d => d.id === u.uid);
  return hexDugumler(b).find(d => d.id === x + "," + y);
}
export function hexBagKur(s: GameState, b: Battle, a: string, c: string) {
  b.ag ??= { baglar: [], kullanilan: {} };
  return bagKur(s, b.ag, hexDugumler(b), a, c, hexUzak, BAG_MENZIL_HEX);
}
export function hexBagDenetle(b: Battle): number { return b.ag ? bagDenetle(b.ag, hexDugumler(b), hexUzak, BAG_MENZIL_HEX) : 0; }
/** Bağlı atışın bedeli: canlı donar ya da tutuşur, düşman yanar ya da buz keser. Metni döner. */
function hexBedel(s: GameState, b: Battle, kind: string, dmg: number): string {
  const bd = bedelOde(s, b.ag!, hexDugumler(b), kind); if (!bd) return "";
  const d = bd.dugum; const k = d.x + "," + d.y;
  b.events.push({ k: "cekis", yol: bd.yol.map(q => [q.x, q.y] as XY), yon: bd.yon });
  if (bd.tur === "canli") {
    if (bd.etki === "don") { b.frost ??= {}; b.frost[k] = 1; b.events.push({ k: "bag", at: [d.x, d.y], etki: "don" }); }
    else if (bd.etki === "kurur") { b.tiles[d.y][d.x] = "cayir"; b.events.push({ k: "bag", at: [d.x, d.y], etki: "kurur" }); }   // gücü alınan ot ve ağaç kurur, çayıra döner
    else { b.fire[k] = 3; b.events.push({ k: "ignite", at: [d.x, d.y] }); }
  } else if (bd.tur === "dusman") {
    const e = enemies(b).find(u => u.uid === d.id);
    if (e) {
      if (bd.etki === "tutus") { const dm = Math.max(1, Math.round(dmg * DUSMAN_YANMA)); e.hp = Math.max(0, e.hp - dm); b.fire[e.x + "," + e.y] = 2; b.events.push({ k: "burn", uid: e.uid, dmg: dm }); }
      else e.slowed = Math.max(e.slowed, DUSMAN_DONMA);   // buz kesti ya da gücünü yitirdi
      b.events.push({ k: "bag", at: [e.x, e.y], etki: bd.etki });
    }
  } else b.events.push({ k: "bag", at: [d.x, d.y], etki: "yut" });
  return bd.metin;
}
