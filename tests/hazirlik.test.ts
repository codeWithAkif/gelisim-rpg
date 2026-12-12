// Köyün hazırlıkları: Bölüm 1'in ayak işleri kurtlara karşı kalıcı bir hazırlık bırakır; büyüsüz dönemde emekle güçlenmek.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { HAZIRLIKLAR, hazirlikVar, hazirliklar, BILEME_KAT, TAHTA_KAZIK } from "../src/engine/hazirlik";
import { weaponSet } from "../src/engine/gear";
import { barricadeCount, kazikSayisi } from "../src/engine/engineering";
import { createSiege, SIEGES, weaponPower } from "../src/engine/siege";
import { createNobet, nobetSite, structLeft } from "../src/engine/nobet";
import { prepOptions, planCost, assessPlan, makeScenario, createBattle, player, enemies, playerAttack, enemyTurn, dist, DEFAULT_PLAN } from "../src/engine/combat";
import { completeQuest } from "../src/engine/quests";
import { QUESTS } from "../src/content/world";
import { GOREVLER } from "../src/engine/curve";

const bitir = (s: GameState, ...q: string[]) => { for (const x of q) s.quests[x] = { status: "bitti", count: 1 }; };
const bicak = (s: GameState) => { s.equipped.weapon = "el_yapimi_bicak"; s.inventory.el_yapimi_bicak = 1; };

test("her hazırlık bir Taşpınar işine bağlı ve iş bitince (teşekkür alınınca) açılır", () => {
  for (const h of HAZIRLIKLAR) expect(QUESTS.some(q => q.id === h.gorev)).toBe(true);
  const s = newGame(cfg, 1); expect(hazirliklar(s)).toEqual([]);
  s.quests.t_firin = { status: "bitti", count: 1 }; s.teslim = [{ id: "t_firin" }];
  expect(hazirlikVar(s, "kor")).toBe(false);                     // Fadime'ye dönmeden köz yok
  s.teslim = []; expect(hazirlikVar(s, "kor")).toBe(true);
});

test("bileme: silah hasarı +%15, dört sahne aynı değeri okur (weaponSet)", () => {
  const s = newGame(cfg, 1); bicak(s); const once = weaponSet(cfg, s).dmg;
  bitir(s, "t_demir"); const sonra = weaponSet(cfg, s).dmg;
  expect(sonra / once).toBeCloseTo((1 + (s.attrs.demircilik?.level ?? 0) / 400 + BILEME_KAT) / (1 + (s.attrs.demircilik?.level ?? 0) / 400), 5);
  expect(weaponPower(s)).toBeCloseTo(sonra, 5);                  // barikat savaşı
  s.location = "yayla"; const n = createNobet(cfg, s, nobetSite("yayla")!, 1);
  const s0 = newGame(cfg, 1); bicak(s0); s0.location = "yayla"; const n0 = createNobet(cfg, s0, nobetSite("yayla")!, 1);
  expect(n.melee).toBeGreaterThan(n0.melee);                      // nöbet
});

test("Veli'nin kazığı: ilk barikatta, kuşatmada ve nöbette +1 kazık", () => {
  const s = newGame(cfg, 1); const k0 = barricadeCount(s), o0 = createSiege(cfg, s, SIEGES.ogretici, 1).budget;
  s.location = "yayla"; const n0 = structLeft(s, createNobet(cfg, s, nobetSite("yayla")!, 1)).barikat;
  bitir(s, "t_dulger");
  expect(barricadeCount(s)).toBe(k0 + TAHTA_KAZIK); expect(kazikSayisi(s)).toBe(TAHTA_KAZIK);
  expect(createSiege(cfg, s, SIEGES.ogretici, 1).budget).toBe(o0 + TAHTA_KAZIK);
  expect(structLeft(s, createNobet(cfg, s, nobetSite("yayla")!, 1)).barikat).toBe(n0 + TAHTA_KAZIK);
});

test("Fadime'nin közü meşaleyi bedava yapar; iz okuma keşfi zamansız yapar", () => {
  const s = newGame(cfg, 1); s.money = 0;
  expect(prepOptions(cfg, s).find(o => o.id === "torch")!.ok).toBe(false);
  expect(planCost(s, { ...DEFAULT_PLAN, scout: true }).minutes).toBe(30);
  bitir(s, "t_firin", "t_keci");
  const torch = prepOptions(cfg, s).find(o => o.id === "torch")!; expect(torch.ok).toBe(true); expect(torch.money).toBe(0);
  expect(planCost(s, { ...DEFAULT_PLAN, torch: true }).money).toBe(0);
  expect(planCost(s, { ...DEFAULT_PLAN, scout: true })).toMatchObject({ minutes: 0, energy: 0 });
  const adv = assessPlan(cfg, s, makeScenario(s, "mera", ["kurt", "kurt"]), DEFAULT_PLAN).map(a => a.text).join(" ");
  expect(adv).toMatch(/Fırının közü/); expect(adv).toMatch(/İz okuma/);
});

test("ödül penceresi hazırlığı bir kez söyler; Zehra iki merhem verir", () => {
  const s = newGame(cfg, 1); s.location = "zehra_evi";
  const r = completeQuest(cfg, s, "t_otlar"); expect(r.hazirlik?.ad).toBe("Zehra'nın merhemi"); expect(r.items.yara_merhemi).toBe(2);
  expect(completeQuest(cfg, s, "t_otlar").hazirlik).toBeUndefined();
});

