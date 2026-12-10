import { describe, it, expect } from "vitest";
import { config } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { acceptQuest } from "../src/engine/quests";
import { tanidikDurum } from "../src/engine/tanidik";
import { NPCS } from "../src/content/world";

describe("Defter Tanıdıklar", () => {
  it("ilk görevde yalnız Hasan tanıdık; ünle açılanlar ?, diğerleri gizli", () => {
    const s = newGame(config); acceptQuest(s, "mesaj");
    const d = Object.fromEntries(NPCS.map(n => [n.id, tanidikDurum(s, n, 0, "taspinar")]));
    expect(Object.entries(d).filter(([, v]) => v === "tanidik").map(([k]) => k)).toEqual(["hasan"]);
    for (const id of ["ayse", "nuri", "kemal", "zehra"]) expect(d[id]).toBe("bilinmiyor");
    for (const n of NPCS.filter(n => n.minRep === undefined && n.id !== "hasan")) expect(d[n.id]).toBe("gizli");
  });
  it("tanışınca açılır; ün yetince minRep'li kişi tanınır", () => {
    const s = newGame(config);
    const fadime = NPCS.find(n => n.minRep === undefined && n.id !== "hasan" && (n.region ?? "taspinar") === "taspinar")!;
    s.metNpcs.push(fadime.id);
    expect(tanidikDurum(s, fadime, 0, "taspinar")).toBe("tanidik");
    const ayse = NPCS.find(n => n.id === "ayse")!;
    expect(tanidikDurum(s, ayse, ayse.minRep!, "taspinar")).toBe("tanidik");
  });
});
