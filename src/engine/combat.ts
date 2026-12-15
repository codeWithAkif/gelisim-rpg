// Altıgen haritada sıra tabanlı taktik savaş.
// Zemin, hava, ışık ve rüzgâr hem hareketi hem isabeti hem görüşü/koku almayı etkiler.
// Kritik vuruş: silah ustalığı + alışkınlık + türe özel anatomi + gözlem + pozisyon + pusu.
// Savaştan önce hazırlık: zaman seçimi, başlangıç noktası, keşif, rüzgârı okuma, tuzak, meşale.
// Her eylem b.events'e olay yazar; arayüz bunları sırayla canlandırır.
import { zorluk, yenilgiCan } from "./zorluk";
import { _t, basHarf } from "../i18n";
import { zorlukOlcek, gucCarpan, suruIsabet, KANAMA, ARKADAN, kanamaPayi, zirhliIsirik } from "./curve";
import { yaraCarpan } from "./yol";
import { yeniAg, type BagAg } from "./bag";
import { GOREV, IRBIS, KOYLU_ORAN, KOYLU_SAYI, YUKSEL } from "./onuncu";
import { borcKurtVar } from "./borc";
import { kadimOf, kadimDusuk, kadimEtki, TAKVIYE, KADIM_GECIKME_TUR, type KadimEvre } from "./kadim-yardim";
import type { Config } from "./config";
import { type GameState, hourOf, log, DAY_MINUTES } from "./state";
import { derived, effectiveAttr, maxMana, type Context } from "./derived";
import { Rng } from "./rng";
import { haritaOf, seferlik } from "./harita-uret";
import { applyGain, realUse, summarize, type GainReport } from "./progression";
import { attackTimingMods, dodgeMods, seriKesin, seriSayac } from "./timing";
import { weaponSet, totalArmor, totalDodge, wornIds, hasBow } from "./gear";
import { trapEffect, trapsOwned } from "./engineering";
import { petMul } from "./pet";
import { hazirlikVar, hazirliklar } from "./hazirlik";
import { partyHeroes, heroOf, heroDef, heroStats } from "./estate";
import "../content/estate";
import { ENEMIES, GAME_ITEMS, MAP_CHARS, TERRAIN, CONFIG_WEAPON_DAMAGE, CONFIG_ARMOR, WOLF_WORDS, type Terrain, type WeakPoint, type FoeWords } from "../content/world";
import { aciktir, yor } from "./yemek";

export type Weather = "acik" | "yagmur" | "sis";
export type XY = [number, number];
export interface Unit {
  uid: string; side: "player" | "enemy" | "ally"; def?: string; name: string;
  x: number; y: number; hp: number; maxHp: number;
  moveLeft: number; acted: boolean; slowed: number; fled?: boolean;
  wet?: number; blind?: number; scared?: boolean; donus?: number; dondu?: boolean; kanama?: number; sindi?: boolean; rooted?: number; stunned?: number; // rooted: sarmaşıkla yere bağlı; stunned: sersem, turunu kaçırır
  alert?: boolean;      // düşman: seni fark etti mi
  grup?: "a" | "b";     // ahdin son savaşında kenardan gelen takım
  defending?: boolean;  // oyuncu: savunmada
}
export type BattleEvent =
  | { k: "move"; uid: string; path: XY[] }
  | { k: "donus"; uid: string }
  | { k: "attack"; uid: string; target: string; hit: boolean; crit: boolean; dmg: number; power?: boolean; ambush?: boolean }
  | { k: "cast"; spell: string; from: XY; to: XY; fizzle: boolean; hits: { uid: string; dmg: number }[] }
  | { k: "ignite"; at: XY }
  | { k: "halka"; at: XY; hexes: XY[] }   // ateş halkası (ateş duvarı Sv5): bir halka birden tutuşur, sonraki bir dışında
  | { k: "bag"; at: XY; etki: "don" | "tutus" | "kurur" | "yut" }
  | { k: "cekis"; yol: XY[]; yon: "ice" | "disari" }   // bağlı büyünün gücü zincirden akar (ui/bag-ciz.ts cekisCiz)
  | { k: "burn"; uid: string; dmg: number; kan?: boolean }
  | { k: "flee"; uid: string }
  | { k: "down"; uid: string }
  | { k: "push"; uid: string; from: XY; to: XY; ok: boolean; into?: string }
  | { k: "trap"; uid: string; dmg: number }
  | { k: "alert"; uid: string }
  | { k: "throw"; from: XY; to: XY; lit: boolean }
  | { k: "defend" }
  | { k: "kadim"; spell: string; at: XY[]; hits: { uid: string; dmg: number }[]; etiket: string; kisa: string }
  | { k: "gelis"; uids: string[]; at: XY[]; kisa: string }   // son savaşta haritanın kenarından takviye geldi   // ahdin karşı tarafı yetişti (engine/kadim-yardim.ts)
  | { k: "shoot"; from: XY; to: XY; target: string; hit: boolean; crit: boolean; dmg: number };

export interface Battle {
  alanC?: number;                                  // büyü alanı çarpanı (eski kayıt; artık hep 1)
  ag?: BagAg;                                      // çevre büyüsünün ısı bağları (engine/bag.ts)
  frost?: Record<string, number>;                  // "x,y" → ısısı çekilip donmuş canlı (ağaç, ot); bağlanamaz
  w: number; h: number; tiles: Terrain[][];
  /** Düşman turundan önce oynanan kaçınma komutunun sonucu (0–1); tur sonunda silinir. */
  dodgeQ?: number;
  /** seri koruması: iyi oynanıp zar yüzünden boşa giden vuruş / kaçış sayısı (timing.ts seriKesin) */
  seriVur?: number; seriKac?: number;
  /** Fark edilmeden yanına vardın: ilk vuruşun iki kat hasar. */
  firstStrike?: boolean;
  weather: Weather; night: boolean;
  wind: { dir: number; strength: number };   // dir: rüzgârın estiği yön (0 = doğu, saat yönünde 60°)
  units: Unit[]; turn: number;
  phase: "player" | "enemy" | "won" | "lost" | "fled";
  seed: number; log: string[]; events: BattleEvent[];
  stats: { attacks: number; hits: number; crits: number; observed: number; dmgTaken: number; moves: number; casts: number; castMastery: Record<string, number>; ambushes: number; pushes: number; shots?: number; petHits?: number };
  fire: Record<string, number>;   // "x,y" → kalan yanma turu
  walls: Record<string, number>;  // "x,y" → kalan buz duvarı turu
  traps: Record<string, number>;  // "x,y" → kurulu tuzak
  trapInfo?: Record<string, { dmg: number; slow: number; fire: boolean }>; // tuzağın türüne göre etkisi
  torch: { has: boolean; thrown: boolean };
  flock: XY;
  questId?: string;
  yuksek?: number;   // 10. Ahd: toprak yavrusunun kaya sütunu; kalan tur (yakın dövüşçü ulaşamaz, menzil ve isabet artar)
  koylu?: boolean;
  kadim?: boolean;   // ahdin son savaşında karşı taraf yetişti
  kadimEvre?: KadimEvre; kadimTur?: number;   // son savaşın akışı (engine/kadim-yardim.ts): takviye ne zaman geldi   // 10. Ahd: Ardıçtepe köylüleri savaşa katıldı
}

