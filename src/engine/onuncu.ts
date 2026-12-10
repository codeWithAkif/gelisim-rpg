// 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Saf kural dosyası (DOM yok).
// İrbis Ana (köylüler Karakoncolos der) her yenilgide bir zayıf noktasını ele verir; yarı cana inince köylüler katılır.
// Ölürken yavrularını sorar; avcılardan kurtarılan dört yavrudan en küçüğünü bir kadim eşya yaşatır (kefaret).
// Büyü: Yavrular. Seviyesi kadar yavru gelir (Sv1 bir, Sv4 dört); ahitten beri geçen günle güçlenir (tavanlı).
// Dört savaş sahnesi (altıgen, barikat, nöbet, harabe) büyüyü buradaki parçalar listesinden okur: her parça var olan bir türdür.
import { _t } from "../i18n";
import type { GameState } from "./state";
import type { BuyuTuru } from "../content/synthesis";
import { AHITLER } from "../content/ahitler";
import { runeScore, recognize, runeKaydet, pathLength, RUNES } from "./gesture";

export const YAVRU_ID = "yavrular";
export const IRBIS = "irbis";
export const GOREV = { soylenti: "ah_on_soylenti", irbis: "ah_on_irbis", avci: "ah_on_avci", kefaret: "ah_on_kefaret", ahit: "ah_on_ahit" } as const;

/* ---------- İrbis Ana: her yenilgide bir zayıf nokta ---------- */
/** Zayıf noktalar yenilgi sırasıyla açılır (content/chapters.ts ENEMIES.irbis.weakPoints ile aynı kimlikler). */
export const IRBIS_IZ = ["sag_on_ayak", "gogus", "ense_oku", "sol_goz"] as const;
/** Her yenilgide defterin kenarına düşen ipucu; son ikisi avcılara ve ahıra işaret eder. */
export const IRBIS_IPUCU: string[] = [
  _t("Sağ ön ayağına basarken bir an duraksıyor; eski bir yara. Ayaz da onu yavaşlatıyor."),
  _t("Kükremeden önce başını geri atıyor; o an göğsü açık kalıyor."),
  _t("Ensesinde kırık bir okun ucu var; köyün avcılarının kullandığı türden."),
  _t("Hep aynı ahırın kapısına saldırıyor, Avcı Bayram'ın ahırına. Sol gözü o kapıya dönük, hiç kırpmıyor."),
];
/** Yenilen savaşın sonu: sıradaki zayıf nokta deftere işlenir. Hepsi biliniyorsa yalnız yenilgi sayılır. */
export function irbisYenilgi(s: GameState): string {
  s.story.flags.ah_on_yenilgi = (s.story.flags.ah_on_yenilgi ?? 0) + 1;
  const bilinen = (s.journal[IRBIS] ??= []);
  const i = IRBIS_IZ.findIndex(id => !bilinen.includes(id));
  if (i < 0) return _t("Bütün zayıf noktalarını biliyorsun. Gerisi güç ve hazırlık.");
  bilinen.push(IRBIS_IZ[i]);
  return IRBIS_IPUCU[i];
}
/** Köylüler savaşa katılır: oyuncu İrbis'i tek başına bu oranın altına indirince. */
export const KOYLU_ORAN = 0.5;
export const KOYLU_SAYI = 3;

