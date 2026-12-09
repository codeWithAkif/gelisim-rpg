// Yolda karşına çıkanların bedeli ve hatırası: kayıp, emanet bakır, cebe konan bakır, yaşlı kadın, ıslanma, yolda kalan kurt, risk notu.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { maxHp } from "../src/engine/combat";
import { sleepAt } from "../src/engine/rest";
import { yolKaybi, yolOf, koyeVaris, yolKurdu, secimRiski, KAYIP, ISLAK } from "../src/engine/yol";
import { startJourney } from "../src/engine/journey";

test("yolda yenilmek: çantadan bir şey düşer, yara uykuya kadar en yüksek canı düşürür, bir saat gider", () => {
  const s = newGame(cfg, 3); s.inventory = { ekmek: 2 }; const m0 = maxHp(cfg, s); const dk = s.minute;
  const t = yolKaybi(cfg, s, 1); expect(t).toMatch(/düştü/);
  expect(s.inventory.ekmek).toBe(1); expect(s.minute).toBe(dk + KAYIP.dakika);
  expect(maxHp(cfg, s)).toBeLessThan(m0); expect(maxHp(cfg, s)).toBeCloseTo(m0 * KAYIP.yaraCan, -1);
  s.location = "koy_meydani"; s.quests.kurt = { status: "bitti", count: 1 }; s.quests.mesaj = { status: "bitti", count: 1 };
  expect("error" in sleepAt(cfg, s, "lodging")).toBe(false); expect(maxHp(cfg, s)).toBe(m0);
});

test("ıslak uyuyan üşür: konakta kurursun, açıkta sabah enerjin düşük", () => {
  const a = newGame(cfg, 3); a.location = "koy_meydani"; a.quests.kurt = { status: "bitti", count: 1 }; a.quests.mesaj = { status: "bitti", count: 1 };
  const b = newGame(cfg, 3); b.location = "koy_meydani";
  const c = newGame(cfg, 3); c.location = "koy_meydani";
  yolOf(a).islak = 1; yolOf(b).islak = 1;
  sleepAt(cfg, a, "lodging"); sleepAt(cfg, b, "open"); sleepAt(cfg, c, "open");
  expect(a.yol?.islak).toBeUndefined(); expect(b.yol?.islak).toBeUndefined();
  expect(c.energy - b.energy).toBeGreaterThanOrEqual(ISLAK.enerji - 1);
});

test("köye varınca: emanet bakır teslim edilir (güven), yaşlı kadın ekmek verir; cebe konan bakırın sahibi bazen sorar", () => {
  const s = newGame(cfg, 3); s.location = "koy_meydani"; yolOf(s).emanet = 3; yolOf(s).yasli = s.day;
  const g0 = s.rep?.taspinar?.guven ?? 0; const e0 = s.inventory.ekmek ?? 0;
  const out = koyeVaris(cfg, s); expect(out.length).toBe(2);
  expect((s.rep?.taspinar?.guven ?? 0)).toBeGreaterThan(g0); expect(s.inventory.ekmek ?? 0).toBe(e0 + 1); expect(s.yol?.emanet).toBeUndefined();
  let sordu = 0; for (let k = 1; k <= 40; k++) { const t = newGame(cfg, k); t.location = "koy_meydani"; yolOf(t).bakirAldi = t.day; if (koyeVaris(cfg, t).length) sordu++; }
  expect(sordu).toBeGreaterThan(8); expect(sordu).toBeLessThan(32);
  const u = newGame(cfg, 3); u.location = "yayla"; yolOf(u).emanet = 3; expect(koyeVaris(cfg, u)).toEqual([]);
});

test("geri çekildiğin kurt yolda kalır: aynı yolda üç gün içinde kurt çıkma ihtimali yüksek", () => {
  const s = newGame(cfg, 3); s.location = "koy_meydani"; s.quests.mesaj = { status: "bitti", count: 1 };
  (yolOf(s).kurt ??= {})["koy_meydani>yayla"] = s.day; expect(yolKurdu(s, "yayla", "koy_meydani")).toBe(true);
  let kurtlu = 0, n = 0; for (let i = 0; i < 40; i++) { s.journey = undefined; s.location = "koy_meydani"; if (startJourney(cfg, s, "yayla", 1000 + i * 7919).ok) { n++; if (s.journey!.events.some(e => e.id === "kurt")) kurtlu++; } }
  expect(n).toBeGreaterThan(0);
  const t = newGame(cfg, 3); t.location = "koy_meydani"; t.quests.mesaj = { status: "bitti", count: 1 };
  let once = 0; for (let i = 0; i < 40; i++) { t.journey = undefined; t.location = "koy_meydani"; if (startJourney(cfg, t, "yayla", 1000 + i * 7919).ok && t.journey!.events.some(e => e.id === "kurt")) once++; }
  expect(kurtlu).toBeGreaterThanOrEqual(once);
  s.day += 5; expect(yolKurdu(s, "yayla", "koy_meydani")).toBe(false);
});

test("seçimden önce risk görünür", () => {
  const s = newGame(cfg, 3);
  expect(secimRiski(s, "kurt", "geri")).toMatch(/%\d+/); expect(secimRiski(s, "saganak", "devam")).toMatch(/Islan/);
  expect(secimRiski(s, "kurt", "savas")).toMatch(/düşer/); expect(secimRiski(s, "elma", "topla")).toBeUndefined();
});
