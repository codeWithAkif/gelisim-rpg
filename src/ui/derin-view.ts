// Derin harabe ekranı (yan oyun): giriş, her derinlik bir harabe araması (scav-view.ts openScav), aralarda kamp.
// Kampta: bulduğun çanta, canın, sıradaki derinlik; daha derine in ya da yukarı çık (çanta kurtulur). Kural engine/derin-harabe.ts.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { type DerinKosu, derinBaslat, derinHazirla, derinSonuc, derinSoluklan, derinIn, derinCik, derinKaydet, derinSite, cantaDeger, bekcibasiDerin } from "../engine/derin-harabe";
import { siteRule, TIER_NAMES } from "../engine/scavenge";
import { ENEMIES } from "../content/world";
import { maxHp } from "../engine/combat";
import { itemInfo } from "../engine/inventory";
import { openScav } from "./scav-view";
import { itemPic } from "./art";
import { esc } from "./sketch";
import { sfx, buzz } from "./feel";
import { verilenHtml, buyukHtml, buyukBagla } from "./yan-odul-view";

export function openDerin(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div"); el.className = "olcer derin"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Derin harabe"));
  document.body.appendChild(el);
  let k: DerinKosu | null = null, sifa = 0, son: ReturnType<typeof derinKaydet> | null = null;
  const rekorYaz = () => { const r = s.derin; return r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · geçilen en derin kat ${r.enDerin} · ${r.kosu} iniş</p>` : ""; };
  const cantaYaz = (c: Record<string, number>, bakir: number) => {
    const e = Object.entries(c);
    return `<div class="dr-canta">${e.map(([id, n]) => `<span class="dr-esya">${itemPic(id, 34)}<b>${esc(itemInfo(cfg, id).name)}</b>${n > 1 ? `<i>×${n}</i>` : ""}</span>`).join("")}
      ${bakir ? `<span class="dr-esya"><b>${_t`${bakir} bakır`}</b></span>` : ""}${!e.length && !bakir ? `<span class="tiny muted">${_t("Çanta boş.")}</span>` : ""}</div>`;
  };
  /** Sıradaki derinliğin kısa tarifi: kat, oda, kim var, kural, bekçibaşı. */
  const onizle = (d: number) => {
    const x = derinSite(d), rl = siteRule(x);
    const kim = [...new Set(x.foes.map(f => ENEMIES[f]?.name ?? f))].join(", ");
    return _t`<div class="card tiny"><div><b>${d}. derinlik</b> · ${TIER_NAMES[x.tier]} · ${x.floors} kat, ${x.rooms} oda · ${esc(kim)}${rl ? _t`<br><b>${rl.name}:</b> ${rl.desc}` : ""}${bekcibasiDerin(d) ? _t("<br><b>Bekçibaşı</b> bu derinlikte; mühürlü sandığı o bekler.") : ""}</div></div>`;
  };
  const draw = () => {
    if (!k || son) {
      el.innerHTML = _t`<div class="olcer-inner">
        <p class="hand muted" style="margin:0">Derin harabe</p><h2 style="margin:0">${son && k ? (k.sonuc === "cikti" ? _t`${k.derinlik}. derinlikten sağ çıktın` : _t`${k.derinlik}. derinlikte düştün`) : _t("Aşağı inen merdivenler")}</h2>
        ${son && k ? (k.sonuc === "cikti" ? _t`<p class="story-after" style="margin:0">Gün ışığına çıktın. Çantanın değeri puana yazıldı; en değerlisinden birini yanına aldın.</p>${cantaYaz(k.canta, k.bakir)}` : k.kayip && (Object.keys(k.kayip.canta).length || k.kayip.bakir) ? _t`<p class="story-after" style="margin:0">Çanta aşağıda kaldı:</p>${cantaYaz(k.kayip.canta, k.kayip.bakir)}` : _t`<p class="story-after" style="margin:0">Aşağıda kimse seni beklemiyordu.</p>`)
          + _t`<p class="hand ${son.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${son.puan} puan${son.rekor ? _t(" · yeni rekor!") : ""}</p>`
        : _t`<p class="story-after" style="margin:0">Sarnıcın en dibinde bir kapak var; altında merdiven, merdivenin altında başka bir harabe, onun da altında bir başkası. Her inişte daha çok bekçi, daha karanlık katlar.</p>
        <div class="card tiny"><b>Nasıl:</b> Her derinlik bir harabe araması. Çıkışa varınca kamp: bulduğun her şey çantaya girer. Sonra seç: daha derine in ya da yukarı çık. Çıkarsan çantanın değeri puan olur; ölürsen hepsi aşağıda kalır. Can katlar arasında taşınır; kampta biraz soluklanırsın. İlk iki derinlik giriş katı, kolaydır. Yedinci derinlikte, sonra her beşte bir bekçibaşı.</div>
        <p class="tiny muted" style="margin:0">İniş ana kaydını değiştirmez. Sağ çıkınca ana oyuna birkaç bakır ve çantanın en değerli eşyasından biri gelir (günde iki kez); 5., 10., 15. derinliği ilk geçişinde büyük ödül.</p>`}
        ${son?.verilen ? verilenHtml(cfg, son.verilen) : son && k?.sonuc === "cikti" && !son.sayildi ? `<p class="tiny muted" style="margin:0">${_t("Bugünlük derin harabe ödülü bitti; ertesi gün yeniden.")}</p>` : ""}
        ${buyukHtml(cfg, s)}
        ${rekorYaz()}
        <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">${son ? _t("Yeniden in") : _t("Kapağı kaldır")}</button></div></div>`;
      return;
    }
    const m = maxHp(cfg, k.s), deger = cantaDeger(cfg, k.canta, k.bakir);
    el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Derin harabe · kamp</p><h2 style="margin:0">${k.derinlik}. derinlik geride kaldı</h2>
      <div class="dl-bar"><i style="width:${Math.max(0, k.s.hp / m * 100)}%;background:var(--red)"></i><b>${Math.ceil(k.s.hp)}/${m}</b></div>
      ${sifa ? _t`<p class="tiny green" style="margin:0">Merdiven başında soluklandın: +${sifa} can.</p>` : ""}
      <h3 style="margin:4px 0 0">Çanta <span class="tiny muted">(değeri ${deger})</span></h3>${cantaYaz(k.canta, k.bakir)}
      <h3 style="margin:4px 0 0">Aşağıda</h3>${onizle(k.derinlik + 1)}
      <div class="row"><button class="btn" data-o="yukari">Yukarı çık, çantayı kurtar</button><span style="flex:1"></span><button class="btn primary" data-o="in">Daha derine in</button></div></div>`;
  };
  const in_ = () => {
    if (!k) return; const site = derinHazirla(k); el.style.display = "none"; sfx("beat");
    openScav(cfg, k.s, site, () => {}, r => {
      derinSonuc(k!, r); el.style.display = "";
      if (k!.faz === "bitti") { son = derinKaydet(cfg, s, k!); persist(); buzz("heavy"); }
      else { sifa = derinSoluklan(cfg, k!); sfx("good"); }
      draw();
    });
  };
  buyukBagla(el, cfg, s, persist, () => draw());
  el.addEventListener("click", e => {
    const o = (e.target as HTMLElement).closest<HTMLElement>("[data-o]")?.dataset.o;
    if (o === "cik") { el.remove(); sfx("page"); kapat(); return; }
    if (o === "basla") { k = derinBaslat(cfg, s); son = null; sifa = 0; in_(); return; }
    if (o === "in" && k) { derinIn(k); in_(); return; }
    if (o === "yukari" && k) { derinCik(k); son = derinKaydet(cfg, s, k); persist(); sfx("win"); draw(); }
  });
  draw();
}
