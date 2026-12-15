// Harabe araması ekranı: yan kesit, çok katlı yapı. Dokun: oraya yürür; mercek simgesine dokun: arar; çıkışa varınca çıkarsın.
import { etkiHudBagla } from "./etki-hud";
import { oyuncuEtkileri } from "../engine/etkiler";
import { _t, yerel } from "../i18n";
import { scavDugumler, scavBagKur, scavBagDenetle, KAT_BIRIM } from "../engine/scavenge";
import { cevreAcik, bagSiniri, CINS, bagDokun, type Dugum } from "../engine/bag";
import { bagCizgisi, dugumHalkasi, cekisEkle, cekisCiz, type Cekis } from "./bag-ciz";
import { kilitliHtml, kilitliBuyular } from "../engine/magic";
import { dropBait, zoneAt } from "../engine/scavenge";
import { castDrawPrompt } from "./gesture-view";
import { chainFx, skyFx, drawBolt, drawImpact, type BoltFx, type Impact, type Pt } from "./lightning";
import { settings } from "./settings";
import { lockLandscape, lockPortrait } from "./orientation";
import { skillEase } from "../engine/timing";
import { cizimdenBuyu, cizimIsaretleri, kadimHemen, kadimDiziler } from "../engine/synthesis";
import { withGuide } from "./guide";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import {
  scavSpellInfo, MAX_HEALS, HEAL_IDS, type Scav, type Spot, type Loadout, MAX_SPELLS, type ScavSite, EXIT_X, ladderAt, SPOT_STAGES, sitesAt, siteProgress, TIER_NAMES, raidsLeft, createScav, stepScav, setInput, beginSearch, nearSpot, dash, ROOM_W, freeRange, siteLevel, siteRule, nextRaidCount, doorNear, beginFortify, toggleDoor, raidSpot, DASH_MAX, canFortify, fortifyCost, canAffordFortify, matCount, doorMax, DOOR_BASE, fortifySeconds, placeTrap, trapsInHand, castSpell, shootArrow, aimTarget, aimShot, AIM_MIN, FLOOR_X, leave, finishScav, scavSite, canStartScav,
  traitLines, bagUsed, canStore, weaponLabel, bagItemCount, STACK, dropBag, healRun, healItemsAvailable, nearGround, groundNear, pickGround, SCAV_ENERGY, type ScavResult, loadoutOptions, defaultLoadout, atExit, atStairs, descend,
} from "../engine/scavenge";
import { itemInfo } from "../engine/inventory";
import { ENEMIES } from "../content/world";
import { FOE_KINDS, kindArt, kindSheet, kindAttack, stillHeight, sheetHeight, RECOVER_TIME } from "../engine/foekinds";
import { BOSS, ATILIS_REACH } from "../engine/boss";
import { foePose, attackFrame, REST, type Pose } from "./foe-pose";
import { artUrl, itemPic, structPic } from "./art";
import { esc, roughPath } from "./sketch";
import { quadG } from "./anim";
import { DURMA_SEKANSLARI, sekansKaresi, rastgeleTekrar, SEKANS_OLCEK } from "./animseq";
import { drawFlames, drawEmbers, drawAtesCephe, type Ember } from "./fire-fx";
import { BOYALI, YERINDE, boyaEkle, boyaCiz, type Boya } from "./spell-paint";
import { buyuRenk, halkaR } from "../engine/spellfx";
import { OBJ_INFO } from "../engine/roomobj";
import { sfx, buzz, howl, harabeAudio, harabeSteps, woodHit, buyuSesi, atisSesi, kalp } from "./feel";
import { ekranYon } from "../engine/ses";
import { quad, drawQuad, walkFrame, gait } from "./anim";

const imgCache = new Map<string, HTMLImageElement | null>();
const img = (key: string) => { if (!imgCache.has(key)) { const u = artUrl(key); imgCache.set(key, u ? Object.assign(new Image(), { src: u }) : null); } const i = imgCache.get(key)!; return i && i.complete && i.naturalWidth ? i : null; };
const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#2A2722";

/** Başlamadan önce: bu yerdeki harabeler (kolaydan zora), sonra yanına alacağın TEK şey. */
function openScavHubInner(cfg: Config, s: GameState, place: string, persist: () => void, onEnd: (r: ScavResult) => void) {
  const list = sitesAt(place); const bg = document.createElement("div"); bg.className = "modal-bg";
  const opts = loadoutOptions(cfg, s); let sel: Loadout = defaultLoadout(cfg, s);
  let pick: ScavSite | undefined = list.find(x => !x.unlock(s) && siteProgress(s, x).done < siteProgress(s, x).total) ?? list.find(x => !x.unlock(s));
  const isSel = (o: { kind: string; id?: string; off?: string }) => sel.kind === o.kind && sel.id === o.id && sel.off === o.off;
  const healOpts = HEAL_IDS.map(id => ({ id, name: itemInfo(cfg, id).name, owned: s.inventory[id] ?? 0 })).filter(h => h.owned > 0);
  const wOpts = opts.filter(o => o.kind === "melee"), bowOpt = opts.find(o => o.kind === "bow"), dogOpt = opts.find(o => o.kind === "dog"), trOpts = opts.filter(o => o.kind === "trap"), spOpts = opts.filter(o => o.kind === "spell");
  if (!wOpts.some(isSel) && sel.kind !== "yumruk") sel = { ...sel, kind: "yumruk", id: undefined, off: undefined };
  let note = "";   // büyü dizisi tutmadıysa
  // seçim karoları: büyük resim, ad, kısa not; seçili olan yeşil çerçeveli ve işaretli
  const tile = (attr: string, on: boolean, ic: string, title: string, sub: string) => `<button class="lo-tile ${on ? "on" : ""}" ${attr}><span class="ic">${ic}</span><b>${esc(title)}</b><small>${esc(sub)}</small></button>`;
  const sec = (title: string, hint: string, body: string) => `<section class="lo-sec"><h4>${title}<small>${hint}</small></h4><div class="lo-grid">${body}</div></section>`;
  const shortNote = (nt: string) => nt.split(" · ").filter(x => !x.includes("elinde")).slice(0, 2).join(" · ");
  const SPELL_COL: Record<string, string> = { ates: "#E0583A", buz: "#7FB8E0", simsek: "#E8C23A", camur: "#8A6A45", sarmasik: "#6FA85A", karga: "#4A4540", kilic: "#AEB7C2" };
  const spellIc = (id: string, name: string) => `<i class="lo-orb" style="--c:${SPELL_COL[scavSpellInfo(cfg, id)?.kind ?? "ates"] ?? "#999"}">${esc(name.charAt(0))}</i>`;
  const loSummary = () => { const parts: string[] = [sel.kind === "melee" ? (wOpts.find(isSel)?.label ?? "Silah") : "Yumruk"]; if (sel.bow) parts.push("Yay"); for (const id of sel.spells ?? []) parts.push(spOpts.find(o => o.id === id)?.label ?? id); if (sel.trap) parts.push(trOpts.find(o => o.id === sel.trap)?.label.replace(/^Tuzak: /, "") ?? _t("Tuzak")); if (sel.dog) parts.push(dogOpt?.label ?? _t("Köpek")); { const hc = Object.values(sel.heals ?? {}).reduce((a, b) => a + b, 0); if (hc) parts.push(_t`iyileştirme ×${hc}`); } return _t("Yanında: ") + parts.join(" · "); };
  const stars = (t: number) => Array.from({ length: 4 }, (_, i) => `<i class="${i < t ? "on" : ""}">◆</i>`).join("");
  const draw = () => {
    const keepTop = bg.querySelector<HTMLElement>(".modal.hub")?.scrollTop ?? 0; const keepSites = bg.querySelector<HTMLElement>(".site-list")?.scrollTop ?? 0;   // seçim yeniden çizince kaydırma konumu korunur
    const can = pick ? canStartScav(s, pick.id) : { ok: false, reason: _t("Burada aranacak harabe yok") };
    const sites = list.map(x => { const lock = x.unlock(s); const pr = siteProgress(s, x); const left = s.harabe?.[x.id]?.ground.length ?? 0;
      return _t`<button class="site-opt ${pick?.id === x.id ? "on" : ""}" data-site="${x.id}" ${lock ? "disabled" : ""}>
        <span class="site-head"><b>${esc(x.name)}</b><span class="site-tier t${x.tier}">${stars(x.tier)} ${TIER_NAMES[x.tier]}</span></span>
        <span class="site-meta">${x.floors} kat · ${x.rooms} oda · ${x.guards} bekçi · ${x.raids} baskın · seviye ${siteLevel(s, x.id)}${lock ? "" : _t` · aranan ${pr.done}/${pr.total}`}${left ? _t` · yerde ${left} eşya` : ""}</span>
        ${siteRule(x) ? `<span class="tiny" style="color:var(--blue)"><b>${esc(siteRule(x)!.name)}:</b> ${esc(siteRule(x)!.desc)}</span>` : ""}
        ${lock ? `<span class="tiny red">${esc(lock)}</span>` : pr.done >= pr.total ? _t`<span class="tiny muted">Burada aranacak bir şey kalmadı.</span>` : ""}</button>`; }).join("");
    bg.innerHTML = _t`<div class="modal hub" role="dialog" aria-modal="true"><p class="hand muted" style="margin:0">Harabeler</p>
      <div class="site-list">${sites}</div>
      ${pick ? _t`<p style="margin:0">${esc(pick.desc)}</p>
      <p class="tiny" style="margin:0">Bekçiler uyuyor. Biri seni fark ederse ötekileri çağırır ve <b>baskın sayacı</b> başlar. Boşalttığın sandık boş kalır; <b>ölürsen</b> çantan düştüğün yerde kalır.</p>
      <h3 class="lo-title">Yanına ne alırsın?</h3>
      ${sec("Silah", _t("birini seç"), wOpts.map((o, i) => tile(`data-w="${i}"`, isSel(o), o.off ? `<span class="lo-two">${itemPic(o.id!, 46)}${itemPic(o.off, 46)}</span>` : itemPic(o.id!, 54), o.label, shortNote(o.note))).join("") + tile(`data-w="-1"`, sel.kind === "yumruk", `<i class="lo-fist">✊</i>`, "Yumruk", _t("silahsız")))}
      ${bowOpt ? sec("Yay", _t("açık ya da kapalı"), tile(`data-t="bow"`, !!sel.bow, itemPic(s.equipped.bow ?? "av_yayi", 54), bowOpt.label, shortNote(bowOpt.note))) : ""}
      ${spOpts.length || kilitliBuyular(cfg, s).some(k => scavSpellInfo(cfg, k.id)) ? sec(_t("Büyü"), _t`en çok ${MAX_SPELLS}`, spOpts.map((o, i) => tile(`data-sp="${i}"`, !!sel.spells?.includes(o.id!), spellIc(o.id!, o.label), o.label, _t("çizerek hazırlanır"))).join("") + kilitliBuyular(cfg, s).filter(k => scavSpellInfo(cfg, k.id)).map(k => `<button class="lo-tile gri" disabled><span class="ic">${spellIc(k.id, k.name)}</span><b>${esc(k.name)}</b><small>${esc(k.reason)}</small></button>`).join("")) : ""}
      ${kilitliHtml(cfg, s, esc)}
      ${trOpts.length ? sec(_t("Tuzak"), _t("birini seç"), trOpts.map((o, i) => tile(`data-tr="${i}"`, sel.trap === o.id, structPic(o.id!, 54) || itemPic(o.id!, 54), o.label.replace(/^Tuzak: /, ""), o.note.split(";")[0])).join("")) : ""}
      ${healOpts.length ? sec(_t("İyileştirme"), _t`en çok ${MAX_HEALS}`, healOpts.map(h => tile(`data-h="${h.id}"`, (sel.heals?.[h.id] ?? 0) > 0, itemPic(h.id, 54) + ((sel.heals?.[h.id] ?? 0) > 0 ? `<em class="lo-n">×${sel.heals![h.id]}</em>` : ""), h.name, _t`elinde ${h.owned}`)).join("")) : ""}
      ${dogOpt ? sec(_t("Yoldaş"), _t("açık ya da kapalı"), tile(`data-t="dog"`, !!sel.dog, artUrl("dusman_" + (s.pet?.id ?? "kopek")) ? `<img class="art-item" src="${artUrl("dusman_" + (s.pet?.id ?? "kopek"))}" height="54" alt="">` : `<i class="lo-fist">🐕</i>`, dogOpt.label, _t("arada koşup dövüşür"))) : ""}
      <details class="tiny"><summary>Vücudun burada ne yapar?</summary><p class="muted" style="margin:2px 0">Harabede ayrıca güçlenmezsin; ne kadar hızlı, dayanıklı ve becerikliysen o kadarsın.</p>
        <div class="trait-list">${traitLines(cfg, s, !!sel.spells?.length, !!sel.bow).map(l => `<span><b>${esc(l.name)}</b> ${esc(l.value)} <i class="muted">· ${esc(l.from)}</i></span>`).join("")}</div></details>
      <div class="odds"><span>Enerji <b>−${SCAV_ENERGY}</b></span><span>Süre <b>~${20 + pick.rooms * pick.floors * 3} dk</b></span></div>` : ""}
      ${can.ok ? "" : `<p class="tiny red" style="margin:0">${esc(can.reason ?? "")}</p>`}
      ${note ? `<p class="tiny red" style="margin:0">${esc(note)}</p>` : sel.spells?.length && settings().timing ? _t`<p class="tiny muted" style="margin:0">Büyüyü girişte avucunda hazırlarsın: dizisini aklından çiz. İyi çizim daha güçlü vurur.</p>` : ""}
      <div class="hub-foot"><p class="lo-sum">${esc(loSummary())}</p><div class="row"><button class="btn" data-x="close">Kapat</button><span style="flex:1"></span><button class="btn primary big" data-x="go" ${can.ok ? "" : "disabled"}>Gir</button></div></div></div>`;
    { const m2 = bg.querySelector<HTMLElement>(".modal.hub"); if (m2) m2.scrollTop = keepTop; const sl = bg.querySelector<HTMLElement>(".site-list"); if (sl) sl.scrollTop = keepSites; }
  };
  draw(); document.body.appendChild(bg);
  bg.addEventListener("click", e => {
    const t = e.target as HTMLElement;
    const st = t.closest<HTMLButtonElement>("[data-site]"); if (st && !st.disabled) { pick = list.find(x => x.id === st.dataset.site); sfx("tap"); draw(); return; }
    const wo = t.closest<HTMLButtonElement>("[data-w]");
    if (wo) { const i = +wo.dataset.w!; sel = { ...sel, kind: i < 0 ? "yumruk" : "melee", id: i < 0 ? undefined : wOpts[i].id, off: i < 0 ? undefined : wOpts[i].off }; sfx("tap"); draw(); return; }
    const tg = t.closest<HTMLButtonElement>("[data-t]");
    if (tg) { if (tg.dataset.t === "bow") sel = { ...sel, bow: !sel.bow }; else sel = { ...sel, dog: !sel.dog }; sfx("tap"); draw(); return; }
    const hb = t.closest<HTMLButtonElement>("[data-h]");
    if (hb) { const id = hb.dataset.h!; const cur = sel.heals?.[id] ?? 0; const total = Object.values(sel.heals ?? {}).reduce((a, b) => a + b, 0); const owned = s.inventory[id] ?? 0;
      const nxt = cur < owned && total < MAX_HEALS ? cur + 1 : 0; sel = { ...sel, heals: { ...(sel.heals ?? {}), [id]: nxt } }; sfx("tap"); draw(); return; }
    const tr = t.closest<HTMLButtonElement>("[data-tr]");
    if (tr) { const id = trOpts[+tr.dataset.tr!].id; sel = { ...sel, trap: sel.trap === id ? undefined : id }; sfx("tap"); draw(); return; }
    const so = t.closest<HTMLButtonElement>("[data-sp]");
    if (so) { const id = spOpts[+so.dataset.sp!].id!; const cur = sel.spells ?? []; sel = { ...sel, spells: cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id].slice(-MAX_SPELLS) }; sfx("tap"); draw(); return; }
    const b = t.closest<HTMLButtonElement>("button[data-x]"); if (!b || b.disabled) return;
    // büyü seçildiyse girişte avucunda hazırlarsın: dizisini aklından bir kez doğru çiz
    if (b.dataset.x === "go" && pick && sel.spells?.length && settings().timing) {
      const ids = [...sel.spells]; const qs: number[] = []; const site = pick;
      void (async () => {
        for (const want of ids) {
          const name = cfg.spell.get(want)?.name ?? "";
          const res = await castDrawPrompt(bg, { allowed: cizimIsaretleri(cfg, s), ease: skillEase(s, "odak"), limitMs: 12000, tip: _t`${name}: dizisini aklından çiz.`, kadim: { hemen: r => kadimHemen(cfg, s, r), dugme: kadimDiziler(cfg, s).length > 0 } });
          if (!res) return;
          const r = cizimdenBuyu(cfg, s, res.runes);
          if (!r.ok || r.spellId !== want) { note = _t`${name} olmadı: ${r.ok ? _t`çizdiğin ${cfg.spell.get(r.spellId)?.name ?? _t("başka bir büyü")}` : r.reason}. Dizi Defter → Büyüler'de.`; sfx("bad"); draw(); return; }
          qs.push(res.q);
        }
        bg.remove(); openScav(cfg, s, site.id, persist, onEnd, { ...sel, qs });
      })();
      return;
    }
    bg.remove();
    if (b.dataset.x === "go" && pick) openScav(cfg, s, pick.id, persist, onEnd, sel);
  });
}

