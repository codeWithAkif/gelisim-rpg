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

import { beklemeHesapla, uykuPayi, UYANMA } from "../src/engine/enerji";
import { sleepAt } from "../src/engine/rest";
import { DAY_MINUTES } from "../src/engine/state";
test("akşam tavanı erken düşer: 19:00'da 60, 21:00'de 45", () => {
  expect(enerjiTavani(saatte(19))).toBe(60); expect(enerjiTavani(saatte(21))).toBe(45);
});
test("kadran: bugün içinde bir saat dinlenme, sabah 06–12 uyku, 04–06 olmaz", () => {
  const s = saatte(13);
  expect(beklemeHesapla(s, 14 * 60, DAY_MINUTES)).toEqual({ tur: "dinlen", dk: 60 });
  expect(beklemeHesapla(s, 1 * 60, DAY_MINUTES)).toEqual({ tur: "dinlen", dk: 12 * 60 });   // gece 01:00'e kadar
  const g = saatte(22);
  expect(beklemeHesapla(g, 7 * 60, DAY_MINUTES)).toEqual({ tur: "uyku", dk: 9 * 60, uyan: 60 });
  expect(beklemeHesapla(g, 5 * 60, DAY_MINUTES).tur).toBe("olmaz");
  expect(beklemeHesapla(g, 15 * 60, DAY_MINUTES).tur).toBe("olmaz");
  expect(UYANMA.varsayilan).toBe(7 * 60);
});
test("uyku: seçilen saatte uyanırsın, süresi dinlenmeyi belirler", () => {
  expect(uykuPayi(8)).toBe(1); expect(uykuPayi(4)).toBe(0.5); expect(uykuPayi(12)).toBe(1);
  const a = saatte(22); a.satiety = 80; const ra = sleepAt(cfg, a, "open", 90); if ("error" in ra) throw new Error(ra.error);
  expect(a.minute).toBe(90); expect(ra.saat).toBeCloseTo(9.5, 5);
  const b = saatte(22); b.satiety = 80; b.attrs.kardiyo.pending = 1; const c = saatte(22); c.satiety = 80; c.attrs.kardiyo.pending = 1;
  const rb = sleepAt(cfg, b, "open", 0); const rc = sleepAt(cfg, c, "open", 6 * 60 - 60 * 4 + 0);   // 8 saat ve 10 saat (aynı yer)
  if ("error" in rb || "error" in rc) throw new Error("uyku");
  expect(rc.saat).toBeGreaterThan(rb.saat);
});

import { agirKapasite, agirKalan, agirYorgunluk, bedenGucu } from "../src/engine/agir-is";
import { planSession, startSession, finishSession } from "../src/engine/session";
test("ağır iş: zayıf beden günde 1,5 saat dayanır ve çabuk yorulur; güçlenince uzar", () => {
  const z = saatte(9); z.location = "koru"; z.energy = 100;
  expect(bedenGucu(cfg, z)).toBeCloseTo(10, 0); expect(agirKapasite(cfg, z)).toBe(90);
  expect(planSession(cfg, z, "odun", 3 * 3_600_000).ok).toBe(false);
  expect(planSession(cfg, z, "odun", 3_600_000).ok).toBe(true);
  const g = saatte(9); for (const k of ["ust_govde", "bacak", "core", "kardiyo"]) g.attrs[k].level = 40;
  expect(agirKapasite(cfg, g)).toBeGreaterThan(5 * 60); expect(agirYorgunluk(cfg, g)).toBeLessThan(agirYorgunluk(cfg, z));
  expect(planSession(cfg, g, "odun", 3_600_000).energy).toBeLessThan(planSession(cfg, z, "odun", 3_600_000).energy);
  // yapılan iş kapasiteden düşer
  const p = startSession(cfg, z, "odun", 3_600_000, 0); expect(p.ok).toBe(true);
  finishSession(cfg, z, 1e12); expect(agirKalan(cfg, z)).toBe(30);
  expect(planSession(cfg, z, "odun", 3_600_000).ok).toBe(false);
});

test("meditasyon dinlendirir: en az iyi yerdeki mola kadar, ekranda enerji kazancı görünür", () => {
  const s = saatte(13); s.energy = 30; s.satiety = 80;
  const p = planSession(cfg, s, "meditasyon", 1_800_000); expect(p.ok).toBe(true); expect(p.energy).toBeLessThan(-25);
  startSession(cfg, s, "meditasyon", 1_800_000, 0); finishSession(cfg, s, 1e12);
  expect(s.energy).toBeGreaterThan(55); expect(s.energy).toBeLessThanOrEqual(enerjiTavani(s));
  const a = saatte(20); a.energy = 30; startSession(cfg, a, "meditasyon", 3_600_000, 0); finishSession(cfg, a, 1e12);
  expect(a.energy).toBeLessThanOrEqual(enerjiTavani(a));   // akşam tavanını aşmaz
});

import { nextStep } from "../src/engine/actions";
test("gece uykuyu hatırlatır: 22:00 hatırlatma, 23:30'dan sonra sıradaki adım uyku", async () => {
  const { uykuVakti } = await import("../src/engine/enerji");
  expect(uykuVakti(saatte(21))).toBe(0); expect(uykuVakti(saatte(22.5))).toBe(1); expect(uykuVakti(saatte(24))).toBe(2);
  const s = saatte(24); s.energy = 40; expect(nextStep(s)!.act).toBe("sleep");
});

test("ağır iş: kazancı bedenden gelen işler; büyü çalışmaları ağır iş değil", async () => {
  const { agirMi } = await import("../src/engine/agir-is");
  const act = (id: string) => cfg.data.activities.find(a => a.id === id)!;
  for (const id of ["kosu", "odun", "yuzme", "kilic_idman", "demirci"]) expect(agirMi(cfg, act(id)), id).toBe(true);
  for (const id of ["calisma_ates", "calisma_su", "calisma_toprak", "calisma_hava", "calisma_simsek", "meditasyon"]) expect(agirMi(cfg, act(id)), id).toBe(false);
});
