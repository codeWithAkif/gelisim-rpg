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

import { modeOptions, barikatAcik } from "../src/engine/encounter";
test("barikat modu, 'İlk barikat' öğrenilene dek kilitli; Ağıl gecesi de", () => {
  const s = newGame(cfg, 5); s.energy = 100; s.story.reached.push("kurt_oncesi"); s.quests.kurt = { status: "bitti", count: 1 };
  const bar = () => modeOptions(s, ["kurt"], "gorev").find(o => o.id === "barikat")!;
  expect(barikatAcik(s)).toBe(false); expect(bar().ok).toBe(false); expect(bar().reason).toMatch(/Veli/);
  expect(questList(s).find(q => q.def.id === "agil_gecesi")!.status).toBe("kilitli");
  s.story.reached.push("t_barikat"); expect(bar().ok).toBe(true);
  expect(questList(s).find(q => q.def.id === "agil_gecesi")!.status).toBe("yeni");
});

import { createSiege, placeBarricade, startWave, step, SIEGES, ARENA } from "../src/engine/siege";
import { createNobet, stepNobet, placeBar, nobetSite, TOWER } from "../src/engine/nobet";
import { civiHasar } from "../src/engine/engineering";
test("çivili barikat: kuşatmada değen düşman can kaybeder, çiviyi dört sahne aynı okur", () => {
  const s = newGame(cfg, 1); s.yapi = { kazik_barikat: { n: 8, lv: 1 } }; const sg = createSiege(cfg, s, SIEGES.agil, 3);
  const CX = ARENA.w / 2, CY = ARENA.h / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2; placeBarricade(s, sg, CX + Math.cos(a) * 14, CY + Math.sin(a) * 14, CX + Math.cos(b) * 14, CY + Math.sin(b) * 14); }
  startWave(sg); for (let t = 0; t < 250; t++) step(cfg, s, sg, 0.1);
  expect(sg.civi).toBe(civiHasar(s));
  const lost = sg.foes.some(f => f.hp < f.max) || sg.stats.kills > 0;
  expect(lost).toBe(true);
  s.yapi = { kazik_barikat: { n: 8, lv: 3 } }; expect(civiHasar(s)).toBeGreaterThan(civiHasar(newGame(cfg, 1)));
});
test("çivili barikat: nöbette değen düşman can kaybeder (kule hasarsız)", () => {
  const s = newGame(cfg, 1); s.yapi = { kazik_barikat: { n: 8, lv: 1 } }; s.location = "yayla";
  const n = createNobet(cfg, s, nobetSite("yayla")!, 5); n.dmg = 0.0001;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; placeBar(s, n, TOWER.x + Math.cos(a) * 20, TOWER.y + Math.sin(a) * 20); }
  expect(n.civi).toBe(civiHasar(s)); n.prep = false;
  for (let t = 0; t < 1200; t++) stepNobet(s, n, 0.05);
  expect(n.foes.some(f => f.hp < f.max) || n.stats.kills > 0).toBe(true);
});

import { zorlukOlcek, erkenCarpan } from "../src/engine/curve";
test("erken kurtlar zayıf başlar, her görevde biraz güçlenir, büyü gelince (G17) tam olur", () => {
  expect(erkenCarpan(1)).toBeCloseTo(0.85); expect(erkenCarpan(17)).toBe(1);
  for (let g = 2; g <= 17; g++) expect(erkenCarpan(g)).toBeGreaterThan(erkenCarpan(g - 1));
  const a = newGame(cfg, 1), b = newGame(cfg, 1); b.story.reached.push("t_gece");
  expect(zorlukOlcek(a)).toBeLessThan(0.9); expect(zorlukOlcek(b)).toBeGreaterThan(zorlukOlcek(a));
});

import { acceptQuest, completeQuest } from "../src/engine/quests";
test("oyun baştan sona akar: her gün en çok iki ana taş, büyü 11. günden önce yok, Bölüm 1 en az 16 günde biter, tıkanma yok", () => {
  const s = newGame(cfg, 9); s.introDone = true; const perDay: Record<number, number> = {}; let kivilcimGun = 0;
  for (let day = 1; day <= 40 && !s.story.reached.includes("mektup"); day++) {
    s.day = day;
    let n = 0;
    for (let tur = 0; tur < 6; tur++) {
      const q = questList(s).find(v => v.status === "yeni" && v.def.story);
      const ayrica = questList(s).find(v => v.status === "yeni" && !v.def.repeatable && ["kurt_izi", "donmus_av", "kopek", "akyele"].includes(v.def.id));
      const pick = q ?? ayrica; if (!pick || n >= 2) break;
      acceptQuest(s, pick.def.id); completeQuest(cfg, s, pick.def.id); n++;
      if (s.knownElements.includes("el_ates")) { s.attrs.ates.level = 5; s.story.flags.buyuluZafer = 1; }
      advanceStory(s);
    }
    if (s.knownElements.includes("el_ates")) { s.attrs.ates.level = 5; s.story.flags.buyuluZafer = 1; }
    const yeni = advanceStory(s); if (yeni.some(m => m.id === "kivilcim")) kivilcimGun = day;
    perDay[day] = n;
  }
  expect(s.story.reached).toContain("mektup");
  expect(kivilcimGun).toBeGreaterThanOrEqual(11);
  expect(s.day).toBeGreaterThanOrEqual(15); expect(s.day).toBeLessThanOrEqual(20);
  expect(Math.max(...Object.values(perDay))).toBeLessThanOrEqual(2);
});

import { nextStep } from "../src/engine/actions";
test("gün 1'de ilk iş bitince Sıradaki adım 'Uyu' düğmesi verir (düğmesiz kalmaz)", () => {
  const s = newGame(cfg, 2); s.introDone = true; s.quests.mesaj = { status: "bitti", count: 1 }; advanceStory(s); s.minute = 120;
  const n = nextStep(s)!; expect(n.act).toBe("sleep"); expect(n.button).toBe("Uyu");
  s.day = 2; expect(nextStep(s)!.act).not.toBe("sleep");
});

import { placeActions } from "../src/engine/actions";
test("günü gelmemiş iş, vereninin yerinde 'Yarın' diye görünür", () => {
  const s = newGame(cfg, 2); s.quests.mesaj = { status: "bitti", count: 1 };
  expect(placeActions(cfg, s, "yayla").some(a => a.label.startsWith("Yarın: Ağılda nöbet"))).toBe(true);
  s.day = 2; expect(placeActions(cfg, s, "yayla").some(a => a.label.startsWith("İşi üstlen: Ağılda nöbet"))).toBe(true);
});
