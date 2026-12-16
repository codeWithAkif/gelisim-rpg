// Sonsuz gece: ana oyunun yanında, ara ara açılan kısa bir hayatta kalma koşusu (yan oyun).
// Barikattan farkı: sen yürürsün (parmakla), sürüler gelir, öldürdüklerinin koru toplanır; kor dolunca seviye
// atlarsın ve büyünün davranışını değiştiren üç güçlenmeden birini seçersin. Rün çizince büyü bir yuvaya oturur;
// yuvaya dokunup haritada işaretlediğin yere atarsın (kahramandan uçar). Çizerken ve nişan alırken zaman yavaşlar.
// Koşu kaydın kopyasıyla oynanır: ana kayda yalnız en iyi sonuç yazılır. Saf simülasyon (DOM yok).
import { yanBasari } from "./ilan";
import { _t } from "../i18n";
import { config, type Config } from "./config";
import type { GameState } from "./state";
import { maxHp } from "./combat";
import { odulVer, esikOdulu, type Odul } from "./yan-odul";
import { maxMana } from "./derived";
import { weaponSet, totalArmor } from "./gear";
import { SPELL_FX } from "./magic";
import { fxKind, ucar, ucusSn, wallParcalari, KALICI_CARPAN, type BuyuTuru, type WPt } from "./spellfx";
import { spellSequence } from "./synthesis";
import { buyuGuc, yetenekVar } from "./buyugelisim";
import { wallLength } from "./roomobj";
import { Rng } from "./rng";
import { ENEMIES } from "../content/world";
import { bagSiniri, bedelOde, yeniAg, CEVRE_GUC, CINS, type BagAg, type Bedel, type Dugum, type Etki } from "./bag";
import { bagKaynaklari, BAG_CINS, BAG_YAKIN } from "./gece-cevre";
import { yeniHazirlik, safakSerp, geceInerken, hazirlikAdim, engel, ficiVur, ficiDegdi, type Hazirlik } from "./gece-hazirlik";
import type { Cause } from "./roomobj";
import { yapilar, duvardanIt, duvarUzak } from "./gece-yer";

/** Harita sonsuz; kamp ateşi başlangıçta (0,0). Ekran kahramanı izler. */
export const OYUNCU_R = 3, KOR_R = 16, DUSMAN_TAVAN = 45;
/** Çizerken zamanın akışı (durmaz, yavaşlar). */
export const CIZIM_ZAMAN = 0.2;
/** Sürüdeki düşmanın canı, ana oyundakinin bu katı (bir iki vuruşta düşsün; zamanla artar). Isırık da hafiftir. */
export const GECE_CAN = 0.45, GECE_ISIRIK = 0.6;
/** Önderler: bu saniyelerde gelir. */
export const ONDER_SN = [245, 405, 565, 725];   // ikinci geceden başlayarak her gecenin sonunda, şafaktan önce (gece 100 + gündüz 60 sn döngüsü)
/** Gece ve gündüz: GECE_SN saniye gece, sonra GUNDUZ_SN saniye gündüz (nefeslenme). Gündüz sürü seyrekleşir, ısırık hafifler, önder gelmez. */
export const GECE_SN = 100, GUNDUZ_SN = 60, SAFAK_SN = 6;
/** t anında: gündüz mü, kaçıncı gece, evrenin bitmesine kaç sn, aydınlık (0 gece … 1 gündüz; şafak ve alacakaranlıkta yumuşak geçiş). */
export function gunEvresi(t: number): { gunduz: boolean; gece: number; kalan: number; aydinlik: number } {
  const D = GECE_SN + GUNDUZ_SN, n = Math.floor(t / D), m = t - n * D, gunduz = m >= GECE_SN;
  const aydinlik = gunduz ? Math.min(1, (m - GECE_SN) / SAFAK_SN, (D - m) / SAFAK_SN) : 0;
  return { gunduz, gece: n + 1, kalan: gunduz ? D - m : GECE_SN - m, aydinlik };
}
/** Gündüz sürünün çarpanları: doğum aralığı, ısırık. */
export const GUNDUZ = { ara: 3, isirik: 0.5 };

export interface GeceDusman { id: number; def: string; x: number; y: number; hp: number; max: number; hiz: number; dmg: [number, number]; r: number; insan: boolean; atk: number; yavasT: number; donT: number; yanT: number; yanDps: number; secme?: boolean; onder?: boolean; vurT?: number; takilT?: number; asT?: number }
export interface GeceKor { x: number; y: number; deger: number }
/** Yere çizilen duvar şeridi (nöbetteki kuralla): ateş geçeni tutuşturur, buz dondurur, taş yavaşlatır; her düşman ilk girişte bir darbe alır. */
export interface GeceSerit { id: number; x1: number; y1: number; x2: number; y2: number; t: number; max: number; kind: "ates" | "buz" | "yavas"; dmg: number; hit: number[] }
export interface GeceAlan { x: number; y: number; r: number; t: number; tur: "ates" | "camur"; dps: number }
export interface GeceOk { x: number; y: number; vx: number; vy: number; dmg: number; t: number; delen?: number; vurdu?: number[] }
export interface GeceYuva { id: string; ad: string; tur: BuyuTuru | "other"; form: string; duvar?: number; cd: number; kalan: number; mana: number; dmg: number; r: number }
/** Kurtardığın hayvanlar peşine takılmaz: ara ara kendiliğinden çıkıp gelir, iş görür, gider.
 *  Köpek: dörder beşer kurdu teker teker hızla indirir (kırmızı pençe izi). Şahin: gökten en güçlüsüne dalar, çevresini sersemletir. */
export type DostTur = "kopek" | "sahin";
export interface GeceDost { tur: DostTur; ad: string; faz: "yok" | "av" | "don"; cd: number; x: number; y: number; h: number; kalan: number; bekle: number; hedef?: number }
/** Yolda karşına çıkan yerler: kule (üstündeyken ısırılmazsın, kule sarsılır), kazıklı barikat (sürü kazığa takılır),
 *  yolcular (bir dakika yanlarında beklersen bir kuleye girer, oradan ara ara ok atarlar), Karabaş ve şahin (yarım dakika yanında beklersen
 *  kurtulur, ara ara çıkıp gelir),
 *  rün taşı (bir rün yuvası açar; büyü ancak böyle gelir), terk edilmiş kervan (kılıç). Koşu yalnız sınırsız okla başlar. */
export type YerTur = "kule" | "barikat" | "yolcu" | "kopek" | "sahin" | "run" | "kilic";
export interface GeceKisi { ad: string; x: number; y: number; hp: number; max: number }
export interface GeceYer { id: number; tur: YerTur; x: number; y: number; durum: "bekliyor" | "aktif" | "bitti"; hp: number; max: number; parca: number[];
  kisi?: GeceKisi[]; sure?: number; okcu?: number; okCd?: number; dogT?: number }
export const KULE_R = 5, BARIKAT_R = 14, BARIKAT_PARCA = 12, YOLCU_SN = 60, KOPEK_SN = 30, RUN_EN = 3, ALMA_R = 6, YOLCU_R = 12, KULE_OK_MENZIL = 70;
/** Korumak = yanında beklemek: bu halkanın içindeyken sayaç akar, dışına çıkınca durur. */
export const KORUMA_R = 18;
/** Köpek ve şahin kaç saniyede bir gelir (güçlenmeyle kısalır). */
export const KOPEK_ARA = 20, SAHIN_ARA = 24;
export const YOLCULAR = [_t("Oduncu"), _t("Çoban"), _t("Kervancı"), _t("Değirmenci"), _t("Demirci çırağı"), _t("Sürgün asker"), _t("Ebe kadın"), _t("Seyis")];
export type GeceFx =
  | { k: "vur"; x: number; y: number; dmg: number; by: "kilic" | "ok" | "buyu" | "ates" | "kopek" | "sahin" | "diken" | "kor" }
  | { k: "pence"; x: number; y: number } | { k: "dalis"; x: number; y: number; r: number }
  | { k: "buyu"; id: string; tur: BuyuTuru | "other"; x: number; y: number; r: number; zincir?: [number, number][] }
  | { k: "ucus"; id: string; tur: BuyuTuru | "other"; from: [number, number]; x: number; y: number; sure: number }
  | { k: "atis"; x: number; y: number }
  | { k: "kilic"; x: number; y: number; r: number } | { k: "olum"; x: number; y: number } | { k: "yara"; dmg: number }
  | { k: "seviye"; n: number } | { k: "gun"; gunduz: boolean; gece: number } | { k: "onder"; ad: string } | { k: "kor" }
  | { k: "bag"; yol: [number, number][]; yon: "ice" | "disari"; metin: string; ilk: boolean }
  | { k: "hz"; ne: "topla" | "besle" | "ocak" | "kazik" | "fici" | "patla" | "yatak" | "azik"; tur?: "odun" | "kazik" | "fici"; n?: number; x: number; y: number }
  | { k: "yer"; tur: YerTur | "yikildi" | "kurtuldu" | "kopek_geldi" | "sahin_geldi"; ad?: string; n?: number; x: number; y: number };