/** Gece gezintisi (G16, gece, mera, iki kurt): saf oyuncu bekler, yanına geleni vurur. */
function geceOrani(prep: (s: GameState) => void, mesale: boolean, n = 240): number {
  let w = 0;
  for (let seed = 1; seed <= n; seed++) {
    const s = newGame(cfg, seed); for (const g of GOREVLER) { s.story.reached.push(g.tas); if (g.tas === "t_barikat") break; } bicak(s); s.money = 10; prep(s);
    const b = createBattle(cfg, s, "mera", ["kurt", "kurt"], seed * 31, undefined, { ...DEFAULT_PLAN, timing: "aksam", torch: mesale });
    for (let g = 0; b.phase === "player" && g < 80; g++) {
      const p = player(b); const e = enemies(b).sort((a, c) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, c.x, c.y))[0];
      if (dist(p.x, p.y, e.x, e.y) === 1) playerAttack(cfg, s, b, e);
      if (b.phase === "player") enemyTurn(cfg, s, b);
    }
    if (b.phase === "won") w++;
  }
  return w / n;
}
test("ölçü savaşı: gece gezintisi hazırlıksız zor, köyün hazırlığıyla belirgin kolay ama kesin değil", () => {
  const yok = geceOrani(() => {}, false), hepsi = geceOrani(s => bitir(s, "t_demir", "t_firin", "t_keci"), true);
  expect(yok).toBeLessThan(0.65);
  expect(hepsi).toBeGreaterThan(yok + 0.05);   // gece savaşında akşam yorgunluğu (engine/enerji.ts) farkı biraz daraltır
  expect(hepsi).toBeLessThan(0.85);
});

import { questList } from "../src/engine/quests";
import { nextStep } from "../src/engine/actions";
import { BASKINLAR } from "../src/engine/hazirlik";
test("kurt baskınları köy işlerinin arasına girer: sıradaki iş baskından sonra açılır", () => {
  for (const [q, ids] of Object.entries(BASKINLAR)) { const d = QUESTS.find(x => x.id === q)!; expect(d.battle).toBeTruthy(); for (const id of ids) expect(HAZIRLIKLAR.some(h => h.id === id)).toBe(true); }
  const s = newGame(cfg, 3); s.introDone = true; s.minute = 120; s.energy = 100;
  for (const q of ["mesaj", "agil_nobet", "kurt", "annenin_izi", "t_firin"]) s.quests[q] = { status: "bitti", count: 1 };
  s.story.reached = ["varis", "ilk_is", "donmus_kuzu", "suru", "iz", "t_firin"];
  const st = (id: string) => questList(s).find(v => v.def.id === id)!.status;
  expect(st("b_kapi")).toBe("yeni"); expect(st("t_degirmen")).toBe("kilitli");
  expect(nextStep(s)!.title).toBe("Fırının kapısı");
  s.quests.b_kapi = { status: "bitti", count: 1 }; expect(st("t_degirmen")).toBe("yeni");
});

import { createSiege as cs, placeBarricade, startWave, step, restBetween, SIEGES as SG, ARENA, type Siege } from "../src/engine/siege";
function barikatOrani(prep: (s: GameState) => void, n = 60): number {
  const CX = ARENA.w / 2, CY = ARENA.h / 2; let w = 0;
  for (let k = 1; k <= n; k++) {
    const s = newGame(cfg, k); bicak(s); for (const g of GOREVLER) { s.story.reached.push(g.tas); if (g.tas === "t_un") break; } prep(s); s.yapi = { kazik_barikat: { n: 1, lv: 1 } };
    const sg: Siege = cs(cfg, s, SG.ogretici, k * 7); const m = sg.budget;
    for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2 - Math.PI / 2; placeBarricade(s, sg, CX + Math.cos(a) * 14, CY + Math.sin(a) * 14, CX + Math.cos(a + 0.9) * 14, CY + Math.sin(a + 0.9) * 14); }
    for (let g = 0; g < 20 && sg.phase !== "won" && sg.phase !== "lost"; g++) { if (sg.phase === "rest") restBetween(s, sg); startWave(sg); for (let t = 0; t < 900 && sg.phase === "fight"; t++) step(cfg, s, sg, 0.1); }
    if (sg.phase === "won") w++;
  }
  return w / n;
}
test("ölçü savaşı: ilk barikat hazırlıksız çoğu kez kaybedilir, hazırlıkla ucu ucuna kazanılır", () => {
  const yok = barikatOrani(() => {}), hepsi = barikatOrani(s => bitir(s, "t_dulger", "t_demir"));
  expect(yok).toBeGreaterThan(0.15); expect(yok).toBeLessThan(0.5);
  expect(hepsi).toBeGreaterThan(yok + 0.15); expect(hepsi).toBeLessThan(0.8);
});

import { finishBattle, ILK_GECE, AYNI_GECE } from "../src/engine/combat";
test("aynı gece: ilk kurt savaşı kaydedilir, kıvılcımdan sonraki savaş onunla kıyaslanır", () => {
  expect(QUESTS.find(q => q.id === AYNI_GECE)!.after).toBe("kivilcim");
  const s = newGame(cfg, 4); const b1 = createBattle(cfg, s, "mera", ["kurt", "kurt"], 9, ILK_GECE);
  b1.phase = "won"; b1.turn = 14; b1.stats.dmgTaken = 21; finishBattle(cfg, s, b1);
  expect(s.story.flags.ilkGeceTur).toBe(14);
  const b2 = createBattle(cfg, s, "mera", ["kurt", "kurt"], 9, AYNI_GECE); b2.phase = "won"; b2.turn = 6; b2.stats.dmgTaken = 4;
  const r = finishBattle(cfg, s, b2); expect(r.text).toMatch(/İlk gece: 14 tur, 21 can kaybı\. Bu gece: 6 tur, 4 can kaybı\./);
});
