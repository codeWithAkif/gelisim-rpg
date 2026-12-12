// 10. Ahd: İrbis Ana, yavrular büyüsü, kefaret, kendi rünün, köylüler ve kaya sütunu (docs/onuncu-ahit.md).
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { onuncuAcik, ONUNCU_ESIK, ONUNCU_MILESTONES } from "../src/content/onuncu-ahit";
import {
  yavruPlan, yavruSec, IKILI, irbisYenilgi, IRBIS_IZ, kefaretAdaylari, kefaretOde, kefaretEsya,
  runDenetle, kendiRunuKaydet, yavruGuc, YAVRU_GUC, YAVRU_GUN, GOREV, YUKSEL, type Pt,
} from "../src/engine/onuncu";
import { RUNES } from "../src/engine/gesture";
import { createBattle, enemies, player, enemyTurn, dist } from "../src/engine/combat";
import { castSpell, spellOptions } from "../src/engine/magic";

test("Ardıçtepe söylentisi üç ahit tamamlanınca açılır, daha önce açılmaz", () => {
  const s = newGame(cfg, 4);
  const bitir = (q: string) => { s.quests[q] = { status: "bitti", count: 1 } as GameState["quests"][string]; };
  expect(onuncuAcik(s)).toBe(false);
  bitir("ah_tuy_3"); expect(onuncuAcik(s)).toBe(false);
  bitir("ah_kok_3"); expect(onuncuAcik(s)).toBe(false);
  bitir("ah_gol_3"); expect(onuncuAcik(s)).toBe(true);
  expect(ONUNCU_ESIK).toBe(3);
  expect(ONUNCU_MILESTONES.find(m => m.id === "ah_on_soylenti")!.reached!(s)).toBe(true);
});

test("yavru sayısı seviyeyle artar; aynı tohum aynı yavruları getirir", () => {
  for (let sv = 1; sv <= 4; sv++) expect(yavruPlan(sv, 11).yavrular).toHaveLength(sv);
  expect(yavruSec(5, 3)).toEqual(yavruSec(5, 3));
  expect(new Set(yavruSec(9, 4)).size).toBe(4);
  const p4 = yavruPlan(4, 3); expect(p4.ana).toBe(true); expect(p4.yuksel).toBe(true);
  expect(yavruPlan(1, 1).parcalar).toHaveLength(1);
});

test("ikili yavrular birleşik büyü salar: magma deresi, fırtına toplar", () => {
  expect(IKILI["ates+toprak"].parcalar.map(p => p.kind)).toEqual(["camur", "ates"]);
  expect(IKILI["simsek+su"].parcalar.some(p => p.topla)).toBe(true);
  expect(IKILI["simsek+su"].parcalar.map(p => p.kind)).toContain("simsek");
  // altı ikilinin hepsi tanımlı
  expect(Object.keys(IKILI)).toHaveLength(6);
  for (let seed = 1; seed < 40; seed++) { const p = yavruPlan(2, seed); expect(p.parcalar.length).toBeGreaterThan(0); expect(p.yuksel).toBe(p.yavrular.includes("toprak")); }
});

test("her yenilgi sıradaki zayıf noktayı öğretir; dördü bilinince yenisi gelmez", () => {
  const s = newGame(cfg, 4);
  const ipuclari = IRBIS_IZ.map(() => irbisYenilgi(s));
  expect(s.journal.irbis).toEqual([...IRBIS_IZ]);
  expect(new Set(ipuclari).size).toBe(4);
  irbisYenilgi(s); expect(s.journal.irbis).toHaveLength(4);
});

test("kefaret kadim eşyayı ve büyüsünü alır; geri alınmaz", () => {
  const s = newGame(cfg, 5); s.relics = ["kara_tuy", "annenin_gozyasi"];
  expect(kefaretAdaylari(s)).toEqual(["kara_tuy"]);
  expect(kefaretOde(s, "annenin_gozyasi")).toBe(false);
  expect(kefaretOde(s, null)).toBe(false);   // eşyan varken sözle ödenmez
  expect(kefaretOde(s, "kara_tuy")).toBe(true);
  expect(s.relics).not.toContain("kara_tuy"); expect(kefaretEsya(s)).toBe("kara_tuy");
  expect(spellOptions(cfg, s).some(o => o.spell.id === "karga_surusu" && o.known)).toBe(false);
  expect(kefaretOde(s, null)).toBe(false);   // bir kez
  const t = newGame(cfg, 6); t.relics = []; expect(kefaretOde(t, null)).toBe(true);   // eşyası olmayan sözle öder
});