export interface GeceKosu {
  s: GameState;              // kaydın kopyası: koşuda ne olursa olsun ana kayıt değişmez
  seed: number; t: number; faz: "oyun" | "secim" | "bitti";
  x: number; y: number; yon: [number, number];    // kahraman ve parmağın gösterdiği yön (0–1)
  hp: number; maxHp: number; mana: number; maxMana: number; zirh: number;
  kilicCd: number; okCd: number; dikenCd: number; halkaA: number;
  dusman: GeceDusman[]; korlar: GeceKor[]; alanlar: GeceAlan[]; oklar: GeceOk[]; dostlar: GeceDost[]; seritler: GeceSerit[];
  yerler: GeceYer[]; yerT: number; yerNo: number; kulede?: GeceYer;
  yuvalar: GeceYuva[]; yuvaSayi: number;
  ucan: { t: number; y: GeceYuva; x: number; yy: number; kat: number }[];   // havadaki büyüler
  yanki: { t: number; y: GeceYuva; x: number; yy: number }[];             // yankı güçlenmesi: az sonra aynı yere    // açılmış rün yuvası (rün taşıyla; 0: büyü yok)
  kilic: boolean; kopekAd: string; sahinAd: string;   // kılıç bulundu mu; hayvanların adı (kayıttaki evcil o türdense onun adı)
  kor: number; seviye: number; oldurme: number; dogum: number; onderNo: number; nextId: number;
  perk: Record<string, number>; secenek: string[];
  hz: Hazirlik;   // gündüz hazırlığı: taşıdıkların, ocaklar, kazıklar, fıçılar, kurt yatağı (gece-hazirlik.ts)
  ag: BagAg; iz: Record<string, Etki | "tukendi">;   // çevre bağı: büyük kaynakların yorgunluğu; kurumuş, donmuş, yanmış ya da tükenmiş nesneler
  fx: GeceFx[];
}

/* ---------- güçlenmeler ---------- */
export interface GecePerk { id: string; ad: string; metin: string; en: number }
interface PerkDef extends GecePerk { uygun?: (r: GeceKosu) => boolean; al?: (r: GeceKosu) => void }
const buyulu = (r: GeceKosu) => r.yuvalar.length > 0;
const turVar = (r: GeceKosu, ...t: string[]) => r.yuvalar.some(y => t.includes(y.tur));
export const PERKLER: PerkDef[] = [
  { id: "uc", ad: _t("Keskin uç"), metin: _t("Okların daha sert vurur."), en: 3 },
  { id: "cift", ad: _t("Çift kiriş"), metin: _t("Her atışta bir ok daha, bir başka düşmana."), en: 3 },
  { id: "cekis", ad: _t("Hızlı çekiş"), metin: _t("Yayı daha çabuk gerersin."), en: 3 },
  { id: "delen", ad: _t("Delen ok"), metin: _t("Ok vurduğunu deler, arkasındakine de gider."), en: 2 },
  { id: "savurus", ad: _t("Geniş savuruş"), metin: _t("Kılıcın daha geniş bir yayı biçer, daha çok düşmana değer."), en: 3, uygun: r => r.kilic },
  { id: "kilic", ad: _t("Bilenmiş kılıç"), metin: _t("Kılıç daha sert ve daha sık vurur."), en: 3, uygun: r => r.kilic },
  { id: "yanan_iz", ad: _t("Yanan iz"), metin: _t("Ateş büyülerin düştüğü yerde yanan bir iz bırakır."), en: 3, uygun: r => turVar(r, "ates") },
  { id: "sicrama", ad: _t("Sıçrayan kıvılcım"), metin: _t("Büyüyle ölen her düşmandan yanındakine bir kıvılcım sıçrar."), en: 3, uygun: buyulu },
  { id: "kiragi", ad: _t("Kırağı"), metin: _t("Büyünün değdiği her şey bir süre yavaşlar."), en: 2, uygun: buyulu },
  { id: "yanki", ad: _t("Yankı"), metin: _t("Her büyü az sonra bir kez daha, biraz daha zayıf atılır."), en: 2, uygun: buyulu },
  { id: "genis_run", ad: _t("Geniş rün"), metin: _t("Büyülerin alanı büyür."), en: 3, uygun: buyulu },
  { id: "cabuk", ad: _t("Çabuk el"), metin: _t("Rün yuvaları daha çabuk dolar."), en: 3, uygun: buyulu },
  { id: "akis", ad: _t("Mana akışı"), metin: _t("Mana daha çabuk dolar."), en: 3, uygun: buyulu },
  { id: "halka", ad: _t("Dönen korlar"), metin: _t("Çevrende dönen korlar değdiğini yakar."), en: 3 },
  { id: "kopek", ad: _t("Sadık diş"), metin: _t("Köpeğin daha sık gelir, her gelişte bir kurt fazla indirir."), en: 3, uygun: r => dostVar(r, "kopek") },
  { id: "sahin", ad: _t("Gök avcısı"), metin: _t("Şahinin daha sık dalar, daha sert vurur, daha geniş sersemletir."), en: 3, uygun: r => dostVar(r, "sahin") },
  { id: "diken", ad: _t("Dikenli hırka"), metin: _t("Sana değen düşman diken yer."), en: 3 },
  { id: "miknatis", ad: _t("Kor mıknatısı"), metin: _t("Korları daha uzaktan çekersin."), en: 2 },
  { id: "kor_sifa", ad: _t("Kor şifası"), metin: _t("Topladığın her kor biraz can verir."), en: 2 },
  // dolgu: sunulacak üç güçlenme kalmayınca gelir, tekrar tekrar seçilebilir
  { id: "soluk", ad: _t("Soluklan"), metin: _t("Canının yarısı geri gelir."), en: Infinity, uygun: () => false, al: r => { r.hp = Math.min(r.maxHp, r.hp + r.maxHp / 2); } },
  { id: "post", ad: _t("Kalın post"), metin: _t("En yüksek canın dörtte bir artar."), en: 3, al: r => { const ek = Math.round(r.maxHp * 0.25); r.maxHp += ek; r.hp += ek; } },
  { id: "cevik", ad: _t("Çevik ayak"), metin: _t("Daha hızlı yürürsün."), en: 3 },
];
export const gecePerk = (id: string): GecePerk | undefined => PERKLER.find(p => p.id === id);
const lv = (r: GeceKosu, id: string) => r.perk[id] ?? 0;

/* ---------- kurulum ---------- */
/** Koşuyu başlat: kaydın kopyası; hiç element bilmeyen ateşi bilir. */
export function geceBaslat(cfg: Config, kayit: GameState, seed: number): GeceKosu {
  const s: GameState = structuredClone(kayit);
  if (!s.knownElements.length) s.knownElements = ["el_ates"];
  const mh = maxHp(cfg, s), mm = Math.max(30, maxMana(cfg, s));
  return { s, seed, t: 0, faz: "oyun", x: 0, y: 0, yon: [0, 0], hp: mh, maxHp: mh, mana: mm, maxMana: mm, zirh: totalArmor(s),
    kilicCd: 0, okCd: 0, dikenCd: 0, halkaA: 0, dusman: [], korlar: [], alanlar: [], oklar: [], dostlar: [], seritler: [], yerler: [], yerT: 18, yerNo: 0, yuvalar: [], yuvaSayi: 0, ucan: [], yanki: [], kilic: false, kopekAd: s.pet?.id === "kopek" ? s.pet.name : _t("Karabaş"), sahinAd: s.pet?.id === "sahin" ? s.pet.name : "Ayaz", // dil:yok (ad)
    kor: 0, seviye: 1, oldurme: 0, dogum: 0, onderNo: 0, nextId: 1, perk: {}, secenek: [], ag: yeniAg(), iz: {}, hz: yeniHazirlik(), fx: [] };
}
/** Seviye atlamak için gereken kor. */
export const korGerek = (seviye: number) => 3 + seviye * 2 + Math.floor(seviye * seviye / 4);

