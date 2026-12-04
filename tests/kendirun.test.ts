import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { adVer, adHakki, buyuAdi, uygulaAdlar, asilAd } from "../src/engine/kendirun";

describe("rün stüdyosu: büyüye kendi adını ver", () => {
  it("ad verilir, config'e yazılır, anlatım adı kullanır", () => {
    const s = newGame(cfg, 4); const asil = cfg.spell.get("ates_topu")!.name;
    const r = adVer(cfg, s, "ates_topu", "  Kızıl <Yumak> "); expect(r).toEqual({ ok: true, ad: "Kızıl Yumak" });
    expect(cfg.spell.get("ates_topu")!.name).toBe("Kızıl Yumak"); expect(buyuAdi(cfg, s, "ates_topu")).toBe("Kızıl Yumak");
    expect(asilAd(cfg, "ates_topu")).toBe(asil);
    cfg.spell.get("ates_topu")!.name = asil;
  });
  it("kısa ad, aynı ad ve hak sınırı reddedilir", () => {
    const s = newGame(cfg, 4); const ids = [...cfg.spell.keys()].slice(0, 4); const hepsi = ids.map(i => cfg.spell.get(i)!.name);
    expect(adVer(cfg, s, ids[0], "x").ok).toBe(false);
    expect(adVer(cfg, s, ids[0], "Bir").ok).toBe(true);
    expect(adVer(cfg, s, ids[1], "bir").ok).toBe(false);
    expect(adVer(cfg, s, ids[1], "İki").ok).toBe(true);
    expect(adHakki(s)).toBe(2); expect(adVer(cfg, s, ids[2], "Üç").ok).toBe(false);
    ids.forEach((i, k) => { cfg.spell.get(i)!.name = hepsi[k]; });
    s.adlar = {}; uygulaAdlar(cfg, s);
  });
});
