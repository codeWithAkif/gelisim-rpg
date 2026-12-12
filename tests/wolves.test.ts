// Kurtların hikâyesi: zincir açılır, sonu vardır, kadim eşyalar güçte sıçrama yapar.
import { GOREVLER } from "../src/engine/curve";
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { questList, acceptQuest, completeQuest, walkQuest, teslimBurada, teslimEt } from "../src/engine/quests";
import { grantRelic, hasRelic } from "../src/engine/relics";
import { createBattle, player, enemies, playerAttack, enemyTurn, dist, moraleCheck, KACIS, DONUS_TUR } from "../src/engine/combat";
import { QUESTS, MAPS, ENEMIES } from "../src/content/world";
import { RELICS } from "../src/content/relics";

const status = (s: GameState, id: string) => questList(s).find(q => q.def.id === id)?.status ?? "kilitli";

test("kurt zinciri: izler → donmuş karaca → Akyele; sonunda devriye biter", () => {
  const s = newGame(cfg, 1); s.minute = 0; s.day = 30; s.story.reached.push("t_fisilti");
  for (const q of ["mesaj", "kurt", "annenin_izi"]) s.quests[q] = { status: "bitti", count: 1 };
  expect(status(s, "kurt_izi")).toBe("yeni");
  expect(status(s, "akyele")).toBe("kilitli");
  expect(status(s, "devriye")).toBe("yeni");
  acceptQuest(s, "kurt_izi"); const r1 = walkQuest(cfg, s, "kurt_izi");
  expect("error" in r1).toBe(false);
  if (!("error" in r1)) { expect(r1.after).toMatch(/donmuş bir karaca/); expect(Object.keys(r1.gains)).toContain("iz_surme"); expect(r1.money).toBeGreaterThan(0); }
  acceptQuest(s, "donmus_av"); walkQuest(cfg, s, "donmus_av");
  s.story.reached.push("t_hazirlik");
  expect(status(s, "akyele")).toBe("yeni");
  const ates = s.attrs.ates.level;
  acceptQuest(s, "akyele"); const r = completeQuest(cfg, s, "akyele");
  expect(r.relics.map(x => x.id).sort()).toEqual(["akyele_disi"]);
  expect(s.attrs.ates.level).toBeCloseTo(ates, 5);           // kor taşı hikâye sahnesinde verilir
  expect(s.journal.kurt).toEqual(expect.arrayContaining(["boyun", "burun", "arka_bacak"]));
  expect(status(s, "devriye")).toBe("bitti");                     // sürü dağıldı
  // Akyele koruda yenildi; ödülü köy meydanında Esme verir (teslim)
  expect(r.teslim?.kim).toBe("Muhtar Esme"); expect(s.inventory.kurt_postu ?? 0).toBe(0);
  s.location = "koy_meydani"; expect(teslimBurada(s)).toEqual(["akyele"]);
  const t = teslimEt(cfg, s, "akyele")!; expect(t.money).toBeGreaterThan(0); expect(teslimBurada(s)).toEqual([]);
  expect(s.inventory.kurt_postu).toBe(1);
});

test("her görev bir şey kazandırır", () => {
  for (const q of QUESTS) {
    const r = q.rewards;
    expect(Object.keys(r.items ?? {}).length + (r.money ?? 0) + Object.keys(r.gains ?? {}).length + (r.relics ?? []).length, q.id).toBeGreaterThan(0);
  }
});

test("kadim eşya bir kez verilir; etkisi seviyeye doğrudan eklenir", () => {
  const s = newGame(cfg, 2); const m = s.attrs.mekansal.level;
  expect(grantRelic(cfg, s, "olcer_pusulasi")).not.toBeNull();
  expect(grantRelic(cfg, s, "olcer_pusulasi")).toBeNull();
  expect(hasRelic(s, "olcer_pusulasi")).toBe(true);
  expect(s.attrs.mekansal.level).toBeCloseTo(m + RELICS.olcer_pusulasi.boosts.mekansal, 5);
});

