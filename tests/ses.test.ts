import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { BUYU_SESI, DUNYA_SESI, ATIS_SESI, BILINMEYEN_BUYU, buyuKaydi, kayitSec, perdeOyna, calabilir, EN_COK_SES, AYNI_SES_ARA } from "../src/engine/ses";
import { MADDE_TURU } from "../src/content/synthesis";

const dosya = (ad: string) => `src/assets/ses/efekt_${ad}.ogg`;
const kaynaklar = readFileSync("src/assets/ses/KAYNAKLAR.md", "utf8");

describe("efekt sesleri", () => {
  it("her büyü türünün kendi kaydı var ve dosyası duruyor", () => {
    for (const tur of new Set(Object.values(MADDE_TURU))) expect(BUYU_SESI[tur], tur).toBeTruthy();
    const hepsi = [...Object.values(BUYU_SESI), ...Object.values(DUNYA_SESI), ATIS_SESI, BILINMEYEN_BUYU];
    for (const k of hepsi) { for (const ad of [k.ses, ...(k.alt ?? [])]) expect(existsSync(dosya(ad)), ad).toBe(true); expect(k.vol).toBeGreaterThan(0); expect(k.vol).toBeLessThanOrEqual(1); }
  });
  it("büyü türleri birbirinden ayrı duyulur", () => {
    const sesler = Object.values(BUYU_SESI).map(k => k.ses);
    expect(new Set(sesler).size).toBe(sesler.length);
  });
  it("birden çok kaydı olan olay hepsini kullanır", () => {
    const k = BUYU_SESI.buz; expect(k.alt?.length).toBeGreaterThan(0);
    expect(kayitSec(k, 0)).toBe(k.ses); expect(kayitSec(k, 0.999)).toBe(k.alt!.at(-1));
    expect(kayitSec({ ses: "tok", vol: 1 }, 0.7)).toBe("tok");
  });
  it("bilinmeyen tür tok darbeye düşer", () => {
    expect(buyuKaydi("other")).toBe(BILINMEYEN_BUYU);
    expect(buyuKaydi(undefined)).toBe(BILINMEYEN_BUYU);
    expect(buyuKaydi("ates")).toBe(BUYU_SESI.ates);
  });
  it("her kaydın kaynağı KAYNAKLAR.md'de yazılı (CC0)", () => {
    for (const ad of new Set([...Object.values(BUYU_SESI), ...Object.values(DUNYA_SESI), ATIS_SESI].flatMap(k => [k.ses, ...(k.alt ?? [])]))) expect(kaynaklar, ad).toContain(`efekt_${ad}.ogg`);
  });
  it("perde ±%6 oynar; aynı ses sık başlamaz, çok ses yığılmaz", () => {
    expect(perdeOyna(0)).toBeCloseTo(0.94); expect(perdeOyna(1)).toBeCloseTo(1.06);
    expect(calabilir(1, undefined, 0)).toBe(true);
    expect(calabilir(1, 1 - AYNI_SES_ARA / 2, 0)).toBe(false);
    expect(calabilir(1, 0.5, EN_COK_SES)).toBe(false);
  });
  it("dört savaş sahnesi büyü sesini ortak yerden çalar", () => {
    for (const f of ["battle-view", "siege-view", "nobet-view", "scav-view"]) {
      const s = readFileSync(`src/ui/${f}.ts`, "utf8");
      expect(s, f).toContain("buyuSesi(");
      expect(s, f).toContain("atisSesi(");
    }
  });
});
