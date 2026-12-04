// Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu.
// Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu değiştirmez. Testler ve bot, gerçek oyunun eğriye uyup uymadığını buradan denetler.
import { toplamDovmeGuc } from "./tattoo";
import type { Config } from "./config";
import type { GameState } from "./state";
import { effectiveAttr } from "./derived";

/** Hedef eğri: [zorluk, güç], görev 1..32. G12 kolay yol, G17–19 güç kaybı, G20–22 mikro ilerleme, G23 gerçek güç. */
export const EGRI: readonly (readonly [number, number])[] = [
  [4, 1], [4, 1], [4, 1], [4, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 6], [9, 7], [10, 7], [11, 14],
  [12, 14], [13, 15], [15, 15], [16, 15], [17, 10], [18, 9], [19, 5], [20, 6], [20, 8], [20, 14], [21, 30], [22, 30],
  [23, 30], [24, 30], [25, 30], [26, 30], [27, 31], [28, 31], [29, 32], [31, 32],
];
export const GOREV_SAYISI = EGRI.length;
const sinir = (g: number) => Math.max(1, Math.min(GOREV_SAYISI, Math.round(g)));
export const hedefZorluk = (g: number) => EGRI[sinir(g) - 1][0];
export const hedefGuc = (g: number) => EGRI[sinir(g) - 1][1];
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
/** 32 görev: sıra numarası = dizi sırası + 1. `tas` ilgili ana kilometre taşı (content/story.ts); yeni olanlar (G25+) Faz 7'de yazılır, o zamana dek gerçek taş yoktur. */
export interface Gorev { no: number; ad: string; tas: string; bolum: 1 | 2 | 3 | 4; yeni?: boolean }
const G = (ad: string, tas: string, bolum: 1 | 2 | 3 | 4, yeni = false): Omit<Gorev, "no"> => ({ ad, tas, bolum, ...(yeni ? { yeni } : {}) });
export const GOREVLER: readonly Gorev[] = ([
  G("Taşpınar'a varış", "varis", 1), G("İlk iş", "ilk_is", 1), G("Donmuş kuzu", "donmus_kuzu", 1), G("Sürünün bekçisi", "suru", 1), G("Annenin izi", "iz", 1),
  G("İlk kıvılcım", "kivilcim", 1), G("Ateş ve kurt", "ates_kurt", 1), G("Annenin mektubu", "mektup", 1),
  G("Karaçam", "k_varis", 2), G("Kar tanesi mührü", "k_muhur", 2), G("İşaretli arabalar", "k_tebesir", 2), G("Selim'in sözü", "k_selim", 2), G("Su", "k_derya", 2), G("Annem yaşıyor", "k_defter", 2),
  G("Kar geçidi", "a_gecit", 3), G("Kalenin içinde", "a_iceride", 3), G("Gizli merdiven", "a_merdiven", 3), G("Annem", "a_anne", 3), G("Soğuk Ocak", "a_ocak", 3),
  G("Ardıç", "d_varis", 4), G("O gece", "d_kul", 4), G("Sazın sahibi", "d_yaren", 4), G("Dehlizin ağzı", "d_saray", 4), G("Bahar", "d_bahar", 4),
  G("Kayıt defteri", "e_kayit", 4, true), G("Lonca'nın hesabı", "e_hesap", 4, true), G("Sungur'un izi", "e_sungur", 4, true), G("Kendi rünün", "e_kendi", 4, true),
  G("Sungur'un planı", "e_plan", 4, true), G("Kanıt", "e_kanit", 4, true), G("Final seçimi", "e_final", 4, true), G("Sonrası", "e_sonra", 4, true),
] as Omit<Gorev, "no">[]).map((g, i) => ({ ...g, no: i + 1 }));
/** Hikâyede şimdiki görev numarası (1..32): ulaşılmış en ileri görevin taşı. */
export function gorevNo(s: GameState): number {
  const r = s.story?.reached ?? []; let n = 1; for (const g of GOREVLER) if (r.includes(g.tas)) n = g.no; return n;
}

/** Düşman canına çarpan (dört sahne aynı): zorluk hedefi her görevde biraz artar (4 → 1.0). G23'ten sonra eski, düşük kademeli yerler belirgin kolaylaşır (kolaylaşma hissi). */
export const ZORLUK_ADIM = 0.015, KOLAY_CARPAN = 0.7, KOLAY_GOREV = 23;
export function zorlukOlcek(s: GameState, tier = 3): number {
  const g = gorevNo(s); const z = 1 + ZORLUK_ADIM * (hedefZorluk(g) - hedefZorluk(1));
  return g >= KOLAY_GOREV && tier <= 2 ? z * KOLAY_CARPAN : z;
}

/** Güç endeksi savaşta hissedilsin: can ve silah hasarı güç endeksiyle artar (başlangıçta 1.0, G23'te ~+35%). Dört sahne aynı fonksiyonu okur. */
export const GUC_HISSI = 0.03;
export const gucCarpan = (cfg: Config, s: GameState) => 1 + GUC_HISSI * Math.max(0, oyuncuGucu(cfg, s) - 1);
