// Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır.
// Kural tek yerde: dört savaş sahnesi (altıgen, barikat, nöbet, harabe) yalnız bu dosyadaki işlevleri çağırır.
// Ayrıntı: docs/buyu-gelisimi.md
import type { GameState } from "./state";
import { spellSequence } from "./synthesis";
import { dovmeBuyu, dovmeEslesme } from "./tattoo";

export const ESIK = [0, 10, 30, 70];            // Sv1..Sv4 için gereken puan
export const SV_MAX = 4;
export const SV_GUC = 0.05;                     // her seviye +%5 güç
export const SV_DOLMA = 0.05;                   // her seviye -%5 dolma süresi
export type Yetenek = "cift" | "iki_hedef" | "patlama" | "serbest" | "halka" | "kalici" | "zincir1" | "zincir2" | "catal" | "genis" | "uzun" | "yavas";
export interface YetenekBilgi { id: Yetenek; ad: string; not: string }
const Y: Record<Yetenek, YetenekBilgi> = {
  cift: { id: "cift", ad: "Peş peşe iki", not: "Büyü art arda iki kez çıkar; ikincisi %60 güçte." },
  iki_hedef: { id: "iki_hedef", ad: "İki hedef", not: "İkinci büyü en yakın başka düşmana gider." },
  patlama: { id: "patlama", ad: "Patlama", not: "Çarptığı yerde alan hasarı verir, çevreyi tutuşturur." },
  serbest: { id: "serbest", ad: "Serbest çizim", not: "Duvarı düz değil, eğri ve kıvrık çizebilirsin." },
  halka: { id: "halka", ad: "Halka", not: "Kapalı bir daire çizersen çevrende halka olur." },
  kalici: { id: "kalici", ad: "Kalıcı", not: "Süresi iki katına çıkar; geçen düşman etkilenir." },
  zincir1: { id: "zincir1", ad: "+1 sıçrama", not: "Zincir bir düşman daha atlar." },
  zincir2: { id: "zincir2", ad: "+2 sıçrama", not: "Zincir iki düşman daha atlar." },
  catal: { id: "catal", ad: "Çatallanma", not: "Her sıçramada iki kola ayrılır." },
  genis: { id: "genis", ad: "Geniş", not: "Etki alanı %35 büyür." },
  uzun: { id: "uzun", ad: "Uzun süre", not: "Etki süresi %50 uzar." },
  yavas: { id: "yavas", ad: "Ağır etki", not: "Yavaşlatma ve sersemletme iki kat sürer." },
};
/** Büyünün Sv2, Sv3, Sv4 yetenekleri: imza büyülerde özel, gerisinde biçime göre. */
export function yetenekler(id: string): YetenekBilgi[] {
  const form = spellSequence(id)?.form ?? (id.includes("duvar") ? "duvar" : id.includes("top") ? "top" : "");
  const ozel: Record<string, Yetenek[]> = { ates_topu: ["cift", "iki_hedef", "patlama"], simsek_zinciri: ["zincir1", "zincir2", "catal"] };
  const aile: Record<string, Yetenek[]> = { top: ["cift", "iki_hedef", "patlama"], firlat: ["cift", "iki_hedef", "patlama"], duvar: ["serbest", "halka", "kalici"], zincir: ["zincir1", "zincir2", "catal"], akinti: ["genis", "yavas", "uzun"], perde: ["uzun", "genis", "yavas"] };
  return (ozel[id] ?? aile[form] ?? ["genis", "uzun", "yavas"]).map(k => Y[k]);
}
export const buyuPuan = (s: GameState, id: string) => s.buyuPuan?.[id] ?? 0;
export function svOf(puan: number): number { let sv = 1; for (let i = 1; i < ESIK.length; i++) if (puan >= ESIK[i]) sv = i + 1; return sv; }
export const buyuSv = (s: GameState, id: string) => svOf(buyuPuan(s, id));
/** Seviyenin açtığı yetenekler (Sv2'den başlar). */
export const acikYetenek = (s: GameState, id: string): Yetenek[] => yetenekler(id).slice(0, buyuSv(s, id) - 1).map(y => y.id);
export const yetenekVar = (s: GameState, id: string, y: Yetenek) => acikYetenek(s, id).includes(y);
export const buyuGuc = (s: GameState, id: string) => (1 + SV_GUC * (buyuSv(s, id) - 1)) * dovmeBuyu(s, id);
export const buyuDolma = (s: GameState, id: string) => 1 - SV_DOLMA * (buyuSv(s, id) - 1);
/** Bir atış kaydeder; temiz çizim (kalite ≥ 0,8) çift puan. Seviye atlarsa bekleyen kartlara yazar. */
export function buyuKaydet(s: GameState, id: string, kalite?: number, adet = 1): number | undefined {
  s.buyuPuan ??= {}; const once = svOf(s.buyuPuan[id] ?? 0);
  s.buyuPuan[id] = (s.buyuPuan[id] ?? 0) + adet * (dovmeEslesme(s, id).tam ? 2 : 1) * (kalite !== undefined && kalite >= 0.8 ? 2 : 1);
  const sonra = svOf(s.buyuPuan[id]);
  if (sonra > once) { (s.buyuKart ??= []).push(`${id}:${sonra}`); return sonra; }
  return undefined;
}
/** Savaş sahnelerinin kullandığı sayaç: sahne sonunda buyuBosalt ile deftere işlenir. */
export function buyuSay(kayit: Record<string, number>, id: string, kalite?: number) { kayit[id] = (kayit[id] ?? 0) + (kalite !== undefined && kalite >= 0.8 ? 2 : 1); }
export function buyuBosalt(s: GameState, kayit: Record<string, number> | undefined) { for (const [id, k] of Object.entries(kayit ?? {})) buyuKaydet(s, id, undefined, k); }

/** Akıntı, perde ve zincir yeteneklerinin sayıları (dört sahnede aynı). */
export const GENIS_R = 1.35, UZUN_SURE = 1.5, YAVAS_SURE = 2;
export const zincirEk = (yet: Yetenek[]) => (yet.includes("zincir2") ? 2 : yet.includes("zincir1") ? 1 : 0) + (yet.includes("catal") ? 2 : 0);
export const alanKat = (yet: Yetenek[]) => (yet.includes("genis") ? GENIS_R : 1);
export const sureKat = (yet: Yetenek[]) => (yet.includes("uzun") ? UZUN_SURE : 1);
export const etkiKat = (yet: Yetenek[]) => (yet.includes("yavas") ? YAVAS_SURE : 1);
