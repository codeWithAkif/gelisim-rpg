// Ahitler: her kadim eşya bir görevle bulunur, büyü kullanılınca hikâyesi açılır, son görev ahdi tamamlar ve büyüyü güçlendirir.
import { test, expect } from "vitest";
import { QUESTS } from "../src/content/world";
import { NPC_PLACE } from "../src/content/map";
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { questList, acceptQuest, completeQuest, teslimEt } from "../src/engine/quests";
import { advanceStory } from "../src/engine/story";
import { AHITLER, AHIT_QUESTS } from "../src/content/ahitler";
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
