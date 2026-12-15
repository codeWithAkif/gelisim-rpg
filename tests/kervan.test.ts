// Ticaret genişlemesi: haydut yatakları, kiralık muhafız, gün gün pusu, atla kurtarma, at bakımı ve eşlik.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { arrive, planTravel } from "../src/engine/travel";
import { buyCart, planCaravan, sendCaravan, nightlyTrade, tradeOf, kurtarmaPlan, kurtarmayaGit, kurtarmaSonuc, routeAmbush } from "../src/engine/trade";
import { kampDolu, kampKalan, kampBosalt, yolDoluluk, baskinYapilir } from "../src/engine/haydut";
import { atAl, atGece, atHazir, atSat } from "../src/engine/at";
import { kervanlaGit, eslikPusuSonuc, eslikVaris, eslikKervan } from "../src/engine/kervan-eslik";
import { finishJourney, dueEvent, resolveEvent } from "../src/engine/journey";
import { AT, KAMP_DOLMA, MUHAFIZ } from "../src/content/kervan";

const B1 = ["varis", "ilk_is", "donmus_kuzu", "suru", "iz", "kivilcim", "ates_kurt", "suru_basi", "mektup"];
function trader(seed = 3, money = 600): GameState {
  const s = newGame(cfg, seed); s.introDone = true; s.story.reached = [...B1, "k_varis"]; s.money = money;
  arrive(s, "karacam"); arrive(s, "koy_meydani"); s.energy = 100; return s;
}
const nextDay = (s: GameState) => { s.day += 1; s.minute = 0; };

test("dolu haydut yatağı pusuyu sıklaştırır; boşaltılan yatak 7 gün sonra dolar", () => {
  const s = trader();
  expect(kampDolu(s, "kizilyar")).toBe(true);
  const full = routeAmbush(s, "taspinar", "karacam", false);
  kampBosalt(cfg, s, "kizilyar");
  expect(kampDolu(s, "kizilyar")).toBe(false); expect(kampKalan(s, "kizilyar")).toBe(KAMP_DOLMA);
  expect(yolDoluluk(s, "taspinar", "karacam")).toBe(0);
  expect(routeAmbush(s, "taspinar", "karacam", false)).toBeLessThan(full / 2);
  s.day += KAMP_DOLMA; expect(kampDolu(s, "kizilyar")).toBe(true);
});

test("baskın yalnız yatağın yerinde ve dolu yatakta yapılır", () => {
  const s = trader();
  expect(baskinYapilir(s, "kizilyar").reason).toMatch(/git/);
  arrive(s, "haydut_kizilyar"); expect(baskinYapilir(s, "kizilyar").ok).toBe(true);
  const money = s.money; const r = kampBosalt(cfg, s, "kizilyar"); expect(s.money).toBe(money + r.money);
  expect(baskinYapilir(s, "kizilyar").reason).toMatch(/boş/);
});

test("kiralık muhafız ücreti yolun gününe göre; gücü korumaya eklenir", () => {
  const s = trader(); buyCart(s);
  const a = planCaravan(s, "karacam", { peynir_kalibi: 4 }, []);
  const b = planCaravan(s, "karacam", { peynir_kalibi: 4 }, [], { muhafiz: 3 });
  expect(b.fee).toBe(3 * MUHAFIZ.gunluk * 2); expect(b.cost).toBe(a.cost + b.fee);
  expect(b.power).toBe(a.power + 3 * MUHAFIZ.guc);
});

test("varış yerine göre fiyat ve süre değişir", () => {
  const s = trader(); s.story.reached.push("k_defter"); arrive(s, "ayaz_mutfak"); arrive(s, "koy_meydani"); buyCart(s);
  const k = planCaravan(s, "karacam", { peynir_kalibi: 4 }, []), a = planCaravan(s, "ayazkale", { peynir_kalibi: 4 }, []);
  expect(a.days).toBeGreaterThan(k.days); expect(a.estimate).not.toBe(k.estimate);
});

test("korumasız kervan yolda basılır; atla yetişip kazanınca yük kurtulur", () => {
  let found = false;
  for (let seed = 1; seed <= 300 && !found; seed++) {
    const s = trader(seed); buyCart(s); s.money = 600;
    sendCaravan(s, "karacam", { peynir_kalibi: 8 }, []);
    nextDay(s); const rep = nightlyTrade(s);
    const b = rep.find(r => r.kind === "baskin"); if (!b) continue;
    found = true; const id = b.id;
    expect(kurtarmaPlan(s, id).reason).toMatch(/at gerekir/);
    s.at = { ad: "Doru", gun: 1, ac: 0 }; s.energy = 100;
    const p = kurtarmaPlan(s, id); expect(p.ok).toBe(true); expect(p.foes.length).toBeGreaterThanOrEqual(2);
    const m = s.minute; expect(kurtarmayaGit(s, id)).toBe(true); expect(s.minute).toBe(m + p.dakika);
    kurtarmaSonuc(s, id, true);
    nextDay(s); const out = nightlyTrade(s).find(r => r.kind === "varis")!;
    expect(out.lost).toBe(0); expect(tradeOf(s).caravans).toHaveLength(0);
  }
  expect(found).toBe(true);
});

test("basılan kervana yetişilmezse ertesi gece yağmalanır", () => {
  let found = false;
  for (let seed = 1; seed <= 300 && !found; seed++) {
    const s = trader(seed); buyCart(s); s.money = 600;
    sendCaravan(s, "karacam", { peynir_kalibi: 8 }, []);
    nextDay(s); if (!nightlyTrade(s).some(r => r.kind === "baskin")) continue;
    found = true; nextDay(s); const out = nightlyTrade(s).find(r => r.kind === "varis")!;
    expect(out.lost).toBeGreaterThan(0);
  }
  expect(found).toBe(true);
});

