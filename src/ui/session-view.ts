// Çalışma oturumu: süre seçimi ve süren oturumun ekranı (kum saati, kalan süre, şimdiye kadarki kazanç).
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { finishSession, sessionProgress, fmtDur, boostOf, roundsLeft, recordPlay, type SessionResult } from "../engine/session";
import { miniFor, miniEase, MINI_NAMES } from "../engine/timing";
import { playMini } from "./minigame";
import { sfx } from "./feel";
import { itemInfo } from "../engine/inventory";
import { CRAFTS } from "../content/world";
import { sessionSheet, gainList } from "./screens";
import { esc, roughPath } from "./sketch";

export function openSessionSheet(cfg: Config, s: GameState, actId: string, onStart: (ms: number) => void) {
  const bg = document.createElement("div"); bg.className = "modal-bg";
  bg.innerHTML = _t`<div class="modal" role="dialog" aria-modal="true">${sessionSheet(cfg, s, actId)}<div class="row"><button class="btn" data-x="close">Vazgeç</button></div></div>`;
  document.body.appendChild(bg);
  bg.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!b) { if (e.target === bg) bg.remove(); return; }
    if (b.disabled) return;
    if (b.dataset.x === "close") { bg.remove(); return; }
    if (b.dataset.start) { bg.remove(); onStart(+b.dataset.start); }
  });
}

function hourglass(p: number): string {
  const top = 1 - p, bot = p;
  return `<svg viewBox="0 0 120 160" width="140" height="186" aria-hidden="true"><g fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round">
    <path d="${roughPath([[20, 12], [100, 12]], 1, 1)}"/><path d="${roughPath([[20, 148], [100, 148]], 1, 2)}"/>
    <path d="${roughPath([[30, 14], [32, 50], [56, 78], [32, 108], [30, 146]], 1, 3)}"/><path d="${roughPath([[90, 14], [88, 50], [64, 78], [88, 108], [90, 146]], 1, 4)}"/></g>
    <path d="M${36 + (1 - top) * 18},${74 - top * 54} L${84 - (1 - top) * 18},${74 - top * 54} L60,76 Z" fill="#C9A86A" opacity=".85"/>
    <path d="M36,144 L84,144 L${84 - (1 - bot) * 22},${144 - bot * 50} L${36 + (1 - bot) * 22},${144 - bot * 50} Z" fill="#C9A86A" opacity=".85"/>
    ${p < 1 ? `<line x1="60" y1="78" x2="60" y2="${144 - bot * 50}" stroke="#C9A86A" stroke-width="2" stroke-dasharray="3 4" class="sand"/>` : ""}</svg>`;
}

