// Derin harabe dengesi: her derinliği harabe botuyla (tools/harabe-bot.ts) ayrı ayrı oynatır; görev ilerlemesine göre güç.
// Kullanım: npx vite-node tools/derin-denge.ts -- [--kosu 20] [--gorev 6,14,24]
import { oyna } from "./harabe-bot";
import { derinSite } from "../src/engine/derin-harabe";
const a = process.argv.slice(2); const arg = (ad: string, v: string) => { const i = a.indexOf("--" + ad); return i >= 0 ? a[i + 1] : v; };
const kosu = +arg("kosu", "20"); const gorevler = arg("gorev", "6,14,24").split(",").map(Number);
for (const g of gorevler) {
  const satir: string[] = [];
  for (let d = 1; d <= 8; d++) { let cikti = 0; for (let i = 1; i <= kosu; i++) if (oyna(derinSite(d), i * 31 + d, 1, g, d).sonuc === "exit") cikti++; satir.push(`${d}:%${Math.round(cikti / kosu * 100)}`); }
  console.log(`görev ${String(g).padStart(2)} · ${satir.join("  ")}`);
}
