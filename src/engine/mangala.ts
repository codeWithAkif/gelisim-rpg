// Mangala: Anadolu'nun taş ve kuyu oyunu (yan oyun; çizim ui/mangala-view.ts). Saf kural, yapay zekâ ve sonuç; DOM yok.
// Tahta: 0–5 senin kuyuların (soldan sağa), 6 senin hazinen, 7–12 rakibin kuyuları (onun solundan sağına), 13 rakibin hazinesi.
// Taşlar saat yönünün tersine dağılır: kuyular → kendi hazinen → rakip kuyuları; rakibin hazinesi atlanır.
// Kurallar: kuyudaki bütün taşları al; birini aynı kuyuya bırak, kalanı birer birer dağıt (tek taş varsa yanına geçer).
//  · Son taş kendi hazinene düşerse bir kez daha oynarsın.
//  · Son taş rakibin kuyusunu çift yaparsa o kuyunun hepsi senin.
//  · Son taş kendi boş kuyuna düşerse ve karşısında taş varsa ikisi de senin.
//  · Bir yanın kuyuları boşalınca oyun biter; kuyuları boşalan, öbür yandaki taşları da alır. Hazinesi dolu olan kazanır.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { DAY_MINUTES, addRep, log } from "./state";
import { applyGain, type GainReport } from "./progression";
import { yor } from "./yemek";
import type { Rng } from "./rng";


export const KUYU = 6, BASTA = 4, HAZINE: [number, number] = [6, 13];
export interface Mangala { k: number[]; sira: 0 | 1; bitti: boolean }
/** Hamlenin olayları (çizim taşları teker teker düşürür): kaldır, düş, topla, tekrar, bitiş. */
export type MOlay = { t: "kaldir"; i: number; n: number } | { t: "dus"; i: number } | { t: "topla"; kuyular: number[]; hazine: number; n: number; neden: "cift" | "bos" | "bitis" }
  | { t: "tekrar" };

export const mangalaBaslat = (ilk: 0 | 1 = 0): Mangala => ({ k: Array.from({ length: 14 }, (_, i) => i === 6 || i === 13 ? 0 : BASTA), sira: ilk, bitti: false });
const yan = (p: 0 | 1) => p === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
const sahibi = (i: number): 0 | 1 => i < 7 ? 0 : 1;
export const karsi = (i: number) => 12 - i;
/** Oynanabilir kuyular (sıradakinin dolu kuyuları). */
export const hamleler = (t: Mangala) => t.bitti ? [] : yan(t.sira).filter(i => t.k[i] > 0);

/** Bir hamle: yeni tahta ve olaylar. Geçersizse null. */
export function oyna(t0: Mangala, i: number): { t: Mangala; olay: MOlay[] } | null {
  if (t0.bitti || sahibi(i) !== t0.sira || i === 6 || i === 13 || t0.k[i] <= 0) return null;
  const t: Mangala = { k: t0.k.slice(), sira: t0.sira, bitti: false }, p = t.sira, olay: MOlay[] = [];
  let n = t.k[i]; t.k[i] = 0; olay.push({ t: "kaldir", i, n });
  let j = i;
  if (n === 1) j = (i + 1) % 14; else { t.k[i]++; olay.push({ t: "dus", i }); n--; j = (i + 1) % 14; }
  for (; ; j = (j + 1) % 14) { if (j === HAZINE[1 - p]) continue; t.k[j]++; olay.push({ t: "dus", i: j }); if (--n === 0) break; }
  const hz = HAZINE[p]; let tekrar = false;
  if (j === hz) tekrar = true;
  else if (sahibi(j) !== p && t.k[j] % 2 === 0) { const m = t.k[j]; t.k[j] = 0; t.k[hz] += m; olay.push({ t: "topla", kuyular: [j], hazine: hz, n: m, neden: "cift" }); }
  else if (sahibi(j) === p && t.k[j] === 1 && t.k[karsi(j)] > 0) { const m = 1 + t.k[karsi(j)]; t.k[j] = 0; t.k[karsi(j)] = 0; t.k[hz] += m; olay.push({ t: "topla", kuyular: [j, karsi(j)], hazine: hz, n: m, neden: "bos" }); }
  // bitiş: bir yan boşaldıysa, boşalan yan öbür yandaki taşları alır
  for (const q of [p, 1 - p] as (0 | 1)[]) if (yan(q).every(x => t.k[x] === 0)) {
    const ob = yan((1 - q) as 0 | 1).filter(x => t.k[x] > 0), m = ob.reduce((a, x) => a + t.k[x], 0);
    for (const x of ob) t.k[x] = 0; t.k[HAZINE[q]] += m; if (m) olay.push({ t: "topla", kuyular: ob, hazine: HAZINE[q], n: m, neden: "bitis" });
    t.bitti = true; return { t, olay };
  }
  if (tekrar) olay.push({ t: "tekrar" }); else t.sira = (1 - p) as 0 | 1;
  return { t, olay };
}
/** Bitti ise kazanan (0 sen, 1 rakip, -1 berabere). */
export const kazanan = (t: Mangala): 0 | 1 | -1 | null => !t.bitti ? null : t.k[6] > t.k[13] ? 0 : t.k[13] > t.k[6] ? 1 : -1;

