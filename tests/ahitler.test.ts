// Ahitler: her kadim eşya bir görevle bulunur, büyü kullanılınca hikâyesi açılır, son görev ahdi tamamlar ve büyüyü güçlendirir.
import { test, expect } from "vitest";
import { QUESTS } from "../src/content/world";
import { NPC_PLACE } from "../src/content/map";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { questList, acceptQuest, completeQuest, teslimEt } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";
import { AHITLER, AHIT_QUESTS, AHIT_IZ, AHIT_YARDIM, AHIT_MAPS, TAHTA } from "../src/content/ahitler";
import { rastlantiDene, bekleyenIz, RASTLANTI_KESIN } from "../src/engine/rastlanti";
import { kadimGelir, KADIM_ESIK, KADIM_TUR } from "../src/engine/kadim-yardim";
import { createBattle, enemyTurn, player, enemies, DEFAULT_PLAN } from "../src/engine/combat";
import { createSiege, step } from "../src/engine/siege";
import { siegeFromFoes } from "../src/engine/encounter";
import { Rng } from "../src/engine/rng";
import { MAPS } from "../src/content/world";
import { RELIC_SPELLS, KADIM_KIND } from "../src/content/spells";
import { SPELL_FX } from "../src/engine/magic";
import { AHIT_ESIK, AHIT_GUC, ahitCagri, ahitGuc, ahitSayac, ahitTamam, tamamTurler } from "../src/engine/ahit";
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
    const iz = AHIT_IZ.find(r => r.id === a.id);
    if (iz) {
      // rastlantıyla başlar: görev yok, eşya en sonda; son savaşı kazanınca ahit de tamam
      expect(questList(s).some(q => q.def.id === iz.ilk), a.id).toBe(false);
      s.location = iz.yer; const rng = new Rng(3);
      for (let i = 0; i < RASTLANTI_KESIN && !rastlantiDene(s, iz.yer, rng); i++);
      expect(s.story.flags[iz.bayrak], a.id).toBeDefined();
      advanceStory(s);
      const once = buyuGuc(s, a.buyu);
      for (const id of [iz.ilk, ...zincir(a.id)]) { finish(s, id); if (id !== a.son) expect(s.relics ?? [], id).not.toContain(a.nisan); }
      expect(s.relics, a.id).toContain(a.nisan);
      expect(ahitTamam(s, a), a.id).toBe(true);
      expect(buyuGuc(s, a.buyu)).toBeCloseTo(once * AHIT_GUC, 5);
      continue;
    }
    finish(s, `ah_${a.id}_bul`);
    expect(s.relics, a.id).toContain(a.nisan);
    // Kullanmadan hikâye açılmaz.
    expect(questList(s).some(q => q.def.id === zincir(a.id)[0] && q.status === "yeni"), a.id).toBe(false);
    expect(ahitCagri(s, a)).toBe(false);
    const once = buyuGuc(s, a.buyu);
    s.buyuPuan = { ...(s.buyuPuan ?? {}), [a.buyu]: AHIT_ESIK };
    expect(ahitCagri(s, a)).toBe(true);
    advanceStory(s);
    for (const id of zincir(a.id)) finish(s, id);
    expect(ahitTamam(s, a), a.id).toBe(true);
    expect(ahitGuc(s, a.buyu)).toBe(AHIT_GUC);
    expect(buyuGuc(s, a.buyu)).toBeCloseTo(once * AHIT_GUC, 5);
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

test("kadim yardım: can eşiğin altına inince bir kez gelir; altıgende ve barikatta aynı kural", () => {
  expect(kadimGelir(10, 30, false)).toBe(true);
  expect(kadimGelir(13, 30, false)).toBe(false);
  expect(kadimGelir(5, 30, true)).toBe(false);
  expect(kadimGelir(0, 30, false)).toBe(false);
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
    for (const e of enemies(b)) expect((y.tur === "karga" ? e.blind : e.rooted) ?? 0, gorev).toBeGreaterThanOrEqual(KADIM_TUR - 1);
    // barikat
    const t = newGame(cfg, 4); t.introDone = true;
    const sg = createSiege(cfg, t, { ...siegeFromFoes(q.title, q.battle!.enemies, "cayir"), gorev }, 7);
    sg.phase = "fight"; sg.queue = []; sg.foes = []; sg.hp = Math.floor(sg.maxHp * KADIM_ESIK) - 1;
    sg.queue.push({ def: q.battle!.enemies[0], at: 0, side: 0 }); step(cfg, t, sg, 0.05);
    expect(sg.kadim, gorev).toBe(true);
    expect(sg.foes.every(f => f.stunT >= 4), gorev).toBe(true);
    // başka savaşta gelmez
    const c = createBattle(cfg, s, q.battle!.map, q.battle!.enemies, 11, "t_gece", DEFAULT_PLAN);
    player(c).hp = 1; for (const e of enemies(c)) { e.x = 0; e.y = 0; } enemyTurn(cfg, s, c);
    expect(c.kadim).toBeUndefined();
  }
  expect(Object.keys(AHIT_MAPS).length).toBe(2);
});
