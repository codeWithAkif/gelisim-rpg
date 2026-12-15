// Bir yerin düzeni: placeActions'ın döndürdüğü işler ana listeye ya da yerin köşelerine (Konak, Ocak, Pazar, İlan tahtası,
// Örs, İşaretler, Çalışma) dağılır. Ana listede o yerdeki görevler, mola, arama ve maceralar kalır; gerisi sahibine gider.
// Bütün bölgeler aynı kural. Köşelerin adı ve sahipleri content/yer-kose.ts içinde. DOM yok.
import type { PlaceAction } from "./actions";
import { KOSELER, KOSE_SIRA, KISI_SOZLER, type KoseId, type Dilim, type Soz } from "../content/yer-kose";
import { hourOf, type GameState } from "./state";
import { GOREVLER } from "./curve";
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
    case "hire": case "ilan-al": return "ilan";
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
/** Günün dilimi: sabah 06–11, öğle 11–17, akşam 17–21, gece 21 sonrası. */
export function dilimOf(saat: number): Dilim { return saat < 11 ? "sabah" : saat < 17 ? "ogle" : saat < 21 ? "aksam" : "gece"; }
const DILIMLER: Dilim[] = ["sabah", "ogle", "aksam", "gece"];
const tasNo = (tas: string) => GOREVLER.findIndex(g => g.tas === tas);
/** Kişinin şu anki sözü: hikâyede bekleyen bir dert (once) varsa o; yoksa en yeni hikâye sözü, evle ilgili söz ve günün saatine uyan söz
 *  arasında güne ve dilime göre döner (aynı gün aynı dilimde hep aynı söz). Sözü yoksa undefined. */
export function kisiSozu(s: Pick<GameState, "minute" | "day" | "story"> & { estate?: GameState["estate"] }, npc: string): string | undefined {
  const list = KISI_SOZLER[npc]; if (!list?.length) return undefined;
  const r = s.story?.reached ?? []; const dl = dilimOf(hourOf(s as GameState)); const ev = !!s.estate?.house;
  const uyar = (x: Soz) => (!x.sonra || r.includes(x.sonra)) && (!x.once || !r.includes(x.once)) && (!x.saat || x.saat === dl) && (!x.ev || ev);
  const ok = list.filter(uyar);
  const dert = ok.find(x => x.once); if (dert) return dert.metin;
  const hikaye = ok.filter(x => x.sonra).sort((a, b) => tasNo(b.sonra!) - tasNo(a.sonra!))[0];
  const evli = ok.find(x => x.ev); const saatli = ok.find(x => x.saat) ?? ok.find(x => !x.sonra && !x.once && !x.saat && !x.ev);
  const secenek = [hikaye, evli, saatli].filter((x): x is Soz => !!x);
  return secenek.length ? secenek[(s.day + DILIMLER.indexOf(dl)) % secenek.length].metin : list[0].metin;
}
export function yerDuzeni(acts: PlaceAction[], placeId: string, lodging: boolean, s?: Parameters<typeof kisiSozu>[0]): YerDuzeni {
  const ana: PlaceAction[] = []; const by = new Map<KoseId, PlaceAction[]>();
  for (const a of acts) { const k = koseOf(a, lodging); if (!k) { ana.push(a); continue; } (by.get(k) ?? by.set(k, []).get(k)!).push(a); }
  const koseler = KOSE_SIRA.filter(k => by.has(k)).map(k => { const kisi = koseSahibi(k, placeId);
    return { id: k, ad: KOSELER[k].ad, kisi, soz: (kisi && (s ? kisiSozu(s, kisi) : KISI_SOZLER[kisi]?.[0]?.metin)) || KOSELER[k].tarif, acts: by.get(k)! }; });
  return { ana, koseler };
}
