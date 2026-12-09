// Bütün oyunun para akışı: oyunu baştan sona bir bütçe olarak oynatır ve bölüm bölüm ne kazanıldığını, ne harcandığını çıkarır.
// Görev ödülleri gerçek completeQuest ile (savaşın temizliği dahil), harabe ve nöbet gelirleri botlarla gerçekten oynanarak,
// kervan kârı planCaravan ile, ortaklık ortakBeklenen ile ölçülür. Harcama: bölümün istek listesi (kuşam, usta işi, belge, ev, hayvan, araba).
// Varsayımlar (gerçek oyuncu verisi gelince güncelle): bölümde geçen gün (BOLUMLER.gun), günde bir para işi, günlük yaşam gideri.
// Kullanım: tools/ekonomi.ts (tablo), tests/para-akisi.test.ts (bantlar). Ayrıntı: docs/modlar.md "Ekonomi".
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { GOREVLER } from "../src/engine/curve";
import { QUESTS, GAME_ITEMS, CONFIG_PRICES } from "../src/content/world";
import { PLACES, NPC_PLACE } from "../src/content/map";
import { acceptQuest, completeQuest } from "../src/engine/quests";
import { basariPayi } from "../src/engine/encounter";
import { itemValue, partner, ortakBeklenen, partnerLock } from "../src/engine/finance";
import { planCaravan } from "../src/engine/trade";
import { GOODS, TRADE_POSTS, CART_COSTS, PAPERS, FEAST_COST, type Region } from "../src/content/trade";
import { KAMPLAR, KAMP_DOLMA, AT } from "../src/content/kervan";
import { USTA_KADEME } from "../src/engine/usta";
import { HOUSES } from "../src/content/estate";
import { PET_TYPES } from "../src/content/pets";
import { oyna as harabeOyna } from "./harabe-bot";
import { nobetOyna } from "./nobet-bot";

export type Beceri = "zayif" | "orta" | "iyi";
/** Oyuncu tipleri: savaşta ne kadar can bırakır (kayıp oranı → BASARI çarpanı), harabe ve nöbet botlarının karışımı
 *  (0: yumrukla arayan / hiç güçlenmeyen bot, 1: yay, atılma, sargı kullanan / akıllı güçlenen bot; ağırlık 1. botun payı),
 *  günde kaç sargı harcar, haydut baskınını kazanma olasılığı. */
export const PROFIL: Record<Beceri, { kayip: number; usta: number; sargi: number; haydut: number }> = {
  zayif: { kayip: 0.85, usta: 0.3, sargi: 0.6, haydut: 0.4 },
  orta: { kayip: 0.5, usta: 0.7, sargi: 0.3, haydut: 0.75 },
  iyi: { kayip: 0.1, usta: 1, sargi: 0.1, haydut: 1 },
};

export interface Bolum { no: 1 | 2 | 3 | 4; bolge: Region; gorev: number; harabe: string; nobet: string; gun: number; konak: number }
/** Bölümler: hangi bölgede geçer, oyuncu gücü hangi görevin hedefinde (curve.ts), para işi nerede yapılır, kaç oyun günü sürer (varsayım), gecelik konak. */
export const BOLUMLER: Bolum[] = [
  { no: 1, bolge: "taspinar", gorev: 12, harabe: "koru_agil", nobet: "yayla", gun: 30, konak: 0 },
  { no: 2, bolge: "karacam", gorev: 28, harabe: "karacam_sarnic", nobet: "karacam_han", gun: 16, konak: 2 },
  { no: 3, bolge: "ayazkale", gorev: 34, harabe: "koru_kosk", nobet: "ayaz_mutfak", gun: 14, konak: 0 },
  { no: 4, bolge: "ardic", gorev: 44, harabe: "ardic_kul", nobet: "ardic_kul", gun: 28, konak: 0 },
];
/** Günlük yaşam: bir ekmek. */
export const YASAM_GUN = 2;