/* ---------- kefaret: bir kadim eşya son kez sözünü tutar ---------- */
/** Her eşyanın son iyiliği: eski ahdini yavru için bir kez daha, kendi sözüyle tutar, sonra susar. */
export const KEFARET_VEDA: Record<string, string[]> = {
  kara_tuy: [_t("Tüyü yaraya bastırdım. Kargalar dağın her yanından geldi, yavrunun çevresine kondu ve hiç ses çıkarmadan ona baktı."),
    _t("Gözümüz senin gözün. Yavru gözlerini açtı; kargalar havalanıp dağıldı, ak kanatlı olan en son gitti.")],
  ardic_koku: [_t("Kökü yaraya koydum. Sarmaşık kendiliğinden kıvrılıp yaranın üstüne kapandı; tuttu ama sıkmadı, bir avuç gibi."),
    _t("Bunu taşı, beni değil. Kanama durdu; kök avucumda kurudu ve bir daha kıpırdamadı.")],
  gol_tasi: [_t("Göl taşını yavrunun dudaklarına değdirdim. Taştan bir damla, sonra bir damla daha aktı."),
    _t("Su son kez bir sesi dinler gibi durdu. Taş avucumda ilk kez kurudu.")],
  pasli_kabza: [_t("Kabzayı yavrunun yanına bıraktım. Yerden yetmiş kılıç kalktı, yavrunun çevresinde halka olup selam durdu."),
    _t("Emir geldi artık, dedim. Kılıçlar toprağa gömüldü ve bir daha kalkmadı.")],
  kurt_disi: [_t("Kurt dişini yavrunun boynuna astım. Sisin içinden bir sürü geçti, en önde küçük bir gölge."),
    _t("Sürü bir çocuğu evine taşıdı, şimdi bir yavruyu. Diş avucumda ufalandı.")],
  gok_civisi: [_t("Çiviyi yavrunun başucuna çaktım. Gökten bir kez gürledi, ama yıldırım düşmedi; ilk kez yanlış yere değil, hiçbir yere."),
    _t("Gök bir kez daha güldü, sonra sustu. Çivi paslandı.")],
  dag_yuregi: [_t("Dağ yüreğini yavrunun göğsüne koydum. Taşın atışı yavrunun kalbine geçti, ikisi bir süre birlikte attı."),
    _t("Ölçtün, ama kurtaramadın, demişti dağ. Bu kez kurtardı. Taş soğudu.")],
  ilk_kor: [_t("Koru yavrunun yanına koydum. Kor yaranın üstünde bir halka oldu, yavruyu ısıttı ama yakmadı."),
    _t("Yalnızca sana verileni yak. Kor kendini verdi ve söndü.")],
  ilgin_sac_teli: [_t("Saç telini yavrunun ayağına bağladım. Kuzeyden gelen şarkı bir an buraya döndü, yavruya ninni söyledi."),
    _t("Yavru uyudu, nefesi düzeldi. Şarkı kuzeye geri döndü; saç teli avucumda kayboldu.")],
};
/** Kefarete verilebilecek eşyalar: bulunan kadim nişanlar (boş sayfa ve annenin gözyaşı hariç). */
export function kefaretAdaylari(s: GameState): string[] {
  return AHITLER.filter(a => !a.bosSayfa && !a.kendi && (s.relics ?? []).includes(a.nisan) && KEFARET_VEDA[a.nisan]).map(a => a.nisan);
}
/** Verilen eşya (yoksa undefined). */
export function kefaretEsya(s: GameState): string | undefined {
  const k = Object.keys(s.story.flags).find(f => f.startsWith("kefaret_")); return k?.slice("kefaret_".length);
}
/** Eşyayı verir: kadim eşya ve büyüsü gider, ahdi sayfada "son kez tuttu" diye kalır. Eşyan yoksa kefaret sözle ödenir. */
export function kefaretOde(s: GameState, relic: string | null): boolean {
  if (s.story.flags.ah_on_kefaret !== undefined) return false;
  if (relic) { if (!kefaretAdaylari(s).includes(relic)) return false; s.relics = (s.relics ?? []).filter(r => r !== relic); s.story.flags["kefaret_" + relic] = s.day; }
  else if (kefaretAdaylari(s).length) return false;
  s.story.flags.ah_on_kefaret = s.day; return true;
}

