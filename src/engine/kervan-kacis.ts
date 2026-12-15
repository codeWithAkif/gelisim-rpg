// Kervan kaçışı (yan oyun): gece, dar geçit. Kervan sağa, geçidin ağzına koşar; kurtlar, sonra haydutlar arkadan kovalar.
// Üç şerit: kaya, kütük, çukur şeridi kapatır (çarpınca sarsılırsın: yavaşlar, yük düşer); sandık mal, rün taşı büyü hakkı verir.
// Kovalayanlar tek tek: her kurdun (sonra atlı haydudun) kendi şeridi ve mesafesi var; arabaya yetişen ısırır (yük düşer).
// Yay sınırsız ama yavaş dolar: bir kurda dokun, ok atılır. Haydut iki ok ister; atlı haydut varken okçular şeridine nişan alır.
// Büyü rünü hedefin üstüne çizilir (kacisBuyu hedefi): arkaya çizilen kovalayana, öne çizilen yola işler.
// Gücü çizimin kalitesine göre (cizimCarpan).
// Saf TypeScript: ekran ui/kervan-view.ts.
import { _t } from "../i18n";
import type { GameState } from "./state";
import type { Config } from "./config";
import { yanBasari } from "./ilan";
import { basariSay, buyukHakVer, odulVer, type Verilen } from "./yan-odul";
import { Rng } from "./rng";
/** Çizim kalitesi (0–1) büyünün gücünü çarpar: dağılan büyü (ESIK altı) boşa gider. */
export const CIZIM_ESIK = 0.3;
export const cizimCarpan = (q: number) => q < CIZIM_ESIK ? 0 : 0.4 + 0.9 * Math.min(1, q);

/** Geçidin en uzun boyu (m). Buraya varan kurtulur. */
export const KBOY = 1200;
/** Seviyeler: geçit 400 adımdan başlar, her seviye 200 uzar (5. seviye KBOY). Bir seviyeye varınca sıradaki açılır. */
export const SEVIYE_EN = 5;
export const seviyeBoy = (lv: number) => 400 + 200 * (Math.max(1, Math.min(SEVIYE_EN, lv)) - 1);
/** Açık en yüksek seviye (kayıttan). */
export const acikSeviye = (s: GameState) => Math.max(1, Math.min(SEVIYE_EN, s.kacis?.seviye ?? 1));
/** Kervanın hızı (m/sn). */
export const KHIZ = 10;
/** Kovalayanın kervana göre yaklaşma hızı (m/sn): kurt başta, zamanla artar; atlı haydut daha hızlı. */
export const KURT_YAKLAS = 1.6, YAKLAS_ART = 0.012, HAYDUT_YAKLAS = 2.4;
/** Haydutlar yolun bu oranından sonra katılır (1200 adımda 420): atlılar da gelir, atlı varken okçular atar. İlk seviyede (400) yalnız kurtlar. */
export const HAYDUT_ORAN = 0.35;
export const haydutX = (k: { boy: number }) => k.boy <= seviyeBoy(1) ? Infinity : Math.round(k.boy * HAYDUT_ORAN);
export const HAYDUT_X = Math.round(KBOY * HAYDUT_ORAN);
/** Kovalayan en çok bu kadar geride (m); gerisi kaybolur. Yeni gelen bu uzaklıktan çıkar. */
export const TAKIP_MAX = 40, TAKIP_ILK = 24;
/** Aynı anda en çok kaç kovalayan (haydutlar katılınca artar); yeni kovalayan aralığı (sn, ilerledikçe kısalır). */
export const KOVA_EN = 4, KOVA_EN_HAYDUT = 6, DOGUS = [3.7, 1.8] as const;
/** Yetişen kovalayanın ısırığı (yük) ve ısırdıktan sonra düştüğü mesafe. */
export const ISIRIK = { kurt: 11, haydut: 15 } as const, ISIRIK_GERI = 9;
/** Yay: sınırsız ok, dolması yavaş (sn); okun uçuşu mesafeyle uzar. Can: kurt 1, haydut 2. */
export const OK_DOLUM = 2.4, CAN = { kurt: 1, haydut: 2 } as const;
/** Büyü etkileri (çizim katı c ile çarpılır): alev yarıçapı (m), ayaz yarıçapı ve süresi, rüzgâr itişi, toprak duvarı sersemletmesi, öndeki kırma uzunluğu. */
export const ALEV_R = 4.5, ATES_DUVAR_SURE = 4, AYAZ_R = 8, AYAZ_SURE = 3.2, RUZGAR_IT = 12, SERSEM = 2.2, KIR_ON = 35;
/** Mesafe ölçüsünde bir şerit kaç metre sayılır. */
export const SERIT_M = 3;
export const SERIT = 3;
/** Çarpma: sarsıntı süresi (sn), sarsılırken hız katı, yük kaybı. */
export const SARS = { kaya: 1, kutuk: 0.8, cukur: 0.6 } as const;
export const SARS_HIZ = 0.45;
export const HASAR = { kaya: 9, kutuk: 7, cukur: 5, ok: 10 } as const;
/** Okun şeride düşmesi (sn): önce gölgesi görünür. */
export const OK_SURE = 1.3;
export const RUN_MAX = 3;

