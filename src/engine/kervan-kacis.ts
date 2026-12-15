// Kervan kaçışı (yan oyun): gece, dar geçit. Kervan sağa, geçidin ağzına koşar; kurtlar, sonra haydutlar arkadan kovalar.
// Üç şerit: kaya, kütük, çukur şeridi kapatır (çarpınca sarsılırsın: yavaşlar, yük düşer); sandık mal, rün taşı büyü hakkı verir.
// Haydutlar geçide girince okçular şeridine nişan alır (önce gölgesi düşer): şerit değiştir.
// Büyü bir rün çizimiyle atılır; gücü çizimin kalitesine göre (cizimCarpan).
// Saf TypeScript: ekran ui/kervan-view.ts.
import { _t } from "../i18n";
import type { GameState } from "./state";
import type { Config } from "./config";
import { basariSay, odulVer, type Verilen } from "./yan-odul";
import { Rng } from "./rng";
/** Çizim kalitesi (0–1) büyünün gücünü çarpar: dağılan büyü (ESIK altı) boşa gider. */
export const CIZIM_ESIK = 0.3;
export const cizimCarpan = (q: number) => q < CIZIM_ESIK ? 0 : 0.4 + 0.9 * Math.min(1, q);

/** Geçidin boyu (m). Buraya varan kurtulur. */
export const KBOY = 1200;
/** Kervanın hızı (m/sn). */
export const KHIZ = 10;
/** Kovalayanın ilk hızı ve saniyede artışı. */
export const KOVA_HIZ = 9.3, KOVA_ART = 0.014;
/** Haydutlar bu mesafeden sonra katılır: kovalayan hızlanır, okçular atar. */
export const HAYDUT_X = 420;
export const HAYDUT_EK = 0.5;
/** Başta kovalayan ne kadar geride (m) ve en çok ne kadar geride kalabilir. */
export const TAKIP_ILK = 24, TAKIP_MAX = 40;
export const SERIT = 3;
/** Çarpma: sarsıntı süresi (sn), sarsılırken hız katı, yük kaybı. */
export const SARS = { kaya: 1, kutuk: 0.8, cukur: 0.6 } as const;
export const SARS_HIZ = 0.45;
export const HASAR = { kaya: 9, kutuk: 7, cukur: 5, ok: 10 } as const;
/** Okun şeride düşmesi (sn): önce gölgesi görünür. */
export const OK_SURE = 1.3;
export const RUN_MAX = 3;

export type KTur = "kaya" | "kutuk" | "cukur" | "sandik" | "run";
export const ENGEL: KTur[] = ["kaya", "kutuk", "cukur"];
export interface KEngel { id: number; x: number; serit: number; tur: KTur; alindi?: boolean }
export interface KOk { id: number; serit: number; t: number }
/** Büyüler: ateş arkaya alev şeridi (kovalayanı iter), ayaz kovalayanı dondurur, toprak öndeki engelleri kırar, hava hız verir ve okları savurur. */
export type KBuyu = "ates" | "ayaz" | "toprak" | "hava";
export const KBUYULER: KBuyu[] = ["ates", "ayaz", "toprak", "hava"];
export const KBUYU_RUN: Record<KBuyu, string> = { ates: "el_ates", ayaz: "el_ayaz", toprak: "el_toprak", hava: "el_hava" };
export const KBUYU_AD: Record<KBuyu, string> = { ates: _t("Alev şeridi"), ayaz: _t("Ayaz"), toprak: _t("Toprak yarığı"), hava: _t("Rüzgâr") };
export const KBUYU_NE: Record<KBuyu, string> = {
  ates: _t("Arkaya alev: kovalayanı iter, yavaşlatır."), ayaz: _t("Kovalayanı yerinde dondurur."),
  toprak: _t("Öndeki kayaları, kütükleri kırar."), hava: _t("Kervanı hızlandırır, okları savurur."),
};
export type KOlay =
  | { k: "carpti"; tur: KTur; serit: number } | { k: "aldi"; tur: KTur } | { k: "ok"; serit: number; vurdu: boolean }
  | { k: "nisan"; serit: number } | { k: "haydut" } | { k: "buyu"; tur: KBuyu; c: number } | { k: "kirdi"; n: number };

