import { _t } from "../i18n";
import { etkiHudBagla } from "./etki-hud";
import { oyuncuEtkileri } from "../engine/etkiler";
import { siegeDugumler, siegeBagKur, siegeBagDenetle, siegeTur, type SiegeSpell } from "../engine/siege";
import { cevreAcik, bagSiniri, CINS, kalan, bagDokun, isiYonu } from "../engine/bag";
import { bagCizgisi, dugumHalkasi, cevreNesnesi, cekisEkle, cekisCiz, type Cekis } from "./bag-ciz";
import { yetenekVar } from "../engine/buyugelisim";
// Kuşatma ekranı: gerçek zamanlı savunma. Kurulum: parmakla barikat çek, köpeği yerleştir.
// Savaş: kendinden geriye çekip bırak → ok; büyüye dokun, sonra hedefe dokun → büyü (dolma süreli).
// Dalga aralarında dinlen, kazık ekle.
import { withGuide } from "./guide";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import {
  type Siege, type SiegeDef, ARENA, PLAYER_R, BARRICADE_MAX_LEN, createSiege, placeBarricade, removeBarricade, placePet,
  startWave, step, shoot, canShoot, siegeSpells, cast, restBetween, finishSiege, spellAim, castThrow, castWall, THROW_RANGE, wallLen,
} from "../engine/siege";
import { ENEMIES } from "../content/world";
import { geceAdim, geceDalgaBaslat, geceSec, gecePerk, type GeceKosu } from "../engine/gece";
import type { GainReport } from "../engine/progression";
import { artUrl } from "./art";
import { esc } from "./sketch";
import { sfx, buzz, buyuSesi, atisSesi, kalp } from "./feel";
import { ekranYon } from "../engine/ses";
import { quad, drawQuad, walkFrame, gait } from "./anim";
import { chainFx, skyFx, drawBolt, drawImpact, impact, type BoltFx, type Impact, type Pt } from "./lightning";
import { castDrawPrompt } from "./gesture-view";
import { drawFlames, drawEmbers, type Ember } from "./fire-fx";
import { kazikCiz } from "./kazik-ciz";
import { BOYALI, boyaEkle, boyaCiz, ucusEkle, ucusCiz, type Boya, type Ucus } from "./spell-paint";
import { SPELL_FX } from "../engine/magic";
import { fxKind, buyuRenk } from "../engine/spellfx";
import { settings } from "./settings";
import { skillEase } from "../engine/timing";
import { cizimDeneyi, cizimdenBuyu, cizimIsaretleri, kadimHemen, kadimDiziler } from "../engine/synthesis";

const CX = ARENA.w / 2, CY = ARENA.h / 2;
const imgCache = new Map<string, HTMLImageElement | null>();
const img = (key: string) => { if (!imgCache.has(key)) { const u = artUrl(key); imgCache.set(key, u ? Object.assign(new Image(), { src: u }) : null); } const i = imgCache.get(key)!; return i && i.complete && i.naturalWidth ? i : null; };

