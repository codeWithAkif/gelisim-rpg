// Bütün oyunun para akışı (tools/para-akisi.ts): oyun baştan sona bütçe olarak oynanır; harabe ve nöbet botla gerçekten oynanır.
// Bantlar: hiçbir bölümde meteliksiz kalınmaz, para hiçbir bölümde her şeye yetmez, iyi oynayan her bölümde daha çok kazanır.
// Bantlar bozulursa denge değişmiştir: `npx vite-node tools/ekonomi.ts` ile tabloya bak, docs/modlar.md "Ekonomi" ile birlikte güncelle.
import { test, expect, beforeAll } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { paraAkisi, toplam, type Satir, type Beceri } from "../tools/para-akisi";
import { kampBosalt } from "../src/engine/haydut";
import { createNobet, stepNobet, nobetSite } from "../src/engine/nobet";
import { buy } from "../src/engine/inventory";
import { MARKETS } from "../src/content/world";
import { PARTNERS, ortakBeklenen } from "../src/engine/finance";

const r = {} as Record<Beceri, Satir[]>;
// üç oyuncuyla bütün oyunu oynatmak tek başına ~9 sn sürer; kancanın varsayılan 10 sn sınırı tam koşuda aşılıyordu (yayın 206)
beforeAll(() => { for (const b of ["zayif", "orta", "iyi"] as Beceri[]) r[b] = paraAkisi(b); }, 60_000);
const harcama = (x: Satir) => Object.entries(x.gider).filter(([k]) => !["yaşam", "eğitim (sofra)", "ortaklık (yatırım)"].includes(k)).reduce((a, [, v]) => a + v, 0);
const aktif = (x: Satir) => ["görev", "harabe", "nöbet", "haydut", "tekrar işi", "kervan"].reduce((a, k) => a + (x.gelir[k] ?? 0), 0);

test("meteliksiz kalınmaz: zorunlu belge için ek gün beklenmez, ekmeğe para kalmayan gün yok denecek kadar az", () => {
  for (const b of ["zayif", "orta", "iyi"] as Beceri[]) for (const x of r[b]) {
    expect(x.bekleme, `${b} bölüm ${x.bolum} belge bekleme`).toBeLessThanOrEqual(3);
    expect(x.ac, `${b} bölüm ${x.bolum} parasız gün`).toBeLessThanOrEqual(3);
  }
});

test("para her şeye yetmez: Bölüm 2'den sonra her oyuncunun alamadığı bir şey kalır; iyi oynayan bile bütün listeyi bitiremez", () => {
  for (const b of ["zayif", "orta", "iyi"] as Beceri[]) for (const x of r[b].filter(y => y.bolum >= 2)) expect(x.kalan.length, `${b} bölüm ${x.bolum}`).toBeGreaterThan(0);
  const bitti = (b: Beceri) => r[b].reduce((a, x) => a + harcama(x), 0);
  const istek = r.orta.reduce((a, x) => a + x.istekToplam, 0);
  expect(bitti("iyi")).toBeGreaterThan(bitti("orta")); expect(bitti("orta")).toBeGreaterThan(bitti("zayif"));
  expect(bitti("orta") / istek).toBeGreaterThan(0.3); expect(bitti("orta") / istek).toBeLessThan(0.8);   // zırh mı usta mı: orta oyuncu seçmek zorunda
  expect(bitti("iyi") / istek).toBeLessThan(0.95);
});

test("parayla yüzülmez: bölüm sonunda kalan para bir sonraki bölümün isteklerinin yarısını geçmez", () => {
  for (const b of ["zayif", "orta", "iyi"] as Beceri[]) for (let i = 0; i < r[b].length - 1; i++)
    expect(r[b][i].sonda, `${b} bölüm ${r[b][i].bolum}`).toBeLessThan(r[b][i + 1].istekToplam * 0.5);
  // alacak şey varken para boşta durmaz: cepteki para, biriktirilen sıradaki isteği rahatça karşılayacak kadar birikmez
  for (const b of ["zayif", "orta", "iyi"] as Beceri[]) for (const x of r[b]) if (x.siradaki) expect(x.sonda, `${b} bölüm ${x.bolum}`).toBeLessThan(x.siradaki + 40);
});

