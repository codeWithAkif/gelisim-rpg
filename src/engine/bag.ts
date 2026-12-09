// Çevre büyüsü: ısı bağları. Saf kural dosyası (DOM yok); dört savaş sahnesi (altıgen, barikat, nöbet, harabe) aynı kuralı buradan okur.
// Fikir: çevreden çekilen güç bir yerden eksilir. Çizginin yönü gücün (ısının) yönüdür:
//  · Ateş büyüsü ısıyı İÇERİ alır: çizgi kaynaktan sana (ağaç → ben). Isısı alınan şey donar.
//  · Buz büyüsü ısıyı DIŞARI verir: çizgi senden kaynağa (ben → ağaç). Isıyı alan şey tutuşur.
//  · Öteki büyüler (su, çamur, kaya, sarmaşık, rüzgâr, şimşek…) gücü ateş gibi İÇERİ çeker; gücü alınan canlı kurur.
// Zincirin ucundaki şey bedeli öder. Canlıysa (ağaç, ot) zarar görür ve dünyaya iz düşer; büyükse (dere, kaya, kar) ısıyı yutar,
// kimse zarar görmez ama bir süre sonra tükenir; düşmansa bedel ona geçer (Lonca'nın yasakladığı üçüncü bağ).
// Bağ kurulmuş büyü mana harcamaz ve CEVRE_GUC kat vurur. Bağ yoksa büyü her zamanki gibi manadan gider.
import { _t } from "../i18n";
import type { GameState } from "./state";
import { borcEkle } from "./borc";

/** canli: zarar görür (iz düşer); buyuk: yutar, tükenir; yanici: ısı alınca tutuşur/patlar, ısısı alınınca büyük gibi tükenir; dusman: bedel ona geçer. */
export type DugumTur = "ben" | "canli" | "buyuk" | "yanici" | "dusman";
/** Sahnede bağlanabilen şeyin cinsi. Sahne kendi nesnelerini bu cinslere çevirir. */
export type Cins = "ben" | "agac" | "ot" | "su" | "kaya" | "kar" | "camur" | "yag" | "barut" | "dusman";
export const CINS: Record<Cins, { tur: DugumTur; ad: string; kapasite?: number }> = {
  ben: { tur: "ben", ad: _t("Sen") },
  agac: { tur: "canli", ad: _t("Ağaç") },
  ot: { tur: "canli", ad: _t("Ot") },
  su: { tur: "buyuk", ad: _t("Su"), kapasite: 5 },
  kaya: { tur: "buyuk", ad: _t("Kaya"), kapasite: 3 },
  kar: { tur: "buyuk", ad: _t("Kar"), kapasite: 2 },
  camur: { tur: "buyuk", ad: _t("Çamur"), kapasite: 1 },
  yag: { tur: "yanici", ad: _t("Yağ fıçısı"), kapasite: 1 },
  barut: { tur: "yanici", ad: _t("Barut fıçısı"), kapasite: 1 },
  dusman: { tur: "dusman", ad: _t("Düşman") },
};
export interface Dugum { id: string; cins: Cins; x: number; y: number; ad?: string }
/** Isı a'dan b'ye akar. */
export interface Bag { a: string; b: string }
/** Bir sahnenin bağ ağı: kurulan bağlar ve büyük kaynakların ne kadar kullanıldığı. */
export interface BagAg { baglar: Bag[]; kullanilan: Record<string, number> }
export const yeniAg = (): BagAg => ({ baglar: [], kullanilan: {} });

export const CEVRE_GUC = 2;
/** Bağ sayısı hikâyeyle açılır: kıvılcımdan sonra 1, Kemal'in mektubundan sonra 2, kendi rününü yazınca 3 (düşmana bağ da o zaman). */
export const BAG_ACILIS = ["kivilcim", "mektup", "e_kendi"] as const;
export const bagSiniri = (s: GameState): number => BAG_ACILIS.filter(t => s.story?.reached.includes(t)).length;
export const cevreAcik = (s: GameState) => bagSiniri(s) > 0;
export const dusmanaBaglanir = (s: GameState) => bagSiniri(s) >= 3;
/** Canlı bir şey zarar görünce dünyaya düşen iz (engine/borc.ts sayacı). */
export const IZ_CANLI = 1;

export type IsiYonu = "ice" | "disari";
/** Büyü türünden akışın yönü. Buz ısını dışarı verir; geri kalan her büyü gücünü kaynaktan İÇERİ çeker
 *  (ateş ısıyı, su ve çamur nemi, kaya ve kılıç taşı, sarmaşık ve kargalar canlılığı, rüzgâr, şimşek ve perde havanın gücünü). */
