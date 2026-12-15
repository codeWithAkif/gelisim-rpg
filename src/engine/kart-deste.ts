// Kart düellosu desteleri: oyuncunun destesi kayıttan kurulur (büyüler, silah, yay, adamlar, evcil, kuşam, şifa),
// rakiplerin desteleri sabit. Ağırlık kartın temel gücünden gelir; ustalık (büyü, kılıç, okçuluk), bağ ve adamın
// seviyesi gücü ağırlığı artırmadan büyütür: oyunda ilerledikçe aynı nefesle daha çok iş görülür.
import type { Config } from "./config";
import type { GameState } from "./state";
import { level } from "./state";
import { spellOptions } from "./magic";
import { scavSpellInfo } from "./scavenge";
import { itemInfo } from "./inventory";
import { est } from "./estate";
import { heroDef } from "../content/estate";
import { _t } from "../i18n";
import { yanBasari } from "./ilan";
import { basariSay, buyukHakVer, odulVer, type Verilen } from "./yan-odul";
import type { KartDef, Ozellik, Fx, Etki, Guc } from "./kart";

export const DESTE = 20;
const OZ_BEDEL: Record<Ozellik, number> = { koruyucu: 1, atak: 2, uzak: 1, sifaci: 1, kart: 2, zirhla: 1 };
const sinir = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
/** Dostun ağırlığı: saldırı + can + özelliklerin bedeli. */
export function dostAgirlik(atk: number, can: number, oz: Ozellik[] = []): number {
  return sinir(Math.round((atk + can + oz.reduce((n, o) => n + OZ_BEDEL[o], 0) - 1) / 2), 0, 10);
}
/** Etkinin ağırlığı (temel güce göre). */
export function etkiAgirlik(e: Etki, n: number): number {
  switch (e) {
    case "hasar": return sinir(Math.round(n / 1.5), 1, 10);
    case "dondur": return sinir(Math.round(n / 1.5 + 1), 1, 10);
    case "zincir": return sinir(Math.round(n * 1.3 + 0.5), 1, 10);
    case "alan": return sinir(Math.round(n * 1.5 + 1), 2, 10);
    case "zirh": return sinir(Math.round(n / 2.5), 1, 10);
    case "sifa": return sinir(Math.round(n / 3), 1, 10);
    case "guclen": return sinir(n * 2 + 1, 1, 10);
    case "cek": return sinir(n, 1, 10);
    default: return 1;
  }
}
export const silahAgirlik = (atk: number, dur: number) => sinir(Math.round(atk * dur / 2.5), 1, 10);

/** Dost kart. Ağırlık temel güçten; ek (ustalıktan gelen) sonra eklenir. */
export function dost(id: string, ad: string, atk: number, can: number, o: { oz?: Ozellik[]; fx?: Fx; resim?: string; ozDeger?: number; ekAtk?: number; ekCan?: number; kaynak?: string } = {}): KartDef {
  return { id, ad, tip: "dost", agirlik: dostAgirlik(atk, can, o.oz), atk: atk + (o.ekAtk ?? 0), can: can + (o.ekCan ?? 0), ozellik: o.oz, ozDeger: o.ozDeger, fx: o.fx ?? "yumruk", resim: o.resim, kaynak: o.kaynak };
}
export function buyu(id: string, ad: string, etki: Etki, n: number, o: { fx?: Fx; ek?: number; resim?: string; kaynak?: string } = {}): KartDef {
  return { id, ad, tip: "buyu", etki, agirlik: etkiAgirlik(etki, n), deger: n + (o.ek ?? 0), fx: o.fx ?? "yumruk", resim: o.resim, kaynak: o.kaynak };
}
export function cagir(id: string, ad: string, birim: KartDef, adet: number, o: { fx?: Fx; resim?: string; kaynak?: string } = {}): KartDef {
  return { id, ad, tip: "buyu", etki: "cagir", cagir: birim, adet, agirlik: sinir(birim.agirlik * adet, 1, 10), fx: o.fx ?? birim.fx, resim: o.resim ?? birim.resim, kaynak: o.kaynak };
}
export function silah(id: string, ad: string, atk: number, dur: number, o: { fx?: Fx; ekAtk?: number; ekDur?: number; resim?: string; kaynak?: string; uzak?: boolean } = {}): KartDef {
  return { id, ad, tip: "silah", agirlik: silahAgirlik(atk, dur) + (o.uzak ? 1 : 0), atk: atk + (o.ekAtk ?? 0), dur: dur + (o.ekDur ?? 0), fx: o.fx ?? "kilic", resim: o.resim, kaynak: o.kaynak, ozellik: o.uzak ? ["uzak"] : undefined };
}

