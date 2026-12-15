// Oyunun akışı: bütün oyunu "Sıradaki adım"ı (engine/actions.ts nextStep) izleyerek ekransız oynar ve sırayı basar:
// hangi iş, hangi sahne, hangi "Yeni sayfa" (sistem açılışı) neyden sonra geliyor. Savaşlar kazanılmış sayılır.
// Kullanım: npx vite-node tools/akis.ts            (düz metin)
//           npx vite-node tools/akis.ts > docs/oyun-akisi.txt   (belgeyi yenile)
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { nextStep } from "../src/engine/actions";
import { acceptQuest, completeQuest, teslimBurada, teslimEt } from "../src/engine/quests";
import { advanceStory, currentChapter, nextMilestone } from "../src/engine/story";
import { questList, secimli } from "../src/engine/quests";
import { repOf } from "../src/engine/state";
import { newUnlocks, acilimGoc } from "../src/engine/unlocks";
import { arrive, place, isOpen } from "../src/engine/travel";
import { AHIT_IZ } from "../src/content/ahitler";
import { bekleyenIz } from "../src/engine/rastlanti";
import { buyPaper } from "../src/engine/trade";
import { PLACES } from "../src/content/map";
import { sleep } from "../src/engine/progression";
import { QUESTS } from "../src/content/world";
import { CHAPTERS } from "../src/content/story";