test("beceri ödülü her bölümde: iyi oynayan her bölümde zayıftan en az 1,5 kat kazanır; savaşın temizliği her bölümde işler", () => {
  for (let i = 0; i < 4; i++) {
    const z = r.zayif[i], o = r.orta[i], y = r.iyi[i];
    expect(toplam(y.gelir), `bölüm ${y.bolum}`).toBeGreaterThan(toplam(z.gelir) * 1.5);
    expect(toplam(o.gelir), `bölüm ${y.bolum}`).toBeGreaterThan(toplam(z.gelir));
    expect(y.temizlik, `bölüm ${y.bolum} iyi temizlik`).toBeGreaterThan(0);
    expect(z.temizlik, `bölüm ${y.bolum} zayıf temizlik`).toBeLessThanOrEqual(0);
  }
});

test("oturup beklemek oynamaktan az getirir: ortaklık geliri her bölümde oynayarak kazanılanın yarısından az", () => {
  for (const b of ["orta", "iyi"] as Beceri[]) for (const x of r[b]) expect(x.gelir["ortaklık"] ?? 0, `${b} bölüm ${x.bolum}`).toBeLessThan(aktif(x) * 0.5);
  // en iyi durumda bile (dostluk 10, risk yarıda, en çok parayla) bütün ortaklıklar iyi oyuncunun Bölüm 4'te oynayarak günde kazandığından az getirir
  const s = newGame(cfg, 3); s.dost = { selim: 10, hasan: 10, kemal: 10, yaren: 10 }; s.quests.akyele = s.quests.lonca_defteri = { status: "bitti", count: 1 };
  const pasif = PARTNERS.reduce((a, p) => a + ortakBeklenen(s, p) * p.max, 0); const b4 = r.iyi[3];
  expect(pasif).toBeLessThan(aktif(b4) / b4.gun);
});

test("temiz baskın: haydut yatağının kesesi görev savaşlarıyla aynı kuralla ölçeklenir", () => {
  const al = (kayip?: number) => { const s = newGame(cfg, 4); s.day = 9; const m0 = s.money; const x = kampBosalt(cfg, s, "kizilyar", kayip); return { para: s.money - m0, x }; };
  const duz = al(), temiz = al(0.05), zor = al(0.9);
  expect(temiz.para).toBeGreaterThan(duz.para); expect(zor.para).toBeLessThan(duz.para);
  expect(temiz.x.basari).toBe("Temiz iş"); expect(temiz.x.text).toContain("Temiz iş"); expect(duz.x.basari).toBeUndefined();
});

test("temiz dalga: nöbette beş dalgalık kese, o dalgalarda kulenin aldığı yaraya göre ölçeklenir", () => {
  const kese = (yara: number) => {
    const s = newGame(cfg, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "yayla";
    const n = createNobet(cfg, s, nobetSite("yayla")!, 5); n.prep = false; n.wave = 10; n.waveLeft = 0; n.foes = []; n.rewarded = 5; n.stats.dmgTaken = yara * n.maxHp; n.dmgMark = 0;
    stepNobet(s, n, 0.05); return n.loot.money;
  };
  expect(kese(0.05)).toBeGreaterThan(kese(0.6)); expect(kese(0.6)).toBeGreaterThan(kese(1.2));
});

test("Ayazkale'de para harcanacak yer var: kapı önü tezgâhı soğuğa göre kuşam satar", () => {
  expect(MARKETS.ayazkale.items).toEqual(expect.arrayContaining(["kurk_kalpak", "kar_cizmesi"]));
  const s = newGame(cfg, 2); s.location = "ayazkale"; s.money = 100;
  expect(buy(cfg, s, "kurk_kalpak").ok).toBe(true); expect(s.money).toBe(66);
});
