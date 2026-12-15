import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { buyuKaydet, buyuSv, buyuGuc, buyuDolma, yetenekVar, yetenekler, ESIK } from "../src/engine/buyugelisim";

describe("büyü gelişimi", () => {
  it("puan seviye atlatır, kart bırakır, güç ve dolma buna göre değişir", () => {
    const s = newGame(cfg, 1);
    expect(buyuSv(s, "ates_topu")).toBe(1);
    for (let i = 0; i < ESIK[1] - 1; i++) buyuKaydet(s, "ates_topu");
    expect(buyuSv(s, "ates_topu")).toBe(1);
    expect(buyuKaydet(s, "ates_topu")).toBe(2);
    expect(s.buyuKart).toEqual(["ates_topu:2"]);
    expect(buyuGuc(s, "ates_topu")).toBeCloseTo(1.05); expect(buyuDolma(s, "ates_topu")).toBeCloseTo(0.95);
    expect(yetenekVar(s, "ates_topu", "cift")).toBe(true); expect(yetenekVar(s, "ates_topu", "iki_hedef")).toBe(false);
  });
  it("temiz çizim çift puan; her büyünün üç yeteneği var, ateş duvarının dört (Sv5 ateş halkası)", () => {
    const s = newGame(cfg, 1); buyuKaydet(s, "ates_topu", 0.9); expect(s.buyuPuan!.ates_topu).toBe(2);
    for (const id of ["ates_topu", "simsek_zinciri", "camur_tuzagi"]) expect(yetenekler(id)).toHaveLength(3);
    expect(yetenekler("sy_el_ates_duvar").map(y => y.id)).toEqual(["serbest", "halka", "kalici", "yayilan"]);
  });
  it("Sv5 yalnız beşinci yeteneği olan büyüde: ateş duvarı 140 puanda Sv5, ateş topu Sv4'te kalır", () => {
    const s = newGame(cfg, 1); s.buyuPuan = { sy_el_ates_duvar: ESIK[4] - 1, ates_topu: 500 };
    expect(buyuSv(s, "sy_el_ates_duvar")).toBe(4); expect(buyuSv(s, "ates_topu")).toBe(4);
    expect(buyuKaydet(s, "sy_el_ates_duvar")).toBe(5); expect(yetenekVar(s, "sy_el_ates_duvar", "yayilan")).toBe(true);
    expect(buyuKaydet(s, "ates_topu")).toBeUndefined(); expect(s.buyuKart).toEqual(["sy_el_ates_duvar:5"]);
  });
});

import { createSiege, cast, startWave, SIEGES } from "../src/engine/siege";
describe("top yetenekleri (barikat)", () => {
  it("Sv2 ateş topu art arda ikinci kez çıkar, Sv1'de çıkmaz", () => {
    const hazir = (sv: number) => { const s = newGame(cfg, 3); s.knownElements = ["el_ates"]; s.attrs.ates.level = 8; s.mana = 99; s.buyuPuan = { ates_topu: [0, 10, 30, 70][sv - 1] }; const sg = createSiege(cfg, s, SIEGES.agil, 1); startWave(sg); sg.mana = 99; return { s, sg }; };
    const a = hazir(1); expect(cast(cfg, a.s, a.sg, "ates_topu", 40, 40, true)).toBe(true); expect(a.sg.echo).toHaveLength(0);
    const b = hazir(2); expect(cast(cfg, b.s, b.sg, "ates_topu", 40, 40, true)).toBe(true); expect(b.sg.echo).toHaveLength(1);
  });
});

import { wallParcalari } from "../src/engine/spellfx";
import { zincirEk } from "../src/engine/buyugelisim";
describe("duvar çizimi ve zincir", () => {
  it("düz çizim tek parça, serbest çizim kıvrık, kapalı çizim halka", () => {
    const yol: [number, number][] = Array.from({ length: 20 }, (_, i) => [10 + i * 2, 20 + Math.sin(i) * 6]);
    expect(wallParcalari(yol, 20, false, false).segs).toHaveLength(1);
    const k = wallParcalari(yol, 40, true, false); expect(k.segs.length).toBeGreaterThan(2); expect(k.ring).toBe(false);
    const daire: [number, number][] = Array.from({ length: 24 }, (_, i) => [50 + Math.cos(i / 23 * 6.28) * 10, 50 + Math.sin(i / 23 * 6.28) * 10]);
    const h = wallParcalari(daire, 20, false, true); expect(h.ring).toBe(true); expect(h.segs).toHaveLength(10);
    expect(wallParcalari(daire, 20, false, false).ring).toBe(false);   // Sv3 değilse halka olmaz
  });
  it("zincir seviyeyle uzar", () => { expect(zincirEk([])).toBe(0); expect(zincirEk(["zincir1"])).toBe(1); expect(zincirEk(["zincir1", "zincir2", "catal"])).toBe(4); });
});

