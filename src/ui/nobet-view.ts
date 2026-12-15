// Nöbet ekranı: üstte arazi ve kule (menzil çemberi), altta nöbet içi yükseltmeler.
// Kule kendiliğinden vurur; oyuncu kırıntıyla güçlendirir, sayfa dolunca kart seçer, şimşeği zamanlar.
// Nöbetten önce: rekor. Kırıntı, yükseltmeler ve kartlar yalnız o nöbet içindir; kalıcı güçlenme yok.
import { etkiHudBagla } from "./etki-hud";
import { oyuncuEtkileri } from "../engine/etkiler";
import { _t } from "../i18n";
import { SPELL_KIND, nobetDugumler, nobetBagKur, nobetBagDenetle } from "../engine/nobet";
import { scavSpellInfo } from "../engine/scavenge";
import { cevreAcik, bagSiniri, CINS, kalan, bagDokun, isiYonu } from "../engine/bag";
import { cevredenMi } from "../engine/kaynak";
import { bagCizgisi, dugumHalkasi, cevreNesnesi, cekisEkle, cekisCiz, type Cekis } from "./bag-ciz";
import type { Config } from "../engine/config";
import { withGuide } from "./guide";
import { castDrawPrompt } from "./gesture-view";
import { drawFlames, drawEmbers, drawAtesHalkasi, type Ember } from "./fire-fx";
import { kazikCiz } from "./kazik-ciz";
import { KULE_OTURUS, KULE_VARSAYILAN, EL_YUKSEK } from "../content/kule-cizim";
import { BOYALI, boyaEkle, boyaCiz, ucusEkle, ucusCiz, type Boya, type Ucus } from "./spell-paint";
import { buyuRenk, halkaR } from "../engine/spellfx";
import { THROW_RANGE, wallLen } from "../engine/siege";
import { settings } from "./settings";
import { skillEase } from "../engine/timing";
import { cizimDeneyi, cizimdenBuyu, cizimIsaretleri, kadimHemen, kadimDiziler } from "../engine/synthesis";
import type { GameState } from "../engine/state";
import {
  type Nobet, type StatId, type NobetResult, NFIELD, TOWER, dipteki, STAT_NAMES, CARDS, createNobet, stepNobet, buyUpgrade, upgradeCost, statValue,
  pickCard, useSpell, useWall, nobetAim, throwLanding, spellReady, placePet, petGuard, type SpellId, type SpellKind, placeBarLine, BAR_MIN, BAR_MAX, placeTrap, pickUp, startWaves, canPlaceNow, atisTavanda, structLeft, rerollCards, callWave, canCallWave, useSupply, SUPPLIES, BAR_LEN, finishNobet, nobetSite, nobetSave, canStartNobet, addNobetSpell, isBossWave, waveScale, type Loot, kuleGirisi, okStok, okYardimi,
} from "../engine/nobet";
import { ENEMIES } from "../content/world";
import { hasBow } from "../engine/gear";
import { structure, owned } from "../engine/engineering";
import { spellOptions, kilitliHtml, kilitliBuyular } from "../engine/magic";
import { artUrl, itemPic } from "./art";
import { itemInfo } from "../engine/inventory";
import { esc } from "./sketch";
import { GAME_ITEMS } from "../content/world";
export const lootText = (l: Loot) => [l.money ? _t`${l.money} bakır` : "", ...Object.entries(l.items).map(([k, v]) => `${GAME_ITEMS[k]?.name ?? k}${v > 1 ? " ×" + v : ""}`)].filter(Boolean).join(", ");
import { sfx, buzz, buyuSesi, atisSesi, kalp } from "./feel";
import { ekranYon } from "../engine/ses";
import { quad, drawQuad, walkFrame, bowFrame, gait } from "./anim";
import { chain, chainFx, skyFx, skyBolt, drawBolt, drawImpact, impact, type BoltFx, type Impact, type Pt } from "./lightning";
import { yor } from "../engine/yemek";

const imgCache = new Map<string, HTMLImageElement | null>();
const img = (key: string) => { if (!imgCache.has(key)) { const u = artUrl(key); imgCache.set(key, u ? Object.assign(new Image(), { src: u }) : null); } const i = imgCache.get(key)!; return i && i.complete && i.naturalWidth ? i : null; };
const fmt = (id: StatId, v: number) => id === "rate" || id === "regen" ? `${v.toFixed(2)}/sn` : id === "range" ? _t`${v.toFixed(1)} adım` : v.toFixed(1);

const KULE_ART: Record<string, string> = { yayla: "kule_yayla", karacam_han: "kule_karacam_han", ayaz_mutfak: "kule_ayaz_mutfak", ardic_kul: "kule_ardic_kul" };
/** Nöbetten önce: kule, rekor ve başla düğmesi. */
function openNobetHubInner(cfg: Config, s: GameState, place: string, persist: () => void, onEnd: (r: NobetResult) => void) {
  const site = nobetSite(place)!;
  const bg = document.createElement("div"); bg.className = "modal-bg";
  const draw = () => {
    const sv = nobetSave(s); const can = canStartNobet(s, place);
    bg.innerHTML = _t`<div class="modal nobet-hub" role="dialog" aria-modal="true"><p class="hand muted" style="margin:0">Nöbet</p><h2>${esc(site.name)}</h2>
      <p style="margin:0">Kulenin tepesindesin. ${hasBow(s) ? _t("Yayınla menzilindekini vurursun") : _t("<b>Yayın yok: kule ok atmaz</b>; yalnız yanına gelene elindeki silahla vurursun")}. Büyülerinden bildiklerini kullanırsın: ${spellOptions(cfg, { ...s, mana: 999 } as GameState).filter(o => o.ok).map(o => o.spell.name).join(", ") || _t("henüz yok")}.${kilitliHtml(cfg, s, esc)} Hazırladığın barikat ve tuzakları kurarsın. Düşenlerden kırıntı toplar, onunla güçlenirsin. Sayfa dolunca bir kart seçersin. Dalgalar bitmez; her dalgada daha hızlı ve daha sert gelirler. Her beş dalgada bir ödül var: ${site.purse.money} bakır ve yerin malından bir şey, ileride daha çok.</p>
      ${artUrl(KULE_ART[place] ?? "") ? `<img class="story-art small" src="${artUrl(KULE_ART[place])}" alt="">` : ""}
      ${hasBow(s) ? _t`<p class="tiny" style="margin:0">Oklar kulenin: çantandakilere dokunulmaz. Kulede <b>${okStok(kuleGirisi(s, place))} ok</b> var; nöbet sürerken köyden ara ara biri ${okYardimi(kuleGirisi(s, place)).join("–")} ok getirir. Her nöbette ikisi de artar.</p>` : ""}
      <div class="odds"><span>Rekor <b>${sv.best[place] ?? 0}. dalga</b></span><span>Nöbet <b>${sv.runs}</b></span><span>Enerji <b>−20</b></span></div>
      <p class="tiny muted" style="margin:0">Kırıntı, yükseltmeler ve kartlar yalnız bu nöbet için. Kalan: rekorun, beşer dalgada kese ve vücudunun gelişimi.</p>
      ${can.ok ? "" : `<p class="tiny red" style="margin:0">${esc(can.reason ?? "")}</p>`}
      <div class="row"><button class="btn" data-x="close">Kapat</button><span style="flex:1"></span><button class="btn primary" data-x="go" ${can.ok ? "" : "disabled"}>Nöbete başla</button></div></div>`;
  };
  draw(); document.body.appendChild(bg);
  bg.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || b.disabled) return;
    bg.remove();
    if (b.dataset.x === "go") openNobet(cfg, s, place, persist, onEnd);
  });
}