/** Süren oturumun ekranı. Kapanınca onDone sonucu verir. */
/** onHide verilirse ekran "Arka plana al" ile kapanır; oturum işlemeye devam eder (bitince onDone yine çağrılır, çağıran izler). */
export function openSessionRun(cfg: Config, s: GameState, onDone: (r: SessionResult) => void, persist: () => void, onShift?: () => void, onHide?: () => void) {
  const ss = s.session; if (!ss) return;
  const title = ss.kind === "craft" ? _t`${itemInfo(cfg, CRAFTS.find(c => c.id === ss.id)!.product).name} yapıyorsun` : ss.label;
  const el = document.createElement("div");
  el.className = "session-screen"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Çalışma"));
  document.body.appendChild(el);
  let confirm = false; let timer = 0; let playing = false;
  const mini = ss.kind === "act" ? miniFor(ss.id) : undefined;
  const close = (r: SessionResult | null) => { clearInterval(timer); document.removeEventListener("visibilitychange", vis); el.remove(); persist(); if (r) onDone(r); };
  const draw = () => {
    if (playing) return;
    if (!s.session) return close(null);
    const now = Date.now(); const p = sessionProgress(s, now);
    if (p >= 1) { const r = finishSession(cfg, s, now); return close(r); }
    const left = s.session.durMs - (now - s.session.startMs);
    let soFar = "";
    if (ss.kind === "act") { const c = structuredClone(s); const r = finishSession(cfg, c, now, true); soFar = r ? gainList(cfg, r.gains, 4) : ""; }
    el.innerHTML = _t`<div class="session-inner">
      <p class="hand muted" style="margin:0">${ss.kind === "craft" ? _t("El işi") : _t("Çalışıyorsun")}</p><h1>${esc(title)}</h1>
      <div class="hg">${hourglass(p)}</div>
      <div class="sess-time">${fmtDur(left)}<span class="muted tiny"> kaldı · oyunda ${fmtDur(ss.gameMs ?? ss.durMs)}</span></div>
      <div class="gb big"><div class="gf" style="width:${(p * 100).toFixed(2)}%;background:var(--green)"></div></div>
      ${mini ? (() => { const n = roundsLeft(s.session!); const b = boostOf(s.session!);
        return _t`<div class="card focus-card"><div class="entry-head"><span class="entry-title">Odak turu · ${MINI_NAMES[mini]}</span><span class="entry-meta">verim ×${b.toFixed(1)}</span></div>
        <p class="tiny" style="margin:0">${n > 0 ? _t`Beklemek yerine çalışmaya katıl: iyi oynarsan bu çalışmadan ${n > 1 ? _t("her turda") : ""} daha çok kazanırsın (en çok ×1,5). Oynarken süre durur.` : _t("Bu çalışmanın odak turlarını oynadın.")}</p>
        ${n > 0 ? _t`<div class="row"><button class="btn primary" data-x="mini">Oyna${n > 1 ? _t` (${n} tur kaldı)` : ""}</button></div>` : ""}</div>`; })() : ""}
      ${soFar ? _t`<h3>Şimdiye kadar</h3>${soFar}` : ""}
      <p class="muted tiny">Uygulamayı kapatabilirsin; bitince haber veririm. Bu arada defterine, vücuduna ve haritana bakabilirsin.</p>
      ${onHide ? _t`<div class="row" style="justify-content:center"><button class="btn primary" data-x="hide">Arka plana al</button></div>` : ""}
      <div class="row" style="justify-content:center">${confirm
        ? _t`<span class="red">Yarıda bırakırsan geçen süre kadar kazanırsın.</span><button class="btn red" data-x="stop">Evet, bırak</button><button class="btn" data-x="no">Devam et</button>`
        : _t`<button class="btn" data-x="ask">Yarıda bırak</button>`}</div></div>`;
  };
  el.addEventListener("click", e => {
    const x = (e.target as HTMLElement).closest<HTMLElement>("[data-x]")?.dataset.x;
    if (x === "hide" && onHide) { clearInterval(timer); document.removeEventListener("visibilitychange", vis); el.remove(); persist(); onHide(); return; }
    if (x === "ask") { confirm = true; draw(); }
    if (x === "no") { confirm = false; draw(); }
    if (x === "stop") close(finishSession(cfg, s, Date.now(), true));
    if (x === "mini" && mini && s.session) {
      sfx("tap"); clearInterval(timer); playing = true; const paused = Date.now();
      void playMini(mini, miniEase(s, mini), esc(ss.label), sc => {
        const c = structuredClone(s.session!); (c.scores ??= []).push(sc);
        return _t`Bu çalışmanın verimi <b>×${boostOf(c).toFixed(1)}</b> oldu.`;
      }, { element: (() => { const e = cfg.act.get(ss.id)?.params?.element; return typeof e === "string" ? e : undefined; })() }).then(sc => {
        playing = false;
        if (s.session) { s.session.startMs += Date.now() - paused; if (sc >= 0) recordPlay(s, sc); persist(); onShift?.(); }
        timer = window.setInterval(draw, 1000); draw();
      });
    }
  });
  const vis = () => { if (!document.hidden) draw(); };
  document.addEventListener("visibilitychange", vis);
  timer = window.setInterval(draw, 1000);
  draw();
}
