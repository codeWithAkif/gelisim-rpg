// Kuşatma savunması (gerçek zamanlı): ortadasın, düşmanlar dalga dalga dört yandan gelir.
// Savaştan önce barikat kurar, köpeğini konumlandırırsın. Savaşta okla (çek-bırak) ve dolma süreli
// büyülerle vurursun; yanına gelene yakın dövüşte otomatik vurursun. Dalgalar arasında dinlenirsin.
// Saf simülasyon: step(dt) zamanı ilerletir; çizim ve dokunma arayüzdedir (DOM yok).
import { zorluk, yenilgiCan, dusmanSayisi } from "./zorluk";
import { _t } from "../i18n";
import { zorlukOlcek, SURU_ISABET, suruIsabet, KANAMA, kanamaPayi, zirhliIsirik } from "./curve";
import { kaynakGuc, cevreCarpan, atisMana, cevredenMi } from "./kaynak";
import { yeniAg, arenaCevre, ARENA_MENZIL, duzUzak, bagKur, bagDenetle, bedelOde, DUSMAN_YANMA, DUSMAN_DONMA, type BagAg, type Dugum, type Bedel } from "./bag";
import { borcKurtVar } from "./borc";
import type { Config } from "./config";
import type { GameState } from "./state";
import { DAY_MINUTES } from "./state";
import { applyGain, realUse, type GainReport } from "./progression";
import { maxHp, KACIS } from "./combat";
import { maxMana } from "./derived";
import { spellOptions, SPELL_FX, yapilabilirOnce } from "./magic";
import { spellSequence } from "./synthesis";
import { boltStyle, combo, wets, bounces, fxKind, BOUNCE_MUL, BOUNCE_RANGE, WET_SECS, ECHO_MUL, ECHO_DELAY, PATLAMA_R, ucusSn, ucar, wallParcalari, KALICI_CARPAN, TUR_HASAR, ITME, itilmis, halkaIlerle, halkaBitti, halkaParcalari, ATES_HALKASI, type WPt, type YayilanHalka } from "./spellfx";
import { Rng } from "./rng";
import { YAVRU_ID, YUKSEL, yavruPlan, yavruSeviye, yavruGuc } from "./onuncu";
import { ENEMIES, GAME_ITEMS, CONFIG_WEAPON_DAMAGE } from "../content/world";
import { weaponSet, totalArmor, hasBow } from "./gear";
import { config } from "./config";
import { buyuGuc, buyuDolma, buyuKaydet, yetenekVar, acikYetenek, zincirEk, alanKat, sureKat, etkiKat } from "./buyugelisim";
import { barricadeCount, barricadeMul, civiHasar, CIVI_ARALIK, owned, kazikSayisi } from "./engineering";
import { petMul } from "./pet";
import { partyHeroes, heroOf, heroDef, heroStats } from "./estate";
import { aciktir, yor } from "./yemek";
import { kadimOf, kadimDusuk, kadimEtki, KADIM_SN, TAKVIYE, KADIM_GECIKME_SN, KADIM_ARA_SN, type KadimEvre } from "./kadim-yardim";

export const ARENA = { w: 100, h: 140 };
export const CX = ARENA.w / 2, CY = ARENA.h / 2;
export const PLAYER_R = 4, MELEE_R = 8.5, BARRICADE_MAX_LEN = 22;
/** Kurt saldırısı (oyuncu geri bildirimi: yanına yapışan kurt doğru dürüst ısırmıyordu): ısırık aralığı, yanındaki her kurdun isabet katkısı, sürünün kaçtığı kayıp oranı. */
export const KURT_ISIRIK = 1.8, MORAL_ESIK = 0.8;
export { SURU_ISABET };

export interface SiegeWave { foes: { def: string; count: number }[]; interval: number }
export interface SiegeDef { id: string; name: string; waves: SiegeWave[]; ground: "cayir" | "kar" | "tas"; gorev?: string }   // gorev: ahdin son savaşıysa kadim yardım gelir (engine/kadim-yardim.ts)

export interface Barricade { id: number; x1: number; y1: number; x2: number; y2: number; hp: number; max: number; kind: "kazik" | "buz" }
export interface Foe { id: number; def: string; x: number; y: number; hp: number; max: number; speed: number; dmg: [number, number]; atkCd: number; slowT: number; stunT: number; burnT: number; side: number; r: number; human: boolean; flee?: boolean; grup?: "a" | "b";
  burnDps?: number; burnAcc?: number; wetT?: number; civiT?: number }   // tutuşunca saniyede kaç can yanar; birikmiş kesir
export interface Zone { x: number; y: number; r: number; kind: "ates" | "camur"; t: number; dps?: number }   // dps: alevin saniyelik yakması
export interface Arrow { x: number; y: number; vx: number; vy: number; dmg: number; crit: boolean; life: number }
export type SiegeFx =
  | { k: "hit"; x: number; y: number; dmg: number; crit?: boolean; by: "ok" | "kilic" | "buyu" | "kopek" | "ates" | "civi" }
  | { k: "hurt"; dmg: number; kan?: boolean } | { k: "die"; x: number; y: number } | { k: "bar"; id: number; broken: boolean }
  | { k: "ucus"; spell: string; from: [number, number]; x: number; y: number; dur: number; fire: boolean; guclu?: boolean }
  | { k: "cast"; spell: string; x: number; y: number; r: number; chain?: [number, number][]; bolt?: "chain" | "sky"; fire?: boolean; from?: [number, number]; line?: [number, number, number, number] } | { k: "shoot" } | { k: "wave"; n: number } | { k: "combo"; tag: string; x: number; y: number }
  | { k: "bag"; x: number; y: number; etki: "don" | "tutus" | "kurur" | "yut"; metin: string }
  | { k: "kadim"; metin: string }   // ahdin karşı tarafı yetişti (engine/kadim-yardim.ts)
  | { k: "takviye"; metin: string }   // ahdin son savaşında iki kenardan takım geldi
  | { k: "cekis"; yol: Dugum[]; yon: "ice" | "disari" }   // bağlı büyünün gücü zincirden akar (ui/bag-ciz.ts cekisCiz);

export interface Siege {
  kadim?: boolean;                                 // ahdin son savaşında karşı taraf yetişti
  kadimEvre?: KadimEvre; kadimT?: number;          // son savaşın akışı (engine/kadim-yardim.ts): evrenin başladığı an
  yuksek?: number;                                 // 10. Ahd: toprak yavrusunun kaya sütunu, kalan saniye (yakın dövüşçü ulaşamaz)
  ag?: BagAg;                                      // çevre büyüsünün ısı bağları (engine/bag.ts)
  halkalar?: (YayilanHalka & { dmg: number; dps: number; kt: number })[];   // genişleyen ateş halkaları (ateş duvarı Sv5, engine/spellfx.ts)
  cevre?: Dugum[];                                 // bağlanabilen çevre: ağaç, ot, yalak, kaya (engine/bag.ts arenaCevre)
  donmus?: string[];                               // ısısı (ya da gücü) çekilmiş canlılar (bağlanamaz)
  kurumus?: string[];                              // bunlardan gücü çekilip kuruyanlar (çizimde kırağı yerine solgun)
  zk?: number;                                     // eğri zorluk çarpanı (curve.ts)
  borcK?: boolean;                                 // denge borcu kademe 2+: kurtlu dalgaya bir kurt daha
  def: SiegeDef; phase: "build" | "fight" | "rest" | "won" | "lost"; time: number; wave: number;
  echo: { t: number; id: string; x: number; y: number; mul: number; thrown: boolean }[];
  inis?: { t: number; id: string; x: number; y: number; mul: number; sp: SiegeSpell }[];   // havadaki toplar: yere inince vurur
  hp: number; maxHp: number; mana: number; maxMana: number; meleeCd: number; bowCd: number; kanama?: number; kanT?: number;
  budget: number; civi: number; barricades: Barricade[]; foes: Foe[]; zones: Zone[]; arrows: Arrow[];
  pet?: { x: number; y: number; px: number; py: number; hp: number; max: number; cd: number; down?: boolean };
  helpers: { id: string; name: string; role: string; x: number; y: number; cd: number; dmg: [number, number]; range: number }[];
  queue: { def: string; at: number; side: number; grup?: "a" | "b" }[];
  spellCd: Record<string, number>; seed: number; nextId: number; fx: SiegeFx[]; waveKills: number;
  stats: { kills: number; shots: number; arrowHits: number; melee: number; casts: number; castMastery: Record<string, number>; built: number; dmgTaken: number; petHits: number };
}