export type KTur = "kaya" | "kutuk" | "cukur" | "sandik" | "run";
export const ENGEL: KTur[] = ["kaya", "kutuk", "cukur"];
export interface KEngel { id: number; x: number; serit: number; tur: KTur; alindi?: boolean }
export interface KOk { id: number; serit: number; t: number }
/** Kovalayan: şeridi, kervanın kaç m gerisinde, canı; donuk ya da sersem iken durur (geride kalır). */
export interface KKova { id: number; tur: "kurt" | "haydut"; serit: number; d: number; can: number; donT: number; sersemT: number; seritT: number }
/** Oyuncunun uçan oku (hedefe t sn sonra varır). */
export interface KMermi { id: number; hedef: number; t: number }
/** Yere dikilen duvar (yerde durduğu için kervandan uzaklaşır): kaya (toprak arkaya) bir şeridi tutar, ilk toslayanda yıkılır;
 * ateş duvarı (alev yola) yolun enince bir sıra alev, süresince geçen her kovalayanı yakar (ana oyundaki "Ateş duvarı" kuralı). */
export interface KDuvar { id: number; tur: "kaya" | "ates"; serit: number; d: number; t: number }
/** Büyünün hedefi: öne (yol) ya da arkaya bir noktaya (şerit, kervanın kaç m gerisi). */
export type KHedef = { on: true; ates?: undefined } | { serit: number; d: number; ates?: "top" | "duvar" };
/** Büyüler (rün hedefin üstüne): ateş kovalayanın üstüne çizilirse ateş topu (çevresini yakar), boş yola çizilirse ateş duvarı; ayaz çevresini dondurur (donuk olan tek okla kırılır);
 * toprak önde engelleri kırar, arkada şeride kaya duvar diker; rüzgâr arkada kovalayanları savurur, önde kervanı hızlandırır. İkisi de okları dağıtır. */
export type KBuyu = "ates" | "ayaz" | "toprak" | "hava";
export const KBUYULER: KBuyu[] = ["ates", "ayaz", "toprak", "hava"];
export const KBUYU_RUN: Record<KBuyu, string> = { ates: "el_ates", ayaz: "el_ayaz", toprak: "el_toprak", hava: "el_hava" };
export const KBUYU_AD: Record<KBuyu, string> = { ates: _t("Ateş"), ayaz: _t("Ayaz"), toprak: _t("Toprak yarığı"), hava: _t("Rüzgâr") };
export const KBUYU_NE: Record<KBuyu, string> = {
  ates: _t("Kurda çiz: ateş topu. Yola çiz: ateş duvarı."), ayaz: _t("Üstüne çiz: çevresini dondurur, tek ok kırar."),
  toprak: _t("Öne çiz: engel kırar. Arkaya: kaya duvar."), hava: _t("Arkaya: savurur. Öne: kervanı hızlandırır."),
};
export type KOlay =
  | { k: "carpti"; tur: KTur; serit: number } | { k: "aldi"; tur: KTur } | { k: "ok"; serit: number; vurdu: boolean }
  | { k: "nisan"; serit: number } | { k: "haydut" } | { k: "buyu"; tur: KBuyu; c: number; hedef: KHedef } | { k: "kirdi"; n: number }
  | { k: "atti"; hedef: number } | { k: "vurdu"; id: number; oldu: boolean } | { k: "dustu"; id: number; tur: KKova["tur"]; serit: number; d: number }
  | { k: "isirdi"; id: number; tur: KKova["tur"] } | { k: "geldi"; id: number; tur: KKova["tur"] } | { k: "carpdu"; id: number };

