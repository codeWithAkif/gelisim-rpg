// Yerin düzeni (engine/yer-duzeni.ts): işler ana listeye ya da yerin köşelerine dağılır; bütün bölgelerde aynı kural.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { placeActions, konaklanir, type PlaceAction } from "../src/engine/actions";
import { yerDuzeni, koseOf } from "../src/engine/yer-duzeni";
import { KOSELER } from "../src/content/yer-kose";
import { PLACES, NPC_PLACE } from "../src/content/map";

test("her yerde hiçbir iş kaybolmaz; köşenin sahibi o yerde duran kişidir", () => {
  const s = newGame(cfg, 1); s.money = 500; s.day = 20;
  for (const p of PLACES) {
    s.location = p.id; const acts = placeActions(cfg, s, p.id); const d = yerDuzeni(acts, p.id, konaklanir(s, p.id));
    expect(d.ana.length + d.koseler.reduce((a, k) => a + k.acts.length, 0), p.id).toBe(acts.length);
    for (const k of d.koseler) { expect(k.acts.length).toBeGreaterThan(0); if (k.kisi) expect(NPC_PLACE[k.kisi]).toBe(p.id); expect(k.soz.length).toBeGreaterThan(10); }
  }
});

test("görevler, mola ve arama ana listede; ev, fırın, pazar, adam tutma köşelerde", () => {
  const a = (act: PlaceAction["act"]) => ({ act, id: "", label: "" }) as PlaceAction;
  for (const x of ["walk", "fight", "accept", "deliver", "search", "mola", "scav", "av", "nobet", "kamp", "olcer"] as const) expect(koseOf(a(x), true), x).toBeUndefined();
  expect(koseOf(a("house"), true)).toBe("konak"); expect(koseOf(a("sleep"), true)).toBe("konak"); expect(koseOf(a("sleep"), false)).toBeUndefined();
  expect(koseOf(a("mutfak"), true)).toBe("ocak"); expect(koseOf(a("feast"), true)).toBe("ocak");
  expect(koseOf(a("market"), true)).toBe("pazar"); expect(koseOf(a("hire"), true)).toBe("ilan"); expect(koseOf(a("oku"), true)).toBe("isaret");
  // sahip olabilecek her kişi haritada bir yerde durur
  for (const k of Object.values(KOSELER)) for (const n of k.sahip) expect(NPC_PLACE[n], n).toBeTruthy();
});

test("Taşpınar meydanı: Muhtar konaklamanın, Fadime ocağın sahibi", () => {
  const s = newGame(cfg, 1); s.location = "koy_meydani"; s.day = 8; s.money = 23;
  for (const u of ["mutfak", "diyar", "okuma", "pazar"]) s.story.flags["acildi_" + u] = 1; s.mutfak = { ...s.mutfak, tarifler: ["cilbir"] } as typeof s.mutfak;
  const d = yerDuzeni(placeActions(cfg, s, "koy_meydani"), "koy_meydani", konaklanir(s, "koy_meydani"));
  expect(d.koseler.find(k => k.id === "konak")?.kisi).toBe("ayse");
  expect(d.koseler.find(k => k.id === "ocak")?.kisi).toBe("fadime");
  expect(d.koseler.find(k => k.id === "ilan")?.acts.every(x => x.act === "hire")).toBe(true);
  expect(d.ana.every(x => x.act !== "market" && x.act !== "house" && x.act !== "hire")).toBe(true);
});

test("köşe sahibinin sözü saate ve hikâyeye göre değişir", async () => {
  const { kisiSozu, dilimOf } = await import("../src/engine/yer-duzeni");
  const { KISI_SOZLER } = await import("../src/content/yer-kose");
  const { GOREVLER } = await import("../src/engine/curve");
  // her hikâye koşulu gerçek bir kilometre taşı
  for (const [n, list] of Object.entries(KISI_SOZLER)) for (const x of list) for (const t of [x.sonra, x.once]) if (t) expect(GOREVLER.some(g => g.tas === t), `${n}: ${t}`).toBe(true);
  expect(dilimOf(7)).toBe("sabah"); expect(dilimOf(13)).toBe("ogle"); expect(dilimOf(19)).toBe("aksam"); expect(dilimOf(23)).toBe("gece");
  const s = newGame(cfg, 1);
  // fırın soğukken Fadime derdini söyler; iş bitince teşekkür eder ya da saate göre konuşur
  expect(kisiSozu(s, "fadime")).toMatch(/tutuşmuyor/);
  s.story.reached.push("t_firin");
  const gun = new Set<string>(); for (const m of [60, 360, 720, 960]) { s.minute = m; for (const d of [1, 2, 3]) { s.day = d; gun.add(kisiSozu(s, "fadime")!); } }
  expect(gun.size).toBeGreaterThanOrEqual(3);   // gün ve saat değişince söz değişir
  expect([...gun].some(x => /senin sayende/.test(x))).toBe(true);   // hikâye sözü de sırası gelince çıkar
  expect([...gun].every(x => !/tutuşmuyor/.test(x))).toBe(true);
  // aynı gün aynı dilimde söz değişmez
  s.day = 4; s.minute = 30; const a = kisiSozu(s, "ayse"); s.minute = 200; expect(kisiSozu(s, "ayse")).toBe(a);
});