/** Karşı taraf bir takıma saldırır: büyünün etkisi, sonra kaçarlar; altıgendekiyle aynı kural (engine/kadim-yardim.ts). */
function kadimSaldirsin(sg: Siege, hedef: Foe[]) {
  const k = kadimOf(sg.def.gorev)!; sg.kadim = true; sg.fx.push({ k: "kadim", metin: k.kisa }); const x = kadimEtki(k.spell);
  for (const f of hedef) {
    sg.fx.push({ k: "cast", spell: k.spell, x: f.x, y: f.y, r: f.r * 1.6 });
    if (x.ser) f.stunT = Math.max(f.stunT, x.ser * 0.6);   // kısa bir sarsıntı, sonra kaçar
    if (x.yavas) f.slowT = Math.max(f.slowT, KADIM_SN);
    if (x.hasar) damage(sg, f, Math.min(x.hasar * (sg.zk ?? 1), f.hp - 1), "buyu");
    if (x.kor || x.bag) f.stunT = Math.max(f.stunT, 0.8);   // gözü kapanan ya da bağlanan biraz bocalar
    f.flee = true;
  }
}
/** Ahdin son savaşı: son dalga bitince iki karşı kenardan birer takım gelir; karşı taraf önce birine, sonra öbürüne saldırır. */
function kadimGelsin(sg: Siege) {
  const k = kadimOf(sg.def.gorev); if (!k) return;
  const evre = sg.kadimEvre ?? 0; const canli = sg.foes.filter(f => f.hp > 0 && !f.flee);
  const sonDalga = sg.wave >= sg.def.waves.length - 1;
  if (evre === 0) {
    if (kadimDusuk(sg.hp, sg.maxHp) && canli.length) kadimSaldirsin(sg, canli);
    if (sonDalga && !sg.queue.length && !sg.foes.some(f => f.hp > 0 && !f.flee)) {   // ilk takım bitti: takviye
      const defs = sg.def.waves[sg.def.waves.length - 1].foes.flatMap(f => Array(f.count).fill(f.def) as string[]).slice(0, TAKVIYE);
      while (defs.length < TAKVIYE) defs.push(defs[0] ?? "kurt");
      ([["a", 0], ["b", 2]] as const).forEach(([grup, side]) => defs.forEach((def, i) => sg.queue.push({ def, at: sg.time + 0.4 + i * 0.35, side, grup })));
      sg.kadimEvre = 1; sg.kadimT = sg.time; sg.fx.push({ k: "takviye", metin: _t("Takviye!") });
    }
    return;
  }
  if (sg.queue.length) return;
  if (evre === 1 && (kadimDusuk(sg.hp, sg.maxHp) || sg.time - (sg.kadimT ?? 0) >= KADIM_GECIKME_SN)) {
    sg.kadimEvre = 2; sg.kadimT = sg.time; const a = canli.filter(f => f.grup !== "b"); if (a.length) kadimSaldirsin(sg, a);
  } else if (evre === 2 && sg.time - (sg.kadimT ?? 0) >= KADIM_ARA_SN) {
    sg.kadimEvre = 3; if (canli.length) kadimSaldirsin(sg, canli);
  }
}

/* ---------- kurulum ---------- */
/** Elindekilerin vuruşu (tek, çift ya da iki elli silah). */
/** Köpeğin kolladığı alan: bağ 50 olunca genişler. */
export const guardOf = (s: GameState) => s.pet?.id === "kopek" && s.pet.bond >= 50 ? 22 : 16;
export function weaponPower(s: GameState): number { return weaponSet(config, s).dmg; }
/** Kaç barikat kurabilirsin: iki geçici kazık + atölyede yaptıkların (engine/engineering.ts). */
export function barricadeBudget(s: GameState): number { return barricadeCount(s); }
/** Zorluğa göre dalgalardaki düşman sayısı (Güz'de olduğu gibi). */
function zorlukluDalga(s: GameState, def: SiegeDef): SiegeDef {
  return { ...def, waves: def.waves.map(w => ({ ...w, foes: w.foes.map(f => ({ ...f, count: dusmanSayisi(s, f.count) })) })) };
}
export function createSiege(cfg: Config, s: GameState, def: SiegeDef, seed: number, called: string[] = []): Siege {
  const mh = maxHp(cfg, s);
  if (s.mana < 0) s.mana = maxMana(cfg, s);
  const sg: Siege = {
    borcK: borcKurtVar(s), zk: zorlukOlcek(s) * zorluk(s).can, ag: yeniAg(), cevre: arenaCevre(def.ground, CX, CY), donmus: [], def: zorlukluDalga(s, def), echo: [], phase: "build", time: 0, wave: 0, hp: Math.max(1, Math.min(mh, s.hp || mh)), maxHp: mh, mana: s.mana, maxMana: maxMana(cfg, s),
    meleeCd: 0, bowCd: 0, helpers: [], budget: def.id === "ogretici" ? kazikSayisi(s) : barricadeBudget(s), civi: civiHasar(s), barricades: [], foes: [], zones: [], arrows: [], queue: [],
    spellCd: {}, seed, nextId: 1, fx: [], waveKills: 0,
    stats: { kills: 0, shots: 0, arrowHits: 0, melee: 0, casts: 0, castMastery: {}, built: 0, dmgTaken: 0, petHits: 0 },
  };
  const hids = [...new Set([...partyHeroes(s).map(h => h.id), ...called])].slice(0, 4);
  hids.forEach((hid, i) => { const h = heroOf(s, hid), hd = heroDef(hid); if (!h || !hd) return; const st = heroStats(h); const a = Math.PI * (0.55 + i * 0.3);
    sg.helpers.push({ id: hid, name: hd.name, role: hd.role, x: CX + Math.cos(a) * 12, y: CY + Math.sin(a) * 12, cd: 0.5 + i * 0.3, dmg: st.dmg, range: hd.role === "okcu" ? 46 : hd.role === "izci" ? 36 : 13 }); });
  if (s.pet) { const max = 14 + Math.floor(s.pet.bond / 5); sg.pet = { x: CX + 8, y: CY + 4, px: CX + 8, py: CY + 4, hp: max, max, cd: 0 }; }
  return sg;
}
const segDist = (px: number, py: number, b: { x1: number; y1: number; x2: number; y2: number }) => {
  const vx = b.x2 - b.x1, vy = b.y2 - b.y1, L2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - b.x1) * vx + (py - b.y1) * vy) / L2));
  return Math.hypot(px - (b.x1 + vx * t), py - (b.y1 + vy * t));
};
export function placeBarricade(s: GameState, sg: Siege, x1: number, y1: number, x2: number, y2: number, kind: Barricade["kind"] = "kazik"): { ok: boolean; reason?: string } {
  if (kind === "kazik" && sg.budget <= 0) return { ok: false, reason: _t("Kazığın kalmadı") };
  let L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return { ok: false, reason: _t("Daha uzun çek") };
  if (L > BARRICADE_MAX_LEN) { const k = BARRICADE_MAX_LEN / L; x2 = x1 + (x2 - x1) * k; y2 = y1 + (y2 - y1) * k; L = BARRICADE_MAX_LEN; }
  const b = { x1, y1, x2, y2 };
  if (segDist(CX, CY, b) < PLAYER_R + 3) return { ok: false, reason: _t("Kendi üstüne kuramazsın") };
  const max = kind === "buz" ? 40 : (26 + ((s.attrs.ust_govde?.level ?? 10) - 10) * 0.8 + ((s.attrs.el_becerisi?.level ?? 10) - 10) * 0.6) * barricadeMul(s);
  sg.barricades.push({ id: sg.nextId++, ...b, hp: max, max, kind });
  if (kind === "kazik") { sg.budget--; sg.stats.built++; }
  return { ok: true };
}
export function removeBarricade(sg: Siege, id: number) {
  const i = sg.barricades.findIndex(b => b.id === id); if (i < 0 || sg.phase === "fight") return;
  if (sg.barricades[i].kind === "kazik") sg.budget++; sg.barricades.splice(i, 1);
}
export function placePet(sg: Siege, x: number, y: number) { if (!sg.pet || sg.phase === "fight") return; sg.pet.px = sg.pet.x = x; sg.pet.py = sg.pet.y = y; }

