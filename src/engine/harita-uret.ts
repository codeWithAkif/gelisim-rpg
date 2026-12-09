// Altıgen savaş haritaları her sefer aynı olmasın.
// - Yol pususu ve av: bölgeye göre (yayla, koru, ardıç bayırı, karlı yamaç) her sefer yeni harita üretilir.
//   Her haritada ağaç, su ve kaya bulunur (çevre büyüsünün kaynakları); kapalı, ulaşılamayan köşe çıkmaz.
// - Elle çizilmiş görev haritaları: her sefer biraz değişir (ot/çayır yerleri, bir iki ağaç ya da kaya,
//   yön adı geçmeyen haritalarda aynalama). Başlangıç yerleri ve hikâyedeki büyük şekiller kalır.
// Harita kimliği tohumu taşır ("uret:koru:123", "in~123"): aynı kimlik hep aynı haritayı verir.
import { _t } from "../i18n";
import { Rng } from "./rng";
import { MAPS, MAP_CHARS, TERRAIN, type BattleMap, type MapStart, type Terrain } from "../content/world";

export type Biyom = "yayla" | "koru" | "ardic" | "kar";
type XY = [number, number];

const CHAR: Record<Terrain, string> = { cayir: ".", uzun_ot: ",", camur: "~", kaya: "^", tepe: "T", su: "=", agac: "*", kar: "k" };

/** Biyomun tarifi: zemin karışımı ve kaç küme neyden. [en az, en çok] küme, küme başına [en az, en çok] altıgen. */
interface Tarif { ad: string; ot: number; kar?: number; agac: [number, number, number, number]; kaya: [number, number, number, number]; tepe: [number, number]; camur: [number, number]; dere: number }
const TARIF: Record<Biyom, Tarif> = {
  yayla: { ad: _t("Yayla yamacı"), ot: 40, agac: [1, 2, 1, 3], kaya: [1, 2, 1, 3], tepe: [1, 3], camur: [0, 3], dere: 60 },
  koru: { ad: _t("Koru içi"), ot: 55, agac: [4, 6, 2, 4], kaya: [1, 1, 1, 2], tepe: [0, 2], camur: [1, 3], dere: 35 },
  ardic: { ad: _t("Ardıç bayırı"), ot: 30, agac: [2, 3, 1, 3], kaya: [2, 4, 1, 3], tepe: [2, 4], camur: [0, 1], dere: 40 },
  kar: { ad: _t("Karlı yamaç"), ot: 10, kar: 55, agac: [1, 2, 1, 3], kaya: [2, 3, 1, 3], tepe: [0, 2], camur: [0, 0], dere: 30 },
};

/** Bölgenin yabanı hangi biyom: Taşpınar yaylası, Karaçam korusu, Ardıç bayırı, Ayazkale karı. */
export function bolgeBiyom(region: string): Biyom {
  return region === "ayazkale" ? "kar" : region === "karacam" ? "koru" : region === "ardic" ? "ardic" : "yayla";
}

const inside = (w: number, h: number, x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h;
function komsu(w: number, h: number, x: number, y: number): XY[] {
  const d = y & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]];
  return d.map(([dx, dy]) => [x + dx, y + dy] as XY).filter(([a, b]) => inside(w, h, a, b));
}
function uzak(x1: number, y1: number, x2: number, y2: number) {
  const c = (x: number, y: number) => { const q = x - (y - (y & 1)) / 2; return [q, y, -q - y]; };
  const [a, b, e] = c(x1, y1), [p, q, r] = c(x2, y2);
  return Math.max(Math.abs(a - p), Math.abs(b - q), Math.abs(e - r));
}

/** Tüm açık altıgenler birbirine ulaşıyor mu (su geçit vermez). */
export function bagli(t: Terrain[][]): boolean {
  const h = t.length, w = t[0].length; const acik: XY[] = [];
  t.forEach((row, y) => row.forEach((c, x) => { if (!TERRAIN[c].blocks) acik.push([x, y]); }));
  if (!acik.length) return false;
  const gor = new Set([acik[0].join()]); const yigin = [acik[0]];
  while (yigin.length) { const [x, y] = yigin.pop()!; for (const [a, b] of komsu(w, h, x, y)) { const k = a + "," + b; if (!gor.has(k) && !TERRAIN[t[b][a]].blocks) { gor.add(k); yigin.push([a, b]); } } }
  return gor.size === acik.length;
}

function kume(t: Terrain[][], rng: Rng, tur: Terrain, n: number, yasak: Set<string>, merkez?: XY) {
  const h = t.length, w = t[0].length;
  let at: XY = merkez ?? [rng.int(0, w - 1), rng.int(0, h - 1)];
  const parca: XY[] = [];
  for (let i = 0; i < n * 4 && parca.length < n; i++) {
    if (!yasak.has(at.join()) && t[at[1]][at[0]] !== "su") { t[at[1]][at[0]] = tur; parca.push(at); }
    const ks = komsu(w, h, ...(parca.length ? rng.pick(parca) : at)); at = rng.pick(ks);
  }
}