export const isiYonu = (kind: string): IsiYonu | null => kind === "buz" ? "disari" : "ice";
/** Isı büyüsü mü (ateş, buz)? Değilse çekilen canlı donmaz, kurur. */
export const isiBuyusu = (kind: string) => kind === "ates" || kind === "buz";

export const kalan = (ag: BagAg, d: Dugum): number => {
  const k = CINS[d.cins].kapasite; return k === undefined ? Infinity : Math.max(0, k - (ag.kullanilan[d.id] ?? 0));
};
/** Uzaklık sahnenin birimiyle (altıgen sayısı ya da sahne birimi); menzil sahneden gelir. */
export type Uzaklik = (a: Dugum, b: Dugum) => number;

/** Bağ kurulabilir mi? Kurulursa ağa ekler. */
export function bagKur(s: GameState, ag: BagAg, dugumler: Dugum[], a: string, b: string, uzak: Uzaklik, menzil: number): { ok: true } | { ok: false; neden: string } {
  const A = dugumler.find(d => d.id === a), B = dugumler.find(d => d.id === b);
  if (!A || !B || a === b) return { ok: false, neden: _t("Bağ iki ayrı şey arasında kurulur.") };
  if (!cevreAcik(s)) return { ok: false, neden: _t("Henüz çevreden çekmeyi bilmiyorsun.") };
  if (ag.baglar.length >= bagSiniri(s)) return { ok: false, neden: _t`En çok ${bagSiniri(s)} bağ tutabiliyorsun.` };
  if ((A.cins === "dusman" || B.cins === "dusman") && !dusmanaBaglanir(s)) return { ok: false, neden: _t("Canlı bir düşmana bağlanmayı henüz bilmiyorsun.") };
  if (kalan(ag, A) <= 0 || kalan(ag, B) <= 0) return { ok: false, neden: _t("O kaynak tükendi.") };
  if (uzak(A, B) > menzil) return { ok: false, neden: _t("Çok uzak; bağ tutmuyor.") };
  if (ag.baglar.some(g => (g.a === a && g.b === b) || (g.a === b && g.b === a))) return { ok: false, neden: _t("Bu ikisi zaten bağlı.") };
  if (ag.baglar.some(g => g.a === a)) return { ok: false, neden: _t`${ad(A)} ısıyı zaten bir yere veriyor.` };
  if (ag.baglar.some(g => g.b === b)) return { ok: false, neden: _t`${ad(B)} ısıyı zaten bir yerden alıyor.` };
  // döngü olmasın: b'den ileri giderek a'ya varılmamalı
  for (let cur: string | undefined = b, i = 0; cur && i < 8; i++) { if (cur === a) return { ok: false, neden: _t("Isı kendi içinde dönemez.") }; cur = ag.baglar.find(g => g.a === cur)?.b; }
  ag.baglar.push({ a, b }); return { ok: true };
}
export const ad = (d: Dugum) => d.ad ?? CINS[d.cins].ad;
/** Bir düğüme dokunan bağları söker (kaynak tükendi, düşman öldü). */
export function bagSok(ag: BagAg, id: string) { ag.baglar = ag.baglar.filter(g => g.a !== id && g.b !== id); }
/** Bağ düğmesi yok (akif'in kuralı): büyü seçiliyken iki şeye sırayla dokunmak bağ kurar.
 *  Senden başlayan bağ yalnız ısıyı dışarı veren büyüde (buz) anlamlıdır; öbürlerinde sana dokunmak sıradan atıştır. */
export function bagBaslar(d: Dugum | undefined, kind: string | undefined): boolean {
  return !!d && d.cins !== "dusman" && (d.cins !== "ben" || (!!kind && isiYonu(kind) === "disari"));
}
/** Dokunuşun anlamı (dört sahnede aynı). sec: önce dokunulan (seçili) şey.
 *  Seçiliyken başka bir şeye dokun → bağ; aynı şeye dokun → seçim kalkar; boşa dokun → seçim kalkar, sıradan atış olur.
 *  Seçili yokken bağ başlayabilen şeye dokun → seçilir; yoksa sıradan atış. Düşmana dokunmak hep atıştır (bağın ancak ucu olur). */
export type BagDokunus = { k: "sec"; id: string } | { k: "birak" } | { k: "kur"; a: string; b: string } | { k: "yok" };
export function bagDokun(sec: string | undefined, d: Dugum | undefined, kind: string | undefined): BagDokunus {
  if (sec) return !d ? { k: "yok" } : d.id === sec ? { k: "birak" } : { k: "kur", a: sec, b: d.id };
  return bagBaslar(d, kind) ? { k: "sec", id: d!.id } : { k: "yok" };
}
/** Sahnede artık olmayan düğümlerin bağlarını söker. */
export function bagTemizle(ag: BagAg, dugumler: Dugum[]) { const v = new Set(dugumler.map(d => d.id)); ag.baglar = ag.baglar.filter(g => v.has(g.a) && v.has(g.b)); }

