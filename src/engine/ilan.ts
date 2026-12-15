// İlan panosu: köy meydanında ve Karaçam çarşısında her gün birkaç ilan. İlan bir yan oyunu (Sonsuz gece, Kart düellosu,
// Derin harabe, Kervan kaçışı) dünyadaki yerine bağlar: üstlenirsin, oyunun yerine gidip hedefi tutturursun, ilanı veren öder.
// Panodan üstlenmeden ödeme olmaz. Yan oyunların kendi küçük ödülü (engine/yan-odul.ts) ayrıca gelir. DOM yok.
// Ayrıntı: docs/yan-odul.md "Dünyadaki yerleri".
import { _t } from "../i18n";
import type { GameState } from "./state";
import { addRep, log } from "./state";
import { Rng } from "./rng";
import { place, isOpen } from "./travel";
import type { YanOyun } from "./yan-odul";

/** Yan oyunun dünyadaki yeri (yer eylemi orada çıkar) ve ne zaman açıldığı. */
export interface OyunYeri { oyun: YanOyun; yer: string; ad: string; sub: string; acik: (s: GameState) => boolean }
const bitti = (s: GameState, q: string) => (s.quests[q]?.count ?? 0) > 0;
export const OYUN_YERLERI: OyunYeri[] = [
  { oyun: "gece", yer: "yayla", ad: _t("Sürüye gece nöbeti: Sonsuz gece"), sub: _t("Şafağa kadar dayan; her şafak ödül"), acik: s => bitti(s, "kurt") },
  { oyun: "kart", yer: "karacam_han", ad: _t("Hanın kart masası: Kart düellosu"), sub: _t("Yolcularla deste deste; galibiyet bakır getirir"), acik: () => true },
  { oyun: "derin", yer: "karacam_sarnic", ad: _t("Sarnıcın dibine in: Derin harabe"), sub: _t("Merdiven aşağı iner; ne kadar derin, o kadar değerli"), acik: () => true },
  { oyun: "kervan", yer: "ayaz_gecit", ad: _t("Geçitte araba sür: Kervan kaçışı"), sub: _t("Kurtlardan ve haydutlardan kaç, geçide var"), acik: () => true },
];
/** Bu yerde oynanabilen yan oyunlar (yer açık ve oyunun koşulu tutmuşsa). */
export const oyunlarBurada = (s: GameState, yer: string) => OYUN_YERLERI.filter(o => o.yer === yer && o.acik(s) && isOpen(place(yer)!, s));

export interface IlanDef { id: string; oyun: YanOyun; pano: string[]; ad: string; metin: string; hedef: number; odul: number }
/** hedef: gece = atlatılan gece, kart = yenilen rakibin sırası, derin = sağ çıkılan derinlik, kervan = varılan seviye. */
export const ILANLAR: IlanDef[] = [
  { id: "il_gece", oyun: "gece", pano: ["koy_meydani"], ad: _t("Gece bekçisi aranıyor"), metin: _t("Hasan'ın sürüsüne bekçi lazım. Yaylada iki şafak gör."), hedef: 2, odul: 14 },
  { id: "il_gece_uzun", oyun: "gece", pano: ["koy_meydani", "karacam"], ad: _t("Uzun gece"), metin: _t("Yayladaki ağıl dört gece bekçisiz kalacak. Dört şafak gör."), hedef: 4, odul: 30 },
  { id: "il_kart", oyun: "kart", pano: ["karacam", "koy_meydani"], ad: _t("Hanın masasına oyuncu"), metin: _t("Yaren hanın kart masasına oyuncu arıyor. Bir el kazan."), hedef: 1, odul: 10 },
  { id: "il_kart_usta", oyun: "kart", pano: ["karacam"], ad: _t("Masanın ustasını yen"), metin: _t("Handa altıncı masadaki adamı kimse yenemiyor. Sen yen."), hedef: 6, odul: 24 },
  { id: "il_derin", oyun: "derin", pano: ["karacam"], ad: _t("Sarnıca inecek cesur"), metin: _t("Sarnıcın dibinden haber getirene ödül: üçüncü derinliğe in, sağ çık."), hedef: 3, odul: 18 },
  { id: "il_kervan", oyun: "kervan", pano: ["karacam", "koy_meydani"], ad: _t("Geçide sürücü"), metin: _t("Kar geçidinden araba geçirecek sürücü aranıyor. İkinci seviyede ya da üstünde geçide var."), hedef: 2, odul: 16 },
];
/** Panonun bulunduğu yerler. */
export const PANOLAR = ["koy_meydani", "karacam"];
/** Bir panoda günde en çok bu kadar ilan. */
export const PANO_ILAN = 2;

