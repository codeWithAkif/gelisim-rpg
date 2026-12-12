// Kadim yardım: ahdin son savaşında, can azalınca ahdin karşı tarafı (kargalar, yaşlı ardıç, göl, bölük, sürü…) bir kez yetişir.
// Büyünün kendi etkisini (engine/magic.ts SPELL_FX) bütün düşmanlara bedelsiz uygular: karga gözleri kapatır, sarmaşık bağlar,
// su ve kılıç sersemletir, ninni yavaşlatır, yıldırım ve alev yakar.
// Kural tek yerde: altıgen savaş (combat.ts) ve barikat (siege.ts) buradan okur; gizlenerek başlayan savaş altıgene düşer.
import { AHIT_YARDIM, type KadimYardim } from "../content/ahitler";
import { SPELL_FX } from "./magic";

/** Can bu oranın altına inince yardım gelir. */
export const KADIM_ESIK = 0.4;
/** Altıgen savaşta etkinin süresi (tur). */
export const KADIM_TUR = 3;
/** Barikatta etkinin süresi (saniye). */
export const KADIM_SN = 4.5;
/** Yakan yardımın (yıldırım, alev) her düşmana vuruşu. */
export const KADIM_HASAR = 9;

export const kadimOf = (gorev?: string): KadimYardim | undefined => gorev ? AHIT_YARDIM[gorev] : undefined;
/** Yardım şimdi gelir mi: bir kez, can eşiğin altına inmiş ama ölmemişken; ya da en geç son düşman kalınca
 * (iyi dövüşen oyuncu da karşı tarafın yetiştiğini görsün: kalan = ayaktaki ve gelecek düşman, toplam = savaşın düşman sayısı). */
export const kadimGelir = (hp: number, maxHp: number, geldi: boolean | undefined, kalan = 99, toplam = 0) =>
  !geldi && hp > 0 && (hp <= maxHp * KADIM_ESIK || (toplam > 1 && kalan === 1));

/** Büyünün etkisinden yardımın etkisi: tur sayıları altıgen savaş içindir (barikat saniyeye çevirir). */
export interface KadimEtki { kor?: number; bag?: number; ser?: number; yavas?: number; hasar?: number }
export function kadimEtki(spell: string): KadimEtki {
  const fx = SPELL_FX[spell] ?? {}; const e: KadimEtki = {};
  if (fx.blind) e.kor = KADIM_TUR;
  if (fx.root) e.bag = KADIM_TUR;
  if (fx.stun || fx.push) e.ser = 2;
  if (fx.slow) { e.yavas = KADIM_TUR + 1; if (fx.slow >= 4) e.ser = Math.max(e.ser ?? 0, 1); }   // ninni: önce donar, sonra ağırlaşır
  if (fx.chain || fx.ignite) e.hasar = KADIM_HASAR;
  return e;
}
