import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { eat, sleep } from "../src/engine/progression";
import { besinYuzde, besinCarpan, BESIN_TAVAN } from "../src/engine/besin";
import { GAME_ITEMS, MARKETS } from "../src/content/world";
import { itemIcon } from "../src/ui/sketch";

const yiyecekler = Object.values(GAME_ITEMS).filter(i => i.slot === "Yiyecek");

describe("besleyicilik", () => {
  it("ekmek yalnız doyurur, peynir az doyurur ama kası besler", () => {
    expect(GAME_ITEMS.ekmek.besin).toBeUndefined();
    expect(GAME_ITEMS.ekmek.satiety!).toBeGreaterThan(GAME_ITEMS.peynir.satiety!);
    expect(GAME_ITEMS.peynir.besin?.kas).toBeGreaterThan(0);
  });
  it("besleyici yemek o gece kas gelişimini artırır, zihni etkilemez", () => {
    const bir = (yer: boolean) => {
      const s = newGame(cfg, 1); s.satiety = 60; s.inventory.peynir = 3;
      if (yer) { eat(s, "peynir", 0); eat(s, "peynir", 0); }
      s.attrs.ust_govde.pending = 1; s.attrs.odak.pending = 1;
      const r = sleep(cfg, s);
      return r.applied;
    };
    const ac = bir(false), tok = bir(true);
    expect(tok.ust_govde / ac.ust_govde).toBeCloseTo(1.12, 5);
    expect(tok.odak).toBeCloseTo(ac.odak, 5);
  });
  it("besin bir gecede tavanı aşmaz ve uykuda sıfırlanır", () => {
    const s = newGame(cfg, 1); s.inventory.pastirma = 5;
    for (let i = 0; i < 5; i++) eat(s, "pastirma", 0);
    expect(besinYuzde(s, "kas")).toBe(BESIN_TAVAN);
    sleep(cfg, s);
    expect(besinCarpan(s, "ust_govde")).toBe(1);
  });
  it("zengin sofrayla üst üste binmez", () => {
    const s = newGame(cfg, 1); s.inventory.pastirma = 5; s.feast = s.day; s.satiety = 100;
    for (let i = 0; i < 5; i++) eat(s, "pastirma", 0);
    s.attrs.ust_govde.pending = 1;
    const r = sleep(cfg, s);
    expect(r.applied.ust_govde).toBeCloseTo(1.25, 5);
  });
  it("her yiyeceğin resmi, değeri ve bir edinme yolu var", () => {
    const satilan = new Set(Object.values(MARKETS).flatMap(m => m.items));
    for (const y of yiyecekler) {
      expect(itemIcon(y.id), y.id).not.toContain(">?<");
      if (y.price) expect(satilan.has(y.id), y.id).toBe(true);
    }
    expect(yiyecekler.length).toBeGreaterThanOrEqual(14);
  });
});
