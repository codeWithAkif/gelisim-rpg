// Rün düellosu (yan oyun; çizim ui/duello-view.ts): Derya'nın sarnıcındaki su aynasında eski Ölçerlerin gölgeleriyle sıra sıra düello.
// Elinde rün kartları var; her kart bir madde (ateş, su…) ve bir biçim (Hilal: vur, Yatay çizgi: koru). Kartı oynamak için işaretlerini çizersin,
// çizimin ne kadar iyiyse büyü o kadar güçlü. Gölge ne yapacağını önceden gösterir; sen ona göre karşılık verirsin.
// Maddeler bir halka: şimşek suyu, su ateşi, ateş ayazı, ayaz havayı, hava toprağı, toprak şimşeği yener.
// Bir koşu beş düello; her yengiden sonra üç ödülden birini seçersin. Saf kural; DOM yok.
import { _t } from "../i18n";
import type { Rng } from "./rng";
import type { GameState } from "./state";

export type Unsur = "ates" | "su" | "toprak" | "hava" | "ayaz" | "simsek";
export const UNSURLAR: Unsur[] = ["ates", "su", "toprak", "hava", "ayaz", "simsek"];
/** Kim kimi yener (halka). */
export const YENER: Record<Unsur, Unsur> = { simsek: "su", su: "ates", ates: "ayaz", ayaz: "hava", hava: "toprak", toprak: "simsek" };
export const yener = (a: Unsur, b: Unsur) => YENER[a] === b;
/** Maddenin işareti (gesture.ts RUNES) ve biçimin işareti. */
export const UNSUR_RUN: Record<Unsur, string> = { ates: "el_ates", su: "el_su", toprak: "el_toprak", hava: "el_hava", ayaz: "el_ayaz", simsek: "el_simsek" };
export const TUR_RUN = { vur: "f_top", koru: "f_duvar" } as const;
export const UNSUR_AD: Record<Unsur, string> = { ates: _t("Ateş"), su: _t("Su"), toprak: _t("Toprak"), hava: _t("Hava"), ayaz: _t("Ayaz"), simsek: _t("Şimşek") };

export type KartTur = "vur" | "koru";
export interface Kart { id: number; unsur: Unsur; tur: KartTur; guc: number }
export interface Kalkan { unsur: Unsur; deger: number }
export interface Niyet { tur: "vur" | "koru" | "guclen"; unsur: Unsur; guc: number }
export interface Golge { id: string; ad: string; unvan: string; can: number; desen: Niyet[]; laf: string }
/** Bütün koşu boyunca kalan: deste, can, ustalık, kaçıncı düello. */
export interface DKosu { deste: Kart[]; can: number; max: number; usta: number; sira: number; nextId: number; bitti: boolean }
export interface Duello {
  golge: Golge; can: number; max: number; kalkan: Kalkan | null; guc: number; niyetNo: number;
  el: Kart[]; cekme: Kart[]; atilan: Kart[]; kut: number; benKalkan: Kalkan | null; tur: number;
  sonuc: "kazandi" | "yenildi" | null; olay: DOlay[];
}
/** Görünüş için: ne oldu (çizim sırayla oynatır). */
export type DOlay = { k: "vur"; kim: "ben" | "golge"; dmg: number; carpan: number; kalkanaGitti: number } | { k: "koru"; kim: "ben" | "golge"; kalkan: Kalkan }
  | { k: "guclen"; guc: number } | { k: "dagildi" } | { k: "yansit"; dmg: number } | { k: "kirildi"; kim: "ben" | "golge" };

export const KUT = 3, EL = 4, KOSU_CAN = 36, DUELLO_SAYI = 5, ESIK = 0.3;
/** Çizim kalitesi (0–1) büyünün gücünü çarpar: dağılan büyü (ESIK altı) boşa gider. */
export const cizimCarpan = (q: number) => q < ESIK ? 0 : 0.4 + 0.9 * Math.min(1, q);

