import { describe, it, expect } from "vitest";
import { parsel, yakinKaynaklar, bagKaynaklari } from "../src/engine/gece-cevre";
import { CEVRE_GUC } from "../src/engine/bag";
import { ocakKur, kazikCak, ficiKoy, ficiVur, ganimetVar, OCAK_R, OCAK_YAKIT, AZIK, DINLEN } from "../src/engine/gece-hazirlik";
import { yapilar, yatayYol, yolUzak, yapiUstunde, duvardanIt } from "../src/engine/gece-yer";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { gunEvresi, GECE_SN, GUNDUZ_SN, geceDuvarAt, geceBaslat, geceAdim, geceSec, geceRun, geceBag, geceBitir, geceOdulVer, geceOdulu, geceRekorSil, atlatilanGece, GECE_ODUL, geceSuru, geceIsirik, geceSecenekCek, korGerek, DUSMAN_TAVAN, geceBuyuAt, geceOtoHedef, geceOtoAt, BUYU_MENZIL, barikatParca, PERKLER, ONDER_SN, CIZIM_ZAMAN, BARIKAT_R, YOLCU_SN, KOPEK_SN, KORUMA_R, type GeceKosu, type YerTur } from "../src/engine/gece";

const kurt = (x: number, y: number, id = 300) => ({ id, def: "kurt", x, y, hp: 999, max: 999, hiz: 0, dmg: [1, 1] as [number, number], r: 3, insan: false, atk: 9, yavasT: 0, donT: 0, yanT: 0, yanDps: 0 });
const kos = (r: GeceKosu, sn: number, dur = true) => { for (let t = 0; t < sn && r.faz !== "bitti"; t += 0.05) { if (r.faz === "secim") { if (!dur) return; geceSec(r, r.secenek[0]); } geceAdim(r, 0.05); } };
const ates = (r: GeceKosu) => { r.yuvaSayi = Math.max(r.yuvaSayi, 2); return geceRun(cfg, r, "ates_topu") ?? geceRun(cfg, r, cfg.data.spells.find(s => s.mastery && s.damage)!.id); };

