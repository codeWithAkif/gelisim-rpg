// Yemek: öğün saatleri, tok tutma süresi, enerji ve açlık çarpanı, ocak ve kamp, pişirme (docs/yemek-plani.md).
// Kural tek yerde: bütün açlık ve yorgunluk düşüşleri `aciktir` ve `yor` üzerinden geçer; tok olduğun sürece
// yediğin şeyin türü (atıştırma, öğün, besleyici, ziyafet) bu düşüşleri yavaşlatır ya da hızlandırır. DOM yok.
import { zorluk } from "./zorluk";
import { _t } from "../i18n";
import type { GameState } from "./state";
import { GAME_ITEMS } from "../content/world";
import { TARIFLER, HAZIR_OCAK, KAMP, tarif, type Tokluk, type Tarif, type Kap } from "../content/yemek";
import { besinEkle } from "./besin";
import { tavanaUy, YEMEK_ENERJI } from "./enerji";

/** Günün saati (gece yarısından dakika): oyunun günü 06:00'da başlar. */
export const saatDk = (s: GameState) => 6 * 60 + s.minute;
/** Oyunun başından mutlak dakika (tok tutma süresi günü aşabilir). */
export const mutlak = (s: GameState) => s.day * 1440 + s.minute;

export interface Ogun { id: "kahvalti" | "ogle" | "aksam"; ad: string; bas: number; son: number; uyari: number }
export const OGUNLER: Ogun[] = [
  { id: "kahvalti", ad: _t("Kahvaltı"), bas: 7 * 60, son: 10 * 60, uyari: 8 * 60 + 30 },
  { id: "ogle", ad: _t("Öğle yemeği"), bas: 11 * 60 + 30, son: 13 * 60 + 30, uyari: 12 * 60 },
  { id: "aksam", ad: _t("Akşam yemeği"), bas: 17 * 60 + 30, son: 20 * 60, uyari: 18 * 60 },
];
/** Şimdi hangi öğünün vakti (yoksa undefined). */
export const ogunVakti = (s: GameState) => OGUNLER.find(o => saatDk(s) >= o.bas && saatDk(s) < o.son);

/** Tokluk türleri: ne kadar tok tutar (dk), o sürede açlık ve enerji ne hızla düşer (1 = olağan). */
export const TOKLUK: Record<Tokluk, { ad: string; tutma: number; aclik: number; enerji: number }> = {
  atistirma: { ad: _t("atıştırma"), tutma: 90, aclik: 1.2, enerji: 1.15 },
  ogun: { ad: _t("öğün"), tutma: 210, aclik: 0.6, enerji: 1 },
  besleyici: { ad: _t("besleyici öğün"), tutma: 330, aclik: 0.45, enerji: 0.85 },
  ziyafet: { ad: _t("ziyafet"), tutma: 420, aclik: 0.35, enerji: 0.75 },
};
const SIRA: Tokluk[] = ["atistirma", "ogun", "besleyici", "ziyafet"];
/** Öğün atlandıysa (vakti geçti, yemedin) bir sonraki yemeğe dek. */
export const ATLANDI = { aclik: 1.15, enerji: 1.1 };