export function openNobet(cfg: Config, s: GameState, place: string, persist: () => void, onEnd: (r: NobetResult) => void) {
  const site = nobetSite(place)!;
  const n: Nobet = createNobet(cfg, s, site, (s.seed * 31 + s.day * 977 + Math.floor(s.minute)) | 0);
  yor(s, 10); persist();
  if (import.meta.env.DEV) (window as unknown as { __nobet?: Nobet }).__nobet = n;   // yalnız geliştirmede: tarayıcı denemeleri için
  const el = document.createElement("div"); el.className = "siege nobet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Nöbet"));
  el.innerHTML = _t`<div class="nb-top"><button class="btn small" data-c="pause">Ⅱ</button><div class="nb-waves" id="nbWaves"></div><button class="btn small" data-c="call" id="nbCall" title="Sıradaki dalgayı hemen çağır" hidden>⏭</button><button class="btn small" data-c="speed">1x</button></div>
    <div class="siege-stage"><canvas></canvas><div class="nb-tip" id="nbTip"></div><div class="nb-supply" id="nbSupply"></div></div><div class="nb-spells" id="nbSpells"></div>
    <div class="nb-hp"><div class="gb"><div class="gf" id="nbHp" style="background:var(--red)"></div></div><span id="nbHpT"></span></div>
    <div class="nb-bar"><div class="nb-page" title="Defter sayfası"><div class="gf" id="nbPage"></div></div><span class="nb-ok" id="nbOk"></span><span class="nb-coins" id="nbCoins"></span></div>
    <div class="nb-build" id="nbBuild" hidden></div><div class="nb-ups" id="nbUps"></div><div class="nb-card" id="nbCard" hidden></div><div class="nb-card" id="nbPause" hidden></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas")!; const stage = el.querySelector<HTMLElement>(".siege-stage")!; const g = cv.getContext("2d")!; const etkiCiz = etkiHudBagla(stage);   // kahramanın durum etkileri sağ üstte (dört sahnede aynı)
  const ups = el.querySelector<HTMLElement>("#nbUps")!; const cardEl = el.querySelector<HTMLElement>("#nbCard")!; const pauseEl = el.querySelector<HTMLElement>("#nbPause")!;
  let scale = 4, ox = 0, oy = 0, speed = 1, paused = false, frozen = false;   // frozen: büyü çizilirken ve avuçtayken zaman durur
  const layout = () => {
    const r = stage.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + "px"; cv.style.height = r.height + "px";
    scale = Math.max(r.width / NFIELD.w, r.height / NFIELD.h); ox = (r.width - NFIELD.w * scale) / 2; oy = (r.height - NFIELD.h * scale) / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const X = (x: number) => ox + x * scale, Y = (y: number) => oy + y * scale;
  const cs = getComputedStyle(document.documentElement); const C = (v: string) => cs.getPropertyValue(v).trim();
  const pops: { x: number; y: number; t: number; text: string; color: string; big?: boolean; dur?: number }[] = [];
  const bolts: BoltFx[] = []; const impacts: Impact[] = []; const boyalar: Boya[] = []; const ucuslar: Ucus[] = []; const cekisler: Cekis[] = []; const vurus: { x: number; y: number; t: number }[] = []; let whiteFlash = 0;
  const embers: Ember[] = []; const streaks: { x1: number; y1: number; x2: number; y2: number; t: number }[] = [];
  const blasts: { x: number; y: number; r: number; t: number }[] = [];
  let shake = 0, flash = 0;

  const STATS: StatId[] = ["dmg", "rate", "hp", "regen", "range"];
  function renderUps() {
    ups.innerHTML = STATS.map(id => { const c = upgradeCost(n.lv[id]); const off = id === "range" && !n.bow;
      const tavan = id === "rate" && atisTavanda(n);   // atış hızı en yükseğe vardı: düğme açık görünüp boşa basılmasın
      return `<button class="nb-up ${tavan ? "full" : ""}" data-up="${id}" ${n.coins < c || off || tavan ? "disabled" : ""}><span class="nm">${STAT_NAMES[id]}</span><span class="val">${off ? _t("yay yok") : fmt(id, statValue(n, id))}</span><span class="cost">${tavan ? _t("en hızlı") : `${c} ◉`}</span></button>`; }).join("");
  }
  let upsTavan = false;
  function refreshUps() {
    if (atisTavanda(n) !== upsTavan) { upsTavan = atisTavanda(n); renderUps(); return; }   // kartla tavana varılınca düğme yazısı da değişsin
    for (const id of STATS) { const b = ups.querySelector<HTMLButtonElement>(`[data-up="${id}"]`); if (!b) continue; b.disabled = n.coins < upgradeCost(n.lv[id]) || (id === "range" && !n.bow) || (id === "rate" && upsTavan); }
  }
  ups.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-up]"); if (!b || b.disabled) return;
    if (buyUpgrade(n, b.dataset.up as StatId)) { sfx("coin"); buzz("light"); renderUps(); }
  });
  function showCards() {
    cardEl.hidden = false; sfx("perfect"); buzz("medium");
    const owned = Object.entries(n.cards).filter(([, v]) => v > 0);
    const gt = n.getiren;
    cardEl.innerHTML = _t`<p class="hand" style="margin:0;font-size:26px">${gt ? _t`${esc(gt.kim)} yetişti` : _t("Defterden bir sayfa")}</p><p class="tiny muted" style="margin:0">${gt ? _t`"Köyden yolladılar, yalnız değilsin." Getirdiklerinden birini seç; nöbet boyunca seninle.` : _t("Birini seç; nöbet boyunca seninle.")}</p>
      ${owned.length ? `<div class="nb-owned">${owned.map(([id, v]) => `<span class="nb-own" title="${esc(CARDS.find(c => c.id === id)?.name ?? id)}"><b>${esc((CARDS.find(c => c.id === id)?.name ?? id).slice(0, 10))}</b><i>${v}</i></span>`).join("")}</div>` : ""}
      ${n.offer.map(id => { const c = CARDS.find(x => x.id === id)!; const lv = n.cards[id] ?? 0;
        const stars = Array.from({ length: c.max }, (_, k) => `<i class="${k <= lv ? "on" : ""}">★</i>`).join("");
        const ne = gt?.ne[id];
        return `<button class="choice" data-card="${id}"><b>${esc(c.name)}${lv ? ` ${"I".repeat(lv + 1)}` : ""}</b>${ne ? `<span class="hand blue">${esc(gt!.kim)}: "${esc(ne)}."</span>` : ""}<span>${esc(c.desc)}</span><em class="nb-stars">${stars}</em></button>`; }).join("")}
      <button class="btn small" data-reroll ${n.rerolls > 0 ? "" : "disabled"}>Sayfayı çevir (${n.rerolls}/2)</button>`;
  }
  cardEl.addEventListener("click", e => {
    if ((e.target as HTMLElement).closest("[data-reroll]")) { if (rerollCards(s, n)) { sfx("page"); showCards(); } else sfx("bad"); return; }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-card]"); if (!b) return;
    const ne = n.getiren?.ne[b.dataset.card!]; const kim = n.getiren?.kim;
    if (pickCard(s, n, b.dataset.card!)) { cardEl.hidden = true; sfx("page"); if (ne && kim) pops.push({ text: `${kim}: ${ne.split(" getirdim")[0]}`, x: TOWER.x, y: TOWER.y - 10, t: performance.now(), color: C("--blue"), dur: 1800 }); if (n.phase === "card") showCards(); }
  });
  el.querySelector(".nb-top")!.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-c]"); if (!b) return;
    if (b.dataset.c === "call") { if (callWave(n)) { sfx("beat"); buzz("light"); } else sfx("bad"); return; }
    if (b.dataset.c === "speed") { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; b.textContent = `${speed}x`; sfx("tap"); }
    if (b.dataset.c === "pause") { paused = true; pauseEl.hidden = false;
      pauseEl.innerHTML = _t`<p class="hand" style="margin:0;font-size:26px">Mola</p><p class="tiny muted" style="margin:0">${n.wave}. dalga · ${n.stats.kills} düşman</p>
        <button class="btn primary" data-p="go">Devam et</button><button class="btn" data-p="quit">Nöbeti bırak</button>`; }
  });
  pauseEl.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-p]"); if (!b) return;
    pauseEl.hidden = true; paused = false; if (b.dataset.p === "quit") { n.phase = "over"; }
  });
  const sv = (d: string) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const SPELL_ICON: Record<SpellKind, string> = {
    simsek: sv('<path d="M13 2 5 14h6l-2 8 9-13h-6z" fill="currentColor" fill-opacity=".25"/>'),
    ates: sv('<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3 0 .5-2 0-3 0-5z" fill="currentColor" fill-opacity=".3"/>'),
    buz: sv('<path d="M12 2v20M4 7l16 10M20 7 4 17"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2" />'),
    su: sv('<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="currentColor" fill-opacity=".25"/><path d="M9 15a3 3 0 0 0 3 3"/>'),
    kaya: sv('<path d="M4 18 7 9l5-4 6 3 2 10z" fill="currentColor" fill-opacity=".25"/><path d="M7 9l4 4 7-5M11 13v5"/>'),
    ruzgar: sv('<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>'),
    perde: sv('<path d="M6 17a4 4 0 0 1 0-8 5 5 0 0 1 9-2 4 4 0 0 1 3 7 3 3 0 0 1-3 3z" fill="currentColor" fill-opacity=".25"/>'),
    camur: sv('<path d="M3 17c3-3 5-3 8 0s5 3 8 0M5 12c3-3 5-3 7 0s4 3 7 0" /><circle cx="8" cy="7" r="1.5"/><circle cx="14" cy="5" r="1"/>'),
    sarmasik: sv('<path d="M12 22c0-6-1-9-5-12M12 22c0-5 2-8 6-10"/><path d="M7 10c-3 0-4-2-4-4 3 0 4 2 4 4zM18 12c3-1 3-3 3-5-3 0-4 2-3 5zM12 15c-2-2-2-4 0-6 2 2 2 4 0 6z" fill="currentColor" fill-opacity=".3"/>'),
    karga: sv('<path d="M2 9c3-1 5 0 6 2 1-3 3-4 6-4M10 16c2-1 4 0 5 2 1-2 3-3 5-3"/><path d="M14 7c2-1 4-1 6 0"/>'),
    kilic: sv('<path d="M5 21 9 9l2 12M11 21l3-14 3 14M17 21l2-9 2 9"/><path d="M2 21h20"/>'),
  };
  const spellBar = el.querySelector<HTMLElement>("#nbSpells")!; let barKey = "";
  // zamanlama oyunları açıksa büyü burada da çizilir; düğmeler yalnız dolma süresini gösterir
  const drawMode = settings().timing && s.knownElements.length > 0;
  function renderSpells() {
    const ids = Object.keys(n.spells); const k = ids.join() + (drawMode ? "|ciz" : "") + `|${n.ag?.baglar.length ?? 0}${bagSec ?? ""}`; if (k === barKey) return; barKey = k;
    spellBar.innerHTML = (drawMode ? _t`<button class="nb-skill draw" data-draw="1"><span class="ic">✎</span><small>Büyü çiz</small></button>` : "") + `<button class="nb-skill cancel" data-cancel="1" hidden><span class="ic">✕</span><small>${n.ag?.baglar.length || bagSec ? _t("Bağı çöz") : _t("Vazgeç")}</small></button>` + ids.map(id => `<button class="nb-skill ${armed === id ? "armed" : ""}" data-spell="${id}" aria-label="${esc(n.spells[id].name)}"><span class="cdf"></span><span class="ic">${SPELL_ICON[n.spells[id].kind]}</span><small>${esc(n.spells[id].name)}</small></button>`).join("") + kilitliBuyular(cfg, s).map(k => `<button class="nb-skill gri" disabled title="${esc(k.reason)}"><span class="ic">${SPELL_ICON[(SPELL_KIND[k.id] ?? scavSpellInfo(cfg, k.id))?.kind as SpellKind] ?? "✦"}</span><small>${esc(k.name)}</small></button>`).join("");
    const cb = spellBar.querySelector<HTMLElement>(".cancel"); if (cb) cb.hidden = !armed;
  }
  spellBar.addEventListener("click", e => {
    if ((e.target as HTMLElement).closest("[data-cancel]")) { if (n.ag?.baglar.length || bagSec) { if (n.ag) n.ag.baglar = []; bagSec = undefined; if (armed) tip.textContent = armIpucu(armed); renderSpells(); } else arm(null); sfx("tap"); return; }
    if ((e.target as HTMLElement).closest("[data-draw]")) { void drawSpell(); return; }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-spell]"); if (!b) return;
    if (drawMode) { tip.hidden = false; tip.textContent = _t("Büyüyü \"Büyü çiz\" ile aklından çiz."); return; }
    const id = b.dataset.spell as SpellId;
    // büyüyü seç: duvar yere çizilir, top kuleden ileri atılır, gerisi hedefe dokunulur; seçili iken zaman durur
    if (armed === id) { arm(null); sfx("tap"); }
    else if (spellReady(n, id)) { arm(id); sfx("tap"); buzz("light"); }
    else sfx("bad");
  });
  // çevre bağı: büyü avuçtayken iki şeye sırayla dokununca kurulur (engine/bag.ts bagDokun); bağ düğmesi yok, dört sahnede aynı
  let bagSec: string | undefined;   // bağ için önce dokunulan şey
  let armed: SpellId | null = null; let aim: { x: number; y: number } | null = null; let aimStart: { x: number; y: number } | null = null; let aimPts: [number, number][] = [];
  const aimHint = (id: SpellId) => { const k = nobetAim(n, id); return k === "wall" ? _t("Duvarı yere çiz: parmağını sürükle, bırak.") : k === "throw" ? _t("Kuleden gitmesini istediğin yere doğru sürükle, bırak.") : k === "dir" ? _t("Kılıçların yükseleceği yöne dokun.") : _t("Hedefe dokun."); };
  /** Büyü avuçtayken zaman durur: uygulayana ya da vazgeçene kadar düşmanlar kıpırdamaz. */
  function arm(id: SpellId | null) {
    if (!id && n.ag) n.ag.baglar = [];   // vazgeçince kurulan bağlar da çözülür: bağ tek atışlık
    armed = id; aim = null; aimStart = null; bagSec = undefined; frozen = !!id;
    tip.hidden = !id; if (id) tip.textContent = armIpucu(id);
    for (const x of spellBar.querySelectorAll<HTMLElement>("[data-spell]")) x.classList.toggle("armed", x.dataset.spell === id);
    const cb = spellBar.querySelector<HTMLElement>(".cancel"); if (cb) cb.hidden = !id;
  }
  /** Büyü çiz: zaman durur; dizi bir büyü ederse ve dolmuşsa hedefe dokunana kadar durmaya devam eder. */
  async function drawSpell() {
    if (n.phase !== "play" || n.prep || frozen) return;
    frozen = true; arm(null); frozen = true;
    const allowed = cizimIsaretleri(cfg, s);
    const res = await castDrawPrompt(el.querySelector<HTMLElement>(".siege-stage")!, { allowed, ease: skillEase(s, "odak"), limitMs: 9000, kadim: { hemen: r => kadimHemen(cfg, s, r), dugme: kadimDiziler(cfg, s).length > 0 } });
    if (!res) { frozen = false; return; }
    const r = cizimdenBuyu(cfg, s, res.runes);
    if (!r.ok) { frozen = false; say(_t`Söndü. ${r.reason}`); sfx("bad"); return; }
    const id = r.spellId;
    const dk = cizimDeneyi(s, id);
    if (dk.tutmadi) { frozen = false; persist(); say(dk.tutmadi); sfx("bad"); return; }
    if (dk.yeni) { sfx("perfect"); buzz("heavy"); persist(); say(_t`Yeni büyü: ${cfg.spell.get(id)?.name ?? ""}!`); }
    if (!addNobetSpell(cfg, s, n, id)) { frozen = false; say(_t`${cfg.spell.get(id)?.name ?? _t("Bu büyü")} nöbette olmaz ya da ustalığın yetmiyor.`); sfx("bad"); return; }
    renderSpells();
    if (!spellReady(n, id)) { frozen = false; say(_t`${n.spells[id].name} henüz dolmadı.`); sfx("bad"); return; }
    arm(id); sfx("spark");
  }
  function afterCast(id: SpellId, ok: boolean) {
    const kd = n.spells[id].kind; const wasWall = nobetAim(n, id) === "wall";
    if (!ok) { sfx("bad"); return false; }
    arm(null);
    buzz(wasWall ? "medium" : "heavy"); shake = wasWall ? 2 : kd === "sarmasik" || kd === "camur" ? 4 : 10;
    return true;
  }
  function castAt(x: number, y: number) { const id = armed!; afterCast(id, useSpell(n, id, x, y)); }
  const say = (t: string) => { tip.hidden = false; tip.textContent = t; setTimeout(() => { if (armed) tip.textContent = armIpucu(armed); else tip.hidden = true; }, 1800); };
  /** Kısa ipucu: nasıl atılır; çevre açıksa bağın yönü ve bağlıysa ×2. */
  const armIpucu = (id: SpellId) => { if (bagSec) return _t("Isı nereye aksın? Gideceği şeye dokun."); const kind = n.spells[id].kind; const cev = !!n.ag?.baglar.length && cevredenMi(n.ag, kind);
    return cev ? _t`${n.spells[id].name} ×2: ${aimHint(id)}` : cevreAcik(s) ? `${aimHint(id)} ${isiYonu(kind) === "disari" ? _t("Bağ: kuleye, sonra ağaca dokun.") : _t("Bağ: ağaca, sonra kuleye dokun.")}` : aimHint(id); };
  // köpeğin bekleyeceği yer: araziye dokun
  const tip = el.querySelector<HTMLElement>("#nbTip")!;
  tip.hidden = true;
  if (n.pet && !n.prep) { tip.hidden = false; tip.textContent = _t`${s.pet!.name}'ın kollayacağı yere dokun`; setTimeout(() => { if (!armed) tip.hidden = true; }, 6000); }
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale }; };
  // kurulum paneli: elindeki barikat ve tuzaklar
  const buildEl = el.querySelector<HTMLElement>("#nbBuild")!; let buildSel: string | null = null; let buildKey = "";
  const hasStructs = () => { const l = structLeft(s, n); return l.barikat + n.bars.length > 0 || l.traps.some(t => t.n + n.traps.filter(x => x.type === t.id).length > 0); };
  function renderBuild() {
    const l = structLeft(s, n); const can = canPlaceNow(n);
    const key = JSON.stringify([l, buildSel, n.prep, can, n.insa, n.bars.length, n.traps.length]); if (key === buildKey) return; buildKey = key;
    if (!hasStructs()) { buildEl.hidden = true; return; }
    buildEl.hidden = false;
    const tot = (id: string) => l.traps.find(t => t.id === id)!.n + n.traps.filter(x => x.type === id).length;
    buildEl.innerHTML = _t`<div class="nb-brow"><b>Kur</b>
      ${owned(s, "kazik_barikat") > 0 ? _t`<button class="chip ${buildSel === "bar" ? "on" : ""}" data-build="bar">Barikat ${l.barikat}/${owned(s, "kazik_barikat")}</button>` : ""}
      ${l.traps.map(t => `<button class="chip ${buildSel === t.id ? "on" : ""}" data-build="${t.id}">${esc(structure(t.id)?.name ?? t.id)} ${t.n}/${tot(t.id)}</button>`).join("")}
      ${n.prep ? _t`<button class="btn small primary" data-bstart>Dalgaları başlat</button>` : n.insa ? _t`<button class="btn small primary" data-bdone>Devam</button>` : ""}</div>
      <div class="tiny muted">${n.prep ? _t("Bir yapı seç, araziye dokun. Dokunduğun yapıyı geri alırsın. Hazırsan başlat.") : n.insa ? _t("Oyun durdu: kur ya da geri al, bitince Devam.") : _t("Bir yapı seç: oyun durur, kurarsın.")}</div>`;
  }
  buildEl.addEventListener("click", e => {
    if ((e.target as HTMLElement).closest("[data-bstart]")) { startWaves(n); buildSel = null; tip.hidden = true; sfx("beat"); renderBuild(); return; }
    if ((e.target as HTMLElement).closest("[data-bdone]")) { buildSel = null; n.insa = false; tip.hidden = true; barDrag = null; sfx("tap"); renderBuild(); return; }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-build]"); if (!b) return;
    buildSel = buildSel === b.dataset.build ? null : b.dataset.build!; sfx("tap");
    n.insa = !!buildSel && !n.prep;   // yapı seçilince zaman durur: barikat sakin sakin çizilir
    tip.hidden = !buildSel; if (buildSel) tip.textContent = buildSel === "bar" ? _t("Barikatı sürükleyerek çiz; dokunursan kalkar.") : _t("Kurmak istediğin yere dokun"); renderBuild();
  });
  if (n.prep) { tip.hidden = false; tip.textContent = _t("Hazırlık: yapılarını kur, sonra dalgaları başlat"); }
  cv.addEventListener("pointerdown", e => {
    if (n.phase !== "play") return;
    const p = at(e);
    if (armed) { aim = p; aimStart = p; aimPts = [[p.x, p.y]]; cv.setPointerCapture(e.pointerId);
      return; }   // parmağı kaldırınca uygulanır; sürükleyerek nişan düzeltilir
    if (buildSel) {
      if (!canPlaceNow(n)) { sfx("bad"); return; }
      if (buildSel === "bar") { barDrag = { x: p.x, y: p.y, cx: p.x, cy: p.y }; cv.setPointerCapture(e.pointerId); return; }   // barikat sürükleyerek çizilir; kısa dokunuş kurulu olanı kaldırır
      if (pickUp(n, p.x, p.y)) { sfx("tap"); renderBuild(); return; }
      const ok = placeTrap(s, n, buildSel, p.x, p.y); sfx(ok ? "thunk" : "bad"); if (ok) buzz("light"); renderBuild(); return;
    }
    if (n.pet && placePet(n, p.x, p.y)) { sfx("tap"); petMark = performance.now(); }
  });
  const bagDugumu = (p: { x: number; y: number }) => nobetDugumler(n).map(q => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) })).filter(o => o.d < 9).sort((a, b) => a.d - b.d)[0]?.q;
  cv.addEventListener("pointermove", e => { if (barDrag) { const q = at(e); barDrag.cx = q.x; barDrag.cy = q.y; return; } if (armed && aim) { aim = at(e); const l = aimPts[aimPts.length - 1]; if (l && Math.hypot(aim.x - l[0], aim.y - l[1]) > 1.5 && aimPts.length < 200) aimPts.push([aim.x, aim.y]); } });
  cv.addEventListener("pointerup", e => {
    if (armed && aim && aimStart && cevreAcik(s)) {   // kısa dokunuş: bağ için iki şeye sırayla dokun (engine/bag.ts bagDokun)
      const p = at(e);
      if (Math.hypot(p.x - aimStart.x, p.y - aimStart.y) < 3) {
        const r = bagDokun(bagSec, bagDugumu(p), n.spells[armed].kind); bagSec = undefined;
        if (r.k !== "yok") { aim = null; aimStart = null;
          if (r.k === "sec") { bagSec = r.id; sfx("tap"); tip.hidden = false; tip.textContent = armIpucu(armed); }
          else if (r.k === "kur") { const k = nobetBagKur(s, n, r.a, r.b); if (k.ok) { sfx("perfect"); buzz("light"); say(armIpucu(armed)); } else { sfx("bad"); say(k.neden); } }
          else { sfx("tap"); tip.textContent = armIpucu(armed); }
          renderSpells(); return; }
      }
    }
    if (barDrag) { const d = barDrag; barDrag = null; const L = Math.hypot(d.cx - d.x, d.cy - d.y);
      if (L < BAR_MIN && pickUp(n, d.x, d.y)) { sfx("tap"); renderBuild(); return; }
      const r = placeBarLine(s, n, d.x, d.y, d.cx, d.cy); if (r.ok) { sfx("thunk"); buzz("light"); } else { say(r.reason ?? _t("Olmadı")); sfx("bad"); } renderBuild(); return; }
    if (!armed || !aim) return;
    const p = at(e); const id = armed; const k = nobetAim(n, id);
    if (k === "wall") {
      const a = aimStart ?? p; const r = useWall(n, id, a.x, a.y, p.x, p.y, aimPts);
      if (r.ok) afterCast(id, true); else { say(r.reason ?? _t("Olmadı")); sfx("bad"); aim = null; aimStart = null; }
      return;
    }
    if (k === "throw" && Math.hypot(p.x - TOWER.x, p.y - TOWER.y) < 5) { say(_t("Kuleden ileri doğru sürükle.")); sfx("bad"); aim = null; return; }
    castAt(p.x, p.y);
  });
  cv.addEventListener("pointercancel", () => { aim = null; aimStart = null; barDrag = null; });
  let barDrag: { x: number; y: number; cx: number; cy: number } | null = null;
  let petMark = 0;

  /* ---------- çizim ---------- */
  const ground = site.ground === "kar" ? ["#EEF1F3", "#C9D3DC"] : site.ground === "tas" ? ["#D8D0BE", "#A9A08C"] : ["#D9D6A6", "#A8A86E"];
  function figure(key: string, x: number, y: number, h: number, faceRight: boolean, filter = "none") {
    const im = img(key); if (!im) return false;
    const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.translate(X(x), Y(y)); if (faceRight) g.scale(-1, 1); g.filter = filter;
    g.drawImage(im, -w * scale / 2, -h * scale * 0.85, w * scale, h * scale); g.restore(); return true;
  }
  /** Kule resmi tabanından yer noktasına (TOWER) oturur; kahraman resmin üst katında durur (content/kule-cizim.ts). */
  const oturus = KULE_OTURUS[site.place] ?? KULE_VARSAYILAN;
  const kuleResim = () => artUrl("kule_" + site.place) ? img("kule_" + site.place) : null;
  /** Kahramanın ayağının yerden yüksekliği (oyun birimi). */
  const guverte = () => { const ta = kuleResim(); if (!ta) return 1.5; const h = TOWER.r * 3.2 * ta.naturalHeight / ta.naturalWidth; return (oturus.taban - oturus.ust) * h; };
  /** Okun ve büyünün çıktığı el: motor bunu TOWER.y - 6 sayar, çizimde kahramanın eli. */
  const elY = () => TOWER.y - guverte() - EL_YUKSEK;
  /** Kazık halkası kartı: kulenin dibinde, barikatla aynı kazıklar; arka yarı kuleden önce, ön yarı sonra çizilir. */
  function halka(arka: boolean) {
    if (!n.cards.kazik) return; const N = 10, R = TOWER.r + 1.6;
    for (let i = 0; i < N; i++) { const a1 = (i / N) * Math.PI * 2, a2 = ((i + 1) / N) * Math.PI * 2, am = (a1 + a2) / 2; if ((Math.sin(am) < 0) !== arka) continue;
      kazikCiz(g, X(TOWER.x + Math.cos(a1) * R), Y(TOWER.y + Math.sin(a1) * R), X(TOWER.x + Math.cos(a2) * R), Y(TOWER.y + Math.sin(a2) * R), Math.cos(am), Math.sin(am), scale * (1 + n.cards.kazik * 0.15), 1, 31 + i); }
  }
  function tower() {
    const x = X(TOWER.x), y = Y(TOWER.y), r = TOWER.r * scale;
    const ta = artUrl("kule_" + site.place) ? img("kule_" + site.place) : null;   // çizilmiş kule varsa o, yoksa eskiz
    if (ta) { const w = r * 3.2, h = w * ta.naturalHeight / ta.naturalWidth; g.drawImage(ta, x - w / 2, y - h * oturus.taban, w, h); return; }
    g.fillStyle = "rgba(42,39,34,.18)"; g.beginPath(); g.ellipse(x, y + r * 0.55, r * 1.25, r * 0.55, 0, 0, 7); g.fill();
    g.fillStyle = "#8A6A45"; g.strokeStyle = C("--ink"); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x - r, y - r * 0.2); g.lineTo(x - r * 0.85, y + r * 0.55); g.lineTo(x + r * 0.85, y + r * 0.55); g.lineTo(x + r, y - r * 0.2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - r * 0.9, y + r * 0.5); g.lineTo(x + r * 0.2, y - r * 0.15); g.moveTo(x + r * 0.9, y + r * 0.5); g.lineTo(x - r * 0.2, y - r * 0.15); g.stroke();
    g.fillStyle = "#A9835A"; g.beginPath(); g.ellipse(x, y - r * 0.2, r, r * 0.42, 0, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.95, y - r * 0.2 + Math.sin(a) * r * 0.4); g.lineTo(x - Math.cos(a) * r * 0.95, y - r * 0.2 - Math.sin(a) * r * 0.4); g.globalAlpha = 0.25; g.stroke(); g.globalAlpha = 1; }
  }
  function draw(now: number) {
    const r = stage.getBoundingClientRect(); g.save();
    if (shake > 0) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    g.fillStyle = ground[0]; g.fillRect(-20, -20, r.width + 40, r.height + 40);
    g.strokeStyle = ground[1]; g.lineWidth = 1; g.globalAlpha = 0.6;
    for (let i = 0; i < 140; i++) { const x = (i * 37.7) % NFIELD.w, y = (i * 61.3) % NFIELD.h; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + 1), Y(y - 1.8)); g.stroke(); }
    g.globalAlpha = 1;
    // kenarlarda ağaçlar
    g.fillStyle = site.ground === "kar" ? "#8FA3A8" : "#5E7A45"; g.strokeStyle = C("--ink"); g.lineWidth = 1;
    for (let i = 0; i < 26; i++) { const side = i % 2, t = (i * 0.137) % 1; const x = side ? NFIELD.w - 3 - (i % 3) * 3 : 3 + (i % 3) * 3; const y = t * NFIELD.h;
      g.beginPath(); g.moveTo(X(x), Y(y) - 4 * scale); g.lineTo(X(x) - 2.6 * scale, Y(y) + 1.5 * scale); g.lineTo(X(x) + 2.6 * scale, Y(y) + 1.5 * scale); g.closePath(); g.fill(); g.stroke(); }
    // çevre: ağaç, ot, yalak, kaya (engine/bag.ts arenaCevre); ısı bağları; bağ kurarken halkalar
    for (const d of n.cevre ?? []) cevreNesnesi(g, d.cins, X(d.x), Y(d.y), scale, !!n.donmus?.includes(d.id), !!n.ag && kalan(n.ag, d) <= 0, !!n.kurumus?.includes(d.id));
    { nobetBagDenetle(n); const dg = nobetDugumler(n); const bul = (id: string) => dg.find(q => q.id === id);
      for (const b of n.ag?.baglar ?? []) { const a = bul(b.a), c = bul(b.b); if (a && c) bagCizgisi(g, X(a.x), Y(a.y) - scale * 2, X(c.x), Y(c.y) - scale * 2, now, Math.max(0.8, scale / 4)); }
      if (armed && cevreAcik(s)) for (const d of dg) if (d.cins !== "ben" && (d.cins !== "dusman" || bagSiniri(s) >= 3)) dugumHalkasi(g, X(d.x), Y(d.y), scale * 6, CINS[d.cins].tur, now, d.id === bagSec);
      const bs = bagSec ? bul(bagSec) : undefined; if (bs) dugumHalkasi(g, X(bs.x), Y(bs.y), scale * 6, CINS[bs.cins].tur, now, true); }
    // menzil
    const rr = n.bow ? n.range : TOWER.r + 3;
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2; g.beginPath(); g.arc(X(TOWER.x), Y(TOWER.y), rr * scale, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = "rgba(255,255,255,.08)"; g.beginPath(); g.arc(X(TOWER.x), Y(TOWER.y), rr * scale, 0, 7); g.fill();
    // kurulu tuzaklar ve barikatlar
    for (const tr of n.traps) { const x = X(tr.x), y = Y(tr.y), r = 3.2 * scale; const art = artUrl("yapi_" + tr.type) ? "yapi_" + tr.type : "";
      g.globalAlpha = tr.armed ? 1 : 0.45; g.strokeStyle = C("--ink"); g.lineWidth = 1.5;
      if (tr.type === "ates_tuzagi") { g.fillStyle = "#C4552B"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - r * .5, y + r * .4); g.lineTo(x, y - r * .8); g.lineTo(x + r * .5, y + r * .4); g.stroke(); }
      else if (tr.type === "kazik_cukuru") { g.fillStyle = "#3A2E22"; g.beginPath(); g.ellipse(x, y, r * 1.2, r * .7, 0, 0, 7); g.fill(); g.stroke(); for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * r * .6, y + r * .3); g.lineTo(x + k * r * .6, y - r * .6); g.stroke(); } }
      else { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, r * .55, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); g.stroke(); } }
      if (art) { /* çizim varsa üstüne basılır */ const im = img(art); if (im) { const w = r * 4, h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, x - w / 2, y - h / 2, w, h); } }
      g.globalAlpha = 1; }
    // barikatlar: çizilen çizgi boyunca kazıklar, düşmana (kuleden dışa) eğik; çizim barikat savaşıyla ortak (ui/kazik-ciz.ts)
    for (const b of [...n.bars].sort((p, q) => p.y - q.y)) { const dx = Math.cos(b.a) * b.len / 2, dy = Math.sin(b.a) * b.len / 2; const od = Math.hypot(b.x - TOWER.x, b.y - TOWER.y) || 1;
      kazikCiz(g, X(b.x - dx), Y(b.y - dy), X(b.x + dx), Y(b.y + dy), (b.x - TOWER.x) / od, (b.y - TOWER.y) / od, scale * 1.6, b.hp / b.max, b.id); }
    if (barDrag) { const L = Math.hypot(barDrag.cx - barDrag.x, barDrag.cy - barDrag.y); const k = L > BAR_MAX ? BAR_MAX / L : 1; const ex = barDrag.x + (barDrag.cx - barDrag.x) * k, ey = barDrag.y + (barDrag.cy - barDrag.y) * k;
      g.save(); g.globalAlpha = 0.55; const mx = (barDrag.x + ex) / 2, my = (barDrag.y + ey) / 2, od = Math.hypot(mx - TOWER.x, my - TOWER.y) || 1;
      if (L >= BAR_MIN) kazikCiz(g, X(barDrag.x), Y(barDrag.y), X(ex), Y(ey), (mx - TOWER.x) / od, (my - TOWER.y) / od, scale * 1.6, 1, 7);
      g.restore(); g.setLineDash([5, 5]); g.strokeStyle = C("--ink"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(barDrag.x), Y(barDrag.y)); g.lineTo(X(ex), Y(ey)); g.stroke(); g.setLineDash([]); }
    if (n.cards.buz) { g.fillStyle = `rgba(159,211,232,${0.08 + n.cards.buz * 0.04})`; g.beginPath(); g.arc(X(TOWER.x), Y(TOWER.y), 22 * scale, 0, 7); g.fill(); }
    // kulenin dibi: kurtların dayandığı yer (motorda TOWER.r); kazık halkası kartı varsa orada kazıklar durur
    g.save(); g.strokeStyle = "rgba(70,50,30,.35)"; g.lineWidth = 1.5; g.setLineDash([2, 5]); g.beginPath(); g.ellipse(X(TOWER.x), Y(TOWER.y), (TOWER.r + 1) * scale, (TOWER.r + 1) * scale, 0, 0, 7); g.stroke(); g.restore();
    halka(true);
    // düşmanlar: kulenin arkasındakiler kuleden önce çizilir (kule önlerini örter), öndekiler sonra
    const dusmanCiz = (f: typeof n.foes[number]) => {
      const d = ENEMIES[f.def]; const right = TOWER.x > f.x; const h = (f.human ? 11 : 7) * (f.boss ? 1.45 : 1);
      const atk = Math.hypot(TOWER.x - f.x, TOWER.y - f.y) < TOWER.r + f.r + 0.5 && f.cd < 0.35;
      const key = f.human ? (artUrl("dusman_" + f.def) ? "dusman_" + f.def : atk ? "poz_kahraman_vurus" : "poz_kahraman_durus") : (f.def !== "kurt" && artUrl("dusman_" + f.def)) ? "dusman_" + f.def : atk ? "poz_kurt_atilma" : "dusman_kurt";
      const filt = artUrl("dusman_" + f.def) && f.human ? "none" : d.tint ?? "none";
      const moving = Math.hypot(TOWER.x - f.x, TOWER.y - f.y) > TOWER.r + f.r + 0.5 && f.root <= 0 && f.stun <= 0;
      const sheetKey = f.human ? "anim_kahraman_yuru" : "anim_kurt_yuru"; const wq = moving && !(f.human && artUrl("dusman_" + f.def)) ? quad(sheetKey, walkFrame(now, f.id)) : null; const gt = gait(now, f.id, moving && !wq);
      if (wq) drawQuad(g, wq, X(f.x), Y(f.y), h * scale, right, filt);
      else if (!figure(key, f.x, f.y + gt.dy * h * 0.25, h, right, filt)) { g.fillStyle = "#5E5850"; g.beginPath(); g.arc(X(f.x), Y(f.y), f.r * scale, 0, 7); g.fill(); }
      if (f.burn > 0) { g.fillStyle = `rgba(240,140,40,${0.45 + Math.sin(now / 60) * 0.25})`; g.beginPath(); g.ellipse(X(f.x), Y(f.y) - h * scale * 0.45, scale * 1.2, scale * 2.2, 0, 0, 7); g.fill(); }
      if (f.root > 0) { g.strokeStyle = "#3F6B2A"; g.lineWidth = 2; for (let v = 0; v < 4; v++) { const a = v * 1.6 + f.id; g.beginPath(); g.moveTo(X(f.x + Math.cos(a) * 3), Y(f.y + 1)); g.quadraticCurveTo(X(f.x + Math.cos(a + 1) * 2), Y(f.y - h * 0.3), X(f.x + Math.cos(a) * 0.8), Y(f.y - h * 0.55)); g.stroke(); } g.fillStyle = "#5E8A3A"; g.beginPath(); g.ellipse(X(f.x), Y(f.y) + 2, scale * 3.2, scale * 1.2, 0, 0, 7); g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; }
      if (f.peck > 0) { g.strokeStyle = "#1E1C1A"; g.lineWidth = 2; for (let v = 0; v < 3; v++) { const a = now / 180 + v * 2.1 + f.id; const cx = X(f.x + Math.cos(a) * 4), cy = Y(f.y - h * 0.6 + Math.sin(a) * 2); g.beginPath(); g.moveTo(cx - 5, cy - 3); g.lineTo(cx, cy); g.lineTo(cx + 5, cy - 3); g.stroke(); } }
      if (f.stun > 0) { g.fillStyle = C("--blue"); g.font = `${scale * 3}px serif`; g.textAlign = "center"; g.fillText("✦", X(f.x), Y(f.y) - h * scale * 1.05); }
      if (f.slow > 0) { g.fillStyle = "rgba(159,211,232,.6)"; g.beginPath(); g.arc(X(f.x), Y(f.y), scale * 2, 0, 7); g.fill(); }
      if (f.hp < f.max || f.boss) { const w = f.boss ? 40 : 20; g.fillStyle = "rgba(234,224,200,.9)"; g.fillRect(X(f.x) - w / 2, Y(f.y) - h * scale * 0.95, w, 4); g.fillStyle = C("--red"); g.fillRect(X(f.x) - w / 2, Y(f.y) - h * scale * 0.95, w * Math.max(0, f.hp / f.max), 4); }
        };
    const sirali = [...n.foes].sort((a, b) => a.y - b.y); const arka = sirali.filter(f => f.y < TOWER.y), on = sirali.filter(f => f.y >= TOWER.y);
    for (const f of arka) dusmanCiz(f);
    // nişan: duvar çizgisi / kuleden ileri ok ve düşeceği yer / kılıçların hattı / dokunulan nokta
    if (armed && aim) {
      const sp = n.spells[armed]; const k = nobetAim(n, armed); const fire = sp.kind === "ates";
      g.save(); g.lineCap = "round";
      if (k === "wall") {
        const a = aimStart ?? aim; const L = Math.hypot(aim.x - a.x, aim.y - a.y); const m = Math.min(1, (sp.len ?? wallLen(armed)) / (L || 1));
        g.setLineDash([6, 4]); g.strokeStyle = fire ? "rgba(230,110,40,.9)" : "rgba(120,180,220,.95)"; g.lineWidth = scale * 1.6;
        g.beginPath();
        if ((sp.yet?.includes("serbest") || sp.yet?.includes("halka")) && aimPts.length > 1) aimPts.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])));
        else { g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(a.x + (aim.x - a.x) * m), Y(a.y + (aim.y - a.y) * m)); }
        g.stroke();
      } else if (k === "throw") {
        const l = throwLanding(aim.x, aim.y); const x0 = X(TOWER.x), y0 = Y(elY()), x1 = X(l.x), y1 = Y(l.y);
        g.strokeStyle = C("--red"); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        const ang = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(ang - 0.4) * 12, y1 - Math.sin(ang - 0.4) * 12); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(ang + 0.4) * 12, y1 - Math.sin(ang + 0.4) * 12); g.stroke();
        g.setLineDash([4, 4]); g.globalAlpha = 0.75; g.beginPath(); g.arc(x1, y1, sp.r * scale, 0, 7); g.stroke(); g.fillStyle = "rgba(158,52,35,.08)"; g.fill();
      } else if (k === "dir") {
        const a = Math.atan2(aim.y - TOWER.y, aim.x - TOWER.x); g.setLineDash([5, 5]); g.strokeStyle = C("--red"); g.lineWidth = 6 * scale / 4;
        g.beginPath(); g.moveTo(X(TOWER.x + Math.cos(a) * 8), Y(TOWER.y + Math.sin(a) * 8)); g.lineTo(X(TOWER.x + Math.cos(a) * 48), Y(TOWER.y + Math.sin(a) * 48)); g.stroke();
      } else {
        g.setLineDash([5, 5]); g.strokeStyle = C("--red"); g.lineWidth = 2; g.beginPath(); g.arc(X(aim.x), Y(aim.y), sp.r * scale, 0, 7); g.stroke(); g.fillStyle = "rgba(158,52,35,.08)"; g.fill();
      }
      g.restore();
    }
    // yere çizilmiş şeritler: ateş duvarı alev alev yanar; buz ve taş duvarı kendi renginde
    for (const [i, h] of (n.halkalar ?? []).entries()) drawAtesHalkasi(g, embers, X(h.x), Y(h.y), halkaR(h) * scale, 1, now, i * 31);   // genişleyen ateş halkası
    for (const l of n.lines) {
      const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1); const nSeg = Math.max(2, Math.round(len / 3.2)); const fade = Math.min(1, l.t / 1.2);
      for (let i = 0; i <= nSeg; i++) { const x = l.x1 + (l.x2 - l.x1) * i / nSeg, y = l.y1 + (l.y2 - l.y1) * i / nSeg;
        if (l.kind === "ates") drawFlames(g, embers, X(x), Y(y), scale * 3.3, l.id * 13 + i, now, fade);
        else { g.save(); g.globalAlpha = fade * 0.9; g.fillStyle = l.kind === "buz" ? "rgba(200,230,242,.95)" : "rgba(150,130,105,.9)"; g.strokeStyle = l.kind === "buz" ? "#4E7F8F" : "#6B5A40"; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(X(x) - scale * 1.4, Y(y)); g.lineTo(X(x) - scale * 0.4, Y(y) - scale * 3.2); g.lineTo(X(x) + scale * 0.9, Y(y) - scale * 2.2); g.lineTo(X(x) + scale * 1.4, Y(y)); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
    }
    // atılan büyünün izi
    for (let i = streaks.length - 1; i >= 0; i--) { const t = (now - streaks[i].t) / 260; if (t > 1) { streaks.splice(i, 1); continue; } const st = streaks[i];
      g.strokeStyle = `rgba(240,140,50,${1 - t})`; g.lineWidth = scale * 1.4 * (1 - t * 0.5); g.beginPath(); g.moveTo(X(st.x1), Y(st.y1)); g.lineTo(X(st.x1 + (st.x2 - st.x1) * Math.min(1, t * 2)), Y(st.y1 + (st.y2 - st.y1) * Math.min(1, t * 2))); g.stroke(); }
    drawEmbers(g, embers, now);
    // adamlar kulenin çevresinde
    for (const h of n.helpers) { const hx = TOWER.x + Math.cos(h.a) * 11, hy = TOWER.y + Math.sin(h.a) * 8 + 4; artUrl("dusman_h_" + h.role) ? figure("dusman_h_" + h.role, hx, hy, 9, Math.cos(h.a) < 0) : figure("poz_kahraman_durus", hx, hy, 9, Math.cos(h.a) < 0, ENEMIES["h_" + h.role]?.tint ?? "none"); }
    // köyden yardım getiren ulak kuleye koşuyor
    if (n.ulak) { const u = n.ulak; const bob = Math.sin(now / 90) * 0.6; const right = u.x < TOWER.x;
      if (!figure("poz_kahraman_durus", u.x, u.y + bob, 9, right, "sepia(.6) saturate(.8) brightness(1.05)")) { g.fillStyle = C("--ink"); g.beginPath(); g.arc(X(u.x), Y(u.y - 4), scale * 2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = C("--ink"); g.font = `700 16px Caveat, cursive`; g.textAlign = "center"; g.fillText(_t`${u.kim} geliyor`, X(u.x), Y(u.y) - scale * 11); }
    // köyden ok getiren koşuyor
    if (n.okcu) { const u = n.okcu; const bob = Math.sin(now / 80) * 0.6; const right = u.x < TOWER.x;
      if (!figure("poz_kahraman_durus", u.x, u.y + bob, 9, right, "sepia(.4) saturate(.9) brightness(1.1)")) { g.fillStyle = C("--ink"); g.beginPath(); g.arc(X(u.x), Y(u.y - 4), scale * 2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#8A5A10"; g.font = `700 15px Caveat, cursive`; g.textAlign = "center"; g.fillText(_t`${u.kim}: ${u.ok} ok`, X(u.x), Y(u.y) - scale * 11); }
    // kule ve sen
    tower();
    const tgt = n.foes.filter(f => Math.hypot(f.x - TOWER.x, f.y - TOWER.y) <= n.range).sort((a, b) => Math.hypot(a.x - TOWER.x, a.y - TOWER.y) - Math.hypot(b.x - TOWER.x, b.y - TOWER.y))[0]; const target = !!tgt; const faceR = tgt ? tgt.x > TOWER.x : false; const bq = quad("anim_kahraman_yay", bowFrame(Math.max(0, Math.min(1, 1 - n.fireCd * n.rate)), target));
    if (bq && n.bow && n.oklar > 0) drawQuad(g, bq, X(TOWER.x), Y(TOWER.y - guverte()), 13 * scale, faceR);
    else if (!figure(n.meleeFx > 0 || (n.bow && n.fireCd > 1 / n.rate - 0.12) ? "poz_kahraman_vurus" : "poz_kahraman_durus", TOWER.x, TOWER.y - guverte(), 13, false)) { g.fillStyle = C("--blue"); g.beginPath(); g.arc(X(TOWER.x), Y(TOWER.y - guverte() - 3), 2.5 * scale, 0, 7); g.fill(); }
    halka(false);
    for (const f of on) dusmanCiz(f);
    // kulenin arkasındaki düşman kuleye örtülür: üstüne silik izi çizilir ki nereden saldırdığı görünsün
    if (arka.length && kuleResim()) { g.save(); g.globalAlpha = 0.38; for (const f of arka) if (Math.abs(f.x - TOWER.x) < TOWER.r * 1.7) dusmanCiz(f); g.restore(); }
    for (let i = vurus.length - 1; i >= 0; i--) { const v = vurus[i]; const k = (now - v.t) / 450; if (k > 1) { vurus.splice(i, 1); continue; }
      g.save(); g.globalAlpha = 1 - k; g.strokeStyle = C("--red"); g.lineWidth = 2.5; g.lineCap = "round"; const cx = X(v.x), cy = Y(v.y) - scale * 2.5;
      for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(cx - scale * 1.6 + j * scale, cy - scale * 1.6); g.lineTo(cx + scale * 1.2 + j * scale, cy + scale * 1.4); g.stroke(); } g.restore(); }
    if (n.pet) {
      const pt = n.pet; const G = petGuard(n);
      g.setLineDash([3, 5]); g.strokeStyle = `rgba(46,76,122,${now - petMark < 1500 ? 0.7 : 0.3})`; g.lineWidth = 1.5; g.beginPath(); g.arc(X(pt.hx), Y(pt.hy), G * scale, 0, 7); g.stroke(); g.setLineDash([]);
      const moving = Math.hypot(pt.x - pt.hx, pt.y - pt.hy) > 1;
      const pid = s.pet?.id ?? "kopek"; const own = !!artUrl("dusman_" + pid); const pq = moving ? quad(`anim_${pid}_yuru`, walkFrame(now, 3, 8)) : null; const ptint = own ? "none" : ENEMIES[pid]?.tint ?? "none";
      if (pq) drawQuad(g, pq, X(pt.x), Y(pt.y), 6 * scale, pt.x < TOWER.x, ptint);
      else figure(moving && pt.cd > 0.6 && !own ? "poz_kurt_atilma" : own ? "dusman_" + pid : "dusman_kurt", pt.x, pt.y + gait(now, 3, moving).dy * 1.5, 6, pt.x < TOWER.x, ptint);
    }
    // oklar
    g.strokeStyle = "#4A3826"; g.lineWidth = 2;
    for (const sh of n.shots) { const top = Math.hypot(sh.tx - TOWER.x, sh.ty - (TOWER.y - 6)) || 1; const kal = Math.min(1, Math.hypot(sh.tx - sh.x, sh.ty - sh.y) / top); const ey = (elY() - (TOWER.y - 6)) * kal;   // ok elden çıkar
      const dx = sh.tx - sh.x, dy = sh.ty - sh.y - ey, L = Math.hypot(dx, dy) || 1; g.strokeStyle = sh.burn ? "#D9682A" : "#4A3826"; g.beginPath(); g.moveTo(X(sh.x), Y(sh.y + ey)); g.lineTo(X(sh.x - dx / L * 3.5), Y(sh.y + ey - dy / L * 3.5)); g.stroke(); }
    // şimşek ve patlamalar
    for (let i = bolts.length - 1; i >= 0; i--) if (!drawBolt(g, bolts[i], now, Math.max(0.8, scale / 4.5))) bolts.splice(i, 1);
    for (let i = impacts.length - 1; i >= 0; i--) if (!drawImpact(g, impacts[i], now)) impacts.splice(i, 1);
    boyaCiz(g, boyalar, now); ucusCiz(g, ucuslar, now); cekisCiz(g, cekisler, now, Math.max(1, scale / 4));
    for (let i = blasts.length - 1; i >= 0; i--) { const b = blasts[i]; const k = (now - b.t) / 500; if (k > 1) { blasts.splice(i, 1); continue; } if (k < 0) continue;
      g.fillStyle = `rgba(160,190,255,${0.5 * (1 - k)})`; g.beginPath(); g.arc(X(b.x), Y(b.y), b.r * scale * (0.6 + k * 0.5), 0, 7); g.fill();
      g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.moveTo(X(b.x), 0); g.lineTo(X(b.x + 2), Y(b.y) * 0.5); g.lineTo(X(b.x - 2), Y(b.y) * 0.7); g.lineTo(X(b.x), Y(b.y)); g.stroke(); }
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; const k = (now - p.t) / (p.dur ?? 800); if (k > 1) { pops.splice(i, 1); continue; } if (k < 0) continue; g.globalAlpha = 1 - k; g.fillStyle = p.color; g.font = `700 ${p.big ? 26 : 16}px Caveat, cursive`; g.textAlign = "center"; g.fillText(p.text, X(p.x), Y(p.y) - k * 22); g.globalAlpha = 1; }
    g.restore();
    if (flash > 0) { g.fillStyle = `rgba(158,52,35,${flash * 0.25})`; g.fillRect(0, 0, r.width, r.height); }
    if (whiteFlash > 0) { g.fillStyle = `rgba(210,225,255,${whiteFlash * 0.45})`; g.fillRect(0, 0, r.width, r.height); whiteFlash = Math.max(0, whiteFlash - 0.06); }
  }
  function hud() {
    (el.querySelector("#nbHp") as HTMLElement).style.width = `${(n.hp / n.maxHp) * 100}%`;
    etkiCiz(oyuncuEtkileri({ yuksek: n.yuksek, ok: n.bow ? n.oklar : undefined, dipte: dipteki(n).length }));
    el.querySelector("#nbHpT")!.textContent = `${Math.ceil(n.hp)}/${Math.round(n.maxHp)}`;
    const need = n.pageNeed;
    (el.querySelector("#nbPage") as HTMLElement).style.width = `${Math.min(100, (n.page / need) * 100)}%`;
    el.querySelector("#nbCoins")!.textContent = _t`◉ ${n.coins} kırıntı`;
    const okEl = el.querySelector<HTMLElement>("#nbOk")!; okEl.hidden = !n.bow; okEl.textContent = _t`➶ ${n.oklar} ok`; okEl.classList.toggle("bos", n.oklar <= 0);
    renderSpells(); renderBuild();
    for (const [id, sp] of Object.entries(n.spells)) { const b = spellBar.querySelector<HTMLElement>(`[data-spell="${id}"]`); if (!b) continue;
      (b.querySelector(".cdf") as HTMLElement).style.height = `${(sp!.cd / sp!.max) * 100}%`; b.classList.toggle("ready", sp!.cd <= 0); }
    (el.querySelector("#nbCall") as HTMLElement).hidden = !canCallWave(n) || n.breakT <= 0.05;
    renderSupply();
    const boss = n.foes.find(f => f.boss);
    if (boss) { const bn = ENEMIES[boss.def]?.name ?? _t("Lider"); el.querySelector("#nbWaves")!.innerHTML = `<div class="nb-boss"><b>${esc(bn)}</b><div class="gb"><div class="gf" style="width:${Math.max(0, boss.hp / boss.max * 100)}%;background:var(--red)"></div></div></div>`; return; }
    const w = Math.max(1, n.wave); const marks = [0, 1, 2, 3].map(i => w + i);
    el.querySelector("#nbWaves")!.innerHTML = marks.map((m, i) => `<span class="${i === 0 ? "now" : ""} ${isBossWave(m) ? "boss" : ""}">${isBossWave(m) ? "☠" : m}</span>`).join("<i></i>");
  }

  /* ---------- çantadaki yiyecek kuleye can ---------- */
  const supplyEl = el.querySelector<HTMLElement>("#nbSupply")!; let supplyKey = "";
  function renderSupply() {
    const ids = Object.keys(SUPPLIES).filter(id => (s.inventory[id] ?? 0) > 0); const key = ids.map(id => id + s.inventory[id]).join() + (n.hp < n.maxHp);
    if (key === supplyKey) return; supplyKey = key;
    supplyEl.innerHTML = ids.map(id => `<button class="nb-sup" data-sup="${id}" ${n.hp >= n.maxHp ? "disabled" : ""} aria-label="${esc(itemInfo(cfg, id).name)}">${itemPic(id, 30)}<i>${s.inventory[id]}</i></button>`).join("");
  }
  supplyEl.addEventListener("click", e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-sup]"); if (!b) return; if (useSupply(s, n, b.dataset.sup!)) { sfx("good"); buzz("light"); supplyKey = ""; } else sfx("bad"); });

  /* ---------- döngü ---------- */
  let last = performance.now(); let raf = 0; let ended = false; let tick = 0;
  const loop = (now: number) => {
    const real = Math.min(0.1, (now - last) / 1000); last = now;
    if (!paused && !frozen && n.phase === "play") { const steps = speed; for (let i = 0; i < steps; i++) stepNobet(s, n, real); }
    // atılan top kavis çizerek uçar; vuruş motorda top yere inince olur (engine/spellfx.ts ucusSn), görüntü de o an çıkar
    const batch = n.fx.splice(0);
    for (const f of batch) {
      if (f.k === "ucus") atisSesi(f.kind, f.dur);
      if (f.k === "ucus") ucusEkle(ucuslar, X(f.from[0]), Y(elY()), X(f.x), Y(f.y), buyuRenk(f.id, f.kind), f.kind === "ates", now, scale * 1.8, f.dur * 1000 / speed, f.guclu);
      if (f.k === "hit") { if (f.crit || pops.length < 18) pops.push({ x: f.x, y: f.y - 6, t: now, text: `${f.crit ? _t("Kritik ") : ""}${f.dmg}`, color: f.crit ? C("--red") : C("--ink") }); }
      if (f.k === "die") { pops.push({ x: f.x, y: f.y - 3, t: now, text: `+${f.coins} ◉`, color: "#B07A1E", big: f.boss }); if (speed === 1 || f.boss) sfx(f.boss ? "win" : "coin"); }
      if (f.k === "hurt") { pops.push({ x: TOWER.x, y: TOWER.y - guverte() - 8, t: now, text: `−${f.dmg}`, color: C("--red") }); if (f.x !== undefined && f.y !== undefined) vurus.push({ x: f.x, y: f.y, t: now }); shake = Math.max(shake, 4); flash = 0.7; if (speed === 1) sfx("hurt"); buzz("light"); }
      if (f.k === "zap") {
        const pts = f.pts.map(([x, y]) => [X(x), Y(y)] as [number, number]); const seed = (now | 0) % 9973;
        for (const c of chain(pts, seed)) { bolts.push({ b: c.bolt, t0: now, delay: c.delay, dur: 380 }); impacts.push(impact(pts[0][0], pts[0][1], 0, 1, now)); }
        pts.slice(1).forEach(([x, y], i) => impacts.push(Object.assign(impact(x, y, scale * 4, seed + i, now), { t0: now + i * 70 })));
        sfx("spark"); if (speed === 1) sfx("thunder");
      }
      if (f.k === "spell" && f.from && (f.kind === "simsek" || f.kind === "kilic")) streaks.push({ x1: f.from[0], y1: f.from[1], x2: f.x, y2: f.y, t: now });
      if (f.k === "spell") buyuSesi(f.kind, ekranYon(f.x, NFIELD.w));
      if (f.k === "spell" && f.wall) { pops.push({ x: f.x, y: f.y - 8, t: now, text: n.spells[f.id]?.name ?? "", color: C("--blue"), dur: 1000 }); }
      else if (f.k === "spell") {
        if (f.kind === "simsek") {
          const pts = f.pts?.length ? f.pts : [[f.x, f.y] as [number, number]]; const seed = (now | 0) % 9973;
          if (n.spells[f.id]?.bolt === "chain") {
            // zincir şimşek: kulenin tepesindeki kahramanın elinden hedeften hedefe
            const px: Pt[] = [[X(TOWER.x), Y(elY())], ...pts.map(([x, y]) => [X(x), Y(y) - scale * 2] as Pt)]; const fx = chainFx(px, seed, now, scale * 5); bolts.push(...fx.bolts); impacts.push(...fx.impacts); whiteFlash = 0.7;
          } else {
            // yıldırım: üstten aşağı, her vurulana ayrı
            const fx = skyFx(pts.map(([x, y]) => [X(x), Y(y) - scale * 2] as Pt), -10, seed, now, scale * 6); bolts.push(...fx.bolts); impacts.push(...fx.impacts); whiteFlash = 1;
          }
        }
        else if (f.kind === "kilic") { boyaEkle(boyalar, "kilic", X(f.x), Y(f.y), scale * 5, buyuRenk(f.id, "kilic"), now, false, [X(f.x2 ?? f.x), Y(f.y2 ?? f.y)]); shake = Math.max(shake, 5); }
        else if (BOYALI.has(f.kind)) { boyaEkle(boyalar, f.kind, X(f.x), Y(f.y), f.r * scale, buyuRenk(f.id, f.kind), now); shake = Math.max(shake, f.kind === "kaya" ? 7 : 3); }
        else { impacts.push(Object.assign(impact(X(f.x), Y(f.y), f.r * scale, (now | 0) % 997, now), f.kind === "ates" ? { color: "255,150,60" } : {})); shake = Math.max(shake, 5); }
        pops.push({ x: f.x, y: f.y - 10, t: now, text: n.spells[f.id]?.name ?? "", color: C("--blue"), dur: 1000 });
      }
      if (f.k === "oklar") { pops.push({ x: TOWER.x, y: TOWER.y + 12, t: now, text: _t`+${f.n} ok · ${f.kim}`, color: "#8A5A10", big: true, dur: 1600 }); sfx("coin"); }
      if (f.k === "okbitti") { pops.push({ x: TOWER.x, y: TOWER.y - 18, t: now, text: _t("Ok bitti! Yardım yolda"), color: C("--red"), big: true, dur: 1800 }); sfx("bad"); buzz("light"); }
      if (f.k === "bite" && speed === 1) sfx("bite", ekranYon(f.x, NFIELD.w));
      if (f.k === "melee") { if (speed === 1) sfx("hit", ekranYon(f.x, NFIELD.w)); pops.push({ x: f.x, y: f.y - 6, t: now, text: _t("vuruş"), color: C("--ink") }); }
      if (f.k === "trap") { sfx("thunk"); pops.push({ x: f.x, y: f.y - 8, t: now, text: _t("Tuzak!"), color: C("--red"), dur: 900 }); }
      if (f.k === "cekis") { cekisEkle(cekisler, f.yol.map(d => [X(d.x), Y(d.y) - scale * 2] as [number, number]), f.yon, now); whiteFlash = Math.max(whiteFlash, 0.25); buzz("medium"); sfx("perfect"); }
      if (f.k === "bag") { pops.push({ x: Math.max(24, Math.min(76, f.x)), y: f.y - 10, t: now, text: f.metin, color: f.etki === "don" ? "#3C6E8C" : f.etki === "tutus" ? "#C2571E" : f.etki === "kurur" ? "#7A5A2E" : "#2E6486", dur: 1600 }); sfx(f.etki === "tutus" ? "fire" : "tap"); }
      if (f.k === "combo") { pops.push({ x: f.x, y: f.y - 10, t: now, text: f.tag, color: f.tag === _t("Buhar") ? "#7A8A94" : f.tag === _t("Sekti!") ? "#B07A1E" : C("--blue"), dur: 1000 }); }
      if (f.k === "barbreak") { sfx("bad"); pops.push({ x: f.x, y: f.y - 8, t: now, text: _t("Barikat kırıldı"), color: C("--red"), dur: 900 }); }
      if (f.k === "wave") { const sc = waveScale(f.n); pops.push({ x: TOWER.x, y: TOWER.y - 22, t: now, text: f.boss ? _t`${f.n}. dalga: lider geliyor!` : _t`${f.n}. dalga`, color: C("--red"), big: true, dur: 1400 });
        if (f.n > 1) pops.push({ x: TOWER.x, y: TOWER.y - 14, t: now + 150, text: _t`hız +%${Math.round((sc.speed - 1) * 100)} · güç +%${Math.round((sc.power - 1) * 100)}`, color: C("--ink-soft"), dur: 1600 }); sfx("beat"); if (f.boss) buzz("medium"); }
      if (f.k === "card") showCards();
      if (f.k === "reward") { pops.push({ x: TOWER.x, y: TOWER.y + 16, t: now + 300, text: _t`${f.ad ? f.ad + " · " : ""}Ödül: ${lootText(f.loot)}`, color: "#8A5A10", dur: 2600 }); sfx("win"); buzz("medium"); }
    }
    shake = Math.max(0, shake - real * 30); flash = Math.max(0, flash - real * 3);
    if ((tick += real) > 0.2) { tick = 0; refreshUps(); hud(); }
    kalp(n.phase === "play" ? n.hp / n.maxHp : null);
    draw(now);
    if (n.phase === "over" && !ended) { ended = true; sfx("lose"); buzz("long"); setTimeout(finish, 1000); }
    raf = requestAnimationFrame(loop);
  };
  function finish() {
    kalp(null);
    cancelAnimationFrame(raf); ro.disconnect();
    const r = finishNobet(cfg, s, n); persist(); el.remove(); onEnd(r);
  }
  const ro = new ResizeObserver(layout); ro.observe(stage);
  layout(); renderUps(); hud(); raf = requestAnimationFrame(loop);
}

/** İlk girişte Hasan'ın öğüdü, sonra nöbet. */
export function openNobetHub(...a: Parameters<typeof openNobetHubInner>) { withGuide("nobet", a[1], () => openNobetHubInner(...a)); }
