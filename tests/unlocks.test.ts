// Sistem tanıtımları: her sistem açıldığı an bir kez "Yeni sayfa" olur.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { newUnlocks, isUnlocked } from "../src/engine/unlocks";

test("yeni oyunda hiçbir sistem tanıtılmaz; pazar varınca bir kez tanıtılır", () => {
  const s = newGame(cfg, 1);
  expect(newUnlocks(s)).toEqual([]);
  s.location = "koy_meydani";
  expect(newUnlocks(s).map(u => u.id)).toEqual(["pazar"]); expect(isUnlocked(s, "pazar")).toBe(true);
  expect(newUnlocks(s)).toEqual([]);                       // ikinci kez gelmez
  s.location = "yayla"; expect(isUnlocked(s, "pazar")).toBe(true);
});

test("evcil, Diyar, ortaklık ve işletme kendi anlarında açılır", () => {
  const s = newGame(cfg, 1);
  s.pet = { id: "kopek", name: "Karabaş", bond: 0 } as typeof s.pet;
  expect(newUnlocks(s).map(u => u.id)).toEqual(["evcil"]);
  s.rep = { taspinar: { taninirlik: 40, guven: 20 } };
  expect(newUnlocks(s).map(u => u.id)).toEqual([]);   // ün tek başına yetmez: köyü barikatta birlikte savun
  s.story.reached.push("t_barikat");
  expect(newUnlocks(s).map(u => u.id)).toEqual(["nobet", "diyar"]);
  s.story.reached.push("k_varis");
  expect(newUnlocks(s).map(u => u.id)).toEqual(["ortaklik", "isletme"]);
});

import { acik, acilimGoc, UNLOCKS } from "../src/engine/unlocks";
import { placeActions } from "../src/engine/actions";
import { defterScreen, cantaScreen } from "../src/ui/screens";

const kademeli = UNLOCKS.filter(u => u.kademe).map(u => u.id);
const acts = (s: ReturnType<typeof newGame>, p: string) => placeActions(cfg, s, p).map(a => a.act);

test("yeni oyunda kademeli sistemlerin hiçbiri görünmez; yer kartı sade", () => {
  const s = newGame(cfg, 1); s.introDone = true; s.quests.kurt = { status: "bitti", count: 1 };
  for (const id of kademeli) expect(acik(s, id)).toBe(false);
  for (const p of ["yayla", "koru", "koy_meydani", "dere", "demirhane"]) {
    const a = acts(s, p);
    for (const x of ["av", "search", "oku", "scav", "nobet", "deliver", "hire", "house"] as const) expect(a, `${p}: ${x}`).not.toContain(x);
  }
  const d = defterScreen(cfg, s); expect(d).not.toContain(">Koleksiyon<");
  expect(cantaScreen(cfg, s, {})).not.toContain(">El işi<");
});

test("her sistem kendi hikâye anında, sırayla ve bir kez açılır", () => {
  const s = newGame(cfg, 1); s.introDone = true; s.quests.kurt = { status: "bitti", count: 1 };
  // "iş:" işin yapıldığı an (ödül beklerken), öteki hikâye anı
  const sira: [string, string][] = [["suru", "av"], ["iz", "kesif"], ["iş:t_firin", "harabe"], ["t_firin", "mutfak"], ["t_degirmen", "istek"], ["t_demir", "elisi"], ["t_barikat", "nobet"]];
  for (const [m, id] of sira) { if (m.startsWith("iş:")) s.quests[m.slice(3)] = { status: "aktif", count: 1 }; else s.story.reached.push(m); expect(newUnlocks(s).map(u => u.id), m).toEqual([id]); }
  expect(acts(s, "koru")).toEqual(expect.arrayContaining(["av", "search", "scav"]));
  expect(acts(s, "yayla")).toContain("nobet");
  expect(cantaScreen(cfg, s, {})).toContain(">El işi<"); expect(defterScreen(cfg, s)).toContain(">Koleksiyon<");
  s.knownElements.push("el_ates"); expect(newUnlocks(s).map(u => u.id)).toContain("okuma"); expect(acts(s, "yayla")).toContain("oku");
  for (const u of UNLOCKS.filter(u => u.kademe)) expect(u.text.length).toBeLessThan(220);
});

test("eski kayıt: açılışı geçmiş oyuncuda her şey açık kalır, tanıtım penceresi çıkmaz", () => {
  const s = newGame(cfg, 1); delete s.story.flags.acilim_v1; s.introDone = true; s.day = 3;
  acilimGoc(s);
  for (const id of kademeli) expect(acik(s, id)).toBe(true);
  expect(newUnlocks(s).filter(u => kademeli.includes(u.id))).toEqual([]);
  // açılışın ortasında kalmış eski kayıt yeni oyun gibi davranır
  const y = newGame(cfg, 1); delete y.story.flags.acilim_v1; acilimGoc(y);
  for (const id of kademeli) expect(acik(y, id)).toBe(false);
});

test("Diyar açılmadan ev ve adam satırları görünmez", () => {
  const s = newGame(cfg, 1);
  expect(acts(s, "koy_meydani")).not.toContain("hire");
  s.rep = { taspinar: { taninirlik: 40, guven: 20 } }; s.story.reached.push("t_barikat");
  expect(acts(s, "koy_meydani")).toEqual(expect.arrayContaining(["hire", "house"]));
});
