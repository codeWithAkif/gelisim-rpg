import { describe, it, expect } from "vitest";
import { kacisBaslat, kacisAdim, seritDegis, kacisBuyu, kacisBuyulari, kacisKaydet, kacisOdulu, kacisPuan, kervanHiz, kacisOkAt, kovaEkle, seviyeBoy, acikSeviye, haydutX, SEVIYE_EN, KBOY, KHIZ, HAYDUT_X, HASAR, OK_SURE, OK_DOLUM, ISIRIK, ISIRIK_GERI, TAKIP_ILK, ENGEL, type Kacis } from "../src/engine/kervan-kacis";
import { Rng } from "../src/engine/rng";
import { newGame } from "../src/engine/state";
import { config as cfg } from "../src/engine/config";
import { botKosu } from "../tools/kervan-bot";

const bos = (k: Kacis) => { k.engeller = []; k.sonX = 1e9; };   // yol boş (üretim durur)
const sessiz = (k: Kacis) => { k.kova = []; k.dogT = 1e9; };   // kovalayan yok, yenisi gelmez
describe("Kervan kaçışı (yan oyun)", () => {
  it("yol her sırada en az bir şeridi açık bırakır", () => {
    const rng = new Rng(4), k = kacisBaslat([]); k.yuk = 1e9; sessiz(k);
    const sira = new Map<number, Set<number>>();
    for (let i = 0; i < 3000 && k.faz === "oyun"; i++) { kacisAdim(k, 0.05, rng); for (const e of k.engeller) if (ENGEL.includes(e.tur)) { const s = sira.get(e.x) ?? new Set(); s.add(e.serit); sira.set(e.x, s); } }
    expect(sira.size).toBeGreaterThan(40);
    for (const s of sira.values()) expect(s.size).toBeLessThan(3);
  });
  it("şeritteki kayaya çarpınca sarsılır, yavaşlar, yük düşer; öbür şeritte geçer", () => {
    const rng = new Rng(1), k = kacisBaslat([]); bos(k); sessiz(k);
    k.engeller = [{ id: 1, x: 10, serit: 1, tur: "kaya" }, { id: 2, x: 20, serit: 0, tur: "kaya" }, { id: 3, x: 30, serit: 1, tur: "sandik" }];
    for (let i = 0; i < 25; i++) kacisAdim(k, 0.05, rng);   // 10 m'yi geçti
    expect(k.yuk).toBe(100 - HASAR.kaya); expect(k.sarsT).toBeGreaterThan(0); expect(kervanHiz(k)).toBeLessThan(KHIZ);
    for (let i = 0; i < 80 && k.x < 35; i++) kacisAdim(k, 0.05, rng);
    expect(k.yuk).toBe(100 - HASAR.kaya); expect(k.mal).toBe(1);
    expect(seritDegis(k, -1)).toBe(true); expect(seritDegis(k, -1)).toBe(false);   // en üstte
  });
  it("kovalayan tek tek yaklaşır; yetişen ısırır ve geri düşer; yükü bitiren ısırık yakalar", () => {
    const rng = new Rng(2), k = kacisBaslat([]); bos(k); sessiz(k); const v = kovaEkle(k, "kurt", 1, 3);
    for (let i = 0; i < 60 && k.yuk === 100; i++) kacisAdim(k, 0.05, rng);
    expect(k.yuk).toBe(100 - ISIRIK.kurt); expect(v.d).toBeGreaterThan(ISIRIK_GERI - 1);
    k.yuk = 5; v.d = 0.1; kacisAdim(k, 0.05, rng); expect(k.faz).toBe("yakalandi");
  });
  it("yay: sınırsız ama yavaş dolar; kurt tek ok, haydut iki ok, donuk olan tek okla kırılır", () => {
    const rng = new Rng(6), k = kacisBaslat([]); bos(k); sessiz(k); k.yuk = 1e9;
    const kurt = kovaEkle(k, "kurt", 0, 20), hay = kovaEkle(k, "haydut", 2, 20);
    expect(kacisOkAt(k, kurt.id)).toBe(true); expect(kacisOkAt(k, hay.id)).toBe(false);   // yay dolmadı
    for (let i = 0; i < 20; i++) kacisAdim(k, 0.05, rng); expect(k.kova.includes(kurt)).toBe(false);
    for (let n = 0; n < 2; n++) { for (let i = 0; i < OK_DOLUM / 0.05 + 1; i++) kacisAdim(k, 0.05, rng); expect(kacisOkAt(k, hay.id)).toBe(true); for (let i = 0; i < 12; i++) kacisAdim(k, 0.05, rng); }
    expect(k.kova.includes(hay)).toBe(false);
    const h2 = kovaEkle(k, "haydut", 1, 20); h2.donT = 5; for (let i = 0; i < OK_DOLUM / 0.05 + 1; i++) kacisAdim(k, 0.05, rng);
    kacisOkAt(k, h2.id); for (let i = 0; i < 12; i++) kacisAdim(k, 0.05, rng); expect(k.kova.includes(h2)).toBe(false);
  });
  it("haydutlar katılınca okçu şeride nişan alır; şerit değiştiren kurtulur", () => {
    const rng = new Rng(3), k = kacisBaslat([]); bos(k); sessiz(k); k.x = HAYDUT_X - 1; k.yuk = 1e6;
    let nisan: number | null = null;
    for (let i = 0; i < 200 && nisan === null; i++) { kacisAdim(k, 0.05, rng); for (const o of k.olay) if (o.k === "nisan") nisan = o.serit; }
    expect(k.haydut).toBe(true); expect(nisan).not.toBeNull();
    k.kova = k.kova.filter(v => v.tur === "haydut"); for (const v of k.kova) v.d = 30;
    seritDegis(k, nisan === 0 ? 1 : -1); const y = k.yuk;
    for (let i = 0; i < OK_SURE / 0.05 + 2; i++) kacisAdim(k, 0.05, rng);
    expect(k.yuk).toBe(y);
    // kalan vurulur
    k.oklar = [{ id: 99, serit: k.serit, t: 0.1 }]; kacisAdim(k, 0.05, rng); kacisAdim(k, 0.05, rng); expect(k.yuk).toBe(y - HASAR.ok);
  });
  it("büyüler hedefe: alev çevresini yakar, ayaz dondurur, toprak önde kırar arkada duvar diker, rüzgâr arkada savurur önde hızlandırır; kötü çizim hakkı yakar", () => {
    const rng = new Rng(7), k = kacisBaslat(["el_ates", "el_ayaz", "el_toprak", "el_hava"]); bos(k); sessiz(k); k.run = 20; k.yuk = 1e6;
    const a = kovaEkle(k, "kurt", 1, 10), b = kovaEkle(k, "kurt", 1, 12), c = kovaEkle(k, "kurt", 2, 25);
    expect(kacisBuyu(k, "ates", 0.9, { serit: 1, d: 11 })).toBe(true); expect(k.kova).toEqual([c]);   // yakındakiler yandı, uzaktaki kaldı
    kacisBuyu(k, "ayaz", 0.9, { serit: 2, d: 25 }); expect(c.donT).toBeGreaterThan(0);
    const d0 = c.d; kacisAdim(k, 0.5, rng); expect(c.d).toBeGreaterThan(d0);   // donuk geride kalır
    k.engeller = [{ id: 1, x: k.x + 15, serit: 1, tur: "kaya" }, { id: 2, x: k.x + 200, serit: 1, tur: "kaya" }];
    kacisBuyu(k, "toprak", 0.9, { on: true }); expect(k.engeller[0].alindi).toBe(true); expect(k.engeller[1].alindi).toBeFalsy();
    const w = kovaEkle(k, "kurt", 0, 8); kacisBuyu(k, "toprak", 0.9, { serit: 0, d: 6 }); expect(k.duvarlar).toHaveLength(1);
    for (let i = 0; i < 100 && k.kova.includes(w); i++) kacisAdim(k, 0.05, rng); expect(k.kova.includes(w)).toBe(false);   // duvara toslayan kurt düştü
    const r = kovaEkle(k, "haydut", 1, 6); k.oklar = [{ id: 3, serit: 1, t: 1 }]; kacisBuyu(k, "hava", 0.9, { serit: 1, d: 6 }); expect(r.d).toBeGreaterThan(15); expect(k.oklar).toHaveLength(0);
    kacisBuyu(k, "hava", 0.9, { on: true }); expect(kervanHiz(k)).toBeGreaterThan(KHIZ);
    const n = k.run, rd = r.d; expect(kacisBuyu(k, "ates", 0.1, { serit: 1, d: rd })).toBe(true); expect(k.run).toBe(n - 1); expect(k.kova.includes(r)).toBe(true);   // dağıldı
    k.run = 0; expect(kacisBuyu(k, "ates", 1)).toBe(false);
    expect(kacisBuyulari([])).toEqual(["ates"]); expect(kacisBuyu(kacisBaslat([]), "ayaz", 1)).toBe(false);   // bilmediğin madde
  });
  it("ateş: kurda çizilen ateş topu, yola çizilen ateş duvarı (bütün yol, süresince geçeni yakar)", () => {
    const rng = new Rng(8), k = kacisBaslat(["el_ates"]); bos(k); sessiz(k); k.run = 5; k.yuk = 1e6;
    const a = kovaEkle(k, "kurt", 0, 12), b = kovaEkle(k, "kurt", 2, 14), h = kovaEkle(k, "haydut", 1, 16);
    kacisBuyu(k, "ates", 0.9, { serit: 1, d: 5, ates: "duvar" }); expect(k.duvarlar).toHaveLength(1); expect(k.kova).toHaveLength(3);
    for (let i = 0; i < 80; i++) kacisAdim(k, 0.05, rng);
    expect(k.kova.includes(a)).toBe(false); expect(k.kova.includes(b)).toBe(false); expect(h.can).toBeLessThan(2);   // iki şeritteki kurt da yandı, atlı da yandı
    for (let i = 0; i < 100; i++) kacisAdim(k, 0.05, rng); expect(k.duvarlar).toHaveLength(0);   // söndü
  });
  it("geçide varan kurtulur; rekor kayda yazılır", () => {
    const rng = new Rng(5), k = kacisBaslat([]); bos(k); sessiz(k); k.hizT = 1e9;   // kovalayan yok, oklar savrulur
    for (let i = 0; i < 4000 && k.faz === "oyun"; i++) kacisAdim(k, 0.05, rng);
    expect(k.faz).toBe("vardi"); expect(k.x).toBe(KBOY);
    const s = newGame(cfg, 1); const para = s.money; const a = kacisKaydet(cfg, s, k); expect(a.rekor).toBe(true); expect(s.kacis).toMatchObject({ enIyi: kacisPuan(k), vardi: 1, kosu: 1 });
    expect(a.sayildi).toBe(true); expect(s.money).toBe(para + kacisOdulu(k)); expect(kacisOdulu(k)).toBeLessThanOrEqual(6);
    const b = kacisKaydet(cfg, s, kacisBaslat([])); expect(b.rekor).toBe(false); expect(b.sayildi).toBe(false); expect(s.kacis!.kosu).toBe(2);
    expect(TAKIP_ILK).toBeGreaterThan(0);
  });
  it("denge (bot): iyi oyuncu çoğunlukla varır, zayıf çoğunlukla varamaz", () => {
    const oran = (a: { q: number; tepki: number; hata: number; gorus: number }) => { let n = 0; for (let i = 1; i <= 60; i++) if (botKosu(i, a).faz === "vardi") n++; return n / 60; };
    const iyi = oran({ q: 0.9, tepki: 0.2, hata: 0.01, gorus: 28 }), orta = oran({ q: 0.65, tepki: 0.3, hata: 0.04, gorus: 20 }), zayif = oran({ q: 0.4, tepki: 0.5, hata: 0.15, gorus: 11 });
    expect(iyi).toBeGreaterThan(0.65); expect(orta).toBeGreaterThan(0.3); expect(orta).toBeLessThan(0.93); expect(zayif).toBeLessThan(0.35);
  });
  it("seviyeler: geçit 400 adımdan başlar, her seviye 200 uzar; açık en yüksek seviyeye varınca sıradaki açılır; ilk geçitte haydut yok", () => {
    expect([1, 2, 3, 4, 5].map(seviyeBoy)).toEqual([400, 600, 800, 1000, 1200]); expect(seviyeBoy(SEVIYE_EN)).toBe(KBOY);
    const s = newGame(cfg, 2); expect(acikSeviye(s)).toBe(1);
    const k1 = kacisBaslat([], 1); expect(k1.boy).toBe(400); expect(haydutX(k1)).toBe(Infinity); expect(haydutX(kacisBaslat([], 3))).toBe(280);
    const rng = new Rng(9); bos(k1); sessiz(k1); for (let i = 0; i < 2000 && k1.faz === "oyun"; i++) kacisAdim(k1, 0.05, rng);
    expect(k1.faz).toBe("vardi"); expect(k1.haydut).toBe(false); expect(kacisKaydet(cfg, s, k1).yeniSeviye).toBe(2); expect(acikSeviye(s)).toBe(2);
    const k2 = kacisBaslat([], 1); k2.faz = "vardi"; expect(kacisKaydet(cfg, s, k2).yeniSeviye).toBeUndefined(); expect(acikSeviye(s)).toBe(2);   // eski geçit açmaz
    const k3 = kacisBaslat([], 2); k3.faz = "yakalandi"; kacisKaydet(cfg, s, k3); expect(acikSeviye(s)).toBe(2);
  });
});
