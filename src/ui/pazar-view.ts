// Pazar: tezgâhlar yan yana bir çarşı şeridinde durur; birine dokununca malları tezgâhın üstünde büyük resimlerle görünür.
// Bir mala dokunmak satın almaz: mal kartı açılır, adedini seçip orada alır ya da satarsın (yanlış dokunuş para götürmesin).
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { MARKETS } from "../content/world";
import { PLACES } from "../content/map";
import { TUCCAR, type Tezgah } from "../content/pazar";
import { pazarTezgahlari, satisToplami } from "../engine/pazar";
import { itemInfo, stacks, freeCount } from "../engine/inventory";
import { canSell, dayFactor } from "../engine/finance";
import { place } from "../engine/travel";
import { itemPic } from "./art";
import { esc, roughPath, VITAL_ICONS } from "./sketch";

const coin = () => `<span class="coin">${VITAL_ICONS.coin}</span>`;
/** Tezgâh çizimi: çizgili tente, iki direk, tahta tezgâh. */
function tezgahCiz(renk: [string, string], seed: number): string {
  let tente = "";
  for (let i = 0; i < 7; i++) { const x = 4 + i * 16, c = renk[i % 2];
    tente += `<rect x="${x}" y="8" width="16" height="17" fill="${c}"/><path d="M${x},25 a8,6 0 0 0 16,0 Z" fill="${c}"/>`; }
  const cizgi = (pts: [number, number][], k = 0, kapali = false) => `<path d="${roughPath(pts, 0.9, seed + k, kapali)}" class="tz-ink"/>`;
  return `<svg class="tz-svg" viewBox="0 0 120 96" aria-hidden="true">
    ${cizgi([[12, 26], [12, 92]], 1)}${cizgi([[108, 26], [108, 92]], 2)}
    ${tente}${cizgi([[3, 8], [117, 7], [117, 25], [3, 25]], 3, true)}
    <rect x="5" y="62" width="110" height="28" class="tz-tahta"/>${cizgi([[5, 62], [115, 61], [115, 90], [5, 90]], 4, true)}${cizgi([[5, 76], [115, 76]], 5)}
  </svg>`;
}
function tezgahButon(t: Pick<Tezgah, "id" | "ad" | "renk">, mallar: string[], on: boolean, i: number): string {
  return `<button class="tezgah${on ? " on" : ""}" data-act="tezgah" data-id="${t.id}" aria-pressed="${on}">
    ${tezgahCiz(t.renk, 11 + i * 7)}<span class="tz-mal">${mallar.slice(0, 3).map(id => itemPic(id, 24)).join("")}</span><span class="tz-ad">${esc(t.ad)}</span></button>`;
}

export function pazarHtml(cfg: Config, s: GameState, secili?: string): string {
  const market = MARKETS[s.location];
  if (!market) {
    const ids = Object.keys(MARKETS); const near = ids.find(id => (PLACES.find(p => p.id === id)?.region ?? "taspinar") === (s.region ?? "taspinar")) ?? ids[0];
    const nm = MARKETS[near]?.name ?? "pazar"; const pl = place(near)?.name ?? "";
    return _t`<section class="sec"><h2>Pazar</h2><p style="margin:0">Burada pazar yok.</p><p class="muted" style="margin:0">Alıp satmak istersen <b>${esc(pl)}</b> (${esc(nm)}) tarafına git.</p>
      <div class="row"><button class="btn small blue" data-act="show-place" data-id="${near}">${esc(pl)} · haritada göster</button></div></section>`;
  }
  const tz = pazarTezgahlari(market.items);
  const satilik = [...new Set(stacks(cfg, s).map(x => x.id))];
  const sec = secili === TUCCAR.id || tz.some(x => x.tezgah.id === secili) ? secili! : tz[0]?.tezgah.id ?? TUCCAR.id;
  const serit = tz.map((x, i) => tezgahButon(x.tezgah, x.mallar, x.tezgah.id === sec, i)).join("") + tezgahButon(TUCCAR, satilik, sec === TUCCAR.id, tz.length);
  let govde: string;
  if (sec === TUCCAR.id) {
    const kart = satilik.map(id => { const it = itemInfo(cfg, id); const c = canSell(cfg, s, id); const n = freeCount(cfg, s, id); const df = dayFactor(s, s.location, id);
      return `<button class="mal${c.ok ? "" : " kapali"}" data-act="mal-sat" data-id="${id}">${itemPic(id, 52)}<span class="ml-ad">${esc(it.name)}</span>
        <span class="ml-fiyat">${c.ok ? `${coin()}+${c.price}` : `<span class="tiny">${esc(c.reason ?? "")}</span>`}</span>${n > 1 ? `<i class="ml-n">×${n}</i>` : ""}${c.ok && df > 1.1 ? `<i class="ml-iyi">↑</i>` : ""}</button>`; }).join("");
    govde = _t`<div class="tz-ust"><b>${esc(TUCCAR.satici)}</b><span class="hand">"${esc(TUCCAR.ses)}"</span></div>${kart ? `<div class="mal-izgara">${kart}</div>` : _t`<p class="muted" style="margin:0">Satacak bir şeyin yok.</p>`}`;
  } else {
    const x = tz.find(t => t.tezgah.id === sec)!;
    const kart = x.mallar.map(id => { const it = itemInfo(cfg, id); const p = it.price ?? 0; const n = s.inventory[id] ?? 0;
      return `<button class="mal${s.money < p ? " pahali" : ""}" data-act="mal-al" data-id="${id}">${itemPic(id, 52)}<span class="ml-ad">${esc(it.name)}</span><span class="ml-fiyat">${coin()}${p}</span>${n ? `<i class="ml-n">${n}</i>` : ""}</button>`; }).join("");
    govde = `<div class="tz-ust"><b>${esc(x.tezgah.satici)}</b><span class="hand">"${esc(x.tezgah.ses)}"</span></div><div class="mal-izgara">${kart}</div>`;
  }
  return _t`<section class="sec pazar"><div class="entry-head"><h2>${esc(market.name)}</h2><span class="hand">${coin()}${s.money} bakır</span></div>
    <p class="muted tiny" style="margin:0">Tezgâhları gez: birine dokun, malına bak. Bir mala dokununca adedini seçip alırsın.</p>
    <div class="carsi">${serit}</div><div class="tz-govde">${govde}</div></section>`;
}