export interface IlanKayit { gun: number; ids: string[]; alinan: string[]; biten: string[]; notlar?: string[] }
const kayit = (s: GameState): IlanKayit => {
  const k = s.ilan;
  if (k && k.gun === s.day) return k;
  // yeni gün: üstlenip bitirmediğin ilanlar kalır, gerisi yenilenir
  const kalan = (k?.alinan ?? []).filter(id => !(k?.biten ?? []).includes(id));
  const rng = new Rng((s.seed ^ (s.day * 40503)) | 0); const ids = [...kalan];
  for (const pano of PANOLAR) {
    const aday = ILANLAR.filter(i => i.pano.includes(pano) && !ids.includes(i.id) && oyunYeriAcik(s, i.oyun)).map(i => ({ i, r: rng.next() })).sort((a, b) => a.r - b.r);
    for (const { i } of aday.slice(0, Math.max(0, PANO_ILAN - ids.filter(id => ILANLAR.find(x => x.id === id)!.pano.includes(pano)).length))) ids.push(i.id);
  }
  return (s.ilan = { gun: s.day, ids, alinan: kalan, biten: [], notlar: k?.notlar });
};
const oyunYeriAcik = (s: GameState, oyun: YanOyun) => OYUN_YERLERI.some(o => o.oyun === oyun && o.acik(s) && isOpen(place(o.yer)!, s));
export const oyunYeri = (oyun: YanOyun) => OYUN_YERLERI.find(o => o.oyun === oyun)!;

export interface IlanView { def: IlanDef; alindi: boolean; bitti: boolean }
/** Bu panodaki bugünkü ilanlar. */
export function panoIlanlari(s: GameState, pano: string): IlanView[] {
  if (!PANOLAR.includes(pano) || !isOpen(place(pano)!, s)) return [];
  const k = kayit(s);
  return k.ids.map(id => ILANLAR.find(i => i.id === id)!).filter(d => d.pano.includes(pano)).map(def => ({ def, alindi: k.alinan.includes(def.id), bitti: k.biten.includes(def.id) }));
}
/** Üstlendiğin ve henüz bitmemiş ilanlar (Görevler'de görünür). */
export function alinanIlanlar(s: GameState): IlanView[] {
  const k = kayit(s); return k.alinan.map(id => ({ def: ILANLAR.find(i => i.id === id)!, alindi: true, bitti: k.biten.includes(id) }));
}
/** İlanı panodan üstlen: panonun yanındayken. */
export function ilanAl(s: GameState, id: string): { ok: boolean; reason?: string } {
  const d = ILANLAR.find(i => i.id === id); if (!d) return { ok: false, reason: _t("Böyle bir ilan yok") };
  const k = kayit(s);
  if (!k.ids.includes(id)) return { ok: false, reason: _t("Bu ilan panoda yok") };
  if (!d.pano.includes(s.location)) return { ok: false, reason: _t("Panonun yanında değilsin") };
  if (!k.alinan.includes(id)) k.alinan.push(id);
  log(s, _t`İlanı üstlendin: ${d.ad}.`, "quest");
  return { ok: true };
}
/** Yan oyunda bir başarı: üstlendiğin ve hedefi tutan ilanlar ödenir. Oyunların kaydet işlevleri çağırır. Ödenenlerin yazısını döner. */
export function yanBasari(s: GameState, oyun: YanOyun, deger: number): string[] {
  if (!s.ilan) return [];
  const k = kayit(s); const out: string[] = [];
  for (const id of k.alinan) {
    const d = ILANLAR.find(i => i.id === id)!; if (d.oyun !== oyun || k.biten.includes(id) || deger < d.hedef) continue;
    k.biten.push(id); s.money += d.odul; addRep(s, place(oyunYeri(oyun).yer)?.region ?? s.region, "guven", 0.5);
    const t = _t`İlan tamam: ${d.ad}. ${d.odul} bakır aldın.`; out.push(t); log(s, t, "quest");
  }
  k.alinan = k.alinan.filter(id => !k.biten.includes(id));
  if (out.length) k.notlar = [...(k.notlar ?? []), ...out];
  return out;
}
/** Gösterilmemiş ilan ödemesi yazıları (arayüz oyun kapanınca bir kez gösterir). */
export function ilanNotlari(s: GameState): string[] { const n = s.ilan?.notlar ?? []; if (s.ilan) s.ilan.notlar = []; return n; }
