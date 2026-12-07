// Oyun botu: harabeyi motorla (ekransız) oynatıp zorluk ve ekonomi tablosu basar. Denge değişince hızlı ölçüm içindir.
// Kullanım: npx vite-node tools/bot.ts -- [--site koru_kule,koru_kosk] [--kosu 20] [--beceri 0,1] [--seviye 1] [--gorev 1,8,12,23]
//   --gorev: eğri ölçümü; her görev için hikâye taşları ve savaş özellikleri hedef güce ayarlanır (curve.ts), zorluk çarpanı o görevden gelir.
//   beceri 0: yumrukla arar; beceri 1: yay, atılma ve sargı kullanır. Çıktı: bitiş/ölüm sayısı, süre, can, bakır, atılma, temiz savunma, kanat.
import { hedefGuc, hedefZorluk } from "../src/engine/curve";
import { SCAV_SITES } from "../src/engine/scavenge";
import { oyna as oyna0 } from "./harabe-bot";
const a = process.argv.slice(2); const arg = (ad: string, v: string) => { const i = a.indexOf("--" + ad); return i >= 0 ? a[i + 1] : v; };
const siteler = arg("site", SCAV_SITES.map(x => x.id).join(",")).split(","); const kosu = +arg("kosu", "20"); const beceriler = arg("beceri", "0,1").split(",").map(Number); const seviye = +arg("seviye", "1");
const oyna = (id: string, seed: number, sk: number, g = 0) => oyna0(id, seed, sk, g, seviye);
const gorevler = arg("gorev", "").split(",").filter(Boolean).map(Number);
if (gorevler.length) {
  console.log("görev  zorluk güç fark  çıktı/öldü  can");
  for (const g of gorevler) { const r = Array.from({ length: kosu }, (_, i) => oyna(siteler[0], 100 + i, beceriler[beceriler.length - 1], g)); const e = r.filter(q => q.sonuc === "exit").length, d = r.filter(q => q.sonuc === "dead").length;
    console.log(`${String(g).padStart(4)}  ${String(hedefZorluk(g)).padStart(6)} ${String(hedefGuc(g)).padStart(4)} ${String(hedefGuc(g) - hedefZorluk(g)).padStart(4)}  ${String(e).padStart(4)}/${String(d).padEnd(5)}  ${Math.round(r.reduce((p, q) => p + q.hp, 0) / r.length)}`); }
  process.exit(0);
}
console.log(`${"harabe".padEnd(16)} beceri  çıktı/öldü  süre  can  bakır  atılma temiz kanat`);
for (const id of siteler) for (const sk of beceriler) {
  const r = Array.from({ length: kosu }, (_, i) => oyna(id, 100 + i, sk)); const say = (x: string) => r.filter(q => q.sonuc === x).length; const ort = (f: (q: (typeof r)[0]) => number) => (r.reduce((p, q) => p + f(q), 0) / r.length).toFixed(0);
  const top = (k: string) => r.reduce((p, q) => p + (q.ev[k] ?? 0), 0);
  console.log(`${id.padEnd(16)} ${String(sk).padStart(4)}   ${String(say("exit")).padStart(4)}/${String(say("dead")).padEnd(5)}  ${ort(q => q.t).padStart(4)}  ${ort(q => q.hp).padStart(3)}  ${ort(q => q.para).padStart(5)}  ${String(top("dash")).padStart(6)} ${String(top("clean")).padStart(5)} ${String(top("flank")).padStart(5)}`);
}
