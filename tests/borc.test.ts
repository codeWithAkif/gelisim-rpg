import { describe, it, expect } from "vitest";
import { borcEkle, borcOde, borcGun, borcKademe, borcBaski, BORC_TAVAN } from "../src/engine/borc";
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
