// Yer kartı: buradayken ne yapılabileceği İşler'e gitmeden görünür.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { placeActions, nextHint } from "../src/engine/actions";
import { acceptQuest } from "../src/engine/quests";

test("yaylada: Hasan'ın işi üstlenilir, tırmanma çalışılır; arama Zehra'dan sonra açılır", () => {
  const s = newGame(cfg, 1);
  const a = placeActions(cfg, s, "yayla");
  expect(a.find(x => x.act === "accept")?.id).toBe("mesaj");
  expect(a.some(x => x.act === "search")).toBe(false);
  s.story.reached.push("iz"); expect(placeActions(cfg, s, "yayla").some(x => x.act === "search")).toBe(true); s.story.reached.pop();
  expect(a.some(x => x.act === "session-pick" && x.id === "tirmanma")).toBe(true);
  acceptQuest(s, "mesaj");
  expect(placeActions(cfg, s, "yayla").some(x => x.act === "accept" && x.id === "mesaj")).toBe(false);
  // iş başka yerde: kart sıradaki işi gösterir
  expect(nextHint(s)).toMatchObject({ act: "show-place", id: "koy_meydani" });
  const m = placeActions(cfg, s, "koy_meydani");
  expect(m[0]).toMatchObject({ act: "walk", id: "mesaj", primary: true });
  expect(m.some(x => x.act === "market")).toBe(true);
});

test("yol azığı: Hasan ekmekle peyniri iş alınırken verir, Esme'ye varınca değil; bir kez", async () => {
  const { acceptQuest, completeQuest } = await import("../src/engine/quests");
  const { newGame } = await import("../src/engine/state"); const { config } = await import("../src/engine/config");
  const s = newGame(config, 7); const e0 = s.inventory.ekmek ?? 0, p0 = s.inventory.peynir ?? 0;
  expect(acceptQuest(s, "mesaj")).toMatch(/Hasan/);
  expect(s.inventory.ekmek).toBe(e0 + 1); expect(s.inventory.peynir).toBe(p0 + 1);
  expect(acceptQuest(s, "mesaj")).toBeUndefined(); expect(s.inventory.ekmek).toBe(e0 + 1);   // ikinci kez vermez
  const r = completeQuest(config, s, "mesaj"); expect(Object.keys(r.items)).toHaveLength(0); expect(s.inventory.ekmek).toBe(e0 + 1);
});