function openSiegeInner(cfg: Config, s: GameState, def: SiegeDef, seed: number, onEnd: (won: boolean, gains: GainReport, heroes: string[]) => void, persist: () => void, called: string[] = [], gece?: { kosu: GeceKosu; bitti: () => void }) {
  const sg: Siege = gece ? gece.kosu.sg : createSiege(cfg, s, def, seed, called);
  const el = document.createElement("div"); el.className = gece ? "siege gece-arena" : "siege"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kuşatma"));
  el.innerHTML = `<div class="siege-top"><div class="siege-title hand"></div><div class="siege-bars"><div class="gb"><div class="gf" id="sgHp" style="background:var(--red)"></div></div><div class="gb"><div class="gf" id="sgMana" style="background:var(--blue)"></div></div></div></div>
    <div class="siege-stage"><canvas></canvas></div><div class="siege-panel"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas")!; const stage = el.querySelector<HTMLElement>(".siege-stage")!; const panel = el.querySelector<HTMLElement>(".siege-panel")!;
  const g = cv.getContext("2d")!; const etkiCiz = etkiHudBagla(stage);
  let scale = 4, ox = 0, oy = 0;
  const layout = () => {
    const r = stage.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + "px"; cv.style.height = r.height + "px";
    scale = Math.min(r.width / ARENA.w, r.height / ARENA.h); ox = (r.width - ARENA.w * scale) / 2; oy = (r.height - ARENA.h * scale) / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const toArena = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale }; };
  const X = (x: number) => ox + x * scale, Y = (y: number) => oy + y * scale;

  const lbolts: BoltFx[] = []; const limpacts: Impact[] = []; const boyalar: Boya[] = []; const ucuslar: Ucus[] = []; const cekisler: Cekis[] = []; let wflash = 0;
  let bowSwing = 0; let lastShotRight = false;
  const streaks: { x1: number; y1: number; x2: number; y2: number; t: number }[] = [];
  let armed: string | null = null; let petMode = false;
  // çevre bağı kurarken: ilk dokunulan düğüm; kurarken zaman durur (engine/bag.ts)
  // çevre bağı: büyü avuçtayken iki şeye sırayla dokununca kurulur (engine/bag.ts bagDokun); bağ düğmesi yok
  let bagSec: string | undefined; let basis: { x: number; y: number } | null = null;   // önce dokunulan şey; parmağın indiği yer
  const yesil = (x: SiegeSpell) => x.ok || (x.reason === _t("Mana yok") && cevreAcik(s));   // manan yetmese de seçilir: bağ kurarsan çevreden çeker
  const bagNotu = (id: string) => !cevreAcik(s) ? "" : bagSec ? _t(" Isı nereye aksın? Gideceği şeye dokun.") : sg.ag?.baglar.length && siegeSpells(cfg, s, sg).find(x => x.id === id)?.cevre ? _t(" Çevreden ×2.") : isiYonu(siegeTur(id)) === "disari" ? _t(" Bağ: sana, sonra ağaca dokun.") : _t(" Bağ: ağaca, sonra sana dokun.");
  // büyü avuçtayken zaman durur: uygulayana ya da vazgeçene kadar kurtlar kıpırdamaz
  let aimDrag: { x: number; y: number; cx: number; cy: number; pts: [number, number][] } | null = null;
  const arm = (id: string | null) => { if (!id && sg.ag) sg.ag.baglar = []; bagSec = undefined; armed = id; aimDrag = null; frozen = !!id; if (!id) last = performance.now(); }; let drag: { x: number; y: number; cx: number; cy: number; bow: boolean } | null = null;
  const pops: { x: number; y: number; t: number; text: string; color: string; big?: boolean }[] = []; let shake = 0, flash = 0, swing = 0;
  const cs = getComputedStyle(document.documentElement); const C = (n: string) => cs.getPropertyValue(n).trim();

  /* ---------- panel ---------- */
  function renderPanel() {
    const t = el.querySelector<HTMLElement>(".siege-title")!;
    t.textContent = gece ? (sg.phase === "build" ? _t("Sonsuz gece · hazırlık") : _t`Sonsuz gece · dalga ${sg.phase === "fight" ? sg.wave + 1 : sg.wave} · ${sg.stats.kills} av`) : `${def.name} · ${sg.phase === "build" ? _t("hazırlık") : _t`dalga ${Math.min(sg.wave + 1, def.waves.length)}/${def.waves.length}`}`;
    if (gece && sg.phase === "rest" && gece.kosu.secenek?.length) {
      // dalga arası: üç güçlenmeden biri (engine/gece.ts)
      panel.innerHTML = _t`<p class="hand green" style="margin:0">${sg.wave}. dalga geride kaldı. Birini seç:</p>` + `<div class="gece-perkler">${gece.kosu.secenek.map(id => { const p = gecePerk(cfg, id)!; return `<button class="btn gece-perk" data-perk="${id}"><b class="hand">${esc(p.ad)}</b><small>${esc(p.metin)}</small></button>`; }).join("")}</div>`;
      return;
    }
    if (sg.phase === "build" || sg.phase === "rest") {
      const restCard = gece ? (sg.phase === "rest" ? _t`<p class="hand green" style="margin:0">Soluklan: can ve mana biraz toparlanır. Kazıklarını yeniden diz.</p>` : _t`<p class="hand" style="margin:0">Gece bitmez. Ne kadar dayanabilirsin?</p>`) : sg.phase === "rest" ? _t`<p class="hand green" style="margin:0">Dalga ${sg.wave}/${def.waves.length} geride kaldı. Soluklan: can, mana ve barikatlar biraz toparlandı, bir kazık daha var.</p>` : "";
      panel.innerHTML = _t`${restCard}<p class="tiny" style="margin:0">${petMode ? _t("Karabaş'ın bekleyeceği yere dokun.") : _t("Barikatı sürükleyerek çiz; dokunursan kalkar.")}</p>
        <div class="row"><span class="hand">Kazık: <b>${sg.budget}</b></span>${sg.pet ? _t`<button class="btn small ${petMode ? "primary" : ""}" data-s="pet">Karabaş'ı yerleştir</button>` : ""}
        <span style="flex:1"></span>${gece ? _t`<button class="btn small" data-s="birak">Bırak</button>` : ""}<button class="btn primary" data-s="go">${sg.phase === "rest" ? _t("Sonraki dalga") : gece ? _t("Gece başlasın") : _t("Savaşı başlat")}</button></div>`;
      return;
    }
    if (sg.phase === "fight") {
      const sp = siegeSpells(cfg, s, sg); const bow = canShoot(s, sg);
      // zamanlama oyunları açıksa büyü burada da aklından çizilir; düğmeler yalnız dolma süresini gösterir
      const drawMode = (settings().timing || !!gece) && s.knownElements.length > 0;   // sonsuz gecede büyü hep çizilir
      const armedName = armed ? sp.find(x => x.id === armed)?.name ?? "" : "";
      if (drawMode) {
        panel.innerHTML = _t`<div class="row"><button class="btn small blue" data-s="draw" ${sg.mana >= 3 || cevreAcik(s) ? "" : "disabled"}>Büyü çiz · mana ${Math.floor(sg.mana)}</button>${armed ? _t`<span class="hand">${esc(armedName)}</span><button class="btn small" data-s="disarm">Vazgeç</button>${sg.ag?.baglar.length || bagSec ? _t`<button class="btn small" data-s="coz" style="color:#7A2E1A">Bağı çöz</button>` : ""}` : ""}</div>
          ${armed ? `<p class="tiny" style="margin:0"><b>${spellAim(armed) === "wall" ? _t("Duvarı haritaya çiz: parmağını sürükle, bırak.") : spellAim(armed) === "throw" ? _t("Kahramandan gitmesini istediğin yere doğru ileri sürükle, bırak.") : _t("Hedefe dokun.")}</b>${bagNotu(armed)}</p>` : ""}
          <div class="siege-spells">${sp.map(x => `<span class="spell-btn off ${armed === x.id ? "on" : ""}" data-spell-cd="${x.id}"><span class="cdf" data-cd="${x.id}" style="height:${x.left > 0 ? (x.left / x.cd) * 100 : 0}%"></span><b>${esc(x.name)}</b><small>${x.left > 0 ? "doluyor" : !x.ok && x.reason && x.reason !== _t("Mana yok") ? esc(x.reason) : x.cevre ? _t("çevreden ×2") : _t`${x.mana} mana`}</small></span>`).join("")}</div>
          <p class="tiny" style="margin:0">${bow === _t("Yayın yok") ? _t("Yanına gelene kılıcınla kendin vurursun.") : _t`Ok: kendinden geriye doğru çek, bırak (${s.inventory.ok ?? 0} ok).`} Büyü çizerken zaman durur.</p>`;
        return;
      }
      panel.innerHTML = `${armed && (sg.ag?.baglar.length || bagSec) ? `<div class="row">${sg.ag?.baglar.length || bagSec ? _t`<button class="btn small" data-s="coz" style="color:#7A2E1A">Bağı çöz</button>` : ""}</div>` : ""}<div class="siege-spells">${sp.map(x => `<button class="spell-btn ${armed === x.id ? "on" : ""}" data-spell="${x.id}" ${yesil(x) ? "" : "disabled"}><span class="cdf" data-cd="${x.id}" style="height:${x.left > 0 ? (x.left / x.cd) * 100 : 0}%"></span><b>${esc(x.name)}</b><small>${!x.ok && x.reason && x.reason !== _t("Mana yok") && x.reason !== _t("Doluyor") ? esc(x.reason) : x.cevre ? _t("çevreden ×2") : _t`${x.mana} mana`}</small></button>`).join("") || _t`<span class="muted tiny">Büyün yok.</span>`}</div>
        <p class="tiny" style="margin:0">${armed ? (spellAim(armed) === "wall" ? _t("Duvarı haritaya çiz.") : spellAim(armed) === "throw" ? _t("Kahramandan ileri sürükle, bırak.") : _t("Hedefe dokun.")) + bagNotu(armed) : bow === _t("Yayın yok") ? _t("Yanına gelene kılıcınla kendin vurursun. (Yay pazarda satılır.)") : _t`Ok: kendinden geriye doğru çek, bırak (${s.inventory.ok ?? 0} ok). Yanına geleni kılıçla kendin vurursun.`}</p>`;
      return;
    }
  }
  function refreshCooldowns() {
    if (sg.phase !== "fight") return;
    for (const x of siegeSpells(cfg, s, sg)) {
      const b = panel.querySelector<HTMLButtonElement>(`[data-spell="${x.id}"]`);
      if (b) b.disabled = !yesil(x);
      const f = panel.querySelector<HTMLElement>(`[data-cd="${x.id}"]`); if (f) f.style.height = `${x.left > 0 ? (x.left / x.cd) * 100 : 0}%`;
    }
  }
  panel.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || b.disabled) return;
    if (b.dataset.s === "pet") { petMode = !petMode; renderPanel(); return; }
    if (b.dataset.s === "birak" && gece) { sg.hp = 0; sg.phase = "lost"; return; }
    if (b.dataset.perk && gece) { if (geceSec(cfg, gece.kosu, b.dataset.perk)) { sfx("perfect"); buzz("medium"); } renderPanel(); return; }
    if (b.dataset.s === "go") { if (gece) geceDalgaBaslat(gece.kosu); else { if (sg.phase === "rest") restBetween(s, sg); startWave(sg); } petMode = false; sfx("beat"); buzz("medium"); renderPanel(); return; }
    if (b.dataset.spell) { arm(armed === b.dataset.spell ? null : b.dataset.spell); sfx("tap"); renderPanel(); }
    if (b.dataset.s === "disarm") { arm(null); sfx("tap"); renderPanel(); }
    if (b.dataset.s === "coz") { if (sg.ag) sg.ag.baglar = []; bagSec = undefined; sfx("tap"); renderPanel(); }
    if (b.dataset.s === "draw") void drawSpell();
  });
  /** Büyüyü çiz: zaman durur; dizi bir büyü ederse ve dolmuşsa hedefe dokunulur. Uymazsa söner, biraz mana yanar. */
  async function drawSpell() {
    if (sg.phase !== "fight" || frozen) return;
    frozen = true; armed = null; aimDrag = null;
    const allowed = cizimIsaretleri(cfg, s);
    const res = await castDrawPrompt(stage, { allowed, ease: skillEase(s, "odak"), limitMs: 9000, kadim: { hemen: r => kadimHemen(cfg, s, r), dugme: kadimDiziler(cfg, s).length > 0 } });
    frozen = false; last = performance.now();
    const say = (t: string, c = C("--ink-soft")) => pops.push({ x: CX, y: CY - 14, t: performance.now(), text: t, color: c });
    if (!res) { renderPanel(); return; }
    const r = cizimdenBuyu(cfg, s, res.runes);
    if (!r.ok) { sg.mana = Math.max(0, sg.mana - 3); say(_t("Söndü")); sfx("bad"); renderPanel(); return; }
    const dk = cizimDeneyi(s, r.spellId);
    if (dk.tutmadi) { sg.mana = Math.max(0, sg.mana - 3); persist(); say(dk.tutmadi); sfx("bad"); renderPanel(); return; }
    if (dk.yeni) { say(_t`Yeni büyü: ${cfg.spell.get(r.spellId!)!.name}!`, C("--blue")); sfx("perfect"); buzz("heavy"); persist(); }
    const x = siegeSpells(cfg, s, sg).find(q => q.id === r.spellId);
    if (!x) { say(_t("Ustalığın yetmiyor")); sfx("bad"); renderPanel(); return; }
    if (!yesil(x)) { say(x.reason ?? _t("Olmadı")); sfx("bad"); renderPanel(); return; }
    arm(x.id); sfx("spark"); renderPanel();
  }

  /* ---------- dokunma ---------- */
  cv.addEventListener("pointerdown", e => {
    const p = toArena(e); cv.setPointerCapture(e.pointerId);
    if (sg.phase === "fight") {
      if (armed) {
        if (cevreAcik(s)) { basis = p; if (spellAim(armed) !== "at") aimDrag = { x: p.x, y: p.y, cx: p.x, cy: p.y, pts: [[p.x, p.y]] }; return; }   // dokunuş mu atış mı, parmak kalkınca anlaşılır
        if (spellAim(armed) === "at") { if (cast(cfg, s, sg, armed, p.x, p.y)) buzz("medium"); arm(null); renderPanel(); return; }
        aimDrag = { x: p.x, y: p.y, cx: p.x, cy: p.y, pts: [[p.x, p.y]] }; return;
      }
      if (Math.hypot(p.x - CX, p.y - CY) < 18) drag = { x: p.x, y: p.y, cx: p.x, cy: p.y, bow: true };
      return;
    }
    if (sg.phase === "build" || sg.phase === "rest") {
      if (petMode) { placePet(sg, p.x, p.y); petMode = false; sfx("tap"); renderPanel(); return; }
      const hit = sg.barricades.find(b => b.kind === "kazik" && distSeg(p.x, p.y, b) < 2.5);
      if (hit) { removeBarricade(sg, hit.id); sfx("tap"); renderPanel(); return; }
      drag = { x: p.x, y: p.y, cx: p.x, cy: p.y, bow: false };
    }
  });
  const bagDugumu = (p: { x: number; y: number }) => siegeDugumler(sg).map(q => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) })).filter(o => o.d < 9).sort((a, b) => a.d - b.d)[0]?.q;
  cv.addEventListener("pointermove", e => { const p = toArena(e); if (aimDrag) { aimDrag.cx = p.x; aimDrag.cy = p.y; const l = aimDrag.pts[aimDrag.pts.length - 1]; if (Math.hypot(p.x - l[0], p.y - l[1]) > 1.5 && aimDrag.pts.length < 200) aimDrag.pts.push([p.x, p.y]); return; } if (!drag) return; drag.cx = p.x; drag.cy = p.y; });
  const up = (e: PointerEvent) => {
    if (basis && armed) {   // kısa dokunuş: bağ için iki şeye sırayla dokun (engine/bag.ts bagDokun)
      const p = toArena(e); const b0 = basis; basis = null; const say = (t: string, c = C("--ink-soft")) => pops.push({ x: p.x, y: p.y - 6, t: performance.now(), text: t, color: c });
      if (e.type === "pointercancel") { aimDrag = null; return; }
      if (Math.hypot(p.x - b0.x, p.y - b0.y) < 3) {
        const r = bagDokun(bagSec, bagDugumu(p), siegeTur(armed)); bagSec = undefined;
        if (r.k !== "yok") { aimDrag = null;
          if (r.k === "sec") { bagSec = r.id; sfx("tap"); }
          else if (r.k === "kur") { const k = siegeBagKur(s, sg, r.a, r.b); if (k.ok) { sfx("perfect"); buzz("light"); say(_t("Bağ kuruldu"), "#7A2E1A"); } else { sfx("bad"); say(k.neden, C("--red")); } }
          else sfx("tap");
          renderPanel(); return; }
      }
      if (spellAim(armed) === "at") { if (cast(cfg, s, sg, armed, p.x, p.y)) buzz("medium"); arm(null); renderPanel(); return; }
    }
    if (aimDrag && armed) {
      const a = aimDrag; aimDrag = null; const id = armed;
      if (spellAim(id) === "wall") {
        const r = castWall(cfg, s, sg, id, a.x, a.y, a.cx, a.cy, a.pts);
        if (r.ok) { buzz("medium"); arm(null); } else pops.push({ x: a.cx, y: a.cy, t: performance.now(), text: r.reason ?? "", color: C("--red") });
      } else {
        if (Math.hypot(a.cx - CX, a.cy - CY) < 4) { pops.push({ x: CX, y: CY - 8, t: performance.now(), text: _t("İleri doğru sürükle"), color: C("--ink-soft") }); return; }
        if (castThrow(cfg, s, sg, id, a.cx, a.cy)) { buzz("medium"); arm(null); }
      }
      renderPanel(); return;
    }
    if (!drag) return; const d = drag; drag = null;
    if (d.bow) {
      const dx = d.cx - CX, dy = d.cy - CY, L = Math.hypot(dx, dy);
      if (L > 4) { const r = canShoot(s, sg); if (r) { pops.push({ x: CX, y: CY - 8, t: performance.now(), text: r, color: C("--ink-soft") }); return; }
        if (shoot(s, sg, Math.atan2(-dy, -dx), Math.min(1, L / 20))) { sfx("ok"); buzz("light"); bowSwing = performance.now() + 180; lastShotRight = Math.cos(Math.atan2(-dy, -dx)) > 0; renderPanel(); } }
      return;
    }
    const r = placeBarricade(s, sg, d.x, d.y, d.cx, d.cy);
    if (r.ok) { sfx("thunk"); buzz("light"); } else if (Math.hypot(d.cx - d.x, d.cy - d.y) > 2) pops.push({ x: d.cx, y: d.cy, t: performance.now(), text: r.reason ?? "", color: C("--red") });
    renderPanel();
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const distSeg = (px: number, py: number, b: { x1: number; y1: number; x2: number; y2: number }) => { const vx = b.x2 - b.x1, vy = b.y2 - b.y1, L2 = vx * vx + vy * vy || 1; const t = Math.max(0, Math.min(1, ((px - b.x1) * vx + (py - b.y1) * vy) / L2)); return Math.hypot(px - b.x1 - vx * t, py - b.y1 - vy * t); };

  /* ---------- çizim ---------- */
  const ground = def.ground === "kar" ? ["#EEF1F3", "#C9D3DC"] : def.ground === "tas" ? ["#D8D0BE", "#A9A08C"] : ["#D9D6A6", "#A8A86E"];
  function drawGround(w: number, h: number) {
    g.fillStyle = C("--paper"); g.fillRect(0, 0, w, h);
    g.fillStyle = ground[0]; g.fillRect(X(0), Y(0), ARENA.w * scale, ARENA.h * scale);
    g.strokeStyle = ground[1]; g.lineWidth = 1; g.globalAlpha = 0.6;
    for (let i = 0; i < 90; i++) { const x = (i * 37.7) % ARENA.w, y = (i * 61.3) % ARENA.h; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + 1), Y(y - 1.8)); g.stroke(); }
    g.globalAlpha = 1;
    const v = g.createRadialGradient(X(CX), Y(CY), scale * 20, X(CX), Y(CY), scale * 80); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(42,39,34,.25)"); g.fillStyle = v; g.fillRect(X(0), Y(0), ARENA.w * scale, ARENA.h * scale);
  }
  function figure(key: string | null, x: number, y: number, h: number, faceRight: boolean, filter = "none", alpha = 1) {
    const im = key ? img(key) : null; if (!im) return false;
    const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha = alpha; g.translate(X(x), Y(y)); if (faceRight) g.scale(-1, 1); g.filter = filter;
    g.drawImage(im, -w * scale / 2, -h * scale * 0.85, w * scale, h * scale); g.restore(); return true;
  }
  const embers: Ember[] = [];
  function draw(now: number) {
    const r = stage.getBoundingClientRect(); g.save();
    if (shake > 0) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawGround(r.width, r.height);
    // çevre: ağaç, ot, yalak, kaya; donmuş olan kırağılı, tükenen soluk
    for (const d of sg.cevre ?? []) cevreNesnesi(g, d.cins, X(d.x), Y(d.y), scale, !!sg.donmus?.includes(d.id), !!sg.ag && kalan(sg.ag, d) <= 0, !!sg.kurumus?.includes(d.id));
    // çamur lekesi; alev: kavrulmuş toprak, sıcak hale, titreşen alev dilleri (altıgen savaştaki mürekkep alevlerin kardeşi)
    for (const z of sg.zones) if (z.kind !== "ates") { const gr = g.createRadialGradient(X(z.x), Y(z.y), 0, X(z.x), Y(z.y), z.r * scale); gr.addColorStop(0, "rgba(110,85,50,.55)"); gr.addColorStop(1, "rgba(110,85,50,0)"); g.fillStyle = gr; g.beginPath(); g.arc(X(z.x), Y(z.y), z.r * scale, 0, 7); g.fill(); }
    sg.zones.forEach((z, i) => { if (z.kind === "ates") drawFlames(g, embers, X(z.x), Y(z.y), z.r * scale * 1.05, i * 13 + Math.round(z.x * 7), now, Math.min(1, z.t)); });
    // ısı bağları ve (bağ kurarken) bağlanabilen şeylerin halkaları
    { siegeBagDenetle(sg); const dg = siegeDugumler(sg); const bul = (id: string) => dg.find(q => q.id === id);
      for (const b of sg.ag?.baglar ?? []) { const a = bul(b.a), c = bul(b.b); if (a && c) bagCizgisi(g, X(a.x), Y(a.y) - scale * 2, X(c.x), Y(c.y) - scale * 2, now, Math.max(0.8, scale / 4)); }
      if (armed && cevreAcik(s)) for (const d of dg) if (d.cins !== "ben" && (d.cins !== "dusman" || bagSiniri(s) >= 3)) dugumHalkasi(g, X(d.x), Y(d.y), scale * 6, CINS[d.cins].tur, now, d.id === bagSec);
      const bs = bagSec ? bul(bagSec) : undefined; if (bs) dugumHalkasi(g, X(bs.x), Y(bs.y), scale * 6, CINS[bs.cins].tur, now, true); }
    // barikatlar: kazıklar merkezden (senden) dışa eğik; çizim nöbetle ortak (ui/kazik-ciz.ts)
    for (const b of [...sg.barricades].sort((p, q) => (p.y1 + p.y2) - (q.y1 + q.y2))) { const mx = (b.x1 + b.x2) / 2 - CX, my = (b.y1 + b.y2) / 2 - CY, od = Math.hypot(mx, my) || 1;
      kazikCiz(g, X(b.x1), Y(b.y1), X(b.x2), Y(b.y2), mx / od, my / od, scale, b.hp / b.max, b.id, b.kind === "buz"); }
    if (drag && !drag.bow) { { const L = Math.hypot(drag.cx - drag.x, drag.cy - drag.y); if (L >= 4) { const k = L > BARRICADE_MAX_LEN ? BARRICADE_MAX_LEN / L : 1; const ex = drag.x + (drag.cx - drag.x) * k, ey = drag.y + (drag.cy - drag.y) * k; const mx = (drag.x + ex) / 2 - CX, my = (drag.y + ey) / 2 - CY, od = Math.hypot(mx, my) || 1; g.save(); g.globalAlpha = 0.55; kazikCiz(g, X(drag.x), Y(drag.y), X(ex), Y(ey), mx / od, my / od, scale, 1, 7); g.restore(); } } g.setLineDash([5, 5]); g.strokeStyle = C("--ink"); g.lineWidth = 2; const L = Math.hypot(drag.cx - drag.x, drag.cy - drag.y); const k = L > BARRICADE_MAX_LEN ? BARRICADE_MAX_LEN / L : 1; g.beginPath(); g.moveTo(X(drag.x), Y(drag.y)); g.lineTo(X(drag.x + (drag.cx - drag.x) * k), Y(drag.y + (drag.cy - drag.y) * k)); g.stroke(); g.setLineDash([]); }
    // köpek
    if (sg.pet) {
      const p = sg.pet; if (sg.phase !== "fight") { g.strokeStyle = C("--blue"); g.setLineDash([3, 4]); g.beginPath(); g.arc(X(p.px), Y(p.py), 16 * scale, 0, 7); g.stroke(); g.setLineDash([]); }
      const pid = s.pet?.id ?? "kopek"; const own = !!artUrl("dusman_" + pid); const pmv = Math.hypot(p.x - p.px, p.y - p.py) > 1 || sg.phase === "fight"; const pq = !p.down && pmv ? quad(`anim_${pid}_yuru`, walkFrame(now, 3, 8)) : null;
      const pf = p.down ? "grayscale(1) opacity(.5)" : own ? "none" : ENEMIES[pid]?.tint ?? "none";
      if (pq) drawQuad(g, pq, X(p.x), Y(p.y), 8 * scale, p.x < CX, pf);
      else if (!figure(own ? "dusman_" + pid : "dusman_kurt", p.x, p.y, 8, false, pf)) { g.fillStyle = "#6B4A2E"; g.beginPath(); g.ellipse(X(p.x), Y(p.y), scale * 2.5, scale * 1.4, 0, 0, 7); g.fill(); }
    }
    // adamlar
    for (const h of sg.helpers) { const tint = ENEMIES["h_" + h.role]?.tint ?? "none"; figure("poz_kahraman_durus", h.x, h.y, 13, h.x < CX, tint);
      g.fillStyle = C("--ink"); g.font = "700 13px Caveat, cursive"; g.textAlign = "center"; g.fillText(h.name.split(" ")[0], X(h.x), Y(h.y) + 10); }
    // düşmanlar
    for (const f of sg.foes) {
      const d = ENEMIES[f.def]; const right = CX > f.x; const h = f.human ? 15 * (d.scale ?? 1) : 9.5 * (d.scale ?? 1);
      const key = f.human ? (artUrl("dusman_" + f.def) ? "dusman_" + f.def : f.atkCd > 1.5 ? "poz_kahraman_vurus" : "poz_kahraman_durus") : (f.atkCd > 1.5 ? "poz_kurt_atilma" : "dusman_kurt");
      const filt = (artUrl("dusman_" + f.def) && f.human) ? "none" : d.tint ?? "none";
      const mv = f.stunT <= 0; const wq = mv && !(f.human && artUrl("dusman_" + f.def)) ? quad(f.human ? "anim_kahraman_yuru" : "anim_kurt_yuru", walkFrame(now, f.id)) : null; const gt = gait(now, f.id, mv && !wq);
      if (wq) drawQuad(g, wq, X(f.x), Y(f.y), h * scale, right, filt, f.flee ? 0.6 : 1);
      else if (!figure(key, f.x, f.y + gt.dy * h * 0.25, h, f.human ? right : right, filt, f.flee ? 0.6 : 1)) { g.fillStyle = "#5E5850"; g.beginPath(); g.arc(X(f.x), Y(f.y), f.r * scale, 0, 7); g.fill(); }
      if (f.burnT > 0) { g.fillStyle = `rgba(240,140,40,${0.5 + Math.sin(now / 60) * 0.3})`; g.beginPath(); g.ellipse(X(f.x), Y(f.y) - h * scale * 0.5, scale * 1.4, scale * 2.6, 0, 0, 7); g.fill(); }
      if (f.stunT > 0) { g.fillStyle = C("--blue"); g.font = `${scale * 3}px serif`; g.fillText("✦", X(f.x), Y(f.y) - h * scale); }
      g.fillStyle = "rgba(234,224,200,.9)"; g.fillRect(X(f.x) - 12, Y(f.y) - h * scale * 0.95, 24, 4); g.fillStyle = C("--red"); g.fillRect(X(f.x) - 12, Y(f.y) - h * scale * 0.95, 24 * Math.max(0, f.hp / f.max), 4);
    }
    // oyuncu
    const pw = drag?.bow ? Math.min(1, Math.hypot(drag.cx - CX, drag.cy - CY) / 20) : 0; const bq = bowSwing > now ? quad("anim_kahraman_yay", 3) : drag?.bow ? quad("anim_kahraman_yay", pw < 0.3 ? 0 : pw < 0.75 ? 1 : 2) : null;
    if (bq) drawQuad(g, bq, X(CX), Y(CY), 17 * scale, drag?.bow ? drag.cx < CX : lastShotRight);
    else if (!figure(swing > now ? "poz_kahraman_vurus" : "poz_kahraman_durus", CX, CY, 17, false)) { g.fillStyle = C("--blue"); g.beginPath(); g.arc(X(CX), Y(CY), PLAYER_R * scale, 0, 7); g.fill(); }
    // tutuşan düşmanın sırtında alev
    for (const f of sg.foes) if (f.hp > 0 && f.burnT > 0) drawFlames(g, embers, X(f.x), Y(f.y) - f.r * scale * 0.9, f.r * scale * 0.9, f.id * 7, now, Math.min(1, f.burnT));
    // ok
    g.strokeStyle = "#5B4630"; g.lineWidth = 2; for (const a of sg.arrows) { const L = Math.hypot(a.vx, a.vy) || 1; g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(a.x - a.vx / L * 4), Y(a.y - a.vy / L * 4)); g.stroke(); }
    if (drag?.bow) {
      const dx = drag.cx - CX, dy = drag.cy - CY, L = Math.hypot(dx, dy); const p = Math.min(1, L / 20);
      g.strokeStyle = C("--ink"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(CX), Y(CY)); g.lineTo(X(drag.cx), Y(drag.cy)); g.stroke();
      g.setLineDash([2, 6]); g.strokeStyle = C("--red"); g.globalAlpha = 0.5 + p * 0.5; g.beginPath(); g.moveTo(X(CX), Y(CY)); g.lineTo(X(CX - dx / (L || 1) * (25 + 45 * p)), Y(CY - dy / (L || 1) * (25 + 45 * p))); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    }
    if (armed) { g.strokeStyle = C("--red"); g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.arc(X(CX), Y(CY), scale * 6, 0, 7); g.stroke(); g.setLineDash([]); }
    // nişan önizlemesi: duvar çizgisi ya da kahramandan ileri ok ve düşeceği yer
    if (armed && aimDrag) {
      const aim = spellAim(armed); const fire = !!SPELL_FX[armed]?.ignite;
      if (aim === "wall") {
        const L = Math.hypot(aimDrag.cx - aimDrag.x, aimDrag.cy - aimDrag.y); const k = L > wallLen(armed) ? wallLen(armed) / L : 1;
        g.strokeStyle = fire ? "rgba(230,110,40,.85)" : "rgba(120,180,220,.9)"; g.lineWidth = scale * 1.6; g.lineCap = "round"; g.setLineDash([6, 4]);
        const yol = yetenekVar(s, armed, "serbest") || yetenekVar(s, armed, "halka");
        g.beginPath();
        if (yol && aimDrag.pts.length > 1) { aimDrag.pts.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); }
        else { g.moveTo(X(aimDrag.x), Y(aimDrag.y)); g.lineTo(X(aimDrag.x + (aimDrag.cx - aimDrag.x) * k), Y(aimDrag.y + (aimDrag.cy - aimDrag.y) * k)); }
        g.stroke(); g.setLineDash([]);
      } else {
        const dx = aimDrag.cx - CX, dy = aimDrag.cy - CY, L = Math.hypot(dx, dy) || 1; const k = Math.min(1, THROW_RANGE / L);
        const tx = CX + dx * k, ty = CY + dy * k; const rr = siegeSpells(cfg, s, sg).find(q => q.id === armed)?.r ?? 6;
        g.strokeStyle = C("--red"); g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(CX), Y(CY)); g.lineTo(X(tx), Y(ty)); g.stroke();
        const ang = Math.atan2(ty - CY, tx - CX); g.beginPath(); g.moveTo(X(tx), Y(ty)); g.lineTo(X(tx) - Math.cos(ang - 0.4) * 12, Y(ty) - Math.sin(ang - 0.4) * 12); g.moveTo(X(tx), Y(ty)); g.lineTo(X(tx) - Math.cos(ang + 0.4) * 12, Y(ty) - Math.sin(ang + 0.4) * 12); g.stroke();
        g.setLineDash([4, 4]); g.globalAlpha = 0.7; g.beginPath(); g.arc(X(tx), Y(ty), rr * scale, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      }
    }
    // atılan büyünün izi
    for (let i = streaks.length - 1; i >= 0; i--) { const t = (now - streaks[i].t) / 260; if (t > 1) { streaks.splice(i, 1); continue; } const st = streaks[i];
      g.strokeStyle = `rgba(240,140,50,${1 - t})`; g.lineWidth = scale * 1.4 * (1 - t * 0.5); g.beginPath(); g.moveTo(X(st.x1), Y(st.y1)); g.lineTo(X(st.x1 + (st.x2 - st.x1) * Math.min(1, t * 2)), Y(st.y1 + (st.y2 - st.y1) * Math.min(1, t * 2))); g.stroke(); }
    drawEmbers(g, embers, now);
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; const k = (now - p.t) / 800; if (k > 1) { pops.splice(i, 1); continue; } if (k < 0) continue; g.globalAlpha = 1 - k; g.fillStyle = p.color; g.font = `700 ${p.big ? 24 : 18}px Caveat, cursive`; g.textAlign = "center"; g.fillText(p.text, X(p.x), Y(p.y) - k * 26); g.globalAlpha = 1; }
    g.restore();
    if (flash > 0) { g.fillStyle = `rgba(158,52,35,${flash * 0.3})`; g.fillRect(0, 0, r.width, r.height); }
    for (let i = lbolts.length - 1; i >= 0; i--) if (!drawBolt(g, lbolts[i], now, Math.max(0.8, scale / 4.5))) lbolts.splice(i, 1);
    for (let i = limpacts.length - 1; i >= 0; i--) if (!drawImpact(g, limpacts[i], now)) limpacts.splice(i, 1);
    boyaCiz(g, boyalar, now); ucusCiz(g, ucuslar, now); cekisCiz(g, cekisler, now, Math.max(1, scale / 4));
    if (wflash > 0) { g.fillStyle = `rgba(210,225,255,${wflash * 0.4})`; g.fillRect(0, 0, r.width, r.height); wflash = Math.max(0, wflash - 0.07); }
    (el.querySelector("#sgHp") as HTMLElement).style.width = `${(sg.hp / sg.maxHp) * 100}%`;
    etkiCiz(oyuncuEtkileri({ kanama: sg.kanama, turla: false }));
    (el.querySelector("#sgMana") as HTMLElement).style.width = `${(sg.mana / Math.max(1, sg.maxMana)) * 100}%`;
  }

  /* ---------- döngü ---------- */
  let last = performance.now(); let raf = 0; let cdTick = 0; let ended = false; let frozen = false;   // frozen: büyü çizilirken zaman durur
  const loop = (now: number) => {
    const dt = (now - last) / 1000; last = now;
    const before = sg.phase; if (!frozen) { if (gece) geceAdim(cfg, gece.kosu, dt); else step(cfg, s, sg, dt); }
    // atılan top kavis çizerek uçar; vuruş motorda top yere inince olur (engine/spellfx.ts ucusSn), görüntü de o an çıkar
    const batch = sg.fx.splice(0);
    for (const f of batch) {
      if (f.k === "ucus") { const tur = fxKind(SPELL_FX[f.spell]); atisSesi(f.fire ? "ates" : tur, f.dur); ucusEkle(ucuslar, X(f.from[0]), Y(f.from[1]) - scale * 4, X(f.x), Y(f.y), buyuRenk(f.spell, tur), f.fire || tur === "ates", now, scale * 1.8, f.dur * 1000, f.guclu); }
      if (f.k === "hit") { pops.push({ x: f.x, y: f.y - 6, t: now, text: `${f.crit ? _t("Kritik! ") : ""}−${f.dmg}`, color: f.by === "kopek" ? C("--green") : f.by === "ates" ? "#C2571E" : f.by === "civi" ? "#7A5A2E" : f.crit ? C("--red") : C("--ink"), big: f.crit }); if (f.by === "kilic") { swing = now + 180; sfx(f.crit ? "crit" : "hit", ekranYon(f.x, ARENA.w)); } else if (f.by === "ok" || f.by === "civi") sfx("hit", ekranYon(f.x, ARENA.w)); }
      // yenen hasar kahramanın üstünden yükselip söner; kanama sessiz akar (bağırma yalnız ısırıkta)
      if (f.k === "hurt") { pops.push({ x: CX, y: CY - 12, t: now, text: `−${f.dmg}`, color: C("--red"), big: !f.kan }); if (f.kan) flash = Math.max(flash, 0.25); else { shake = 8; flash = 1; sfx("hurt"); buzz("medium"); } }
      if (f.k === "combo") pops.push({ x: f.x, y: f.y - 10, t: now, text: f.tag, color: f.tag === _t("Buhar") ? "#7A8A94" : f.tag === _t("Sekti!") ? "#B07A1E" : C("--blue"), big: true });
      if (f.k === "die") sfx("thunk");
      if (f.k === "cekis") { cekisEkle(cekisler, f.yol.map(d => [X(d.x), Y(d.y) - scale * 2] as [number, number]), f.yon, now); buzz("medium"); sfx("perfect"); }
      if (f.k === "bag") { pops.push({ x: Math.max(24, Math.min(76, f.x)), y: f.y - 10, t: now, text: f.metin, color: f.etki === "don" ? "#3C6E8C" : f.etki === "tutus" ? "#C2571E" : f.etki === "kurur" ? "#7A5A2E" : "#2E6486", big: true }); sfx(f.etki === "tutus" ? "fire" : "tap"); }
      if (f.k === "bar" && f.broken) { sfx("clang"); buzz("light"); }
      if (f.k === "cast" && f.from && f.chain) streaks.push({ x1: f.from[0], y1: f.from[1], x2: f.x, y2: f.y, t: now });
      if (f.k === "cast") {
        buyuSesi(f.chain || f.bolt ? "simsek" : fxKind(SPELL_FX[f.spell]), ekranYon(f.x, ARENA.w));
        if (f.chain && f.bolt === "sky") {
          // yıldırım: üstten aşağı, her vurulana ayrı
          const seed = (now | 0) % 9973; const tg: Pt[] = (f.chain.length ? f.chain : [[f.x, f.y] as [number, number]]).map(([x, y]) => [X(x), Y(y) - scale * 3] as Pt);
          const fx = skyFx(tg, -10, seed, now, scale * 6); lbolts.push(...fx.bolts); limpacts.push(...fx.impacts); wflash = 1; }
        else if (f.chain) {
          // zincir şimşek: kahramanın elinden hedeften hedefe
          const pts: Pt[] = [[X(CX), Y(CY) - scale * 8], ...f.chain.map(([x, y]) => [X(x), Y(y) - scale * 4] as Pt)]; const seed = (now | 0) % 9973;
          if (pts.length < 2) pts.push([X(f.x), Y(f.y)]);
          const fx = chainFx(pts, seed, now, scale * 5); lbolts.push(...fx.bolts); limpacts.push(...fx.impacts); wflash = 0.7; }
        else if (f.fire) { limpacts.push(Object.assign(impact(X(f.x), Y(f.y), f.r * scale, (now | 0) % 997, now), { color: "255,150,60" })); }
        else { const tur = fxKind(SPELL_FX[f.spell]);
          if (BOYALI.has(tur) && !f.line) { boyaEkle(boyalar, tur, X(f.x), Y(f.y), f.r * scale, buyuRenk(f.spell, tur), now); if (tur === "kaya" || tur === "kilic") shake = Math.max(shake, 6); }
          else limpacts.push(Object.assign(impact(X(f.x), Y(f.y), f.r * scale * 0.8, (now | 0) % 997, now), { color: tur === "ates" ? "255,150,60" : "150,200,150" })); }
      }
      if (f.k === "takviye") { pops.push({ x: CX, y: CY - 30, t: now, text: f.metin, color: C("--red"), big: true }); sfx("hurt"); buzz("medium"); }
      if (f.k === "kadim") { pops.push({ x: CX, y: CY - 30, t: now, text: f.metin, color: C("--ink"), big: true }); sfx("perfect"); buzz("heavy"); }
      if (f.k === "wave") pops.push({ x: CX, y: CY - 22, t: now, text: _t`Dalga ${f.n}!`, color: C("--red"), big: true });
    }
    shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt * 3);
    if (before === "fight" && sg.phase !== "fight") { renderPanel(); if (sg.phase === "rest") sfx("good"); }
    if ((cdTick += dt) > 0.15) { cdTick = 0; refreshCooldowns(); }
    kalp(sg.phase === "fight" ? sg.hp / sg.maxHp : null);
    draw(now);
    if ((sg.phase === "won" || sg.phase === "lost") && !ended) { ended = true; setTimeout(finish, 900); }
    raf = requestAnimationFrame(loop);
  };
  function finish() {
    kalp(null);
    cancelAnimationFrame(raf); ro.disconnect();
    if (gece) { el.remove(); sfx("lose"); buzz("long"); gece.bitti(); return; }
    const r = finishSiege(cfg, s, sg); persist(); el.remove();
    sfx(r.won ? "win" : "lose"); if (!r.won) buzz("long");
    onEnd(r.won, r.gains, sg.helpers.map(h => h.id));
  }
  const ro = new ResizeObserver(layout); ro.observe(stage);
  layout(); renderPanel(); raf = requestAnimationFrame(loop);
}

/** Sonsuz gece (engine/gece.ts): barikat ekranı, kopya kayıtla; koşu bitince bitti() çağrılır. */
export function openGeceArena(cfg: Config, kosu: GeceKosu, bitti: () => void) {
  openSiegeInner(cfg, kosu.s, kosu.sg.def, kosu.sg.seed, () => {}, () => {}, [], { kosu, bitti });
}

/** İlk girişte öğüt, sonra ekran. */
export function openSiege(...a: Parameters<typeof openSiegeInner>) { withGuide("barikat", a[1], () => openSiegeInner(...a)); }
