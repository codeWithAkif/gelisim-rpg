// Girdap (sarmal) her yöne ve tur sayısında tanınır; kadim büyüler savaş çiziminde biçimsiz çizilir.
import { describe, expect, it } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { runeScore, recognize, ELEMENT_RUNES, FORM_RUNES, RUNES } from "../src/engine/gesture";
import { cizimdenBuyu, cizimIsaretleri, kadimHemen } from "../src/engine/synthesis";

const sarmal = (tur: number, yon: number, ters = false) => {
  const p = Array.from({ length: 70 }, (_, i) => { const k = i / 69; const a = yon * k * tur * 2 * Math.PI; const r = 0.05 + k * 0.45; return { x: 200 + Math.cos(a) * r * 300, y: 200 + Math.sin(a) * r * 300 }; });
  return ters ? p.reverse() : p;
};
describe("Girdap", () => {
  it("saat yönü, tersi, içten dışa, dıştan içe ve 1.5–2.5 tur tanınır", () => {
    for (const [t, y, r] of [[1.6, 1, false], [1.6, -1, false], [2, -1, true], [2.5, 1, true], [1.5, -1, false]] as const)
      expect(recognize(sarmal(t, y, r), [...ELEMENT_RUNES, ...FORM_RUNES]).id, `${t} ${y} ${r}`).toBe("el_hava");
  });
  it("daire ve öbür işaretler girdap sayılmaz", () => {
    const daire = Array.from({ length: 50 }, (_, i) => ({ x: 200 + Math.cos(i / 49 * 2 * Math.PI) * 120, y: 200 + Math.sin(i / 49 * 2 * Math.PI) * 120 }));
    expect(runeScore(daire, "el_hava")).toBeLessThan(0.35);
    for (const id of [...ELEMENT_RUNES, ...FORM_RUNES].filter(x => x !== "el_hava")) expect(runeScore(RUNES[id].pts.map(([x, y]) => ({ x: x * 300, y: y * 300 })), "el_hava"), id).toBeLessThan(0.35);
  });
});
describe("kadim büyü çizimi", () => {
  it("karga sürüsü: tüy varsa hava sayfası olmadan da Girdap çizilir ve büyü olur", () => {
    const s = newGame(cfg, 1); s.knownElements = ["el_ates"];
    expect(cizimIsaretleri(cfg, s)).not.toContain("el_hava");
    s.relics = ["kara_tuy"];
    expect(cizimIsaretleri(cfg, s)).toContain("el_hava");
    expect(kadimHemen(cfg, s, ["el_hava"])).toBe(true);
    expect(cizimdenBuyu(cfg, s, ["el_hava"])).toEqual({ ok: true, spellId: "karga_surusu", kadim: true });
    expect(cizimdenBuyu(cfg, s, ["el_ates", "f_top"])).toMatchObject({ ok: true, spellId: "ates_topu" });
    expect(cizimdenBuyu(cfg, s, ["el_ates"]).ok).toBe(false);
    s.knownElements.push("el_hava"); expect(kadimHemen(cfg, s, ["el_hava"])).toBe(false);   // havayı biliyorsan "Bitir" ile
  });
});
