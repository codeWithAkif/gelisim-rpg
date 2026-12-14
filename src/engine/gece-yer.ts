// Sonsuz gece: haritanın yerleşimi. Gerçek bir yer: kıvrılan toprak yollar ve yol boyunca insan izleri.
//  · Yıkık taş ev (harabe): duvarları yer yer çökmüş, kapısı yola bakar; içinde barut fıçısı.
//  · Çökmüş baraka: tahta duvarlar, yanında istif odun ve dayalı kazıklar.
//  · Ağıl: kazık çitli hayvan ağılı, çiti yer yer kırık; sökülmüş kazıklar yerde.
//  · Kırık at arabası: yolun üstünde, tekerleği çıkmış; kasasında odun ve tahta.
// Yapılar Gemini kesikleriyle çizilir (kalıp: KALIP); duvar engeli resmin tabanına oturur.
// Duvar ve çit gerçek engeldir: kahraman da düşman da içinden geçemez (kapıdan, gedikten girilir).
// Malzeme (ganimet) yerinde durur; alınan şafakta yeniden olur (köylüler yine bırakır, rüzgâr yine yıkar).
// Saf hesap (DOM yok); görüntü ve motor aynı yerleşimi okur.
import { Rng } from "./rng";

export const YOL_ARA = 230, YOL_EN = 7, YAPI_ARA = 150;
export type YapiTur = "harabe" | "baraka" | "agil" | "araba" | "tas";
export type GanimetTur = "odun" | "kazik" | "fici" | "azik";   // azık taşınmaz: bulunca yenir, can doldurur
export interface Ganimet { id: string; tur: GanimetTur; x: number; y: number }
/** Engel parçası: kalınlığı olan doğru parçası (taş duvar, tahta duvar, kazık çit). */
export interface Duvar { x1: number; y1: number; x2: number; y2: number; kalin: number; cins: "tas" | "tahta" | "cit" }
export interface Yapi { id: string; tur: YapiTur; x: number; y: number; aci: number; en: number; boy: number; R: number; duvarlar: Duvar[]; ganimet: Ganimet[]; seed: number; kalip?: Kalip }
/** Resimli yapının kalıbı (gece_<resim>.webp üstünde piksel): taban dikdörtgeni x0–x1, arka ve ön duvar dibi; s piksel/birim.
 *  Duvar engelleri bu tabana oturur; kapı ön duvarda (kapı hep öne, bakana döner; resim döndürülmez). dolu: içine girilmez. */
