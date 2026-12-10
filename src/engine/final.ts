// Final ve sonrası: kanıtlar, büyük seçimler ve final seçimi dünyada kalıcı iz bırakır. Saf kural dosyası (DOM yok).
// Sahne seçimleri hikâye bayrağı olarak kaydedilir (ui/app.ts onChoice → engine/secim.ts). Bu dosya bayraklardan sonucu okur.
//  - Kanıt: finalde Sungur'un üç iddiasına doğru kanıtı göstermek (kanit_N_dogru). Ayazkale'deki sofradan alınan
//    mektup (sofra_mektup) dördüncü kanıt sayılır. İKNA_ESIK kadar doğru kanıt kalabalığı inandırır (ikna_tamam).
//  - "Borcu herkese yay" ancak kalabalık inandıysa seçilebilir: borcu paylaşacak olanlar önce sana inanmalı.
//  - Sonrası: her final yolu ve her doğru kanıt oyunda bir kuralı değiştirir (borç erimesi, kurt eşiği, pazar fiyatı).
import { _t } from "../i18n";
import type { GameState } from "./state";

type Bayraklar = Record<string, number>;
export type FinalYol = "ertele" | "hesap" | "yay";
export const KANITLAR = ["kanit_1_dogru", "kanit_2_dogru", "kanit_3_dogru"] as const;
/** Kalabalığı inandırmak için gereken doğru kanıt (sofradan alınan mektup dahil, en çok 4). */
export const IKNA_ESIK = 2;

const var_ = (f: Bayraklar, k: string) => f[k] !== undefined;
export const dogruKanit = (f: Bayraklar) => KANITLAR.filter(k => var_(f, k)).length;
/** İkna: doğru kanıtlar ve Ayazkale'de Sungur'un emriyle yazılmış mektup. */
export const ikna = (f: Bayraklar) => dogruKanit(f) + (var_(f, "sofra_mektup") ? 1 : 0);
export const inandilar = (f: Bayraklar) => ikna(f) >= IKNA_ESIK;
export function finalYol(f: Bayraklar): FinalYol | undefined {
  return var_(f, "final_yay") ? "yay" : var_(f, "final_hesap") ? "hesap" : var_(f, "final_ertele") ? "ertele" : undefined;
}

/* ---------- sonrası: kalıcı kurallar ---------- */
const sonra = (s: GameState) => s.story ? finalYol(s.story.flags) : undefined;
/** Borcun günlük erimesine çarpan. Ertele: Ocak yanıyor, kırağı geri geliyor (yarı). Rün kanıtı: okulun çocukları her gün biraz ısı geri veriyor (+yarım). */
export function borcErimeCarpan(s: GameState): number {
  const y = sonra(s); if (!y) return 1;
  return (y === "ertele" ? 0.5 : 1) + (var_(s.story.flags, "kanit_2_dogru") ? 0.5 : 0);
}
/** Büyünün yazdığı borca çarpan. Yay: üçüncü bağ borcu herkese paylaştırır (yarı). */
export const borcYazCarpan = (s: GameState) => sonra(s) === "yay" ? 0.5 : 1;
/** Kurt gelen sahnelerde fazladan kurt bu borç kademesinden başlar. Kendi hesabına yazınca kurtlar dağa döner: bir kademe geç gelir. */
export const kurtKademe = (s: GameState) => sonra(s) === "hesap" ? 3 : 2;
/** Pazarda alış fiyatına çarpan. Kayıt kanıtı: Lonca'nın on iki yılı açığa çıktı, Lonca payı kalktı (Lonca üyeliği gibi, üst üste binmez).
 *  Yay, kayıtlar gösterilmeden: yasak bağı kurdun, Lonca sana pahalı satar. */
export function alisCarpan(s: GameState, loncaUyesi: boolean): number {
  const y = sonra(s); const kayit = !!y && var_(s.story.flags, "kanit_1_dogru");
  return (loncaUyesi || kayit ? 0.9 : 1) * (y === "yay" && !kayit ? 1.15 : 1);
}

/** Sonrası sahnesinden sonra "Defterin kenarında": final ve kanıtların oyunda neyi değiştirdiği (düz, kısa). */
export function finalOzet(s: GameState): string | undefined {
  const f = s.story.flags; const y = finalYol(f); if (!y) return undefined;
  const out: string[] = [];
  if (y === "ertele") out.push(_t("Ertele: Ocak yanıyor. Borç her gün yarı hızla eriyor."));
  if (y === "hesap") out.push(_t("Kendi hesabın: kurtlar dağa döndü. Fazladan kurt artık yalnız tehlikeli borçta gelir."));
  if (y === "yay") out.push(_t("Herkese yay: büyünün yazdığı borç yarıya indi."));
  if (var_(f, "kanit_1_dogru")) out.push(_t("Lonca'nın kayıtları açığa çıktı: pazarda alış %10 ucuz."));
  else if (y === "yay") out.push(_t("Lonca yasak bağı unutmadı: pazarda alış %15 pahalı."));
  if (var_(f, "kanit_2_dogru")) out.push(_t("Okulun çocukları ısıyı geri vermeyi öğrendi: borç her gün biraz daha hızlı eriyor."));
  if (var_(f, "kanit_3_dogru")) out.push(_t("Ardıç annemin sayfalarını dinledi: Kül Ana ile dostluk arttı."));
  return out.join(" ");
}