/* ---------- altıgen geometri (odd-r ofset) ---------- */
const N_EVEN = [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
const N_ODD = [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];
export const key = (x: number, y: number) => x + "," + y;
export function inside(b: { w: number; h: number }, x: number, y: number) { return x >= 0 && y >= 0 && x < b.w && y < b.h; }
export function neighbors(b: { w: number; h: number }, x: number, y: number): XY[] {
  return (y % 2 ? N_ODD : N_EVEN).map(([dx, dy]) => [x + dx, y + dy] as XY).filter(([a, c]) => inside(b, a, c));
}
function toCube(x: number, y: number) { const q = x - (y - (y & 1)) / 2; return { q, r: y, s: -q - y }; }
function fromCube(q: number, r: number): XY { return [q + (r - (r & 1)) / 2, r]; }
export function dist(x1: number, y1: number, x2: number, y2: number): number {
  const a = toCube(x1, y1), c = toCube(x2, y2);
  return Math.max(Math.abs(a.q - c.q), Math.abs(a.r - c.r), Math.abs(a.s - c.s));
}
/** a'dan b'ye bakışın tersine, b'nin arkasındaki altıgen (itme yönü). */
export function behind(ax: number, ay: number, bx: number, by: number): XY {
  const a = toCube(ax, ay), c = toCube(bx, by);
  return fromCube(c.q + (c.q - a.q), c.r + (c.r - a.r));
}
/** Ekran düzlemindeki merkez (birim altıgen); yön ve rüzgâr hesabı için. */
export function planar(x: number, y: number) { return { px: x + (y & 1 ? 0.5 : 0), py: y * 0.866 }; }
export const WIND_NAMES = [_t("doğuya"), _t("güneydoğuya"), _t("güneybatıya"), _t("batıya"), _t("kuzeybatıya"), _t("kuzeydoğuya")];
function windVec(dir: number) { const a = dir * Math.PI / 3; return { x: Math.cos(a), y: Math.sin(a) }; }

/* ---------- senaryo & hazırlık ---------- */
export interface Scenario { mapId: string; enemies: string[]; weatherNow: Weather; weatherEvening: Weather; wind: { dir: number; strength: number }; seed: number }
export interface Plan { timing: "simdi" | "aksam"; start: number; scout: boolean; readWind: boolean; traps: XY[]; trapTypes?: string[]; helpers?: string[]; torch: boolean; paid?: ("scout" | "readWind")[]; ambushed?: boolean; surprise?: boolean }
export const DEFAULT_PLAN: Plan = { timing: "simdi", start: 0, scout: false, readWind: false, traps: [], torch: false };

/** Savaş metinlerinde düşman nasıl anılır (kurtlar, haydutlar, muhafızlar…). */
export function foeWords(ids: string[]): FoeWords { const d = ENEMIES[ids.find(i => !ENEMIES[i]?.scale) ?? ids[0]]; return d?.words ?? WOLF_WORDS; }
export const cap = (x: string) => basHarf(x);
const battleWords = (b: Battle) => foeWords(b.units.filter(u => u.side === "enemy").map(u => u.def!));
function rollWeather(rng: Rng): Weather { const r = rng.next(); return r < 0.25 ? "yagmur" : r < 0.4 ? "sis" : "acik"; }
/** Aynı gün aynı iş için aynı koşullar: tekrar açınca hava değişmez. */
export function makeScenario(s: GameState, mapId: string, enemies: string[], questId = ""): Scenario {
  /* denge borcu: kademe 2 ve üstünde kurt sürüsüne bir kurt daha gelir (borç çeken yere kurt çekilir) */
  if (borcKurtVar(s) && enemies.includes("kurt") && enemies.length < 8) enemies = [...enemies, "kurt"];
  let h = s.seed ^ (s.day * 2654435761); for (const c of questId) h = (h * 31 + c.charCodeAt(0)) | 0;
  const rng = new Rng(h);
  const weatherNow = rollWeather(rng);
  const weatherEvening = rng.chance(55) ? weatherNow : rollWeather(rng);
  const wind = { dir: rng.int(0, 5), strength: rng.int(0, 2) };
  // harita her sefer biraz başka (üretilen ya da elle çizilmişin bu seferlik hâli); aynı gün aynı iş aynı haritada
  return { mapId: seferlik(mapId, rng.seed), enemies, weatherNow, weatherEvening, wind, seed: rng.seed };
}

export interface PrepOption { id: "scout" | "readWind" | "trap" | "torch"; name: string; minutes: number; energy: number; money: number; ok: boolean; reason?: string; desc: string }
export function prepOptions(cfg: Config, s: GameState): PrepOption[] {
  const lv = (a: string) => s.attrs[a]?.level ?? 0;
  return [
    { id: "scout", name: _t("Araziyi keşfet"), minutes: hazirlikVar(s, "iz") ? 0 : 30, energy: hazirlikVar(s, "iz") ? 0 : 4, money: 0, ok: true, desc: _t("Düşmanın nerede durduğunu ve kaç kişi olduğunu görürsün.") + (hazirlikVar(s, "iz") ? _t(" İz okumayı biliyorsun: zaman almaz.") : "") },
    { id: "readWind", name: _t("Rüzgârı oku"), minutes: s.pet?.id === "sahin" && (s.pet.bond ?? 0) >= 30 ? 0 : 10, energy: 0, money: 0, ok: lv("koku") >= 8 || lv("analiz") >= 12 || (s.pet?.id === "sahin" && (s.pet.bond ?? 0) >= 30), reason: _t("Koku 8 ya da gözlem 12 gerekir"), desc: _t("Rüzgârın yönünü bilirsen kokunu ve sesini saklayabilirsin.") },
    { id: "trap", name: _t("Tuzak kur"), minutes: 30, energy: 6, money: 0, ok: trapsOwned(s).length > 0, reason: _t("Atölyede tuzak yapmadın (Çanta → El işi)"), desc: _t("Atölyende yaptığın tuzakları haritaya yerleştirirsin; savaştan sonra yine senindir.") },
    { id: "torch", name: _t("Meşale hazırla"), minutes: 10, energy: 0, money: torchMoney(s), ok: s.money >= torchMoney(s), reason: _t("2 bakır gerekir"), desc: _t("Gece görüşün artar; bir kez fırlatıp otu tutuşturabilirsin.") + (hazirlikVar(s, "kor") ? _t(" Fadime'nin közüyle: bedava.") : "") },
  ];
}
const paid = (p: Plan, k: "scout" | "readWind") => p.paid?.includes(k) ?? false;
/** Meşale bakırla alınır; Fadime'nin közü varsa bedava (hazirlik.ts). Keşif iz okumayı bilene zaman almaz. */
const torchMoney = (s: GameState) => hazirlikVar(s, "kor") ? 0 : 2;
const scoutFree = (s: GameState) => hazirlikVar(s, "iz");
/** Keşif ve rüzgârı okumayı hemen yapar (bilgi bedava görülmesin diye zaman/enerji o an harcanır). */
export function doPrep(cfg: Config, s: GameState, questId: string, what: "scout" | "readWind") {
  s.prep ??= {};
  const today = s.prep[questId]?.day === s.day ? s.prep[questId] : { day: s.day };
  if (today[what]) return;
  today[what] = true; s.prep[questId] = today;
  if (what === "scout") { if (s.pet?.id !== "sahin" && !scoutFree(s)) { s.minute = Math.min(DAY_MINUTES, s.minute + 30); yor(s, 4); } applyGain(cfg, s, "analiz", 0.3, {}); applyGain(cfg, s, "mekansal", 0.2, {}); }
  else { if (!(s.pet?.id === "sahin" && (s.pet.bond ?? 0) >= 30)) s.minute = Math.min(DAY_MINUTES, s.minute + 10); applyGain(cfg, s, "koku", 0.2, {}); }
}
export function prepDone(s: GameState, questId: string): { scout: boolean; readWind: boolean } {
  const p = s.prep?.[questId]; return p && p.day === s.day ? { scout: !!p.scout, readWind: !!p.readWind } : { scout: false, readWind: false };
}
export function planCost(s: GameState, p: Plan): { minutes: number; energy: number; money: number } {
  const wait = p.timing === "aksam" ? Math.max(0, (20 - 6) * 60 - s.minute) : 0;
  return {
    minutes: wait + (p.scout && !paid(p, "scout") && !scoutFree(s) ? 30 : 0) + (p.readWind && !paid(p, "readWind") && !(s.pet?.id === "sahin" && (s.pet.bond ?? 0) >= 30) ? 10 : 0) + p.traps.length * 30 + (p.torch ? 10 : 0),
    energy: (p.scout && !paid(p, "scout") && !scoutFree(s) ? 4 : 0) + p.traps.length * 6,
    money: p.torch ? torchMoney(s) : 0,
  };
}

export interface Advice { good: boolean; text: string }
/** Planın getirdiği avantaj ve dezavantajlar: oyuncu kararını görerek versin. */
export function assessPlan(cfg: Config, s: GameState, sc: Scenario, p: Plan): Advice[] {
  const m = haritaOf(sc.mapId); const st = m.starts[p.start]; const out: Advice[] = [];
  const tiles = m.rows.map(r => [...r].map(c => MAP_CHARS[c] ?? "cayir"));
  const night = p.timing === "aksam" || hourOf(s) >= 20;
  const weather = p.timing === "aksam" ? sc.weatherEvening : sc.weatherNow;
  const knowsFire = s.knownElements.includes("el_ates");
  const t = tiles[st.at[1]][st.at[0]];
  const W = foeWords(sc.enemies), P = cap(W.pl);
  for (const h of hazirliklar(s)) if (h.id !== "merhem") out.push({ good: true, text: `${h.ad} (${h.kimden}): ${h.etki}` });
  if (t === "tepe") out.push({ good: true, text: _t("Yüksek zemin: aşağıdakilere vuruşun +8 isabetli.") });
  const dereArka = st.name === _t("Dere kenarı");   // adı çevrilse de aynı kalsın
  if (dereArka) out.push({ good: true, text: _t`Dere arkanda: ${W.pl} seni kuşatamaz.` });
  if (t === "cayir" && !dereArka) out.push({ good: false, text: _t`Açık arazi: ${W.pl} iki yandan sarıp arkandan dalar (+${ARKADAN.isabet} isabet). Ağaca, kayaya ya da dereye yaslan.` });
  if (weather === "yagmur") out.push({ good: false, text: knowsFire ? _t("Yağmur: ateş %40 zayıf, ot tutuşmaz; ateş kimseyi korkutmaz.") : _t("Yağmur: zemin kaygan, ses örtülü.") });
  if (weather === "yagmur") out.push({ good: true, text: _t`Yağmur kokunu ve sesini bastırır: ${W.pl} seni daha geç fark eder.` });
  if (weather === "sis") out.push({ good: false, text: _t("Sis: görüşün kısa; düşmanı geç görürsün.") });
  if (night) out.push(p.torch ? { good: true, text: _t("Gece ama meşalen var: görüşün +2 altıgen.") } : { good: false, text: _t`Gece: ${W.pl} ${W.hunt}; görüşün çok kısa.` });
  else out.push({ good: true, text: _t`Gündüz: ${W.pl} ${W.rest}; seni hemen fark etmezler.` });
  if (p.readWind) {
    const w = windVec(sc.wind.dir); const a = planar(st.at[0], st.at[1]);
    const toDen = m.enemies.map(([x, y]) => { const b = planar(x, y); return { x: b.px - a.px, y: b.py - a.py }; })
      .reduce((acc, v) => ({ x: acc.x + v.x, y: acc.y + v.y }), { x: 0, y: 0 });
    const L = Math.hypot(toDen.x, toDen.y) || 1; const dot = (toDen.x * w.x + toDen.y * w.y) / L;
    if (sc.wind.strength === 0) out.push({ good: true, text: _t("Rüzgâr yok denecek kadar hafif: koku pek taşınmaz.") });
    else if (dot > 0.4) out.push({ good: false, text: _t`Rüzgâr ${WIND_NAMES[sc.wind.dir]} esiyor: kokun doğrudan ${W.den} gider, seni uzaktan alırlar.` });
    else if (dot < -0.4) out.push({ good: true, text: _t`Rüzgâr ${WIND_NAMES[sc.wind.dir]} esiyor: kokun arkana gider. Pusu kurabilirsin.` });
    else out.push({ good: true, text: _t`Rüzgâr ${WIND_NAMES[sc.wind.dir]} esiyor: yandan; kokun ${W.den} az ulaşır.` });
  } else out.push({ good: false, text: _t("Rüzgârı bilmiyorsun: kokun seni ele verebilir.") });
  if (!p.scout) out.push({ good: false, text: _t`Keşif yapmadın: ${W.pl} nerede, bilmiyorsun.` });
  if (p.traps.length) out.push({ good: true, text: _t`${p.traps.length} tuzak kurulu: basan ${W.one} yaralanır ve topallar.` });
  if (knowsFire && weather !== "yagmur") {
    const grass = tiles.flat().filter(x => x === "uzun_ot").length;
    if (grass > 6) out.push({ good: true, text: _t`Kuru ot bol: bir Ateş topu yangını ${W.pl} ile arana yayar; kimse ateşe girmez.` });
  }
  if (s.energy < 30) out.push({ good: false, text: _t("Yorgunsun: isabetin ve hareketin düşük.") });
  const cost = planCost(s, p);
  if (s.energy - cost.energy < 20) out.push({ good: false, text: _t("Hazırlık seni yoracak; savaşa yorgun girersin.") });
  return out;
}

/* ---------- kurulum ---------- */
export function player(b: Battle) { return b.units.find(u => u.side === "player")!; }
export function allies(b: Battle) { return b.units.filter(u => u.side === "ally" && u.hp > 0 && !u.fled); }
export function enemies(b: Battle) { return b.units.filter(u => u.side === "enemy" && u.hp > 0 && !u.fled); }
export function unitAt(b: Battle, x: number, y: number) { return b.units.find(u => u.hp > 0 && !u.fled && u.x === x && u.y === y); }
export function unitById(b: Battle, uid: string) { return b.units.find(u => u.uid === uid); }

/** Savaşa girmeden uyarı: can bu oranın altındaysa yol seçme ekranı "önce dinlen" der (yaralı giren büyük ihtimalle yenilir; Güz ve Kış'ta yenilgi canı 1'e indirir). */
export const CAN_UYARI = 0.5;
export const canDusuk = (cfg: Config, s: GameState) => s.hp < maxHp(cfg, s) * CAN_UYARI;
export function maxHp(cfg: Config, s: GameState): number {
  return Math.round((28 + effectiveAttr(cfg, s, "kardiyo") * 0.3 + effectiveAttr(cfg, s, "core") * 0.2 + effectiveAttr(cfg, s, "agri") * 0.15) * gucCarpan(cfg, s) * yaraCarpan(s));   // yolda yenilince yara (engine/yol.ts): dört sahne aynı
}

/** Planı uygular (zaman, yorgunluk, para) ve savaşı kurar. */
/**
 * Düşmanların çıktığı yerler: her gün/her seferde başka. Haritanın in yerlerinden biri ya da
 * giriş noktalarından uzak rastgele bir altıgen merkez alınır; sürü onun çevresine dağılır.
 * Giriş noktasından bağımsızdır (keşifte görülen yer savaşta da aynıdır).
 */
export function enemySpots(mapId: string, count: number, seed: number): XY[] {
  const m = haritaOf(mapId); const rng = new Rng(seed ^ 0x5bd1e995);
  const tiles = m.rows.map(r => [...r].map(c => MAP_CHARS[c] ?? "cayir"));
  const cand: XY[] = [];
  tiles.forEach((row, y) => row.forEach((t, x) => {
    if (TERRAIN[t].blocks) return;
    if (m.starts.every(st => dist(x, y, st.at[0], st.at[1]) >= 4)) cand.push([x, y]);
  }));
  if (cand.length < count) return Array.from({ length: count }, (_, i) => m.enemies[i % m.enemies.length]);
  const center: XY = m.enemies.length && rng.chance(35) ? rng.pick(m.enemies) : rng.pick(cand);
  const scored = cand.map(c => ({ c, d: dist(c[0], c[1], center[0], center[1]) + rng.next() * 1.6 })).sort((a, b) => a.d - b.d);
  return scored.slice(0, count).map(v => v.c);
}

export function createBattle(cfg: Config, s: GameState, mapId: string, enemyIds: string[], seed: number, questId?: string, plan: Plan = DEFAULT_PLAN, sc?: Scenario): Battle {
  const m = haritaOf(mapId); const rng = new Rng(seed);
  sc ??= { mapId, enemies: enemyIds, weatherNow: rollWeather(rng), weatherEvening: "acik", wind: { dir: rng.int(0, 5), strength: rng.int(0, 2) }, seed };
  const cost = planCost(s, plan);
  s.minute = Math.min(DAY_MINUTES - 20, s.minute + cost.minutes);
  yor(s, cost.energy); s.money -= cost.money;
  if (plan.scout && !paid(plan, "scout")) { applyGain(cfg, s, "analiz", 0.3, {}); applyGain(cfg, s, "mekansal", 0.2, {}); }
  if (plan.readWind && !paid(plan, "readWind")) applyGain(cfg, s, "koku", 0.2, {});
  if (plan.traps.length) applyGain(cfg, s, "el_becerisi", 0.3 * plan.traps.length, {});
  const tiles = m.rows.map(r => [...r].map(c => MAP_CHARS[c] ?? "cayir"));
  const zk = zorlukOlcek(s) * zorluk(s).can;
  const weather = plan.timing === "aksam" ? sc.weatherEvening : sc.weatherNow;
  const night = plan.timing === "aksam" || hourOf(s) >= 20 || hourOf(s) < 6;
  const hpMax = maxHp(cfg, s);
  if (!s.hp || s.hp > hpMax) s.hp = hpMax;
  if (s.mana < 0) s.mana = maxMana(cfg, s);
  const st = m.starts[plan.start] ?? m.starts[0];
  const units: Unit[] = [{ uid: "p", side: "player", name: _t("Sen"), x: st.at[0], y: st.at[1], hp: s.hp, maxHp: hpMax, moveLeft: 0, acted: false, slowed: 0 }];
  const spots = enemySpots(mapId, enemyIds.length, sc.seed);
  enemyIds.forEach((id, i) => {
    const d = ENEMIES[id]; const [x, y] = spots[i];
    units.push({ uid: "e" + i, side: "enemy", def: id, name: d.scale ? d.name : `${d.name} ${i + 1}`, x, y, hp: Math.round(d.hp * zk), maxHp: Math.round(d.hp * zk), moveLeft: 0, acted: false, slowed: 0, alert: (night || !!plan.ambushed) && !plan.surprise });
  });
  // gizlice yaklaştın: uyuyan kurtlardan birinin dibindesin; ilk vuruş iki kat
  if (plan.surprise) {
    const pu = units[0]; const box = { w: m.rows[0].length, h: m.rows.length };
    const free = (x: number, y: number) => inside(box, x, y) && !TERRAIN[MAP_CHARS[m.rows[y][x]] ?? "cayir"].blocks && !units.some(u => u.x === x && u.y === y);
    const prey = units.filter(u => u.side === "enemy").sort((a, c) => dist(a.x, a.y, st.at[0], st.at[1]) - dist(c.x, c.y, st.at[0], st.at[1]));
    for (const e of prey) {
      const spot = neighbors(box, e.x, e.y).filter(([x, y]) => free(x, y)).sort((a, c) => dist(a[0], a[1], st.at[0], st.at[1]) - dist(c[0], c[1], st.at[0], st.at[1]))[0];
      if (spot) { pu.x = spot[0]; pu.y = spot[1]; break; }
    }
  }
  const at: XY = [units[0].x, units[0].y];
  if (s.pet) {
    const d = ENEMIES[s.pet.id]; const free = [[at[0] - 1, at[1]], [at[0] + 1, at[1]], [at[0], at[1] - 1], [at[0], at[1] + 1]]
      .find(([x, y]) => inside({ w: m.rows[0].length, h: m.rows.length }, x, y) && m.rows[y][x] !== "=" && !units.some(u => u.x === x && u.y === y));
    if (d && free) { const hp = petHp(s); units.push({ uid: "pet", side: "ally", def: s.pet.id, name: s.pet.name, x: free[0], y: free[1], hp, maxHp: hp, moveLeft: 0, acted: false, slowed: 0 }); }
  }
  // adamlar: yanında gezenler ve çağrılanlar
  const hids = [...new Set([...partyHeroes(s).map(h => h.id), ...(plan.helpers ?? [])])].slice(0, 4);
  for (const hid of hids) {
    const h = heroOf(s, hid), hd = heroDef(hid); if (!h || !hd) continue;
    const spot = [...neighbors({ w: m.rows[0].length, h: m.rows.length }, at[0], at[1]), ...[[at[0] - 2, at[1]], [at[0] + 2, at[1]]] as XY[]]
      .find(([x, y]) => inside({ w: m.rows[0].length, h: m.rows.length }, x, y) && !TERRAIN[MAP_CHARS[m.rows[y][x]] ?? "cayir"].blocks && !units.some(u => u.x === x && u.y === y));
    if (spot) { const hp = Math.min(heroStats(h).maxHp, Math.max(8, h.hp)); units.push({ uid: "h:" + hid, side: "ally", def: "h_" + hd.role, name: hd.name, x: spot[0], y: spot[1], hp, maxHp: heroStats(h).maxHp, moveLeft: 0, acted: false, slowed: 0 }); }
  }
  const traps: Record<string, number> = {}; const trapInfo: NonNullable<Battle["trapInfo"]> = {};
  plan.traps.forEach(([x, y], i) => { traps[key(x, y)] = 1; trapInfo[key(x, y)] = trapEffect(s, plan.trapTypes?.[i] ?? "ilmik_tuzagi"); });
  const b: Battle = {
    alanC: 1, ag: yeniAg(), frost: {}, w: tiles[0].length, h: tiles.length, tiles, weather, night, wind: sc.wind, units, turn: 1, phase: "player",
    seed: rng.seed, log: [], events: [],
    stats: { attacks: 0, hits: 0, crits: 0, observed: 0, dmgTaken: 0, moves: 0, casts: 0, castMastery: {}, ambushes: 0, pushes: 0 }, questId,
    fire: {}, walls: {}, traps, trapInfo, torch: { has: plan.torch, thrown: false }, flock: m.flock, firstStrike: !!plan.surprise,
  };
  if (questId === GOREV.avci) koyluEkle(b, KOYLU_SAYI);   // avcılara karşı köy baştan yanında
  startPlayerTurn(cfg, s, b);
  const W = foeWords(enemyIds);
  const opening = plan.surprise ? _t`Sürünerek yanına kadar geldin; ${W.pl} seni fark etmedi. İlk vuruşun iki kat.` : plan.ambushed ? _t`${cap(W.one)} yolunu kesti; gözünü senden ayırmıyor.` : night ? _t`Gece; ${W.pl} ${W.hunt}.` : _t`Gündüz; ${W.pl} ${W.rest}, seni fark etmediler.`;
  b.log.unshift(`${opening} ${weather === "yagmur" ? _t("Yağmur yağıyor.") : weather === "sis" ? _t("Sis var.") : _t("Hava açık.")}`);
  return b;
}

/* ---------- bağlam & değerler ---------- */
export function weatherEnv(b: Battle): string[] {
  const e: string[] = [];
  if (b.weather === "yagmur") e.push("yagmur");
  if (b.weather === "sis") e.push("sis");
  if (b.night) e.push("gece");
  return e;
}
export function ctxAt(cfg: Config, s: GameState, b: Battle, u: Unit, species?: "hayvan" | "insan"): Context {
  const t = TERRAIN[b.tiles[u.y][u.x]];
  const envIds = [...weatherEnv(b)]; if (t.env) envIds.push(t.env);
  const equipped = wornIds(s).filter(x => cfg.item.has(x));
  return { envIds, targetSpecies: species, equipped };
}
export function moveRange(cfg: Config, s: GameState, b: Battle, u: Unit): number {
  if (u.side === "enemy") return Math.max(1, ENEMIES[u.def!].move - (u.slowed > 0 ? 2 : 0));
  const bacak = effectiveAttr(cfg, s, "bacak", ctxAt(cfg, s, b, u));
  return 3 + Math.floor(bacak / 30) - (s.energy < 20 ? 1 : 0);
}
export function sightRange(cfg: Config, s: GameState, b: Battle): number {
  const p = player(b);
  const g = effectiveAttr(cfg, s, "gorus", ctxAt(cfg, s, b, p));
  if (!b.night && b.weather !== "sis") return 99;
  return Math.max(1, 1 + Math.floor(g / 6) + (b.night && b.torch.has && !b.torch.thrown ? 2 : 0));
}
export function visible(cfg: Config, s: GameState, b: Battle, u: Unit): boolean {
  const p = player(b); return u.side === "player" || dist(p.x, p.y, u.x, u.y) <= sightRange(cfg, s, b);
}

/** Elindekiler (gear.ts): tek, çift ya da iki elli silah. */
function weaponDamage(cfg: Config, s: GameState) { return weaponSet(cfg, s); }
function playerArmor(s: GameState): number { return totalArmor(s); }
export function knownWeakPoints(cfg: Config, s: GameState, enemyDef: string): WeakPoint[] {
  const seen = s.journal?.[ENEMIES[enemyDef]?.anatomyOf ?? enemyDef] ?? [];
  return ENEMIES[enemyDef].weakPoints.filter(w => seen.includes(w.id));
}
/** Gözlemle açılabilecek zayıf noktalar (yeterli bilgi var mı). */
export function discoverable(cfg: Config, s: GameState, enemyDef: string): WeakPoint[] {
  return ENEMIES[enemyDef].weakPoints.filter(w => Object.entries(w.need).every(([a, v]) => (s.attrs[a]?.level ?? 0) >= v));
}

export type Stance = "normal" | "guclu";
export interface AttackPreview { hit: number; crit: number; dmg: [number, number]; critParts: { name: string; amount: number }[]; ambush: boolean }
export function previewAttack(cfg: Config, s: GameState, b: Battle, target: Unit, aim?: string, stance: Stance = "normal"): AttackPreview {
  const p = player(b), d = ENEMIES[target.def!];
  const ctx = ctxAt(cfg, s, b, p, d.species);
  const w = weaponDamage(cfg, s);
  const fam = s.familiarity[s.equipped.weapon ?? ""] ?? 0;
  const high = b.tiles[p.y][p.x] === "tepe" && b.tiles[target.y][target.x] !== "tepe";
  const ambush = !target.alert;
  let hit = 58 + effectiveAttr(cfg, s, "kilic", ctx) * 0.6 + effectiveAttr(cfg, s, "refleks", ctx) * 0.2 + fam * 0.1 - d.evasion
    + (high ? 8 : 0) - (s.energy < 25 ? 10 : 0) - (TERRAIN[b.tiles[p.y][p.x]].env === "camur" ? 8 : 0) + (ambush ? 15 : 0) - (stance === "guclu" ? 15 : 0) + w.acc;
  const kr = derived(cfg, s, "kritik", ctx);
  let crit = kr.value + w.crit + fam * 0.05;
  const parts = [...kr.terms, { name: "Silah", amount: w.crit }, { name: _t("Alışkınlık"), amount: fam * 0.05 }];
  if (kr.envPct) parts.push({ name: _t("Ortam"), amount: kr.value - kr.value / (1 + kr.envPct / 100) });
  if (ambush) { crit += 25; parts.push({ name: _t("Pusu"), amount: 25 }); }
  const wp = aim ? d.weakPoints.find(x => x.id === aim) : undefined;
  if (wp) { hit -= 12; crit += wp.critBonus; parts.push({ name: wp.name, amount: wp.critBonus }); }
  hit = Math.max(5, Math.min(95, hit));
  crit = Math.max(0, Math.min(80, crit));
  const base = (w.dmg + effectiveAttr(cfg, s, "ust_govde", ctx) * 0.08) * (stance === "guclu" ? 1.5 : 1);
  const k = ambush && b.firstStrike ? 2 : 1;
  return { hit, crit, dmg: [Math.max(1, Math.round(base * 0.8 - d.armor)) * k, Math.max(1, Math.round(base * 1.2 - d.armor)) * k], critParts: parts.filter(x => Math.abs(x.amount) >= 0.05), ambush };
}

/* ---------- hareket ---------- */
function search(b: Battle, u: Unit, budget: number) {
  const best = new Map<string, number>(); const prev = new Map<string, string>();
  const q: [number, number, number][] = [[u.x, u.y, budget]]; best.set(key(u.x, u.y), budget);
  while (q.length) {
    q.sort((a, c) => c[2] - a[2]); const [x, y, left] = q.shift()!;
    for (const [nx, ny] of neighbors(b, x, y)) {
      const t = TERRAIN[b.tiles[ny][nx]]; if (t.blocks) continue;
      const k = key(nx, ny);
      if (b.walls[k]) continue;
      if (u.side === "enemy" && b.fire[k]) continue; // hayvanlar ateşe girmez
      const occ = unitAt(b, nx, ny); if (occ && occ !== u) continue;
      const rem = left - t.cost; if (rem < 0) continue;
      if ((best.get(k) ?? -1) < rem) { best.set(k, rem); prev.set(k, key(x, y)); q.push([nx, ny, rem]); }
    }
  }
  best.delete(key(u.x, u.y));
  return { best, prev };
}
/** Ulaşılabilir altıgenler → kalan hareket. */
export function reachable(b: Battle, u: Unit, budget: number): Map<string, number> { return search(b, u, budget).best; }
function pathTo(b: Battle, u: Unit, budget: number, x: number, y: number): XY[] {
  const { prev } = search(b, u, budget); const out: XY[] = []; let k: string | undefined = key(x, y);
  while (k && k !== key(u.x, u.y)) { out.unshift(k.split(",").map(Number) as XY); k = prev.get(k); }
  return out;
}

export function movePlayer(cfg: Config, s: GameState, b: Battle, x: number, y: number): boolean {
  if (b.phase !== "player") return false;
  const p = player(b); const left = reachable(b, p, p.moveLeft).get(key(x, y));
  if (left === undefined) return false;
  const path = pathTo(b, p, p.moveLeft, x, y);
  b.stats.moves += path.length;
  b.events.push({ k: "move", uid: p.uid, path: [[p.x, p.y], ...path] });
  p.x = x; p.y = y; p.moveLeft = left;
  const t = TERRAIN[b.tiles[y][x]];
  if (t.env === "camur") b.log.unshift(_t("Çamura saplandın; ayağın kayıyor."));
  if (t.env === "yuksek_zemin") b.log.unshift(_t("Yüksek zemindesin: vuruşların daha isabetli."));
  if (b.fire[key(x, y)]) b.log.unshift(_t("Alevlerin içine girdin!"));
  detect(b, false);
  return true;
}

/* ---------- algılama ---------- */
/** Kurtlar seni görür ya da kokunu alır mı. Rüzgâr kokuyu taşır, ot ve yağmur saklar. */
export function detectChance(b: Battle, e: Unit): { smell: number; sight: number } {
  const p = player(b);
  const d = dist(p.x, p.y, e.x, e.y);
  const a = planar(p.x, p.y), c = planar(e.x, e.y);
  const v = { x: c.px - a.px, y: c.py - a.py }; const L = Math.hypot(v.x, v.y) || 1;
  const w = windVec(b.wind.dir); const along = (v.x * w.x + v.y * w.y) / L;
  let smell = b.wind.strength === 0 ? 2 : along > 0.4 ? 4 + b.wind.strength * 2 : along > -0.4 ? 2 : 1;
  if (b.weather === "yagmur") smell -= 2;
  const cover = TERRAIN[b.tiles[p.y][p.x]].cover ?? 0;
  let sight = 4 - cover - (b.night ? 1 : 0) - (b.weather === "sis" ? 2 : 0);
  if (b.night) { smell += 1; sight += 1; } // gece avdalar
  return { smell: d <= Math.max(0, smell) ? 1 : 0, sight: d <= Math.max(1, sight) ? 1 : 0 };
}
export function detect(b: Battle, force: boolean) {
  const pack = enemies(b);
  const spotted = force || pack.some(e => { const c = detectChance(b, e); return c.smell || c.sight; });
  if (!spotted) return;
  let woke = false;
  for (const e of pack) if (!e.alert) { e.alert = true; woke = true; b.events.push({ k: "alert", uid: e.uid }); }
  if (woke) b.log.unshift(_t`${cap(battleWords(b).pl)} seni fark etti!`);
}

/* ---------- eylemler ---------- */
export interface AttackResult { hit: boolean; crit: boolean; dmg: number; text: string }
/** timing: zamanlama komutunun sonucu (0–1); verilmezse komut oynanmamış sayılır. */
export function playerAttack(cfg: Config, s: GameState, b: Battle, target: Unit, aim?: string, stance: Stance = "normal", timing?: number): AttackResult | null {
  const p = player(b);
  if (b.phase !== "player" || p.acted || dist(p.x, p.y, target.x, target.y) !== 1) return null;
  const rng = new Rng(b.seed); const pv = previewAttack(cfg, s, b, target, aim, stance); const d = ENEMIES[target.def!];
  const tm = attackTimingMods(timing);
  pv.hit = Math.max(5, Math.min(97, pv.hit + tm.hit)); pv.crit = Math.max(0, Math.min(90, pv.crit + tm.crit));
  b.stats.attacks++; p.acted = true; p.moveLeft = 0;
  yor(s, (stance === "guclu" ? 8 : 4));
  const w = s.equipped.weapon; if (w) s.familiarity[w] = Math.min(100, (s.familiarity[w] ?? 0) + 0.8);
  if (pv.ambush) b.stats.ambushes++;
  let res: AttackResult;
  // seri koruması: açığı iyi bulan vuruş üst üste iki kez zar yüzünden boşa gittiyse bu sefer kesin tutar
  const kesin = seriKesin(timing, b.seriVur);
  const tuttu = kesin || rng.chance(pv.hit);
  b.seriVur = seriSayac(timing, b.seriVur, tuttu);
  if (!tuttu) {
    res = { hit: false, crit: false, dmg: 0, text: _t`${target.name} sıyrıldı. (isabet %${pv.hit}, zar tutmadı)` };
  } else {
    b.stats.hits++;
    const crit = rng.chance(pv.crit);
    let dmg = rng.int(pv.dmg[0], pv.dmg[1]);
    const wp = aim ? d.weakPoints.find(x => x.id === aim) : undefined;
    if (crit) { dmg = Math.round(dmg * 1.8); b.stats.crits++; if (wp?.effect === "slow") target.slowed = 3; }
    // saldırı oyunu: iyi kesik hasarı artırır
    const plain = dmg; dmg = Math.max(1, Math.round(dmg * tm.dmg)); const extra = dmg - plain;
    target.hp = Math.max(0, target.hp - dmg);
    // kusursuz kesik (saldırı oyunu ≥ 0.95) kurdu sindirir, daha erken kaçar; burna ya da zayıf noktadan geçen kesik bir tur sersemletir
    const hayvan = d.species === "hayvan";
    if (hayvan && (timing ?? 0) >= 0.95) target.sindi = true;
    const sersem = hayvan && target.hp > 0 && (aim === "burun" || (timing ?? 0) > 1);
    const first = pv.ambush && b.firstStrike;
    if (sersem) target.stunned = Math.max(target.stunned ?? 0, 1);
    res = { hit: true, crit, dmg, text: `${kesin ? _t("Açığı yine buldun; bu kez kaçamadı. ") : ""}${first ? _t("Sinsi vuruş! Çift hasar. ") : pv.ambush ? _t("Pusu! ") : ""}${crit ? _t`Kritik! ${wp ? wp.name + " hedefine " : ""}${dmg} hasar.` : _t`${target.name} ${dmg} hasar aldı.`}${extra > 0 ? _t` (kesik +${extra})` : ""}${sersem ? _t(" Sersemledi.") : ""}` };
  }
  b.events.push({ k: "attack", uid: p.uid, target: target.uid, hit: res.hit, crit: res.crit, dmg: res.dmg, power: stance === "guclu", ambush: pv.ambush });
  b.firstStrike = false;
  if (res.hit) res.text += moraleCheck(b, target);
  b.seed = rng.seed; b.log.unshift(res.text);
  detect(b, true);
  checkEnd(b);
  return res;
}

/** İtme: güçle bitişik düşmanı bir altıgen geriye. Ateşe, çamura ya da dereye itmek taktiktir. */
export function pushChance(cfg: Config, s: GameState, b: Battle, target: Unit): number {
  const ctx = ctxAt(cfg, s, b, player(b));
  return Math.max(10, Math.min(90, 35 + (effectiveAttr(cfg, s, "ust_govde", ctx) + effectiveAttr(cfg, s, "core", ctx)) * 0.6 + (target.alert ? 0 : 15)));
}
export function pushTarget(b: Battle, target: Unit): { to: XY; into: string; blocked: boolean } {
  const p = player(b); const to = behind(p.x, p.y, target.x, target.y);
  if (!inside(b, to[0], to[1])) return { to, into: "kenar", blocked: true };
  if (unitAt(b, to[0], to[1]) || b.walls[key(to[0], to[1])]) return { to, into: "engel", blocked: true };
  const t = b.tiles[to[1]][to[0]];
  if (b.fire[key(to[0], to[1])]) return { to, into: "ateş", blocked: false };
  if (t === "su") return { to, into: "dere", blocked: false };
  if (t === "camur") return { to, into: "çamur", blocked: false };
  return { to, into: TERRAIN[t].name.toLowerCase(), blocked: false };
}
/** quality: sürükleme hareketinin kalitesi (0–1); verilmezse etkisiz. */
export function playerPush(cfg: Config, s: GameState, b: Battle, target: Unit, quality?: number): string | null {
  const p = player(b);
  if (b.phase !== "player" || p.acted || dist(p.x, p.y, target.x, target.y) !== 1) return null;
  const rng = new Rng(b.seed); const chance = Math.max(5, Math.min(95, pushChance(cfg, s, b, target) + (quality === undefined ? 0 : (quality - 0.5) * 30))); const pt = pushTarget(b, target);
  p.acted = true; p.moveLeft = 0; yor(s, 6); b.stats.pushes++;
  const from: XY = [target.x, target.y];
  let text: string;
  if (pt.blocked || !rng.chance(chance)) {
    target.slowed = Math.max(target.slowed, 1);
    text = pt.blocked ? _t`${target.name} sendeledi ama arkası dolu.` : _t`${target.name} ayak dirdi; itemedin.`;
    b.events.push({ k: "push", uid: target.uid, from, to: from, ok: false });
  } else {
    target.x = pt.to[0]; target.y = pt.to[1];
    b.events.push({ k: "push", uid: target.uid, from, to: pt.to, ok: true, into: pt.into });
    text = _t`${target.name} geriye savruldu.`;
    if (pt.into === "ateş") { target.hp = Math.max(0, target.hp - 6); target.scared = true; text = _t`${target.name} alevlerin içine düştü! 6 hasar.`; b.events.push({ k: "burn", uid: target.uid, dmg: 6 }); }
    else if (pt.into === "dere") { target.slowed = 3; target.scared = true; text = _t`${target.name} dereye yuvarlandı; ıslak ve sersem.`; }
    else if (pt.into === "çamur") { target.slowed = 2; text = _t`${target.name} çamura saplandı.`; }
    const tk = key(target.x, target.y);
    if (b.traps[tk]) { const te = springTrap(b, tk, target); text += _t` Tuzağa bastı! ${te.dmg} hasar.`; }
    text += moraleCheck(b, target);
  }
  b.seed = rng.seed; b.log.unshift(text);
  detect(b, true); checkEnd(b);
  return text;
}

export function playerDefend(b: Battle): boolean {
  const p = player(b); if (b.phase !== "player" || p.acted) return false;
  p.defending = true; p.acted = true; p.moveLeft = 0;
  b.events.push({ k: "defend" }); b.log.unshift(_t("Değneği önünde tutup savunmaya geçtin."));
  return true;
}

/** Meşaleyi fırlat: iki altıgene kadar, yağmurda tutuşmaz. */
export function canThrowTorch(b: Battle, x: number, y: number): boolean {
  const p = player(b);
  return b.torch.has && !b.torch.thrown && !p.acted && b.phase === "player" && dist(p.x, p.y, x, y) <= 2 && !(x === p.x && y === p.y);
}
export function throwTorch(b: Battle, x: number, y: number): string | null {
  if (!canThrowTorch(b, x, y)) return null;
  const p = player(b); const rng = new Rng(b.seed);
  b.torch.thrown = true; p.acted = true;
  const t = b.tiles[y][x]; const burnable = t === "uzun_ot" || t === "agac" || t === "cayir";
  const lit = b.weather !== "yagmur" && burnable && rng.chance(t === "cayir" ? 60 : 95);
  if (lit) b.fire[key(x, y)] = 3;
  b.events.push({ k: "throw", from: [p.x, p.y], to: [x, y], lit });
  const u = unitAt(b, x, y); if (u && u.side === "enemy") { u.scared = true; }
  const text = lit ? _t`Meşaleyi fırlattın: ${TERRAIN[t].name.toLowerCase()} tutuştu.` : b.weather === "yagmur" ? _t("Meşale yağmurda cızırdayıp söndü.") : _t("Meşale yere düştü ama bir şey tutuşmadı.");
  b.seed = rng.seed; b.log.unshift(text); detect(b, true);
  return text;
}

/** Turu harcayarak düşmanı inceler: bilgin yetiyorsa zayıf noktaları deftere işlenir. */
export function observe(cfg: Config, s: GameState, b: Battle, target: Unit): string {
  const p = player(b); if (b.phase !== "player" || p.acted) return "";
  p.acted = true; b.stats.observed++;
  s.journal ??= {}; const seen = (s.journal[ENEMIES[target.def!].anatomyOf ?? target.def!] ??= []);
  const found = discoverable(cfg, s, target.def!).filter(w => !seen.includes(w.id));
  found.forEach(w => seen.push(w.id));
  const total = ENEMIES[target.def!].weakPoints.length;
  const text = found.length
    ? _t`Dikkatle baktın: ${found.map(w => w.name.toLowerCase()).join(", ")} deftere işlendi.`
    : seen.length === total ? _t("Bildiğin her şeyi zaten görüyorsun.") : _t("Bir şey seziyorsun ama ne olduğunu çıkaramıyorsun. Daha fazla bilgi gerek.");
  b.log.unshift(text);
  return text;
}

export function tryFlee(b: Battle): boolean {
  const p = player(b);
  if (b.phase !== "player") return false;
  if (p.x === 0 || p.y === 0 || p.x === b.w - 1 || p.y === b.h - 1) { b.phase = "fled"; b.log.unshift(_t("Geri çekildin.")); return true; }
  return false;
}

/** Moral: sürüden biri düşünce, kaçınca ya da ateşle karşılaşınca kurtlar daha erken kaçar. */
/** Kaçış eşikleri: düşmanın canı en yüksek canın bu oranına inince kaçar. */
/** Gerçekçi kurt (oyuncu isteği): canı yarıya inince kaçar, ama oraya varmak pahalıdır (yüksek isabet, kanama, arkadan dalma).
 *  kesik: kusursuz bir kesik (saldırı oyunu ≥ 0.95) yiyen kurt bu kadar erken kaçar ("bu av pahalı"). */
export const KACIS = { olagan: 0.4, suruBozuk: 0.5, urkmus: 0.5, kesik: 0.1 };
/** Kaçan kurt sürüye döner (oyuncu geri bildirimi: "kaçtı = kazandım" kısayolu): sürüden biri hâlâ dövüşüyorsa DONUS_TUR tur sonra bir kez geri gelir, bu kez ölene dek dövüşür. */
export const DONUS_TUR = 2;
export function moraleCheck(b: Battle, target: Unit): string {
  if (target.hp === 0) { b.events.push({ k: "down", uid: target.uid }); return _t` ${target.name} yere serildi.`; }
  if (target.side !== "enemy" || target.fled) return "";
  const packBroken = b.units.some(u => u.side === "enemy" && u !== target && (u.hp <= 0 || u.fled));
  // kurt kolay kaçmaz (oyuncu geri bildirimi): canının çoğu gitmeden kuyruğunu kısmaz; ateşten ürken daha erken kaçar
  if (target.dondu) return "";   // sürüye dönen kurt bir daha kaçmaz
  const limit = (target.scared ? KACIS.urkmus : packBroken ? KACIS.suruBozuk : KACIS.olagan) + (target.sindi ? KACIS.kesik : 0);
  if (target.hp <= target.maxHp * limit) {
    target.fled = true; b.events.push({ k: "flee", uid: target.uid });
    if (ENEMIES[target.def!]?.species === "hayvan" && !isBossDef(target.def!)) target.donus = b.turn + DONUS_TUR;
    return _t` ${target.name} kuyruğunu kısıp kaçtı.`;
  }
  return "";
}

const isBossDef = (id: string) => !!ENEMIES[id]?.scale;
/** Ağaç ya da kayaya yaslanmış mı (arkadan dalınamaz). */
export function yaslandi(b: Battle): boolean { const p = player(b); return neighbors(b, p.x, p.y).some(([x, y]) => b.tiles[y][x] === "agac" || b.tiles[y][x] === "kaya" || TERRAIN[b.tiles[y][x]].blocks); }
/** Bu kurt arkadan mı dalıyor: oyuncunun yanında başka bir kurt var ve ikisi yan yana değil (oyuncuyu iki yandan sarmışlar). */
export function arkadanMi(b: Battle, e: Unit): boolean {
  const p = player(b); if (yaslandi(b)) return false;
  return enemies(b).some(o => o !== e && o.alert && ENEMIES[o.def!]?.species !== "insan" && dist(o.x, o.y, p.x, p.y) === 1 && dist(o.x, o.y, e.x, e.y) >= 2);
}
/** Kaçan kurtlar sürü hâlâ dövüşüyorsa haritanın kenarından geri gelir (bir kez). */
export function suruyeDonus(b: Battle): string[] {
  const out: string[] = [];
  if (!enemies(b).length) return out;
  const p = player(b);
  for (const u of b.units) {
    if (!u.fled || u.dondu || u.donus === undefined || u.hp <= 0 || b.turn < u.donus) continue;
    // oyuncudan en uzak boş kenar altıgeni
    let best: XY | null = null, bd = -1;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      if (x !== 0 && y !== 0 && x !== b.w - 1 && y !== b.h - 1) continue;
      const t = TERRAIN[b.tiles[y][x]]; if (t.blocks || b.fire[key(x, y)] || b.walls[key(x, y)] || unitAt(b, x, y)) continue;
      const d = dist(x, y, p.x, p.y); if (d > bd) { bd = d; best = [x, y]; }
    }
    if (!best) continue;
    u.x = best[0]; u.y = best[1]; u.fled = false; u.dondu = true; u.scared = false; u.alert = true; u.donus = undefined;
    b.events.push({ k: "donus", uid: u.uid });
    out.push(_t`${u.name} sürüsüne döndü! Bu kez kaçmayacak.`);
  }
  return out;
}