export interface Kacis {
  boy: number; seviye: number;   // geçidin boyu ve seviyesi
  x: number; t: number; serit: number; takip: number; yuk: number; mal: number; run: number;
  sarsT: number; hizT: number; okT: number; dolum: number; dogT: number;
  engeller: KEngel[]; oklar: KOk[]; sonX: number; nextId: number; haydut: boolean;
  kova: KKova[]; mermiler: KMermi[]; duvarlar: KDuvar[];
  buyular: KBuyu[]; faz: "oyun" | "vardi" | "yakalandi" | "dagildi"; olay: KOlay[];
}

/** Bildiğin maddelerden büyüler (hiçbiri yoksa alev). */
export function kacisBuyulari(bilinen: string[]): KBuyu[] {
  const b = KBUYULER.filter(u => bilinen.includes(KBUYU_RUN[u]));
  return b.length ? b : ["ates"];
}

export function kacisBaslat(bilinen: string[], seviye = SEVIYE_EN): Kacis {
  const k: Kacis = { boy: seviyeBoy(seviye), seviye: Math.max(1, Math.min(SEVIYE_EN, seviye)), x: 0, t: 0, serit: 1, takip: TAKIP_ILK, yuk: 100, mal: 0, run: 1, sarsT: 0, hizT: 0, okT: 3, dolum: 0, dogT: DOGUS[0],
    engeller: [], oklar: [], sonX: 30, nextId: 1, haydut: false, kova: [], mermiler: [], duvarlar: [], buyular: kacisBuyulari(bilinen), faz: "oyun", olay: [] };
  for (const [s, d] of [[0, TAKIP_ILK], [2, TAKIP_ILK + 6]]) kovaEkle(k, "kurt", s, d);
  return k;
}
export function kovaEkle(k: Kacis, tur: KKova["tur"], serit: number, d: number): KKova {
  const v: KKova = { id: k.nextId++, tur, serit, d, can: CAN[tur], donT: 0, sersemT: 0, seritT: 2 + (k.nextId % 5) * 0.7 }; k.kova.push(v); return v;
}
/** En yakın kovalayanın mesafesi (yoksa TAKIP_MAX). */
export const enYakin = (k: Kacis) => k.kova.reduce((m, v) => Math.min(m, v.d), TAKIP_MAX);
/** Kovalayan duruyor mu (donuk ya da sersem). */
export const duruyor = (v: KKova) => v.donT > 0 || v.sersemT > 0;
/** Kovalayanın kervana göre yaklaşma hızı (durursa kervanın hızıyla geride kalır). */
export const yaklasma = (k: Kacis, v: KKova) => duruyor(v) ? -kervanHiz(k) : (v.tur === "haydut" ? HAYDUT_YAKLAS : KURT_YAKLAS) + k.t * YAKLAS_ART + (k.sarsT > 0 ? KHIZ * (1 - SARS_HIZ) : 0) - (k.hizT > 0 ? KHIZ * 0.5 : 0);
const uzaklik = (v: { serit: number; d: number }, h: { serit: number; d: number }) => Math.hypot((v.serit - h.serit) * SERIT_M, v.d - h.d);

/** Kervanın o anki hızı. */
export const kervanHiz = (k: Kacis) => KHIZ * (k.sarsT > 0 ? SARS_HIZ : 1) * (k.hizT > 0 ? 1.5 : 1);