/** Büyünün yönüne uyan zincir: ice ise sana gelen akışın başı, disari ise senden çıkan akışın sonu öder. */
export function zincir(ag: BagAg, yon: IsiYonu, ben = "ben"): string[] {
  const yol = [ben];
  for (let i = 0; i < 8; i++) {
    const cur = yol[yol.length - 1];
    const g = yon === "ice" ? ag.baglar.find(x => x.b === cur) : ag.baglar.find(x => x.a === cur);
    if (!g) break; const nx = yon === "ice" ? g.a : g.b; if (yol.includes(nx)) break; yol.push(nx);
  }
  return yol.length > 1 ? yol : [];
}
/** Bu büyü bağdan beslenebilir mi (mana harcamadan)? */
export const bagli = (ag: BagAg | undefined, kind: string, ben = "ben"): boolean => { const y = isiYonu(kind); return !!ag && !!y && zincir(ag, y, ben).length > 1; };

export type Etki = "don" | "tutus" | "kurur";
export interface Bedel {
  /** Bedeli ödeyen düğüm. */
  dugum: Dugum; tur: DugumTur;
  /** don: ısısı alındı (ateş büyüsü); tutus: ısı verildi (buz büyüsü); kurur: gücü (nemi, canlılığı) alındı (öteki büyüler). */
  etki: Etki;
  /** Büyük kaynak bu atışta tükendi ve bağları söküldü. */
  tukendi: boolean;
  /** Kaç bağ üstünden aktı. */
  uzunluk: number;
  /** Isının izlediği yol, akış sırasıyla (ateşte uçtan sana, buzda senden uca): güç çekişi bunun üstünde gösterilir. */
  yol: Dugum[]; yon: IsiYonu;
  metin: string;
}
/** Bağlı bir atışın bedelini öder: büyük kaynağı harcar, canlıysa dünyaya iz yazar. Sahne etkiyi (donma, tutuşma, düşmana hasar) kendi uygular. */
export function bedelOde(s: GameState, ag: BagAg, dugumler: Dugum[], kind: string, ben = "ben"): Bedel | null {
  const yon = isiYonu(kind); if (!yon) return null;
  const yol = zincir(ag, yon, ben); if (yol.length < 2) return null;
  const d = dugumler.find(x => x.id === yol[yol.length - 1]); if (!d) { bagSok(ag, yol[yol.length - 1]); return null; }
  const tur = CINS[d.cins].tur; const etki: Etki = yon === "disari" ? "tutus" : isiBuyusu(kind) ? "don" : "kurur";
  let tukendi = false;
  const akis = yol.map(id => dugumler.find(x => x.id === id)).filter((x): x is Dugum => !!x); if (yon === "ice") akis.reverse();
  if (tur === "buyuk" || tur === "yanici") { ag.kullanilan[d.id] = (ag.kullanilan[d.id] ?? 0) + 1; if (kalan(ag, d) <= 0) { tukendi = true; bagSok(ag, d.id); } }
  if (s.story) s.story.flags.cevre_ilk ??= s.day;
  if (tur === "canli") borcEkle(s, IZ_CANLI);
  if (tur === "dusman" && s.story) s.story.flags.don_ilk ??= s.day;   // bedeli düşmana yıkmak: Lonca'nın yasağı (eski DÖN bayrağı)
  ag.baglar = [];   // bağ tek atışlıktır: her büyüde yeniden kurulur (akif'in kuralı); göl/kaya yorgunluğu (kullanilan) kalır
  return { dugum: d, tur, etki, tukendi, uzunluk: yol.length - 1, yol: akis, yon, metin: bedelMetni(d, tur, etki, tukendi) };
}
export function bedelMetni(d: Dugum, tur: DugumTur, etki: Etki, tukendi: boolean): string {
  const n = ad(d);
  if (etki === "kurur") {
    if (tur === "canli") return _t`${n} kurudu; gücünü sen aldın.`;
    if (tur === "dusman") return _t`${n} gücünü yitirdi; ağırlaştı.`;
    if (tur === "yanici") return _t`${n} boşaldı; gücünü sen aldın.`;
  }
  if (tur === "canli") return etki === "don" ? _t`${n} dondu; ısısını sen aldın.` : _t`${n} tutuştu; ısını ona verdin.`;
  if (tur === "yanici") return etki === "tutus" ? _t`Isı ${n} içine aktı; tutuştu!` : _t`${n} soğudu; ısısını sen aldın.`;
  if (tur === "dusman") return etki === "don" ? _t`${n} buz kesti; ısısını sen aldın.` : _t`Isı ${n} üstüne geçti; tutuştu.`;
  return tukendi ? _t`${n} ısıyı yuttu ve tükendi; bağ koptu.` : _t`${n} ısıyı yuttu; kimse zarar görmedi.`;
}
/** Bedel düşmana geçince: tutuşanın yanma hasarı (büyü hasarına oran) ve donanın yavaşlama süresi (tur ya da sn). */
export const DUSMAN_YANMA = 0.5, DUSMAN_DONMA = 2;
/** Uzaklaşan (oyuncu yürüdü, düşman kaçtı) ya da sahneden kalkan düğümlerin bağları kopar. Kopan bağ sayısı döner. */
export function bagDenetle(ag: BagAg, dugumler: Dugum[], uzak: Uzaklik, menzil: number): number {
  const m = new Map(dugumler.map(d => [d.id, d])); const once = ag.baglar.length;
  ag.baglar = ag.baglar.filter(g => { const A = m.get(g.a), B = m.get(g.b); return !!A && !!B && uzak(A, B) <= menzil && kalan(ag, A) > 0 && kalan(ag, B) > 0; });
  return once - ag.baglar.length;
}