/* ---------- dalga ---------- */
export function startWave(sg: Siege) {
  if (sg.phase !== "build" && sg.phase !== "rest") return;
  const w = sg.def.waves[sg.wave]; if (!w) return;
  const rng = new Rng(sg.seed + sg.wave * 977); let at = 1.2;
  for (const f of w.foes) for (let i = 0; i < f.count; i++) { sg.queue.push({ def: f.def, at, side: rng.int(0, 3) }); at += w.interval * (0.6 + rng.next() * 0.8); }
  if (sg.borcK && w.foes.some(f => f.def === "kurt")) sg.queue.push({ def: "kurt", at, side: rng.int(0, 3) });   // borç kurt çeker (engine/borc.ts)
  sg.queue.sort((a, b) => a.at - b.at); sg.time = 0; sg.waveKills = 0; sg.phase = "fight"; sg.fx.push({ k: "wave", n: sg.wave + 1 });
}
function spawn(sg: Siege, def: string, side: number, rng: Rng) {
  const d = ENEMIES[def]; const u = rng.next();
  const [x, y] = side === 0 ? [u * ARENA.w, -4] : side === 1 ? [ARENA.w + 4, u * ARENA.h] : side === 2 ? [u * ARENA.w, ARENA.h + 4] : [-4, u * ARENA.h];
  const human = d.species === "insan";
  const speed = (human ? 6 : 10) * (d.move / (human ? 3 : 4)) * (d.scale ? 0.8 : 1);
  sg.foes.push({ id: sg.nextId++, def, x, y, hp: d.hp * (sg.zk ?? 1), max: d.hp * (sg.zk ?? 1), speed, dmg: d.damage, atkCd: 0.6, slowT: 0, stunT: 0, burnT: 0, side: rng.next() < 0.5 ? -1 : 1, r: d.scale ? 4.2 : 3.2, human });
}

/* ---------- oyuncu eylemleri ---------- */
export const BOW_COOLDOWN = 0.7;
export function canShoot(s: GameState, sg: Siege): string | null {
  if (sg.phase !== "fight") return _t("Savaş başlamadı");
  if (!hasBow(s)) return _t("Yayın yok");
  if (!(s.inventory.ok ?? 0)) return _t("Okun kalmadı");
  if (sg.bowCd > 0) return _t("Yay geriliyor");
  return null;
}
/** angle: atış yönü (radyan), power 0–1: ne kadar gerildi. */
export function shoot(s: GameState, sg: Siege, angle: number, power: number): boolean {
  if (canShoot(s, sg)) return false;
  const okc = s.attrs.okculuk?.level ?? 0; const rng = new Rng(sg.seed + sg.stats.shots * 31);
  s.inventory.ok -= 1; if (!s.inventory.ok) delete s.inventory.ok;
  const p = Math.max(0.25, Math.min(1, power)); const sp = 70 + 70 * p;
  // isabet sapması: okçuluk düştükçe ok savrulur
  const wob = (rng.next() - 0.5) * Math.max(0.02, 0.22 - okc * 0.006);
  const crit = rng.chance(4 + okc * 0.6);
  const dmg = Math.round((4 + okc / 8 + p * 5) * (crit ? 1.8 : 1));
  sg.arrows.push({ x: CX, y: CY, vx: Math.cos(angle + wob) * sp, vy: Math.sin(angle + wob) * sp, dmg, crit, life: (0.6 + p * 0.5) * (s.pet?.id === "sahin" && s.pet.bond >= 10 ? 1.2 : 1) });   // şahin gözcülüğü: menzil uzar
  sg.bowCd = BOW_COOLDOWN; sg.stats.shots++; sg.fx.push({ k: "shoot" });
  return true;
}
export interface SiegeSpell { id: string; name: string; cd: number; mana: number; cevre?: boolean; r: number; dmg: number; ok: boolean; reason?: string; left: number; /** bilinir ama ustalık yetmiyor: gri, sonda */ kilitli: boolean }
export function siegeSpells(cfg: Config, s: GameState, sg: Siege): SiegeSpell[] {
  return yapilabilirOnce(spellOptions(cfg, { ...s, mana: 999 } as GameState).map(o => {   // bildiğin ama ustalığı yetmeyen büyü de listelenir (sebebi yazar)
    const sp = o.spell; const m = sp.mastery ? s.attrs[sp.mastery]?.level ?? 0 : 0;
    const cd = Math.max(2.5, 3 + (sp.castTime ?? 1) * 2.2 - m / 12) * buyuDolma(s, sp.id);
    const left = sg.spellCd[sp.id] ?? 0;
    const kind = fxKind(SPELL_FX[sp.id]); const mana = atisMana(sg.ag, kind, sp.manaCost ?? 0);
    const reason = !o.ok ? o.reason : left > 0 ? _t("Doluyor") : sg.mana < mana ? _t("Mana yok") : undefined;
    return { id: sp.id, name: sp.name, cd, mana, cevre: cevredenMi(sg.ag, kind), r: (6 + (sp.area ?? 0) * 4) * alanKat(acikYetenek(s, sp.id)), dmg: Math.round((sp.damage ?? 10) * (0.45 + m / 60) * kaynakGuc(s) * cevreCarpan(sg.ag, kind) * buyuGuc(s, sp.id)), ok: !reason && sg.phase === "fight", reason, left, kilitli: !o.ok };
  }), x => x.kilitli);
}
/** Büyünün ısı türü (engine/bag.ts isiYonu için). */
export const siegeTur = (id: string) => fxKind(SPELL_FX[id]);
/** Büyü nasıl uygulanır: duvar haritaya çizilir; top, fırlatma ve zincir kahramandan ileri atılır; gerisi noktaya. */
export type SiegeAim = "wall" | "throw" | "at";
export function spellAim(id: string): SiegeAim {
  if (SPELL_FX[id]?.wall) return "wall";
  const f = spellSequence(id)?.form;
  return f === "top" || f === "firlat" || f === "zincir" ? "throw" : "at";
}
/** Atılan büyünün en uzak varacağı yer (arena birimi). */
export const THROW_RANGE = 62;
/** Duvar büyüsünün en uzun boyu: duvar gücüyle uzar. */
export const wallLen = (id: string) => 14 + (SPELL_FX[id]?.wall ?? 3) * 3;

