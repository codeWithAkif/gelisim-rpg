// Sonsuz gece çevresi: harita sonsuz; ağaç, çalı, kaya, gölet 40 birimlik karelere tohumla serpilir (aynı kare hep aynı).
// Yollar ve yapılar (harabe, baraka, ağıl, araba) gece-yer.ts'te; ağaç onların üstüne düşmez.
// Görüntü de motor da buradan okur: büyü bu nesnelere bağlanır (engine/bag.ts kuralı, bkz. gece.ts geceBag).
// Bağ elle kurulmaz, yerleşimle kurulur (akış durmasın):
//  · Bir kaynağa çok yakınken (BAG_YAKIN) büyü atarsan güç ondan gelir: birinci bağ.
//  · Atış yönünün tam tersinde, o kaynağın arkasında (BAG_ZINCIR içinde) ikinci bir kaynak varsa,
//    yani gölet · ağaç · sen · hedef aşağı yukarı bir doğruysa, ikinci bağ kendiliğinden kurulur ve bedeli uçtaki öder.
import { Rng } from "./rng";
import type { Cins } from "./bag";
import { yapiUstunde, yolUzak, YOL_EN } from "./gece-yer";

export const PARSEL = 40;
export interface CevreNesne { id: string; cins: string; x: number; y: number }
/** Bağlanabilen nesnelerin bağ cinsi (çalı ot sayılır). Lekeler bağlanmaz. */
export const BAG_CINS: Record<string, Cins> = { agac: "agac", cali: "ot", ot: "ot", kaya: "kaya", su: "su", barut: "barut" };
/** Birinci bağ için kaynağa yakınlık; ikinci kaynağın birinciye uzaklığı (en az, en çok); hizanın kosinüsü (≈25°). */
export const BAG_YAKIN = 9, BAG_ZINCIR_EN_AZ = 5, BAG_ZINCIR = 34, BAG_HIZA = 0.9;

const bellek = new Map<string, CevreNesne[]>();
/** (i, j) karesindeki nesneler; yerdeki lekeler (çimen, toprak, yaprak) başta. Kamp ateşinin dibi boş kalır. */
export function parsel(seed: number, i: number, j: number): CevreNesne[] {
  const key = seed + ":" + i + "," + j; let p = bellek.get(key); if (p) return p;
  const rng = new Rng(seed ^ (i * 73856093) ^ (j * 19349663));
  p = Array.from({ length: rng.int(1, 4) }, (_, n) => ({ id: i + "," + j + "," + n, cins: rng.pick(["agac", "agac", "ot", "cali", "kaya", "su"]), x: i * PARSEL + rng.next() * PARSEL, y: j * PARSEL + rng.next() * PARSEL }))
    .filter(o => Math.hypot(o.x, o.y) > 14 && !yapiUstunde(seed, o.x, o.y));   // yolun ve yapının üstüne ağaç bitmez
  if (rng.next() < 0.55) { const l = { id: i + "," + j + ",l", cins: rng.pick(["leke_cimen", "leke_cimen", "leke_toprak", "leke_yaprak"]), x: i * PARSEL + rng.next() * PARSEL, y: j * PARSEL + rng.next() * PARSEL };
    if (yolUzak(l.x, l.y) > YOL_EN * 1.6) p.unshift(l); }   // yolun üstüne çimen öbeği düşmez
  if (bellek.size > 3000) bellek.clear();
  bellek.set(key, p); return p;
}
/** (x, y) çevresinde R içindeki bağlanabilir nesneler, yakından uzağa. */
export function yakinKaynaklar(seed: number, x: number, y: number, R: number): CevreNesne[] {
  const out: CevreNesne[] = [];
  for (let i = Math.floor((x - R) / PARSEL); i <= Math.floor((x + R) / PARSEL); i++) for (let j = Math.floor((y - R) / PARSEL); j <= Math.floor((y + R) / PARSEL); j++)
    for (const o of parsel(seed, i, j)) if (BAG_CINS[o.cins] && Math.hypot(o.x - x, o.y - y) <= R) out.push(o);
  return out.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
}
/** Hangi nesnelerden çekilir: [birinci, ikinci?]. sinir: açık bağ sayısı; kullanilmaz: tükenmiş/kurumuş nesneler; ek: haritaya konan fıçılar.
 *  Atış (x,y)'den (tx,ty)'ye; ikinci kaynak birincinin arkasında, atışın tersi yönde olmalı. */
export function bagKaynaklari(seed: number, x: number, y: number, tx: number, ty: number, sinir: number, kullanilmaz: (id: string) => boolean, ek: CevreNesne[] = []): CevreNesne[] {
  if (sinir <= 0) return [];
  const R = BAG_YAKIN + BAG_ZINCIR, uz = (o: CevreNesne) => Math.hypot(o.x - x, o.y - y);
  const yakin = [...yakinKaynaklar(seed, x, y, R), ...ek.filter(o => uz(o) <= R)].filter(o => !kullanilmaz(o.id)).sort((a, b) => uz(a) - uz(b));
  const ilk = yakin.find(o => Math.hypot(o.x - x, o.y - y) <= BAG_YAKIN); if (!ilk) return [];
  if (sinir < 2) return [ilk];
  const L = Math.hypot(tx - x, ty - y) || 1, ux = -(tx - x) / L, uy = -(ty - y) / L;
  const ikinci = yakin.filter(o => o !== ilk).map(o => { const vx = o.x - ilk.x, vy = o.y - ilk.y, m = Math.hypot(vx, vy); return { o, m, c: (vx * ux + vy * uy) / (m || 1) }; })
    .filter(q => q.m >= BAG_ZINCIR_EN_AZ && q.m <= BAG_ZINCIR && q.c >= BAG_HIZA).sort((a, b) => a.m - b.m)[0]?.o;
  return ikinci ? [ilk, ikinci] : [ilk];
}
