// İşe göre küçük oyunlar: kütük yarma, iz sürme, yavaş yaklaşma, denge kuralları; görevler işe uyan oyunla oynanır.
import { test, expect } from "vitest";
import { kutukUret, yarmaPuani, catallar, izPuani, yaklasBasla, yaklasAdim, yaklasPuani, YAKLAS, dengeBasla, dengeAdim, dengePuani, DENGE, type Kutuk } from "../src/engine/minioyun";
import { QUESTS } from "../src/content/world";
import { MINI_NAMES } from "../src/engine/timing";

let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
const M = { x: 100, y: 100 };
const vurus = (k: Kutuk, aci: number, off = 0, uz = 2.4) => { const a = aci * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
  return { a: { x: M.x - ux * k.r * uz / 2 + px * off * k.r, y: M.y - uy * k.r * uz / 2 + py * off * k.r }, b: { x: M.x + ux * k.r * uz / 2 + px * off * k.r, y: M.y + uy * k.r * uz / 2 + py * off * k.r } }; };

test("kütük yarma: lif yönünde hızlı vuruş iyi, ters vuruş ve budak kötü; budak ortadaysa yandan yarılır", () => {
  const k: Kutuk = { aci: 90, r: 50, budaklar: [], buyuk: false };
  const iyi = vurus(k, 90); expect(yarmaPuani(k, M, iyi.a, iyi.b, 120, 1).q).toBeGreaterThan(0.8);
  const ters = vurus(k, 0); expect(yarmaPuani(k, M, ters.a, ters.b, 120, 1).neden).toBe("aci");
  const yavas = yarmaPuani(k, M, iyi.a, iyi.b, 900, 1).q; expect(yavas).toBeLessThan(yarmaPuani(k, M, iyi.a, iyi.b, 120, 1).q);
  const kisa = vurus(k, 90, 0, 0.8); expect(yarmaPuani(k, M, kisa.a, kisa.b, 100, 1).neden).toBe("kisa");
  const b: Kutuk = { aci: 90, r: 50, budaklar: [{ dik: 0, boy: 0.2 }], buyuk: false };
  expect(yarmaPuani(b, M, iyi.a, iyi.b, 120, 1).neden).toBe("budak");
  const yan = vurus(b, 90, 0.35); const r = yarmaPuani(b, M, yan.a, yan.b, 120, 1); expect(r.neden).toBe("iyi"); expect(r.q).toBeGreaterThan(0.6);
  // ilk iki kütük budaksız, sonra budak gelir; her üçüncü büyük
  const ks = Array.from({ length: 7 }, (_, i) => kutukUret(rnd, i, 50));
  expect(ks[0].budaklar.length + ks[1].budaklar.length).toBe(0); expect(ks.slice(2).every(x => x.budaklar.length >= 1)).toBe(true); expect(ks[2].buyuk).toBe(true);
});

test("iz sürme: çatalda aranan iz hep bir kolda, öbür kollar benzer izler; puan doğruya göre", () => {
  const cs = catallar(rnd, "keci", 7);
  for (const c of cs) { expect(c.kollar[c.dogru]).toBe("keci"); expect(c.kollar.filter(x => x === "keci").length).toBe(1); }
  expect(cs[0].kollar.length).toBe(2); expect(cs[6].kollar.length).toBe(3);
  expect(izPuani(7, 7, 1)).toBe(1); expect(izPuani(3, 7, 1)).toBeLessThan(0.5); expect(izPuani(7, 7, 0)).toBeLessThan(izPuani(7, 7, 1));
});

test("yavaş yaklaş: bakmıyorken ilerleyen varır; bakarken ilerleyen ürkütür ve geri düşer", () => {
  // sabırlı: uyarı ya da bakış varken durur
  let y = yaklasBasla(); for (let t = 0; t < 22000 && y.yol < 1; t += 50) y = yaklasAdim(y, 50, !(y.uyari || y.bakiyor), rnd, 1);
  expect(y.yol).toBe(1);
  // aceleci: hep basılı
  let z = yaklasBasla(); let urk = 0; for (let t = 0; t < 22000 && z.yol < 1; t += 50) { const o = z.yol; z = yaklasAdim(z, 50, true, rnd, 1); if (z.yol < o - 0.05) urk++; }
  expect(urk).toBeGreaterThan(0);
  expect(yaklasPuani(y, 0)).toBeGreaterThan(yaklasPuani(z, urk));
  expect(YAKLAS.uyari).toBeGreaterThan(300);                         // kulak kıpırdaması görülecek kadar önce gelir
});

test("denge: düzelten tutar, bırakan devrilir; yük zamanla artar", () => {
  let a = dengeBasla(), b = dengeBasla(); let dustuB = 0;
  for (let t = 0; t < 20000; t += 50) {
    const itme = Math.sin(t / 900);
    a = dengeAdim(a, 50, -Math.max(-1, Math.min(1, (a.aci + a.hiz * 0.3) / 12)), itme, 1);   // kaymanın tersine
    b = dengeAdim(b, 50, 0, itme, 1); if (Math.abs(b.aci) >= DENGE.sinir) { dustuB++; b = { ...b, aci: 0, hiz: 0 }; }
  }
  expect(dengePuani(a, 0)).toBeGreaterThan(0.6); expect(dustuB).toBeGreaterThan(0); expect(dengePuani(b, dustuB)).toBeLessThan(dengePuani(a, 0));
  expect(a.yuk).toBeGreaterThan(1.5);
});

test("görevler işe uyan oyunla oynanır: iz işleri iz sürmeyle, taşıma dengeyle; kütük yarma yalnız odun işinde", () => {
  const oyun = (id: string) => QUESTS.find(q => q.id === id)?.oyun;
  for (const id of ["t_keci", "kurt_izi", "so_toprak", "gz_ok"]) expect(oyun(id)?.kind, id).toBe("iz");
  for (const id of ["t_un"]) expect(oyun(id)?.kind, id).toBe("denge");
  expect(oyun("kopek")?.kind).toBe("yaklas"); expect(oyun("t_otlar")?.kind).toBe("ayikla"); expect(oyun("t_degirmen")?.kind).toBe("ocak");
  for (const q of QUESTS) if (q.oyun) { expect(MINI_NAMES[q.oyun.kind], q.id).toBeTruthy(); if (q.oyun.kind === "yuzme") throw new Error(`${q.id}: yüzme işe uymuyor`); }
});