export function openScav(cfg: Config, s: GameState, siteId: string | ScavSite, persist: () => void, onEnd: (r: ScavResult) => void, load: Loadout = defaultLoadout(cfg, s)) {
  // yan oyun (Derin harabe) kendi harabesini verir
  const site = typeof siteId === "string" ? scavSite(siteId)! : siteId; const n: Scav = createScav(cfg, s, site, (s.seed * 29 + s.day * 811 + Math.floor(s.minute)) | 0, load);
  const el = document.createElement("div"); el.className = "siege nobet scav"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Harabe araması"));
  el.innerHTML = _t`<div class="nb-top"><button class="btn small" data-c="pause">Ⅱ</button><div class="sc-hud"><span id="scMoney"></span><span class="raid-pill" id="scRaid"></span><span id="scDanger"></span></div></div>
    <div class="siege-stage"><canvas></canvas><div class="nb-tip" id="scTip"></div>
      <div class="sc-heal" id="scHeal"></div><div class="sc-stick" id="scStick"><i id="scKnob"></i></div>
      <div class="sc-acts"><button class="sc-act" data-a="search" id="scSearch" hidden>Ara</button><button class="sc-act" data-a="doortoggle" id="scDoorT" hidden></button><button class="sc-act" data-a="door" id="scDoor" hidden></button><button class="sc-act" data-a="pick" id="scPick" hidden></button><button class="sc-act go" data-c="exit" id="scExit" hidden>Çık</button><button class="sc-act go" data-c="down" id="scDown" hidden>Aşağı in</button></div>
      <div class="sc-dashpad" id="scPad" aria-label="Atılmak için sağa ya da sola kaydır"><b>«</b><i>●●●</i><b>»</b></div>
      <div class="sc-wheel" id="scWheel" hidden><button class="sc-wh aim" data-a="spell" data-w="1" id="scSpell" hidden></button><button class="sc-wh aim" data-a="spell" data-w="2" id="scSpell2" hidden></button><button class="sc-wh aim" data-a="shoot" id="scShoot" hidden></button><button class="sc-wh" data-a="trap" id="scTrap" hidden></button></div></div>
    <div class="sc-bar"><span id="scAmmo"></span><button class="btn small" id="scBag" data-c="bag"></button></div>
    <div class="nb-card" id="scPause" hidden></div>`;
  document.body.appendChild(el);
  if (import.meta.env.DEV) (window as unknown as { __scav?: Scav }).__scav = n;   // yalnız geliştirmede: tarayıcı denemeleri için
  const cv = el.querySelector("canvas")!; const stage = el.querySelector<HTMLElement>(".siege-stage")!; const g = cv.getContext("2d")!; const etkiCiz = etkiHudBagla(stage);
  const pauseEl = el.querySelector<HTMLElement>("#scPause")!; const tip = el.querySelector<HTMLElement>("#scTip")!;
  { const rl = siteRule(site); const lvl = n.level > 1 ? _t`Seviye ${n.level}${n.level % 5 === 0 ? _t(": bekçibaşı ve mühürlü sandık (ödül) var!") : ""}` : ""; if (rl || lvl) { tip.hidden = false; tip.textContent = [lvl, rl ? `${rl.name}: ${rl.desc}` : ""].filter(Boolean).join(" · "); setTimeout(() => { tip.hidden = true; }, 4600); } }
  let dragD: { id: number; sx: number; side: 0 | 1 | -1 } | null = null;
  // çevre bağı (bağ düğmesi yok): iki şeye sırayla dokun (engine/bag.ts bagDokun); bir şey seçiliyken zaman durur.
  let bagSec: string | undefined; let dokun: { id: number; x: number; y: number } | null = null;   // bağ için önce dokunulan şey; parmağın indiği yer   // karakterden sürükleyerek atılma
  let W = 300, H = 400, paused = false, raf = 0, ended = false, last = performance.now(); let shake = 0; let walkT = 0; let lastLockedMsg = 0;
  const bolts: BoltFx[] = []; const bimpacts: Impact[] = []; const boyalar: Boya[] = [];
  const cekisler: Cekis[] = [];   // bağlı büyünün güç çekişi (ui/bag-ciz.ts)
  const rings: { x: number; floor: number; t: number; r: number; color: string }[] = []; const pops: { x: number; floor: number; t: number; text: string; color: string }[] = []; const shots: { a: number; b: number; floor: number; t: number; toFloor?: number }[] = [];
  const F = site.floors;
  const layout = () => { const r = stage.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px"; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  // Yakın çekim: ekranda oyuncunun katı ve bir üst katın dörtte biri görünür (VIS_FLOORS = 1,25); ölçek kat yüksekliğine bağlıdır (kat ≈ FLOOR_U birim).
  // Kamera dikeyde oyuncunun katını izler ve katlar arasında yumuşak kayar. Hem dikey hem yatay ekranda aynı.
  const VIS_FLOORS = 1.25, FLOOR_U = 40; let viewF = 0; let lastDrawT = 0;
  const fh = () => (H - ctrlBand()) / VIS_FLOORS;
  const sc = () => fh() / FLOOR_U;
  const camX = () => { const v = W / sc(); return v >= n.w ? n.w / 2 : Math.max(v / 2, Math.min(n.w - v / 2, n.px)); };
  const X = (x: number) => (x - camX()) * sc() + W / 2;
  const targetF = () => Math.max(0, Math.min(F - 1, Math.floor(n.py + 1e-6)));
  /** Alt kontrol şeridi (joystick, düğmeler): dünya bunun üstünde biter, nesneler kontrollerin altında kalmaz. */
  const ctrlBand = () => Math.round(Math.min(96, H * 0.2));
  const floorBottom = (f: number) => H - ctrlBand() + (viewF - f) * fh();           // f=0 en altta; görünen en alt kat ekranın dibinde
  const groundY = (f: number) => floorBottom(f) - 10;
  window.addEventListener("resize", layout); const ro = new ResizeObserver(() => layout()); ro.observe(stage);

  /* ---------- çizim yardımcıları ---------- */
  function figure(key: string, x: number, f: number, h: number, faceRight: boolean, alpha = 1) {
    const im = img(key); if (!im) return false; const hh = h * sc(), w = hh * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha = alpha; g.translate(X(x), groundY(f)); if (faceRight) g.scale(-1, 1); g.drawImage(im, -w / 2, -hh, w, hh); g.restore(); return true;
  }
  function room(f: number, dim: boolean) {
    const y0 = floorBottom(f) - fh(), y1 = floorBottom(f); const ink = css("--ink");
    const rimg = img("harabe_oda_" + site.place);
    if (rimg) {
      // oda panelleri yan yana dizilir (her oda 100 birim); çift odalar aynalanır, böylece kenarlar birbirine uyar
      for (let k = 0; k < n.edges.length - 1; k++) { const ex0 = n.edges[k], ex1 = n.edges[k + 1]; const x0 = X(ex0), x1 = X(ex1); if (x1 < -2 || x0 > W + 2) continue;
        // geniş salon: panel birkaç parçaya bölünür ve aynalanır (resim gerilmez)
        const segs = Math.max(1, Math.round((ex1 - ex0) / ROOM_W)); const sw = (x1 - x0) / segs;
        for (let sI = 0; sI < segs; sI++) { const a = x0 + sI * sw, b = a + sw; g.save(); g.beginPath(); g.rect(a, y0, sw, fh()); g.clip(); if ((k + sI) % 2) { g.translate(a + b, 0); g.scale(-1, 1); } { const cw = rimg.naturalWidth * Math.min(1, ((ex1 - ex0) / segs) / 100); g.drawImage(rimg, (rimg.naturalWidth - cw) / 2, 0, cw, rimg.naturalHeight, a, y0, sw, fh()); } g.restore(); } }
      g.strokeStyle = "rgba(20,16,10,.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y1 - 10); g.lineTo(W, y1 - 10); g.stroke();
      const lk0 = n.locks.find(l => l.floor === f);
      if (lk0) { const dim2 = img(lk0.open ? "harabe_kapi_acik" : "harabe_kilit_kapi"); if (dim2) { const hh = fh() * 0.82, ww = hh * dim2.naturalWidth / dim2.naturalHeight; g.drawImage(dim2, X(lk0.x) - ww / 2, y1 - 8 - hh, ww, hh); } }
      if (lk0 && !lk0.open && !img("harabe_kilit_kapi")) { const px = X(lk0.x); g.fillStyle = "#1B150E"; g.fillRect(px - 5, y0 + 5, 10, fh() - 15); g.strokeStyle = "#B08A3A"; g.lineWidth = 3; g.strokeRect(px - 5, y0 + 5, 10, fh() - 15);
        const cy = y0 + fh() * 0.5; g.fillStyle = "#D9B84A"; g.fillRect(px - 9, cy - 3, 18, 14); g.strokeStyle = "#D9B84A"; g.lineWidth = 3; g.beginPath(); g.arc(px, cy - 3, 6, Math.PI, 0); g.stroke();
      }
      if (lk0 && !lk0.open) { const px2 = X(lk0.x); g.fillStyle = "rgba(0,0,0,.4)"; if (lk0.side === "R") g.fillRect(px2 + 5, y0, W, fh()); else g.fillRect(-W, y0, px2 - 5 + W, fh()); }
      if (dim) { g.fillStyle = "rgba(10,8,6,.6)"; g.fillRect(0, y0, W, fh()); }
      return;
    }
    g.fillStyle = f === 0 && site.floors > 1 ? "#6F6450" : "#7C705A"; g.fillRect(0, y0, W, fh());
    // tuğla/tahta çizgileri
    g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, y0 + (fh() / 5) * k); g.lineTo(W, y0 + (fh() / 5) * k); g.stroke(); }
    // oda ayırıcı duvarlar (x=100, 200)
    g.strokeStyle = "rgba(20,16,10,.55)"; g.lineWidth = 3; for (const wx of n.edges.slice(1, -1)) { if (n.locks.some(l => l.floor === f && !l.open && l.x === wx)) continue; const px = X(wx); g.beginPath(); g.moveTo(px, y0); g.lineTo(px, y0 + fh() * 0.12); g.moveTo(px, y0 + fh() * 0.78); g.lineTo(px, y1); g.stroke(); }
    // zemin ve tavan
    g.fillStyle = "#2A2218"; g.fillRect(0, y1 - 10, W, 10); g.fillRect(0, y0, W, 5);
    g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y1 - 10); g.lineTo(W, y1 - 10); g.stroke();
    const lk = n.locks.find(l => l.floor === f);
    if (lk && !lk.open) { const px = X(lk.x); g.fillStyle = "#1B150E"; g.fillRect(px - 5, y0 + 5, 10, fh() - 15); g.strokeStyle = "#B08A3A"; g.lineWidth = 3; g.strokeRect(px - 5, y0 + 5, 10, fh() - 15);
      const cy = y0 + fh() * 0.5; g.fillStyle = "#D9B84A"; g.fillRect(px - 9, cy - 3, 18, 14); g.strokeStyle = "#D9B84A"; g.lineWidth = 3; g.beginPath(); g.arc(px, cy - 3, 6, Math.PI, 0); g.stroke();
      g.fillStyle = "rgba(0,0,0,.28)"; if (lk.side === "R") g.fillRect(px + 5, y0, W, fh()); else g.fillRect(-W, y0, px - 5 + W, fh()); }
    if (dim) { g.fillStyle = "rgba(10,8,6,.55)"; g.fillRect(0, y0, W, fh()); }
  }
  function ladders() {
    const lim = img("harabe_merdiven");
    if (lim) { for (let gap = 0; gap < F - 1; gap++) { const x = X(ladderAt(n.w, gap)); const yLow = floorBottom(gap) - 6, yHigh = floorBottom(gap + 1) - 10; const h = yLow - yHigh + 6, w = h * lim.naturalWidth / lim.naturalHeight; g.drawImage(lim, x - Math.max(w, 22) / 2, yHigh - 6, Math.max(w, 22), h); } return; }
    for (let gap = 0; gap < F - 1; gap++) {
      const x = X(ladderAt(n.w, gap)); const yLow = floorBottom(gap) - 10, yHigh = floorBottom(gap + 1) - 10;
      g.strokeStyle = "#3A2A1A"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 9, yLow); g.lineTo(x - 9, yHigh); g.moveTo(x + 9, yLow); g.lineTo(x + 9, yHigh); g.stroke();
      g.lineWidth = 2; for (let y = yLow - 8; y > yHigh + 4; y -= 11) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke(); }
    }
  }
  const FURN_ART: Record<string, [string, number]> = { [_t("Sandık")]: ["sandik", 8], [_t("Kömürleşmiş sandık")]: ["sandik", 8], [_t("Kasa")]: ["kasa", 8], [_t("Raf")]: ["raf", 13], [_t("Yatak")]: ["yatak", 9], [_t("Ocak yanı")]: ["ocak", 13], [_t("Dolap")]: ["dolap", 17], [_t("Fıçı")]: ["fici", 10], [_t("Çuval")]: ["cuval", 9], [_t("Taş niş")]: ["tas_nis", 12], [_t("Soba dibi")]: ["soba", 17] };
  function furniture(name: string, x: number, f: number, done: boolean) {
    const fa = FURN_ART[name]; const fim = fa ? img("harabe_" + fa[0]) : null;
    if (fim && fa) { const hh = fa[1] * sc(), ww = hh * fim.naturalWidth / fim.naturalHeight; g.save(); g.globalAlpha = done ? 0.55 : 1; g.drawImage(fim, X(x) - ww / 2, floorBottom(f) - 8 - hh, ww, hh); g.restore(); return; }
    const px = X(x), gy = groundY(f) + 10, w = 22 * sc() / 2.4, h = 16 * sc() / 2.4; g.save(); g.globalAlpha = done ? 0.55 : 1; g.strokeStyle = "#1E160E"; g.lineWidth = 1.6;
    g.fillStyle = /Fıçı/.test(name) ? "#7A5A34" : /Yatak/.test(name) ? "#8E8A6A" : /Dolap|Raf/.test(name) ? "#6B4E2E" : "#835F36";
    if (/Fıçı/.test(name)) { g.beginPath(); g.ellipse(px, gy - h / 2, w * 0.45, h / 2, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px - w * 0.45, gy - h * 0.7); g.lineTo(px + w * 0.45, gy - h * 0.7); g.stroke(); }
    else if (/Çuval/.test(name)) { g.beginPath(); g.moveTo(px - w * 0.4, gy); g.quadraticCurveTo(px - w * 0.55, gy - h, px - w * 0.15, gy - h * 1.1); g.lineTo(px + w * 0.15, gy - h * 1.1); g.quadraticCurveTo(px + w * 0.55, gy - h, px + w * 0.4, gy); g.closePath(); g.fillStyle = "#A69870"; g.fill(); g.stroke(); }
    else if (/Dolap|Raf/.test(name)) { g.fillRect(px - w * 0.45, gy - h * 1.9, w * 0.9, h * 1.9); g.strokeRect(px - w * 0.45, gy - h * 1.9, w * 0.9, h * 1.9); g.beginPath(); g.moveTo(px, gy - h * 1.9); g.lineTo(px, gy); g.moveTo(px - w * 0.45, gy - h); g.lineTo(px + w * 0.45, gy - h); g.stroke(); }
    else { g.fillRect(px - w * 0.5, gy - h, w, h); g.strokeRect(px - w * 0.5, gy - h, w, h); g.beginPath(); g.moveTo(px - w * 0.5, gy - h * 0.6); g.lineTo(px + w * 0.5, gy - h * 0.6); g.stroke(); }
    g.restore();
  }
  /** Kutunun üstünde yalnız aşama noktaları ve arama çubuğu (mercek simgesi yok). */
  function lens(sp: Spot, near: boolean, now: number) {
    void now; const px = X(sp.x), top = groundY(sp.floor) - 26 * sc() / 2.4; const done = sp.done;
    g.save(); g.globalAlpha = done ? 0.5 : 1;
    if (done) { g.strokeStyle = "#6FBF4A"; g.lineWidth = 3; g.beginPath(); g.moveTo(px - 6, top - 6); g.lineTo(px - 1, top - 1); g.lineTo(px + 8, top - 12); g.stroke(); }
    else {
      for (let k = 0; k < SPOT_STAGES; k++) { g.fillStyle = k < sp.stage ? "#F1C14A" : "rgba(0,0,0,.45)"; g.strokeStyle = near ? "#FFFFFF" : "#F2E7C9"; g.lineWidth = 1.5; g.beginPath(); g.arc(px - 10 + k * 10, top - 6, 3.8, 0, 7); g.fill(); g.stroke(); }
      if (sp.prog > 0) { const w = 34; g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(px - w / 2, top + 2, w, 5); g.fillStyle = "#F1C14A"; g.fillRect(px - w / 2, top + 2, w * sp.prog, 5); }
    }
    g.restore();
  }
  const gy = (fl: number) => floorBottom(fl) - 10;     // fl float olabilir (merdivende)
  const drawFoeOrDog = (key: string, sheet: string | null, moving: boolean, x: number, fl: number, h: number, right: boolean, now: number, alpha = 1, tint = "none", pose?: Pose, frame?: number, fps = 9) => {
    const qd = sheet && (moving || frame !== undefined) ? quad(sheet, frame ?? walkFrame(now, x, fps)) : null;
    // pose: tek karelik çizimler için yürüme, çömelme ve atılma dönüşümü (ayak noktasından)
    const withPose = (fn: () => void) => { if (!pose) { fn(); return; } const px = X(x + pose.dx), py = gy(fl) + pose.dy * h * sc(); g.save(); g.translate(px, py); g.rotate(pose.rot); g.scale(pose.sx, pose.sy); g.translate(-X(x), -gy(fl)); fn(); g.restore(); };
    if (qd) { withPose(() => drawQuad(g, qd, X(x), gy(fl), h * sc(), right, tint, alpha)); return true; }
    const im = img(key); if (!im) return false; const gt = pose ? { dy: 0, rot: 0 } : gait(now, x, moving); const hh = h * sc(), w = hh * im.naturalWidth / im.naturalHeight;
    withPose(() => { g.save(); g.globalAlpha = alpha; g.translate(X(x), gy(fl) + gt.dy * sc()); g.rotate(gt.rot); if (right) g.scale(-1, 1); g.filter = tint; g.drawImage(im, -w / 2, -hh, w, hh); g.restore(); }); return true;
  };
  const embers: Ember[] = [];
  let idle: { id: string; t0: number; rep: number } | null = null, standSince = 0, idleAt = 0;   // kahramanın durma animasyonu durumu
  if (import.meta.env.DEV) (window as unknown as { __scavIdle?: (id: string) => void }).__scavIdle = (id: string) => { idle = { id, t0: performance.now(), rep: 2 }; };   // yalnız geliştirme: durma animasyonunu zorla başlat
  /** Yere dökülmüş şeritler (yağ, çamur, su, yanan yağ) ve oda nesneleri (avize, barut/yağ/çamur/su fıçısı). Kural: engine/roomobj.ts. Alev çizimi ortak (ui/fire-fx.ts). */
  function roomObjects(now: number) {
    for (const [i, h] of (n.halkalar ?? []).entries()) drawAtesCephe(g, embers, X(h.x), gy(h.floor) + 3, halkaR(h) * sc(), now, i * 31, 14 * sc() / 2);   // ateş halkası: iki yana koşan cephe
    for (const z of n.zones) { const x = X(z.x); if (x < -80 || x > W + 80) continue; const y = gy(z.floor) + 3, rx = z.r * sc(), ry = Math.max(3, rx * 0.16);
      g.save();
      if (z.kind === "ates") { g.fillStyle = "rgba(20,12,6,.55)"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); const k = Math.min(1, z.t / 1.2); const cnt = Math.max(3, Math.round(z.r / 3.5)); for (let i = 0; i < cnt; i++) drawFlames(g, embers, x + (cnt === 1 ? 0 : (i / (cnt - 1) - 0.5) * 1.7 * rx), y, Math.min(rx * 0.5, 4.2 * sc()), z.id * 3 + i, now, k); }
      else if (z.kind === "buz") { const hh = 9 * sc(); const k = Math.min(1, z.t / 1.5); g.globalAlpha = k; g.fillStyle = "rgba(170,215,240,.55)"; g.strokeStyle = "rgba(235,248,255,.95)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - rx, y); for (let i = 0; i <= 6; i++) g.lineTo(x - rx + (2 * rx * i) / 6, y - hh * (i % 2 ? 0.7 : 1)); g.lineTo(x + rx, y); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1; }
      else { g.fillStyle = z.kind === "yag" ? "rgba(28,22,10,.82)" : z.kind === "camur" ? "rgba(92,64,36,.85)" : "rgba(70,130,175,.55)"; g.strokeStyle = "rgba(20,14,8,.7)"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = z.kind === "su" ? "rgba(220,240,255,.75)" : z.kind === "yag" ? "rgba(240,190,70,.6)" : "rgba(50,34,18,.65)"; g.lineWidth = 1; g.beginPath(); g.ellipse(x - rx * 0.2, y - 0.5, rx * 0.5, ry * 0.5, 0, 3.4, 5.9); g.stroke(); }
      g.restore(); }
    drawEmbers(g, embers, now);
    let near: { o: (typeof n.objs)[number]; d: number } | undefined;
    for (const o of n.objs) {
      if (o.gone) continue; const x = X(o.x); if (x < -40 || x > W + 40) continue; const y = gy(o.floor) + 2; const hh = 6.4 * sc(), ww = 4.8 * sc(); const seed = o.id;
      g.save(); g.translate(x, y); g.lineJoin = "round";
      if (o.kind === "avize") {
        const yTop = -(fh() * 0.86), yc = -(fh() * 0.66), r = 3.6 * sc(); g.strokeStyle = "#1E160E"; g.lineWidth = 1.6; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(0, yTop); g.lineTo(0, yc - 4); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "#1E160E"; g.lineWidth = 5; g.beginPath(); g.moveTo(-r, yc - 3); g.quadraticCurveTo(-r * 0.6, yc + 5, 0, yc + 5); g.quadraticCurveTo(r * 0.6, yc + 5, r, yc - 3); g.stroke();
        g.strokeStyle = "#B8943A"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-r, yc - 3); g.quadraticCurveTo(-r * 0.6, yc + 5, 0, yc + 5); g.quadraticCurveTo(r * 0.6, yc + 5, r, yc - 3); g.stroke();
        for (const cx of [-r, 0, r]) { g.fillStyle = "#EFE6CC"; g.fillRect(cx - 1.5, yc - 10 + (cx === 0 ? 8 : 0), 3, 7); const fl = 0.7 + 0.3 * Math.sin(now / 90 + cx + seed); g.fillStyle = "#FFB84A"; g.beginPath(); g.ellipse(cx, yc - 12 + (cx === 0 ? 8 : 0), 2 * fl, 3.4 * fl, 0, 0, 7); g.fill(); }
      } else {
        const fill = o.kind === "barut" ? "#4B3A2A" : o.kind === "yag" ? "#3A3014" : o.kind === "camur" ? "#6E4D2C" : "#3E6C8F"; const band = o.kind === "barut" ? "#B8341E" : "#1E160E";
        const pts: [number, number][] = [[-ww * 0.5, 0], [-ww * 0.58, -hh * 0.5], [-ww * 0.5, -hh], [ww * 0.5, -hh], [ww * 0.58, -hh * 0.5], [ww * 0.5, 0]];
        const path = new Path2D(roughPath(pts, 0.8, seed, true)); g.fillStyle = fill; g.strokeStyle = "#1E160E"; g.lineWidth = 1.7; g.fill(path); g.stroke(path);
        g.strokeStyle = band; g.lineWidth = 2; for (const t of [0.25, 0.75]) { g.beginPath(); g.moveTo(-ww * 0.56, -hh * t); g.lineTo(ww * 0.56, -hh * t); g.stroke(); }
        g.lineWidth = 1.4;
        if (o.kind === "barut") { g.strokeStyle = "#E8D9A8"; g.beginPath(); g.moveTo(-ww * 0.16, -hh * 0.62); g.lineTo(ww * 0.16, -hh * 0.38); g.moveTo(ww * 0.16, -hh * 0.62); g.lineTo(-ww * 0.16, -hh * 0.38); g.stroke();
          g.strokeStyle = "#8A6A3A"; g.beginPath(); g.moveTo(0, -hh); g.quadraticCurveTo(ww * 0.3, -hh - 5, ww * 0.18, -hh - 9); g.stroke();
          const lit = o.fuse !== undefined; if (lit || Math.sin(now / 260 + seed) > 0.4) { g.fillStyle = lit ? "#FFEB7A" : "#FF9A3A"; g.beginPath(); g.arc(ww * 0.18, -hh - 10, lit ? 3.6 + Math.sin(now / 40) : 2, 0, 7); g.fill(); } }
        else if (o.kind === "yag") { g.fillStyle = "rgba(240,190,70,.85)"; g.beginPath(); g.moveTo(0, -hh * 0.72); g.quadraticCurveTo(ww * 0.2, -hh * 0.5, 0, -hh * 0.4); g.quadraticCurveTo(-ww * 0.2, -hh * 0.5, 0, -hh * 0.72); g.fill(); }
        else if (o.kind === "camur") { g.fillStyle = "rgba(40,26,12,.75)"; for (const [bx, by] of [[-0.18, -0.65], [0.15, -0.5], [-0.05, -0.38]]) { g.beginPath(); g.arc(ww * bx, hh * by, 1.8, 0, 7); g.fill(); } }
        else { g.strokeStyle = "rgba(220,240,255,.85)"; g.beginPath(); g.moveTo(-ww * 0.3, -hh * 0.5); g.quadraticCurveTo(-ww * 0.15, -hh * 0.62, 0, -hh * 0.5); g.quadraticCurveTo(ww * 0.15, -hh * 0.38, ww * 0.3, -hh * 0.5); g.stroke(); }
      }
      g.restore();
      if (o.floor === n.floor && !n.climbing) { const d = Math.abs(o.x - n.px); if (d <= 26 && (!near || d < near.d)) near = { o, d }; }
    }
    if (near) { const o = near.o; const x = Math.max(70, Math.min(W - 70, X(o.x))), y = gy(o.floor) - (o.kind === "avize" ? fh() * 0.72 : 16 * sc() / 2); const info = OBJ_INFO[o.kind];
      g.save(); g.textAlign = "center"; g.strokeStyle = "rgba(0,0,0,.85)"; g.lineWidth = 3.5; g.font = `700 ${Math.max(14, sc() * 1.9)}px Caveat, cursive`; g.fillStyle = "#F2E7C9"; g.strokeText(info.name, x, y - 12); g.fillText(info.name, x, y - 12);
      g.font = `600 ${Math.max(12, sc() * 1.5)}px Caveat, cursive`; g.fillStyle = "#D8C79A"; g.strokeText(info.hint, x, y + 2); g.fillText(info.hint, x, y + 2); g.restore(); }
  }
  function draw(now: number) {
    { const dtv = Math.min(0.1, (now - (lastDrawT || now)) / 1000); lastDrawT = now; const tf = targetF(); viewF = Math.abs(tf - viewF) < 0.003 ? tf : viewF + (tf - viewF) * Math.min(1, dtv * 7); }   // yatayda kamera katlar arası yumuşak kayar
    g.fillStyle = "#1B140D"; g.fillRect(0, H - ctrlBand(), W, ctrlBand());   // kontrol şeridi
    g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    g.fillStyle = "#14110C"; g.fillRect(-10, -10, W + 20, H + 20);
    for (let f = F - 1; f >= 0; f--) {
      const cur = f === n.floor || (n.climbing && (f === Math.floor(n.py) || f === Math.ceil(n.py))); room(f, !cur);
      for (const sp of n.spots) if (sp.floor === f) furniture(sp.name, sp.x, f, sp.done);
    }
    ladders();
    const eim = img("harabe_cikis");
    if (eim) { const hh = Math.min(fh() * 0.8, 120), ww = hh * eim.naturalWidth / eim.naturalHeight; g.drawImage(eim, X(EXIT_X) - ww * 0.35, floorBottom(0) - 8 - hh, ww, hh);
      g.fillStyle = "#EFE6CC"; g.font = `700 ${Math.max(13, sc() * 1.9)}px Caveat, cursive`; g.textAlign = "left"; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3; g.strokeText(_t("Çıkış"), X(EXIT_X) + ww * 0.7, gy(0) - 12); g.fillText(_t("Çıkış"), X(EXIT_X) + ww * 0.7, gy(0) - 12); } else
    { const ex = X(EXIT_X), gyy = gy(0); g.fillStyle = "#2E4C7A"; g.beginPath(); g.moveTo(ex + 18, gyy - 26); g.lineTo(ex - 4, gyy - 14); g.lineTo(ex + 18, gyy - 2); g.closePath(); g.fill();
      g.fillStyle = "#EFE6CC"; g.font = `700 ${Math.max(13, sc() * 1.9)}px Caveat, cursive`; g.textAlign = "left"; g.fillText(_t("Çıkış"), ex + 22, gyy - 10); }
    // aşağı inen merdiven (Derin harabe): yerde karanlık bir ağız, içine inen basamaklar
    if (n.asagiX !== undefined) { const ax = X(n.asagiX), gyy = gy(0), w2 = Math.max(26, sc() * 5.5), d2 = Math.max(10, sc() * 2);
      g.fillStyle = "#14110E"; g.beginPath(); g.ellipse(ax, gyy + 2, w2, d2, 0, 0, 7); g.fill();
      g.strokeStyle = "#8A7A5E"; g.lineWidth = 2; for (let j = 0; j < 4; j++) { const yy = gyy - d2 * 0.4 + j * d2 * 0.45, ww = w2 * (0.85 - j * 0.15); g.beginPath(); g.moveTo(ax - ww, yy); g.lineTo(ax + ww, yy); g.stroke(); }
      g.strokeStyle = "#5A4A36"; g.lineWidth = 3; g.beginPath(); g.ellipse(ax, gyy + 2, w2, d2, 0, Math.PI, 0); g.stroke();
      g.fillStyle = "#E0C060"; g.font = `700 ${Math.max(13, sc() * 1.9)}px Caveat, cursive`; g.textAlign = "center"; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3;
      g.strokeText(_t("Aşağı"), ax, gyy - d2 - 8); g.fillText(_t("Aşağı"), ax, gyy - d2 - 8); }
    // odalar arası kapılar: açıkken yalnız çerçeve, geçince kapanır; seviye arttıkça demir bantlı ve kalın
    for (const d of n.doors) {
      const x = X(d.x); if (x < -40 || x > W + 40) continue; const yb = gy(d.floor) + 4, hh = fh() * 0.7, ww = Math.max(9, 5 * sc()); const yt = yb - hh;
      if (d.state === "open") { g.fillStyle = "#3A2C1C"; g.fillRect(x - ww * 0.9, yt, ww * 0.35, hh); g.fillRect(x + ww * 0.55, yt, ww * 0.35, hh); g.fillRect(x - ww * 0.9, yt - 3, ww * 1.8, 6); continue; }
      if (d.state === "broken") { g.strokeStyle = "#1E160E"; g.lineWidth = 1.5; g.fillStyle = "#5A4128";
        g.beginPath(); g.moveTo(x - ww * 0.9, yb); g.lineTo(x - ww * 0.5, yb - hh * 0.28); g.lineTo(x - ww * 0.1, yb - hh * 0.14); g.lineTo(x + ww * 0.3, yb - hh * 0.3); g.lineTo(x + ww * 0.9, yb); g.closePath(); g.fill(); g.stroke(); continue; }
      const fr = d.hp / doorMax(d); const lv = d.level;
      g.fillStyle = `rgb(${Math.round(118 - lv * 4)},${Math.round(84 - lv * 3)},${Math.round(50 - lv * 2)})`; g.strokeStyle = "#1E160E"; g.lineWidth = 2; g.fillRect(x - ww / 2, yt, ww, hh); g.strokeRect(x - ww / 2, yt, ww, hh);
      g.strokeStyle = "rgba(20,14,8,.55)"; g.lineWidth = 1; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x - ww / 2 + (ww / 3) * k, yt); g.lineTo(x - ww / 2 + (ww / 3) * k, yb); g.stroke(); }
      g.fillStyle = lv >= 6 ? "#9AA4AD" : "#6B5A3C"; const bands = 2 + Math.floor(lv / 3); for (let k = 0; k < bands; k++) g.fillRect(x - ww / 2 - 1, yt + (hh / (bands + 1)) * (k + 1) - 2, ww + 2, 4);
      if (fr < 0.999) { g.strokeStyle = "rgba(10,6,2,.7)"; g.lineWidth = 1.5; const cr = Math.round((1 - fr) * 4); for (let k = 0; k < cr; k++) { const cy = yt + hh * (0.2 + 0.2 * k); g.beginPath(); g.moveTo(x - ww / 2, cy); g.lineTo(x, cy + 6); g.lineTo(x + ww / 2, cy - 2); g.stroke(); } }
      const bw = Math.max(26, ww * 3), by = yt - 9; g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x - bw / 2, by, bw, 5); g.fillStyle = fr > 0.5 ? "#9BD36B" : fr > 0.25 ? "#F4D35E" : "#E0583A"; g.fillRect(x - bw / 2, by, bw * Math.max(0, fr), 5);
    }
    for (const d of n.doors) if (n.fort?.d === d) { const x = X(d.x), yt = gy(d.floor) + 4 - fh() * 0.7; g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x - 20, yt - 22, 40, 5); g.fillStyle = "#F1C14A"; g.fillRect(x - 20, yt - 22, 40 * n.fort.prog, 5);
      g.fillStyle = "#F1C14A"; g.font = `700 ${Math.max(14, sc() * 2)}px Caveat, cursive`; g.textAlign = "center"; g.fillText(_t("güçlendiriyor…"), x, yt - 28); }
    // aranmamış kutular uzaktan parlar (altın nabız)
    for (const sp of n.spots) { if (sp.done || sp.floor !== n.floor) continue; const [flo, fhi] = freeRange(n, sp.floor); if (sp.x < flo || sp.x > fhi) continue; const sx = X(sp.x); if (sx < -20 || sx > W + 20) continue;
      const pulse = 0.5 + 0.5 * Math.sin(now / 380 + sp.id); const r = (9 + pulse * 5) * sc() / 2.2; const gr = g.createRadialGradient(sx, gy(sp.floor) - 8 * sc() / 2, 1, sx, gy(sp.floor) - 8 * sc() / 2, r); gr.addColorStop(0, `rgba(244,211,94,${0.35 + pulse * 0.25})`); gr.addColorStop(1, "rgba(244,211,94,0)"); g.fillStyle = gr; g.fillRect(sx - r, gy(sp.floor) - 8 * sc() / 2 - r, r * 2, r * 2); }
    roomObjects(now);
    // ısı bağları; bağ kurarken bağlanabilen şeylerin halkaları (kural engine/bag.ts, çizim ui/bag-ciz.ts)
    { scavBagDenetle(n); const dg = scavDugumler(n); const bul = (id: string) => dg.find(q => q.id === id);
      for (const b of n.ag?.baglar ?? []) { const a = bul(b.a), c = bul(b.b); if (a && c) { const p1 = dugumEkran(a), p2 = dugumEkran(c); bagCizgisi(g, p1.x, p1.y, p2.x, p2.y, now, Math.max(0.8, sc() / 3)); } }
      if (bagSec) for (const d of dg) if (d.cins !== "dusman" || bagSiniri(s) >= 3) { const p = dugumEkran(d); dugumHalkasi(g, p.x, p.y, 6 * sc(), CINS[d.cins].tur, now, d.id === bagSec); }
      cekisCiz(g, cekisler, now, Math.max(1, sc() / 3)); }
    // yolda küçük ödüller
    for (const d of n.drops) { const dx = X(d.x); if (dx < -20 || dx > W + 20) continue; const by = gy(d.floor) - 5 - Math.abs(Math.sin(now / 300 + d.id)) * 2.5; const sz = 6 * sc(); const key = d.kind === "coin" ? "" : "esya_" + (d.item ?? "ok"); const im = key ? img(key) : null;
      g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(dx, gy(d.floor) + 3, sz * 0.4, 2.5, 0, 0, 7); g.fill();
      if (im) g.drawImage(im, dx - sz / 2, by - sz, sz, sz); else { g.fillStyle = "#E8B93A"; g.strokeStyle = "#7A5A12"; g.lineWidth = 1.5; g.beginPath(); g.arc(dx, by - sz * 0.4, sz * 0.32, 0, 7); g.fill(); g.stroke(); } }
    const ns = nearSpot(n);
    for (const sp of n.spots) lens(sp, ns?.id === sp.id, now);
    // yerdeki eşyalar
    for (const gI of n.ground) { const im = img("esya_" + gI.item); const x = X(gI.x), y = gy(gI.floor) - 6 - Math.abs(Math.sin(now / 400 + gI.id)) * 2; const sz = 7 * sc();
      g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(x, gy(gI.floor) + 4, sz * 0.4, 3, 0, 0, 7); g.fill();
      if (im) g.drawImage(im, x - sz / 2, y - sz, sz, sz); else { g.fillStyle = "#C9B27A"; g.strokeStyle = "#1E160E"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - sz / 2, sz * 0.3, 0, 7); g.fill(); g.stroke(); } }
    // kurulu tuzaklar
    for (const tr of n.traps) { if (tr.state === "hand") continue; const x = X(tr.x), y = gy(tr.floor) + 4; g.globalAlpha = tr.state === "cool" ? 0.4 : 1; g.strokeStyle = "#1E160E"; g.lineWidth = 2; g.fillStyle = tr.id === "ates_tuzagi" ? "#C4552B" : "#8A6A45";
      g.beginPath(); g.ellipse(x, y, 11, 4.5, 0, 0, 7); g.fill(); g.stroke(); for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * 5, y); g.lineTo(x + k * 5, y - 9); g.stroke(); }
      if (tr.state === "cool") { g.fillStyle = "#F2E7C9"; g.font = "700 14px Caveat, cursive"; g.textAlign = "center"; g.fillText(`${Math.ceil(tr.t)}`, x, y - 12); } g.globalAlpha = 1; }
    // düşmanlar
    for (const f of [...n.foes].sort((a, b) => (b.q ?? 0) - (a.q ?? 0))) {   // arkadakiler önce çizilir; öndeki öne biner
      const lift = (f.q ?? 0) * 1.2 * sc(); const ds = 1 - 0.06 * Math.min(2, f.q ?? 0);   // sıradaki kurtlar biraz yukarıda, küçük ve koyu durur (derinlik); yer gölgesi onları zemine oturtur
      const d = ENEMIES[f.def]; const wolf = f.def === "kurt" || f.def === "kar_kurdu"; const vk = f.kind ?? (f.boss && wolf ? "agir" as const : undefined); const kd = vk ? FOE_KINDS[vk] : undefined; const bm = f.boss ? (f.kind ? 1.6 : 1.2) : 1; let h = (wolf ? 9 : 20) * (d?.scale ?? 1) * bm * (kd?.scale ?? 1); const right = n.px > f.x; const climbing = f.climbT > 0; const moving = f.root <= 0 && !climbing;
      const kArt = vk && artUrl(kindArt(f.def, vk)) ? kindArt(f.def, vk) : ""; const kSheet = vk && artUrl(kindSheet(f.def, vk)) ? kindSheet(f.def, vk) : "";
      const stk = f.pat?.phase === "sersem" ? RECOVER_TIME * 0.5 : f.strikeT ?? 0;   // sersemleyen patron toparlanma karesinde
      const key = kArt || (artUrl("dusman_" + f.def) ? "dusman_" + f.def : "dusman_kurt");
      // çeşidin kendi çizimi varsa boyu genişliğe göre ayarla (yan yatmış ve ayakta çizimler aynı iri görünsün)
      const still = kArt ? img(kArt) : null; if (kArt && kd && still) h = stillHeight(kd.scale * bm, still.naturalWidth / still.naturalHeight);
      const kAtk = vk && artUrl(kindAttack(f.def, vk)) ? kindAttack(f.def, vk) : "";
      const sheetH = (k2: string) => { const q2 = quad(k2, 0); return kd && q2 ? sheetHeight(kd.scale * bm, q2.sw / q2.sh) : h; };
      const af = kAtk ? attackFrame({ wind: f.wind ?? 0, lunging: (f.lungeT ?? 0) > 0, strikeT: stk }) : null;   // saldırı sayfası: hazırlık, atılma, ısırma, toparlanma
      const walkSheet = !!kSheet && moving && f.idle !== true && af === null;
      let pose = kArt || !(wolf && moving) ? foePose({ kind: vk, now, seed: f.id * 1.7, moving: moving && f.idle !== true && !kSheet, wind: f.wind ?? 0, windT: f.pat ? f.pat.total : (f.lungeW ?? 0) > 0 ? 0.32 : kd?.wind ?? 0.45, strikeT: stk, lunging: (f.lungeT ?? 0) > 0, hitT: f.hitT, toward: right ? 1 : -1 }) : undefined;
      let sheetKey: string | null = kSheet && !walkSheet ? null : kSheet || (kArt ? null : wolf ? "anim_kurt_yuru" : null); let frame: number | undefined; let hh = h;
      if (af !== null && kAtk) { sheetKey = kAtk; frame = af; hh = sheetH(kAtk); if (pose) pose = { ...REST, dx: pose.dx }; }   // kare zaten çömelmeyi ve sıçramayı çiziyor; yalnız öne atılma kalır
      else if (walkSheet && kSheet) hh = sheetH(kSheet);
      hh *= ds; h *= ds; if (f.alfa) { hh *= 1.12; h *= 1.12; }
      const base = kd && !kArt ? kd.tint : "none";
      const tint0 = f.burn > 0 ? "sepia(1) saturate(4) hue-rotate(-20deg)" : f.root > 0 ? "hue-rotate(160deg) saturate(2)" : base; const dim = `brightness(${(1 - 0.08 * Math.min(2, f.q ?? 0)).toFixed(2)})`;
      const tint = (f.q ?? 0) > 0 ? (tint0 === "none" ? dim : `${tint0} ${dim}`) : tint0;
      // yer gölgesi: her düşmanı zemine oturtur (sıradaki kurtlar havada asılı görünmesin)
      if (!climbing) { const rx = (wolf ? 7.3 * (kd?.scale ?? 1) * (f.boss ? 1.2 : 1) : 4.5) * sc() * ds; g.save(); g.fillStyle = `rgba(14,10,6,${0.34 - 0.06 * Math.min(2, f.q ?? 0)})`; g.beginPath(); g.ellipse(X(f.x), gy(f.floor) - lift + 4, rx, Math.max(3, rx * 0.17), 0, 0, 7); g.fill(); g.restore(); }
      // patron uyarısı: yer vuruşu dairesi ya da atılış şeridi (doldukça koyulaşır); kaçmak için zaman bu
      if (f.pat?.phase === "hazir") { const pr = 1 - f.pat.t / f.pat.total; const al = 0.2 + 0.4 * pr + 0.08 * Math.sin(now / 55); g.save(); g.fillStyle = `rgba(224,88,58,${al})`; g.strokeStyle = "rgba(120,20,10,.9)"; g.lineWidth = 2;
        if (f.pat.move === "atilis") { const xa = X(f.x), xb = X(f.x + f.pat.dir * ATILIS_REACH); const lx = Math.min(xa, xb), lw = Math.abs(xb - xa), ly = gy(f.floor) - 5 * sc(); g.fillRect(lx, ly, lw, 5 * sc() + 5); g.strokeRect(lx, ly, lw, 5 * sc() + 5); }
        else { g.beginPath(); g.ellipse(X(f.x), gy(f.floor) + 1, BOSS.vurus.r * sc(), 3.6 * sc(), 0, 0, 7); g.fill(); g.stroke(); }
        g.restore(); }
      if (!drawFoeOrDog(key, sheetKey, moving, f.x, f.floor + (climbing ? ((1.6 - f.climbT) / 1.6) * (f.toFloor - f.floor) : 0) + lift / fh(), hh, key === "dusman_kurt" || kArt ? right : !right, now, climbing ? 0.7 : 1, tint, pose, frame, kd?.fps ?? 9)) { g.fillStyle = "#B03A2A"; g.beginPath(); g.arc(X(f.x), gy(f.floor) - 12, 7, 0, 7); g.fill(); }
      if ((f.wind ?? 0) > 0) { g.fillStyle = "#E0583A"; g.strokeStyle = "rgba(0,0,0,.8)"; g.lineWidth = 3; g.font = `800 ${Math.max(20, sc() * 3)}px Caveat, cursive`; g.textAlign = "center"; g.strokeText("!", X(f.x), gy(f.floor) - lift - h * sc() - 14); g.fillText("!", X(f.x), gy(f.floor) - lift - h * sc() - 14); }
      if (f.boss || f.pat) { const txt = f.pat?.phase === "hazir" ? BOSS[f.pat.move].name : f.pat?.phase === "sersem" ? _t("Sersem!") : f.boss ? _t("Bekçibaşı") : ""; if (txt) { g.fillStyle = f.pat?.phase === "sersem" ? "#F4D35E" : f.pat ? "#FF6A45" : "#E0583A"; g.strokeStyle = "rgba(0,0,0,.85)"; g.lineWidth = 3.5; g.font = `800 ${Math.max(15, sc() * 2.1)}px Caveat, cursive`; g.textAlign = "center"; g.strokeText(txt, X(f.x), gy(f.floor) - lift - h * sc() - 26); g.fillText(txt, X(f.x), gy(f.floor) - lift - h * sc() - 26); } }
      if (f.alfa) { g.fillStyle = "#FF6A45"; g.strokeStyle = "rgba(0,0,0,.85)"; g.lineWidth = 3.5; g.font = `800 ${Math.max(14, sc() * 1.9)}px Caveat, cursive`; g.textAlign = "center"; const ay = gy(f.floor) - lift - h * sc() - (kd && !f.boss ? 24 : 12); g.strokeText(_t("Alfa"), X(f.x), ay); g.fillText(_t("Alfa"), X(f.x), ay); }
      if (kd && !f.boss) { g.fillStyle = kd.tag; g.strokeStyle = "rgba(0,0,0,.8)"; g.lineWidth = 3; g.font = `700 ${Math.max(12, sc() * 1.5)}px Caveat, cursive`; g.textAlign = "center"; g.strokeText(kd.name, X(f.x), gy(f.floor) - lift - h * sc() - 12); g.fillText(kd.name, X(f.x), gy(f.floor) - lift - h * sc() - 12); }
      if (f.hp < f.max) { const w = 26, yy = gy(f.floor) - lift - h * sc() - 6; g.fillStyle = "rgba(20,16,10,.8)"; g.fillRect(X(f.x) - w / 2, yy, w, 4); g.fillStyle = "#D9503A"; g.fillRect(X(f.x) - w / 2, yy, w * Math.max(0, f.hp / f.max), 4); }
    }
    // köpek
    if (n.dog) { const dg = n.dog; const petId = s.pet?.id ?? "kopek"; drawFoeOrDog(artUrl("dusman_" + petId) ? "dusman_" + petId : "dusman_kurt", `anim_${petId}_yuru`, dg.moving, dg.x, dg.floor, 8, dg.face === 1, now, 1, artUrl("dusman_" + petId) ? "none" : ENEMIES[petId]?.tint ?? "none"); }
    // atılma ipucu: hazırsa karakterin iki yanında soluk ok; sürüklenen yan parlar (bekleme sırasında görünmez)
    if (n.phase === "play" && !n.climbing && n.dashCd <= 0.05 && n.dashN >= 1) { const cx0 = X(n.px), cy0 = gy(n.py) - 9 * sc(); const pul = 0.3 + 0.12 * Math.sin(now / 320); g.save(); g.font = `800 ${Math.max(24, sc() * 4.4)}px Caveat, cursive`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.55)";
      for (const sd of [-1, 1] as const) { const hot = dragD?.side === sd; g.globalAlpha = hot ? 0.95 : pul; g.fillStyle = hot ? "#F4D35E" : "#F2E7C9"; const tx = cx0 + sd * (hot ? 7.5 : 5.5) * sc(); const t = sd < 0 ? "«" : "»"; g.strokeText(t, tx, cy0); g.fillText(t, tx, cy0); } g.restore(); }
    // sen: merdivende yavaş yavaş çıkar
    { const x = n.px; const fl = n.py; const climbing = n.climbing; const key = n.atkFx > 0 ? "poz_kahraman_vurus" : "poz_kahraman_durus";
      // durma: ayakta beklerken 5–10 sn'de bir rastgele durma animasyonu (kitap okuma gibi); arada nefes alma
      const dursun = !climbing && !n.moving && n.atkFx <= 0 && n.castT <= 0 && !n.searchId && n.foundT <= 0 && !aim && n.phase === "play";
      let durmaQ: ReturnType<typeof quadG> = null;
      if (!dursun) { idle = null; standSince = 0; }
      else {
        if (!standSince) { standSince = now; idleAt = 5000 + Math.random() * 5000; }
        if (!idle && now - standSince >= idleAt) { const ids = DURMA_SEKANSLARI(); if (ids.length) { const id = ids[Math.floor(Math.random() * ids.length)]; idle = { id, t0: now, rep: rastgeleTekrar(id, Math.random()) }; } else idleAt = Infinity; }
        if (idle) { const f = sekansKaresi(idle.id, now - idle.t0, idle.rep); if (f) durmaQ = quadG(f.sayfa, f.kare, f.cols, f.rows); else { idle = null; standSince = now; idleAt = 5000 + Math.random() * 5000; } }
      }
      const walkQ = n.moving ? quad("anim_kahraman_yuru", walkFrame(now, 0, 9)) : null; const bowQ = n.bow && n.atkFx > 0 ? quad("anim_kahraman_yay", 3) : null;
      // nişan alırken: yay gerilir (sürükledikçe 1→3. kare) ve atış açısına doğru eğilir; büyüde el kalkar
      let aimQ: ReturnType<typeof quad> = null, aimRot = 0;
      if (aim && n.phase === "play" && !climbing) { const len = Math.hypot(aim.dx, aim.dy); const tg = aimShot(n, { dx: -aim.dx, dy: -aim.dy }); if (len > AIM_MIN) n.face = tg.dir;
        if (aim.kind === "shoot" && n.bow) { aimQ = quad("anim_kahraman_yay", len < 0.3 ? 0 : len < 0.65 ? 1 : 2); aimRot = -tg.dir * Math.atan(tg.slope * FLOOR_X) * 0.55; } else if (aim.kind === "spell") aimQ = quad("anim_kahraman_buyu", 1); }
      const castQ = n.castT > 0 ? quad("anim_kahraman_buyu", Math.min(3, Math.floor((1 - n.castT / 0.6) * 4))) : null;
      const searchQ = n.searchId ? quad("anim_kahraman_ara", n.foundT > 0 ? 3 : walkFrame(now, 0, 2.5) % 3) : n.foundT > 0 ? quad("anim_kahraman_ara", 3) : null;
      const climbQ = climbing ? quad("anim_kahraman_tirman", Math.floor(n.py * 10)) : null;
      if (climbQ) { const hh = 20 * sc(), ww = hh * climbQ.sw / climbQ.sh; drawQuad(g, climbQ, X(x) - ww * 0.075, gy(fl), hh, false); }
      else if (aimQ) { g.save(); g.translate(X(x), gy(fl) - 10 * sc()); g.rotate(aimRot); g.translate(-X(x), -(gy(fl) - 10 * sc())); drawQuad(g, aimQ, X(x), gy(fl), 20 * sc(), n.face === 1); g.restore(); }
      else if (castQ) drawQuad(g, castQ, X(x), gy(fl), 20 * sc(), n.face === 1);
      else if (searchQ) drawQuad(g, searchQ, X(x), gy(fl), 20 * sc(), n.face === 1);
      else if (bowQ) drawQuad(g, bowQ, X(x), gy(fl), 20 * sc(), n.face === 1);
      else if (durmaQ) drawQuad(g, durmaQ, X(x), gy(fl), 20 * SEKANS_OLCEK * sc(), n.face === 1);
      else if (walkQ) drawQuad(g, walkQ, X(x), gy(fl), 20 * sc(), n.face === 1);
      else { const im = img(key); if (im) { const hh = 20 * sc(), w = hh * im.naturalWidth / im.naturalHeight; const bob = climbing ? Math.sin(fl * 16) * 3 : 0; g.save(); g.globalAlpha = climbing ? 0.85 : 1; g.translate(X(x), gy(fl) + bob); if (n.face === 1) g.scale(-1, 1); g.drawImage(im, -w / 2, -hh, w, hh); g.restore(); } }
      { const w = 44, hx = X(x) - w / 2, hy = gy(fl) - 20 * sc() - 14; g.fillStyle = "rgba(20,16,10,.85)"; g.fillRect(hx - 1, hy - 1, w + 2, 8); g.fillStyle = n.hp / n.maxHp < 0.3 ? "#E0483A" : "#D9503A"; g.fillRect(hx, hy, w * Math.max(0, n.hp / n.maxHp), 6);
        g.fillStyle = "#F2E7C9"; g.font = "700 11px sans-serif"; g.textAlign = "center"; g.fillText(`${Math.round(n.hp)}`, X(x), hy - 3); }
      if (n.searchId) { g.fillStyle = "#F1C14A"; g.font = `700 ${Math.max(14, sc() * 2)}px Caveat, cursive`; g.textAlign = "center"; g.fillText(_t("aranıyor…"), X(x), gy(fl) - 20 * sc() - 28); } }
    for (const pj of n.proj) { if (pj.bolt || YERINDE.has(pj.kind)) continue;   /* kadim büyü uçmaz: vurduğu yerde belirir */ const x = X(pj.x), y = gy(pj.y ?? pj.floor) - 11 * sc(); const rk = BOYALI.has(pj.kind) ? buyuRenk(pj.sid ?? "", pj.kind) : null; const col = rk ? [rk.acik, rk.ana] : pj.kind === "buz" ? ["#BFE6FA", "#6BB6E0"] : pj.kind === "ates" ? ["#FFE08A", "#E8602A"] : pj.kind === "simsek" ? ["#FFFFFF", "#7FA8FF"] : ["#E4D3FF", "#8A6BE0"];
      for (let k = 4; k >= 1; k--) { g.globalAlpha = 0.14 * (5 - k); g.fillStyle = col[1]; g.beginPath(); g.arc(x - pj.dir * k * 6, y, 6 + (5 - k), 0, 7); g.fill(); }
      g.globalAlpha = 1; const gr = g.createRadialGradient(x, y, 1, x, y, 11); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 10 + Math.sin(now / 60) * 1.5, 0, 7); g.fill(); }
    for (const sh of [...shots]) { const a = Math.max(0, (now - sh.t) / 160); if (a > 1) { shots.splice(shots.indexOf(sh), 1); continue; } g.strokeStyle = `rgba(255,245,210,${1 - a})`; g.lineWidth = 2; g.beginPath(); g.moveTo(X(sh.a), gy(sh.floor) - 12 * sc()); g.lineTo(X(sh.b), gy(sh.toFloor ?? sh.floor) - 8 * sc()); g.stroke(); }
    for (const r of [...rings]) { const a = Math.max(0, (now - r.t) / 500); if (a > 1) { rings.splice(rings.indexOf(r), 1); continue; } g.strokeStyle = `${r.color}${(1 - a).toFixed(2)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(X(r.x), gy(r.floor) - 8 * sc(), Math.max(0.1, r.r * sc() * a), Math.max(0.1, r.r * sc() * 0.5 * a), 0, 0, 7); g.stroke(); }
    for (let i = bolts.length - 1; i >= 0; i--) if (!drawBolt(g, bolts[i], now, Math.max(0.8, sc() / 4.5))) bolts.splice(i, 1);
    for (let i = bimpacts.length - 1; i >= 0; i--) if (!drawImpact(g, bimpacts[i], now)) bimpacts.splice(i, 1);
    boyaCiz(g, boyalar, now);
    if (aim && Math.hypot(aim.dx, aim.dy) > AIM_MIN) {
      const rv = { dx: -aim.dx, dy: -aim.dy }; const tg = aimShot(n, rv); const hx = X(n.px), hy = gy(n.py) - 11 * sc(); const len = 90 + Math.hypot(aim.dx, aim.dy) * 60; const ty = tg.slope ? 0 : tg.floor === n.floor ? 0 : (tg.floor > n.floor ? -1 : 1);
      g.save(); g.setLineDash([8, 6]); g.strokeStyle = "rgba(255,240,180,.9)"; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy);
      const ex = hx + tg.dir * len, ey = tg.slope ? hy - tg.slope * (len / sc()) * fh() : hy + ty * Math.min(fh() * 0.7, 60); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]);
      g.fillStyle = "rgba(255,240,180,.95)"; g.beginPath(); g.arc(ex, ey, 6, 0, 7); g.fill();
      if (ty) { g.font = `700 ${Math.max(14, sc() * 1.8)}px Caveat, cursive`; g.textAlign = "center"; g.fillText(ty < 0 ? _t("üst kat") : _t("alt kat"), ex, ey + (ty < 0 ? -10 : 18)); } g.restore(); }
    for (const p of [...pops]) { const a = Math.max(0, (now - p.t) / 1100); if (a > 1) { pops.splice(pops.indexOf(p), 1); continue; } g.globalAlpha = 1 - a; g.fillStyle = p.color; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3; g.font = `700 ${Math.max(16, sc() * 2.3)}px Caveat, cursive`; g.textAlign = "center";
      const px = X(p.x), py = gy(p.floor) - 24 * sc() / 2.4 - a * 26; g.strokeText(p.text, px, py); g.fillText(p.text, px, py); g.globalAlpha = 1; }
    // uzaktaki hedefler: ekran kenarında yön oku (kutu, uyuyan bekçi, merdiven, çıkış)
    { const edge = (x: number, fl: number, text: string, col: string, onScreen = false) => { const px = X(x);
        if (px >= 16 && px <= W - 16) { if (onScreen) { g.save(); g.font = `700 ${Math.max(13, sc() * 1.7)}px Caveat, cursive`; g.textAlign = "center"; g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,.8)"; g.lineWidth = 3; g.strokeText(text, px, gy(Math.floor(fl)) - 30 * sc() / 2); g.fillText(text, px, gy(Math.floor(fl)) - 30 * sc() / 2); g.restore(); } return; } const left = px < 16; const ex = left ? 16 : W - 16, ey = gy(fl) - 14 * sc() / 2;
        g.save(); g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,.75)"; g.lineWidth = 3; g.beginPath(); if (left) { g.moveTo(ex - 8, ey); g.lineTo(ex + 6, ey - 9); g.lineTo(ex + 6, ey + 9); } else { g.moveTo(ex + 8, ey); g.lineTo(ex - 6, ey - 9); g.lineTo(ex - 6, ey + 9); } g.closePath(); g.stroke(); g.fill();
        g.font = `700 ${Math.max(13, sc() * 1.8)}px Caveat, cursive`; g.textAlign = left ? "left" : "right"; const tx = left ? ex + 8 : ex - 8; g.strokeText(text, tx, ey + 5); g.fillStyle = "#F2E7C9"; g.fillText(text, tx, ey + 5); g.restore(); };
      if (n.phase === "play" && !n.climbing) {
        const [flo, fhi] = freeRange(n, n.floor); const nearest = <T extends { x: number }>(a: T[]) => a.sort((p, q) => Math.abs(p.x - n.px) - Math.abs(q.x - n.px))[0];
        const sp = nearest(n.spots.filter(q => !q.done && q.floor === n.floor && q.x >= flo && q.x <= fhi)); const gd = nearest(n.foes.filter(f => f.idle && f.floor === n.floor));
        if (sp) edge(sp.x, n.floor, sp.vault ? _t("kilitli oda") : "kutu", "#F4D35E");
        if (gd) edge(gd.x, n.floor, _t("bekçi"), "#E0583A");
        // ekran dışındaki uyanık düşmanlar: her yanda en yakınına kırmızı ok ve sayı (yakın çekimde baskın aniden belirmesin)
        { const awake = n.foes.filter(f => !f.idle && f.floor === n.floor && f.climbT <= 0);
          for (const side of [-1, 1] as const) { const off = awake.filter(f => (side < 0 ? X(f.x) < 16 : X(f.x) > W - 16)).sort((u, v) => Math.abs(u.x - n.px) - Math.abs(v.x - n.px)); if (off.length) edge(off[0].x, n.floor + 0.22, `${ENEMIES[off[0].def]?.name ?? _t("düşman")}${off.length > 1 ? ` ×${off.length}` : ""}`, "#FF5A3A"); } }
        // merdiven ve çıkış: bulunduğun katta hep gösterilir (yeşil ok; ekrandaysa üstünde yazı)
        if (n.floor < F - 1) edge(ladderAt(n.w, n.floor), n.floor + 0.4, _t("↑ merdiven"), "#9BD36B", true);
        if (n.floor > 0) edge(ladderAt(n.w, n.floor - 1), n.floor + 0.3, _t("↓ merdiven"), "#9BD36B", true);
        if (n.floor === 0) edge(EXIT_X, 0.15, _t("çıkış"), "#9BD36B");
        if (n.floor === 0 && n.asagiX !== undefined) edge(n.asagiX, 0.15, _t("↓ aşağı"), "#E0C060");
        // sıradaki baskının çıkacağı yer (hazırlık süresinde)
        if (n.alerted && n.raidHold <= 0 && isFinite(n.raidT)) { const rsp = raidSpot(n); if (rsp.floor === n.floor) edge(rsp.x, n.floor + 0.55, _t("baskın buradan"), "#FF5A3A", true); }
      } }
    // karanlık harabe: yalnız yakının görünür
    if (siteRule(site)?.id === "karanlik") { const cx = X(n.px), cy = gy(n.py) - 10 * sc(); const gr = g.createRadialGradient(cx, cy, 24 * sc() / 2, cx, cy, Math.max(W, H) * 0.42); gr.addColorStop(0, "rgba(6,5,8,0)"); gr.addColorStop(0.35, "rgba(6,5,8,.55)"); gr.addColorStop(1, "rgba(6,5,8,.93)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.restore();
  }

  /* ---------- HUD ---------- */
  const q = (id: string) => el.querySelector<HTMLElement>(id)!;
  function hud() {
    q("#scMoney").textContent = `◉ ${n.money}`; const rs = Math.max(0, Math.ceil(n.raidT)); const rp = q("#scRaid");
    if (!n.alerted) { rp.textContent = _t("Sessiz"); rp.className = "raid-pill calm"; }
    else if (raidsLeft(n) <= 0 && !isFinite(n.raidT)) { rp.textContent = n.raidHold > 0 ? _t`Son baskın · ${Math.ceil(n.raidHold)}` : _t("Baskın kalmadı"); rp.className = "raid-pill calm"; }
    else if (n.raidHold > 0) { rp.textContent = _t`Baskın bitti · ${Math.ceil(n.raidHold)}`; rp.className = "raid-pill calm"; }
    else { const rsp = raidSpot(n); rp.textContent = _t`BASKIN ${rs} · ${nextRaidCount(n)}× · ${rsp.side < 0 ? "←" : "→"} ${rsp.floor + 1}. kat`; rp.className = `raid-pill ${rs <= 5 ? "red" : rs <= 9 ? "amber" : "green"}`; }
    q("#scDanger").textContent = n.alerted ? _t`${raidsLeft(n)} baskın kaldı` : _t`${n.site.raids} baskın`;
    { const wa = n.weaponId && artUrl("harabe_silah_" + n.weaponId); q("#scAmmo").innerHTML = `${wa ? `<img class="sc-wicon" src="${wa}" alt="">` : ""}${esc(weaponLabel(n))}${n.bow ? ` · ok ${n.ammo}` : ""}`; } { const ka = artUrl("harabe_anahtar"); q("#scBag").innerHTML = _t`${n.keys.length ? (ka ? `<img class="sc-wicon" src="${ka}" alt="">×${n.keys.length} ` : `🔑${n.keys.length} `) : ""}Çanta ${bagUsed(n)}/${n.bagCap}`; }
    (q("#scExit") as HTMLElement).hidden = !atExit(n); (q("#scDown") as HTMLElement).hidden = !atStairs(n);
    (q("#scSearch") as HTMLElement).hidden = true;
    { const dn = doorNear(n); const dt = q("#scDoorT") as HTMLButtonElement; dt.hidden = !dn || dn.state === "broken" || n.phase !== "play"; if (dn) dt.textContent = dn.state === "open" ? _t("Kapıyı kapat") : _t("Kapıyı aç");
      const db = q("#scDoor") as HTMLButtonElement; db.hidden = !dn || n.phase !== "play";
      if (dn) { const mx = doorMax(dn);
        const fc = fortifyCost(dn), cn = `${fc.n} ${itemInfo(cfg, fc.item).name.toLocaleLowerCase(yerel())} (${matCount(n, fc.item)})`;
        db.textContent = n.fort?.d === dn ? _t`Güçlendiriliyor… %${Math.round(n.fort.prog * 100)}` : dn.state === "broken" ? _t`Onar · ${cn}` : canFortify(dn) ? _t`Güçlendir → ${mx + DOOR_BASE} · ${cn}` : _t`Kapı en güçlü (${mx})`;
        db.disabled = !canFortify(dn) || (!n.fort && !canAffordFortify(n, dn)); db.classList.toggle("busy", n.fort?.d === dn); } }
    const gnear = nearGround(n); const pk = q("#scPick") as HTMLButtonElement; pk.hidden = !gnear; if (gnear) { pk.textContent = _t`Al: ${itemInfo(cfg, gnear.item).name}`; pk.classList.toggle("busy", !canStore(n, gnear.item)); }
    updateWheel();
    const hl = healItemsAvailable(s, n); const hk = hl.map(x => x.id + x.n).join() + (n.hp < n.maxHp) + "y" + (n.yem ?? 0); const he = q("#scHeal");
    if (he.dataset.k !== hk) { he.dataset.k = hk; he.innerHTML = hl.map(x => `<button class="sc-sup" data-heal="${x.id}" ${n.hp >= n.maxHp ? "disabled" : ""} aria-label="${esc(itemInfo(cfg, x.id).name)}">${itemPic(x.id, 30)}<i>${x.n}</i></button>`).join("") + ((n.yem ?? 0) > 0 ? _t`<button class="sc-sup" data-yem="1" aria-label="Yem bırak (kurtlar yemeğe gider)">${itemPic("peynir", 30)}<i>${n.yem}</i></button>` : ""); }
  }
  /** Dönen menü: hangi seçenekler var, yelpaze konumları ve süre/ok sayıları. */
  const wheelItems = () => [q("#scSpell"), q("#scSpell2"), q("#scShoot"), q("#scTrap")] as HTMLButtonElement[];
  function layoutWheel() {
    const vis = wheelItems().filter(b => !b.hidden);
    for (const b of wheelItems()) b.style.transform = b.hidden ? "" : `translate(0px, ${-vis.indexOf(b) * 58}px)`;   // eylem düğmeleri hep açık: alttan yukarı dizilir
  }
  function updateWheel() {
    const sp = (b: HTMLButtonElement, s2?: { name: string; cd: number }) => { b.hidden = !s2; if (s2) { b.innerHTML = s2.cd > 0 ? `<small>${esc(s2.name)}</small><b>${Math.ceil(s2.cd)}</b>` : `<span>${esc(s2.name)}</span>`; b.disabled = s2.cd > 0; } };
    sp(q("#scSpell") as HTMLButtonElement, n.spell); sp(q("#scSpell2") as HTMLButtonElement, n.spell2);
    const ob = q("#scShoot") as HTMLButtonElement; ob.hidden = !(n.bow && n.ammo > 0); ob.innerHTML = _t`<small>Ok</small><b>${n.ammo}</b>`; ob.disabled = n.atkCd > 0;
    const tb = q("#scTrap") as HTMLButtonElement; tb.hidden = !n.traps.length;
    if (n.traps.length) { const hand = trapsInHand(n); const cool = n.traps.filter(x => x.state === "cool").map(x => Math.ceil(x.t)); tb.innerHTML = hand ? _t`<small>Tuzak</small><b>${hand}</b>` : _t`<small>Tuzak</small><b>${cool.length ? Math.min(...cool) : 0}</b>`; tb.disabled = !hand || n.climbing; }
    { const pad = q("#scPad"); pad.classList.toggle("busy", n.dashCd > 0.05 || n.dashN < 1 || n.climbing); const pips = "●".repeat(Math.floor(n.dashN)) + "○".repeat(DASH_MAX - Math.floor(n.dashN)); const pi = pad.querySelector("i"); if (pi && pi.textContent !== pips) pi.textContent = pips; }
    const any = wheelItems().some(b => !b.hidden); wheelEl.hidden = !any; if (!any) wheelEl.classList.remove("open");
    const key = wheelItems().map(b => (b.hidden ? 0 : 1)).join("") + wheelEl.classList.contains("open"); if (wheelEl.dataset.k !== key) { wheelEl.dataset.k = key; layoutWheel(); }
  }
  function popFx() {
    let woodN = 0, woodLv = 1;
    for (const f of n.fx.splice(0)) {
      const now = performance.now();
      if (f.k === "loot") { const nm = f.text.replace(/^\+(\d+) ([a-z_]+)$/, (_m, c, id) => `+${c} ${itemInfo(cfg, id).name}`); pops.push({ x: f.x, floor: f.floor, t: now, text: f.text === "boş" ? _t("boş") : nm, color: "#F4E3A1" }); sfx(f.text === "boş" ? "page" : "coin"); }
      if (f.k === "weapon") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t`${f.name} buldun!`, color: "#9BD36B" }); sfx("perfect"); buzz("medium"); }
      if (f.k === "full") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Çanta dolu: yere düştü"), color: "#E36A55" }); sfx("bad"); }
      if (f.k === "hit") pops.push({ x: f.x, floor: f.floor, t: now, text: `${f.crit ? _t("Kritik ") : ""}${f.dmg}`, color: f.crit ? "#E36A55" : "#F2E7C9" });
      if (f.k === "dash") { rings.push({ x: f.x, floor: f.floor, t: now, r: 7, color: "rgba(242,231,201," }); }
      if (f.k === "hit") shake = Math.max(shake, f.crit ? 7 : 2.5);
      if (f.k === "die") shake = Math.max(shake, 4);
      // yenen hasar kahramanın üstünden yükselip söner; ateşte küçük tikler bağırtmaz (sesli yalnız gerçek darbe)
      if (f.k === "hurt") { pops.push({ x: n.px, floor: n.floor, t: now, text: `−${f.dmg}`, color: "#E36A55" }); if (f.dmg >= 2) { shake = Math.max(shake, 5); sfx("hurt"); buzz("light"); } }
      if (f.k === "alarm") { tip.hidden = false; tip.textContent = f.human ? _t("Seni fark ettiler! Islık çalıp ötekileri çağırdılar.") : _t("Kurtlar seni fark etti! Uluyarak arkadaşlarını çağırdılar."); setTimeout(() => { tip.hidden = true; }, 3200); if (!f.human) howl(); sfx("beat"); buzz("heavy"); shake = 6; }
      if (f.k === "raid") { tip.hidden = false; tip.textContent = f.last ? _t`Son baskın! ${f.n} düşman geliyor` : _t`Baskın! ${f.n} düşman geliyor`; setTimeout(() => { tip.hidden = true; }, 2200); sfx("beat"); buzz("medium"); }
      if (f.k === "shot") { shots.push({ a: f.from, b: f.to, floor: f.floor, toFloor: f.toFloor, t: now }); sfx("ok"); }
      if (f.k === "trap") { rings.push({ x: f.x, floor: f.floor, t: now, r: 14, color: "rgba(241,193,74," }); sfx("thunk"); pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Tuzak!"), color: "#F1C14A" }); }
      if (f.k === "spell" && f.bolt) {
        // şimşek: zincir kahramanın elinden hedeften hedefe; yıldırım üstten aşağı (barikat, nöbet ve altıgen savaşla aynı kural)
        const seed = (now | 0) % 9973; const ix = X(f.x), iy = gy(f.floor) - 8 * sc();
        const near = n.foes.filter(q => q.floor === f.floor && Math.abs(q.x - f.x) < f.r && Math.abs(q.x - f.x) > 1).slice(0, 3).map(q => [X(q.x), gy(q.floor) - 8 * sc()] as Pt);
        if (f.bolt === "chain") { const fx = chainFx([[X(n.px), gy(n.floor) - 12 * sc()], [ix, iy], ...near], seed, now, sc() * 4); bolts.push(...fx.bolts); bimpacts.push(...fx.impacts); }
        else { const fx = skyFx([[ix, iy], ...near], -10, seed, now, sc() * 5); bolts.push(...fx.bolts); bimpacts.push(...fx.impacts); }
        buyuSesi("simsek", ekranYon(X(f.x), W)); buzz("heavy"); shake = 8;
      } else if (f.k === "spell" && BOYALI.has(f.kind)) { boyaEkle(boyalar, f.kind, X(f.x), gy(f.floor), f.r * sc() * 0.5, buyuRenk(f.sid ?? "", f.kind), now, true); buyuSesi(f.kind, ekranYon(X(f.x), W)); buzz("heavy"); shake = f.kind === "kaya" ? 9 : 5;
      } else if (f.k === "spell") { rings.push({ x: f.x, floor: f.floor, t: now, r: f.r, color: f.kind === "buz" ? "rgba(159,211,232," : f.kind === "ates" ? "rgba(230,110,50," : "rgba(160,140,255," }); buyuSesi(f.kind, ekranYon(X(f.x), W)); buzz("heavy"); shake = 8; }
      if (f.k === "bite") sfx("bite", ekranYon(X(f.x), W));
      if (f.k === "bosswarn") { sfx("bad"); buzz("light"); }
      if (f.k === "lunge") { sfx("whoosh"); shake = Math.max(shake, 4); }
      if (f.k === "slam") { sfx("thunk"); shake = Math.max(shake, 9); buzz("heavy"); rings.push({ x: f.x, floor: f.floor, t: now, r: f.r, color: "rgba(224,88,58," }); }
      if (f.k === "cast") buzz("light");
      if (f.k === "dodge") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Sıyrıldın"), color: "#9BD36B" }); sfx("whoosh"); }
      if (f.k === "key") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Anahtar buldun!"), color: "#F4D35E" }); sfx("perfect"); buzz("medium"); }
      if (f.k === "unlock") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Kapı açıldı"), color: "#9BD36B" }); sfx("win"); buzz("medium"); }
      if (f.k === "locked") { if (now - lastLockedMsg > 1500) { lastLockedMsg = now; tip.hidden = false; tip.textContent = _t("Kilitli: başka bir odada anahtar var"); setTimeout(() => { tip.hidden = true; }, 1400); sfx("bad"); } }
      if (f.k === "door") { pops.push({ x: f.x, floor: f.floor, t: now, text: f.open ? _t("Kapı açıldı") : _t("Kapı kapandı"), color: "#EFE6CC" }); sfx("thunk"); }
      if (f.k === "doorhit") { woodN++; woodLv = Math.max(woodLv, n.doors.find(d => d.floor === f.floor && Math.abs(d.x - f.x) < 1)?.level ?? 1); }
      if (f.k === "cekis") { cekisEkle(cekisler, f.yol.map(d => { const p = dugumEkran(d); return [p.x, p.y] as [number, number]; }), f.yon, now); buzz("medium"); sfx("perfect"); }
      if (f.k === "bag") { pops.push({ x: f.x, floor: f.floor, t: now, text: f.metin, color: f.etki === "don" ? "#3C6E8C" : f.etki === "tutus" ? "#C2571E" : f.etki === "kurur" ? "#7A5A2E" : "#2E6486" }); sfx(f.etki === "tutus" ? "fire" : "tap"); }
      if (f.k === "combo") { pops.push({ x: f.x, floor: f.floor, t: now, text: f.tag, color: f.tag.startsWith("Eşsiz") ? "#F4D35E" : f.tag.startsWith("Tuzak") ? "#E0583A" : f.tag === _t("Buhar") ? "#CFD8DC" : f.tag === _t("Sekti!") ? "#F1C14A" : "#8FC4FF" }); sfx(f.tag.startsWith("Tuzak") ? "bad" : f.tag.startsWith("Eşsiz") ? "perfect" : "crit"); }
      if (f.k === "doorbreak") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Kapı kırıldı!"), color: "#E0583A" }); woodN += 3; sfx("thunk"); buzz("heavy"); shake = 6; }
      if (f.k === "obj") {
        if (f.what === "patla") { sfx("thunder"); shake = Math.max(shake, 11); buzz("heavy"); rings.push({ x: f.x, floor: f.floor, t: now, r: f.r * 2, color: "rgba(255,150,50," }); pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Patladı!"), color: "#FF9A3A" }); }
        else if (f.what === "dus") { sfx("thunk"); sfx("clang"); shake = Math.max(shake, 8); buzz("heavy"); rings.push({ x: f.x, floor: f.floor, t: now, r: f.r * 1.4, color: "rgba(240,220,160," }); pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Avize düştü!"), color: "#F4D35E" }); }
        else if (f.what === "dok") { sfx("splash"); pops.push({ x: f.x, floor: f.floor, t: now, text: f.kind === "yag" ? _t("Yağ döküldü") : f.kind === "camur" ? _t("Çamur yayıldı") : _t("Su yayıldı"), color: f.kind === "su" ? "#8FC4FF" : "#D8C79A" }); }
        else { sfx("fire"); buzz("medium"); pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Yağ tutuştu!"), color: "#FF9A3A" }); }
      }
      if (f.k === "clean") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t`${f.label}! +${f.money} bakır`, color: f.label === _t("Temiz savunma") ? "#F4D35E" : "#9BD36B" }); sfx("perfect"); buzz("medium"); }
      if (f.k === "flank") { sfx("whoosh"); pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Arkana geçiyor!"), color: "#FF6A45" }); }
      if (f.k === "pack") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t("Sürünün alfası!"), color: "#FF6A45" }); sfx("beat"); buzz("medium"); }
      if (f.k === "fortify") { pops.push({ x: f.x, floor: f.floor, t: now, text: _t`Kapı güçlendi · ${f.level * DOOR_BASE}`, color: "#9BD36B" }); sfx("good"); buzz("medium"); }
      if (f.k === "die") sfx("hit");
      if (f.k === "spot") sfx("good");
    }
    if (woodN) woodHit(woodN, woodLv);
  }
  /* ---------- joystick ve düğmeler ---------- */
  const stick = q("#scStick"), knob = q("#scKnob"); let stickId = -1;
  const stickReset = () => { stickId = -1; knob.style.transform = "translate(0,0)"; setInput(n, 0, 0); };
  const stickMove = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const R = r.width / 2 - 8;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; setInput(n, dx / R, dy / R);
  };
  stick.addEventListener("pointerdown", e => { if (n.phase !== "play" || paused) return; stickId = e.pointerId; stick.setPointerCapture(e.pointerId); stickMove(e); });
  stick.addEventListener("pointermove", e => { if (e.pointerId === stickId) stickMove(e); });
  const stickEnd = (e: PointerEvent) => { if (e.pointerId === stickId) stickReset(); };
  stick.addEventListener("pointerup", stickEnd); stick.addEventListener("pointercancel", stickEnd);
  // nişan: düğmeye basıp sürükle (ok atar gibi), bırakınca fırlar; kısa dokunuş otomatik nişandır
  let aim: { kind: "spell" | "shoot"; which: 1 | 2; sx: number; sy: number; dx: number; dy: number; id: number } | null = null; const AIM_R = 90;
  const acts = el.querySelector<HTMLElement>(".sc-acts")!; const wheelEl = el.querySelector<HTMLElement>("#scWheel")!; const aimHosts = [acts, wheelEl];
  const closeWheel = () => { wheelEl.classList.remove("open"); layoutWheel(); };
  for (const host of aimHosts) host.addEventListener("pointerdown", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-a=spell], button[data-a=shoot]"); if (!b || b.disabled || n.phase !== "play" || paused) return;
    aim = { kind: b.dataset.a as "spell" | "shoot", which: b.dataset.w === "2" ? 2 : 1, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, id: e.pointerId }; (b as HTMLElement).setPointerCapture(e.pointerId); e.preventDefault();
  });
  for (const host of aimHosts) host.addEventListener("pointermove", e => { if (!aim || e.pointerId !== aim.id) return; aim.dx = Math.max(-1, Math.min(1, (e.clientX - aim.sx) / AIM_R)); aim.dy = Math.max(-1, Math.min(1, (e.clientY - aim.sy) / AIM_R)); });
  const aimEnd = (e: PointerEvent) => {
    if (!aim || e.pointerId !== aim.id) return; const a = aim; aim = null; if (n.phase !== "play" || paused) return;
    const manual = Math.hypot(a.dx, a.dy) > AIM_MIN; const av = manual ? { dx: a.dx, dy: a.dy } : undefined;
    // sürüklemenin ters yönü: ok gibi geriye çekip bırakınca ters yöne fırlar
    const rv = av ? { dx: -av.dx, dy: -av.dy } : undefined;
    if (a.kind === "spell") { if (castSpell(n, rv, a.which)) { atisSesi((a.which === 2 ? n.spell2 : n.spell)?.kind); closeWheel(); } else sfx("bad"); } else { if (shootArrow(n, rv)) { sfx("ok"); closeWheel(); } else sfx("bad"); }
  };
  for (const host of aimHosts) { host.addEventListener("pointerup", aimEnd); host.addEventListener("pointercancel", () => { aim = null; }); }
  // dönen menü: ana düğmeye dokun, dört seçenek yelpaze gibi açılır (büyü 1, büyü 2, ok, tuzak)
  wheelEl.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || b.disabled || n.phase !== "play" || paused) return;
    if (b.dataset.a === "trap") { if (placeTrap(n)) { sfx("thunk"); closeWheel(); } else sfx("bad"); }
  });
  acts.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || b.disabled || n.phase !== "play" || paused) return;
    if (b.dataset.c === "exit") { if (leave(n)) sfx("win"); return; }
    if (b.dataset.c === "down") { if (descend(n)) sfx("beat"); return; }
    if (b.dataset.a === "pick") { const r = pickGround(n); if (r === "ok") sfx("coin"); else { sfx("bad"); if (r === "none" && nearGround(n) && HEAL_IDS.includes(nearGround(n)!.item)) { tip.hidden = false; tip.textContent = _t`Yanında en çok ${MAX_HEALS} iyileştirme taşırsın: önce birini kullan`; setTimeout(() => { tip.hidden = true; }, 1800); }
          if (r === "full") { tip.hidden = false; tip.textContent = _t("Çanta dolu: önce bir şey at"); setTimeout(() => { tip.hidden = true; }, 1500); } } }
    if (b.dataset.a === "doortoggle") { const r = toggleDoor(n); sfx(r === "none" ? "bad" : "thunk"); }
    if (b.dataset.a === "door") { const r = beginFortify(n); sfx(r === "ok" ? "tap" : "bad"); if (r === "cost") { tip.hidden = false; tip.textContent = _t("Malzeme yok: kutulardan ip ve demir parça bul"); setTimeout(() => { tip.hidden = true; }, 1600); } }
    if (b.dataset.a === "search") { if (beginSearch(n)) { sfx("tap"); stickReset(); } else sfx("bad"); }
  });
  // atılma: karakterin üstüne basıp sağa ya da sola sürükle (düğme yok); parmak 34 px kayınca atılır. Joystick basılıyken ikinci parmakla da olur.
  const DASH_DRAG = 34;
  // kaydırma alanı (eylem düğmelerinin yanında): içinde sağa ya da sola sürükle, atılır
  { const pad = el.querySelector<HTMLElement>("#scPad")!; let pd: { id: number; sx: number } | null = null;
    pad.addEventListener("pointerdown", e => { if (n.phase !== "play" || paused) return; pd = { id: e.pointerId, sx: e.clientX }; try { pad.setPointerCapture(e.pointerId); } catch { /* yok */ } e.preventDefault(); e.stopPropagation(); });
    pad.addEventListener("pointermove", e => { if (!pd || e.pointerId !== pd.id) return; const dx = e.clientX - pd.sx; pad.dataset.side = dx > 6 ? "r" : dx < -6 ? "l" : "";
      if (Math.abs(dx) >= DASH_DRAG) { const dir = dx > 0 ? 1 : -1; pd = null; if (dash(n, dir)) { sfx("whoosh"); buzz("light"); } else sfx("bad"); } });
    const end = (e: PointerEvent) => { if (pd && e.pointerId === pd.id) pd = null; pad.dataset.side = ""; };
    pad.addEventListener("pointerup", end); pad.addEventListener("pointercancel", end); }
  if (import.meta.env.DEV) (window as unknown as { __scavPos?: () => { x: number; y: number } }).__scavPos = () => { const r = cv.getBoundingClientRect(); return { x: X(n.px) + r.left, y: gy(n.py) + r.top - 9 * sc() }; };   // yalnız geliştirmede
  /** Düğümün ekrandaki yeri: sen gövdenin ortasında, fıçı ve su yerde, düşman gövdesinde. */
  const dugumEkran = (d: Dugum) => ({ x: X(d.x), y: d.cins === "ben" ? gy(n.py) - 9 * sc() : gy(d.y / KAT_BIRIM) - (d.cins === "dusman" ? 6 : 3) * sc() });
  const bagDugumu = (p: { x: number; y: number }) => scavDugumler(n).map(q => { const o = dugumEkran(q); return { q, d: Math.hypot(o.x - p.x, o.y - p.y) }; }).filter(o => o.d < Math.max(30, 8 * sc())).sort((a, b) => a.d - b.d)[0]?.q;
  cv.addEventListener("pointerdown", e => {
    const bagVar = cevreAcik(s) && !!(n.spell || n.spell2) && n.phase === "play" && !paused;
    if (bagVar) { const r = cv.getBoundingClientRect(); dokun = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top }; try { cv.setPointerCapture(e.pointerId); } catch { /* yok */ } }
    if (n.phase !== "play" || paused || n.climbing) return; const r = cv.getBoundingClientRect(); const cx = X(n.px) + r.left, cy = gy(n.py) + r.top; const hh = 20 * sc();
    if (Math.abs(e.clientX - cx) > Math.max(40, 7 * sc()) || e.clientY < cy - hh * 1.15 || e.clientY > cy + 20) return;
    dragD = { id: e.pointerId, sx: e.clientX, side: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { /* yok */ }
  });
  cv.addEventListener("pointermove", e => {
    if (!dragD || e.pointerId !== dragD.id) return; const dx = e.clientX - dragD.sx; dragD.side = dx > 6 ? 1 : dx < -6 ? -1 : 0;
    if (Math.abs(dx) >= DASH_DRAG) { const dir = dx > 0 ? 1 : -1; dragD = null; if (dash(n, dir)) { sfx("whoosh"); buzz("light"); } else sfx("bad"); }
  });
  const dragEnd = (e: PointerEvent) => {
    const dk = dokun; dokun = null;
    if (dk && dk.id === e.pointerId && e.type !== "pointercancel") {   // kısa dokunuş: bağ için iki şeye sırayla dokun
      const rc = cv.getBoundingClientRect(); const p = { x: e.clientX - rc.left, y: e.clientY - rc.top };
      if (Math.hypot(p.x - dk.x, p.y - dk.y) < 12) {
        const say = (t: string) => { tip.hidden = false; tip.textContent = t; setTimeout(() => { if (!bagSec) tip.hidden = true; }, 1600); };
        const buz = n.spell?.kind === "buz" || n.spell2?.kind === "buz";
        const r = bagDokun(bagSec, bagDugumu(p), buz ? "buz" : "ates"); bagSec = undefined; last = performance.now();
        if (r.k === "sec") { bagSec = r.id; dragD = null; tip.hidden = false; tip.textContent = _t("Isı nereye aksın? Gideceği şeye dokun."); sfx("tap"); return; }
        if (r.k === "kur") { const k = scavBagKur(s, n, r.a, r.b); if (k.ok) { sfx("perfect"); buzz("light"); say(_t("Bağ kuruldu: sıradaki büyün çevreden çeker.")); } else { sfx("bad"); say(k.neden); } return; }
        if (r.k === "birak") { tip.hidden = true; sfx("tap"); return; }
        tip.hidden = true;
      }
    }
    if (dragD && e.pointerId === dragD.id) dragD = null; };
  cv.addEventListener("pointerup", dragEnd); cv.addEventListener("pointercancel", dragEnd);
  const bagEl = el.querySelector<HTMLElement>("#scPause")!;
  let bagSel = "";
  function showBag() {
    paused = true; bagEl.hidden = false; stickReset(); sfx("page");
    const cells: { id: string; c: number }[] = []; for (const [id, c] of Object.entries(n.bag)) for (let left = c; left > 0; left -= STACK) cells.push({ id, c: Math.min(STACK, left) });
    const grid = Array.from({ length: n.bagCap }, (_, i) => { const ce = cells[i]; return ce ? `<button class="cell ${bagSel === ce.id ? "sel" : ""}" data-bag="${ce.id}" aria-label="${esc(itemInfo(cfg, ce.id).name)}">${itemPic(ce.id, 36)}${ce.c > 1 ? `<span class="cell-n">${ce.c}</span>` : ""}</button>` : `<div class="cell empty"></div>`; }).join("");
    const sel = bagSel && n.bag[bagSel] ? bagSel : ""; const near = groundNear(n);
    bagEl.innerHTML = _t`<p class="hand" style="margin:0;font-size:26px">Çanta <span class="muted">${bagUsed(n)}/${n.bagCap}</span></p>
      <div class="grid bag-grid">${grid}</div>
      ${sel ? _t`<div class="choice bagrow">${itemPic(sel, 40)}<b>${esc(itemInfo(cfg, sel).name)} ×${n.bag[sel]}</b><button class="btn small red" data-drop="${sel}">Yere at</button></div>` : _t`<p class="tiny muted" style="margin:0">Bir eşyaya dokun; yere atıp yer açabilirsin. Atılan eşya burada durur, çanta boşalınca geri alırsın.</p>`}
      ${near.length ? _t`<p class="tiny muted" style="margin:0">Yerde (yanında):</p>` : ""}${near.map(gi => `<div class="choice bagrow">${itemPic(gi.item, 36)}<b>${esc(itemInfo(cfg, gi.item).name)}</b><button class="btn small" data-take="${gi.id}" ${!canStore(n, gi.item) ? "disabled" : ""}>Al</button></div>`).join("")}
      <button class="choice" data-p="resume"><b>Kapat</b></button>`;
  }
  q("#scHeal").addEventListener("click", e => { if ((e.target as HTMLElement).closest("[data-yem]")) { if (n.phase === "play" && !paused) { if (dropBait(n)) sfx("tap"); else sfx("bad"); } return; } const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-heal]"); if (!b || b.disabled || n.phase !== "play" || paused) return; const r = healRun(cfg, s, n, b.dataset.heal!); if (r.ok) { sfx("good"); buzz("light"); pops.push({ x: n.px, floor: n.floor, t: performance.now(), text: _t`+${r.healed} can`, color: "#9BD36B" }); (q("#scHeal") as HTMLElement).dataset.k = ""; } else sfx("bad"); });
  el.querySelector(".sc-bar")!.addEventListener("click", e => { if ((e.target as HTMLElement).closest("[data-c=bag]") && n.phase === "play" && !paused) showBag(); });
  el.querySelector(".nb-top")!.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-c]"); if (!b || b.dataset.c !== "pause") return;
    paused = true; pauseEl.hidden = false; sfx("page"); stickReset();
    pauseEl.innerHTML = _t`<p class="hand" style="margin:0;font-size:26px">Mola</p><p class="tiny muted" style="margin:0">${n.searched} yer arandı · çantada ${bagItemCount(n)} şey</p>
      <button class="choice" data-p="resume"><b>Devam</b></button><button class="choice" data-p="quit"><b>Pes et</b><span>Çanta gider, kaçarsın.</span></button>`;
  });
  pauseEl.addEventListener("click", e => {
    const bg2 = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-bag]"); if (bg2) { bagSel = bg2.dataset.bag!; sfx("tap"); showBag(); return; }
    const tk = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-take]"); if (tk) { if (pickGround(n, +tk.dataset.take!) === "ok") sfx("coin"); else sfx("bad"); showBag(); return; }
    const dr = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-drop]"); if (dr) { dropBag(n, dr.dataset.drop!); sfx("tap"); showBag(); return; }
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-p]"); if (!b) return;
    if (b.dataset.p === "resume") { paused = false; pauseEl.hidden = true; last = performance.now(); } else { paused = false; pauseEl.hidden = true; n.phase = "over"; n.result = "dead"; }
  });

  /* ---------- döngü ---------- */
  function end() {
    kalp(null);
    if (ended) return; ended = true; cancelAnimationFrame(raf); window.removeEventListener("resize", layout); ro.disconnect(); harabeAudio(false); void lockPortrait();
    const r = finishScav(cfg, s, n); persist(); sfx(r.result === "exit" ? "win" : "lose"); setTimeout(() => { el.remove(); onEnd(r); }, 350);
  }
  const loop = (now: number) => {
    etkiCiz(oyuncuEtkileri({ yaniyor: !n.climbing && !!zoneAt(n, n.px, n.floor, "ates") }));
    const real = Math.min(0.1, (now - last) / 1000); last = now;
    if (!paused && !bagSec && n.phase === "play") stepScav(n, real);
    harabeSteps(!paused && n.moving && !n.climbing);
    popFx(); shake = Math.max(0, shake - 0.5);
    if (n.phase === "over") { end(); return; }
    kalp(n.hp / n.maxHp);
    draw(now); hud(); raf = requestAnimationFrame(loop);
  };
  layout(); void lockLandscape(); harabeAudio(true, site.foes.includes("kurt")); tip.hidden = false; tip.textContent = _t`${site.name}. Bekçiler uyuyor; yaklaşırsan uyanırlar. Kutunun yanında dur: kendiliğinden arar.`; setTimeout(() => { tip.hidden = true; }, 4500);
  raf = requestAnimationFrame(loop); void itemPic; void walkT;
}

/** İlk girişte öğüt, sonra ekran. */
export function openScavHub(...a: Parameters<typeof openScavHubInner>) { withGuide("harabe", a[1], () => openScavHubInner(...a)); }
