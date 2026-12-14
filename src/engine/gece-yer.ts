// Sonsuz gece: haritanın yerleşimi. Gerçek bir yer: kıvrılan toprak yollar ve yol boyunca insan izleri.
//  · Yıkık taş ev (harabe): duvarları yer yer çökmüş, kapısı yola bakar; içinde barut fıçısı.
//  · Çökmüş baraka: tahta duvarlar, yanında istif odun ve dayalı kazıklar.
//  · Ağıl: kazık çitli hayvan ağılı, çiti yer yer kırık; sökülmüş kazıklar yerde.
//  · Kırık at arabası: yolun üstünde, tekerleği çıkmış; kasasında odun ve tahta.
// Duvar ve çit gerçek engeldir: kahraman da düşman da içinden geçemez (kapıdan, gedikten girilir).
// Malzeme (ganimet) yerinde durur; alınan şafakta yeniden olur (köylüler yine bırakır, rüzgâr yine yıkar).
// Saf hesap (DOM yok); görüntü ve motor aynı yerleşimi okur.
import { Rng } from "./rng";

export const YOL_ARA = 230, YOL_EN = 7, YAPI_ARA = 150;
export type YapiTur = "harabe" | "baraka" | "agil" | "araba";
export type GanimetTur = "odun" | "kazik" | "fici";
export interface Ganimet { id: string; tur: GanimetTur; x: number; y: number }
/** Engel parçası: kalınlığı olan doğru parçası (taş duvar, tahta duvar, kazık çit). */
export interface Duvar { x1: number; y1: number; x2: number; y2: number; kalin: number; cins: "tas" | "tahta" | "cit" }
export interface Yapi { id: string; tur: YapiTur; x: number; y: number; aci: number; en: number; boy: number; R: number; duvarlar: Duvar[]; ganimet: Ganimet[]; seed: number }

/** Yatay yol j'nin x'teki yüksekliği; dikey yol i'nin y'deki yatay yeri. Kamp ateşi (0,0) yatay 0. yolun kıyısında. */
export const yatayYol = (j: number, x: number) => j * YOL_ARA + 16 * Math.sin(x / 95 + j * 1.7) + 8 * Math.sin(x / 37 + j);
export const dikeyYol = (i: number, y: number) => i * YOL_ARA * 1.4 + 90 + 16 * Math.sin(y / 105 + i * 2.3) + 7 * Math.sin(y / 41 + i);
const egim = (f: (t: number) => number, t: number) => (f(t + 0.5) - f(t - 0.5));
/** En yakın yola uzaklık (yaklaşık; eğim düzeltmeli). */
export function yolUzak(x: number, y: number): number {
  const j = Math.round(y / YOL_ARA), i = Math.round((x - 90) / (YOL_ARA * 1.4)); let m = Infinity;
  for (const jj of [j - 1, j, j + 1]) { const e = egim(t => yatayYol(jj, t), x); m = Math.min(m, Math.abs(y - yatayYol(jj, x)) / Math.hypot(1, e)); }
  for (const ii of [i - 1, i, i + 1]) { const e = egim(t => dikeyYol(ii, t), y); m = Math.min(m, Math.abs(x - dikeyYol(ii, y)) / Math.hypot(1, e)); }
  return m;
}

