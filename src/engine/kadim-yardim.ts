// Kadim yardım: ahdin son savaşında, can azalınca ahdin karşı tarafı (kargalar, yaşlı ardıç) bir kez yetişir.
// Büyünün kendi etkisini bütün düşmanlara bedelsiz uygular: karga sürüsü gözleri kapatır, sarmaşık yere bağlar.
// Kural tek yerde: altıgen savaş (combat.ts) ve barikat (siege.ts) buradan okur; gizlenerek başlayan savaş altıgene düşer.
import { AHIT_YARDIM, type KadimYardim } from "../content/ahitler";

/** Can bu oranın altına inince yardım gelir. */
export const KADIM_ESIK = 0.4;
/** Altıgen savaşta etkinin süresi (tur). */
export const KADIM_TUR = 3;
/** Barikatta etkinin süresi (saniye). */
export const KADIM_SN = 4.5;

export const kadimOf = (gorev?: string): KadimYardim | undefined => gorev ? AHIT_YARDIM[gorev] : undefined;
/** Yardım şimdi gelir mi: bir kez, can eşiğin altına inmiş ama ölmemişken. */
export const kadimGelir = (hp: number, maxHp: number, geldi: boolean | undefined) => !geldi && hp > 0 && hp <= maxHp * KADIM_ESIK;