/** Tur başı ortam: yanan alanlar hasar verir ve yayılır, buz duvarları erir. */
const FLAMMABLE: Partial<Record<Terrain, number>> = { uzun_ot: 30, agac: 25, cayir: 8 };
export function tickEnvironment(b: Battle, rng: Rng): string[] {
  const out: string[] = []; const rain = b.weather === "yagmur";
  for (const u of b.units) {
    if (u.hp <= 0 || u.fled || !b.fire[key(u.x, u.y)]) continue;
    u.hp = Math.max(0, u.hp - 4); if (u.side === "player") b.stats.dmgTaken += 4; else u.scared = true;
    b.events.push({ k: "burn", uid: u.uid, dmg: 4 });
    out.push(_t`${u.name} alevlerin içinde: 4 hasar.` + (u.side === "enemy" ? moraleCheck(b, u) : ""));
  }
  const next: Record<string, number> = {};
  for (const [k, left] of Object.entries(b.fire)) {
    const [x, y] = k.split(",").map(Number);
    if (!rain) for (const [nx, ny] of neighbors(b, x, y)) {
      const nk = key(nx, ny), pct = (FLAMMABLE[b.tiles[ny][nx]] ?? 0) * (1 + b.wind.strength * 0.4);
      if (!b.fire[nk] && !next[nk] && rng.chance(pct)) { next[nk] = 3; b.events.push({ k: "ignite", at: [nx, ny] }); }
    }
    const l = left - (rain ? 2 : 1); if (l > 0) next[k] = Math.max(next[k] ?? 0, l);
    else if (b.tiles[y][x] !== "kaya" && b.tiles[y][x] !== "su") b.tiles[y][x] = "cayir"; // yanan ot küle döner
  }
  if (Object.keys(next).length > Object.keys(b.fire).length) out.push(_t("Ateş otlara yayılıyor."));
  b.fire = next;
  for (const k of Object.keys(b.walls)) { if (--b.walls[k] <= 0) delete b.walls[k]; }
  return out;
}

