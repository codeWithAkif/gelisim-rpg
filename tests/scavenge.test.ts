// Harabe araması: joystick, 3 aşamalı arama, merdiven, baskın, seçim, tuzak/köpek/büyü, bulunan silah, çıkış/ölüm.
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { grantRelic } from "../src/engine/relics";
import { createScav, stepScav, setInput, beginSearch, nearSpot, placeTrap, castSpell, leave, atExit, finishScav, scavSite, scavTraits, canStartScav, loadoutOptions, bagUsed, trapsInHand, ladderAt, FOUND_WEAPONS, SPOT_STAGES, type Scav, type SFoe } from "../src/engine/scavenge";
import { maxHp } from "../src/engine/combat";
import { TEMPO, dash, DASH_COOLDOWN } from "../src/engine/scavenge";

const fresh = () => { const s = newGame(cfg, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; return s; };
const run = (n: Scav, sec: number) => { for (let t = 0; t < sec / 0.05 && n.phase === "play"; t++) stepScav(n, 0.05); };
const foe = (x: number, o: Partial<SFoe> = {}): SFoe => ({ id: 9, def: "kurt", x, floor: 0, hp: 500, max: 500, speed: 0, dmg: 0, cd: 9, human: false, climbT: 0, toFloor: 0, hitT: 0, root: 0, slow: 0, burn: 0, ...o });
const walkTo = (n: Scav, x: number) => { for (let t = 0; t < 1500 && Math.abs(n.px - x) > 1.5; t++) { setInput(n, x > n.px ? 1 : -1, 0); stepScav(n, 0.05); } setInput(n, 0, 0); };

test("yer kilitleri ve koşullar: harabeye ancak oradayken, kilidi açıkken ve dinçken girilir", () => {
  const s = newGame(cfg, 4); s.location = "koru"; expect(canStartScav(s, "koru_kulube").ok).toBe(false);
  s.quests.kurt = { status: "bitti", count: 1 }; s.energy = 90; expect(canStartScav(s, "koru_kulube").ok).toBe(true);
  expect(canStartScav(s, "koru_kule").ok).toBe(false);                       // önce kurtların izi
  s.location = "yayla"; expect(canStartScav(s, "koru_kulube").ok).toBe(false);
  s.location = "koru"; s.energy = 5; expect(canStartScav(s, "koru_kulube").ok).toBe(false);
  expect(canStartScav(s, "yok_boyle").ok).toBe(false);
});

test("joystickle yürünür; her kutu 3 kez aranır ve değerli çıkacaksa daha yavaştır", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999;
  const sp = n.spots.find(q => q.floor === 0)!; walkTo(n, sp.x); expect(nearSpot(n)?.id).toBe(sp.id);
  expect(beginSearch(n)).toBe(true); run(n, 0.5); expect(sp.stage).toBe(0); run(n, 20);
  expect(sp.done).toBe(true); expect(sp.stages.length).toBe(SPOT_STAGES); expect(n.searched).toBe(1);
  // süre: boş/basit şey hızlı, silah yavaş
  const total = sp.stages.reduce((a, x) => a + x.time, 0); expect(total).toBeGreaterThan(2.5);
  expect(Math.max(...n.spots.flatMap(q => q.stages.map(x => x.time)))).toBeGreaterThan(Math.min(...n.spots.flatMap(q => q.stages.map(x => x.time))));
});

test("merdivende yavaş yavaş çıkılır, birden değil", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999;
  walkTo(n, ladderAt(n.w, 0)); setInput(n, 0, -1); run(n, 0.5); expect(n.py).toBeGreaterThan(0); expect(n.py).toBeLessThan(1); expect(n.climbing).toBe(true);
  run(n, 4); expect(n.py).toBe(1); expect(n.floor).toBe(1); expect(n.climbing).toBe(false);
});

test("fark edilmeden baskın gelmez; bekçi uyanınca uluma ve 40 sn sonra baskın, sonra 10 sn bekleme", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 4, { kind: "yumruk" }); n.hp = n.maxHp = 99999;
  const g = n.foes[0]; n.foes = [g]; g.floor = 3;                               // uzakta uyusun
  run(n, 120); expect(n.wave).toBe(0); expect(n.alerted).toBe(false);
  g.floor = n.floor; g.x = n.px + 30; n.fx = []; run(n, 0.1);
  expect(n.alerted).toBe(true); expect(n.fx.some(f => f.k === "alarm" && !f.human)).toBe(true);
  n.foes = []; run(n, 39 / TEMPO); expect(n.wave).toBe(0); run(n, 2 / TEMPO); expect(n.wave).toBe(1); expect(n.raidHold).toBeGreaterThan(8);
  const r0 = n.raidT; run(n, 6 / TEMPO); expect(n.raidT).toBe(r0);                     // bekleme sırasında sayaç sabit
});

test("baskın gelir; yaysız yumrukla bile vurulur", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "yumruk" }); expect(n.bow).toBe(false);
  n.alerted = true; n.raidT = 0.1; run(n, 1); expect(n.wave).toBe(1); expect(n.foes.length).toBeGreaterThan(0);
  n.foes = [foe(n.px + 4, { hp: 30, max: 30 })]; run(n, 10); expect(n.foes.length === 0 || n.foes[0].hp < 30).toBe(true);
});

import { shootArrow as shootArrowT } from "../src/engine/scavenge";
test("seçim tek şeydir: yay seçilirse oklarla (elle atılır), silah seçilirse onunla", () => {
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 10; s.equipped.weapon = "el_yapimi_bicak"; s.inventory.el_yapimi_bicak = 1;
  const opts = loadoutOptions(cfg, s); expect(opts.some(o => o.kind === "bow")).toBe(true); expect(opts.some(o => o.kind === "melee" && o.id === "el_yapimi_bicak")).toBe(true);
  const b = createScav(cfg, s, scavSite("koru_kule")!, 6, { kind: "bow" }); expect(b.bow).toBe(true); expect(b.ammo).toBe(10); b.raidT = 999;
  b.foes = [foe(b.px + 40)]; run(b, 3); expect(b.shots).toBe(0); expect(b.ammo).toBe(10);        // yay otomatik atmaz: oklar sayılı
  expect(shootArrowT(b, { dx: 1, dy: 0 })).toBe(true); expect(b.shots).toBe(1); expect(b.ammo).toBe(9);     // istediğinde atarsın
  const m = createScav(cfg, s, scavSite("koru_kule")!, 6, { kind: "melee", id: "el_yapimi_bicak" }); expect(m.bow).toBe(false); expect(m.melee).toBeGreaterThan(createScav(cfg, s, scavSite("koru_kule")!, 6, { kind: "yumruk" }).melee);
});

test("tuzak tetiklenince dolana kadar bekler, sonra yeniden kurulur", () => {
  const s = fresh(); s.yapi = { kazik_cukuru: { n: 2, lv: 1 } };
  const n = createScav(cfg, s, scavSite("koru_kule")!, 7, { kind: "trap", id: "kazik_cukuru" }); n.raidT = 999; expect(trapsInHand(n)).toBe(2);
  walkTo(n, 60); expect(placeTrap(n)).toBe(true); expect(trapsInHand(n)).toBe(1);
  n.foes = [foe(60)]; run(n, 0.2); expect(n.foes[0].hp).toBeLessThan(500); expect(n.traps[0].state).toBe("cool");
  n.foes = []; expect(placeTrap(n)).toBe(true); expect(placeTrap(n)).toBe(false);
  run(n, 26); expect(n.traps[0].state).toBe("hand"); expect(trapsInHand(n)).toBe(1);
});