/* ---------- rün yuvaları ---------- */
/** Çizilen büyü yuvaya oturur (doluysa en eskisi çıkar). Gece sahnesinde deney bedeli yok: geçerli her dizi tutar. */
export function geceRun(cfg: Config, r: GeceKosu, spellId: string): GeceYuva | null {
  const sp = cfg.spell.get(spellId); if (!sp || r.yuvaSayi < 1) return null;
  const seq = spellSequence(spellId); const tur = fxKind(SPELL_FX[spellId]);
  const m = sp.mastery ? r.s.attrs[sp.mastery]?.level ?? 0 : 0;
  const y: GeceYuva = { id: spellId, ad: sp.name, tur, form: seq?.form ?? "top", ...(seq?.form === "duvar" || SPELL_FX[spellId]?.wall ? { duvar: wallLength(SPELL_FX[spellId]?.wall ?? 3) } : {}),
    cd: Math.max(1.6, 2.2 + (sp.castTime ?? 1) * 1.4 - m / 20), kalan: 0, mana: Math.max(3, Math.round((sp.manaCost ?? 6) * 0.6)),
    dmg: Math.round((sp.damage ?? 10) * (0.7 + m / 50) * buyuGuc(r.s, spellId)), r: 7 + (sp.area ?? 0) * 3 };
  r.yuvalar = r.yuvalar.filter(q => q.id !== spellId);
  r.yuvalar.push(y); while (r.yuvalar.length > r.yuvaSayi) r.yuvalar.shift();
  return y;
}

/* ---------- dalga: zamana göre sürü ---------- */
function turler(t: number): string[] {
  const a = ["kurt"]; if (t >= 40) a.push("haydut"); if (t >= 90) a.push("baltaci"); if (t >= 150) a.push("kar_kurdu"); if (t >= 220) a.push("avci"); return a;
}
/** t saniyesinde kaç saniyede bir, kaçar kaçar doğar; can çarpanı. */
export function geceSuru(t: number): { ara: number; grup: number; can: number } {
  return { ara: Math.max(0.7, 2.2 - t / 180), grup: 1 + Math.floor(t / 180), can: GECE_CAN * (1 + t / 150 + (t / 300) ** 2) };
}
/** Isırık zamanla sertleşir: sürü seyrekleşir ama her biri daha çok acıtır. */
export function geceIsirik(t: number): number { return GECE_ISIRIK * (1 + t / 300);
}
function dog(r: GeceKosu, def: string, rng: Rng, o: { secme?: boolean; onder?: boolean } = {}) {
  const d = ENEMIES[def]; if (!d) return;
  // görüş alanının hemen dışından
  const a = rng.next() * Math.PI * 2, R = 62 + rng.next() * 10;
  const x = r.x + Math.cos(a) * R, y = r.y + Math.sin(a) * R * 1.2;
  const insan = d.species === "insan"; const k = geceSuru(r.t).can * (o.onder ? 14 : o.secme ? 4 : 1);
  // zamanla hızlanır: dördüncü dakikadan sonra kurt senden hızlı koşar, sonsuza dek kaçılmaz
  const hiz = (insan ? 9 : 13) * (d.move / (insan ? 3 : 4)) * (o.onder ? 0.85 : o.secme ? 0.9 : 1) * (1 + r.t / 400);
  r.dusman.push({ id: r.nextId++, def, x, y, hp: d.hp * k, max: d.hp * k, hiz, dmg: o.onder ? [d.damage[0] + 3, d.damage[1] + 5] : d.damage, r: (d.scale ? 4.2 : 3.2) * (o.onder ? 1.8 : o.secme ? 1.35 : 1), insan, atk: 0.8, yavasT: 0, donT: 0, yanT: 0, yanDps: 0, ...o });
}

/* ---------- vuruş ---------- */
export function vur(r: GeceKosu, f: GeceDusman, dmg: number, by: Extract<GeceFx, { k: "vur" }>["by"]) {
  if (f.hp <= 0) return; dmg = Math.max(1, Math.round(dmg)); f.hp -= dmg; f.vurT = 0.15; r.fx.push({ k: "vur", x: f.x, y: f.y, dmg, by });
  if (f.hp > 0) return;
  r.oldurme++; r.fx.push({ k: "olum", x: f.x, y: f.y });
  r.korlar.push({ x: f.x, y: f.y, deger: (f.onder ? 12 : f.secme ? 4 : 1) * (r.kulede ? 2 : 1) });
  // sıçrayan kıvılcım: büyüyle ölenden yanındakine
  if ((by === "buyu" || by === "ates") && lv(r, "sicrama")) {
    const n = enYakin(r, f.x, f.y, 22, [f]); if (n) { r.fx.push({ k: "buyu", id: "kivilcim", tur: "simsek", x: n.x, y: n.y, r: 2, zincir: [[f.x, f.y], [n.x, n.y]] }); vur(r, n, 6 + lv(r, "sicrama") * 5, "buyu"); }
  }
}
function enYakin(r: GeceKosu, x: number, y: number, menzil: number, haric: GeceDusman[] = []): GeceDusman | undefined {
  let b: GeceDusman | undefined, bd = menzil;
  for (const f of r.dusman) { if (f.hp <= 0 || haric.includes(f)) continue; const d = Math.hypot(f.x - x, f.y - y) - f.r; if (d < bd) { bd = d; b = f; } }
  return b;
}
/** Büyünün en uzak varacağı yer (kahramandan). */
export const BUYU_MENZIL = 55;
export const yuvaAlan = (r: GeceKosu, y: GeceYuva) => y.r * (1 + lv(r, "genis_run") * 0.25);
/** Büyü atılabilir mi: yuva dolmuş ve mana yetiyor. */
export const yuvaHazir = (r: GeceKosu, y: GeceYuva) => y.kalan <= 0 && r.mana >= y.mana;
/** Çevre bağı (engine/bag.ts kuralı, yerleşim gece-cevre.ts): büyü bir kaynağın dibinde atılırsa güç ondan gelir,
 *  arkasında hizada ikinci bir kaynak varsa bedeli o öder. Bağlı büyü mana harcamaz, CEVRE_GUC kat vurur.
 *  Kurumuş, donmuş, yanmış canlı ve tükenmiş kaynak bir daha bağlanmaz. Buz ısıyı verir: bedeli ödeyen ağaç tutuşur, meşale olur. */
