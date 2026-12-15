// Kervan kaçışı dengesi: npx vite-node tools/kervan-denge.ts  (seviye seviye: 400, 600, … 1200 adım)
import { botKosu } from "./kervan-bot";
import { seviyeBoy, SEVIYE_EN } from "../src/engine/kervan-kacis";
const OYUNCU = { zayif: { q: 0.4, tepki: 0.5, hata: 0.15, gorus: 11 }, orta: { q: 0.65, tepki: 0.3, hata: 0.04, gorus: 20 }, iyi: { q: 0.9, tepki: 0.2, hata: 0.01, gorus: 28 } };
for (let lv = 1; lv <= SEVIYE_EN; lv++) {
  console.log(`— ${lv}. geçit (${seviyeBoy(lv)} adım)`);
  for (const [ad, a] of Object.entries(OYUNCU)) {
    const N = 200; const say: Record<string, number> = {}; let x = 0, yuk = 0, t = 0;
    for (let i = 1; i <= N; i++) { const k = botKosu(i, a, undefined, lv); say[k.faz] = (say[k.faz] ?? 0) + 1; x += k.x; yuk += k.faz === "vardi" ? k.yuk : 0; t += k.t; }
    console.log(`  ${ad.padEnd(6)} vardi %${((say.vardi ?? 0) / N * 100).toFixed(0)} · yakalandi %${((say.yakalandi ?? 0) / N * 100).toFixed(0)} · dagildi %${((say.dagildi ?? 0) / N * 100).toFixed(0)} · ort. ${Math.round(x / N)} m · ${Math.round(t / N)} sn · varanın yükü ${say.vardi ? Math.round(yuk / say.vardi) : "-"}`);
  }
}