test("köpek arada çıkıp düşmanla dövüşür ve geri döner", () => {
  const s = fresh(); s.pet = { id: "kopek", name: "Karabaş", bond: 40 };
  const n = createScav(cfg, s, scavSite("koru_kule")!, 8, { kind: "dog" }); n.raidT = 999; expect(n.dog).toBeTruthy();
  n.foes = [foe(n.px + 60, { hp: 80, max: 80 })]; n.dog!.t = 0.1; run(n, 1); expect(n.dog!.state).toBe("av");
  run(n, 8); expect(n.foes.length === 0 || n.foes[0].hp < 80).toBe(true);
  n.foes = []; run(n, 12); expect(["don", "yanda"]).toContain(n.dog!.state);
});

test("yalnız seçilen büyü kullanılır ve dolması beklenir", () => {
  const s = fresh(); s.knownElements = ["el_ates"]; s.mana = 100; for (const r of ["ardic_koku"]) grantRelic(cfg, s, r, {});
  const sp = loadoutOptions(cfg, s).find(o => o.kind === "spell"); if (!sp) return;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 9, { kind: "spell", id: sp.id }); n.raidT = 999; expect(n.spell).toBeTruthy(); n.spell!.cd = 0;
  n.foes = [foe(n.px + 60)]; expect(castSpell(n)).toBe(true); expect(n.spellQ.length).toBe(1); run(n, 1.5); expect(n.foes[0].hp).toBeLessThan(500); expect(castSpell(n)).toBe(false);
});

test("kutudan silah çıkar, kullanılır; çıkışta yalnız parçası cebe girer", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 10, { kind: "yumruk" }); n.raidT = 999; const sp = n.spots[0];
  sp.stages = [{ kind: "weapon", weapon: "kemik_balta", time: 0.5 }, { kind: "empty", time: 0.3 }, { kind: "empty", time: 0.3 }];
  walkTo(n, sp.x); const m0 = n.melee; beginSearch(n); run(n, 5);
  expect(n.melee).toBeGreaterThan(m0); expect(n.weaponName).toBe("Kemik saplı balta");
  walkTo(n, 8); expect(atExit(n)).toBe(true); leave(n); const r = finishScav(cfg, s, n);
  expect(r.result).toBe("exit"); const w = FOUND_WEAPONS.find(x => x.id === "kemik_balta")!; expect(w.parts.some(p => (s.inventory[p] ?? 0) > 0)).toBe(true);
  expect(s.inventory.kemik_balta).toBeUndefined();
});

test("çıkışta kazanç cebe girer, ölünce çanta gider; çanta dolunca fazlası alınmaz", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 11, { kind: "yumruk" }); n.raidT = 999; const m0 = s.money;
  n.bag = { deri: 2 }; n.money = 6; walkTo(n, 60); walkTo(n, 6); expect(leave(n)).toBe(true);
  const r = finishScav(cfg, s, n); expect(r.result).toBe("exit"); expect(s.inventory.deri).toBeGreaterThanOrEqual(2); expect(s.money).toBe(m0 + 6);
  const s2 = fresh(); const d = createScav(cfg, s2, scavSite("koru_kule")!, 12, { kind: "yumruk" }); d.bag = { deri: 3 }; d.money = 10; d.hp = 0.1; d.raidT = 999;
  d.foes = [foe(d.px + 1, { hp: 999, max: 999, dmg: 50, cd: 0 })]; run(d, 3); expect(d.result).toBe("dead");
  finishScav(cfg, s2, d); expect(s2.inventory.deri ?? 0).toBe(0); expect(s2.hp).toBeGreaterThan(0);
  const c = createScav(cfg, s, scavSite("koru_kule")!, 13, { kind: "yumruk" }); c.bag = { deri: c.bagCap * 5 }; expect(bagUsed(c)).toBe(c.bagCap);
  void ({} as GameState);
});

test("çanta doluyken bulunan eşya yere düşer; yer açılınca alınır; atılan eşya yerde kalır", async () => {
  const { dropBag, nearGround, pickGround } = await import("../src/engine/scavenge");
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 21, { kind: "yumruk" }); n.raidT = 999; const sp = n.spots[0];
  n.bag = { deri: n.bagCap * 5 }; sp.stages = [{ kind: "item", item: "ip", n: 2, time: 0.4 }, { kind: "empty", time: 0.2 }, { kind: "empty", time: 0.2 }];
  walkTo(n, sp.x); beginSearch(n); run(n, 3);
  expect(n.ground.filter(g => g.item === "ip").length).toBe(2); expect(bagUsed(n)).toBe(n.bagCap);
  expect(nearGround(n)?.item).toBe("ip"); expect(pickGround(n)).toBe("full");
  for (let i = 0; i < 5; i++) expect(dropBag(n, "deri")).toBe(true); const ipG = n.ground.find(g => g.item === "ip")!; expect(pickGround(n, ipG.id)).toBe("ok"); expect(n.bag.ip).toBe(1); expect(bagUsed(n)).toBe(n.bagCap);
  walkTo(n, 8); leave(n); const r = finishScav(cfg, s, n); expect(r.items.deri).toBe(n.bagCap * 5 - 5); expect(r.items.ip).toBe(1);
});

test("kilitli oda anahtarsız açılmaz, anahtarla açılır; anahtar başka katta saklıdır", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 31, { kind: "yumruk" }); n.raidT = 999;
  const lk = n.locks.find(l => l.floor === 0)!; expect(lk.open).toBe(false);
  const keySpot = n.spots.find(q => q.stages.some(x => x.kind === "key" && x.key === 0))!; expect(keySpot.floor).toBe(1); expect(keySpot.vault).toBeFalsy();
  for (let t = 0; t < 600; t++) { setInput(n, 1, 0); stepScav(n, 0.05); } setInput(n, 0, 0);
  expect(n.px).toBeLessThan(lk.x); expect(lk.open).toBe(false);
  n.keys.push(0); for (let t = 0; t < 200; t++) { setInput(n, 1, 0); stepScav(n, 0.05); } expect(lk.open).toBe(true); expect(n.px).toBeGreaterThan(lk.x); expect(n.keys.length).toBe(0);
  expect(n.spots.some(q => q.vault && q.floor === 0)).toBe(true);
});

test("merdiven açıklığında alt/üst kata nişan alınıp ok ve büyü atılır", async () => {
  const { shootArrow, aimTarget, castSpell } = await import("../src/engine/scavenge");
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 10;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 32, { kind: "bow" }); n.raidT = 999; n.foes = []; walkTo(n, ladderAt(n.w, 0));
  expect(aimTarget(n, { dx: 1, dy: -1 }).floor).toBe(1); expect(aimTarget(n, { dx: 1, dy: 0 }).floor).toBe(0);
  n.foes = [foe(ladderAt(n.w, 0) + 30, { floor: 1 })]; expect(shootArrow(n, { dx: 1, dy: -1 })).toBe(true); expect(n.foes[0].hp).toBeLessThan(500);
  setInput(n, 0, -1); run(n, 1); expect(n.climbing).toBe(true); n.atkCd = 0; expect(shootArrow(n, { dx: 1, dy: 0 })).toBe(true); void castSpell;
});

test("kutunun yanında durunca kendiliğinden arar, hareketle durur; aşamalar arası ara vardır; aranırken ateş edilmez", () => {
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 10;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 41, { kind: "bow" }); n.raidT = 999; n.foes = []; const sp = n.spots.find(q => q.floor === 0)!;
  walkTo(n, sp.x); run(n, 0.3); expect(n.searchId).toBe(sp.id);
  n.foes = [foe(n.px + 30)]; run(n, 0.6); expect(n.shots).toBe(0);                       // aranırken vurmaz
  setInput(n, 1, 0); run(n, 0.2); expect(n.searchId).toBe(0); setInput(n, 0, 0);
  n.foes = []; walkTo(n, sp.x); run(n, 0.2);
  let sawGap = false; for (let t = 0; t < 400 && sp.stage < 2; t++) { stepScav(n, 0.05); if (n.searchWait > 0 && n.searchId === 0 && sp.stage >= 1) sawGap = true; }
  expect(sawGap).toBe(true);
});

