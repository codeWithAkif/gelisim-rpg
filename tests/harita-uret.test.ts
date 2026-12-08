import { test, expect } from "vitest";
import { haritaOf, seferlik, bagli, uretHarita, varyant, bolgeBiyom, type Biyom } from "../src/engine/harita-uret";
import { MAPS, MAP_CHARS, TERRAIN } from "../src/content/world";
import { enemySpots } from "../src/engine/combat";

const zemin = (rows: string[]) => rows.map(r => [...r].map(c => MAP_CHARS[c] ?? "cayir"));

test("üretilen harita: ağaç, su, kaya hep var; her açık altıgene yürünür; başlangıçlar açık", () => {
  for (const b of ["yayla", "koru", "ardic", "kar"] as Biyom[]) for (let s = 0; s < 60; s++) {
    const m = uretHarita(b, s * 7919); const t = zemin(m.rows);
    expect(bagli(t), `${b} ${s}`).toBe(true);
    for (const tur of ["agac", "su", "kaya"]) expect(t.some(r => r.includes(tur as never)), `${b} ${s} ${tur}`).toBe(true);
    expect(m.starts.length).toBeGreaterThanOrEqual(1);
    for (const st of m.starts) expect(TERRAIN[t[st.at[1]][st.at[0]]].blocks).toBeFalsy();
    expect(m.rows.every(r => r.length === 7)).toBe(true);
  }
});

test("üretilen haritalar birbirinden farklı; aynı kimlik hep aynı haritayı verir", () => {
  const ids = Array.from({ length: 20 }, (_, i) => seferlik("uret:koru", i * 104729));
  expect(new Set(ids.map(id => haritaOf(id).rows.join("/"))).size).toBeGreaterThan(15);
  expect(haritaOf(ids[3]).rows).toEqual(uretHarita("koru", Number(ids[3].split(":")[2])).rows);
});

test("elle çizilmiş görev haritası her sefer biraz değişir ama başlangıçlar ve bağlantı kalır", () => {
  for (const id of Object.keys(MAPS)) {
    const farkli = new Set<string>();
    for (let s = 0; s < 12; s++) {
      const m = haritaOf(seferlik(id, s * 31337)); const t = zemin(m.rows); farkli.add(m.rows.join("/"));
      expect(m.starts.length).toBe(MAPS[id].starts.length);
      for (const st of m.starts) expect(TERRAIN[t[st.at[1]][st.at[0]]].blocks, id).toBeFalsy();
      if (bagli(zemin(MAPS[id].rows))) expect(bagli(t), id).toBe(true);
      expect(enemySpots(seferlik(id, s * 31337), 3, s).length).toBe(3);
    }
    expect(farkli.size, id).toBeGreaterThan(3);
  }
});

test("yön adı geçen haritalar aynalanmaz; bölgeler biyoma düşer", () => {
  for (let s = 0; s < 20; s++) expect(varyant("mera", s).starts.map(x => x.at)).toEqual(MAPS.mera.starts.map(x => x.at));
  expect(bolgeBiyom("ayazkale")).toBe("kar"); expect(bolgeBiyom("karacam")).toBe("koru"); expect(bolgeBiyom("taspinar")).toBe("yayla");
});