const zikzak = (ox = 0, oy = 0, k = 1): Pt[] => [[0, 0], [60, 90], [120, 0], [180, 90], [200, 20]].map(([x, y]) => ({ x: ox + x * k, y: oy + y * k }));
const daire = (): Pt[] => Array.from({ length: 40 }, (_, i) => ({ x: 100 + 80 * Math.cos(i / 39 * Math.PI * 2), y: 100 + 80 * Math.sin(i / 39 * Math.PI * 2) }));
test("kendi rünün: üç tutarlı çizim kabul, eski işaret ve tutarsız çizim ret", () => {
  const r = runDenetle([zikzak(), zikzak(10, 5, 1.1), zikzak(-4, 2, 0.9)]);
  expect(r.ok).toBe(true);
  expect(runDenetle([zikzak(), zikzak()]).ok).toBe(false);
  expect(runDenetle([zikzak(), zikzak(), daire()]).ok).toBe(false);
  const alev = (): Pt[] => RUNES.el_ates.pts.map(([x, y]) => ({ x: x * 200, y: y * 200 }));
  const red = runDenetle([alev(), alev(), alev()]); expect(red.ok).toBe(false);
  if (!red.ok) expect(red.neden).toContain("annemin");
  const s = newGame(cfg, 7); s.relics = ["annenin_gozyasi"];
  expect(spellOptions(cfg, s).some(o => o.spell.id === "yavrular")).toBe(false);   // rün çizilmeden büyü yok
  if (r.ok) kendiRunuKaydet(s, r.sablon);
  expect(RUNES.kendi_run).toBeTruthy();
  expect(spellOptions(cfg, s).find(o => o.spell.id === "yavrular")?.known).toBe(true);
  expect(s.story.flags.ah_on_ahit_gun).toBe(s.day);
});

test("yavruların gücü ahitten bu yana geçen günle büyür, tavanda durur", () => {
  const s = newGame(cfg, 8); s.story.flags.ah_on_ahit_gun = s.day;
  expect(yavruGuc(s)).toBeCloseTo(YAVRU_GUC.en);
  s.day += YAVRU_GUN / 2; expect(yavruGuc(s)).toBeGreaterThan(YAVRU_GUC.en);
  s.day += YAVRU_GUN * 5; expect(yavruGuc(s)).toBeCloseTo(YAVRU_GUC.cok);
});

test("İrbis yarı cana inince köylüler katılır", () => {
  const s = newGame(cfg, 9); s.hp = 999;
  const b = createBattle(cfg, s, "asagi_koy", ["irbis"], 3, GOREV.irbis);
  expect(b.units.some(u => u.def === "koylu")).toBe(false);
  const e = enemies(b)[0]; e.hp = Math.floor(e.maxHp * 0.5);
  enemyTurn(cfg, s, b);
  expect(b.units.filter(u => u.def === "koylu").length).toBeGreaterThan(0);
  expect(s.story.flags.ah_on_yari).toBeDefined();
  const v = createBattle(cfg, newGame(cfg, 9), "dehliz", ["avcibasi", "avci"], 3, GOREV.avci);
  expect(v.units.some(u => u.def === "koylu" && u.side === "ally")).toBe(true);   // avcılara karşı köy baştan yanında
});

test("kaya sütunu: yakın dövüşçü ulaşamaz, sütun tur tur iner", () => {
  const s = newGame(cfg, 10); s.hp = 50;
  const b = createBattle(cfg, s, "mera", ["kurt"], 4); const p = player(b); const e = enemies(b)[0];
  const [nx, ny] = [[p.x + 1, p.y], [p.x - 1, p.y], [p.x, p.y + 1], [p.x, p.y - 1]].find(([x, y]) => x >= 0 && y >= 0 && x < b.w && y < b.h && dist(x, y, p.x, p.y) === 1)!;
  e.x = nx; e.y = ny; e.alert = true; b.yuksek = YUKSEL.tur; b.phase = "player";
  const hp0 = player(b).hp; enemyTurn(cfg, s, b);
  expect(player(b).hp).toBe(hp0);
  expect(b.log.some(l => l.includes("kaya sütununa"))).toBe(true);
  expect(b.yuksek).toBe(YUKSEL.tur - 1);
});