describe("Sonsuz gece", () => {
  it("koşu kaydın kopyasıyla oynanır; ana kayda rekor (ve şafak görülmediyse ödül yok)", () => {
    const s = newGame(cfg, 7); const once = JSON.stringify(s);
    const r = geceBaslat(cfg, s, 11); r.s.attrs.kilic.level += 50; r.s.knownElements.push("el_su"); kos(r, 20);
    expect(JSON.stringify(s)).toBe(once);
    const son = geceBitir(s, r); expect(son.puan).toBe(Math.floor(r.t) + r.oldurme * 5);
    expect(s.gece).toMatchObject({ enIyi: son.puan, enSure: son.sure, kosu: 1 });
    expect(son.rekor).toBe(son.puan > 0); expect(son.odul.geceler).toBe(0); expect(s.money).toBe(JSON.parse(once).money);
  });
  it("şafağına varılan her gece ana oyuna ödül; aynı gün yalnız fazlası; rekoru silmek ödülü yenilemez", () => {
    const s = newGame(cfg, 7); const para = s.money, ok = s.inventory.ok ?? 0;
    expect(atlatilanGece(GECE_SN - 1)).toBe(0); expect(atlatilanGece(GECE_SN + 1)).toBe(1); expect(atlatilanGece(2 * (GECE_SN + GUNDUZ_SN) + GECE_SN + 1)).toBe(3);
    const a = geceOdulVer(cfg, s, 2); expect(a.bakir).toBe(GECE_ODUL[0].bakir + GECE_ODUL[1].bakir); expect(s.money).toBe(para + a.bakir); expect(s.inventory.ok).toBe(ok + 2); expect(a.buyuk).toBe(0);
    const b = geceOdulVer(cfg, s, 2); expect(b.bakir).toBe(0); expect(b.gunluk).toBe(true);
    const c = geceOdulVer(cfg, s, 3); expect(c.bakir).toBe(GECE_ODUL[2].bakir);
    expect(geceOdulu(9)).toBe(GECE_ODUL.at(-1));
    s.gece!.enIyi = 500; s.gece!.kosu = 4; geceRekorSil(s); expect(s.gece!.enIyi).toBe(0); expect(geceOdulVer(cfg, s, 3).bakir).toBe(0);
    s.day++; expect(geceOdulVer(cfg, s, 1).bakir).toBe(GECE_ODUL[0].bakir);   // ertesi gün yeniden
    expect(geceOdulVer(cfg, s, 6).buyuk).toBe(1); expect(s.buyukBekleyen).toBe(1); expect(geceOdulVer(cfg, s, 7).buyuk).toBe(0);   // 5. gece eşiği bir kez
    s.day++; expect(geceOdulVer(cfg, s, 11).buyuk).toBe(1);   // 10. gece eşiği
    for (const o of GECE_ODUL) expect(o.bakir).toBeLessThanOrEqual(3);   // küçük ödül az kalsın
  });
  it("hiç element bilmeyen ateşi bilir", () => {
    const s = newGame(cfg, 3); s.knownElements = [];
    expect(geceBaslat(cfg, s, 1).s.knownElements).toEqual(["el_ates"]);
  });
  it("sürü zamanla sıklaşır ve kalabalıklaşır; önderler sırayla gelir", () => {
    expect(geceSuru(0).ara).toBeGreaterThan(geceSuru(300).ara);
    expect(geceSuru(300).grup).toBeGreaterThan(geceSuru(0).grup);
    expect(geceSuru(300).can).toBeGreaterThan(1);
    const r = geceBaslat(cfg, newGame(cfg, 4), 2); r.hp = r.maxHp = 1e9; kos(r, ONDER_SN[0] + 1);
    expect(r.onderNo).toBe(1);
  });
  it("yürümek kahramanı taşır; düşman sana yürür ve değince ısırır", () => {
    const r = geceBaslat(cfg, newGame(cfg, 5), 3); const x0 = r.x;
    r.yon = [1, 0]; geceAdim(r, 0.1); expect(r.x).toBeGreaterThan(x0);
    r.yon = [0, 0]; const hp = r.hp; r.dogum = 1e9; r.dusman = [{ ...kurt(r.x + 20, r.y), hiz: 12, atk: 0 }];
    for (let i = 0; i < 60; i++) geceAdim(r, 0.05);
    expect(Math.hypot(r.dusman[0].x - r.x, r.dusman[0].y - r.y)).toBeLessThan(8); expect(r.hp).toBeLessThan(hp);
  });
  it("kor toplanır, seviye atlanır, üç güçlenme sunulur; seçilince oyun sürer", () => {
    const r = geceBaslat(cfg, newGame(cfg, 6), 4);
    r.korlar.push({ x: r.x, y: r.y, deger: korGerek(1) }); geceAdim(r, 0.05);
    expect(r.seviye).toBe(2); expect(r.faz).toBe("secim"); expect(r.secenek).toHaveLength(3); expect(new Set(r.secenek).size).toBe(3);
    const t = r.t; geceAdim(r, 1); expect(r.t).toBe(t);   // seçim beklerken zaman durur
    expect(geceSec(r, "yok")).toBe(false);
    const id = r.secenek[0]; expect(geceSec(r, id)).toBe(true); expect(r.perk[id]).toBe(1); expect(r.faz).toBe("oyun");
  });
  it("büyü gerektiren güçlenmeler rün yuvası boşken sunulmaz; en üst seviyedeki de sunulmaz", () => {
    const r = geceBaslat(cfg, newGame(cfg, 6), 4);
    const buyulu = PERKLER.filter(p => p.uygun && !p.uygun(r)).map(p => p.id);
    expect(buyulu).toContain("yanki");
    for (let i = 1; i < 30; i++) { r.seviye = i; expect(geceSecenekCek(r).some(id => buyulu.includes(id))).toBe(false); }
    r.perk.kilic = 3; for (let i = 1; i < 30; i++) { r.seviye = i; expect(geceSecenekCek(r)).not.toContain("kilic"); }
  });
  it("büyü kendiliğinden atılmaz; seçilip işaretlenen yere kahramandan uçar, inince vurur", () => {
    const r = geceBaslat(cfg, newGame(cfg, 8), 5); const y = ates(r)!; expect(y).toBeTruthy(); r.dogum = 1e9;
    r.dusman = [0, 1, 2].map(i => kurt(r.x + 30 + i, r.y, 100 + i)); r.dusman.push(kurt(r.x - 20, r.y, 200)); r.mana = 999;
    for (let i = 0; i < 40; i++) geceAdim(r, 0.05);
    expect(r.fx.some(f => f.k === "buyu" || f.k === "ucus")).toBe(false);   // kendiliğinden yok
    const i = r.yuvalar.indexOf(y); r.fx = [];
    expect(geceBuyuAt(r, i, r.x + 31, r.y)).toBe(true);
    expect(r.fx.find(f => f.k === "ucus" || f.k === "buyu")).toBeTruthy();
    expect(geceBuyuAt(r, i, r.x + 31, r.y)).toBe(false);   // doluyor
    for (let k = 0; k < 20; k++) geceAdim(r, 0.05);
    expect(r.dusman.filter(f => f.id >= 100 && f.id < 200).every(f => f.hp < 999)).toBe(true);
    expect(r.dusman.find(f => f.id === 200)!.hp).toBeGreaterThan(999 - 60);   // öbür yandaki büyüden yemedi (yalnız ok)
    // menzil dışı: menzilin ucuna düşer
    r.yuvalar[i].kalan = 0; r.fx = []; geceBuyuAt(r, i, r.x + 500, r.y); const u = r.fx.find(f => f.k === "ucus" || f.k === "buyu")!;
    expect(Math.hypot((u as { x: number }).x - r.x, (u as { y: number }).y - r.y)).toBeCloseTo(BUYU_MENZIL, 0);
  });
  it("kendiliğinden nişan: menzildeki en kalabalık sürüye atar; menzilde kurt yoksa atmaz", () => {
    const r = geceBaslat(cfg, newGame(cfg, 8), 5); const y = ates(r)!; r.dogum = 1e9; r.mana = 999; const i = r.yuvalar.indexOf(y);
    r.dusman = [kurt(r.x + 200, r.y, 1)]; expect(geceOtoHedef(r, i)).toBeNull(); expect(geceOtoAt(r, i)).toBe(false);
    r.dusman = [kurt(r.x - 10, r.y, 2), ...[0, 1, 2].map(k => kurt(r.x + 35 + k, r.y + k, 10 + k))];
    const h = geceOtoHedef(r, i)!; expect(h[0]).toBeGreaterThan(r.x + 30);   // tek yakın kurt değil, üçlü sürü
    expect(geceOtoAt(r, i)).toBe(true); expect(y.kalan).toBeGreaterThan(0);
  });
  it("duvar büyüsü haritaya çizilen şerittir: ateş geçeni tutuşturur; dokununca hedefte düz duvar; menzil dışından başlamaz", () => {
    const r = geceBaslat(cfg, newGame(cfg, 21), 3); r.yuvaSayi = 2; r.mana = 999;
    const y = geceRun(cfg, r, "sy_el_ates_duvar")!; expect(y.duvar).toBeGreaterThan(10);
    expect(geceDuvarAt(r, 0, [[r.x + 200, r.y], [r.x + 210, r.y]])).toBe(false);
    const f = { ...kurt(r.x + 20, r.y + 1, 600), hp: 500, max: 500 }; r.dusman = [f]; r.dogum = 1e9; r.okCd = 1e9;
    expect(geceDuvarAt(r, 0, [[r.x + 20, r.y - 10], [r.x + 20, r.y], [r.x + 20, r.y + 10]])).toBe(true);
    expect(r.seritler.length).toBeGreaterThan(0); expect(r.seritler[0].kind).toBe("ates");
    for (let i = 0; i < 4; i++) { r.okCd = 1e9; geceAdim(r, 0.05); } expect(f.yanT).toBeGreaterThan(0); expect(f.hp).toBeLessThan(500);
    y.kalan = 0; r.seritler = []; expect(geceBuyuAt(r, 0, r.x + 15, r.y)).toBe(true); expect(r.seritler.length).toBeGreaterThan(0);
    for (let i = 0; i < 200; i++) geceAdim(r, 0.05); expect(r.seritler).toHaveLength(0);   // yedi saniyede söner
  });
  it("gece 100 sn, sonra 60 sn gündüz: sürü seyrekleşir, ısırık hafifler, önder gece sonunda gelir", () => {
    expect(gunEvresi(10).gunduz).toBe(false); expect(gunEvresi(GECE_SN + 10).gunduz).toBe(true); expect(gunEvresi(GECE_SN + GUNDUZ_SN + 1)).toMatchObject({ gunduz: false, gece: 2 });
    expect(gunEvresi(GECE_SN + 20).aydinlik).toBe(1); expect(gunEvresi(GECE_SN + 1).aydinlik).toBeLessThan(1);
    for (const t of ONDER_SN) expect(gunEvresi(t).gunduz).toBe(false);
    const say = (t0: number) => { const r = geceBaslat(cfg, newGame(cfg, 30), 7); r.hp = r.maxHp = 1e9; r.t = t0; r.okCd = 1e9; let n = 0;
      for (let i = 0; i < 400; i++) { const once = r.dusman.length; r.okCd = 1e9; geceAdim(r, 0.05); n += Math.max(0, r.dusman.length - once); } return n; };
    expect(say(GECE_SN + 8)).toBeLessThan(say(GECE_SN - 30));
    const r = geceBaslat(cfg, newGame(cfg, 31), 8); r.t = GECE_SN - 0.01; geceAdim(r, 0.05); expect(r.fx.some(f => f.k === "gun" && f.gunduz)).toBe(true);
  });
  it("duvar kıvrık çizilebilir: yol birkaç parçaya bölünür", () => {
    const r = geceBaslat(cfg, newGame(cfg, 22), 3); r.yuvaSayi = 1; r.mana = 999; geceRun(cfg, r, "sy_el_ates_duvar");
    const yol: [number, number][] = Array.from({ length: 20 }, (_, i) => [r.x + 10 + i, r.y + Math.sin(i / 3) * 6]);
    expect(geceDuvarAt(r, 0, yol)).toBe(true); expect(r.seritler.length).toBeGreaterThan(2);
  });
  it("rün yuvası dolunca en eskisi çıkar", () => {
    const r = geceBaslat(cfg, newGame(cfg, 8), 5); ates(r); const ilk = r.yuvalar[0].id;
    for (const sp of cfg.data.spells.filter(s => s.id !== ilk && s.damage).slice(0, 2)) geceRun(cfg, r, sp.id);
    expect(r.yuvalar).toHaveLength(2); expect(r.yuvalar.map(q => q.id)).not.toContain(ilk);
  });
  it("ok atınca atış izi düşer (yay çekme görüntüsü)", () => {
    const r = geceBaslat(cfg, newGame(cfg, 8), 5); r.dogum = 1e9; r.dusman = [kurt(r.x + 20, r.y)]; r.okCd = 0; geceAdim(r, 0.01);
    expect(r.fx.some(f => f.k === "atis")).toBe(true);
  });
  it("güçlenmeler gerçekten işler", () => {
    const r = geceBaslat(cfg, newGame(cfg, 9), 6); r.faz = "secim";
    const mh = r.maxHp; r.secenek = ["post"]; geceSec(r, "post"); expect(r.maxHp).toBe(mh + Math.round(mh * 0.25));
    r.faz = "secim"; r.secenek = ["kopek"]; expect(geceSec(r, "kopek")).toBe(true); expect(r.perk.kopek).toBe(1);
    r.faz = "secim"; r.secenek = ["cift"]; geceSec(r, "cift"); r.dusman = [kurt(r.x + 20, r.y, 1), kurt(r.x - 20, r.y, 2)]; r.okCd = 0; r.dogum = 1e9; geceAdim(r, 0.01);
    expect(r.oklar).toHaveLength(2); r.dusman = []; r.oklar = [];
    r.faz = "secim"; r.secenek = ["halka"]; geceSec(r, "halka");
    r.dusman.push(kurt(r.x + 14, r.y));
    r.dogum = 99; for (let i = 0; i < 40; i++) geceAdim(r, 0.05);
    expect(r.dusman.find(f => f.id === 300)!.hp).toBeLessThan(999);
  });
  it("her seviye bir öncekinden daha çok kor ister, artış da büyür", () => {
    for (let s = 1; s < 40; s++) { expect(korGerek(s + 1)).toBeGreaterThan(korGerek(s)); expect(korGerek(s + 2) - korGerek(s + 1)).toBeGreaterThanOrEqual(korGerek(s + 1) - korGerek(s)); }
  });
  it("güçlenmeler tükenince boş kalmaz: tekrar seçilebilen Soluklan gelir", () => {
    const r = geceBaslat(cfg, newGame(cfg, 6), 4); for (const p of PERKLER) r.perk[p.id] = p.en === Infinity ? 0 : p.en;
    const sec = geceSecenekCek(r); expect(sec).toContain("soluk");
    r.faz = "secim"; r.secenek = sec; r.hp = 1; expect(geceSec(r, "soluk")).toBe(true); expect(r.hp).toBeGreaterThan(r.maxHp / 2 - 1);
  });
  it("sürü seyrekleşir ama sertleşir; düşman zamanla hızlanır", () => {
    expect(geceIsirik(450)).toBeGreaterThan(geceIsirik(0) * 2);
    expect(geceSuru(600).grup).toBeLessThanOrEqual(6); expect(DUSMAN_TAVAN).toBeLessThanOrEqual(50);
    const r = geceBaslat(cfg, newGame(cfg, 6), 4); r.t = 400; r.dogum = 0; geceAdim(r, 0.01);
    expect(r.dusman.some(f => f.def === "kurt" && f.hiz > 20)).toBe(true);   // kahramandan hızlı
  });
  it("çizerken zaman yavaşlar ama durmaz", () => { expect(CIZIM_ZAMAN).toBeGreaterThan(0); expect(CIZIM_ZAMAN).toBeLessThan(0.5); });
  it("hiçbir şey yapmayan kahraman sonunda düşer (gece bitmez)", () => {
    const r = geceBaslat(cfg, newGame(cfg, 10), 7); kos(r, 900);
    expect(r.faz).toBe("bitti"); expect(r.t).toBeGreaterThan(20); expect(r.t).toBeLessThan(300);
  });
});

