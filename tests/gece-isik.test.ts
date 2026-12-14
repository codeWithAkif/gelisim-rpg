import { describe, it, expect } from "vitest";
import { karanlik, ayAcik, isikDuzeyi, AY_DONGU, AY_SURE, KAR_SN } from "../src/engine/gece-isik";

describe("Sonsuz gece ışığı", () => {
  it("gece ilerledikçe koyulaşır; ay çıkınca açılır, sonra yine kapanır", () => {
    expect(karanlik(600, 10)).toBeGreaterThan(karanlik(0, 10));
    const ayOrta = AY_DONGU + AY_SURE / 2; expect(ayAcik(ayOrta)).toBe(true); expect(ayAcik(AY_DONGU + AY_SURE + 1)).toBe(false);
    expect(karanlik(0, ayOrta)).toBeLessThan(karanlik(0, AY_DONGU + AY_SURE + 1));
    expect(ayAcik(10)).toBe(false);   // ilk yarım dakika ay yok
    expect(KAR_SN).toBeGreaterThan(60);
  });
  it("aydınlık ışığa yakınken tam, kenarda söner, dışarıda sıfır (göz yalnız karanlıkta parlar)", () => {
    const L = [{ x: 0, y: 0, r: 20, g: 1, sicak: true }];
    expect(isikDuzeyi(L, 3, 0)).toBe(1); expect(isikDuzeyi(L, 15, 0)).toBeGreaterThan(0); expect(isikDuzeyi(L, 15, 0)).toBeLessThan(1); expect(isikDuzeyi(L, 25, 0)).toBe(0);
  });
});