/** 10. Ahd: Ardıçtepe köylüleri (dirgen, meşale) oyuncunun yanına müttefik olarak gelir. */
export function koyluEkle(b: Battle, n: number): number {
  const p = player(b); let k = 0;
  const bos = (x: number, y: number) => inside(b, x, y) && !TERRAIN[b.tiles[y][x]].blocks && !b.units.some(u => u.hp > 0 && !u.fled && u.x === x && u.y === y);
  const yerler: XY[] = [...neighbors(b, p.x, p.y), ...neighbors(b, p.x, p.y).flatMap(([x, y]) => neighbors(b, x, y))].filter(([x, y]) => bos(x, y));
  for (const [x, y] of yerler) { if (k >= n) break; if (!bos(x, y)) continue; const d = ENEMIES.koylu; b.units.push({ uid: "k" + (b.units.length + k), side: "ally", def: "koylu", name: d.name, x, y, hp: d.hp, maxHp: d.hp, moveLeft: 0, acted: false, slowed: 0 }); k++; }
  b.koylu = true; return k;
}
/** İrbis'i tek başına yarı cana indirdiysen köy kapılarını açar (bir kez). */
function koyluKatilir(s: GameState, b: Battle): string | null {
  if (b.questId !== GOREV.irbis || b.koylu) return null;
  const e = enemies(b).find(u => u.def === IRBIS); if (!e || e.hp > e.maxHp * KOYLU_ORAN) return null;
  koyluEkle(b, KOYLU_SAYI); s.story.flags.ah_on_yari ??= s.day;
  return _t("Kapılar açıldı: Ardıçtepe'nin köylüleri dirgen ve meşaleyle koşarak geldi. Onu yarı yarıya sen indirmiştin; artık yalnız değilsin.");
}
/** Ahdin son savaşı: haritanın iki karşı kenarından birer takım gelir (engine/kadim-yardim.ts). */
function takviyeGelsin(b: Battle) {
  const k = kadimOf(b.questId)!; const p = player(b);
  const ilk = b.units.filter(u => u.side === "enemy" && !u.grup && u.uid.startsWith("e"));
  const defs = ilk.map(u => u.def!).slice(0, TAKVIYE); while (defs.length < TAKVIYE) defs.push(defs[0] ?? "kurt");
  const zk = ilk[0] && ENEMIES[ilk[0].def!] ? ilk[0].maxHp / ENEMIES[ilk[0].def!].hp : 1;
  const bos = (x: number, y: number) => inside(b, x, y) && !TERRAIN[b.tiles[y][x]].blocks && !b.walls[key(x, y)] && !b.units.some(u => u.hp > 0 && !u.fled && u.x === x && u.y === y);
  // oyuncudan uzak iki karşı kenar: soldaki ve sağdaki sütunlar (oyuncu bir kenara yapışıksa üst ve alt sıralar)
  const yatay = p.x > 0 && p.x < b.w - 1;
  const kenar = (ilkKenar: boolean): XY[] => {
    const out: XY[] = [];
    for (let d = 0; d < (yatay ? b.w : b.h) && out.length < TAKVIYE; d++) {
      const hat = ilkKenar ? d : (yatay ? b.w : b.h) - 1 - d;
      const yerler: XY[] = (yatay ? Array.from({ length: b.h }, (_, y) => [hat, y]) : Array.from({ length: b.w }, (_, x) => [x, hat])) as XY[];
      for (const [x, y] of yerler.sort((a, c) => dist(a[0], a[1], p.x, p.y) - dist(c[0], c[1], p.x, p.y)).reverse()) if (out.length < TAKVIYE && bos(x, y) && !out.some(o => o[0] === x && o[1] === y)) out.push([x, y]);
    }
    return out;
  };
  const uids: string[] = []; const at: XY[] = []; let n = b.units.filter(u => u.side === "enemy").length;
  for (const [grup, yerler] of [["a", kenar(true)], ["b", kenar(false)]] as const) yerler.forEach(([x, y], i) => {
    const id = defs[i]; const d = ENEMIES[id]; const hp = Math.round(d.hp * zk); const uid = "t" + grup + i;
    b.units.push({ uid, side: "enemy", def: id, name: d.scale ? d.name : `${d.name} ${++n}`, x, y, hp, maxHp: hp, moveLeft: 0, acted: false, slowed: 0, alert: true, grup, dondu: true });
    uids.push(uid); at.push([x, y]);
  });
  b.kadimEvre = 1; b.kadimTur = b.turn;
  b.events.push({ k: "gelis", uids, at, kisa: _t("Takviye!") });
  b.log.unshift(k.takviye);
}
/** Karşı taraf bir takıma saldırır: büyünün etkisi, sonra kaçarlar (bir daha dönmezler). */
function kadimSaldirsin(b: Battle, hedef: Unit[], metin: string): string {
  const k = kadimOf(b.questId)!; const x = kadimEtki(k.spell); const hits: { uid: string; dmg: number }[] = [];
  b.kadim = true;
  for (const e of hedef) {
    if (x.kor) e.blind = Math.max(e.blind ?? 0, x.kor);
    if (x.bag) e.rooted = Math.max(e.rooted ?? 0, x.bag);
    if (x.ser) e.stunned = Math.max(e.stunned ?? 0, x.ser);
    if (x.yavas) e.slowed = Math.max(e.slowed, x.yavas);
    if (x.hasar) { const dm = Math.min(x.hasar, Math.max(0, e.hp - 1)); e.hp -= dm; if (dm) hits.push({ uid: e.uid, dmg: dm }); }
  }
  const etiket = x.kor ? _t("gözü kapandı") : x.bag ? _t("bağlandı") : x.yavas ? _t("dondu") : x.ser ? _t("sersemledi") : "";
  b.events.push({ k: "kadim", spell: k.spell, at: hedef.map(e => [e.x, e.y] as XY), hits, etiket, kisa: k.kisa });
  for (const e of hedef) { e.fled = true; e.dondu = true; e.donus = undefined; b.events.push({ k: "flee", uid: e.uid }); }
  return metin;
}
/** Düşman turunun sonunda: karşı taraf zamanı gelince önce birinci takıma, bir sonraki turda öbürüne. */
function kadimGelsin(b: Battle): string | null {
  const k = kadimOf(b.questId); if (!k || b.phase === "lost") return null;
  const p = player(b); const evre = b.kadimEvre ?? 0; const es = enemies(b);
  if (evre === 0) return kadimDusuk(p.hp, p.maxHp) && es.length ? kadimSaldirsin(b, es, k.metin) : null;   // ilk takım kovulur; takviye checkEnd'de gelir
  if (evre === 1 && (kadimDusuk(p.hp, p.maxHp) || b.turn - (b.kadimTur ?? b.turn) >= KADIM_GECIKME_TUR)) {
    b.kadimEvre = 2; const a = es.filter(e => e.grup !== "b"); return a.length ? kadimSaldirsin(b, a, k.metin) : null;
  }
  if (evre === 2) { b.kadimEvre = 3; return es.length ? kadimSaldirsin(b, es, k.ikinci) : null; }
  return null;
}
function checkEnd(b: Battle) {
  if (player(b).hp <= 0) b.phase = "lost";
  else if (enemies(b).length === 0 && kadimOf(b.questId) && !b.kadimEvre) takviyeGelsin(b);   // ahdin son savaşı bitmedi
  else if (enemies(b).length === 0) b.phase = "won";
}