describe("Sonsuz gece: yoldaki yerler", () => {
  const yeniYer = (r: GeceKosu, tur: YerTur) => { r.yerT = 0; r.yerNo = ({ run: 0, kule: 1, kopek: 2, yolcu: 3, kilic: 4, sahin: 5, barikat: 6 } as Record<YerTur, number>)[tur]; r.dogum = 99; geceAdim(r, 0.01); return r.yerler[r.yerler.length - 1]; };
  it("harita sonsuz: yürüdükçe yeni yerler çıkar, eskiler geride kalır", () => {
    const r = geceBaslat(cfg, newGame(cfg, 11), 1); r.hp = r.maxHp = 1e9;
    for (let i = 0; i < 20 * 120; i++) { if (r.faz === "secim") geceSec(r, r.secenek[0]);   // yol boyunca yürür (yapıların duvarına takılmasın)
      const dy = yatayYol(0, r.x + 6) - r.y, L = Math.hypot(6, dy); r.yon = [6 / L, dy / L]; geceAdim(r, 0.05); }
    expect(r.x).toBeGreaterThan(1000); expect(r.yerNo).toBeGreaterThan(3);
    expect(r.yerler.every(b => Math.hypot(b.x - r.x, b.y - r.y) < 260)).toBe(true);
  });
  it("kule: üstündeyken ısırılmazsın, kule sarsılır ve yıkılır", () => {
    const r = geceBaslat(cfg, newGame(cfg, 12), 2); const b = yeniYer(r, "kule"); expect(b.tur).toBe("kule");
    r.x = b.x; r.y = b.y; r.dusman = []; geceAdim(r, 0.05);
    expect(b.durum).toBe("aktif"); expect(r.dusman.length).toBeGreaterThan(4);   // kuşatma
    const hp = r.hp; const kh = b.hp; r.dogum = 99;
    for (let i = 0; i < 200 && b.durum === "aktif"; i++) { r.dusman.forEach(f => { f.x = b.x + 3; f.y = b.y; f.hp = 9999; }); geceAdim(r, 0.05); }
    expect(b.hp).toBeLessThan(kh);
    expect(r.hp).toBeGreaterThanOrEqual(hp - 3);   // yalnız yıkılınca düşerken
  });
  it("barikat: sürü kazığı geçemez, kazık can alır; gedikten girer", () => {
    const r = geceBaslat(cfg, newGame(cfg, 13), 3); const b = yeniYer(r, "barikat"); expect(b.tur).toBe("barikat");
    expect(b.parca.filter(p => p < 0)).toHaveLength(2);
    r.x = b.x; r.y = b.y; geceAdim(r, 0.05); expect(b.durum).toBe("aktif");
    const dolu = b.parca.findIndex(p => p > 0); const a = -Math.PI + (dolu + 0.5) / 12 * Math.PI * 2;
    r.dusman = [{ ...kurt(b.x + Math.cos(a) * (BARIKAT_R + 6), b.y + Math.sin(a) * (BARIKAT_R + 6)), hiz: 10, atk: 0 }]; r.dogum = 99;
    for (let i = 0; i < 20; i++) geceAdim(r, 0.05);
    const f = r.dusman[0]; expect(Math.hypot(f.x - b.x, f.y - b.y)).toBeGreaterThan(BARIKAT_R); expect(f.hp).toBeLessThan(999);
    expect(barikatParca(b, Math.atan2(Math.sin(a), Math.cos(a)))).toBe(dolu);
  });
  it("başta yalnız yay: kılıç yok, büyü yuvası yok; ok sınırsız ve en yakına gider", () => {
    const r = geceBaslat(cfg, newGame(cfg, 16), 6); expect(r.kilic).toBe(false); expect(r.yuvaSayi).toBe(0);
    expect(geceRun(cfg, r, "ates_topu")).toBeNull();
    r.dogum = 1e9; r.dusman = [kurt(r.x + 40, r.y, 1), kurt(r.x + 20, r.y, 2)];
    for (let i = 0; i < 200; i++) geceAdim(r, 0.05);
    expect(r.dusman.find(f => f.id === 2)!.hp).toBeLessThan(r.dusman.find(f => f.id === 1)!.hp);   // önce yakındaki
    expect(r.dusman.find(f => f.id === 2)!.hp).toBeLessThan(999 - 50);   // 10 sn boyunca hep attı
  });
  it("rün taşı yuva açar (en çok üç), kervan kılıç verir; bulunan bir daha gelmez", () => {
    const r = geceBaslat(cfg, newGame(cfg, 17), 7); r.hp = r.maxHp = 1e9;
    for (let i = 0; i < 3; i++) { const b = yeniYer(r, "run"); expect(b.tur).toBe("run"); r.x = b.x; r.y = b.y; geceAdim(r, 0.05); }
    expect(r.yuvaSayi).toBe(3); expect(yeniYer(r, "run").tur).not.toBe("run");
    const kv = yeniYer(r, "kilic"); expect(kv.tur).toBe("kilic"); r.x = kv.x; r.y = kv.y; geceAdim(r, 0.05); expect(r.kilic).toBe(true);
    expect(yeniYer(r, "kilic").tur).not.toBe("kilic");
  });
  it("korumak yanında beklemektir: halkanın dışındayken sayaç durur", () => {
    const r = geceBaslat(cfg, newGame(cfg, 14), 4); const b = yeniYer(r, "yolcu"); expect(b.kisi!.length).toBeGreaterThanOrEqual(2);
    r.x = b.x; r.y = b.y; r.hp = r.maxHp = 1e9; geceAdim(r, 0.05); expect(b.durum).toBe("aktif");
    r.dusman = []; r.dogum = 1e9; b.dogT = 1e9; const s0 = b.sure!;
    r.x = b.x + KORUMA_R + 5; for (let i = 0; i < 40; i++) { r.x = b.x + KORUMA_R + 5; r.y = b.y; geceAdim(r, 0.05); } expect(b.sure).toBeCloseTo(s0, 5);
    r.x = b.x; r.y = b.y; for (let t = 0; t < YOLCU_SN + 1; t += 0.05) { r.dusman = []; geceAdim(r, 0.05); }
    expect(b.tur).toBe("kule"); expect(b.okcu).toBe(b.kisi!.length);
    r.dusman = [kurt(b.x + 30, b.y)]; for (let i = 0; i < 60; i++) geceAdim(r, 0.05);
    expect(r.dusman[0].hp).toBeLessThan(999);
  });
  const kurtar = (r: GeceKosu, tur: YerTur) => { const b = yeniYer(r, tur); expect(b.tur).toBe(tur);
    r.x = b.x; r.y = b.y; r.hp = r.maxHp = 1e9; geceAdim(r, 0.05); r.dogum = 1e9; b.dogT = 1e9;
    for (let t = 0; t < KOPEK_SN + 1; t += 0.05) { r.dusman = []; geceAdim(r, 0.05); } return b; };
  it("Karabaş peşine takılmaz: ara ara çıkıp gelir, dört beş kurdu teker teker indirir, pençe izi bırakır", () => {
    const r = geceBaslat(cfg, newGame(cfg, 18), 8); kurtar(r, "kopek");
    expect(r.dostlar).toHaveLength(1); expect(r.dostlar[0].faz).toBe("yok"); expect(yeniYer(r, "kopek").tur).not.toBe("kopek");
    r.dostlar[0].cd = 0; r.yerler = [];
    r.dusman = Array.from({ length: 8 }, (_, i) => ({ ...kurt(r.x + 15 + i * 3, r.y + (i % 2) * 4, 400 + i), hp: 20, max: 20 }));
    let pence = 0; for (let i = 0; i < 80; i++) { geceAdim(r, 0.05); pence += r.fx.filter(f => f.k === "pence").length; r.fx = []; }
    expect(pence).toBe(4); expect(8 - r.dusman.length).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < 60; i++) geceAdim(r, 0.05); expect(r.dostlar[0].faz).toBe("yok"); expect(r.dostlar[0].cd).toBeGreaterThan(5);
  });
  it("şahin: kurtarılınca ara ara en güçlüsüne dalar, çevresini sersemletir", () => {
    const r = geceBaslat(cfg, newGame(cfg, 19), 9); kurtar(r, "sahin");
    expect(r.dostlar.map(d => d.tur)).toEqual(["sahin"]); r.dostlar[0].cd = 0; r.yerler = [];
    const guclu = { ...kurt(r.x + 20, r.y, 500), hp: 3000, max: 3000 }; const yan = { ...kurt(r.x + 24, r.y, 501), hp: 10, max: 10 };
    r.dusman = [kurt(r.x + 8, r.y, 502), guclu, yan];
    let dalis = 0; for (let i = 0; i < 40 && !dalis; i++) { geceAdim(r, 0.05); dalis += r.fx.filter(f => f.k === "dalis").length; r.fx = []; }
    expect(dalis).toBe(1); expect(guclu.hp).toBeLessThan(3000); expect(yan.donT).toBeGreaterThan(0);
  });
});

