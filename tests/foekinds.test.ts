// Harabede kurt çeşitleri: hızlı (sıçrar), ağır (geç ama sert vurur), kalın postlu (yakın vuruş ve ok az işler).
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { createScav, stepScav, scavSite, type Scav, type SFoe } from "../src/engine/scavenge";
import { FOE_KINDS, rollKind, withKind } from "../src/engine/foekinds";

const fresh = () => { const s = newGame(cfg, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; return s; };
const run = (n: Scav, sec: number) => { for (let t = 0; t < sec / 0.05 && n.phase === "play"; t++) stepScav(n, 0.05); };
const wolf = (x: number, o: Partial<SFoe> = {}): SFoe => ({ id: 9, def: "kurt", x, floor: 0, hp: 500, max: 500, speed: 14, dmg: 5, cd: 0, human: false, climbT: 0, toFloor: 0, hitT: 0, root: 0, slow: 0, burn: 0, ...o });
const mk = () => { const n = createScav(cfg, fresh(), scavSite("koru_kulube")!, 3, { kind: "yumruk" }); n.foes = []; n.px = 50; return n; };

test("çeşit yalnız kurtlarda çıkar; derinleştikçe sıklaşır; çarpanlar uygulanır", () => {
  expect(rollKind("haydut", 0, 1)).toBeUndefined();
  expect(rollKind("kurt", 0.99, 1)).toBeUndefined();
  const kinds = new Set([0.02, 0.2, 0.3].map(r => rollKind("kurt", r, 1)));
  expect(kinds.has("hizli")).toBe(true); expect(kinds.has("agir")).toBe(true); expect(kinds.has("kalin")).toBe(true);
  const hits = (lv: number) => Array.from({ length: 100 }, (_, i) => rollKind("kurt", i / 100, lv)).filter(Boolean).length;
  expect(hits(5)).toBeGreaterThan(hits(1));
  const f = withKind(wolf(10, { hp: 100, max: 100 }), "agir");
  expect(f.hp).toBeCloseTo(230); expect(f.speed).toBeLessThan(14); expect(f.dmg).toBeCloseTo(9.5); expect(f.kind).toBe("agir");
});

test("harabede çeşitli kurtlar çıkar ve baskın kurtlarında da", () => {
  const seen = new Set<string>();
  for (let sd = 1; sd < 40; sd++) { const n = createScav(cfg, fresh(), scavSite("koru_kule")!, sd, { kind: "yumruk" }); for (const f of n.foes) if (f.kind) seen.add(f.kind); }
  expect(seen.size).toBeGreaterThanOrEqual(2);
});

test("ağır kurt: saldırı hazırlığı uzun (0,85 sn), vuruşu sert; hızlı kurt kısa hazırlanır", () => {
  expect(FOE_KINDS.agir.wind).toBeGreaterThan(FOE_KINDS.hizli.wind * 3);
  const n = mk(); n.px = 50; const f = withKind(wolf(54, { dmg: 10, hp: 1e6, max: 1e6 }), "agir"); n.foes.push(f);
  const hp0 = n.hp; run(n, 0.35); expect(n.hp).toBe(hp0);          // hâlâ hazırlanıyor
  expect(f.wind ?? 0).toBeGreaterThan(0);
  run(n, 1.2); expect(n.hp).toBeLessThan(hp0);                       // sonunda vurdu
});

test("hızlı kurt uzaktan atılır: hazırlık sinyali sonra kısa sıçrayış", () => {
  const n = mk(); n.px = 50; const f = withKind(wolf(50 + 22, { speed: 14, hp: 1e6, max: 1e6, dmg: 0 }), "hizli"); n.foes.push(f);
  run(n, 0.1); expect(f.lungeW ?? 0).toBeGreaterThan(0); expect(f.wind ?? 0).toBeGreaterThan(0);   // "!" görünür
  const x0 = f.x; run(n, 0.7); expect(x0 - f.x).toBeGreaterThan(8);   // sıçrama anında sahne yavaşladığı için biraz daha uzun sürer                                  // sıçradı
});

test("kalın postlu: yakın vuruş az işler, ateş (yanma) tam işler", () => {
  const n = mk(); n.melee = 20; n.px = 50;
  const plain = wolf(54, { id: 1, hp: 1e6, max: 1e6, speed: 0, dmg: 0, cd: 99 }); const thick = withKind(wolf(46, { id: 2, hp: 1e6, max: 1e6, speed: 0, dmg: 0, cd: 99 }), "kalin"); thick.hp = thick.max = 1e6;
  n.foes.push(plain); n.foes.push(thick);
  n.face = 1; run(n, 1.0); const dPlain = 1e6 - plain.hp; expect(dPlain).toBeGreaterThan(0);
  n.foes = [thick]; thick.hp = thick.max; n.face = -1; run(n, 1.0); const dThick = 1e6 - thick.hp;
  expect(dThick).toBeGreaterThan(0); expect(dThick).toBeLessThan(dPlain * 0.8);
  thick.hp = thick.max; thick.burn = 3; n.foes = [thick]; n.px = 20; run(n, 1); expect(1e6 - thick.hp).toBeGreaterThan(0);   // yanma direnci aşar
});
