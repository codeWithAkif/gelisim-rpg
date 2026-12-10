// Dünya haritası: yerler, yollar ve kim nerede. Koordinatlar ülke haritası birimidir (1000 × 1400).
// Taşpınar vadisi haritanın ortasında; uzak yerler sonraki bölümlerde açılır.
import { _t } from "../i18n";

import { TASPINAR_NPC_PLACE } from "./taspinar";
import { YAN_NPC_PLACE } from "./yan-hikaye";
import { CHAPTER_PLACES, CHAPTER_ROADS, CHAPTER_NPC_PLACE } from "./chapters";
import { KAMP_YERLERI, kampYollari } from "./kervan";

export interface Place {
  id: string; name: string; x: number; y: number; desc: string;
  region: "taspinar" | "karacam" | "ayazkale" | "ardic";
  chapter?: string;       // kilitliyse hangi bölümde açılacağı
  unlock?: string;        // bu hikâye sayfasına ulaşınca açılır
  hub?: boolean;          // ülke ölçeğinde görünen şehir merkezi
  icon: "dag" | "ev" | "meydan" | "ocak" | "dere" | "koru" | "sehir" | "kale";
}
export const PLACES: Place[] = [
  { id: "yayla", name: _t("Hasan'ın yaylası"), x: 440, y: 563, region: "taspinar", icon: "dag", desc: _t("Köyün üstünde, rüzgârlı bir yayla. Hasan'ın sürüsü burada otluyor; kurtlar kuzeydeki ağaçlıktan iniyor.") },
  { id: "zehra_evi", name: _t("Zehra'nın evi"), x: 434, y: 621, region: "taspinar", icon: "ev", desc: _t("Yamaçta, otların arasında tek başına bir ev. Kapıda kuruyan şifalı bitkiler asılı.") },
  { id: "koy_meydani", name: _t("Taşpınar meydanı"), x: 516, y: 709, region: "taspinar", icon: "meydan", desc: _t("Çeşmenin başı. Muhtar Esme'nin evi, fırın ve küçük pazar burada.") },
  { id: "demirhane", name: _t("Kemal'in demirhanesi"), x: 564, y: 693, region: "taspinar", icon: "ocak", desc: _t("Ocağın isi duvarlara sinmiş. Örsün sesi meydana kadar gelir.") },
  { id: "nuri_evi", name: _t("Nuri'nin evi"), x: 463, y: 727, region: "taspinar", icon: "ev", desc: _t("Derenin yanında, pencereleri büyük bir ev. İçeriden yağlı boya kokusu gelir.") },
  { id: "dere", name: _t("Dere kenarı"), x: 463, y: 772, region: "taspinar", icon: "dere", desc: _t("Soğuk, berrak bir dere. Yüzmek için derin bir göl yeri var.") },
  { id: "koru", name: _t("Meşe korusu"), x: 543, y: 597, region: "taspinar", icon: "koru", desc: _t("Sık meşeler, devrik kütükler. Odun kesmek ve avlanmak için.") },
  // 10. Ahd (content/onuncu-ahit.ts): yaylanın öbür yanı; ilk ahit tamamlanınca açılır
  { id: "ardictepe", name: _t("Ardıçtepe"), x: 398, y: 526, region: "taspinar", icon: "ev", unlock: "ah_on_soylenti", desc: _t("Yaylanın öbür yanında on beş hanelik bir köy. Ardıçlar arasında taş evler; geceleri kapılar üç kez sürgülenir.") },
];

export interface Road { a: string; b: string; pts: [number, number][]; kind?: "patika" | "yol" }
PLACES.push(...CHAPTER_PLACES, ...KAMP_YERLERI);
// Yerler harita görsellerine göre konumlandı (harita_ulke 1400 boy, harita_vadi 384..604 × 497..827 kutusunda).
const P = (id: string): [number, number] => { const p = PLACES.find(q => q.id === id)!; return [p.x, p.y]; };
/** Kısa köy patikası: iki yer arası hafif kıvrımlı. */
const via = (a: string, b: string): [number, number][] => { const [ax, ay] = P(a), [bx, by] = P(b); return [[ax, ay], [(ax + bx) / 2 + (by - ay) * 0.12, (ay + by) / 2 - (bx - ax) * 0.12], [bx, by]]; };
export const ROADS: Road[] = [
  { a: "yayla", b: "zehra_evi", kind: "patika", pts: via("yayla", "zehra_evi") },
  { a: "zehra_evi", b: "koy_meydani", kind: "patika", pts: via("zehra_evi", "koy_meydani") },
  { a: "yayla", b: "koru", kind: "patika", pts: via("yayla", "koru") },
  { a: "yayla", b: "ardictepe", kind: "patika", pts: via("yayla", "ardictepe") },
  { a: "koru", b: "demirhane", kind: "patika", pts: via("koru", "demirhane") },
  { a: "koy_meydani", b: "demirhane", kind: "yol", pts: via("koy_meydani", "demirhane") },
  { a: "koy_meydani", b: "nuri_evi", kind: "yol", pts: via("koy_meydani", "nuri_evi") },
  { a: "nuri_evi", b: "dere", kind: "patika", pts: via("nuri_evi", "dere") },
  { a: "demirhane", b: "karacam", kind: "yol", pts: [P("demirhane"), [662, 718], [729, 808], P("karacam")] },
  { a: "dere", b: "ardic", kind: "yol", pts: [P("dere"), [538, 875], [404, 987], P("ardic")] },
  { a: "yayla", b: "ayaz_gecit", kind: "patika", pts: [P("yayla"), [505, 505], P("ayaz_gecit")] },
  ...CHAPTER_ROADS,
  ...kampYollari(P),
];

/** Kimin nerede olduğu. */
export const NPC_PLACE: Record<string, string> = { hasan: "yayla", ayse: "koy_meydani", nuri: "nuri_evi", kemal: "demirhane", zehra: "zehra_evi", ...TASPINAR_NPC_PLACE, ...CHAPTER_NPC_PLACE, ...YAN_NPC_PLACE };
export const REGION_NAMES: Record<Place["region"], string> = { taspinar: _t("Taşpınar"), karacam: _t("Karaçam"), ayazkale: _t("Ayazkale"), ardic: _t("Ardıç") };
/** Belli yerlerde yapılabilen çalışmalar (yoksa her yerde). Dersler öğretmenin yerinde. */
export const ACTIVITY_PLACES: Record<string, string[]> = {
  yuzme: ["dere"], tirmanma: ["yayla"], odun: ["koru"], avcilik: ["koru"],
};
export const SHOP_PLACE = "koy_meydani";
export const START_PLACE = "yayla";