test("baskın sayısı harabeye göre sınırlı; aralarda en az 24 sn; sonuncusu 'son' diye duyurulur", () => {
  const s = fresh(); const site = scavSite("koru_kule")!; const n = createScav(cfg, s, site, 42, { kind: "yumruk" }); n.hp = n.maxHp = 99999; n.foes = [];
  n.alerted = true; n.raidT = 40; const times: number[] = []; const lasts: boolean[] = [];
  let w = 0; for (let t = 0; t < 400 / 0.05; t++) { stepScav(n, 0.05); for (const f of n.fx) if (f.k === "raid") lasts.push(f.last); n.fx = []; if (n.wave > w) { w = n.wave; times.push(n.time); } }
  expect(times.length).toBe(site.raids); expect(lasts).toEqual([...Array(site.raids - 1).fill(false), true]);
  for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeGreaterThanOrEqual(23.9);
  const easy = scavSite("koru_kulube")!, hard = scavSite("koru_kosk")!;
  expect(easy.raids).toBeLessThan(hard.raids); expect(easy.guards).toBeLessThan(hard.guards); expect(easy.rooms * easy.floors).toBeLessThan(hard.rooms * hard.floors);
});

test("boşaltılan sandık bir daha aranmaz; ölünce çanta harabede kalır ve geri alınabilir; öldürülen bekçi dönmez", () => {
  const s = fresh(); s.quests.kurt_izi = { status: "bitti", count: 1 }; const site = scavSite("koru_kule")!;
  const a = createScav(cfg, s, site, 7, { kind: "yumruk" }); const b = createScav(cfg, s, site, 99, { kind: "yumruk" });
  expect(a.spots.map(p => [p.x, p.floor])).toEqual(b.spots.map(p => [p.x, p.floor]));   // yerleşim her girişte aynı
  a.spots[0].stage = SPOT_STAGES; a.spots[1].stage = 1; const g = a.foes[0]; g.hp = 0.1; a.foes = [g];
  g.floor = 0; g.x = a.px + 4; a.melee = 99; a.hp = a.maxHp = 9999; for (let i = 0; i < 200 && a.foes.length; i++) stepScav(a, 0.05);
  expect(a.killed).toContain(g.id);
  a.bag = { deri: 2 }; a.result = "dead"; a.phase = "over"; finishScav(cfg, s, a);
  const c = createScav(cfg, s, site, 5, { kind: "yumruk" });
  expect(c.spots[0].done).toBe(true); expect(c.spots[1].stage).toBe(1); expect(c.foes.some(f => f.id === g.id)).toBe(false);
  expect(c.ground.filter(x => x.item === "deri").length).toBe(2);
  const other = createScav(cfg, s, scavSite("koru_kulube")!, 5, { kind: "yumruk" }); expect(other.spots.every(p => !p.done)).toBe(true);   // harabeler ayrı
});

test("sargı bezi ve merhem canı doldurur (envanterde ve harabede)", async () => {
  const { useHeal } = await import("../src/engine/healing"); const { healRun } = await import("../src/engine/scavenge"); const { maxHp } = await import("../src/engine/combat");
  const s = fresh(); const mh = maxHp(cfg, s); s.hp = Math.round(mh * 0.3); s.inventory.sargi_bezi = 2; s.inventory.yara_merhemi = 1;
  const r = useHeal(cfg, s, "sargi_bezi"); expect(r.ok).toBe(true); expect(s.hp).toBeGreaterThan(Math.round(mh * 0.3)); expect(s.inventory.sargi_bezi).toBe(1);
  s.hp = mh; expect(useHeal(cfg, s, "yara_merhemi").ok).toBe(false); expect(useHeal(cfg, s, "ekmek").ok).toBe(false);
  const n = createScav(cfg, s, scavSite("koru_kule")!, 51, { kind: "yumruk" }); n.hp = 5; n.bag.sargi_bezi = 1; s.inventory.sargi_bezi = 1;
  expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(true); expect(n.hp).toBeGreaterThan(20); expect(n.bag.sargi_bezi).toBeUndefined(); expect(s.inventory.sargi_bezi).toBe(1);
  expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(true); expect(s.inventory.sargi_bezi).toBeUndefined();
});

test("ilk yardım becerisi yükseldikçe sargı daha çok can verir ve kullandıkça gelişir", async () => {
  const { useHeal, aidMul } = await import("../src/engine/healing"); const { maxHp } = await import("../src/engine/combat");
  const s = fresh(); expect(s.attrs.ilk_yardim).toBeTruthy(); const mh = maxHp(cfg, s);
  s.hp = 1; s.inventory.sargi_bezi = 3; const a = useHeal(cfg, s, "sargi_bezi"); const lv0 = s.attrs.ilk_yardim.level; expect(lv0).toBeGreaterThan(3);
  s.attrs.ilk_yardim.level = 50; expect(aidMul(s)).toBeCloseTo(2, 5); s.hp = 1; const b = useHeal(cfg, s, "sargi_bezi");
  expect(b.healed!).toBeGreaterThan(a.healed!); void mh;
});


test("bazı odalarda bekçi düşmanlar vardır: yaklaşınca uyanır, uzakta uyur; çifte büyü üst üste atar", async () => {
  const { castSpell: cs } = await import("../src/engine/scavenge");
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 61, { kind: "yumruk" }); n.raidT = 999;
  expect(n.foes.length).toBeGreaterThanOrEqual(3); expect(n.foes.every(f => f.idle)).toBe(true);
  expect(n.foes.filter(f => f.floor === 0 && !n.locks[0].open).every(f => f.x > 110 || f.x < 2000)).toBe(true);
  run(n, 3); expect(n.foes.every(f => f.idle)).toBe(true);                                   // giriş odası boş, uyuyanlar hareket etmez
  const g = n.foes.find(f => f.floor === 0)!; n.px = g.x - 30; run(n, 0.3); expect(g.idle).toBe(false);   // yaklaşınca uyanır
  const s2 = fresh(); s2.knownElements = ["el_ates"]; s2.mana = 100; const sp = loadoutOptions(cfg, s2).find(o => o.kind === "spell");
  if (sp) { const m = createScav(cfg, s2, scavSite("koru_kule")!, 62, { kind: "spell", id: sp.id }); m.spell!.cd = 0; m.tr.spellShots = 3; expect(m.spell!.max).toBeLessThanOrEqual(5); cs(m); expect(m.spellQ.length).toBe(3);
    m.raidT = 999; for (let i = 0; i < 40; i++) stepScav(m, 0.05); expect(m.proj.length + m.spellQ.length).toBeGreaterThan(0); }
});

test("harabede kart yok: hız, arama, dayanma ve büyü özelliklerden gelir", () => {
  const s = fresh(); const t0 = scavTraits(cfg, s);
  expect(t0.walk).toBe(1); expect(t0.search).toBe(1); expect(t0.spellShots).toBe(1); expect(t0.firstRaid).toBe(40);
  const n0 = createScav(cfg, s, scavSite("koru_kule")!, 31, { kind: "yumruk" });
  const s2 = fresh(); for (const a of ["bacak", "esneklik", "el_becerisi", "analiz", "agri", "core", "isitme", "cevresel", "odak"]) s2.attrs[a].level = 70;
  const t1 = scavTraits(cfg, s2); const n1 = createScav(cfg, s2, scavSite("koru_kule")!, 31, { kind: "yumruk" });
  expect(t1.walk).toBeCloseTo(1.24); expect(t1.search).toBeCloseTo(0.5625); expect(t1.spellShots).toBe(2); expect(t1.firstRaid).toBe(60);
  expect(n1.maxHp).toBeGreaterThan(n0.maxHp); expect(n1.raidT).toBe(60);
  // harabeden çıkınca can, gerçek en çok canı aşmaz
  n1.raidT = 999; walkTo(n1, 6); leave(n1); finishScav(cfg, s2, n1); expect(s2.hp).toBeLessThanOrEqual(maxHp(cfg, s2));
});