/* ---------- dört sahne ---------- */
function yavruluOyun(seed: number) {
  const s = newGame(cfg, seed); s.relics = ["annenin_gozyasi"]; s.spellbook = ["yavrular"]; s.mana = 99;
  const r = runDenetle([zikzak(), zikzak(10, 5, 1.1), zikzak(-4, 2, 0.9)]); if (r.ok) kendiRunuKaydet(s, r.sablon);
  s.buyuPuan = { ...(s.buyuPuan ?? {}), yavrular: 999 };   // Sv4: dört yavru, toprak dahil
  return s;
}
test("yavrular altıgen savaşta vurur ve seni kaya sütununa kaldırır", () => {
  const s = yavruluOyun(11); const b = createBattle(cfg, s, "mera", ["kurt"], 9); const e = enemies(b)[0]; const p = player(b);
  p.x = e.x; p.y = Math.min(b.h - 1, e.y + 2); const hp = e.hp;
  expect(castSpell(cfg, s, b, "yavrular", e.x, e.y)).toBeTruthy();
  expect(e.hp).toBeLessThan(hp); expect(b.yuksek ?? 0).toBeGreaterThan(0);
});

import { createSiege, cast, SIEGES, ARENA } from "../src/engine/siege";
test("yavrular barikatta her parçayı vurur, fırtına ortaya çeker, sütun yükselir", () => {
  const s = yavruluOyun(12); const CX = ARENA.w / 2, CY = ARENA.h / 2;
  const sg = createSiege(cfg, s, SIEGES.agil, 4); sg.phase = "fight"; sg.mana = 99; sg.foes = [];
  sg.foes.push({ x: CX + 40, y: CY, r: 2, hp: 400, maxHp: 400, burnT: 0, burnDps: 0, slowT: 0 } as never);
  expect(cast(cfg, s, sg, "yavrular", CX + 40, CY)).toBe(true);
  const f = sg.foes[0] as unknown as { x: number; hp: number };
  expect(f.hp).toBeLessThan(400); expect(sg.yuksek ?? 0).toBeGreaterThan(0);
});

import { createNobet, useSpell, nobetSite, TOWER } from "../src/engine/nobet";
test("yavrular nöbette parçalarını salar ve kuleyi yükseltir", () => {
  const s = newGame(cfg, 13); const n = createNobet(cfg, s, nobetSite("yayla")!, 7);
  n.prep = false; n.phase = "play"; n.foes = [];
  n.spells.y = { id: "y", kind: "kaya", name: "Yavrular", cd: 0, max: 20, mul: 3, r: 18, yv: { sv: 4, guc: 1 } };
  const cx = TOWER.x, cy = TOWER.y - 40;
  n.foes.push({ id: n.nextId++, def: "kurt", x: cx, y: cy, hp: 500, max: 500, speed: 0, dmg: 0, cd: 9, r: 3, boss: false, burn: 0, slow: 0, root: 0, stun: 0, peck: 0, human: false, reward: 1 });
  expect(useSpell(n, "y", cx, cy)).toBe(true);
  expect(n.foes[0].hp).toBeLessThan(500); expect(n.yuksek ?? 0).toBeGreaterThan(0);
});

import { createScav, castSpell as scavCast, scavSite, SPELL_KIND as HK } from "../src/engine/scavenge";
import { SPELL_KIND as NK } from "../src/engine/nobet";
test("yavrular harabede gelen her yavru için bir atış sırası kurar", () => {
  expect(NK.yavrular).toBeTruthy(); expect(HK.yavrular).toBeTruthy();
  const s = yavruluOyun(14); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk", spells: ["yavrular"] }); n.raidT = 999;
  expect(n.spell?.yv?.sv).toBe(4); n.spell!.cd = 0;
  expect(scavCast(n, { dx: 1, dy: 0 })).toBe(true);
  expect(n.spellQ.length).toBe(yavruPlan(4, 1).parcalar.length);
  expect(n.spellQ.every(q => q.sp && !q.sp.yv)).toBe(true);
});
