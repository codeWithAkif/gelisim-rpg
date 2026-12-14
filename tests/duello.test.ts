import { describe, it, expect } from "vitest";
import { YENER, UNSURLAR, yener, carp, cizimCarpan, ESIK, kosuBaslat, duelloBaslat, kartOyna, turBitir, niyet, duelloSonu, odulSecenek, odulAl, siradakiKarsi, duelloKaydet, GOLGELER, KUT, EL, type Duello } from "../src/engine/duello";
import { botKosu } from "../tools/duello-bot";
import { Rng } from "../src/engine/rng";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";

describe("Rün düellosu", () => {
  it("maddeler bir halka: her madde birini yener, birine yenilir; şimşek suyu, su ateşi yener", () => {
    expect(yener("simsek", "su")).toBe(true); expect(yener("su", "ates")).toBe(true); expect(yener("ates", "su")).toBe(false);
    for (const u of UNSURLAR) { expect(UNSURLAR.filter(x => YENER[x] === u)).toHaveLength(1); expect(YENER[u]).not.toBe(u); }
  });
  it("vuruş kalkana çarpar: karşı madde deler (×1,5), yenilen madde takılır ve yarısı geri döner, ilgisiz kalkan emer", () => {
    expect(carp(10, "su", { unsur: "ates", deger: 20 })).toMatchObject({ can: 15, kalkan: null, carpan: 1.5 });
    expect(carp(10, "ates", { unsur: "su", deger: 2 })).toMatchObject({ can: 0, yansit: 5 });
    expect(carp(10, "ates", { unsur: "toprak", deger: 4 })).toMatchObject({ can: 6, kalkan: null, emilen: 4 });
    expect(carp(10, "ates", null)).toMatchObject({ can: 10 });
  });
  it("çizim gücü çarpar; dağılan çizim kartı boşa harcar", () => {
    expect(cizimCarpan(ESIK - 0.01)).toBe(0); expect(cizimCarpan(1)).toBeGreaterThan(cizimCarpan(0.5));
    const k = kosuBaslat(["el_ates"]); const d = duelloBaslat(k, new Rng(1)); const c = d.el.find(x => x.tur === "vur") ?? d.el[0];
    const can0 = d.can; expect(kartOyna(k, d, c.id, 0.1)).toBe(true); expect(d.can).toBe(can0); expect(d.olay.at(-1)).toEqual({ k: "dagildi" }); expect(d.kut).toBe(KUT - 1);
  });
  it("tur: gölge niyetini yapar; doğru kalkan vuruşu tutar ve yarısını geri vurur; sonra yeni el gelir", () => {
    const k = kosuBaslat(["el_ates", "el_su"]); const d: Duello = duelloBaslat(k, new Rng(2)); const n = niyet(d); expect(n).toMatchObject({ tur: "vur", unsur: "ates" });
    d.el.push({ id: 999, unsur: "su", tur: "koru", guc: 6 }); kartOyna(k, d, 999, 1);
    const ben = k.can, golge = d.can; turBitir(k, d, new Rng(3)); expect(k.can).toBe(ben); expect(d.can).toBeLessThan(golge);
    expect(d.el).toHaveLength(EL); expect(d.kut).toBe(KUT); expect(d.benKalkan).toBeNull();
    const k2 = kosuBaslat(["el_ates"]); const d2 = duelloBaslat(k2, new Rng(2)); const c0 = k2.can; turBitir(k2, d2, new Rng(4)); expect(k2.can).toBeLessThan(c0);   // kalkansız vurulur
  });
  it("koşu: yenince sıradaki gölge, ödül çoğunlukla ona karşı kalkan; beşinci gölgeyle ya da yenilgiyle biter; kayda rekor yazılır", () => {
    const k = kosuBaslat(["el_ates"]); const d = duelloBaslat(k, new Rng(5)); d.sonuc = "kazandi"; duelloSonu(k, d); expect(k.sira).toBe(1); expect(k.bitti).toBe(false);
    const sk = siradakiKarsi(k)!; expect(sk.golge.id).toBe(GOLGELER[1].id); expect(YENER[sk.karsi]).toBe(sk.unsur);
    let karsi = 0; for (let i = 0; i < 40; i++) { const o = odulSecenek(k, d.golge, new Rng(i + 1)); if (o[0].k === "kart" && o[0].kart.unsur === sk.karsi) karsi++; } expect(karsi).toBeGreaterThan(20);
    const n0 = k.deste.length; odulAl(k, { k: "kart", kart: { unsur: "toprak", tur: "koru", guc: 7 } }); expect(k.deste).toHaveLength(n0 + 1);
    k.can = 10; odulAl(k, { k: "sifa", n: 14 }); expect(k.can).toBe(24);
    const d2 = duelloBaslat(k, new Rng(6)); d2.sonuc = "yenildi"; duelloSonu(k, d2); expect(k.bitti).toBe(true);
    const s = newGame(cfg, 1); expect(duelloKaydet(s, k).rekor).toBe(true); expect(s.duello).toEqual({ enIyi: 1, kosu: 1 }); expect(duelloKaydet(s, k).rekor).toBe(false);
  });
  it("denge: iyi çizen bot ara sıra beşini de yener, kötü çizen hiç yenemez; iyi çizen ortalama daha ileri gider", () => {
    const N = 80; const kos = (q: number) => Array.from({ length: N }, (_, i) => botKosu(i + 1, q));
    const iyi = kos(0.95), kotu = kos(0.35); const ort = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    expect(iyi.filter(x => x === 5).length).toBeGreaterThan(N * 0.08); expect(iyi.filter(x => x === 5).length).toBeLessThan(N * 0.5);
    expect(kotu.filter(x => x === 5).length).toBe(0); expect(ort(iyi)).toBeGreaterThan(ort(kotu) + 0.8);
    expect(Math.min(...kotu)).toBeGreaterThanOrEqual(1);   // ilk gölge herkese yenilir
  });
});
