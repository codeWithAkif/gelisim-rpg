// Büyülerin görsel kuralı, her savaş sahnesinde aynı (altıgen savaş, barikat, nöbet, harabe).
// Şimşek: ZİNCİR kahramanın elinden çıkar, hedeften hedefe atlar; YILDIRIM üstten aşağı düşer.
// Tek kural burada; sahneler yalnız bu kurala göre çizer. Yeni büyü eklerken önce buraya bak.
import { _t } from "../i18n";
import type { Config } from "./config";
import { baseElements } from "./magic";
import { spellSequence, matterOf } from "./synthesis";
import type { Fx, BuyuTuru } from "../content/synthesis";
export type { BuyuTuru };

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
/** Kuleden/kahramandan ileri atılan büyü (top, fırlatma) kavis çizerek uçar; hasar ve etkiler ancak yere inince işler.
 * Uçuş süresi (sn) alan birimiyle uzaklığa göre; çizim de aynı süreyi kullanır (barikat ve nöbet aynı kural). */
export const UCUS_SN = { birim: 0.0045, en: 0.24, cok: 0.52 };
export const ucusSn = (d: number) => Math.max(UCUS_SN.en, Math.min(UCUS_SN.cok, d * UCUS_SN.birim));
/** Uçmayan türler: şimşek elden çakar, sarmaşık/karga/kılıç olduğu yerde belirir. */
export const ucar = (kind: string) => !["simsek", "sarmasik", "karga", "kilic"].includes(kind);
export const BOUNCE_MUL = 0.6;
export const BOUNCE_RANGE = 16;      // harabe/nöbet/barikat birimi; altıgen savaşta 2 altıgen
export const BOUNCE_HEX = 2;
export interface FoeState { wet: boolean; burn: boolean }
export interface Combo { mul: number; tag: string; quench?: boolean }
export const wets = (kind: string) => kind === "buz" || kind === "camur" || kind === "su";
export const bounces = (kind: string) => kind === "ates" || kind === "buz";
export function combo(kind: string, st: FoeState): Combo | null {
  if (kind === "simsek" && st.wet) return { mul: 1.7, tag: _t("İletken!") };
  if (kind === "ates" && st.wet) return { mul: 0.6, tag: _t("Buhar"), quench: true };
  if (kind === "buz" && st.burn) return { mul: 1.5, tag: _t("Çatlama!") };
  return null;
}
/** Etki bayraklarından büyü türü (altıgen savaş ve barikatta SPELL_FX bayrakları var, tür yok). */
export function fxKind(fx: Fx | undefined): BuyuTuru | "other" {
  if (!fx) return "other"; if (fx.tur) return fx.tur;
  if (fx.chain) return "simsek"; if (fx.ignite) return "ates"; if (fx.mud) return "camur"; if (fx.root) return "sarmasik"; if (fx.slow) return "buz"; return "other";
}

/* ---------- madde türleri: su iter, rüzgâr savurur, kaya sersemletir, perde bulut bırakır ----------
 * Sayılar burada; dört sahne (altıgen savaş, barikat, nöbet, harabe) bunları okur. */
/** İtme: push 1 = ITME birim (barikat, nöbet ve harabe birimi); altıgen savaşta push kadar altıgen. */
export const ITME = 9;
export const ITME_HEX = 1;
/** Kaya: sersemletme süresi (sn). */
export const KAYA_SERSEM = 1.2;
/** Perde: bulut süresi, içindekilerin yavaşlaması ve şaşırması (saldıramaz). */
export const PERDE = { sure: 4, yavas: 3, sasir: 1 };
/** Rüzgâr az vurur, çok savurur; kaya ağır vurur. */
export const TUR_HASAR: Partial<Record<BuyuTuru, number>> = { ruzgar: 0.6, kaya: 1.15, perde: 0.35 };
/** Bir noktadan uzağa itilen konum (merkez tam üstündeyse ileriye, dy yönüne). */
export function itilmis(x: number, y: number, cx: number, cy: number, mesafe: number): [number, number] {
  const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d < 0.01) return [x, y + mesafe];
  return [x + dx / d * mesafe, y + dy / d * mesafe];
}

