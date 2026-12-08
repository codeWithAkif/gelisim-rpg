// Çevre büyüsü: ısı bağları. Yön, zincir, bedel ve açılış; dört sahne aynı kuralı okur.
import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { bagKur, bedelOde, bagSiniri, zincir, yeniAg, duzUzak, bagli, kalan, arenaCevre, ARENA_MENZIL, CEVRE_GUC, onizleMetni, bagDokun, bagBaslar, type Dugum } from "../src/engine/bag";
import { borc } from "../src/engine/borc";

const D: Dugum[] = [
  { id: "ben", cins: "ben", x: 0, y: 0 }, { id: "a", cins: "agac", x: 10, y: 0 }, { id: "g", cins: "su", x: 20, y: 0 }, { id: "k", cins: "dusman", x: -8, y: 0 },
];
const kur = (...t: string[]) => { const s = newGame(cfg, 4); s.story.reached.push(...t); return s; };

describe("açılış", () => {
  it("kıvılcımdan önce bağ yok; sonra 1, mektuptan sonra 2, kendi rününden sonra 3", () => {
    expect(bagSiniri(kur())).toBe(0); expect(bagSiniri(kur("kivilcim"))).toBe(1); expect(bagSiniri(kur("kivilcim", "mektup"))).toBe(2); expect(bagSiniri(kur("kivilcim", "mektup", "e_kendi"))).toBe(3);
    const s = kur(); expect(bagKur(s, yeniAg(), D, "a", "ben", duzUzak, 15).ok).toBe(false);
  });
  it("sınırdan fazla bağ ve düşmana bağ (3'ten önce) kurulmaz", () => {
    const s = kur("kivilcim"); const ag = yeniAg();
    expect(bagKur(s, ag, D, "a", "ben", duzUzak, 15).ok).toBe(true); expect(bagKur(s, ag, D, "g", "a", duzUzak, 15).ok).toBe(false);
    const t = kur("kivilcim", "mektup"); expect(bagKur(t, yeniAg(), D, "ben", "k", duzUzak, 15).ok).toBe(false);
  });
  it("uzak, döngü ve çift yönlü bağ kurulmaz", () => {
    const s = kur("kivilcim", "mektup", "e_kendi"); const ag = yeniAg();
    expect(bagKur(s, ag, D, "g", "ben", duzUzak, 15).ok).toBe(false);   // göl çok uzak: ağaç üstünden gidilmeli
    expect(bagKur(s, ag, D, "a", "ben", duzUzak, 15).ok).toBe(true); expect(bagKur(s, ag, D, "ben", "a", duzUzak, 15).ok).toBe(false);
  });
});

describe("yön: ateş ısıyı içeri, buz dışarı", () => {
  it("ağaç → sen: ateş beslenir, buz beslenmez; ağaç donar ve iz düşer", () => {
    const s = kur("kivilcim"); const ag = yeniAg(); bagKur(s, ag, D, "a", "ben", duzUzak, 15);
    expect(bagli(ag, "ates")).toBe(true); expect(bagli(ag, "buz")).toBe(false);
    const iz0 = borc(s); const bd = bedelOde(s, ag, D, "ates")!; expect(bd.tur).toBe("canli"); expect(bd.etki).toBe("don"); expect(borc(s)).toBeGreaterThan(iz0);
  });
  it("sen → ağaç: buz beslenir, ağaç tutuşur", () => {
    const s = kur("kivilcim"); const ag = yeniAg(); bagKur(s, ag, D, "ben", "a", duzUzak, 15);
    expect(bagli(ag, "buz")).toBe(true); expect(bedelOde(s, ag, D, "buz")!.etki).toBe("tutus");
  });
});

describe("zincir: göl bedeli yutar", () => {
  it("göl → ağaç → sen: ateşin bedelini göl öder, iz düşmez; bağ tek atışlık; göl tükenince yutmaz", () => {
    const s = kur("kivilcim", "mektup"); const ag = yeniAg();
    const bagla = () => { expect(bagKur(s, ag, D, "a", "ben", duzUzak, 15).ok).toBe(true); expect(bagKur(s, ag, D, "g", "a", duzUzak, 15).ok).toBe(true); };
    bagla(); expect(zincir(ag, "ice")).toEqual(["ben", "a", "g"]); expect(onizleMetni(ag, D, "ates")).toContain("yutar");
    const iz0 = borc(s);
    for (let i = 0; i < 4; i++) { if (i) bagla(); const bd = bedelOde(s, ag, D, "ates")!; expect(bd.tur).toBe("buyuk"); expect(bd.tukendi).toBe(false); expect(ag.baglar).toEqual([]); }
    expect(borc(s)).toBe(iz0); expect(kalan(ag, D[2])).toBe(1);
    bagla(); expect(bedelOde(s, ag, D, "ates")!.tukendi).toBe(true);
    expect(bagKur(s, ag, D, "g", "a", duzUzak, 15).ok).toBe(false);   // tükenmiş göle yeniden bağ kurulmaz
  });
});

