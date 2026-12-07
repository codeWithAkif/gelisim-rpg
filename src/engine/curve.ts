// Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu.
// Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu değiştirmez. Testler ve bot, gerçek oyunun eğriye uyup uymadığını buradan denetler.
import { toplamDovmeGuc } from "./tattoo";
import type { Config } from "./config";
import type { GameState } from "./state";
import { effectiveAttr } from "./derived";

/** Hedef eğri: [zorluk, güç], görev 1..32. G12 kolay yol, G17–19 güç kaybı, G20–22 mikro ilerleme, G23 gerçek güç.
 *  Kayıp sırasında dünya bekler: zorluk G16'daki 16'da durur, güç 8'e iner (fark en çok −8; eski tabloda −14, bot 12 koşudan 0–2 çıkıyordu). */
export const EGRI: readonly (readonly [number, number])[] = [
  [4, 1], [4, 1], [4, 1], [4, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 6], [9, 7], [10, 7], [11, 14],
  [12, 14], [13, 15], [15, 15], [16, 15], [16, 11], [16, 10], [16, 8], [16, 9], [17, 10], [18, 14], [21, 30], [22, 30],
  [23, 30], [24, 30], [25, 30], [26, 30], [27, 31], [28, 31], [29, 32], [31, 32],
];
export const GOREV_SAYISI = EGRI.length;
const sinir = (g: number) => Math.max(1, Math.min(GOREV_SAYISI, Math.round(g)));
/** Yeni görev numarası (1..49) → eğri tablosundaki eski sıra (1..32). Bölüm 1'in tanışma görevleri eski 1–4 arasına yayılır; kıvılcım eski 6, mektup eski 8. */
export function egriNo(g: number): number {
  const n = Math.round(g);
  if (n <= 16) return 1 + Math.floor((n - 1) / 5);
  if (n === 17) return 6;
  if (n <= 24) return 7;
  if (n === 25) return 8;
  return n - 17;
}
export const hedefZorluk = (g: number) => EGRI[sinir(egriNo(g)) - 1][0];
export const hedefGuc = (g: number) => EGRI[sinir(egriNo(g)) - 1][1];
/** Güç − zorluk: eksiyse oyun öndedir (zor), artıysa oyuncu öndedir. */
export const hedefFark = (g: number) => hedefGuc(g) - hedefZorluk(g);

/** Güç endeksine giren savaş özellikleri; ortalama 10'da güç 1, 60'ta ~31. (Dövme ve rün gelince buraya eklenir.) */
export const GUC_OZELLIKLERI = ["kilic", "refleks", "bacak", "okculuk"] as const;
export const GUC_OLCEK = 0.6;
/** G19–22 mikro ilerlemeler: Ardıç bölümünde her adım küçük bir güç getirir (düşüşten sonra toparlanma). */
export const MIKRO: Record<string, number> = { d_varis: 1, d_kul: 2, d_yaren: 3 };
export const DON_MIKRO = 6;   // ilk dengeli DÖN atışı (G22): 8 → 14
export const mikroGuc = (s: GameState) => Object.entries(MIKRO).reduce((a, [id, v]) => a + ((s.story?.reached ?? []).includes(id) ? v : 0), 0) + (s.story?.flags.don_ilk !== undefined ? DON_MIKRO : 0);
/** Oyuncunun güç endeksi (eğri ölçeğinde): savaş özelliklerinin ortalaması. Henüz hikâyeye bağlı sıçramalar (dövme, kilit) yok. */
export function oyuncuGucu(cfg: Config, s: GameState): number {
  const ort = GUC_OZELLIKLERI.reduce((a, id) => a + (effectiveAttr(cfg, s, id) || 10), 0) / GUC_OZELLIKLERI.length;
  return Math.max(1, 1 + (ort - 10) * GUC_OLCEK + toplamDovmeGuc(s) + mikroGuc(s));
}
/** 49 görev: sıra numarası = dizi sırası + 1. `tas` ilgili ana kilometre taşı (content/story.ts). Bölüm 1 artık 25 görev (Taşpınar akışı); G17 ilk kıvılcım. G26+ eski 9+ numaralarının +17 kaymış halidir. */
export interface Gorev { no: number; ad: string; tas: string; bolum: 1 | 2 | 3 | 4; yeni?: boolean }
const G = (ad: string, tas: string, bolum: 1 | 2 | 3 | 4, yeni = false): Omit<Gorev, "no"> => ({ ad, tas, bolum, ...(yeni ? { yeni } : {}) });
const B1 = [
  ["Taşpınar'a varış", "varis"], ["İlk iş", "ilk_is"], ["Donmuş kuzu", "donmus_kuzu"], ["Sürünün bekçisi", "suru"], ["Annenin izi", "iz"],
  ["Soğuyan fırın", "t_firin"], ["Donan oluk", "t_degirmen"], ["Lonca'nın iğneleri", "t_demir"], ["Mor mürekkep", "t_boya"], ["Çeşme oluğu", "t_dulger"], ["Kaybolan keçi", "t_keci"],
  ["El merhemi", "t_otlar"], ["Sayım günü", "t_pazar"], ["Sayımcının defteri", "t_un"], ["Veli'nin barikatı", "t_barikat"], ["Gece gezintisi", "t_gece"],
  ["İlk kıvılcım", "kivilcim"], ["Ateş ve kurt", "ates_kurt"], ["Köyün konuşması", "t_fisilti"], ["Kurtlar nereden geliyor?", "kurt_izi"], ["Donmuş karaca", "donmus_av"],
  ["Öksüz yavru", "kopek"], ["Kazık yontmak", "t_hazirlik"], ["Sürünün başı", "suru_basi"], ["Annenin mektubu", "mektup"],
] as const;
export const GOREVLER: readonly Gorev[] = ([
  ...B1.map(([ad, tas]) => G(ad, tas, 1)),
  G("Karaçam", "k_varis", 2), G("Kar tanesi mührü", "k_muhur", 2), G("İşaretli arabalar", "k_tebesir", 2), G("Selim'in sözü", "k_selim", 2), G("Su", "k_derya", 2), G("Annem yaşıyor", "k_defter", 2),
  G("Kar geçidi", "a_gecit", 3), G("Kalenin içinde", "a_iceride", 3), G("Gizli merdiven", "a_merdiven", 3), G("Annem", "a_anne", 3), G("Soğuk Ocak", "a_ocak", 3),
  G("Ardıç", "d_varis", 4), G("O gece", "d_kul", 4), G("Sazın sahibi", "d_yaren", 4), G("Dehlizin ağzı", "d_saray", 4), G("Ocak'ın kalbi", "d_bahar", 4),
  G("Defterin planı", "e_kayit", 4, true), G("Kurtların sebebi", "e_hesap", 4, true), G("Derinin altındaki yazı", "e_sungur", 4, true), G("Kendi rünün", "e_kendi", 4, true),
  G("Sungur'un planı", "e_plan", 4, true), G("Aramızda", "e_kanit", 4, true), G("Final seçimi", "e_final", 4, true), G("Sonrası", "e_sonra", 4, true),
] as Omit<Gorev, "no">[]).map((g, i) => ({ ...g, no: i + 1 }));
/** Hikâyede şimdiki görev numarası (1..49): ulaşılmış en ileri görevin taşı. */
export function gorevNo(s: GameState): number {
  const r = s.story?.reached ?? []; let n = 1; for (const g of GOREVLER) if (r.includes(g.tas)) n = g.no; return n;
}

