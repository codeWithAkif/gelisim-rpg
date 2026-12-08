// Açılış kavgası: kazanılmaz; iyi oynayan sona kadar dayanır ve kurt püskürtür, kötü oynayan erken düşer.
import { test, expect } from "vitest";
import { KAVGA, ISIRIK, kavgaBaslat, siradaki, kavgaIsle, sonSatir, kavgaIz, onceSatir, gosterimVar } from "../src/engine/ilk-kavga";

const oyna = (q: (i: number) => number) => { const k = kavgaBaslat(); let n = 0; while (siradaki(k)) { onceSatir(k); expect(kavgaIsle(k, q(n++)).length).toBeGreaterThan(0); } return { k, n }; };

test("kusursuz oyuncu bütün adımları oynar, nefesi tam kalır, yine de kavga biter ve düşer", () => {
  const { k, n } = oyna(() => 1);
  expect(n).toBe(KAVGA.length); expect(k.bitti).toBe(true); expect(k.nefes).toBe(1);
  expect(k.geri).toBe(KAVGA.filter(a => a.k === "vur").length);
  expect(k.kurt).toBe(1 + KAVGA.filter(a => a.katil).length);
  expect(sonSatir(k)).toContain("arkamdan");
  expect(kavgaIz(k)).toEqual({ acilis_geri: 3, acilis_isirik: 0 });
});

test("hiç kaçamayan oyuncu dört ısırıkta erken düşer; vurmak nefes vermez", () => {
  const { k, n } = oyna(() => 0);
  expect(Math.ceil(1 / ISIRIK - 1e-9)).toBe(4);
  expect(k.isirik).toBe(4); expect(n).toBeLessThan(KAVGA.length); expect(k.geri).toBe(0);
  expect(sonSatir(k)).toContain("Dizlerim");
});

test("yarım kaçış yarım ısırık sayar; sıra kısa (ilk dakika: en çok on hareket) ve ilk adım kaçış", () => {
  const k = kavgaBaslat(); kavgaIsle(k, 0.3); expect(k.nefes).toBeCloseTo(1 - ISIRIK / 2); expect(k.isirik).toBe(0);
  expect(KAVGA.length).toBeLessThanOrEqual(10); expect(KAVGA[0].k).toBe("kac");
  expect(KAVGA[KAVGA.length - 1].k).toBe("kac");
});

test("el gösterimi yalnız ilk kaçışta ve ilk vuruşta çıkar", () => {
  const k = kavgaBaslat(); const goster: string[] = [];
  while (siradaki(k)) { if (gosterimVar(k)) goster.push(siradaki(k)!.k); kavgaIsle(k, 1); }
  expect(goster).toEqual(["kac", "vur"]);
});