test("Akyele hazırlıksız başlangıç karakteri için çok zor, gelişmiş karakter için yenilebilir", () => {
  expect(MAPS.in.enemies.length).toBeGreaterThanOrEqual(3);
  const rate = (prep: (s: GameState) => void, q = 0) => {   // q: küçük oyunların (kesik ve kaçış) ortalama sonucu
    let w = 0; const n = 150;
    for (let seed = 1; seed <= n; seed++) {
      const s = newGame(cfg, seed); for (const g of GOREVLER) { s.story.reached.push(g.tas); if (g.tas === "kopek") break; } prep(s);   // Akyele'nin gerçek yeri: Bölüm 1 sonu
      const b = createBattle(cfg, s, "in", ["akyele", "kurt", "kurt"], seed * 17);
      for (let g = 0; b.phase === "player" && g < 120; g++) {
        const p = player(b); const e = enemies(b).sort((a, c) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, c.x, c.y))[0];
        if (dist(p.x, p.y, e.x, e.y) === 1) playerAttack(cfg, s, b, e, undefined, "normal", q || undefined);
        if (b.phase === "player") { b.dodgeQ = q || undefined; enemyTurn(cfg, s, b); }
      }
      if (b.phase === "won") w++;
    }
    return w / n;
  };
  const novice = rate(() => {});
  const veteran = rate(s => { s.equipped = { weapon: "el_yapimi_bicak", armor: "temiz_giysi" }; for (const k of ["kilic", "refleks", "kardiyo", "ust_govde", "agri"]) s.attrs[k].level += 20; });
  const kopekli = rate(s => { s.equipped = { weapon: "el_yapimi_bicak", armor: "temiz_giysi" }; for (const k of ["kilic", "refleks", "kardiyo", "ust_govde", "agri"]) s.attrs[k].level += 20; s.pet = { id: "kopek", name: "Karabaş", bond: 30 }; }, 0.75); expect(novice).toBeLessThan(0.15);
  // gerçekçi kurt (oyuncu isteği): üç kurda karşı yalnız bıçakla durulmaz; gelişmiş karakter köpeği ve orta iyi küçük oyunlarla ucu ucuna yener
  // 0.1.255 (oyuncu isteği): açığı bulan vuruş ve iyi kaçış artık belirgin fark eder; orta oynayan (0,4) hâlâ çoğunlukla düşer
  const kopekliOrta = rate(s => { s.equipped = { weapon: "el_yapimi_bicak", armor: "temiz_giysi" }; for (const k of ["kilic", "refleks", "kardiyo", "ust_govde", "agri"]) s.attrs[k].level += 20; s.pet = { id: "kopek", name: "Karabaş", bond: 30 }; }, 0.4);
  expect(veteran).toBeGreaterThanOrEqual(novice); expect(kopekli).toBeGreaterThan(0.08); expect(kopekli).toBeLessThan(0.8); expect(kopekliOrta).toBeLessThan(kopekli); expect(kopekliOrta).toBeLessThan(0.5);
});

test("kaçan kurt sürü dövüşürken bir kez döner, bu kez kaçmaz", () => {
  const s = newGame(cfg, 5); s.minute = 22 * 60;
  const b = createBattle(cfg, s, "mera", ["kurt", "kurt"], 11);
  const [k1, k2] = enemies(b);
  k1.hp = Math.floor(k1.maxHp * 0.3); k1.scared = true; moraleCheck(b, k1);
  expect(k1.fled).toBe(true); expect(k1.donus).toBe(b.turn + DONUS_TUR);
  for (let i = 0; i <= DONUS_TUR && b.phase === "player"; i++) { player(b).hp = 99; enemyTurn(cfg, s, b); }
  expect(k1.fled).toBe(false); expect(k1.dondu).toBe(true); expect(b.log.join(" ")).toMatch(/sürüsüne döndü/);
  k1.hp = 1; expect(moraleCheck(b, k1)).toBe(""); expect(k1.fled).toBe(false);   // ikinci kez kaçmaz
  // sürüden kimse kalmadıysa dönüş yok: savaş biter
  const b2 = createBattle(cfg, s, "mera", ["kurt"], 12); const t = enemies(b2)[0];
  t.hp = 2; moraleCheck(b2, t); enemyTurn(cfg, s, b2); expect(b2.phase).toBe("won");
  void k2;
});