export function geceBag(r: GeceKosu, tx: number, ty: number, tur: string): Bedel | null {
  const sinir = bagSiniri(r.s);
  const sec = bagKaynaklari(r.seed, r.x, r.y, tx, ty, Math.min(2, sinir), id => !!r.iz[id], r.hz.ficilar.map(f => ({ id: "f" + f.id, cins: "barut", x: f.x, y: f.y })));
  // üçüncü bağ (hikâyede açıldıysa): yanında kaynak yokken dibine gelen önder bedeli öder; her önderde bir kez
  const onder = !sec.length && sinir >= 3 ? r.dusman.find(f => f.onder && f.hp > 0 && !r.iz["d" + f.id] && Math.hypot(f.x - r.x, f.y - r.y) < BAG_YAKIN * 1.6) : undefined;
  if (!sec.length && !onder) return null;
  const dg: Dugum[] = [{ id: "ben", cins: "ben", x: r.x, y: r.y }, ...(onder ? [{ id: "d" + onder.id, cins: "dusman" as const, x: onder.x, y: onder.y, ad: ENEMIES[onder.def]?.name }] : sec.map(o => ({ id: o.id, cins: BAG_CINS[o.cins], x: o.x, y: o.y })))];
  const ids = dg.map(d => d.id);   // ben, birinci, ikinci
  const buz = tur === "buz";
  r.ag.baglar = ids.slice(1).map((id, i) => buz ? { a: ids[i], b: id } : { a: id, b: ids[i] });
  const ilk = !r.s.story?.flags.cevre_ilk;
  const bd = bedelOde(r.s, r.ag, dg, tur); r.ag.baglar = []; if (!bd) return null;
  const d = bd.dugum, canli = CINS[d.cins].tur === "canli";
  if (canli) r.iz[d.id] = bd.etki; else if (bd.tukendi) r.iz[d.id] = "tukendi";
  if (d.cins === "barut") { const fc = r.hz.ficilar.find(f => "f" + f.id === d.id); if (fc) { if (bd.etki === "tutus") ficiVur(r, fc, "patlama"); else r.hz.ficilar = r.hz.ficilar.filter(f => f !== fc); } }
  if (onder) { r.iz[d.id] = bd.etki; if (bd.etki === "don") onder.donT = Math.max(onder.donT, 4); else if (bd.etki === "tutus") { onder.yanT = 6; onder.yanDps = Math.max(onder.yanDps, 12 + r.t / 20); } else onder.yavasT = Math.max(onder.yavasT, 6); }
  if (canli && bd.etki === "tutus") r.alanlar.push({ x: d.x, y: d.y, r: 7, t: 9, tur: "ates", dps: 8 + r.t / 25 });   // tutuşan ağaç: meşale
  r.fx.push({ k: "bag", yol: bd.yol.map(q => [q.x, q.y] as [number, number]), yon: bd.yon, metin: bd.metin, ilk });
  return bd;
}
/** Seçilen yuvadaki büyüyü haritada işaretlenen yere at: kahramandan çıkar, menzil kadar gider, uçup düşer.
 *  Şimşek ve zincir elden çakar (hedefe en yakın düşmandan atlar). */
export function geceBuyuAt(r: GeceKosu, i: number, tx: number, ty: number): boolean {
  const y = r.yuvalar[i]; if (!y || r.faz !== "oyun" || !yuvaHazir(r, y)) return false;
  const dx = tx - r.x, dy = ty - r.y, L = Math.hypot(dx, dy); const k = L > BUYU_MENZIL ? BUYU_MENZIL / L : 1;
  const x = r.x + dx * k, yy = r.y + dy * k;
  if (y.duvar) {   // duvar büyüsü dokununca: hedefte, sana dik düz bir şerit
    const nx = -dy / (L || 1), ny = dx / (L || 1), h = y.duvar / 2;
    return geceDuvarAt(r, i, [[x - nx * h, yy - ny * h], [x + nx * h, yy + ny * h]]);
  }
  const bag = geceBag(r, x, yy, y.tur);
  if (!bag) r.mana -= y.mana; y.kalan = y.cd;
  firlat(r, y, x, yy, bag ? CEVRE_GUC : 1);
  if (lv(r, "yanki")) r.yanki.push({ t: 0.5, y, x, yy });
  return true;
}
/** Kendiliğinden nişan: menzildeki düşmanlardan, yuvanın alanında en çok komşusu olanın yeri (eşitse en yakın; önder iki sayılır).
 *  Yürürken tek dokunuşla atmak için. Menzilde düşman yoksa null. */
export function geceOtoHedef(r: GeceKosu, i: number): [number, number] | null {
  const y = r.yuvalar[i]; if (!y) return null;
  const alan = Math.max(6, yuvaAlan(r, y)), canli = r.dusman.filter(f => f.hp > 0 && Math.hypot(f.x - r.x, f.y - r.y) <= BUYU_MENZIL + f.r);
  let en: GeceDusman | null = null, enP = -1, enD = Infinity;
  for (const f of canli) {
    let p = f.onder ? 2 : 1; for (const g of canli) if (g !== f && Math.hypot(g.x - f.x, g.y - f.y) <= alan) p += g.onder ? 2 : 1;
    const d = Math.hypot(f.x - r.x, f.y - r.y); if (p > enP || (p === enP && d < enD)) { en = f; enP = p; enD = d; }
  }
  return en ? [en.x, en.y] : null;
}
/** Seçili yuvayı kendiliğinden nişanla at. */
export const geceOtoAt = (r: GeceKosu, i: number) => { const h = geceOtoHedef(r, i); return !!h && geceBuyuAt(r, i, h[0], h[1]); };
/** Duvar büyüsü: haritaya çizilen yol şeride döner (barikat ve nöbetle aynı wallParcalari; boyu duvar gücüyle).
 *  Başı büyü menzilinin içinde olmalı. */
