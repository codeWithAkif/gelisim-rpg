// Güç ve zorluk eğrisi: hedef tablo plandaki gibi, sıçramalar doğru yerde, oyuncu gücü başlangıçta düşük.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { EGRI, GOREV_SAYISI, hedefZorluk, hedefGuc, hedefFark, oyuncuGucu, gorevNo } from "../src/engine/curve";

test("eğri 32 görev: zorluk hiç düşmez, başlangıç ve bitiş plandaki gibi", () => {
  expect(GOREV_SAYISI).toBe(32); expect(EGRI[0]).toEqual([4, 1]); expect(EGRI[31]).toEqual([31, 32]);
  for (let g = 2; g <= 32; g++) expect(hedefZorluk(g)).toBeGreaterThanOrEqual(hedefZorluk(g - 1));
  expect(hedefFark(1)).toBe(-3); expect(hedefFark(32)).toBe(1);   // başta oyun önde (hırs), finalde oyuncu zor farkla önde
});

test("sıçramalar: G12 kolay yol, G17–19 kayıp, G22→G23 büyük sıçrama; G20–22 güç sabit değil", () => {
  expect(hedefGuc(12) - hedefGuc(11)).toBeGreaterThanOrEqual(7); expect(hedefGuc(19)).toBeLessThan(hedefGuc(16) - 5);
  expect(hedefGuc(23) - hedefGuc(22)).toBeGreaterThanOrEqual(15); expect(hedefGuc(20)).toBeLessThan(hedefGuc(21)); expect(hedefGuc(21)).toBeLessThan(hedefGuc(22));
  expect(hedefFark(19)).toBe(-14); expect(hedefFark(23)).toBeGreaterThan(0);
});

test("oyuncu gücü: yeni oyunda eğrinin başında; özellik arttıkça artar; görev numarası sınırlar içinde", () => {
  const s = newGame(cfg, 1); const g0 = oyuncuGucu(cfg, s); expect(g0).toBeGreaterThanOrEqual(1); expect(g0).toBeLessThan(6);
  for (const id of ["kilic", "refleks", "bacak", "okculuk"]) if (s.attrs[id]) s.attrs[id].level = 40;
  expect(oyuncuGucu(cfg, s)).toBeGreaterThan(g0 + 10);
  expect(gorevNo(s, 20)).toBeGreaterThanOrEqual(1); expect(gorevNo(s, 20)).toBeLessThanOrEqual(32);
});