function tek(rng: Rng, tarif: Tarif): Terrain {
  if (tarif.kar && rng.chance(tarif.kar)) return "kar";
  return rng.chance(tarif.ot) ? "uzun_ot" : "cayir";
}

function haritaKur(biyom: Biyom, rng: Rng): Terrain[][] {
  const tarif = TARIF[biyom]; const w = 7, h = rng.int(8, 10);
  const t: Terrain[][] = Array.from({ length: h }, () => Array.from({ length: w }, () => tek(rng, tarif)));
  // başlangıç bölgesi (alt orta) ve in bölgesi (üst sıra) açık kalır
  const yasak = new Set<string>(); for (let x = 2; x <= 4; x++) { yasak.add(x + "," + (h - 1)); yasak.add(x + "," + (h - 2)); }
  // su: kenarda bir dere ya da içeride küçük bir göl
  if (rng.chance(tarif.dere)) {
    let x = rng.chance(50) ? 0 : w - 1; const y0 = rng.int(0, Math.floor(h / 2)), boy = rng.int(3, 6);
    for (let y = y0; y < Math.min(h, y0 + boy); y++) { t[y][x] = "su"; if (rng.chance(25)) x = x === 0 ? 1 : x === w - 1 ? w - 2 : x === 1 ? 0 : w - 1; }
  } else {
    const g: XY = [rng.int(1, w - 2), rng.int(2, h - 4)];
    kume(t, rng, "su", rng.int(2, 3), yasak, g);
  }
  // çamur suyun dibinde
  const sular: XY[] = []; t.forEach((r, y) => r.forEach((c, x) => { if (c === "su") sular.push([x, y]); }));
  for (let i = rng.int(tarif.camur[0], tarif.camur[1]); i > 0 && sular.length; i--) {
    const [x, y] = rng.pick(komsu(w, h, ...rng.pick(sular))); if (t[y][x] !== "su" && !yasak.has(x + "," + y)) t[y][x] = "camur";
  }
  const [a1, a2, an1, an2] = tarif.agac, [k1, k2, kn1, kn2] = tarif.kaya;
  for (let i = rng.int(a1, a2); i > 0; i--) kume(t, rng, "agac", rng.int(an1, an2), yasak);
  for (let i = rng.int(k1, k2); i > 0; i--) kume(t, rng, "kaya", rng.int(kn1, kn2), yasak);
  for (let i = rng.int(tarif.tepe[0], tarif.tepe[1]); i > 0; i--) kume(t, rng, "tepe", rng.int(1, 3), yasak);
  return t;
}

const var_ = (t: Terrain[][], tur: Terrain) => t.some(r => r.includes(tur));

function baslangiclar(t: Terrain[][], rng: Rng): MapStart[] {
  const h = t.length, w = t[0].length;
  const ana: XY = [3, h - 1];
  const out: MapStart[] = [{ name: _t("Güney ucu"), at: ana, note: _t("Açık arazi; her yönden gelinebilir.") }];
  const yanında = (x: number, y: number, tur: Terrain) => komsu(w, h, x, y).some(([a, b]) => t[b][a] === tur);
  const aday: { at: XY; name: string; note: string; puan: number }[] = [];
  for (let y = h - 4; y < h; y++) for (let x = 0; x < w; x++) {
    const c = t[y][x]; if (TERRAIN[c].blocks || uzak(x, y, ana[0], ana[1]) < 2) continue;
    const at: XY = [x, y]; const r = rng.next();
    if (c === "tepe") aday.push({ at, name: _t("Tümseğin üstü"), note: _t("Yüksek zemin; yukarıdan görürsün ama yürümesi yavaş."), puan: 3 + r });
    else if (yanında(x, y, "su")) aday.push({ at, name: _t("Su kenarı"), note: _t("Bir yanın su; oradan gelemezler."), puan: 2.5 + r });
    else if (c === "agac" || yanında(x, y, "agac")) aday.push({ at, name: _t("Ağaçların dibi"), note: _t("Ağaçlar seni saklar; sırtını gövdeye verirsin."), puan: 2 + r });
    else if (yanında(x, y, "kaya")) aday.push({ at, name: _t("Kaya dibi"), note: _t("Kayaya yaslanırsın; arkan korunur."), puan: 2 + r });
  }
  aday.sort((a, b) => b.puan - a.puan);
  for (const a of aday) {
    if (out.length >= 3) break;
    if (out.some(o => o.name === a.name || uzak(o.at[0], o.at[1], a.at[0], a.at[1]) < 2)) continue;
    out.push({ name: a.name, at: a.at, note: a.note });
  }
  return out;
}