export function geceDuvarAt(r: GeceKosu, i: number, pts: WPt[]): boolean {
  const y = r.yuvalar[i]; if (!y || !y.duvar || r.faz !== "oyun" || !yuvaHazir(r, y) || pts.length < 2) return false;
  if (Math.hypot(pts[0][0] - r.x, pts[0][1] - r.y) > BUYU_MENZIL) return false;
  const { segs } = wallParcalari(pts, y.duvar * (1 + lv(r, "genis_run") * 0.15), true, yetenekVar(r.s, y.id, "halka"));   // kıvrık çizim gece sahnesinde hep açık
  if (segs.reduce((t, g) => t + Math.hypot(g[2] - g[0], g[3] - g[1]), 0) < 4) return false;
  const kind: GeceSerit["kind"] = SPELL_FX[y.id]?.ignite || y.tur === "ates" ? "ates" : y.tur === "buz" ? "buz" : "yavas";
  const dur = 7 * (yetenekVar(r.s, y.id, "kalici") ? KALICI_CARPAN : 1) * (kind === "ates" && lv(r, "yanan_iz") ? 1 + lv(r, "yanan_iz") * 0.3 : 1);
  const ort = pts[Math.floor(pts.length / 2)], bag = geceBag(r, ort[0], ort[1], y.tur);
  if (!bag) r.mana -= y.mana; y.kalan = y.cd;
  for (const [ax, ay, bx, by] of segs) { r.seritler.push({ id: r.nextId++, x1: ax, y1: ay, x2: bx, y2: by, t: dur, max: dur, kind, dmg: y.dmg * (bag ? CEVRE_GUC : 1), hit: [] });
    r.fx.push({ k: "buyu", id: y.id, tur: y.tur, x: (ax + bx) / 2, y: (ay + by) / 2, r: 0 }); }
  return true;
}
const segUzak = (px: number, py: number, l: { x1: number; y1: number; x2: number; y2: number }) => {
  const vx = l.x2 - l.x1, vy = l.y2 - l.y1, u = Math.max(0, Math.min(1, ((px - l.x1) * vx + (py - l.y1) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(px - (l.x1 + vx * u), py - (l.y1 + vy * u));
};
/** Şeritlerin etkisi: ateş tutuşturur (yanma sürer), buz dondurur, taş yavaşlatır; ilk girişte darbe. */
function seritAdim(r: GeceKosu, dt: number) {
  for (const l of r.seritler) { l.t -= dt;
    for (const f of r.dusman) { if (f.hp <= 0 || segUzak(f.x, f.y, l) > f.r + 1.5) continue;
      if (!l.hit.includes(f.id)) { l.hit.push(f.id); vur(r, f, l.dmg * (l.kind === "ates" ? 0.6 : 0.4), "buyu"); }
      if (l.kind === "ates") { f.yanT = Math.max(f.yanT, 2.5); f.yanDps = Math.max(f.yanDps, l.dmg * 0.3); }
      else if (l.kind === "buz") f.donT = Math.max(f.donT, 1.2); else f.yavasT = Math.max(f.yavasT, 1); } }
  r.seritler = r.seritler.filter(l => l.t > 0);
}
function firlat(r: GeceKosu, y: GeceYuva, x: number, yy: number, kat: number) {
  if (y.form === "zincir" || y.tur === "simsek" || !ucar(y.tur)) { buyuAt(r, y, x, yy, kat); return; }
  const sure = ucusSn(Math.hypot(x - r.x, yy - r.y) * 3);
  r.fx.push({ k: "ucus", id: y.id, tur: y.tur, from: [r.x, r.y], x, y: yy, sure });
  r.ucan.push({ t: sure, y, x, yy, kat });
}
function buyuAt(r: GeceKosu, y: GeceYuva, tx: number, ty: number, kat = 1) {
  const R = yuvaAlan(r, y);
  const dmg = y.dmg * kat * (y.tur === "kaya" ? 1.15 : y.tur === "ruzgar" ? 0.7 : y.tur === "perde" ? 0.5 : 1);
  if (y.form === "zincir" || y.tur === "simsek") {
    // zincir: işaretlenen yere en yakın düşmandan başlar, hedeften hedefe atlar
    const h = enYakin(r, tx, ty, R + 6); if (!h) { r.fx.push({ k: "buyu", id: y.id, tur: "simsek", x: tx, y: ty, r: 3, zincir: [[r.x, r.y], [tx, ty]] }); return; }
    const yol: GeceDusman[] = [h]; while (yol.length < 5) { const n = enYakin(r, yol[yol.length - 1].x, yol[yol.length - 1].y, 26, yol); if (!n) break; yol.push(n); }
    r.fx.push({ k: "buyu", id: y.id, tur: "simsek", x: h.x, y: h.y, r: 3, zincir: [[r.x, r.y], ...yol.map(f => [f.x, f.y] as [number, number])] });
    yol.forEach((f, i) => { vur(r, f, dmg * Math.pow(0.85, i), "buyu"); if (lv(r, "kiragi")) f.yavasT = Math.max(f.yavasT, 1 + lv(r, "kiragi")); });
    for (const fc of [...r.hz.ficilar]) if (yol.some(f => Math.hypot(f.x - fc.x, f.y - fc.y) < 6)) ficiVur(r, fc, "simsek");
    return;
  }
  const cx = tx, cy = ty; r.fx.push({ k: "buyu", id: y.id, tur: y.tur, x: cx, y: cy, r: R });
  for (const fc of [...r.hz.ficilar]) if (Math.hypot(fc.x - cx, fc.y - cy) < R + 1.5) ficiVur(r, fc, y.tur as Cause);   // fıçı: harabedeki kural
  for (const f of r.dusman) {
    if (f.hp <= 0) continue; const d = Math.hypot(f.x - cx, f.y - cy); if (d > R + f.r) continue;
    vur(r, f, dmg, "buyu");
    if (y.tur === "ates") { f.yanT = 3; f.yanDps = Math.max(f.yanDps, dmg * 0.15); }
    if (y.tur === "buz") f.donT = Math.max(f.donT, 1.4);
    if (y.tur === "kaya" || y.tur === "sarmasik") f.donT = Math.max(f.donT, y.tur === "kaya" ? 0.7 : 1.8);
    if (y.tur === "su" || y.tur === "ruzgar") { const it = y.tur === "ruzgar" ? 16 : 10; const L = d || 1; f.x += (f.x - cx) / L * it; f.y += (f.y - cy) / L * it; }
    if (y.tur === "camur" || y.tur === "perde") f.yavasT = Math.max(f.yavasT, 3);
    if (lv(r, "kiragi")) f.yavasT = Math.max(f.yavasT, 1 + lv(r, "kiragi"));
  }
  if (y.tur === "camur") r.alanlar.push({ x: cx, y: cy, r: R, t: 4, tur: "camur", dps: 0 });
  if (y.tur === "ates" && lv(r, "yanan_iz")) r.alanlar.push({ x: cx, y: cy, r: R * 0.9, t: 2 + lv(r, "yanan_iz") * 1.5, tur: "ates", dps: 3 + lv(r, "yanan_iz") * 3 });
}

/* ---------- zaman ---------- */
export function geceAdim(r: GeceKosu, dt: number) {
  if (r.faz !== "oyun") return;
  dt = Math.min(dt, 0.1); r.t += dt;
  const rng = new Rng(r.seed + Math.floor(r.t * 60));
  // yürüyüş
  const hiz = 20 * (1 + lv(r, "cevik") * 0.12); const [yx, yy] = r.yon;
  r.x += yx * hiz * dt; r.y += yy * hiz * dt;
  // duvarlar ve çitler: içinden geçilmez (kapıdan, gedikten girilir)
  const dv = yapilar(r.seed, r.x, r.y, 160).flatMap(a => a.duvarlar); duvardanIt(r, OYUNCU_R * 0.7, dv);
  yerAdim(r, dt, rng);
  // doğum
  const gun = gunEvresi(r.t), once = gunEvresi(r.t - dt);
  if (gun.gunduz !== once.gunduz) { r.fx.push({ k: "gun", gunduz: gun.gunduz, gece: gun.gece }); if (gun.gunduz) safakSerp(r, rng); else geceInerken(r); }
  hazirlikAdim(r, dt, gun.gunduz);
  const su = geceSuru(r.t), sc = gun.gunduz ? 1 : r.hz.suruCarpan; r.dogum -= dt;   // yatağı yakılan gece sürü seyrek
  if (r.dogum <= 0) { r.dogum = su.ara * (gun.gunduz ? GUNDUZ.ara : 1) / sc; const tl = turler(r.t); for (let i = 0; i < (gun.gunduz ? 1 : Math.max(1, Math.round(su.grup * sc))) && r.dusman.length < DUSMAN_TAVAN; i++) dog(r, rng.pick(tl), rng); }
  if (Math.floor(r.t / 30) > Math.floor((r.t - dt) / 30) && r.t > 20 && !gun.gunduz) dog(r, rng.pick(turler(r.t)), rng, { secme: true });   // yarım dakikada bir seçme (gece)
  if (r.onderNo < ONDER_SN.length && r.t >= ONDER_SN[r.onderNo] && !gun.gunduz) { const def = r.onderNo % 2 ? "muhafiz" : "akyele"; dog(r, def, rng, { onder: true }); r.onderNo++; r.fx.push({ k: "onder", ad: ENEMIES[def].name }); }   // önder gündüz gelmez, gece başında gelir
  // mana ve rün yuvaları: büyüyü sen seçip haritada işaretlersin (geceBuyuAt)
  r.mana = Math.min(r.maxMana, r.mana + dt * 1.6 * (1 + lv(r, "akis") * 0.5));
  for (const y of r.yuvalar) y.kalan = Math.max(0, y.kalan - dt * (1 + lv(r, "cabuk") * 0.2));
  // havadaki büyüler yere inince vurur; yankı az sonra aynı yere bir daha
  for (const u of r.ucan) if ((u.t -= dt) <= 0) buyuAt(r, u.y, u.x, u.yy, u.kat);
  r.ucan = r.ucan.filter(u => u.t > 0);
  for (const e of r.yanki) if ((e.t -= dt) <= 0) firlat(r, e.y, e.x, e.yy, 0.35 + lv(r, "yanki") * 0.15);
  r.yanki = r.yanki.filter(e => e.t > 0);
  // kılıç: yayın içindekilerin en yakın birkaçına
  r.kilicCd -= dt;
  if (r.kilic && r.kilicCd <= 0) { const sk = r.s.attrs.kilic?.level ?? 10; const R = 9 * (1 + lv(r, "savurus") * 0.25);
    const ic = r.dusman.filter(f => f.hp > 0 && Math.hypot(f.x - r.x, f.y - r.y) <= R + f.r).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, 2 + lv(r, "savurus") * 2);
    if (ic.length) { const dmg = (weaponSet(config, r.s).dmg + (r.s.attrs.ust_govde?.level ?? 10) / 8) * (1 + lv(r, "kilic") * 0.3); r.fx.push({ k: "kilic", x: r.x, y: r.y, r: R }); for (const f of ic) vur(r, f, dmg + rng.int(0, 3), "kilic"); r.kilicCd = Math.max(0.4, 1 - sk / 80) * (1 - lv(r, "kilic") * 0.12); }
    else r.kilicCd = 0.1; }
  // ok: yayın varsa ya da ok yağmuru
  // yay: ok sınırsız; hep en yakındakine (yürürken de) atılır
  const okSayi = 1 + lv(r, "cift") + (r.kulede ? 1 : 0); r.okCd -= dt;
  if (r.okCd <= 0) { const okc = r.s.attrs.okculuk?.level ?? 10; const hed = r.dusman.filter(f => f.hp > 0 && Math.hypot(f.x - r.x, f.y - r.y) < (r.kulede ? 75 : 60)).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, okSayi);
    for (const f of hed) { const dx = f.x - r.x, dy = f.y - r.y, L = Math.hypot(dx, dy) || 1; r.oklar.push({ x: r.x, y: r.y, vx: dx / L * 120, vy: dy / L * 120, dmg: (6 + okc / 8) * (1 + lv(r, "uc") * 0.3), t: 0.7, delen: lv(r, "delen") }); }
    if (hed.length) r.fx.push({ k: "atis", x: hed[0].x, y: hed[0].y });
    r.okCd = hed.length ? 0.9 * (1 - lv(r, "cekis") * 0.15) : 0.15; }
  for (const a of r.oklar) { a.t -= dt; const nx = a.x + a.vx * dt, ny = a.y + a.vy * dt; const f = r.dusman.find(q => q.hp > 0 && !a.vurdu?.includes(q.id) && Math.hypot(q.x - nx, q.y - ny) < q.r + 1);
    const fc = ficiDegdi(r, nx, ny); if (fc) { ficiVur(r, fc, "ok"); a.t = 0; continue; }
    if (f) { vur(r, f, a.dmg, "ok"); if ((a.delen ?? 0) > 0) { a.delen!--; (a.vurdu ??= []).push(f.id); } else a.t = 0; } a.x = nx; a.y = ny; }
  r.oklar = r.oklar.filter(a => a.t > 0);
  // dönen korlar
  if (lv(r, "halka")) { r.halkaA += dt * 2.6; const n = 1 + lv(r, "halka");
    for (let i = 0; i < n; i++) { const a = r.halkaA + i * Math.PI * 2 / n, hx = r.x + Math.cos(a) * 14, hy = r.y + Math.sin(a) * 14;
      for (const f of r.dusman) if (f.hp > 0 && (f.vurT ?? 0) <= 0 && Math.hypot(f.x - hx, f.y - hy) < f.r + 2.5) { vur(r, f, 5 + lv(r, "halka") * 3, "ates"); f.vurT = 0.4; } } }
  dostAdim(r, dt); seritAdim(r, dt);
  // alanlar
  for (const z of r.alanlar) { z.t -= dt; for (const f of r.dusman) if (f.hp > 0 && Math.hypot(f.x - z.x, f.y - z.y) < z.r) { if (z.tur === "ates") { f.yanT = Math.max(f.yanT, 0.6); f.yanDps = Math.max(f.yanDps, z.dps); } else f.yavasT = Math.max(f.yavasT, 0.4); } }
  r.alanlar = r.alanlar.filter(z => z.t > 0);
  // düşmanlar: sana yürür, birbirini iter, değince ısırır
  r.dikenCd -= dt; const diken = lv(r, "diken") && r.dikenCd <= 0; if (diken) r.dikenCd = 0.5;
  for (const f of r.dusman) {
    if (f.hp <= 0) continue; if (f.vurT) f.vurT = Math.max(0, f.vurT - dt);
    if (f.yanT > 0) { f.yanT -= dt; f.hp -= f.yanDps * dt; if (f.hp <= 0) { f.hp = 0.01; vur(r, f, 1, "ates"); continue; } }
    f.atk -= dt; f.yavasT = Math.max(0, f.yavasT - dt);
    if (Math.hypot(f.x - r.x, f.y - r.y) > 150 && !f.onder) { f.hp = 0; continue; }   // çok geride kalan sürüden kopar
    if (f.donT > 0) { f.donT -= dt; continue; }
    const dx = r.x - f.x, dy = r.y - f.y, L = Math.hypot(dx, dy) || 1;
    if (L <= OYUNCU_R + f.r) {
      if (diken) vur(r, f, 3 + lv(r, "diken") * 4, "diken");
      if (r.kulede) { if (f.atk <= 0) { r.kulede.hp -= f.onder ? 4 : 1; f.atk = 1; } continue; }   // kulenin üstündesin: dişleri ulaşmaz, kuleyi sarsar
      if (f.atk <= 0) { const ham = rng.int(f.dmg[0], f.dmg[1]) * geceIsirik(r.t) * (f.onder ? 1.5 : 1) * (gun.gunduz ? GUNDUZ.isirik : 1); const dmg = Math.max(1, Math.round(ham - r.zirh / 2)); r.hp -= dmg; r.hz.yaraT = 0; r.fx.push({ k: "yara", dmg }); f.atk = f.insan ? 1.5 : 1.3; }
      continue;
    }
    const v = f.hiz * (f.yavasT > 0 ? 0.45 : 1) * dt; let nx = f.x + dx / L * v, ny = f.y + dy / L * v;
    // kazıklı barikat: halkayı dışarıdan geçemez; kazık can alır, düşman kazığı kemirir, kenar boyu kayar
    for (const b of r.yerler) if (b.tur === "barikat" && b.durum === "aktif") {
      const d0 = Math.hypot(f.x - b.x, f.y - b.y), d1 = Math.hypot(nx - b.x, ny - b.y);
      if (d0 >= BARIKAT_R && d1 < BARIKAT_R + f.r * 0.6) { const i = barikatParca(b, Math.atan2(f.y - b.y, f.x - b.x)); if (b.parca[i] > 0) {
        const tx = -(f.y - b.y) / d0, ty = (f.x - b.x) / d0; const sg = ((f.id % 2) * 2 - 1); nx = f.x + tx * v * 0.5 * sg; ny = f.y + ty * v * 0.5 * sg;
        if (f.atk <= 0) { b.parca[i] -= f.insan ? 2 : 1; vur(r, f, 4 + r.t / 80, "kor"); f.atk = 1.1; if (b.parca[i] <= 0) b.parca[i] = -1; } } } }
    [nx, ny] = engel(r, f, nx, ny, v);   // ocak halkası ve çakılan kazıklar
    // duvar: sürü dolanır; uzun takılan yıkıntının üstünden aşar (bir saniye duvar tanımaz)
    if ((f.asT ?? 0) > 0) f.asT! -= dt;
    else { const o = { x: nx, y: ny }; const yakin = dv.filter(d => duvarUzak(nx, ny, d).m < f.r + 2);
      if (yakin.length && duvardanIt(o, f.r * 0.7, yakin)) { const L2 = Math.hypot(r.x - o.x, r.y - o.y); if (L2 > L - v * 0.25) f.takilT = (f.takilT ?? 0) + dt; else f.takilT = 0;
        if ((f.takilT ?? 0) > 1.4) { f.asT = 1; f.takilT = 0; } else { nx = o.x; ny = o.y; } } else f.takilT = 0; }
    f.x = nx; f.y = ny;
  }
  // birbirini itme (sürü üst üste binmesin)
  const ds = r.dusman; for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { const a = ds[i], b = ds[j]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d > 0.01 && d < m) { const p = (m - d) / 2 / d; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p; } }
  r.dusman = r.dusman.filter(f => f.hp > 0);
  // korlar: yakındakiler sana akar
  const cek = KOR_R * (1 + lv(r, "miknatis") * 0.8);
  for (const k of r.korlar) { const dx = r.x - k.x, dy = r.y - k.y, d = Math.hypot(dx, dy);
    if (d < OYUNCU_R + 1.5) { r.kor += k.deger; k.deger = 0; r.fx.push({ k: "kor" }); if (lv(r, "kor_sifa")) r.hp = Math.min(r.maxHp, r.hp + lv(r, "kor_sifa") * 0.3); }
    else if (d < cek) { const v = Math.min(d, 60 * dt); k.x += dx / d * v; k.y += dy / d * v; } }
  r.korlar = r.korlar.filter(k => k.deger > 0);
  if (r.hp <= 0) { r.hp = 0; r.faz = "bitti"; return; }
  if (r.kor >= korGerek(r.seviye)) { r.kor -= korGerek(r.seviye); r.seviye++; r.secenek = geceSecenekCek(r); r.fx.push({ k: "seviye", n: r.seviye }); if (r.secenek.length) r.faz = "secim"; }
}

