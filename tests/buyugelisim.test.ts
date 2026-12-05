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
  it("temiz çizim çift puan; her büyünün üç yeteneği var", () => {
    const s = newGame(cfg, 1); buyuKaydet(s, "ates_topu", 0.9); expect(s.buyuPuan!.ates_topu).toBe(2);
    for (const id of ["ates_topu", "sy_el_ates_duvar", "simsek_zinciri", "camur_tuzagi"]) expect(yetenekler(id)).toHaveLength(3);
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

import { createBattle, enemies, player } from "../src/engine/combat";
import { castSpell } from "../src/engine/magic";
describe("altıgende ateş duvarı", () => {
  it("buz değil alev şeridi kurar", () => {
    const s = newGame(cfg, 2); s.knownElements.push("el_ates"); s.attrs.ates.level = 12; s.mana = 40; s.spellbook = ["sy_el_ates_duvar"];
    const b = createBattle(cfg, s, "mera", ["kurt"], 9); const e = enemies(b)[0]; const p = player(b); p.x = e.x; p.y = Math.min(b.h - 1, e.y + 2); b.weather = "acik";
    const log = castSpell(cfg, s, b, "sy_el_ates_duvar", e.x, Math.max(0, e.y + 1))!;
    expect(log).toContain("alev"); expect(log).not.toContain("buz"); expect(Object.keys(b.walls)).toHaveLength(0); expect(Object.keys(b.fire).length).toBeGreaterThan(0);
  });
});
