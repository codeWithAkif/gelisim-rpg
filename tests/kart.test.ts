// Kart düellosu: kural (nefes, koruyucu, uzak, atak, donma, yorgunluk, kahraman gücü, kart çekme), kayıttan deste, ağırlık-güç, rakip sırası.
import { itemInfo } from "../src/engine/inventory";
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { est } from "../src/engine/estate";
import { macBaslat, kartOyna, saldir, turBitir, saldiriHedefleri, saldirabilir, yzTur, cek, gucKullan, gucKullanabilir, gucHedefleri, EL_MAX, NEFES_MAX, GUC_BEDEL, type Mac, type KartDef } from "../src/engine/kart";
import { dost, buyu, silah, oyuncuDestesi, oyuncuGucu, temelKartlar, buyuKarti, silahKarti, evcilKarti, adamKarti, RAKIPLER, rakipAcik, kartKaydet, kartKayit, DESTE, ustalikEki, odulSeviyesi, rakipMasasi, kartOdulleri, kartOdulAl, alinanOduller, alinanYuvalar, bekleyenOdul, AVANTAJ_CAN, KART_ODULLERI } from "../src/engine/kart-deste";
import { oyna, ornekler } from "../tools/kart-denge";

const bos = (n = 20): KartDef[] => Array(n).fill(dost("k", "K", 1, 1));
/** Sabit masa: iki taraf boş desteyle, elleri elle kurulur. */
function mac(): Mac { const m = macBaslat({ ad: "A", deste: bos() }, { ad: "B", deste: bos() }, 1); m.taraf[0].el = []; m.taraf[1].el = []; return m; }
const ele = (m: Mac, t: 0 | 1, d: KartDef) => { const uid = m.uid++; m.taraf[t].el.push({ uid, def: d }); return uid; };
const masaya = (m: Mac, t: 0 | 1, d: KartDef) => { const s = m.sira; m.sira = t; m.taraf[t].nefes = 10; const u = ele(m, t, d); kartOyna(m, u); m.sira = s; const b = m.taraf[t].masa.at(-1)!; b.uyku = false; return b; };

test("nefes her tur bir artar (en çok 10); ağırlığı yetmeyen kart oynanmaz", () => {
  const m = mac(); expect(m.taraf[0].nefesMax).toBe(1);
  const u = ele(m, 0, dost("x", "X", 3, 3)); expect(dost("x", "X", 3, 3).agirlik).toBe(3);
  expect(kartOyna(m, u)).toBe(false);
  for (let i = 0; i < 30; i++) turBitir(m);
  expect(m.taraf[0].nefesMax).toBe(NEFES_MAX); expect(kartOyna(m, u)).toBe(true);
});

test("ikinci oynayan bir kart fazla alır; el doluysa çekilen kart yanar; deste bitince yorgunluk artarak vurur", () => {
  const m = macBaslat({ ad: "A", deste: bos() }, { ad: "B", deste: bos() }, 3);
  expect(m.taraf[0].el.length).toBe(4); expect(m.taraf[1].el.length).toBe(4);   // 3+1 (sırası gelince çekti) ve 3+1 (fazla)
  const x = m.taraf[0]; while (x.el.length < EL_MAX) ele(m, 0, dost("k", "K", 1, 1));
  const d = x.deste.length; cek(m, 0); expect(x.el.length).toBe(EL_MAX); expect(x.deste.length).toBe(d - 1);
  x.deste = []; const can = x.can; cek(m, 0); cek(m, 0); expect(x.can).toBe(can - 1 - 2);
});

