// Ahitler: her ahit bir rastlantıyla başlar, hikâyesi ve bilmecesi sırayla açılır, son savaş ahdi tamamlar; eşya en sonda gelir, büyü güçlenir.
import { test, expect } from "vitest";
import { QUESTS } from "../src/content/world";
import { NPC_PLACE } from "../src/content/map";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { questList, acceptQuest, completeQuest, teslimEt } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";
import { AHITLER, AHIT_QUESTS, AHIT_IZ, AHIT_YARDIM, AHIT_MAPS, TAHTA } from "../src/content/ahitler";
import { rastlantiDene, bekleyenIz, RASTLANTI_KESIN } from "../src/engine/rastlanti";
import { kadimGelir, kadimEtki, KADIM_ESIK, KADIM_TUR } from "../src/engine/kadim-yardim";
import { createBattle, enemyTurn, player, enemies, DEFAULT_PLAN } from "../src/engine/combat";
import { createSiege, step } from "../src/engine/siege";
import { siegeFromFoes } from "../src/engine/encounter";
import { Rng } from "../src/engine/rng";
import { arrive } from "../src/engine/travel";
import { MAPS } from "../src/content/world";
import { RELIC_SPELLS, KADIM_KIND } from "../src/content/spells";
import { SPELL_FX } from "../src/engine/magic";
import { AHIT_GUC, ahitSayac, ahitTamam, tamamTurler } from "../src/engine/ahit";
import { buyuGuc } from "../src/engine/buyugelisim";
import { SCENES } from "../src/content/scenes";

function finish(s: GameState, id: string) {
  const v = questList(s).find(q => q.def.id === id);
  expect(v?.status, id).toBe("yeni");
  acceptQuest(s, id); completeQuest(cfg, s, id);
  for (const t of [...(s.teslim ?? [])]) { const d = QUESTS.find(q => q.id === t.id)!; s.location = NPC_PLACE[d.giverNpc]; teslimEt(cfg, s, t.id); }
  advanceStory(s);
}
const zincir = (id: string) => AHIT_QUESTS.filter(q => q.id.startsWith(`ah_${id}_`) && !q.id.endsWith("_bul")).map(q => q.id);

test("her ahdin büyüsü eşyasından gelir, dört sahnede tanımlıdır, sahneleri kayıtlıdır", () => {
  for (const a of AHITLER) {
    expect(RELIC_SPELLS[a.buyu], a.id).toBe(a.nisan);
    expect(KADIM_KIND[a.buyu], a.buyu).toBeTruthy();
    expect(SPELL_FX[a.buyu], a.buyu).toBeTruthy();
  }
  for (const q of AHIT_QUESTS) expect(SCENES[q.id], q.id).toBeTruthy();
});

test("bütün ahitler sırayla bulunur, kullanılır, öğrenilir ve büyüyü güçlendirir", () => {
  const s = newGame(cfg, 21); s.introDone = true;
  s.story.reached = ["kivilcim", "ates_kurt", "k_varis", "k_defter", "a_gecit", "a_iceride", "a_koy", "d_kul", "d_bahar", "e_sonra"];
  advanceStory(s);
  for (const a of AHITLER.filter(a => !a.bosSayfa && !a.kendi)) {
    const iz = AHIT_IZ.find(r => r.id === a.id)!;
    expect(iz, a.id).toBeTruthy();
    // rastlantıyla başlar: görev yok, eşya en sonda; son savaşı kazanınca ahit de tamam
    if (s.story.flags[iz.bayrak] === undefined) expect(questList(s).some(q => q.def.id === iz.ilk), a.id).toBe(false);
    s.location = iz.yer; const rng = new Rng(3);
    for (let i = 0; i < RASTLANTI_KESIN * 3 && s.story.flags[iz.bayrak] === undefined; i++) rastlantiDene(s, iz.yer, rng, iz.nasil);   // aynı yerde başka bir ahdin izi önce çıkabilir
    expect(s.story.flags[iz.bayrak], a.id).toBeDefined();
    advanceStory(s);
    const once = buyuGuc(s, a.buyu);
    for (const id of [iz.ilk, ...zincir(a.id)]) { finish(s, id); if (id !== a.son) expect(s.relics ?? [], id).not.toContain(a.nisan); }
    expect(s.relics, a.id).toContain(a.nisan);
    expect(ahitTamam(s, a), a.id).toBe(true);
    expect(buyuGuc(s, a.buyu)).toBeCloseTo(once * AHIT_GUC, 5);
    // son görev bir savaştır ve kadim yardımı vardır
    const son = AHIT_QUESTS.find(q => q.id === a.son)!;
    expect(son.battle, a.son).toBeTruthy(); expect(AHIT_YARDIM[a.son]?.spell, a.son).toBe(a.buyu);
  }
  expect(tamamTurler(s).sort()).toEqual(["karga", "kilic", "sarmasik"]);
  const say = ahitSayac(s); expect(say.tamam).toBe(say.toplam);
  // Boş sayfa son ahitten sonra açılır.
  finish(s, "ah_bos");
  expect(s.relics).toContain("bos_sayfa");
  for (const q of AHIT_QUESTS) expect((s.quests[q.id]?.count ?? 0) > 0, q.id).toBe(true);
});

