// Derin harabe ekranı (yan oyun): giriş, her derinlik bir harabe araması (scav-view.ts openScav).
// Harabenin sağ ucundaki merdivenden inersen oyundan çıkmadan sıradaki derinlik açılır (merdiven başında biraz soluklanırsın);
// soldaki çıkıştan çıkarsan çanta kurtulur, iniş biter. Kural engine/derin-harabe.ts.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { type DerinKosu, derinBaslat, derinHazirla, derinSonuc, derinSoluklan, derinIn, derinCik, derinKaydet, derinSite, bekcibasiDerin } from "../engine/derin-harabe";
import { siteRule, TIER_NAMES } from "../engine/scavenge";
import { itemInfo } from "../engine/inventory";
import { openScav } from "./scav-view";
import { itemPic } from "./art";
import { esc } from "./sketch";
import { sfx, buzz } from "./feel";
import { verilenHtml, buyukHtml, buyukBagla } from "./yan-odul-view";

export function openDerin(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div"); el.className = "olcer derin"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Derin harabe"));
  document.body.appendChild(el);
  let k: DerinKosu | null = null, son: ReturnType<typeof derinKaydet> | null = null;
  const rekorYaz = () => { const r = s.derin; return r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · geçilen en derin kat ${r.enDerin} · ${r.kosu} iniş</p>` : ""; };
  const cantaYaz = (c: Record<string, number>, bakir: number) => {
    const e = Object.entries(c);
    return `<div class="dr-canta">${e.map(([id, n]) => `<span class="dr-esya">${itemPic(id, 34)}<b>${esc(itemInfo(cfg, id).name)}</b>${n > 1 ? `<i>×${n}</i>` : ""}</span>`).join("")}
      ${bakir ? `<span class="dr-esya"><b>${_t`${bakir} bakır`}</b></span>` : ""}${!e.length && !bakir ? `<span class="tiny muted">${_t("Çanta boş.")}</span>` : ""}</div>`;
  };
  const draw = () => {
    {
      el.innerHTML = _t`<div class="olcer-inner">
        <p class="hand muted" style="margin:0">Derin harabe</p><h2 style="margin:0">${son && k ? (k.sonuc === "cikti" ? _t`${k.derinlik}. derinlikten sağ çıktın` : _t`${k.derinlik}. derinlikte düştün`) : _t("Aşağı inen merdivenler")}</h2>
        ${son && k ? (k.sonuc === "cikti" ? _t`<p class="story-after" style="margin:0">Gün ışığına çıktın. Çantanın değeri puana yazıldı; en değerlisinden birini yanına aldın.</p>${cantaYaz(k.canta, k.bakir)}` : k.kayip && (Object.keys(k.kayip.canta).length || k.kayip.bakir) ? _t`<p class="story-after" style="margin:0">Çanta aşağıda kaldı:</p>${cantaYaz(k.kayip.canta, k.kayip.bakir)}` : _t`<p class="story-after" style="margin:0">Aşağıda kimse seni beklemiyordu.</p>`)
          + _t`<p class="hand ${son.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${son.puan} puan${son.rekor ? _t(" · yeni rekor!") : ""}</p>`
        : _t`<p class="story-after" style="margin:0">Sarnıcın en dibinde bir kapak var; altında merdiven, merdivenin altında başka bir harabe, onun da altında bir başkası. Her inişte daha çok bekçi, daha karanlık katlar.</p>
        <div class="card tiny"><b>Nasıl:</b> Her derinlik bir harabe araması. Zemin katın sağ ucunda aşağı inen merdiven var: inersen bulduklarınla birlikte doğrudan sıradaki derinliğe geçersin, merdivende biraz soluklanırsın. Soldaki çıkış yukarı çıkar: çantanın değeri puan olur. Ölürsen hepsi aşağıda kalır. Can derinlikler arasında taşınır. İlk iki derinlik giriş katı, kolaydır. Yedinci derinlikte, sonra her beşte bir bekçibaşı.</div>
        <p class="tiny muted" style="margin:0">İniş ana kaydını değiştirmez. Sağ çıkınca ana oyuna birkaç bakır ve çantanın en değerli eşyasından biri gelir (günde iki kez); 5., 10., 15. derinliği ilk geçişinde büyük ödül.</p>`}
        ${son?.verilen ? verilenHtml(cfg, son.verilen) : son && k?.sonuc === "cikti" && !son.sayildi ? `<p class="tiny muted" style="margin:0">${_t("Bugünlük derin harabe ödülü bitti; ertesi gün yeniden.")}</p>` : ""}
        ${buyukHtml(cfg, s)}
        ${rekorYaz()}
        <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">${son ? _t("Yeniden in") : _t("Kapağı kaldır")}</button></div></div>`;
    }
  };
  /** Merdivenden inince kısa yazı: hangi derinlik, kuralı, bekçibaşı, soluklanma. */
  const levha = (d: number, sifa: number) => {
    const x = derinSite(d), rl = siteRule(x), lv = document.createElement("div"); lv.className = "dr-levha";
    lv.innerHTML = _t`<b>${d}. derinlik</b><span>${TIER_NAMES[x.tier]} · ${x.floors} kat, ${x.rooms} oda</span>${rl ? `<span>${esc(rl.name)}</span>` : ""}${bekcibasiDerin(d) ? `<span>${_t("Bekçibaşı burada")}</span>` : ""}${sifa ? `<span class="green">${_t`Merdivende soluklandın: +${sifa} can`}</span>` : ""}`;
    document.body.appendChild(lv); setTimeout(() => lv.classList.add("git"), 1900); setTimeout(() => lv.remove(), 2600);
  };
  const in_ = () => {
    if (!k) return; const site = derinHazirla(k); el.style.display = "none"; sfx("beat");
    openScav(cfg, k.s, site, () => {}, r => {
      derinSonuc(k!, r);
      if (k!.faz === "kamp" && r.asagi) { const sf = derinSoluklan(cfg, k!); derinIn(k!); in_(); levha(k!.derinlik, sf); return; }   // merdivenden: oyundan çıkmadan sıradaki derinlik
      el.style.display = "";
      if (k!.faz === "bitti") { son = derinKaydet(cfg, s, k!); persist(); buzz("heavy"); }
      else { derinCik(k!); son = derinKaydet(cfg, s, k!); persist(); sfx("win"); }   // çıkıştan: çanta kurtuldu
      draw();
    });
  };
  buyukBagla(el, cfg, s, persist, () => draw());
  el.addEventListener("click", e => {
    const o = (e.target as HTMLElement).closest<HTMLElement>("[data-o]")?.dataset.o;
    if (o === "cik") { el.remove(); sfx("page"); kapat(); return; }
    if (o === "basla") { k = derinBaslat(cfg, s); son = null; in_(); levha(1, 0); return; }
  });
  draw();
}