/** Yolu önden üret: sıralar arası mesafe ilerledikçe kısalır; bir sırada en çok iki şerit kapanır (biri hep açık). */
function uret(k: Kacis, rng: Rng) {
  while (k.sonX < k.x + 70 && k.sonX < k.boy - 15) {
    const p = k.sonX / k.boy;
    k.sonX += 15 - 6 * p + rng.next() * 5;
    const kapali = rng.chance(10 + 45 * p) ? 2 : 1;
    const seritler = [0, 1, 2].sort(() => rng.next() - 0.5);
    for (let i = 0; i < kapali; i++) k.engeller.push({ id: k.nextId++, x: k.sonX, serit: seritler[i], tur: rng.pick(ENGEL) });
    const bos = seritler[kapali];
    if (rng.chance(12)) k.engeller.push({ id: k.nextId++, x: k.sonX + 6, serit: bos, tur: "run" });
    else if (rng.chance(30)) k.engeller.push({ id: k.nextId++, x: k.sonX + 6, serit: bos, tur: "sandik" });
  }
}

/** Şerit değiştir (−1 yukarı, +1 aşağı). */
export function seritDegis(k: Kacis, yon: number): boolean {
  if (k.faz !== "oyun") return false;
  const s = Math.max(0, Math.min(SERIT - 1, k.serit + yon)); if (s === k.serit) return false;
  k.serit = s; return true;
}

/** Bir zaman adımı. */
export function kacisAdim(k: Kacis, dt: number, rng: Rng) {
  if (k.faz !== "oyun") return;
  k.t += dt;
  for (const n of ["sarsT", "hizT", "dolum"] as const) k[n] = Math.max(0, k[n] - dt);
  const v = kervanHiz(k), x0 = k.x;
  k.x += v * dt;
  kovalar(k, dt, rng);
  if (!k.haydut && k.x >= haydutX(k)) { k.haydut = true; k.okT = 1.5; k.olay.push({ k: "haydut" }); const h = kovaEkle(k, "haydut", rng.int(0, SERIT - 1), TAKIP_MAX - 4); k.olay.push({ k: "geldi", id: h.id, tur: h.tur }); }
  uret(k, rng);
  // kervanın burnu x + 1'de: bu adımda geçtiği sıralar
  for (const e of k.engeller) {
    if (e.alindi || e.serit !== k.serit || e.x <= x0 + 1 || e.x > k.x + 1) continue;
    e.alindi = true;
    if (e.tur === "sandik") { k.mal++; k.olay.push({ k: "aldi", tur: e.tur }); }
    else if (e.tur === "run") { k.run = Math.min(RUN_MAX, k.run + 1); k.olay.push({ k: "aldi", tur: e.tur }); }
    else { k.sarsT = SARS[e.tur]; k.yuk -= HASAR[e.tur]; k.olay.push({ k: "carpti", tur: e.tur, serit: e.serit }); }
  }
  k.engeller = k.engeller.filter(e => e.x > k.x - 20);
  // okçular: şeride nişan alır, gölgesi düşer, OK_SURE sonra ok iner
  if (k.haydut && k.kova.some(v => v.tur === "haydut")) {
    k.okT -= dt;
    if (k.okT <= 0) { k.oklar.push({ id: k.nextId++, serit: k.serit, t: OK_SURE }); k.olay.push({ k: "nisan", serit: k.serit });
      k.okT = Math.max(1.6, 3.6 - 2 * (k.x - haydutX(k)) / (k.boy - haydutX(k))) + rng.next() * 0.8; }
    for (const o of k.oklar) { o.t -= dt;
      if (o.t <= 0) { const vurdu = o.serit === k.serit && k.hizT <= 0; if (vurdu) { k.yuk -= HASAR.ok; k.sarsT = Math.max(k.sarsT, 0.4); } k.olay.push({ k: "ok", serit: o.serit, vurdu }); } }
    k.oklar = k.oklar.filter(o => o.t > 0);
  }
  k.takip = enYakin(k);
  if (k.yuk <= 0) { k.yuk = 0; k.faz = k.olay.some(o => o.k === "isirdi") ? "yakalandi" : "dagildi"; }
  else if (k.x >= k.boy) { k.x = k.boy; k.faz = "vardi"; }
}