export interface Kacis {
  x: number; t: number; serit: number; takip: number; yuk: number; mal: number; run: number;
  sarsT: number; hizT: number; atesT: number; ayazT: number; okT: number;
  engeller: KEngel[]; oklar: KOk[]; sonX: number; nextId: number; haydut: boolean;
  buyular: KBuyu[]; faz: "oyun" | "vardi" | "yakalandi" | "dagildi"; olay: KOlay[];
}

/** Bildiğin maddelerden büyüler (hiçbiri yoksa alev). */
export function kacisBuyulari(bilinen: string[]): KBuyu[] {
  const b = KBUYULER.filter(u => bilinen.includes(KBUYU_RUN[u]));
  return b.length ? b : ["ates"];
}

export function kacisBaslat(bilinen: string[]): Kacis {
  return { x: 0, t: 0, serit: 1, takip: TAKIP_ILK, yuk: 100, mal: 0, run: 1, sarsT: 0, hizT: 0, atesT: 0, ayazT: 0, okT: 3,
    engeller: [], oklar: [], sonX: 30, nextId: 1, haydut: false, buyular: kacisBuyulari(bilinen), faz: "oyun", olay: [] };
}

/** Kervanın o anki hızı. */
export const kervanHiz = (k: Kacis) => KHIZ * (k.sarsT > 0 ? SARS_HIZ : 1) * (k.hizT > 0 ? 1.5 : 1);
/** Kovalayanın o anki hızı: zamanla artar, haydutlar katılınca bir daha; ayaz durdurur, alev yavaşlatır. */
export const kovaHiz = (k: Kacis) => (KOVA_HIZ + k.t * KOVA_ART + (k.haydut ? HAYDUT_EK : 0)) * (k.ayazT > 0 ? 0 : k.atesT > 0 ? 0.4 : 1);

/** Yolu önden üret: sıralar arası mesafe ilerledikçe kısalır; bir sırada en çok iki şerit kapanır (biri hep açık). */
function uret(k: Kacis, rng: Rng) {
  while (k.sonX < k.x + 70 && k.sonX < KBOY - 15) {
    const p = k.sonX / KBOY;
    k.sonX += 15 - 6 * p + rng.next() * 5;
    const kapali = rng.chance(10 + 45 * p) ? 2 : 1;
    const seritler = [0, 1, 2].sort(() => rng.next() - 0.5);
    for (let i = 0; i < kapali; i++) k.engeller.push({ id: k.nextId++, x: k.sonX, serit: seritler[i], tur: rng.pick(ENGEL) });
    const bos = seritler[kapali];
    if (rng.chance(12)) k.engeller.push({ id: k.nextId++, x: k.sonX + 6, serit: bos, tur: "run" });
    else if (rng.chance(30)) k.engeller.push({ id: k.nextId++, x: k.sonX + 6, serit: bos, tur: "sandik" });
  }
}

/** Şerit değiştir (−1 yukarı, +1 aşağı). */
export function seritDegis(k: Kacis, yon: number): boolean {
  if (k.faz !== "oyun") return false;
  const s = Math.max(0, Math.min(SERIT - 1, k.serit + yon)); if (s === k.serit) return false;
  k.serit = s; return true;
}

