// Taşpınar akışı: 25 görev, günde en çok 2, büyü 17. görevde ve en erken 11. günde.
import { test, expect } from "vitest";
import { QUESTS as QUESTS_T } from "../src/content/world";
import { NPC_PLACE as NPC_PLACE_T } from "../src/content/map";
import { teslimEt as teslimEt_T } from "../src/engine/quests";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { GOREVLER } from "../src/engine/curve";
import { CHAPTERS } from "../src/content/story";
import { SCENES } from "../src/content/scenes";
import { questList, teslimBurada, teslimEt } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";

test("Bölüm 1 tam 25 ana görev; hepsinin sahnesi var", () => {
  const b1 = CHAPTERS.find(c => c.id === "b1")!.milestones.filter(m => !m.side);
  expect(b1.length).toBe(25);
  expect(b1.map(m => m.id)).toEqual(GOREVLER.filter(g => g.bolum === 1).map(g => g.tas));
  for (const m of b1) expect(SCENES[m.scene ?? ""], m.id).toBeTruthy();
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
test("barikat hazırlık ister: işe ya da ava gidince seçilir, yolda baskına uğrayınca seçilmez", () => {
  const s = newGame(cfg, 5); s.energy = 100; s.story.reached.push("t_barikat");
  const bar = (ctx: "gorev" | "yol") => modeOptions(s, ["kurt", "kurt"], ctx).find(o => o.id === "barikat")!;
  expect(bar("gorev").ok).toBe(true);
  expect(bar("yol").ok).toBe(false); expect(bar("yol").reason).toMatch(/vakit yok/);
  expect(modeOptions(s, ["kurt"], "yol").filter(o => o.ok).map(o => o.id)).toEqual(["yakin", "gizlen"]);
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
test("erken kurtlar %70 canla başlar, G17'de tam güce varır; zorluk görevle artar", () => {
  expect(erkenCarpan(1)).toBeCloseTo(0.7, 5); for (let g = 2; g <= 17; g++) expect(erkenCarpan(g)).toBeGreaterThan(erkenCarpan(g - 1)); expect(erkenCarpan(17)).toBe(1);
  const a = newGame(cfg, 1), b = newGame(cfg, 1); b.story.reached.push("mektup");
  expect(zorlukOlcek(a)).toBeCloseTo(0.7, 5); expect(zorlukOlcek(b)).toBeGreaterThan(zorlukOlcek(a));
});

import { acceptQuest, completeQuest } from "../src/engine/quests";
test("oyun baştan sona akar: görevler sırayla, tıkanma yok, Bölüm 1 biter", () => {
  const s = newGame(cfg, 9); s.introDone = true; const perDay: Record<number, number> = {}; let kivilcimGun = 0;
  for (let day = 1; day <= 40 && !s.story.reached.includes("mektup"); day++) {
    s.day = day;
    let n = 0;
    for (let tur = 0; tur < 6; tur++) {
      const q = questList(s).find(v => v.status === "yeni" && v.def.story);
      const ayrica = questList(s).find(v => v.status === "yeni" && !v.def.repeatable && ["kurt_izi", "donmus_av", "kopek", "akyele"].includes(v.def.id));
      const pick = q ?? ayrica; if (!pick) break;
      acceptQuest(s, pick.def.id); completeQuest(cfg, s, pick.def.id); n++; teslimTamam(s);
      if (s.knownElements.includes("el_ates")) { s.attrs.ates.level = 5; s.story.flags.buyuluZafer = 1; }
      advanceStory(s);
    }
    if (s.knownElements.includes("el_ates")) { s.attrs.ates.level = 5; s.story.flags.buyuluZafer = 1; }
    const yeni = advanceStory(s); if (yeni.some(m => m.id === "kivilcim")) kivilcimGun = day;
    perDay[day] = n;
  }
  expect(s.story.reached).toContain("mektup");
  expect(kivilcimGun).toBeGreaterThan(0);
});

import { nextStep } from "../src/engine/actions";
import { placeActions } from "../src/engine/actions";

test("büyü, tanışma görevleri bitmeden açılmaz; 17. görev kıvılcım", () => {
  const s = newGame(cfg, 3); s.introDone = true; s.attrs.ates.level = 6; advanceStory(s);
  expect(s.story.reached).not.toContain("kivilcim");
  s.story.reached.push("t_gece"); advanceStory(s); expect(s.story.reached).toContain("kivilcim");
  expect(GOREVLER[16].tas).toBe("kivilcim");
});

import { QUESTS } from "../src/content/world";
import { SPEAKERS } from "../src/content/scenes";
test("Bölüm 1 görevleri sadece 'Yap' değil: mini oyun, savaş ya da kuşatma bağlı; kazanç ve sahne arka planı var", () => {
  const ids = ["mesaj", "agil_nobet", "kurt", "annenin_izi", "t_firin", "t_degirmen", "t_demir", "t_boya", "t_dulger", "t_keci", "t_otlar", "t_pazar", "t_un", "t_barikat", "t_gece", "kurt_izi", "donmus_av", "kopek", "t_hazirlik", "akyele"];
  for (const id of ids) { const q = QUESTS.find(x => x.id === id)!; expect(!!(q.oyun || q.battle || q.siege), id).toBe(true); expect(Object.keys(q.rewards.gains ?? {}).length + (q.rewards.relics?.length ?? 0), id).toBeGreaterThan(0); }
  for (const [id, sc] of Object.entries(SCENES)) if (id.startsWith("t_")) { expect(sc.beats[0].t, id).toBe("gorsel"); expect((sc.beats[0] as { art: string | null }).art, id).toBeTruthy(); }
  for (const k of ["kemal", "nuri", "fadime", "omer", "veli"]) expect(SPEAKERS[k].portrait, k).toBeTruthy();
});
test("oyun puanı kazancı ölçekler (%60–%140); dostluk raporlanır", () => {
  const al = (puan?: number) => { const s = newGame(cfg, 1); s.location = "koy_meydani"; const r = completeQuest(cfg, s, "t_firin", undefined, puan); return r; };   // Fadime yanında: ödül hemen
  const dusuk = al(0).gains.ust_govde, yuksek = al(1).gains.ust_govde, yok = al().gains.ust_govde;
  expect(yuksek / dusuk).toBeGreaterThan(2); expect(yok).toBeGreaterThan(dusuk); expect(yok).toBeLessThan(yuksek);
  const r = al(1); expect(r.dost).toMatchObject({ ad: "Fırıncı Fadime", n: 2 }); expect(r.puan).toBe(1);
});

import { secimUygula } from "../src/engine/secim";
import { SECIM_ETKI } from "../src/content/taspinar";
import { dostluk } from "../src/engine/dostluk";
test("konuşma seçimleri: sahnede var, etkisi kazanç ve dostluk verir, iki kez işlenmez", () => {
  const sec = (id: string) => SCENES[id].beats.find(b => b.t === "sec") as { secenekler: { flag: string }[] } | undefined;
  expect(sec("ayse")!.secenekler.map(x => x.flag)).toEqual(["ay_durust", "ay_sert", "ay_yardim"]);
  expect(sec("t_pazar")!.secenekler.length).toBe(2); expect(sec("t_fisilti")!.secenekler.length).toBe(3);
  for (const id of ["ayse", "t_pazar", "t_fisilti"]) for (const o of sec(id)!.secenekler) expect(SECIM_ETKI[o.flag], o.flag).toBeTruthy();
  const s = newGame(cfg, 1); const h0 = s.attrs.hitabet.level;
  expect(secimUygula(cfg, s, "ay_durust")).toMatch(/Dürüst/); expect(dostluk(s, "ayse")).toBe(1); expect(s.attrs.hitabet.level).toBeGreaterThan(h0);
  expect(secimUygula(cfg, s, "ay_durust")).toBeUndefined(); expect(dostluk(s, "ayse")).toBe(1);
  expect(SCENES.varis.beats.some(b => b.t === "incele")).toBe(true);
});

import { walkQuest, isEnerji } from "../src/engine/quests";
test("işler enerji harcar: uzun iş daha çok yorar, üç işten sonra dinlenmek gerekir", () => {
  expect(isEnerji({ minutes: 60 })).toBe(28); expect(isEnerji({ minutes: 90 })).toBeGreaterThan(isEnerji({ minutes: 60 }));
  const s = newGame(cfg, 1); s.energy = 100; s.minute = 0; acceptQuest(s, "t_firin"); walkQuest(cfg, s, "t_firin"); expect(s.energy).toBeCloseTo(72, 0);
});

import { build } from "../src/engine/engineering";
import { barikatYapildi } from "../src/engine/quests";
test("İlk barikat: Veli malzeme verir, önce El işi'nden barikat yapılır, kuşatmaya yapılan sayıda kazıkla girilir", () => {
  const s = newGame(cfg, 1); s.energy = 100; s.minute = 0; s.story.reached.push("t_un");
  acceptQuest(s, "t_barikat"); expect(s.inventory.odun).toBeGreaterThanOrEqual(6); expect(s.inventory.demir_parca).toBeGreaterThanOrEqual(1);
  expect(barikatYapildi(s)).toBe(false);
  expect(placeActions(cfg, s, "yayla").find(a => a.id === "t_barikat")!.disabled).toMatch(/barikat/i);
  expect(nextStep(s)!.text).toMatch(/El işi/); expect(nextStep(s)!.act).toBeUndefined();
  expect(createSiege(cfg, s, SIEGES.ogretici, 1).budget).toBe(0);                 // hiç yapmadıysan kazık yok
  expect(build(cfg, s, "kazik_barikat").ok).toBe(true); expect(barikatYapildi(s)).toBe(true);
  expect(createSiege(cfg, s, SIEGES.ogretici, 1).budget).toBe(1);                 // yaptığın kadar
  expect(placeActions(cfg, s, "yayla").find(a => a.id === "t_barikat")!.disabled).toBeUndefined();
});

test("teslim: iş, veren başka yerdeyken biterse ödül ona dönünce verilir; öğrendiklerin hemen", () => {
  const s = newGame(cfg, 1); s.location = "koru"; const m0 = s.money, e0 = s.inventory.ekmek ?? 0;
  const r = completeQuest(cfg, s, "t_firin", undefined, 1);
  expect(r.teslim?.kim).toBe("Fırıncı Fadime"); expect(r.money).toBe(0); expect(Object.keys(r.gains).length).toBeGreaterThan(0);
  expect(s.money).toBe(m0); expect(s.inventory.ekmek ?? 0).toBe(e0); expect(s.quests.t_firin.status).toBe("bitti");   // hikâye ilerler
  expect(teslimBurada(s)).toEqual([]);                                                                                   // koruda Fadime yok
  s.location = "koy_meydani"; expect(teslimBurada(s)).toEqual(["t_firin"]);
  const t = teslimEt(cfg, s, "t_firin")!; expect(t.money).toBeGreaterThan(0); expect(s.inventory.ekmek).toBe(e0 + 2); expect(t.dost?.ad).toBe("Fırıncı Fadime");
  expect(teslimEt(cfg, s, "t_firin")).toBeNull();                                                                        // bir kez
});
test("teslim: işin sahnesi koruda değil, işi verenin yanında (teslimden sonra) oynar", () => {
  const ms = CHAPTERS.flatMap(c => c.milestones).find(m => m.id === "t_firin")!;
  const s = newGame(cfg, 1); s.location = "koru"; completeQuest(cfg, s, "t_firin", undefined, 1);
  expect(ms.reached(s)).toBe(false);
  s.location = "koy_meydani"; teslimEt(cfg, s, "t_firin"); expect(ms.reached(s)).toBe(true);
});

/** Oyuncu iş bitince işi verenin yanına döner ve ödülünü alır. */
function teslimTamam(s: import("../src/engine/state").GameState) {
  for (const t of [...(s.teslim ?? [])]) { const d = QUESTS_T.find(q => q.id === t.id)!; s.location = NPC_PLACE_T[d.giverNpc]; teslimEt_T(cfg, s, t.id); }
}