const bellek = new Map<string, Yapi | null>();
/** Yolun n. durağındaki yapı (yoksa null). yon: "y" yatay yol j, "d" dikey yol i. */
function yapiAl(seed: number, yon: "y" | "d", k: number, n: number): Yapi | null {
  const key = seed + yon + k + ":" + n; if (bellek.has(key)) return bellek.get(key)!;
  const rng = new Rng(seed ^ (k * 2654435761) ^ (n * 40503) ^ (yon === "y" ? 0x5bd1e995 : 0x1b873593));
  let y: Yapi | null = null;
  if (rng.next() < 0.78) {
    const t = n * YAPI_ARA + rng.next() * 60;
    const yol = (s: number) => yon === "y" ? yatayYol(k, s) : dikeyYol(k, s);
    const e = egim(yol, t), L = Math.hypot(1, e);
    // yolun teğeti ve dik yönü (dünya biriminde)
    const [tx, ty] = yon === "y" ? [1 / L, e / L] : [e / L, 1 / L]; const nx = -ty, ny = tx;
    const px = yon === "y" ? t : yol(t), py = yon === "y" ? yol(t) : t;
    const tur: YapiTur = rng.pick(["harabe", "harabe", "baraka", "baraka", "agil", "araba", "araba"]);
    const yan = rng.next() < 0.5 ? 1 : -1;
    const uzak = tur === "araba" ? rng.next() * 2 : tur === "agil" ? 24 + rng.next() * 6 : 19 + rng.next() * 6;
    const cx = px + nx * uzak * yan, cy = py + ny * uzak * yan;
    // başka yolun dibine ya da kampın üstüne yapı kurulmaz
    const baska = yon === "y" ? Math.abs(cx - dikeyYol(Math.round((cx - 90) / (YOL_ARA * 1.4)), cy)) : Math.abs(cy - yatayYol(Math.round(cy / YOL_ARA), cx));
    if (Math.hypot(cx, cy) > 45 && baska > 34) y = kur(rng, key, tur, cx, cy, Math.atan2(ty, tx), yan);
  }
  if (bellek.size > 4000) bellek.clear();
  bellek.set(key, y); return y;
}
/** Yapıyı yerel çerçevede kurar: u yol boyu, v yoldan dışarı. Kapı yola bakan kenarın ortasında. */
function kur(rng: Rng, id: string, tur: YapiTur, cx: number, cy: number, aci: number, yan: number): Yapi {
  const ux = Math.cos(aci), uy = Math.sin(aci), vx = -uy * yan, vy = ux * yan;   // v: yoldan uzağa
  const W = (a: number, b: number): [number, number] => [cx + ux * a + vx * b, cy + uy * a + vy * b];
  const en = tur === "harabe" ? 20 + rng.int(0, 6) : tur === "baraka" ? 13 + rng.int(0, 3) : tur === "agil" ? 26 + rng.int(0, 6) : 10;
  const boy = tur === "harabe" ? 15 + rng.int(0, 4) : tur === "baraka" ? 10 + rng.int(0, 2) : tur === "agil" ? 18 + rng.int(0, 4) : 5;
  const duvarlar: Duvar[] = [], ganimet: Ganimet[] = [];
  if (tur !== "araba") {
    const cins: Duvar["cins"] = tur === "harabe" ? "tas" : tur === "baraka" ? "tahta" : "cit";
    const kalin = cins === "tas" ? 1.8 : cins === "tahta" ? 1.1 : 0.9;
    const yikik = tur === "harabe" ? 0.28 : tur === "agil" ? 0.14 : 0.08;
    const kapi = tur === "agil" ? 7 : 4.5;
    // dört kenar: yola bakan (b = -boy/2) kenarın ortasında kapı
    const kenar = (a1: number, b1: number, a2: number, b2: number, kapili: boolean) => {
      const L = Math.hypot(a2 - a1, b2 - b1), n = Math.max(1, Math.round(L / 3.2));
      for (let i = 0; i < n; i++) { const s = i / n, e = (i + 1) / n, ma = a1 + (a2 - a1) * (s + e) / 2, mb = b1 + (b2 - b1) * (s + e) / 2;
        if (kapili && Math.hypot(ma - (a1 + a2) / 2, mb - (b1 + b2) / 2) < kapi / 2) continue;   // kapı
        if (i > 0 && i < n - 1 && rng.next() < yikik) continue;                                  // gedik (köşeler ayakta kalır)
        const [x1, y1] = W(a1 + (a2 - a1) * s, b1 + (b2 - b1) * s), [x2, y2] = W(a1 + (a2 - a1) * e, b1 + (b2 - b1) * e);
        duvarlar.push({ x1, y1, x2, y2, kalin, cins }); } };
    kenar(-en / 2, -boy / 2, en / 2, -boy / 2, true); kenar(en / 2, -boy / 2, en / 2, boy / 2, false);
    kenar(en / 2, boy / 2, -en / 2, boy / 2, false); kenar(-en / 2, boy / 2, -en / 2, -boy / 2, false);
  }
  const g = (tur2: GanimetTur, a: number, b: number) => { const [x, y] = W(a, b); ganimet.push({ id: id + ":" + ganimet.length, tur: tur2, x, y }); };
  if (tur === "harabe") { g("fici", -en / 4, boy / 6); if (rng.next() < 0.6) g("fici", en / 4, boy / 5); }
  else if (tur === "baraka") { g("odun", en / 2 + 4, 0); g("kazik", -en / 2 - 3.5, boy / 4); }
  else if (tur === "agil") { g("kazik", -en / 4, 0); g("kazik", en / 4, boy / 5); }
  else { g("odun", -3, 3.5); g("odun", 4, 3.5); }   // araba: kasadan dökülmüş odun ve tahta
  return { id, tur, x: cx, y: cy, aci: Math.atan2(vy, vx) - Math.PI / 2, en, boy, R: Math.hypot(en, boy) / 2 + 3, duvarlar, ganimet, seed: rng.int(1, 1e6) };
}
/** (x, y) çevresinde R içindeki yapılar. */
export function yapilar(seed: number, x: number, y: number, R: number): Yapi[] {
  const out: Yapi[] = [];
  for (let j = Math.floor((y - R - 40) / YOL_ARA); j <= Math.ceil((y + R + 40) / YOL_ARA); j++)
    for (let n = Math.floor((x - R - 80) / YAPI_ARA); n <= Math.floor((x + R + 40) / YAPI_ARA); n++) { const a = yapiAl(seed, "y", j, n); if (a && Math.hypot(a.x - x, a.y - y) <= R + a.R) out.push(a); }
  for (let i = Math.floor((x - 90 - R - 40) / (YOL_ARA * 1.4)); i <= Math.ceil((x - 90 + R + 40) / (YOL_ARA * 1.4)); i++)
    for (let n = Math.floor((y - R - 80) / YAPI_ARA); n <= Math.floor((y + R + 40) / YAPI_ARA); n++) { const a = yapiAl(seed, "d", i, n); if (a && Math.hypot(a.x - x, a.y - y) <= R + a.R) out.push(a); }
  return out;
}
/** Nokta bir yapının (ya da yolun) üstünde mi: ağaç, kaya, gölet oraya serpilmez. */
export const yapiUstunde = (seed: number, x: number, y: number) => yolUzak(x, y) < YOL_EN * 0.8 || yapilar(seed, x, y, 0).some(a => Math.hypot(a.x - x, a.y - y) < a.R);

export const duvarUzak = (px: number, py: number, d: Duvar) => {
  const vx = d.x2 - d.x1, vy = d.y2 - d.y1, u = Math.max(0, Math.min(1, ((px - d.x1) * vx + (py - d.y1) * vy) / (vx * vx + vy * vy || 1)));
  return { m: Math.hypot(px - (d.x1 + vx * u), py - (d.y1 + vy * u)), qx: d.x1 + vx * u, qy: d.y1 + vy * u };
};
/** Duvardan it: yarıçapı r olan şey duvarın içine girmişse en yakın kenara itilir. Değdi mi döner. */
export function duvardanIt(o: { x: number; y: number }, r: number, duvarlar: Duvar[]): boolean {
  let degdi = false;
  for (const d of duvarlar) { const { m, qx, qy } = duvarUzak(o.x, o.y, d), en = r + d.kalin / 2; if (m >= en) continue;
    const nx = m > 1e-4 ? (o.x - qx) / m : -(d.y2 - d.y1), ny = m > 1e-4 ? (o.y - qy) / m : d.x2 - d.x1, L = Math.hypot(nx, ny) || 1;
    o.x = qx + nx / L * en; o.y = qy + ny / L * en; degdi = true; }
  return degdi;
}
