import { describe, it, expect } from "vitest";
import { SCENES, sahneSec } from "../src/content/scenes";
import { CHAPTERS } from "../src/content/story";

describe("final sonrası sahne seçimi", () => {
  it("seçime göre ayrışır, seçim yoksa genel sahne", () => {
    expect(sahneSec({}, "e_sonra")).toBe("e_sonra");
    expect(sahneSec({ final_ertele: 3 }, "e_sonra")).toBe("e_sonra_ertele");
    expect(sahneSec({ final_hesap: 3 }, "e_sonra")).toBe("e_sonra_hesap");
    expect(sahneSec({ final_yay: 3 }, "e_sonra")).toBe("e_sonra_yay");
    expect(sahneSec({ final_yay: 3 }, "ayse")).toBe("ayse");
    for (const id of ["e_sonra_ertele", "e_sonra_hesap", "e_sonra_yay"]) expect(SCENES[id]).toBeTruthy();
  });
  it("Dövmeci sahnesi ilk dövmeden sonra açılır", () => {
    const m = CHAPTERS.flatMap(c => c.milestones).find(x => x.id === "dovmeci_ilk")!; expect(SCENES[m.scene!]).toBeTruthy();
    expect(m.reached({ dovmeler: [{}], story: { reached: [], flags: {} } } as never)).toBe(true);
    expect(m.reached({ dovmeler: [], story: { reached: [], flags: {} } } as never)).toBe(false);
  });
});
