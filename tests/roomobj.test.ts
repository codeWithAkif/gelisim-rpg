// Harabe taktiği: oda nesneleri (avize, barut, yağ, çamur, su) ve kurt sürüsü (alfa, ateşten ürkme, kanat).
import { test, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { setInput, createScav, stepScav, scavSite, hitObject, shootArrow, speedOf, castSpell, type Scav, type SFoe } from "../src/engine/scavenge";
import { reaction, placeObjects, pickAlfa, OBJ_INFO, BARUT_R, type RoomObj } from "../src/engine/roomobj";
import { Rng } from "../src/engine/rng";

const fresh = () => { const s = newGame(cfg, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; return s; };
const run = (n: Scav, sec: number) => { for (let t = 0; t < sec / 0.05 && n.phase === "play"; t++) stepScav(n, 0.05); };
let wid = 100;
const wolf = (x: number, o: Partial<SFoe> = {}): SFoe => ({ id: wid++, def: "kurt", x, floor: 0, hp: 1e6, max: 1e6, speed: 14, dmg: 0, cd: 0, human: false, climbT: 0, toFloor: 0, hitT: 0, root: 0, slow: 0, burn: 0, ...o });
const mk = () => { const n = createScav(cfg, fresh(), scavSite("koru_kulube")!, 3, { kind: "yumruk" }); n.foes = []; n.objs = []; n.zones = []; n.px = 60; n.hp = n.maxHp = 100; return n; };
let oid = 1;
const obj = (n: Scav, kind: RoomObj["kind"], x: number): RoomObj => { const o: RoomObj = { id: 9000 + oid++, kind, x, floor: 0 }; n.objs.push(o); return o; };

test("tepki tablosu: avize her şeyle düşer, barut ateş/şimşek/okla patlar, yağ ateşle yanar, çamur ve su dökülür", () => {
  expect(reaction("avize", "buz")).toBe("dus");
  expect(reaction("barut", "ates")).toBe("patla"); expect(reaction("barut", "simsek")).toBe("patla"); expect(reaction("barut", "ok")).toBe("patla"); expect(reaction("barut", "buz")).toBeNull();
  expect(reaction("yag", "ates")).toBe("yan"); expect(reaction("yag", "ok")).toBe("dok");
  expect(reaction("camur", "ates")).toBe("dok"); expect(reaction("su", "ok")).toBe("dok");
  for (const k of Object.keys(OBJ_INFO)) expect(OBJ_INFO[k as RoomObj["kind"]].name.length).toBeGreaterThan(2);
});

test("yerleşim: aynı tohum aynı sonuç, nesneler birbirine ve engele yaklaşmaz, harabede nesne var", () => {
  const args = { rooms: 6, edges: [0, 70, 140, 280, 350, 420, 490], floors: 2, tier: 2, free: () => [24, 466] as [number, number], avoid: (_f: number, x: number) => Math.abs(x - 100) < 10 };
  const a = placeObjects({ ...args, rng: new Rng(5) }), b = placeObjects({ ...args, rng: new Rng(5) });
  expect(a).toEqual(b); expect(a.length).toBeGreaterThan(2);
  for (const o of a) { expect(Math.abs(o.x - 100)).toBeGreaterThanOrEqual(10); for (const p of a) if (p !== o && p.floor === o.floor) expect(Math.abs(p.x - o.x)).toBeGreaterThanOrEqual(14); }
  let any = 0; for (let sd = 1; sd < 8; sd++) any += createScav(cfg, fresh(), scavSite("koru_kule")!, sd, { kind: "yumruk" }).objs.length; expect(any).toBeGreaterThan(5);
});

test("avize: ipi kopunca altındaki kurda hasar verir ve sersemletir; uzaktakine dokunmaz; bir kez düşer", () => {
  const n = mk(); n.px = 20; const near = wolf(80), far = wolf(120); n.foes.push(near, far); const o = obj(n, "avize", 80);
  hitObject(n, o, "ok"); expect(o.gone).toBe(true); expect(near.hp).toBeLessThan(near.max); expect(near.root).toBeGreaterThan(1); expect(far.hp).toBe(far.max);
  const hp = near.hp; hitObject(n, o, "ok"); expect(near.hp).toBe(hp);
});

test("avize altındayken kendi üstüne düşer; atılırken sıyrılırsın", () => {
  const n = mk(); n.px = 80; const o = obj(n, "avize", 80); hitObject(n, o, "ok"); expect(n.hp).toBeLessThan(100);
  const m = mk(); m.px = 80; m.dashT = 0.2; const o2 = obj(m, "avize", 80); hitObject(m, o2, "ok"); expect(m.hp).toBe(100);
});

test("barut: patlayınca menzildeki kurt yanar ve hasar alır, uzaktaki almaz; yakınındaki barut zincirle patlar; kapalı kapı kırılır", () => {
  const n = mk(); n.px = 20; const near = wolf(70), far = wolf(70 + BARUT_R + 6); n.foes.push(near, far);
  const b1 = obj(n, "barut", 66), b2 = obj(n, "barut", 66 + BARUT_R - 4);
  n.doors.push({ floor: 0, x: 62, level: 1, hp: 200, state: "closed" });
  hitObject(n, b1, "ates"); expect(b1.gone).toBe(true); expect(near.hp).toBeLessThan(near.max); expect(near.burn).toBeGreaterThan(0);
  expect(n.doors[n.doors.length - 1].state).toBe("broken");
  expect(b2.gone).toBeFalsy(); run(n, 0.5); expect(b2.gone).toBe(true);   // fitil bitince zincirleme
});

test("barut kendine de zarar verir; atılırken sıyrılırsın", () => {
  const n = mk(); n.px = 60; const b = obj(n, "barut", 64); hitObject(n, b, "ok"); expect(n.hp).toBeLessThan(100); expect(n.hp).toBeGreaterThan(60);
});

test("ok yoldaki barut fıçısını vurur ve patlatır (düz atış alçak nesneye)", () => {
  const n = mk(); n.bow = true; n.ammo = 5; n.atkCd = 0; n.px = 30; n.face = 1; const b = obj(n, "barut", 60); const w = wolf(66); n.foes.push(w);
  expect(shootArrow(n)).toBe(true); expect(b.gone).toBe(true); expect(w.hp).toBeLessThan(w.max);
});

test("avize yalnız yukarı açılı atışla vurulur; düz ok altından geçer", () => {
  const n = mk(); n.bow = true; n.ammo = 5; n.atkCd = 0; n.px = 30; n.face = 1; const a = obj(n, "avize", 55);
  shootArrow(n); expect(a.gone).toBeFalsy();
  n.atkCd = 0; shootArrow(n, { dx: 1, dy: -1.4 }); expect(a.gone).toBe(true);
});

test("yağ: dökülünce şerit olur, içindeki kurt kayıp yavaşlar; ateş tutuşturur, yanan şerit kurdu yakar", () => {
  const n = mk(); n.px = 20; const o = obj(n, "yag", 70); hitObject(n, o, "ok");
  expect(n.zones.some(z => z.kind === "yag")).toBe(true);
  const w = wolf(70); n.foes.push(w); run(n, 0.2); expect(w.root).toBeGreaterThan(0); expect(w.slow).toBeGreaterThan(0);
  n.proj.push({ id: 1, kind: "ates", x: 40, floor: 0, dir: 1, left: 150, base: 10, r: 8, conf: true, room: 0 }); run(n, 1.0);
  expect(n.zones.some(z => z.kind === "ates")).toBe(true);
});

test("yanan yağ şeridi kurtları durdurur: şeridin öte yanındaki oyuncuya ulaşamazlar", () => {
  const n = mk(); n.px = 40; n.zones.push({ id: 1, kind: "ates", x: 90, floor: 0, r: 7, t: 6 }); const w = wolf(130); n.foes.push(w);
  run(n, 4); expect(w.x).toBeGreaterThan(90 + 7); expect(n.hp).toBe(100);
  const m = mk(); m.px = 40; m.zones.push({ id: 1, kind: "ates", x: 90, floor: 0, r: 7, t: 6 }); const h = wolf(130, { human: true, def: "haydut" }); m.foes.push(h);   // insan ateşten ürkmez
  run(m, 4); expect(h.x).toBeLessThan(90);
});

test("yanan şeride giren oyuncu yanar", () => {
  const n = mk(); n.px = 90; n.zones.push({ id: 1, kind: "ates", x: 90, floor: 0, r: 7, t: 6 }); run(n, 2); expect(n.hp).toBeLessThan(100);
});

test("çamur oyuncuyu yavaşlatır, su kurdu ıslatır; ıslakken şimşek iletken, su şeridi şimşeği içindekilere iletir", () => {
  const n = mk(); const v = speedOf(n); n.zones.push({ id: 1, kind: "camur", x: 60, floor: 0, r: 7, t: 20 }); expect(speedOf(n)).toBeLessThan(v);
  const m = mk(); m.px = 20; const o = obj(m, "su", 80); hitObject(m, o, "ok"); const w1 = wolf(80), w2 = wolf(86); m.foes.push(w1, w2); run(m, 0.2); expect(w1.wet).toBeGreaterThan(0);
  const hp1 = w1.hp, hp2 = w2.hp; m.proj.push({ id: 1, kind: "simsek", x: 40, floor: 0, dir: 1, left: 150, base: 50, r: 6 }); run(m, 1.2);
  expect(w1.hp).toBeLessThan(hp1); expect(w2.hp).toBeLessThan(hp2);
});

test("su yanan şeridi söndürür", () => {
  const n = mk(); n.px = 20; n.zones.push({ id: 1, kind: "ates", x: 80, floor: 0, r: 7, t: 6 }); const o = obj(n, "su", 80); hitObject(n, o, "ok");
  expect(n.zones.some(z => z.kind === "ates")).toBe(false);
});

test("sürü: üç kurt varsa en canlısı alfa olur; alfa düşünce ötekiler ürküp kaçar", () => {
  const n = mk(); n.px = 60; const a = wolf(90, { max: 2e6, hp: 2e6 }), b = wolf(100), c = wolf(110); n.foes.push(b, a, c);
  expect(pickAlfa([a, b, c])).toBe(a); run(n, 0.2); expect(a.alfa).toBe(true); expect(b.alfa).toBeFalsy();
  a.hp = 0.0001; run(n, 0.0); const hurt = n.foes.includes(a); expect(hurt).toBe(true);
  // alfayı öldür
  a.hp = 1; (n as unknown as { melee: number }).melee = 1e9; n.px = a.x - 3; n.face = 1; n.atkCd = 0; run(n, 0.2);
  expect(n.foes.includes(a)).toBe(false); expect(b.fear ?? 0).toBeGreaterThan(0);
  const x0 = b.x; run(n, 1); expect(Math.abs(b.x - n.px)).toBeGreaterThanOrEqual(Math.abs(x0 - n.px) - 0.01);
});

test("iki kurt sürü sayılmaz (alfa çıkmaz)", () => {
  const n = mk(); n.foes.push(wolf(90), wolf(100)); run(n, 0.3); expect(n.foes.some(f => f.alfa)).toBe(false);
});

test("kanat: sürüde bekleyen kurt oyuncunun üstünden atlayıp arkaya geçer; arkası duvarsa atlamaz", () => {
  const n = mk(); n.px = 100; n.foes.push(wolf(112), wolf(124), wolf(136), wolf(148));
  let crossed = false; for (let t = 0; t < 400 && !crossed; t++) { stepScav(n, 0.05); if (n.foes.some(f => f.x < n.px - 2)) crossed = true; }
  expect(crossed).toBe(true);
  const m = mk(); m.px = 5; m.foes.push(wolf(17), wolf(29), wolf(41), wolf(53)); run(m, 20); expect(m.foes.every(f => f.x >= m.px - 0.5)).toBe(true);   // sırtın duvarda: arkaya geçemezler
});

test("ateş büyüsü kurdu geri sıçratır", () => {
  const n = mk(); n.px = 20; n.spell = { id: "x", kind: "ates", name: "Ateş", cd: 0, max: 3, mul: 1, r: 8, bolt: null } as never; const w = wolf(50); n.foes.push(w);
  n.proj.push({ id: 1, kind: "ates", x: 40, floor: 0, dir: 1, left: 150, base: 5, r: 8, conf: true, room: 0 }); run(n, 0.5);
  expect(w.fear ?? 0).toBeGreaterThan(0); void castSpell;
});

test("kapıyı kendin aç/kapat: açıkken kurt içeri girer, kapalıyken durur; kırık kapı değişmez", async () => {
  const { toggleDoor } = await import("../src/engine/scavenge");
  const n = mk(); n.px = 60; n.doors = [{ floor: 0, x: 66, level: 1, hp: 200, state: "open" }];
  expect(toggleDoor(n)).toBe("kapandi"); expect(n.doors[0].state).toBe("closed");
  const w = wolf(100); n.foes.push(w); run(n, 1); expect(w.x).toBeGreaterThan(66);
  expect(toggleDoor(n)).toBe("acildi"); n.doors[0].state = "broken"; expect(toggleDoor(n)).toBe("none");
});

test("ateş duvarı top gibi uçmaz: önüne yanan şerit kurar; içindekini yakar, kurtlar geçemez; buz duvarı da kurtları durdurur", () => {
  const n = mk(); n.px = 30; n.face = 1; n.spell = { id: "sy_x", kind: "ates", name: "Ateş duvarı", cd: 0, max: 3, mul: 3, r: 8, wall: 3 } as never;
  const inside = wolf(48); const beyond = wolf(120); n.foes.push(inside, beyond);
  expect(castSpell(n)).toBe(true); run(n, 0.3);
  expect(n.proj.length).toBe(0); const z = n.zones.find(q => q.kind === "ates"); expect(z).toBeTruthy(); expect(z!.r).toBeGreaterThan(8);
  expect(inside.burn).toBeGreaterThan(0); run(n, 4); expect(beyond.x).toBeGreaterThan(z!.x + z!.r - 0.5);
  const m = mk(); m.px = 30; m.face = 1; m.spell = { id: "buz_duvari", kind: "buz", name: "Buz duvarı", cd: 0, max: 3, mul: 1, r: 8, wall: 4 } as never;
  const w = wolf(130); m.foes.push(w); castSpell(m); run(m, 3); const bz = m.zones.find(q => q.kind === "buz")!; expect(bz).toBeTruthy(); expect(w.x).toBeGreaterThan(bz.x + bz.r - 0.5);
});

test("duvar büyüsü kapalı kapının önünde biter, yer yoksa kurulmaz", () => {
  const n = mk(); n.px = 30; n.face = 1; n.doors = [{ floor: 0, x: 60, level: 1, hp: 200, state: "closed" }]; n.spell = { id: "sy_x", kind: "ates", name: "Ateş duvarı", cd: 0, max: 3, mul: 3, r: 8, wall: 3 } as never;
  castSpell(n); run(n, 0.3); const z = n.zones.find(q => q.kind === "ates"); if (z) expect(z.x + z.r).toBeLessThanOrEqual(60);
  const m = mk(); m.px = 30; m.face = 1; m.doors = [{ floor: 0, x: 36, level: 1, hp: 200, state: "closed" }]; m.spell = n.spell; castSpell(m); run(m, 0.3); expect(m.zones.length).toBe(0);
});

test("atılma 3 soluk hakkıyla çalışır: hak bitince atılamazsın, zamanla dolar", async () => {
  const { dash, DASH_MAX } = await import("../src/engine/scavenge");
  const n = mk(); expect(n.dashN).toBe(DASH_MAX);
  for (let i = 0; i < DASH_MAX; i++) { expect(dash(n)).toBe(true); run(n, 0.5); }
  expect(dash(n)).toBe(false); expect(n.dashN).toBeLessThan(1);
  run(n, 6); expect(dash(n)).toBe(true);
});

test("sürüde sıçramalar art arda gelir: aynı anda iki kurt hazırlanmaz", () => {
  const n = mk(); n.px = 40; n.hp = n.maxHp = 1e6; for (const x of [62, 66, 70]) n.foes.push(wolf(x, { kind: "hizli" }));
  let overlap = 0; for (let t = 0; t < 120; t++) { stepScav(n, 0.05); if (n.foes.filter(f => (f.lungeW ?? 0) > 0).length > 1) overlap++; }
  expect(overlap).toBe(0);
});

test("baskının yeri önceden bellidir ve baskın o yerden gelir", async () => {
  const { raidSpot } = await import("../src/engine/scavenge");
  const n = mk(); n.alerted = true; n.raidT = 0.1; n.foes = []; const sp = raidSpot(n); expect(raidSpot(n)).toEqual(sp);
  run(n, 0.5); expect(n.wave).toBe(1); const near = n.foes.filter(f => f.floor === sp.floor && Math.abs(f.x - sp.x) <= 8).length; expect(near).toBeGreaterThanOrEqual(Math.ceil(n.foes.length * 0.75) - 1);
});

test("baskını az can kaybıyla bitirirsen ödül: temiz tam, orta yarım, ağır kayıpta yok", async () => {
  const { raidBonus } = await import("../src/engine/roomobj");
  const full = raidBonus(2, 1, 0.05)!; const half = raidBonus(2, 1, 0.3)!; expect(full.label).toBe("Temiz savunma"); expect(half.money).toBe(Math.round(full.money / 2)); expect(raidBonus(2, 1, 0.6)).toBeNull();
  const n = mk(); n.alerted = true; n.raidT = 0.1; n.foes = []; n.px = 20; run(n, 0.5); expect(n.raidIds.length).toBeGreaterThan(0);
  const m0 = n.money; n.foes = n.foes.filter(f => !n.raidIds.includes(f.id)); run(n, 0.2); expect(n.money).toBeGreaterThan(m0); expect(n.raidIds.length).toBe(0);
});

test("tuzaklı kutu: fark edip kaçarsan tuzak uzakta patlar, dönünce hasar yok", async () => {
  const { TRAP_FUSE } = await import("../src/engine/scavenge");
  const n = mk(); n.px = 60; n.hp = n.maxHp = 100; n.spots = [{ id: 1, x: 60, floor: 0, name: "Sandık", stages: [{ kind: "empty", time: 3 }, { kind: "empty", time: 3 }, { kind: "empty", time: 3 }], stage: 0, prog: 0.7, done: false, trapped: true, seen: true }];
  n.searchId = 1; setInputFar(n, 1); run(n, 0.3);   // kaçıyor
  expect(n.spots[0].fuse !== undefined || n.spots[0].trapped === false).toBe(true);
  run(n, TRAP_FUSE / 1.3 + 0.5); expect(n.spots[0].trapped).toBe(false); expect(n.hp).toBe(100);
  setInputFar(n, 0); n.px = 60; run(n, 4); expect(n.hp).toBe(100);   // geri dönüp aramaya devam: güvenli
});

test("tuzak patlarken yanındaysan hasar yersin", () => {
  const n = mk(); n.px = 60; n.hp = n.maxHp = 100; n.spots = [{ id: 1, x: 60, floor: 0, name: "Sandık", stages: [{ kind: "empty", time: 3 }, { kind: "empty", time: 3 }, { kind: "empty", time: 3 }], stage: 0, prog: 0.7, done: false, trapped: true, seen: true, fuse: 0.05 }];
  run(n, 0.2); expect(n.hp).toBeLessThan(100);
});

test("iyileştirme sınırı: yanında en çok 3; kutudan çıkan fazlası yanına sığmaz, eve gider", async () => {
  const { healsHeld, MAX_HEALS, finishScav } = await import("../src/engine/scavenge");
  const s = fresh(); const n = createScav(cfg, s, scavSite("koru_kulube")!, 3, { kind: "yumruk", heals: { sargi_bezi: 3 } }); s.inventory.sargi_bezi = 3;
  expect(healsHeld(n)).toBeLessThanOrEqual(MAX_HEALS);
  n.carry = { sargi_bezi: 2 }; n.bag = {}; n.spots = [{ id: 1, x: 40, floor: 0, name: "Sandık", stages: [{ kind: "item", item: "yara_merhemi", n: 4, time: 0.5 }, { kind: "empty", time: 1 }, { kind: "empty", time: 1 }], stage: 0, prog: 0, done: false }];
  n.px = 40; n.foes = []; run(n, 2); expect(healsHeld(n)).toBe(MAX_HEALS); expect(n.stash?.yara_merhemi).toBe(3);
  n.phase = "over"; n.result = "exit"; const before = s.inventory.yara_merhemi ?? 0; finishScav(cfg, s, n); expect((s.inventory.yara_merhemi ?? 0) - before).toBe(4);
});

test("5. seviyede her harabede bekçibaşı ve onun salonunda mühürlü sandık; patron ayaktayken sandık açılmaz", async () => {
  const { CHEST_ID, nearSpot, sealed, harabeSave } = await import("../src/engine/scavenge");
  const s = fresh(); harabeSave(s, "koru_kulube").level = 5;
  const n = createScav(cfg, s, scavSite("koru_kulube")!, 3, { kind: "yumruk" });
  const boss = n.foes.find(f => f.boss); expect(boss).toBeTruthy(); const ch = n.spots.find(q => q.id === CHEST_ID)!; expect(ch).toBeTruthy();
  n.floor = ch.floor; n.py = ch.floor; n.px = ch.x; expect(sealed(n, ch)).toBe(true); expect(nearSpot(n)?.id).not.toBe(CHEST_ID);
  n.foes = n.foes.filter(f => !f.boss); expect(sealed(n, ch)).toBe(false); expect(nearSpot(n)?.id).toBe(CHEST_ID);
  const s4 = fresh(); harabeSave(s4, "koru_kulube").level = 4; expect(createScav(cfg, s4, scavSite("koru_kulube")!, 3, { kind: "yumruk" }).foes.some(f => f.boss)).toBe(false);
});

const setInputFar = (n: Scav, dx: number) => setInput(n, dx, 0);

test("ekonomi: harabe bakırı az (çarpan 0,4, seviye başına %5); tam boşaltılan harabe 5 gün bekler", async () => {
  const { LOOT_MONEY, LEVEL_MONEY, RENEW_DAYS, canStartScav, finishScav, harabeSave, siteProgress } = await import("../src/engine/scavenge");
  expect(LOOT_MONEY).toBeLessThanOrEqual(0.5); expect(LEVEL_MONEY).toBeLessThanOrEqual(0.05);
  const sum = (lv: number) => { const s = fresh(); harabeSave(s, "koru_kule").level = lv; const n = createScav(cfg, s, scavSite("koru_kule")!, 3, { kind: "yumruk" }); return n.spots.reduce((a, sp) => a + sp.stages.reduce((b, st) => b + (st.kind === "money" ? st.money ?? 0 : 0), 0), 0); };
  expect(sum(1)).toBeLessThan(40); expect(sum(10)).toBeLessThan(sum(1) * 1.6);
  const s = fresh(); s.day = 10; const n = createScav(cfg, s, scavSite("koru_kulube")!, 3, { kind: "yumruk" });
  for (const sp of n.spots) { sp.done = true; sp.stage = 3; harabeSave(s, "koru_kulube").stages[sp.id] = 3; }
  n.phase = "over"; n.result = "exit"; const r = finishScav(cfg, s, n); expect(r.leveledUp).toBe(2);
  expect(harabeSave(s, "koru_kulube").readyDay).toBe(10 + RENEW_DAYS); expect(canStartScav(s, "koru_kulube").ok).toBe(false);
  s.day = 10 + RENEW_DAYS; expect(canStartScav(s, "koru_kulube").reason ?? "").not.toMatch(/yeniden dolar/); void siteProgress;
});

test("bekçibaşı bakır değil malzeme bırakır", () => {
  const n = mk(); n.px = 40; const b = wolf(44, { boss: true, hp: 1, max: 1, speed: 0 }); n.foes = [b]; n.hp = n.maxHp = 1e6; n.atkCd = 0; n.face = 1; n.melee = 1e6; const g0 = n.ground.length;
  for (let i = 0; i < 40 && n.foes.includes(b); i++) { b.idle = false; stepScav(n, 0.05); }
  expect(n.foes.includes(b)).toBe(false); expect(n.ground.length).toBeGreaterThan(g0); expect(n.money).toBeLessThan(15);
});

import { createScav as _cs, scavSite as _ss, dropBait, stepScav as _st, YEM_SURE } from "../src/engine/scavenge";
import { config as _cfg } from "../src/engine/config";
import { newGame as _ng } from "../src/engine/state";
test("yem: peynir bırakılır, kurt yemeğe gider ve oyalanır; peynir yoksa bırakılmaz", () => {
  const s = _ng(_cfg, 4); s.location = "koru"; s.quests.kurt = { status: "bitti", count: 1 }; s.inventory.peynir = 1;
  const n = _cs(_cfg, s, _ss("koru_agil")!, 5, { kind: "yumruk" }); n.raidT = 999;
  expect(n.yem).toBe(1); expect(dropBait(n)).toBe(true); expect(dropBait(n)).toBe(false); expect(n.baits!.length).toBe(1);
  const w = n.foes.find(f => f.def.includes("kurt")); if (w) { w.idle = false; w.floor = n.floor; w.x = n.px + 40; for (let i = 0; i < 40; i++) _st(n, 0.05); expect(Math.abs(w.x - n.px)).toBeLessThan(40); }
  expect(YEM_SURE).toBeGreaterThan(0);
});

test("ateş halkası (ateş duvarı Sv5): harabede iki yana açılan alev cephesi iki yandaki kurdu yakar, kapalı kapının ötesine geçmez", () => {
  const n = mk(); n.px = 60; n.face = 1; n.doors = [{ floor: 0, x: 48, level: 1, hp: 200, state: "closed" }];
  n.spell = { id: "sy_el_ates_duvar", kind: "ates", name: "Ateş duvarı", cd: 0, max: 3, mul: 3, r: 8, wall: 3, yet: ["serbest", "halka", "kalici", "yayilan"] } as never;
  const sag = wolf(75); const sol = wolf(52); const kapiArdi = wolf(40); n.foes.push(sag, sol, kapiArdi);
  expect(castSpell(n)).toBe(true); run(n, 0.5);
  expect(n.halkalar?.length ?? 0).toBeLessThanOrEqual(1);
  run(n, 1.5);
  expect(sag.burn).toBeGreaterThan(0); expect(sol.burn).toBeGreaterThan(0); expect(kapiArdi.burn ?? 0).toBe(0);
  expect(n.halkalar).toHaveLength(0); const z = n.zones.filter(q => q.kind === "ates"); expect(z.length).toBe(2);
  expect(z.every(q => q.x > 48)).toBe(true);
});
