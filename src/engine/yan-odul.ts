// Yan oyun ödülleri: başlık ekranındaki yan oyunlar (Sonsuz gece, Kart düellosu, Kervan kaçışı, Derin harabe)
// ana oyuna az bir şey getirir. Küçük ödül bakır ve sarf eşyası; çantaya sığmayan emanet sandığında bekler
// (ana oyunda çanta ekranından alınır). Her oyunun kendi eşiğinde büyük ödül hakkı doğar: oyuncu üç seçenekten
// birini alır (elindekinden iyi bir silah, yay ya da büyülerinden birinin bir üst seviyesi; Sv4 gizli yetenek).
// Ayrıntı: docs/yan-odul.md
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { addItem, itemInfo } from "./inventory";
import { spellOptions } from "./magic";
import { buyuPuan, svBuyu, svMax, ESIK, yetenekler } from "./buyugelisim";

export type YanOyun = "gece" | "kart" | "kervan" | "derin";
export interface YanKayit { gun: number; bugun: number; sayi: number }
/** Günde en çok kaç başarı sayılır (ödül ve büyük ödül sayacı için); fazlası oynanır ama ödül getirmez. */
export const GUNLUK: Record<YanOyun, number> = { gece: 1, kart: 5, kervan: 3, derin: 2 };
/** Kart ve kervan: her BUYUK_HER sayılan başarıda bir büyük ödül. Gece ve derin harabe kendi eşiğiyle (5., 10., 15. …). */
export const BUYUK_HER = 5;

export interface Odul { bakir: number; esya?: Record<string, number> }
export interface Verilen { bakir: number; esya: Record<string, number>; emanete: Record<string, number> }

/** Küçük ödülü ver: bakır keseye, eşya çantaya; sığmayan emanet sandığına. */
export function odulVer(cfg: Config, s: GameState, o: Odul): Verilen {
  const v: Verilen = { bakir: o.bakir, esya: { ...(o.esya ?? {}) }, emanete: {} };
  s.money += o.bakir;
  for (const [id, n] of Object.entries(v.esya)) { const b = addItem(cfg, s, id, n); if (b) { v.emanete[id] = b; emanetKoy(s, id, b); } }
  return v;
}
export const emanet = (s: GameState): Record<string, number> => (s.emanet ??= {});
export function emanetKoy(s: GameState, id: string, n: number) { const e = emanet(s); e[id] = (e[id] ?? 0) + n; }
/** Emanetten çantaya al: sığdığı kadar; kalan sandıkta kalır. Kaç tane alındığını döner. */
export function emanetAl(cfg: Config, s: GameState, id: string): number {
  const e = emanet(s); const n = e[id] ?? 0; if (!n) return 0;
  const kalan = addItem(cfg, s, id, n); const alinan = n - kalan;
  if (kalan) e[id] = kalan; else delete e[id];
  return alinan;
}
export const emanetVar = (s: GameState) => Object.keys(s.emanet ?? {}).length > 0 || (s.buyukBekleyen ?? 0) > 0;

/** Bir başarıyı say (günlük sınır içinde). Kart ve kervanda her BUYUK_HER sayımda büyük ödül hakkı doğar. */
export function basariSay(s: GameState, oyun: YanOyun, buyukSayacli = true): { sayildi: boolean; buyuk: boolean; kalan: number } {
  const r = ((s.yanOdul ??= {})[oyun] ??= { gun: s.day, bugun: 0, sayi: 0 });
  if (r.gun !== s.day) { r.gun = s.day; r.bugun = 0; }
  if (r.bugun >= GUNLUK[oyun]) return { sayildi: false, buyuk: false, kalan: 0 };
  r.bugun++; r.sayi++;
  const buyuk = buyukSayacli && r.sayi % BUYUK_HER === 0; if (buyuk) buyukHakVer(s);
  return { sayildi: true, buyuk, kalan: GUNLUK[oyun] - r.bugun };
}
export const yanKayit = (s: GameState, oyun: YanOyun): YanKayit => s.yanOdul?.[oyun] ?? { gun: s.day, bugun: 0, sayi: 0 };
/** Büyük ödüle kaç başarı kaldı (kart ve kervan). */
export const buyugeKalan = (s: GameState, oyun: YanOyun) => BUYUK_HER - (yanKayit(s, oyun).sayi % BUYUK_HER);
export function buyukHakVer(s: GameState) { s.buyukBekleyen = (s.buyukBekleyen ?? 0) + 1; }

/* ---------- büyük ödül ---------- */
/** Ödül olabilecek yakın dövüş silahları, zayıftan güçlüye (hikâye silahları dışarıda). */
export const ODUL_SILAH = ["hancer", "el_yapimi_bicak", "mizrak", "odun_baltasi", "bekcibasi_kilici"];
export const ODUL_YAY = "av_yayi", ODUL_OK = 15, ODUL_BAKIR = 25;
export interface BuyukSecenek { id: string; tur: "silah" | "yay" | "ok" | "buyu" | "bakir"; ad: string; not: string; esya?: string; buyu?: string; sv?: number }

