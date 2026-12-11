// Yolda karşına çıkanların bedeli ve hatırası (DOM yok): kaybedilen yol savaşı, muhtara ayrılan bakır, cebe konan bakır,
// yardım edilen yaşlı kadın, ıslak uyku, geri çekilinen kurt. Seçimden önce risk görünür (secimRiski). Test: tests/yol.test.ts.
import { _t } from "../i18n";
import type { Config } from "./config";
import { type GameState, log, DAY_MINUTES, addRep } from "./state";
import { Rng } from "./rng";
import { addItem, removeItem, freeCount, itemInfo } from "./inventory";
import { KEEPSAKES } from "./finance";
import { place } from "./travel";
import { yor } from "./yemek";

export interface YolHafiza { emanet?: number; bakirAldi?: number; yasli?: number; islak?: number; kurt?: Record<string, number>; yara?: boolean }
export const yolOf = (s: GameState): YolHafiza => (s.yol ??= {});

/* ---------- kaybedilen yol savaşı ---------- */
export const KAYIP = { dakika: 60, yaraCan: 0.8 };
/** Yarayla en yüksek can düşer (uyuyunca geçer): dört sahne maxHp üzerinden aynı değeri okur. */
export const yaraCarpan = (s: GameState) => s.yol?.yara ? KAYIP.yaraCan : 1;
/** Yolda yenilince: çantadan bir şey düşer, yara uykuya kadar en yüksek canı düşürür, bir saat kaybolur. */
export function yolKaybi(cfg: Config, s: GameState, seed: number): string {
  const rng = new Rng(seed | 0); const y = yolOf(s); y.yara = true;
  s.minute = Math.min(DAY_MINUTES, s.minute + KAYIP.dakika);
  const adaylar = Object.keys(s.inventory).filter(id => !KEEPSAKES.has(id) && freeCount(cfg, s, id) > 0 && (s.inventory[id] ?? 0) > 0);
  let dusen = "";
  if (adaylar.length) { const id = rng.pick(adaylar); removeItem(s, id, 1); dusen = id; }
  const ad = dusen ? itemInfo(cfg, dusen).name : "";
  const text = _t`${dusen ? _t`Kaçarken çantandan ${ad} düştü. ` : ""}Yaran uyuyana kadar seni yavaşlatır (en yüksek can %${Math.round((1 - KAYIP.yaraCan) * 100)} az); toparlanmak bir saat sürdü.`;
  log(s, text, "warn"); return text;
}
/** Uyku yarayı kapatır, ıslaklığı kurutur. Islak uyuyan (konak dışında) üşür: sabah enerjisi düşük başlar, Ayazkale'de daha çok. */
export const ISLAK = { enerji: 15, ayaz: 25 };
export function yolUyku(s: GameState, konak: boolean): string | null {
  const y = yolOf(s); y.yara = false; if (y.islak === undefined) return null;
  delete y.islak; if (konak) return null;
  const kayip = place(s.location)?.region === "ayazkale" ? ISLAK.ayaz : ISLAK.enerji;
  yor(s, kayip);
  const text = _t`Islak giysilerle uyudun; gece üşüdün. Sabah enerjin ${kayip} eksik.`; log(s, text, "warn"); return text;
}

/* ---------- seçimlerin hatırası: köye varınca ---------- */
export const KOY = "koy_meydani";
export const SAHIP_SORAR = 0.5, SAHIP_GUN = 6;
/** Köye (muhtarlığa) varınca: ayrılan bakır teslim edilir; cebe konan bakırın sahibi bazen sorar; yardım edilen yaşlı kadın teşekkür eder. */
export function koyeVaris(cfg: Config, s: GameState): string[] {
  if (s.location !== KOY) return [];
  const y = yolOf(s); const out: string[] = [];
  if (y.emanet) { addRep(s, "taspinar", "guven", 1); addRep(s, "taspinar", "onur", 0.5); out.push(_t`Yolda bulduğun ${y.emanet} bakırı muhtara bıraktın. Esme başını salladı; köy duydu.`); delete y.emanet; }
  if (y.bakirAldi !== undefined) {
    if (s.day - y.bakirAldi <= SAHIP_GUN && new Rng((s.seed * 131 + y.bakirAldi * 17) | 0).chance(SAHIP_SORAR * 100)) { addRep(s, "taspinar", "guven", -0.5); out.push(_t("Meydanda bir adam yolda kesesini düşürdüğünü anlatıyordu: üç bakır. Gözü sana takıldı.")); }
    delete y.bakirAldi;
  }
  if (y.yasli !== undefined) { const d = addItem(cfg, s, "ekmek", 1); out.push(d ? _t("Yükünü taşıdığın yaşlı kadın seni tanıdı; ekmek uzattı ama çantanda yer yoktu.") : _t("Yükünü taşıdığın yaşlı kadın seni tanıdı: \"Yolda bana el veren sendin.\" Sıcak bir ekmek verdi.")); addRep(s, "taspinar", "taninirlik", 0.5); delete y.yasli; }
  for (const t of out) log(s, t, "info");
  return out;
}

/* ---------- geri çekilinen kurt yolda kalır ---------- */
export const yolAnahtar = (a: string, b: string) => [a, b].sort().join(">");
export const KURT_KALIR = 3, KURT_AGIRLIK = 4;
/** Bu yolda yakın zamanda geri çekildiğin bir kurt var mı (o kurt yine çıkar). */
export const yolKurdu = (s: GameState, a: string, b: string) => { const d = s.yol?.kurt?.[yolAnahtar(a, b)]; return d !== undefined && s.day - d <= KURT_KALIR; };

/* ---------- seçimden önce risk ---------- */
const lv = (s: GameState, a: string) => s.attrs[a]?.level ?? 0;
export const geriKacisSans = (s: GameState) => Math.min(90, 40 + lv(s, "irade") * 1.2 + lv(s, "stres") * 0.8);
export const tokezSans = (s: GameState) => Math.min(92, 50 + lv(s, "refleks") * 1.5);
/** Seçim düğmesinin altında görünen kısa risk notu. */
export function secimRiski(s: GameState, ev: string, secim: string): string | undefined {
  switch (`${ev}:${secim}`) {
    case "kurt:geri": return _t`%${Math.round(geriKacisSans(s))} sıyrılırsın; olmazsa kurt atılır. Kurt bu yolda kalır.`;
    case "kurt:savas": case "suru:savas": return _t("Kaybedersen çantandan bir şey düşer, uyuyana kadar yaralı kalırsın.");
    case "kurt:ates": case "suru:ates": return _t("8 mana.");
    case "tokez:devam": return _t`%${Math.round(tokezSans(s))} dengeni bulursun; yoksa bileğin burkulur (−3 can).`;
    case "saganak:devam": return _t("Islanırsın: konaklamadan uyursan sabah enerjin düşük olur.");
    case "bakir:al": return _t("Sahibi çıkabilir.");
    case "bakir:teslim": return _t("Köye varınca muhtara bırakırsın.");
    case "yasli:yardim": return _t("+20 dk ve biraz yorgunluk.");
    case "kervan_pusu:birak": return _t("Yükün yaklaşık üçte biri gider.");
    default: return undefined;
  }
}
