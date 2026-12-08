import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { notlariIsle, notListesi } from "../src/engine/notlar";
import { NOTLAR } from "../src/content/notlar";
import { advanceStory } from "../src/engine/story";

describe("defterin kenar notları", () => {
  it("~40 not, benzersiz kimlik, kısa düz cümleler", () => {
    expect(NOTLAR.length).toBeGreaterThanOrEqual(38); expect(new Set(NOTLAR.map(n => n.id)).size).toBe(NOTLAR.length);
    for (const n of NOTLAR) expect(n.metin.length, n.id).toBeLessThan(140);
  });
  it("koşul sağlanınca bir kez düşer; seçime bağlı notlar yalnız seçince", () => {
    const s = newGame(cfg, 4); expect(notlariIsle(s)).toEqual([]);
    s.story.reached.push("varis"); expect(notlariIsle(s).map(n => n.id)).toEqual(["n_varis"]); expect(notlariIsle(s)).toEqual([]);
    expect(s.notlar!.n_cevre).toBeUndefined(); s.story.flags.cevre_ilk = s.day; expect(notlariIsle(s).map(n => n.id)).toContain("n_cevre");
    s.story.reached.push("ilk_is"); advanceStory(s); expect(notListesi(s).map(n => n.id)).toContain("n_ilk_is");
  });
});

import { SCENES } from "../src/content/scenes";
describe("sahnede dallanan seçim", () => {
  it("final sahnesi iki seçenek sunar ve her biri bayrak yazar; seçime bağlı not düşer", () => {
    const secler = SCENES.e_final.beats.filter(b => b.t === "sec"); const sec = secler[secler.length - 1]; expect(secler.length).toBe(4); expect(sec && sec.t === "sec" && sec.secenekler.map(o => o.flag)).toEqual(["final_ertele", "final_hesap", "final_yay"]);
    const s = newGame(cfg, 4); s.story.flags.final_hesap = 5; expect(notlariIsle(s).map(n => n.id)).toContain("n_final_hesap"); expect(s.notlar!.n_yay).toBeUndefined();
  });
});

describe("Sungur'u kanıtla çürütme", () => {
  it("üç iddia, her birinde bir doğru ve iki yanlış kanıt", () => {
    const secler = SCENES.e_final.beats.filter(b => b.t === "sec").slice(0, 3);
    for (const b of secler) if (b.t === "sec") { expect(b.secenekler.length).toBe(3); expect(b.secenekler.filter(o => o.flag.endsWith("_dogru")).length).toBe(1); }
  });
});
