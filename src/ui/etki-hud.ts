// Oyuncunun durum etkileri sağ üstte (engine/etkiler.ts): dört savaş sahnesi aynı rozetleri gösterir.
// Rozete dokununca ne yaptığı yazar. Her karede yeniden çizmemek için yalnız değişince güncellenir.
import { esc } from "./sketch";
import type { Etki } from "../engine/etkiler";

const SIMGE: Record<Etki["id"], string> = {
  kanama: `<path d="M12 3.5c-3 4.5-5 7.3-5 10a5 5 0 0 0 10 0c0-2.7-2-5.5-5-10z" fill="currentColor" fill-opacity=".35"/>`,
  yaniyor: `<path d="M12 3c-1 3-4 5-4 9.5a4 4 0 0 0 8 0c0-1.8-1-3.2-1.5-4.5-1 1.5-2 2-2.5 2 .5-2.5 1-4.5 0-7z" fill="currentColor" fill-opacity=".3"/>`,
  savunma: `<path d="M12 3.5c2.5 1 5 1.5 7.5 1.3 0 7-3 11.5-7.5 15-4.5-3.5-7.5-8-7.5-15 2.5.2 5-.3 7.5-1.3z" fill="currentColor" fill-opacity=".2"/>`,
  yuksek: `<path d="M5 20.5h14M8 20.5l1.5-11h5L16 20.5M12 3v5M9.5 5.5 12 3l2.5 2.5"/>`,
  ok: `<path d="M4 20 18 6M14 5.5l4.5.5.5 4.5M4 20l1-3.5M4 20l3.5-1"/>`,
  kusatma: `<circle cx="12" cy="12" r="2.6" fill="currentColor" fill-opacity=".3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>`,
  yorgun: `<path d="M13 3 6 13.5h5L10 21l7-10.5h-5z" fill="currentColor" fill-opacity=".2"/><path d="M4 4l16 16"/>`,
};
const svg = (id: Etki["id"]) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SIMGE[id]}</svg>`;

export function etkiHudHtml(list: Etki[]): string {
  return list.map(e => `<button class="etki${e.kotu ? " kotu" : ""} etki-${e.id}" title="${esc(e.not)}" aria-label="${esc(`${e.ad}: ${e.not}`)}" data-not="${esc(e.not)}">${svg(e.id)}<span>${esc(e.ad)}${e.deger ? ` <b>${esc(e.deger)}</b>` : ""}</span></button>`).join("");
}
/** Sahneye sağ üst köşe kutusunu ekler; döndürdüğü işlev etkiler değişince kutuyu günceller. Dokunulan rozetin açıklaması altında görünür. */
export function etkiHudBagla(kap: HTMLElement): (list: Etki[]) => void {
  const el = document.createElement("div"); el.className = "etki-hud"; kap.appendChild(el);
  let son = ""; let acik = "";
  el.addEventListener("pointerdown", ev => { ev.stopPropagation(); }, true);
  el.addEventListener("click", ev => {
    ev.stopPropagation(); const b = (ev.target as HTMLElement).closest<HTMLElement>(".etki"); if (!b) return;
    acik = acik === b.dataset.not ? "" : b.dataset.not ?? ""; son = ""; ciz(sonList);
  });
  let sonList: Etki[] = [];
  const ciz = (list: Etki[]) => {
    sonList = list; if (acik && !list.some(e => e.not === acik)) acik = "";
    const html = etkiHudHtml(list) + (acik ? `<div class="etki-not">${esc(acik)}</div>` : "");
    if (html !== son) { el.innerHTML = html; son = html; }
  };
  return ciz;
}