/** Bir göreve bağlı olmayan hikâye adımları: oyuncunun yapacağı şey (yalnız durumu kurar). */
const ELLE: Record<string, (s: any) => void> = {
  e_hesap: s => { s.story.flags.borcEn = 3; s.borc = 3; },
  e_sungur: s => { s.dovmeler = [...(s.dovmeler ?? []), { kalip: "lonca" }]; },
  e_kendi: s => { s.story.flags.kendiBuyu = s.day; },
  e_plan: s => { s.borc = 0; },
  e_kanit: s => { s.dovmeler = [...(s.dovmeler ?? []), { kalip: "kendi" }]; },
  e_sonra: s => { s.day++; },
  ah_on_kefaret: s => { s.story.flags.ah_on_kefaret = s.day; },
};
const s = newGame(cfg, 7); s.introDone = true; acilimGoc(s); s.story.reached.push("varis");
const out: string[] = []; let bolum = "";
const yaz = (t: string) => out.push(t);
function ilerle() {
  for (const m of advanceStory(s)) {
    yaz(`   📖 ${m.title}${m.scene ? `  (sahne: ${m.scene})` : ""}`);
    // sahneden sonra arayüzün sorduğu seçim (ui/app.ts kefaretSec)
    if (m.id === "ah_on_avci") { s.story.flags.ah_on_kefaret = s.day; yaz("   (oyuncu: kefaret için bir kadim eşya seç)"); }
  }
  for (const u of newUnlocks(s)) yaz(`   ✨ Yeni sayfa: ${u.title}`);
  const ch = currentChapter(s); if (ch.id !== bolum) { bolum = ch.id; yaz(`\n## ${ch.title}`); }
}
ilerle();
let son = ""; let ayni = 0;
for (let i = 0; i < 2000; i++) {
  // yan işler seçimle alınır (engine/quests.ts secimli): akış, her teklifi alan bir oyuncuyu oynar
  for (const v of questList(s)) if (v.status === "yeni" && secimli(v.def) && !v.def.repeatable) { acceptQuest(s, v.def.id); yaz(`   (teklifi aldı: ${v.def.title})`); }
  const st = nextStep(s);
  if (!st) {   // sıradaki adım yoksa rastlantıyla başlayan ahitler: oyuncu o yerde etrafı arar ya da oraya varır
    const izler = AHIT_IZ.filter(r => bekleyenIz(s, r.yer).includes(r));
    if (izler.length) { for (const r of izler) { s.story.flags[r.bayrak] = s.day; yaz(`   (oyuncu: ${place(r.yer)?.name} ${r.nasil === "var" ? "yerine var" : "yerinde etrafı ara"}; rastlantı çıktı)`); } ilerle(); continue; }
    const m0 = nextMilestone(s); if (m0 && ELLE[m0.id]) { ELLE[m0.id](s); yaz(`   (oyuncu: ${m0.hint})`); ilerle(); continue; }
    yaz("\n(son: sıradaki adım yok)"); break;
  }
  const k = `${st.act}:${st.id}:${st.title}`; if (k === son) { if (++ayni > 3) { yaz(`\n(takıldı: ${st.title}: ${st.text})`); break; } } else { son = k; ayni = 0; }
  const q = QUESTS.find(x => x.id === st.id);
  if (!st.act && s.quests["t_barikat"]?.status === "aktif" && !(s.yapi?.kazik_barikat?.n)) { (s as any).yapi ??= {}; (s as any).yapi.kazik_barikat = { n: 3 }; yaz("   (El işi: kazık barikatı yapıldı)"); continue; }
  if (st.title.startsWith("Önce:") && st.act === "show-place" && /gerekir/.test(st.text)) { s.money += 200; yaz(`   (para biriktir: ${st.title.slice(6)})`); continue; }
  switch (st.act) {
    case "paper": buyPaper(s, st.id!); yaz(`   (satın al: ${st.title.slice(6)})`); break;
    case "sleep": sleep(cfg, s); s.minute = 7 * 60; s.energy = 100; s.hp = 999; s.food = 100; break;
    case "show-place": if (st.id) { arrive(s, st.id); for (const t of teslimBurada(s)) { teslimEt(cfg, s, t); yaz(`   🎁 Teslim: ${QUESTS.find(x => x.id === t)!.title} (${place(st.id)?.name})`); } } break;
    case "accept": acceptQuest(s, st.id!); break;
    case "walk": case "fight":
      if (q?.repeatable && (s.quests[q.id]?.count ?? 0) > 0) {
        completeQuest(cfg, s, q.id);   // sessizce: aktif kalmasın
        if (questList(s).some(v => (v.status === "yeni" || v.status === "aktif") && !v.def.repeatable)) break;
        // rastlantıyla başlayan ahitler: oyuncu o yerde etrafı arar ya da oraya varır (engine/rastlanti.ts)
        const izler = AHIT_IZ.filter(r => bekleyenIz(s, r.yer).includes(r));
        if (izler.length) { for (const r of izler) { s.story.flags[r.bayrak] = s.day; yaz(`   (oyuncu: ${place(r.yer)?.name} ${r.nasil === "var" ? "yerine var" : "yerinde etrafı ara"}; rastlantı çıktı)`); } ilerle(); break; }
        const m0 = nextMilestone(s); if (m0 && ELLE[m0.id]) { ELLE[m0.id](s); yaz(`   (oyuncu: ${m0.hint})`); break; }
        const m = nextMilestone(s); const yeni = questList(s).filter(v => v.status !== "bitti" && v.status !== "kilitli" && !v.def.repeatable).map(v => `${v.def.id}:${v.status}`);
        yaz(`\n(tekrarlanan işe düştü: ${q.title}. Sıradaki sayfa: ${m?.id} "${m?.title}" ipucu: ${m?.hint}; açık işler: ${yeni.join(", ") || "yok"}; gün ${s.day}, ün ${repOf(s, s.region, "taninirlik").toFixed(1)})`);
        i = 1e9; break;
      }
      completeQuest(cfg, s, st.id!); s.energy = 100; s.hp = 999;
      yaz(`• ${q?.title}  [${place(q!.at)?.name}${q?.battle ? ", savaş" : q?.siege ? ", barikat" : q?.oyun ? ", mini oyun" : ""}]${(s.teslim ?? []).some(t => t.id === st.id) ? "  → ödül işi verende" : ""}`);
      break;
    default: if (st.act) yaz(`   (oyuncu: ${st.title}: ${st.text})`); s.story.flags["akis_" + st.title] = s.day;
      // tek görevli olmayan hikâye adımı: kilometre taşını geçmiş say
      if (!st.act) { const yer = PLACES.find(p => p.id !== s.location && isOpen(p, s) && (p.name.startsWith(st.title) || st.text.includes(p.name + "'")));
        if (yer) { arrive(s, yer.id); yaz(`→ Yolculuk: ${yer.name}`); break; }
        const m = nextMilestone(s); const el = m && ELLE[m.id];
        if (el) { el(s); yaz(`   (oyuncu: ${m!.hint})`); break; }
        yaz(`\n(takıldı: ${st.title}: ${st.text})`); i = 1e9; break; }
      { const m = CHAPTERS.flatMap(c => c.milestones).find(m => m.title === st.title); if (m && !s.story.reached.includes(m.id)) s.story.reached.push(m.id); }
  }
  ilerle();
}
const kalan = QUESTS.filter(q => !q.repeatable && !((s.quests[q.id]?.count ?? 0) > 0));
yaz(`\nYapılmayan işler (${kalan.length}): ` + kalan.map(q => `${q.id} (${q.title}; ister: ${[...(q.requires ?? []), (q as any).after].filter(Boolean).join("+")})`).join(", "));
console.log(out.join("\n"));
