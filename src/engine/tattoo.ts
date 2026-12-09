// Dövme sistemi (Faz 5): rünleri derine yazarsın. Yer sayısı hikâyeyle açılır; iki kalıp vardır.
//  · Lonca kalıbı: hızlı güç, ama her gün dünyaya borç yazar; G17–19'da kilitlenir (silinemez) ve söner (gücü düşer, loncaSonme).
//  · Kendi rünün: yavaş başlar, gün geçtikçe güçlenir, borçsuz.
// Saf kural dosyası (DOM yok). Güç, kaynak.ts'teki büyü çarpanına ve eğrideki oyuncu gücüne girer (dört sahne aynı değeri okur).
import { _t } from "../i18n";
import type { GameState } from "./state";
import { gorevNo as yeniNo, egriNo } from "./curve";
/** Dövme eşikleri eski (32 görevli) sırayla yazıldı: yeni numara eski sıraya çevrilir. */
const gorevNo = (s: GameState) => egriNo(yeniNo(s));
import { borcEkle } from "./borc";
import { spellSequence } from "./synthesis";

export type Kalip = "lonca" | "kendi";
export interface Dovme { id: number; kalip: Kalip; gun: number; yer?: string; els?: string[]; form?: string }
/** Vücutta dövme yerleri; x, y vücut resminin yüzdesi (Vücut sayfasındaki resim). Yer sayısı kadarı sırayla açılır. */
export const YERLER: { id: string; ad: string; x: number; y: number }[] = [
  { id: "sag_kol", ad: _t("Sağ kol"), x: 29, y: 31 }, { id: "sol_kol", ad: _t("Sol kol"), x: 71, y: 31 }, { id: "gogus", ad: _t("Göğüs"), x: 50, y: 24 },
  { id: "karin", ad: _t("Karın"), x: 50, y: 37 }, { id: "sag_el", ad: _t("Sağ el"), x: 11, y: 52 }, { id: "sol_el", ad: _t("Sol el"), x: 91, y: 52 },
  { id: "sag_bacak", ad: _t("Sağ bacak"), x: 41, y: 64 }, { id: "sol_bacak", ad: _t("Sol bacak"), x: 59, y: 64 },
];
/** Element renkleri: ateş turuncu, toprak kahve, su turkuaz, hava gri-mavi, ayaz açık mavi, şimşek sarı. */
export const ELEMENT_RENK: Record<string, string> = { el_ates: "#E2701F", el_toprak: "#7A5230", el_su: "#1FA7B5", el_hava: "#8FA3B0", el_ayaz: "#7FC4E6", el_simsek: "#E5C21F" };
export const renkOf = (d: Dovme) => d.kalip === "lonca" ? "#6B5E4A" : ELEMENT_RENK[d.els?.[0] ?? ""] ?? "#3A2E22";
export const DOVMECI_YER = "karacam";
export const FIYAT: Record<Kalip, number> = { lonca: 25, kendi: 40 };
export const SILME_FIYAT = 20;
export const LONCA_GUC = 3, LONCA_BORC_GUN = 0.7, KENDI_BASLA = 0.5, KENDI_ARTIS_GUN = 0.12, KENDI_TAVAN = 4, BUYU_CARPAN_LONCA = 0.08, BUYU_CARPAN_KENDI = 0.05;

/** Görev numarasına göre yer sayısı: G4→1, G12→3, G22→6, final→8. */
export function yerSayisi(s: GameState): number {
  if ((s.story?.reached ?? []).includes("e_final")) return 8;
  const g = gorevNo(s); return g >= 22 ? 6 : g >= 12 ? 3 : g >= 4 ? 1 : 0;
}
export const dovmeler = (s: GameState): Dovme[] => s.dovmeler ?? [];
export const bosYer = (s: GameState) => yerSayisi(s) - dovmeler(s).length;
/** Lonca kalıpları G17–19'da kilitli: silinemez. */
export const loncaKilitli = (s: GameState) => { const g = gorevNo(s); return g >= 17 && g <= 19; };