export interface Mide { bitis: number; tur: Tokluk; kalite?: number }
export interface Mutfak {
  tarifler: string[];
  /** Pişmiş yemeğin pişirildiği gün (bozulma için) ve son pişirilişin kalitesi (0–1). */
  taze: Record<string, number>; kalite: Record<string, number>;
  /** Hangi tarif kaç kez yapıldı (el alıştıkça mini oyun kolaylaşır). */
  yapilan: Record<string, number>;
  /** Bugün yenen öğünler. */
  ogunler?: { day: number; yenen: string[] };
  /** Kamp ateşi: nerede, ne zamana dek yanar (mutlak dk). */
  kamp?: { yer: string; bitis: number };
}
export function mutfakOf(s: GameState): Mutfak {
  return (s.mutfak ??= { tarifler: [], taze: {}, kalite: {}, yapilan: {} });
}
export const tokMu = (s: GameState) => !!s.mide && mutlak(s) < s.mide.bitis;
/** Bugün vakti geçmiş ama yenmemiş öğün var mı (en son geçen öğün). */
export function atlananOgun(s: GameState): Ogun | undefined {
  const m = mutfakOf(s); const yenen = m.ogunler?.day === s.day ? m.ogunler.yenen : [];
  const gecen = OGUNLER.filter(o => saatDk(s) >= o.son).pop();
  return gecen && !yenen.includes(gecen.id) ? gecen : undefined;
}
/** Şu anki açlık ve enerji çarpanı. */
export function mideCarpan(s: GameState): { aclik: number; enerji: number } {
  if (tokMu(s)) { const t = TOKLUK[s.mide!.tur]; return { aclik: t.aclik, enerji: t.enerji }; }
  return atlananOgun(s) ? ATLANDI : { aclik: 1, enerji: 1 };
}
/** Bütün açlık düşüşleri buradan geçer. */
export function aciktir(s: GameState, x: number) {
  s.satiety = Math.max(0, s.satiety - Math.max(0, x) * mideCarpan(s).aclik * zorluk(s).aclik);
}
/** Bütün enerji harcamaları buradan geçer (eksi değer dinlenmedir, çarpansız). Sonuç günün enerji tavanını aşmaz (engine/enerji.ts). */
export function yor(s: GameState, x: number) {
  s.energy = x < 0 ? Math.min(100, s.energy - x) : Math.max(0, s.energy - x * mideCarpan(s).enerji * zorluk(s).aclik);
  tavanaUy(s);
}

/** Yiyeceğin tokluk türü: ham yiyecek atıştırmadır; pişmiş yemek kendi türündedir, kötü pişmişse atıştırma. */
export function yiyecekTuru(s: GameState, id: string): Tokluk {
  const g = GAME_ITEMS[id] as { tur?: Tokluk } | undefined;
  const tur = g?.tur ?? "atistirma";
  const k = mutfakOf(s).kalite[id];
  return k !== undefined && k < KALITE.olmus ? "atistirma" : tur;
}
/** Kalite eşikleri: altı yanık/çiğ, olmuş, lezzetli, tam kıvamında. */
export const KALITE = { olmus: 0.25, lezzetli: 0.6, tam: 0.85 } as const;
export function kaliteAdi(k: number): string {
  return k < KALITE.olmus ? _t("yanık") : k < KALITE.lezzetli ? _t("olmuş") : k < KALITE.tam ? _t("lezzetli") : _t("tam kıvamında");
}
/** Kalitenin tok tutma ve besine çarpanı. */
export const kaliteCarpan = (k: number | undefined) => k === undefined ? 1 : k < KALITE.lezzetli ? 0.85 : k < KALITE.tam ? 1 : 1.25;

