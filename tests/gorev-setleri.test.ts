// Görev setleri: her iş tek bir sete ait; dizi işleri (ilki basit, sonu hayati olsa da) kendi dizisinde.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { QUESTS } from "../src/content/world";
import { CHAPTERS } from "../src/content/story";
import { GOREV_SETLERI } from "../src/content/gorev-setleri";
import { gorevSeti, adimSeti, questKind, setIlerleme, completeQuest } from "../src/engine/quests";
import { nextStep, placeActions } from "../src/engine/actions";

test("her işin bilinen bir seti var; diziler önekleriyle ayrılır", () => {
  for (const q of QUESTS) expect(GOREV_SETLERI[gorevSeti(q)]).toBeTruthy();
  const by = (id: string) => gorevSeti(QUESTS.find(q => q.id === id)!);
  expect(by("gk_kese")).toBe("gk"); expect(by("gk_son")).toBe("gk");          // basit başlangıç ve hayati son aynı dizide
  expect(by("so_ders")).toBe("so"); expect(by("gz_mektup")).toBe("gz");
  expect(by("kurt")).toBe("ana"); expect(by("devriye")).toBe("yan"); expect(by("kurt_izi")).toBe("hikaye");
  expect(questKind(QUESTS.find(q => q.id === "gk_son")!)).toBe("hikaye");   // dizi işi ana hikâye sayılmaz
  const ms = CHAPTERS.flatMap(c => c.milestones);
  expect(adimSeti(ms.find(m => m.id === "so_tasima")!)).toBe("so"); expect(adimSeti(ms.find(m => m.id === "varis")!)).toBe("ana");
});

test("setin ilerlemesi sayılır; sıradaki adım ve yer kartı seti taşır", () => {
  const s = newGame(cfg, 1); const t = setIlerleme(s, "gk").toplam;
  expect(t).toBe(QUESTS.filter(q => q.id.startsWith("gk_")).length);
  s.location = "karacam"; completeQuest(cfg, s, "gk_kese"); expect(setIlerleme(s, "gk").bitti).toBe(1);
  expect(nextStep(newGame(cfg, 1))?.set ?? "ana").toBe("ana");
  const g = newGame(cfg, 1); g.introDone = true;
  for (const a of placeActions(cfg, g, "koy_meydani")) if (a.act === "accept" || a.act === "walk" || a.act === "fight") expect(a.set).toBeTruthy();
});
