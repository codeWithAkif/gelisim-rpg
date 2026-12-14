// Sonsuz gece: gündüz hazırlığı. Malzeme yerinde durur (gece-yer.ts): harabede barut fıçısı, barakada ve kırık arabada odun,
// ağılda ve barakada kazık. Alınan şafakta yeniden olur. Şafakta ayrıca uzakta bir kurt yatağı belirir.
// Yanından geçince toplarsın (taşıma), sonra:
//  · Ocak kur (3 odun): gece yanar, ışık verir; kurt ateşin halkasına giremez (önder ve haydut girer, haydut ateşi tekmeleyip söndürür).
//    Yakıt yalnız gece yanar; yanından geçerken elindeki odunu kendiliğinden atarsın.
//  · Kazık çak: duvar gibi haritaya çizilir (barikatla aynı wallParcalari ve kazık çizimi); kurt geçemez, kazığı kemirir, kazık can alır.
//  · Barut fıçısı koy: ateş, şimşek, ok ya da patlama değince patlar (harabedeki fıçıyla aynı kural, engine/roomobj.ts reaction).
//    Çevre bağına da girer: dibinde buz atarsan ısı fıçıya akar, patlar.
//  · Kurt yatağı: gündüz bulup yakarsan o gece sürü seyrek gelir.
// Saf simülasyon (DOM yok).
import { _t } from "../i18n";
import { Rng } from "./rng";
import { reaction, type Cause } from "./roomobj";
import { wallParcalari, type WPt } from "./spellfx";
import { yapilar, yapiUstunde, type Ganimet, type GanimetTur } from "./gece-yer";
import { vur, type GeceKosu, type GeceDusman } from "./gece";

export type ToplanirTur = Exclude<GanimetTur, "azik">;
export interface GeceOcak { id: number; x: number; y: number; yakit: number }
export interface GeceKazik { id: number; x1: number; y1: number; x2: number; y2: number; hp: number; max: number }
export interface GeceFici { id: number; x: number; y: number }
export interface GeceYatak { x: number; y: number; yandi: boolean }
export interface Hazirlik {
  tasima: Record<ToplanirTur, number>;
  /** Son ısırıktan beri geçen sn (dinlenme için) ve şu anki can dolum hızı (sn başına, görünüş için). */
  yaraT: number; sifa: number;
  /** Alınan ganimet: kimlik → hangi günde alındı (o şafağa dek yok). */
  alinan: Record<string, number>; gun: number;
  ocaklar: GeceOcak[]; kaziklar: GeceKazik[]; ficilar: GeceFici[];
  yatak: GeceYatak | null;
  /** Bu gece sürünün yoğunluğu (yatak yakıldıysa < 1). */
  suruCarpan: number;
}
export const yeniHazirlik = (): Hazirlik => ({ tasima: { odun: 0, kazik: 0, fici: 0 }, alinan: {}, gun: 0, ocaklar: [], kaziklar: [], ficilar: [], yatak: null, suruCarpan: 1, yaraT: 0, sifa: 0 });

/** Bir yığında kaç tane; taşıma sınırı. */
export const YIGIN: Record<ToplanirTur, number> = { odun: 2, kazik: 3, fici: 1 };
export const TASIMA_EN: Record<ToplanirTur, number> = { odun: 12, kazik: 12, fici: 2 };
export const TOPLA_R = 6, OCAK_ODUN = 3, OCAK_R = 16, OCAK_YAKIT = 35, OCAK_EN = 70, ODUN_YAKIT = 12, OCAK_ARA = 12;
/** İyileşme: gündüz DINLEN sn ısırılmazsan GUN_SIFA, yanan ocağın halkasında (gece de) OCAK_SIFA; en yüksek canın sn başına payı. Azık canın AZIK kadarını doldurur. */
export const DINLEN = 3, GUN_SIFA = 0.015, OCAK_SIFA = 0.012, AZIK = 0.35;
export const KAZIK_BOY = 3, KAZIK_CAN = 6, FICI_R = 13, YATAK_R = 6, YATAK_SURU = 0.55;

/** Ganimet yerinde mi (bugün alınmadı)? */
export const ganimetVar = (h: Hazirlik, g: Ganimet) => h.alinan[g.id] === undefined || h.alinan[g.id] < h.gun;
/** Şafak: alınan malzeme yerine gelir; uzakta, yoldan ve yapıdan uzak bir kurt yatağı belirir. */
export function safakSerp(r: GeceKosu, rng: Rng) {
  const h = r.hz; h.suruCarpan = 1; h.gun++;
  for (let i = 0; i < 12; i++) { const a = rng.next() * Math.PI * 2, d = 65 + rng.next() * 20, x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d;
    if (!yapiUstunde(r.seed, x, y) || i === 11) { h.yatak = { x, y, yandi: false }; break; } }
}
/** Alacakaranlık: yakılmamış yatak gizlenir; yakıldıysa bu gece sürü seyrek. */
export function geceInerken(r: GeceKosu) { const h = r.hz; h.suruCarpan = h.yatak?.yandi ? YATAK_SURU : 1; h.yatak = null; }