describe("dört sahnenin çevresi", () => {
  it("barikat ve nöbette büyük kaynak senden uzak, ağaçtan yakın: ikinci bağla varılır", () => {
    for (const g of ["cayir", "kar", "tas"] as const) {
      const c = arenaCevre(g, 50, 70); const ben = { id: "ben", cins: "ben" as const, x: 50, y: 70 };
      const c1 = c.find(d => d.id === "c1")!, b1 = c.find(d => d.id === "b1")!;
      expect(duzUzak(ben, c1)).toBeLessThanOrEqual(ARENA_MENZIL); expect(duzUzak(c1, b1)).toBeLessThanOrEqual(ARENA_MENZIL); expect(duzUzak(ben, b1)).toBeGreaterThan(ARENA_MENZIL);
    }
  });
  it("altıgen savaş: dereye bağlı ateş topu mana harcamaz, iki kat vurur, ağaç zarar görmez", async () => {
    const { createBattle, player, enemies } = await import("../src/engine/combat");
    const { castSpell, hexBagKur, hexDugumler } = await import("../src/engine/magic");
    const mk = () => { const s = newGame(cfg, 2); s.story.reached.push("kivilcim", "mektup"); s.knownElements.push("el_ates"); s.attrs.ates.level = 12; s.mana = 40; s.spellbook = ["ates_topu"];
      const b = createBattle(cfg, s, "mera", ["kurt"], 9); b.weather = "acik"; const e = enemies(b)[0]; e.hp = 999; e.maxHp = 999; const p = player(b);
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.tiles[y][x] !== "cayir" || (x === e.x && y === e.y)) b.tiles[y][x] = "cayir";
      p.x = e.x; p.y = Math.min(b.h - 1, e.y + 2); if (p.y === e.y) p.y = Math.max(0, e.y - 2); return { s, b, e, p }; };
    const a = mk(); const ma = a.s.mana; castSpell(cfg, a.s, a.b, "ates_topu", a.e.x, a.e.y); const duz = 999 - a.e.hp; expect(a.s.mana).toBeLessThan(ma);
    const c = mk(); const yon = c.p.x + 2 < c.b.w ? 1 : -1; const ax = c.p.x + yon; c.b.tiles[c.p.y][ax] = "agac"; const gx = ax + yon; const gy = c.p.y; c.b.tiles[gy][gx] = "su";
    const ids = hexDugumler(c.b).map(d => d.id);
    expect(ids).toContain(`${ax},${c.p.y}`);
    expect(hexBagKur(c.s, c.b, `${ax},${c.p.y}`, "ben")).toEqual({ ok: true }); expect(hexBagKur(c.s, c.b, `${gx},${gy}`, `${ax},${c.p.y}`)).toEqual({ ok: true });
    const mc = c.s.mana; const log = castSpell(cfg, c.s, c.b, "ates_topu", c.e.x, c.e.y)!;
    expect(c.s.mana).toBe(mc); expect(log).toContain("yuttu"); expect(c.b.frost?.[`${ax},${c.p.y}`]).toBeUndefined();
    if (duz > 0) expect(999 - c.e.hp).toBeGreaterThan(duz * 1.3);
    expect(CEVRE_GUC).toBe(2);
  });
});

describe("öteki büyüler de çeker", () => {
  it("şimşek ve su ağaçtan sana çeker; ağaç donmaz, kurur", () => {
    const s = kur("kivilcim"); const ag = yeniAg(); bagKur(s, ag, D, "a", "ben", duzUzak, 15);
    expect(bagli(ag, "simsek")).toBe(true); expect(bagli(ag, "su")).toBe(true); expect(bagli(ag, "buz")).toBe(false);
    const bd = bedelOde(s, ag, D, "su")!; expect(bd.etki).toBe("kurur"); expect(bd.metin).toContain("kurudu");
  });
});

describe("bağ dokunuşu", () => {
  const ben = { id: "ben", cins: "ben" as const, x: 0, y: 0 }, agac = { id: "a", cins: "agac" as const, x: 5, y: 0 }, kurt = { id: "f1", cins: "dusman" as const, x: 9, y: 0 };
  it("iki şeye sırayla dokunmak bağ kurar; aynı şeye dokunmak seçimi kaldırır; boşa dokunmak atıştır", () => {
    expect(bagDokun(undefined, agac, "ates")).toEqual({ k: "sec", id: "a" });
    expect(bagDokun("a", ben, "ates")).toEqual({ k: "kur", a: "a", b: "ben" });
    expect(bagDokun("a", agac, "ates")).toEqual({ k: "birak" });
    expect(bagDokun("a", undefined, "ates")).toEqual({ k: "yok" });
  });
  it("sana dokunmak yalnız buzda bağ başlatır; düşmana dokunmak hep atıştır", () => {
    expect(bagDokun(undefined, ben, "buz")).toEqual({ k: "sec", id: "ben" }); expect(bagDokun(undefined, ben, "ates")).toEqual({ k: "yok" });
    expect(bagDokun(undefined, kurt, "buz")).toEqual({ k: "yok" }); expect(bagDokun("ben", kurt, "buz")).toEqual({ k: "kur", a: "ben", b: "f1" });
    expect(bagBaslar(agac, "ates")).toBe(true); expect(bagBaslar(undefined, "buz")).toBe(false);
  });
});