export function startPlayerTurn(cfg: Config, s: GameState, b: Battle) {
  const p = player(b); p.acted = false; p.defending = false; p.moveLeft = moveRange(cfg, s, b, p); b.phase = "player";
}

/** Bir sonraki turda düşmanların saldırabileceği altıgenler (tehdit alanı) → kaç kurt. */
export function threatMap(cfg: Config, s: GameState, b: Battle): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of enemies(b)) {
    if (!e.alert || !visible(cfg, s, b, e)) continue;
    const spots = [key(e.x, e.y), ...reachable(b, e, moveRange(cfg, s, b, e)).keys()];
    const hit = new Set<string>();
    for (const k of spots) { const [x, y] = k.split(",").map(Number); for (const [nx, ny] of neighbors(b, x, y)) hit.add(key(nx, ny)); }
    for (const k of hit) out.set(k, (out.get(k) ?? 0) + 1);
  }
  return out;
}

/** Tuzak tetiklenir: hasar, yavaşlama, ateş tuzağında çevre tutuşur. */
function springTrap(b: Battle, tk: string, target: Unit) {
  const te = b.trapInfo?.[tk] ?? { dmg: 5, slow: 2, fire: false };
  delete b.traps[tk]; if (b.trapInfo) delete b.trapInfo[tk];
  target.hp = Math.max(0, target.hp - te.dmg); target.slowed = Math.max(target.slowed, te.slow);
  if (te.fire) { target.scared = true; b.fire[tk] = 3; for (const [nx, ny] of neighbors(b, target.x, target.y)) if (!TERRAIN[b.tiles[ny][nx]].blocks && TERRAIN[b.tiles[ny][nx]].env !== "su") b.fire[key(nx, ny)] = 2; }
  b.events.push({ k: "trap", uid: target.uid, dmg: te.dmg });
  return te;
}
/** Düşmanların turu. Olayları b.events'e yazar. */
export function enemyTurn(cfg: Config, s: GameState, b: Battle): string[] {
  if (b.phase !== "player" && b.phase !== "enemy") return [];
  b.phase = "enemy"; const rng = new Rng(b.seed); const p = player(b);
  const out: string[] = tickEnvironment(b, rng);
  out.push(...suruyeDonus(b));
  { const k = koyluKatilir(s, b); if (k) out.push(k); }
  if ((p.kanama ?? 0) > 0 && p.hp > 0) { p.kanama!--; p.hp = Math.max(0, p.hp - 1); b.stats.dmgTaken += 1; b.events.push({ k: "burn", uid: p.uid, dmg: 1, kan: true }); out.push(_t("Yaran kanıyor: 1 can.")); }
  checkEnd(b);
  if (b.phase === "enemy") { allyTurn(cfg, s, b, rng, out); checkEnd(b); if ((b.phase as Battle["phase"]) === "won") { b.seed = rng.seed; out.forEach(t => b.log.unshift(t)); return out; } }
  for (const e of b.phase === "enemy" ? enemies(b) : []) {
    const d = ENEMIES[e.def!];
    if ((e.stunned ?? 0) > 0) { e.stunned!--; if (e.rooted) e.rooted--; out.push(_t`${e.name} sersem; kendine gelemedi.`); continue; }
    // habersiz kurtlar sürüye doğru sinsice ilerler
    const goal: XY = e.alert ? [p.x, p.y] : b.flock;
    const budget = (e.rooted ?? 0) > 0 ? 0 : e.alert ? moveRange(cfg, s, b, e) : 2;
    if (dist(e.x, e.y, p.x, p.y) > 1 || !e.alert) {
      const r = reachable(b, e, budget);
      let best: XY | null = null, bestScore = e.alert ? Infinity : dist(e.x, e.y, goal[0], goal[1]) * 10;
      for (const k of r.keys()) {
        const [x, y] = k.split(",").map(Number);
        const dd = dist(x, y, goal[0], goal[1]);
        // kurtlar yandan dolanır: başka kurdun yanına değil, oyuncunun farklı tarafına
        const crowd = enemies(b).filter(o => o !== e && dist(o.x, o.y, x, y) <= 1).length;
        const nearFire = neighbors(b, x, y).some(([fx, fy]) => b.fire[key(fx, fy)]) ? 6 : 0;
        const score = dd * 10 + crowd * 3 + (TERRAIN[b.tiles[y][x]].env === "camur" ? 2 : 0) + nearFire;
        if (score < bestScore) { bestScore = score; best = [x, y]; }
      }
      if (best) {
        const path = pathTo(b, e, budget, best[0], best[1]);
        let stop = path.length;
        for (let i = 0; i < path.length; i++) if (b.traps[key(...path[i])]) { stop = i + 1; break; }
        const walked = path.slice(0, stop);
        b.events.push({ k: "move", uid: e.uid, path: [[e.x, e.y], ...walked] });
        const end = walked[walked.length - 1] ?? [e.x, e.y]; e.x = end[0]; e.y = end[1];
        const tk = key(e.x, e.y);
        if (b.traps[tk]) {
          const te = springTrap(b, tk, e); e.alert = true;
          out.push(_t`${e.name} tuzağa bastı! ${te.dmg} hasar${te.fire ? _t(", alev saçıldı") : _t(", topallıyor")}.` + moraleCheck(b, e));
          if (e.fled || e.hp <= 0) continue;
        }
      }
      detect(b, false);
    }
    if (e.slowed > 0) e.slowed--;
    if ((e.wet ?? 0) > 0) e.wet!--;
    if ((e.rooted ?? 0) > 0) e.rooted!--;
    const blind = (e.blind ?? 0) > 0; if (blind) e.blind!--;
    if (e.alert && dist(e.x, e.y, p.x, p.y) === 1 && (b.yuksek ?? 0) > 0) { out.push(_t`${e.name} kaya sütununa atıldı ama sana ulaşamadı.`); continue; }
    if (e.alert && dist(e.x, e.y, p.x, p.y) === 1) {
      const ctx = ctxAt(cfg, s, b, p, d.species);
      const dodge = derived(cfg, s, "kacinma", ctx).value + totalDodge(s);
      const dm = dodgeMods(b.dodgeQ);   // kaçınma oyunu: isabet ve hasar düşer
      // sürü baskısı ve zorlukla büyüyen ısırık: barikattaki kuralın aynısı (siege.ts), insan düşmanda yok
      const hayvan = d.species !== "insan";
      const yanda = hayvan ? enemies(b).filter(o => o !== e && o.alert && !o.fled && o.hp > 0 && ENEMIES[o.def!]?.species !== "insan" && dist(o.x, o.y, p.x, p.y) === 1).length : 0;
      const arka = hayvan && arkadanMi(b, e);
      const hitChance = Math.max(5, Math.min(92, d.accuracy - dodge + suruIsabet(yanda) + (arka ? ARKADAN.isabet : 0) + (s.energy < 20 ? 10 : 0) - (blind ? 30 : 0) - (p.defending ? 22 : 0) - dm.hit));
      // seri koruması: iyi kaçış üst üste iki kez zar yüzünden ısırık yediyse bu sefer kesin kaçarsın (saldırıdakiyle aynı kural)
      const kacti = seriKesin(b.dodgeQ, b.seriKac);
      const hit = !kacti && rng.chance(hitChance);
      if (b.dodgeQ !== undefined) b.seriKac = seriSayac(b.dodgeQ, b.seriKac, !hit);
      let dmg = 0;
      if (hit) {
        const ham = Math.round(rng.int(d.damage[0], d.damage[1]) * (hayvan ? zorlukOlcek(s) : 1) * (arka ? ARKADAN.hasar : 1) * zorluk(s).hasar);
        const full = Math.max(1, hayvan ? zirhliIsirik(ham, playerArmor(s)) : ham - playerArmor(s)) - (p.defending ? 1 : 0);
        dmg = Math.max(1, Math.round(full * dm.dmg));
        p.hp = Math.max(0, p.hp - dmg); b.stats.dmgTaken += dmg;
        const kan = hayvan ? kanamaPayi(playerArmor(s)) : 0; if (kan) p.kanama = Math.min(KANAMA.tavan, (p.kanama ?? 0) + kan);
        out.push(_t`${arka ? _t`${e.name} arkandan daldı` : d.species === "insan" ? _t`${e.name} vurdu` : _t`${e.name} ısırdı`}: ${dmg} hasar${kan ? _t(", kanıyorsun") : ""}.${dmg < full ? _t` (yana kaçtın, ${full - dmg} az)` : ""}${(b.dodgeQ ?? 0) > 0 ? (d.species === "insan" ? _t` (vurma ihtimali %${hitChance})` : _t` (ısırma ihtimali %${hitChance})`) : ""}`);
      } else out.push(kacti ? _t`${e.name} atıldı; hareketini okudun, kaçtın.` : p.defending ? _t`${e.name} atıldı; değneğe çarpıp geri sekti.` : _t`${e.name} atıldı, son anda kaçtın.`);
      b.events.push({ k: "attack", uid: e.uid, target: p.uid, hit, crit: false, dmg });
      if (p.hp <= 0) break;
    } else if (e.alert) {
      // oyuncu yanında değilse yanındaki köpeğe dişlerini geçirir
      const a = allies(b).find(x => dist(e.x, e.y, x.x, x.y) === 1);
      if (a) {
        const hit = rng.chance(Math.max(10, d.accuracy - ENEMIES[a.def!].evasion - (blind ? 30 : 0)));
        const dmg = hit ? Math.max(1, Math.round(rng.int(d.damage[0], d.damage[1]) * zorluk(s).hasar)) : 0;
        if (hit) { a.hp = Math.max(0, a.hp - dmg); out.push(d.species === "insan" ? _t`${e.name} vurdu: ${a.name}, ${dmg} hasar.` : _t`${e.name} ısırdı: ${a.name}, ${dmg} hasar.`); }
        b.events.push({ k: "attack", uid: e.uid, target: a.uid, hit, crit: false, dmg });
        if (a.hp <= 0) { a.fled = true; a.hp = 0; out.push(_t`${a.name} inleyerek savaştan kaçtı.`); b.events.push({ k: "flee", uid: a.uid }); }
      }
    }
  }
  { const k = kadimGelsin(b); if (k) out.push(k); }
  b.seed = rng.seed; out.forEach(t => b.log.unshift(t)); b.dodgeQ = undefined;
  if ((b.yuksek ?? 0) > 0) b.yuksek!--;
  b.turn++; checkEnd(b);
  if (b.phase === "enemy") startPlayerTurn(cfg, s, b);
  return out;
}

