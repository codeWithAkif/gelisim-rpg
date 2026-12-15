// Kervan yolunun çevresi: haydut yatakları, at ve kiralık muhafızlar. Kurallar engine/haydut.ts, engine/at.ts ve
// engine/trade.ts içinde. Editörde karşılığı yok.
import { _t } from "../i18n";
import type { Place, Road } from "./map";
import type { Region } from "./trade";

/* ---------- haydut yatakları ---------- */
/** Bir yatak dolu oldukça yanından geçen kervan yollarına pusu sık kurulur ve baskın ağır olur.
 *  Basıp boşaltırsan KAMP_DOLMA gün sonra yeniden dolar. */
export interface Kamp {
  id: string; ad: string; yer: string; yollar: [Region, Region][];
  foes: string[]; ganimet: { money: [number, number]; items: Record<string, number> }; desc: string;
}
export const KAMP_DOLMA = 7;
export const KAMPLAR: Kamp[] = [
  { id: "kizilyar", ad: _t("Kızılyar yatağı"), yer: "haydut_kizilyar",
    yollar: [["taspinar", "karacam"], ["karacam", "ayazkale"], ["karacam", "ardic"]],
    foes: ["haydut", "haydut", "haydut"], ganimet: { money: [18, 30], items: { ok: 4, peksimet: 2, pastirma: 1 } },
    desc: _t("Karaçam yolunun üstündeki kızıl yarlarda bir haydut yatağı. Yoldan geçen arabayı tepeden sayarlar.") },
  { id: "buzyalak", ad: _t("Buzyalak yatağı"), yer: "haydut_buzyalak",
    yollar: [["taspinar", "ayazkale"], ["karacam", "ayazkale"], ["ayazkale", "ardic"]],
    foes: ["haydut", "haydut", "haydut", "haydut"], ganimet: { money: [26, 40], items: { deri: 3, ok: 4 } },
    desc: _t("Kar geçidine çıkan yolun yamacında, kayaya oyulmuş in. Geçitte donan kervanları bunlar soyar.") },
  { id: "sazlik", ad: _t("Sazlık yatağı"), yer: "haydut_sazlik",
    yollar: [["taspinar", "ardic"], ["karacam", "ardic"], ["ayazkale", "ardic"]],
    foes: ["haydut", "haydut", "muhafiz", "haydut"], ganimet: { money: [30, 48], items: { ok: 5, peynir: 1, balik: 1 } },
    desc: _t("Dere boyunca uzanan sazlığın içinde kazıklı bir çit. Vezirin kaçak muhafızları da aralarında.") },
];
export const kamp = (id: string) => KAMPLAR.find(k => k.id === id);
/** Baskın: ne kadar sürer, ne kadar yorar. */
export const BASKIN_DAKIKA = 45, BASKIN_ENERJI = 14, BASKIN_EN_AZ_ENERJI = 25;

export const KAMP_YERLERI: Place[] = [
  { id: "haydut_kizilyar", name: _t("Kızılyar haydut yatağı"), x: 690, y: 748, region: "karacam", unlock: "mektup", icon: "dag",
    desc: _t("Kızıl toprak yarların arasında çadırlar ve sönmüş ocaklar. Yukarıdan Karaçam yolu avuç içi gibi görünüyor.") },
  { id: "haydut_buzyalak", name: _t("Buzyalak haydut yatağı"), x: 478, y: 472, region: "ayazkale", unlock: "k_defter", icon: "dag",
    desc: _t("Kayaya oyulmuş bir in; ağzında kar tutmuyor, içeride ateş yanıyor.") },
  { id: "haydut_sazlik", name: _t("Sazlık haydut yatağı"), x: 486, y: 936, region: "ardic", unlock: "a_ocak", icon: "dere",
    desc: _t("Sazların arasında kazıklı bir çit. Dereden gelen kervanın sesi buraya kadar gelir.") },
];
const xy = (id: string): [number, number] => { const p = KAMP_YERLERI.find(q => q.id === id)!; return [p.x, p.y]; };
export const kampYollari = (P: (id: string) => [number, number]): Road[] => [
  { a: "demirhane", b: "haydut_kizilyar", kind: "patika", pts: [P("demirhane"), [636, 704], xy("haydut_kizilyar")] },
  { a: "yayla", b: "haydut_buzyalak", kind: "patika", pts: [P("yayla"), [470, 520], xy("haydut_buzyalak")] },
  { a: "dere", b: "haydut_sazlik", kind: "patika", pts: [P("dere"), [512, 858], xy("haydut_sazlik")] },
  // Yatağın kendi bölgesinden de doğrudan patika: Karaçam'dan gidene Taşpınar'a dönmek gerekmesin.
  { a: "karacam", b: "haydut_kizilyar", kind: "patika", pts: [P("karacam"), [742, 806], xy("haydut_kizilyar")] },
  { a: "ayaz_gecit", b: "haydut_buzyalak", kind: "patika", pts: [P("ayaz_gecit"), [520, 446], xy("haydut_buzyalak")] },
  { a: "ardic", b: "haydut_sazlik", kind: "patika", pts: [P("ardic"), [430, 1010], xy("haydut_sazlik")] },
];

/* ---------- at ---------- */
/** At pahalıdır ve her gece yem ister. Atla yolculuk daha kısa sürer, daha az yorar; basılan kervana yetişirsin. */
export const AT = {
  fiyat: 480, bakim: 5, satis: 220, yer: "karacam",
  hiz: 1.6,            // yol süresi bu kadar kısalır
  yorgunluk: 0.5,      // yürümeye göre enerji
  acEnCok: 2,          // bu kadar gece yemsiz kalan at koşmaz
  kacar: 5,            // bu kadar gece yemsiz kalan at kaçar
  adlar: [_t("Kırat"), _t("Doru"), _t("Yağız"), _t("Ceren"), _t("Boz"), _t("Sürmeli")],
};
/** Atla basılan kervana yetişmek: dakika (yolun uzunluğuna göre) ve enerji. */
export const KURTARMA = { dakika: 60, gunBasi: 25, enerji: 12, enAzEnerji: 20 };

/* ---------- kiralık muhafız ---------- */
/** Ticaret yerinde, sefer başına tutulan muhafız: günü belli bir ücret, gücü sabit. Kendi adamın yetmezse. */
export const MUHAFIZ = { gunluk: 4, guc: 6, enCok: 6 };
/** Eşlik: araba yürüyüşü yavaşlatır. */
export const ESLIK_YAVAS = 1.5;
