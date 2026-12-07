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

import { CHAPTERS } from "../src/content/story";
import { advanceStory } from "../src/engine/story";
describe("Bölüm 4'ün ikinci yarısı (eski Eksik Rün zinciri)", () => {
  it("8 görev Ocak'ın kalbinden sonra sırayla, oyuncunun yaptıklarına bağlı açılır", () => {
    const b4 = CHAPTERS.find(c => c.id === "b4")!; expect(b4.milestones.filter(m => !m.side).map(m => m.id).slice(-8)).toEqual(["e_kayit", "e_hesap", "e_sungur", "e_kendi", "e_plan", "e_kanit", "e_final", "e_sonra"]);
    const s = newGame(cfg, 4); s.story.reached.push("d_bahar"); advanceStory(s); expect(s.story.reached).toContain("e_kayit"); expect(s.story.reached).not.toContain("e_hesap");
    s.story.flags.borcEn = 3; advanceStory(s); expect(s.story.reached).toContain("e_hesap");
    s.dovmeler = [{ id: 1, kalip: "kendi", gun: 1 }]; advanceStory(s); expect(s.story.reached).toContain("e_sungur");
    s.adlar = { ates_topu: "Kızıl" }; s.borc = 0; advanceStory(s);
    for (const id of ["e_kendi", "e_plan", "e_kanit", "e_final"]) expect(s.story.reached, id).toContain(id);
    expect(s.story.reached).not.toContain("e_sonra"); s.day += 1; advanceStory(s); expect(s.story.reached).toContain("e_sonra");
  });
});

import { fill } from "../src/content/scenes";
describe("NPC büyüyü adınla anar", () => {
  it("{buyu} verdiğin adla dolar, adsızsa özgün ad", () => {
    expect(fill("Şu {buyu}...", "Akif", "Kızıl Yumak")).toBe("Şu Kızıl Yumak..."); expect(fill("Şu {buyu}...", "Akif")).toBe("Şu ateş topu...");
  });
});
