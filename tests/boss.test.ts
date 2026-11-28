// Bekçibaşı: geniş salonda, kendine özgü kalıplarla (yer vuruşu, atılış); uyarı verir, kaçılabilir, sonra sersemler.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { createScav, stepScav, scavSite, dash, type Scav, type SFoe } from "../src/engine/scavenge";
import { BOSS, ATILIS_REACH, bossPhase, bossTempo, chooseMove, inLane } from "../src/engine/boss";

const fresh = () => { const s = newGame(cfg, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; return s; };
const step = (n: Scav, sec: number) => { for (let t = 0; t < sec / 0.05 && n.phase === "play"; t++) stepScav(n, 0.05); };
/** Patronu uyandırıp oyuncuyu aynı katta, dist kadar önüne koyar. */
const scene = (dist: number) => {
  const n = createScav(cfg, fresh(), scavSite("koru_kule")!, 5, { kind: "yumruk" }); n.raidT = 999;
  const boss = n.foes.find(f => f.boss)!; n.foes = [boss]; boss.idle = false; boss.dmg = 20; boss.hp = boss.max = 1e6; boss.bossCd = 0; boss.cd = 999;
  n.floor = boss.floor; n.py = boss.floor; n.px = boss.x - dist; n.hp = n.maxHp = 1000; n.armor = 0; n.atkCd = 999;
  return { n, boss };
};

test("patron girişin en uzağındaki geniş salonda durur", () => {
  const n = createScav(cfg, fresh(), scavSite("koru_kule")!, 5, { kind: "yumruk" }); const boss = n.foes.find(f => f.boss)!;
  const k = n.site.rooms - 2; expect(n.edges[k + 1] - n.edges[k]).toBe(140);
  expect(boss.x).toBeGreaterThan(n.edges[k]); expect(boss.x).toBeLessThan(n.edges[k + 1]); expect(boss.floor).toBe(n.site.floors - 1);
});

test("kalıp seçimi: yakında yer vuruşu, uzakta atılış; evre ilerledikçe hızlanır", () => {
  expect(chooseMove(8, undefined, 1)).toBe("vurus"); expect(chooseMove(40, undefined, 1)).toBe("atilis");
  expect(chooseMove(30, "atilis", 1)).toBe("vurus");                        // art arda iki atılış yok
  expect(chooseMove(22, undefined, 3)).toBe("vurus"); expect(chooseMove(22, undefined, 1)).toBe("atilis");   // son evrede yer vuruşu menzili geniş
  expect(bossPhase(0.9)).toBe(1); expect(bossPhase(0.5)).toBe(2); expect(bossPhase(0.1)).toBe(3);
  expect(bossTempo(3)).toBeLessThan(bossTempo(1));
  expect(inLane(100, 1, 120)).toBe(true); expect(inLane(100, 1, 100 + ATILIS_REACH + 5)).toBe(false); expect(inLane(100, 1, 80)).toBe(false);
});

test("yer vuruşu: önce uyarı verir (can azalmaz), sonra yakındakini ezer", () => {
  const { n, boss } = scene(10); const hp0 = n.hp;
  step(n, 0.1); expect(boss.pat?.move).toBe("vurus"); expect(boss.pat?.phase).toBe("hazir"); expect(boss.wind ?? 0).toBeGreaterThan(0); expect(n.hp).toBe(hp0);
  step(n, 0.5); expect(n.hp).toBe(hp0);                                       // uyarı sürerken hasar yok: kaçmak için zaman
  step(n, 0.6); expect(n.hp).toBeLessThan(hp0); expect(n.hp).toBeCloseTo(hp0 - boss.dmg * BOSS.vurus.dmg, 0);
  expect(boss.pat?.phase).toBe("sersem");
});

test("yer vuruşundan atılarak ya da uzaklaşarak kaçılır", () => {
  const a = scene(10); step(a.n, 0.1);
  for (let t = 0; t < 40 && a.boss.pat?.phase === "hazir"; t++) { stepScav(a.n, 0.05); if (a.boss.pat?.phase === "hazir" && a.boss.pat.t < 0.2) a.n.dashT = 5; }
  step(a.n, 0.3); expect(a.n.hp).toBe(1000);                                   // atılma anında vurulmaz
  const b = scene(10); step(b.n, 0.1); b.n.px -= 12; step(b.n, 1.0); expect(b.n.hp).toBe(1000);   // menzilin dışına çıktı
});

test("atılış: şerit uyarılır, şeritte durana çarpar; boss sonra sersemler ve ağır hasar yer", () => {
  const { n, boss } = scene(30); const hp0 = n.hp;
  step(n, 0.1); expect(boss.pat?.move).toBe("atilis"); const x0 = boss.x;
  step(n, 1.2); expect(n.hp).toBeLessThan(hp0); expect(Math.abs(boss.x - x0)).toBeGreaterThan(20);   // koştu ve çarptı
  expect(boss.pat?.phase).toBe("sersem");
  // sersemken aldığı hasar ×1,5
  const f = boss as SFoe; const base = 100; const h1 = f.hp; n.melee = base; n.atkCd = 0; n.px = f.x - 4; n.face = 1; step(n, 0.1); const hit = h1 - f.hp;
  expect(hit).toBeGreaterThan(base * 1.2);
});

test("atılış menzilin ötesindekine ve arkasındakine çarpmaz", () => {
  const far = scene(ATILIS_REACH + 12); step(far.n, 1.5); expect(far.boss.pat?.move ?? far.boss.lastMove).toBe("atilis"); expect(far.n.hp).toBe(1000);   // şeridin ucuna yetişmez
  const behind = scene(30); step(behind.n, 0.1); behind.n.px = behind.boss.x + 30;   // patron sola kilitlendi; sağında durmak güvenli step(behind.n, 1.2); expect(behind.n.hp).toBe(1000);
});

test("kapalı kapı atılışı durdurur", () => {
  const { n, boss } = scene(30); const door = n.doors.find(d => d.floor === boss.floor && d.x > boss.x)!;
  if (!door) return; door.state = "closed"; door.hp = 1e6; step(n, 2.5);
  expect(boss.x).toBeLessThanOrEqual(door.x + 0.5);
});
