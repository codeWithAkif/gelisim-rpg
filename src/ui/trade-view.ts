// Kervan kurma penceresi: nereye, ne yük, kim korur. Kâr tahmini ve yolun tehlikesi yola çıkmadan görünür.
import { _t } from "../i18n";
import type { GameState } from "../engine/state";
import {
  postAt, openPosts, buyPrice, sellTotal, planCaravan, sendCaravan, buyCart, nextCartCost, cartsFree, tradeOf, guardPower,
} from "../engine/trade";
import { GOODS, REGION_NAMES, route, CART_CAP, type Region } from "../content/trade";
import { est, heroDef, heroStats, ROLE_NAMES } from "../engine/estate";
import { esc } from "./sketch";
import { artUrl } from "./art";
import { caravanTip } from "../engine/coach";
import { sfx, buzz } from "./feel";
import { eslikPlan, kervanlaGit } from "../engine/kervan-eslik";
import { yolKamplari, kampDolu, kampKalan } from "../engine/haydut";
import { MUHAFIZ, ESLIK_YAVAS } from "../content/kervan";
import { config } from "../engine/config";

export function openCaravan(s: GameState, done: { persist: () => void; render: () => void; toast: (t: string) => void; eslik?: () => void }) {
  const here = postAt(s.location); if (!here) { done.toast(_t("Kervan bir ticaret yerinden çıkar")); return; }
  const dests = openPosts(s).filter(r => r !== here && route(here, r));
  let to: Region | undefined = dests[0];
  const cargo: Record<string, number> = {}; const guards = new Set<string>(); let muh = 0; let eslik = false;
  const bg = document.createElement("div"); bg.className = "modal-bg";
  const box = document.createElement("div"); box.className = "modal caravan"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
  bg.appendChild(box); document.body.appendChild(bg);

  const draw = () => {
    const t = tradeOf(s); const cap = cartsFree(s) * CART_CAP; const cc = nextCartCost(s);
    const p = to ? (eslik ? eslikPlan(config, s, to, cargo, [...guards], muh) : planCaravan(s, to, cargo, [...guards], { muhafiz: muh })) : null;
    const units = p?.units ?? 0;
    const rows = to ? GOODS.map(g => {
      const buy = buyPrice(s, here, g.id); const sell1 = sellTotal(s, to!, g.id, 1); const gain = sell1 - buy; const n = cargo[g.id] ?? 0;
      return _t`<div class="cv-row"><div class="cv-g"><b>${esc(g.name)}</b><span class="tiny muted">alış ${buy} · orada ~${sell1}</span></div>
        <span class="cv-gain ${gain > 0 ? "green" : "red"}">${gain > 0 ? "+" : ""}${gain}</span>
        <div class="cv-step"><button class="btn small" data-c="-" data-id="${g.id}" ${n ? "" : "disabled"}>−</button><b>${n}</b><button class="btn small" data-c="+" data-id="${g.id}" ${units < cap ? "" : "disabled"}>+</button></div></div>`;
    }).join("") : "";
    const heroes = est(s).heroes!;
    const gchips = heroes.map(h => { const d = heroDef(h.id)!; const free = h.status === "evde"; const on = guards.has(h.id);
      return `<button class="chip ${on ? "on" : ""}" data-c="g" data-id="${h.id}" ${free ? "" : "disabled"}>${esc(d.name.split(" ")[0])} · ${ROLE_NAMES[d.role]} ${Math.round(heroStats(h).power)}${free ? "" : _t(" (meşgul)")}</button>`; }).join("");
    const gp = guardPower(s, [...guards], muh);
    const kamplar = to ? yolKamplari(here, to).map(k => `<span class="${kampDolu(s, k.id) ? "red" : "green"}">${esc(k.ad)}: ${kampDolu(s, k.id) ? "dolu" : _t`boş (${kampKalan(s, k.id)} gün)`}</span>`).join(" · ") : "";
    const eslikDk = p && "minutes" in p ? (p as { minutes: number }).minutes : 0;
    const verdict = !p || !units ? "" : p.power >= p.need * 1.3 ? _t`<span class="green">Pusu olursa büyük ihtimalle püskürtürler.</span>`
      : p.power >= p.need * 0.7 ? _t`<span>Pusu olursa ucu ucuna; yük gidebilir.</span>` : _t`<span class="red">Pusu olursa yükün çoğu gider.</span>`;
    // ilk kervanda Selim o an yapılacak tek şeyi söyler
    const tipText = s.story.flags.ogretici_kervan === undefined ? caravanTip({ carts: t.carts, freeCarts: cartsFree(s), dests: dests.length, to, units, heroes: heroes.length, guards: guards.size }) : "";
    const sel = artUrl("portre_selim");
    const tip = tipText ? _t`<div class="cv-tip">${sel ? `<img src="${sel}" alt="">` : ""}<div><div class="hand">Selim</div><div class="tiny">${esc(tipText)}</div></div></div>` : "";
    box.innerHTML = _t`<p class="hand muted" style="margin:0">Kervan · ${esc(REGION_NAMES[here])}</p><h2>Ucuz al, uzağa götür</h2>${tip}
      <div class="odds"><span>Araba <b>${t.carts}</b> (boşta ${cartsFree(s)})</span><span>Yük yeri <b>${units}/${cap}</b></span><span>Cebin <b>${s.money}</b></span></div>
      ${cc !== null ? _t`<div class="row"><button class="btn small" data-c="cart" ${s.money >= cc ? "" : "disabled"}>${t.carts ? _t("Bir araba daha") : _t("Araba al")} (${cc} bakır, ${CART_CAP} yük)</button></div>` : ""}
      ${dests.length ? _t`<h3>Nereye?</h3><div class="chips">${dests.map(r => { const rt = route(here, r)!; return _t`<button class="chip ${to === r ? "on" : ""}" data-c="to" data-id="${r}">${esc(REGION_NAMES[r])} · ${rt.days} gün · tehlike ${rt.danger}</button>`; }).join("")}</div>`
        : _t`<p class="hand blue" style="margin:0">Mal götürebileceğin, daha önce gördüğün başka bir pazar yok. Önce oralara bir kez git.</p>`}
      ${to ? _t`<h3>Yük</h3><p class="tiny muted" style="margin:0">Sayı: birim başına tahmini kâr. Aynı maldan çok satarsan fiyat düşer; satış varış günündeki fiyatla olur.</p><div class="cv-list">${rows}</div>
        <h3>Korumalar</h3>${heroes.length ? `<div class="chips">${gchips}</div>` : _t`<p class="tiny muted" style="margin:0">Adamın yok; kervan korumasız gider. Adam tutmak için Diyar'a bak.</p>`}
        <h3>Kiralık muhafız</h3><div class="cv-step"><button class="btn small" data-c="m-" ${muh ? "" : "disabled"}>−</button><b>${muh}</b><button class="btn small" data-c="m+" ${muh < MUHAFIZ.enCok ? "" : "disabled"}>+</button>
          <span class="tiny muted">kişi başı günde ${MUHAFIZ.gunluk} bakır · gücü ${MUHAFIZ.guc}</span></div>
        <h3>Sen de gider misin?</h3><div class="chips"><button class="chip ${eslik ? "on" : ""}" data-c="eslik">${eslik ? _t("Kervanla gidiyorum") : _t("Kervanla git, koru")}</button></div>
        <p class="tiny muted" style="margin:0">${eslik ? _t`Arabalarla yol ${ESLIK_YAVAS} kat uzun sürer${eslikDk ? _t` (~${Math.round(eslikDk / 60 * 10) / 10} saat)` : ""}; pusu olursa haydutları sen karşılarsın. Vardığın an yük satılır.` : _t("Bir kervana sen eşlik edersin; ötekilerine adam ya da muhafız tutarsın.")}</p>
        ${kamplar ? _t`<p class="tiny" style="margin:4px 0 0"><b>Yoldaki haydut yatakları:</b> ${kamplar}. Basıp boşaltırsan yol bir hafta sakin.</p>` : ""}
        <p class="tiny" style="margin:4px 0 0"><b>Yol:</b> ${esc(p?.threat ?? "")}. Pusu ihtimali %${Math.round((p?.ambush ?? 0) * 100)}${gp.scout ? _t(" (izci yolu kolluyor)") : ""}. Korumaların gücü ${Math.round(p?.power ?? gp.power)}, gereken ~${Math.round(p?.need ?? 0)}. ${verdict}</p>
        <div class="odds"><span>Maliyet <b>${p?.cost ?? 0}</b>${p?.fee ? _t` <small>(muhafız ${p.fee})</small>` : ""}</span><span>Tahmini satış <b>${p?.estimate ?? 0}</b></span><span>Pususuz kâr <b class="${(p?.estimate ?? 0) - (p?.cost ?? 0) >= 0 ? "green" : "red"}">${(p?.estimate ?? 0) - (p?.cost ?? 0)}</b></span><span>Beklenen <b class="${(p?.beklenen ?? 0) >= 0 ? "green" : "red"}">${(p?.beklenen ?? 0) > 0 ? "+" : ""}${p?.beklenen ?? 0}</b></span><span>Varış <b>${eslik ? "seninle" : _t`${p?.days ?? 0} gün`}</b></span></div>
        ${p && units && p.estimate > p.cost && p.beklenen <= 0 ? _t`<p class="tiny red" style="margin:0">Pusu riskiyle bu sefer kâr etmez: muhafız tut, adam gönder ya da kervanla kendin git.</p>` : ""}
        ${p && !p.ok && (units || eslik) ? `<p class="tiny red" style="margin:0">${esc(p.reason ?? "")}</p>` : ""}` : ""}
      <div class="row"><button class="btn primary" data-c="send" ${p?.ok ? "" : "disabled"}>${eslik ? _t("Kervanla yola çık") : _t("Yola çıkar")}</button><button class="btn" data-c="close">Kapat</button></div>`;
  };
  box.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-c]"); if (!b || b.disabled) return;
    const c = b.dataset.c, id = b.dataset.id ?? "";
    if (c === "close") { bg.remove(); return; }
    if (c === "cart") { const r = buyCart(s); sfx(r.ok ? "coin" : "bad"); done.toast(r.ok ? _t("Araba aldın.") : r.reason ?? ""); done.persist(); }
    if (c === "to") to = id as Region;
    if (c === "+") cargo[id] = (cargo[id] ?? 0) + 1;
    if (c === "-") cargo[id] = Math.max(0, (cargo[id] ?? 0) - 1);
    if (c === "m+") muh = Math.min(MUHAFIZ.enCok, muh + 1);
    if (c === "m-") muh = Math.max(0, muh - 1);
    if (c === "eslik") eslik = !eslik;
    if (c === "send" && to && eslik) {
      const r = kervanlaGit(config, s, to, cargo, [...guards], muh, Date.now());
      if (r.ok) { s.story.flags.ogretici_kervan ??= s.day; sfx("coin"); buzz("medium"); done.toast(_t`Kervanla ${REGION_NAMES[to]} yolundasın.`); done.persist(); bg.remove(); (done.eslik ?? done.render)(); return; }
      done.toast(r.reason ?? ""); sfx("bad"); draw(); return;
    }
    if (c === "g") { if (guards.has(id)) guards.delete(id); else guards.add(id); }
    if (c === "send" && to) {
      const r = sendCaravan(s, to, cargo, [...guards], { muhafiz: muh });
      if (r.ok) { s.story.flags.ogretici_kervan ??= s.day; sfx("coin"); buzz("medium"); done.toast(_t`Kervan yola çıktı: ${r.days} gün sonra ${REGION_NAMES[to]}'ta. Sonucu uyuyunca öğrenirsin.`); done.persist(); done.render(); bg.remove(); return; }
      done.toast(r.reason ?? ""); sfx("bad");
    }
    sfx("tap"); draw();
  });
  draw();
}