/* ---------- evcil hayvan ---------- */
export function petHp(s: GameState) { return 14 + Math.floor((s.pet?.bond ?? 0) / 5); }
/** Müttefikler: köpek koşup ısırır; adamlar rollerine göre vurur (okçu uzaktan), şifacı seni iyileştirir. */
function allyTurn(cfg: Config, s: GameState, b: Battle, rng: Rng, out: string[]) {
  const bond = s.pet?.bond ?? 0;
  for (const a of allies(b)) {
    const hero = a.uid.startsWith("h:") ? heroOf(s, a.uid.slice(2)) : undefined; const hs = hero ? heroStats(hero) : null; const role = hero ? heroDef(hero.id)!.role : null;
    if (role === "sifaci") { const p = player(b); if (p.hp < p.maxHp * 0.8) { const heal = 3 + hero!.lv; p.hp = Math.min(p.maxHp, p.hp + heal); out.push(_t`${a.name} yaranı sardı (+${heal} can).`); continue; } }
    const foes = enemies(b); if (!foes.length) return;
    const reach = hs?.range ?? 1;
    let e = foes.sort((x, y) => dist(a.x, a.y, x.x, x.y) - dist(a.x, a.y, y.x, y.y))[0];
    if (dist(a.x, a.y, e.x, e.y) > reach) {
      const r = reachable(b, a, 4); let best: XY | null = null, bd = dist(a.x, a.y, e.x, e.y);
      for (const k of r.keys()) { const [x, y] = k.split(",").map(Number); const d = dist(x, y, e.x, e.y); if (d < bd) { bd = d; best = [x, y]; } }
      if (best) { const path = pathTo(b, a, 4, best[0], best[1]); b.events.push({ k: "move", uid: a.uid, path: [[a.x, a.y], ...path] }); a.x = best[0]; a.y = best[1]; }
    }
    e = enemies(b).sort((x, y) => dist(a.x, a.y, x.x, x.y) - dist(a.x, a.y, y.x, y.y))[0];
    if (!e || dist(a.x, a.y, e.x, e.y) > reach) continue;
    const d = ENEMIES[e.def!];
    const hit = rng.chance(Math.max(15, Math.min(90, hs ? hs.accuracy - d.evasion : 55 + bond / 4 - d.evasion)));
    let dmg = 0;
    if (hit && a.def === "koylu") { dmg = Math.max(1, rng.int(2, 5) - d.armor); e.hp = Math.max(0, e.hp - dmg); e.alert = true; out.push(_t`${a.name} dirgenle vurdu: ${e.name}, ${dmg} hasar.` + moraleCheck(b, e)); }
    else if (hit && hs) { dmg = Math.max(1, rng.int(hs.dmg[0], hs.dmg[1]) - d.armor); e.hp = Math.max(0, e.hp - dmg); e.alert = true; out.push(_t`${a.name} vurdu: ${e.name}, ${dmg} hasar.` + moraleCheck(b, e)); }
    else if (hit) { dmg = Math.max(1, Math.round((rng.int(2, 4) + Math.floor(bond / 30)) * petMul(s))); e.hp = Math.max(0, e.hp - dmg); e.alert = true; b.stats.petHits = (b.stats.petHits ?? 0) + 1; out.push(_t`${a.name} ısırdı: ${e.name}, ${dmg} hasar.` + moraleCheck(b, e)); }
    else out.push(hs ? _t`${a.name} ıskaladı.` : _t`${a.name} havladı, ${e.name} geri sıçradı.`);
    b.events.push({ k: "attack", uid: a.uid, target: e.uid, hit, crit: false, dmg });
  }
}