/** Düşman canına çarpan (dört sahne aynı): zorluk hedefi her görevde biraz artar (4 → 1.0). G23'ten sonra eski, düşük kademeli yerler belirgin kolaylaşır (kolaylaşma hissi). */
/** Sürü baskısı (dört sahne aynı): oyuncunun yanında başka bir kurt varken ısıran kurdun isabeti bu kadar artar (biri oyalar, öbürü ısırır).
 *  Yalnız bir yandaş sayılır: üç kurt sarınca etki katlanmaz (Akyele savaşı yenilebilir kalsın). */
export const SURU_ISABET = 8;
export const suruIsabet = (yanda: number) => SURU_ISABET * Math.min(1, yanda);
/** Kurt ısırığı kanatır (gerçekçilik: tek ısırık öldürmez ama kan kaybettirir): her ısırık `isirik` kadar kanama biriktirir (en çok `tavan`); altıgen savaşta her tur, barikatta her `saniye`de 1 can gider. Dört sahne bu sayıları okur. */
export const KANAMA = { isirik: 2, tavan: 6, saniye: 3 };
/** Zırh kanamayı keser: her 3 koruma bir kanama payını tutar (deri takım ~1, zincir zırh hiç kanatmaz). */
export const kanamaPayi = (zirh: number) => Math.max(0, KANAMA.isirik - Math.floor(zirh / 3));
/** Kurt kol ve bacağa saldırır: zırh ısırığı en çok yarıya indirir (yoksa deri takımla kurt 1 vurur). */
export const ZIRH_TABAN = 0.5;
export const zirhliIsirik = (ham: number, zirh: number) => Math.max(Math.ceil(ham * ZIRH_TABAN), ham - zirh);
/** Arkadan dalma: iki kurt oyuncunun iki ayrı yanındaysa (biri önden oyalar) arkadaki ısırığın isabeti ve hasarı artar. Ağaca ya da kayaya yaslanan oyuncuya arkadan dalınmaz (yalnız altıgen savaş). */
export const ARKADAN = { isabet: 12, hasar: 1.3 };
export const ZORLUK_ADIM = 0.015, KOLAY_CARPAN = 0.7, KOLAY_GOREV = 23;
/** Erken zayıflık kaldırıldı (oyuncu geri bildirimi: baştaki kurt savaşları çok kolaydı): ERKEN_ZAYIF = 1, kurtlar baştan tam güçte. Kanca, ileride yeniden ayar için duruyor. */
export const ERKEN_ZAYIF = 1, ERKEN_SON = 17;
export const erkenCarpan = (g: number) => g >= ERKEN_SON ? 1 : ERKEN_ZAYIF + (1 - ERKEN_ZAYIF) * (g - 1) / (ERKEN_SON - 1);
export function zorlukOlcek(s: GameState, tier = 3): number {
  const g = gorevNo(s); const z = (1 + ZORLUK_ADIM * (hedefZorluk(g) - hedefZorluk(1))) * erkenCarpan(g);
  return egriNo(g) >= KOLAY_GOREV && tier <= 2 ? z * KOLAY_CARPAN : z;
}

/** Güç endeksi savaşta hissedilsin: can ve silah hasarı güç endeksiyle artar (başlangıçta 1.0, G23'te ~+35%). Dört sahne aynı fonksiyonu okur. */
export const GUC_HISSI = 0.03;
export const gucCarpan = (cfg: Config, s: GameState) => 1 + GUC_HISSI * Math.max(0, oyuncuGucu(cfg, s) - 1);
