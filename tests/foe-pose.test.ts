// Tek karelik düşman çizimlerinin hareketi: yürüme, çömelme, atılma, sıçrama, geri savrulma.
import { test, expect } from "vitest";
import { foePose, attackFrame, REST, STRIKE_TIME, RECOVER_TIME, type PoseIn } from "../src/ui/foe-pose";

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
  const mid = foePose({ ...base, strikeT: RECOVER_TIME + STRIKE_TIME / 2 }), end = foePose({ ...base, strikeT: 0 });
  expect(mid.dx).toBeGreaterThan(2); expect(mid.sx).toBeGreaterThan(1); expect(end).toEqual(REST);
  expect(foePose({ ...base, kind: "hizli", strikeT: RECOVER_TIME + STRIKE_TIME / 2 }).dx).toBeGreaterThan(foePose({ ...base, kind: "agir", strikeT: RECOVER_TIME + STRIKE_TIME / 2 }).dx);
});

test("sıçrayış uzatır ve yatırır; darbe geri savurur", () => {
  const l = foePose({ ...base, lunging: true }); expect(l.sx).toBeGreaterThan(1.1); expect(l.sy).toBeLessThan(1); expect(l.rot).toBeGreaterThan(0);
  expect(foePose({ ...base, hitT: 0.2 }).dx).toBeLessThan(0);
});

test("saldırı sayfası: hazırlık, atılma, ısırma, toparlanma sırayla; saldırıda değilse sayfa yok", () => {
  const f = (o: Partial<{ wind: number; lunging: boolean; strikeT: number }>) => attackFrame({ wind: 0, lunging: false, strikeT: 0, ...o });
  expect(f({})).toBeNull();
  expect(f({ wind: 0.3 })).toBe(0);                                              // hazırlık
  expect(f({ lunging: true })).toBe(1);                                          // yırtıcının sıçrayışı
  expect(f({ strikeT: RECOVER_TIME + STRIKE_TIME })).toBe(1);                    // saldırının başı: atılma
  expect(f({ strikeT: RECOVER_TIME + STRIKE_TIME * 0.3 })).toBe(2);              // ısırma anı
  expect(f({ strikeT: RECOVER_TIME * 0.5 })).toBe(3);                            // toparlanma
  // süre azaldıkça kareler sırayla ilerler (geri gitmez)
  const seq: number[] = []; for (let t = RECOVER_TIME + STRIKE_TIME; t > 0; t -= 0.01) seq.push(f({ strikeT: t })!);
  expect(seq).toEqual([...seq].sort((a, b) => a - b)); expect(new Set(seq)).toEqual(new Set([1, 2, 3]));
});

test("toparlanma sırasında öne atılma durur; boyut hesabı: kare sayfasında gövde karenin %80'i", async () => {
  expect(foePose({ ...base, strikeT: RECOVER_TIME * 0.5 }).dx).toBe(0);
  const { stillHeight, sheetHeight, WOLF_BODY, SHEET_BODY } = await import("../src/engine/foekinds");
  const asp = 1.9;                                          // tek resmin ve kare sayfasının en-boy oranı
  expect(stillHeight(1, asp) * asp).toBeCloseTo(WOLF_BODY);                   // gövde genişliği çizim ne olursa olsun aynı
  expect(sheetHeight(1, asp) * asp * SHEET_BODY).toBeCloseTo(WOLF_BODY);      // kare genişliğinin %80'i = gövde
  expect(stillHeight(1.3, asp)).toBeGreaterThan(stillHeight(1, asp));          // ağır kurt daha iri
});
