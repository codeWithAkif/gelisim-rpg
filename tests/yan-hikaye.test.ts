// Yan hikâye dizileri: her dizi baştan sona oynanır, sayfaları açılır, sonunda kadim eşyasını verir; seçimlerin etkisi var.
import { test, expect } from "vitest";
import { QUESTS as QUESTS_T } from "../src/content/world";
import { NPC_PLACE as NPC_PLACE_T } from "../src/content/map";
import { teslimEt as teslimEt_T } from "../src/engine/quests";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { questList, acceptQuest, completeQuest } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";
import { secimUygula } from "../src/engine/secim";
import { YAN_QUESTS, YAN_MILESTONES, YAN_SCENES, YAN_SECIM } from "../src/content/yan-hikaye";
import { SCENES } from "../src/content/scenes";
import { CHAPTERS } from "../src/content/story";

function finish(s: GameState, id: string) {
  const v = questList(s).find(q => q.def.id === id);
  expect(v?.status, id).toBe("yeni");
  acceptQuest(s, id); completeQuest(cfg, s, id); teslimTamam(s); advanceStory(s);
}
const yanSayfalar = Object.values(YAN_MILESTONES).flat();

test("her yan sayfanın sahnesi kayıtlı, seçim bayraklarının etkisi tanımlı", () => {
  for (const m of yanSayfalar) { expect(m.side, m.id).toBe(true); expect(SCENES[m.scene!], m.id).toBeTruthy(); }
  const tum = CHAPTERS.flatMap(c => c.milestones.map(m => m.id));
  for (const m of yanSayfalar) expect(tum.filter(x => x === m.id).length, m.id).toBe(1);
  for (const sc of Object.values(YAN_SCENES)) for (const b of sc.beats) if (b.t === "sec") for (const o of b.secenekler) expect(YAN_SECIM[o.flag!], o.flag).toBeTruthy();
});

test("Gece Kedileri, Sarnıç Okulu ve Gülizar'ın kardeşi baştan sona oynanır, kadim eşyalarını verir", () => {
  const s = newGame(cfg, 11); s.introDone = true;
  const ana = ["k_selim", "k_derya", "a_iceride", "d_kul"];
  s.story.reached = [...ana];
  // Ana hikâye kapısı kapalıyken ilk görev görünmez.
  const s0 = newGame(cfg, 11); s0.introDone = true; expect(questList(s0).some(q => q.def.id === "gk_kese")).toBe(false);
  for (const id of ["gk_kese", "gk_sinav", "gk_ambar", "gk_cetele", "gk_tebesir", "gk_tekir", "gk_yangin", "gk_son"]) finish(s, id);
  expect(s.relics).toContain("kedi_pencesi");
  for (const id of ["so_ders", "so_sicak", "so_melek", "so_baskin", "so_toprak", "so_ocak", "so_tasima"]) finish(s, id);
  expect(s.relics).toContain("derya_tebesiri");
  for (const id of ["gz_gecit", "gz_ok", "gz_mektup"]) finish(s, id);
  expect(s.relics).toContain("annenin_mektuplari");
  // Ahitler kendi testinde oynanır (tests/ahitler.test.ts).
  for (const m of yanSayfalar.filter(m => !m.id.startsWith("ah_"))) expect(s.story.reached, m.id).toContain(m.id);
  expect(YAN_QUESTS.filter(q => !q.id.startsWith("ah_")).every(q => (s.quests[q.id]?.count ?? 0) > 0)).toBe(true);
});

test("yan seçimler bir kez işlenir ve dostluğu değiştirir", () => {
  const s = newGame(cfg, 3);
  expect(secimUygula(cfg, s, "gk_durust")).toBeTruthy();
  expect(s.dost?.sirma ?? 0).toBeGreaterThan(0);
  expect(secimUygula(cfg, s, "gk_durust")).toBeUndefined();
});

/** Oyuncu iş bitince işi verenin yanına döner ve ödülünü alır. */
function teslimTamam(s: import("../src/engine/state").GameState) {
  for (const t of [...(s.teslim ?? [])]) { const d = QUESTS_T.find(q => q.id === t.id)!; s.location = NPC_PLACE_T[d.giverNpc]; teslimEt_T(cfg, s, t.id); }
}
