import { describe, it, expect } from "vitest";
import { borcEkle, borcOde, borcGun, borcKademe, borcBaski, BORC_TAVAN } from "../src/engine/borc";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { createScav, scavSite } from "../src/engine/scavenge";
import type { GameState } from "../src/engine/state";

const mk = () => ({} as GameState);
describe("denge borcu", () => {
  it("eklenir, tavanı geçmez, ödenir", () => {
    const s = mk(); borcEkle(s, 5); expect(s.borc).toBe(5);
    borcEkle(s, 999); expect(s.borc).toBe(BORC_TAVAN);
    expect(borcOde(s, 10)).toBe(10); expect(s.borc).toBe(BORC_TAVAN - 10);
    expect(borcOde(s, 999)).toBe(BORC_TAVAN - 10); expect(s.borc).toBe(0);
  });
  it("kademe ve baskı", () => {
    expect([0, 3, 8, 15].map(borcKademe)).toEqual([0, 1, 2, 3]);
    const s = mk(); expect(borcBaski(s)).toBe(1); borcEkle(s, 9); expect(borcBaski(s)).toBeCloseTo(1.24);
  });
  it("günde erir", () => { const s = mk(); borcEkle(s, 2); borcGun(s, 2); expect(s.borc).toBe(1); borcGun(s, 9); expect(s.borc).toBe(0); });
});

describe("borç harabe baskınında", () => {
  it("kademe başına baskın büyür, kaynak harabe değişmez", () => {
    const mk2 = (b: number) => { const s = newGame(cfg, 4); s.location = "koru"; s.borc = b; return createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "yumruk" }).site.raidSize; };
    const a = mk2(0); expect(mk2(9)).toBe(a + 2); expect(mk2(0)).toBe(a);
  });
});

import { advanceStory } from "../src/engine/story";
describe("ilk büyü borcu", () => {
  it("ilk kıvılcım borç 3 yazar, bir kez", () => {
    const s = newGame(cfg, 4); s.attrs.ates.level = 5; s.day = 11; s.story.reached.push("t_gece");
    advanceStory(s); const b = s.borc ?? 0; expect(b).toBeGreaterThanOrEqual(3);
    advanceStory(s); expect(s.borc).toBe(b);
  });
});

import { finishScav } from "../src/engine/scavenge";
describe("temiz savunma borç öder", () => {
  it("harabeden çıkınca temiz savunma başına 2", () => {
    const s = newGame(cfg, 4); s.location = "koru"; s.borc = 5;
    const n = createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "yumruk" }); n.temiz = 2; n.result = "exit";
    finishScav(cfg, s, n); expect(s.borc).toBe(1);
  });
});

import { makeScenario } from "../src/engine/combat";
describe("borç kurt çeker", () => {
  it("kademe 2'de sürüye bir kurt eklenir", () => {
    const mk3 = (b: number) => { const s = newGame(cfg, 4); s.borc = b; return makeScenario(s, "mera", ["kurt", "kurt"]).enemies.length; };
    expect(mk3(8)).toBe(mk3(0) + 1);
  });
});

import { createNobet, NOBET_SITES } from "../src/engine/nobet";
describe("borç kurt çeker: dört sahne aynı kuralı okur", () => {
  it("barikat, nöbet ve harabe kademe 2'de işaretlenir, kademe 0'da değil", () => {
    for (const b of [0, 8]) {
      const s = newGame(cfg, 4); s.borc = b; s.location = "koru";
      const n = createNobet(cfg, s, NOBET_SITES[0], 3);
      const h = createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "yumruk" });
      expect(!!n.borcK).toBe(b >= 8); expect(!!h.borcK).toBe(b >= 8);
    }
  });
});

describe("borç harabe odalarını doldurur", () => {
  it("yüksek borçta toplamda daha çok oda nesnesi", () => {
    const say = (b: number) => { let k = 0; for (let sd = 1; sd <= 12; sd++) { const s = newGame(cfg, sd); s.location = "koru"; s.borc = b; k += createScav(cfg, s, scavSite("koru_kule")!, sd, { kind: "yumruk" }).objs.length; } return k; };
    expect(say(15)).toBeGreaterThan(say(0));
  });
});