test("ateşten ürken kurt altıgen savaşta ve barikatta aynı eşikte kaçar", () => {
  expect(KACIS.urkmus).toBeLessThanOrEqual(0.5); expect(KACIS.olagan).toBeLessThan(KACIS.urkmus); expect(KACIS.kesik).toBeLessThanOrEqual(0.15);
});

import { KANAMA, ARKADAN, kanamaPayi, zirhliIsirik } from "../src/engine/curve";
import { arkadanMi, yaslandi } from "../src/engine/combat";
test("gerçekçi kurt: ısırık kanatır, zırh kanamayı keser ve ısırığı en çok yarıya indirir", () => {
  expect(kanamaPayi(0)).toBe(KANAMA.isirik); expect(kanamaPayi(6)).toBe(0);
  expect(zirhliIsirik(6, 0)).toBe(6); expect(zirhliIsirik(6, 11)).toBe(3); expect(zirhliIsirik(5, 1)).toBe(4);
  const s = newGame(cfg, 4); s.minute = 22 * 60;
  const b = createBattle(cfg, s, "mera", ["kurt"], 3); const p = player(b); const k = enemies(b)[0];
  p.kanama = 3; const hp = p.hp; k.x = 0; k.y = 0; k.stunned = 5;   // kurt uzakta ve sersem: yalnız kanama işler
  enemyTurn(cfg, s, b); expect(p.hp).toBe(hp - 1); expect(p.kanama).toBe(2);
});
test("gerçekçi kurt: iki yandan saran kurt arkadan dalar, ağaca yaslanan oyuncuya dalamaz", () => {
  const s = newGame(cfg, 4); s.minute = 22 * 60;
  const b = createBattle(cfg, s, "mera", ["kurt", "kurt"], 3); const p = player(b); const [a, c] = enemies(b);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) b.tiles[y][x] = "cayir";
  p.x = 4; p.y = 4; a.x = 3; a.y = 4; c.x = 5; c.y = 4;            // sol ve sağ: yan yana değiller
  expect(yaslandi(b)).toBe(false); expect(arkadanMi(b, a)).toBe(true);
  c.x = 3; c.y = 3; expect(dist(a.x, a.y, c.x, c.y)).toBe(1); expect(arkadanMi(b, a)).toBe(false);   // yan yana: biri önden
  c.x = 5; c.y = 4; b.tiles[5][4] = "agac"; expect(yaslandi(b)).toBe(true); expect(arkadanMi(b, a)).toBe(false);
  expect(ARKADAN.isabet).toBeGreaterThan(0); expect(ARKADAN.hasar).toBeGreaterThan(1);
});
test("küçük oyun payı: kusursuz kesik kurdu sindirir, zayıf noktadan geçen kesik sersemletir", () => {
  const s = newGame(cfg, 4); s.minute = 22 * 60;
  for (let seed = 1; seed < 40; seed++) {
    const b = createBattle(cfg, s, "mera", ["kurt"], seed); const p = player(b); const k = enemies(b)[0]; k.hp = k.maxHp = 200;
    const [nx, ny] = [p.x + 1 < b.w ? p.x + 1 : p.x - 1, p.y]; k.x = nx; k.y = ny;
    const r = playerAttack(cfg, s, b, k, undefined, "normal", 1.25);
    if (r?.hit) { expect(k.sindi).toBe(true); expect(k.stunned).toBe(1); expect(r.text).toMatch(/Sersemledi/); return; }
  }
  throw new Error("hiç isabet olmadı");
});
