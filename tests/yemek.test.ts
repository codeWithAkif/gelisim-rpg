// Yemek: öğün saatleri, tok tutma, enerji ve açlık çarpanı, tarif, ocak, kamp, pişirme, bozulma (engine/yemek.ts).
import { describe, it, test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { ye, yor, aciktir, ogunVakti, tokMu, atlananOgun, TOKLUK, tarifOgren, ogrenilebilir, pisirebilir, pisir, kampKur, ocakBurada, bozulmaGunu, mutfakOf, KALITE, yiyecekTuru } from "../src/engine/yemek";
import { sleep } from "../src/engine/progression";
import { TARIFLER, KAMP } from "../src/content/yemek";
import { GAME_ITEMS, MARKETS, NPCS } from "../src/content/world";
import { NPC_PLACE } from "../src/content/map";
import { CHAPTERS } from "../src/content/story";
import { COLLECTIBLES } from "../src/content/explore";

const saat = (s: GameState, h: number, m = 0) => { s.minute = h * 60 + m - 360; };
const yeni = () => { const s = newGame(cfg, 5); s.introDone = true; s.inventory = {}; return s; };

describe("öğünler ve tokluk", () => {
  it("öğün vakitleri: kahvaltı 07–10, öğle 11:30–13:30, akşam 17:30–20", () => {
    const s = yeni();
    saat(s, 8); expect(ogunVakti(s)?.id).toBe("kahvalti");
    saat(s, 12, 15); expect(ogunVakti(s)?.id).toBe("ogle");
    saat(s, 18); expect(ogunVakti(s)?.id).toBe("aksam");
    saat(s, 15); expect(ogunVakti(s)).toBeUndefined();
  });
  it("ham yiyecek atıştırmadır: çabuk acıktırır, enerjiyi hızlı bitirir; besleyici öğün tersine", () => {
    const harca = (id: string) => { const s = yeni(); saat(s, 8); s.inventory[id] = 1; s.energy = 100; s.satiety = 50; ye(s, id); const e = s.energy, a = s.satiety; yor(s, 20); aciktir(s, 10); return { enerji: e - s.energy, aclik: a - s.satiety, tur: s.mide!.tur }; };
    const ekmek = harca("ekmek"), cilbir = harca("y_cilbir");
    expect(ekmek.tur).toBe("atistirma"); expect(cilbir.tur).toBe("besleyici");
    expect(ekmek.enerji).toBeGreaterThan(20); expect(cilbir.enerji).toBeLessThan(20);
    expect(ekmek.aclik).toBeGreaterThan(cilbir.aclik * 2);
  });
  it("tok tutma süresi geçince çarpan biter; atıştırma öğünü bozmaz", () => {
    const s = yeni(); saat(s, 8); s.inventory = { y_tarhana: 1, ekmek: 1 };
    ye(s, "y_tarhana"); ye(s, "ekmek");
    expect(s.mide!.tur).toBe("besleyici");
    s.minute += TOKLUK.besleyici.tutma + 30; expect(tokMu(s)).toBe(false);
  });
  it("öğün vaktinin dışında pişmiş yemek bir kademe düşer; öğün atlanınca acıkma hızlanır", () => {
    const s = yeni(); saat(s, 15); s.inventory = { y_cilbir: 1 };
    const r = ye(s, "y_cilbir")!; expect(r.tur).toBe("ogun"); expect(r.dusuruldu).toBe(true);
    const t = yeni(); saat(t, 14); expect(atlananOgun(t)?.id).toBe("ogle");
    t.inventory = { y_mercimek: 1 }; saat(t, 12); ye(t, "y_mercimek"); saat(t, 14); expect(atlananOgun(t)).toBeUndefined();
  });
});

describe("tarif, ocak, kamp, pişirme", () => {
  it("tarifi öğretenin yanında, hikâyede o sayfadan sonra öğrenirsin", () => {
    const s = yeni(); s.location = "koy_meydani";
    expect(ogrenilebilir(s).map(t => t.id)).not.toContain("bazlama");
    s.story.reached.push("t_firin");
    expect(ogrenilebilir(s).map(t => t.id)).toContain("bazlama");
    expect(tarifOgren(s, "bazlama")).toBe(true); expect(ogrenilebilir(s).map(t => t.id)).not.toContain("bazlama");
  });
  it("ocak yoksa kamp kur: odun ve çakmaktaşı ister; kamp ateşinde tarifin kabı gerekir", () => {
    const s = yeni(); s.location = "koru"; mutfakOf(s).tarifler.push("bazlama"); s.inventory = { un: 2, yogurt: 1 };
    expect(pisirebilir(s, "bazlama").ok).toBe(false);
    expect(kampKur(s).ok).toBe(false);
    s.inventory.odun = KAMP.odun; s.inventory.cakmak = 1;
    expect(kampKur(s).ok).toBe(true); expect(ocakBurada(s)?.tur).toBe("kamp"); expect(s.inventory.odun).toBeUndefined();
    expect(pisirebilir(s, "bazlama").reason).toContain("sac");
    s.inventory.sac = 1; expect(pisirebilir(s, "bazlama").ok).toBe(true);
    s.minute += KAMP.yanar + 1; expect(ocakBurada(s)).toBeNull();   // ateş söndü
  });
  it("pişirince malzeme düşer, yemek çantaya girer; yanık yemek yarım porsiyon ve atıştırma sayılır", () => {
    const s = yeni(); s.location = "koy_meydani"; mutfakOf(s).tarifler.push("bazlama"); s.inventory = { un: 4, yogurt: 2 };
    const r = pisir(s, "bazlama", 0.9); if ("error" in r) throw r.error;
    expect(r.adet).toBe(3); expect(s.inventory.un).toBe(2); expect(yiyecekTuru(s, "y_bazlama")).toBe("ogun");
    const y = pisir(s, "bazlama", 0.1); if ("error" in y) throw y.error;
    expect(y.adet).toBe(1); expect(y.kalite).toBeLessThan(KALITE.olmus); expect(yiyecekTuru(s, "y_bazlama")).toBe("atistirma");
  });
  it("pişmiş yemek dayanma süresi geçince uykuda bozulur; kavurma günlerce dayanır", () => {
    const s = yeni(); s.inventory = { y_cilbir: 2, y_kavurma: 2 }; const m = mutfakOf(s); m.taze = { y_cilbir: s.day, y_kavurma: s.day };
    sleep(cfg, s); expect(s.inventory.y_cilbir).toBeUndefined(); expect(s.inventory.y_kavurma).toBe(2);
    expect(bozulmaGunu(s)).toEqual([]);
  });
});

describe("mutfak verisi", () => {
  const milestones = new Set(CHAPTERS.flatMap(c => c.milestones.map(m => m.id)));
  const satilan = new Set(Object.values(MARKETS).flatMap(m => m.items));
  const toplanan = new Set(COLLECTIBLES.map(c => c.item).filter(Boolean) as string[]);
  it("her tarifin yemeği, malzemesi, öğreteni ve açılış sayfası gerçek; malzemeler bir yerden alınır ya da toplanır", () => {
    for (const t of TARIFLER) {
      expect(GAME_ITEMS[t.yemek], t.id).toBeTruthy();
      expect(milestones.has(t.acilis), t.id + " " + t.acilis).toBe(true);
      expect(NPCS.some(n => n.id === t.ogretir), t.ogretir).toBe(true);
      expect(NPC_PLACE[t.ogretir], t.id).toBe(t.yer);
      for (const m of Object.keys(t.malzeme)) { expect(GAME_ITEMS[m], m).toBeTruthy(); expect(satilan.has(m) || toplanan.has(m), t.id + ": " + m).toBe(true); }
      // mini oyun tarifin gerçek işini yapar: eklenen her şey tarifin malzemesidir
      for (const a of t.adimlar) if (a.tur === "ekle" || a.tur === "dogra") for (const m of a.malz ?? []) expect(t.malzeme[m], `${t.id} ${a.ne}: ${m}`).toBeTruthy();
      expect(t.adimlar.length).toBeGreaterThanOrEqual(3);
    }
  });
});


import { cantaScreen } from "../src/ui/screens";
import { placeActions } from "../src/engine/actions";
import { newUnlocks } from "../src/engine/unlocks";
test("Mutfak sayfası ve yer kartı: tarif öğren, pişir, kamp", () => {
  const s = newGame(cfg, 1); s.introDone = true; s.quests.kurt = { status: "bitti", count: 1 };
  for (const m of ["suru", "iz", "t_firin"]) s.story.reached.push(m); newUnlocks(s);
  s.location = "koy_meydani";
  expect(placeActions(cfg, s, "koy_meydani").map(a => a.act)).toContain("tarif");
  const html = () => cantaScreen(cfg, s, { bagPage: "mutfak" });
  expect(html()).toContain("Henüz bir tarif bilmiyorsun");
  mutfakOf(s).tarifler.push("bazlama");
  s.inventory.un = 2; s.inventory.yogurt = 1;
  expect(html()).toContain('data-act="pisir" data-id="bazlama"');
  expect(placeActions(cfg, s, "koy_meydani").map(a => a.act)).toContain("mutfak");
  s.location = "koru"; expect(placeActions(cfg, s, "koru").map(a => a.act)).toContain("kamp");
});
