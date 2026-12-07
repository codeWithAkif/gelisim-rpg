// Perdeler: bölüm içindeki büyük adımlar; her perde var olan bir kilometre taşıyla başlar, sırayla dizilir ve bir sahneyle kapanır.
import { test, expect } from "vitest";
import { CHAPTERS } from "../src/content/story";
import { SCENES } from "../src/content/scenes";
test("perdeler sıralı, ilk taşları ana hikâyede ve her perdenin son adımının sahnesi var", () => {
  for (const ch of CHAPTERS.filter(c => c.perdeler)) {
    const ana = ch.milestones.filter(m => !m.side); const bas = ch.perdeler!.map(p => ana.findIndex(m => m.id === p.ilk));
    expect(bas[0]).toBe(0); for (let k = 1; k < bas.length; k++) expect(bas[k]).toBeGreaterThan(bas[k - 1]);
    for (let k = 0; k < bas.length; k++) { const son = ana[(bas[k + 1] ?? ana.length) - 1]; expect(SCENES[son.scene ?? ""], son.id).toBeTruthy(); }
  }
});
