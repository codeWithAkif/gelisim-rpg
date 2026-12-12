// Savaşta parmak hareketleri: kurdun üstünden kesik çekmek, atılan kurttan kaçmak,
// büyünün işaretini çizmek, kurdu sürükleyip itmek. Hepsi kısa bir katmanda oynanır, 0–1 kalite döner.
import { _t } from "../i18n";
import { slashScore, dirScore, swipeOf, runeScore, recognize, RUNES, ornekKacis, ornekKesik, type P } from "../engine/gesture";
import { HEDEF_PAY } from "../engine/timing";
import { wolfSketch, esc, WOLF_OUTLINE } from "./sketch";
import { artUrl } from "./art";
import { sfx, buzz } from "./feel";
import { ENEMIES } from "../content/world";

const TAU = Math.PI * 2;

interface Layer { el: HTMLElement; box: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; W: number; H: number; ink: string; red: string; blue: string; green: string; close: (ms?: number) => Promise<void> }
function layer(host: HTMLElement, cls: string, title: string, W: number, H: number, bg = ""): Layer {
  const el = document.createElement("div"); el.className = "qt gx " + cls;
  el.innerHTML = `<div class="qt-box gx-box"><div class="qt-label hand">${title}</div><div class="gx-stage" style="width:${W}px;height:${H}px">${bg}<canvas></canvas></div><div class="qt-result hand"></div></div>`;
  host.appendChild(el);
  const cv = el.querySelector("canvas")!; const dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
  const g = cv.getContext("2d")!; g.scale(dpr, dpr);
  const cs = getComputedStyle(document.documentElement); const v = (n: string) => cs.getPropertyValue(n).trim();
  return { el, box: el.querySelector(".gx-stage")!, cv, g, W, H, ink: v("--ink"), red: v("--red"), blue: v("--blue"), green: v("--green"),
    close: (ms = 560) => new Promise(r => setTimeout(() => { el.remove(); r(); }, ms)) };
}
/** Hasan'ın dersi sırasında oyunun altında kısa bir öğüt. */
function addTip(L: Layer, tip?: string) {
  if (!tip) return; const t = document.createElement("div"); t.className = "gx-tip"; t.textContent = tip;
  L.el.querySelector(".qt-label")!.after(t);
}
/** Gösterimdeki el: işaret parmağı yukarıda, parmak ucu (0,0) noktasında. */
const EL_SVG = `<svg class="gx-el" viewBox="-20 -6 50 68" width="44" height="60" aria-hidden="true"><path d="M-5,5 Q0,-5 5,5 L5,24 Q9,19 13,25 Q17,21 20,27 Q25,24 26,31 L26,44 Q24,57 11,59 L1,59 Q-8,53 -11,42 L-16,31 Q-14,25 -8,30 L-5,35 Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/><path d="M5,24 L5,32 M13,25 L13,32 M20,27 L20,33" stroke="var(--ink)" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
/** İlk kez: oyun durur, bir el doğru hareketi (a'dan b'ye) tekrar tekrar gösterir. Dokununca oyun başlar. */
function showDemo(L: Layer, [a, b]: [P, P], text: string): Promise<void> {
  return new Promise(res => {
    const d = document.createElement("div"); d.className = "gx-demo";
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    d.style.cssText = `--ax:${a.x}px;--ay:${a.y}px;--bx:${b.x}px;--by:${b.y}px`;
    d.innerHTML = `<svg class="gx-demo-yol" width="${L.W}" height="${L.H}" aria-hidden="true">
      <path d="M${a.x},${a.y} L${b.x},${b.y}" pathLength="1" stroke="var(--blue)" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g transform="translate(${b.x},${b.y}) rotate(${ang})"><path d="M-12,-9 L2,0 L-12,9" stroke="var(--blue)" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    </svg><div class="gx-demo-el">${EL_SVG}</div>`;
    // yazı sahnenin altında: el ve yol görünür kalsın
    const alt = document.createElement("div"); alt.className = "gx-demo-alt";
    alt.innerHTML = `<div class="gx-demo-yazi hand"></div><button class="btn primary gx-demo-tamam">${_t("Anladım")}</button>`;
    alt.querySelector(".gx-demo-yazi")!.textContent = text;
    L.box.appendChild(d); L.box.after(alt); sfx("draw");
    let bitti = false;
    const go = (e: Event) => { e.preventDefault(); e.stopPropagation(); if (bitti) return; bitti = true; d.remove(); alt.remove(); res(); };
    d.addEventListener("pointerup", go); alt.addEventListener("pointerup", go);
  });
}
function result(L: Layer, q: number, text: string) {
  const r = L.el.querySelector<HTMLElement>(".qt-result")!; r.textContent = text; r.dataset.q = q >= 0.95 ? "1" : q >= 0.55 ? "g" : "0";
  if (q >= 0.95) { sfx("perfect"); buzz("medium"); } else if (q >= 0.55) sfx("good"); else sfx("bad");
}
/** Parmak izini mürekkep gibi çizer (hızlı yerde ince, yavaşta kalın). */
function inkTrail(g: CanvasRenderingContext2D, pts: P[], color: string, alpha = 1) {
  g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]; const sp = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t);
    g.lineWidth = Math.max(2, 7 - sp * 3); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  g.restore();
}
function track(cv: HTMLCanvasElement, onMove: (pts: P[]) => void, onEnd: (pts: P[]) => void) {
  let pts: P[] | null = null;
  const pos = (e: PointerEvent): P => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); pts = [pos(e)]; onMove(pts); });
  cv.addEventListener("pointermove", e => { if (!pts) return; pts.push(pos(e)); onMove(pts); });
  const up = () => { if (!pts) return; const p = pts; pts = null; onEnd(p); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}
/** Sahne boyu: savaş alanına sığsın (yükseklik/genişlik oranı r). */
const stageSize = (host: HTMLElement, r: number): [number, number] => {
  const W = Math.max(220, Math.min(340, host.clientWidth - 40, (host.clientHeight - 100) / r));
  return [Math.round(W), Math.round(W * r)];
};
/** Kurdu kanvasa çizer (sola bakar, merkez 0,0, genişlik w). */
function drawWolf(g: CanvasRenderingContext2D, w: number, ink: string) {
  const k = w / 200; g.beginPath();
  WOLF_OUTLINE.forEach(([x, y], i) => { const px = (x - 100) * k, py = (y - 80) * k; i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.fillStyle = "#5E5850"; g.fill(); g.strokeStyle = ink; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = "#E9DFC9"; g.beginPath(); g.arc((36 - 100) * k, (50 - 80) * k, 1.8, 0, 7); g.fill();
}
/** Kurdun resmi: görsel varsa o, yoksa eskiz. Sola bakar; zayıf noktalar 0–1 kutu koordinatında. */
/** Düşmanın görseli: kendi görseli (dusman_<tür>), insanlar için kahraman pozunun boyanmış hâli, yoksa kurt. */
export interface FoeArt { url?: string; attack?: string; aspect: number; filter: string; human: boolean; name: string }
export function foeArt(foe = "kurt"): FoeArt {
  const d = ENEMIES[foe] ?? ENEMIES.kurt; const human = d.species === "insan";
  const own = artUrl("dusman_" + foe);
  if (human) return { url: own ?? artUrl("poz_kahraman_durus"), attack: own ?? artUrl("poz_kahraman_vurus"), aspect: own ? 1.4 : 373 / 172, filter: own ? "none" : d.tint ?? "none", human, name: d.name };
  return { url: artUrl("dusman_kurt"), attack: artUrl("poz_kurt_atilma"), aspect: 393 / 640, filter: d.tint ?? "none", human, name: d.name };
}
/** Görseli W×H kutuya sığdırınca kapladığı dikdörtgen. */
const fitRect = (W: number, H: number, aspect: number) => { const w = Math.min(W, H / aspect), h = w * aspect; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; };
function foePicHtml(W: number, H: number, detail: number, art: FoeArt, aimAt?: [number, number]): string {
  const img = art.url ? `<img src="${art.url}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:${art.filter}">` : `<div style="position:absolute;inset:0">${wolfSketch({ detail, marks: [], width: W, labels: false })}</div>`;
  const target = aimAt ? `<div class="gx-aim" style="left:${aimAt[0] * W}px;top:${aimAt[1] * H}px"></div>` : "";
  return `<div class="gx-wolf" style="position:absolute;inset:0">${img + target}</div>`;
}

/* ---------- saldırı: açığı kes ----------
 * Kurt yerinde durmaz; gövdesinde kısa süre bir "açık" parlar (halka daralır: süre). Tek bir kesik çekersin.
 * Açık parlarken içinden geçersen tam vuruş (hasar ×1,5; nişanlıysan zayıf nokta), gövdeye denk gelirsen
 * sıyırır (×1,1), ıskalarsan hiçbir şey değişmez. Açığın süresi ve boyu karakterin refleks ve kılıç becerisiyle büyür.
 */
export function slashPrompt(host: HTMLElement, o: { foe?: string; aimName?: string; aimAt?: [number, number]; aimArtAt?: [number, number]; detail: number; ease: number; tip?: string; demo?: string }): Promise<number> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 0.65);
    const art = foeArt(o.foe); const R = fitRect(W, H, art.aspect);
    const toStage = (p: [number, number]): [number, number] => [(R.x + p[0] * R.w) / W, (R.y + p[1] * R.h) / H];
    const aim: [number, number] | undefined = art.url && o.aimArtAt ? toStage(o.aimArtAt) : o.aimAt;
    const L = layer(host, "slash", aim ? _t`${esc(o.aimName ?? "")} açılınca kes!` : _t`${esc(art.name)}: açık parlayınca kes!`, W, H, foePicHtml(W, H, o.detail, art, aim));
    addTip(L, o.tip);
    const bodyPts: [number, number][] = art.human ? [[0.5, 0.25], [0.5, 0.45], [0.5, 0.65], [0.5, 0.85]] : [[0.22, 0.45], [0.42, 0.5], [0.62, 0.5], [0.82, 0.48]];
    const body0 = bodyPts.map(p => { const [x, y] = art.human && art.url ? toStage(p) : p; return { x: x * W, y: y * H, r: (art.human ? R.w * 0.3 : W * 0.11) }; });
    const wolfEl = L.box.querySelector<HTMLElement>(".gx-wolf"); let ox = 0, oy = 0;
    const ease = Math.max(0.8, Math.min(2.5, o.ease));
    // açıklar: sırayla parlar; süre ve boy beceriyle büyür
    const litMs = Math.min(900, 360 * ease), gapMs = () => 380 + Math.random() * 420;
    const rOpen = (aim ? W * 0.05 : W * 0.065) * Math.sqrt(ease) * HEDEF_PAY;
    const opens: { x: number; y: number; t0: number; t1: number }[] = [];
    let tNext = 450 + Math.random() * 300;
    const LIMIT = 2900; let t0 = performance.now(); let done = false;
    while (tNext + litMs < LIMIT) {
      const c = aim ? { x: aim[0] * W, y: aim[1] * H } : (() => { const b = body0[Math.floor(Math.random() * body0.length)]; const a = Math.random() * TAU, d = Math.random() * b.r * 0.6; return { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d * 0.6 }; })();
      opens.push({ ...c, t0: tNext, t1: tNext + litMs }); tNext += litMs + gapMs();
    }
    let trail: P[] = [];
    const frame = () => {
      if (done) return; const now = performance.now() - t0;
      ox = Math.sin(now / 1000 * 2.3) * W * 0.07 / ease; oy = Math.sin(now / 1000 * 3.7 + 1) * H * 0.04 / ease;
      if (wolfEl) wolfEl.style.transform = `translate(${ox}px,${oy}px)`;
      const g = L.g; g.clearRect(0, 0, W, H);
      for (const op of opens) {
        if (now < op.t0 - 120 || now > op.t1) continue;
        const k = now < op.t0 ? 0 : (now - op.t0) / (op.t1 - op.t0);
        const x = op.x + ox, y = op.y + oy;
        g.save(); g.globalAlpha = now < op.t0 ? 0.3 : 1;
        g.fillStyle = "rgba(255,214,110,0.45)"; g.beginPath(); g.arc(x, y, rOpen, 0, TAU); g.fill();
        g.strokeStyle = "#C98A12"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, rOpen * (1 + 1.6 * (1 - k)), 0, TAU); g.stroke();
        g.restore();
      }
      if (trail.length) inkTrail(g, trail, L.ink, 0.85);
      bar.style.width = `${Math.max(0, 100 - now / LIMIT * 100)}%`;
      if (now > LIMIT) return finish([], _t("Geç kaldın"));
      requestAnimationFrame(frame);
    };
    const bar = document.createElement("div"); bar.className = "gx-bar"; L.box.after(bar);
    // her noktanın anındaki kurt kayması (kesik sırasında kurt kımıldar)
    const offAt = (t: number) => { const tt = (t - t0) / 1000; return { x: Math.sin(tt * 2.3) * W * 0.07 / ease, y: Math.sin(tt * 3.7 + 1) * H * 0.04 / ease }; };
    const finish = (pts: P[], label?: string) => {
      if (done) return; done = true;
      let q = 0; let opened = false;
      if (pts.length) {
        const mid = pts[Math.floor(pts.length / 2)].t; const off = offAt(mid);
        const base = slashScore(pts, body0.map(c => ({ ...c, x: c.x + off.x, y: c.y + off.y })), undefined, ease);
        // açığın içinden, parladığı anda geçti mi? ne kadar ortasında?
        let best = 0;
        for (const p of pts) {
          const t = p.t - t0; const ofs = offAt(p.t);
          for (const op of opens) {
            if (t < op.t0 - 60 || t > op.t1 + 60) continue;
            const d = Math.hypot(p.x - (op.x + ofs.x), p.y - (op.y + ofs.y));
            if (d > rOpen * 1.15) continue;
            best = Math.max(best, 1 - 0.45 * Math.max(0, d / rOpen - 0.35));
          }
        }
        if (best > 0 && base.q > 0) { opened = true; q = best >= 0.8 && base.q >= 0.6 ? (aim ? 1.25 : 1) : 0.75; }
        else if (base.q > 0) q = 0.35;
      }
      L.g.clearRect(0, 0, W, H); if (pts.length) inkTrail(L.g, pts, q > 0 ? L.red : L.ink);
      if (q > 0) { sfx(q >= 1 ? "crit" : "hit"); buzz(q >= 1 ? "heavy" : "light"); L.el.classList.add("hit"); } else sfx("miss");
      result(L, Math.min(1, q), label ?? (q > 1 ? _t("Zayıf noktadan!") : q >= 1 ? _t("Açığı buldun!") : opened ? _t("Açığa yakın") : q > 0 ? _t("Sıyırdı") : _t("Iska")));
      void L.close(650).then(() => resolve(q));
    };
    track(L.cv, pts => { trail = pts; if (pts.length % 4 === 0) sfx("draw"); }, pts => finish(pts));
    if (!o.demo) { requestAnimationFrame(frame); return; }
    // gösterim: bir açık yanar, el içinden geçer; oyun dokununca baştan başlar
    const c = aim ? { x: aim[0] * W, y: aim[1] * H } : body0[1];
    const g = L.g; g.fillStyle = "rgba(255,214,110,0.45)"; g.beginPath(); g.arc(c.x, c.y, rOpen, 0, TAU); g.fill();
    g.strokeStyle = "#C98A12"; g.lineWidth = 2.5; g.beginPath(); g.arc(c.x, c.y, rOpen * 1.4, 0, TAU); g.stroke();
    void showDemo(L, ornekKesik(c.x, c.y, W * 0.75), o.demo).then(() => { t0 = performance.now(); requestAnimationFrame(frame); });
  });
}

/* ---------- savunma: atılan kurttan yana kaç ----------
 * Kurt çömelir; bazen çalım atar (atılır gibi yapıp durur). Gerçekten atıldığında, havadayken yana kaydır.
 * Çalıma kanarsan ya da erken kaçarsan bir şey değişmez; doğru anda yana kaçarsan isabeti düşer, yine de
 * ısırırsa hasarı azalır. Pencere refleks ve esneklikle genişler.
 */
export function dodgePrompt(host: HTMLElement, o: { foe?: string; from: number; ease: number; tip?: string; demo?: string }): Promise<number> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 0.8);
    const art = foeArt(o.foe);
    const L = layer(host, "dodge", _t`${esc(art.name)} ${art.human ? _t("saldıracak") : _t("atılacak")}! Atılınca yana kaç`, W, H);
    addTip(L, o.tip);
    const cx = W / 2, cy = H / 2; const a = o.from * Math.PI / 180;
    const sx = cx + Math.cos(a) * W * 0.46, sy = cy + Math.sin(a) * H * 0.46;
    const ease = Math.max(0.8, Math.min(2.5, o.ease));
    const feint = Math.random() < 0.55;
    const crouch = 350 + Math.random() * 400;
    const feintT = feint ? 420 : 0, pause = feint ? 250 + Math.random() * 450 : 0;
    const lead = crouch + feintT + pause, dur = 620 + Math.random() * 160;
    const hw = 0.13 * ease * HEDEF_PAY, center = 0.68;                 // kaçış penceresi (atılışın oranı)
    let t0 = performance.now();
    const away = (o.from + 180) % 360; let done = false; let trail: P[] = [];
    const img = art.attack ?? art.url ? Object.assign(new Image(), { src: (art.attack ?? art.url)! }) : null;
    const pose = (now: number) => {
      if (now < crouch) return { p: 0, shake: Math.sin(now / 30) * 2 };
      if (now < crouch + feintT) { const f = (now - crouch) / feintT; return { p: Math.sin(f * Math.PI) * 0.22, shake: 0 }; }
      if (now < lead) return { p: 0, shake: Math.sin(now / 25) * 2.5 };
      return { p: Math.min(1.2, (now - lead) / dur), shake: 0 };
    };
    const draw = () => {
      if (done) return; const now = performance.now() - t0; paint(now);
      if (now >= lead && pose(now).p >= 1.1) return finish([], art.human ? _t("Vurdu") : _t("Isırdı"));
      requestAnimationFrame(draw);
    };
    const paint = (now: number) => {
      const { p, shake } = pose(now);
      const g = L.g; g.clearRect(0, 0, W, H);
      g.fillStyle = L.blue; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
      const e = p * p; const wx = sx + (cx - sx) * e, wy = sy + (cy - sy) * e - Math.sin(Math.min(1, p) * Math.PI) * H * 0.12;
      const sc = 0.7 + e * 0.6;
      g.save(); g.translate(wx + shake, wy); g.scale((Math.cos(a) > 0 ? 1 : -1) * sc, sc); if (p > 0) g.rotate(-0.25);
      if (img?.complete && img.naturalWidth) { g.filter = art.filter; const w = art.human ? 52 : 96, h = w * img.naturalHeight / img.naturalWidth; g.drawImage(img, -w / 2, art.human ? -h * 0.7 : -30, w, h); g.filter = "none"; } else drawWolf(g, 90, L.ink);
      g.restore();
      if (now >= lead) { g.strokeStyle = L.red; g.globalAlpha = 0.35; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(cx, cy); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (trail.length) inkTrail(g, trail, L.blue, 0.8);
    };
    const finish = (pts: P[], label?: string) => {
      if (done) return; done = true;
      let q = 0;
      if (pts.length) {
        const t = pts[0].t - t0;
        if (t < lead) label = feint && t >= crouch && t < crouch + feintT + pause ? _t("Çalıma kandın") : _t("Erken davrandın");
        else {
          const p = (t - lead) / dur; const off = Math.abs(p - center);
          const timing = off <= hw * 0.5 ? 1 : off <= hw ? 0.75 : off <= hw * 1.7 ? 0.4 : 0;
          const sw = swipeOf(pts);
          // yana kaçış en iyisi; geri kaçmak yarım
          const dir = Math.max(dirScore(sw, away + 90, 40 * ease * HEDEF_PAY, 35), dirScore(sw, away - 90, 40 * ease * HEDEF_PAY, 35), dirScore(sw, away, 35 * ease * HEDEF_PAY, 35) * 0.6);
          q = dir * timing;
          label = timing === 0 ? (p < center ? _t("Erken davrandın") : _t("Geç kaldın")) : dir === 0 ? _t("Yanlış yöne") : q >= 0.95 ? _t("Tam kaçış!") : q >= 0.55 ? _t("Yana kaçtın") : _t("Ucu ucuna");
        }
      }
      if (q === 0) { sfx("hurt"); buzz("heavy"); } else sfx("whoosh");
      result(L, q, label ?? (art.human ? _t("Vurdu") : _t("Isırdı")));
      void L.close().then(() => resolve(q));
    };
    track(L.cv, pts => { trail = pts; }, pts => finish(pts));
    if (!o.demo) { requestAnimationFrame(draw); return; }
    // gösterim: kurt havada donar, el oyuncudan yana kaydırır; oyun dokununca baştan başlar
    const still = () => paint(lead + dur * center);
    if (img && !img.complete) img.onload = still;
    still();
    void showDemo(L, ornekKacis(o.from, cx, cy, Math.min(W, H) * 0.42), o.demo).then(() => { t0 = performance.now(); requestAnimationFrame(draw); });
  });
}

/* ---------- büyü: işaret çizmek ---------- */
export function runePrompt(host: HTMLElement, o: { runes: string[]; ease: number; guide: number; spellName: string }): Promise<number> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 1);
    const L = layer(host, "rune", _t`${esc(o.spellName)}: işareti çiz`, W, H);
    const lbl = L.el.querySelector<HTMLElement>(".qt-label")!;
    const scores: number[] = []; let i = 0; let t0 = performance.now(); let trail: P[] = []; let done = false; const LIMIT = 4500;
    const bar = document.createElement("div"); bar.className = "gx-bar"; L.box.after(bar);
    const draw = () => {
      if (done) return;
      const g = L.g; g.clearRect(0, 0, W, H); const id = o.runes[i];
      // rehber: annenin sayfası; ustalaştıkça silikleşir
      g.save(); g.globalAlpha = o.guide; g.setLineDash([6, 8]); g.strokeStyle = L.red; g.lineWidth = 3; g.beginPath();
      RUNES[id].pts.forEach(([x, y], k) => { const px = W * 0.15 + x * W * 0.7, py = H * 0.15 + y * H * 0.7; k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.restore();
      const s0 = RUNES[id].pts[0]; g.fillStyle = L.red; g.globalAlpha = Math.max(0.25, o.guide); g.beginPath(); g.arc(W * 0.15 + s0[0] * W * 0.7, H * 0.15 + s0[1] * H * 0.7, 6, 0, 7); g.fill(); g.globalAlpha = 1;
      if (trail.length) inkTrail(g, trail, L.ink);
      const left = 1 - (performance.now() - t0) / LIMIT; bar.style.width = `${Math.max(0, left * 100)}%`;
      if (left <= 0) return next([]);
      requestAnimationFrame(draw);
    };
    const next = (pts: P[]) => {
      const id = o.runes[i]; const q = pts.length ? runeScore(pts, id, o.ease) : 0; scores.push(q);
      const r = L.el.querySelector<HTMLElement>(".qt-result")!; r.textContent = q >= 0.8 ? _t`${RUNES[id].name}: kusursuz` : q >= 0.3 ? _t`${RUNES[id].name}: tuttu` : _t`${RUNES[id].name}: dağıldı`; r.dataset.q = q >= 0.8 ? "1" : q >= 0.3 ? "g" : "0";
      sfx(q >= 0.3 ? "spark" : "bad"); if (q >= 0.8) buzz("light");
      trail = []; i++;
      if (i >= o.runes.length || q < 0.3) {
        done = true; const fq = Math.min(...scores, ...(q < 0.3 ? [0] : []));
        if (fq >= 0.3) { sfx("fire"); buzz("medium"); }
        void L.close(700).then(() => resolve(fq)); return;
      }
      lbl.textContent = _t`${i + 1}. işaret: ${RUNES[o.runes[i]].name}`; t0 = performance.now();
      setTimeout(() => { r.textContent = ""; }, 500);
    };
    lbl.textContent = o.runes.length > 1 ? _t`1. işaret: ${RUNES[o.runes[0]].name}` : _t`${esc(o.spellName)}: ${RUNES[o.runes[0]].name} işaretini çiz`;
    track(L.cv, pts => { trail = pts; if (pts.length % 5 === 0) sfx("draw"); }, pts => next(pts));
    requestAnimationFrame(draw);
  });
}

/* ---------- serbest büyü: işaretleri aklından çiz ---------- */
/** Maddenin işaretlerini sırayla, en sonda biçim işaretini çizersin. Biçim çizilince büyü tamamlanır.
 * Rehber yok: dizi akılda tutulur. Dönen: tanınan işaretler ve en zayıf çizimin kalitesi; vazgeçilirse null. */
export function castDrawPrompt(host: HTMLElement, o: { allowed: string[]; ease: number; limitMs: number; tip?: string; kadim?: { hemen: (runes: string[]) => boolean; dugme: boolean } }): Promise<{ runes: string[]; q: number; timeout?: boolean } | null> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 1);
    const L = layer(host, "rune cast full", _t("Büyü çiz: ekranın her yerine çizebilirsin"), W, H);
    addTip(L, o.tip);
    // bütün ekran çizim alanı: geniş işaretler (alev) kutunun dışından başlasa da mürekkep düşer
    const fc = document.createElement("canvas"); fc.className = "cast-full"; L.el.appendChild(fc);
    const fg = fc.getContext("2d")!;
    const fit = () => { const r = L.el.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; fc.width = Math.round(r.width * dpr); fc.height = Math.round(r.height * dpr); fc.style.width = r.width + "px"; fc.style.height = r.height + "px"; fg.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    const chips = document.createElement("div"); chips.className = "cast-seq"; L.box.after(chips);
    const bar = document.createElement("div"); bar.className = "gx-bar"; chips.after(bar);
    // işaretlerin şekilleri (sıraları değil): hangi işaret neye benziyor
    const legend = document.createElement("div"); legend.className = "cast-legend";
    legend.innerHTML = o.allowed.map(id => { const r = RUNES[id]; const pts = r.pts.map(([x, y]) => `${(2 + x * 20).toFixed(1)},${(2 + y * 20).toFixed(1)}`).join(" ");
      return `<span><svg width="22" height="22" viewBox="0 0 24 24"><polyline points="${pts}" fill="none" stroke="${id.startsWith("f_") ? "var(--red)" : "var(--blue)"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><small>${esc(r.name)}</small></span>`; }).join("");
    bar.after(legend);
    const row = document.createElement("div"); row.className = "row cast-row";
    // kadim büyüler biçimsizdir: işaret tek başına çizilir; maddeyi de biliyorsan "Bitir" ile bitirirsin
    row.innerHTML = _t`<button class="btn small" data-c="undo">Sil</button>${o.kadim?.dugme ? _t`<button class="btn small" data-c="bitir">Bitir</button>` : ""}<button class="btn small" data-c="cancel">Vazgeç</button>`; legend.after(row);
    const runes: string[] = []; const qs: number[] = []; let trail: P[] = []; let done = false; const t0 = performance.now();
    const show = () => { chips.innerHTML = runes.length ? runes.map(id => `<span class="chip ${id.startsWith("f_") ? "on" : ""}">${esc(RUNES[id].name)}</span>`).join("<span class='muted'>·</span>") : _t`<span class="tiny muted">Henüz işaret yok.</span>`; };
    const end = (v: { runes: string[]; q: number; timeout?: boolean } | null) => { if (done) return; done = true; void L.close(v ? 600 : 200).then(() => resolve(v)); };
    const draw = () => {
      if (done) return; fg.clearRect(0, 0, fc.width, fc.height);
      if (trail.length) inkTrail(fg, trail, L.ink);
      const left = 1 - (performance.now() - t0) / o.limitMs; bar.style.width = `${Math.max(0, left * 100)}%`;
      if (left <= 0) { result(L, 0, _t("Zaman doldu")); return end({ runes, q: Math.min(1, ...qs), timeout: true }); }
      requestAnimationFrame(draw);
    };
    track(fc, pts => { trail = pts; if (pts.length % 5 === 0) sfx("draw"); }, pts => {
      trail = [];
      const r = recognize(pts, o.allowed, o.ease);
      const res = L.el.querySelector<HTMLElement>(".qt-result")!;
      if (r.q < 0.35) { res.textContent = _t("Anlaşılmadı; yeniden çiz"); res.dataset.q = "0"; sfx("bad"); return; }
      runes.push(r.id); qs.push(r.q); show(); sfx("spark"); if (r.q >= 0.8) buzz("light");
      res.textContent = `${RUNES[r.id].name}${r.q >= 0.8 ? ": kusursuz" : ""}`; res.dataset.q = r.q >= 0.8 ? "1" : "g";
      if (r.id.startsWith("f_") || o.kadim?.hemen(runes)) { sfx("fire"); buzz("medium"); end({ runes, q: Math.min(...qs) }); }
    });
    row.addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-c]"); if (!b) return; e.stopPropagation();
      if (b.dataset.c === "undo") { runes.pop(); qs.pop(); show(); sfx("tap"); }
      if (b.dataset.c === "bitir" && runes.length) { sfx("fire"); end({ runes, q: Math.min(...qs) }); }
      if (b.dataset.c === "cancel") end(null);
    });
    show(); requestAnimationFrame(draw);
  });
}

