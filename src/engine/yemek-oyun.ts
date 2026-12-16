// Yemek yapma mini oyununun puanları (çizim ui/mutfak-view.ts). Her adım tarifin gerçek işidir; puan 0–1.
// El alışkanlığı (ease 0–0.3) pencereleri genişletir. DOM yok.

const k01 = (v: number) => Math.max(0, Math.min(1, v));

/** Doğra: her kesiğin işarete uzaklığı (px); tol içinde tam puan, 2×tol'de sıfır. Kaçırılan işaret sıfırdır. */
export function dograPuan(sapmalar: number[], isaret: number, tol: number): number {
  if (!isaret) return 0;
  const tek = sapmalar.slice(0, isaret).map(d => k01(1 - Math.max(0, Math.abs(d) - tol) / tol));
  return tek.reduce((a, b) => a + b, 0) / isaret - Math.max(0, sapmalar.length - isaret) * 0.1;
}
/** Yoğur: yeterli uzunlukta itiş sayısı hedefe göre; çok kısa (dokunur gibi) itişler hamuru yapıştırır. */
export function yogurPuan(iyi: number, kotu: number, hedef: number): number {
  return k01(Math.min(1, iyi / hedef) - kotu * 0.08);
}
/** Aç: yufkanın çapı hedefe ne kadar yakın; hedefi çok aşarsa yırtılır. */
export const YIRTIK = 1.18;
export function acPuan(r: number, hedef: number): number {
  if (r >= hedef * YIRTIK) return 0.2;
  return k01(1 - Math.abs(r - hedef) / (hedef * 0.35));
}
/** Ekle: doğru sırayla atılanlar; her yanlış dokunuş kırpar. */
export function eklePuan(yanlis: number, n: number): number { return n ? k01(1 - yanlis * (0.6 / Math.max(2, n))) : 0; }
/** Ateş, karıştırma hızı: zamanın ne kadarı istenen aralıkta geçti. */
export function aralikPuan(icinde: number, toplam: number): number { return toplam > 0 ? k01(icinde / toplam / 0.8) : 0; }
/** Karıştır: aralıkta geçen zaman; tek yönlü yemekte (yayla çorbası, ayran aşı) her yön değişimi keser. */
export function karistirPuan(icinde: number, toplam: number, donus: number, tekYon: boolean): number {
  return k01(aralikPuan(icinde, toplam) - (tekYon ? donus * 0.25 : 0));
}
/** Kavur: parçaların ne kadarı kızardı, ne kadarı yandı ya da çiğ kaldı. */
/** Kavur: tavada parça sayısı, süre (ms), dokunulmadan geçebilecek süre (ms; kolaylıkla uzar), ihmal edilen parçanın kızarma katı. */
export const KAVUR = { n: 7, sure: 7000, sinir: (ease = 0) => 2500 + ease * 1500, hiz: 1.6 };
/** Parçanın kızarması (0 çiğ, 0.5–0.95 kızarmış, üstü yanık) dt ms sonra; ihmal: sinirden uzun süredir dokunulmadı. */
export const kavurIlerle = (pis: number, dt: number, ihmal: boolean) => Math.min(1.2, pis + dt * (0.72 / KAVUR.sure) * (ihmal ? KAVUR.hiz : 1));
export function kavurPuan(kizaran: number, yanan: number, n: number): number { return n ? k01((kizaran - yanan * 0.5) / n) : 0; }
/** Çevir: bir yüzün rengi (0 çiğ – 1 kömür); 0.55–0.75 altın. */
export const ALTIN: [number, number] = [0.55, 0.75];
export function yuzPuan(renk: number, ease = 0): number {
  const [a, b] = [ALTIN[0] - ease * 0.15, ALTIN[1] + ease * 0.1];
  if (renk >= a && renk <= b) return 1;
  return renk < a ? k01(1 - (a - renk) / 0.35) : k01(1 - (renk - b) / 0.2);
}
/** Bütün adımlar: ortalama; el alıştıkça biraz kolaylaşır (ease puanı biraz yükseltir). */
export function yemekPuani(adimlar: number[], ease = 0): number {
  if (!adimlar.length) return 0;
  const ort = adimlar.reduce((a, b) => a + b, 0) / adimlar.length;
  return k01(ort + ease * (1 - ort) * 0.5);
}
