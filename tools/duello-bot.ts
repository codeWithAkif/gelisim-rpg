// Rün düellosu dengesi: ekransız bot, çizim kalitesine göre koşu başına kaç gölge yendiğini basar.
// Bot kuralları burada (testler de kullanır); tablo için: npx vite-node tools/duello-denge.ts -- --q 0.8 --kosu 200
import { kosuBaslat, duelloBaslat, kartOyna, turBitir, niyet, yener, duelloSonu, odulSecenek, odulAl, type DKosu, type Duello } from "../src/engine/duello";
import { Rng } from "../src/engine/rng";

/** Bot: gölge vuracaksa önce en iyi kalkanı (karşı madde > aynı > en güçlü), sonra kalan kutla en çok vuran kartları oynar. */
export function botTur(k: DKosu, d: Duello, q: number, qr: () => number) {
  const n = niyet(d);
  if (n.tur === "vur" && d.kut > 0) { const k2 = d.el.filter(c => c.tur === "koru").sort((a, b) => (yener(b.unsur, n.unsur) ? 100 : 0) + b.guc - (yener(a.unsur, n.unsur) ? 100 : 0) - a.guc - (yener(n.unsur, b.unsur) ? 50 : 0) + (yener(n.unsur, a.unsur) ? 50 : 0))[0];
    if (k2 && !yener(n.unsur, k2.unsur)) kartOyna(k, d, k2.id, q * qr()); }
  while (d.kut > 0 && !d.sonuc) { const v = d.el.filter(c => c.tur === "vur").sort((a, b) => (d.kalkan && yener(b.unsur, d.kalkan.unsur) ? 50 : 0) - (d.kalkan && yener(a.unsur, d.kalkan.unsur) ? 50 : 0) + (d.kalkan && yener(a.unsur ?? "ates", "ates") ? 0 : 0) + b.guc - a.guc)[0];
    const c = v ?? d.el[0]; if (!c) break; if (d.kalkan && v && yener(d.kalkan.unsur, v.unsur) && d.el.some(x => x.tur === "koru")) { kartOyna(k, d, d.el.find(x => x.tur === "koru")!.id, q * qr()); continue; }
    kartOyna(k, d, c.id, q * qr()); }
}
export function botKosu(seed: number, q: number, bilinen = ["el_ates", "el_su"]): number {
  const rng = new Rng(seed); const k = kosuBaslat(bilinen); const qr = () => 0.85 + rng.next() * 0.3;
  while (!k.bitti) { const d = duelloBaslat(k, rng);
    for (let t = 0; t < 60 && !d.sonuc; t++) { botTur(k, d, q, qr); if (!d.sonuc) turBitir(k, d, rng); }
    if (!d.sonuc) d.sonuc = "yenildi";
    duelloSonu(k, d); if (!k.bitti) { const o = odulSecenek(k, d.golge, rng); odulAl(k, k.can < 22 ? o[1] : o[0]); } }
  return k.sira;
}
