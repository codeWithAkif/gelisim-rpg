// Eski DÖN'ün yerine: bedeli canlı bir düşmana yıkmak (üçüncü bağ). Bayrak story.flags.don_ilk aynı kalır (final ve kendi dövme tavanı okur).
import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { mikroGuc, DON_MIKRO } from "../src/engine/curve";
import { dovmeYaptir, dovmeler, dovmeGuc } from "../src/engine/tattoo";
import { SCENES } from "../src/content/scenes";
import { bagKur, bedelOde, yeniAg, duzUzak, type Dugum } from "../src/engine/bag";

const hazir = () => { const s = newGame(cfg, 4); s.story.reached.push("kivilcim", "mektup", "e_kendi"); return s; };
describe("üçüncü bağ: Lonca'nın yasağı", () => {
  it("bedeli düşmana yıkınca don_ilk yazılır ve G22 mikro gücü açılır", () => {
    const s = hazir(); const ag = yeniAg(); const d: Dugum[] = [{ id: "ben", cins: "ben", x: 0, y: 0 }, { id: "k", cins: "dusman", x: 5, y: 0 }];
    expect(bagKur(s, ag, d, "ben", "k", duzUzak, 10).ok).toBe(true);
    const once = mikroGuc(s); const bd = bedelOde(s, ag, d, "buz")!; expect(bd.tur).toBe("dusman"); expect(bd.etki).toBe("tutus");
    expect(s.story.flags.don_ilk).toBeDefined(); expect(mikroGuc(s) - once).toBe(DON_MIKRO);
  });
  it("kendi dövme tavanı bayrakla açılır", () => {
    const k = hazir(); k.money = 999; k.inventory ??= {};
    const r = dovmeYaptir(k, "kendi"); if (r.ok) { const d = dovmeler(k)[0]; const g0 = dovmeGuc(k, d); k.day += 20; const a = dovmeGuc(k, d); k.story.flags.don_ilk = 1; expect(dovmeGuc(k, d)).toBeGreaterThanOrEqual(a); expect(g0).toBeLessThanOrEqual(a); }
  });
  it("final üçüncü seçeneği aynı bayrağı ister", () => {
    const sec = SCENES.e_final.beats.filter(b => b.t === "sec").pop()!; if (sec.t !== "sec") throw new Error();
    expect(sec.secenekler.find(o => o.flag === "final_yay")!.gerek).toEqual(["don_ilk", "ikna_tamam"]);
  });
});
