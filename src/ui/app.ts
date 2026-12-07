// Uygulama kabuğu: üst şerit, ekranlar, alt sekmeler, eylemler, kayıt.
import { dovmeYaptir, dovmeSil, ELEMENT_RENK, FIYAT as DOVME_FIYAT } from "../engine/tattoo";
import { adVer, uygulaAdlar, buyuAdi } from "../engine/kendirun";
import { VER_EN_COK } from "../engine/kaynak";
import { config as cfg } from "../engine/config";
import type { GameState } from "../engine/state";
import { useHeal } from "../engine/healing";
import { sleep, eat, type GainReport } from "../engine/progression";
import { barikatYapildi, acceptQuest, walkQuest, completeQuest, itemName, teslimBurada, teslimEt, type RewardReport } from "../engine/quests";
import { maxHp } from "../engine/combat";
import { load, save, reset } from "../engine/save";
import { newGame, DAY_MINUTES } from "../engine/state";
import { QUESTS, CRAFTS, ENEMIES } from "../content/world";
import { build, upgrade, dismantle, structure } from "../engine/engineering";
import { callable, callMany, heroDef, ROLE_NAMES, afterBattle, hire as hireHero, buyHouse, found as foundVenture, upVenture, setWorker, collect as collectVenture, toggleParty, dismiss, assign as assignJob, recall as recallHero, VENTURES, diyarOpen } from "../engine/estate";
import { feed as petFeed, caress as petCaress, play as petPlay, rename as petRename, release as petRelease, sendHome as petSendHome, swapWithHome as petSwap, adopt as petAdopt, petType } from "../engine/pet";
import { itemInfo, equip, unequip, drop, buy, bagOf, attachPouch, detachPouch, type InvTab } from "../engine/inventory";
import type { GearSlot } from "../engine/gear";
import { startSession, startCraft, finishSession, fmtDur, sessionProgress, type SessionResult } from "../engine/session";
import { openSessionSheet, openSessionRun } from "./session-view";
import { mountMap } from "./map-view";
import { place, here } from "../engine/travel";
import { startJourney, dueEvent, pauseJourney, resumeJourney, resolveEvent, finishJourney, turnBack, canUseChoice } from "../engine/journey";
import { yolKaybi, secimRiski } from "../engine/yol";
import { makeScenario, DEFAULT_PLAN, foeWords, cap } from "../engine/combat";
import { AMBUSH_MAP, GAME_ITEMS } from "../content/world";
import { HUNTS, HUNT_MINUTES, HUNT_ENERGY, HUNT_MIN_ENERGY } from "../content/hunt";
import { esc, ICONS } from "./sketch";
import { statusBar, defterScreen, vucutScreen, calisScreen, cantaScreen, gainList, alerts, runeSvg, type UiState } from "./screens";
import { openBattle } from "./battle-view";
import { openPlan } from "./plan-view";
import { secimUygula } from "../engine/secim";
import { playMini } from "./minigame";
import { skillEase } from "../engine/timing";
import { openSiege } from "./siege-view";
import { openStealth } from "./stealth-view";
import { diyarScreen } from "./diyar-screen";
import { openScavHub } from "./scav-view";
import { openNobetHub, lootText } from "./nobet-view";
import { openOlcer } from "./olcer-view";
import { canStartOlcer } from "../engine/olcer";
import { rollFoes, bonusOf, modeOptions, stealthGoal, siegeFromFoes, groundOf, type Mode, type Context } from "../engine/encounter";
import { addItem } from "../engine/inventory";
import { isNight } from "../engine/state";
import type { BattleOutcome } from "../engine/combat";
import { SIEGES, escalate, spellAim } from "../engine/siege";
import { RUNES, spellRunes, recognize, ELEMENT_RUNES, FORM_RUNES } from "../engine/gesture";
import { yetenekler } from "../engine/buyugelisim";
import { applyDaylight } from "./daylight";
import { notifyAt, clearNotify } from "../notify";
import { showTitle } from "./title";
import { applySettings } from "./settings";
import { sfx, buzz, ambience, unlockAudio, travelSteps } from "./feel";
import { playMusic } from "./music";
import { scapeOf, musicCandidates } from "../engine/soundscape";
import { darkness } from "./daylight";
import { beginSearch, collectFind, deliverRequest } from "../engine/explore";
import { openSeek } from "./seek-view";
import { dostluk } from "../engine/dostluk";
import { ustaIsi } from "../engine/usta";
import { sell, partner, partnerLock, stake, invest, withdraw, nightlyFinance, ortakOran, ortakBeklenen, ortakCarpan } from "../engine/finance";
import { nightlyTrade, buyPaper, hasPaper, feast, tradeOpen, kurtarmaPlan, kurtarmayaGit, kurtarmaSonuc } from "../engine/trade";
import { eslikPusuSonuc, eslikVaris } from "../engine/kervan-eslik";
import { kamp } from "../content/kervan";
import { baskinYapilir, kampDusman, kampBosalt } from "../engine/haydut";
import { atAl, atSat, atGece } from "../engine/at";
import { BASKIN_DAKIKA, BASKIN_ENERJI } from "../content/kervan";
import { paper } from "../content/trade";
import { openCaravan } from "./trade-view";
import { experiment, takePage } from "../engine/synthesis";
import { donAcik } from "../engine/kaynak";
import { oku } from "../engine/okuma";
import { cevir } from "../engine/cevirmen";
import type { FormId } from "../content/synthesis";
import { sleepOptions, sleepAt, rest, type SleepKind } from "../engine/rest";
import { minutesLeft } from "../engine/state";
import { itemPic, artUrl } from "./art";
import { currentChapter } from "../engine/story";
import { advanceStory } from "../engine/story";
import { newUnlocks } from "../engine/unlocks";
import { playScene } from "./scene-view";
import { hasRelic, grantRelic } from "../engine/relics";
import { SCENES, sahneSec } from "../content/scenes";
import { CHAPTERS } from "../content/story";
import { crossedThresholds } from "../engine/thresholds";

// "calis" alt çubukta yok: Harita'daki yer kartından açılır, geri düğmesiyle haritaya döner.
type Tab = "defter" | "vucut" | "canta" | "harita" | "calis" | "diyar";
// bilgi sayfaları solda, karar sayfaları sağda; görevler Defter'de
const TABS: [Tab, string][] = [["defter", "Defter"], ["vucut", "Vücut"], ["canta", "Çanta"], ["harita", "Harita"], ["diyar", "Diyar"]];