/** Bedeli öde (mana, dolma süresi); büyü hazır değilse null. */
function pay(cfg: Config, s: GameState, sg: Siege, id: string): SiegeSpell | null {
  const sp = siegeSpells(cfg, s, sg).find(q => q.id === id); if (!sp?.ok) return null;
  const def = cfg.spell.get(id)!;
  sg.mana -= sp.mana; if (sp.cevre) siegeBedel(s, sg, fxKind(SPELL_FX[id]), sp.dmg); sg.spellCd[id] = sp.cd; sg.stats.casts++; buyuKaydet(s, id);
  if (def.mastery) sg.stats.castMastery[def.mastery] = (sg.stats.castMastery[def.mastery] ?? 0) + 1;
  return sp;
}
/** Kahramandan ileri atılan büyü: parmağın gösterdiği yere (menzil kadar) düşer. */
export function castThrow(cfg: Config, s: GameState, sg: Siege, id: string, tx: number, ty: number): boolean {
  const dx = tx - CX, dy = ty - CY, L = Math.hypot(dx, dy); if (L < 3) return false;
  const k = Math.min(1, THROW_RANGE / L);
  return cast(cfg, s, sg, id, CX + dx * k, CY + dy * k, true);
}
/** Haritaya çizilen duvar: ateş duvarı yanan bir şerittir (geçen tutuşur, hayvan kaçar); buz ve taş engel kurar. */
export function castWall(cfg: Config, s: GameState, sg: Siege, id: string, x1: number, y1: number, x2: number, y2: number, pts?: WPt[]): { ok: boolean; reason?: string } {
  const { segs, ring, merkez } = wallParcalari(pts && pts.length > 1 ? pts : [[x1, y1], [x2, y2]], wallLen(id), yetenekVar(s, id, "serbest"), yetenekVar(s, id, "halka"));
  const total = segs.reduce((t, g) => t + Math.hypot(g[2] - g[0], g[3] - g[1]), 0); if (total < 4) return { ok: false, reason: _t("Daha uzun çiz") };
  if (!ring && segs.some(g => segDist(CX, CY, { x1: g[0], y1: g[1], x2: g[2], y2: g[3] }) < PLAYER_R + 2)) return { ok: false, reason: _t("Kendi üstüne kuramazsın") };
  const fx = SPELL_FX[id] ?? {}; const kalici = yetenekVar(s, id, "kalici") ? KALICI_CARPAN : 1;
  const sp = pay(cfg, s, sg, id); if (!sp) return { ok: false, reason: _t("Büyü hazır değil") };
  if (ring && merkez && fx.ignite && yetenekVar(s, id, "yayilan")) {   // ateş halkası: çizdiğin yerde doğar ve genişleyerek büyür
    const [hx, hy, hr] = merkez;
    (sg.halkalar ??= []).push({ x: hx, y: hy, t: 0, r0: hr, rMax: hr + ATES_HALKASI.buyume, vurdu: [], dmg: Math.round(sp.dmg * ATES_HALKASI.hasar), dps: Math.max(3, Math.round(sp.dmg * 0.3)), kt: kalici });
    sg.fx.push({ k: "cast", spell: id, x: hx, y: hy, r: hr, fire: true });
    return { ok: true };
  }
  for (const [ax, ay, bx, by] of segs) {
    const L = Math.hypot(bx - ax, by - ay); const mx = (ax + bx) / 2, my = (ay + by) / 2;
    sg.fx.push({ k: "cast", spell: id, x: mx, y: my, r: L / 2, fire: !!fx.ignite, line: [ax, ay, bx, by] });
    if (fx.ignite) {
      // yanan şerit: boyunca alev alanları; şeridin üstündeki düşman hemen tutuşur
      const n = Math.max(2, Math.round(L / 3)); const dps = Math.max(3, Math.round(sp.dmg * 0.3));
      for (let i = 0; i <= n; i++) sg.zones.push({ x: ax + (bx - ax) * i / n, y: ay + (by - ay) * i / n, r: 3.2, kind: "ates", t: 7 * kalici, dps });
      for (const f of sg.foes) if (f.hp > 0 && segDist(f.x, f.y, { x1: ax, y1: ay, x2: bx, y2: by }) < f.r + 2) { damage(sg, f, Math.round(sp.dmg * 0.6), "buyu"); ignite(f, dps); }
    } else {
      const hp = (30 + (fx.wall ?? 3) * 6) * kalici;
      sg.barricades.push({ id: sg.nextId++, x1: ax, y1: ay, x2: bx, y2: by, hp, max: hp, kind: "buz" });
    }
  }
  return { ok: true };
}

