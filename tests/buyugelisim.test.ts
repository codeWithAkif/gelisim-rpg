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
