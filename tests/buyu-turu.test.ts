// Büyü türleri: su iter, kaya sersemletir, rüzgâr savurur, perde yavaşlatıp şaşırtır; dört sahnede aynı kural.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { generateSpell, matter, form } from "../src/content/synthesis";
import { fxKind, buyuRenk, MADDE_RENGI, itilmis, KAYA_SERSEM, TUR_HASAR } from "../src/engine/spellfx";
import { SPELL_FX } from "../src/engine/magic";
import { createNobet, useSpell, nobetSite, TOWER, type Nobet, type SpellKind } from "../src/engine/nobet";

const tur = (m: string, f = "top") => generateSpell(matter(m)!, form(f)!)?.fx.tur;

test("sentez büyüsü maddesinin türünü alır: su, kaya, rüzgâr, buz; sis perde olur", () => {
  expect(tur("el_su")).toBe("su");
  expect(tur("el_toprak")).toBe("kaya");
  expect(tur("el_hava")).toBe("ruzgar");
  expect(tur("el_ayaz")).toBe("buz");
  expect(tur("el_ates")).toBe("ates");
  expect(tur("el_su", "perde")).toBe("perde");
  expect(generateSpell(matter("el_su")!, form("top")!)!.fx.push).toBeGreaterThan(0);
  expect(generateSpell(matter("el_hava")!, form("top")!)!.fx.push).toBeGreaterThan(generateSpell(matter("el_su")!, form("top")!)!.fx.push!);
  expect(generateSpell(matter("el_toprak")!, form("top")!)!.fx.stun).toBeGreaterThan(0);
});

test("fxKind türü önce okur; ateş topu ateş, şimşek zinciri şimşek kalır", () => {
  expect(fxKind(SPELL_FX.ates_topu)).toBe("ates");
  expect(fxKind(SPELL_FX.simsek_zinciri)).toBe("simsek");
  expect(fxKind({ tur: "kaya", slow: 1 })).toBe("kaya");
});

test("renk maddeden gelir: aynı türde iki büyü ayrı renkte", () => {
  expect(buyuRenk("sy_el_su_top", "su")).toEqual(MADDE_RENGI.el_su);
  expect(buyuRenk("sy_saganak_top", "su")).toEqual(MADDE_RENGI.saganak);
  expect(buyuRenk("yok_boyle", "kaya")).toEqual(MADDE_RENGI.el_toprak);
});

test("itilmis: merkezden uzağa doğru, istenen kadar", () => {
  const [x, y] = itilmis(10, 0, 0, 0, 5); expect(x).toBeCloseTo(15); expect(y).toBeCloseTo(0);
});

function kur(kind: SpellKind) {
  const s = newGame(cfg, 3); const n = createNobet(cfg, s, nobetSite("yayla")!, 7);
  n.prep = false; n.phase = "play"; n.foes = [];
  n.spells.t = { id: "t", kind, name: "deneme", cd: 0, max: 5, mul: 1, r: 12 };
  return n;
}
const kurt = (n: Nobet, x: number, y: number) => { n.foes.push({ id: n.nextId++, def: "kurt", x, y, hp: 500, max: 500, speed: 0, dmg: 0, cd: 9, r: 3, boss: false, burn: 0, slow: 0, root: 0, stun: 0, peck: 0, human: false, reward: 1 }); return n.foes[n.foes.length - 1]; };

test("nöbette su ıslatır ve düştüğü yerden dışa iter", () => {
  const n = kur("su"); const cx = TOWER.x, cy = TOWER.y - 40; const w = kurt(n, cx + 4, cy);
  expect(useSpell(n, "t", cx, cy)).toBe(true);
  expect(w.wet ?? 0).toBeGreaterThan(0); expect(w.x).toBeGreaterThan(cx + 4); expect(w.hp).toBeLessThan(500);
});

