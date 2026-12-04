// Sekanslı animasyonlar: kayıtlı Gifer sayfaları geçerli, tekrar bloğu doğru açılıyor, zaman doğru kareyi veriyor.
import { test, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { oynatmaListesi, sekansKaresi, sekansSuresi, rastgeleTekrar, DURMA_SEKANSLARI, sekansVar } from "../src/ui/animseq";

const KAYIT = JSON.parse(readFileSync(new URL("../src/content/anim-sekanslar.json", import.meta.url), "utf8")) as Record<string, { sayfa: string; izgara: [number, number]; kareler: { k: number; ms: number }[]; dongu?: { bas: number; son: number; tekrar: [number, number] } }>;

test("kayıtlı her sekans geçerli: sayfa dosyası var, kare indeksleri ızgara içinde, süreler pozitif, döngü aralığı listede", () => {
  for (const [id, s] of Object.entries(KAYIT)) {
    expect(existsSync(new URL(`../src/assets/art/${s.sayfa}`, import.meta.url)), id).toBe(true);
    const n = s.izgara[0] * s.izgara[1];
    for (const f of s.kareler) { expect(f.k, id).toBeGreaterThanOrEqual(0); expect(f.k, id).toBeLessThan(n); expect(f.ms, id).toBeGreaterThan(0); }
    if (s.dongu) { expect(s.dongu.bas, id).toBeGreaterThanOrEqual(0); expect(s.dongu.son, id).toBeLessThan(s.kareler.length); expect(s.dongu.bas, id).toBeLessThanOrEqual(s.dongu.son); }
  }
});

test("tekrar bloğu: [önce] + [döngü]×tekrar + [sonra]; süre buna göre uzar; süre dolunca null", () => {
  const id = "kahraman_durus_defter"; expect(sekansVar(id)).toBe(true); expect(DURMA_SEKANSLARI()).toContain(id);
  const s = KAYIT[id]; const d = s.dongu!; const blok = d.son - d.bas + 1;
  expect(oynatmaListesi(id, 1).length).toBe(s.kareler.length); expect(oynatmaListesi(id, 3).length).toBe(s.kareler.length + 2 * blok);
  expect(sekansSuresi(id, 3)).toBeGreaterThan(sekansSuresi(id, 1));
  const ilk = sekansKaresi(id, 0, 1)!; expect(ilk.kare).toBe(s.kareler[0].k); expect(ilk.cols).toBe(4); expect(ilk.sayfa).toBe("anim_kahraman_durus_defter");
  expect(sekansKaresi(id, sekansSuresi(id, 2), 2)).toBeNull(); expect(sekansKaresi(id, -1, 1)).toBeNull();
  const t = rastgeleTekrar(id, 0.999); expect(t).toBeGreaterThanOrEqual(d.tekrar[0]); expect(t).toBeLessThanOrEqual(d.tekrar[1]);
});
