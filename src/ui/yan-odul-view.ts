// Yan oyun ödüllerinin görünüşü: ana oyuna götürülen küçük ödül, büyük ödül seçimi, emanet sandığı (çanta ekranında).
// Kural engine/yan-odul.ts.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { itemInfo } from "../engine/inventory";
import { buyukSecenekler, buyukAl, emanet, type Verilen, type BuyukSecenek } from "../engine/yan-odul";
import { itemPic } from "./art";
import { esc } from "./sketch";
import { sfx, buzz } from "./feel";
import { fxIkon } from "./kart-fx";

export const esyaYazi = (cfg: Config, e: Record<string, number>) => Object.entries(e).map(([id, n]) => `${esc(itemInfo(cfg, id).name)}${n > 1 ? ` ×${n}` : ""}`).join(", ");

/** Ana oyuna götürülen küçük ödül (yoksa boş). */
export function verilenHtml(cfg: Config, v: Verilen | undefined): string {
  if (!v || (!v.bakir && !Object.keys(v.esya).length)) return "";
  const parca = [v.bakir ? _t`${v.bakir} bakır` : "", esyaYazi(cfg, v.esya)].filter(Boolean).join(", ");
  const em = Object.keys(v.emanete).length ? _t`<br><span class="tiny">Çantana sığmadı, emanet sandığında bekliyor: ${esyaYazi(cfg, v.emanete)}. Oyunda çantandan alırsın.</span>` : "";
  return `<div class="card yo-odul"><div>${_t`<b>Ana oyuna götürdüğün:</b> ${parca}`}${em}</div></div>`;
}

const ikon = (cfg: Config, x: BuyukSecenek) => x.esya ? itemPic(x.esya, 40) : x.tur === "buyu" ? fxIkon("simsek", 34) : fxIkon("yumruk", 34);
/** Bekleyen büyük ödül varsa seçim kartı. attr: yan oyun ekranında data-buyuk, çanta ekranında data-act. */
export function buyukHtml(cfg: Config, s: GameState, cantada = false): string {
  const n = s.buyukBekleyen ?? 0; if (!n) return "";
  const sec = buyukSecenekler(cfg, s); const ilk = s.buyukSira?.[0];
  const OYUN_AD: Record<string, string> = { gece: _t("Sonsuz gece"), derin: _t("Derin harabe"), kervan: _t("Kervan kaçışı"), kart: _t("Kart düellosu") };
  return `<div class="card yo-buyuk"><div><b class="hand" style="font-size:1.4em">${_t("Büyük ödül!")}</b>${n > 1 ? ` <span class="tiny">(${_t`${n} hak`})</span>` : ""}${ilk ? `<br><span class="tiny">${esc(_t`${OYUN_AD[ilk.oyun]} · ${ilk.no}. ödül`)}</span>` : ""}<br><span class="tiny">${_t("Üçünden yalnız birini seç; seçmediklerin gider:")}</span></div>
    <div class="yo-secenek">${sec.map(x => `<button class="yo-sec" ${cantada ? `data-act="buyuk" data-id="${esc(x.id)}"` : `data-buyuk="${esc(x.id)}"`}>${ikon(cfg, x)}<span><b>${esc(x.ad)}</b><br><span class="tiny">${esc(x.not)}</span></span></button>`).join("")}</div></div>`;
}
/** Büyük ödülü al ve kısa bir yazı dön. */
export function buyukSec(cfg: Config, s: GameState, id: string): string | undefined {
  const x = buyukAl(cfg, s, id); if (!x) return undefined;
  sfx("perfect"); buzz("heavy");
  if (x.tur === "buyu") return _t`${x.ad}: yeni yetenek açıldı.`;
  return Object.keys(x.emanete).length ? _t`${x.ad} senin. Çantana sığmadı: emanet sandığında (Çanta ekranı) bekliyor.` : _t`${x.ad} senin, çantanda.`;
}
/** Yan oyun ekranında büyük ödül düğmelerini bağla (kök öğeye bir kez). */
export function buyukBagla(kok: HTMLElement, cfg: Config, s: GameState, persist: () => void, yenile: () => void) {
  kok.addEventListener("click", e => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-buyuk]")?.dataset.buyuk; if (!id) return;
    e.stopPropagation(); const y = buyukSec(cfg, s, id); if (!y) return;
    persist(); yenile();
    const not = document.createElement("div"); not.className = "yo-toast"; not.textContent = y; document.body.appendChild(not); setTimeout(() => not.remove(), 2600);
  }, true);
}
/** Çanta ekranında emanet sandığı: yan oyunlardan gelip sığmayanlar ve bekleyen büyük ödül. */
export function emanetHtml(cfg: Config, s: GameState): string {
  const e = Object.entries(emanet(s)); const b = buyukHtml(cfg, s, true);
  if (!e.length && !b) return "";
  return `<section class="sec yo-emanet"><h3 style="margin:0">${_t("Emanet sandığı")}</h3><p class="tiny muted" style="margin:0">${_t("Yan oyunlardan getirdiklerin. Çantanda yer açınca al.")}</p>
    ${e.length ? `<div class="yo-esyalar">${e.map(([id, n]) => `<button class="yo-esya" data-act="emanet" data-id="${esc(id)}">${itemPic(id, 34)}<span>${esc(itemInfo(cfg, id).name)}${n > 1 ? ` ×${n}` : ""}</span><b>${_t("Al")}</b></button>`).join("")}</div>` : ""}${b}</section>`;
}