test("koruyucu varken yalnız ona saldırılır; uzak saldıran karşılık yemez; kahraman silahla vurur", () => {
  const m = mac();
  const a = masaya(m, 0, dost("a", "A", 3, 3)), ok = masaya(m, 0, dost("o", "O", 2, 2, { oz: ["uzak"] }));
  const kor = masaya(m, 1, dost("k", "K", 1, 5, { oz: ["koruyucu"] })); masaya(m, 1, dost("b", "B", 4, 4));
  expect(saldiriHedefleri(m)).toEqual([{ t: 1, uid: kor.uid }]);
  expect(saldir(m, { t: 0, uid: a.uid }, { t: 1 })).toBe(false);
  expect(saldir(m, { t: 0, uid: a.uid }, { t: 1, uid: kor.uid })).toBe(true);
  expect(kor.can).toBe(2); expect(a.can).toBe(2);
  expect(saldir(m, { t: 0, uid: ok.uid }, { t: 1, uid: kor.uid })).toBe(true); expect(ok.can).toBe(2);   // uzak: karşılık yok
  expect(m.taraf[1].masa.some(b => b.uid === kor.uid)).toBe(false);
  expect(saldirabilir(m, { t: 0, uid: a.uid })).toBe(false);   // bu tur saldırdı
  m.taraf[0].nefes = 10; kartOyna(m, ele(m, 0, silah("s", "S", 3, 1)));
  expect(saldir(m, { t: 0 }, { t: 1 })).toBe(true); expect(m.taraf[1].can).toBe(27); expect(m.taraf[0].silah).toBeUndefined();   // tek vuruşluk silah kırıldı
});

test("atak inince saldırır, öbürü bir tur bekler; donan saldıramaz; zırh hasarı önce emer", () => {
  const m = mac(); m.taraf[0].nefes = 10;
  kartOyna(m, ele(m, 0, dost("a", "A", 2, 2, { oz: ["atak"] }))); kartOyna(m, ele(m, 0, dost("b", "B", 2, 2)));
  const [a, b] = m.taraf[0].masa;
  expect(saldirabilir(m, { t: 0, uid: a.uid })).toBe(true); expect(saldirabilir(m, { t: 0, uid: b.uid })).toBe(false);
  m.taraf[0].nefes = 10; kartOyna(m, ele(m, 0, buyu("z", "Z", "zirh", 4)));
  turBitir(m);
  m.taraf[1].nefes = 10; const buz = ele(m, 1, buyu("buz", "Buz", "dondur", 1, { fx: "buz" }));
  expect(kartOyna(m, buz, { t: 0, uid: b.uid })).toBe(true); expect(b.can).toBe(1);
  m.taraf[1].nefes = 10; kartOyna(m, ele(m, 1, buyu("t", "T", "hasar", 6)), { t: 0 });
  expect(m.taraf[0].zirh).toBe(0); expect(m.taraf[0].can).toBe(28);
  turBitir(m); expect(saldirabilir(m, { t: 0, uid: b.uid })).toBe(false);   // sahibinin turunda donuk
  turBitir(m); turBitir(m); expect(saldirabilir(m, { t: 0, uid: b.uid })).toBe(true);   // bir tur sonra çözüldü
});

test("alan bütün karşı masayı vurur; zincir iki hedefe daha sıçrar; çağrı masaya iner; şifacı tur sonunda iyileştirir", () => {
  const m = mac();
  for (let i = 0; i < 3; i++) masaya(m, 1, dost("k", "K", 1, 2));
  m.taraf[0].nefes = 10; kartOyna(m, ele(m, 0, buyu("a", "A", "alan", 1)));
  expect(m.taraf[1].masa.every(b => b.can === 1)).toBe(true);
  m.olay = []; m.taraf[0].nefes = 10; kartOyna(m, ele(m, 0, buyu("z", "Z", "zincir", 2)), { t: 1, uid: m.taraf[1].masa[0].uid });
  expect(m.olay.filter(o => o.k === "vur").length).toBe(3);
  m.taraf[0].nefes = 10; kartOyna(m, ele(m, 0, { id: "c", ad: "C", tip: "buyu", etki: "cagir", agirlik: 2, fx: "pence", cagir: dost("kg", "Karga", 1, 1), adet: 2 }));
  expect(m.taraf[0].masa.length).toBe(2);
  masaya(m, 0, dost("s", "S", 1, 3, { oz: ["sifaci"], ozDeger: 3 })); m.taraf[0].can = 20; turBitir(m); expect(m.taraf[0].can).toBe(23);
});