export function dovmeYaptir(s: GameState, kalip: Kalip, o: { yer?: string; els?: string[]; form?: string } = {}): { ok: true } | { ok: false; hata: string } {
  if (s.location !== DOVMECI_YER) return { ok: false, hata: _t("Dövmeci Karaçam'da.") };
  if (bosYer(s) <= 0) return { ok: false, hata: yerSayisi(s) === 0 ? _t("Henüz dövme yeri açılmadı.") : _t("Boş yerin yok.") };
  const yerler = YERLER.slice(0, yerSayisi(s)); const secildi = !!o.yer;
  const yer = o.yer ?? yerler.find(y => !dovmeler(s).some(d => d.yer === y.id))?.id;   // yer verilmezse ilk boş yer (eski çağrılar)
  if (!yer || !yerler.some(y => y.id === yer)) return { ok: false, hata: _t("Önce vücutta bir yer seç.") };
  if (dovmeler(s).some(d => d.yer === yer)) return { ok: false, hata: _t("Bu yer dolu.") };
  if (kalip === "kendi" && secildi) {
    if (!o.els?.length) return { ok: false, hata: _t("Önce rünü çiz.") };
    if (!o.els.every(e => s.knownElements.includes(e))) return { ok: false, hata: _t("Bilmediğin bir element çizdin.") };
  }
  if (s.money < FIYAT[kalip]) return { ok: false, hata: _t`${FIYAT[kalip]} bakır gerekir.` };
  if (kalip === "lonca" && gorevNo(s) >= 17 && gorevNo(s) <= 19) return { ok: false, hata: _t("Lonca yeni kalıp vermiyor.") };
  s.money -= FIYAT[kalip]; s.dovmeler ??= []; s.dovmeSeq = (s.dovmeSeq ?? 0) + 1; s.dovmeler.push({ id: s.dovmeSeq, kalip, gun: s.day, yer, ...(kalip === "kendi" && o.els?.length ? { els: o.els, form: o.form } : {}) }); return { ok: true };
}
export function dovmeSil(s: GameState, id: number): { ok: true } | { ok: false; hata: string } {
  const d = dovmeler(s).find(x => x.id === id); if (!d) return { ok: false, hata: _t("Böyle bir dövme yok.") };
  if (s.location !== DOVMECI_YER) return { ok: false, hata: _t("Dövmeci Karaçam'da.") };
  if (d.kalip === "lonca" && loncaKilitli(s)) return { ok: false, hata: _t("Lonca kalıbı kilitli; silinmiyor.") };
  if (s.money < SILME_FIYAT) return { ok: false, hata: _t`Silmek ${SILME_FIYAT} bakır.` };
  s.money -= SILME_FIYAT; s.dovmeler = dovmeler(s).filter(x => x.id !== id); return { ok: true };
}
/** Lonca kalıbı gücünü Büyük Ocak'tan çeker. Ayazkale'de (eski G17–19, yeni G34–36) Ocak zayıfladıkça kalıp söner:
 *  hedef eğrideki güç kaybı (15 → 11 → 10 → 8) buradan gelir. Sönen kalıp bir daha tam yanmaz; yerine kendi rünün yazılır.
 *  Kendi rününü seçen oyuncu bu kaybı yaşamaz (oyuncunun kendi seçimi). Dört sahne aynı değeri okur. */
export const LONCA_SONME: readonly [number, number][] = [[17, 0.55], [18, 0.45], [19, 0.2]];
export function loncaSonme(s: GameState): number {
  const g = gorevNo(s); let k = 1; for (const [no, v] of LONCA_SONME) if (g >= no) k = v; return k;
}
/** Bir dövmenin güç puanı (eğri ölçeğinde). */
export function dovmeGuc(s: GameState, d: Dovme): number {
  // DÖN dövmeye yazılır (G23): ilk dengeli DÖN atışından sonra kendi rünün tavanı 1,5 kat
  return d.kalip === "lonca" ? LONCA_GUC * loncaSonme(s) : Math.min(KENDI_TAVAN * (s.story?.flags.don_ilk !== undefined ? 1.5 : 1), KENDI_BASLA + KENDI_ARTIS_GUN * Math.max(0, s.day - d.gun) * (s.story?.flags.don_ilk !== undefined ? 1.5 : 1));
}
export const toplamDovmeGuc = (s: GameState) => dovmeler(s).reduce((a, d) => a + dovmeGuc(s, d), 0);
/** Büyü çarpanı (kaynakGuc ile çarpılır): tüm sahneler aynı. */
export const dovmeCarpan = (s: GameState) => 1 + dovmeler(s).reduce((a, d) => a + (d.kalip === "lonca" ? BUYU_CARPAN_LONCA * loncaSonme(s) : d.els?.length ? 0 : BUYU_CARPAN_KENDI * (dovmeGuc(s, d) / KENDI_TAVAN * 2)), 0);
/** Kendi rünün: yalnız element çizdiysan o elementin her büyüsü (+%10); element ve biçim çizdiysan tam o büyü (+%25 güç, iki kat gelişim puanı). Güç gün geçtikçe tavana yürür. */
export const DOVME_ELEMENT = 0.10, DOVME_BUYU = 0.25;
export function dovmeEslesme(s: GameState, spellId: string): { guc: number; tam: boolean } {
  const q = spellSequence(spellId); if (!q) return { guc: 0, tam: false };
  let guc = 0, tam = false;
  for (const d of dovmeler(s)) {
    if (d.kalip !== "kendi" || !d.els?.length) continue;
    const f = 0.5 + 0.5 * Math.min(1, dovmeGuc(s, d) / KENDI_TAVAN);
    const ayniEl = d.els.length === q.els.length && d.els.every(e => q.els.includes(e));
    if (d.form && ayniEl && d.form === q.form) { guc += DOVME_BUYU * f; tam = true; }
    else if (!d.form && d.els.every(e => q.els.includes(e))) guc += DOVME_ELEMENT * f;
  }
  return { guc, tam };
}
export const dovmeBuyu = (s: GameState, spellId: string) => 1 + dovmeEslesme(s, spellId).guc;
/** Uykuda: Lonca dövmeleri dünyaya borç yazar. */
export function dovmeGun(s: GameState) { const n = dovmeler(s).filter(d => d.kalip === "lonca").length; if (n) borcEkle(s, n * LONCA_BORC_GUN); }
