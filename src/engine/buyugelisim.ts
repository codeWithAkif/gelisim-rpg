// Büyü gelişimi: her büyü kullandıkça kendi seviyesini atlar (Sv1–4); seviye atlayınca yeni bir yetenek açılır.
// Kural tek yerde: dört savaş sahnesi (altıgen, barikat, nöbet, harabe) yalnız bu dosyadaki işlevleri çağırır.
// Ayrıntı: docs/buyu-gelisimi.md
import { _t } from "../i18n";
import type { GameState } from "./state";
import { spellSequence } from "./synthesis";
import { dovmeBuyu, dovmeEslesme } from "./tattoo";
import { ahitGuc } from "./ahit";

export const ESIK = [0, 10, 30, 70, 140];       // Sv1..Sv5 için gereken puan (Sv5 yalnız beşinci yeteneği olan büyüde: ateş duvarı)
export const SV_MAX = 5;
export const SV_GUC = 0.05;                     // her seviye +%5 güç
export const SV_DOLMA = 0.05;                   // her seviye -%5 dolma süresi
export type Yetenek = "cift" | "iki_hedef" | "patlama" | "serbest" | "halka" | "kalici" | "zincir1" | "zincir2" | "catal" | "genis" | "uzun" | "yavas" | "yayilan";
export interface YetenekBilgi { id: Yetenek; ad: string; not: string }
const Y: Record<Yetenek, YetenekBilgi> = {
  cift: { id: "cift", ad: _t("Peş peşe iki"), not: _t("Büyü art arda iki kez çıkar; ikincisi %60 güçte.") },
  iki_hedef: { id: "iki_hedef", ad: _t("İki hedef"), not: _t("İkinci büyü en yakın başka düşmana gider.") },
  patlama: { id: "patlama", ad: _t("Patlama"), not: _t("Çarptığı yerde alan hasarı verir, çevreyi tutuşturur.") },
  serbest: { id: "serbest", ad: _t("Serbest çizim"), not: _t("Duvarı düz değil, eğri ve kıvrık çizebilirsin.") },
  halka: { id: "halka", ad: _t("Halka"), not: _t("Kapalı bir daire çizersen çevrende halka olur.") },
  kalici: { id: "kalici", ad: _t("Kalıcı"), not: _t("Süresi iki katına çıkar; geçen düşman etkilenir.") },
  zincir1: { id: "zincir1", ad: _t("+1 sıçrama"), not: _t("Zincir bir düşman daha atlar.") },
  zincir2: { id: "zincir2", ad: _t("+2 sıçrama"), not: _t("Zincir iki düşman daha atlar.") },
  catal: { id: "catal", ad: _t("Çatallanma"), not: _t("Her sıçramada iki kola ayrılır.") },
  genis: { id: "genis", ad: _t("Geniş"), not: _t("Etki alanı %35 büyür.") },
  uzun: { id: "uzun", ad: _t("Uzun süre"), not: _t("Etki süresi %50 uzar.") },
  yayilan: { id: "yayilan", ad: _t("Ateş halkası"), not: _t("Çizdiğin halka yerinde genişleyerek büyür; geçtiği düşmanı yakar, sonunda yanan çember kalır.") },
  yavas: { id: "yavas", ad: _t("Ağır etki"), not: _t("Yavaşlatma ve sersemletme iki kat sürer.") },
};
/** Büyünün Sv2, Sv3, Sv4 yetenekleri: imza büyülerde özel, gerisinde biçime göre. */
export function yetenekler(id: string): YetenekBilgi[] {
  const form = spellSequence(id)?.form ?? (id.includes("duvar") ? "duvar" : id.includes("top") ? "top" : "");
  const ozel: Record<string, Yetenek[]> = { ates_topu: ["cift", "iki_hedef", "patlama"], sy_el_ates_duvar: ["serbest", "halka", "kalici", "yayilan"], simsek_zinciri: ["zincir1", "zincir2", "catal"] };
  const aile: Record<string, Yetenek[]> = { top: ["cift", "iki_hedef", "patlama"], firlat: ["cift", "iki_hedef", "patlama"], duvar: ["serbest", "halka", "kalici"], zincir: ["zincir1", "zincir2", "catal"], akinti: ["genis", "yavas", "uzun"], perde: ["uzun", "genis", "yavas"] };
  return (ozel[id] ?? aile[form] ?? ["genis", "uzun", "yavas"]).map(k => Y[k]);
}
export const buyuPuan = (s: GameState, id: string) => s.buyuPuan?.[id] ?? 0;
export function svOf(puan: number): number { let sv = 1; for (let i = 1; i < ESIK.length; i++) if (puan >= ESIK[i]) sv = i + 1; return sv; }
/** Büyünün en üst seviyesi: yeteneği kadar (çoğunda Sv4, ateş duvarında Sv5). */
export const svMax = (id: string) => yetenekler(id).length + 1;
/** Büyünün puanından seviyesi, kendi tavanıyla. */
export const svBuyu = (id: string, puan: number) => Math.min(svOf(puan), svMax(id));
export const buyuSv = (s: GameState, id: string) => svBuyu(id, buyuPuan(s, id));
/** Seviyenin açtığı yetenekler (Sv2'den başlar). */
export const acikYetenek = (s: GameState, id: string): Yetenek[] => yetenekler(id).slice(0, buyuSv(s, id) - 1).map(y => y.id);
export const yetenekVar = (s: GameState, id: string, y: Yetenek) => acikYetenek(s, id).includes(y);
/** Büyünün gücü: seviyesi, dövmesi ve tamamlanan ahdi (engine/ahit.ts). */
export const buyuGuc = (s: GameState, id: string) => (1 + SV_GUC * (buyuSv(s, id) - 1)) * dovmeBuyu(s, id) * ahitGuc(s, id);
export const buyuDolma = (s: GameState, id: string) => 1 - SV_DOLMA * (buyuSv(s, id) - 1);
/** Bir atış kaydeder; temiz çizim (kalite ≥ 0,8) çift puan. Seviye atlarsa bekleyen kartlara yazar. */
export function buyuKaydet(s: GameState, id: string, kalite?: number, adet = 1): number | undefined {
  s.buyuPuan ??= {}; const once = svBuyu(id, s.buyuPuan[id] ?? 0);
  s.buyuPuan[id] = (s.buyuPuan[id] ?? 0) + adet * (dovmeEslesme(s, id).tam ? 2 : 1) * (kalite !== undefined && kalite >= 0.8 ? 2 : 1);
  const sonra = svBuyu(id, s.buyuPuan[id]);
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
