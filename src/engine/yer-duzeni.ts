// Bir yerin düzeni: placeActions'ın döndürdüğü işler ana listeye ya da yerin köşelerine (Konak, Ocak, Pazar, İlan tahtası,
// Örs, İşaretler, Çalışma) dağılır. Ana listede o yerdeki görevler, mola, arama ve maceralar kalır; gerisi sahibine gider.
// Bütün bölgeler aynı kural. Köşelerin adı ve sahipleri content/yer-kose.ts içinde. DOM yok.
import type { PlaceAction } from "./actions";
import { KOSELER, KOSE_SIRA, KISI_SOZ, type KoseId } from "../content/yer-kose";
import { NPC_PLACE } from "../content/map";

export interface Kose { id: KoseId; ad: string; kisi?: string; soz: string; acts: PlaceAction[] }
export interface YerDuzeni { ana: PlaceAction[]; koseler: Kose[] }

/** İşin gittiği köşe; undefined: ana listede kalır. lodging: o yerde konaklanacak bir oda var mı (yoksa uyku ana listede). */
export function koseOf(a: PlaceAction, lodging: boolean): KoseId | undefined {
  switch (a.act) {
    case "house": case "paper": return "konak";
    case "sleep": return lodging ? "konak" : undefined;
    case "mutfak": case "tarif": case "feast": return "ocak";
    case "market": case "at-al": case "pet-adopt": case "caravan": case "partner": return "pazar";
    case "hire": return "ilan";
    case "usta": return "usta";
    case "oku": return "isaret";
    case "session-pick": case "study": return "calisma";
    default: return undefined;   // görev, teslim, arama, mola, kamp, harabe, av, nöbet, baskın, ölçer, annenin sayfası
  }
}
/** Köşenin sahibi: o yerde duran ve köşeye uyan kişi (kimlikle). */
export function koseSahibi(id: KoseId, placeId: string): string | undefined {
  return KOSELER[id].sahip.find(n => NPC_PLACE[n] === placeId);
}
export function yerDuzeni(acts: PlaceAction[], placeId: string, lodging: boolean): YerDuzeni {
  const ana: PlaceAction[] = []; const by = new Map<KoseId, PlaceAction[]>();
  for (const a of acts) { const k = koseOf(a, lodging); if (!k) { ana.push(a); continue; } (by.get(k) ?? by.set(k, []).get(k)!).push(a); }
  const koseler = KOSE_SIRA.filter(k => by.has(k)).map(k => { const kisi = koseSahibi(k, placeId);
    return { id: k, ad: KOSELER[k].ad, kisi, soz: (kisi && KISI_SOZ[kisi]) || KOSELER[k].tarif, acts: by.get(k)! }; });
  return { ana, koseler };
}