export type Tur = "kuşam" | "usta" | "belge" | "ev" | "hayvan" | "araba" | "eğitim";
export interface Istek { id: string; ad: string; bedel: number; tur: Tur; bolum: number; zorunlu?: boolean }
const fiyat = (id: string) => GAME_ITEMS[id]?.price ?? CONFIG_PRICES[id] ?? 0;
const kusam = (bolum: number, ...ids: string[]): Istek[] => ids.map(id => ({ id, ad: GAME_ITEMS[id]?.name ?? cfg.item.get(id)?.name ?? id, bedel: fiyat(id), tur: "kuşam" as const, bolum }));
const belge = (id: string, bolum: number, zorunlu = false): Istek => { const p = PAPERS.find(x => x.id === id)!; return { id, ad: p.name, bedel: p.cost, tur: "belge", bolum, zorunlu }; };
/** Her bölümün istek listesi: oyuncunun o bölümde parayla alabileceği her şey, öncelik sırasıyla (zorunlu belgeler hikâyeyi açar). */
export function istekler(): Istek[] {
  const u = (i: number, bolum: number): Istek => ({ id: "usta" + (i + 1), ad: `Usta işi ${i + 1}. kademe`, bedel: USTA_KADEME[i].fiyat, tur: "usta", bolum });
  const ev = (i: number, bolum: number): Istek => ({ id: "ev" + (i + 1), ad: HOUSES[i].name, bedel: HOUSES[i].cost.money, tur: "ev", bolum });
  const araba = (i: number, bolum: number): Istek => ({ id: "araba" + (i + 1), ad: `${i + 1}. araba`, bedel: CART_COSTS[i], tur: "araba", bolum });
  return [
    ...kusam(1, "av_yayi", "agac_kalkan", "yun_bork", "yun_salvar", "odun_baltasi", "nazar_boncugu", "cadir"), ev(0, 1),
    belge("berat", 2, true), ...kusam(2, "deri_zirh", "deri_tozluk", "deri_baslik", "deri_eldiven", "mizrak", "bakir_yuzuk", "kemik_kolye"), u(0, 2), araba(0, 2),
    { id: "kedi", ad: PET_TYPES.kedi.species, bedel: PET_TYPES.kedi.price, tur: "hayvan", bolum: 2 }, belge("lonca", 2), { id: "at", ad: "At", bedel: AT.fiyat, tur: "hayvan", bolum: 2 },
    ...kusam(3, "kurk_kalpak", "kar_cizmesi"), u(1, 3), { id: "sahin", ad: PET_TYPES.sahin.species, bedel: PET_TYPES.sahin.price, tur: "hayvan", bolum: 3 }, ev(1, 3), araba(1, 3),
    belge("cizelge", 4, true), ...kusam(4, "demir_migfer", "demir_eldiven", "gumus_kupe"), u(2, 4), u(3, 4), belge("kervansaray", 4), araba(2, 4), ev(2, 4),
  ];
}

const bolgesi = (place: string) => PLACES.find(p => p.id === place)?.region;
/** Bölümün görevleri: işin yeri o bölgede, tekrarlanmayan. Ahitler (ah_) sayılmaz: bölüme değil büyünün kullanımına
 *  bağlı açılır, bölümler boyunca yayılır ve para işi değildir (docs/ahitler.md). */
export const bolumGorevleri = (b: Bolum) => QUESTS.filter(q => !q.repeatable && !q.id.startsWith("ah_") && bolgesi(q.at) === b.bolge);
const kadar = (s: GameState, gorev: number) => { for (const g of GOREVLER) if (g.no <= gorev && !s.story.reached.includes(g.tas)) s.story.reached.push(g.tas); };