/* ---------- yapay zekâ ---------- */
/** Rakibin tarzı: ileriyi kaç hamle tarar, ne sıklıkla dalgınlık eder, kuyusunda taş biriktirmeyi ne kadar sever. */
export interface Tarz { derinlik: number; hata: number; biriktir: number; acgozlu: number }
function deger(t: Mangala, p: 0 | 1, tz: Tarz): number {
  if (t.bitti) { const f = t.k[HAZINE[p]] - t.k[HAZINE[1 - p]]; return f > 0 ? 1000 + f : f < 0 ? -1000 + f : 0; }
  const kendi = yan(p).reduce((a, x) => a + t.k[x], 0), ob = yan((1 - p) as 0 | 1).reduce((a, x) => a + t.k[x], 0);
  return t.k[HAZINE[p]] - t.k[HAZINE[1 - p]] + tz.biriktir * (kendi - ob);
}
function ara(t: Mangala, d: number, a: number, b: number, p: 0 | 1, tz: Tarz): number {
  if (d === 0 || t.bitti) return deger(t, p, tz);
  const hs = hamleler(t); const max = t.sira === p;
  let en = max ? -Infinity : Infinity;
  for (const i of hs) { const r = oyna(t, i)!; const v = ara(r.t, d - 1, a, b, p, tz);
    if (max) { en = Math.max(en, v); a = Math.max(a, v); } else { en = Math.min(en, v); b = Math.min(b, v); } if (b <= a) break; }
  return en;
}
/** Sıradakinin seçtiği kuyu. Açgözlü rakip anında alacağı taşa ayrıca değer verir; dalgın anında rastgele oynar. */
export function mangalaSec(t: Mangala, tz: Tarz, rng: Rng): number {
  const hs = hamleler(t); if (hs.length <= 1 || rng.next() < tz.hata) return hs[rng.int(0, hs.length - 1)];
  const p = t.sira; let en = -Infinity, sec = hs[0];
  for (const i of hs) { const r = oyna(t, i)!; const anlik = r.t.k[HAZINE[p]] - t.k[HAZINE[p]];
    const v = ara(r.t, tz.derinlik - 1, -Infinity, Infinity, p, tz) + tz.acgozlu * anlik + rng.next() * 0.01;
    if (v > en) { en = v; sec = i; } }
  return sec;
}