/* ---------- ok ---------- */
export const BOW_RANGE = 5;
export { hasBow };
export interface ShotPreview { ok: boolean; reason?: string; hit: number; crit: number; dmg: [number, number]; range: number }
export function previewShot(cfg: Config, s: GameState, b: Battle, target: Unit): ShotPreview {
  const p = player(b); const d = dist(p.x, p.y, target.x, target.y);
  const okc = s.attrs.okculuk?.level ?? 0, gor = s.attrs.gorus?.level ?? 10;
  const base = { hit: 0, crit: 0, dmg: [0, 0] as [number, number], range: d };
  if (!hasBow(s)) return { ok: false, reason: _t("Yayın yok"), ...base };
  if (!(s.inventory.ok ?? 0)) return { ok: false, reason: _t("Okun kalmadı"), ...base };
  const yuk = (b.yuksek ?? 0) > 0;   // kaya sütununun üstünden daha uzağa, daha iyi nişan
  if (d > BOW_RANGE + (yuk ? YUKSEL.menzilHex : 0)) return { ok: false, reason: _t("Menzil dışı"), ...base };
  if (!visible(cfg, s, b, target)) return { ok: false, reason: _t("Göremiyorsun"), ...base };
  if (p.acted) return { ok: false, reason: _t("Bu tur hamle yaptın"), ...base };
  const ed = ENEMIES[target.def!];
  const hit = Math.max(5, Math.min(92, 38 + okc * 1.3 + (gor - 10) * 0.5 - (d - 1) * 6 - ed.evasion * 0.6 - (b.weather === "yagmur" ? 10 : 0) - b.wind.strength * 4 - (b.night && !b.torch.has ? 15 : 0) + (yuk ? YUKSEL.isabet : 0)));
  const crit = Math.max(0, Math.min(60, 4 + okc * 0.6));
  const lo = 4 + Math.floor(okc / 10), hi = 7 + Math.floor(okc / 8);
  return { ok: true, hit, crit, dmg: [Math.max(1, lo - ed.armor), Math.max(1, hi - ed.armor)], range: d };
}
/** quality: yay çekme oyununun sonucu (0–1, kafaya isabet 1.25); verilmezse zar. */
export function playerShoot(cfg: Config, s: GameState, b: Battle, target: Unit, quality?: number): AttackResult | null {
  const pv = previewShot(cfg, s, b, target); if (!pv.ok || b.phase !== "player") return null;
  const p = player(b); const rng = new Rng(b.seed); const tm = attackTimingMods(quality);
  p.acted = true; p.moveLeft = 0; s.inventory.ok -= 1; if (!s.inventory.ok) delete s.inventory.ok;
  yor(s, 3); b.stats.shots = (b.stats.shots ?? 0) + 1;
  const hitP = quality === undefined ? pv.hit : quality <= 0 ? 0 : Math.min(97, pv.hit * 0.4 + 60 * quality + tm.hit);
  const kesin = quality !== undefined && seriKesin(quality, b.seriVur);   // seri koruması: kılıçla aynı kural
  const hit = kesin || rng.chance(hitP); const crit = hit && rng.chance(pv.crit + tm.crit);
  if (quality !== undefined) b.seriVur = seriSayac(quality, b.seriVur, hit);
  let dmg = 0;
  if (hit) { dmg = rng.int(pv.dmg[0], pv.dmg[1]); if (crit) { dmg = Math.round(dmg * 1.8); b.stats.crits++; } target.hp = Math.max(0, target.hp - dmg); target.alert = true; }
  const text = hit ? _t`${crit ? _t("Kritik! ") : ""}Ok saplandı: ${target.name}, ${dmg} hasar.` : (quality !== undefined && quality > 0 ? _t`Ok ıskaladı: ${target.name} sıyrıldı. (isabet %${Math.round(hitP)}, zar tutmadı)` : _t`Ok ıskaladı: ${target.name} sıyrıldı.`);
  b.events.push({ k: "shoot", from: [p.x, p.y], to: [target.x, target.y], target: target.uid, hit, crit, dmg });
  const res: AttackResult = { hit, crit, dmg, text: text + (hit ? moraleCheck(b, target) : "") };
  b.seed = rng.seed; b.log.unshift(res.text); detect(b, true); checkEnd(b);
  return res;
}

