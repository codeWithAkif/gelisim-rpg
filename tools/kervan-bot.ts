// Kervan kaçışı botu (denge ölçümü): her `tepki` saniyede bir bakar; önündeki en yakın engeli olmayan şeride geçer,
// nişanlanan şeritten kaçar; yay dolunca en yakın kovalayana ok atar (ıska: hata×3 + (1−q)×0,3; küçük, kımıldayan hedefe dokunmak), iki kovalayan
// yakınsa alev topu, biri dibindeyse ayaz atar (rün hedefin üstüne). Çizim kalitesi q (0-1), `hata` olasılıkla yanlış şeride geçer.
import { type Kacis, kacisBaslat, kacisAdim, seritDegis, kacisBuyu, kacisOkAt, ENGEL, SERIT } from "../src/engine/kervan-kacis";
import { Rng } from "../src/engine/rng";

export interface BotAyar { q: number; tepki: number; hata: number; gorus: number }
const engelUzak = (k: Kacis, s: number, gorus: number) => {
  let d = Infinity; for (const e of k.engeller) if (!e.alindi && e.serit === s && ENGEL.includes(e.tur) && e.x > k.x + 1 && e.x - k.x < gorus) d = Math.min(d, e.x - k.x);
  return d;
};
export function botKosu(seed: number, a: BotAyar, bilinen = ["el_ates", "el_ayaz", "el_toprak", "el_hava"], seviye?: number): Kacis {
  const rng = new Rng(seed), brng = new Rng(seed * 7 + 1), k = kacisBaslat(bilinen, seviye); let bak = 0;
  while (k.faz === "oyun" && k.t < 600) {
    kacisAdim(k, 0.05, rng); k.olay = []; bak -= 0.05; if (bak > 0) continue; bak = a.tepki;
    const tehdit = new Set(k.oklar.map(o => o.serit));
    const puan = (s: number) => Math.min(engelUzak(k, s, a.gorus), a.gorus) - (tehdit.has(s) ? 25 : 0) - Math.abs(s - k.serit) * 2
      + (k.engeller.some(e => !e.alindi && e.serit === s && (e.tur === "sandik" || e.tur === "run") && e.x > k.x && e.x - k.x < 15) ? 4 : 0);
    let en = k.serit; for (let s = 0; s < SERIT; s++) if (puan(s) > puan(en)) en = s;
    if (brng.next() < a.hata) en = Math.max(0, Math.min(SERIT - 1, k.serit + (brng.next() < 0.5 ? -1 : 1)));
    if (en !== k.serit) seritDegis(k, Math.sign(en - k.serit));
    const yakin = [...k.kova].sort((x, y) => x.d - y.d);
    if (yakin.length && k.dolum <= 0 && brng.next() >= a.hata * 3 + (1 - a.q) * 0.3) kacisOkAt(k, yakin[0].id);
    const v = yakin[0];
    if (v && k.run > 0) {
      const komsu = yakin.filter(w => Math.hypot((w.serit - v.serit) * 3, w.d - v.d) < 4).length;
      if (komsu >= 2 && v.d < 14 && k.buyular.includes("ates")) kacisBuyu(k, "ates", a.q, { serit: v.serit, d: v.d });
      else if (v.d < 4) kacisBuyu(k, k.buyular.includes("ayaz") ? "ayaz" : k.buyular[0], a.q, { serit: v.serit, d: v.d });
    }
  }
  return k;
}