/** Gölgelerin desenindeki güç bu katla büyür, canları da (denge: tools/duello-denge.ts). */
export const GOLGE_GUC = 1.4, GOLGE_CAN = 1.5;
const N = (tur: Niyet["tur"], unsur: Unsur, guc: number): Niyet => ({ tur, unsur, guc: tur === "guclen" ? guc : Math.round(guc * GOLGE_GUC) });
export const GOLGELER: Golge[] = [
  { id: "cirak", ad: _t("Çırak gölgesi"), unvan: _t("ateşi yeni tanıyan"), can: 26, laf: _t("Ben de bir zamanlar senin gibi çizerdim."),
    desen: [N("vur", "ates", 6), N("koru", "ates", 4), N("vur", "ates", 7)] },
  { id: "kalfa", ad: _t("Kalfa gölgesi"), unvan: _t("suyla toprağı karıştıran"), can: 32, laf: _t("Su yolunu bulur. Sen bulabilecek misin?"),
    desen: [N("vur", "su", 6), N("koru", "toprak", 6), N("vur", "toprak", 7), N("guclen", "su", 2)] },
  { id: "ayaz", ad: _t("Ayaz kalfası"), unvan: _t("soğuğu sabırla örer"), can: 34, laf: _t("Acele eden donar."),
    desen: [N("koru", "ayaz", 8), N("vur", "ayaz", 8), N("vur", "hava", 6), N("guclen", "ayaz", 2), N("vur", "ayaz", 9)] },
  { id: "simsek", ad: _t("Şimşek ustası"), unvan: _t("hızlı ve öfkeli"), can: 36, laf: _t("Gök bir kez çakar. İkincisine sen kalmazsın."),
    desen: [N("vur", "simsek", 8), N("koru", "simsek", 7), N("vur", "hava", 6), N("guclen", "simsek", 2), N("vur", "simsek", 10)] },
  { id: "derin", ad: _t("Sınav ustası"), unvan: _t("bütün maddeleri bilen"), can: 48, laf: _t("Her işaretin bir karşılığı var. Benimkilerin de."),
    desen: [N("vur", "ates", 9), N("koru", "su", 9), N("vur", "toprak", 10), N("guclen", "hava", 3), N("vur", "ayaz", 11), N("vur", "simsek", 12)] },
];