export function startApp(root: HTMLElement) {
  let s: GameState = load(cfg);
  let tab: Tab = (() => { try { const t = localStorage.getItem("gelisim-sekme") as Tab; return TABS.some(([id]) => id === t) ? t : "defter"; } catch { return "defter"; } })();
  const ui: UiState = {};
  let mapState: ReturnType<ReturnType<typeof mountMap>["state"]> | undefined;
  let mapApi: ReturnType<typeof mountMap> | undefined;
  if (!s.hp) s.hp = maxHp(cfg, s);
  uygulaAdlar(cfg, s);

  root.innerHTML = `<div id="statusSlot"></div><main id="main" tabindex="-1"></main>
    <nav class="tabs" aria-label="Bölümler">${TABS.map(([id, label]) => `<button data-tab="${id}">${ICONS[id]}<span>${label}</span></button>`).join("")}</nav>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  const main = root.querySelector<HTMLElement>("#main")!;

  function persist() { save(s); }
  let titleOpen = true;
  /** Ortam sesi ve müzik: yere, vakte ve açık ekrana göre (savaş, kuşatma, Ölçer işi). */
  function syncAmbience() {
    const night = darkness(s.minute) > 0.7; const pl = place(s.journey ? s.journey.to : s.location);
    const fight = !!document.querySelector(".battle, .siege"); const busyScreen = fight || !!document.querySelector(".minigame");
    ambience(!titleOpen && !busyScreen, night, scapeOf(pl, !!s.journey));
    playMusic(titleOpen ? null : musicCandidates(pl?.region ?? "taspinar", night, fight ? "savas" : document.querySelector(".olcer") ? "olcer" : "bolge"));
  }
  // tam ekranlar (savaş, kuşatma, Ölçer, mini oyun) açılıp kapanınca ses de değişsin
  let ambT = 0;
  new MutationObserver(() => { clearTimeout(ambT); ambT = window.setTimeout(syncAmbience, 150); }).observe(document.body, { childList: true });
  window.addEventListener("gelisim-ayar", syncAmbience);
  document.addEventListener("visibilitychange", syncAmbience);
  function toast(t: string) { const el = root.querySelector("#toast")!; el.textContent = t; el.classList.add("on"); clearTimeout((toast as any).t); (toast as any).t = setTimeout(() => el.classList.remove("on"), 2400); }
  /** Diyar sekmesi "Köy dostu" olunca belirir (tanıtımı storyTick'te "Yeni sayfa" olarak). */
  function syncTabs() {
    const open = diyarOpen(s) || tradeOpen(s);
    root.querySelector<HTMLButtonElement>('[data-tab="diyar"]')!.hidden = !open;
    if (!open && tab === "diyar") tab = "defter";
  }
  function render(keepScroll = true) {
    syncTabs();
    const y = main.scrollTop;
    applyDaylight(s.minute); syncAmbience();
    root.querySelector("#statusSlot")!.innerHTML = statusBar(cfg, s);
    if (mapApi) { mapState = mapApi.state(); mapApi = undefined; }
    main.classList.toggle("map-mode", tab === "harita");
    main.classList.toggle("book-mode", tab === "defter");
    const leafY = tab === "defter" ? main.querySelectorAll<HTMLElement>(".leaf")[ui.page ?? 0]?.scrollTop ?? 0 : 0;
    if (tab === "harita") {
      main.innerHTML = `<div class="map-host"></div>`;
      mapApi = mountMap(main.querySelector<HTMLElement>(".map-host")!, cfg, s, {
        onTravel: to => {
          if (busy()) return;
          const r = startJourney(cfg, s, to, Date.now());
          if (!r.ok) { toast(r.reason ?? "Yola çıkamadın"); return; }
          persist(); mapState = { view: mapApi!.state().view, sel: to }; mapApi = undefined; render(); journeyTick();
        },
        onTurnBack: () => { if (turnBack(s, Date.now())) { toast("Geri dönüyorsun."); persist(); render(); } },
        onAct: (_k, qid) => { const q = QUESTS.find(x => x.id === qid)!; if (q.battle) doFight(qid); else doWalk(qid); },
      }, mapState);
    } else
    main.innerHTML = tab === "defter" ? defterScreen(cfg, s, ui.page ?? 0, ui) : tab === "vucut" ? vucutScreen(cfg, s, ui) : tab === "canta" ? cantaScreen(cfg, s, ui) : tab === "calis" ? calisScreen(cfg, s, ui) : diyarScreen(cfg, s, ui);
    root.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach(b => { const on = b.dataset.tab === (tab === "calis" ? "harita" : tab); b.setAttribute("aria-current", on ? "page" : "false"); if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    if (keepScroll) main.scrollTop = y; else main.scrollTop = 0;
    if (tab === "defter") mountBook(keepScroll ? leafY : 0);
    vitalAlerts();
    yeniBuyuKontrol();
  }
  /** Defter: sayfalar yana kaydırılarak çevrilir; sekmeler sayfaya atlar. */
  function mountBook(leafY: number) {
    const track = main.querySelector<HTMLElement>(".book-track"); if (!track) return;
    const leaves = track.querySelectorAll<HTMLElement>(".leaf"); const tabs = main.querySelectorAll<HTMLButtonElement>(".book-tabs button");
    ui.page = Math.min(ui.page ?? 0, leaves.length - 1);
    track.scrollLeft = ui.page * track.clientWidth; leaves[ui.page].scrollTop = leafY;
    const mark = () => { tabs.forEach((b, i) => b.classList.toggle("on", i === ui.page)); tabs[ui.page!]?.scrollIntoView({ block: "nearest", inline: "nearest" }); };
    let tm = 0;
    track.addEventListener("scroll", () => {
      clearTimeout(tm);
      tm = window.setTimeout(() => { const p = Math.round(track.scrollLeft / track.clientWidth); if (p !== ui.page) { ui.page = p; sfx("page"); mark(); } }, 80);
    });
    tabs.forEach((b, i) => b.addEventListener("click", () => { ui.page = i; mark(); track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }); }));
    mark();
  }
  /** Bir değer eşiğin altına ilk düştüğünde uyarı; düzelince yeniden kurulur. */
  function vitalAlerts() {
    s.alerts ??= {};
    const now = new Set(alerts(cfg, s).map(a => a.id));
    // yeni düşen uyarılardan en ciddisi gösterilir
    const fresh = alerts(cfg, s).filter(a => !s.alerts![a.id] && a.id !== "day");
    fresh.forEach(a => { s.alerts![a.id] = true; });
    if (fresh.length) toast(fresh[0].text);
    for (const k of Object.keys(s.alerts)) if (!now.has(k)) delete s.alerts[k];
  }
  /** Oturum bitiş anına telefon bildirimi kurar. */
  function scheduleNotify() {
    const ss = s.session; if (!ss) return;
    const name = ss.kind === "craft" ? itemInfo(cfg, (CRAFTS.find(c => c.id === ss.id)?.product) ?? "").name : ss.label;
    notifyAt(ss.kind === "craft" ? "El işin bitti" : "Çalışman bitti", `${name} tamamlandı. Kazancını görmek için defterini aç.`, ss.startMs + ss.durMs)
      .then(r => { if (r === "izin-yok") toast("Bildirim izni verilmedi; Ayarlar'dan açabilirsin."); });
  }
  function sessionDone(r: SessionResult) {
    clearNotify();
    if (r.kind === "craft") {
      if (r.early) { toast("Yarıda bıraktın; malzemeler çantanda."); persist(); render(); return; }
      const p = itemInfo(cfg, r.product!);
      persist(); render();
      modal(`<p class="hand muted" style="margin:0">El işi bitti</p><h2>${esc(p.name)}</h2>${r.dropped ? `<p class="red">Çantanda yer yoktu; yere bıraktın.</p>` : `<p>Çantana koydun. Kuşanmak için Çanta'ya git.</p>`}${gainList(cfg, r.gains)}`, [{ label: "Tamam", cls: "primary", fn: () => storyTick() }]);
      return;
    }
    ui.lastResult = { title: r.label, gains: r.gains, at: Date.now(), note: r.wounded ? "Yaralıydın; bedensel kazanç düştü." : undefined };
    persist(); render();
    modal(`<p class="hand muted" style="margin:0">${r.early ? "Yarıda bıraktın" : "Çalışma bitti"} · ${fmtDur(r.minutes * 60_000)}</p><h2>${esc(r.label)}</h2>${gainList(cfg, r.gains, 8)}
      ${r.boost && r.boost > 1.01 ? `<p class="hand" style="margin:0;color:var(--green)">Odak turu: verim ×${r.boost.toFixed(1)}</p>` : ""}
      ${r.wounded ? `<p class="red" style="margin:0">Yaralıydın; bedensel kazanç düştü.</p>` : ""}`, [{ label: "Tamam", cls: "primary", fn: () => storyTick() }]);
    sfx(r.early ? "page" : "win"); buzz("medium");
  }
  /* çalışma arka plandayken: üst şeritte sayaç, bitince sonuç; çakışan eylemler beklenir */
  let sessWatch = 0;
  function watchSession() {
    clearInterval(sessWatch);
    sessWatch = window.setInterval(() => {
      if (!s.session || document.querySelector(".session-screen")) { clearInterval(sessWatch); return; }
      if (sessionProgress(s, Date.now()) >= 1) { clearInterval(sessWatch); const r = finishSession(cfg, s, Date.now()); if (r) sessionDone(r); return; }
      const t = root.querySelector<HTMLElement>("#sessLeft"); if (t) t.textContent = fmtDur(s.session.durMs - (Date.now() - s.session.startMs));
    }, 1000);
  }
  function showSession() { openSessionRun(cfg, s, sessionDone, persist, scheduleNotify, () => { render(); watchSession(); toast("Çalışman sürüyor; bitince haber veririm."); }); }
  function resumeSession() {
    if (!s.session) return false;
    const r = finishSession(cfg, s, Date.now());
    if (r) { sessionDone(r); return true; }
    showSession();
    return true;
  }
  /** Çalışırken yalnız bakmak serbest; bir şey yapmak (yola çıkmak, savaşmak, uyumak...) bitmesini bekler. */
  const VIEW_ONLY = new Set(["pick", "bagpage", "bodytab", "invtab", "diyartab", "jobtab", "show-place", "back-map", "study", "menu", "market"]);
  function busy(): boolean {
    if (!s.session) return false;
    toast("Çalışıyorsun. Bitmesini bekle ya da çalışmayı açıp yarıda bırak."); sfx("bad"); return true;
  }
  /** Yeni kilometre taşlarını ve ilk kez açılan sistemleri sırayla "Yeni sayfa" olarak gösterir. */
  function storyTick(after?: () => void) {
    // işi verenin yanına vardın: bekleyen ödülü verir (iş başka yerde bitmişti)
    const tb = teslimBurada(s)[0];
    if (tb) { const r = teslimEt(cfg, s, tb)!; const qd = QUESTS.find(q => q.id === tb)!; persist(); render(); sfx("coin");
      modal(`<p class="hand muted" style="margin:0">Teslim</p><h2>${esc(qd.title)}</h2>${rewardHtml(r)}`, [{ label: "Tamam", cls: "primary", fn: () => storyTick(after) }]); return; }
    // sahnesi olan sayfalar pencere yerine sahne olarak oynar; zaten oynandıysa (açılış gibi) atlanır
    const story = advanceStory(s);
    const scened = story.filter(m => m.scene && SCENES[m.scene]);
    const fresh: { id: string; title: string; text: string }[] = [...story.filter(m => !(m.scene && SCENES[m.scene])).map(m => m.not ? { ...m, text: m.text + " " + m.not } : m), ...newUnlocks(s)];
    const toPlay = scened.filter(m => s.story.flags["sahne_" + m.id] === undefined);
    // aşılan eşikler tek sayfada: "Artık …"
    const th = crossedThresholds(cfg, s);
    if (th.length) fresh.push({ id: "esik", title: "Artık yapabildiğin", text: th.map(t => "Artık " + t.text + ".").join(" ") });
    persist(); if (story.length) render();   // hikâye ilerlediyse defter hemen güncellensin
    // önce sahneler sırayla, sonra kalan sayfalar
    const notes: string[] = [];
    const playScenes = (k: number) => {
      if (k >= toPlay.length) { showNotes(notes, () => showPages(fresh, after)); return; }
      const m = toPlay[k]; s.story.flags["sahne_" + m.id] = s.day; persist();
      // oyunun kuralı sahnede anlatılmaz; sahneden sonra defterin kenar notu olarak gelir
      if (m.not) notes.push(m.not);
      playScene(SCENES[sahneSec(s.story.flags, m.scene!)], { name: s.name, buyu: buyuAdi(cfg, s, "ates_topu"), onChoice: f => { s.story.flags[f] = s.day; const t = secimUygula(cfg, s, f); if (t) toast(t); persist(); }, bayrak: f => s.story.flags[f] !== undefined }, () => {
        // sahnede söz verilen iş kendiliğinden üstlenilir
        if (m.id === "suru_basi" && !hasRelic(s, "kor_tasi")) { grantRelic(cfg, s, "kor_tasi"); toast("Kadim kor taşı artık sende."); persist(); render(); }
        if (m.accept && s.quests[m.accept]?.status !== "aktif" && !(s.quests[m.accept]?.count)) { acceptQuest(s, m.accept); persist(); render(); }
        playScenes(k + 1);
      });
    };
    playScenes(0);
  }
  /** Sahneden sonra gelen kenar notları (oyunun kuralı): her biri ayrı, kısa bir pencere. */
  function showNotes(notes: string[], after: () => void) {
    const show = (i: number) => {
      if (i >= notes.length) { after(); return; }
      sfx("page");
      modal(`<p class="hand muted" style="margin:0">Defterin kenarında</p><p style="font-size:18px;line-height:1.5">${esc(notes[i])}</p>`,
        [{ label: "Anladım", cls: "primary", fn: () => show(i + 1) }]);
    };
    show(0);
  }
  /** "Yeni sayfa" pencereleri: birden çoksa tek özet. */
  function showPages(fresh: { id: string; title: string; text: string }[], after?: () => void) {
    if (!fresh.length) { after?.(); return; }
    persist(); render();
    // birden fazla sayfa birden açıldıysa (eski kayıt, art arda olaylar) tek özet pencere
    if (fresh.length > 1) {
      const last = fresh[fresh.length - 1];
      modal(`<p class="hand muted" style="margin:0">Defterin önceki sayfaları</p><h2>${esc(last.title)}</h2>
        <div>${fresh.slice(0, -1).map(m => `<div class="story-step done"><span class="mk" style="color:var(--green)">✓</span><span class="t">${esc(m.title)}</span></div>`).join("")}</div>
        <p style="font-size:18px;line-height:1.5">${esc(last.text)}</p>`, [{ label: "Deftere işle", cls: "primary", fn: () => after?.() }]);
      return;
    }
    const show = (i: number) => {
      if (i >= fresh.length) { after?.(); return; }
      const m = fresh[i]; sfx("page"); const pic = artUrl("hikaye_" + m.id);
      modal(`<p class="hand muted" style="margin:0">Yeni sayfa</p><h2>${esc(m.title)}</h2>${pic ? `<img class="story-art small" src="${pic}" alt="">` : ""}<p style="font-size:18px;line-height:1.5">${esc(m.text)}</p>`,
        [{ label: "Deftere işle", cls: "primary", fn: () => show(i + 1) }]);
    };
    show(0);
  }
  /** Kendi rünün: kullanıcı rünleri parmağıyla çizer; tanınan elementler (ve en sonda biçim) dövmenin içeriği olur. */
  function dovmeCiz() {
    const yer = ui.dovmeYer; if (!yer) { toast("Önce vücutta bir yer seç."); return; }
    const bilinen = ELEMENT_RUNES.filter(r => s.knownElements.includes(r)); const seq: string[] = [];
    const bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><p class="hand muted" style="margin:0">Kendi rünün</p><h2>Rünü çiz</h2>
      <p class="tiny muted" style="margin:0">Önce bildiğin bir elementi çiz, istersen ardından bir biçim (hilal gibi). Her işaret ayrı çizilir. Yalnız ateş: tüm ateş büyüleri güçlenir; ateş + hilal: Ateş topu çok güçlenir.</p>
      <div class="rune-row" id="dseq" style="min-height:34px;margin:6px 0"></div><canvas class="dv-canvas" id="dcv" width="280" height="190"></canvas><p class="tiny" id="dnote" style="margin:0">Parmağınla bir işaret çiz.</p>
      <div class="row"><button class="btn small" data-k="geri">Sonuncuyu sil</button><button class="btn primary" data-k="yap">Dövme yap (${DOVME_FIYAT.kendi} bakır)</button><button class="btn small" data-k="iptal">Vazgeç</button></div></div>`;
    document.body.appendChild(bg);
    const cv = bg.querySelector<HTMLCanvasElement>("#dcv")!; const g = cv.getContext("2d")!; const note = bg.querySelector<HTMLElement>("#dnote")!; const sh = bg.querySelector<HTMLElement>("#dseq")!;
    let pts: { x: number; y: number }[] = [];
    const goster = () => { sh.innerHTML = seq.map(r => `<span class="rune-card">${runeSvg(r, 40, r.startsWith("f_") ? "#B9524A" : ELEMENT_RENK[r])}<span class="tiny">${esc(RUNES[r]?.name ?? r)}</span></span>`).join("") || `<span class="tiny muted">Henüz işaret yok.</span>`; };
    const temizle = () => { g.clearRect(0, 0, cv.width, cv.height); };
    const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); temizle(); pts = [pos(e)]; });
    cv.addEventListener("pointermove", e => { if (!pts.length) return; const p = pos(e); const l = pts[pts.length - 1]; pts.push(p); g.strokeStyle = "#3A2E22"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(p.x, p.y); g.stroke(); });
    cv.addEventListener("pointerup", () => {
      const cizim = pts; pts = []; if (cizim.length < 4) return;
      const hepsi = recognize(cizim, [...bilinen, ...FORM_RUNES], 1.3);
      if (hepsi.q < 0.45) { note.textContent = "Tanıyamadım; işareti bir daha çiz."; sfx("bad"); return; }
      const form = hepsi.id.startsWith("f_");
      if (seq.some(r => r.startsWith("f_"))) { note.textContent = "Biçim en sondadır; önce sonuncuyu sil."; sfx("bad"); return; }
      if (!form && seq.length >= 2) { note.textContent = "En çok iki element."; sfx("bad"); return; }
      if (!form && seq.includes(hepsi.id)) { note.textContent = "Bu elementi zaten çizdin."; sfx("bad"); return; }
      if (form && !seq.length) { note.textContent = "Önce bir element çiz."; sfx("bad"); return; }
      seq.push(hepsi.id); sfx("tap"); note.textContent = `${RUNES[hepsi.id].name} tanındı.`; temizle(); goster();
    });
    goster();
    bg.addEventListener("click", e => {
      const t = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-k]"); if (!t) return;
      if (t.dataset.k === "geri") { seq.pop(); goster(); return; }
      if (t.dataset.k === "iptal") { bg.remove(); return; }
      const els = seq.filter(r => !r.startsWith("f_")); const f = seq.find(r => r.startsWith("f_"))?.slice(2);
      const r = dovmeYaptir(s, "kendi", { yer, els, form: f });
      if (r.ok) { bg.remove(); persist(); sfx("perfect"); toast("Rünün tenine işlendi."); render(); } else { note.textContent = r.hata; sfx("bad"); }
    });
  }
  /** Yeni büyü açılınca bir kez gösterilen kart: rünler çizilir, sonra parmakla uygulama anlatılır. */
  let gorulenBuyu: Set<string> | null = null;
  function yeniBuyuKontrol() {
    const kart = s.buyuKart ?? [];
    if (kart.length && !document.querySelector(".modal-bg")) {
      const [id, svS] = kart.shift()!.split(":"); const sv = +svS; const sp = cfg.spell.get(id); const y = yetenekler(id)[sv - 2];
      persist(); sfx("perfect"); buzz("heavy");
      modal(`<p class="hand muted" style="margin:0">Büyü seviye atladı</p><h2>${esc(sp?.name ?? id)} · Sv${sv}</h2>
        <p style="margin:4px 0">+%5 güç, %5 daha kısa dolma.</p>${y ? `<p class="hand blue" style="margin:2px 0"><b>${esc(y.ad)}</b>: ${esc(y.not)}</p>` : ""}`,
        [{ label: "Güzel", cls: "primary", fn: () => yeniBuyuKontrol() }]);
      return;
    }
    const book = s.spellbook ?? [];
    if (!gorulenBuyu) { gorulenBuyu = new Set(book); return; }
    const yeni = book.filter(id => !gorulenBuyu!.has(id)); if (!yeni.length || document.querySelector(".modal-bg")) return;
    const sira = (i: number) => {
      if (i >= yeni.length) return;
      const id = yeni[i]; gorulenBuyu!.add(id); const sp = cfg.spell.get(id); if (!sp) { sira(i + 1); return; }
      const runes = spellRunes(cfg, (sp.sources ?? []).map(x => x.id)).filter(r => RUNES[r]);
      const aim = spellAim(id);
      const nasil = aim === "wall" ? "Yere parmağınla bir çizgi çek: duvar o çizgide yükselir." : aim === "throw" ? "Hedefe doğru parmağını sürükle: büyü oraya fırlar." : "Parmağınla hedefe dokun: büyü oraya düşer.";
      const kutu = (r: string, k: number) => `<div class="rune-card"><svg viewBox="-4 -4 108 108" width="64" height="64"><path class="rune-draw" style="animation-delay:${k * 1.4}s" pathLength="1" d="${RUNES[r].pts.map(([x, y], j) => `${j ? "L" : "M"}${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join(" ")}"/></svg><span class="tiny">${esc(RUNES[r].name)}</span></div>`;
      const yol = aim === "wall" ? "M10 70 L90 30" : aim === "throw" ? "M12 75 Q50 5 90 55" : "M50 20 L50 60";
      modal(`<p class="hand muted" style="margin:0">Yeni büyü</p><h2>${esc(sp.name)} açıldı!</h2>
        <p style="margin:4px 0">1. Önce rünü çiz:</p><div class="rune-row">${runes.map(kutu).join("")}</div>
        <p style="margin:6px 0 2px">2. Sonra uygula:</p>
        <div class="finger-demo"><svg viewBox="0 0 100 80" width="100" height="80"><path class="finger-path" d="${yol}"/></svg><span class="finger" style="offset-path:path('${yol}')">☝</span></div>
        <p class="hand" style="margin:2px 0">${nasil}</p>`,
        [{ label: "Anladım", cls: "primary", fn: () => sira(i + 1) }]);
    };
    sira(0);
  }
  function modal(html: string, buttons: { label: string; cls?: string; fn: () => void }[]) {
    const bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}<div class="row">${buttons.map((b, i) => `<button class="btn ${b.cls ?? ""}" data-i="${i}">${esc(b.label)}</button>`).join("")}</div></div>`;
    document.body.appendChild(bg);
    bg.addEventListener("click", e => { const t = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-i]"); if (!t) return; bg.remove(); buttons[+t.dataset.i!].fn(); });
    bg.querySelector<HTMLButtonElement>("[data-i]")?.focus();
  }

  root.querySelector("nav")!.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]"); if (!b) return;
    tab = b.dataset.tab as Tab; try { localStorage.setItem("gelisim-sekme", tab); } catch { /* yok */ }
    sfx("page"); render(false);
  });

  // üst şeritteki konum düğmesi haritayı açar
  root.querySelector("#statusSlot")!.addEventListener("click", e => {
    if ((e.target as HTMLElement).closest("[data-act=session-open]")) { if (s.session) showSession(); return; }
    if ((e.target as HTMLElement).closest("[data-act=sleep]")) { if (busy()) return; openSleep(); return; }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-act=show-place]"); if (!b) return;
    tab = "harita"; mapState = { view: { cx: place(s.location)!.x, cy: place(s.location)!.y + 55, w: 230 }, sel: s.location }; render(false);
  });
  main.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-act]"); if (!b || b.disabled) return;
    const id = b.dataset.id ?? "";
    if (!VIEW_ONLY.has(b.dataset.act ?? "") && busy()) return;
    switch (b.dataset.act) {
      case "session-pick":
        openSessionSheet(cfg, s, id, ms => {
          const p = startSession(cfg, s, id, ms, Date.now());
          if (!p.ok) { toast(p.reason ?? "Başlayamadın"); return; }
          persist(); render(); scheduleNotify(); showSession();
        });
        break;
      case "craft": {
        const r = startCraft(cfg, s, id, Date.now());
        if (!r.ok) { toast(r.reason ?? "Başlayamadın"); break; }
        persist(); render(); scheduleNotify(); showSession(); break;
      }
      case "pick": ui.sel = ui.sel === id ? undefined : id; render(); break;
      case "heal": { const r = useHeal(cfg, s, id); if (!r.ok) { toast(r.reason ?? ""); break; } sfx("good"); toast(`${itemInfo(cfg, id).name}: +${r.healed} can${r.gains && r.gains.ilk_yardim ? " · ilk yardım gelişti" : ""}`); if (!s.inventory[id]) ui.sel = undefined; persist(); render(); break; }
      case "eat": { const it = itemInfo(cfg, id); if (eat(s, id, it.satiety ?? 20)) { toast(`${it.name} yedin. Tokluk +${it.satiety}.`); if (!s.inventory[id]) ui.sel = undefined; persist(); render(); } break; }
      case "buy": { const r = buy(cfg, s, id); sfx(r.ok ? "coin" : "bad"); toast(r.ok ? `${itemInfo(cfg, id).name} aldın.` : r.reason ?? ""); persist(); render(); break; }
      case "drop": { if (drop(cfg, s, id)) { toast(`${itemInfo(cfg, id).name} bırakıldı.`); ui.sel = undefined; persist(); render(); } break; }
      case "unequip": { const r = unequip(cfg, s, id as GearSlot); toast(r.ok ? "Çıkardın; çantana koydun." : r.reason ?? ""); ui.sel = undefined; persist(); render(); break; }
      case "sleep": openSleep(); break;
      case "pet-feed": {
        const foods = Object.keys(s.inventory).filter(k => (s.inventory[k] ?? 0) > 0 && itemInfo(cfg, k).kind === "Yiyecek");
        if (!foods.length) { toast("Çantanda yiyecek yok."); break; }
        modal(`<p class="hand muted" style="margin:0">${esc(s.pet?.name ?? "")}</p><h2>Ne yedireceksin?</h2><p class="muted tiny" style="margin:0">Sevdiği şeyi yerse daha mutlu olur.</p>`,
          [...foods.slice(0, 5).map(k => ({ label: `${itemInfo(cfg, k).name} (${s.inventory[k]})`, cls: petType(s.pet!.id).likes.includes(k) ? "primary" : "", fn: () => { const r = petFeed(cfg, s, k); sfx(r.ok ? "good" : "bad"); toast(r.text ?? r.reason ?? ""); persist(); render(); } })), { label: "Vazgeç", fn: () => {} }]);
        break;
      }
      case "pet-caress": { const r = petCaress(s); sfx(r.ok ? "tap" : "bad"); if (r.ok) buzz("light"); toast(r.text ?? r.reason ?? ""); persist(); render(); break; }
      case "pet-play": { const r = petPlay(s); sfx(r.ok ? "good" : "bad"); if (r.ok) buzz("medium"); toast(r.text ?? r.reason ?? ""); persist(); render(); break; }
      case "pet-rename": {
        const bg = document.createElement("div"); bg.className = "modal-bg";
        bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h2>Yeni adı</h2><input id="petName" class="name-input" maxlength="16" value="${esc(s.pet?.name ?? "")}" aria-label="Evcil hayvanın adı"><div class="row"><button class="btn primary" data-n="ok">Kaydet</button><button class="btn" data-n="x">Vazgeç</button></div></div>`;
        document.body.appendChild(bg); const inp = bg.querySelector<HTMLInputElement>("#petName")!; inp.focus(); inp.select();
        bg.addEventListener("click", e2 => { const b2 = (e2.target as HTMLElement).closest<HTMLButtonElement>("[data-n]"); if (!b2) return; if (b2.dataset.n === "ok") { const r = petRename(s, inp.value); toast(r.ok ? "Adı değişti." : r.reason ?? ""); persist(); render(); } bg.remove(); });
        break;
      }
      case "pet-release": modal(`<h2>Salıvermek istiyor musun?</h2><p style="margin:0">${esc(s.pet?.name ?? "")} doğaya döner; geri gelmez.</p>`, [{ label: "Salıver", cls: "red", fn: () => { petRelease(s); persist(); render(); } }, { label: "Vazgeç", fn: () => {} }]); break;
      case "pet-home": { const r = petSendHome(s); toast(r.ok ? "Evde bıraktın." : r.reason ?? ""); persist(); render(); break; }
      case "pet-swap": { const r = petSwap(s, +id); toast(r.text ?? r.reason ?? ""); persist(); render(); break; }
      case "hire": { const r = hireHero(s, id); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? `${heroDef(id)!.name} artık sana bağlı.` : r.reason ?? ""); persist(); render(); break; }
      case "house": { const r = buyHouse(cfg, s); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? "Ev kurdun." : r.reason ?? ""); persist(); render(); break; }
      case "diyartab": ui.diyarTab = id; sfx("page"); render(false); break;
      case "house-up": { const r = buyHouse(cfg, s); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? "Evin hazır." : r.reason ?? ""); persist(); render(); break; }
      case "venture-found": { const r = foundVenture(cfg, s, id); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? "İşletme kuruldu." : r.reason ?? ""); persist(); render(); break; }
      case "venture-up": { const r = upVenture(cfg, s, id); sfx(r.ok ? "good" : "bad"); toast(r.ok ? "Geliştirildi." : r.reason ?? ""); persist(); render(); break; }
      case "venture-worker": { const [v, h] = id.split("|"); const r = setWorker(s, v, h || undefined); toast(r.ok ? "Tamam." : r.reason ?? ""); persist(); render(); break; }
      case "venture-collect": { const r = collectVenture(cfg, s, id); sfx(r.ok ? "coin" : "bad"); toast(r.ok ? `${r.got} ${itemName(cfg, VENTURES.find(v => v.id === id)!.makes)} aldın${r.lost ? ` (${r.lost} tanesi sığmadı)` : ""}.` : "Ambar boş."); persist(); render(); break; }
      case "hero-party": { const r = toggleParty(s, id); toast(r.ok ? "Tamam." : r.reason ?? ""); sfx(r.ok ? "tap" : "bad"); persist(); render(); break; }
      case "hero-dismiss": modal(`<h2>${esc(heroDef(id)?.name ?? "")} terhis edilsin mi?</h2><p style="margin:0">Maaşı kesilir; geri gelmek için yeniden tutman gerekir.</p>`, [{ label: "Terhis et", cls: "red", fn: () => { dismiss(s, id); persist(); render(); } }, { label: "Vazgeç", fn: () => {} }]); break;
      case "job-assign": { const [j, h] = id.split("|"); const r = assignJob(s, j, h); sfx(r.ok ? "good" : "bad"); toast(r.ok ? "Yola çıktı; sonucu yarın sabah görürsün." : r.reason ?? ""); persist(); render(); break; }
      case "job-recall": recallHero(s, id); toast("Geri çağırdın."); persist(); render(); break;
      case "pet-adopt": { const r = petAdopt(s, id); sfx(r.ok ? "perfect" : "bad"); toast(r.text ?? r.reason ?? ""); persist(); render(); break; }
      case "build": { const r = build(cfg, s, id); sfx(r.ok ? "thunk" : "bad"); if (r.ok) buzz("medium"); toast(r.ok ? `${structure(id)!.name} yapıldı.` : r.reason ?? ""); persist(); render(); break; }
      case "upgrade": { const r = upgrade(cfg, s, id); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? `${structure(id)!.name} geliştirildi.` : r.reason ?? ""); persist(); render(); break; }
      case "dismantle": { const r = dismantle(cfg, s, id); sfx(r.ok ? "page" : "bad"); toast(r.ok ? `Söktün: ${Object.entries(r.back ?? {}).map(([k, n]) => `${n} ${itemName(cfg, k)}`).join(", ") || "malzeme kalmadı"}${r.lost ? ` (${r.lost} tanesi sığmadı)` : ""}.` : r.reason ?? ""); persist(); render(); break; }
      case "bagpage": ui.bagPage = id as UiState["bagPage"]; ui.sel = undefined; sfx("page"); render(false); break;
      case "bodytab": ui.bodyTab = id; sfx("page"); render(false); break;
      case "invtab": ui.invTab = id as InvTab; ui.sel = undefined; sfx("page"); render(); break;
      case "attach": { const r = attachPouch(cfg, s, id); sfx(r.ok ? "thunk" : "bad"); toast(r.ok ? `${itemInfo(cfg, id).name} ana çantaya dikildi: +${r.slots} göz.` : r.reason ?? ""); ui.sel = undefined; persist(); render(); break; }
      case "detach": { const r = detachPouch(cfg, s, +id); toast(r.ok ? "Ek bölmeyi söktün." : r.reason ?? ""); ui.sel = undefined; persist(); render(); break; }
      case "accept": acceptQuest(s, id); sfx("page"); persist(); render(); toast("İşi üstlendin."); break;
      case "walk": doWalk(id); break;
      case "fight": doFight(id); break;
      case "show-place": tab = "harita"; mapState = { view: mapState?.view ?? { cx: place(id)!.x, cy: place(id)!.y + 70, w: 300 }, sel: id }; if (mapState.view.w > 500 || Math.hypot(mapState.view.cx - place(id)!.x, mapState.view.cy - place(id)!.y) > mapState.view.w / 2) mapState.view = { cx: (place(id)!.x + place(s.location)!.x) / 2, cy: (place(id)!.y + place(s.location)!.y) / 2 + 70, w: 300 }; render(false); break;
      case "equip": {
        const [iid, sl] = id.split("|"); const kind = itemInfo(cfg, iid).kind; const onceki = (sl && kind !== "Çanta" ? s.equipped[sl as GearSlot] : undefined) ?? undefined; const r = equip(cfg, s, iid, sl as GearSlot | undefined);
        if (r.ok) sfx("thunk");
        toast(!r.ok ? r.reason ?? "" : kind === "Silah" ? (r.slot === "bow" ? "Yayı sırtına astın; kılıcınla birlikte taşırsın." : "Yeni silaha alışman zaman alacak.") : kind === "Çanta" ? `Artık ${itemInfo(cfg, bagOf(s)).capacity} gözün var.` : "Kuşandın.");
        if (r.ok && kind !== "Çanta") { const yeri = r.slot ?? (sl as GearSlot | undefined); if (onceki && onceki !== iid) toast(`${itemInfo(cfg, iid).name} takıldı; ${itemInfo(cfg, onceki).name} çantana döndü.`); ui.sel = yeri ? "eq:" + yeri : undefined; }
        else ui.sel = undefined;
        persist(); render(); break;
      }
      case "menu": persist(); openTitle(); break;
      case "search": doSearch(); break;
      case "sell": {
        const r = sell(cfg, s, id);
        if (!r.ok) { toast(r.reason ?? ""); break; }
        sfx("coin"); buzz("light"); toast(`${itemInfo(cfg, id).name} sattın: +${r.price} bakır`); persist(); render(); break;
      }
      case "partner": openPartner(id); break;
      case "usta": { const r = ustaIsi(s); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? `Kemal silahını yeniden dövdü: ${r.seviye}. kademe, hasar kalıcı olarak arttı.` : r.reason); persist(); render(); break; }
      case "caravan": openCaravan(s, { persist, render: () => render(), toast, eslik: () => { tab = "harita"; mapApi = undefined; render(false); journeyTick(); } }); break;
      case "baskin": doBaskin(id); break;
      case "kurtar": doKurtar(+id); break;
      case "at-al": { const r = atAl(s); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? `Artık bir atın var: ${r.ad}. Her gece yem ister.` : r.reason ?? ""); persist(); render(); break; }
      case "at-sat": modal(`<h2>${esc(s.at?.ad ?? "")} satılsın mı?</h2><p style="margin:0">Atsız, basılan kervana yetişemezsin.</p>`, [{ label: "Sat", cls: "red", fn: () => { const r = atSat(s); toast(r.ok ? `${r.para} bakıra sattın.` : r.reason ?? ""); persist(); render(); } }, { label: "Vazgeç", fn: () => {} }]); break;
      case "paper": { const pp = paper(id); if (!pp) break;
        modal(`<p class="hand muted" style="margin:0">${esc(pp.seller)}</p><h2>${esc(pp.name)}</h2><p style="margin:0">${esc(pp.desc)}</p><div class="odds"><span>Bedel <b>${pp.cost} bakır</b></span><span>Cebin <b>${s.money}</b></span></div>`,
          [{ label: `Satın al (${pp.cost})`, cls: "primary", fn: () => { const r = buyPaper(s, id); sfx(r.ok ? "perfect" : "bad"); toast(r.ok ? `${pp.name} artık sende.` : r.reason ?? ""); persist(); render(); } }, { label: "Kapat", fn: () => {} }]);
        break; }
      case "oku": { const r = oku(s, id); if (!r.ok) { toast(r.reason); sfx("bad"); break; } persist(); render();
        playScene(r.isaret.sahne && SCENES[r.isaret.sahne] ? SCENES[r.isaret.sahne] : { id: "isaret_" + id, beats: [
          { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
          { t: "metin", text: `${r.isaret.ad}. Üstünde bir rün işareti var.` }, { t: "bekle", ms: 500 },
          { t: "metin", text: r.isaret.metin, center: true },
          { t: "metin", text: "Defter → Büyüler'de işaretin gösterdiği diziyi görürsün. Bu diziyi denerken artık çok daha çabuk kavrarsın." },
        ] }, { name: s.name }, () => { render(); });
        break; }
      case "exp-cevir": { const inp = document.getElementById("exp-yaz") as HTMLInputElement | null; const e = (ui.exp ??= { els: [] });
        const c = cevir(s, inp?.value ?? "", donAcik(s)); e.yaz = inp?.value ?? "";
        if (c.els.length) e.els = c.els; if (c.bicim) e.form = c.bicim;
        e.cevri = c.ok && c.derleme ? `Anladım: güç ×${c.derleme.guc.toFixed(1)}, borç ${c.derleme.borc}, ölçek ${c.derleme.olcek}.${c.notlar.length ? " " + c.notlar.join(" ") : ""}` : (c.hata ?? "") + (c.notlar.length ? " " + c.notlar.join(" ") : "");
        sfx(c.ok ? "tap" : "bad"); render(); break; }
      case "mpage": { const pg = takePage(s, id); if (!pg) { toast("Sayfayı burada alamazsın."); break; } persist(); render();
        playScene({ id: "sayfa_" + pg.id, beats: [
          { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] }, { t: "gorsel", art: pg.art },
          { t: "metin", text: pg.intro }, { t: "bekle", ms: 600 },
          { t: "metin", text: pg.riddle, voice: "anne", center: true },
          { t: "metin", text: "Bilmecenin cevabı bir büyü. Defter → Büyüler'de dene ya da savaşta çiz." },
        ] }, { name: s.name }, () => { render(); });
        break; }
      case "exp-el": { const e = (ui.exp ??= { els: [] }); e.els = e.els.includes(id) ? e.els.filter(x => x !== id) : [...e.els, id].slice(-3); sfx("tap"); render(); break; }
      case "kaynak": { if (id === "k_mana" || id === "k_cevre") { s.kaynak = id; persist(); } sfx("tap"); render(); break; }
      case "tut": { s.tut = !s.tut; persist(); sfx("tap"); render(); break; }
      case "don": { s.don = !s.don; persist(); sfx("tap"); render(); break; }
      case "bagla": { s.bagla = !s.bagla; persist(); sfx("tap"); render(); break; }
      case "eger": { s.eger = s.eger === undefined ? "c_islak" : s.eger === "c_islak" ? "c_yanik" : undefined; persist(); sfx("tap"); render(); break; }
      case "ver": { s.ver = ((s.ver ?? 0) + 1) % (VER_EN_COK + 1); persist(); sfx("tap"); render(); break; }
      case "ad-ver": { const inp = document.getElementById("ad-" + id) as HTMLInputElement | null; const r = adVer(cfg, s, id, inp?.value ?? ""); if (r.ok) { persist(); toast(`Adı artık "${r.ad}".`); } else toast(r.hata); render(); break; }
      case "dovme-yer": ui.dovmeYer = ui.dovmeYer === id ? undefined : id; sfx("tap"); render(); break;
      case "dovme-yap": { const r = dovmeYaptir(s, id as "lonca" | "kendi", { yer: ui.dovmeYer }); if (r.ok) { persist(); sfx("perfect"); toast("Dövme işlendi."); } else toast(r.hata); render(); break; }
      case "dovme-ciz": dovmeCiz(); break;
      case "dovme-sil": { const r = dovmeSil(s, Number(id)); if (r.ok) { persist(); toast("Dövme silindi."); } else toast(r.hata); render(); break; }
      case "exp-form": { const e = (ui.exp ??= { els: [] }); e.form = e.form === id ? undefined : id; sfx("tap"); render(); break; }
      case "exp-try": { const e = (ui.exp ??= { els: [] }); if (!e.form) break;
        const r = experiment(cfg, s, e.els, e.form as FormId);
        if ("error" in r) { toast(r.error); sfx("bad"); break; }
        e.last = { kind: r.kind, text: r.text }; sfx(r.kind === "yeni" ? "perfect" : r.kind === "patladi" ? "hurt" : r.kind === "bilinen" || r.kind === "ilerledi" ? "good" : "bad"); if (r.kind === "yeni") buzz("heavy"); else if (r.kind === "ilerledi") buzz("light");
        persist(); render(); break; }
      case "feast": { const r = feast(s); sfx(r.ok ? "good" : "bad"); toast(r.ok ? "Doyasıya yedin. Bu gece kasların daha çok gelişecek." : r.reason ?? ""); persist(); render(); break; }
      case "scav": doScav(id); break;
      case "av": doHunt(id); break;
      case "nobet": doNobet(id); break;
      case "replay-quest": { delete s.quests[id]; sfx("page"); toast("Görev yeniden açıldı: işi verenin yanına git, ödüller yine verilir."); persist(); render(false); break; }
      case "market": tab = "canta"; ui.bagPage = "pazar"; render(false); break;
      case "study": tab = "calis"; sfx("page"); render(false); break;
      case "olcer": {
        const c = canStartOlcer(s); if (!c.ok) { toast(c.reason ?? ""); break; }
        openOlcer(cfg, s, id, persist, r => {
          persist(); render();
          modal(`<p class="hand muted" style="margin:0">Ölçer işi</p><h2>${esc(r.title)}</h2><p class="lede">${r.won ? (r.first ? "Köylüler pınarın başına toplandı. Kimse sormadı ama herkes gördü." : "Hesap yine tuttu.") : "Bu sefer tutmadı. Isı yine de bir yerde; nereye gittiğini bul."}</p>
            ${r.first ? `<p class="hand green" style="margin:0">Taşpınar'da güven +1</p>` : ""}<h3>Gelişen</h3>${gainList(cfg, r.gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => storyTick() }]);
        });
        break;
      }
      case "back-map": tab = "harita"; sfx("page"); render(false); break;
      case "jobtab": ui.jobTab = id as UiState["jobTab"]; sfx("page"); render(false); break;
      case "deliver": {
        const r = deliverRequest(cfg, s, id);
        if (!r.ok) { toast(r.reason ?? ""); break; }
        sfx("coin"); buzz("light"); persist(); render(); toast(r.text ?? "Teşekkür etti."); break;
      }
    }
  });

  /** Sonsuz nöbet; bitince ne kadar dayandığın, rekor, kese ve gelişim. */
  function doNobet(id: string) {
    openNobetHub(cfg, s, id, persist, r => {
      persist(); render();
      modal(`<p class="hand muted" style="margin:0">Nöbet bitti</p><h2>${r.wave}. dalgaya kadar dayandın${r.best ? " · yeni rekor!" : ""}</h2>
        <p class="lede">${r.best ? (r.prev ? `Önceki rekorun ${r.prev}. dalgaydı.` : "İlk nöbetin.") : `Rekorun ${r.prev}. dalga.`} Kule düştü; o gecenin kartları ve yükseltmeleri de onunla gitti. Kalan, vücudunda.</p>
        <div class="odds"><span>Geçen süre <b>${r.minutes} dk</b></span></div>
        ${r.loot.money || Object.keys(r.loot.items).length ? `<p class="hand blue" style="margin:0">Kese: ${esc(lootText(r.loot))}</p>` : `<p class="tiny muted" style="margin:0">Kese beşinci dalgadan sonra gelir.</p>`}
        ${Object.keys(r.dropped).length ? `<p class="tiny red" style="margin:0">Çantan doluydu; bazılarını taşıyamadın.</p>` : ""}
        ${r.notes.map(t => `<p class="story-after" style="margin:0">${esc(t)}</p>`).join("")}
        <h3>Gelişen</h3>${gainList(cfg, r.gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => {} }]);
    });
  }
  /** Haydutlarla savaş (yatak baskını, kervan kurtarma): göğüs göğüse, barikat ya da gizlenerek. Sonuç won/lost. */
  function haydutSavasi(title: string, foes: string[], key: string, end: (won: boolean, gains: Record<string, number>, heroLines: string[]) => void) {
    const melee = (plan: typeof DEFAULT_PLAN = { ...DEFAULT_PLAN }) => {
      const sc = makeScenario(s, "kervan_yolu", foes, key);
      openBattle(cfg, s, sc, plan, undefined, (o, bt) => { const hl = afterBattle(s, bt.units.filter(u => u.uid.startsWith("h:")).map(u => u.uid.slice(2)), o.result === "won" ? "won" : o.result === "fled" ? "fled" : "lost", Object.fromEntries(bt.units.filter(u => u.uid.startsWith("h:")).map(u => [u.uid.slice(2), u.hp])));
        end(o.result === "won", o.gains, hl); }, persist);
    };
    chooseMode(title, foes, "gorev", mode => {
      if (mode === "yakin") { melee(); return; }
      if (mode === "barikat") { openSiege(cfg, s, siegeFromFoes(title, foes, groundOf(s.region, foes)), (s.seed + s.day * 23 + s.minute) | 0, (won, gains, hs) => end(won, gains, afterBattle(s, hs, won ? "won" : "lost")), persist); return; }
      openStealth(cfg, s, title, foes, stealthGoal(foes, "gorev"), (s.seed * 11 + s.day * 71 + s.minute) | 0, isNight(s), (won, gains) => {
        persist(); modal(`<h2>${won ? "Pusudasın" : "Görüldün!"}</h2><p class="lede">${won ? "Haydutlar seni fark etmedi; ilk vuruş senin." : "Nöbetçi bağırdı; hepsi sana döndü."}</p>${gainList(cfg, gains, 4)}`,
          [{ label: "Savaş", cls: "primary", fn: () => melee({ ...DEFAULT_PLAN, surprise: won, ambushed: !won } as typeof DEFAULT_PLAN) }]);
      }, persist);
    });
  }
  /** Haydut yatağına baskın: kazanırsan yatak bir hafta boş, yanındaki kervan yolları sakin. */
  function doBaskin(id: string) {
    const c = baskinYapilir(s, id); if (!c.ok) { toast(c.reason ?? ""); return; }
    const k = kamp(id)!; s.energy = Math.max(0, s.energy - BASKIN_ENERJI); s.minute = Math.min(DAY_MINUTES, s.minute + BASKIN_DAKIKA); persist();
    const foes = kampDusman(s, id, isNight(s));
    // temiz baskın (engine/encounter.ts BASARI): başlarken can kaydedilir, görev savaşlarıyla aynı kural
    const hp0 = s.hp || maxHp(cfg, s);
    haydutSavasi(k.ad, foes, "kamp" + id + s.day, (won, gains, hl) => {
      const r = won ? kampBosalt(cfg, s, id, Math.max(0, hp0 - s.hp) / Math.max(1, maxHp(cfg, s))) : null; persist(); render(); if (won) sfx("perfect");
      modal(`<h2>${won ? "Yatak boşaldı" : "Geri püskürtüldün"}</h2><p class="lede">${esc(won ? r!.text : "Haydutlar yataklarını bırakmadı. Yaralarını sar, adam topla, yeniden dene.")}</p>
        ${r?.dropped ? `<p class="tiny red" style="margin:0">Çantan doluydu; bazılarını taşıyamadın.</p>` : ""}${hl.length ? `<p class="hand blue" style="margin:0">${hl.map(esc).join(" ")}</p>` : ""}${gainList(cfg, gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => {} }]);
    });
  }
  /** Basılan kervana atla yetiş. */
  function doKurtar(id: number) {
    const p = kurtarmaPlan(s, id); if (!p.ok) { toast(p.reason ?? ""); return; }
    kurtarmayaGit(s, id); persist(); sfx("page"); buzz("medium");
    haydutSavasi("Basılan kervan", p.foes, "kurtar" + id + s.day, (won, gains, hl) => {
      const text = kurtarmaSonuc(s, id, won); persist(); render();
      modal(`<h2>${won ? "Kervan kurtuldu" : "Geç kaldın"}</h2><p class="lede">${esc(text)}</p>${hl.length ? `<p class="hand blue" style="margin:0">${hl.map(esc).join(" ")}</p>` : ""}${gainList(cfg, gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => {} }]);
    });
  }
  /** Av: hikâyeden bağımsız, vahşi yerde kurtlarla; altıgen savaş, barikat ya da gizlenme seçilir. */
  function doHunt(placeId: string) {
    const h = HUNTS[placeId]; if (!h || placeId !== s.location || s.journey) return;
    if (s.energy < HUNT_MIN_ENERGY) { toast("Dinç değilsin; önce dinlen."); return; }
    s.energy = Math.max(0, s.energy - HUNT_ENERGY); s.minute = Math.min(DAY_MINUTES, s.minute + HUNT_MINUTES); persist();
    const foes = rollFoes(s, h.foes, "av" + s.day + Math.floor(s.minute)); const night = isNight(s);
    const spoils = (won: boolean) => won ? (addItem(cfg, s, "deri", night ? 2 : 1) ? "" : ` ${night ? "İki" : "Bir"} deri yüzdün.`) : "";
    const endModal = (head: string, text: string, gains: Record<string, number>) => { persist(); render(); modal(`<h2>${esc(head)}</h2><p class="lede">${esc(text)}</p>${gainList(cfg, gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => {} }]); };
    const melee = (plan: typeof DEFAULT_PLAN = { ...DEFAULT_PLAN }) => {
      const sc = makeScenario(s, h.map, foes, "av" + s.day + s.minute);
      openBattle(cfg, s, sc, plan, undefined, (o, bt) => { const hl = afterBattle(s, bt.units.filter(u => u.uid.startsWith("h:")).map(u => u.uid.slice(2)), o.result === "won" ? "won" : o.result === "fled" ? "fled" : "lost", Object.fromEntries(bt.units.filter(u => u.uid.startsWith("h:")).map(u => [u.uid.slice(2), u.hp])));
        endModal(o.result === "won" ? "Av tamam" : o.result === "fled" ? "Geri çekildin" : "Yaralandın",
          (o.result === "lost" ? "Yaralı döndün; biraz dinlen." : o.result === "fled" ? "İzi bıraktın." : "Kurtlar dağıldı.") + spoils(o.result === "won") + (hl.length ? " " + hl.join(" ") : ""), o.gains); }, persist);
    };
    chooseMode(h.title, foes, "gorev", mode => {
      if (mode === "yakin") { melee(); return; }
      if (mode === "barikat") {
        openSiege(cfg, s, siegeFromFoes(h.title, foes, groundOf(s.region, foes)), (s.seed + s.day * 19 + s.minute) | 0,
          (won, gains, hs) => { const hl = afterBattle(s, hs, won ? "won" : "lost"); endModal(won ? "Av tamam" : "Yaralandın", (won ? "Kazıkların arkasında dayandın; kurtlar çekildi." : "Kazıklar dağıldı; zar zor sıyrıldın.") + spoils(won) + (hl.length ? " " + hl.join(" ") : ""), gains); }, persist);
        return;
      }
      openStealth(cfg, s, h.title, foes, stealthGoal(foes, "gorev"), (s.seed * 5 + s.day * 61 + s.minute) | 0, night, (won, gains) => {
        persist(); modal(`<h2>${won ? "Pusuya yattın" : "Görüldün!"}</h2><p class="lede">${won ? "Kurtlar seni fark etmedi; ilk vuruş senin." : "Kokunu aldılar. Dövüşmekten başka yol yok."}</p>`, [{ label: "Savaş", cls: "primary", fn: () => melee({ ...DEFAULT_PLAN, surprise: won, ambushed: !won } as typeof DEFAULT_PLAN) }]);
      }, persist);
    });
  }
  /** Harabe araması; bitince sonuç. */
  function doScav(id: string) {
    openScavHub(cfg, s, id, persist, r => {
      persist(); render();
      const items = Object.entries(r.items).map(([k, v]) => `${itemInfo(cfg, k).name}${v > 1 ? " ×" + v : ""}`);
      const lost = Object.entries(r.lostItems).map(([k, v]) => `${itemInfo(cfg, k).name}${v > 1 ? " ×" + v : ""}`);
      modal(`<p class="hand ${r.result === "exit" ? "muted" : "red"}" style="margin:0">Harabe araması</p><h2>${r.result === "exit" ? "Sağ salim çıktın" : "Yaralı kaçtın"}</h2>
        <p style="margin:0">${r.result === "exit" ? "Bulduklarını çıkışa kadar getirdin." : "Baskın seni yere serdi. Çantan düştüğün yerde kaldı; geri dönüp alabilirsin."}</p>
        <div class="odds"><span>Bu sefer aranan <b>${r.searched}</b></span><span>Harabede boşaltılan <b>${r.progress.done}/${r.progress.total}</b></span><span>Baskın <b>${r.waves}</b></span><span>Süre <b>${r.minutes} dk</b></span></div>
        ${items.length || r.money ? `<p class="hand blue" style="margin:0">Getirdiklerin: ${esc([...(r.money ? [`${r.money} bakır`] : []), ...items].join(", "))}</p>` : `<p class="tiny muted" style="margin:0">Eli boş döndün.</p>`}
        ${r.leveledUp ? `<p class="hand blue" style="margin:0">Harabe yeniden doldu: <b>Seviye ${r.leveledUp}</b>${r.leveledUp % 5 === 0 ? " · bu seviyede mühürlü sandık var" : ""}</p>` : ""}${r.learned.length ? `<p class="hand blue" style="margin:0">Büyü parşömenini okudun: ${esc(r.learned.map(id => cfg.spell.get(id)?.name ?? id).join(", "))}</p>` : ""}
        ${lost.length ? `<p class="tiny red" style="margin:0">Harabede kalan: ${esc(lost.join(", "))}</p>` : ""}
        ${Object.keys(r.dropped).length ? `<p class="tiny red" style="margin:0">Çantan doluydu; bazılarını taşıyamadın.</p>` : ""}
        <h3>Gelişen</h3>${gainList(cfg, r.gains, 5)}`, [{ label: "Tamam", cls: "primary", fn: () => {} }, ...(s.energy >= 12 && !s.journey ? [{ label: "Tekrar gir", fn: () => doScav(id) }] : [])]);
    });
  }
  /** Uyu ya da dinlen: nerede uyuyacağın dinlenmeyi ve gecenin tehlikesini belirler. */
  function openSleep() {
    if (s.journey) { toast("Yoldayken uyuyamazsın."); return; }
    const opts = sleepOptions(s); const left = minutesLeft(s);
    const pct = (r: number) => r <= 0 ? "güvenli" : r < 0.12 ? "az tehlikeli" : r < 0.25 ? "tehlikeli" : "çok tehlikeli";
    const btns: { label: string; cls?: string; fn: () => void }[] = [];
    for (const o of opts) if (o.ok) btns.push({ label: o.kind === "lodging" ? `Burada uyu${o.cost ? ` (${o.cost} bakır)` : ""}` : o.name, cls: o.kind === "lodging" ? "primary" : "", fn: () => doSleep(o.kind) });
    for (const m of [30, 60, 120]) if (left >= m) btns.push({ label: `${m < 60 ? m + " dk" : m / 60 + " saat"} dinlen`, fn: () => doRest(m) });
    btns.push({ label: "Vazgeç", fn: () => {} });
    modal(`<p class="hand muted" style="margin:0">${isNight(s) ? (left < 120 ? "Gecenin sonu" : "Gece") : "Daha erken"} · ${clockStr()}</p><h2>Uyu ya da dinlen</h2>
      ${opts.map(o => `<div class="here-act${o.kind === "lodging" && o.ok ? " main" : ""}"><div><b>${esc(o.name)}</b><div class="tiny muted">${esc(o.note)}</div>
        <div class="tiny">Dinlenme %${Math.round(o.quality * 100)} · ${pct(o.risk)}${o.risk > 0 ? ` (%${Math.round(o.risk * 100)})` : ""}</div>${o.ok ? "" : `<div class="tiny red">${esc(o.reason ?? "")}</div>`}</div></div>`).join("")}
      <p class="muted tiny" style="margin:0">Dinlenmek zamanı ilerletir: enerjin ve büyü gücün döner ama acıkırsın. Gece kası işler, yarayı uyku kapatır. ${s.pet ? `${esc(s.pet.name)} yanındayken açıkta daha güvendesin.` : ""}</p>`, btns);
  }
  function clockStr() { const h = (6 + Math.floor(s.minute / 60)) % 24, mm = Math.floor(s.minute % 60); return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; }
  function doRest(m: number) {
    const r = rest(cfg, s, m); if ("error" in r) { toast(r.error); return; }
    sfx("page"); persist(); render();
    toast(`${r.minutes} dk dinlendin: enerji +${Math.round(r.energy)}, tokluk ${Math.round(r.satiety)}.`);
  }
  function doSleep(kind: SleepKind) {
    const r = sleepAt(cfg, s, kind); if ("error" in r) { toast(r.error); return; }
    const fin = nightlyFinance(s); const trade = nightlyTrade(s); const atLine = atGece(s); const rep = r.report;
    const baskinVar = trade.some(t => t.kind === "baskin");
    persist(); render(false); if (r.event) { sfx("hurt"); buzz("medium"); }
    modal(`<h2>Gün ${s.day - 1} bitti</h2><p class="lede">${esc(r.option.kind === "lodging" ? `Geceyi geçirdin: ${r.option.name}.` : r.option.kind === "tent" ? "Çadırda uyudun." : "Açıkta uyudun.")} ${rep.recovery < 0.75 ? "Tam dinlenemedin." : "Vücut gece çalıştı."}</p>
      ${r.event ? `<p class="story-after" style="border-color:var(--red)">${esc(r.event.text)}</p>` : ""}
      ${r.estate.length ? `<h3>Diyar</h3>${r.estate.map(x => `<div class="note">${esc(x)}</div>`).join("")}` : ""}
      ${r.pet.length ? `<p class="hand blue" style="margin:0">${r.pet.map(esc).join(" ")}</p>` : ""}
      <h3>Gece işlenen</h3>${gainList(cfg, rep.applied, 8)}
      ${trade.length ? `<h3>Kervanlar</h3>${trade.map(t => t.kind === "varis" ? `<div class="ledger-row"><span>${esc(t.text)}</span><b class="${t.profit >= 0 ? "green" : "red"}">${t.profit > 0 ? "+" : ""}${t.profit}</b></div>` : `<div class="note ${t.kind === "baskin" ? "red" : ""}">${esc(t.text)}</div>`).join("")}` : ""}
      ${atLine ? `<p class="hand ${s.at ? "" : "red"}" style="margin:0">${esc(atLine)}</p>` : ""}
      ${fin.length ? `<h3>Ortaklıklar</h3>${fin.map(l => `<div class="ledger-row"><small>${esc(l.partner)}</small><span>${esc(l.text)}</span><b class="${l.amount >= 0 ? "green" : "red"}">${l.amount ? `${l.amount > 0 ? "+" : ""}${l.amount}` : ""}</b></div>`).join("")}` : ""}`,
      [...(baskinVar ? [{ label: "Kervana bak", cls: "red", fn: () => { tab = "diyar"; ui.diyarTab = "kervan"; render(false); storyTick(); } }] : []), { label: "Güne başla", cls: "primary", fn: () => storyTick() }]);
  }
  /** Ortaklık: şartlar, payın, yatır ya da çek. */
  function openPartner(id: string) {
    const p = partner(id)!; const st = stake(s, id); const lock = partnerLock(s, p);
    const steps = [10, 25, 50].map(n => Math.max(n, st ? 0 : p.min)).filter((n, i, a) => a.indexOf(n) === i && st + n <= p.max && n <= s.money);
    const risk = p.risk * (p.safer?.(s) ? 0.5 : 1);
    const btns: { label: string; cls?: string; fn: () => void }[] = steps.map(n => ({ label: `${n} yatır`, cls: "primary", fn: () => { const r = invest(s, id, n); toast(r.ok ? `${p.name}: ${n} bakır yatırdın.` : r.reason ?? ""); if (r.ok) sfx("coin"); persist(); render(); } }));
    if (st) btns.push({ label: `Payını çek (${st})`, fn: () => { const r = withdraw(s, id); toast(r.ok ? `${r.amount} bakır geri aldın.` : r.reason ?? ""); if (r.ok) sfx("coin"); persist(); render(); } });
    btns.push({ label: "Kapat", fn: () => {} });
    modal(`<p class="hand muted" style="margin:0">Ortaklık</p><h2>${esc(p.name)}</h2><p style="margin:0">${esc(p.desc)}</p>
      <div class="odds"><span>Günlük getiri <b>~%${(ortakOran(s, p) * 100).toFixed(1)}</b></span><span>Beklenen <b>${ortakBeklenen(s, p) >= 0 ? "+" : ""}%${(ortakBeklenen(s, p) * 100).toFixed(1)}</b></span><span>Kötü gece <b>%${Math.round(risk * 100)}</b></span><span>Kötü gecede kayıp <b>~%${Math.round(p.loss * 100)}</b></span></div>
      ${p.safer?.(s) ? `<p class="tiny green" style="margin:0">Yaptıkların sayesinde risk yarıya indi.</p>` : ""}
      <p class="hand blue" style="margin:0">${lock && !st ? esc(lock) : st ? `Payın: ${st} bakır · şimdiye kadar +${s.partners![id].earned}` : `En az ${p.min}, en çok ${p.max} bakır koyabilirsin. Cebinde ${s.money} var.`}</p>
      <p class="tiny" style="margin:0">Ortağınla dostluğun ${dostluk(s, p.npc).toFixed(1)}/10: getiri ×${ortakCarpan(s, p).toFixed(2)}. Onun işlerini yaptıkça payın büyür.</p>
      <p class="muted tiny" style="margin:0">Paylar her gece uyuyunca gelir. Payını istediğin zaman, ortağının yanındayken geri alabilirsin.</p>`, lock && !st ? [{ label: "Kapat", fn: () => {} }] : btns);
  }
  /** Etrafı aramak: kısa bir arama anı, sonra ne bulunduğu. */
  function doSearch() {
    const b = beginSearch(s);
    if (!b.ok) { toast(b.reason ?? ""); return; }
    persist(); render();
    sfx("page");
    openSeek(cfg, s, s.location, here(s).name, b.targets, ids => {
      const rs = ids.map(id => collectFind(cfg, s, id)); persist(); render();
      if (!rs.length) { sfx("page"); modal(`<p class="hand muted" style="margin:0">Bir şey yok</p><h2>Eli boş döndün</h2><p style="margin:0">Uzun uzun baktın ama saklı şeyleri bulamadın.</p>`, [{ label: "Tamam", cls: "primary", fn: () => {} }]); return; }
      const gains: GainReport = {}; for (const r of rs) for (const [k, v] of Object.entries(r.gains)) gains[k] = (gains[k] ?? 0) + v;
      const relic = rs.find(r => r.relic);
      sfx(rs.some(r => r.first) ? "perfect" : "good"); buzz("medium");
      const rows = rs.map(r => `<div class="entry"><div class="entry-head"><span class="entry-title" style="font-size:20px">${esc(r.found?.name ?? r.relic?.name ?? "")}</span>${r.first ? `<span class="entry-meta">deftere yeni sayfa</span>` : ""}</div>
        <div class="found-pic">${r.found?.item ? itemPic(r.found.item, 56) : ""}</div><p style="margin:0">${esc(r.text)}</p>${r.found && r.first ? `<p class="hand blue" style="margin:0">${esc(r.found.note)}</p>` : ""}</div>`).join("");
      modal(`<p class="hand muted" style="margin:0">Etrafa baktın</p><h2>${rs.length} şey buldun</h2>${rows}${gainList(cfg, gains, 3)}`, [{ label: "Tamam", cls: "primary", fn: () => {
        if (relic?.relic) { sfx("perfect"); buzz("heavy"); modal(`<p class="hand red" style="margin:0">Kadim eşya</p><h2>${esc(relic.relic.name)}</h2><div class="relic-card"><div class="relic-glow"></div><p style="margin:0">${esc(relic.text)} ${esc(relic.relic.desc)}</p></div>`, [{ label: "Tamam", cls: "primary", fn: () => {} }]); }
      } }]);
    });
  }
  /** Görev ödülü: eşya, para, öğrenilen, kadim eşya ve hikâyenin devamı. */
  /** Kazanılan eşyanın kısa ipucu: kuşanılabilir mi, yenir mi? */
  function itemHint(id: string): string {
    const slot = (GAME_ITEMS as Record<string, { slot?: string }>)[id]?.slot;
    return slot === "Çanta" ? "Yeni çanta: Çanta sekmesinden kuşan, göz sayın artar." : slot === "Silah" || slot === "Zırh" || slot === "Takı" ? "Kuşanabilirsin: Çanta sekmesinde." : slot === "Yiyecek" ? "Çantana eklendi; acıkınca ye." : "Çantana eklendi.";
  }
  function rewardHtml(r: RewardReport): string {
    const items: string[] = r.money ? [`${r.money} bakır`] : [];
    const itemRows = Object.entries(r.items).map(([k, n]) => `<div class="reward-item">${itemPic(k, 40)}<div><b>${esc(itemName(cfg, k))}${n > 1 ? " ×" + n : ""}</b><div class="tiny muted">${esc(itemHint(k))}</div></div></div>`).join("");
    // bu işle bir hikâye sahnesi açılacaksa sonucu sahne anlatır; burada önceden söylenmez
    const sahneGelecek = CHAPTERS.some(c => c.milestones.some(m => m.scene && SCENES[m.scene] && !s.story.reached.includes(m.id) && m.reached(s)));
    return `${r.after && !sahneGelecek ? `<p class="story-after">${esc(r.after)}</p>` : ""}
      <p style="margin:0">${esc(r.note)}</p>
      ${r.bonus ? `<p class="hand red" style="margin:0">${esc(r.bonus)}</p>` : ""}
      ${r.hazirlik ? `<p class="hand green" style="margin:0;color:var(--green)">Kurtlara hazırlık · ${esc(r.hazirlik.ad)}: ${esc(r.hazirlik.etki)}</p>` : ""}
      ${itemRows ? `<div class="reward-items">${itemRows}<p class="hand red" style="margin:2px 0 0">Çanta'ya bak: yeni eşyalarına dokunup ne işe yaradığını oku.</p></div>` : ""}
      ${r.puan !== undefined ? `<p class="hand" style="margin:0">Oyun puanın: <b>%${Math.round(r.puan * 100)}</b>${r.puan >= 0.7 ? " (kazanç arttı)" : ""}</p>` : ""}
      ${r.teslim ? `<p class="hand red" style="margin:0">Ödülü ${esc(r.teslim.kim)} verecek: ${esc(r.teslim.yer)} tarafına dön.</p>` : `<p class="hand blue" style="margin:0">${items.join(", ")}${items.length ? " · " : ""}tanınırlık +${+r.rep.toFixed(1)}</p>`}
      ${r.dost && r.dost.n > 0 ? `<p class="hand" style="margin:0">Dostluk: ${esc(r.dost.ad)} <b>+${r.dost.n}</b> (toplam ${r.dost.toplam}/10)</p>` : ""}
      ${r.relics.map(x => `<div class="relic-card"><div class="relic-glow"></div><div><p class="hand red" style="margin:0">Kadim eşya</p><h3>${esc(x.name)}</h3><p class="tiny" style="margin:0">${esc(x.desc)}</p></div></div>`).join("")}
      ${Object.keys(r.gains).length ? `<h3>${r.relics.length ? "Güç sıçraması" : "Öğrendiklerin"}</h3>${gainList(cfg, r.gains, 8)}` : ""}`;
  }
  async function doWalk(id: string) {
        const qd = QUESTS.find(q => q.id === id);
        // iş bir mini oyunla yapılır: puan kazancı ölçekler; vazgeçilirse zaman harcanmaz
        let puan: number | undefined;
        if (qd?.oyun) {
          const sc = await playMini(qd.oyun.kind, skillEase(s, qd.oyun.beceri), qd.oyun.ad, v => v >= 0.7 ? "Eli yatkın: kazancın artar." : "Olsun, iş yine de biter.", { tema: qd.oyun.tema });
          if (sc < 0) return; puan = sc;
        }
        const r = walkQuest(cfg, s, id, puan);
        if ("error" in r) { toast(r.error); return; }
        persist(); render();
        sfx(r.relics.length ? "perfect" : "page");
        // kazanç kartı: ne kazandın, neyin gelişti, kimle dostluğun arttı; sonra (varsa) sahne
        // sahne ve hikâye her düğmeden sonra oynar ("Çantaya bak" da dahil): yoksa sonraki yolculukta yanlış yerde çıkar
        const sonra = (after?: () => void) => { if (qd?.scene && SCENES[qd.scene]) { playScene(SCENES[qd.scene], { name: s.name }, () => storyTick(after)); return; } storyTick(after); };
        modal(`<p class="hand muted" style="margin:0">İş bitti</p><h2>${esc(qd!.title)}</h2>${rewardHtml(r)}`, [{ label: "Tamam", cls: "primary", fn: () => sonra() },
          ...(Object.keys(r.items).length ? [{ label: "Çantaya bak", fn: () => sonra(() => { tab = "canta"; ui.bagPage = "envanter"; render(false); toast("Yeni eşyaların çantanda."); }) }] : [])]);
  }
  /** Nasıl savaşacaksın: göğüs göğüse, barikat, gizlenme. Her karşılaşmada sorulur. */
  const heroLinesHtml = (l: string[]) => l.length ? `<p class="hand blue" style="margin:0">${l.map(esc).join(" ")}</p>` : "";
  function chooseMode(title: string, foes: string[], ctx: Context, pick: (m: Mode, called: string[]) => void, cancel?: () => void, place?: string) {
    const counts: Record<string, number> = {}; for (const f of foes) counts[f] = (counts[f] ?? 0) + 1;
    const who = Object.entries(counts).map(([k, n]) => `${n > 1 ? n + " " : ""}${ENEMIES[k]?.name ?? k}`).join(", ");
    const opts = modeOptions(s, foes, ctx);
    const cl = place && ctx === "gorev" ? callable(s, place) : []; const sel = new Set<string>();
    const callHtml = cl.length ? `<div class="callbox"><h3 style="margin:2px 0">Haber salla</h3><p class="tiny muted" style="margin:0">Evdeki adamlar yardıma gelebilir; yetişmeleri <b>${cl[0].eta} dk</b> sürer. Yanında olmayanı beklemezsen tek girersin.</p>
      <div class="chips">${cl.map(c => `<button class="chip" data-call="${c.hero.id}" ${c.ok ? "" : "disabled"}>${esc(heroDef(c.hero.id)!.name)} · ${ROLE_NAMES[heroDef(c.hero.id)!.role]} sv.${c.hero.lv}</button>`).join("")}</div></div>` : "";
    const bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><p class="hand muted" style="margin:0">${ctx === "yol" ? "Yolda" : "Karşılaşma"}${isNight(s) ? " · gece" : ""}</p><h2>${esc(title)}</h2>
      <p style="margin:0">Karşında: <b>${esc(who)}</b>.${isNight(s) ? ` <span class="red">Gece: daha kalabalık, daha tehlikeli; ödülü de fazla.</span>` : ""}</p>
      ${callHtml}
      <h3 style="margin:4px 0 0">Nasıl karşılayacaksın?</h3>
      <div class="choices modes">${opts.map(o => `<button class="choice" data-m="${o.id}" ${o.ok ? "" : "disabled"}><b>${esc(o.name)}</b><span>${esc(o.desc)}</span><span class="muted tiny">${esc(o.reason ?? o.outcome)}</span></button>`).join("")}</div>
      ${cancel ? `<div class="row"><button class="btn" data-m="x">Vazgeç</button></div>` : ""}</div>`;
    document.body.appendChild(bg); sfx("page");
    bg.addEventListener("click", e => {
      const cb = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-call]");
      if (cb && !cb.disabled) { const id = cb.dataset.call!; if (sel.has(id)) sel.delete(id); else sel.add(id); cb.classList.toggle("on", sel.has(id)); sfx("tap"); return; }
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-m]"); if (!b || b.disabled) return;
      if (b.dataset.m !== "x" && sel.size && place) { const r = callMany(s, [...sel], place); if (!r.ok) { toast(r.reason ?? ""); return; } toast(`Haber gitti; adamlar ${r.minutes} dk sonra yetişti.`); persist(); render(); }
      bg.remove(); if (b.dataset.m === "x") { cancel?.(); return; } pick(b.dataset.m as Mode, [...sel]);
    });
  }
  function doFight(id: string) {
        const q = QUESTS.find(x => x.id === id)!;
        if (s.energy < 15) { toast("Bu yorgunlukla savaşa giremezsin; dinlen."); return; }
        // parayla alınan belge gerekiyorsa (geçiş beratı, nöbet çizelgesi) önce o
        if (q.needPaper && !hasPaper(s, q.needPaper)) { const pp = paper(q.needPaper)!;
          modal(`<p class="hand muted" style="margin:0">Önce bir belge gerek</p><h2>${esc(pp.name)}</h2><p style="margin:0">${esc(pp.desc)}</p>
            <p class="hand blue" style="margin:0">${esc(pp.seller)} satıyor: ${pp.cost} bakır. Cebinde ${s.money} var.${s.money < pp.cost ? " Kervanla ticaret yap, adamlarını işe yolla." : ""}</p>`,
            [{ label: "Kâtibi haritada göster", cls: "primary", fn: () => { tab = "harita"; mapState = { view: { cx: place(pp.place)!.x, cy: place(pp.place)!.y + 70, w: 300 }, sel: pp.place }; render(false); } }, { label: "Kapat", fn: () => {} }]);
          return; }
        // savaştan önce bir kez oynanan sahne (Hasan pusuyu öğretir, kervanda bekleyiş)
        const pre = q.before;
        if (pre && SCENES[pre] && s.story.flags["sahne_" + pre] === undefined) { s.story.flags["sahne_" + pre] = s.day; persist(); playScene(SCENES[pre], { name: s.name }, () => doFight(id)); return; }
        // savaşın temizliği ödülü ölçekler (engine/encounter.ts BASARI): başlarken can kaydedilir
        const hp0 = s.hp; const kayip = () => Math.max(0, hp0 - s.hp) / Math.max(1, maxHp(cfg, s));
        const siegeEnd = (won: boolean, gains: Record<string, number>, foes?: string[], hs: string[] = []) => {
          let extra = heroLinesHtml(afterBattle(s, hs, won ? "won" : "lost"));
          if (won) { const r = completeQuest(cfg, s, id, foes ? bonusOf(s, q.battle!.enemies, foes, kayip()) : bonusOf(s, [], [], kayip())); extra = `<h3>Ödül</h3>${rewardHtml(r)}`; }
          persist(); render();
          modal(`<h2>${won ? "Savunma tuttu" : "Savunma düştü"}</h2><p class="lede">${won ? "Son dalga da çekildi." : "Geri çekilmek zorunda kaldın. Dinlen, kazıkları daha iyi yerleştir, yeniden dene."}</p>
            <h3>Savaşta gelişen</h3>${gainList(cfg, gains, 6)}${extra}`, [{ label: "Devam", cls: "primary", fn: () => storyTick() }]);
        };
        if (q.id === "t_barikat" && !barikatYapildi(s)) { toast("Önce Çanta → El işi'nden kazık barikatı yap."); return; }
        if (q.siege) {
          const cl = callable(s, q.at);
          const go = (called: string[]) => openSiege(cfg, s, escalate(SIEGES[q.siege!], s.quests[id]?.count ?? 0), (s.seed + s.day * 31) | 0, (won, gains, hs) => siegeEnd(won, gains, undefined, hs), persist, called);
          if (!cl.length) { go([]); return; }
          const pickd = new Set<string>();
          modal(`<p class="hand muted" style="margin:0">Savunma</p><h2>${esc(q.title)}</h2><p style="margin:0">Evdeki adamlara haber salmak ister misin? Yetişmeleri <b>${cl[0].eta} dk</b> sürer.</p><div class="chips">${cl.map(c => `<button class="chip" data-hid="${c.hero.id}" ${c.ok ? "" : "disabled"}>${esc(heroDef(c.hero.id)!.name)} · ${ROLE_NAMES[heroDef(c.hero.id)!.role]}</button>`).join("")}</div>`,
            [{ label: "Haber salla ve başla", cls: "primary", fn: () => { const r = callMany(s, [...pickd], q.at); if (!r.ok) { toast(r.reason ?? ""); return; } if (r.minutes) { toast(`Adamlar ${r.minutes} dk sonra yetişti.`); persist(); render(); } go([...pickd]); } }, { label: "Tek gireyim", fn: () => go([]) }, { label: "Vazgeç", fn: () => {} }]);
          document.querySelectorAll<HTMLButtonElement>("[data-hid]").forEach(b => b.addEventListener("click", () => { const i = b.dataset.hid!; if (pickd.has(i)) pickd.delete(i); else pickd.add(i); b.classList.toggle("on", pickd.has(i)); }));
          return;
        }
        const base = q.battle!.enemies; const foes = rollFoes(s, base, id);
        const W = foeWords(foes); const big = foes.find(e => (ENEMIES[e]?.scale ?? 1) > 1);
        const battleEnd = (o: BattleOutcome, bt?: { units: { uid: string; hp: number }[] }) => {
          let extra = heroLinesHtml(afterBattle(s, (bt?.units ?? []).filter(u => u.uid.startsWith("h:")).map(u => u.uid.slice(2)), o.result === "won" ? "won" : o.result === "fled" ? "fled" : "lost", Object.fromEntries((bt?.units ?? []).filter(u => u.uid.startsWith("h:")).map(u => [u.uid.slice(2), u.hp]))));
          if (o.result === "won") {
            const r = completeQuest(cfg, s, id, bonusOf(s, base, foes, kayip()));
            if (Object.keys(r.dropped).length) toast("Çantan doluydu; bazı ödülleri taşıyamadın.");
            extra = `<h3>Ödül</h3>${rewardHtml(r)}`; if (r.relics.length) sfx("perfect");
          }
          persist(); render();
          const boss = id === "akyele"; const home = q.giverNpc === "hasan";
          modal(`<h2>${o.result === "won" ? (big ? `${esc(ENEMIES[big].name)} düştü` : `${esc(cap(W.pl))} dağıldı`) : o.result === "fled" ? "Geri çekildin" : "Yenildin"}</h2>
            <p class="lede">${o.result === "lost" ? (boss ? "Sürü seni inden kovaladı; köylüler seni yarı baygın buldu. Hazırlanmadan dönme." : home ? "Hasan seni yaralı hâlde bulup köye taşıdı. Dinlenmeden tekrar deneme." : "Yaralı hâlde sürünerek kurtuldun. Dinlenmeden, hazırlanmadan tekrar deneme.") : o.result === "fled" ? (big ? `Sağ çıktın. ${esc(ENEMIES[big].name)} seni artık tanıyor.` : `${esc(cap(W.pl))} hâlâ orada. Hazırlanıp tekrar dene.`) : boss ? "Kalan kurtlar uluyarak kuzeye kaçtı." : home ? "Hasan uzaktan izliyordu; koşarak geldi." : "Nefesin yerine geldi; geride sessizlik kaldı."}</p>
            <h3>Savaşta gelişen</h3>${gainList(cfg, o.gains, 6)}${extra}`, [{ label: "Devam", cls: "primary", fn: () => storyTick() }]);
        };
        chooseMode(q.title, foes, "gorev", (mode, called) => {
          if (mode === "yakin") { openPlan(cfg, s, id, q.title, q.battle!.map, foes, (sc, plan) => openBattle(cfg, s, sc, { ...plan, helpers: called }, id, battleEnd, persist), () => { persist(); render(); }); return; }
          if (mode === "barikat") { openSiege(cfg, s, siegeFromFoes(q.title, foes, groundOf(s.region, foes)), (s.seed + s.day * 31 + s.minute) | 0, (won, gains, hs) => siegeEnd(won, gains, foes, hs), persist, called); return; }
          const goal = stealthGoal(foes, "gorev"); const night = isNight(s);
          openStealth(cfg, s, q.title, foes, goal, (s.seed * 7 + s.day * 131 + s.minute) | 0, night, (won, gains) => {
            persist(); render();
            const sc = makeScenario(s, q.battle!.map, foes, id);
            if (won && goal === "sizma") {
              const r = completeQuest(cfg, s, id, bonusOf(s, base, foes, kayip())); persist(); render(); if (r.relics.length) sfx("perfect");
              modal(`<h2>Kimse görmedi</h2><p class="lede">Gölgeden gölgeye geçtin; muhafızlar sırtlarını döndüğünde içerideydin. Tek kılıç çekilmedi.</p>
                <h3>Gizlenirken gelişen</h3>${gainList(cfg, gains, 6)}<h3>Ödül</h3>${rewardHtml(r)}`, [{ label: "Devam", cls: "primary", fn: () => storyTick() }]);
              return;
            }
            modal(won ? `<h2>Pusudasın</h2><p class="lede">${esc(cap(W.pl))} seni fark etmedi. Sürünerek birinin dibine kadar geldin: ilk vuruşun iki kat.</p>${gainList(cfg, gains, 4)}`
              : `<h2>Görüldün!</h2><p class="lede">Bir dal çatırdadı; bakışlar sana döndü. Kaçacak yer yok.</p>${gainList(cfg, gains, 4)}`,
              [{ label: "Savaş", cls: "primary", fn: () => openBattle(cfg, s, sc, { ...DEFAULT_PLAN, surprise: won, ambushed: !won }, id, battleEnd, persist) }]);
          }, persist);
        }, () => {}, q.at);
  }
  /* ---------- yolculuk: her saniye ilerleme, sürpriz ve varış ---------- */
  let eventOpen = false;
  function journeyTick() {
    if (!s.journey || eventOpen) { travelSteps(false); return; }
    const now = Date.now();
    const due = dueEvent(s, now);
    if (due) {
      travelSteps(false); pauseJourney(s, now); persist(); eventOpen = true; sfx("page"); buzz("light");
      if (tab !== "harita") { tab = "harita"; render(false); } else mapApi?.refresh();
      const opts = due.def.choices.map(c => ({ ...c, ok: canUseChoice(s, c.need) }));
      const bg = document.createElement("div"); bg.className = "modal-bg";
      bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><p class="hand muted" style="margin:0">Yolda</p><h2>${esc(due.def.title)}</h2><p style="font-size:17px;line-height:1.5;margin:0">${esc(due.def.text)}</p>
        <div class="choices">${opts.map(o => `<button class="choice" data-c="${o.id}" ${o.ok ? "" : "disabled"}><b>${esc(o.label)}</b>${o.ok ? (secimRiski(s, due.def.id, o.id) ? `<span class="tiny muted">${esc(secimRiski(s, due.def.id, o.id)!)}</span>` : "") : `<span class="tiny">${o.need === "ates" ? "Ateş sayfası ve 8 mana gerekir" : ""}</span>`}</button>`).join("")}</div></div>`;
      document.body.appendChild(bg);
      bg.addEventListener("click", e => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-c]"); if (!b || b.disabled) return;
        bg.remove();
        const kervanPusu = due.def.id === "kervan_pusu";
        const out = resolveEvent(cfg, s, b.dataset.c!, Date.now());
        if (kervanPusu && !out.battle) out.text += " " + eslikPusuSonuc(s, "birak");
        persist();
        const cont = () => { eventOpen = false; resumeJourney(s, Date.now()); persist(); render(); journeyTick(); };
        if (out.battle) {
          const foes = rollFoes(s, out.foes ?? ["kurt"], "yol" + s.day + Math.floor(s.minute)); const night = isNight(s);
          const spoils = (won: boolean) => won ? (addItem(cfg, s, "deri", night ? 2 : 1) ? "" : ` ${night ? "İki" : "Bir"} deri yüzdün.`) : "";
          const endModal = (head: string, text: string, gains: Record<string, number>, won = false) => { if (kervanPusu) text += " " + eslikPusuSonuc(s, won ? "won" : "lost"); if (!won && head !== "Sıyrıldın") text += " " + yolKaybi(cfg, s, s.seed * 7 + s.day * 131 + s.minute); persist(); render(); modal(`<h2>${esc(head)}</h2><p class="lede">${esc(text)}</p>${gainList(cfg, gains, 5)}`, [{ label: "Yola devam", cls: "primary", fn: cont }]); };
          const melee = (plan = { ...DEFAULT_PLAN, ambushed: true }) => {
            const sc = makeScenario(s, AMBUSH_MAP, foes, "pusu" + s.day + s.minute);
            openBattle(cfg, s, sc, plan, undefined, (o, bt) => { const hl = afterBattle(s, bt.units.filter(u => u.uid.startsWith("h:")).map(u => u.uid.slice(2)), o.result === "won" ? "won" : o.result === "fled" ? "fled" : "lost", Object.fromEntries(bt.units.filter(u => u.uid.startsWith("h:")).map(u => [u.uid.slice(2), u.hp])));
              endModal(o.result === "won" ? (kervanPusu ? "Haydutlar dağıldı" : foes.length > 1 ? "Sürü dağıldı" : "Kurt kaçtı") : o.result === "fled" ? "Sıyrıldın" : "Yaralandın",
              (o.result === "lost" ? "Kanayan kolunla yoluna devam ettin." : "Soluklanıp yoluna devam ettin.") + (kervanPusu ? "" : spoils(o.result === "won")) + (hl.length ? " " + hl.join(" ") : ""), o.gains, o.result === "won"); }, persist);
          };
          chooseMode(due.def.title, foes, "yol", mode => {
            if (mode === "yakin") { melee(); return; }
            if (mode === "barikat") {
              openSiege(cfg, s, siegeFromFoes(due.def.title, foes, groundOf(s.region, foes)), (s.seed + s.day * 17 + s.minute) | 0,
                (won, gains, hs) => { const hl = afterBattle(s, hs, won ? "won" : "lost"); endModal(won ? "Atlattın" : "Yaralandın", (won ? "Kazıkların arkasında sabaha kadar dayandın; sonunda çekildiler." : "Kazıklar dağıldı; zar zor sıyrıldın.") + (kervanPusu ? "" : spoils(won)) + (hl.length ? " " + hl.join(" ") : ""), gains, won); }, persist);
              return;
            }
            openStealth(cfg, s, due.def.title, foes, "kacis", (s.seed * 3 + s.day * 53 + s.minute) | 0, night, (won, gains) => {
              if (won) { endModal("Sıyrıldın", kervanPusu ? "Arabaları dolambaçlı yoldan, görünmeden geçirdin." : "Görünmeden geçtin; arkanda yalnızca rüzgâr kaldı.", gains, true); return; }
              persist(); modal(`<h2>Görüldün!</h2><p class="lede">Kokunu aldılar. Kaçacak yer yok.</p>`, [{ label: "Savaş", cls: "primary", fn: () => melee() }]);
            }, persist);
          });
          return;
        }
        modal(`<h2>${esc(due.def.title)}</h2><p style="font-size:17px">${esc(out.text)}</p>${Object.keys(out.gains).length ? gainList(cfg, out.gains, 4) : ""}`, [{ label: "Yola devam", cls: "primary", fn: cont }]);
      });
      return;
    }
    const arrived = finishJourney(cfg, s, now);
    if (arrived) {
      travelSteps(false); persist(); mapApi = undefined; mapState = { view: { cx: place(arrived.to)!.x, cy: place(arrived.to)!.y + 55, w: 230 }, sel: arrived.to };
      const ek = eslikVaris(s); if (ek) persist();
      render(); toast(`Vardın: ${place(arrived.to)!.name}.`); sfx("good");
      if (arrived.hatira.length && !ek) { modal(`<p class="hand muted" style="margin:0">Köyde</p><h2>Yolun hatırası</h2>${arrived.hatira.map(h => `<p style="margin:0">${esc(h)}</p>`).join("")}`, [{ label: "Tamam", cls: "primary", fn: () => storyTick() }]); return; }
      if (ek) { sfx("coin"); modal(`<p class="hand muted" style="margin:0">Kervan</p><h2>${ek.sold ? "Yük satıldı" : "Kervan döndü"}</h2><p class="lede">${esc(ek.text)}</p>`, [{ label: "Tamam", cls: "primary", fn: () => storyTick() }]); return; }
      storyTick(); return;
    }
    if (tab === "harita") mapApi?.refresh();
    else root.querySelector("#statusSlot")!.innerHTML = statusBar(cfg, s);
    applyDaylight(s.minute);
    travelSteps(s.journey.pausedAt === undefined && !document.hidden);   // toprak yolda ayak sesi
  }
  window.setInterval(journeyTick, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) journeyTick(); });

  /** Açılış: dağ yolunda kurtlarla kavga (oynanır, kazanılmaz), motto ve kısa geçmiş; sonra Hasan (ad orada sorulur). Hasan'ın işi üstlenilir. */
  function beginIntro() {
    const kavga = { kac: skillEase(s, "refleks") * 0.7 + skillEase(s, "esneklik") * 0.3, vur: skillEase(s, "refleks") * 0.5 + skillEase(s, "kilic") * 0.5,
      bitti: (iz: Record<string, number>) => { Object.assign(s.story.flags, iz); persist(); } };
    playScene(SCENES.acilis, { seed: s.seed, kavga }, () => {
      playScene(SCENES.varis, { onName: n => { s.name = n; } }, () => {
        s.introDone = true; s.story.flags.sahne_varis = s.day;
        const azik = s.quests.mesaj?.status !== "aktif" ? acceptQuest(s, "mesaj") : undefined;
        persist(); render(false); storyTick(azik ? () => { sfx("coin"); toast(azik); } : undefined);
      });
    });
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  function newGameNow() { reset(); s = newGame(cfg); s.hp = maxHp(cfg, s); persist(); tab = "defter"; ui.lastResult = undefined; render(false); beginIntro(); }
  function openTitle() {
    const started = s.introDone; titleOpen = true; syncAmbience();
    showTitle({
      hasSave: started,
      summary: `${s.name} · Gün ${s.day} · ${currentChapter(s).title}`,
      onContinue: () => {
        titleOpen = false;
        if (s.journey) { tab = "harita"; render(false); journeyTick(); return; }
        render(false); if (!resumeSession()) storyTick();
      },
      onNew: () => { titleOpen = false; newGameNow(); },
    });
  }

  applySettings(); unlockAudio();
  render(false);
  persist();
  openTitle();

}
