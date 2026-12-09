// Final ve sonrası: kanıtlar ve büyük seçimler finalde ve sonrasında görünür; Bölüm 3'ün üç yeni görevi zincirde; koşullu sahne satırları.
import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { SCENES, acBeats, kosul, GEREK_NOT, type Beat } from "../src/content/scenes";
import { CHAPTERS } from "../src/content/story";
import { ANA_SECIM } from "../src/content/chapters";
import { secimUygula } from "../src/engine/secim";
import { ikna, inandilar, finalYol, finalOzet, IKNA_ESIK } from "../src/engine/final";
import { borcEkle, borcGun, borcKurtVar } from "../src/engine/borc";
import { buyPrice } from "../src/engine/trade";
import { GOREVLER } from "../src/engine/curve";

const yeni = () => { const s = newGame(cfg, 3); s.day = 50; return s; };
const sec = (s: GameState, f: string) => { s.story.flags[f] = s.day; return secimUygula(cfg, s, f); };   // ui/app.ts onChoice ile aynı sıra
const metinler = (beats: Beat[]) => beats.flatMap(b => b.t === "metin" || b.t === "soz" ? [b.text] : []);
/** Sahnedeki bütün vuruşlar: koşulların iki dalı ve seçimlerin içi dahil (bayrak taraması için). */
const hepsi = (beats: Beat[]): Beat[] => beats.flatMap(b => b.t === "eger" ? [b, ...hepsi(b.beats), ...hepsi(b.yoksa ?? [])] : b.t === "sec" ? [b, ...b.secenekler.flatMap(o => hepsi(o.sonra))] : [b]);
const egerBayraklari = (ids: string[]) => new Set(ids.flatMap(id => hepsi(SCENES[id].beats)).flatMap(b => b.t === "eger" ? [b.bayrak].flat().map(k => k.replace(/^!/, "")) : []));

describe("koşullu sahne satırı", () => {
  it("bayrakların hepsi tutarsa açılır, '!' yokluğu sorar, iç içe çalışır", () => {
    const v = (f: string) => ["a", "b"].includes(f);
    expect(kosul("a", v)).toBe(true); expect(kosul(["a", "b"], v)).toBe(true); expect(kosul(["a", "c"], v)).toBe(false); expect(kosul("!c", v)).toBe(true);
    const b: Beat[] = [{ t: "eger", bayrak: "c", beats: [{ t: "bekle", ms: 1 }], yoksa: [{ t: "eger", bayrak: "a", beats: [{ t: "bekle", ms: 2 }] }] }];
    expect(acBeats(b, v)).toEqual([{ t: "bekle", ms: 2 }]);
    expect(GEREK_NOT.ikna_tamam).toBeTruthy(); expect(GEREK_NOT.don_ilk).toBeTruthy();
  });
});

describe("kanıtlar finali değiştirir", () => {
  it("iki doğru kanıt kalabalığı inandırır; sofradan alınan mektup dördüncü kanıt sayılır", () => {
    expect(IKNA_ESIK).toBe(2);
    const a = yeni(); sec(a, "kanit_1_dogru"); expect(a.story.flags.ikna_tamam).toBeUndefined(); sec(a, "kanit_2_yanlis"); sec(a, "kanit_3_dogru");
    expect(ikna(a.story.flags)).toBe(2); expect(a.story.flags.ikna_tamam).toBe(a.day);
    const b = yeni(); sec(b, "sofra_mektup"); sec(b, "kanit_1_yanlis"); sec(b, "kanit_2_dogru"); expect(inandilar(b.story.flags)).toBe(true); expect(b.story.flags.ikna_tamam).toBeDefined();
    const c = yeni(); for (const f of ["kanit_1_yanlis", "kanit_2_dogru", "kanit_3_yanlis"]) sec(c, f); expect(c.story.flags.ikna_tamam).toBeUndefined();
  });
  it("'Herkese yay' DÖN ve ikna ister; kalabalığın tepkisi ikna ile değişir", () => {
    const son = SCENES.e_final.beats.filter(b => b.t === "sec").at(-1)!;
    expect(son.t === "sec" && son.secenekler.find(o => o.flag === "final_yay")!.gerek).toEqual(["don_ilk", "ikna_tamam"]);
    const inan = metinler(acBeats(SCENES.e_final.beats, f => f === "ikna_tamam")).join(" ");
    const inanma = metinler(acBeats(SCENES.e_final.beats, () => false)).join(" ");
    expect(inan).toMatch(/kılıcını yere bıraktı/); expect(inanma).not.toMatch(/kılıcını yere bıraktı/); expect(inanma).toMatch(/demeyişleri, onun yanındaydı/);
  });
  it("her doğru kanıt sonrasında bir satır ve bir kural bırakır; Kül Ana'nın dostluğu bir kez artar", () => {
    for (const id of ["e_sonra_ertele", "e_sonra_hesap", "e_sonra_yay"]) {
      const bos = metinler(acBeats(SCENES[id].beats, () => false)).length;
      for (const k of ["kanit_1_dogru", "kanit_2_dogru", "kanit_3_dogru"]) expect(metinler(acBeats(SCENES[id].beats, f => f === k)).length, `${id} ${k}`).toBe(bos + 1);
      expect(metinler(acBeats(SCENES[id].beats, f => f === "ikna_tamam")).join(" ")).toMatch(/meclisi yargıladı/);
    }
    const s = yeni(); sec(s, "kanit_3_dogru"); const d0 = s.dost?.kulana ?? 0; sec(s, "final_hesap"); expect(s.dost!.kulana).toBeGreaterThan(d0);
    const d1 = s.dost!.kulana; sec(s, "final_hesap"); expect(s.dost!.kulana).toBe(d1);
  });
});

