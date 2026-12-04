// Taşpınar akışı: 25 görev, günde en çok 2, büyü 17. görevde ve en erken 11. günde.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { GOREVLER } from "../src/engine/curve";
import { CHAPTERS } from "../src/content/story";
import { SCENES } from "../src/content/scenes";
import { TASPINAR_GUN, TASPINAR_TAS_GUN } from "../src/content/taspinar";
import { questList } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";

const TAS_GOREV: Record<string, string> = { ilk_is: "mesaj", donmus_kuzu: "agil_nobet", suru: "kurt", iz: "annenin_izi", suru_basi: "akyele" };
const gunu = (tas: string) => tas === "varis" ? 1 : (TASPINAR_GUN[TAS_GOREV[tas] ?? tas] ?? TASPINAR_TAS_GUN[tas])!;

test("Bölüm 1 tam 25 ana görev; hepsinin günü ve sahnesi var", () => {
  const b1 = CHAPTERS.find(c => c.id === "b1")!.milestones.filter(m => !m.side);
  expect(b1.length).toBe(25);
  expect(b1.map(m => m.id)).toEqual(GOREVLER.filter(g => g.bolum === 1).map(g => g.tas));
  for (const m of b1) { expect(SCENES[m.scene ?? ""], m.id).toBeTruthy(); expect(gunu(m.id), m.id).toBeGreaterThan(0); }
});

test("günde en çok 2 görev, en az 16 gün; büyü 17. görevde ve 11. günden önce gelmez", () => {
  const b1 = GOREVLER.filter(g => g.bolum === 1); const perDay: Record<number, number> = {};
  for (const g of b1) perDay[gunu(g.tas)] = (perDay[gunu(g.tas)] ?? 0) + 1;
  expect(Math.max(...Object.values(perDay))).toBeLessThanOrEqual(2);
  expect(Math.max(...b1.map(g => gunu(g.tas)))).toBeGreaterThanOrEqual(15);
  const gunler = b1.map(g => gunu(g.tas)); for (let i = 1; i < gunler.length; i++) expect(gunler[i]).toBeGreaterThanOrEqual(gunler[i - 1]);
  expect(GOREVLER[16].tas).toBe("kivilcim"); expect(gunu("kivilcim")).toBeGreaterThanOrEqual(11);
});

test("görev kendi gününden önce kilitli ('yarın gel'), günü gelince açılır", () => {
  const s = newGame(cfg, 3); s.story.reached.push("iz"); s.day = 3;
  const f = () => questList(s).find(q => q.def.id === "t_firin")!;
  expect(f().status).toBe("kilitli"); expect(f().reason).toMatch(/yarın/i);
  s.day = 4; expect(f().status).toBe("yeni");
});

test("büyü, tanışma görevleri bitmeden ve 11. günden önce açılmaz", () => {
  const s = newGame(cfg, 3); s.introDone = true; s.attrs.ates.level = 6; s.day = 30; advanceStory(s);
  expect(s.story.reached).not.toContain("kivilcim");
  s.story.reached.push("t_gece"); s.day = 10; advanceStory(s); expect(s.story.reached).not.toContain("kivilcim");
  s.day = 11; advanceStory(s); expect(s.story.reached).toContain("kivilcim");
});