/** Kovalayanlar: yaklaşır, şerit değiştirir (yaklaşınca kervanın şeridine), yetişince ısırıp geri düşer; duvara çarpar; yenileri gelir. Oklar uçar. */
function kovalar(k: Kacis, dt: number, rng: Rng) {
  const v0 = kervanHiz(k);
  for (const w of k.duvarlar) { w.d += v0 * dt; w.t -= dt; }
  k.duvarlar = k.duvarlar.filter(w => w.d < TAKIP_MAX && w.t > 0);
  for (const v of k.kova) {
    v.donT = Math.max(0, v.donT - dt); v.sersemT = Math.max(0, v.sersemT - dt);
    const d0 = v.d; v.d -= yaklasma(k, v) * dt;
    if (!duruyor(v)) { v.seritT -= dt;
      if (v.seritT <= 0) { v.seritT = 1.6 + rng.next() * 2.4; const hedef = v.d < 8 ? k.serit : rng.int(0, SERIT - 1); v.serit += Math.sign(hedef - v.serit); } }
    for (const w of k.duvarlar) if ((w.tur === "ates" || w.serit === v.serit) && d0 >= w.d && v.d < w.d + 0.6) {   // duvara toslar (ateş duvarı bütün yolu tutar)
      v.can--; v.sersemT = SERSEM; v.d = w.d + 1.5; k.olay.push({ k: "carpdu", id: v.id }); if (w.tur === "kaya") w.t = 0; }
    if (v.d <= 0 && v.can > 0) { k.yuk -= ISIRIK[v.tur]; k.sarsT = Math.max(k.sarsT, 0.4); v.d = ISIRIK_GERI; k.olay.push({ k: "isirdi", id: v.id, tur: v.tur }); }
  }
  for (const m of k.mermiler) { m.t -= dt; if (m.t > 0) continue; const v = k.kova.find(q => q.id === m.hedef); if (!v) continue;
    v.can = v.donT > 0 ? 0 : v.can - 1; k.olay.push({ k: "vurdu", id: v.id, oldu: v.can <= 0 }); }
  k.mermiler = k.mermiler.filter(m => m.t > 0);
  for (const v of k.kova) if (v.can <= 0) k.olay.push({ k: "dustu", id: v.id, tur: v.tur, serit: v.serit, d: v.d });
  k.kova = k.kova.filter(v => v.can > 0 && v.d < TAKIP_MAX + 6);
  // yeni gelenler: ilerledikçe sıklaşır; haydutlar katılınca atlılar da
  k.dogT -= dt; const en = k.haydut ? KOVA_EN_HAYDUT : KOVA_EN;
  if (k.dogT <= 0) { const p = Math.min(1, k.x / k.boy); k.dogT = DOGUS[0] + (DOGUS[1] - DOGUS[0]) * p + rng.next() * 1.5;
    if (k.kova.length < en) { const tur = k.haydut && rng.chance(35) ? "haydut" : "kurt"; const v = kovaEkle(k, tur, rng.int(0, SERIT - 1), TAKIP_MAX - rng.next() * 4); k.olay.push({ k: "geldi", id: v.id, tur }); } }
}

/** Ok at: sınırsız ama yay dolmadan (OK_DOLUM) atılmaz. Ok hedefe mesafesiyle orantılı sürede varır. */
export function kacisOkAt(k: Kacis, hedef: number): boolean {
  const v = k.kova.find(q => q.id === hedef); if (k.faz !== "oyun" || k.dolum > 0 || !v) return false;
  k.dolum = OK_DOLUM; k.mermiler.push({ id: k.nextId++, hedef, t: 0.25 + v.d * 0.015 }); k.olay.push({ k: "atti", hedef }); return true;
}

