import { GOREVLER, hedefGuc, gorevNo, GUC_OZELLIKLERI, GUC_OLCEK } from "../src/engine/curve";
import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { yerSayisi, dovmeYaptir, dovmeSil, dovmeGuc, dovmeler, dovmeGun, FIYAT, bosYer, dovmeCarpan } from "../src/engine/tattoo";
import { oyuncuGucu } from "../src/engine/curve";
import { sleep } from "../src/engine/progression";

const at = (...ids: string[]) => { const s = newGame(cfg, 4); s.story.reached.push(...ids); s.location = "karacam"; s.money = 500; return s; };
describe("dövme sistemi", () => {
  it("yer sayısı görevle açılır: G4→1, G12→3, G22→6, final→8", () => {
    expect(yerSayisi(at())).toBe(0); expect(yerSayisi(at("t_gece"))).toBe(1); expect(yerSayisi(at("k_selim"))).toBe(3);
    expect(yerSayisi(at("d_yaren"))).toBe(6); expect(yerSayisi(at("e_final"))).toBe(8);
  });
  it("yer yoksa, para yoksa ya da Karaçam dışındaysa yaptırılmaz; yer dolunca durur", () => {
    const s = at("t_gece"); expect(dovmeYaptir(at(), "lonca").ok).toBe(false);
    s.location = "yayla"; expect(dovmeYaptir(s, "kendi").ok).toBe(false); s.location = "karacam";
    expect(dovmeYaptir(s, "kendi").ok).toBe(true); expect(s.money).toBe(500 - FIYAT.kendi); expect(bosYer(s)).toBe(0); expect(dovmeYaptir(s, "kendi").ok).toBe(false);
  });
  it("Lonca hızlı güçlü ve borçlu; kendi rün yavaş, gün geçtikçe güçlenir, borçsuz", () => {
    const s = at("k_selim"); const g0 = oyuncuGucu(cfg, s); dovmeYaptir(s, "lonca"); dovmeYaptir(s, "kendi");
    const [l, k] = dovmeler(s); expect(dovmeGuc(s, l)).toBe(3); const k0 = dovmeGuc(s, k); s.day += 20; expect(dovmeGuc(s, k)).toBeGreaterThan(k0);
    expect(oyuncuGucu(cfg, s)).toBeGreaterThan(g0 + 3); expect(dovmeCarpan(s)).toBeGreaterThan(1);
    s.borc = 0; dovmeGun(s); expect(s.borc).toBeCloseTo(0.7);
  });
  it("silmek bedelli; Lonca kalıbı G17–19'da kilitli", () => {
    const s = at("k_selim"); dovmeYaptir(s, "lonca"); const id = dovmeler(s)[0].id;
    s.story.reached.push("a_merdiven"); expect(dovmeSil(s, id).ok).toBe(false);
    s.story.reached.push("d_varis"); expect(dovmeSil(s, id).ok).toBe(true); expect(dovmeler(s).length).toBe(0);
  });
  it("Lonca kalıbı Ayazkale'de söner: güç hedef eğriyle düşer, kendi rününü seçen kaybetmez", () => {
    const s = at("k_selim"); for (let i = 0; i < 3; i++) dovmeYaptir(s, "lonca");
    // eski G16 (a_iceride) hedef güç 15: özellikler + üç kalıp buna otursun
    const kadar = (tas: string) => { s.story.reached = []; for (const g of GOREVLER) { s.story.reached.push(g.tas); if (g.tas === tas) break; } };
    kadar("a_iceride"); const ort = 10 + (hedefGuc(gorevNo(s)) - 1 - 9) / GUC_OLCEK; for (const id of GUC_OZELLIKLERI) s.attrs[id] = { level: ort, pending: 0, peak: ort, lastUsedDay: s.day };
    expect(oyuncuGucu(cfg, s)).toBeCloseTo(hedefGuc(gorevNo(s)), 0); const c0 = dovmeCarpan(s);
    for (const tas of ["a_merdiven", "a_anne", "a_ocak", "d_varis", "d_kul"]) { kadar(tas); expect(Math.abs(oyuncuGucu(cfg, s) - hedefGuc(gorevNo(s))), tas).toBeLessThan(1.5); }
    expect(dovmeCarpan(s)).toBeLessThan(c0);
    const k = at("k_selim"); dovmeYaptir(k, "kendi"); const kg = dovmeGuc(k, dovmeler(k)[0]); k.story.reached.push("a_ocak"); expect(dovmeGuc(k, dovmeler(k)[0])).toBe(kg);
  });
  it("uyku Lonca borcunu yazar", () => {
    const s = at("k_selim"); dovmeYaptir(s, "lonca"); s.borc = 0; sleep(cfg, s); expect(s.borc ?? 0).toBeGreaterThan(0);
  });
});

import { dovmeBuyu, dovmeEslesme } from "../src/engine/tattoo";
describe("kendi rünün: çizilen işaretler", () => {
  it("yalnız ateş tüm ateş büyülerini, ateş + hilal tam Ateş topunu güçlendirir; yer dolu olamaz", () => {
    const s = at("t_gece"); s.location = "karacam"; s.money = 500; s.knownElements = ["el_ates", "el_su"];
    expect(dovmeYaptir(s, "kendi", { yer: "sag_kol", els: ["el_ates"] }).ok).toBe(true);
    expect(dovmeBuyu(s, "ates_topu")).toBeGreaterThan(1); expect(dovmeEslesme(s, "ates_topu").tam).toBe(false);
    expect(dovmeBuyu(s, "buz_duvari")).toBe(1);
    const t = at("t_gece"); t.location = "karacam"; t.money = 500; t.knownElements = ["el_ates"];
    expect(dovmeYaptir(t, "kendi", { yer: "sag_kol", els: ["el_ates"], form: "top" }).ok).toBe(true);
    expect(dovmeEslesme(t, "ates_topu").tam).toBe(true); expect(dovmeBuyu(t, "ates_topu")).toBeGreaterThan(dovmeBuyu(s, "ates_topu"));
    expect(dovmeYaptir(t, "kendi", { yer: "sag_kol", els: ["el_ates"] })).toMatchObject({ ok: false });
    expect(dovmeYaptir(t, "kendi", { yer: "sol_kol", els: ["el_su"] })).toMatchObject({ ok: false });   // bilmediğin element
  });
});
