// Sonsuz gece (yan oyun): giriş sayfası, koşu, sonuç. Koşu kaydın kopyasıyla oynanır (engine/gece.ts);
// ana kayda yalnız en iyi sonuç yazılır.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { geceBaslat, geceBitir, gecePerk, type GeceKosu, type GeceSonuc } from "../engine/gece";
import { openGeceArena } from "./siege-view";
import { esc } from "./sketch";
import { sfx } from "./feel";

export function openGece(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div");
  el.className = "intro gece-screen"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Sonsuz gece"));
  document.body.appendChild(el);
  let son: { sonuc: GeceSonuc; kosu: GeceKosu } | null = null;
  const rekor = () => { const g = s.gece; return g?.kosu ? _t`<p class="hand blue" style="text-align:center;margin:0">En iyi: ${g.enIyi} puan · en uzun ${g.enDalga} dalga · ${g.kosu} gece</p>` : ""; };
  const render = () => {
    if (!son) el.innerHTML = _t`<div class="intro-page">
      <h1 class="title-name">Sonsuz gece</h1>
      <p class="intro-text">Ateşin başında yalnızsın. Kurtlar, sonra haydutlar dört yandan gelir; gece hiç bitmez. Her dalgadan sonra üç güçlenmeden birini seçersin.</p>
      <p class="intro-text muted tiny">Büyüyü rününü çizerek atarsın; çizerken zaman durur. Bu gece ana kaydına dokunmaz: yalnız en iyi sonucun deftere yazılır.</p>
      ${rekor()}
      <div class="intro-foot"><button class="btn" data-g="geri">Geri</button><button class="btn primary" data-g="basla">Ateşi yak</button></div></div>`;
    else { const r = son.sonuc; el.innerHTML = _t`<div class="intro-page">
      <h1 class="title-name">Sabah olmadı</h1>
      <p class="intro-text" style="text-align:center"><b>${r.dalga}</b> dalga dayandın, <b>${r.oldurme}</b> düşman indirdin.</p>
      <p class="hand ${r.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${r.puan} puan${r.rekor ? _t(" · yeni rekor!") : ""}</p>
      ${son.kosu.secilen.length ? `<p class="tiny muted" style="text-align:center">${son.kosu.secilen.map(id => esc(gecePerk(cfg, id)?.ad ?? id)).join(" · ")}</p>` : ""}
      ${rekor()}
      <div class="intro-foot"><button class="btn" data-g="geri">Menüye dön</button><button class="btn primary" data-g="basla">Bir gece daha</button></div></div>`; }
  };
  el.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.g === "geri") { el.remove(); sfx("page"); kapat(); return; }
    if (b.dataset.g === "basla") {
      sfx("beat"); el.style.display = "none";
      const kosu = geceBaslat(cfg, s, (Date.now() & 0x7fffffff) | 0);
      (window as unknown as { __gece?: GeceKosu }).__gece = kosu;   // deneme kancası (ekran betikleri)
      openGeceArena(cfg, kosu, () => { son = { sonuc: geceBitir(s, kosu), kosu }; persist(); el.style.display = ""; render(); });
    }
  });
  render();
}
