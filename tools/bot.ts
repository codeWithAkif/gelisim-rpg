// Oyun botu: harabeyi motorla (ekransız) oynatıp zorluk ve ekonomi tablosu basar. Denge değişince hızlı ölçüm içindir.
// Kullanım: npx vite-node tools/bot.ts -- [--site koru_kule,koru_kosk] [--kosu 20] [--beceri 0,1] [--seviye 1] [--gorev 1,8,12,23]
//   --gorev: eğri ölçümü; her görev için hikâye taşları ve savaş özellikleri hedef güce ayarlanır (curve.ts), zorluk çarpanı o görevden gelir.
//   beceri 0: yumrukla arar; beceri 1: yay, atılma ve sargı kullanır. Çıktı: bitiş/ölüm sayısı, süre, can, bakır, atılma, temiz savunma, kanat.
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { GOREVLER, hedefGuc, hedefZorluk, GUC_OZELLIKLERI, GUC_OLCEK } from "../src/engine/curve";
import { healRun, SCAV_SITES, createScav, stepScav, setInput, ladderAt, EXIT_X, dash, shootArrow, castSpell, leave, atExit, freeRange, harabeSave } from "../src/engine/scavenge";
const a = process.argv.slice(2); const arg = (ad: string, v: string) => { const i = a.indexOf("--" + ad); return i >= 0 ? a[i + 1] : v; };
const siteler = arg("site", SCAV_SITES.map(x => x.id).join(",")).split(","); const kosu = +arg("kosu", "20"); const beceriler = arg("beceri", "0,1").split(",").map(Number); const seviye = +arg("seviye", "1");
function oyna(siteId: string, seed: number, skill: number, gorev = 0) {
  const s = newGame(cfg, seed); if (gorev) { for (const g of GOREVLER.filter(x => x.no <= gorev && !x.yeni)) s.story.reached.push(g.tas); const ort = 10 + (hedefGuc(gorev) - 1) / GUC_OLCEK; for (const id of GUC_OZELLIKLERI) s.attrs[id] = { level: ort, pending: 0, peak: ort, lastUsedDay: s.day }; } s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; s.inventory.ok = 12; s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.sargi_bezi = 3;
  const site = SCAV_SITES.find(x => x.id === siteId)!; if (seviye > 1) harabeSave(s, siteId).level = seviye;
  const n = createScav(cfg, s, site, seed, { kind: "yumruk", bow: true, heals: { sargi_bezi: 3 } }); const ev: Record<string, number> = {}; let t = 0;
  while (n.phase === "play" && t < 600) {
    t += 0.05; const dusman = n.foes.filter(f => !f.idle && f.floor === n.floor && f.climbT <= 0); const yakin = dusman.sort((p, q) => Math.abs(p.x - n.px) - Math.abs(q.x - n.px))[0]; let dx = 0, dy = 0;
    if (n.hp < n.maxHp * 0.45 && skill > 0 && (n.carry?.sargi_bezi ?? 0) > 0) healRun(cfg, s, n, "sargi_bezi");
    const kutular = n.spots.filter(q => { if (q.done) return false; const [lo, hi] = freeRange(n, q.floor); return q.x >= lo && q.x <= hi; }).sort((p, q) => Math.abs(p.floor - n.floor) * 100 + Math.abs(p.x - n.px) - (Math.abs(q.floor - n.floor) * 100 + Math.abs(q.x - n.px)));
    const hedef = kutular[0]; const hf = hedef ? hedef.floor : 0; const hx = hedef ? hedef.x : EXIT_X;
    if (!n.searchId) { if (n.floor !== hf || n.climbing) { const gap = hf > n.floor ? n.floor : n.floor - 1; const lx = ladderAt(n.w, n.climbing ? Math.floor(n.py) : gap); if (n.climbing) dy = hf > n.py ? -1 : 1; else if (Math.abs(n.px - lx) > 3) dx = lx > n.px ? 1 : -1; else dy = hf > n.floor ? -1 : 1; } else if (Math.abs(hx - n.px) > 4) dx = hx > n.px ? 1 : -1; }
    if (!hedef && atExit(n)) { leave(n); break; }
    if (yakin && !n.climbing) { const d = yakin.x - n.px; const yon = d > 0 ? 1 : -1; n.face = yon;
      if (skill >= 1) { if ((yakin.wind ?? 0) > 0 && Math.abs(d) < 14 && n.dashCd <= 0) dash(n, -yon as 1 | -1); if (Math.abs(d) > 12 && Math.abs(d) < 60) shootArrow(n, { dx: -yon, dy: 0 }); if (Math.abs(d) < 40 && n.spell && n.spell.cd <= 0) castSpell(n, { dx: -yon, dy: 0 }); if (n.hp < n.maxHp * 0.3) dx = -yon; } }
    setInput(n, dx, dy); stepScav(n, 0.05); for (const f of n.fx.splice(0)) ev[f.k] = (ev[f.k] ?? 0) + 1;
  }
  return { sonuc: n.result ?? "zaman", t: Math.round(n.time), hp: Math.round(n.hp), para: n.money, ev };
}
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
