// Nöbet botu: kule nöbetini motorla (ekransız) oynar. tools/para-akisi.ts kullanır (tests/nobet.test.ts'deki oyuncuyla aynı kural).
//   "bos": hiç güçlenmez, kartı ilk seçenekten alır; "akilli": kırıntıyla sırayla güçlenir, büyüleri kullanır.
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { GOREVLER, hedefGuc, GUC_OZELLIKLERI, GUC_OLCEK } from "../src/engine/curve";
import { createNobet, stepNobet, buyUpgrade, pickCard, useSpell, nobetSite, type StatId, type Loot } from "../src/engine/nobet";

export interface NobetSonuc { dalga: number; kese: Loot }
export function nobetOyna(place: string, seed: number, bot: "bos" | "akilli", gorev = 0, limit = 900): NobetSonuc {
  const s = newGame(cfg, seed);
  if (gorev) { for (const g of GOREVLER.filter(x => x.no <= gorev && !x.yeni)) s.story.reached.push(g.tas); const ort = 10 + (hedefGuc(gorev) - 1) / GUC_OLCEK; for (const id of GUC_OZELLIKLERI) s.attrs[id] = { level: ort, pending: 0, peak: ort, lastUsedDay: s.day }; }
  for (const q of ["kurt", "kervan", "mutfak", "kul_ana"]) s.quests[q] = { status: "bitti", count: 1 };
  s.location = place; s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1;
  const n = createNobet(cfg, s, nobetSite(place)!, seed);
  const order: StatId[] = ["dmg", "rate", "hp", "regen", "dmg", "range"]; let k = 0;
  for (let t = 0; t < limit / 0.05 && n.phase !== "over"; t++) {
    if (n.phase === "card") pickCard(s, n, n.offer[0]);
    if (bot === "akilli") { while (buyUpgrade(n, order[k % order.length])) k++; for (const id of Object.keys(n.spells)) useSpell(n, id, 40, 40); }
    stepNobet(s, n, 0.05);
  }
  const dalga = Math.max(0, n.wave - (n.waveLeft > 0 || n.foes.length ? 1 : 0));
  return { dalga, kese: n.loot };
}