export interface YemeSonuc { tur: Tokluk; ogun?: Ogun; dakika: number; dusuruldu: boolean }
/** Bir şey yer: tokluk artar, besin yazılır, mide türü ve süresi kurulur. Öğün vaktinin dışında bir kademe düşer. */
export function ye(s: GameState, id: string): YemeSonuc | null {
  if (!s.inventory[id]) return null;
  const g = GAME_ITEMS[id]; if (!g || g.slot !== "Yiyecek") return null;
  s.inventory[id] -= 1; if (s.inventory[id] <= 0) { delete s.inventory[id]; const m = mutfakOf(s); delete m.taze[id]; }
  const k = mutfakOf(s).kalite[id]; const c = kaliteCarpan(k);
  s.satiety = Math.min(100, s.satiety + (g.satiety ?? 10));
  if (g.besin) besinEkle(s, Object.fromEntries(Object.entries(g.besin).map(([a, v]) => [a, v * c])));
  let tur = yiyecekTuru(s, id); const vakit = ogunVakti(s); let dusuruldu = false;
  if (!vakit && tur !== "atistirma") { tur = SIRA[SIRA.indexOf(tur) - 1]; dusuruldu = true; }
  const dakika = Math.round(TOKLUK[tur].tutma * c);
  // tok iken yenen şey: daha iyi tür kalır, süre uzar (atıştırma öğünü bozmaz)
  const eski = tokMu(s) ? s.mide! : undefined;
  const bitis = Math.max(eski?.bitis ?? 0, mutlak(s) + dakika);
  const yeniTur = eski && SIRA.indexOf(eski.tur) > SIRA.indexOf(tur) ? eski.tur : tur;
  s.mide = { bitis, tur: yeniTur, kalite: k };
  if (vakit && tur !== "atistirma") { const m = mutfakOf(s); if (m.ogunler?.day !== s.day) m.ogunler = { day: s.day, yenen: [] }; if (!m.ogunler.yenen.includes(vakit.id)) m.ogunler.yenen.push(vakit.id); }
  s.minute += 15;
  yor(s, -YEMEK_ENERJI[tur]);   // karnı doyan dinlenir (tavana kadar)
  return { tur, ogun: vakit && tur !== "atistirma" ? vakit : undefined, dakika, dusuruldu };
}
/** Zengin sofra: o akşam ziyafet. */
export function ziyafetKur(s: GameState) {
  s.mide = { bitis: mutlak(s) + TOKLUK.ziyafet.tutma, tur: "ziyafet" };
  const v = ogunVakti(s); if (v) { const m = mutfakOf(s); if (m.ogunler?.day !== s.day) m.ogunler = { day: s.day, yenen: [] }; m.ogunler.yenen.push(v.id); }
}

/* ---------- tarifler ---------- */
/** Tarifi öğrenebilir mi: hikâyede o sayfaya ulaşıldı ve öğretenin yanındasın. */
export const tarifAcik = (s: GameState, t: Tarif) => s.story.reached.includes(t.acilis);
export const tarifBilinir = (s: GameState, id: string) => mutfakOf(s).tarifler.includes(id);
export function ogrenilebilir(s: GameState, yer = s.location): Tarif[] {
  return TARIFLER.filter(t => t.yer === yer && tarifAcik(s, t) && !tarifBilinir(s, t.id));
}
export function tarifOgren(s: GameState, id: string): boolean {
  const t = tarif(id); if (!t || !tarifAcik(s, t) || tarifBilinir(s, id) || t.yer !== s.location) return false;
  mutfakOf(s).tarifler.push(id); s.minute += 20; return true;
}

/* ---------- ocak ve kamp ---------- */
export interface Ocak { tur: "hazir" | "kamp" | "ev"; ad: string; ucret: number }
/** Burada yanan bir ocak var mı. */
export function ocakBurada(s: GameState): Ocak | null {
  const h = HAZIR_OCAK[s.location]; if (h) return { tur: "hazir", ad: h.ad, ucret: h.ucret };
  if (s.estate?.house && (s.estate.house as { place?: string }).place === s.location) return { tur: "ev", ad: _t("Evinin ocağı"), ucret: 0 };
  const k = mutfakOf(s).kamp; if (k && k.yer === s.location && mutlak(s) < k.bitis) return { tur: "kamp", ad: _t("Kamp ateşi"), ucret: 0 };
  return null;
}
export function kampKurabilir(s: GameState): { ok: boolean; reason?: string } {
  if (s.journey) return { ok: false, reason: _t("Yoldayken önce bir yerde dur") };
  if (ocakBurada(s)) return { ok: false, reason: _t("Burada zaten ocak var") };
  if ((s.inventory.odun ?? 0) < KAMP.odun) return { ok: false, reason: _t`${KAMP.odun} odun gerekir` };
  if (!s.inventory.cakmak) return { ok: false, reason: _t("Çakmaktaşı gerekir") };
  return { ok: true };
}
export function kampKur(s: GameState): { ok: boolean; reason?: string } {
  const c = kampKurabilir(s); if (!c.ok) return c;
  s.inventory.odun -= KAMP.odun; if (s.inventory.odun <= 0) delete s.inventory.odun;
  s.minute += KAMP.dakika; yor(s, 3);
  mutfakOf(s).kamp = { yer: s.location, bitis: mutlak(s) + KAMP.yanar };
  return { ok: true };
}
/** Pişirmeden önce: tarif, ocak, kap, malzeme, ücret. */
export function pisirebilir(s: GameState, id: string): { ok: boolean; reason?: string; ocak?: Ocak } {
  const t = tarif(id); if (!t) return { ok: false, reason: "?" };
  if (!tarifBilinir(s, id)) return { ok: false, reason: _t("Bu tarifi bilmiyorsun") };
  const o = ocakBurada(s); if (!o) return { ok: false, reason: _t("Burada ocak yok: kamp kur ya da bir ocağa git") };
  if (o.tur === "kamp" && !s.inventory[t.kap]) return { ok: false, reason: _t`Kamp ateşinde ${kapAdi(t.kap)} gerekir` };
  for (const [m, n] of Object.entries(t.malzeme)) if ((s.inventory[m] ?? 0) < n) return { ok: false, reason: _t`${n} ${GAME_ITEMS[m]?.name ?? m} gerekir (${s.inventory[m] ?? 0})` };
  if (s.money < o.ucret) return { ok: false, reason: _t`Ocak ${o.ucret} bakır` };
  return { ok: true, ocak: o };
}
const kapAdi = (k: Kap) => ({ kazan: _t("kazan"), sac: _t("sac"), tava: _t("tava") })[k];
/** El alışkanlığı: tarif yapıldıkça mini oyun kolaylaşır (0–0.3). */
export const elAliskanligi = (s: GameState, id: string) => Math.min(0.3, (mutfakOf(s).yapilan[id] ?? 0) * 0.05);

