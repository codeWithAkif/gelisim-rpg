// İlan panosu: günün ilanları panoda üstlenilir, yan oyunda hedef tutunca ödenir; yan oyunlar dünyadaki yerlerinde açılır.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { panoIlanlari, ilanAl, yanBasari, alinanIlanlar, oyunlarBurada, ilanNotlari, PANO_ILAN, ILANLAR } from "../src/engine/ilan";
import { placeActions } from "../src/engine/actions";
import { koseOf } from "../src/engine/yer-duzeni";
import { kartKaydet, RAKIPLER } from "../src/engine/kart-deste";

const oyun = () => { const s = newGame(cfg, 7); s.story.reached.push("mektup", "k_defter"); s.quests.kurt = { status: "bitti", count: 1 } as never; return s; };

test("panoda günde en çok PANO_ILAN ilan; ertesi gün yenilenir, üstlenilen kalır", () => {
  const s = oyun();
  for (const p of ["koy_meydani", "karacam"]) { const v = panoIlanlari(s, p); expect(v.length).toBeGreaterThan(0); expect(v.length).toBeLessThanOrEqual(PANO_ILAN); }
  expect(panoIlanlari(s, "yayla")).toEqual([]);
  s.location = "karacam"; const id = panoIlanlari(s, "karacam")[0].def.id;
  expect(ilanAl(s, id).ok).toBe(true);
  s.day++;
  expect(alinanIlanlar(s).map(v => v.def.id)).toContain(id);
  expect(panoIlanlari(s, "karacam").find(v => v.def.id === id)?.alindi).toBe(true);
});

test("ilan yalnız panonun yanında ve üstlenince ödenir; hedef tutmazsa ödenmez", () => {
  const s = oyun(); s.location = "karacam";
  s.ilan = { gun: s.day, ids: ["il_kart", "il_derin"], alinan: [], biten: [] };
  const para = s.money;
  expect(yanBasari(s, "kart", 1)).toEqual([]);   // üstlenmeden ödeme yok
  s.location = "yayla"; expect(ilanAl(s, "il_kart").ok).toBe(false);
  s.location = "karacam"; expect(ilanAl(s, "il_derin").ok).toBe(true);
  expect(yanBasari(s, "derin", 2)).toEqual([]);   // hedef 3. derinlik
  const out = yanBasari(s, "derin", 3); expect(out.length).toBe(1);
  expect(s.money).toBe(para + ILANLAR.find(i => i.id === "il_derin")!.odul);
  expect(yanBasari(s, "derin", 5)).toEqual([]);   // bir kez
  expect(ilanNotlari(s)).toEqual(out); expect(ilanNotlari(s)).toEqual([]);
});

test("kart galibiyeti üstlenilen kart ilanını öder (günlük ödül sınırından bağımsız)", () => {
  const s = oyun(); s.location = "karacam"; s.ilan = { gun: s.day, ids: ["il_kart"], alinan: [], biten: [] };
  ilanAl(s, "il_kart"); const para = s.money;
  kartKaydet(cfg, s, RAKIPLER[0].id, true);
  expect(s.money).toBeGreaterThanOrEqual(para + 10);
  expect(alinanIlanlar(s)).toEqual([]);
});

test("yan oyunlar yerlerinde açılır; ilan işi İlan tahtası köşesine gider", () => {
  const s = oyun();
  expect(oyunlarBurada(s, "karacam_han").map(o => o.oyun)).toEqual(["kart"]);
  expect(oyunlarBurada(s, "karacam_sarnic").map(o => o.oyun)).toEqual(["derin"]);
  expect(oyunlarBurada(s, "yayla").map(o => o.oyun)).toEqual(["gece"]);
  expect(oyunlarBurada(s, "ayaz_gecit").map(o => o.oyun)).toEqual(["kervan"]);
  const s0 = newGame(cfg, 7); expect(oyunlarBurada(s0, "yayla")).toEqual([]);   // kurtlar bitmeden gece nöbeti yok
  s.location = "koy_meydani";
  const il = placeActions(cfg, s, "koy_meydani").find(a => a.act === "ilan-al");
  expect(il).toBeTruthy(); expect(koseOf(il!, false)).toBe("ilan");
  expect(placeActions(cfg, s, "karacam_han").some(a => a.act === "yanoyun" && a.id === "kart")).toBe(true);
});

test("kart: her rakibi ilk yenişte büyük ödül hakkı; ikinci yenişte yalnız sayaç", () => {
  const s = oyun();
  for (const r of RAKIPLER) { const once = s.buyukBekleyen ?? 0; s.day++; expect(kartKaydet(cfg, s, r.id, true).buyuk, r.id).toBe(true); expect(s.buyukBekleyen).toBeGreaterThan(once); }
  const once = s.buyukBekleyen; s.day++; kartKaydet(cfg, s, RAKIPLER[0].id, true);
  expect(s.buyukBekleyen).toBe(once);   // 8. galibiyet: ne ilk yeniş ne 5'in katı
});
