// Harabe botu: harabeyi motorla (ekransız) oynayan basit oyuncu. tools/bot.ts (zorluk tablosu) ve tools/para-akisi.ts (bütün oyunun para akışı) kullanır.
//   beceri 0: yumrukla arar; beceri 1: yay, atılma ve sargı kullanır. gorev: hikâye taşları ve savaş özellikleri o görevin hedef gücüne ayarlanır (curve.ts).
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { GOREVLER, hedefGuc, GUC_OZELLIKLERI, GUC_OLCEK } from "../src/engine/curve";
import { healRun, SCAV_SITES, createScav, stepScav, setInput, ladderAt, EXIT_X, dash, shootArrow, castSpell, leave, atExit, freeRange, harabeSave, type ScavSite } from "../src/engine/scavenge";

export interface HarabeSonuc { sonuc: "exit" | "dead" | "zaman"; t: number; hp: number; para: number; canta: Record<string, number>; ev: Record<string, number> }
export function oyna(siteId: string | ScavSite, seed: number, skill: number, gorev = 0, seviye = 1): HarabeSonuc {
  const s = newGame(cfg, seed); if (gorev) { for (const g of GOREVLER.filter(x => x.no <= gorev && !x.yeni)) s.story.reached.push(g.tas); const ort = 10 + (hedefGuc(gorev) - 1) / GUC_OLCEK; for (const id of GUC_OZELLIKLERI) s.attrs[id] = { level: ort, pending: 0, peak: ort, lastUsedDay: s.day }; } s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; s.inventory.ok = 12; s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.sargi_bezi = 3;
  const site = typeof siteId === "string" ? SCAV_SITES.find(x => x.id === siteId)! : siteId; if (seviye > 1) harabeSave(s, site.id).level = seviye;   // Derin harabe kendi harabesini verir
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
  return { sonuc: n.result ?? "zaman", t: Math.round(n.time), hp: Math.round(n.hp), para: n.money, canta: { ...n.bag }, ev };
}
