// Derin harabe (yan oyun): derinlik derinlik zorlaşan harabe, kamp, çanta riski, kayda yalnız rekor.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { createScav, stepScav, leave, finishScav, siteRule, atStairs, descend, type ScavResult } from "../src/engine/scavenge";
import { maxHp } from "../src/engine/combat";
import { derinSite, derinBaslat, derinHazirla, derinSonuc, derinSoluklan, derinIn, derinCik, derinKaydet, derinPuan, derinEtkin, bekcibasiDerin, cantaDeger, KAMP_SIFA } from "../src/engine/derin-harabe";

const sonuc = (o: Partial<ScavResult>): ScavResult => ({ level: 1, learned: [], result: "exit", items: {}, lostItems: {}, money: 0, dropped: {}, minutes: 0, gains: {}, kills: 0, waves: 0, searched: 0, weaponParts: [], progress: { done: 0, total: 1 }, ...o });

test("ilk iki derinlik giriş katı (tek kat, az kurt, kural yok); sonra derinlik arttıkça büyür ve sertleşir", () => {
  const g1 = derinSite(1), g2 = derinSite(2), a = derinSite(3), b = derinSite(8);
  expect(g1.floors).toBe(1); expect(g1.guards).toBeLessThan(a.guards + 1); expect(g1.raidSize).toBe(1); expect(g2.guards).toBeLessThanOrEqual(a.guards);
  for (const x of [g1, g2]) { expect(x.foes).toEqual(["kurt"]); expect(siteRule(x)).toBeUndefined(); }
  expect(b.floors).toBeGreaterThan(a.floors); expect(b.rooms).toBeGreaterThan(a.rooms); expect(b.guards).toBeGreaterThan(a.guards); expect(b.tier).toBeGreaterThan(a.tier);
  expect(a.foes).toEqual(["kurt"]); expect(derinSite(6).foes).toContain("haydut"); expect(derinSite(9).foes).toContain("muhafiz");
  expect(siteRule(derinSite(3))).toBeUndefined();
  for (const d of [4, 5, 6, 7]) expect(siteRule(derinSite(d))).toBeTruthy();
  expect(derinEtkin(1)).toBe(1); expect(derinEtkin(3)).toBe(1); expect(bekcibasiDerin(5)).toBe(false); expect(bekcibasiDerin(7)).toBe(true); expect(bekcibasiDerin(12)).toBe(true);
  for (let d = 1; d <= 12; d++) { const x = derinSite(d); expect(x.floors).toBeLessThanOrEqual(5); expect(x.rooms).toBeLessThanOrEqual(7); }
});

test("koşu kaydın kopyasıyla: ana kayıt değişmez; 7. derinlikte bekçibaşı", () => {
  const s = newGame(cfg, 3); s.hp = 2; const once = JSON.stringify(s);
  const k = derinBaslat(cfg, s); expect(k.s.hp).toBe(maxHp(cfg, k.s));
  const n = createScav(cfg, k.s, derinHazirla(k), 7, { kind: "yumruk" }); n.raidT = 999;
  for (let i = 0; i < 40; i++) stepScav(n, 0.05);
  leave(n); finishScav(cfg, k.s, n); expect(JSON.stringify(s)).toBe(once);
  expect(n.level).toBe(1); expect(n.foes.some(f => f.boss)).toBe(false);
  k.derinlik = 7; const n5 = createScav(cfg, k.s, derinHazirla(k), 7, { kind: "yumruk" });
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
  const para = s.money, deri = s.inventory.deri ?? 0;
  const a = derinKaydet(cfg, s, k); expect(a).toMatchObject({ puan: p, rekor: true, sayildi: true, buyuk: 0 }); expect(s.derin).toEqual({ enIyi: p, enDerin: 2, kosu: 1, buyukDerin: 0 });
  expect(s.money).toBe(para + 2); expect((s.inventory.deri ?? 0) + (s.emanet?.deri ?? 0)).toBe(deri + 1);   // çantadan yalnız bir eşya, derinlik kadar bakır
  const k2 = derinBaslat(cfg, s); derinSonuc(k2, sonuc({ result: "dead" })); const b = derinKaydet(cfg, s, k2); expect(b.rekor).toBe(false); expect(b.sayildi).toBe(false); expect(s.derin!.kosu).toBe(2);
});

test("5. derinliği ilk geçişte büyük ödül hakkı; bir daha aynı eşikte yok", () => {
  const s = newGame(cfg, 6); const k = derinBaslat(cfg, s); k.derinlik = 6; k.faz = "kamp"; derinCik(k);
  expect(derinKaydet(cfg, s, k).buyuk).toBe(1); expect(s.buyukBekleyen).toBe(1);
  const k2 = derinBaslat(cfg, s); k2.derinlik = 7; k2.faz = "kamp"; derinCik(k2); expect(derinKaydet(cfg, s, k2).buyuk).toBe(0);
});

test("aşağı inen merdiven: yalnız derin harabede, zemin katın sağ ucunda; inince sonuç asagi işaretli, oyundan çıkmadan sıradaki derinlik", () => {
  const k = derinBaslat(cfg, newGame(cfg, 3)); const n = createScav(cfg, k.s, derinHazirla(k), 7);
  expect(n.asagiX).toBeGreaterThan(n.w / 2); expect(createScav(cfg, newGame(cfg, 3), derinSite(1).id === "derin" ? { ...derinSite(1), asagi: false } : derinSite(1), 7).asagiX).toBeUndefined();
  expect(atStairs(n)).toBe(false); expect(descend(n)).toBe(false);   // girişteyken değil
  n.px = n.asagiX!; expect(atStairs(n)).toBe(true); expect(descend(n)).toBe(true); expect(n.phase).toBe("over");
  const r = finishScav(cfg, k.s, n); expect(r.asagi).toBe(true); expect(r.result).toBe("exit");
  derinSonuc(k, r); expect(k.faz).toBe("kamp"); derinIn(k); expect(k.derinlik).toBe(2);
});
