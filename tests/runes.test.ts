// Rün dili: eski cümleler aynı büyüyü verir ve borçsuz; AL kaynağına göre güç ve borç; VER borcu öder; DÖN yalnız dengeliyse ve açıkken.
import { test, expect } from "vitest";
import { derle, ayristir, KAYNAKLAR, OLCEK_EN_COK, KOSUL_CARPAN } from "../src/engine/runes";
import { matterOf, cellSpellId, spellSequence } from "../src/engine/synthesis";
import { form } from "../src/content/synthesis";

test("eski cümle (madde + biçim): aynı büyü, borç yok, ölçek 1", () => {
  const d = derle(["el_ates", "f_top"]); expect(d.ok).toBe(true); if (!d.ok) return;
  const m = matterOf(["el_ates"]).matter!; expect(d.buyuId).toBe(cellSpellId(m, "top")); expect(d.borc).toBe(0); expect(d.olcek).toBe(1); expect(d.guc).toBe(1); expect(spellSequence(d.buyuId)?.form).toBe("top");
});

test("AL kaynağı: çevre ve ocak güç verir ama borç yazar; VER borcu öder; borç tavan altında", () => {
  const cevre = derle(["AL", "k_cevre", "el_ates", "f_top"]); const ocak = derle(["AL", "k_ocak", "el_ates", "f_top"]);
  if (!cevre.ok || !ocak.ok) throw new Error("derlenmedi");
  expect(cevre.guc).toBe(KAYNAKLAR.k_cevre.guc); expect(ocak.guc).toBeGreaterThan(cevre.guc); expect(ocak.borc).toBeGreaterThan(cevre.borc); expect(cevre.borc).toBeGreaterThan(0);
  const odenmis = derle(["AL", "k_cevre", "el_ates", "f_top", "VER", "VER"]); if (!odenmis.ok) throw new Error("derlenmedi"); expect(odenmis.borc).toBe(0);
  const yari = derle(["AL", "k_ocak", "el_ates", "f_top", "VER"]); if (!yari.ok) throw new Error("derlenmedi"); expect(yari.borc).toBeLessThan(ocak.borc); expect(yari.borc).toBeGreaterThan(0);
  const f = form("top")!; expect(ocak.borc).toBeLessThanOrEqual((f.cost + 6) * KAYNAKLAR.k_ocak.borc);
});

test("operatörler: EĞER koşul ister ve güçlendirir, TUT süreyi uzatır ve borcu artırır, BAĞLA ölçeği artırır", () => {
  expect(derle(["el_simsek", "f_top", "EGER"]).ok).toBe(false);
  const e = derle(["el_simsek", "f_top", "EGER", "c_islak"]); if (!e.ok) throw new Error("derlenmedi"); expect(e.guc).toBeCloseTo(KOSUL_CARPAN);
  const t0 = derle(["AL", "k_cevre", "el_ates", "f_top"]), t1 = derle(["AL", "k_cevre", "el_ates", "f_top", "TUT"]); if (!t0.ok || !t1.ok) throw new Error("derlenmedi"); expect(t1.sure).toBeGreaterThan(t0.sure); expect(t1.borc).toBeGreaterThan(t0.borc);
  const b = derle(["el_ates", "f_top", "BAGLA"]); if (!b.ok) throw new Error("derlenmedi"); expect(b.olcek).toBe(2); expect(b.hedef).toBe(2);
});

test("DÖN yasaklı: açık değilse hata; açıkken yalnız dengeliyse çalışır, ölçek artar, güç katlanır, borç sıfır", () => {
  expect(derle(["el_ates", "f_top", "DON"]).ok).toBe(false);
  const dengesiz = derle(["AL", "k_ocak", "el_ates", "f_top", "DON"], { donAcik: true }); expect(dengesiz.ok).toBe(false);
  const d = derle(["AL", "k_cevre", "el_ates", "f_top", "VER", "VER", "DON"], { donAcik: true }); if (!d.ok) throw new Error("derlenmedi: " + JSON.stringify(d));
  expect(d.borc).toBe(0); expect(d.olcek).toBeGreaterThanOrEqual(2); expect(d.guc).toBeGreaterThan(3); expect(d.olcek).toBeLessThanOrEqual(OLCEK_EN_COK);
});

test("geçersiz cümleler anlaşılır hata verir", () => {
  expect(ayristir(["f_top"]).ok).toBe(false); expect(ayristir(["el_ates"]).ok).toBe(false); expect(ayristir(["el_ates", "f_top", "el_su"]).ok).toBe(false);
  expect(derle(["el_ates", "el_ates", "f_top"]).ok).toBe(false);   // aynı madde iki kez
});