/* ---------- kendi rünün: oyuncunun çizdiği işaret ---------- */
export const KENDI_RUN = "kendi_run";
export type Pt = { x: number; y: number };
/** Çizimi 0–1 kutusuna sığdırılmış 24 noktalık şablona çevirir (en-boy oranı korunur). */
export function runSablonu(pts: Pt[]): [number, number][] {
  const L = pathLength(pts); const n = 24; const out: Pt[] = [pts[0]]; let hedef = L / (n - 1), D = 0;
  for (let i = 1; i < pts.length && out.length < n; i++) {
    let a = pts[i - 1]; const b = pts[i]; let d = Math.hypot(b.x - a.x, b.y - a.y);
    while (D + d >= hedef && d > 0 && out.length < n) { const t = (hedef - D) / d; a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; out.push(a); d = Math.hypot(b.x - a.x, b.y - a.y); D = 0; }
    D += d;
  }
  while (out.length < n) out.push(pts[pts.length - 1]);
  const xs = out.map(p => p.x), ys = out.map(p => p.y); const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const k = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1;
  const ox = (1 - (Math.max(...xs) - x0) / k) / 2, oy = (1 - (Math.max(...ys) - y0) / k) / 2;
  return out.map(p => [+(ox + (p.x - x0) / k).toFixed(3), +(oy + (p.y - y0) / k).toFixed(3)] as [number, number]);
}
/** Üç çizim tutarlı mı: ilk çizim şablon olur, öbür ikisi ona benzemeli; annenin sayfalarındaki bir işarete fazla benzememeli. */
export function runDenetle(cizimler: Pt[][]): { ok: true; sablon: [number, number][]; q: number } | { ok: false; neden: string } {
  if (cizimler.length < 3) return { ok: false, neden: _t("Şekli üç kez çiz.") };
  if (cizimler.some(c => c.length < 2 || pathLength(c) < 60)) return { ok: false, neden: _t("Daha büyük çiz.") };
  const eski = recognize(cizimler[0], Object.keys(RUNES).filter(id => id !== KENDI_RUN));   // yeniden çizerken eski kendi rününe benzemesi serbest
  if (eski.q >= 0.75) return { ok: false, neden: _t("Bu şekil annemin sayfalarında var. Kendine ait bir şekil çiz.") };
  const sablon = runSablonu(cizimler[0]);
  runeKaydet(KENDI_RUN, _t("Kendi rünün"), sablon);
  const q = Math.min(runeScore(cizimler[1], KENDI_RUN), runeScore(cizimler[2], KENDI_RUN));
  if (q < 0.45) return { ok: false, neden: _t("Üç çizim birbirine benzemedi. Aynı şekli aynı yönde çiz.") };
  return { ok: true, sablon, q };
}
/** Kayıttaki rünü çizim tanıyıcıya ekler (yüklemede ve büyü çizilirken). */
export function kendiRunuYukle(s: GameState) { if (s.kendiRun?.length) runeKaydet(KENDI_RUN, _t("Kendi rünün"), s.kendiRun); }
export function kendiRunuKaydet(s: GameState, sablon: [number, number][]) { s.kendiRun = sablon; s.story.flags.ah_on_ahit_gun ??= s.day; kendiRunuYukle(s); }   // yavrular bu günden sonra büyür

/* ---------- Yavrular büyüsü ---------- */
export type Yavru = "ates" | "su" | "toprak" | "simsek";
/** resim: Defter'deki görsel esya_yavru_<resim>.webp */
export const YAVRULAR: { id: Yavru; ad: string; el: string; resim: string }[] = [
  { id: "ates", ad: _t("Köz"), el: _t("ateş"), resim: "yavru_koz" }, { id: "su", ad: _t("Saçak"), el: _t("su ve buz"), resim: "yavru_sacak" },
  { id: "toprak", ad: _t("Yamaç"), el: _t("toprak"), resim: "yavru_yamac" }, { id: "simsek", ad: _t("Çakın"), el: _t("şimşek"), resim: "yavru_cakin" },
];
/** Kullanım puanı eşikleri: Sv1 bir yavru, Sv2 iki, Sv3 üç, Sv4 dördü birden. */
export const YAVRU_ESIK = [0, 10, 30, 70];
export const yavruSeviye = (s: GameState) => YAVRU_ESIK.filter(e => (s.buyuPuan?.[YAVRU_ID] ?? 0) >= e).length;
/** Güç: ahitten sonraki gün sayısıyla büyür; ilk gün yarım, YAVRU_GUN günde tavana (1,5) ulaşır. */
export const YAVRU_GUN = 40;
export const YAVRU_GUC = { en: 0.5, cok: 1.5 };
export function yavruGun(s: GameState): number { const g = s.story.flags.ah_on_ahit_gun; return g === undefined ? 0 : Math.max(0, s.day - g); }
export function yavruGuc(s: GameState): number { return YAVRU_GUC.en + (YAVRU_GUC.cok - YAVRU_GUC.en) * Math.min(1, yavruGun(s) / YAVRU_GUN); }
export function yavruBoy(s: GameState): string { const g = yavruGun(s); return g < 10 ? _t("minicik") : g < 25 ? _t("gelişiyor") : g < YAVRU_GUN ? _t("neredeyse yetişkin") : _t("yetişkin"); }

