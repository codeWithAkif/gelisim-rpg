// Kayıtlı efekt sesleri: hangi olay hangi kaydı çalar (src/assets/ses/efekt_<ad>.ogg, kaynaklar KAYNAKLAR.md).
// Kural tek yerde: bir büyü türü dört savaş sahnesinde de (altıgen, barikat, nöbet, harabe) vuruş anında aynı sesi çıkarır;
// atılan büyü havalanırken ayrıca savrulma sesi gelir. Kayıt yüklenmemişse ui/feel.ts eski üretilmiş sese döner.
import { UCUS_SN, type BuyuTuru } from "./spellfx";

/** alt: aynı olayın başka kayıtları; her çalışta biri rastgele seçilir (buz: buz kırılması ya da ayaz). */
export interface Kayit { ses: string; vol: number; alt?: string[] }

/** Büyü türü → vuruş anındaki kayıt. Sessiz kayıtlar (buz, su) biraz yüksek çalınır ki hepsi aynı gürlükte dursun. */
export const BUYU_SESI: Record<BuyuTuru, Kayit> = {
  ates: { ses: "ates", vol: 0.8, alt: ["ates_2"] },
  simsek: { ses: "simsek", vol: 0.75 },
  buz: { ses: "buz", vol: 0.9, alt: ["buz_2"] },
  camur: { ses: "camur", vol: 0.9 },
  sarmasik: { ses: "sarmasik", vol: 0.85 },
  karga: { ses: "karga", vol: 0.8 },
  kilic: { ses: "kilic", vol: 0.75 },
  su: { ses: "su", vol: 0.85 },
  kaya: { ses: "kaya", vol: 0.8 },
  ruzgar: { ses: "ruzgar", vol: 0.8 },
  perde: { ses: "perde", vol: 0.75 },
};
/** Türü bilinmeyen büyü tok bir darbeyle düşer. */
export const BILINMEYEN_BUYU: Kayit = { ses: "tok", vol: 0.8 };
/** Atılan büyünün havalanışı. */
export const ATIS_SESI: Kayit = { ses: "savrul", vol: 0.55 };
/** Ateş topu havada kendi sesiyle uğuldar: kısa uçuşta kısa, uzun uçuşta uzun (eşik uçuş sürelerinin ortası, engine/spellfx.ts UCUS_SN). */
export const ATES_UCUS: Record<"kisa" | "uzun", Kayit> = { kisa: { ses: "ates_ucus_kisa", vol: 0.6 }, uzun: { ses: "ates_ucus_uzun", vol: 0.6 } };
export const UCUS_ESIK = (UCUS_SN.en + UCUS_SN.cok) / 2;
/** Atılışta çalan kayıt: ateş topu uçuş süresine göre, ötekiler savrulma. Süre bilinmiyorsa kısa sayılır. */
export function atisKaydi(tur: BuyuTuru | "other" | undefined, sn?: number): Kayit {
  if (tur !== "ates") return ATIS_SESI;
  return sn !== undefined && sn >= UCUS_ESIK ? ATES_UCUS.uzun : ATES_UCUS.kisa;
}

export function buyuKaydi(tur: BuyuTuru | "other" | undefined): Kayit {
  return tur && tur !== "other" && tur in BUYU_SESI ? BUYU_SESI[tur] : BILINMEYEN_BUYU;
}

/** Genel dünya sesleri (ui/feel.ts sfx adları) → kayıt. Arayüz tonları (tap, good, win…) üretilmiş kalır. */
export const DUNYA_SESI: Record<string, Kayit> = {
  hit: { ses: "vurus", vol: 0.7 },
  crit: { ses: "kritik", vol: 0.85 },
  miss: { ses: "iska", vol: 0.6 },
  hurt: { ses: "yara", vol: 0.6 },
  clang: { ses: "metal", vol: 0.6 },
  thunk: { ses: "tok", vol: 0.75 },
  coin: { ses: "para", vol: 0.8 },
  defter: { ses: "sayfa", vol: 0.85 },   // yalnız defter sayfası çevrilince; öbür tıklamalar "page" (hafif hışırtı)
  fire: { ses: "ates", vol: 0.75 },
  thunder: { ses: "simsek", vol: 0.7 },
  splash: { ses: "su", vol: 0.85 },
  whoosh: { ses: "savrul", vol: 0.55 },
  ok: { ses: "yay", vol: 0.7, alt: ["yay_2"] },   // gerçek yay: bırakış ve okun uçuşu (eski arbalet kaydı mekanik duyuluyordu)
  bite: { ses: "isirik", vol: 0.7 },   // kurt ısırığı (savaş)
  yemek: { ses: "yemek", vol: 0.8 },   // bir şey yemek (çanta)
};

/** Art arda aynı kayıt makine gibi durmasın: her çalışta perde ±%6 oynar (r 0..1). */
export function perdeOyna(r: number): number { return 0.94 + r * 0.12; }

/** Aynı anda en çok bu kadar kayıt çalar; aynı kayıt bu süreden (sn) sık başlamaz (hızlı nöbette yığılmasın). */
export const EN_COK_SES = 8;
export const AYNI_SES_ARA = 0.06;
export function calabilir(simdi: number, son: number | undefined, calan: number): boolean {
  return calan < EN_COK_SES && (son === undefined || simdi - son >= AYNI_SES_ARA);
}

/** Olayın kayıtlarından birini seçer (r 0..1). */
export function kayitSec(k: Kayit, r: number): string {
  const hepsi = [k.ses, ...(k.alt ?? [])]; return hepsi[Math.min(hepsi.length - 1, Math.floor(r * hepsi.length))];
}

/* ---------- ses düzeyi, kalp atışı, boğukluk, yön ---------- */
/** Üç ses kanalı; her birinin düzeyi ayarlardan (0–100) gelir. Arayüz tonları efekt kanalındadır. */
export type SesKanal = "efekt" | "ortam" | "muzik";
/** Ayar değeri (0–100) → kazanç. Kulak gürlüğü logaritmik duyar; kare eğri kaydırgacı eşit adımlı hissettirir. */
export function duzeyKazanc(yuzde: number | undefined): number {
  const v = Math.max(0, Math.min(100, yuzde ?? 100)) / 100; return v * v;
}

/** Can bu oranın altına inince kalp duyulur ve dünya boğuklaşır. */
export const KALP_ESIK = 0.3;
export interface KalpDurumu { aralik: number; gur: number; bogukHz: number }
/** Canın oranına (0..1) göre kalp atışı: can azaldıkça hızlanır (70 → 130 vuruş/dk) ve gürleşir; efekt ve ortam
 *  sesleri alçak geçiren süzgeçle boğuklaşır (4000 → 900 Hz), müzik değişmez. Eşiğin üstünde ya da ölünce null. */
export function kalpDurumu(oran: number | null | undefined): KalpDurumu | null {
  if (oran === null || oran === undefined || !(oran > 0) || oran >= KALP_ESIK) return null;
  const t = 1 - oran / KALP_ESIK;   // 0 eşikte, 1 ölüme yakın
  return { aralik: 60 / (70 + t * 60), gur: 0.35 + t * 0.45, bogukHz: Math.round(4000 - t * 3100) };
}

/** Ekrandaki yer (0 sol … 1 sağ) → stereo yön. Tam yana atılmaz (kulaklıkta rahatsız eder): en çok ±0,6. */
export const YON_EN_COK = 0.6;
export function ekranYon(x: number, genislik: number): number {
  if (!(genislik > 0) || !Number.isFinite(x)) return 0;
  return Math.max(-1, Math.min(1, (x / genislik) * 2 - 1)) * YON_EN_COK;
}