/* ---------- itme: kurdu sürükle ---------- */
/** dir: itme yönü (derece, ekran: oyuncudan kurda). */
/** pushTarget kodundan görünen yön (kod Türkçe kimliktir, ekranda çevrilir). */
const ITME_YONU: Record<string, string> = { ateş: _t("ateşe doğru"), dere: _t("dereye doğru"), çamur: _t("çamura doğru") };
export function pushPrompt(host: HTMLElement, o: { dir: number; ease: number; into?: string }): Promise<number> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 0.7);
    const yon = o.into ? (ITME_YONU[o.into] ?? _t`${o.into} yönüne`) : _t("geriye");
    const L = layer(host, "push", _t`İt! Kurdu ${esc(yon)} sürükle`, W, H);
    const a = o.dir * Math.PI / 180; const cx = W / 2 - Math.cos(a) * W * 0.18, cy = H / 2 - Math.sin(a) * H * 0.18;
    let trail: P[] = []; let done = false; const t0 = performance.now(); const LIMIT = 2600;
    const draw = () => {
      if (done) return; const g = L.g; g.clearRect(0, 0, W, H);
      const last = trail[trail.length - 1]; const wx = last ? last.x : cx, wy = last ? last.y : cy;
      g.strokeStyle = L.blue; g.globalAlpha = 0.35; g.lineWidth = 3; g.setLineDash([3, 7]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * W * 0.4, cy + Math.sin(a) * H * 0.4); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      g.save(); g.translate(wx, wy); g.scale(Math.cos(a) > 0 ? -1 : 1, 1); drawWolf(g, 80, L.ink); g.restore();
      if (performance.now() - t0 > LIMIT) return finish([]);
      requestAnimationFrame(draw);
    };
    const finish = (pts: P[]) => {
      if (done) return; done = true;
      const sw = swipeOf(pts); const speed = sw.len / Math.max(1, sw.dur);
      const q = pts.length && Math.hypot(pts[0].x - cx, pts[0].y - cy) < 60 ? dirScore(sw, o.dir, 40 * o.ease, 50) * Math.min(1, 0.5 + speed) : 0;
      if (q > 0) { sfx("whoosh"); buzz("medium"); }
      result(L, q, q >= 0.95 ? _t("Sert itiş!") : q >= 0.55 ? _t("İttin") : q > 0 ? _t("Zayıf itiş") : _t("Tutamadın"));
      void L.close().then(() => resolve(q));
    };
    track(L.cv, pts => { trail = pts; }, pts => finish(pts));
    requestAnimationFrame(draw);
  });
}