/** Büyü at: bir rün hakkı harcar; çizim dağıldıysa (cizimCarpan 0) hak boşa gider. Hedef rünün çizildiği yer. */
export function kacisBuyu(k: Kacis, tur: KBuyu, q: number, hedef: KHedef = { on: true }): boolean {
  if (k.faz !== "oyun" || k.run < 1 || !k.buyular.includes(tur)) return false;
  k.run--; const c = cizimCarpan(q);
  // alev ve ayaz önde iş görmez: en yakın kovalayana gider (bağışlayıcı)
  if ("on" in hedef && (tur === "ates" || tur === "ayaz")) { const v = [...k.kova].sort((a, b) => a.d - b.d)[0]; hedef = v ? { serit: v.serit, d: v.d } : { serit: k.serit, d: 6 }; }
  k.olay.push({ k: "buyu", tur, c, hedef });
  if (c <= 0) return true;
  if ("on" in hedef) {
    if (tur === "hava") { k.hizT = 3 * c; k.oklar = []; }
    else if (tur === "toprak") { const on = k.x + KIR_ON * c; let n = 0;
      for (const e of k.engeller) if (!e.alindi && ENGEL.includes(e.tur) && e.x > k.x && e.x <= on) { e.alindi = true; n++; }
      k.olay.push({ k: "kirdi", n }); }
    return true;
  }
  const h = hedef;
  if (tur === "ates" && hedef.ates === "duvar") k.duvarlar.push({ id: k.nextId++, tur: "ates", serit: h.serit, d: Math.max(1, Math.min(h.d, enYakin(k) - 1.5)), t: ATES_DUVAR_SURE * c });
  else if (tur === "ates") for (const v of k.kova) { if (uzaklik(v, h) <= ALEV_R * c) v.can -= 2; }
  else if (tur === "ayaz") for (const v of k.kova) { if (uzaklik(v, h) <= AYAZ_R * c) v.donT = AYAZ_SURE * c; }
  else if (tur === "hava") { k.oklar = []; for (const v of k.kova) if (Math.abs(v.serit - h.serit) <= 1) { v.d = Math.min(TAKIP_MAX, v.d + RUZGAR_IT * c * (v.serit === h.serit ? 1 : 0.6)); v.sersemT = Math.max(v.sersemT, 0.6); } }
  else k.duvarlar.push({ id: k.nextId++, tur: "kaya", t: 99, serit: h.serit, d: Math.max(1, Math.min(h.d, enYakinSeritte(k, h.serit) - 1.5)) });
  for (const v of k.kova) if (v.can <= 0) k.olay.push({ k: "dustu", id: v.id, tur: v.tur, serit: v.serit, d: v.d });
  k.kova = k.kova.filter(v => v.can > 0);
  return true;
}
/** Şeritteki en yakın kovalayan (yoksa 12 m): duvar onun önüne dikilir. */
const enYakinSeritte = (k: Kacis, s: number) => k.kova.filter(v => v.serit === s).reduce((m, v) => Math.min(m, v.d), 12);

/** Puan: varırsan kalan yük ve mal; varamazsan gidilen yol. */
export const kacisPuan = (k: Kacis) => Math.round(k.x / 10) + (k.faz === "vardi" ? k.yuk + k.mal * 15 : k.mal * 5);

/** Rekoru kayda yaz (ana oyuna başka dokunmaz). */
/** Varışın ana oyundaki küçük ödülü: 2 bakır, yükün yarısından çoğu kurtulduysa +1, her sandık mal +1 (en çok 6). */
export const kacisOdulu = (k: Kacis) => Math.min(6, 2 + (k.yuk >= 50 ? 1 : 0) + k.mal);
export function kacisKaydet(cfg: Config, s: GameState, k: Kacis): { puan: number; rekor: boolean; verilen?: Verilen; sayildi: boolean; yeniSeviye?: number } {
  const puan = kacisPuan(k); const r = s.kacis ?? { enIyi: 0, vardi: 0, kosu: 0 };
  const rekor = puan > r.enIyi, acik = acikSeviye(s);
  const yeniSeviye = k.faz === "vardi" && k.seviye >= acik && acik < SEVIYE_EN ? acik + 1 : undefined;   // açık en yüksek seviyeye varınca sıradaki açılır
  s.kacis = { ...r, enIyi: Math.max(r.enIyi, puan), vardi: r.vardi + (k.faz === "vardi" ? 1 : 0), kosu: r.kosu + 1, seviye: yeniSeviye ?? acik };
  if (k.faz !== "vardi") return { puan, rekor, sayildi: false };
  if (yeniSeviye) buyukHakVer(s);   // yeni bir seviyeyi ilk aşışta büyük ödül hakkı
  yanBasari(s, "kervan", k.seviye);   // üstlenilen ilan (günlük sınırdan bağımsız)
  const b = basariSay(s, "kervan"); if (!b.sayildi) return { puan, rekor, sayildi: false, yeniSeviye };
  return { puan, rekor, verilen: odulVer(cfg, s, { bakir: kacisOdulu(k) }), sayildi: true, yeniSeviye };
}
