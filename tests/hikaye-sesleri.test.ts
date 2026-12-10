import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { SCENES, type Beat } from "../src/content/scenes";

// sahnelerdeki tek seferlik seslerin hepsinin dosyası var mı (ui/feel.ts oneShot: ortam_ önekiz, harabe_/olay_/efekt_ tam adla)
function tekler(beats: Beat[]): string[] {
  return beats.flatMap(b => b.t === "tek" ? [b.id] : b.t === "sec" ? b.secenekler.flatMap(s => tekler(s.sonra)) : b.t === "eger" ? [...tekler(b.beats), ...tekler(b.yoksa ?? [])] : []);
}
const dosya = (id: string) => `src/assets/ses/${/^(harabe|olay|efekt)_/.test(id) ? id : "ortam_" + id}.ogg`;

describe("hikâye anlarının sesleri", () => {
  const hepsi = Object.values(SCENES).flatMap(s => tekler(s.beats));
  it("her tek seferlik sesin dosyası var", () => {
    expect(hepsi.length).toBeGreaterThan(10);
    for (const id of hepsi) expect(existsSync(dosya(id)), id).toBe(true);
  });
  it("her olay kaydının kaynağı KAYNAKLAR.md'de", () => {
    const k = readFileSync("src/assets/ses/KAYNAKLAR.md", "utf8");
    for (const id of new Set(hepsi.filter(x => x.startsWith("olay_")))) expect(k, id).toContain(`${id}.ogg`);
  });
});
