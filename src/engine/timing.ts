// Zamanlama ve mini oyun hesapları (DOM yok).
// Oyuncunun eli ustalaştıkça değil, karakterin becerisi arttıkça "doğru an" genişler:
// refleksi yüksek karakterde savuşturma penceresi geniştir, ressamın çizgi toleransı büyüktür.
import { zorluk } from "./zorluk";
import { _t } from "../i18n";
import type { GameState } from "./state";

export type MiniKind = "kosu" | "yuzme" | "odun" | "tirmanma" | "dans" | "ezgi" | "ocak" | "mum" | "isaret" | "savustur" | "kesme" | "ayikla" | "yay" | "cizgi" | "hafiza" | "iz" | "yaklas" | "denge";

/** Hangi çalışma hangi mini oyunla oynanır: her iş kendine benzer. */
const MINI_OF: Record<string, MiniKind> = {
  kosu: "kosu", yuzme: "yuzme", odun: "odun", tirmanma: "tirmanma", dans: "dans", muzik: "ezgi", sarki: "ezgi", demirci: "ocak",
  meditasyon: "mum",
  calisma_ates: "isaret", calisma_su: "isaret", calisma_toprak: "isaret", calisma_hava: "isaret", calisma_ayaz: "isaret", calisma_simsek: "isaret",
  kilic_idman: "kesme",
  okculuk_idman: "yay", avcilik: "yay",
  resim: "cizgi", anatomi: "cizgi", botanik: "ayikla",
  satranc: "hafiza", hitabet_ders: "hafiza",
};
/** Mini oyunu kolaylaştıran özellik. */
const EASE_ATTR: Record<MiniKind, string> = {
  kosu: "kardiyo", yuzme: "nefes", odun: "ust_govde", tirmanma: "kavrama", dans: "esneklik", ezgi: "hafiza", ocak: "refleks",
  mum: "odak", isaret: "odak", savustur: "refleks", kesme: "kilic", ayikla: "hafiza", yay: "gorus", cizgi: "el_becerisi", hafiza: "hafiza", iz: "iz_surme", yaklas: "irade", denge: "core",
};
export const MINI_NAMES: Record<MiniKind, string> = {
  kosu: _t("Patika koşusu"), yuzme: _t("Kulaç"), odun: _t("Balta"), tirmanma: _t("Tutamak"), dans: _t("Adım"), ezgi: _t("Ezgi"), ocak: _t("Örs"),
  mum: _t("Mum"), isaret: _t("İşaret"), savustur: _t("Savuştur"), kesme: _t("Havada kes"), ayikla: _t("Ot ayıklama"), yay: _t("Yay"), cizgi: _t("Çizgi"), hafiza: _t("Hafıza"), iz: _t("İz sürme"), yaklas: _t("Yavaş yaklaş"), denge: _t("Denge"),
};
export function miniFor(actId: string): MiniKind | undefined { return MINI_OF[actId]; }

const lvl = (s: GameState, id: string) => s.attrs[id]?.level ?? 10;
/** Gelişmenin en fazla getirdiği kolaylık: seviye ne kadar yükselirse yükselsin pencere en çok bu kadar genişler. */
export const BECERI_TAVAN = 0.35;
/** Beceri çarpanı: 10 seviyede 1; yukarı çıktıkça yavaşlayarak en çok 1 + BECERI_TAVAN (40'ta ~1,22, 70'te ~1,30).
 * Gelişmek biraz kolaylaştırır; oyun yüksek seviyede de dikkat ister. 10'un altında en az 0,8. */
export function skillEase(s: GameState, attr: string): number {
  const l = lvl(s, attr);
  const k = l <= 10 ? Math.max(0.8, 1 + (l - 10) / 40) : 1 + BECERI_TAVAN * (1 - Math.exp(-(l - 10) / 30));
  // mevsim (engine/zorluk.ts): Yaz'da pencereler geniş, Kış'ta dar
  return k * (1 + 2 * zorluk(s).pay);
}
export function miniEase(s: GameState, kind: MiniKind): number { return skillEase(s, EASE_ATTR[kind]); }