const sahip = (s: GameState, id: string) => (s.inventory[id] ?? 0) > 0 || Object.values(s.equipped).includes(id) || (s.emanet?.[id] ?? 0) > 0;
/** Oyuncunun eldeki en iyi yakın dövüş silahının vuruşu (kuşanılmış ya da çantada). */
function enIyiVurus(cfg: Config, s: GameState): number {
  const ids = [s.equipped.weapon, s.equipped.offhand, ...Object.keys(s.inventory)].filter((x): x is string => !!x);
  return Math.max(0, ...ids.map(id => { const i = itemInfo(cfg, id); return i.kind === "Silah" && id !== ODUL_YAY && id !== "komurlesmis_yay" ? i.damage ?? 0 : 0; }));
}
/** Büyük ödül seçenekleri (oyuncunun durumuna göre; en çok üç). */
export function buyukSecenekler(cfg: Config, s: GameState): BuyukSecenek[] {
  const out: BuyukSecenek[] = [];
  const v = enIyiVurus(cfg, s);
  const silah = ODUL_SILAH.map(id => ({ id, i: itemInfo(cfg, id) })).sort((a, b) => (a.i.damage ?? 0) - (b.i.damage ?? 0)).find(x => (x.i.damage ?? 0) > v && !sahip(s, x.id));
  if (silah) out.push({ id: "silah:" + silah.id, tur: "silah", ad: silah.i.name, not: _t`vuruş ${silah.i.damage} (şimdiki en iyin ${v})`, esya: silah.id });
  if (!s.equipped.bow && !sahip(s, ODUL_YAY)) out.push({ id: "yay", tur: "yay", ad: itemInfo(cfg, ODUL_YAY).name, not: _t`${ODUL_OK} okla`, esya: ODUL_YAY });
  else out.push({ id: "ok", tur: "ok", ad: _t`${ODUL_OK} ok`, not: _t("Sadağa"), esya: "ok" });
  // büyü: bir üst seviyeye en yakın olan (Sv4 gizli yetenek)
  const sv0 = (id: string) => svBuyu(id, buyuPuan(s, id));
  const buyuler = spellOptions(cfg, s).map(o => o.spell).filter(sp => sv0(sp.id) < svMax(sp.id))
    .sort((a, b) => (buyuPuan(s, b.id) - ESIK[sv0(b.id) - 1]) - (buyuPuan(s, a.id) - ESIK[sv0(a.id) - 1]) || sv0(b.id) - sv0(a.id));
  const b = buyuler[0];
  if (b) { const sv = sv0(b.id) + 1; const y = yetenekler(b.id)[sv - 2];
    out.push({ id: "buyu:" + b.id, tur: "buyu", ad: _t`${b.name}: Sv${sv}`, not: sv === 4 ? _t`gizli dördüncü seviye: ${y?.ad ?? ""}` : sv === 5 ? _t`beşinci seviye: ${y?.ad ?? ""}` : _t`yeni yetenek: ${y?.ad ?? ""}`, buyu: b.id, sv }); }
  if (out.length < 3) out.push({ id: "bakir", tur: "bakir", ad: _t`${ODUL_BAKIR} bakır ve yara merhemi`, not: _t("Kesene") });
  return out.slice(0, 3);
}
/** Büyük ödülü al (bekleyen hak varsa ve seçenek geçerliyse). */
/** Seçilen büyük ödülü verir; emanete: çantaya sığmayıp emanet sandığına giden (yoksa boş). */
export function buyukAl(cfg: Config, s: GameState, id: string): (BuyukSecenek & { emanete: Record<string, number> }) | undefined {
  if (!(s.buyukBekleyen ?? 0)) return undefined;
  const sec = buyukSecenekler(cfg, s).find(x => x.id === id); if (!sec) return undefined;
  s.buyukBekleyen! -= 1; let v: Verilen | undefined;
  if (sec.tur === "silah") v = odulVer(cfg, s, { bakir: 0, esya: { [sec.esya!]: 1 } });
  else if (sec.tur === "yay") v = odulVer(cfg, s, { bakir: 0, esya: { [ODUL_YAY]: 1, ok: ODUL_OK } });
  else if (sec.tur === "ok") v = odulVer(cfg, s, { bakir: 0, esya: { ok: ODUL_OK } });
  else if (sec.tur === "bakir") v = odulVer(cfg, s, { bakir: ODUL_BAKIR, esya: { yara_merhemi: 1 } });
  else if (sec.buyu) { (s.buyuPuan ??= {})[sec.buyu] = ESIK[sec.sv! - 1]; (s.buyuKart ??= []).push(`${sec.buyu}:${sec.sv}`); }
  return { ...sec, emanete: v?.emanete ?? {} };
}
/** Eşik ödülü (gece ve derin harabe): ulaşılan değer her BUYUK_HER katında bir kez. Yeni hak sayısını döner. */
export function esikOdulu(s: GameState, verilen: number, ulasilan: number): { hak: number; yeni: number } {
  const yeni = Math.max(verilen, Math.floor(ulasilan / BUYUK_HER) * BUYUK_HER);
  const hak = (yeni - verilen) / BUYUK_HER; for (let i = 0; i < hak; i++) buyukHakVer(s);
  return { hak, yeni };
}
