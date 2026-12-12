// Savaşta oyuncunun durum etkileri (engine/etkiler.ts): dört sahne aynı listeyi gösterir.
import { test, expect } from "vitest";
import { oyuncuEtkileri, YORGUN } from "../src/engine/etkiler";
import { KANAMA } from "../src/engine/curve";

test("kanama, yanma, savunma ve yorgunluk etkisi doğru çıkar; etkisiz oyuncuda liste boş", () => {
  expect(oyuncuEtkileri({})).toEqual([]);
  const k = oyuncuEtkileri({ kanama: 3, turla: false });
  expect(k.map(e => e.id)).toEqual(["kanama"]); expect(k[0].deger).toBe("−3"); expect(k[0].not).toContain(String(KANAMA.saniye));
  expect(oyuncuEtkileri({ kanama: 2, turla: true })[0].not).toMatch(/tur/);
  expect(oyuncuEtkileri({ yaniyor: true, savunma: true, enerji: YORGUN - 1 }).map(e => e.id)).toEqual(["yaniyor", "savunma", "yorgun"]);
  expect(oyuncuEtkileri({ enerji: YORGUN }).length).toBe(0);
  expect(oyuncuEtkileri({ savunma: true })[0].kotu).toBe(false);
});

test("nöbet: kuşatma, ok ve yüksek kule etkileri", async () => {
  const { OK_AZ } = await import("../src/engine/etkiler");
  expect(oyuncuEtkileri({ dipte: 2 }).map(e => [e.id, e.deger])).toEqual([["kusatma", "2"]]);
  expect(oyuncuEtkileri({ ok: 0 })[0].id).toBe("ok");
  expect(oyuncuEtkileri({ ok: OK_AZ })[0].deger).toBe(String(OK_AZ));
  expect(oyuncuEtkileri({ ok: OK_AZ + 1 })).toEqual([]);
  const y = oyuncuEtkileri({ yuksek: 4.2 })[0]; expect(y.id).toBe("yuksek"); expect(y.kotu).toBe(false);
});