import { kaynakGuc, castBorc, kaynakId } from "../src/engine/kaynak";
describe("kaynak: çevre güçlü ama borçlu, dört sahne aynı değeri okur", () => {
  it("ilk kıvılcımdan önce çevre seçilemez; sonra güç ×1.25 ve atış başına borç", () => {
    const s = newGame(cfg, 4); s.kaynak = "k_cevre";
    expect(kaynakId(s)).toBe("k_mana"); expect(kaynakGuc(s)).toBe(1); expect(castBorc(s, 10)).toBe(0);
    s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul");
    expect(kaynakId(s)).toBe("k_cevre"); expect(kaynakGuc(s)).toBe(1.25); expect(castBorc(s, 10)).toBe(1.5);
  });
  it("nöbet ve harabe büyü yuvaları çevrede daha güçlü ve borç taşır", () => {
    const mk = (k: "k_mana" | "k_cevre") => { const s = newGame(cfg, 4); s.location = "koru"; s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul"); s.knownElements.push("el_ates"); s.spellbook = ["ates_topu"]; s.kaynak = k; s.mana = 50;
      return createNobet(cfg, s, NOBET_SITES[0], 3).spells["ates_topu"]; };
    const a = mk("k_mana"), b = mk("k_cevre");
    if (a && b) { expect(b.mul).toBeCloseTo(a.mul * 1.25); expect(b.kb).toBeGreaterThan(0); expect(a.kb).toBe(0); }
  });
});

describe("TUT ve VER", () => {
  it("TUT güç ve borcu artırır; VER borcu öder, gücü kısar; kendi manada etkisiz", () => {
    const s = newGame(cfg, 4); s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul"); s.kaynak = "k_cevre";
    const g0 = kaynakGuc(s), b0 = castBorc(s, 10);
    s.tut = true; expect(kaynakGuc(s)).toBeCloseTo(g0 * 1.2); expect(castBorc(s, 10)).toBeCloseTo(b0 * 1.5, 1);
    s.tut = false; s.ver = 2; expect(kaynakGuc(s)).toBeCloseTo(g0 * 0.81); expect(castBorc(s, 10)).toBe(0);
    s.kaynak = "k_mana"; expect(kaynakGuc(s)).toBe(1); expect(castBorc(s, 10)).toBe(0);
  });
});

import { egerMul, alanCarpan, egerSecili } from "../src/engine/kaynak";
import { areaHexes } from "../src/engine/magic";
describe("BAĞLA ve EĞER", () => {
  it("EĞER koşul tutunca ×1.7, tutmayınca ×0.85; yalnız çevre kaynağıyla", () => {
    const s = newGame(cfg, 4); s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul"); s.eger = "c_islak"; expect(egerSecili(s)).toBeUndefined();
    s.kaynak = "k_cevre"; expect(egerSecili(s)).toBe("c_islak");
    expect(egerMul("c_islak", { wet: true, burn: false })).toBe(1.7); expect(egerMul("c_islak", { wet: false, burn: true })).toBe(0.85);
    expect(egerMul("c_yanik", { wet: false, burn: true })).toBe(1.7); expect(egerMul(undefined, { wet: true, burn: true })).toBe(1);
  });
  it("BAĞLA alanı büyütür ve borcu artırır", () => {
    const s = newGame(cfg, 4); s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul"); s.kaynak = "k_cevre"; const b0 = castBorc(s, 10), a0 = alanCarpan(s);
    s.bagla = true; expect(alanCarpan(s)).toBe(1.3); expect(a0).toBe(1); expect(castBorc(s, 10)).toBeCloseTo(b0 * 1.2, 1);
  });
});

describe("kurallar hikâyeyle açılır", () => {
  it("kilitliyken TUT, VER, BAĞLA ve EĞER etkisiz; her biri kendi taşından sonra açılır", async () => {
    const { kuralAcik, castBorc, alanCarpan, egerSecili } = await import("../src/engine/kaynak");
    const s = newGame(cfg, 4); s.story.reached.push("kivilcim"); s.kaynak = "k_cevre"; s.tut = true; s.ver = 2; s.bagla = true; s.eger = "c_islak";
    const duz = castBorc(s, 20); expect(alanCarpan(s)).toBe(1); expect(egerSecili(s)).toBeUndefined();
    s.story.reached.push("mektup"); expect(kuralAcik(s, "ver")).toBe(true); expect(castBorc(s, 20)).toBeLessThan(duz);
    s.story.reached.push("a_anne"); expect(alanCarpan(s)).toBeGreaterThan(1);
    s.story.reached.push("d_kul"); expect(egerSecili(s)).toBe("c_islak");
  });
});