export interface Kalip { resim: string; s: number; x0: number; x1: number; yArka: number; yOn: number; kapi?: [number, number]; dolu?: boolean; cins: Duvar["cins"]; ganimet: [GanimetTur, number, number][] }
export const KALIP: Record<"harabe" | "baraka" | "agil", Kalip> = {
  harabe: { resim: "harabe", s: 19, x0: 55, x1: 475, yArka: 118, yOn: 325, kapi: [222, 313], cins: "tas", ganimet: [["fici", 150, 230], ["fici", 385, 215], ["azik", 268, 245]] },
  baraka: { resim: "baraka", s: 24, x0: 42, x1: 380, yArka: 160, yOn: 295, dolu: true, cins: "tahta", ganimet: [["odun", 420, 300], ["kazik", 10, 305], ["azik", 230, 318]] },
  agil: { resim: "agil", s: 15, x0: 67, x1: 460, yArka: 92, yOn: 240, kapi: [207, 307], cins: "cit", ganimet: [["kazik", 150, 170], ["kazik", 410, 262]] },
};
/** Kalıbın pikselini dünyaya çevirir (yapı merkezi cx, cy; taban ortası merkezde). */
export const kalipDunya = (k: Kalip, cx: number, cy: number, ix: number, iy: number): [number, number] => [cx + (ix - (k.x0 + k.x1) / 2) / k.s, cy + (k.yOn - k.yArka) / k.s / 2 + (iy - k.yOn) / k.s];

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
  const dolu = rng.next() < 0.78, tasMi = !dolu && rng.next() < 0.6;   // boş durakta çoğu kez bir yol taşı
  if (dolu || tasMi) {
    const t = n * YAPI_ARA + rng.next() * 60;
    const yol = (s: number) => yon === "y" ? yatayYol(k, s) : dikeyYol(k, s);
    const e = egim(yol, t), L = Math.hypot(1, e);
    // yolun teğeti ve dik yönü (dünya biriminde)
    const [tx, ty] = yon === "y" ? [1 / L, e / L] : [e / L, 1 / L]; const nx = -ty, ny = tx;
    const px = yon === "y" ? t : yol(t), py = yon === "y" ? yol(t) : t;
    const tur: YapiTur = tasMi ? "tas" : rng.pick(["harabe", "harabe", "baraka", "baraka", "agil", "araba", "araba"]);
    const yan = rng.next() < 0.5 ? 1 : -1;
    const kp = tur in KALIP ? KALIP[tur as keyof typeof KALIP] : undefined;
    // resimli yapı döndürülmez: yola dik yönde kendi yarı boyu (dikey yolda yarı eni) kadar ötede, araya bir yol payı
    const yari = kp ? (yon === "y" ? (kp.yOn - kp.yArka) / kp.s / 2 + 6 : (kp.x1 - kp.x0) / kp.s / 2) : 0;
    const uzak = tur === "araba" ? rng.next() * 2 : tur === "tas" ? 6 + rng.next() : yari + 8 + rng.next() * 5;
    const cx = px + nx * uzak * yan, cy = py + ny * uzak * yan;
    // başka yolun dibine ya da kampın üstüne yapı kurulmaz
    const baska = yon === "y" ? Math.abs(cx - dikeyYol(Math.round((cx - 90) / (YOL_ARA * 1.4)), cy)) : Math.abs(cy - yatayYol(Math.round(cy / YOL_ARA), cx));
    if (Math.hypot(cx, cy) > 45 && baska > 34) y = kur(rng, key, tur, cx, cy, Math.atan2(ty, tx), yan);
  }
  if (bellek.size > 4000) bellek.clear();
  bellek.set(key, y); return y;
}
/** Yapıyı kurar: resimli yapılar kalıptan (döndürülmez); araba yolun yönünde yatar; yol taşı yalnız süs. */
function kur(rng: Rng, id: string, tur: YapiTur, cx: number, cy: number, aci: number, yan: number): Yapi {
  if (tur === "harabe" || tur === "baraka" || tur === "agil") return kalipKur(rng, id, tur, cx, cy);
  if (tur === "tas") return { id, tur, x: cx, y: cy, aci: 0, en: 2, boy: 2, R: 3, duvarlar: [], ganimet: [], seed: rng.int(1, 1e6) };
  // araba: kasadan dökülmüş odun ve tahta, yolun iki yanında
  const ux = Math.cos(aci), uy = Math.sin(aci), vx = -uy * yan, vy = ux * yan;
  const W = (a: number, b: number): [number, number] => [cx + ux * a + vx * b, cy + uy * a + vy * b];
  const ganimet: Ganimet[] = [[-3, 3.5], [4, 3.5]].map(([a, b], i) => { const [x, y] = W(a, b); return { id: id + ":" + i, tur: "odun" as const, x, y }; });
  return { id, tur, x: cx, y: cy, aci: Math.atan2(vy, vx) - Math.PI / 2, en: 10, boy: 5, R: Math.hypot(10, 5) / 2 + 3, duvarlar: [], ganimet, seed: rng.int(1, 1e6) };
}
/** Resimli yapı: duvarlar kalıbın tabanına oturur (3,2 birimlik parçalar), kapı ön duvarda; ganimet kalıbın yerinde. */
function kalipKur(rng: Rng, id: string, tur: keyof typeof KALIP, cx: number, cy: number): Yapi {
  const k = KALIP[tur], P = (ix: number, iy: number) => kalipDunya(k, cx, cy, ix, iy);
  const kalin = k.cins === "tas" ? 1.8 : k.cins === "tahta" ? 1.1 : 0.9, duvarlar: Duvar[] = [];
  const kenar = (ax: number, ay: number, bx: number, by: number, kapi?: [number, number]) => {
    const [x1, y1] = P(ax, ay), [x2, y2] = P(bx, by), L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / 3.2));
    for (let i = 0; i < n; i++) { const s0 = i / n, s1 = (i + 1) / n, mx = ax + (bx - ax) * (s0 + s1) / 2;
      if (kapi && mx > kapi[0] && mx < kapi[1]) continue;
      duvarlar.push({ x1: x1 + (x2 - x1) * s0, y1: y1 + (y2 - y1) * s0, x2: x1 + (x2 - x1) * s1, y2: y1 + (y2 - y1) * s1, kalin, cins: k.cins }); } };
  kenar(k.x0, k.yOn, k.x1, k.yOn, k.dolu ? undefined : k.kapi); kenar(k.x1, k.yOn, k.x1, k.yArka); kenar(k.x1, k.yArka, k.x0, k.yArka); kenar(k.x0, k.yArka, k.x0, k.yOn);
  if (k.dolu) for (let iy = k.yArka + 1.5 * k.s; iy < k.yOn - 0.5 * k.s; iy += 1.5 * k.s) kenar(k.x0, iy, k.x1, iy);   // içi dolu: aradan da geçilmez
  const en = (k.x1 - k.x0) / k.s, boy = (k.yOn - k.yArka) / k.s;
  return { id, tur, x: cx, y: cy, aci: 0, en, boy, R: Math.hypot(en, boy) / 2 + 4, duvarlar, ganimet: k.ganimet.map(([t, ix, iy], i) => { const [x, y] = P(ix, iy); return { id: id + ":" + i, tur: t, x, y }; }), seed: rng.int(1, 1e6), kalip: k };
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
