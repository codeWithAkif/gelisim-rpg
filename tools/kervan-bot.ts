// Kervan kaçışı botu (denge ölçümü): her `tepki` saniyede bir bakar; önündeki en yakın engeli olmayan şeride geçer,
// nişanlanan şeritten kaçar, kovalayan yaklaşınca büyü atar. Çizim kalitesi q (0-1), `hata` olasılıkla yanlış şeride geçer.
import { type Kacis, kacisBaslat, kacisAdim, seritDegis, kacisBuyu, ENGEL, SERIT } from "../src/engine/kervan-kacis";
import { Rng } from "../src/engine/rng";

export interface BotAyar { q: number; tepki: number; hata: number; gorus: number }
const engelUzak = (k: Kacis, s: number, gorus: number) => {
  let d = Infinity; for (const e of k.engeller) if (!e.alindi && e.serit === s && ENGEL.includes(e.tur) && e.x > k.x + 1 && e.x - k.x < gorus) d = Math.min(d, e.x - k.x);
  return d;
};
export function botKosu(seed: number, a: BotAyar, bilinen = ["el_ates", "el_ayaz", "el_toprak", "el_hava"]): Kacis {
  const rng = new Rng(seed), brng = new Rng(seed * 7 + 1), k = kacisBaslat(bilinen); let bak = 0;
  while (k.faz === "oyun" && k.t < 600) {
    kacisAdim(k, 0.05, rng); k.olay = []; bak -= 0.05; if (bak > 0) continue; bak = a.tepki;
    const tehdit = new Set(k.oklar.map(o => o.serit));
    const puan = (s: number) => Math.min(engelUzak(k, s, a.gorus), a.gorus) - (tehdit.has(s) ? 25 : 0) - Math.abs(s - k.serit) * 2
      + (k.engeller.some(e => !e.alindi && e.serit === s && (e.tur === "sandik" || e.tur === "run") && e.x > k.x && e.x - k.x < 15) ? 4 : 0);
    let en = k.serit; for (let s = 0; s < SERIT; s++) if (puan(s) > puan(en)) en = s;
    if (brng.next() < a.hata) en = Math.max(0, Math.min(SERIT - 1, k.serit + (brng.next() < 0.5 ? -1 : 1)));
    if (en !== k.serit) seritDegis(k, Math.sign(en - k.serit));
    if (k.run > 0 && k.takip < 7) kacisBuyu(k, k.buyular.includes("ayaz") ? "ayaz" : "ates", a.q);
    else if (k.run >= 2 && k.takip < 14) kacisBuyu(k, k.buyular.includes("ates") ? "ates" : k.buyular[0], a.q);
  }
  return k;
}
