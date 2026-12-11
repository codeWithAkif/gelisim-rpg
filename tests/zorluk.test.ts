// Zorluk (mevsim): Güz eski oyunla aynı; Yaz/Bahar kolay, Kış sert. Dört sahne aynı kuralı okur (engine/zorluk.ts).
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { zorluk, dusmanSayisi, yenilgiCan, ZORLUKLAR, ZORLUK_SIRA } from "../src/engine/zorluk";
import { createBattle } from "../src/engine/combat";
import { createSiege, SIEGES } from "../src/engine/siege";
import { aciktir, yor } from "../src/engine/yemek";
import { skillEase } from "../src/engine/timing";

const mevsimli = (z?: "yaz" | "bahar" | "guz" | "kis") => { const s = newGame(cfg, 3); s.introDone = true; if (z) s.zorluk = z; return s; };

test("eski kayıt Güz sayılır ve Güz'ün bütün çarpanları 1", () => {
  expect(zorluk(newGame(cfg, 1)).id).toBe("guz");
  const g = ZORLUKLAR.guz; expect([g.hasar, g.can, g.sayi, g.aclik]).toEqual([1, 1, 1, 1]); expect(g.pay).toBe(0);
  expect(ZORLUK_SIRA).toEqual(["yaz", "bahar", "guz", "kis"]);
  // sıra tutarlı: her mevsim bir öncekinden sert
  for (let i = 1; i < 4; i++) { const a = ZORLUKLAR[ZORLUK_SIRA[i - 1]], b = ZORLUKLAR[ZORLUK_SIRA[i]]; expect(b.hasar).toBeGreaterThan(a.hasar); expect(b.can).toBeGreaterThan(a.can); expect(b.aclik).toBeGreaterThan(a.aclik); }
});

test("altıgen savaş: düşman canı mevsime göre", () => {
  const can = (z?: "yaz" | "guz" | "kis") => createBattle(cfg, mevsimli(z), "yayla", ["kurt"], 5).units.find(u => u.side === "enemy")!.maxHp;
  expect(can()).toBe(can("guz"));
  expect(can("yaz")).toBeLessThan(can("guz")); expect(can("kis")).toBeGreaterThan(can("guz"));
});

test("barikat: dalgadaki kurt sayısı mevsime göre, en az bir", () => {
  const top = (z?: "yaz" | "guz" | "kis") => createSiege(cfg, mevsimli(z), SIEGES.agil, 3).def.waves.reduce((a, w) => a + w.foes.reduce((b, f) => b + f.count, 0), 0);
  expect(top()).toBe(top("guz")); expect(top("yaz")).toBeLessThan(top("guz")); expect(top("kis")).toBeGreaterThan(top("guz"));
  expect(dusmanSayisi(mevsimli("yaz"), 1)).toBe(1);
});

test("açlık, yorgunluk, mini oyun payı ve yenilgi", () => {
  const ac = (z?: "yaz" | "kis") => { const s = mevsimli(z); s.satiety = 80; s.energy = 80; aciktir(s, 10); yor(s, 10); return [s.satiety, s.energy]; };
  const [gs, ge] = ac(); const [ys, ye2] = ac("yaz"); const [ks, ke] = ac("kis");
  expect(ys).toBeGreaterThan(gs); expect(ye2).toBeGreaterThan(ge); expect(ks).toBeLessThan(gs); expect(ke).toBeLessThan(ge);
  expect(skillEase(mevsimli("yaz"), "odak")).toBeGreaterThan(skillEase(mevsimli(), "odak"));
  expect(skillEase(mevsimli("kis"), "odak")).toBeLessThan(skillEase(mevsimli(), "odak"));
  expect(yenilgiCan(mevsimli(), 40)).toBe(1); expect(yenilgiCan(mevsimli("yaz"), 40)).toBe(20); expect(yenilgiCan(mevsimli("bahar"), 40)).toBe(10);
});

import { canDusuk, maxHp as canTavan } from "../src/engine/combat";
test("can yarının altındaysa savaşa girmeden 'önce dinlen' uyarısı", () => {
  const s = newGame(cfg, 3); s.hp = canTavan(cfg, s); expect(canDusuk(cfg, s)).toBe(false);
  s.hp = 1; expect(canDusuk(cfg, s)).toBe(true);
});