describe("Sonsuz gece: çevre bağı (yerleşimle kurulur)", () => {
  // ağacın dibinde, göleti arkana alıp ileri at: gölet · ağaç · sen · hedef bir doğru
  const kur = (bag: number) => {
    const s = newGame(cfg, 41); s.story!.reached.push(...(["kivilcim", "mektup"] as const).slice(0, bag));
    const r = geceBaslat(cfg, s, 5); r.yuvaSayi = 1; r.mana = 100; geceRun(cfg, r, "ates_topu");
    for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) for (const a of parsel(r.seed, i, j)) { if (a.cins !== "agac") continue;
      for (const b of yakinKaynaklar(r.seed, a.x, a.y, 30)) { if (b.cins !== "su") continue; const m = Math.hypot(a.x - b.x, a.y - b.y); if (m < 8) continue;
        const ux = (a.x - b.x) / m, uy = (a.y - b.y) / m; const x = a.x + ux * 2, y = a.y + uy * 2, tx = x + ux * 30, ty = y + uy * 30;
        const k = bagKaynaklari(r.seed, x, y, tx, ty, 2, () => false); if (k[0]?.id === a.id && k[1]?.id === b.id) { r.x = x; r.y = y; return { r, a, b, tx, ty }; } } }
    throw new Error("uygun yer yok");
  };
  it("bağ açık değilse büyü manadan gider", () => {
    const { r, tx, ty } = kur(0); expect(geceBuyuAt(r, 0, tx, ty)).toBe(true); expect(r.mana).toBeLessThan(100); expect(r.fx.some(f => f.k === "bag")).toBe(false);
  });
  it("tek bağ: dibindeki ağaçtan çeker, mana gitmez, ağaç donar ve bir daha bağlanmaz", () => {
    const { r, a, tx, ty } = kur(1); expect(geceBuyuAt(r, 0, tx, ty)).toBe(true);
    expect(r.mana).toBe(100); expect(r.iz[a.id]).toBe("don"); expect(r.ucan[0].kat).toBe(CEVRE_GUC);
    expect(bagKaynaklari(r.seed, r.x, r.y, tx, ty, 2, id => !!r.iz[id]).map(o => o.id)).not.toContain(a.id);
  });
  it("iki bağ: hizadaki gölet bedeli öder, ağaç sağ kalır; yan atışta zincir kurulmaz", () => {
    const { r, a, b, tx, ty } = kur(2); expect(geceBuyuAt(r, 0, tx, ty)).toBe(true);
    expect(r.iz[a.id]).toBeUndefined(); expect(r.ag.kullanilan[b.id]).toBe(1); const f = r.fx.find(q => q.k === "bag"); expect(f && f.k === "bag" && f.yol.length).toBe(3);
    const yan = bagKaynaklari(r.seed, r.x, r.y, r.x + (ty - r.y), r.y - (tx - r.x), 2, () => false); expect(yan.map(o => o.id)).not.toContain(b.id);
  });
});