/** Bu düşman turunda oyuncuya saldırı gelecek mi? (Tur deterministik; kopyada denenir.) */
export function willBeAttacked(cfg: Config, s: GameState, b: Battle): boolean { return incomingAttack(cfg, s, b) !== null; }
/** Saldıracak ilk düşmanın saldırı anındaki yeri (kaçış yönü için); saldırı yoksa null. */
export function incomingAttack(cfg: Config, s: GameState, b: Battle): { from: XY; to: XY; def: string } | null {
  const bc = structuredClone(b), sc = structuredClone(s); bc.events = [];
  const p = player(bc); const pid = p.uid; const pos = new Map(bc.units.map(u => [u.uid, [u.x, u.y] as XY]));
  enemyTurn(cfg, sc, bc);
  for (const e of bc.events) {
    if (e.k === "move") pos.set(e.uid, e.path[e.path.length - 1]);
    if (e.k === "attack" && e.target === pid) return { from: pos.get(e.uid)!, to: [p.x, p.y], def: unitById(bc, e.uid)?.def ?? "kurt" };
  }
  return null;
}

/** Sürünün bekçisi (ilk kurt savaşı) kaydedilir; kıvılcımdan sonraki "Aynı gece" bitince fark yazılır: aynı kurtlar, değişen sen. */
export const ILK_GECE = "kurt", AYNI_GECE = "ates_gece";
function ilkGeceKiyas(s: GameState, b: Battle): string {
  if (b.phase !== "won") return "";
  const f = s.story.flags;
  if (b.questId === ILK_GECE && f.ilkGeceTur === undefined) { f.ilkGeceTur = b.turn; f.ilkGeceCan = b.stats.dmgTaken; return ""; }
  if (b.questId !== AYNI_GECE || f.ilkGeceTur === undefined) return "";
  return _t` İlk gece: ${f.ilkGeceTur} tur, ${Math.round(f.ilkGeceCan ?? 0)} can kaybı. Bu gece: ${b.turn} tur, ${Math.round(b.stats.dmgTaken)} can kaybı.`;
}
export interface BattleOutcome { result: Battle["phase"]; gains: GainReport; minutes: number; text: string }
/** Savaş bitince: gerçek kullanım gelişimi, yorgunluk, zaman, can. */
export function finishBattle(cfg: Config, s: GameState, b: Battle): BattleOutcome {
  // tek bir saldırı bir idman oturumunun ~üçte biri kadar öğretir; gerçek kullanım çarpanı config'den
  const gains = realUse(cfg, s, "kilic_dovus", b.stats.attacks, 0.15);
  if (b.stats.observed) { applyGain(cfg, s, "analiz", 0.4 * b.stats.observed, gains); applyGain(cfg, s, "anatomi_hayvan", 0.3 * b.stats.observed, gains); }
  if (b.stats.dmgTaken) applyGain(cfg, s, "agri", b.stats.dmgTaken * 0.03, gains);
  if (b.stats.moves) applyGain(cfg, s, "bacak", b.stats.moves * 0.03, gains);
  if (b.stats.pushes) { applyGain(cfg, s, "ust_govde", b.stats.pushes * 0.15, gains); applyGain(cfg, s, "core", b.stats.pushes * 0.15, gains); }
  if (b.stats.ambushes) applyGain(cfg, s, "taktik", b.stats.ambushes * 0.4, gains);
  if (b.stats.shots) { const g = realUse(cfg, s, "okculuk_idman", b.stats.shots, 0.15); for (const [k, v] of Object.entries(g)) gains[k] = (gains[k] ?? 0) + v; }
  if (s.pet && b.units.some(u => u.uid === "pet")) s.pet.bond = Math.min(100, s.pet.bond + 2 + (b.stats.petHits ?? 0) * 0.5 + (b.phase === "won" ? 1 : 0));
  // büyü: her başarılı/başarısız deneme ilgili ustalığı, odağı ve kapasiteyi geliştirir
  for (const [attr, n] of Object.entries(b.stats.castMastery)) applyGain(cfg, s, attr, n * 0.5, gains);
  if (b.stats.casts) { applyGain(cfg, s, "odak", b.stats.casts * 0.15, gains); applyGain(cfg, s, "mana", b.stats.casts * 0.15, gains); }
  if (b.phase === "won" && b.stats.casts > 0) s.story.flags.buyuluZafer = (s.story.flags.buyuluZafer ?? 0) + 1;
  const minutes = 20 + b.turn * 3;
  s.minute = Math.min(DAY_MINUTES, s.minute + minutes);
  yor(s, 6 - b.stats.moves * 0.5);
  aciktir(s, 6);
  const p = player(b);
  s.hp = b.phase === "lost" ? yenilgiCan(s, p.maxHp) : p.hp;
  const W = battleWords(b); const boss = b.units.find(u => u.side === "enemy" && ENEMIES[u.def!]?.scale && u.def !== "kopek");
  const head = b.phase === "won" ? (boss ? _t`${boss.name} düştü.` : _t`${cap(W.pl)} dağıldı.`) : b.phase === "fled" ? _t`Geri çekildin; ${W.pl} hâlâ orada.` : _t("Yaralı hâlde kendini güvenli bir yere zor attın.");
  const text = `${head} ${summarize(cfg, gains, 4)}${ilkGeceKiyas(s, b)}`;
  log(s, text, "battle");
  return { result: b.phase, gains, minutes, text };
}