test("kahramanın canı bitince maç biter; yapay zekâ kendi kendine maçı bitirir", () => {
  const m = mac(); m.taraf[1].can = 2; m.taraf[0].nefes = 10;
  kartOyna(m, ele(m, 0, buyu("t", "T", "hasar", 2)), { t: 1 }); expect(m.kazanan).toBe(0);
  const r = oyna(oyuncuDestesi(cfg, newGame(cfg, 1)), RAKIPLER[0], 5); expect(r.tur).toBeGreaterThan(4);
});

test("yeni oyuncunun destesi 20 kart: değneği, ekmeği ve temel kartlar", () => {
  const d = oyuncuDestesi(cfg, newGame(cfg, 1));
  expect(d.length).toBe(DESTE); expect(d.some(k => k.tip === "silah" && k.id === "degnek")).toBe(true);
  expect(d.some(k => k.id === "sifa_ekmek")).toBe(true); expect(d.filter(k => k.kaynak === "temel").length).toBeGreaterThan(10);
  for (const k of d) { expect(k.agirlik).toBeGreaterThanOrEqual(0); expect(k.agirlik).toBeLessThanOrEqual(10); }
});

test("kazanılanlar desteye girer: evcil, adamlar, büyüler, yay; ustalık gücü ağırlığı artırmadan büyütür", () => {
  const [, , [, ileri]] = ornekler(); const d = oyuncuDestesi(cfg, ileri);
  const kaynak = new Set(d.map(k => k.kaynak));
  for (const k of ["evcil", "adam", "buyu", "silah"]) expect(kaynak.has(k)).toBe(true);
  expect(d.find(k => k.id === "evcil_kopek")?.fx).toBe("isirik"); expect(d.find(k => k.id === "ok_atisi")?.fx).toBe("ok");
  const s0 = newGame(cfg, 1); s0.knownElements.push("el_ates"); const s1 = structuredClone(s0); s1.attrs.ates.level = 90;
  const a = buyuKarti(cfg, s0, "ates_topu")!, b = buyuKarti(cfg, s1, "ates_topu")!;
  expect(a.fx).toBe("ates"); expect(b.agirlik).toBe(a.agirlik); expect(b.deger!).toBeGreaterThan(a.deger!);
  s1.attrs.kilic.level = 90; expect(silahKarti(cfg, s1, "odun_baltasi")!.atk!).toBeGreaterThan(silahKarti(cfg, s0, "odun_baltasi")!.atk!);
  expect(evcilKarti({ id: "kopek", name: "K", bond: 100 }).atk!).toBeGreaterThan(evcilKarti({ id: "kopek", name: "K", bond: 0 }).atk!);
  expect(adamKarti("bora", 4)!.ozellik).toContain("koruyucu"); expect(adamKarti("ozan", 0)!.ozellik).toContain("uzak");
  expect(ustalikEki(3, 0)).toBe(0); expect(ustalikEki(3, 100)).toBe(2);
});

test("bütün büyülerin kartı var ve ağırlığı 1–10", () => {
  const s = newGame(cfg, 1);
  for (const sp of cfg.data.spells) { const k = buyuKarti(cfg, s, sp.id)!; expect(k, sp.id).toBeTruthy(); expect(k.agirlik).toBeGreaterThanOrEqual(1); expect(k.agirlik).toBeLessThanOrEqual(10); }
  expect(buyuKarti(cfg, s, "buz_duvari")!.cagir?.ozellik).toContain("koruyucu");
  expect(buyuKarti(cfg, s, "karga_surusu")!.adet).toBe(2);
  expect(buyuKarti(cfg, s, "simsek_zinciri")!.etki).toBe("zincir");
});

test("rakipler sırayla açılır; kayıt yalnız galibiyet ve oyun sayısı", () => {
  const s = newGame(cfg, 1);
  expect(rakipAcik(s, RAKIPLER[0].id)).toBe(true); expect(rakipAcik(s, RAKIPLER[1].id)).toBe(false);
  kartKaydet(cfg, s, RAKIPLER[0].id, false); expect(rakipAcik(s, RAKIPLER[1].id)).toBe(false);
  kartKaydet(cfg, s, RAKIPLER[0].id, true); expect(rakipAcik(s, RAKIPLER[1].id)).toBe(true);
  expect(kartKayit(s)).toEqual({ galip: { [RAKIPLER[0].id]: 1 }, oyun: 2 });
  for (const r of RAKIPLER) expect(r.deste().length).toBe(DESTE);
});