/** Her adım: toplama, ocak yakıtı ve besleme, yatak yakma, ateşin fıçıları patlatması. */
export function hazirlikAdim(r: GeceKosu, dt: number, gunduz: boolean) {
  const h = r.hz;
  for (const a of yapilar(r.seed, r.x, r.y, TOPLA_R)) for (const t of a.ganimet)
    if (!ganimetVar(h, t) || Math.hypot(t.x - r.x, t.y - r.y) >= TOPLA_R) continue;
    else if (t.tur === "azik") { if (r.hp < r.maxHp) { const n = Math.min(r.maxHp - r.hp, Math.round(r.maxHp * AZIK)); r.hp += n; h.alinan[t.id] = h.gun; r.fx.push({ k: "hz", ne: "azik", n, x: t.x, y: t.y }); } }   // canın tamsa bırakır
    else if (h.tasima[t.tur] < TASIMA_EN[t.tur]) {
      h.tasima[t.tur] = Math.min(TASIMA_EN[t.tur], h.tasima[t.tur] + YIGIN[t.tur]); h.alinan[t.id] = h.gun;
      r.fx.push({ k: "hz", ne: "topla", tur: t.tur, x: t.x, y: t.y }); }
  for (const o of h.ocaklar) {
    if (!gunduz && o.yakit > 0) o.yakit = Math.max(0, o.yakit - dt);
    for (const f of r.dusman) if (f.insan && f.hp > 0 && Math.hypot(f.x - o.x, f.y - o.y) < 4) o.yakit = Math.max(0, o.yakit - 6 * dt);   // haydut ateşi dağıtır
    if (h.tasima.odun > 0 && o.yakit <= OCAK_EN - ODUN_YAKIT && Math.hypot(o.x - r.x, o.y - r.y) < TOPLA_R) { h.tasima.odun--; o.yakit += ODUN_YAKIT; r.fx.push({ k: "hz", ne: "besle", x: o.x, y: o.y }); }
  }
  // iyileşme: gündüz dinlenince, ya da yanan ocağın başında
  h.yaraT += dt; const ocakta = h.ocaklar.some(o => o.yakit > 0 && Math.hypot(o.x - r.x, o.y - r.y) < OCAK_R);
  h.sifa = r.hp < r.maxHp ? Math.max(gunduz && h.yaraT >= DINLEN ? GUN_SIFA : 0, ocakta ? OCAK_SIFA : 0) * r.maxHp : 0;
  if (h.sifa > 0) r.hp = Math.min(r.maxHp, r.hp + h.sifa * dt);
  if (h.yatak && !h.yatak.yandi && gunduz && Math.hypot(h.yatak.x - r.x, h.yatak.y - r.y) < YATAK_R) { h.yatak.yandi = true; r.fx.push({ k: "hz", ne: "yatak", x: h.yatak.x, y: h.yatak.y }); }
  // ateş alanı ve ateş şeridi değen fıçıyı patlatır
  for (const fc of [...h.ficilar]) {
    if (r.alanlar.some(z => z.tur === "ates" && Math.hypot(z.x - fc.x, z.y - fc.y) < z.r + 1.5) || r.seritler.some(l => l.kind === "ates" && segUzak(fc.x, fc.y, l) < 2)) ficiVur(r, fc, "ates");
  }
}

