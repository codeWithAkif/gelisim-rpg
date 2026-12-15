import { describe, it, expect } from "vitest";
import { kacisBaslat, kacisAdim, seritDegis, kacisBuyu, kacisBuyulari, kacisKaydet, kacisOdulu, kacisPuan, kovaHiz, kervanHiz, KBOY, KHIZ, HAYDUT_X, HASAR, OK_SURE, TAKIP_ILK, ENGEL, type Kacis } from "../src/engine/kervan-kacis";
import { Rng } from "../src/engine/rng";
import { newGame } from "../src/engine/state";
import { config as cfg } from "../src/engine/config";
import { botKosu } from "../tools/kervan-bot";

const bos = (k: Kacis) => { k.engeller = []; k.sonX = 1e9; };   // yol boş (üretim durur)
describe("Kervan kaçışı (yan oyun)", () => {
  it("yol her sırada en az bir şeridi açık bırakır", () => {
    const rng = new Rng(4), k = kacisBaslat([]); k.yuk = 1e9; k.t = -1e4;   // kovalayan yetişmez
    const sira = new Map<number, Set<number>>();
    for (let i = 0; i < 3000 && k.faz === "oyun"; i++) { kacisAdim(k, 0.05, rng); for (const e of k.engeller) if (ENGEL.includes(e.tur)) { const s = sira.get(e.x) ?? new Set(); s.add(e.serit); sira.set(e.x, s); } }
    expect(sira.size).toBeGreaterThan(40);
    for (const s of sira.values()) expect(s.size).toBeLessThan(3);
  });
  it("şeritteki kayaya çarpınca sarsılır, yavaşlar, yük düşer; öbür şeritte geçer", () => {
    const rng = new Rng(1), k = kacisBaslat([]); bos(k);
    k.engeller = [{ id: 1, x: 10, serit: 1, tur: "kaya" }, { id: 2, x: 20, serit: 0, tur: "kaya" }, { id: 3, x: 30, serit: 1, tur: "sandik" }];
    for (let i = 0; i < 25; i++) kacisAdim(k, 0.05, rng);   // 10 m'yi geçti
    expect(k.yuk).toBe(100 - HASAR.kaya); expect(k.sarsT).toBeGreaterThan(0); expect(kervanHiz(k)).toBeLessThan(KHIZ);
    for (let i = 0; i < 80 && k.x < 35; i++) kacisAdim(k, 0.05, rng);
    expect(k.yuk).toBe(100 - HASAR.kaya); expect(k.mal).toBe(1);
    expect(seritDegis(k, -1)).toBe(true); expect(seritDegis(k, -1)).toBe(false);   // en üstte
  });
  it("kovalayan zamanla hızlanır; yetişirse kervan yakalanır", () => {
    const rng = new Rng(2), k = kacisBaslat([]); bos(k);
    const v0 = kovaHiz(k); k.t = 100; expect(kovaHiz(k)).toBeGreaterThan(v0); k.t = 0;
    k.sarsT = 1e9; for (let i = 0; i < 400 && k.faz === "oyun"; i++) kacisAdim(k, 0.05, rng);
    expect(k.faz).toBe("yakalandi");
  });
  it("haydutlar katılınca okçu şeride nişan alır; şerit değiştiren kurtulur", () => {
    const rng = new Rng(3), k = kacisBaslat([]); bos(k); k.x = HAYDUT_X - 1; k.takip = 40;
    let nisan: number | null = null;
    for (let i = 0; i < 200 && nisan === null; i++) { kacisAdim(k, 0.05, rng); for (const o of k.olay) if (o.k === "nisan") nisan = o.serit; }
    expect(k.haydut).toBe(true); expect(nisan).not.toBeNull();
    seritDegis(k, nisan === 0 ? 1 : -1); const y = k.yuk;
    for (let i = 0; i < OK_SURE / 0.05 + 2; i++) kacisAdim(k, 0.05, rng);
    expect(k.yuk).toBe(y);
    // kalan vurulur
    k.oklar = [{ id: 99, serit: k.serit, t: 0.1 }]; kacisAdim(k, 0.05, rng); kacisAdim(k, 0.05, rng); expect(k.yuk).toBe(y - HASAR.ok);
  });
  it("büyüler: alev iter, ayaz dondurur, toprak öndekini kırar, rüzgâr hızlandırır; kötü çizim hakkı yakar", () => {
    const k = kacisBaslat(["el_ates", "el_ayaz", "el_toprak", "el_hava"]); bos(k); k.run = 9; k.takip = 5;
    expect(kacisBuyu(k, "ates", 0.9)).toBe(true); expect(k.takip).toBeGreaterThan(5 + 8); expect(kovaHiz(k)).toBeLessThan(5);
    expect(kacisBuyu(k, "ayaz", 0.9)).toBe(true); expect(kovaHiz(k)).toBe(0);
    k.engeller = [{ id: 1, x: 15, serit: 1, tur: "kaya" }, { id: 2, x: 200, serit: 1, tur: "kaya" }];
    kacisBuyu(k, "toprak", 0.9); expect(k.engeller[0].alindi).toBe(true); expect(k.engeller[1].alindi).toBeFalsy();
    k.oklar = [{ id: 3, serit: 1, t: 1 }]; kacisBuyu(k, "hava", 0.9); expect(k.oklar).toHaveLength(0); expect(kervanHiz(k)).toBeGreaterThan(KHIZ);
    const r = k.run, tk = k.takip; expect(kacisBuyu(k, "ates", 0.1)).toBe(true); expect(k.run).toBe(r - 1); expect(k.takip).toBe(tk);   // dağıldı
    k.run = 0; expect(kacisBuyu(k, "ates", 1)).toBe(false);
    expect(kacisBuyulari([])).toEqual(["ates"]); expect(kacisBuyu(kacisBaslat([]), "ayaz", 1)).toBe(false);   // bilmediğin madde
  });
  it("geçide varan kurtulur; rekor kayda yazılır", () => {
    const rng = new Rng(5), k = kacisBaslat([]); bos(k); k.takip = 40; k.t = -1e4; k.hizT = 1e9;   // kovalayan geride kalır, oklar savrulur
    for (let i = 0; i < 4000 && k.faz === "oyun"; i++) kacisAdim(k, 0.05, rng);
    expect(k.faz).toBe("vardi"); expect(k.x).toBe(KBOY);
    const s = newGame(cfg, 1); const para = s.money; const a = kacisKaydet(cfg, s, k); expect(a.rekor).toBe(true); expect(s.kacis).toEqual({ enIyi: kacisPuan(k), vardi: 1, kosu: 1 });
    expect(a.sayildi).toBe(true); expect(s.money).toBe(para + kacisOdulu(k)); expect(kacisOdulu(k)).toBeLessThanOrEqual(6);
    const b = kacisKaydet(cfg, s, kacisBaslat([])); expect(b.rekor).toBe(false); expect(b.sayildi).toBe(false); expect(s.kacis!.kosu).toBe(2);
    expect(TAKIP_ILK).toBeGreaterThan(0);
  });
  it("denge (bot): iyi oyuncu çoğunlukla varır, zayıf çoğunlukla varamaz", () => {
    const oran = (a: { q: number; tepki: number; hata: number; gorus: number }) => { let n = 0; for (let i = 1; i <= 60; i++) if (botKosu(i, a).faz === "vardi") n++; return n / 60; };
    const iyi = oran({ q: 0.9, tepki: 0.2, hata: 0.01, gorus: 28 }), orta = oran({ q: 0.65, tepki: 0.3, hata: 0.04, gorus: 20 }), zayif = oran({ q: 0.4, tepki: 0.5, hata: 0.15, gorus: 11 });
    expect(iyi).toBeGreaterThan(0.65); expect(orta).toBeGreaterThan(0.3); expect(orta).toBeLessThan(0.75); expect(zayif).toBeLessThan(0.35);
  });
});