/* ---------- yerler ---------- */
/** Barikatın hangi parçası bu açıda (parca[i] < 0: gedik). */
export function barikatParca(b: GeceYer, aci: number): number { const n = b.parca.length; return ((Math.floor((aci + Math.PI) / (Math.PI * 2) * n) % n) + n) % n; }
/** Yeni yer: yürüdüğün yöne doğru, ekranın biraz dışında. Kule, barikat, yolcu sırayla karışık gelir. */
function yerKoy(r: GeceKosu, rng: Rng) {
  // önce rün taşı ve köpek, sonra karışık; bulunanlar (köpek, kılıç, üç rün) bir daha gelmez
  const dizi: YerTur[] = ["run", "kule", "kopek", "yolcu", "kilic", "sahin", "barikat", "run", "kule", "yolcu", "barikat", "run"];
  const var_ = (tu: YerTur) => !((tu === "kopek" || tu === "sahin") && (dostVar(r, tu) || r.yerler.some(b => b.tur === tu))) && !(tu === "kilic" && (r.kilic || r.yerler.some(b => b.tur === "kilic")))
    && !(tu === "run" && r.yuvaSayi + r.yerler.filter(b => b.tur === "run" && b.durum !== "bitti").length >= RUN_EN);
  let tur: YerTur = "kule"; for (let i = 0; i < dizi.length; i++) { const tu = dizi[(r.yerNo + i) % dizi.length]; if (var_(tu)) { tur = tu; r.yerNo += i; break; } }
  const [yx, yy] = r.yon; const a = Math.hypot(yx, yy) > 0.1 ? Math.atan2(yy, yx) + (rng.next() - 0.5) * 1.4 : rng.next() * Math.PI * 2;
  const R = tur === "run" ? 48 + rng.next() * 12 : 75 + rng.next() * 30;   // rün taşı yakına düşer, kolay bulunur
  const b: GeceYer = { id: r.nextId++, tur, x: r.x + Math.cos(a) * R, y: r.y + Math.sin(a) * R, durum: "bekliyor", hp: 0, max: 0, parca: [] };
  const pay = tur === "barikat" ? BARIKAT_R + 3 : 8; for (let i = 0; i < 12 && yapilar(r.seed, b.x, b.y, pay).length; i++) { b.x += Math.cos(a) * 10; b.y += Math.sin(a) * 10; }   // yapının üstüne kurulmaz
  if (tur === "kule") { b.max = b.hp = 40 + r.t / 6; }
  if (tur === "barikat") { const gedik = rng.int(0, 11); b.parca = Array.from({ length: 12 }, (_, i) => i === gedik || i === (gedik + 6) % 12 ? -1 : BARIKAT_PARCA); }
  if (tur === "kopek" || tur === "sahin") b.kisi = [{ ad: tur === "kopek" ? r.kopekAd : r.sahinAd, x: b.x, y: b.y, hp: 1, max: 1 }];
  if (tur === "yolcu") { const n = rng.int(2, 3); b.kisi = Array.from({ length: n }, (_, i) => ({ ad: YOLCULAR[(r.yerNo * 3 + i + rng.int(0, 7)) % YOLCULAR.length], x: b.x + Math.cos(i * 2.4) * 3, y: b.y + Math.sin(i * 2.4) * 3, hp: 22, max: 22 })); }
  r.yerNo++; r.yerler.push(b);
}
/** Kuşatma: yere varınca etrafından bir sürü çıkar. */
function kusat(r: GeceKosu, x: number, y: number, n: number, rng: Rng) {
  const tl = turler(r.t); for (let i = 0; i < n && r.dusman.length < DUSMAN_TAVAN; i++) { const ox = r.x, oy = r.y; r.x = x; r.y = y; dog(r, rng.pick(tl), rng); r.x = ox; r.y = oy; }
}
function yerAdim(r: GeceKosu, dt: number, rng: Rng) {
  r.yerT -= dt * (r.yerNo < 3 ? 2 : 1);   // ilk yerler çabuk gelsin
  const acik = r.yerler.filter(b => b.durum === "bekliyor" && Math.hypot(b.x - r.x, b.y - r.y) < 180).length;
  if (r.yerT <= 0 && acik < 2) { yerKoy(r, rng); r.yerT = 25; }
  r.kulede = undefined;
  for (const b of r.yerler) {
    const d = Math.hypot(b.x - r.x, b.y - r.y);
    if (b.durum === "bekliyor") {
      if ((b.tur === "run" || b.tur === "kilic") && d < ALMA_R) { b.durum = "bitti"; if (b.tur === "run") r.yuvaSayi = Math.min(RUN_EN, r.yuvaSayi + 1); else r.kilic = true;
        kusat(r, b.x, b.y, 4 + Math.floor(r.t / 30), rng); r.fx.push({ k: "yer", tur: b.tur, n: r.yuvaSayi, x: b.x, y: b.y }); }
      if (bekleyen(b) && d < YOLCU_R) { b.durum = "aktif"; b.sure = b.tur === "yolcu" ? YOLCU_SN : KOPEK_SN; b.dogT = 4; kusat(r, b.x, b.y, 5 + Math.floor(r.t / 30), rng); r.fx.push({ k: "yer", tur: b.tur, x: b.x, y: b.y }); }
      if (b.tur === "kule" && d < KULE_R) { b.durum = "aktif"; kusat(r, b.x, b.y, 6 + Math.floor(r.t / 25), rng); r.fx.push({ k: "yer", tur: "kule", x: b.x, y: b.y }); }
      if (b.tur === "barikat" && d < BARIKAT_R - 3) { b.durum = "aktif"; kusat(r, b.x, b.y, 8 + Math.floor(r.t / 20), rng); r.fx.push({ k: "yer", tur: "barikat", x: b.x, y: b.y }); }
    }
    if (b.durum === "aktif" && b.tur === "kule") {
      if (d < KULE_R) r.kulede = b;
      if (b.hp <= 0) { b.durum = "bitti"; if (r.kulede === b) { r.kulede = undefined; r.hp -= 3; r.fx.push({ k: "yara", dmg: 3 }); } r.fx.push({ k: "yer", tur: "yikildi", x: b.x, y: b.y }); }
    }
    // korumak = yanında beklemek: halkanın içindeyken sayaç akar (sürü sana gelir), dışına çıkınca durur
    if (b.durum === "aktif" && bekleyen(b) && d < KORUMA_R) {
      b.sure! -= dt; b.dogT! -= dt;
      if (b.sure! <= 0 && b.tur !== "yolcu") { b.durum = "bitti"; const tur = b.tur as DostTur;
        r.dostlar.push({ tur, ad: b.kisi![0].ad, faz: "yok", cd: 3, x: b.x, y: b.y, h: 0, kalan: 0, bekle: 0 }); r.fx.push({ k: "yer", tur: tur === "kopek" ? "kopek_geldi" : "sahin_geldi", ad: b.kisi![0].ad, x: b.x, y: b.y }); }
      else if (b.sure! <= 0) { const n = b.kisi!.length; b.tur = "kule"; b.durum = "aktif"; b.okcu = n; b.okCd = 1; b.max = b.hp = 50 + r.t / 5; r.fx.push({ k: "yer", tur: "kurtuldu", n, x: b.x, y: b.y }); }
      else if (b.dogT! <= 0) { b.dogT = Math.max(3, 7 - r.t / 120); kusat(r, b.x, b.y, 2 + Math.floor(r.t / 90), rng); }
    }
    // okçu kulesi: kurtardığın yolcular ara ara en yakın düşmana ok atar
    if (b.tur === "kule" && b.okcu && b.durum !== "bitti") { b.okCd! -= dt;
      if (b.okCd! <= 0) { const f = enYakin(r, b.x, b.y, KULE_OK_MENZIL); b.okCd = f ? 1.6 / b.okcu : 0.3;
        if (f) { const dx = f.x - b.x, dy = f.y - b.y + 9, L = Math.hypot(dx, dy) || 1; r.oklar.push({ x: b.x, y: b.y - 9, vx: dx / L * 120, vy: dy / L * 120, dmg: 7 + r.t / 40, t: 0.8 }); } } }
    if (b.durum === "aktif" && b.tur === "barikat" && b.parca.every(p => p <= 0)) { b.durum = "bitti"; r.fx.push({ k: "yer", tur: "yikildi", x: b.x, y: b.y }); }
  }
  r.yerler = r.yerler.filter(b => Math.hypot(b.x - r.x, b.y - r.y) < 260 && !(b.durum === "bitti" && b.tur !== "kule" && b.tur !== "barikat"));
}
const bekleyen = (b: GeceYer) => b.tur === "yolcu" || b.tur === "kopek" || b.tur === "sahin";
const dostVar = (r: GeceKosu, tur: DostTur) => r.dostlar.some(d => d.tur === tur);