describe("Sonsuz gece: gündüz hazırlığı", () => {
  const yeni = (seed = 50) => { const r = geceBaslat(cfg, newGame(cfg, seed), seed); r.hp = r.maxHp = 1e9; r.dogum = 1e9; r.yerT = 1e9; return r; };
  const kurt = (r: GeceKosu, x: number, y: number, o: Partial<GeceKosu["dusman"][0]> = {}) => { const f = { id: r.nextId++, def: "kurt", x, y, hp: 1e5, max: 1e5, hiz: 8, dmg: [1, 1] as [number, number], r: 3, insan: false, atk: 0, yavasT: 0, donT: 0, yanT: 0, yanDps: 0, ...o }; r.dusman.push(f); return f; };
  const kos = (r: GeceKosu, sn: number) => { for (let t = 0; t < sn; t += 0.05) { r.dogum = 1e9; r.okCd = 1e9; geceAdim(r, 0.05); } };
  it("malzeme yerinde durur: harabede fıçı, arabada odun, ağılda kazık; alınan şafakta yerine gelir; şafakta kurt yatağı", () => {
    const r = yeni(); const ys = yapilar(r.seed, 0, 0, 900);
    const ilk = (t: string) => ys.find(a => a.tur === t)!;
    expect(ilk("harabe").ganimet.every(g => g.tur === "fici" || g.tur === "azik")).toBe(true); expect(ilk("harabe").ganimet.some(g => g.tur === "azik")).toBe(true); expect(ilk("araba").ganimet.every(g => g.tur === "odun")).toBe(true); expect(ilk("agil").ganimet.every(g => g.tur === "kazik")).toBe(true);
    const g = ilk("araba").ganimet[0]; r.x = g.x; r.y = g.y; geceAdim(r, 0.05); expect(r.hz.tasima.odun).toBeGreaterThanOrEqual(2);
    const once = r.hz.tasima.odun; r.x += 0.01; geceAdim(r, 0.05); expect(r.hz.tasima.odun).toBe(once);   // alınan yerinde yok
    expect(ganimetVar(r.hz, g)).toBe(false); r.x += 50; r.t = GECE_SN - 0.02; geceAdim(r, 0.05); expect(ganimetVar(r.hz, g)).toBe(true); expect(r.hz.yatak).not.toBeNull();
  });
  it("iyileşme: gündüz ısırılmazsan can dolar, ısırık durdurur; ocak başında gece de dolar; azık canın bir kısmını doldurur", () => {
    const r = yeni(); r.maxHp = 100; r.hp = 20; r.x = 500; r.y = 500;
    r.t = 10; kos(r, 2); expect(r.hp).toBe(20);   // gece, ocak yok: dolmaz
    r.t = GECE_SN + 10; kos(r, DINLEN + 2); const h1 = r.hp; expect(h1).toBeGreaterThan(20);
    const f = kurt(r, r.x + 1, r.y); kos(r, 1.5); expect(r.hp).toBeLessThan(h1 + 1);   // ısırılınca dinlenme kesilir
    f.hp = 0; r.dusman = []; r.t = 10; r.hp = 20; r.hz.tasima.odun = 3; ocakKur(r); kos(r, 2); expect(r.hp).toBeGreaterThan(20);
    const r2 = yeni(); r2.maxHp = 100; r2.hp = 10; const a = yapilar(r2.seed, 0, 0, 900).find(y => y.ganimet.some(g => g.tur === "azik"))!; const g = a.ganimet.find(q => q.tur === "azik")!;
    r2.x = g.x; r2.y = g.y; geceAdim(r2, 0.01); expect(r2.hp).toBeCloseTo(10 + AZIK * 100, 0); expect(ganimetVar(r2.hz, g)).toBe(false);
    const r3 = yeni(); r3.maxHp = r3.hp = 100; r3.x = g.x; r3.y = g.y; geceAdim(r3, 0.01); expect(ganimetVar(r3.hz, g)).toBe(true);   // can tamsa yerinde kalır
  });
  it("ocak: 3 odunla kurulur, gece kurt halkaya giremez, önder girer; yakıt gece biter", () => {
    const r = yeni(); r.hz.tasima.odun = 3; expect(ocakKur(r)).toBe(true); expect(r.hz.tasima.odun).toBe(0);
    const f = kurt(r, r.x + 40, r.y), o = kurt(r, r.x - 40, r.y, { onder: true }); kos(r, 6);
    expect(Math.hypot(f.x - r.hz.ocaklar[0].x, f.y - r.hz.ocaklar[0].y)).toBeGreaterThan(OCAK_R - 1.5); expect(Math.hypot(o.x - r.x, o.y - r.y)).toBeLessThan(8);
    expect(r.hz.ocaklar[0].yakit).toBeLessThan(OCAK_YAKIT); r.hz.ocaklar[0].yakit = 0.01; r.dusman = []; const g = kurt(r, r.x + 40, r.y); kos(r, 6); expect(Math.hypot(g.x - r.x, g.y - r.y)).toBeLessThan(8);
  });
  it("ocağın yanından geçerken odun atılır", () => {
    const r = yeni(); r.hz.tasima.odun = 5; ocakKur(r); r.hz.ocaklar[0].yakit = 10; geceAdim(r, 0.05); expect(r.hz.tasima.odun).toBe(1); expect(r.hz.ocaklar[0].yakit).toBeGreaterThan(20);
  });
  it("kazık: çizilen hat kurdu tutar, kurt kazığı kemirir ve diken yer", () => {
    const r = yeni(); r.hz.tasima.kazik = 9; expect(kazikCak(r, [[r.x + 10, r.y - 12], [r.x + 10, r.y + 12]])).toBe(true); expect(r.hz.tasima.kazik).toBeLessThan(9);
    const f = kurt(r, r.x + 25, r.y); kos(r, 4); expect(f.x).toBeGreaterThan(r.x + 10); expect(f.hp).toBeLessThan(1e5);
  });
  it("barut fıçısı: ok ya da ateş değince patlar, çevresini yakar; buz bağı da patlatır", () => {
    const r = yeni(); r.hz.tasima.fici = 2; expect(ficiKoy(r)).toBe(true); const fc = r.hz.ficilar[0]; const f = kurt(r, fc.x + 4, fc.y, { hiz: 0 });
    expect(ficiVur(r, fc, "buz")).toBe(false); expect(ficiVur(r, fc, "ok")).toBe(true); expect(f.hp).toBeLessThan(1e5); expect(r.hz.ficilar.length).toBe(0); expect(r.alanlar.some(z => z.tur === "ates")).toBe(true);
    const s = newGame(cfg, 61); s.story!.reached.push("kivilcim"); const q = geceBaslat(cfg, s, 61); q.hz.tasima.fici = 1; q.x = 500; q.y = 500;
    for (const k of Object.keys(q.iz)) delete q.iz[k]; ficiKoy(q); q.yuvaSayi = 1; q.mana = 100;
    expect(geceBag(q, q.x - 30, q.y, "buz")?.dugum.cins).toBe("barut"); expect(q.hz.ficilar.length).toBe(0);
  });
  it("kurt yatağı gündüz yakılırsa o gece sürü seyrek gelir", () => {
    const r = yeni(); r.t = GECE_SN + 1; r.hz.yatak = { x: r.x, y: r.y, yandi: false }; geceAdim(r, 0.05); expect(r.hz.yatak!.yandi).toBe(true);
    r.t = GECE_SN + GUNDUZ_SN - 0.02; geceAdim(r, 0.05); expect(r.hz.suruCarpan).toBeLessThan(1); expect(r.hz.yatak).toBeNull();
  });
  it("üçüncü bağ: kaynak yokken dibindeki önder bedeli öder, her önderde bir kez", () => {
    const s = newGame(cfg, 62); s.story!.reached.push("kivilcim", "mektup", "e_kendi"); const r = geceBaslat(cfg, s, 62); r.x = 3000; r.y = 3000;
    expect(bagKaynaklari(r.seed, r.x, r.y, r.x + 30, r.y, 2, () => false)).toEqual([]);   // dibinde kaynak yok
    const o = kurt(r, r.x + 5, r.y, { onder: true }); expect(geceBag(r, r.x + 30, r.y, "ates")?.dugum.cins).toBe("dusman"); expect(o.donT).toBeGreaterThan(3);
    expect(geceBag(r, r.x + 30, r.y, "ates")).toBeNull();
  });
});