test("boş yataklı yolda kervan daha az kaybeder", () => {
  const run = (bos: boolean) => { let lost = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = trader(seed); buyCart(s); s.money = 600; if (bos) kampBosalt(cfg, s, "kizilyar"); s.money = 600;
      sendCaravan(s, "karacam", { peynir_kalibi: 8 }, []); nextDay(s); nextDay(s);
      lost += nightlyTrade(s).find(r => r.kind === "varis")!.lost;
    } return lost; };
  expect(run(true)).toBeLessThan(run(false) * 0.6);
});

test("at pahalı; her gece yem ister, yemsiz kalınca koşmaz, sonra kaçar", () => {
  const s = trader(4, AT.fiyat - 1);
  expect(atAl(s).ok).toBe(false);                    // Taşpınar'da ahır yok
  arrive(s, "karacam"); expect(atAl(s).reason).toMatch(/bakır/);
  s.money = AT.fiyat + AT.bakim; expect(atAl(s).ok).toBe(true); expect(s.money).toBe(AT.bakim);
  expect(atGece(s)).toBeNull(); expect(s.money).toBe(0);
  for (let i = 0; i < AT.acEnCok; i++) atGece(s);
  expect(atHazir(s)).toBe(false);
  for (let i = AT.acEnCok; i < AT.kacar; i++) atGece(s);
  expect(s.at).toBeUndefined();
  s.at = { ad: "Boz", gun: 1, ac: 0 }; expect(atSat(s).para).toBe(AT.satis);
});

test("atla yol daha kısa ve daha az yorucu", () => {
  const s = trader(); const yaya = planTravel(cfg, s, "karacam");
  s.at = { ad: "Kırat", gun: 1, ac: 0 }; const atli = planTravel(cfg, s, "karacam");
  expect(atli.minutes).toBeLessThan(yaya.minutes * 0.7); expect(atli.energy).toBeLessThan(yaya.energy * 0.5);
});

test("kervana eşlik: oyuncu kervanla yola çıkar, varınca yük satılır", () => {
  const s = trader(); buyCart(s); s.money = 600;
  const r = kervanlaGit(cfg, s, "karacam", { peynir_kalibi: 6 }, [], 0, 1000);
  expect(r.ok).toBe(true); expect(s.journey?.kervan).toBe(eslikKervan(s)!.id);
  expect(nightlyTrade(s)).toHaveLength(0);           // gece işlenmez, seninle yürür
  const pusu = s.journey!.events.find(e => e.id === "kervan_pusu");
  for (const e of s.journey!.events) if (e !== pusu) e.done = true;
  if (pusu) { const due = dueEvent(s, 1000 + s.journey!.durMs); expect(due?.def.id).toBe("kervan_pusu");
    expect(resolveEvent(cfg, s, "savas", 1000 + s.journey!.durMs).battle).toBe(true); eslikPusuSonuc(s, "won"); }
  const money = s.money; expect(finishJourney(cfg, s, 1000 + s.journey!.durMs + 10)).not.toBeNull();
  const rep = eslikVaris(s)!; expect(rep.sold).toBeGreaterThan(0); expect(s.money).toBe(money + rep.sold);
  expect(tradeOf(s).caravans).toHaveLength(0);
});

test("eşlikte pusuyu bırakmak yükün bir kısmını götürür", () => {
  const s = trader(); buyCart(s); s.money = 600;
  kervanlaGit(cfg, s, "karacam", { peynir_kalibi: 8 }, [], 0, 1000);
  expect(eslikPusuSonuc(s, "birak")).toMatch(/denk/);
  expect(Object.values(eslikKervan(s)!.cargo).reduce((a, b) => a + b, 0)).toBeLessThan(8);
});

test("pusudan kaçış: yolun tehlikesi geçidin zorluğu; sağlam varırsan yük kurtulur, yakalanırsan çoğu gider", async () => {
  const { kacisSeviyesi, kacisKaybi } = await import("../src/engine/kervan-eslik");
  const s = trader(); buyCart(s); s.money = 600;
  expect(kervanlaGit(cfg, s, "karacam", { peynir_kalibi: 8 }, [], 0, 1000).ok).toBe(true);
  expect(kacisSeviyesi(s)).toBeGreaterThanOrEqual(1); expect(kacisSeviyesi(s)).toBeLessThanOrEqual(5);
  expect(kacisKaybi(true, 100)).toBe(0); expect(kacisKaybi(true, 40)).toBeLessThan(kacisKaybi(false, 40));
  expect(eslikPusuSonuc(s, "kac", { vardi: true, yuk: 100 })).toMatch(/sağlam/);
  expect(Object.values(eslikKervan(s)!.cargo).reduce((a, b) => a + b, 0)).toBe(8);
  eslikPusuSonuc(s, "kac", { vardi: false, yuk: 0 });
  expect(Object.values(eslikKervan(s)!.cargo).reduce((a, b) => a + b, 0)).toBe(3);
  // olay seçeneği: kaç, arayüze kaçışı oynatmasını söyler
  const { TRAVEL_EVENTS } = await import("../src/content/travel-events");
  expect(TRAVEL_EVENTS.find(e => e.id === "kervan_pusu")!.choices.map(c => c.id)).toContain("kac");
});