export interface PisirSonuc { yemek: string; adet: number; kalite: number; ad: string }
/** Pişir: malzeme düşer, zaman geçer, yemek çantaya girer. puan 0–1 (mini oyun). */
export function pisir(s: GameState, id: string, puan: number): PisirSonuc | { error: string } {
  const c = pisirebilir(s, id); if (!c.ok) return { error: c.reason ?? "" };
  const t = tarif(id)!; const m = mutfakOf(s);
  for (const [k, n] of Object.entries(t.malzeme)) { s.inventory[k] -= n; if (s.inventory[k] <= 0) delete s.inventory[k]; }
  s.money -= c.ocak!.ucret;
  s.minute += t.dakika; yor(s, 4); aciktir(s, t.dakika / 60 * 2);
  const kalite = Math.max(0, Math.min(1, puan));
  // yanık yemek yarı porsiyon
  const adet = kalite < KALITE.olmus ? Math.max(1, Math.floor(t.porsiyon / 2)) : t.porsiyon;
  s.inventory[t.yemek] = (s.inventory[t.yemek] ?? 0) + adet;
  m.taze[t.yemek] = s.day; m.kalite[t.yemek] = kalite; m.yapilan[id] = (m.yapilan[id] ?? 0) + 1;
  return { yemek: t.yemek, adet, kalite, ad: kaliteAdi(kalite) };
}
/** Satın alınan pişmiş yemek bugün pişmiş sayılır. */
export function tazeIsaretle(s: GameState, id: string) {
  const g = GAME_ITEMS[id] as { dayanim?: number } | undefined;
  if (g?.dayanim) { const m = mutfakOf(s); m.taze[id] ??= s.day; if (m.kalite[id] === undefined) m.kalite[id] = 0.7; }
}
/** Uykuda: dayanma süresi geçen yemekler bozulur. Bozulanların adları döner. */
export function bozulmaGunu(s: GameState): string[] {
  const m = mutfakOf(s); const out: string[] = [];
  for (const [id, gun] of Object.entries(m.taze)) {
    const d = (GAME_ITEMS[id] as { dayanim?: number } | undefined)?.dayanim ?? 99;
    if (s.day - gun >= d && s.inventory[id]) { out.push(GAME_ITEMS[id]?.name ?? id); delete s.inventory[id]; delete m.taze[id]; delete m.kalite[id]; }
    else if (!s.inventory[id]) delete m.taze[id];
  }
  return out;
}
