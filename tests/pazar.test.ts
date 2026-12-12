// Pazar tezgâhları: her pazarın her malı bir tezgâhta durur; satış önizlemesi gerçek satışla aynı tutar.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { MARKETS } from "../src/content/world";
import { pazarTezgahlari, satisToplami } from "../src/engine/pazar";
import { sell } from "../src/engine/finance";
import { addItem } from "../src/engine/inventory";

test("her pazarın malları tezgâhlara dağılır; seyyara düşen yok, mal kaybolmaz", () => {
  for (const [id, m] of Object.entries(MARKETS)) {
    const tz = pazarTezgahlari(m.items);
    expect(tz.flatMap(t => t.mallar).sort(), id).toEqual([...m.items].sort());
    expect(tz.some(t => t.tezgah.id === "seyyar"), id).toBe(false);
  }
  expect(pazarTezgahlari(["ekmek", "bilinmez_mal"]).map(t => t.tezgah.id)).toEqual(["firin", "seyyar"]);
});

test("satış önizlemesi: aynı maldan çok satınca düşen fiyatla gerçek toplamı tutar", () => {
  const s = newGame(cfg, 1); s.location = "koy_meydani"; addItem(cfg, s, "deri", 4);
  const on = satisToplami(cfg, s, "deri", 3); const m0 = s.money;
  for (let i = 0; i < 3; i++) expect(sell(cfg, s, "deri").ok).toBe(true);
  expect(s.money - m0).toBe(on);
});