test("denge: yeni oyuncu ilk rakibi çoğunlukla yener, sonuncuyu yenemez; ileri oyuncu sonuncuyu yarı yarıya", () => {
  const [[, yeni], , [, ileri]] = ornekler(); const N = 60;
  const oran = (s: typeof yeni, r: number) => { const d = oyuncuDestesi(cfg, s), g = oyuncuGucu(cfg, s); let w = 0; for (let i = 0; i < N; i++) if (oyna(d, RAKIPLER[r], 500 + i, g).kazandi) w++; return w / N; };
  expect(oran(yeni, 0)).toBeGreaterThan(0.9); expect(oran(yeni, 1)).toBeGreaterThan(0.8); expect(oran(yeni, RAKIPLER.length - 1)).toBeLessThan(0.1);
  expect(oran(yeni, RAKIPLER.findIndex(r => r.id === "haydut"))).toBeGreaterThan(0.55);   // haydutlar yeni oyuncuya geçilebilir
  const son = oran(ileri, RAKIPLER.findIndex(r => r.id === "dag")); expect(son).toBeGreaterThan(0.3); expect(son).toBeLessThan(0.85);
});

test("kahraman gücü: turda bir, 2 nefes; ok karşılık yemez ve koruyucuya takılmaz; siper zırh, soluk kart çeker", () => {
  const m = mac(); m.taraf[0].guc = { tur: "ok", n: 1, ad: "Ok" };
  masaya(m, 1, dost("k", "K", 3, 5, { oz: ["koruyucu"] })); const arka = masaya(m, 1, dost("b", "B", 2, 1));
  m.taraf[0].nefes = 1; expect(gucKullanabilir(m)).toBe(false);
  m.taraf[0].nefes = 5; expect(gucHedefleri(m).some(h => h.uid === arka.uid)).toBe(true);
  const can = m.taraf[0].can;
  expect(gucKullan(m)).toBe(false);   // ok hedef ister
  expect(gucKullan(m, { t: 1, uid: arka.uid })).toBe(true);
  expect(m.taraf[1].masa.some(b => b.uid === arka.uid)).toBe(false); expect(m.taraf[0].can).toBe(can); expect(m.taraf[0].nefes).toBe(5 - GUC_BEDEL);
  expect(gucKullan(m, { t: 1 })).toBe(false);   // bu tur kullandı
  turBitir(m); turBitir(m); expect(m.taraf[0].gucKullandi).toBe(false);
  const s = mac(); s.taraf[0].guc = { tur: "siper", n: 3, ad: "S" }; s.taraf[0].nefes = 2; expect(gucKullan(s)).toBe(true); expect(s.taraf[0].zirh).toBe(3);
  const c = mac(); c.taraf[0].guc = { tur: "soluk", n: 1, ad: "C" }; c.taraf[0].nefes = 2; const el = c.taraf[0].el.length; expect(gucKullan(c)).toBe(true); expect(c.taraf[0].el.length).toBe(el + 1);
  c.taraf[0].deste = []; turBitir(c); turBitir(c); c.taraf[0].nefes = 5; expect(gucKullanabilir(c)).toBe(false);   // deste boşken soluklanmaz (yorgunluk yemesin)
});

test("güç kuşamdan: yay ok, iyi silah siper, yoksa soluk; yay silah olarak karşılık yemez; erzak iki kart çeker", () => {
  const s = newGame(cfg, 7); expect(oyuncuGucu(cfg, s).tur).toBe("soluk");
  s.equipped.weapon = "odun_baltasi"; expect(oyuncuGucu(cfg, s)).toMatchObject({ tur: "siper", n: 3 });
  s.equipped.bow = "av_yayi"; s.inventory.ok = 4; expect(oyuncuGucu(cfg, s)).toMatchObject({ tur: "ok", n: 1 });
  const yay = oyuncuDestesi(cfg, s).find(d => d.tip === "silah" && d.ozellik?.includes("uzak"))!; expect(yay).toBeTruthy();
  const m = mac(); m.taraf[0].silah = { def: yay, atk: yay.atk!, dur: yay.dur! }; const b = masaya(m, 1, dost("b", "B", 4, 9));
  const can = m.taraf[0].can; expect(saldir(m, { t: 0 }, { t: 1, uid: b.uid })).toBe(true); expect(m.taraf[0].can).toBe(can);
  const erzak = temelKartlar().find(d => d.id === "erzak")!; expect(erzak.etki).toBe("cek");
  const e = mac(); e.taraf[0].nefes = 10; const n = e.taraf[0].el.length; kartOyna(e, ele(e, 0, erzak)); expect(e.taraf[0].el.length).toBe(n + 2);
});