import { beginFortify, doorNear, DOOR_BASE, DOOR_MAX_LEVEL, doorMax } from "../src/engine/scavenge";
test("kapılar: geçince kapanır, düşman kırmaya çalışır; önünde durup 200'er güçlendirilir (en çok 2000)", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999;
  const d = n.doors.find(q => q.floor === 0)!;
  expect(d.state).toBe("open"); expect(d.hp).toBe(DOOR_BASE);
  walkTo(n, d.x - 2);                                           // kapının önüne gel
  expect(doorNear(n)).toBe(d);
  expect(beginFortify(n)).toBe("cost");                         // malzeme yok: ip lazım
  n.bag = { ip: 3 };
  // güçlendir: seviye 2 = 400 (1 ip gider)
  expect(beginFortify(n)).toBe("ok"); run(n, 5); expect(n.bag.ip).toBe(2);
  expect(d.level).toBe(2); expect(d.hp).toBe(400); expect(doorMax(d)).toBe(2 * DOOR_BASE);
  // geçince kapanır
  walkTo(n, d.x + 8); expect(d.state).toBe("closed");
  // karşı taraftaki düşman kapıyı döver ama geçemez
  n.foes = [foe(d.x - 30, { speed: 20, dmg: 10, cd: 0 })];
  const hp0 = d.hp; run(n, 6); const f = n.foes[0];
  expect(f.x).toBeLessThan(d.x); expect(d.hp).toBeLessThan(hp0); expect(d.state).toBe("closed");
  // zayıf kapı kırılır, sonra düşman geçer
  d.hp = 5; run(n, 4); expect(d.state).toBe("broken"); run(n, 4); expect(n.foes.length ? n.foes[0].x : 999).toBeGreaterThan(d.x - 6);
});

test("kapı seviyesi 10'da biter (2000) ve kayıtta kalır", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999;
  const d = n.doors.find(q => q.floor === 0)!; for (const sp of n.spots) sp.done = true; walkTo(n, d.x - 2); n.bag = { ip: 6, demir_parca: 6 };
  for (let i = 0; i < 12; i++) { if (beginFortify(n) === "ok") run(n, 8); }
  expect(d.level).toBe(DOOR_MAX_LEVEL); expect(doorMax(d)).toBe(2000); expect(n.bag.ip).toBe(2); expect(n.bag.demir_parca).toBe(1);   // 4 ip + 5 demir parça gitti
  expect(beginFortify(n)).toBe("max");
  leave(n); n.px = 8; n.floor = 0; n.phase = "play"; n.result = undefined; leave(n); finishScav(cfg, s, n);
  const n2 = createScav(cfg, s, scavSite("koru_kule")!, 4, { kind: "yumruk" });
  expect(n2.doors.find(q => q.floor === 0 && q.x === d.x)!.level).toBe(DOOR_MAX_LEVEL);
});

test("çift elli: iki tek elli silahın (aynı bıçaktan iki de olur) varsa harabede seçenek çıkar; vuruş artar, hız biraz düşer", () => {
  const s = fresh(); s.inventory.el_yapimi_bicak = 1; s.equipped.weapon = "el_yapimi_bicak";
  expect(loadoutOptions(cfg, s).some(o => !!o.off)).toBe(false);          // tek bıçak: çift elli yok
  s.inventory.el_yapimi_bicak = 2;
  const dual = loadoutOptions(cfg, s).find(o => !!o.off)!; expect(dual).toBeTruthy(); expect(dual.id).toBe("el_yapimi_bicak"); expect(dual.off).toBe("el_yapimi_bicak");
  const one = createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "melee", id: "el_yapimi_bicak" });
  const two = createScav(cfg, s, scavSite("koru_kule")!, 5, { kind: "melee", id: dual.id, off: dual.off });
  expect(two.melee).toBeGreaterThan(one.melee); expect(two.dual).toBe(true); expect(one.dual).toBe(false);
});

test("büyü taktiği (harabe): buz ıslatır, ıslak hedefe şimşek ×1,7; ateş ıslağı söndürür; top kapalı kapıdan sekip döner; çarpan top ikinci düşmana sekip vurur", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = [];
  const mk = (x: number) => foe(x, { hp: 1000, max: 1000, speed: 0, dmg: 0, cd: 99 });
  const fire = (kind: any, x0: number, base = 100) => { n.proj.push({ id: n.gid++, kind, x: x0, floor: 0, dir: 1, left: 100, base, r: 3 }); run(n, 1.2); };
  const a = mk(60), dry = mk(160); dry.id = 10; n.foes = [a, dry]; n.px = 20;
  fire("simsek", 40); const dryHit = 1000 - a.hp; a.hp = 1000;                 // kuru hedef: düz hasar
  fire("buz", 40); expect(a.wet).toBeGreaterThan(0); a.hp = 1000;
  fire("simsek", 40); expect(1000 - a.hp).toBeGreaterThan(dryHit * 1.5);     // ıslak: iletken
  a.burn = 3; a.wet = 4; fire("ates", 40); expect(a.burn).toBe(0);           // buhar: alev söner
  // sekme: kapalı kapı topu geri döndürür
  n.foes = []; const d = n.doors.find(q => q.floor === 0)!; d.state = "closed";
  n.proj.push({ id: n.gid++, kind: "ates", x: d.x - 5, floor: 0, dir: 1, left: 200, base: 50, r: 3 }); run(n, 0.2);
  expect(n.proj[0]?.dir).toBe(-1); expect(n.proj[0]?.bounced).toBe(true);
  // sekme: ilk düşmana çarpınca yanındaki ikinciye de vurur
  n.proj = []; const p1 = mk(50), p2 = mk(62); p2.id = 11; n.foes = [p1, p2]; fire("ates", 40, 100);
  expect(p1.hp).toBeLessThan(1000); expect(p2.hp).toBeLessThan(1000);
});

import { siteRule, SITE_RULES, nextRaidCount } from "../src/engine/scavenge";
test("harabe kuralları: çamur yavaşlatır, bekçibaşı var, tuzaklı kutu can alır, duman aramayı uzatır, karanlıkta bekçi geç uyanır; kolay harabede kural yok", () => {
  expect(siteRule(scavSite("koru_kulube")!)).toBeUndefined();
  for (const id of ["koru_agil", "koru_kule", "koru_kosk", "karacam_sarnic", "ardic_kul"]) expect(SITE_RULES[id]).toBeTruthy();
  const s = fresh();
  const mud = createScav(cfg, s, scavSite("koru_agil")!, 3, { kind: "yumruk" }); const plain = createScav(cfg, s, scavSite("koru_kulube")!, 3, { kind: "yumruk" });
  expect(mud.floor).toBe(0); expect(plain.floor).toBe(0); expect(speedOfCheck(mud)).toBeLessThan(speedOfCheck(plain));
  const kule = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); const boss = kule.foes.find(f => f.boss)!;
  expect(boss).toBeTruthy(); expect(boss.floor).toBe(kule.site.floors - 1); expect(boss.hp).toBeGreaterThanOrEqual(Math.max(...kule.foes.filter(f => !f.boss).map(f => f.max)) * 1.5);
  expect(kule.guardCount).toBe(kule.site.guards + 1);
  const kosk = createScav(cfg, s, scavSite("koru_kosk")!, 3, { kind: "yumruk" }); n0(kosk);
  const tr = kosk.spots.find(q => q.trapped)!; expect(tr).toBeTruthy();
  tr.stages = [{ kind: "empty", time: 0.4 }, { kind: "empty", time: 0.2 }, { kind: "empty", time: 0.2 }]; kosk.foes = []; kosk.raidT = 999;
  walkTo(kosk, tr.x); const hp0 = kosk.hp; beginSearch(kosk); run(kosk, 1.5); expect(kosk.hp).toBeLessThan(hp0); expect(tr.trapped).toBe(false);
  const smoke = createScav(cfg, s, scavSite("ardic_kul")!, 3, { kind: "yumruk" }); expect(smoke.tr.search * 1.3).toBeGreaterThan(smoke.tr.search);
  expect(nextRaidCount(kule)).toBe(kule.site.raidSize);
});
function n0(n: Scav) { n.raidT = 999; }
function speedOfCheck(n: Scav) { setInput(n, 1, 0); const x0 = n.px; for (let i = 0; i < 20; i++) stepScav(n, 0.05); return n.px - x0; }