describe("Sonsuz gece: yollar ve yapılar", () => {
  const ys = yapilar(5, 0, 0, 1200);
  it("yapılar yol boyunca dizilir; dört türün hepsi var; kamp ateşinin üstünde yapı yok", () => {
    for (const t of ["harabe", "baraka", "agil", "araba"]) expect(ys.some(a => a.tur === t)).toBe(true);
    for (const a of ys) { expect(yolUzak(a.x, a.y)).toBeLessThan(a.tur === "araba" ? 4 : 34); expect(Math.hypot(a.x, a.y)).toBeGreaterThan(40); }
  });
  it("yıkık evin kapısı var: duvarlar kapalı bir halka değil; ağaç yolun ve yapının üstüne düşmez", () => {
    const h = ys.find(a => a.tur === "harabe")!; const cevre = 2 * (h.en + h.boy); const dolu = h.duvarlar.reduce((t, d) => t + Math.hypot(d.x2 - d.x1, d.y2 - d.y1), 0);
    expect(dolu).toBeLessThan(cevre - 3);
    for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) for (const o of parsel(5, i, j)) if (!o.cins.startsWith("leke")) expect(yapiUstunde(5, o.x, o.y)).toBe(false);
  });
  it("duvar kahramanı tutar; kurt dolanır, uzun takılırsa yıkıntıdan aşar", () => {
    const d = { x1: 0, y1: -20, x2: 0, y2: 20, kalin: 1.8, cins: "tas" as const }; const o = { x: 0.5, y: 0 }; expect(duvardanIt(o, 2, [d])).toBe(true); expect(Math.abs(o.x)).toBeGreaterThan(2.5);
    const r = geceBaslat(cfg, newGame(cfg, 9), 5); const h = ys.find(a => a.tur === "harabe" && a.duvarlar.length > 6)!; const dv = h.duvarlar[Math.floor(h.duvarlar.length / 2)];
    const mx = (dv.x1 + dv.x2) / 2, my = (dv.y1 + dv.y2) / 2, nx = mx - h.x, ny = my - h.y, L = Math.hypot(nx, ny);
    r.seed = 5; r.hp = r.maxHp = 1e9; r.x = h.x; r.y = h.y; r.dogum = 1e9; r.yerT = 1e9; r.okCd = 1e9;
    r.dusman.push({ id: 999, def: "kurt", x: mx + nx / L * 10, y: my + ny / L * 10, hp: 1e5, max: 1e5, hiz: 8, dmg: [1, 1], r: 3, insan: false, atk: 0, yavasT: 0, donT: 0, yanT: 0, yanDps: 0 });
    for (let t = 0; t < 12; t += 0.05) { r.okCd = 1e9; r.dogum = 1e9; geceAdim(r, 0.05); }
    expect(Math.hypot(r.dusman[0].x - r.x, r.dusman[0].y - r.y)).toBeLessThan(8);   // sonunda ulaşır (kapıdan ya da aşarak)
  });
});

