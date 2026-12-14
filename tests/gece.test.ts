import { describe, it, expect } from "vitest";
import { config } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { geceDalga, geceBaslat, geceDalgaBaslat, geceAdim, geceSec, geceBitir, GECE_ONDER } from "../src/engine/gece";

const cfg = config;
const kos = (kosu: ReturnType<typeof geceBaslat>, sn: number) => { for (let t = 0; t < sn && kosu.sg.phase === "fight"; t += 0.1) geceAdim(cfg, kosu, 0.1); };

describe("Sonsuz gece", () => {
  it("dalgalar büyür, türler katılır, beşte bir önder gelir", () => {
    const say = (n: number) => geceDalga(n).foes.reduce((a, f) => a + f.count, 0);
    expect(say(0)).toBeLessThan(say(5)); expect(say(5)).toBeLessThan(say(12));
    expect(geceDalga(0).foes.map(f => f.def)).toEqual(["kurt"]);
    expect(geceDalga(7).foes.map(f => f.def)).toContain("kar_kurdu");
    expect(geceDalga(GECE_ONDER - 1).foes.some(f => f.def === "muhafiz")).toBe(true);
    expect(geceDalga(1).interval).toBeGreaterThan(geceDalga(15).interval);
  });
  it("koşu kaydın kopyasıyla oynanır; ana kayda yalnız rekor yazılır", () => {
    const s = newGame(cfg, 7); const hp = s.hp; const attrs = JSON.stringify(s.attrs);
    const k = geceBaslat(cfg, s, 11);
    k.s.attrs.kilic.level += 50; k.sg.hp = 1;
    expect(s.hp).toBe(hp); expect(JSON.stringify(s.attrs)).toBe(attrs);
    const r = geceBitir(s, k); expect(r.rekor).toBe(false);   // 0 puan rekor değil
    expect(s.gece).toEqual({ enIyi: 0, enDalga: 0, kosu: 1 });
  });
  it("dalga biter, kazanılmaz: üç güçlenme sunulur, biri seçilince sonraki dalga başlar", () => {
    const s = newGame(cfg, 3); s.attrs.kilic.level = 60; s.attrs.ust_govde.level = 60;
    const k = geceBaslat(cfg, s, 5);
    for (let d = 0; d < 3; d++) {
      geceDalgaBaslat(k); expect(k.sg.phase).toBe("fight");
      k.sg.hp = k.sg.maxHp = 9999; kos(k, 300);
      expect(k.sg.phase).toBe("rest"); expect(k.sg.wave).toBe(d + 1);
      expect(k.secenek).toHaveLength(3); expect(new Set(k.secenek).size).toBe(3);
      expect(geceSec(cfg, k, "yok")).toBe(false);
      expect(geceSec(cfg, k, k.secenek![0])).toBe(true);
      expect(geceSec(cfg, k, k.secenek![0] ?? "x")).toBe(false);   // ikinci seçim yok
    }
    expect(k.secilen).toHaveLength(3);
    expect(k.sg.def.waves.length).toBeGreaterThan(k.sg.wave);   // sıradaki dalga hep hazır
    const r = geceBitir(s, k); expect(r.dalga).toBe(3); expect(r.puan).toBe(300 + r.oldurme * 10); expect(r.rekor).toBe(true);
  });
  it("güçlenmeler gerçekten işler", () => {
    const s = newGame(cfg, 3); const k = geceBaslat(cfg, s, 9);
    k.sg.phase = "rest"; const mh = k.sg.maxHp; k.secenek = ["post", "kazik", "kilic"];
    geceSec(cfg, k, "post"); expect(k.sg.maxHp).toBe(mh + Math.round(mh * 0.25));
    k.secenek = ["kazik"]; const b = k.sg.budget; geceSec(cfg, k, "kazik"); expect(k.sg.budget).toBe(b + 2);
    k.secenek = ["kilic"]; const kl = k.s.attrs.kilic.level; geceSec(cfg, k, "kilic"); expect(k.s.attrs.kilic.level).toBe(kl + 6);
  });
  it("dalgalar güçlenir; ölünce koşu biter", () => {
    const k = geceBaslat(cfg, newGame(cfg, 4), 2); const z0 = k.zk0;
    k.sg.wave = 10; k.sg.phase = "rest"; geceDalgaBaslat(k); expect(k.sg.zk).toBeCloseTo(z0 * 1.7);
    k.sg.hp = 0.5; kos(k, 120); expect(k.sg.phase).toBe("lost");
  });
});

describe("Sonsuz gece büyüleri", () => {
  it("taze karakter de en az bir büyü atabilir; ana kayıt değişmez", async () => {
    const { siegeSpells } = await import("../src/engine/siege");
    const s = newGame(cfg, 8); const els = [...s.knownElements];
    const k = geceBaslat(cfg, s, 1); geceDalgaBaslat(k);
    expect(k.s.knownElements.length).toBeGreaterThan(0);
    expect(siegeSpells(cfg, k.s, k.sg).some(x => x.ok)).toBe(true);
    expect(s.knownElements).toEqual(els);
  });
});