/** Biyoma göre yeni bir savaş haritası. Ağaç, su ve kaya hep vardır; her açık altıgene yürünebilir. */
export function uretHarita(biyom: Biyom, seed: number): BattleMap {
  const rng = new Rng(seed ^ 0x2c1b3c6d);
  let t: Terrain[][] | null = null;
  for (let i = 0; i < 40 && !t; i++) {
    const aday = haritaKur(biyom, rng);
    if (bagli(aday) && var_(aday, "agac") && var_(aday, "su") && var_(aday, "kaya")) t = aday;
  }
  if (!t) return { ...MAPS.patika, name: TARIF[biyom].ad };
  const h = t.length, w = t[0].length;
  t[h - 1][3] = t[h - 1][3] === "kar" ? "kar" : "cayir";   // ana giriş açık zemin
  const ins: XY[] = []; for (let y = 0; y < 2; y++) for (let x = 1; x < w - 1; x++) if (!TERRAIN[t[y][x]].blocks) ins.push([x, y]);
  const enemies: XY[] = []; while (ins.length && enemies.length < 2) enemies.push(ins.splice(rng.int(0, ins.length - 1), 1)[0]);
  return { name: TARIF[biyom].ad, rows: t.map(r => r.map(c => CHAR[c]).join("")), starts: baslangiclar(t, rng), enemies, flock: [3, h - 1] };
}

/** Yön adı geçen haritalar ("Doğu tepesi", "solun dere") aynalanmaz; yoksa adlar yanlış olur. */
const AYNA_YOK = new Set(["mera", "kervan_yolu"]);
/** Elle çizilmiş haritanın bu seferlik hâli: otlar oynar, bir iki ağaç ya da kaya belirir, uygunsa aynalanır. */
export function varyant(id: string, seed: number): BattleMap {
  const m = MAPS[id]; const rng = new Rng(seed ^ 0x6a09e667);
  const w = m.rows[0].length, h = m.rows.length;
  const ayna = !AYNA_YOK.has(id) && rng.chance(50);
  const X = (x: number) => ayna ? w - 1 - x : x;
  const t: Terrain[][] = m.rows.map(r => [...r].map(c => MAP_CHARS[c] ?? "cayir"));
  const k: Terrain[][] = t.map(r => r.map((_, x) => r[X(x)]));
  const starts = m.starts.map(s => ({ ...s, at: [X(s.at[0]), s.at[1]] as XY }));
  const korunan = (x: number, y: number) => starts.some(s => uzak(s.at[0], s.at[1], x, y) <= 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (korunan(x, y) || !rng.chance(15)) continue;
    if (k[y][x] === "cayir") k[y][x] = "uzun_ot"; else if (k[y][x] === "uzun_ot") k[y][x] = "cayir";
  }
  const acik: XY[] = []; k.forEach((r, y) => r.forEach((c, x) => { if ((c === "cayir" || c === "uzun_ot") && !korunan(x, y)) acik.push([x, y]); }));
  for (let i = rng.int(0, 2); i > 0 && acik.length; i--) { const [x, y] = acik.splice(rng.int(0, acik.length - 1), 1)[0]; k[y][x] = rng.chance(50) ? "agac" : "kaya"; }
  return { ...m, rows: k.map(r => r.map(c => CHAR[c]).join("")), starts, enemies: m.enemies.map(([x, y]) => [X(x), y] as XY), flock: [X(m.flock[0]), m.flock[1]] };
}

/** "uret:<biyom>" ya da elle çizilmiş haritanın kimliği → bu seferlik kimlik (tohum içinde). */
export function seferlik(mapId: string, seed: number): string {
  const n = (seed >>> 0) % 1000003;
  if (mapId.startsWith("uret:")) return mapId.split(":").slice(0, 2).join(":") + ":" + n;
  return MAPS[mapId] && !mapId.includes("~") ? mapId + "~" + n : mapId;
}

const onbellek = new Map<string, BattleMap>();
/** Savaş haritası kimlikten: elle çizilmiş, onun bu seferlik hâli ("in~42") ya da üretilmiş ("uret:koru:42"). */
export function haritaOf(id: string): BattleMap {
  if (MAPS[id]) return MAPS[id];
  let m = onbellek.get(id);
  if (!m) {
    if (id.startsWith("uret:")) { const [, b, s] = id.split(":"); m = uretHarita((b in TARIF ? b : "yayla") as Biyom, Number(s) || 0); }
    else { const [base, s] = id.split("~"); m = MAPS[base] ? varyant(base, Number(s) || 0) : MAPS.patika; }
    onbellek.set(id, m);
  }
  return m;
}
