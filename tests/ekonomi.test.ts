// Ekonomi: iyi oynayan daha çok kazanır, oturup beklemek oynamaktan az getirir, kervan riski görünür, geç oyunda para güce dönüşür.
// Bantlar bozulursa denge değişmiştir: docs/modlar.md "Ekonomi" ile birlikte güncelle.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { GOREVLER } from "../src/engine/curve";
import { QUESTS } from "../src/content/world";
import { PAPERS } from "../src/content/trade";
import { basariPayi, bonusMoney, BASARI } from "../src/engine/encounter";
import { partner, ortakBeklenen, ortakOran } from "../src/engine/finance";
import { planCaravan, tradeOf, beklenenKar } from "../src/engine/trade";
import { ustaIsi, ustaYapilir, ustaPay, USTA_KADEME } from "../src/engine/usta";
import { honeMul } from "../src/engine/gear";

const kadar = (s: GameState, tas: string) => { for (const g of GOREVLER) { s.story.reached.push(g.tas); if (g.tas === tas) break; } };

test("savaşın temizliği ödülü ölçekler: temiz iş fazlasını, ucu ucuna azını alır; ödülün en az 1 bakırı kalır", () => {
  expect(basariPayi(3, 0.05)).toBeGreaterThanOrEqual(2);          // küçük ödülde de fark hissedilir
  expect(basariPayi(12, 0.3)).toBeGreaterThan(0);
  expect(basariPayi(12, 0.6)).toBe(0);
  expect(basariPayi(12, 0.9)).toBeLessThan(0);
  expect(3 + basariPayi(3, 0.95)).toBeGreaterThanOrEqual(1);
  expect(basariPayi(0, 0.05)).toBe(0);                             // parasız iş parasız kalır
  const temiz = bonusMoney(10, { night: false, extraFoes: 0, kayip: 0.1 }), zor = bonusMoney(10, { night: false, extraFoes: 0, kayip: 0.9 });
  expect(temiz - zor).toBeGreaterThanOrEqual(6);
  expect(BASARI[0].en).toBe(0.15); expect(BASARI[1].en).toBe(0.4);  // harabe "Temiz savunma" ile aynı eşikler
});

test("ortaklık: oturup beklemek oynayarak yapılan ticaretten az getirir; dostluk getiriyi artırır", () => {
  const s = newGame(cfg, 3); kadar(s, "k_varis"); s.quests.kervan = { status: "bitti", count: 1 };
  const p = partner("kervan")!;
  s.dost = { selim: 0 }; const az = ortakBeklenen(s, p); s.dost = { selim: 10 }; const cok = ortakBeklenen(s, p);
  expect(cok).toBeGreaterThan(az); s.dost = { selim: 5 };
  const pasif = ortakBeklenen(s, p) * p.max;                       // en çok parayla, günde
  // tek arabalık Taşpınar → Karaçam deri seferi, iki muhafızla
  s.location = "koy_meydani"; s.story.flags.v_karacam = 1; s.money = 5000; tradeOf(s).carts = 1;
  let aktif = 0; for (let d = 1; d <= 30; d++) { s.day = d; const pl = planCaravan(s, "karacam", { deri_denk: 8 }, [], { muhafiz: 2 }); expect(pl.ok).toBe(true); aktif += pl.beklenen / pl.days; }
  aktif /= 30;
  expect(pasif).toBeLessThan(aktif);
  expect(pasif).toBeGreaterThan(0);
  expect(ortakOran(s, p)).toBeLessThan(p.rate * 1.41);
});

test("kervan planı pusuyu hesaba katar: korumasız ilk sefer ancak başa baş, muhafızla kârlı", () => {
  const s = newGame(cfg, 3); kadar(s, "k_varis"); s.location = "koy_meydani"; s.story.flags.v_karacam = 1; s.money = 5000; tradeOf(s).carts = 1;
  let yok = 0, var_ = 0, saf = 0;
  for (let d = 1; d <= 30; d++) { s.day = d; const a = planCaravan(s, "karacam", { deri_denk: 8 }, []); const b = planCaravan(s, "karacam", { deri_denk: 8 }, [], { muhafiz: 2 }); yok += a.beklenen; var_ += b.beklenen; saf += a.estimate - a.cost; }
  expect(yok / 30).toBeLessThan(saf / 30 * 0.6);
  expect(var_).toBeGreaterThan(yok);
  expect(beklenenKar({ estimate: 100, cost: 80, ambush: 0, power: 0, need: 0 })).toBe(20);
});

test("usta işi: geç oyunda para kalıcı silah gücüne döner, kademeler hikâyeyle açılır", () => {
  const s = newGame(cfg, 5); s.location = "demirhane"; s.money = 2000; s.equipped.weapon = "el_yapimi_bicak"; s.inventory.el_yapimi_bicak = 1;
  expect(ustaYapilir(s).ok).toBe(false);                           // Karaçam'dan önce yok
  kadar(s, "k_varis"); const h0 = honeMul(s);
  expect(ustaIsi(s).ok).toBe(true); expect(ustaIsi(s).ok).toBe(false);   // ikinci kademe Kar geçidinden sonra
  expect(honeMul(s)).toBeCloseTo(h0 + 0.05, 5);
  kadar(s, "e_kayit"); while (ustaIsi(s).ok); expect(ustaPay(s)).toBeCloseTo(0.2, 5);
  expect(2000 - s.money).toBe(USTA_KADEME.reduce((a, k) => a + k.fiyat, 0));
});

test("bantlar: Bölüm 1 görev parası kıt, belgeler görev parasıyla alınamaz (ticaret ve ortaklık gerekir)", () => {
  const b1 = new Set(["mesaj", "agil_nobet", "kurt", "annenin_izi", "kurt_izi", "kopek", "donmus_av", "akyele"]);
  const b1Para = QUESTS.filter(q => b1.has(q.id) || q.id.startsWith("t_") || q.id.startsWith("b_") || q.id === "ates_gece").reduce((a, q) => a + (q.rewards.money ?? 0), 0);
  expect(b1Para).toBeGreaterThan(60); expect(b1Para).toBeLessThan(120);
  const tumu = QUESTS.reduce((a, q) => a + (q.rewards.money ?? 0), 0);
  expect(PAPERS.filter(p => p.id === "berat" || p.id === "cizelge").reduce((a, p) => a + p.cost, 0)).toBeGreaterThan(tumu);
});
