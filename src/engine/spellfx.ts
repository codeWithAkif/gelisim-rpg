// Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe).
// Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILDIRIM üstten aşağı düşer.
// Tek kural burada; sahneler yalnız bu kurala göre çizer. Yeni büyü eklerken önce buraya bak.
import type { Config } from "./config";
import { baseElements } from "./magic";
import { spellSequence } from "./synthesis";

export type BoltStyle = "chain" | "sky";
/** Şimşek içeren her büyü ya zincirdir (elden, hedeften hedefe) ya yıldırımdır (üstten aşağı).
 * Zincir biçimli olanlar zincir; duvar biçimi yere çizilen şerit olarak kalır (çizgi, bolt değil); geri kalan her şey
 * (top, akıntı, perde, yağmur) ve adı Yıldırım fırtınası olan hedefin üstüne düşer. Şimşeksizse null. */
export function boltStyle(cfg: Config, id: string): BoltStyle | null {
  const sp = cfg.spell.get(id); if (!sp) return null;
  if (!sp.sources.some(x => baseElements(cfg, x.id).includes("el_simsek"))) return null;
  if (id.includes("yildirim") || id.includes("firtina")) return "sky";
  const form = spellSequence(id)?.form;
  if (form === "zincir") return "chain";
  if (form === "duvar") return null;
  return "sky";
}

/* ---------- büyü taktiği: dört savaş sahnesinde aynı kurallar ----------
 * Islak: buz ve çamur büyüsü hedefi ıslatır (WET_SECS sn). Islaklık yağmur ve su/çamur zemininde zaten vardır.
 * İletken: ıslak hedefe şimşek ×1,7. Buhar: ıslak hedefe ateş ×0,6 ve alev söner. Çatlama: yanan hedefe buz ×1,5.
 * Sekme: ateş topu ve buz topu çarptığı yerden bir kez sekip en yakın ikinci düşmana BOUNCE_MUL gücüyle vurur;
 * uçan toplar (harabe) ayrıca duvara, kapalı kapıya ve yapı kenarına çarpınca bir kez geri döner.
 * Yeni bir sahne ya da büyü eklerken yalnız bu fonksiyonları çağır; sayıları burada değiştir. */
export const WET_SECS = 6;
/** Büyü gelişimi (engine/buyugelisim.ts): art arda ikinci atış gücü ve gecikmesi; patlayan topun alan büyütmesi. Dört sahnede aynı. */
export const ECHO_MUL = 0.6;
export const ECHO_DELAY = 0.45;
export const PATLAMA_R = 1.4;
export const BOUNCE_MUL = 0.6;
export const BOUNCE_RANGE = 16;      // harabe/nöbet/barikat birimi; altıgen savaşta 2 altıgen
export const BOUNCE_HEX = 2;
export interface FoeState { wet: boolean; burn: boolean }
export interface Combo { mul: number; tag: string; quench?: boolean }
export const wets = (kind: string) => kind === "buz" || kind === "camur";
export const bounces = (kind: string) => kind === "ates" || kind === "buz";
export function combo(kind: string, st: FoeState): Combo | null {
  if (kind === "simsek" && st.wet) return { mul: 1.7, tag: "İletken!" };
  if (kind === "ates" && st.wet) return { mul: 0.6, tag: "Buhar", quench: true };
  if (kind === "buz" && st.burn) return { mul: 1.5, tag: "Çatlama!" };
  return null;
}
/** Etki bayraklarından büyü türü (altıgen savaş ve barikatta SPELL_FX bayrakları var, tür yok). */
export function fxKind(fx: { chain?: boolean; ignite?: boolean; slow?: number; mud?: boolean; root?: number } | undefined): string {
  if (!fx) return "other"; if (fx.chain) return "simsek"; if (fx.ignite) return "ates"; if (fx.mud) return "camur"; if (fx.root) return "sarmasik"; if (fx.slow) return "buz"; return "other";
}

/** Ateş ve buz topu uçarken odadan çıkmaz: duvara, tavana, tabana ve kapıya (açık ya da kapalı) çarpınca sekip kalır; her seferinde biraz güç kaybeder. */
export const WALL_BOUNCE_MUL = 0.85;
export const MAX_WALL_BOUNCES = 4;
export const ROOM_CEIL = 0.85;   // oda tavanı, kat cinsinden (zemin 0)

/* ---------- duvar büyüsü çizimi (büyü gelişimi): düz, serbest ya da halka; barikat ve nöbette aynı ---------- */
export type WPt = [number, number];
export type WSeg = [number, number, number, number];
export const HALKA_YARICAP: [number, number] = [7, 16];
/** Çizilen yolu duvar parçalarına çevirir. Serbest çizim (Sv2) kıvrık yolu izler; halka (Sv3) kapalı çizimi daireye çevirir. */
export function wallParcalari(pts: WPt[], maxLen: number, serbest: boolean, halka: boolean): { segs: WSeg[]; ring: boolean } {
  const a = pts[0], z = pts[pts.length - 1]; if (!a || !z) return { segs: [], ring: false };
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (halka && pts.length > 6 && len > 18 && Math.hypot(z[0] - a[0], z[1] - a[1]) < len * 0.22) {
    const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
    const r = Math.max(HALKA_YARICAP[0], Math.min(HALKA_YARICAP[1], pts.reduce((t, p) => t + Math.hypot(p[0] - cx, p[1] - cy), 0) / pts.length));
    const N = 10; const segs: WSeg[] = [];
    for (let i = 0; i < N; i++) { const t1 = i / N * Math.PI * 2, t2 = (i + 1) / N * Math.PI * 2; segs.push([cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, cx + Math.cos(t2) * r, cy + Math.sin(t2) * r]); }
    return { segs, ring: true };
  }
  if (serbest && pts.length > 2) {
    const cap = maxLen * 1.6; const N = 6; const use = Math.min(len, cap); const out: WPt[] = [a]; let acc = 0, next = use / N, k = 1;
    for (let i = 1; i < pts.length && k <= N; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc += d; while (acc >= next && k <= N) { out.push(pts[i]); k++; next = use / N * k; } }
    const segs: WSeg[] = []; for (let i = 1; i < out.length; i++) if (Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]) > 1) segs.push([out[i - 1][0], out[i - 1][1], out[i][0], out[i][1]]);
    return { segs, ring: false };
  }
  let x2 = z[0], y2 = z[1]; const L = Math.hypot(x2 - a[0], y2 - a[1]); if (L > maxLen) { const k = maxLen / L; x2 = a[0] + (x2 - a[0]) * k; y2 = a[1] + (y2 - a[1]) * k; }
  return { segs: [[a[0], a[1], x2, y2]], ring: false };
}
export const KALICI_CARPAN = 2;   // kalıcı duvar: süre ve dayanıklılık iki kat