/** Bir para işinin ortalaması (bakır): harabe ve nöbet botla gerçekten oynanır; buluntular yarı değerinden satılır. Önbellekli. */
const onbellek = new Map<string, number>();
export function harabeGeliri(b: Bolum, beceri: Beceri, kosu = 6): number {
  const k = `h:${b.no}:${beceri}:${kosu}`; if (onbellek.has(k)) return onbellek.get(k)!;
  const ort = (sk: number) => { let top = 0; for (let i = 0; i < kosu; i++) { const r = harabeOyna(b.harabe, 200 + i, sk, b.gorev);
    top += r.sonuc === "dead" ? Math.floor(r.para / 2) : r.para + Object.entries(r.canta).reduce((a, [id, c]) => a + Math.floor(itemValue(cfg, id) * 0.5) * c, 0); } return top / kosu; };
  const w = PROFIL[beceri].usta; const v = (w < 1 ? (1 - w) * ort(0) : 0) + (w > 0 ? w * ort(1) : 0);
  onbellek.set(k, v); return v;
}
export function nobetGeliri(b: Bolum, beceri: Beceri, kosu = 4): number {
  const k = `n:${b.no}:${beceri}:${kosu}`; if (onbellek.has(k)) return onbellek.get(k)!;
  const ort = (bot: "bos" | "akilli") => { let top = 0; for (let i = 0; i < kosu; i++) { const r = nobetOyna(b.nobet, 300 + i, bot, b.gorev);
    top += r.kese.money + Object.entries(r.kese.items).reduce((a, [id, c]) => a + Math.floor(itemValue(cfg, id) * 0.5) * c, 0); } return top / kosu; };
  const w = PROFIL[beceri].usta; const v = (w < 1 ? (1 - w) * ort("bos") : 0) + (w > 0 ? w * ort("akilli") : 0);
  onbellek.set(k, v); return v;
}
/** Bölgenin tekrarlanan işleri (devriye, ağıl gecesi, han gecesi, mutfak kapısı): biri gerçek completeQuest ile, temizlik çarpanıyla. */
export function tekrarGeliri(b: Bolum, beceri: Beceri): number {
  const qs = QUESTS.filter(q => q.repeatable && bolgesi(q.at) === b.bolge); if (!qs.length) return 0;
  return Math.max(...qs.map(q => { const s = newGame(cfg, 5); s.quests[q.id] = { status: "bitti", count: 3 }; s.location = NPC_PLACE[q.giverNpc] ?? q.at; const once = s.money;
    completeQuest(cfg, s, q.id, q.battle || q.siege ? { night: !!q.night, extraFoes: 0, kayip: PROFIL[beceri].kayip } : undefined); return s.money - once; }));
}
/** Bölgedeki haydut yatağının bir baskın ortalaması (kazanma olasılığıyla); yatak KAMP_DOLMA günde bir dolar. */
export function haydutGeliri(b: Bolum, beceri: Beceri): number {
  const k = KAMPLAR.find(x => bolgesi(x.yer) === b.bolge); if (!k) return 0;
  const esya = Object.entries(k.ganimet.items).reduce((a, [id, c]) => a + Math.floor(itemValue(cfg, id) * 0.5) * c, 0);
  const para = (k.ganimet.money[0] + k.ganimet.money[1]) / 2; return PROFIL[beceri].haydut * (para + basariPayi(para, PROFIL[beceri].kayip) + esya);
}
/** Bir arabanın günlük beklenen kervan kârı: bölgenin ticaret yerinden açık pazarlara en iyi tek mal ve muhafız sayısı (planCaravan). */
export function kervanGunluk(s: GameState, b: Bolum): number {
  const sakla = { location: s.location, money: s.money, trade: s.trade };
  s.location = TRADE_POSTS[b.bolge]; s.money = 1e6; s.trade = { carts: 1, caravans: [], seq: 1 };
  let en = 0;
  for (const to of Object.keys(TRADE_POSTS) as Region[]) for (const g of GOODS) for (const muhafiz of [0, 2, 4, 6]) {
    const p = planCaravan(s, to, { [g.id]: 8 }, [], { muhafiz });
    if (p.ok && p.days > 0) en = Math.max(en, p.beklenen / (p.days * 2));   // gidiş ve dönüş: araba iki yol gün boyu meşgul
  }
  Object.assign(s, sakla); return en;
}