/* ---------- oyuncunun destesi ---------- */
const TUR_FX: Record<string, Fx> = { ates: "ates", buz: "buz", simsek: "simsek", camur: "kok", sarmasik: "kok", karga: "pence", kilic: "kilic", su: "su", ruzgar: "ruzgar", kaya: "kaya", perde: "ruzgar" };
const USTALIK_FX: Record<string, Fx> = { ates: "ates", su_buyu: "su", toprak_buyu: "kaya", hava_buyu: "ruzgar", simsek_buyu: "simsek", ayaz_buyu: "buz" };
const yuv = Math.round;
/** Ustalığın (0–100) temel güce eki: 100'de temelin üçte ikisi kadar. */
export const ustalikEki = (temel: number, m: number) => Math.round(temel * Math.max(0, m) / 150);

/** Bir büyünün kartı (yoksa undefined). */
export function buyuKarti(cfg: Config, s: GameState, id: string): KartDef | undefined {
  const sp = cfg.spell.get(id); if (!sp) return undefined;
  const m = sp.mastery ? level(s, sp.mastery) : 0;
  const tur = scavSpellInfo(cfg, id)?.kind;
  const fx: Fx = (tur && TUR_FX[tur]) || USTALIK_FX[sp.mastery ?? ""] || "ruzgar";
  const dmg = sp.damage ?? 0, alan = sp.area ?? 0;
  const k = { fx, kaynak: "buyu" };
  if (id === "karga_surusu") return cagir(id, sp.name, dost("karga", _t("Karga"), 1, 1, { oz: ["uzak"], fx: "pence", ekAtk: m >= 40 ? 1 : 0 }), 2, k);
  if (id === "yavrular") return cagir(id, sp.name, dost("irbis_yavrusu", _t("İrbis yavrusu"), 2, 2, { oz: ["atak"], fx: "pence", resim: "dusman_irbis", ekAtk: ustalikEki(2, m), ekCan: ustalikEki(2, m) }), 2, k);
  if (id === "obsidyen_hancer") return silah(id, sp.name, 3, 2, { fx: "kilic", ekAtk: ustalikEki(3, m), kaynak: "buyu" });
  if (id === "buz_duvari" || id.endsWith("_duvar")) return cagir(id, sp.name, dost(id + "_d", sp.name, 0, 3, { oz: ["koruyucu"], fx, ekCan: yuv(dmg / 4) + ustalikEki(3, m) }), 1, k);
  if (tur === "perde" || id === "sis_ortusu" || id === "buhar_perdesi" || id.endsWith("_perde")) { const n = yuv(3 + alan / 5); return buyu(id, sp.name, "zirh", n, { ...k, ek: ustalikEki(n, m) }); }
  if (alan >= 5) { const n = Math.max(1, yuv(1 + dmg / 20)); return buyu(id, sp.name, "alan", n, { ...k, ek: ustalikEki(n, m) }); }
  if (tur === "simsek") { const n = yuv(1 + dmg / 11); return buyu(id, sp.name, "zincir", n, { ...k, ek: ustalikEki(n, m) }); }
  if (tur === "buz" || tur === "camur" || tur === "sarmasik") { const n = yuv(dmg / 10); return buyu(id, sp.name, "dondur", n, { ...k, ek: ustalikEki(Math.max(1, n), m) }); }
  { const n = yuv(1 + dmg / 9); return buyu(id, sp.name, "hasar", n, { ...k, ek: ustalikEki(n, m) }); }
}