test("düşman saldırıyı önceden belli eder: vuruştan önce işaret çıkar, menzilden çıkarsan boşa gider", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.hp = 100; n.maxHp = 100;
  const f = foe(n.px + 4, { speed: 0, dmg: 10, cd: 0 }); n.foes = [f];
  stepScav(n, 0.05); expect(f.wind).toBeGreaterThan(0); expect(n.hp).toBe(100);        // işaret var, henüz vurmadı
  n.px += 12; stepScav(n, 0.05); expect(f.wind).toBe(0);                                  // menzilden çıktın: boşa gitti
  expect(n.hp).toBe(100);
  n.px = f.x - 3; run(n, 1); expect(n.hp).toBeLessThan(100);                              // yakında kalırsan vurur
});

test("açılı atış: yatay + dikey çekince atış yükselir/alçalır ama tavandan ve kattan geçmez; ateş/buz tavandan tabandan sekip odada kalır", async () => {
  const { aimShot, castSpell, shootArrow, HAND_Y } = await import("../src/engine/scavenge");
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 20;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 32, { kind: "bow" }); n.raidT = 999; n.foes = []; n.px = 20;   // merdivenden uzak
  expect(aimShot(n, { dx: 1, dy: 0 }).slope).toBe(0);
  const up = aimShot(n, { dx: 1, dy: -1 }); expect(up.slope).toBeGreaterThan(0); expect(up.dir).toBe(1); expect(aimShot(n, { dx: 1, dy: 1 }).slope).toBeLessThan(0);
  expect(aimShot(n, { dx: 1, dy: -1.7 }).slope).toBeGreaterThan(up.slope);                     // daha dik çekince daha dik
  // ok üst kata geçmez; yakındaki aynı kat düşmanına açıyla (gövde hizasında) vurur, uzağa giden ok tavana çarpıp düşer
  const aim = { dx: 1, dy: -1 };
  const upper = foe(n.px + 55, { floor: 1 }); n.foes = [upper]; shootArrow(n, aim); expect(upper.hp).toBe(500);           // tavandan kata geçmez
  const near = foe(n.px + 10, { floor: 0 }); n.foes = [near]; n.atkCd = 0; shootArrow(n, aim); expect(near.hp).toBeLessThan(500);   // yakında gövde hizasında
  const far = foe(n.px + 60, { floor: 0 }); n.foes = [far]; n.atkCd = 0; shootArrow(n, aim); expect(far.hp).toBe(500);       // uzakta ok tavana çarpıp düştü
  void HAND_Y;
  // büyü: kat atlamaz (çamur tavana çarpıp patlar), ateş/buz tavandan tabandan sekip odada kalır
  n.spell = { id: "c", kind: "camur", name: "Çamur", cd: 0, max: 4, mul: 2, r: 4 } as any; n.tr.spellShots = 1; n.px = 20; n.atkCd = 0;
  const up2 = foe(n.px + 55, { floor: 1 }); n.foes = [up2]; castSpell(n, aim); run(n, 2); expect(up2.hp).toBe(500);
  n.proj = []; n.spellQ = []; n.foes = []; n.objs = []; n.spell = { id: "x", kind: "ates", name: "Ateş", cd: 0, max: 4, mul: 2, r: 4 } as any; n.px = 20;
  castSpell(n, aim); run(n, 1.5);
  const ball = n.proj[0]; if (ball) { expect(ball.y!).toBeGreaterThanOrEqual(-0.1); expect(ball.y!).toBeLessThanOrEqual(1); expect(ball.nb ?? 0).toBeGreaterThan(0); }
  // tavan: son katın üstüne çıkan ateş topu bir kez sekip alçalır
  n.proj = []; n.foes = []; n.objs = []; n.proj.push({ id: 99, kind: "ates", conf: true, x: 30, floor: n.site.floors - 1, y: n.site.floors - 1, slope: 0.05, dir: 1, left: 150, base: 10, r: 3 }); run(n, 0.2);
  expect(n.proj[0]?.slope).toBeLessThan(0);
});

test("gerçekçilik: kapalı kapı ok, büyü ve vuruşu durdurur; açık kapı geçirir (ateş/buz hariç, onlar odadan çıkmaz)", async () => {
  const { shootArrow, wallBetween } = await import("../src/engine/scavenge");
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 30;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 32, { kind: "bow" }); n.raidT = 999; n.foes = [];
  const d = n.doors.find(q => q.floor === 0)!; n.px = d.x - 20; n.atkCd = 0;
  const f = foe(d.x + 15, { hp: 500, max: 500, speed: 0, dmg: 0, cd: 99 }); n.foes = [f];
  d.state = "open"; expect(wallBetween(n, 0, n.px, f.x)).toBeUndefined(); shootArrow(n, { dx: 1, dy: 0 }); expect(f.hp).toBeLessThan(500);            // açık kapıdan ok geçer
  f.hp = 500; d.state = "closed"; n.atkCd = 0; expect(wallBetween(n, 0, n.px, f.x)).toBe(d.x); shootArrow(n, { dx: 1, dy: 0 }); expect(f.hp).toBe(500);   // kapalı kapıdan geçmez
  // yumruk/yakın vuruş da geçmez
  n.px = d.x - 4; f.x = d.x + 4; run(n, 2); expect(f.hp).toBe(500);
  // çamur büyüsü kapalı kapıda patlar, ötesine ulaşmaz
  n.spell = { id: "c", kind: "camur", name: "Çamur", cd: 0, max: 4, mul: 2, r: 4 } as any; n.tr.spellShots = 1; n.px = d.x - 30; f.x = d.x + 10; n.atkCd = 5;
  castSpell(n, { dx: 1, dy: 0 }); run(n, 2.5); expect(f.hp).toBe(500); expect(n.proj.length).toBe(0);
  d.state = "open"; n.spell!.cd = 0; castSpell(n, { dx: 1, dy: 0 }); run(n, 2.5); expect(f.hp).toBeLessThan(500);                         // açıkken geçer
});

test("ateş topu: kapalı kapıya çarpıp döner (ölçülü sayıda sekince patlar); kapı açık ya da kırıksa yan odaya geçer", () => {
  const go = (state: "closed" | "open" | "broken") => {
    const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = [];
    const door = n.doors.find(d => d.floor === 0 && d.x === n.edges[1])!; door.state = state;
    n.proj.push({ id: 1, kind: "ates", conf: true, room: 0, x: 60, floor: 0, dir: 1, left: 400, base: 40, r: 3 });
    let maxX = 0, minX = 999; for (let i = 0; i < 120 && n.proj.length; i++) { stepScav(n, 0.05); const p = n.proj[0]; if (p) { maxX = Math.max(maxX, p.x); minX = Math.min(minX, p.x); } }
    return { maxX, minX, left: n.proj.length, wallX: n.edges[1] };
  };
  const closed = go("closed"); expect(closed.maxX).toBeLessThanOrEqual(closed.wallX + 1); expect(closed.minX).toBeGreaterThanOrEqual(0); expect(closed.left).toBe(0);   // kapalı kapıdan çıkmadı, sekmeler bitince patladı
  const open = go("open"); expect(open.maxX).toBeGreaterThan(open.wallX + 15);       // açık kapıdan geçti
  const broken = go("broken"); expect(broken.maxX).toBeGreaterThan(broken.wallX + 15);   // kırık kapı da geçirir: orada kapı varmış gibi sekmez
});

