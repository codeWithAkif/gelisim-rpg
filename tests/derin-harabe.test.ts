// Derin harabe (yan oyun): derinlik derinlik zorlaşan harabe, kamp, çanta riski, kayda yalnız rekor.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { createScav, stepScav, leave, finishScav, siteRule, type ScavResult } from "../src/engine/scavenge";
import { maxHp } from "../src/engine/combat";
import { derinSite, derinBaslat, derinHazirla, derinSonuc, derinSoluklan, derinIn, derinCik, derinKaydet, derinPuan, cantaDeger, KAMP_SIFA } from "../src/engine/derin-harabe";

const sonuc = (o: Partial<ScavResult>): ScavResult => ({ level: 1, learned: [], result: "exit", items: {}, lostItems: {}, money: 0, dropped: {}, minutes: 0, gains: {}, kills: 0, waves: 0, searched: 0, weaponParts: [], progress: { done: 0, total: 1 }, ...o });

test("derinlik arttıkça harabe büyür ve sertleşir; katlar sırayla kural alır", () => {
  const a = derinSite(1), b = derinSite(6);
  expect(b.floors).toBeGreaterThan(a.floors); expect(b.rooms).toBeGreaterThan(a.rooms); expect(b.guards).toBeGreaterThan(a.guards); expect(b.tier).toBeGreaterThan(a.tier);
  expect(a.foes).toEqual(["kurt"]); expect(derinSite(4).foes).toContain("haydut"); expect(derinSite(7).foes).toContain("muhafiz");
  expect(siteRule(derinSite(1))).toBeUndefined();
  for (const d of [2, 3, 4, 5]) expect(siteRule(derinSite(d))).toBeTruthy();
  for (let d = 1; d <= 12; d++) { const x = derinSite(d); expect(x.floors).toBeLessThanOrEqual(5); expect(x.rooms).toBeLessThanOrEqual(7); }
});

test("koşu kaydın kopyasıyla: ana kayıt değişmez; 5. derinlikte bekçibaşı", () => {
  const s = newGame(cfg, 3); s.hp = 2; const once = JSON.stringify(s);
  const k = derinBaslat(cfg, s); expect(k.s.hp).toBe(maxHp(cfg, k.s));
  const n = createScav(cfg, k.s, derinHazirla(k), 7, { kind: "yumruk" }); n.raidT = 999;
  for (let i = 0; i < 40; i++) stepScav(n, 0.05);
  leave(n); finishScav(cfg, k.s, n); expect(JSON.stringify(s)).toBe(once);
  expect(n.level).toBe(1); expect(n.foes.some(f => f.boss)).toBe(false);
  k.derinlik = 5; const n5 = createScav(cfg, k.s, derinHazirla(k), 7, { kind: "yumruk" });
  expect(n5.level).toBe(5); expect(n5.foes.some(f => f.boss)).toBe(true);
});

test("çıkınca çanta birikir, kampta soluklanılır; ölünce iniş biter ve bütün çanta gider", () => {
  const k = derinBaslat(cfg, newGame(cfg, 5));
  derinSonuc(k, sonuc({ items: { deri: 2 }, money: 4, kills: 3, searched: 5 })); expect(k.faz).toBe("kamp");
  expect(k.canta).toEqual({ deri: 2 }); expect(k.bakir).toBe(4);
  const m = maxHp(cfg, k.s); k.s.hp = 1; expect(derinSoluklan(cfg, k)).toBe(Math.round(m * KAMP_SIFA));
  derinIn(k); expect(k.derinlik).toBe(2); expect(k.faz).toBe("in");
  derinSonuc(k, sonuc({ items: { deri: 1, ip: 1 }, money: 2 })); expect(k.canta).toEqual({ deri: 3, ip: 1 }); expect(k.bakir).toBe(6);
  derinIn(k); derinSonuc(k, sonuc({ result: "dead", lostItems: { ok: 3 } }));
  expect(k.faz).toBe("bitti"); expect(k.sonuc).toBe("oldu"); expect(k.canta).toEqual({}); expect(k.bakir).toBe(0);
  expect(k.kayip).toEqual({ canta: { deri: 3, ip: 1, ok: 3 }, bakir: 6 });
  expect(derinPuan(cfg, k)).toBe(10);   // yalnız (derinlik − 1) × 5
});

test("yukarı çıkan çantayı kurtarır; rekor kayda yazılır", () => {
  const s = newGame(cfg, 6); const k = derinBaslat(cfg, s);
  derinSonuc(k, sonuc({ items: { deri: 2 }, money: 5 })); derinIn(k); derinSonuc(k, sonuc({ money: 3 })); derinCik(k);
  expect(k.sonuc).toBe("cikti"); const p = derinPuan(cfg, k); expect(p).toBe(20 + cantaDeger(cfg, { deri: 2 }, 8));
  expect(derinKaydet(cfg, s, k)).toEqual({ puan: p, rekor: true }); expect(s.derin).toEqual({ enIyi: p, enDerin: 2, kosu: 1 });
  const k2 = derinBaslat(cfg, s); derinSonuc(k2, sonuc({ result: "dead" })); expect(derinKaydet(cfg, s, k2).rekor).toBe(false); expect(s.derin!.kosu).toBe(2);
});