/** Kayıttaki silahın kartı: vuruş silah hasarından, kılıç ustalığı saldırıyı, 40 üstü dayanıklılığı artırır. */
export function silahKarti(cfg: Config, s: GameState, id: string): KartDef | undefined {
  const i = itemInfo(cfg, id); if (!i.damage) return undefined;
  const kl = level(s, "kilic");
  const atk = sinir(yuv(i.damage / 3), 1, 5);
  return silah(id, i.name, atk, 2, { fx: "kilic", ekAtk: ustalikEki(atk, kl), ekDur: kl >= 60 ? 1 : 0, resim: "esya_" + id, kaynak: "silah" });
}

/** Evcil: köpek ısırır ve hemen saldırır, kedi kart çektirir, şahin uzaktan pençeler. Bağ gücü artırır. */
export function evcilKarti(p: { id: string; name: string; bond: number }): KartDef {
  const b = p.bond ?? 0, r = "dusman_" + p.id;
  if (p.id === "kedi") return dost("evcil_kedi", p.name, 1, 2, { oz: ["kart"], fx: "pence", resim: r, ekAtk: ustalikEki(1, b), ekCan: ustalikEki(2, b), kaynak: "evcil" });
  if (p.id === "sahin") return dost("evcil_sahin", p.name, 2, 1, { oz: ["uzak"], fx: "pence", resim: r, ekAtk: ustalikEki(2, b), ekCan: ustalikEki(1, b), kaynak: "evcil" });
  return dost("evcil_kopek", p.name, 2, 2, { oz: ["atak"], fx: "isirik", resim: r, ekAtk: ustalikEki(2, b), ekCan: ustalikEki(2, b), kaynak: "evcil" });
}

/** Adam: rolü özelliğini, gücü temelini, seviyesi ekini belirler. */
export function adamKarti(id: string, lv: number): KartDef | undefined {
  const h = heroDef(id); if (!h) return undefined;
  const p = h.power, r = "dusman_h_" + h.role, ek = { ekAtk: Math.floor(lv / 3), ekCan: Math.floor(lv / 2), resim: r, kaynak: "adam" };
  switch (h.role) {
    case "savasci": return dost("adam_" + id, h.name, yuv(1 + p / 3), yuv(2 + p / 2), { oz: ["koruyucu"], fx: "kilic", ...ek });
    case "okcu": return dost("adam_" + id, h.name, yuv(1 + p / 3), yuv(1 + p / 4), { oz: ["uzak"], fx: "ok", ...ek });
    case "sifaci": return dost("adam_" + id, h.name, 1, yuv(1 + p / 2), { oz: ["sifaci"], fx: "yumruk", ozDeger: yuv(1 + p / 3) + Math.floor(lv / 3), ...ek, ekAtk: 0 });
    case "isci": return dost("adam_" + id, h.name, 1, yuv(2 + p / 2), { oz: ["koruyucu"], fx: "yumruk", ...ek });
    case "izci": return dost("adam_" + id, h.name, yuv(1 + p / 2), yuv(1 + p / 3), { oz: ["atak"], fx: "kilic", ...ek });
    case "usta": return dost("adam_" + id, h.name, 1, yuv(1 + p / 2), { oz: ["zirhla"], fx: "yumruk", ozDeger: yuv(2 + p / 2) + Math.floor(lv / 2), ...ek, ekAtk: 0 });
  }
}

