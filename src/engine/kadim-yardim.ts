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
/** Can eşiğin altında mı (ölmemişken): yardım beklemeden yetişir. */
export const kadimDusuk = (hp: number, maxHp: number) => hp > 0 && hp <= maxHp * KADIM_ESIK;
/** Geriye uyumlu: bir kez, can eşiğin altındayken. */
export const kadimGelir = (hp: number, maxHp: number, geldi: boolean | undefined) => !geldi && kadimDusuk(hp, maxHp);

/* Son savaşın akışı (ikisinde de aynı):
 *  0. ilk takım (görevin düşmanları) ile dövüşülür;
 *  1. ilk takım bitince haritanın iki karşı kenarından birer takım daha gelir (TAKVIYE kişi, ilk takımın türünden);
 *  2. biraz sonra (altıgende KADIM_GECIKME_TUR düşman turu, barikatta KADIM_GECIKME_SN) ya da can eşiğin altına inince
 *     karşı taraf bir yandan gelir, önce birinci takıma saldırır: büyünün etkisi + kaçarlar;
 *  3. bir sonraki düşman turunda (barikatta KADIM_ARA_SN sonra) öbür takıma: onlar da kaçar. Savaş kurtarılarak biter.
 *  İlk takımla dövüşürken can eşiğin altına inerse karşı taraf o takımı kovar; sonra yine takviye gelir. */
export const TAKVIYE = 3;
export const KADIM_GECIKME_TUR = 1;
export const KADIM_GECIKME_SN = 6;
export const KADIM_ARA_SN = 2.5;
export type KadimEvre = 0 | 1 | 2 | 3;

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