/** Koşu başı: bildiğin maddelerden deste (her biri bir vur bir koru), az bilen ateşle tamamlar. */
export function kosuBaslat(bilinen: string[]): DKosu {
  const u = UNSURLAR.filter(x => bilinen.includes(UNSUR_RUN[x])); if (!u.includes("ates")) u.unshift("ates");
  const k: DKosu = { deste: [], can: KOSU_CAN, max: KOSU_CAN, usta: 0, sira: 0, nextId: 1, bitti: false };
  for (const x of u) { k.deste.push({ id: k.nextId++, unsur: x, tur: "vur", guc: 6 }, { id: k.nextId++, unsur: x, tur: "koru", guc: 6 }); }
  while (k.deste.length < 6) k.deste.push({ id: k.nextId++, unsur: u[k.deste.length % u.length], tur: k.deste.length % 2 ? "koru" : "vur", guc: 5 });
  return k;
}
const karistir = <T>(a: T[], rng: Rng) => { for (let i = a.length - 1; i > 0; i--) { const j = rng.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function cek(d: Duello, n: number, rng: Rng) {
  for (let i = 0; i < n; i++) { if (!d.cekme.length) { d.cekme = karistir(d.atilan, rng); d.atilan = []; } const c = d.cekme.pop(); if (c) d.el.push(c); }
}
export function duelloBaslat(k: DKosu, rng: Rng): Duello {
  const g = GOLGELER[Math.min(k.sira, GOLGELER.length - 1)];
  const can = Math.round(g.can * GOLGE_CAN); const d: Duello = { golge: g, can, max: can, kalkan: null, guc: 0, niyetNo: 0, el: [], cekme: karistir(k.deste.map(c => ({ ...c })), rng), atilan: [], kut: KUT, benKalkan: null, tur: 1, sonuc: null, olay: [] };
  cek(d, EL, rng); return d;
}
export const niyet = (d: Duello): Niyet => { const n = d.golge.desen[d.niyetNo % d.golge.desen.length]; return n.tur === "vur" ? { ...n, guc: n.guc + d.guc } : n; };
/** Bir vuruş kalkana çarpar: karşı madde kalkanı deler (×1,5), yenilen madde kalkana takılır (×0,25), aynı ya da ilgisiz kalkan değeri kadar emer. */
export function carp(dmg: number, unsur: Unsur, kalkan: Kalkan | null): { can: number; kalkan: Kalkan | null; carpan: number; emilen: number; yansit: number } {
  if (!kalkan) return { can: dmg, kalkan: null, carpan: 1, emilen: 0, yansit: 0 };
  if (yener(unsur, kalkan.unsur)) return { can: Math.round(dmg * 1.5), kalkan: null, carpan: 1.5, emilen: 0, yansit: 0 };
  if (yener(kalkan.unsur, unsur)) return { can: 0, kalkan, carpan: 0, emilen: dmg, yansit: Math.round(dmg * 0.5) };
  const e = Math.min(kalkan.deger, dmg); const kal = kalkan.deger - e;
  return { can: dmg - e, kalkan: kal > 0 ? { ...kalkan, deger: kal } : null, carpan: 1, emilen: e, yansit: 0 };
}
/** Kartı oyna (q: çizim kalitesi). Kut biter ya da kart elde yoksa false. */
export function kartOyna(k: DKosu, d: Duello, kartId: number, q: number): boolean {
  if (d.sonuc || d.kut <= 0) return false; const i = d.el.findIndex(c => c.id === kartId); if (i < 0) return false;
  const c = d.el.splice(i, 1)[0]; d.atilan.push(c); d.kut--;
  const m = cizimCarpan(q); if (!m) { d.olay.push({ k: "dagildi" }); return true; }
  const guc = Math.round(c.guc * m * (1 + k.usta * 0.1));
  if (c.tur === "koru") { d.benKalkan = d.benKalkan?.unsur === c.unsur ? { unsur: c.unsur, deger: d.benKalkan.deger + guc } : { unsur: c.unsur, deger: guc }; d.olay.push({ k: "koru", kim: "ben", kalkan: d.benKalkan }); return true; }
  const r = carp(guc, c.unsur, d.kalkan); const kirildi = d.kalkan && !r.kalkan; d.kalkan = r.kalkan; d.can = Math.max(0, d.can - r.can);
  d.olay.push({ k: "vur", kim: "ben", dmg: r.can, carpan: r.carpan, kalkanaGitti: r.emilen }); if (kirildi) d.olay.push({ k: "kirildi", kim: "golge" });
  if (r.yansit) { k.can = Math.max(0, k.can - r.yansit); d.olay.push({ k: "yansit", dmg: r.yansit }); }
  if (d.can <= 0) d.sonuc = "kazandi"; else if (k.can <= 0) d.sonuc = "yenildi";
  return true;
}
/** Turu bitir: gölge niyetini yapar, sonra yeni el. Senin kalkanın gölgenin vuruşunu karşılar; karşı maddeyse vuruşun yarısı ona döner. */
export function turBitir(k: DKosu, d: Duello, rng: Rng) {
  if (d.sonuc) return; const n = niyet(d); d.kalkan = null;   // gölgenin kalkanı bir tur dayanır
  if (n.tur === "vur") { const r = carp(n.guc, n.unsur, d.benKalkan); const kirildi = d.benKalkan && !r.kalkan; d.benKalkan = r.kalkan; k.can = Math.max(0, k.can - r.can);
    d.olay.push({ k: "vur", kim: "golge", dmg: r.can, carpan: r.carpan, kalkanaGitti: r.emilen }); if (kirildi) d.olay.push({ k: "kirildi", kim: "ben" });
    if (r.yansit) { d.can = Math.max(0, d.can - r.yansit); d.olay.push({ k: "yansit", dmg: r.yansit }); } }
  else if (n.tur === "koru") { d.kalkan = { unsur: n.unsur, deger: n.guc }; d.olay.push({ k: "koru", kim: "golge", kalkan: d.kalkan }); }
  else { d.guc += n.guc; d.olay.push({ k: "guclen", guc: n.guc }); }
  d.niyetNo++; d.tur++; d.benKalkan = null;   // kalkanın da yalnız bir vuruşa dayanır
  if (d.can <= 0) { d.sonuc = "kazandi"; return; } if (k.can <= 0) { d.sonuc = "yenildi"; return; }
  d.atilan.push(...d.el); d.el = []; d.kut = KUT; cek(d, EL, rng);
}

/* ---------- ödül ve koşunun sonu ---------- */
export type Odul = { k: "kart"; kart: Omit<Kart, "id"> } | { k: "sifa"; n: number } | { k: "usta" } | { k: "guclendir"; unsur: Unsur };
/** Sıradaki gölgenin en çok vurduğu madde ve onu yenen madde (ödül kartı çoğunlukla buna karşı gelir: hazırlanabilesin). */
export function siradakiKarsi(k: DKosu): { golge: Golge; unsur: Unsur; karsi: Unsur } | null {
  const g = GOLGELER[k.sira]; if (!g) return null; const say: Partial<Record<Unsur, number>> = {};
  for (const n of g.desen) if (n.tur === "vur") say[n.unsur] = (say[n.unsur] ?? 0) + n.guc;
  const unsur = (Object.entries(say).sort((a, b) => b[1] - a[1])[0]?.[0] ?? g.desen[0].unsur) as Unsur;
  return { golge: g, unsur, karsi: UNSURLAR.find(x => YENER[x] === unsur)! };
}
/** Yengiden sonra üç ödül: yeni bir kart (çoğunlukla sıradaki gölgeye karşı kalkan), şifa, ustalık ya da bir maddeyi güçlendirme. */
export function odulSecenek(k: DKosu, g: Golge, rng: Rng): Odul[] {
  const sk = siradakiKarsi(k); const gu = g.desen.map(n => n.unsur);
  const u = sk && rng.next() < 0.75 ? sk.karsi : rng.next() < 0.5 ? gu[rng.int(0, gu.length - 1)] : UNSURLAR[rng.int(0, UNSURLAR.length - 1)];
  const varUnsur = [...new Set(k.deste.map(c => c.unsur))];
  return [{ k: "kart", kart: { unsur: u, tur: sk && u === sk.karsi ? "koru" : rng.next() < 0.5 ? "vur" : "koru", guc: 7 } }, { k: "sifa", n: 14 },
    rng.next() < 0.5 ? { k: "usta" } : { k: "guclendir", unsur: varUnsur[rng.int(0, varUnsur.length - 1)] }];
}
export function odulAl(k: DKosu, o: Odul) {
  if (o.k === "kart") k.deste.push({ id: k.nextId++, ...o.kart });
  else if (o.k === "sifa") k.can = Math.min(k.max, k.can + o.n);
  else if (o.k === "usta") k.usta++;
  else for (const c of k.deste) if (c.unsur === o.unsur) c.guc += 2;
}
/** Düello bitti: yengide sıradaki gölgeye geçilir (canın kalır), yenilgide ya da beşincide koşu biter. */
export function duelloSonu(k: DKosu, d: Duello) { if (d.sonuc === "kazandi") { k.sira++; if (k.sira >= DUELLO_SAYI) k.bitti = true; } else k.bitti = true; }
/** Kayda yalnız rekor yazılır: en çok kaç gölge yendin, kaç koşu. */
export function duelloKaydet(s: GameState, k: DKosu): { rekor: boolean } {
  const r = (s.duello ??= { enIyi: 0, kosu: 0 }); const rekor = k.sira > r.enIyi; r.kosu++; r.enIyi = Math.max(r.enIyi, k.sira); return { rekor };
}
