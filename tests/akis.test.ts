// Oyunun akışı: tekrarlanan iş hikâyeyi bekletmez; işin yerinde görülen şey teslim beklenmeden açılır.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { nextStep } from "../src/engine/actions";
import { acceptQuest, completeQuest } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";
import { acik, acilimGoc } from "../src/engine/unlocks";
import { arrive } from "../src/engine/travel";

const bitir = (s: ReturnType<typeof newGame>, ...ids: string[]) => { for (const id of ids) { acceptQuest(s, id); completeQuest(cfg, s, id); advanceStory(s); } };

test("Sıradaki adım: bir kez yapılan devriye, hikâyedeki hikâye işlerinin önüne geçmez", () => {
  const s = newGame(cfg, 3); s.introDone = true;
  bitir(s, "mesaj", "agil_nobet", "kurt", "annenin_izi", "kurt_izi", "donmus_av", "devriye");
  arrive(s, "yayla");
  const st = nextStep(s)!;
  expect(st.id).not.toBe("devriye"); expect(st.title).not.toBe("Meraya devriye");
});

test("Harabeler koruda dal kesilince açılır; Fadime'ye dönmek beklenmez", () => {
  const s = newGame(cfg, 3); s.introDone = true; acilimGoc(s);
  bitir(s, "mesaj", "agil_nobet", "kurt", "annenin_izi");
  expect(acik(s, "harabe")).toBe(false);
  acceptQuest(s, "t_firin"); completeQuest(cfg, s, "t_firin");
  expect(s.teslim?.some(t => t.id === "t_firin")).toBe(true);   // ödül hâlâ Fadime'de
  expect(acik(s, "harabe")).toBe(true);
});