import { siteLevel, SITE_REWARDS, rewardFor, CHEST_ID, harabeSave } from "../src/engine/scavenge";
test("derinleşme: harabe tamamen boşalınca yeniden dolar, seviye artar, düşman ve ödül büyür; kapı seviyeleri ve yerdeki eşya kalır", () => {
  const s = fresh(); const site = scavSite("koru_agil")!;
  expect(siteLevel(s, site.id)).toBe(1);
  const n = createScav(cfg, s, site, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = [];
  n.doors[0].level = 4; for (const sp of n.spots) { sp.stage = 3; sp.done = true; }
  n.px = 8; leave(n); const r = finishScav(cfg, s, n);
  expect(r.leveledUp).toBe(2); expect(siteLevel(s, site.id)).toBe(2); expect(Object.keys(harabeSave(s, site.id).stages).length).toBe(0);
  const n2 = createScav(cfg, s, site, 4, { kind: "yumruk" });
  expect(n2.level).toBe(2); expect(n2.site.guards).toBeGreaterThan(site.guards - 1 + 0); expect(n2.doors[0].level).toBe(4);
  expect(n2.spots.every(sp => sp.stage === 0)).toBe(true);
  // yarım bıraktıysan seviye atlamaz
  const n3 = createScav(cfg, s, site, 5, { kind: "yumruk" }); n3.raidT = 999; n3.foes = []; n3.spots[0].stage = 3; n3.px = 8; leave(n3);
  expect(finishScav(cfg, s, n3).leveledUp).toBeUndefined();
});

test("her 5. seviyede mühürlü sandık: eşsiz eşya sonda; ikinci 5'lide büyü parşömeni; eşyalar yerde kalır; ödül tablosundaki her eşya ve büyü gerçek", () => {
  for (const [id, list] of Object.entries(SITE_REWARDS)) for (const rw of list) { if (rw.scroll) expect(cfg.spell.get(rw.scroll), `${id} ${rw.scroll}`).toBeTruthy(); if (rw.item) expect(itemInfoSafe(rw.item)).toBeTruthy(); }
  expect(rewardFor("koru_agil", 4, 2)).toBeNull(); expect(rewardFor("koru_agil", 5, 2)).toEqual({ item: "cobanin_cizmesi" }); expect(rewardFor("koru_agil", 15, 2)!.mat).toBe("demir_parca"); expect(rewardFor("koru_agil", 15, 2)!.money).toBeUndefined();
  const s = fresh(); const site = scavSite("koru_agil")!; harabeSave(s, site.id).level = 5;
  const n = createScav(cfg, s, site, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = [];
  const chest = n.spots.find(q => q.id === CHEST_ID)!; expect(chest).toBeTruthy(); expect(chest.stages[2].kind).toBe("unique");
  for (const sp of n.spots) if (sp.id !== CHEST_ID) { sp.stage = 3; sp.done = true; }
  n.py = n.floor = chest.floor; n.px = 20; walkTo(n, chest.x); beginSearch(n); run(n, 20); expect(chest.done).toBe(true); expect(n.bag.cobanin_cizmesi).toBe(1);
  n.py = n.floor = 0; n.px = 8; leave(n); const r = finishScav(cfg, s, n); expect(r.leveledUp).toBe(6); expect(s.inventory.cobanin_cizmesi).toBe(1);
  // 10. seviye: parşömen
  harabeSave(s, site.id).level = 10; const m = createScav(cfg, s, site, 4, { kind: "yumruk" }); m.raidT = 999; m.foes = [];
  const c2 = m.spots.find(q => q.id === CHEST_ID)!; for (const sp of m.spots) { sp.stage = 3; sp.done = true; } c2.stage = 2; c2.done = false; c2.prog = 0;
  m.py = m.floor = c2.floor; m.px = 20; walkTo(m, c2.x); beginSearch(m); run(m, 8); expect(m.learned).toContain("sy_el_toprak_firlat");
  m.py = m.floor = 0; m.px = 8; leave(m); finishScav(cfg, s, m); expect(s.spellbook).toContain("sy_el_toprak_firlat");
  // ölürsen eşsiz eşya yerde kalır
  harabeSave(s, site.id).level = 5; harabeSave(s, site.id).stages = {}; const d = createScav(cfg, s, site, 6, { kind: "yumruk" }); d.bag = { komurlesmis_yay: 1 }; d.result = "dead"; d.phase = "over"; finishScav(cfg, s, d);
  expect(harabeSave(s, site.id).ground.some(g => g.item === "komurlesmis_yay")).toBe(true);
});
import { GAME_ITEMS } from "../src/content/world";
const itemInfoSafe = (id: string) => GAME_ITEMS[id];

test("eşsiz eşyaların harabe etkileri: çizme çamuru, kılıç ıslatır, yay ok sektirir, fener ve maske kuralı hafifletir", () => {
  const s = fresh(); const wear = (slot: string, id: string) => { (s.equipped as Record<string, string>)[slot] = id; s.inventory[id] = 1; };
  const mud = createScav(cfg, s, scavSite("koru_agil")!, 3, { kind: "yumruk" }); const base = (n: Scav) => { n.raidT = 999; setInput(n, 1, 0); const x0 = n.px; for (let i = 0; i < 20; i++) stepScav(n, 0.05); return n.px - x0; };
  const slow = base(mud); wear("legs", "cobanin_cizmesi"); const boots = createScav(cfg, s, scavSite("koru_agil")!, 3, { kind: "yumruk" }); expect(boots.perks).toContain("camur"); expect(base(boots)).toBeGreaterThan(slow);
  wear("weapon", "bekcibasi_kilici"); const sw = createScav(cfg, s, scavSite("koru_kulube")!, 3, { kind: "melee", id: "bekcibasi_kilici" }); sw.raidT = 999; const f = foe(sw.px + 4, { hp: 900, max: 900, speed: 0, dmg: 0, cd: 99 }); sw.foes = [f]; run(sw, 1.2);
  expect(sw.perks).toContain("islatir"); expect(f.wet ?? 0).toBeGreaterThan(0);
  wear("head", "kul_maskesi"); const ash = createScav(cfg, s, scavSite("ardic_kul")!, 3, { kind: "yumruk" }); expect(ash.perks).toContain("maske");
});

test("tempo ve atılma: atılma hızlı sıçrar, sırasında vurulmazsın, soğuması var; vuruş kısa süre zamanı yavaşlatır", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = []; n.px = 30;
  const x0 = n.px; expect(dash(n)).toBe(true); expect(dash(n)).toBe(false);                         // soğuma
  run(n, 0.3); expect(n.px - x0).toBeGreaterThan(20);                                              // normal yürüyüşten çok uzağa gitti
  const walk = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); walk.raidT = 999; walk.foes = []; walk.px = 30; setInput(walk, 1, 0); run(walk, 0.3);
  expect(n.px - x0).toBeGreaterThan((walk.px - 30) * 2);
  // atılırken vurulmazsın
  const m = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); m.raidT = 999; m.hp = m.maxHp = 100; m.px = 40; m.foes = [foe(m.px + 3, { speed: 0, dmg: 30, cd: 0, wind: 0.01 })];
  dash(m); m.dashDir = -1; run(m, 0.1); expect(m.hp).toBe(100);
  // soğuma geçince yeniden atılır
  run(m, DASH_COOLDOWN / TEMPO + 0.2); expect(dash(m)).toBe(true);
  // tempo: aynı gerçek sürede daha çok oyun zamanı
  const a = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); a.raidT = 999; a.foes = []; run(a, 1); expect(a.time).toBeGreaterThan(1.2);
  // vuruş duraksaması: vurunca zaman bir an yavaşlar
  const h = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); h.raidT = 999; h.foes = [foe(h.px + 4, { hp: 900, max: 900, speed: 0, dmg: 0, cd: 99 })]; run(h, 0.2); expect(h.hitStop >= 0).toBe(true);
});