/** Bir zaman adımı. */
export function kacisAdim(k: Kacis, dt: number, rng: Rng) {
  if (k.faz !== "oyun") return;
  k.t += dt;
  for (const n of ["sarsT", "hizT", "atesT", "ayazT"] as const) k[n] = Math.max(0, k[n] - dt);
  const v = kervanHiz(k), x0 = k.x;
  k.x += v * dt;
  k.takip = Math.min(TAKIP_MAX, k.takip + (v - kovaHiz(k)) * dt);
  if (!k.haydut && k.x >= HAYDUT_X) { k.haydut = true; k.okT = 1.5; k.olay.push({ k: "haydut" }); }
  uret(k, rng);
  // kervanın burnu x + 1'de: bu adımda geçtiği sıralar
  for (const e of k.engeller) {
    if (e.alindi || e.serit !== k.serit || e.x <= x0 + 1 || e.x > k.x + 1) continue;
    e.alindi = true;
    if (e.tur === "sandik") { k.mal++; k.olay.push({ k: "aldi", tur: e.tur }); }
    else if (e.tur === "run") { k.run = Math.min(RUN_MAX, k.run + 1); k.olay.push({ k: "aldi", tur: e.tur }); }
    else { k.sarsT = SARS[e.tur]; k.yuk -= HASAR[e.tur]; k.olay.push({ k: "carpti", tur: e.tur, serit: e.serit }); }
  }
  k.engeller = k.engeller.filter(e => e.x > k.x - 20);
  // okçular: şeride nişan alır, gölgesi düşer, OK_SURE sonra ok iner
  if (k.haydut) {
    k.okT -= dt;
    if (k.okT <= 0) { k.oklar.push({ id: k.nextId++, serit: k.serit, t: OK_SURE }); k.olay.push({ k: "nisan", serit: k.serit });
      k.okT = Math.max(1.6, 3.6 - 2 * (k.x - HAYDUT_X) / (KBOY - HAYDUT_X)) + rng.next() * 0.8; }
    for (const o of k.oklar) { o.t -= dt;
      if (o.t <= 0) { const vurdu = o.serit === k.serit && k.hizT <= 0; if (vurdu) { k.yuk -= HASAR.ok; k.sarsT = Math.max(k.sarsT, 0.4); } k.olay.push({ k: "ok", serit: o.serit, vurdu }); } }
    k.oklar = k.oklar.filter(o => o.t > 0);
  }
  if (k.yuk <= 0) { k.yuk = 0; k.faz = "dagildi"; }
  else if (k.takip <= 0) { k.takip = 0; k.faz = "yakalandi"; }
  else if (k.x >= KBOY) { k.x = KBOY; k.faz = "vardi"; }
}

/** Büyü at: bir rün hakkı harcar; çizim dağıldıysa (cizimCarpan 0) hak boşa gider. */
export function kacisBuyu(k: Kacis, tur: KBuyu, q: number): boolean {
  if (k.faz !== "oyun" || k.run < 1 || !k.buyular.includes(tur)) return false;
  k.run--; const c = cizimCarpan(q);
  k.olay.push({ k: "buyu", tur, c });
  if (c <= 0) return true;
  if (tur === "ates") { k.takip = Math.min(TAKIP_MAX, k.takip + 9 * c); k.atesT = 3 * c; }
  else if (tur === "ayaz") k.ayazT = 2.6 * c;
  else if (tur === "hava") { k.hizT = 3 * c; k.oklar = []; }
  else { const on = k.x + 35 * c; let n = 0;
    for (const e of k.engeller) if (!e.alindi && ENGEL.includes(e.tur) && e.x > k.x && e.x <= on) { e.alindi = true; n++; }
    k.olay.push({ k: "kirdi", n }); }
  return true;
}

/** Puan: varırsan kalan yük ve mal; varamazsan gidilen yol. */
export const kacisPuan = (k: Kacis) => Math.round(k.x / 10) + (k.faz === "vardi" ? k.yuk + k.mal * 15 : k.mal * 5);

/** Rekoru kayda yaz (ana oyuna başka dokunmaz). */
/** Varışın ana oyundaki küçük ödülü: 2 bakır, yükün yarısından çoğu kurtulduysa +1, her sandık mal +1 (en çok 6). */
export const kacisOdulu = (k: Kacis) => Math.min(6, 2 + (k.yuk >= 50 ? 1 : 0) + k.mal);
export function kacisKaydet(cfg: Config, s: GameState, k: Kacis): { puan: number; rekor: boolean; verilen?: Verilen; sayildi: boolean } {
  const puan = kacisPuan(k); const r = s.kacis ?? { enIyi: 0, vardi: 0, kosu: 0 };
  const rekor = puan > r.enIyi;
  s.kacis = { enIyi: Math.max(r.enIyi, puan), vardi: r.vardi + (k.faz === "vardi" ? 1 : 0), kosu: r.kosu + 1 };
  if (k.faz !== "vardi") return { puan, rekor, sayildi: false };
  const b = basariSay(s, "kervan"); if (!b.sayildi) return { puan, rekor, sayildi: false };
  return { puan, rekor, verilen: odulVer(cfg, s, { bakir: kacisOdulu(k) }), sayildi: true };
}
