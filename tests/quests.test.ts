// Seçimle alınan işler: ana hikâye işi kendiliğinden gelir; yan iş, yan hikâye ve günlük istek veren kişide teklif olarak bekler.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { QUESTS } from "../src/content/world";
import { secimli, questKind, questList } from "../src/engine/quests";
import { placeActions, nextStep } from "../src/engine/actions";
import { dailyRequests, istekAl, deliverRequest } from "../src/engine/explore";
import { NPC_PLACE } from "../src/content/map";

test("ana hikâye işleri ve ana sayfaların beklediği işler seçimli değil; diziler, ahitler ve küçük yan işler seçimli", () => {
  const q = (id: string) => QUESTS.find(x => x.id === id)!;
  for (const id of ["mesaj", "kurt", "t_hazirlik", "kopek", "kervan", "buyuk_ocak"]) expect(secimli(q(id)), id).toBe(false);
  for (const id of ["gk_kese", "so_ders", "gz_gecit", "ah_tuy_bul", "devriye"]) expect(secimli(q(id)), id).toBe(true);
  expect(QUESTS.filter(x => questKind(x) === "ana").every(x => !secimli(x))).toBe(true);
});

test("seçimli iş Sıradaki adım'a girmez; veren kişinin yanında teklif olarak durur, almazsan orada bekler", () => {
  const s = newGame(cfg, 3);
  const teklif = QUESTS.find(x => x.id === "devriye")!;
  // işi açılmış say: ön koşulları bitmiş
  for (const r of teklif.requires ?? []) s.quests[r] = { status: "bitti", count: 1 };
  if (teklif.after) s.story.reached.push(teklif.after);
  expect(questList(s).find(v => v.def.id === "devriye")?.status).toBe("yeni");
  const yer = NPC_PLACE[teklif.giverNpc];
  const a = placeActions(cfg, s, yer).find(x => x.act === "accept" && x.id === "devriye");
  expect(a).toBeTruthy(); expect(a!.label).toContain("teklif");
  const st = nextStep(s); expect(st?.id).not.toBe("devriye");
  // almadın: gün geçse de teklif kişide durur
  s.day += 2; expect(placeActions(cfg, s, yer).some(x => x.act === "accept" && x.id === "devriye")).toBe(true);
});

test("günlük istek kişiden üstlenilir; üstlenmeden Görevler'e girmez, yanında değilsen alınmaz", () => {
  const s = newGame(cfg, 3); s.metNpcs = ["hasan", "zehra", "ayse", "kemal", "nuri"]; s.story.reached.push("t_degirmen");
  const r = dailyRequests(s)[0]; expect(r.alindi).toBe(false);
  s.location = "yayla" === r.place ? "koy_meydani" : "yayla";
  expect(istekAl(s, r.def.id).ok).toBe(false);                  // yanında değilsin
  s.location = r.place;
  const a = placeActions(cfg, s, r.place).find(x => x.id === r.def.id); expect(a?.act).toBe("istek-al");
  expect(istekAl(s, r.def.id).ok).toBe(true); expect(dailyRequests(s).find(x => x.def.id === r.def.id)!.alindi).toBe(true);
  for (const [k, n] of Object.entries(r.def.want)) s.inventory[k] = n;
  expect(deliverRequest(cfg, s, r.def.id).ok).toBe(true);
});