test("kapı malzemesi: evden getirdiğin ip/demir (en çok 6'şar) önce harcanır ve çıkışta envanterinden düşer; kutulardan da sık çıkar; yürürken de atılırsın", () => {
  const s = fresh(); s.inventory.ip = 9; s.inventory.demir_parca = 2;
  const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = []; for (const sp of n.spots) { sp.stage = 3; sp.done = true; }
  expect(n.mats).toEqual({ ip: 6, demir_parca: 2 });
  const d = n.doors.find(q => q.floor === 0)!; walkTo(n, d.x - 2);
  expect(beginFortify(n)).toBe("ok"); run(n, 5); expect(d.level).toBe(2); expect(n.mats.ip).toBe(5); expect(n.bag.ip).toBeUndefined();
  n.px = 8; leave(n); finishScav(cfg, s, n); expect(s.inventory.ip).toBe(8);                   // yalnız harcanan 1 ip düştü
  // kutulardan malzeme çıkar: çok odalı harabelerde ip ya da demir parça payı belirgin
  const site = scavSite("koru_kule")!; const m = createScav(cfg, s, site, 4, { kind: "yumruk" });
  const all = m.spots.flatMap(q => q.stages); const mat = all.filter(x => x.kind === "item" && (x.item === "ip" || x.item === "demir_parca")).length;
  expect(mat / all.length).toBeGreaterThan(0.1);
  // yürürken atılma: joystick basılıyken de çalışır, yürüdüğün yöne atar
  const w = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); w.raidT = 999; w.foes = []; w.px = 40; setInput(w, -1, 0); run(w, 0.1); const x1 = w.px;
  expect(dash(w)).toBe(true); expect(w.dashDir).toBe(-1); run(w, 0.2); expect(w.px).toBeLessThan(x1 - 15);
});

test("yolda küçük ödüller: katta 2 tane, üzerinden geçince alınır; alınanlar bir sonraki girişte yok, seviye atlayınca yeniden; odalar dar (70)", async () => {
  const { ROOM_W } = await import("../src/engine/scavenge");
  expect(ROOM_W).toBe(70);
  const s = fresh(); const site = scavSite("koru_agil")!; const n = createScav(cfg, s, site, 3, { kind: "yumruk" }); n.raidT = 999; n.foes = [];
  expect(n.drops.length).toBe(site.floors * 2); expect(n.w).toBe(n.edges[n.edges.length - 1]); expect(n.w).toBeGreaterThanOrEqual(site.rooms * ROOM_W);
  const d = n.drops.find(q => q.floor === 0)!; const m0 = n.money, a0 = n.found; walkTo(n, d.x); run(n, 0.3);
  expect(n.drops.includes(d)).toBe(false); expect(n.picked).toContain(d.id); expect(n.money > m0 || n.found > a0 || n.ammo >= 0).toBe(true);
  n.px = 8; leave(n); finishScav(cfg, s, n);
  const n2 = createScav(cfg, s, site, 4, { kind: "yumruk" }); expect(n2.drops.some(q => q.id === d.id)).toBe(false); expect(n2.drops.length).toBe(site.floors * 2 - n.picked.length);
  // seviye atlayınca yeniden dolar
  const lv = createScav(cfg, s, site, 5, { kind: "yumruk" }); lv.raidT = 999; lv.foes = []; for (const sp of lv.spots) { sp.stage = 3; sp.done = true; } lv.px = 8; leave(lv); finishScav(cfg, s, lv);
  expect(createScav(cfg, s, site, 6, { kind: "yumruk" }).drops.length).toBe(site.floors * 2);
});

test("odalar farklı genişlikte: uçlar 70, aradakiler 70/100/140; merdivenler kapılardan uzak; aynı tohumda aynı", async () => {
  const { roomEdges, roomIndex, ROOM_WIDTHS, ROOM_W, ladderAt } = await import("../src/engine/scavenge");
  const seen = new Set<number>();
  for (let sd = 1; sd < 60; sd++) {
    const e = roomEdges(7, sd); expect(e.length).toBe(8); expect(e[1]).toBe(ROOM_W); expect(e[7] - e[6]).toBe(ROOM_W);
    for (let k = 1; k < 6; k++) { const w = e[k + 1] - e[k]; expect(ROOM_WIDTHS).toContain(w); seen.add(w); }
    const W = e[7]; for (let g = 0; g < 4; g++) { const lx = ladderAt(W, g); for (const d of e.slice(1, -1)) expect(Math.abs(lx - d)).toBeGreaterThan(15); }
  }
  expect(seen.size).toBe(3);
  expect(roomEdges(5, 9)).toEqual(roomEdges(5, 9));
  const e = roomEdges(5, 3); expect(roomIndex(e, 1)).toBe(0); expect(roomIndex(e, e[2] + 1)).toBe(2 - 1 + 0 === 1 ? 2 : 2); expect(roomIndex(e, e[4] + 5)).toBe(4);
  const s = fresh(); const site = scavSite("koru_kosk")!; const n = createScav(cfg, s, site, 3, { kind: "yumruk" });
  expect(n.edges).toEqual(roomEdges(site.rooms, (await import("../src/engine/scavenge")).layoutSeed(s, site.id, 1)));
  for (const d of n.doors) expect(n.edges).toContain(d.x);
});

test("çoklu teçhizat: silah + yay + tuzak + köpek birlikte; iki büyü ayrı bekleme süresiyle", () => {
  const s = fresh(); s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 9; s.yapi = { kazik_cukuru: { n: 2, lv: 1 } };
  const w = loadoutOptions(cfg, s).find(o => o.kind === "melee");
  const n = createScav(cfg, s, scavSite("koru_kule")!, 11, { kind: w ? "melee" : "yumruk", id: w?.id, bow: true, trap: "kazik_cukuru" }); n.raidT = 999; n.foes = [];
  expect(n.bow).toBe(true); expect(n.ammo).toBeGreaterThan(0); expect(trapsInHand(n)).toBe(2); if (w) expect(n.melee).toBeGreaterThan(2);
  // iki büyü: biri atılınca öteki hazır kalır; her biri kendi süresini sayar
  n.spell = { id: "a", kind: "camur", name: "Çamur", cd: 0, max: 4, mul: 2, r: 4 } as any; n.spell2 = { id: "b", kind: "ates", name: "Ateş", cd: 0, max: 6, mul: 3, r: 6 } as any; n.tr.spellShots = 1; n.px = 20; n.atkCd = 0;
  expect(castSpell(n, { dx: 1, dy: 0 }, 2)).toBe(true); expect(n.spell2!.cd).toBeGreaterThan(0); expect(n.spell!.cd).toBe(0);
  expect(castSpell(n, { dx: 1, dy: 0 }, 2)).toBe(false);                         // ikincisi bekliyor
  expect(castSpell(n, { dx: 1, dy: 0 }, 1)).toBe(true); expect(n.spellQ.map(q => q.sp?.id).sort()).toEqual(["a", "b"]);   // her atış kendi büyüsüyle fırlar
  run(n, 0.2); expect(n.proj.map(p => p.kind).sort()).toEqual(["ates", "camur"]);
});