/* ---------- köpek ve şahin ---------- */
/** Köpek ve şahin peşine takılmaz: süresi dolunca kenardan çıkıp gelir, işini görür, gider. */
function dostAdim(r: GeceKosu, dt: number) {
  for (const d of r.dostlar) {
    const kopek = d.tur === "kopek", L = lv(r, d.tur);
    if (d.faz === "yok") { d.cd -= dt; if (d.cd > 0) continue;
      const ilk = enYakin(r, r.x, r.y, 70); if (!ilk) { d.cd = 1; continue; }
      // kenardan gelir: köpek yerden, şahin yukarıdan
      const a = Math.atan2(ilk.y - r.y, ilk.x - r.x) + Math.PI * 0.7; d.x = r.x + Math.cos(a) * 55; d.y = r.y + Math.sin(a) * 55; d.h = kopek ? 0 : 60;
      d.faz = "av"; d.kalan = kopek ? 4 + L : 1; d.bekle = 0; d.hedef = undefined; continue; }
    if (d.faz === "don") { const dx = d.x - r.x, dy = d.y - r.y, m = Math.hypot(dx, dy) || 1; d.x += dx / m * 90 * dt; d.y += dy / m * 90 * dt; if (!kopek) d.h += 60 * dt;
      if (m > 70) { d.faz = "yok"; d.cd = (kopek ? KOPEK_ARA : SAHIN_ARA) * (1 - L * 0.15); } continue; }
    // av
    if (d.bekle > 0) { d.bekle -= dt; continue; }
    let f = r.dusman.find(q => q.id === d.hedef && q.hp > 0);
    if (!f) { f = kopek ? enYakin(r, d.x, d.y, 80) : r.dusman.filter(q => q.hp > 0 && Math.hypot(q.x - r.x, q.y - r.y) < 80).sort((p, q) => (q.onder ? 1e6 : q.hp) - (p.onder ? 1e6 : p.hp))[0];
      if (!f || d.kalan <= 0) { d.faz = "don"; continue; } d.hedef = f.id; }
    const dx = f.x - d.x, dy = f.y - d.y, m = Math.hypot(dx, dy), v = (kopek ? 110 : 75) * dt;
    if (!kopek) d.h = Math.min(d.h, m * 0.8);
    if (m > f.r + 1.5) { d.x += dx / m * Math.min(v, m); d.y += dy / m * Math.min(v, m); continue; }
    if (kopek) {   // ısırır, indirir: önder değilse tek ısırıkta düşer
      r.fx.push({ k: "pence", x: f.x, y: f.y }); vur(r, f, f.onder ? 25 + r.t / 10 + L * 10 : f.hp + 1, "kopek"); d.kalan--; d.hedef = undefined; d.bekle = 0.12;
    } else {       // dalar: en güçlüsüne sert vurur, çevresindekiler sersemler
      const R = 10 + L * 3; r.fx.push({ k: "dalis", x: f.x, y: f.y, r: R }); r.fx.push({ k: "pence", x: f.x, y: f.y });
      for (const q of r.dusman) if (q !== f && q.hp > 0 && Math.hypot(q.x - f.x, q.y - f.y) < R) q.donT = Math.max(q.donT, 1.5 + L * 0.5);
      f.donT = Math.max(f.donT, 1.5 + L * 0.5); vur(r, f, (40 + r.t / 5) * (1 + L * 0.5), "sahin"); d.kalan = 0; d.faz = "don"; }
  }
}
/** Seviye atlayınca üç güçlenme: en üst seviyeye varmamış ve uygun olanlardan, koşunun tohumuyla. */
export function geceSecenekCek(r: GeceKosu): string[] {
  const uygun = PERKLER.filter(p => lv(r, p.id) < p.en && (!p.uygun || p.uygun(r)));
  const rng = new Rng(r.seed + r.seviye * 7919); const out: string[] = [];
  while (out.length < 3 && uygun.length) out.push(uygun.splice(Math.floor(rng.next() * uygun.length), 1)[0].id);
  if (out.length < 3) out.push("soluk");
  return out;
}
/** Güçlenmeyi seç (yalnız sunulanlardan); oyun sürer. */
export function geceSec(r: GeceKosu, id: string): boolean {
  if (r.faz !== "secim" || !r.secenek.includes(id)) return false;
  const p = PERKLER.find(q => q.id === id)!; r.perk[id] = lv(r, id) + 1; p.al?.(r);
  r.secenek = []; r.faz = "oyun"; return true;
}

