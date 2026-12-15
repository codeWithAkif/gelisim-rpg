// Yan oyun ödülleri: emanet sandığı, günlük sınır, her 5 başarıda büyük ödül, büyük ödül seçenekleri.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { capacity, slotsUsed } from "../src/engine/inventory";
import { odulVer, emanetAl, basariSay, buyukSecenekler, buyukAl, esikOdulu, buyugeKalan, GUNLUK, BUYUK_HER, ODUL_OK } from "../src/engine/yan-odul";
import { buyuSv, ESIK } from "../src/engine/buyugelisim";

test("sığmayan eşya emanet sandığına gider; yer açılınca alınır", () => {
  const s = newGame(cfg, 1);
  for (let i = 0; slotsUsed(cfg, s) < capacity(cfg, s) && i < 40; i++) s.inventory["x" + i] = 1;   // çantayı doldur
  const v = odulVer(cfg, s, { bakir: 3, esya: { sargi_bezi: 2 } });
  expect(v.emanete.sargi_bezi).toBe(2); expect(s.emanet).toEqual({ sargi_bezi: 2 });
  expect(emanetAl(cfg, s, "sargi_bezi")).toBe(0);
  delete s.inventory.x0; delete s.inventory.x1;
  expect(emanetAl(cfg, s, "sargi_bezi")).toBe(2); expect(s.emanet).toEqual({}); expect(s.inventory.sargi_bezi).toBe(2);
});

test("başarı günde sınırlı sayılır; her 5 sayılanda büyük ödül hakkı", () => {
  const s = newGame(cfg, 1);
  for (let i = 0; i < GUNLUK.kart; i++) expect(basariSay(s, "kart").sayildi).toBe(true);
  expect(basariSay(s, "kart").sayildi).toBe(false);
  expect(s.buyukBekleyen).toBe(1); expect(buyugeKalan(s, "kart")).toBe(BUYUK_HER);
  s.day++; expect(basariSay(s, "kart").sayildi).toBe(true);
  expect(basariSay(s, "gece").sayildi).toBe(true); expect(basariSay(s, "gece").sayildi).toBe(false);
  expect(esikOdulu(s, 0, 4)).toEqual({ hak: 0, yeni: 0 }); expect(esikOdulu(s, 0, 11)).toEqual({ hak: 2, yeni: 10 }); expect(esikOdulu(s, 10, 12)).toEqual({ hak: 0, yeni: 10 });
});

test("büyük ödül: elindekinden iyi silah, yay ya da ok, büyünün bir üst seviyesi; seçince hak düşer", () => {
  const s = newGame(cfg, 1);
  const a = buyukSecenekler(cfg, s);
  expect(a.find(x => x.tur === "silah")?.esya).toBe("hancer");   // değnekten iyi, en zayıfı
  expect(a.some(x => x.tur === "yay")).toBe(true);
  expect(a.some(x => x.tur === "buyu")).toBe(false);   // büyü bilmiyor
  expect(buyukAl(cfg, s, "yay")).toBeUndefined();      // hak yok
  s.buyukBekleyen = 2; expect(buyukAl(cfg, s, "yay")?.tur).toBe("yay"); expect(s.inventory.av_yayi).toBe(1); expect(s.inventory.ok).toBe(ODUL_OK);
  expect(buyukSecenekler(cfg, s).some(x => x.tur === "ok")).toBe(true);
  s.knownElements.push("el_ates"); s.attrs.ates.level = 10; s.buyuPuan = { ates_topu: 40 };
  const b = buyukSecenekler(cfg, s).find(x => x.tur === "buyu")!; expect(b.buyu).toBe("ates_topu"); expect(b.sv).toBe(4);
  buyukAl(cfg, s, b.id); expect(buyuSv(s, "ates_topu")).toBe(4); expect(s.buyuPuan.ates_topu).toBe(ESIK[3]); expect(s.buyukBekleyen).toBe(0);
  s.inventory.bekcibasi_kilici = 1; s.buyukBekleyen = 1; expect(buyukSecenekler(cfg, s).some(x => x.tur === "silah")).toBe(false);   // en iyisi elinde
});

test("büyük ödül silahı çantaya sığmazsa emanet sandığına gider ve bu söylenir", () => {
  const s = newGame(cfg, 4); s.buyukBekleyen = 1;
  const sil = buyukSecenekler(cfg, s).find(x => x.tur === "silah")!; expect(sil).toBeTruthy();
  s.inventory = {}; for (let i = 0; i < 40; i++) s.inventory["tas" + i] = 1;   // çanta dolu
  const x = buyukAl(cfg, s, sil.id)!; expect(x.emanete[sil.esya!]).toBe(1); expect(s.emanet?.[sil.esya!]).toBe(1);
});