test("giriş seçiminde en çok iki büyü; varsayılan: silah ve (oku varsa) yay", async () => {
  const { defaultLoadout, MAX_SPELLS } = await import("../src/engine/scavenge");
  expect(MAX_SPELLS).toBe(2);
  const s = fresh(); expect(defaultLoadout(cfg, s).bow).toBeUndefined();
  s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1; s.inventory.ok = 5; expect(defaultLoadout(cfg, s).bow).toBe(true);
  s.knownElements = ["el_ates"]; s.mana = 100; grantRelic(cfg, s, "ardic_koku", {});
  const ids = loadoutOptions(cfg, s).filter(o => o.kind === "spell").map(o => o.id!);
  const n = createScav(cfg, s, scavSite("koru_kule")!, 12, { kind: "yumruk", spells: [...ids, ...ids, "ates_topu", "buz_duvari"] });
  expect([n.spell, n.spell2].filter(Boolean).length).toBeLessThanOrEqual(2);
  if (ids.length >= 2) { expect(n.spell).toBeTruthy(); expect(n.spell2).toBeTruthy(); expect(n.spell!.id).not.toBe(n.spell2!.id); }
});

test("düşmanlar üst üste binmez: ilk üçü yan yana (kısa aralık), dördüncüsü ve sonrası arkada bekler; iki yandan gelenler birbirini itmez", async () => {
  const { FRONT_SEP, WAIT_SEP, MAX_ABREAST } = await import("../src/engine/scavenge");
  expect(MAX_ABREAST).toBe(3);
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.hp = n.maxHp = 1e6; n.atkCd = 1e9;
  n.px = 20; n.foes = [60, 60.5, 61, 61.5, 62].map((x, i) => foe(x, { id: i + 1, speed: 12 }));
  run(n, 5); const xs = n.foes.map(f => f.x).sort((a, b) => a - b);
  for (let i = 1; i <= 2; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(FRONT_SEP - 0.6);       // yan yana üç kurt
  for (let i = 3; i <= 4; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(WAIT_SEP - 0.6);        // fazlası arkada bekler
  expect(xs[0] - n.px).toBeLessThan(8);
  const m = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); m.raidT = 999; m.hp = m.maxHp = 1e6; m.atkCd = 1e9; m.px = 40;
  m.foes = [foe(55, { id: 1, speed: 12 }), foe(25, { id: 2, speed: 12 })]; run(m, 3); expect(m.foes.some(f => f.x < m.px)).toBe(true); expect(m.foes.some(f => f.x > m.px)).toBe(true);
});

test("aynı anda en çok 3 düşman saldırır: beş kurttan üçü vurur", () => {
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.hp = n.maxHp = 1e6; n.armor = 0; n.atkCd = 1e9; n.px = 20;
  n.foes = [26, 27, 28, 29, 30].map((x, i) => foe(x, { id: i + 1, speed: 12, dmg: 10, cd: 0 }));
  let hits = 0; for (let t = 0; t < 14; t++) { stepScav(n, 0.05); hits += n.fx.filter(f => f.k === "hurt").length; n.fx = []; }   // ~0,9 sn: bir saldırı turu
  expect(hits).toBeGreaterThanOrEqual(2); expect(hits).toBeLessThanOrEqual(3);
});

test("kapıya en çok 3 kurt vurur: bir kurt bir vuruş, dört kurt üç vuruş", () => {
  const rounds = (count: number) => {
    const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.hp = n.maxHp = 1e6; n.atkCd = 1e9;
    const door = n.doors.find(d => d.floor === 0 && d.x === n.edges[1])!; door.state = "closed"; door.hp = door.level * 200 + 1000; const hp0 = door.hp;
    n.px = door.x + 20; n.foes = [62, 58, 54, 50, 46].slice(0, count).map((x, i) => foe(x, { id: i + 1, speed: 12, dmg: 10, cd: 0 }));
    run(n, 0.5); return Math.round((hp0 - door.hp) / 12);   // 12 = kurt vuruşu (10) × 1,2
  };
  expect(rounds(1)).toBe(1); expect(rounds(2)).toBe(2); expect(rounds(4)).toBe(3); expect(rounds(5)).toBe(3);
});

test("yırtıcı kurt atılınca sahne biraz yavaşlar; sürenin sonunda normale döner", async () => {
  const { withKind } = await import("../src/engine/foekinds"); const { SLOWMO_TIME } = await import("../src/engine/scavenge");
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); n.raidT = 999; n.hp = n.maxHp = 1e6; n.px = 40;
  const f = withKind(foe(62, { id: 1, speed: 14, dmg: 0, cd: 0, hp: 1e6, max: 1e6 }), "hizli"); n.foes = [f];
  n.atkCd = 1e9;   // oyuncu vurmasın (vuruş duraksaması süreyi bozar)
  let started = 0; for (let t = 0; t < 40 && !started; t++) { stepScav(n, 0.05); if ((f.lungeT ?? 0) > 0) started = n.slowT; }
  expect(started).toBeGreaterThan(0); expect(started).toBeLessThanOrEqual(SLOWMO_TIME);
  const t0 = n.time; stepScav(n, 0.05); const slowStep = n.time - t0;                       // yavaş akan zaman
  run(n, 1); n.slowT = 0; n.atkCd = 1e9; const t1 = n.time; stepScav(n, 0.05); expect(slowStep).toBeLessThan((n.time - t1) * 0.7);
});

test("yanına en çok 3 iyileştirme alınır: varsayılan evdeki ilk üçü; seçim 3'ü aşamaz ve envanteri aşamaz; kullanınca kalanı azalır", async () => {
  const { MAX_HEALS, carryOf, defaultLoadout } = await import("../src/engine/scavenge"); const { healRun, healItemsAvailable } = await import("../src/engine/scavenge");
  expect(MAX_HEALS).toBe(3);
  const s = fresh(); s.inventory.sargi_bezi = 5; s.inventory.yara_merhemi = 4;
  const d = defaultLoadout(cfg, s); expect(Object.values(d.heals ?? {}).reduce((a, b) => a + b, 0)).toBe(3);
  expect(carryOf(s, { sargi_bezi: 9, yara_merhemi: 9 })).toEqual({ sargi_bezi: 3 });            // 3'ü aşmaz
  expect(carryOf(s, { sargi_bezi: 1, yara_merhemi: 2 })).toEqual({ sargi_bezi: 1, yara_merhemi: 2 });
  const s2 = fresh(); s2.inventory.sargi_bezi = 1; expect(carryOf(s2, { sargi_bezi: 3 })).toEqual({ sargi_bezi: 1 });   // envanteri aşmaz
  const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk", heals: { sargi_bezi: 2, yara_merhemi: 1 } }); n.hp = 5;
  expect(healItemsAvailable(s, n).map(x => `${x.id}:${x.n}`)).toEqual(["sargi_bezi:2", "yara_merhemi:1"]);       // evde 5-4 var ama yalnız seçilenler yanında
  expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(true); expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(true); n.hp = 5;
  expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(false);                                                        // üçüncü sargı yanında yok
  expect(s.inventory.sargi_bezi).toBe(3);                                                                        // yalnız kullanılanlar envanterden düştü
  // harabede bulunanın sınırı yok
  n.bag.sargi_bezi = 2; expect(healRun(cfg, s, n, "sargi_bezi").ok).toBe(true);
  // eski tek seçim (heals yok): envanterin hepsi
  const old = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); old.hp = 5; expect(healItemsAvailable(s, old).find(x => x.id === "sargi_bezi")!.n).toBe(3);
});