test("rastlantı: yalnız doğru yerde, sayfası açılınca ve bir kez; en geç üçüncü aramada çıkar", () => {
  const s = newGame(cfg, 5); s.introDone = true;
  expect(bekleyenIz(s, "yayla")).toEqual([]);   // kıvılcımdan önce yok
  s.story.reached.push("kivilcim");
  expect(rastlantiDene(s, "koru", new Rng(1))).toBeUndefined();   // yanlış yer
  for (let seed = 0; seed < 20; seed++) {
    const t = newGame(cfg, seed); t.story.reached.push("kivilcim");
    let n = 0; const rng = new Rng(seed * 7 + 1);
    while (!rastlantiDene(t, "yayla", rng)) n++;
    expect(n, String(seed)).toBeLessThan(RASTLANTI_KESIN);
    expect(rastlantiDene(t, "yayla", rng)).toBeUndefined();   // bir kez
  }
  // eski kayıt: eşya zaten eldeyse rastlantı beklenmez
  const e = newGame(cfg, 9); e.story.reached.push("kivilcim"); e.relics = ["kara_tuy"];
  expect(bekleyenIz(e, "yayla")).toEqual([]);
});

test("Temür'ün tahtası: doğu güneyi bir çentikle geçer, batıdan neredeyse hiç gelmez", () => {
  const say: Record<string, number> = {};
  for (const r of TAHTA) for (const p of r.split(": ").slice(1).join(": ").split(" · ")) { const m = p.match(/^(.*?) ([| ]+)$/)!; say[m[1]] = (say[m[1]] ?? 0) + (m[2].match(/\|/g)?.length ?? 0); }
  expect(say).toEqual({ "doğan güneş": 19, "öğle güneşi": 18, "kutup yıldızı": 11, "batan güneş": 2 });
});

test("halka bilmecesinin tek çözümü var", () => {
  const b = SCENES.ah_kok_2.beats.find(x => x.t === "sirala") as Extract<(typeof SCENES)["x"]["beats"][number], { t: "sirala" }>;
  const perm = (a: string[]): string[][] => a.length <= 1 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
  const uyar = (o: string[]) => { const i = (n: string) => o.indexOf(n);
    return i("Ardıç") === 4 && i("Meşe") < i("Kayın") && i("Kayın") < i("Söğüt") && Math.abs(i("Çınar") - i("Söğüt")) !== 1 && i("Çınar") !== 0; };
  const cozum = perm(b.adlar).filter(uyar);
  expect(cozum).toEqual([b.dogru.map(i => b.adlar[i])]);
});

test("ninni bilmecesinin tek çözümü var", () => {
  const b = SCENES.ah_sac_1.beats.find(x => x.t === "sirala") as Extract<(typeof SCENES)["x"]["beats"][number], { t: "sirala" }>;
  const perm = (a: number[]): number[][] => a.length <= 1 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
  // 0 sen uyurken ben, 1 uyu, 2 bahar ben, 3 yorgan, 4 beşik
  const uyar = (o: number[]) => { const i = (n: number) => o.indexOf(n);
    return i(2) === 4 && Math.abs(i(0) - i(2)) === 1 && i(3) < i(4) && i(4) === 2 && i(1) !== 0; };
  expect(perm([0, 1, 2, 3, 4]).filter(uyar)).toEqual([b.dogru]);
});

test("sayı bilmeceleri: çentikler 143, verilmeyen kor dördüncü gece söner, gürültü sıfıra iner", () => {
  expect(10 * 7 + (9 * 7 + 5) + (8 - 3)).toBe(143);
  let kor = 9, gece = 0; while (kor > 0) { gece++; kor -= 3; if (kor > 0) kor += 1; }
  expect(gece).toBe(4);
  const bil = (id: string) => SCENES[id].beats.find(x => x.t === "bilmece") as Extract<(typeof SCENES)["x"]["beats"][number], { t: "bilmece" }>;
  expect(bil("ah_kabza_1").dogru).toBe(1); expect(bil("ah_kor_1").dogru).toBe(1); expect(bil("ah_civi_1").dogru).toBe(2);
  // her ahdin bul'dan sonraki hikâyesinde en az bir bilmece ya da sıralama var
  for (const a of AHITLER.filter(a => !a.bosSayfa && !a.kendi))
    expect(zincir(a.id).some(id => SCENES[id].beats.some(x => x.t === "bilmece" || x.t === "sirala")), a.id).toBe(true);
});

