// Güç ve zorluk eğrisi (docs/gelistirme-plani.md): 32 görev boyunca oyuncunun gücü ile oyunun zorluğu.
// Bu dosya hedef tabloyu ve ölçüm yardımcılarını verir; oyunu değiştirmez. Testler ve bot, gerçek oyunun eğriye uyup uymadığını buradan denetler.
import { _t } from "../i18n";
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
/** Yeni görev numarası (1..52) → eğri tablosundaki eski sıra (1..32). Bölüm 1'in tanışma görevleri eski 1–4 arasına yayılır; kıvılcım eski 6, mektup eski 8.
 *  Ara görevler (`ara`, Bölüm 3'ün hikâye görevleri) eğride yer kaplamaz: bir önceki görevin sırasını alır, sonrakiler kaymaz. */
export function egriNo(g: number): number {
  const n = Math.round(g) - GOREVLER.filter(x => x.ara && x.no <= Math.round(g)).length;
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
/** 52 görev: sıra numarası = dizi sırası + 1. `tas` ilgili ana kilometre taşı (content/story.ts). Bölüm 1 artık 25 görev (Taşpınar akışı); G17 ilk kıvılcım.
 *  G26+ eski 9+ numaralarının +17 kaymış halidir; Bölüm 3'ün üç ara görevi (`ara`) eğride yer kaplamaz (egriNo). */
export interface Gorev { no: number; ad: string; tas: string; bolum: 1 | 2 | 3 | 4; yeni?: boolean; ara?: boolean }
const G = (ad: string, tas: string, bolum: 1 | 2 | 3 | 4, yeni = false): Omit<Gorev, "no"> => ({ ad, tas, bolum, ...(yeni ? { yeni } : {}) });
const ARA = (ad: string, tas: string, bolum: 1 | 2 | 3 | 4): Omit<Gorev, "no"> => ({ ad, tas, bolum, ara: true });
const B1 = [
  [_t("Taşpınar'a varış"), "varis"], [_t("İlk iş"), "ilk_is"], [_t("Donmuş kuzu"), "donmus_kuzu"], [_t("Sürünün bekçisi"), "suru"], [_t("Annenin izi"), "iz"],
  [_t("Soğuyan fırın"), "t_firin"], [_t("Donan oluk"), "t_degirmen"], [_t("Lonca'nın iğneleri"), "t_demir"], [_t("Mor mürekkep"), "t_boya"], [_t("Çeşme oluğu"), "t_dulger"], [_t("Kaybolan keçi"), "t_keci"],
  [_t("El merhemi"), "t_otlar"], [_t("Sayım günü"), "t_pazar"], [_t("Sayımcının defteri"), "t_un"], [_t("Veli'nin barikatı"), "t_barikat"], [_t("Gece gezintisi"), "t_gece"],
  [_t("İlk kıvılcım"), "kivilcim"], [_t("Ateş ve kurt"), "ates_kurt"], [_t("Köyün konuşması"), "t_fisilti"], [_t("Kurtlar nereden geliyor?"), "kurt_izi"], [_t("Donmuş karaca"), "donmus_av"],
  [_t("Öksüz yavru"), "kopek"], [_t("Kazık yontmak"), "t_hazirlik"], [_t("Sürünün başı"), "suru_basi"], [_t("Annenin mektubu"), "mektup"],
] as const;
export const GOREVLER: readonly Gorev[] = ([
  ...B1.map(([ad, tas]) => G(ad, tas, 1)),
  G(_t("Karaçam"), "k_varis", 2), G(_t("Kar tanesi mührü"), "k_muhur", 2), G(_t("İşaretli arabalar"), "k_tebesir", 2), G(_t("Selim'in sözü"), "k_selim", 2), G("Su", "k_derya", 2), G(_t("Annem yaşıyor"), "k_defter", 2),
  G(_t("Kar geçidi"), "a_gecit", 3), G(_t("Kalenin içinde"), "a_iceride", 3), ARA(_t("Beyin sofrası"), "a_sofra", 3), ARA(_t("Aşağı köy"), "a_koy", 3),
  G(_t("Gizli merdiven"), "a_merdiven", 3), G(_t("Annem"), "a_anne", 3), ARA(_t("Defterin sesi"), "a_ses", 3), G(_t("Soğuk Ocak"), "a_ocak", 3),
  G(_t("Ardıç"), "d_varis", 4), G(_t("O gece"), "d_kul", 4), G(_t("Sazın sahibi"), "d_yaren", 4), G(_t("Dehlizin ağzı"), "d_saray", 4), G(_t("Ocak'ın kalbi"), "d_bahar", 4),
  G(_t("Defterin planı"), "e_kayit", 4, true), G(_t("Kurtların sebebi"), "e_hesap", 4, true), G(_t("Derinin altındaki yazı"), "e_sungur", 4, true), G(_t("Kendi rünün"), "e_kendi", 4, true),
  G(_t("Sungur'un planı"), "e_plan", 4, true), G(_t("Aramızda"), "e_kanit", 4, true), G(_t("Final seçimi"), "e_final", 4, true), G(_t("Sonrası"), "e_sonra", 4, true),
] as Omit<Gorev, "no">[]).map((g, i) => ({ ...g, no: i + 1 }));
/** Hikâyede şimdiki görev numarası (1..52): ulaşılmış en ileri görevin taşı. */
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
/** Erken zayıflık: ilk görevlerde düşman canı %70'ten başlar, G17'de (ilk kıvılcım) tam güce varır. Oyuncu geri bildirimi: ilk kurt savaşı (2 kurt, mera) Güz'de iyi oyuncuya ~%17, Kış'ta ~%4 şans bırakıyordu;
 *  0.7 ile ~%47 ve ~%27 (bot ölçümü, mini oyun 0.7). Dört sahne zorlukOlcek üzerinden aynı çarpanı okur. */
export const ERKEN_ZAYIF = 0.7, ERKEN_SON = 17;
export const erkenCarpan = (g: number) => g >= ERKEN_SON ? 1 : ERKEN_ZAYIF + (1 - ERKEN_ZAYIF) * (g - 1) / (ERKEN_SON - 1);
export function zorlukOlcek(s: GameState, tier = 3): number {
  const g = gorevNo(s); const z = (1 + ZORLUK_ADIM * (hedefZorluk(g) - hedefZorluk(1))) * erkenCarpan(g);
  return egriNo(g) >= KOLAY_GOREV && tier <= 2 ? z * KOLAY_CARPAN : z;
}

/** Güç endeksi savaşta hissedilsin: can ve silah hasarı güç endeksiyle artar (başlangıçta 1.0, G23'te ~+35%). Dört sahne aynı fonksiyonu okur. */
export const GUC_HISSI = 0.03;
export const gucCarpan = (cfg: Config, s: GameState) => 1 + GUC_HISSI * Math.max(0, oyuncuGucu(cfg, s) - 1);
