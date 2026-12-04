// Dostluk: yardım ettikçe artar; ustanın ders ücreti iner, 10'da bedava olur.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { dostArttir, dostluk, dersCarpan, dersUcreti } from "../src/engine/dostluk";
import { acceptQuest, completeQuest } from "../src/engine/quests";
import { NPCS } from "../src/content/world";

test("dostluk 10'u aşmaz; eşiklerde ücret %25, %50 iner, 10'da bedava", () => {
  const s = newGame(cfg, 1); const kemal = NPCS.find(n => n.id === "kemal")!;
  expect(dersCarpan(s, "kemal")).toBe(1); expect(dersUcreti(s, kemal)).toBe(2);
  dostArttir(s, "kemal", 3); expect(dersCarpan(s, "kemal")).toBe(0.75);
  dostArttir(s, "kemal", 3); expect(dersCarpan(s, "kemal")).toBe(0.5); expect(dersUcreti(s, kemal)).toBe(1);
  dostArttir(s, "kemal", 50); expect(dostluk(s, "kemal")).toBe(10); expect(dersUcreti(s, kemal)).toBe(0);
});

test("görev bitirmek görevi verenle dostluğu artırır", () => {
  const s = newGame(cfg, 1); acceptQuest(s, "t_demir"); completeQuest(cfg, s, "t_demir");
  expect(dostluk(s, "kemal")).toBe(2); expect(dostluk(s, "nuri")).toBe(0);
});