test("varışta rastlantı: uzak ahitlerin başı o yere varınca çıkar, aramayla çıkmaz", () => {
  const s = newGame(cfg, 6); s.introDone = true; s.story.reached.push("k_defter");
  expect(bekleyenIz(s, "ayaz_gecit", "ara")).toEqual([]);
  expect(bekleyenIz(s, "ayaz_gecit", "var").map(r => r.id)).toEqual(["kabza"]);
  for (let i = 0; i < RASTLANTI_KESIN && s.story.flags.iz_kabza === undefined; i++) arrive(s, "ayaz_gecit");
  expect(s.story.flags.iz_kabza).toBeDefined();
});

test("kadim yardım: can eşiğin altına inince bir kez gelir; altıgende ve barikatta aynı kural", () => {
  expect(kadimGelir(10, 30, false)).toBe(true);
  expect(kadimGelir(13, 30, false)).toBe(false);
  expect(kadimGelir(5, 30, true)).toBe(false);
  expect(kadimGelir(0, 30, false)).toBe(false);
  expect(kadimGelir(30, 30, false, 1, 3)).toBe(true);    // iyi dövüşen: en geç son düşman kalınca gelir
  expect(kadimGelir(30, 30, false, 2, 3)).toBe(false);
  expect(kadimGelir(30, 30, false, 1, 1)).toBe(false);   // tek düşmanlı savaşta yalnız can eşiği
  for (const [gorev, y] of Object.entries(AHIT_YARDIM)) {
    const q = AHIT_QUESTS.find(x => x.id === gorev)!;
    expect(MAPS[q.battle!.map], gorev).toBeTruthy();
    // altıgen
    const s = newGame(cfg, 4); s.introDone = true;
    const b = createBattle(cfg, s, q.battle!.map, q.battle!.enemies, 11, gorev, DEFAULT_PLAN);
    const p = player(b); p.hp = Math.floor(p.maxHp * KADIM_ESIK) - 1;
    for (const e of enemies(b)) { e.x = 0; e.y = 0; }   // uzakta: bu tur kimse ısırmasın
    enemyTurn(cfg, s, b);
    expect(b.kadim, gorev).toBe(true);
    expect(b.events.some(e => e.k === "kadim"), gorev).toBe(true);
    const x = kadimEtki(y.spell);
    expect(Object.keys(x).length, gorev).toBeGreaterThan(0);
    for (const e of b.units.filter(u => u.side === "enemy")) {
      if (x.kor) expect(e.blind ?? 0, gorev).toBeGreaterThanOrEqual(KADIM_TUR - 1);
      if (x.bag) expect(e.rooted ?? 0, gorev).toBeGreaterThanOrEqual(KADIM_TUR - 1);
      if (x.yavas) expect(e.slowed, gorev).toBeGreaterThan(0);
      if (x.hasar) expect(e.hp, gorev).toBeLessThan(e.maxHp);
    }
    // barikat
    const t = newGame(cfg, 4); t.introDone = true;
    const sg = createSiege(cfg, t, { ...siegeFromFoes(q.title, q.battle!.enemies, "cayir"), gorev }, 7);
    sg.phase = "fight"; sg.queue = []; sg.foes = []; sg.hp = Math.floor(sg.maxHp * KADIM_ESIK) - 1;
    sg.queue.push({ def: q.battle!.enemies[0], at: 0, side: 0 }); step(cfg, t, sg, 0.05);
    expect(sg.kadim, gorev).toBe(true);
    if (x.kor || x.bag) expect(sg.foes.every(f => f.stunT >= 4), gorev).toBe(true);
    if (x.ser) expect(sg.foes.every(f => f.stunT > 0), gorev).toBe(true);
    if (x.yavas) expect(sg.foes.every(f => f.slowT > 0), gorev).toBe(true);
    if (x.hasar) expect(sg.foes.every(f => f.hp < f.max), gorev).toBe(true);
    // canı tam oyuncu: son düşman kalınca gelir
    { const u = newGame(cfg, 4); u.introDone = true;
      const d = createBattle(cfg, u, q.battle!.map, q.battle!.enemies, 11, gorev, DEFAULT_PLAN);
      const es = enemies(d); for (const e of es.slice(1)) e.hp = 0; for (const e of es) { e.x = 0; e.y = 0; }
      enemyTurn(cfg, u, d); expect(d.kadim, gorev + " son düşman").toBe(true); }
    // başka savaşta gelmez
    const c = createBattle(cfg, s, q.battle!.map, q.battle!.enemies, 11, "t_gece", DEFAULT_PLAN);
    player(c).hp = 1; for (const e of enemies(c)) { e.x = 0; e.y = 0; } enemyTurn(cfg, s, c);
    expect(c.kadim).toBeUndefined();
  }
  expect(Object.keys(AHIT_MAPS).length).toBe(2);
  expect(Object.keys(AHIT_YARDIM).length).toBe(9);
});