/** Yükselme (toprak yavrusu): altından kaya sütunu kalkar. Altıgende tur, öbür sahnelerde saniye. */
export const YUKSEL = { tur: 2, sn: 6, menzilHex: 1, isabet: 15, menzil: 1.3 };

export interface Parca { kind: BuyuTuru; mul: number; topla?: boolean }
export interface YavruPlan { yavrular: Yavru[]; ad: string; parcalar: Parca[]; yuksel: boolean; ana: boolean }
const TEK: Record<Yavru, { ad: string; parcalar: Parca[] }> = {
  ates: { ad: _t("Köz yeri tutuşturdu"), parcalar: [{ kind: "ates", mul: 1 }] },
  su: { ad: _t("Saçak buz saçakları fırlattı"), parcalar: [{ kind: "buz", mul: 0.85 }] },
  toprak: { ad: _t("Yamaç kayayı kaldırdı"), parcalar: [{ kind: "kaya", mul: 0.9 }] },
  simsek: { ad: _t("Çakın yıldırım düşürdü"), parcalar: [{ kind: "simsek", mul: 1.1 }] },
};
const cift = (a: Yavru, b: Yavru) => [a, b].sort().join("+");
/** İki yavru birlikte gelince birleşik büyü (anahtar alfabetik: ates+simsek). */
export const IKILI: Record<string, { ad: string; parcalar: Parca[] }> = {
  "ates+toprak": { ad: _t("Magma deresi"), parcalar: [{ kind: "camur", mul: 0.4 }, { kind: "ates", mul: 1.5 }] },
  "simsek+su": { ad: _t("Fırtına"), parcalar: [{ kind: "su", mul: 0.5, topla: true }, { kind: "simsek", mul: 1.5 }] },
  "ates+simsek": { ad: _t("Alev hortumu"), parcalar: [{ kind: "ruzgar", mul: 0.6 }, { kind: "ates", mul: 1.3 }] },
  "ates+su": { ad: _t("Kaynar buhar"), parcalar: [{ kind: "perde", mul: 1.6 }] },
  "su+toprak": { ad: _t("Buz bataklığı"), parcalar: [{ kind: "camur", mul: 0.5 }, { kind: "buz", mul: 1.1 }] },
  "simsek+toprak": { ad: _t("Kaya yağmuru"), parcalar: [{ kind: "ruzgar", mul: 0.5 }, { kind: "kaya", mul: 1.4 }] },
};
const toplam = (p: Parca[]) => p.reduce((t, x) => t + x.mul, 0);
/** Tohumdan karıştırılmış yavru sırası (aynı tohum aynı yavruları getirir). */
export function yavruSec(seed: number, n: number): Yavru[] {
  const l: Yavru[] = ["ates", "su", "toprak", "simsek"]; let x = (seed >>> 0) || 1;
  for (let i = l.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = x % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
  return l.slice(0, Math.max(1, Math.min(4, n)));
}
/** Büyünün bu atıştaki hâli: hangi yavrular geldi, hangi parçalar vurur. Sv3: en güçlü ikili + üçüncünün tek büyüsü. Sv4: iki ikili ve ananın silueti. */
export function yavruPlan(sv: number, seed: number): YavruPlan {
  const y = yavruSec(seed, sv); const yuksel = y.includes("toprak");
  if (y.length === 1) return { yavrular: y, ad: TEK[y[0]].ad, parcalar: TEK[y[0]].parcalar, yuksel, ana: false };
  if (y.length === 2) { const c = IKILI[cift(y[0], y[1])]; return { yavrular: y, ad: c.ad, parcalar: c.parcalar, yuksel, ana: false }; }
  if (y.length === 3) {
    const secenek = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].map(([a, b, c]) => ({ c: IKILI[cift(y[a], y[b])], t: y[c] })).sort((p, q) => toplam(q.c.parcalar) - toplam(p.c.parcalar))[0];
    return { yavrular: y, ad: `${secenek.c.ad} · ${TEK[secenek.t].ad}`, parcalar: [...secenek.c.parcalar, ...TEK[secenek.t].parcalar], yuksel, ana: false };
  }
  const a = IKILI["ates+toprak"], b = IKILI["simsek+su"];
  return { yavrular: y, ad: _t("Dört yavru birden; üstlerinde ananın silueti"), parcalar: [...a.parcalar, ...b.parcalar].map(p => ({ ...p, mul: p.mul * 1.2 })), yuksel: true, ana: true };
}