/** Herkesin elinde olan temel kartlar: deste 20'ye bunlarla tamamlanır (sıra önemli: az kart varsa ağırlıklar yine dağılsın). */
export function temelKartlar(): KartDef[] {
  const tas = buyu("tas_at", _t("Taş at"), "hasar", 2, { fx: "kaya", kaynak: "temel" });
  const koylu = dost("koylu", _t("Köylü"), 1, 2, { fx: "yumruk", resim: "dusman_koylu", kaynak: "temel" });
  const kalkan = buyu("odun_kalkan", _t("Odun kalkan"), "zirh", 3, { fx: "zirh", kaynak: "temel" });
  const coban = dost("coban", _t("Çoban"), 2, 3, { fx: "yumruk", resim: "dusman_koylu", kaynak: "temel" });
  const bekci = dost("koy_bekcisi", _t("Köy bekçisi"), 2, 3, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_h_savasci", kaynak: "temel" });
  const demirci = dost("demirci", _t("Demirci"), 3, 4, { fx: "yumruk", resim: "dusman_h_usta", kaynak: "temel" });
  const kazan = buyu("kazan", _t("Kaynar kazan"), "alan", 1, { fx: "ates", kaynak: "temel" });
  const aga = dost("koy_agasi", _t("Köy ağası"), 4, 5, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_h_savasci", kaynak: "temel" });
  const avci = dost("yasli_avci", _t("Yaşlı avcı"), 3, 2, { oz: ["uzak"], fx: "ok", resim: "dusman_h_okcu", kaynak: "temel" });
  const sapanci = dost("sapanci", _t("Sapancı çocuk"), 1, 1, { oz: ["uzak"], fx: "kaya", resim: "dusman_koylu", kaynak: "temel" });
  const erzak = buyu("erzak", _t("Erzak torbası"), "cek", 2, { fx: "sifa", resim: "esya_bez_torba", kaynak: "temel" });
  return [bekci, coban, tas, demirci, sapanci, kazan, aga, avci, erzak, bekci, tas, demirci, koylu, aga, kalkan, kazan, erzak, avci, coban, kalkan];
}

const SIFA_ESYA: Record<string, number> = { ekmek: 3, peynir: 3, sargi_bezi: 5, yara_merhemi: 8 };

/** Oyuncunun destesi: kayıtta ne varsa (öncelik sırasıyla), kalan yer temel kartlarla dolar. */
export function oyuncuDestesi(cfg: Config, s: GameState): KartDef[] {
  const d: KartDef[] = [];
  const pets = [s.pet, ...(s.homePets ?? [])].filter((p): p is NonNullable<typeof p> => !!p);
  for (const p of pets.slice(0, 2)) d.push(evcilKarti(p));
  for (const h of (est(s).heroes ?? []).slice(0, 5)) { const k = adamKarti(h.id, h.lv); if (k) d.push(k); }
  if (s.equipped.weapon) { const k = silahKarti(cfg, s, s.equipped.weapon); if (k) d.push(k); }
  if (s.equipped.offhand && s.equipped.offhand !== s.equipped.weapon) { const k = silahKarti(cfg, s, s.equipped.offhand); if (k) d.push(k); }
  if (s.equipped.bow && (s.inventory.ok ?? 0) > 0) {
    const yay = itemInfo(cfg, s.equipped.bow);
    const n = yuv(1 + (yay.damage ?? 5) / 5);
    const ok = buyu("ok_atisi", _t("Ok atışı"), "hasar", n, { fx: "ok", ek: ustalikEki(n, level(s, "okculuk")), resim: "esya_" + s.equipped.bow, kaynak: "silah" });
    // yay kahramanın elinde silah olur: uzaktan vurur, karşılık yemez
    d.push(silah("yay_" + s.equipped.bow, yay.name, Math.max(1, n - 1), 2, { fx: "ok", uzak: true, ekAtk: ustalikEki(Math.max(1, n - 1), level(s, "okculuk")), ekDur: (s.inventory.ok ?? 0) >= 10 ? 1 : 0, resim: "esya_" + s.equipped.bow, kaynak: "silah" }));
    d.push(ok);
  }
  const buyuler = spellOptions(cfg, s).map(o => o.spell)
    .sort((a, b) => ((b.damage ?? 0) + (b.area ?? 0) * 2 + (b.mastery ? level(s, b.mastery) : 0)) - ((a.damage ?? 0) + (a.area ?? 0) * 2 + (a.mastery ? level(s, a.mastery) : 0)));
  let sayi = 0;
  for (const sp of buyuler) { if (sayi >= 6) break; const k = buyuKarti(cfg, s, sp.id); if (!k) continue; sayi++; d.push(k); if (k.agirlik <= 5) d.push(k); }
  const zirh = (["head", "armor", "legs", "hands"] as const).reduce((n, y) => { const id = s.equipped[y]; return n + (id ? itemInfo(cfg, id).armor ?? 0 : 0); }, 0);
  if (zirh >= 2) d.push(buyu("kusam", _t("Kuşam"), "zirh", zirh + 1, { fx: "zirh", ek: ustalikEki(zirh + 1, level(s, "kardiyo")), kaynak: "esya" }));
  let sifa = 0;
  for (const [id, n] of Object.entries(SIFA_ESYA).sort((a, b) => b[1] - a[1])) {
    for (let i = 0; i < Math.min(2, s.inventory[id] ?? 0) && sifa < 2; i++, sifa++) d.push(buyu("sifa_" + id, itemInfo(cfg, id).name, "sifa", n, { fx: "sifa", resim: "esya_" + id, kaynak: "esya" }));
  }
  const kes = d.slice(0, DESTE); const temel = temelKartlar();
  for (let i = 0; kes.length < DESTE; i++) kes.push(temel[i]);
  return kes;
}

/** Kahraman gücü ana oyundaki kuşamdan: yay varsa ok atışı, iyi bir yakın silah (vuruş 6+) varsa siper, yoksa soluklan (kart çek).
 *  Okçuluk 70'te ok, kılıç 40'ta siper bir artar. */
export function oyuncuGucu(cfg: Config, s: GameState): Guc {
  if (s.equipped.bow) return { tur: "ok", n: 1 + (level(s, "okculuk") >= 70 ? 1 : 0), ad: _t("Ok at") };
  const w = s.equipped.weapon ? itemInfo(cfg, s.equipped.weapon).damage ?? 0 : 0;
  if (w >= 6) return { tur: "siper", n: 3 + (level(s, "kilic") >= 40 ? 1 : 0), ad: _t("Siper al") };
  return { tur: "soluk", n: 1, ad: _t("Soluklan") };
}

/* ---------- rakipler ---------- */
export interface Rakip { id: string; ad: string; resim: string; can: number; aciklama: string; deste: () => KartDef[] }
const kat = (...x: [KartDef, number][]) => x.flatMap(([k, n]) => Array(n).fill(k) as KartDef[]);

export const RAKIPLER: Rakip[] = [
  { id: "tilki", ad: _t("Kümes tilkileri"), resim: "dusman_kurt", can: 14, aciklama: _t("Küçük ve korkak; yeni başlayan için."),
    deste: () => kat(
      [dost("tilki_yavrusu", _t("Tilki yavrusu"), 1, 1, { fx: "isirik", resim: "dusman_kurt" }), 8],
      [dost("tilki", _t("Tilki"), 1, 2, { fx: "isirik", resim: "dusman_kurt" }), 8],
      [dost("kurnaz_tilki", _t("Kurnaz tilki"), 2, 2, { fx: "isirik", resim: "dusman_kurt" }), 4]) },
  { id: "kopek", ad: _t("Başıboş köpekler"), resim: "dusman_kopek", can: 18, aciklama: _t("Havlar, ısırır; ama dağılırlar."),
    deste: () => kat(
      [dost("enik", _t("Enik"), 1, 1, { fx: "isirik", resim: "dusman_kopek" }), 4],
      [dost("sokak_kopegi", _t("Sokak köpeği"), 1, 2, { fx: "isirik", resim: "dusman_kopek" }), 6],
      [dost("kopek_sefi", _t("Sürü başı köpek"), 2, 3, { fx: "isirik", resim: "dusman_kopek" }), 4],
      [dost("kuduz", _t("Kuduz köpek"), 2, 1, { oz: ["atak"], fx: "isirik", resim: "dusman_kopek" }), 3],
      [buyu("havlama", _t("Havlama"), "guclen", 1, { fx: "isirik" }), 3]) },
  { id: "kurt", ad: _t("Akyele'nin sürüsü"), resim: "dusman_akyele", can: 24, aciklama: _t("Kurtlar çabuk gelir, az dayanır."),
    deste: () => kat(
      [dost("kurt_yavrusu", _t("Kurt yavrusu"), 1, 1, { fx: "isirik", resim: "dusman_kurt" }), 4],
      [dost("kurt", _t("Kurt"), 2, 2, { fx: "isirik", resim: "dusman_kurt" }), 5],
      [dost("boz_kurt", _t("Boz kurt"), 2, 2, { oz: ["atak"], fx: "isirik", resim: "dusman_kurt" }), 3],
      [dost("yasli_kurt", _t("Yaşlı kurt"), 3, 3, { oz: ["koruyucu"], fx: "isirik", resim: "dusman_kurt" }), 2],
      [buyu("uluma", _t("Uluma"), "guclen", 1, { fx: "isirik" }), 2],
      [cagir("suru", _t("Sürü"), dost("kurt", _t("Kurt"), 1, 1, { fx: "isirik", resim: "dusman_kurt" }), 2), 2],
      [dost("akyele", _t("Akyele"), 4, 4, { oz: ["atak"], fx: "isirik", resim: "dusman_akyele" }), 2]) },
  { id: "haydut", ad: _t("Haydut çetesi"), resim: "dusman_haydut", can: 25, aciklama: _t("Kalkanlılar önde, okçular arkada."),
    deste: () => kat(
      [dost("haydut", _t("Haydut"), 2, 2, { fx: "kilic", resim: "dusman_haydut" }), 4],
      [dost("kalkanli", _t("Kalkanlı haydut"), 2, 4, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_haydut" }), 3],
      [dost("haydut_okcu", _t("Haydut okçusu"), 2, 1, { oz: ["uzak"], fx: "ok", resim: "dusman_avci" }), 3],
      [buyu("bicak_at", _t("Bıçak fırlat"), "hasar", 2, { fx: "kilic" }), 3],
      [silah("pala", _t("Pala"), 3, 2, { fx: "kilic" }), 2],
      [buyu("yagma", _t("Yağma"), "zirh", 4, { fx: "zirh" }), 2],
      [dost("cete_basi", _t("Çete başı"), 4, 5, { fx: "kilic", resim: "dusman_haydut" }), 3]) },
  { id: "avci", ad: _t("Avcılar"), resim: "dusman_avcibasi", can: 27, aciklama: _t("Uzaktan vururlar, tuzak kurarlar."),
    deste: () => kat(
      [dost("avci", _t("Avcı"), 3, 2, { oz: ["uzak"], fx: "ok", resim: "dusman_avci" }), 4],
      [dost("av_kopegi", _t("Av köpeği"), 2, 2, { oz: ["atak"], fx: "isirik", resim: "dusman_kopek" }), 3],
      [buyu("tuzak", _t("Kapan"), "dondur", 1, { fx: "kok" }), 3],
      [buyu("ok_yagmuru", _t("Ok yağmuru"), "alan", 1, { fx: "ok" }), 2],
      [buyu("nisan", _t("Nişan"), "hasar", 4, { fx: "ok" }), 3],
      [dost("izci", _t("İz sürücü"), 2, 4, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_avci" }), 3],
      [dost("avcibasi", _t("Avcıbaşı"), 5, 5, { oz: ["uzak"], fx: "ok", resim: "dusman_avcibasi" }), 2]) },
  { id: "muhafiz", ad: _t("Kale muhafızları"), resim: "dusman_muhafiz", can: 32, aciklama: _t("Ağır zırh, sık saf; sabırla kırılır."),
    deste: () => kat(
      [dost("muhafiz", _t("Muhafız"), 3, 5, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_muhafiz" }), 4],
      [dost("mizrakli", _t("Mızraklı"), 4, 3, { fx: "kilic", resim: "dusman_muhafiz" }), 4],
      [buyu("kalkan_duvari", _t("Kalkan duvarı"), "zirh", 5, { fx: "zirh" }), 2],
      [buyu("borazan", _t("Borazan"), "guclen", 1, { fx: "yumruk" }), 2],
      [buyu("mancinik", _t("Mancınık"), "hasar", 5, { fx: "kaya" }), 2],
      [dost("yay_kulesi", _t("Kule okçusu"), 3, 3, { oz: ["uzak"], fx: "ok", resim: "dusman_avci" }), 2],
      [silah("bekcibasi_kilici", _t("Bekçibaşı kılıcı"), 4, 3, { fx: "kilic" }), 1],
      [dost("bekcibasi", _t("Bekçibaşı"), 6, 7, { oz: ["koruyucu"], fx: "kilic", resim: "dusman_muhafiz" }), 3]) },
  { id: "dag", ad: _t("Dağın sahipleri"), resim: "dusman_irbis", can: 36, aciklama: _t("Ayaz dondurur, irbis bekletmez."),
    deste: () => kat(
      [dost("kar_kurdu", _t("Kar kurdu"), 3, 3, { oz: ["atak"], fx: "isirik", resim: "dusman_kar_kurdu" }), 4],
      [dost("sungur", _t("Sungur"), 3, 3, { oz: ["uzak"], fx: "pence", resim: "dusman_sungur" }), 3],
      [buyu("ayaz", _t("Ayaz"), "dondur", 2, { fx: "buz" }), 3],
      [buyu("tipi", _t("Tipi"), "alan", 2, { fx: "buz" }), 1],
      [buyu("kis_ninnisi", _t("Kış ninnisi"), "alan", 3, { fx: "buz" }), 1],
      [buyu("cig", _t("Çığ"), "hasar", 6, { fx: "buz" }), 2],
      [dost("kayhan", _t("Kayhan"), 4, 6, { oz: ["koruyucu"], fx: "pence", resim: "dusman_kayhan" }), 3],
      [dost("irbis", _t("İrbis"), 6, 5, { oz: ["atak"], fx: "pence", resim: "dusman_irbis" }), 3]) },
];
export const rakip = (id: string) => RAKIPLER.find(r => r.id === id) ?? RAKIPLER[0];

/* ---------- kayıt ---------- */
export interface KartKayit { galip: Record<string, number>; oyun: number }
export const kartKayit = (s: GameState): KartKayit => (s.kart ??= { galip: {}, oyun: 0 });
/** Rakip açık mı: ilki hep, sonrakiler bir öncekini yenince. */
export function rakipAcik(s: GameState, id: string): boolean {
  const i = RAKIPLER.findIndex(r => r.id === id); if (i <= 0) return true;
  return (kartKayit(s).galip[RAKIPLER[i - 1].id] ?? 0) > 0;
}
/** Galibiyetin ana oyundaki küçük ödülü: rakip sırası kadar bakır (ilk rakip 1). */
export const kartOdulu = (rakipId: string) => Math.max(1, RAKIPLER.findIndex(r => r.id === rakipId) + 1);
/** Maçı yaz; galibiyet günlük sınır içindeyse ödül verir ve büyük ödül sayacını yürütür (engine/yan-odul.ts). */
export function kartKaydet(cfg: Config, s: GameState, rakipId: string, kazandi: boolean): { verilen?: Verilen; buyuk: boolean; sayildi: boolean } {
  const k = kartKayit(s); k.oyun++; if (!kazandi) return { buyuk: false, sayildi: false };
  const ilk = !(k.galip[rakipId] ?? 0);
  k.galip[rakipId] = (k.galip[rakipId] ?? 0) + 1;
  if (ilk) buyukHakVer(s);   // her rakibi ilk yenişte büyük ödül hakkı (günlük sınırdan bağımsız)
  yanBasari(s, "kart", RAKIPLER.findIndex(r => r.id === rakipId) + 1);   // üstlenilen ilan
  const b = basariSay(s, "kart"); if (!b.sayildi) return { buyuk: ilk, sayildi: false };
  return { verilen: odulVer(cfg, s, { bakir: kartOdulu(rakipId) }), buyuk: b.buyuk || ilk, sayildi: true };
}