/** Barikat ve nöbet (üstten bakış) için çevre düzeni: merkezin (sen ya da kule) çevresinde iki ağaç ya da kaya öbeği, bir ot öbeği ve
 *  her ağacın ötesinde büyük bir kaynak (yalak suyu, kar yığını ya da kaya). Büyük kaynak senden ARENA_MENZIL'den uzak, ağaçtan yakın:
 *  ona ancak ikinci bağla (ağaç üstünden) varılır. Zemine göre cinsler değişir. */
export const ARENA_MENZIL = 27;
export function arenaCevre(ground: "cayir" | "kar" | "tas", cx: number, cy: number): Dugum[] {
  const canli: Cins = ground === "tas" ? "ot" : "agac"; const buyuk: Cins = ground === "kar" ? "kar" : ground === "tas" ? "kaya" : "su";
  return [
    { id: "c1", cins: canli, x: cx - 20, y: cy - 13 },
    { id: "b1", cins: buyuk, x: cx - 38, y: cy - 31, ad: buyuk === "su" ? _t("Yalak") : undefined },
    { id: "c2", cins: canli, x: cx + 22, y: cy + 12 },
    { id: "b2", cins: ground === "cayir" ? "kaya" : buyuk, x: cx + 38, y: cy + 31 },
    { id: "o1", cins: "ot", x: cx - 6, y: cy + 22 },
  ];
}
export const duzUzak: Uzaklik = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Önizleme: bu büyü şimdi atılırsa bedeli kim öder (bağ yoksa undefined). */
export function odeyen(ag: BagAg | undefined, dugumler: Dugum[], kind: string, ben = "ben"): { dugum: Dugum; tur: DugumTur } | undefined {
  const y = isiYonu(kind); if (!ag || !y) return undefined; const yol = zincir(ag, y, ben); if (yol.length < 2) return undefined;
  const d = dugumler.find(x => x.id === yol[yol.length - 1]); return d ? { dugum: d, tur: CINS[d.cins].tur } : undefined;
}
/** Önizleme metni: "Çevreden: mana yok, ×2. Bedeli Ağaç öder: donar." */
export function onizleMetni(ag: BagAg | undefined, dugumler: Dugum[], kind: string): string {
  const o = odeyen(ag, dugumler, kind); if (!o) return "";
  const etki: Etki = isiYonu(kind) === "disari" ? "tutus" : isiBuyusu(kind) ? "don" : "kurur"; const n = ad(o.dugum);
  const ne = o.tur === "canli" ? (etki === "don" ? _t("donar, dünyada iz kalır") : etki === "kurur" ? _t("kurur, dünyada iz kalır") : _t("tutuşur, dünyada iz kalır")) : o.tur === "buyuk" ? _t("yutar, kimse zarar görmez")
    : o.tur === "yanici" ? (etki === "tutus" ? _t("tutuşur!") : etki === "kurur" ? _t("boşalır") : _t("soğur")) : etki === "don" ? _t("buz keser") : etki === "kurur" ? _t("ağırlaşır") : _t("tutuşur");
  return _t`Çevreden: mana yok, ×${CEVRE_GUC}. Bedeli ${n} öder: ${ne}.`;
}