/* ---------- ok: yayı geri çek, rüzgârı hesapla, bırak ---------- */
/** range: hedefe uzaklık (altıgen); wind: -1..1 yan rüzgâr. Kafaya isabet 1.25 döner. */
export function bowPrompt(host: HTMLElement, o: { foe?: string; range: number; wind: number; ease: number }): Promise<number> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 1.05);
    const L = layer(host, "bow", _t("Yayı geri çek, nişan al, bırak"), W, H);
    const art = foeArt(o.foe); const wimg = art.url ? Object.assign(new Image(), { src: art.url }) : null;
    const scale = Math.max(0.45, 1.15 - o.range * 0.13);           // uzaktaki kurt küçük
    const ww = W * (art.human ? 0.16 : 0.38) * scale, wh = ww * art.aspect; const wy = H * 0.24;
    const bx = W / 2, by = H * 0.86; const t0 = performance.now(); const LIMIT = 6000;
    let pull: P | null = null, cur: P | null = null; let arrow: { x: number; y: number; vx: number; vy: number } | null = null; let done = false;
    const wolfX = (now: number) => W / 2 + Math.sin((now - t0) / 700) * W * 0.3 + Math.sin((now - t0) / 260) * W * 0.04 / o.ease;
    const finish = (q: number, text: string) => {
      if (done) return; done = true; result(L, q, text);
      if (q > 0) { sfx(q > 1 ? "crit" : "hit"); buzz(q > 1 ? "heavy" : "light"); } else sfx("miss");
      void L.close(700).then(() => resolve(q));
    };
    const draw = () => {
      if (done) return; const now = performance.now(); const g = L.g; g.clearRect(0, 0, W, H);
      const x = wolfX(now);
      const right = Math.cos((now - t0) / 700) > 0; // görsel sola bakar; sağa koşarken çevrilir
      g.save(); g.translate(x, wy); if (right) g.scale(-1, 1);
      if (wimg?.complete && wimg.naturalWidth) { g.filter = art.filter; g.drawImage(wimg, -ww / 2, -wh / 2, ww, wh); g.filter = "none"; } else { g.fillStyle = "#5E5850"; g.beginPath(); g.ellipse(0, 0, ww / 2, wh / 3, 0, 0, TAU); g.fill(); }
      g.restore();
      // rüzgâr
      g.strokeStyle = L.blue; g.lineWidth = 2.5; const wl = o.wind * 50; g.beginPath(); g.moveTo(W / 2 - wl, H * 0.5); g.lineTo(W / 2 + wl, H * 0.5); if (Math.abs(wl) > 3) { g.lineTo(W / 2 + wl - Math.sign(wl) * 8, H * 0.5 - 6); } g.stroke();
      g.fillStyle = L.blue; g.font = "16px Caveat, cursive"; g.textAlign = "center"; g.fillText(o.wind ? _t("rüzgâr") : _t("rüzgâr yok"), W / 2, H * 0.5 + 18);
      // yay
      const dx = pull && cur ? cur.x - pull.x : 0, dy = pull && cur ? cur.y - pull.y : 0; const len = Math.min(H * 0.22, Math.hypot(dx, dy)); const a = Math.atan2(-dy, -dx);
      g.save(); g.translate(bx, by); g.rotate(len > 5 ? a + Math.PI / 2 : 0);
      g.strokeStyle = "#7B5A3A"; g.lineWidth = 4; g.beginPath(); g.arc(0, 30, 52, -Math.PI * 0.85, -Math.PI * 0.15); g.stroke();
      const sx = Math.cos(-Math.PI * 0.85) * 52, sy = 30 + Math.sin(-Math.PI * 0.85) * 52;
      g.strokeStyle = L.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(sx, sy); g.lineTo(0, sy + len); g.lineTo(-sx, sy); g.stroke();
      if (!arrow) { g.strokeStyle = "#5B4630"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, sy + len); g.lineTo(0, sy + len - 60); g.stroke(); }
      g.restore();
      if (arrow) {
        arrow.x += arrow.vx + o.wind * 1.1; arrow.y += arrow.vy;
        g.strokeStyle = "#5B4630"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(arrow.x, arrow.y); g.lineTo(arrow.x - arrow.vx * 3, arrow.y - arrow.vy * 3); g.stroke();
        if (arrow.y <= wy) {
          const hx = art.human ? x : x + (right ? 1 : -1) * ww * 0.38, hy = art.human ? wy - wh * 0.38 : wy - wh * 0.08; // kafa (görsel sola bakar)
          const head = Math.hypot(arrow.x - hx, arrow.y - hy) < (art.human ? ww * 0.3 : ww * 0.12) * o.ease;
          const body = Math.abs(arrow.x - x) < ww * 0.42 * Math.min(1.3, o.ease) && Math.abs(arrow.y - wy) < wh * 0.45;
          return head ? finish(1.25, _t("Kafasına!")) : body ? finish(Math.max(0.55, 1 - Math.abs(arrow.x - x) / ww), _t("Saplandı")) : finish(0, _t("Iska"));
        }
        if (arrow.y < -20 || arrow.x < -20 || arrow.x > W + 20) return finish(0, _t("Iska"));
      } else if (now - t0 > LIMIT) return finish(0, _t("Geç kaldın"));
      requestAnimationFrame(draw);
    };
    const pos = (e: PointerEvent): P => { const r = L.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
    L.cv.addEventListener("pointerdown", e => { if (arrow || done) return; L.cv.setPointerCapture(e.pointerId); pull = pos(e); cur = pull; });
    L.cv.addEventListener("pointermove", e => { if (pull) cur = pos(e); });
    const up = () => {
      if (!pull || !cur || arrow) return; const dx = cur.x - pull.x, dy = cur.y - pull.y; const len = Math.min(H * 0.22, Math.hypot(dx, dy)); pull = cur = null;
      if (len < 20) return; const sp = 6 + len / (H * 0.22) * 9; const a = Math.atan2(-dy, -dx);
      arrow = { x: bx, y: by - 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }; sfx("whoosh");
    };
    L.cv.addEventListener("pointerup", up); L.cv.addEventListener("pointercancel", up);
    requestAnimationFrame(draw);
  });
}