export interface Satir {
  bolum: number; gun: number; basta: number; sonda: number; enAz: number; bekleme: number;
  gelir: Record<string, number>; gider: Record<string, number>; alinan: string[]; alinanBedel: number; kalan: string[]; istekToplam: number;
  /** bölüm sonunda para biriktirilen istek (bu bölümün sıradaki alınmamış isteği, yoksa eskilerin en ucuzu); hepsi alındıysa 0 */
  siradaki: number;
  /** savaşlı görevlerin temizlik farkı (bakır): iyi oynayanın aldığı fazlalık ya da zayıfın kaybı */
  temizlik: number;
  /** parasız geçen gün (ekmeğe ve sargıya para kalmadı) */
  ac: number;
}
const ekle = (r: Record<string, number>, k: string, v: number) => { if (v) r[k] = (r[k] ?? 0) + v; };

/** Oyunu baştan sona bütçe olarak oynatır. Her gün: (görev günleri bittiyse) bir para işi, yaşam gideri, kervan ve ortaklık geliri, alışveriş.
 *  Alışveriş: istek listesi sırayla; zorunlu belgeye para ayrılır, araba kendini bölüm içinde ödeyecekse beklemez.
 *  İstek listesi bitince artan para Zengin sofraya gider (gelişime dönüşür, "eğitim"). */
