import { describe, it, expect } from "vitest";
import { mangalaBaslat, oyna, hamleler, kazanan, mangalaSec, mangalaBitir, mangalaOturur, bahisSecenek, rakip, masaRakipleri, RAKIPLER, type Mangala, type Tarz } from "../src/engine/mangala";
import { Rng } from "../src/engine/rng";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";

const toplam = (t: Mangala) => t.k.reduce((a, b) => a + b, 0);
const tahta = (k: number[], sira: 0 | 1 = 0): Mangala => ({ k, sira, bitti: false });

describe("Mangala", () => {
  it("dağıtma: bir taş aynı kuyuya, kalanı sırayla; 48 taş hiç değişmez", () => {
    const t = mangalaBaslat(); expect(toplam(t)).toBe(48); expect(hamleler(t)).toEqual([0, 1, 2, 3, 4, 5]);
    const r = oyna(t, 0)!; expect(r.t.k.slice(0, 4)).toEqual([1, 5, 5, 5]); expect(r.t.sira).toBe(1); expect(toplam(r.t)).toBe(48);
    expect(oyna(t, 8)).toBeNull();   // sıra sende: rakibin kuyusu oynanmaz
  });
  it("son taş hazineye düşerse bir daha oynarsın; tek taş yanına geçer", () => {
    const r = oyna(mangalaBaslat(), 3)!; expect(r.t.k[6]).toBe(1); expect(r.t.sira).toBe(0); expect(r.olay.some(o => o.t === "tekrar")).toBe(true);
    const k = Array(14).fill(0); k[2] = 1; k[10] = 3; const r2 = oyna(tahta(k), 2)!; expect(r2.t.k[2]).toBe(0); expect(r2.t.k[3]).toBe(1);
  });
  it("son taş rakibin kuyusunu çift yaparsa hepsi senin; rakibin hazinesi atlanır", () => {
    const k = Array(14).fill(0); k[5] = 3; k[8] = 1; k[1] = 1; const r = oyna(tahta(k), 5)!;   // 5,6,7 → 7'de 1 (tek), almaz
    expect(r.t.k[7]).toBe(1); const k2 = Array(14).fill(0); k2[5] = 3; k2[7] = 1; k2[1] = 1; k2[10] = 1; const r2 = oyna(tahta(k2), 5)!;
    expect(r2.t.k[7]).toBe(0); expect(r2.t.k[6]).toBe(1 + 2);
    const k3 = Array(14).fill(0); k3[12] = 3; k3[2] = 1; k3[9] = 1; const r3 = oyna(tahta(k3, 1), 12)!; expect(r3.t.k[6]).toBe(0); expect(r3.t.k[13]).toBe(1);   // 12,13,0: rakip senin hazineni atlamaz, kendi hazinesine koyar
  });
  it("son taş kendi boş kuyuna düşer, karşısı doluysa ikisi de senin", () => {
    const k = Array(14).fill(0); k[1] = 1; k[10] = 4; k[4] = 1; const r = oyna(tahta(k), 1)!;   // 1 → 2 (boş); karşısı 10
    expect(r.t.k[2]).toBe(0); expect(r.t.k[10]).toBe(0); expect(r.t.k[6]).toBe(5); expect(r.olay.find(o => o.t === "topla")).toMatchObject({ neden: "bos", n: 5 });
  });
  it("bir yan boşalınca biter; boşalan yan öbür yandakileri alır", () => {
    const k = Array(14).fill(0); k[5] = 1; k[6] = 20; k[8] = 3; k[13] = 24; const r = oyna(tahta(k), 5)!;
    expect(r.t.bitti).toBe(true); expect(r.t.k[6]).toBe(24); expect(r.t.k[13]).toBe(24); expect(kazanan(r.t)).toBe(-1); expect(toplam(r.t)).toBe(48);
  });
  it("yapay zekâ: derin tarayan sığ olanı çoğunlukla yener; en derin rakip de bir telefonda hızlı karar verir", () => {
    const derin: Tarz = { derinlik: 5, hata: 0, biriktir: 0.2, acgozlu: 0 }, sig: Tarz = { derinlik: 1, hata: 0.3, biriktir: 0, acgozlu: 0.5 };
    let yendi = 0; for (let g = 0; g < 10; g++) { const rng = new Rng(g + 1); let t = mangalaBaslat((g % 2) as 0 | 1);
      while (!t.bitti) t = oyna(t, mangalaSec(t, t.sira === 1 ? derin : sig, rng))!.t;
      if (kazanan(t) === 1) yendi++; }
    expect(yendi).toBeGreaterThanOrEqual(8);
    const g = rakip("gulizar")!; const t0 = Date.now(); mangalaSec(oyna(mangalaBaslat(), 2)!.t, g.tarz, new Rng(3)); expect(Date.now() - t0).toBeLessThan(1500);
  });
  it("masa: rakip yerinde oturur, bahis cebin ve rakibin sınırınca; yenince bahis gelir, ilk yengide yöre konuşur", () => {
    expect(masaRakipleri("karacam_han").map(r => r.id).sort()).toEqual(["selim", "yaren"]); expect(RAKIPLER.every(r => r.laf.basla.length > 0)).toBe(true);
    const s = newGame(cfg, 5); const rk = rakip("ayse")!; s.location = "yayla"; expect(mangalaOturur(s, rk).ok).toBe(false);
    s.location = rk.yer; s.money = 6; expect(mangalaOturur(s, rk).ok).toBe(true); expect(Math.max(...bahisSecenek(s, rk))).toBe(2);
    const k = Array(14).fill(0); k[6] = 30; k[13] = 18; const bitti: Mangala = { k, sira: 0, bitti: true };
    const m0 = s.minute, r = mangalaBitir(cfg, s, rk, bitti, 2); expect(r.sonuc).toBe(0); expect(s.money).toBe(8); expect(r.ilk).toBe(true); expect(s.minute).toBeGreaterThan(m0);
    expect(Object.keys(r.gains)).toContain("taktik"); expect(mangalaBitir(cfg, s, rk, bitti, 2).ilk).toBe(false);
    const yenik: Mangala = { k: [0, 0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0, 38], sira: 0, bitti: true }; mangalaBitir(cfg, s, rk, yenik, 2); expect(s.money).toBe(8);
  });
});
