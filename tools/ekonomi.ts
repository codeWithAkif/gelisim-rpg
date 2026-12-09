// Ekonomi raporu: bütün oyunun para akışı, bölüm bölüm ve oyuncu tipine göre (tools/para-akisi.ts).
// Kullanım: npx vite-node tools/ekonomi.ts -- [--beceri zayif,orta,iyi] [--json çıktı.json]
import { writeFileSync } from "node:fs";
import { paraAkisi, toplam, type Beceri } from "./para-akisi";
const a = process.argv.slice(2); const arg = (ad: string, v: string) => { const i = a.indexOf("--" + ad); return i >= 0 ? a[i + 1] : v; };
const beceriler = arg("beceri", "zayif,orta,iyi").split(",") as Beceri[]; const json = arg("json", "");
const kisa = (r: Record<string, number>) => Object.entries(r).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(", ");
const hepsi: Record<string, unknown> = {};
for (const b of beceriler) {
  const r = paraAkisi(b); hepsi[b] = r;
  console.log(`\n== ${b} ==`);
  console.log("bölüm  gün  başta  gelir  gider  sonda  en az  bekleme  parasız  temizlik  istek alınan/kalan");
  for (const x of r) {
    console.log(`${String(x.bolum).padStart(5)} ${String(x.gun).padStart(4)} ${String(x.basta).padStart(6)} ${String(toplam(x.gelir)).padStart(6)} ${String(toplam(x.gider)).padStart(6)} ${String(x.sonda).padStart(6)} ${String(x.enAz).padStart(6)} ${String(x.bekleme).padStart(8)} ${String(x.ac).padStart(8)} ${String(x.temizlik).padStart(9)}  ${x.istekToplam} ${x.alinan.length}/${x.kalan.length}`);
    console.log(`        gelir: ${kisa(x.gelir)}`); console.log(`        gider: ${kisa(x.gider)}`); if (x.kalan.length) console.log(`        alınamayan: ${x.kalan.join(", ")}`);
  }
}
if (json) writeFileSync(json, JSON.stringify(hepsi, null, 1));