export function cast(cfg: Config, s: GameState, sg: Siege, id: string, x: number, y: number, thrown = false): boolean {
  const sp = pay(cfg, s, sg, id); if (!sp) return false;
  if (id === YAVRU_ID) {   // 10. Ahd: gelen her yavrunun parçası kendi türüyle aynı noktaya (engine/onuncu.ts)
    const plan = yavruPlan(yavruSeviye(s), sg.seed + sg.stats.casts * 7919); const guc = yavruGuc(s);
    sg.fx.push({ k: "combo", tag: plan.ad, x, y });
    for (const pc of plan.parcalar) {
      castCore(cfg, s, sg, "yv_" + pc.kind, x, y, false, { ...sp, dmg: sp.dmg * pc.mul * guc }, 1);   // su parçası (fırtına) SPELL_FX.yv_su ile düşmanları ortaya çeker
    }
    if (plan.yuksel) { sg.yuksek = YUKSEL.sn; sg.fx.push({ k: "combo", tag: _t("Kaya sütunu!"), x: CX, y: CY }); }
    return true;
  }
  const fx = SPELL_FX[id] ?? {};
  // büyü gelişimi (engine/buyugelisim.ts): top büyüleri art arda ikinci kez çıkar; ikincisi en yakın başka düşmana gidebilir
  if (!fx.wall && !fx.chain && spellAim(id) !== "at") {
    if (yetenekVar(s, id, "cift")) {
      let ex = x, ey = y;
      if (yetenekVar(s, id, "iki_hedef")) { const o = sg.foes.filter(f => f.hp > 0 && Math.hypot(f.x - x, f.y - y) > sp.r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (o) { ex = o.x; ey = o.y; } }
      sg.echo.push({ t: ECHO_DELAY, id, x: ex, y: ey, mul: ECHO_MUL, thrown });
    }
  }
  return castCore(cfg, s, sg, id, x, y, thrown, sp, 1);
}
function castCore(cfg: Config, s: GameState, sg: Siege, id: string, x: number, y: number, thrown: boolean, sp: SiegeSpell, dmgMul: number): boolean {
  const fx = SPELL_FX[id] ?? {};
  // atılan top havada uçar; düşmanlar ancak top yere inince vurulur (step indirir)
  if (thrown && !fx.wall && !fx.chain && ucar(fxKind(fx))) {
    const dur = ucusSn(Math.hypot(x - CX, y - CY));
    (sg.inis ??= []).push({ t: dur, id, x, y, mul: dmgMul, sp });
    sg.fx.push({ k: "ucus", spell: id, from: [CX, CY], x, y, dur, fire: !!fx.ignite, guclu: !!sp.cevre });
    return true;
  }
  const yet = acikYetenek(s, id); const ek = etkiKat(yet), uz = sureKat(yet);
  if (yetenekVar(s, id, "patlama") && !fx.chain && !fx.wall && spellAim(id) !== "at") sp = { ...sp, r: sp.r * PATLAMA_R };
  sg.fx.push({ k: "cast", spell: id, x, y, r: sp.r, ...(thrown ? { from: [CX, CY] as [number, number] } : {}) });
  if (fx.wall) {
    // buz duvarı: hedef noktada, merkeze dik bir duvar
    const a = Math.atan2(y - CY, x - CX) + Math.PI / 2; const L = 9;
    placeBarricade(s, sg, x - Math.cos(a) * L, y - Math.sin(a) * L, x + Math.cos(a) * L, y + Math.sin(a) * L, "buz");
    return true;
  }
  let hits = sg.foes.filter(f => Math.hypot(f.x - x, f.y - y) <= sp.r + f.r);
  if (fx.chain && hits.length) { const first = hits[0]; hits = [first, ...sg.foes.filter(f => f !== first).sort((a, b) => Math.hypot(a.x - first.x, a.y - first.y) - Math.hypot(b.x - first.x, b.y - first.y)).slice(0, 3 + zincirEk(yet))]; }
  // birleşik tepkiler ve sekme: kural engine/spellfx.ts'te, dört sahnede aynı
  const kind = fxKind(fx); const quenched = new Set<Foe>();
  const strikeFoe = (f: Foe, dmg: number) => {
    const st = { wet: (f.wetT ?? 0) > 0, burn: f.burnT > 0 }; const c = combo(kind, st);
    if (c?.quench) { f.burnT = 0; f.burnDps = 0; f.wetT = 0; quenched.add(f); }
    if (wets(kind)) f.wetT = WET_SECS;
    if (c) sg.fx.push({ k: "combo", tag: c.tag, x: f.x, y: f.y });
    damage(sg, f, dmg * (kind !== "other" ? TUR_HASAR[kind] ?? 1 : 1) * (c?.mul ?? 1), "buyu");
  };
  if (bounces(kind) && hits.length) {
    const nxt = sg.foes.filter(f => !hits.includes(f) && Math.hypot(f.x - x, f.y - y) <= sp.r + f.r + BOUNCE_RANGE).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (nxt) { sg.fx.push({ k: "combo", tag: _t("Sekti!"), x: nxt.x, y: nxt.y }); strikeFoe(nxt, sp.dmg * dmgMul * BOUNCE_MUL); if (fx.ignite) ignite(nxt, Math.max(2, Math.round(sp.dmg * 0.1))); if (fx.slow) nxt.slowT = Math.max(nxt.slowT, fx.slow * 0.8); }
  }
  for (const f of hits) {
    strikeFoe(f, sp.dmg * dmgMul);
    if (fx.slow) f.slowT = Math.max(f.slowT, fx.slow * 1.2 * ek);
    if (fx.blind) f.stunT = Math.max(f.stunT, fx.blind * 0.8 * ek);
    if (fx.root) f.stunT = Math.max(f.stunT, fx.root * 1.4 * ek);   // sarmaşık: yerinden kıpırdayamaz
    if (fx.stun) f.stunT = Math.max(f.stunT, fx.stun * 1.2 * ek);
    if (fx.ignite && !quenched.has(f)) ignite(f, Math.max(2, Math.round(sp.dmg * 0.15)));   // hayvanlar ateşten ürküp KACIS.urkmus canda kaçar; ıslağa ateş buhar olur
    // su iter (vurduğu yerden), rüzgâr savurur (senden uzağa); ikisi de alanın içinde kalır
    if (fx.push && f.hp > 0) { const pd = fx.push < 0 ? -Math.min(ITME * -fx.push, Math.hypot(f.x - x, f.y - y) * 0.8) : ITME * fx.push;   // eksi itme: ortaya çeker (fırtına)
      const [px, py] = kind === "ruzgar" ? itilmis(f.x, f.y, CX, CY, pd) : itilmis(f.x, f.y, x, y, pd); f.x = Math.max(2, Math.min(ARENA.w - 2, px)); f.y = Math.max(2, Math.min(ARENA.h - 2, py)); }
  }
  const cf = sg.fx.find(e => e.k === "cast" && e.spell === id && e.x === x && e.y === y) as Extract<SiegeFx, { k: "cast" }> | undefined;
  const bs = boltStyle(cfg, id);
  if (cf) { cf.fire = !!fx.ignite; if (bs) { cf.chain = hits.map(f => [f.x, f.y] as [number, number]); cf.bolt = bs; } }
  if (fx.ignite) sg.zones.push({ x, y, r: sp.r * 0.8, kind: "ates", t: 4 * uz, dps: Math.max(2, Math.round(sp.dmg * 0.12)) });
  if (fx.mud) sg.zones.push({ x, y, r: sp.r, kind: "camur", t: 6 * uz });
  return true;
}
/** Havadaki bütün topları hemen indir (denemeler için). */
export function hepsiIner(cfg: Config, s: GameState, sg: Siege) { const l = sg.inis ?? []; sg.inis = []; for (const e of l) castCore(cfg, s, sg, e.id, e.x, e.y, false, e.sp, e.mul); }
/** Tutuştur: birkaç saniye yanar, saniyede dps kadar can gider (yenilenir, güçlüsü geçer). Hayvan yarı canla kaçar. */
export function ignite(f: Foe, dps: number, secs = 3.5) {
  f.burnT = Math.max(f.burnT, secs); f.burnDps = Math.max(f.burnT > 0 ? f.burnDps ?? 0 : 0, dps);
  if (!f.human && f.hp < f.max * KACIS.urkmus) f.flee = true;   // altıgen savaşla aynı eşik (combat.ts KACIS)
}
function damage(sg: Siege, f: Foe, dmg: number, by: "ok" | "kilic" | "buyu" | "kopek" | "ates" | "civi", crit = false) {
  f.hp -= dmg; sg.fx.push({ k: "hit", x: f.x, y: f.y, dmg, crit, by });
  if (f.hp <= 0 && f.hp + dmg > 0) { sg.fx.push({ k: "die", x: f.x, y: f.y }); sg.stats.kills++; sg.waveKills++; }
}

/* ---------- zaman ---------- */
export function step(cfg: Config, s: GameState, sg: Siege, dt: number) {
  if (sg.phase !== "fight") return;
  dt = Math.min(dt, 0.1); sg.time += dt;
  if ((sg.yuksek ?? 0) > 0) sg.yuksek = Math.max(0, sg.yuksek! - dt);
  const rng = new Rng(sg.seed + Math.floor(sg.time * 60));
  // gelişmiş büyünün art arda ikinci atışı (bedeli ilkinde ödendi)
  for (const e of sg.echo) { e.t -= dt; if (e.t <= 0) { const sp = siegeSpells(cfg, { ...s, mana: 999 } as GameState, sg).find(q => q.id === e.id); if (sp) castCore(cfg, s, sg, e.id, e.x, e.y, e.thrown, sp, e.mul); } }
  sg.echo = sg.echo.filter(e => e.t > 0);
  if (sg.inis?.length) for (const e of sg.inis) if ((e.t -= dt) <= 0) castCore(cfg, s, sg, e.id, e.x, e.y, false, e.sp, e.mul);
  if (sg.inis) sg.inis = sg.inis.filter(e => e.t > 0);
  // doğanlar
  while (sg.queue.length && sg.queue[0].at <= sg.time) { const q = sg.queue.shift()!; spawn(sg, q.def, q.side, rng); if (q.grup) sg.foes[sg.foes.length - 1].grup = q.grup; }
  for (const k of Object.keys(sg.spellCd)) sg.spellCd[k] = Math.max(0, sg.spellCd[k] - dt);
  sg.bowCd = Math.max(0, sg.bowCd - dt); sg.meleeCd = Math.max(0, sg.meleeCd - dt);
  sg.mana = Math.min(sg.maxMana, sg.mana + dt * 0.35);
  // ateş halkası: cephe geçtiği düşmanı yakar; bitince yanan çember olarak kalır
  if (sg.halkalar?.length) {
    for (const h of sg.halkalar) {
      for (const id of halkaIlerle(h, dt, sg.foes.filter(f => f.hp > 0).map(f => ({ id: f.id, x: f.x, y: f.y, r: f.r })))) { const f = sg.foes.find(q => q.id === id)!; damage(sg, f, h.dmg, "buyu"); ignite(f, h.dps); }
      if (halkaBitti(h)) for (const [ax, ay, bx, by] of halkaParcalari(h)) for (let i = 0; i < 3; i++) sg.zones.push({ x: ax + (bx - ax) * i / 3, y: ay + (by - ay) * i / 3, r: 3.2, kind: "ates", t: 7 * h.kt, dps: h.dps });
    }
    sg.halkalar = sg.halkalar.filter(h => !halkaBitti(h));
  }
  // oklar
  for (const a of sg.arrows) {
    const nx = a.x + a.vx * dt, ny = a.y + a.vy * dt; a.life -= dt;
    const hit = sg.foes.find(f => f.hp > 0 && segDist(f.x, f.y, { x1: a.x, y1: a.y, x2: nx, y2: ny }) < f.r + 0.8);
    if (hit) { damage(sg, hit, a.dmg, "ok", a.crit); sg.stats.arrowHits++; a.life = 0; hit.stunT = Math.max(hit.stunT, 0.25); }
    a.x = nx; a.y = ny;
  }
  sg.arrows = sg.arrows.filter(a => a.life > 0);
  // alanlar
  for (const z of sg.zones) {
    z.t -= dt;
    for (const f of sg.foes) if (f.hp > 0 && Math.hypot(f.x - z.x, f.y - z.y) < z.r) {
      if (z.kind === "ates") ignite(f, z.dps ?? 2); else f.slowT = Math.max(f.slowT, 0.4);
    }
  }
  sg.zones = sg.zones.filter(z => z.t > 0);
  // kanama: altıgen savaşla aynı birikim (curve.ts KANAMA), her KANAMA.saniye'de 1 can
  if ((sg.kanama ?? 0) > 0) { sg.kanT = (sg.kanT ?? 0) + dt; if (sg.kanT >= KANAMA.saniye) { sg.kanT -= KANAMA.saniye; sg.kanama!--; sg.hp -= 1; sg.stats.dmgTaken += 1; sg.fx.push({ k: "hurt", dmg: 1, kan: true }); } }
  // düşmanlar
  for (const f of sg.foes) {
    if (f.hp <= 0) continue;
    // yanma: belirli, şansa bağlı değil; can ikişer üçer gider ki görünsün
    if (f.burnT > 0) { f.burnT -= dt; f.burnAcc = (f.burnAcc ?? 0) + dt * (f.burnDps ?? 2);
      if (f.burnAcc >= 2) { const d = Math.floor(f.burnAcc); f.burnAcc -= d; damage(sg, f, d, "ates"); }
      if (f.burnT <= 0) { f.burnDps = 0; f.burnAcc = 0; } }
    if (f.stunT > 0) { f.stunT -= dt; continue; }
    f.slowT = Math.max(0, f.slowT - dt); if (f.wetT) f.wetT = Math.max(0, f.wetT - dt); f.atkCd = Math.max(0, f.atkCd - dt);
    const sp = f.speed * (f.slowT > 0 ? 0.45 : 1);
    const dx = CX - f.x, dy = CY - f.y, L = Math.hypot(dx, dy) || 1;
    if (f.flee) { f.x -= dx / L * sp * 1.4 * dt; f.y -= dy / L * sp * 1.4 * dt; if (f.x < -10 || f.x > ARENA.w + 10 || f.y < -10 || f.y > ARENA.h + 10) { f.hp = 0; sg.stats.kills++; } continue; }
    // köpek önündeyse onunla dövüşür
    const pet = sg.pet && !sg.pet.down && Math.hypot(sg.pet.x - f.x, sg.pet.y - f.y) < f.r + 3.5 ? sg.pet : null;
    if (L <= PLAYER_R + f.r) {
      if (f.atkCd <= 0 && (sg.yuksek ?? 0) > 0) f.atkCd = 0.6;   // kaya sütununun üstündesin: dişleri sana ulaşmıyor
      else if (f.atkCd <= 0) {
        // sürü: yanındaki her kurt isabeti artırır (biri oyalar, öbürü ısırır); kurdun hasarı da can gibi zorlukla büyür
        const d = ENEMIES[f.def]; const dodge = 8 + ((s.attrs.refleks?.level ?? 10) - 10) * 1.2;
        const yanda = f.human ? 0 : sg.foes.filter(o => o !== f && o.hp > 0 && !o.human && Math.hypot(o.x - CX, o.y - CY) <= PLAYER_R + o.r + 1).length;
        // arkadan dalma yok: barikatın kazıkları arkanı korur (altıgen savaşta ağaca ya da kayaya yaslanmak gibi, curve.ts ARKADAN)
        if (rng.chance(Math.max(15, Math.min(92, d.accuracy - dodge + suruIsabet(yanda))))) { const ham = Math.round(rng.int(f.dmg[0], f.dmg[1]) * (f.human ? 1 : (sg.zk ?? 1) / zorluk(s).can) * zorluk(s).hasar); const dmg = Math.max(1, f.human ? ham - armor(s) : zirhliIsirik(ham, armor(s))); sg.hp -= dmg; sg.stats.dmgTaken += dmg; sg.fx.push({ k: "hurt", dmg }); if (!f.human) sg.kanama = Math.min(KANAMA.tavan, (sg.kanama ?? 0) + kanamaPayi(armor(s))); }
        f.atkCd = f.human ? 1.9 : KURT_ISIRIK;
      }
      continue;
    }
    if (pet) {
      if (f.atkCd <= 0) { if (rng.chance(55)) { const dmg = Math.max(1, Math.round(rng.int(f.dmg[0], f.dmg[1]) * zorluk(s).hasar)); pet.hp -= dmg; if (pet.hp <= 0) pet.down = true; } f.atkCd = 1.4; }
      continue;
    }
    let mx = dx / L * sp * dt, my = dy / L * sp * dt;
    const block = sg.barricades.find(b => b.hp > 0 && segDist(f.x + mx, f.y + my, b) < f.r);
    if (f.civiT) f.civiT = Math.max(0, f.civiT - dt);
    if (block && block.kind === "kazik" && !f.civiT) { f.civiT = CIVI_ARALIK; damage(sg, f, sg.civi, "civi"); if (f.hp <= 0) continue; }   // çivi: değen can kaybeder
    if (block) {
      if (!f.human && sg.def.ground !== "tas") {
        // kurtlar dolanır: barikat boyunca kayar
        const tx = block.x2 - block.x1, ty = block.y2 - block.y1, T = Math.hypot(tx, ty) || 1;
        mx = tx / T * sp * dt * f.side; my = ty / T * sp * dt * f.side;
        if (sg.barricades.some(b => b !== block && b.hp > 0 && segDist(f.x + mx, f.y + my, b) < f.r)) { f.side = -f.side; mx = my = 0; }
        if (f.atkCd <= 0 && rng.chance(25)) { block.hp -= rng.int(f.dmg[0], f.dmg[1]); f.atkCd = 1.2; }
      } else {
        // insanlar barikatı kırar
        if (f.atkCd <= 0) { block.hp -= rng.int(f.dmg[0], f.dmg[1]) + 2; f.atkCd = 1.1; }
        mx = my = 0;
      }
      if (block.hp <= 0) sg.fx.push({ k: "bar", id: block.id, broken: true });
    }
    f.x += mx; f.y += my;
  }
  sg.barricades = sg.barricades.filter(b => b.hp > 0);
  // köpek: noktasında bekler, yaklaşanı ısırır
  // adamlar: rollerine göre vurur, iyileştirir ya da barikatı onarır
  for (const h of sg.helpers) {
    h.cd -= dt; if (h.cd > 0) continue;
    if (h.role === "sifaci") { if (sg.hp < sg.maxHp) { sg.hp = Math.min(sg.maxHp, sg.hp + 2.5); h.cd = 2.2; sg.fx.push({ k: "hit", x: CX, y: CY - 6, dmg: -2, by: "kopek" } as SiegeFx); } else h.cd = 0.6; continue; }
    if (h.role === "usta") { const b = sg.barricades.filter(q => q.hp < q.max).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (b) b.hp = Math.min(b.max, b.hp + 5); h.cd = 1.0; continue; }
    const t = sg.foes.filter(f => Math.hypot(f.x - h.x, f.y - h.y) <= h.range + f.r).sort((x, y) => Math.hypot(x.x - h.x, x.y - h.y) - Math.hypot(y.x - h.x, y.y - h.y))[0];
    if (!t) { h.cd = 0.25; continue; }
    damage(sg, t, rng.int(h.dmg[0], h.dmg[1]), h.role === "okcu" || h.role === "izci" ? "ok" : "civi"); h.cd = h.role === "okcu" ? 1.25 : 1.0;
  }
  if (sg.pet && !sg.pet.down) {
    const pt = sg.pet; pt.cd = Math.max(0, pt.cd - dt);
    const t = sg.foes.filter(f => f.hp > 0 && !f.flee && Math.hypot(f.x - pt.px, f.y - pt.py) < guardOf(s)).sort((a, b) => Math.hypot(a.x - pt.x, a.y - pt.y) - Math.hypot(b.x - pt.x, b.y - pt.y))[0];
    const gx = t ? t.x : pt.px, gy = t ? t.y : pt.py; const d = Math.hypot(gx - pt.x, gy - pt.y);
    if (t && d < t.r + 3) { if (pt.cd <= 0) { const bond = s.pet?.bond ?? 0; damage(sg, t, Math.max(1, Math.round((2 + Math.floor(bond / 25) + rng.int(0, 2)) * petMul(s))), "kopek"); sg.stats.petHits++; t.slowT = Math.max(t.slowT, 0.6); pt.cd = 1; } }
    else if (d > 0.5) { const v = 14 * dt; pt.x += (gx - pt.x) / d * Math.min(v, d); pt.y += (gy - pt.y) / d * Math.min(v, d); }
  }
  // yakın dövüş: yanındakine otomatik vurursun
  if (sg.meleeCd <= 0) {
    const t = sg.foes.filter(f => f.hp > 0 && Math.hypot(f.x - CX, f.y - CY) <= MELEE_R + f.r).sort((a, b) => a.hp - b.hp)[0];
    if (t) {
      const sk = s.attrs.kilic?.level ?? 10; const crit = rng.chance(5 + sk * 0.4);
      const dmg = Math.round((weaponPower(s) + (s.attrs.ust_govde?.level ?? 10) / 8 + rng.int(0, 3)) * (crit ? 1.8 : 1));
      damage(sg, t, dmg, "kilic", crit); sg.stats.melee++; sg.meleeCd = Math.max(0.5, 1.0 - sk / 80);
    }
  }
  sg.foes = sg.foes.filter(f => f.hp > 0);
  // sürü morali: dalganın çoğu düşünce kalan hayvanlar kaçar
  const total = sg.def.waves[sg.wave]?.foes.reduce((a, f) => a + f.count, 0) ?? 0;
  if (!sg.queue.length && sg.waveKills >= total * MORAL_ESIK) for (const f of sg.foes) if (!f.human && !f.flee && !f.grup) f.flee = true;   // takviye kendi moraliyle gelir
  if (sg.hp <= 0) { sg.hp = 0; sg.phase = "lost"; return; }
  kadimGelsin(sg);
  if (!sg.queue.length && !sg.foes.length) {
    sg.wave++;
    sg.phase = sg.wave >= sg.def.waves.length ? "won" : "rest";
  }
}
function armor(s: GameState) { return totalArmor(s); }

/** Dalga arası: biraz can, mana; bir kazık daha; kırık barikatlar biraz onarılır. */
export function restBetween(s: GameState, sg: Siege) {
  if (sg.phase !== "rest") return;
  sg.hp = Math.min(sg.maxHp, sg.hp + Math.round(sg.maxHp * 0.2));
  sg.mana = Math.min(sg.maxMana, sg.mana + sg.maxMana * 0.25);
  for (const b of sg.barricades) b.hp = Math.min(b.max, b.hp + b.max * 0.35);
  sg.budget += 1;
  if (sg.pet) { sg.pet.down = false; sg.pet.hp = Math.min(sg.pet.max, Math.max(sg.pet.hp, 0) + sg.pet.max * 0.5); }
  void s;
}

/** Kuşatma bitince: gerçek kullanım gelişimi, yorgunluk, zaman, can. */
export function finishSiege(cfg: Config, s: GameState, sg: Siege): { gains: GainReport; minutes: number; won: boolean } {
  const gains = realUse(cfg, s, "kilic_dovus", sg.stats.melee, 0.12);
  if (sg.stats.shots) { const g = realUse(cfg, s, "okculuk_idman", sg.stats.shots, 0.12); for (const [k, v] of Object.entries(g)) gains[k] = (gains[k] ?? 0) + v; }
  for (const [attr, n] of Object.entries(sg.stats.castMastery)) applyGain(cfg, s, attr, n * 0.4, gains);
  if (sg.stats.casts) { applyGain(cfg, s, "odak", sg.stats.casts * 0.12, gains); applyGain(cfg, s, "mana", sg.stats.casts * 0.12, gains); }
  if (sg.stats.built) { applyGain(cfg, s, "el_becerisi", sg.stats.built * 0.2, gains); applyGain(cfg, s, "taktik", sg.stats.built * 0.12, gains); }
  if (sg.stats.dmgTaken) applyGain(cfg, s, "agri", sg.stats.dmgTaken * 0.02, gains);
  applyGain(cfg, s, "stres", 0.3 + sg.wave * 0.15, gains);
  const minutes = 30 + sg.wave * 20;
  s.minute = Math.min(DAY_MINUTES, s.minute + minutes);
  yor(s, 8 - sg.wave * 4); aciktir(s, 8);
  s.hp = sg.phase === "lost" ? yenilgiCan(s, sg.maxHp) : Math.max(1, Math.round(sg.hp));
  s.mana = sg.mana;
  if (s.pet) s.pet.bond = Math.min(100, s.pet.bond + 1 + sg.stats.petHits * 0.3);
  return { gains, minutes, won: sg.phase === "won" };
}

/* ---------- tekrar eden savunmalar ---------- */
// Eski "nöbet" burada yaşar: aynı gece görevi her tekrarda zorlaşır; sonsuz dalga ve ayrı güçlenme yok.
// Güç yalnızca karakterden gelir; tekrarlar yalnızca düşmanı artırır. times: o görevi kaç kez kazandığın.
export const SIEGE_LEADER: Record<string, string> = { agil: "akyele", han: "muhafiz", mutfak: "muhafiz" };
export const MAX_ESCALATION = 4;
export function escalate(def: SiegeDef, times: number): SiegeDef {
  const t = Math.max(0, Math.min(MAX_ESCALATION, Math.floor(times)));
  if (!t) return def;
  const k = 1 + t * 0.2;
  const waves: SiegeWave[] = def.waves.map(w => ({ interval: Math.max(1.2, w.interval * (1 - t * 0.06)), foes: w.foes.map(f => ({ def: f.def, count: Math.round(f.count * k) })) }));
  // ikinci tekrardan sonra bir dalga daha; üçüncüden sonra son dalgaya bir lider katılır
  if (t >= 2) { const lastW = waves[waves.length - 1]; waves.push({ interval: Math.max(1.2, lastW.interval * 0.9), foes: lastW.foes.map(f => ({ def: f.def, count: f.count + 1 })) }); }
  const leader = SIEGE_LEADER[def.id];
  if (t >= 3 && leader) waves[waves.length - 1].foes.push({ def: leader, count: 1 });
  return { ...def, name: _t`${def.name} · ${t + 1}. gece`, waves };
}

/* ---------- kuşatmalar ---------- */
export const SIEGES: Record<string, SiegeDef> = {
  /** Öğretici: Veli'nin gösterdiği ilk barikat; üç küçük dalga. Kurtlar yapışınca gerçekten ısırır. */
  // İlk barikat bir ölçü savaşıdır (tests/hazirlik.test.ts): hazırlıksız çoğu kez kaybedilir, Veli'nin kazığı ve bilenmiş silahla ucu ucuna kazanılır.
  ogretici: { id: "ogretici", name: _t("İlk barikat"), ground: "cayir", waves: [
    { foes: [{ def: "kurt", count: 2 }], interval: 3 },
    { foes: [{ def: "kurt", count: 3 }], interval: 2.5 },
    { foes: [{ def: "kurt", count: 4 }], interval: 2 },
  ] },
  agil: { id: "agil", name: _t("Ağıl gecesi"), ground: "cayir", waves: [
    { foes: [{ def: "kurt", count: 3 }], interval: 3 },
    { foes: [{ def: "kurt", count: 3 }], interval: 2.4 },
    { foes: [{ def: "kurt", count: 4 }], interval: 1.8 },
  ] },
  han: { id: "han", name: _t("Hanın gecesi"), ground: "tas", waves: [
    { foes: [{ def: "haydut", count: 3 }], interval: 3 },
    { foes: [{ def: "haydut", count: 4 }], interval: 2.4 },
    { foes: [{ def: "haydut", count: 3 }, { def: "muhafiz", count: 1 }], interval: 2.2 },
    { foes: [{ def: "haydut", count: 5 }, { def: "muhafiz", count: 2 }], interval: 1.8 },
  ] },
  mutfak: { id: "mutfak", name: _t("Mutfak kapısı"), ground: "kar", waves: [
    { foes: [{ def: "kar_kurdu", count: 2 }], interval: 2.4 },
    { foes: [{ def: "muhafiz", count: 3 }], interval: 2.6 },
    { foes: [{ def: "kar_kurdu", count: 2 }, { def: "muhafiz", count: 3 }], interval: 1.8 },
  ] },
};

/* ---------- çevre büyüsü: barikatta ısı bağları (kural engine/bag.ts; altıgen savaş, nöbet ve harabe aynı) ---------- */
/** Bağlanabilen her şey: sen (merkez), çevre (donmuşlar hariç) ve yaşayan düşmanlar. */
export function siegeDugumler(sg: Siege): Dugum[] {
  return [{ id: "ben", cins: "ben", x: CX, y: CY }, ...(sg.cevre ?? []).filter(d => !sg.donmus?.includes(d.id)),
    ...sg.foes.filter(f => f.hp > 0).map(f => ({ id: "f" + f.id, cins: "dusman" as const, x: f.x, y: f.y, ad: ENEMIES[f.def]?.name }))];
}
export function siegeBagKur(s: GameState, sg: Siege, a: string, b: string) { sg.ag ??= yeniAg(); return bagKur(s, sg.ag, siegeDugumler(sg), a, b, duzUzak, ARENA_MENZIL); }
export function siegeBagDenetle(sg: Siege) { return sg.ag ? bagDenetle(sg.ag, siegeDugumler(sg), duzUzak, ARENA_MENZIL) : 0; }
/** Bağlı atışın bedeli: canlı donar ya da tutuşur (alev alanı), düşman yanar ya da buz keser. */
function siegeBedel(s: GameState, sg: Siege, kind: string, dmg: number): Bedel | null {
  if (!sg.ag) return null; siegeBagDenetle(sg);
  const bd = bedelOde(s, sg.ag, siegeDugumler(sg), kind); if (!bd) return null; const d = bd.dugum;
  sg.fx.push({ k: "cekis", yol: bd.yol, yon: bd.yon });
  if (bd.tur === "canli" || bd.tur === "yanici") {
    if (bd.etki === "don" || bd.etki === "kurur") { if (bd.tur === "canli") { (sg.donmus ??= []).push(d.id); if (bd.etki === "kurur") (sg.kurumus ??= []).push(d.id); } }
    else sg.zones.push({ x: d.x, y: d.y, r: 6, kind: "ates", t: 8, dps: Math.max(2, Math.round(dmg * 0.12)) });
  } else if (bd.tur === "dusman") {
    const f = sg.foes.find(x => "f" + x.id === d.id);
    if (f) { if (bd.etki === "tutus") { damage(sg, f, dmg * DUSMAN_YANMA, "buyu"); ignite(f, Math.max(2, Math.round(dmg * 0.15))); } else f.slowT = Math.max(f.slowT, DUSMAN_DONMA * 1.5); }
  }
  sg.fx.push({ k: "bag", x: d.x, y: d.y, etki: bd.tur === "buyuk" || (bd.tur === "yanici" && bd.etki === "don") ? "yut" : bd.etki, metin: bd.metin });
  return bd;
}