test("nöbette rüzgâr kuleden uzağa savurur ve az vurur; kaya sersemletir ve çok vurur", () => {
  const cx = TOWER.x, cy = TOWER.y - 40;
  const nr = kur("ruzgar"); const wr = kurt(nr, cx, cy); useSpell(nr, "t", cx, cy);
  expect(Math.hypot(wr.x - TOWER.x, wr.y - TOWER.y)).toBeGreaterThan(40);
  const nk = kur("kaya"); const wk = kurt(nk, cx, cy); useSpell(nk, "t", cx, cy);
  expect(wk.stun).toBeGreaterThanOrEqual(KAYA_SERSEM * 0.5);
  expect(500 - wk.hp).toBeGreaterThan(500 - wr.hp);
  expect(TUR_HASAR.ruzgar!).toBeLessThan(1); expect(TUR_HASAR.kaya!).toBeGreaterThan(1);
});

test("nöbette perde içindekileri yavaşlatır ve kısa süre şaşırtır", () => {
  const n = kur("perde"); const cx = TOWER.x, cy = TOWER.y - 40; const w = kurt(n, cx, cy);
  useSpell(n, "t", cx, cy); expect(w.slow).toBeGreaterThan(0); expect(w.stun).toBeGreaterThan(0);
});

/* ---------- barikat ve harabe: aynı kural ---------- */
import { createSiege, cast, SIEGES, ARENA } from "../src/engine/siege";
test("barikatta rüzgâr seni ortadan dışa savurur, su ıslatıp iter, kaya ağır vurur", () => {
  const CX = ARENA.w / 2, CY = ARENA.h / 2;
  const deney = (id: string) => {
    const s = newGame(cfg, 2); s.knownElements = ["el_su", "el_hava", "el_toprak"]; for (const a of Object.keys(s.attrs)) s.attrs[a].level = 40; s.mana = 99; s.spellbook = [id];
    const sg = createSiege(cfg, s, SIEGES.agil, 4); sg.phase = "fight"; sg.mana = 99; sg.foes = [];
    const tx = CX + 30, ty = CY; sg.foes.push({ x: tx, y: ty, r: 2, hp: 400, maxHp: 400, burnT: 0, burnDps: 0, slowT: 0 } as never);
    expect(cast(cfg, s, sg, id, tx, ty)).toBe(true); return sg.foes[0] as unknown as { x: number; y: number; hp: number; wetT?: number };
  };
  const r = deney("sy_el_hava_top"), su = deney("sy_el_su_top"), k = deney("sy_el_toprak_top");
  expect(r.x).toBeGreaterThan(CX + 30);
  expect(su.wetT ?? 0).toBeGreaterThan(0);
  expect(400 - k.hp).toBeGreaterThan(400 - r.hp);
});

import { ucusEkle, ucusNokta, ucusSure, UCUS, type Ucus } from "../src/ui/spell-paint";
test("atılan top kavis çizer: yarı yolda düz çizginin üstünde, sonda hedefte; uzağa atılan daha geç düşer", () => {
  const L: Ucus[] = []; const dur = ucusEkle(L, 0, 100, 100, 100, MADDE_RENGI.el_ates, true, 0, 4);
  const [mx, my] = ucusNokta(L[0], 0.5); expect(mx).toBeCloseTo(50); expect(my).toBeCloseTo(100 - 100 * UCUS.kavis);
  const [ex, ey] = ucusNokta(L[0], 1); expect(ex).toBeCloseTo(100); expect(ey).toBeCloseTo(100);
  expect(dur).toBe(ucusSure(100)); expect(ucusSure(300)).toBeGreaterThan(ucusSure(100));
});

import { YERINDE, BOYALI } from "../src/ui/spell-paint";
test("kadim büyüler kendi türünü taşır, atılmaz, yerinde çizilir; dört sahnede aynı tür", async () => {
  const { SPELL_KIND: NK } = await import("../src/engine/nobet"); const { SPELL_KIND: HK } = await import("../src/engine/scavenge");
  for (const [id, t] of [["sarmasik", "sarmasik"], ["karga_surusu", "karga"], ["yer_kiliclari", "kilic"]] as const) {
    expect(fxKind(SPELL_FX[id])).toBe(t); expect(NK[id].kind).toBe(t); expect(HK[id].kind).toBe(t);
    expect(YERINDE.has(t)).toBe(true); expect(BOYALI.has(t)).toBe(true);
  }
});