/* ---------- tek dokunuşluk zamanlama ---------- */
export interface Grade { q: number; label: string }   // Tam an!, İyi, Geç kaldın, Erken, Kaçırdın (çevrilmiş)
/**
 * offset: hedef andan sapma (pencerenin dışında 1'e yaklaşan oransal değer, işaretli: eksi = erken).
 * win: "iyi" sayılan yarı genişlik (aynı birimde).
 */
export function grade(offset: number, win: number): Grade {
  const a = Math.abs(offset);
  if (a <= win * 0.35) return { q: 1, label: _t("Tam an!") };
  if (a <= win) return { q: 0.9 - 0.3 * (a - win * 0.35) / (win * 0.65), label: _t("İyi") };
  if (a <= win * 2) return { q: 0.3, label: offset < 0 ? _t("Erken") : _t("Geç kaldın") };
  return { q: 0, label: _t("Kaçırdın") };
}

/** Hedef noktaların taban büyüklük payı (yeni oyuncuya biraz daha geniş başlar; refleksle gelen büyüme üstüne biner). */
export const HEDEF_PAY = 1.25;
/** Mini oyun skoru (0–1) isabet ihtimalini bu kadar puan etkiler: kaçınmada düşürür, saldırıda artırır.
 *  Oyuncu isteği (0.1.255): açığı bulan vuruş gerçekten fark etsin; her zorlukta aynı kural (zorluk hasar ve canı değiştirir). */
export const DODGE_MINI_ISABET = 30, ATTACK_MINI_ISABET = 25;
/** Zayıf noktadan geçen kesik / kafaya ok. */
export const ZAYIF_NOKTA_ISABET = 35;
/** "Açığı buldun" / "Tam kaçış" eşiği (gesture-view) ve seri koruması: iyi oynanıp üst üste bu kadar kez zar tutmazsa sıradaki iyi hamle kesin tutar. */
export const IYI_HAMLE = 0.95, SERI_KORUMA = 2;
/** Seri koruması: iyi hamle (q ≥ IYI_HAMLE) zar yüzünden boşa gittiyse sayaç artar; SERI_KORUMA'ya varınca sıradaki iyi hamle zarsız tutar.
 *  sayac: şu ana kadarki boşa giden iyi hamle sayısı. Döndürür: { kesin: zar atılmadan tutar mı } */
export const seriKesin = (q: number | undefined, sayac: number | undefined) => (q ?? 0) >= IYI_HAMLE && (sayac ?? 0) >= SERI_KORUMA;
/** Hamleden sonra sayacı günceller: iyi hamle boşa gittiyse +1, tuttuysa ya da kötü oynandıysa sıfır (kötü oynanan hamle korumayı bozmaz, sayacı korur). */
export function seriSayac(q: number | undefined, sayac: number | undefined, tuttu: boolean): number {
  if ((q ?? 0) < IYI_HAMLE) return sayac ?? 0;
  return tuttu ? 0 : (sayac ?? 0) + 1;
}
/** Saldırı zamanlaması: halka hedefe oturduğunda dokun. Pencere silah becerisi ve refleksle genişler. */
export function attackWindow(s: GameState): number {
  const w = s.equipped.weapon; const fam = w ? (s.familiarity[w] ?? 0) : 0;
  return 0.1 * (skillEase(s, "refleks") * 0.5 + skillEase(s, "kilic") * 0.5) * (1 + fam / 1000);   // silaha alışkanlık en çok +%10
}
/**
 * Saldırı oyununun etkisi. q: 0 ıska (hiçbir şey değişmez), 0–1 açığa ne kadar iyi denk geldiği,
 * 1.25 nişan alınan zayıf noktadan geçti. Başarı hasarı artırır; başarısızlık cezalandırılmaz.
 * dmg: hasar çarpanı (1 = değişmez).
 */
