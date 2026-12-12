// Gün yorgunluğu ve mola: enerji tavanı saate göre düşer, mola ve yemek tavana kadar doldurur, uyku sıfırlar.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { enerjiTavani, molaKazanci, tavanaUy } from "../src/engine/enerji";
import { yor } from "../src/engine/yemek";
import { rest } from "../src/engine/rest";
import { sleep } from "../src/engine/progression";
import { placeActions } from "../src/engine/actions";

const saatte = (h: number) => { const s = newGame(cfg, 5); s.introDone = true; s.minute = (h - 6) * 60; return s; };

test("tavan: sabah 100, öğleden sonra hafif, akşam ağır; Kış alçak, Yaz yüksek", () => {
  expect(enerjiTavani(saatte(8))).toBe(100);
  expect(enerjiTavani(saatte(14))).toBeLessThan(100); expect(enerjiTavani(saatte(14))).toBeGreaterThan(85);
  expect(enerjiTavani(saatte(20))).toBeLessThan(70);
  expect(enerjiTavani(saatte(23))).toBeLessThan(50);
  const k = saatte(20); k.zorluk = "kis"; const y = saatte(20); y.zorluk = "yaz";
  expect(enerjiTavani(k)).toBeLessThan(enerjiTavani(saatte(20))); expect(enerjiTavani(y)).toBeGreaterThan(enerjiTavani(saatte(20)));
});

test("öğlen yorulan mola ile toparlanır; akşam mola tavanı aşamaz", () => {
  const s = saatte(13); s.energy = 16; s.satiety = 80;
  const r = rest(cfg, s, 30); if ("error" in r) throw new Error(r.error);
  expect(s.energy).toBeGreaterThan(45); expect(s.energy).toBeLessThanOrEqual(enerjiTavani(s));
  const a = saatte(21); a.energy = 20; a.satiety = 80;
  rest(cfg, a, 120); expect(a.energy).toBeLessThanOrEqual(enerjiTavani(a)); expect(a.energy).toBeLessThan(60);
  // aç iken mola yarı hızda
  const ac = saatte(13); ac.energy = 16; ac.satiety = 5; const tok = saatte(13); tok.energy = 16; tok.satiety = 80;
  expect(molaKazanci(ac, 30, true)).toBeLessThan(molaKazanci(tok, 30, true));
});

test("gün ilerleyince enerji tavana çöker, uyku sabah tavanını geri verir", () => {
  const s = saatte(9); s.energy = 95; s.minute = (22 - 6) * 60; tavanaUy(s); expect(s.energy).toBe(enerjiTavani(s));
  yor(s, -50); expect(s.energy).toBe(enerjiTavani(s));   // dinlenme de tavanı aşmaz
  s.satiety = 80; sleep(cfg, s, 1); expect(s.energy).toBeGreaterThan(90);
});

test("yer kartında Mola ver: yorgunken görünür, dinçken görünmez", () => {
  const s = saatte(13); s.energy = 20;
  expect(placeActions(cfg, s, s.location).some(a => a.act === "mola")).toBe(true);
  s.energy = enerjiTavani(s); expect(placeActions(cfg, s, s.location).some(a => a.act === "mola")).toBe(false);
});