import { createBattle, enemies, player, dist } from "../src/engine/combat";
import { castSpell } from "../src/engine/magic";
describe("altıgende ateş duvarı", () => {
  it("buz değil alev şeridi kurar", () => {
    const s = newGame(cfg, 2); s.knownElements.push("el_ates"); s.attrs.ates.level = 12; s.mana = 40; s.spellbook = ["sy_el_ates_duvar"];
    const b = createBattle(cfg, s, "mera", ["kurt"], 9); const e = enemies(b)[0]; const p = player(b); p.x = e.x; p.y = Math.min(b.h - 1, e.y + 2); b.weather = "acik";
    const log = castSpell(cfg, s, b, "sy_el_ates_duvar", e.x, Math.max(0, e.y + 1))!;
    expect(log).toContain("alev"); expect(log).not.toContain("buz"); expect(Object.keys(b.walls)).toHaveLength(0); expect(Object.keys(b.fire).length).toBeGreaterThan(0);
  });
});

describe("ateş halkası (ateş duvarı Sv5): çizdiğin yerde doğar, genişleyerek büyür", () => {
  const daire = (cx: number, cy: number, r: number): [number, number][] => Array.from({ length: 17 }, (_, i) => [cx + Math.cos(i / 16 * Math.PI * 2) * r, cy + Math.sin(i / 16 * Math.PI * 2) * r]);
  it("barikat: halka çizdiğin yerde, çizdiğin boyda doğar ve büyür; cephe geçtiği kurdu yakar, sonunda yanan çember kalır", async () => {
    const { createSiege, castWall, step, SIEGES, ARENA } = await import("../src/engine/siege");
    const { discover } = await import("../src/engine/synthesis");
    const { ATES_HALKASI, halkaR } = await import("../src/engine/spellfx");
    const kur = (puan: number) => {
      const s = newGame(cfg, 5); s.knownElements = ["el_ates"]; s.attrs.ates.level = 30; s.mana = 99; discover(s, "sy_el_ates_duvar"); s.buyuPuan = { sy_el_ates_duvar: puan };
      const sg = createSiege(cfg, s, Object.values(SIEGES)[0], 3); sg.phase = "fight"; sg.mana = 99; sg.queue = []; sg.foes = []; return { s, sg };
    };
    const HX = ARENA.w / 2 + 20, HY = ARENA.h / 2 - 30;
    const { s, sg } = kur(ESIK[4]);
    expect(castWall(cfg, s, sg, "sy_el_ates_duvar", 0, 0, 0, 0, daire(HX, HY, 10)).ok).toBe(true);
    expect(sg.halkalar).toHaveLength(1); const h = sg.halkalar![0];
    expect(Math.abs(h.x - HX)).toBeLessThan(1); expect(Math.abs(h.y - HY)).toBeLessThan(1);          // çizdiğin yerde
    expect(h.r0).toBeGreaterThan(8); expect(h.rMax).toBeCloseTo(h.r0 + ATES_HALKASI.buyume);          // çizdiğin boydan büyür
    const disari = h.r0 + 8;
    sg.foes.push({ id: 999, def: "kurt", x: HX + disari, y: HY, hp: 400, max: 400, speed: 0, dmg: [0, 0], atkCd: 99, slowT: 0, stunT: 0, burnT: 0, side: 0, r: 2.5 } as never);
    step(cfg, s, sg, 0.1); expect(halkaR(sg.halkalar![0])).toBeGreaterThan(h.r0);              // büyüyor
    for (let i = 0; i < 15; i++) step(cfg, s, sg, 0.1);
    const kurt = sg.foes.find(f => f.id === 999)!; expect(kurt.hp).toBeLessThan(400); expect(kurt.burnT).toBeGreaterThan(0);
    expect(sg.halkalar).toHaveLength(0);
    expect(sg.zones.filter(z => z.kind === "ates" && Math.abs(Math.hypot(z.x - h.x, z.y - h.y) - h.rMax) < 1.5).length).toBeGreaterThan(20);
    // Sv4'te halka çizildiği yerde durağan kalır (genişlemez)
    const b = kur(ESIK[3]); expect(castWall(cfg, b.s, b.sg, "sy_el_ates_duvar", 0, 0, 0, 0, daire(HX, HY, 10)).ok).toBe(true);
    expect(b.sg.halkalar ?? []).toHaveLength(0); expect(b.sg.zones.length).toBeGreaterThan(10);
  });
  it("altıgen savaş: hedefin çevresinde doğar, halka halka dışa yanar; senin altıgenin yanmaz", async () => {
    const s = newGame(cfg, 2); s.knownElements.push("el_ates"); s.attrs.ates.level = 12; s.mana = 40; s.spellbook = ["sy_el_ates_duvar"]; s.buyuPuan = { sy_el_ates_duvar: ESIK[4] };
    const b = createBattle(cfg, s, "mera", ["kurt"], 9); const e = enemies(b)[0]; const p = player(b); b.weather = "acik";
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) b.tiles[y][x] = "cayir";
    p.x = 2; p.y = 4; e.x = 5; e.y = 4; const hp0 = e.hp; b.events = [];
    const log = castSpell(cfg, s, b, "sy_el_ates_duvar", 5, 4)!;
    expect(log).toContain("halka");
    const evs = b.events.filter(v => v.k === "halka") as { k: "halka"; at: [number, number]; hexes: [number, number][] }[];
    expect(evs).toHaveLength(3); expect(evs[0].at).toEqual([5, 4]); expect(evs[0].hexes.length).toBeLessThan(evs[2].hexes.length);
    expect(evs[0].hexes.every(([x, y]) => dist(x, y, 5, 4) <= 1)).toBe(true);
    expect(b.fire["2,4"]).toBeUndefined(); expect(e.hp).toBeLessThan(hp0);
  });
});