/* ---------- renk: maddenin rengi; aynı türde iki büyü (ateş topu ile magma) yine ayrı görünür ---------- */
export interface Renk { ana: string; koyu: string; acik: string }
const R = (ana: string, koyu: string, acik: string): Renk => ({ ana, koyu, acik });
export const MADDE_RENGI: Record<string, Renk> = {
  el_ates: R("#D66220", "#9E3423", "#FFD27A"), magma: R("#B8401C", "#5A1E10", "#FF9A3C"), yangin_kasirgasi: R("#E07A2A", "#9E3423", "#FFE0A0"),
  el_su: R("#3A78B0", "#1F4A73", "#BFE0F5"), saganak: R("#5A86A8", "#2C4A62", "#CFE2EF"), buhar: R("#AEB8BE", "#6E7880", "#F4F6F8"),
  el_ayaz: R("#8CC4E0", "#3C6E8C", "#F0FAFF"), c_buz: R("#7AB8DA", "#2E6486", "#E6F6FF"), tipi: R("#DDE8EE", "#7A8E9A", "#FFFFFF"), don: R("#9AB4C0", "#4A5E66", "#E8F2F6"),
  el_toprak: R("#8A6A44", "#4A3420", "#C9A878"), obsidyen: R("#3A3440", "#120E16", "#8A7E9A"), miknatis: R("#6A6E78", "#30323A", "#B8BCC8"), c_camur: R("#6A5236", "#3A2A1A", "#A88A60"),
  el_hava: R("#A8C8B4", "#5A7A68", "#F4FBF6"), kum_firtinasi: R("#C9A86A", "#7A6030", "#EEDCB0"), c_sis: R("#B8BEC4", "#6E767E", "#EEF0F2"),
  el_simsek: R("#F2D25A", "#8A6A10", "#FFFBE0"), plazma: R("#B98AF0", "#5A2E9A", "#F4ECFF"), elektrikli_su: R("#5AA8D8", "#1E5A8A", "#E8F6FF"), firtina: R("#6E7E9A", "#2E3A52", "#DDE4F0"),
};
const TUR_RENGI: Record<string, Renk> = { ates: MADDE_RENGI.el_ates, simsek: MADDE_RENGI.el_simsek, buz: MADDE_RENGI.el_ayaz, camur: MADDE_RENGI.c_camur, su: MADDE_RENGI.el_su,
  kaya: MADDE_RENGI.el_toprak, ruzgar: MADDE_RENGI.el_hava, perde: MADDE_RENGI.c_sis, sarmasik: R("#5A8A3A", "#2E4A1E", "#B8D890"), karga: R("#3A3A40", "#121216", "#8A8A96"), kilic: R("#9AA0A8", "#4A4E56", "#E8ECF0") };
/** Büyünün rengi: dizisi varsa maddesinden, yoksa türünden. */
export function buyuRenk(id: string, tur: string): Renk {
  const q = spellSequence(id); const m = q ? matterOf(q.els).matter : undefined;
  return (m && MADDE_RENGI[m.id]) ?? TUR_RENGI[tur] ?? TUR_RENGI.buz;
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
export function wallParcalari(pts: WPt[], maxLen: number, serbest: boolean, halka: boolean): { segs: WSeg[]; ring: boolean; merkez?: [number, number, number] } {
  const a = pts[0], z = pts[pts.length - 1]; if (!a || !z) return { segs: [], ring: false };
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (halka && pts.length > 6 && len > 18 && Math.hypot(z[0] - a[0], z[1] - a[1]) < len * 0.22) {
    const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
    const r = Math.max(HALKA_YARICAP[0], Math.min(HALKA_YARICAP[1], pts.reduce((t, p) => t + Math.hypot(p[0] - cx, p[1] - cy), 0) / pts.length));
    const N = 10; const segs: WSeg[] = [];
    for (let i = 0; i < N; i++) { const t1 = i / N * Math.PI * 2, t2 = (i + 1) / N * Math.PI * 2; segs.push([cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, cx + Math.cos(t2) * r, cy + Math.sin(t2) * r]); }
    return { segs, ring: true, merkez: [cx, cy, r] };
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

/* ---------- ateş halkası (ateş duvarı Sv5): çizdiğin halka yerinde durur ama genişleyerek büyür ----------
 * Barikat ve nöbette kapalı daireyi istediğin yere çizersin; halka orada, çizdiğin boyda doğar ve ATES_HALKASI.buyume kadar büyür.
 * Altıgen savaşta hedef altıgenin çevresinde, harabede önündeki duvarın yerinde (orada çizim yok) aynı şey olur.
 * Cephe geçtiği düşmanı bir kez yakar ve tutuşturur; en büyük yarıçapa varınca orada yanan bir halka olarak kalır. */
/** Altıgen savaşta halka hedefin çevresinde bu kadar altıgen dışa büyür. */
export const HALKA_HEX = 3;
export const ATES_HALKASI = { sure: 1.1, hasar: 0.7, buyume: 12 };   // buyume: barikat ve nöbette yarıçapa eklenen
export interface YayilanHalka { x: number; y: number; t: number; r0: number; rMax: number; vurdu: number[] }
/** Halkanın yarıçapı: çizilen boydan başlar, başta hızlı açılır, sona doğru yavaşlar. */
export function halkaR(h: YayilanHalka): number { const u = Math.min(1, h.t / ATES_HALKASI.sure); return h.r0 + (h.rMax - h.r0) * (1 - (1 - u) * (1 - u)); }
export const halkaBitti = (h: YayilanHalka) => h.t >= ATES_HALKASI.sure;
/** Halkayı dt ilerletir; cephesinin bu adımda geçtiği (daha önce vurulmamış) hedeflerin kimliklerini döner. İlk adımda çizilen halkanın üstündekiler de yanar. */
export function halkaIlerle(h: YayilanHalka, dt: number, hedefler: { id: number; x: number; y: number; r: number }[]): number[] {
  const r1 = h.t === 0 ? h.r0 - 2 : halkaR(h); h.t += dt; const r2 = halkaR(h); const out: number[] = [];
  for (const f of hedefler) {
    if (h.vurdu.includes(f.id)) continue; const d = Math.hypot(f.x - h.x, f.y - h.y);
    if (d + f.r >= r1 - 0.5 && d - f.r <= r2) { h.vurdu.push(f.id); out.push(f.id); }
  }
  return out;
}
/** Halka bitince geride kalan yanan çember: N parça. */
export function halkaParcalari(h: YayilanHalka, N = 12): WSeg[] {
  const segs: WSeg[] = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; segs.push([h.x + Math.cos(a) * h.rMax, h.y + Math.sin(a) * h.rMax, h.x + Math.cos(b) * h.rMax, h.y + Math.sin(b) * h.rMax]); }
  return segs;
}
