import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { kaynakGuc, castBorc, alanCarpan } from "../src/engine/kaynak";
import { donSecili, donDengeli } from "../src/engine/don";
import { borcEkle } from "../src/engine/borc";
import { mikroGuc, DON_MIKRO } from "../src/engine/curve";
import { dovmeYaptir, dovmeler, dovmeGuc } from "../src/engine/tattoo";
import { SCENES } from "../src/content/scenes";

const hazir = () => { const s = newGame(cfg, 4); s.story.reached.push("kivilcim", "e_kendi", "mektup", "k_derya", "a_anne", "d_kul"); s.kaynak = "k_cevre"; s.don = true; return s; };
describe("DÖN: dört sahnenin okuduğu tek kural", () => {
  it("e_kendi olmadan ya da çevre kaynağı olmadan etkisiz", () => {
    const s = newGame(cfg, 4); s.don = true; s.kaynak = "k_cevre"; s.story.reached.push("kivilcim"); expect(donSecili(s)).toBe(false);
    const t = hazir(); t.kaynak = "k_mana"; expect(donSecili(t)).toBe(false);
  });
  it("dengesiz DÖN borcu katlar; iki VER ile dengeli DÖN borçsuz, güçlü ve geniş", () => {
    const s = hazir(); const duz = (() => { const t = hazir(); t.don = false; return castBorc(t, 20); })();
    expect(castBorc(s, 20)).toBeCloseTo(duz * 2, 1);
    s.ver = 2; expect(donDengeli(s)).toBe(true); expect(castBorc(s, 20)).toBe(0);
    const t = hazir(); t.don = false; t.ver = 2;
    expect(kaynakGuc(s)).toBeCloseTo(kaynakGuc(t) * 1.5, 5); expect(alanCarpan(s)).toBeCloseTo(alanCarpan(t) * 1.25, 5);
  });
  it("ilk dengeli atış G22 mikro gücünü ve kendi dövme tavanını açar", () => {
    const s = hazir(); s.ver = 2; const once = mikroGuc(s); borcEkle(s, 0); expect(s.story.flags.don_ilk).toBeDefined(); expect(mikroGuc(s) - once).toBe(DON_MIKRO);
    const k = hazir(); k.money = 999; k.story.reached.push("e_kendi"); k.inventory ??= {};
    const r = dovmeYaptir(k, "kendi"); if (r.ok) { const d = dovmeler(k)[0]; const g0 = dovmeGuc(k, d); k.day += 20; const a = dovmeGuc(k, d); k.story.flags.don_ilk = 1; expect(dovmeGuc(k, d)).toBeGreaterThanOrEqual(a); expect(g0).toBeLessThanOrEqual(a); }
  });
  it("final üçüncü seçeneği DÖN bayrağı ister", () => {
    const sec = SCENES.e_final.beats.filter(b => b.t === "sec").pop()!; if (sec.t !== "sec") throw new Error();
    expect(sec.secenekler.find(o => o.flag === "final_yay")!.gerek).toEqual(["don_ilk", "ikna_tamam"]);   // DÖN çalışmış ve kalabalık inanmış olmalı (engine/final.ts)
  });
});