/** Mal kartı: büyük resim, ne işe yaradığı, adet ve toplam; al ya da sat. */
export function malKarti(cfg: Config, s: GameState, id: string, mod: "al" | "sat", adet: number, saglar: string): { html: string; enCok: number; olur: boolean } {
  const it = itemInfo(cfg, id); const var_ = s.inventory[id] ?? 0;
  if (mod === "al") {
    const p = it.price ?? 0; const enCok = Math.max(1, Math.min(10, p ? Math.floor(s.money / p) : 10)); const tot = p * adet; const olur = s.money >= tot;
    return { enCok, olur, html: _t`<div class="mk-ust">${itemPic(id, 84)}<div><h2>${esc(it.name)}</h2><p class="tiny muted" style="margin:0">${esc(it.desc)}</p>${saglar}</div></div>
      <div class="odds"><span>Tanesi <b>${coin()}${p}</b></span><span>Çantanda <b>${var_}</b></span><span>Kesende <b>${coin()}${s.money}</b></span></div>
      <div class="adet"><button class="btn" data-adet="-1" aria-label="Azalt">−</button><b>${adet}</b><button class="btn" data-adet="1" aria-label="Artır">+</button><button class="btn small" data-adet="max">En çok (${enCok})</button></div>
      <button class="btn primary mk-tamam" data-mk="al" ${olur ? "" : "disabled"}>${olur ? _t`Al · ${adet} tane · ${tot} bakır` : _t`${tot} bakır gerekir`}</button>` };
  }
  const c = canSell(cfg, s, id); const n = Math.max(0, freeCount(cfg, s, id)); const enCok = Math.max(1, n); const a = Math.min(adet, enCok); const tot = c.ok ? satisToplami(cfg, s, id, a) : 0;
  return { enCok, olur: c.ok && n >= a, html: _t`<div class="mk-ust">${itemPic(id, 84)}<div><h2>${esc(it.name)}</h2><p class="tiny muted" style="margin:0">${esc(it.desc)}</p></div></div>
    <div class="odds"><span>Şimdi tanesi <b>${coin()}${c.price}</b></span><span>Satabileceğin <b>${n}</b></span><span>Kesende <b>${coin()}${s.money}</b></span></div>
    ${c.ok ? _t`<div class="adet"><button class="btn" data-adet="-1" aria-label="Azalt">−</button><b>${a}</b><button class="btn" data-adet="1" aria-label="Artır">+</button><button class="btn small" data-adet="max">Hepsi (${enCok})</button></div>
    <p class="tiny muted" style="margin:0">Aynı maldan çok satınca fiyat düşer.</p>
    <button class="btn primary mk-tamam" data-mk="sat">Sat · ${a} tane · +${tot} bakır</button>` : `<p class="red" style="margin:0">${esc(c.reason ?? "")}</p>`}` };
}