/* ---------- 10. Ahd: kendi rününü çiz ---------- */
/** Boş bir defter sayfası: oyuncu kendi şeklini üç kez çizer. denetle üç çizimi tartar; tutarlıysa şablon döner, değilse yeniden. Vazgeçilirse null. */
export function kendiRunPrompt(host: HTMLElement, denetle: (cizimler: P[][]) => { ok: true; sablon: [number, number][] } | { ok: false; neden: string }): Promise<[number, number][] | null> {
  return new Promise(resolve => {
    const [W, H] = stageSize(host, 1);
    const L = layer(host, "rune", _t("Kendi rününü çiz"), W, H);
    const lbl = L.el.querySelector<HTMLElement>(".qt-label")!;
    const res = L.el.querySelector<HTMLElement>(".qt-result")!;
    const row = document.createElement("div"); row.className = "row cast-row";
    row.innerHTML = `<button class="btn small" data-c="sil">${_t("Baştan")}</button><button class="btn small" data-c="vazgec">${_t("Sonra çizerim")}</button>`; L.box.after(row);
    const tip = document.createElement("div"); tip.className = "gx-tip"; tip.textContent = _t("Tek çizgiyle, aklında tutabileceğin bir şekil. Aynı şekli üç kez, aynı yönde çiz."); lbl.after(tip);
    let cizimler: P[][] = []; let trail: P[] = []; let done = false;
    const draw = () => {
      if (done) return; const g = L.g; g.clearRect(0, 0, W, H);
      cizimler.forEach(c => inkTrail(g, c, L.blue, 0.35));
      if (trail.length) inkTrail(g, trail, L.ink);
      requestAnimationFrame(draw);
    };
    const bitir = (v: [number, number][] | null) => { if (done) return; done = true; void L.close(v ? 900 : 200).then(() => resolve(v)); };
    const say = () => { lbl.textContent = _t`Kendi rününü çiz: ${cizimler.length + 1}/3`; };
    track(L.cv, pts => { trail = pts; if (pts.length % 5 === 0) sfx("draw"); }, pts => {
      trail = []; cizimler.push(pts); sfx("spark");
      if (cizimler.length < 3) { say(); return; }
      const r = denetle(cizimler);
      if (r.ok) { res.textContent = _t("Rün tuttu. Bu işaret artık senin."); res.dataset.q = "1"; sfx("perfect"); buzz("medium"); bitir(r.sablon); return; }
      res.textContent = r.neden; res.dataset.q = "0"; sfx("bad"); cizimler = []; say();
    });
    row.addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-c]"); if (!b) return; e.stopPropagation();
      if (b.dataset.c === "sil") { cizimler = []; res.textContent = ""; say(); sfx("tap"); }
      if (b.dataset.c === "vazgec") bitir(null);
    });
    say(); requestAnimationFrame(draw);
  });
}