export function attackTimingMods(q?: number): { hit: number; crit: number; dmg: number } {
  if (q === undefined || q <= 0) return { hit: 0, crit: 0, dmg: 1 };
  if (q > 1) return { hit: ZAYIF_NOKTA_ISABET, crit: 25, dmg: 1.3 };   // hassas noktadan geçen kesik / kafaya ok: zor ama güçlü
  const hit = Math.max(5, Math.round(q * ATTACK_MINI_ISABET));   // özellik farkından gelen isabet ihtimaline mini oyun skoru eklenir
  if (q >= 0.95) return { hit, crit: 8, dmg: 1.15 };
  if (q >= 0.6) return { hit, crit: Math.round(4 * q), dmg: 1.1 };
  return { hit, crit: 0, dmg: 1.05 };
}
/** Savunma zamanlaması: kurt atıldığında doğru anda kaçmak. */
export function dodgeWindow(s: GameState): number {
  return 0.11 * (skillEase(s, "refleks") * 0.7 + skillEase(s, "esneklik") * 0.3);
}
/**
 * Kaçınma oyununun etkisi: düşmanın isabetinden düşülen puan ve yine de isabet ederse hasar çarpanı.
 * Başaramazsan (q = 0) her şey normaldeki gibi.
 */
export function dodgeMods(q?: number): { hit: number; dmg: number } {
  if (q === undefined || q <= 0) return { hit: 0, dmg: 1 };
  // isabet ihtimali: özellik farkından gelen yüzdeden mini oyun skoru × DODGE_MINI_ISABET puan düşer (skor 0,7 → 21 puan)
  const hit = Math.round(Math.min(1, q) * DODGE_MINI_ISABET);
  if (q >= 0.95) return { hit, dmg: 0.6 };
  if (q >= 0.6) return { hit, dmg: 0.75 };
  return { hit, dmg: 0.9 };
}
export const dodgeMod = (q?: number) => dodgeMods(q).hit;

/* ---------- ritim ---------- */
/** Vuruş anları (ms) ve dokunuşlar (ms): her vuruşa en yakın dokunuş eşlenir; boş dokunuş ceza. */
export function rhythmScore(beats: number[], taps: number[], winMs: number): number {
  if (!beats.length) return 0;
  const used = new Set<number>(); let sum = 0;
  for (const b of beats) {
    let best = -1, bd = Infinity;
    taps.forEach((t, i) => { if (used.has(i)) return; const d = Math.abs(t - b); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd <= winMs * 2) { used.add(best); sum += grade(bd, winMs).q; }
  }
  const stray = taps.length - used.size;
  return Math.max(0, Math.min(1, sum / beats.length - stray * 0.04));
}

/* ---------- çalışma oturumu verimi ---------- */
/** Uzun oturumda her oyun saati için bir odak turu oynanabilir. */
export function sessionRounds(gameMs: number): number { return Math.max(1, Math.ceil(gameMs / 3_600_000 - 1e-9)); }
/** Odak turlarının en çok ekleyebileceği verim: bekleyerek çalışan geride kalmasın diye ×1,5 tavan. */
export const MAX_FOCUS_BONUS = 0.5;
/**
 * Mini oyunlar verimi artırır: hiç oynamamak ×1 (bekleyerek çalışma), en iyi oyunla ×1,5.
 * Kötü oynamak cezalandırılmaz; sadece ek kazanç gelmez. Odak turu isteğe bağlı bir ikramdır.
 */
export function sessionBoost(scores: number[] | undefined, gameMs: number): number {
  const n = sessionRounds(gameMs);
  const best = [...(scores ?? [])].sort((a, b) => b - a).slice(0, n);
  return 1 + MAX_FOCUS_BONUS * best.reduce((a, b) => a + Math.max(0, Math.min(1, b)), 0) / n;
}
