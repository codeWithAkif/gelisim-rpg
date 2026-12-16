import { describe, it, expect } from "vitest";
import { dograPuan, yogurPuan, acPuan, YIRTIK, eklePuan, aralikPuan, karistirPuan, kavurPuan, KAVUR, kavurIlerle, yuzPuan, yemekPuani, ALTIN } from "../src/engine/yemek-oyun";
import { TARIFLER } from "../src/content/yemek";

describe("yemek mini oyunu puanları", () => {
  it("doğra: işarette tam, kaçırılan ve fazla kesik kırpar", () => {
    expect(dograPuan([0, 2, 5, 1], 4, 10)).toBe(1);
    expect(dograPuan([0, 0], 4, 10)).toBe(0.5);
    expect(dograPuan([0, 0, 0, 0, 0, 0], 4, 10)).toBeCloseTo(0.8);
    expect(dograPuan([30], 1, 10)).toBe(0);
  });
  it("yoğur: hedef itiş tam, yapıştıran dokunuşlar kırpar", () => {
    expect(yogurPuan(8, 0, 8)).toBe(1);
    expect(yogurPuan(4, 0, 8)).toBe(0.5);
    expect(yogurPuan(8, 5, 8)).toBeCloseTo(0.6);
  });
  it("aç: hedefte tam, yırtılırsa düşük", () => {
    expect(acPuan(100, 100)).toBe(1);
    expect(acPuan(80, 100)).toBeLessThan(0.5);
    expect(acPuan(100 * YIRTIK, 100)).toBe(0.2);
  });
  it("ekle: sıra yanlışları kırpar", () => {
    expect(eklePuan(0, 4)).toBe(1);
    expect(eklePuan(2, 4)).toBeCloseTo(0.7);
  });
  it("karıştır: tek yönlü yemekte yön değişimi keser", () => {
    expect(aralikPuan(5600, 7000)).toBe(1);
    expect(karistirPuan(5600, 7000, 2, false)).toBe(1);
    expect(karistirPuan(5600, 7000, 2, true)).toBe(0.5);
  });
  it("kavur ve çevir: yanan ve çiğ düşer, altın aralık tam", () => {
    // parçaları iki saniyede bir dolaşan hepsini kızartır; hiç dokunulmayan parça yanar
    const kos = (aralik: number) => { let pis = 0, son = 0; for (let t = 0; t < KAVUR.sure; t += 50) { pis = kavurIlerle(pis, 50, t - son > KAVUR.sinir()); if (aralik && t - son >= aralik) son = t; } return pis; };
    const iyi = kos(2000); expect(iyi).toBeGreaterThanOrEqual(0.5); expect(iyi).toBeLessThanOrEqual(0.95);
    expect(kos(0)).toBeGreaterThan(0.95);
    expect(kavurPuan(9, 0, 9)).toBe(1);
    expect(kavurPuan(6, 3, 9)).toBeCloseTo(0.5);
    expect(yuzPuan((ALTIN[0] + ALTIN[1]) / 2)).toBe(1);
    expect(yuzPuan(0.2)).toBe(0);
    expect(yuzPuan(1)).toBe(0);
    expect(yuzPuan(0.52, 0.3)).toBe(1); expect(yuzPuan(0.52)).toBeLessThan(1); // el alıştıkça pencere genişler
  });
  it("toplam: ortalama, el alışkanlığı biraz yükseltir", () => {
    expect(yemekPuani([1, 0.5])).toBe(0.75);
    expect(yemekPuani([1, 0.5], 0.3)).toBeGreaterThan(0.75);
    expect(yemekPuani([])).toBe(0);
  });
  it("her tarifin adımı bilinen bir türdür; ekle adımları tarifin malzemesidir", () => {
    const tur = new Set(["dogra", "yogur", "ac", "ekle", "kavur", "karistir", "kaynat", "cevir"]);
    for (const t of TARIFLER) { expect(t.adimlar.length).toBeGreaterThan(1); for (const a of t.adimlar) { expect(tur.has(a.tur)).toBe(true); if (a.tur === "ekle") expect(a.malz!.length).toBeGreaterThan(1); } }
  });
});

describe("yemek adımı anlatımı", () => {
  it("her tarifin her adımı ne göreceğini, ne yapacağını ve neye dikkat edeceğini söyler", async () => {
    const { nasilYapilir } = await import("../src/ui/mutfak-view");
    for (const t of TARIFLER) for (const a of t.adimlar) {
      const n = nasilYapilir(a, t);
      expect(n.jest, `${t.id}/${a.tur}`).toBeTruthy();
      for (const s of [n.gorur, n.yap, n.dikkat]) expect(s.length, `${t.id}/${a.tur}`).toBeGreaterThan(15);
    }
  });
});
