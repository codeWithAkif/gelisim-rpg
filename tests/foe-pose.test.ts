// Tek karelik düşman çizimlerinin hareketi: yürüme, çömelme, atılma, sıçrama, geri savrulma.
import { test, expect } from "vitest";
import { foePose, REST, STRIKE_TIME, type PoseIn } from "../src/ui/foe-pose";

const base: PoseIn = { now: 0, seed: 0, moving: false, wind: 0, windT: 0.45, strikeT: 0, lunging: false, hitT: 0, toward: 1 };

test("duran düşman kıpırdamaz", () => { expect(foePose(base)).toEqual(REST); });

test("yürürken sekme var; ağır kurt yavaş, yırtıcı hızlı sallanır", () => {
  const amp = (kind: PoseIn["kind"]) => { let mx = 0; for (let t = 0; t < 2000; t += 10) mx = Math.max(mx, -foePose({ ...base, kind, moving: true, now: t }).dy); return mx; };
  expect(amp("hizli")).toBeGreaterThan(amp("agir"));
  const flips = (kind: PoseIn["kind"]) => { let c = 0, prev = 0; for (let t = 0; t < 2000; t += 10) { const d = -foePose({ ...base, kind, moving: true, now: t }).dy; if (prev > 0.02 && d <= 0.02) c++; prev = d; } return c; };
  expect(flips("hizli")).toBeGreaterThan(flips("agir") * 2);   // yırtıcının adım sayısı çok daha fazla
});

test("saldırı hazırlığında çömelir ve geri çekilir; ilerledikçe artar", () => {
  const a = foePose({ ...base, wind: 0.4, windT: 0.45 }), b = foePose({ ...base, wind: 0.05, windT: 0.45 });
  expect(b.sy).toBeLessThan(a.sy); expect(b.sy).toBeLessThan(1); expect(b.dx).toBeLessThan(a.dx); expect(b.dx).toBeLessThan(0);
  const left = foePose({ ...base, wind: 0.05, windT: 0.45, toward: -1 }); expect(left.dx).toBeGreaterThan(0);   // sola bakınca ayna
});

test("saldırı anında öne atılır (en çok ortasında) ve süre bitince durur", () => {
  const mid = foePose({ ...base, strikeT: STRIKE_TIME / 2 }), end = foePose({ ...base, strikeT: 0 });
  expect(mid.dx).toBeGreaterThan(2); expect(mid.sx).toBeGreaterThan(1); expect(end).toEqual(REST);
  expect(foePose({ ...base, kind: "hizli", strikeT: STRIKE_TIME / 2 }).dx).toBeGreaterThan(foePose({ ...base, kind: "agir", strikeT: STRIKE_TIME / 2 }).dx);
});

test("sıçrayış uzatır ve yatırır; darbe geri savurur", () => {
  const l = foePose({ ...base, lunging: true }); expect(l.sx).toBeGreaterThan(1.1); expect(l.sy).toBeLessThan(1); expect(l.rot).toBeGreaterThan(0);
  expect(foePose({ ...base, hitT: 0.2 }).dx).toBeLessThan(0);
});