test("30 seviye; her 3. seviyede üç ödül, her yenişte biri; tekrar girişte rakibe tek avantaj", () => {
  expect(RAKIPLER.length).toBe(30);
  expect(new Set(RAKIPLER.map(r => r.id)).size).toBe(30);
  for (const r of RAKIPLER) expect(r.deste().length).toBe(DESTE);
  const s = newGame(cfg, 3); const r3 = RAKIPLER[2];
  expect(odulSeviyesi(r3)).toBe(true); expect(odulSeviyesi(RAKIPLER[1])).toBe(false);
  expect(rakipMasasi(s, r3.id).can).toBe(r3.can);
  expect(kartKaydet(cfg, s, RAKIPLER[1].id, true).odul).toBe(false);
  expect(kartKaydet(cfg, s, r3.id, true).odul).toBe(true);
  expect(rakipMasasi(s, r3.id).can).toBe(r3.can + AVANTAJ_CAN);
  expect(kartOdulleri(cfg, s, r3.id).length).toBe(3);
  expect(kartKaydet(cfg, s, r3.id, true).odul).toBe(false);   // bekleyen varken ikinci hak birikmez
  expect(kartOdulAl(cfg, s, r3.id, "c")).toBeTruthy(); expect(s.inventory.sargi_bezi ?? 0).toBeGreaterThan(0);
  expect(kartOdulAl(cfg, s, r3.id, "a")).toBeUndefined();   // hak yok
  for (let i = 0; i < 4; i++) { s.day++; kartKaydet(cfg, s, r3.id, true); const b = bekleyenOdul(s); if (b) kartOdulAl(cfg, s, b, kartOdulleri(cfg, s, b).find(x => !alinanYuvalar(s, b).includes(x.id))!.id); }
  expect(alinanOduller(s, r3.id).length).toBe(3);
  expect(bekleyenOdul(s)).toBeUndefined();
  for (let i = 0; i < 3; i++) kartKaydet(cfg, s, r3.id, true);
  expect(rakipMasasi(s, r3.id).can).toBe(r3.can + AVANTAJ_CAN);   // avantaj büyümez
});

test("her ödül seviyesinin ödülleri farklı; eşyalar var; eski kayıttaki yuva adları tanınır", () => {
  const s = newGame(cfg, 3); const gorulen = new Set<string>();
  for (const r of RAKIPLER.filter(odulSeviyesi)) {
    const o = kartOdulleri(cfg, s, r.id); expect(o.length, r.id).toBe(3);
    const imza = o.map(x => x.buyu ? "" : x.ad).filter(Boolean).join("|"); expect(gorulen.has(imza), r.id).toBe(false); gorulen.add(imza);
    for (const x of o) for (const e of Object.keys(x.esya ?? {})) expect(itemInfo(cfg, e).name, e).not.toBe(e);   // bilinen eşya
  }
  expect(Object.keys(KART_ODULLERI).length).toBe(10);
  const k = kartKayit(s); k.odul = { [RAKIPLER[2].id]: ["bakir"] };
  expect(alinanYuvalar(s, RAKIPLER[2].id)).toEqual(["c"]);
  const esyalar = Object.values(KART_ODULLERI).flatMap(t => t.flatMap(o => Object.keys(o.esya ?? {}).filter(e => e !== "ok" && e !== "yara_merhemi")));
  expect(new Set(esyalar).size).toBe(esyalar.length);   // ok ve merhem dışında hiçbir eşya iki kez çıkmaz
});