/* ---------- masalar ve rakipler ---------- */
export interface Rakip { id: string; yer: string; bolge: string; tarzAd: string; tarz: Tarz; bahis: number; laf: Record<"basla" | "aldi" | "verdi" | "tekrar" | "kazandi" | "yenildi", string[]> }
export const RAKIPLER: Rakip[] = [
  { id: "ayse", yer: "koy_meydani", bolge: "taspinar", tarzAd: _t("telaşlı"), tarz: { derinlik: 1, hata: 0.35, biriktir: 0, acgozlu: 0.5 }, bahis: 2, laf: {
    basla: [_t("Çeşme başında bir el, kimseye zararı yok."), _t("Ben bu oyunu kocamdan öğrendim, o da hep yenilirdi.")],
    aldi: [_t("Aha! Bunu görmedin değil mi?")], verdi: [_t("Dur dur, o kuyuyu ben sayamamıştım.")], tekrar: [_t("Bir daha benim sıram, değil mi? Öyleymiş.")],
    kazandi: [_t("Muhtarlık boşuna değil evlat.")], yenildi: [_t("Sen bunu birinden öğrenmişsin. Kimden?")] } },
  { id: "selim", yer: "karacam_han", bolge: "karacam", tarzAd: _t("açgözlü"), tarz: { derinlik: 2, hata: 0.12, biriktir: 0, acgozlu: 1.5 }, bahis: 10, laf: {
    basla: [_t("Tüccar her masada kazanır. Bahsini koy."), _t("Kor taşı değil ama taş taştır.")],
    aldi: [_t("Kâr kâr üstüne."), _t("Önüne bırakılanı almamak ayıptır.")], verdi: [_t("Bu kadarı sermaye. Geri gelir.")], tekrar: [_t("Kervan durmaz, bir daha oynuyorum.")],
    kazandi: [_t("Hesap tuttu. Bakırını say.")], yenildi: [_t("Bugün piyasa senden yana. Yarın görürüz.")] } },
  { id: "yaren", yer: "karacam_han", bolge: "karacam", tarzAd: _t("sabırlı"), tarz: { derinlik: 5, hata: 0.06, biriktir: 0.25, acgozlu: 0 }, bahis: 5, laf: {
    basla: [_t("Handa gece uzun. Acele etme."), _t("Her yolcu bir hikâye bırakır; sen de bir oyun bırak.")],
    aldi: [_t("Taşlar beklemeyi bilene gelir.")], verdi: [_t("Al bakalım. Bir sonraki elde konuşuruz.")], tekrar: [_t("Bir taş daha.")],
    kazandi: [_t("Yolcular hep acele eder. Hanın kazancı oradan.")], yenildi: [_t("İyi oynadın. Çorban benden.")] } },
  { id: "gulizar", yer: "ayaz_mutfak", bolge: "ayazkale", tarzAd: _t("tuzakçı"), tarz: { derinlik: 7, hata: 0, biriktir: 0.1, acgozlu: 0 }, bahis: 5, laf: {
    basla: [_t("Kazan kaynayana dek bir el. Az konuşurum, çok sayarım.")],
    aldi: [_t("Gördün mü? Ben üç hamle önce gördüm.")], verdi: [_t("Al onu. Yemin içinde olta var.")], tekrar: [_t("Hm.")],
    kazandi: [_t("Kalede herkes kaybeder bana. Üzülme.")], yenildi: [_t("Sen... iyi sayıyorsun. Bunu kimseye söyleme.")] } },
];
export const rakip = (id: string) => RAKIPLER.find(r => r.id === id);
export const masaRakipleri = (yer: string) => RAKIPLER.filter(r => r.yer === yer);
export const MANGALA_DAKIKA = 30;
export const mangalaKayit = (s: GameState) => s.mangala ?? { galip: {}, oyun: {} };
/** Masaya oturulabilir mi; bahis en çok rakibin bahsi ve cebindeki kadar. */
export function mangalaOturur(s: GameState, rk: Rakip): { ok: boolean; reason?: string } {
  if (s.location !== rk.yer) return { ok: false, reason: _t("Oraya git") };
  if (s.journey) return { ok: false, reason: _t("Yoldayken olmaz") };
  if (s.energy < 5) return { ok: false, reason: _t("Çok yorgunsun") };
  if (DAY_MINUTES - s.minute < MANGALA_DAKIKA) return { ok: false, reason: _t("Bugün buna vakit kalmadı") };
  return { ok: true };
}
export const bahisSecenek = (s: GameState, rk: Rakip) => [0, 1, 2, 5, 10].filter(b => b <= rk.bahis && b <= s.money);
/** Bitiş: süre ve yorgunluk; bahis el değiştirir; kafa ve insan okuma gelişir. Bir rakibi ilk yenişinde yöre seni konuşur. */
export function mangalaBitir(cfg: Config, s: GameState, rk: Rakip, t: Mangala, bahis: number): { gains: GainReport; para: number; ilk: boolean; sonuc: 0 | 1 | -1 } {
  const gains: GainReport = {}; const sonuc = kazanan(t) ?? 1;   // yarıda bırakılan oyun yenilgidir
  s.minute = Math.min(DAY_MINUTES, s.minute + MANGALA_DAKIKA); yor(s, 4);
  const k = sonuc === 0 ? 1 : sonuc === -1 ? 0.7 : 0.45, zor = 0.6 + rk.tarz.derinlik * 0.1;
  applyGain(cfg, s, "taktik", 0.35 * k * zor, gains); applyGain(cfg, s, "analiz", 0.25 * k * zor, gains);
  applyGain(cfg, s, "hafiza", 0.15 * k, gains); applyGain(cfg, s, "insan_okuma", 0.12 * k, gains);
  const para = sonuc === 0 ? bahis : sonuc === 1 ? -Math.min(bahis, s.money) : 0; s.money += para;
  const m = (s.mangala ??= { galip: {}, oyun: {} }); m.oyun[rk.id] = (m.oyun[rk.id] ?? 0) + 1;
  const ilk = sonuc === 0 && !m.galip[rk.id]; if (sonuc === 0) m.galip[rk.id] = (m.galip[rk.id] ?? 0) + 1;
  if (ilk) { addRep(s, rk.bolge, "taninirlik", 1); addRep(s, rk.bolge, "saygi", 1); log(s, _t("Mangalada ilk kez yendin; masadakiler adını konuştu."), "quest"); }
  return { gains, para, ilk, sonuc };
}