/** Şafağına varılan her gecenin ana oyundaki küçük ödülü (n. gece). Dördüncüden sonrası dördüncünün aynısı.
 *  Ayrıca 5., 10., 15. … geceye ilk varışta büyük ödül hakkı (engine/yan-odul.ts). */
export const GECE_ODUL: Odul[] = [
  { bakir: 2 },
  { bakir: 2, esya: { ok: 2 } },
  { bakir: 3 },
  { bakir: 3, esya: { sargi_bezi: 1 } },
];
export const geceOdulu = (n: number) => GECE_ODUL[Math.min(n, GECE_ODUL.length) - 1];
/** Şafağına varılan gece sayısı (gündüze çıkılan her gece). */
export const atlatilanGece = (t: number) => { const g = gunEvresi(t); return g.gunduz ? g.gece : g.gece - 1; };
export interface GeceOdul { geceler: number; bakir: number; esya: Record<string, number>; emanete: Record<string, number>; gunluk: boolean; buyuk: number }
/** Küçük ödül her oyun gününde bir kez: o gün ödüllenen geceler sayılmaz, fazlası verilir (ana oyun oynanmadan sınırsız toplanmasın).
 *  Büyük ödül gün sınırı olmadan, her BUYUK_HER gecede bir (bir koşuda varılan en çok gece; her eşik bir kez). */
export function geceOdulVer(cfg: Config, kayit: GameState, geceler: number): GeceOdul {
  const g = (kayit.gece ??= { enIyi: 0, enSure: 0, kosu: 0 });
  const once = g.odulGun === kayit.day ? g.odulGece ?? 0 : 0;
  const top: Odul = { bakir: 0, esya: {} };
  for (let n = once + 1; n <= geceler; n++) { const x = geceOdulu(n); top.bakir += x.bakir; for (const [id, k] of Object.entries(x.esya ?? {})) top.esya![id] = (top.esya![id] ?? 0) + k; }
  if (geceler > once) { g.odulGun = kayit.day; g.odulGece = geceler; }
  const v = odulVer(cfg, kayit, top);
  const e = esikOdulu(kayit, g.buyukGece ?? 0, geceler, "gece"); g.buyukGece = e.yeni;
  return { geceler, ...v, gunluk: once > 0 && geceler <= once, buyuk: e.hak };
}
/** Rekoru sil (ödül günlüğü kalır: silmek yeniden ödül almanın yolu olmasın). */
export function geceRekorSil(kayit: GameState) { const g = kayit.gece; if (!g) return; g.enIyi = 0; g.enSure = 0; g.kosu = 0; }

export interface GeceSonuc { sure: number; oldurme: number; seviye: number; puan: number; rekor: boolean; odul: GeceOdul }
/** Koşu bitti: puan (her saniye 1, her av 5) ve ana kayda en iyi sonuç. */
export function geceBitir(kayit: GameState, r: GeceKosu, cfg: Config = config): GeceSonuc {
  const sure = Math.floor(r.t), puan = sure + r.oldurme * 5;
  const g = (kayit.gece ??= { enIyi: 0, enSure: 0, kosu: 0 });
  yanBasari(kayit, "gece", atlatilanGece(r.t));   // üstlenilen ilan
  const rekor = puan > g.enIyi; g.kosu++; g.enIyi = Math.max(g.enIyi, puan); g.enSure = Math.max(g.enSure ?? 0, sure);
  return { sure, oldurme: r.oldurme, seviye: r.seviye, puan, rekor, odul: geceOdulVer(cfg, kayit, atlatilanGece(r.t)) };
}