describe("büyük seçimler finalde ve sonrasında görünür", () => {
  it("Bölüm 3'ün, Gece Kedileri'nin, Sarnıç Okulu'nun ve Taşpınar'ın her seçimi sonradan bir sahnede geri döner", () => {
    const geri = egerBayraklari(["e_final", "e_sonra_ertele", "e_sonra_hesap", "e_sonra_yay", "a_koy", "a_ocak", "e_kayit", "e_kanit"]);
    for (const f of [...Object.keys(ANA_SECIM), "gk_derya", "gk_selim", "so_affet", "so_kov", "so_alev", "so_birak", "fi_acik", "fi_gizli", "fi_gosteri", "ikna_tamam"]) expect(geri.has(f), f).toBe(true);
  });
  it("yeni seçimler hikâye sayfası sahnesinde (seçim kaydedilir) ve kazancı var", () => {
    const sahneler = new Set(CHAPTERS.flatMap(c => c.milestones).map(m => m.scene));
    for (const id of ["a_sofra", "a_koy", "a_ses"]) {
      expect(sahneler.has(id), id).toBe(true);
      const flags = hepsi(SCENES[id].beats).flatMap(b => b.t === "sec" ? b.secenekler.map(o => o.flag) : []);
      expect(flags.length, id).toBe(2); for (const f of flags) expect(ANA_SECIM[f], f).toBeTruthy();
    }
    const s = yeni(); expect(sec(s, "sofra_sus")).toMatch(/Gülizar/); expect(sec(s, "sofra_sus")).toBeUndefined();   // bir kez işlenir
  });
  it("sonrası notu final yolunu ve kanıtları anlatır", () => {
    const s = yeni(); expect(finalOzet(s)).toBeUndefined();
    s.story.flags.final_yay = 1; expect(finalYol(s.story.flags)).toBe("yay"); expect(finalOzet(s)).toMatch(/%15/);
    s.story.flags.kanit_1_dogru = 1; expect(finalOzet(s)).toMatch(/%10/); expect(finalOzet(s)).not.toMatch(/%15/);
    expect(CHAPTERS.flatMap(c => c.milestones).find(m => m.id === "e_sonra")!.notFn).toBe(finalOzet);
  });
});

describe("sonrasının kuralları", () => {
  it("ertele borcu yavaş eritir, rün kanıtı hızlandırır; yay borcu yarıya yazar; kendi hesabın kurtları bir kademe geciktirir", () => {
    const e = yeni(); e.borc = 5; e.story.flags.final_ertele = 1; borcGun(e); expect(e.borc).toBeCloseTo(4.75);
    e.story.flags.kanit_2_dogru = 1; borcGun(e); expect(e.borc).toBeCloseTo(4.25);
    const once = yeni(); once.borc = 5; borcGun(once); expect(once.borc).toBeCloseTo(4.5);   // finalden önce kural aynı
    const y = yeni(); borcEkle(y, 4); expect(y.borc).toBe(4); y.borc = 0; y.story.flags.final_yay = 1; borcEkle(y, 4); expect(y.borc).toBe(2);
    const h = yeni(); h.borc = 9; expect(borcKurtVar(h)).toBe(true); h.story.flags.final_hesap = 1; expect(borcKurtVar(h)).toBe(false); h.borc = 16; expect(borcKurtVar(h)).toBe(true);
  });
  it("pazar: kayıt kanıtı Lonca payını kaldırır, kayıtsız yay pahalılaştırır", () => {
    const fiyat = (f: Record<string, number>) => { const s = yeni(); Object.assign(s.story.flags, f); return buyPrice(s, "taspinar", "kumas"); };
    const p0 = fiyat({});
    expect(fiyat({ kanit_1_dogru: 1 })).toBe(p0);   // finalden önce etkisi yok
    expect(fiyat({ final_hesap: 1, kanit_1_dogru: 1 })).toBeLessThan(p0);
    expect(fiyat({ final_yay: 1 })).toBeGreaterThan(p0);
    expect(fiyat({ final_yay: 1, kanit_1_dogru: 1 })).toBeLessThan(p0);
  });
});

describe("Bölüm 3", () => {
  it("8 görev; Bölüm 2'den uzun; yeni görevler eğriyi kaydırmaz", () => {
    const b = (n: number) => GOREVLER.filter(g => g.bolum === n).length;
    expect(b(3)).toBe(8); expect(b(3)).toBeGreaterThan(b(2));
    expect(GOREVLER.filter(g => g.bolum === 3).map(g => g.tas)).toEqual(["a_gecit", "a_iceride", "a_sofra", "a_koy", "a_merdiven", "a_anne", "a_ses", "a_ocak"]);
  });
});