/** Gündüz ya da gece, elindeki odunla ocak kur (yanında başka ocak yoksa). */
export function ocakKur(r: GeceKosu): boolean {
  const h = r.hz; if (r.faz !== "oyun" || h.tasima.odun < OCAK_ODUN || h.ocaklar.some(o => Math.hypot(o.x - r.x, o.y - r.y) < OCAK_ARA)) return false;
  h.tasima.odun -= OCAK_ODUN; h.ocaklar.push({ id: r.nextId++, x: r.x, y: r.y + 2, yakit: OCAK_YAKIT }); r.fx.push({ k: "hz", ne: "ocak", x: r.x, y: r.y }); return true;
}
/** Kazık çak: çizilen yol şeride döner (barikatla aynı wallParcalari); boyu elindeki kazıkla sınırlı, her KAZIK_BOY birime bir kazık. */
export function kazikCak(r: GeceKosu, pts: WPt[]): boolean {
  const h = r.hz; if (r.faz !== "oyun" || h.tasima.kazik < 1 || pts.length < 2) return false;
  if (Math.hypot(pts[0][0] - r.x, pts[0][1] - r.y) > 40) return false;
  const { segs } = wallParcalari(pts, h.tasima.kazik * KAZIK_BOY, true, false);
  const boy = segs.reduce((t, g) => t + Math.hypot(g[2] - g[0], g[3] - g[1]), 0); if (boy < 2) return false;
  h.tasima.kazik = Math.max(0, h.tasima.kazik - Math.ceil(boy / KAZIK_BOY));
  for (const [x1, y1, x2, y2] of segs) h.kaziklar.push({ id: r.nextId++, x1, y1, x2, y2, hp: KAZIK_CAN, max: KAZIK_CAN });
  r.fx.push({ k: "hz", ne: "kazik", x: pts[0][0], y: pts[0][1] }); return true;
}
/** Fıçıyı ayağının dibine koy. */
export function ficiKoy(r: GeceKosu): boolean {
  const h = r.hz; if (r.faz !== "oyun" || h.tasima.fici < 1) return false;
  h.tasima.fici--; h.ficilar.push({ id: r.nextId++, x: r.x + 3, y: r.y + 1 }); r.fx.push({ k: "hz", ne: "fici", x: r.x, y: r.y }); return true;
}
/** Fıçıya bir şey değdi: harabedeki kural (reaction). Barut ateş, şimşek, ok ve patlamayla patlar. */
export function ficiVur(r: GeceKosu, fc: GeceFici, by: Cause): boolean {
  if (reaction("barut", by) !== "patla" || !r.hz.ficilar.includes(fc)) return false;
  r.hz.ficilar = r.hz.ficilar.filter(q => q !== fc);
  const dmg = 50 + r.t / 4;
  for (const f of r.dusman) if (f.hp > 0 && Math.hypot(f.x - fc.x, f.y - fc.y) < FICI_R + f.r) { vur(r, f, dmg, "ates"); f.yanT = Math.max(f.yanT, 3); f.yanDps = Math.max(f.yanDps, 6); }
  if (Math.hypot(r.x - fc.x, r.y - fc.y) < 7) { r.hp -= 8; r.fx.push({ k: "yara", dmg: 8 }); }
  r.alanlar.push({ x: fc.x, y: fc.y, r: 9, t: 5, tur: "ates", dps: 6 + r.t / 40 });
  r.fx.push({ k: "hz", ne: "patla", x: fc.x, y: fc.y });
  for (const o of [...r.hz.ficilar]) if (Math.hypot(o.x - fc.x, o.y - fc.y) < FICI_R) ficiVur(r, o, "patlama");   // zincirleme
  return true;
}
/** Bir noktadan geçen ok fıçıya değdi mi? */
export const ficiDegdi = (r: GeceKosu, x: number, y: number) => r.hz.ficilar.find(f => Math.hypot(f.x - x, f.y - y) < 2);

/** Düşmanın adımı engelleniyor mu: ocak halkası (kurt girmez) ve kazıklar. Engellenirse yeni yeri döner, kazığı kemirtir. */
export function engel(r: GeceKosu, f: GeceDusman, nx: number, ny: number, v: number): [number, number] {
  const h = r.hz;
  if (!f.insan && !f.onder) for (const o of h.ocaklar) { if (o.yakit <= 0) continue;
    const d1 = Math.hypot(nx - o.x, ny - o.y); if (d1 >= OCAK_R) continue;
    const d0 = Math.hypot(f.x - o.x, f.y - o.y) || 0.01;   // halkanın kenarında kayar, içeri girmez
    const tx = -(f.y - o.y) / d0, ty = (f.x - o.x) / d0, sg = (f.id % 2) * 2 - 1;
    nx = o.x + (f.x - o.x) / d0 * Math.max(d0, OCAK_R) + tx * v * 0.6 * sg; ny = o.y + (f.y - o.y) / d0 * Math.max(d0, OCAK_R) + ty * v * 0.6 * sg;
    if (d0 < OCAK_R) { nx = f.x + (f.x - o.x) / d0 * v * 1.5; ny = f.y + (f.y - o.y) / d0 * v * 1.5; }   // içerideyse ateşten kaçar
  }
  for (const l of h.kaziklar) { if (l.hp <= 0) continue;
    const d1 = segUzak(nx, ny, l), d0 = segUzak(f.x, f.y, l); if (d1 > f.r * 0.8 || d1 >= d0) continue;
    const L = Math.hypot(l.x2 - l.x1, l.y2 - l.y1) || 1, sg = (f.id % 2) * 2 - 1; nx = f.x + (l.x2 - l.x1) / L * v * 0.4 * sg; ny = f.y + (l.y2 - l.y1) / L * v * 0.4 * sg;
    if (f.atk <= 0) { l.hp -= f.insan ? 2 : 1; vur(r, f, 4 + r.t / 80, "kor"); f.atk = 1.1; } break;
  }
  h.kaziklar = h.kaziklar.filter(l => l.hp > 0);
  return [nx, ny];
}
export const segUzak = (px: number, py: number, l: { x1: number; y1: number; x2: number; y2: number }) => {
  const vx = l.x2 - l.x1, vy = l.y2 - l.y1, u = Math.max(0, Math.min(1, ((px - l.x1) * vx + (py - l.y1) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(px - (l.x1 + vx * u), py - (l.y1 + vy * u));
};
/** Görünen adlar (panel ve yazılar). */
export const TOPLANIR_AD: Record<ToplanirTur, string> = { odun: _t("odun"), kazik: _t("kazık"), fici: _t("barut fıçısı") };