export function paraAkisi(beceri: Beceri, seed = 11): Satir[] {
  const s = newGame(cfg, seed); s.introDone = true; const p = PROFIL[beceri];
  const liste = istekler(); const alindi = new Set<string>(); const out: Satir[] = [];
  let arabalar = 0, atVar = false, evVar = false, ortak = 0;
  for (const b of BOLUMLER) {
    const basta = s.money; const gelir: Record<string, number> = {}; const gider: Record<string, number> = {}; let enAz = s.money, bekleme = 0, temizlik = 0, ac = 0;
    kadar(s, GOREVLER.filter(g => g.bolum === b.no && !g.yeni).at(-1)!.no); s.region = b.bolge;
    for (const x of BOLUMLER) if (x.no <= b.no) s.story.flags["v_" + TRADE_POSTS[x.bolge]] = 1;   // görülen pazarlar
    const gorevler = bolumGorevleri(b); const gun = b.gun; const gorevGunu = Math.ceil(gorevler.length / 2);
    const isler = ([["harabe", harabeGeliri(b, beceri)], ["nöbet", nobetGeliri(b, beceri)], ["tekrar işi", tekrarGeliri(b, beceri)]] as [string, number][]).sort((x, y) => y[1] - x[1]);
    const enIyi = isler[0]; const haydut = haydutGeliri(b, beceri);
    const kervan = b.no >= 2 ? kervanGunluk(s, b) : 0; const KERVAN_SERMAYE = 150;
    const istek = liste.filter(i => i.bolum === b.no);
    const al = (i: Istek) => { s.money -= i.bedel; ekle(gider, i.tur, i.bedel); alindi.add(i.id); if (i.tur === "araba") arabalar++; if (i.id === "at") atVar = true; if (i.tur === "ev") evVar = true; };
    const zorunluKalan = () => liste.filter(i => i.zorunlu && i.bolum <= b.no && !alindi.has(i.id)).reduce((a, i) => a + i.bedel, 0);
    let kalanGun = gun; const gunluk = YASAM_GUN + b.konak + Math.round(p.sargi * 3);   // yedek: beş günlük ekmek ve sargı
    const gunSonu = () => {
      const yasam = Math.min(Math.max(0, s.money), YASAM_GUN + b.konak + Math.round(p.sargi * 3) + (atVar ? AT.bakim : 0)); s.money -= yasam; ekle(gider, "yaşam", yasam);
      if (s.money <= 0) ac++;   // ekmeğe ve sargıya para kalmadı
      if (s.money >= KERVAN_SERMAYE) { const kk = Math.round(kervan * arabalar); s.money += kk; ekle(gelir, "kervan", kk); }
      const pr = partner("kervan")!; if (ortak > 0) { const o = Math.round(ortak * ortakBeklenen(s, pr)); s.money += o; ekle(gelir, "ortaklık", o); }
      enAz = Math.min(enAz, s.money);
      for (const i of [...liste.filter(x => x.zorunlu), ...liste.filter(x => !x.zorunlu)]) {   // zorunlu belge önce
        if (i.bolum > b.no || alindi.has(i.id)) continue;
        const yatirim = i.tur === "araba" && kervan * kalanGun > i.bedel * 1.5;
        if (s.money >= i.bedel && (i.zorunlu || yatirim || s.money - i.bedel >= zorunluKalan() + 5 * gunluk)) al(i);
        else if (!i.zorunlu && !yatirim && i.bolum === b.no && i.bedel <= s.money + enIyi[1] * kalanGun) break;   // bu bölümün isteği, biriktirmeye değer: sıradakini bekle; değmezse ya da eski bölümünse atla
      }
      // ortaklık: orta ve iyi oyuncu alacağını aldıktan sonra artanı Selim'in kervanına koyar (yatırım; anapara durur, en çok pk.max)
      const pk = partner("kervan")!; const koy = Math.min(pk.max - ortak, s.money - zorunluKalan() - 5 * gunluk);
      if (beceri !== "zayif" && !partnerLock(s, pk) && koy >= pk.min && liste.every(i => i.bolum > b.no || alindi.has(i.id) || i.bolum < b.no || i.bedel > s.money + enIyi[1] * kalanGun)) { ortak += koy; s.money -= koy; ekle(gider, "ortaklık (yatırım)", koy); }
      // istek listesi bittiyse artan para sofraya: gelişime döner
      const sofra = evVar ? FEAST_COST.home : FEAST_COST.lodging;
      if (liste.every(i => i.bolum > b.no || alindi.has(i.id)) && s.money >= sofra * 3) { s.money -= sofra; ekle(gider, "eğitim (sofra)", sofra); }
    };
    const paraIsi = (d: number) => {
      const h = haydut && d % KAMP_DOLMA === 3 ? haydut : 0; const v = Math.round(h || enIyi[1]); s.money += v; ekle(gelir, h ? "haydut" : enIyi[0], v);
    };
    // görevler: günde iki iş, yerinde biter; ödül gerçek completeQuest ile, savaşlıysa temizlik çarpanıyla
    const gorevYap = (q: (typeof gorevler)[0]) => {
      s.location = NPC_PLACE[q.giverNpc] ?? q.at; acceptQuest(s, q.id); const once = s.money;
      const savas = !!(q.battle || q.siege);
      const r = completeQuest(cfg, s, q.id, savas ? { night: !!q.night, extraFoes: 0, kayip: p.kayip } : undefined);
      ekle(gelir, "görev", s.money - once); if (savas) temizlik += r.money - (q.rewards.money ?? 0);
    };
    for (let d = 0; d < gun; d++, kalanGun--) { if (d < gorevGunu) gorevler.slice(d * 2, d * 2 + 2).forEach(gorevYap); else paraIsi(d); gunSonu(); }
    // zorunlu belge alınamadıysa: parası yetene kadar ek gün çalışılır (meteliksiz kalma ölçüsü)
    while (zorunluKalan() > 0 && bekleme < 60) { bekleme++; paraIsi(bekleme); gunSonu(); }
    const kalan = istek.filter(i => !alindi.has(i.id));
    out.push({ bolum: b.no, gun: gun + bekleme, basta, sonda: s.money, enAz, bekleme, gelir, gider, alinan: istek.filter(i => alindi.has(i.id)).map(i => i.ad), alinanBedel: istek.filter(i => alindi.has(i.id)).reduce((a, i) => a + i.bedel, 0), kalan: kalan.map(i => i.ad), istekToplam: istek.reduce((a, i) => a + i.bedel, 0), temizlik, ac,
      siradaki: kalan[0]?.bedel ?? liste.filter(i => i.bolum < b.no && !alindi.has(i.id)).reduce((a, i) => a ? Math.min(a, i.bedel) : i.bedel, 0) });
  }
  return out;
}
export const toplam = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
