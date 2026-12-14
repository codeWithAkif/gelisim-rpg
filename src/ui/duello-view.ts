// Rün düellosu ekranı (yan oyun): üstte gölge (canı, kalkanı, sıradaki niyeti), altta sen (can, kalkan, kut, eldeki kartlar).
// Karta dokun: maddenin ve biçimin işaretini çiz (gesture-view runePrompt); çizim ne iyiyse büyü o güçlü. Kural engine/duello.ts.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { type DKosu, type Duello, type Kart, type Odul, type Unsur, type Kalkan, kosuBaslat, duelloBaslat, kartOyna, turBitir, niyet, duelloSonu, odulSecenek, odulAl, siradakiKarsi, duelloKaydet,
  UNSUR_AD, UNSUR_RUN, TUR_RUN, YENER, UNSURLAR, KUT, DUELLO_SAYI } from "../engine/duello";
import { RUNES } from "../engine/gesture";
import { skillEase } from "../engine/timing";
import { Rng } from "../engine/rng";
import { runePrompt } from "./gesture-view";
import { esc } from "./sketch";
import { sfx, buzz } from "./feel";

const RENK: Record<Unsur, string> = { ates: "#B8461E", su: "#2E6486", toprak: "#7A5A2E", hava: "#6F8A7A", ayaz: "#4F9DB0", simsek: "#B8920B" };
const kartAd = (u: Unsur, tur: Kart["tur"]) => tur === "vur" ? _t`${UNSUR_AD[u]} vuruşu` : _t`${UNSUR_AD[u]} kalkanı`;
/** İşaretin küçük çizimi (kart üstünde, ne çizeceğini hatırlat). */
const runIkon = (id: string, renk: string) => { const pts = RUNES[id].pts.map(([x, y]) => `${(2 + x * 20).toFixed(1)},${(2 + y * 20).toFixed(1)}`).join(" ");
  return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${renk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
const kalkanYaz = (k: Kalkan | null) => k ? `<span class="dl-kalkan" style="border-color:${RENK[k.unsur]};color:${RENK[k.unsur]}">${esc(_t`${UNSUR_AD[k.unsur]} kalkanı ${k.deger}`)}</span>` : "";
const bar = (n: number, max: number, renk: string) => `<div class="dl-bar"><i style="width:${Math.max(0, n / max * 100)}%;background:${renk}"></i><b>${Math.ceil(n)}/${max}</b></div>`;

export function openDuello(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  void cfg;
  const el = document.createElement("div"); el.className = "olcer duello"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Rün düellosu"));
  document.body.appendChild(el);
  const rng = new Rng(((s.seed ^ Date.now()) >>> 0) || 1);
  let k: DKosu | null = null, d: Duello | null = null, odul: Odul[] = [], faz: "giris" | "duello" | "odul" | "son" = "giris", mesgul = false;
  let log: string[] = [], rekor = false;
  const ease = skillEase(s, "odak");

  /** Olayları yazıya döker, sesini çıkarır. */
  const olaylar = () => {
    if (!d) return; const ad = d.golge.ad;
    for (const o of d.olay) {
      if (o.k === "dagildi") { log.push(_t("İşaret dağıldı; büyü boşa gitti.")); sfx("bad"); }
      else if (o.k === "koru") log.push(o.kim === "ben" ? _t`${UNSUR_AD[o.kalkan.unsur]} kalkanı kurdun (${o.kalkan.deger}).` : _t`${ad}: ${UNSUR_AD[o.kalkan.unsur]} kalkanı (${o.kalkan.deger}).`);
      else if (o.k === "guclen") log.push(_t`${ad} güç topluyor: vuruşları +${o.guc}.`);
      else if (o.k === "yansit") { log.push(_t`Karşı madde! ${o.dmg} geri döndü.`); sfx("perfect"); }
      else if (o.k === "kirildi") log.push(o.kim === "ben" ? _t("Kalkanın kırıldı.") : _t`${ad} kalkanı kırıldı.`);
      else if (o.k === "vur") {
        const ek = o.carpan > 1 ? _t(" Kalkanı deldi!") : o.carpan === 0 ? _t(" Kalkana takıldı.") : o.kalkanaGitti ? _t` (${o.kalkanaGitti} kalkana)` : "";
        log.push((o.kim === "ben" ? _t`Vurdun: ${o.dmg}.` : _t`${ad} vurdu: ${o.dmg}.`) + ek);
        if (o.dmg) { sfx(o.kim === "ben" ? (o.carpan > 1 ? "crit" : "hit") : "hurt"); buzz(o.kim === "ben" ? "light" : "medium"); } }
    }
    d.olay = []; log = log.slice(-4);
  };
  const yeniDuello = () => { d = duelloBaslat(k!, rng); log = [`“${d.golge.laf}”`]; faz = "duello"; sfx("page"); };
  const bitti = () => {
    if (!d || !k || !d.sonuc) return false;
    duelloSonu(k, d);
    if (d.sonuc === "kazandi") { sfx("win"); buzz("medium"); }
    else { sfx("lose"); buzz("heavy"); }
    if (k.bitti) { rekor = duelloKaydet(s, k).rekor; persist(); faz = "son"; }
    else { odul = odulSecenek(k, d.golge, rng); faz = "odul"; }
    return true;
  };
  const odulYaz = (o: Odul) => o.k === "kart" ? _t`Yeni kart: ${kartAd(o.kart.unsur, o.kart.tur)} (${o.kart.guc})` : o.k === "sifa" ? _t`Soluklan: +${o.n} can` : o.k === "usta" ? _t("Ustalık: bütün büyüler %10 güçlü") : _t`${UNSUR_AD[o.unsur]} kartları +2`;
  const halka = () => `<p class="tiny muted dl-halka">${(["simsek", "su", "ates", "ayaz", "hava", "toprak", "simsek"] as Unsur[]).map((u, i, a) => `<b style="color:${RENK[u]}">${esc(UNSUR_AD[u])}</b>${i < a.length - 1 ? " ›" : ""}`).join(" ")} <i>${_t("(her biri sağındakini yener)")}</i></p>`;

  const draw = () => {
    if (faz === "giris") {
      const r = s.duello;
      el.innerHTML = _t`<div class="olcer-inner">
        <p class="hand muted" style="margin:0">Rün düellosu</p><h2 style="margin:0">Sarnıçtaki su aynası</h2>
        <p class="story-after" style="margin:0">Derya'nın sarnıcında durgun bir su var. Üstüne bir işaret çizersen eski Ölçerlerin gölgeleri yükselir ve seni sınar. Beş gölge; her biri bir öncekinden usta.</p>
        <div class="card tiny"><b>Nasıl:</b> Gölge ne yapacağını önceden gösterir. Elinden kart seç ve işaretlerini çiz: önce madde, sonra biçim (Hilal vurur, yatay çizgi korur). Her tur ${KUT} kart oynayabilirsin, sonra “Turu bitir”. Karşı maddeyle kurulan kalkan vuruşu tutar ve yarısını geri vurur; karşı maddeyle vuruş kalkanı deler.</div>
        ${halka()}
        ${r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi}/${DUELLO_SAYI} gölge · ${r.kosu} koşu</p>` : ""}
        <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Aynaya dokun</button></div></div>`;
      return;
    }
    if (faz === "odul" && k && d) {
      const sk = siradakiKarsi(k);
      el.innerHTML = _t`<div class="olcer-inner">
        <p class="hand muted" style="margin:0">Rün düellosu · ${k.sira}/${DUELLO_SAYI}</p><h2 style="margin:0">${esc(d.golge.ad)} dağıldı</h2>
        <p class="tiny" style="margin:0">Canın ${k.can}/${k.max} · destende ${k.deste.length} kart</p>
        ${sk ? _t`<div class="card tiny">Sıradaki: <b>${esc(sk.golge.ad)}</b>, ${esc(sk.golge.unvan)}. En çok <b style="color:${RENK[sk.unsur]}">${esc(UNSUR_AD[sk.unsur])}</b> ile vurur; <b style="color:${RENK[sk.karsi]}">${esc(UNSUR_AD[sk.karsi])}</b> kalkanı onu tutar.</div>` : ""}
        <h3 style="margin:4px 0 0">Bir şey al</h3>
        <div class="dl-oduller">${odul.map((o, i) => `<button class="btn" data-odul="${i}">${esc(odulYaz(o))}</button>`).join("")}</div></div>`;
      return;
    }
    if (faz === "son" && k) {
      el.innerHTML = _t`<div class="olcer-inner">
        <p class="hand muted" style="margin:0">Rün düellosu</p><h2 style="margin:0">${k.sira >= DUELLO_SAYI ? _t("Ayna durgunlaştı. Beşini de yendin!") : _t`${k.sira} gölge yendin`}</h2>
        ${rekor ? _t`<p class="hand green" style="margin:0">Yeni rekor!</p>` : _t`<p class="hand blue" style="margin:0">En iyi: ${s.duello?.enIyi ?? 0}/${DUELLO_SAYI}</p>`}
        <p class="story-after" style="margin:0">${k.sira >= DUELLO_SAYI ? _t("Derya suya baktı, bir şey demedi. Sonra gülümsedi.") : _t("Su yeniden durgunlaştı. Gölgeler bekler; yarın da buradalar.")}</p>
        <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Yeniden</button></div></div>`;
      return;
    }
    if (!k || !d) return;
    const n = niyet(d);
    const nYaz = n.tur === "vur" ? _t`${UNSUR_AD[n.unsur]} ile vuracak: ${n.guc}` : n.tur === "koru" ? _t`${UNSUR_AD[n.unsur]} kalkanı kuracak: ${n.guc}` : _t`Güç toplayacak: +${n.guc}`;
    const karsi = n.tur === "vur" ? UNSURLAR.find(u => YENER[u] === n.unsur)! : null;
    el.innerHTML = _t`<div class="olcer-inner dl">
      <p class="hand muted" style="margin:0">Rün düellosu · ${k.sira + 1}/${DUELLO_SAYI} · ${d.tur}. tur</p>
      <div class="card dl-golge"><div class="row" style="align-items:baseline"><h3 style="margin:0">${esc(d.golge.ad)}</h3><span class="tiny muted">${esc(d.golge.unvan)}</span><span style="flex:1"></span>${kalkanYaz(d.kalkan)}</div>
        ${bar(d.can, d.max, "var(--ink-soft)")}
        <p class="hand dl-niyet" style="margin:0;color:${RENK[n.unsur]}">Niyeti: ${esc(nYaz)}</p>
        ${karsi ? _t`<p class="tiny muted" style="margin:0"><b style="color:${RENK[karsi]}">${esc(UNSUR_AD[karsi])}</b> kalkanı tutar ve yarısını geri vurur.</p>` : ""}</div>
      <div class="dl-log">${log.map(l => `<div>${esc(l)}</div>`).join("")}</div>
      <div class="card dl-ben"><div class="row" style="align-items:center"><b>Sen</b><span class="dl-kut">${Array.from({ length: KUT }, (_, i) => `<i class="${i < d!.kut ? "on" : ""}"></i>`).join("")}</span><span style="flex:1"></span>${kalkanYaz(d.benKalkan)}</div>
        ${bar(k.can, k.max, "var(--red)")}</div>
      <div class="dl-el">${d.el.map(c => `<button class="dl-kart" data-kart="${c.id}" style="border-color:${RENK[c.unsur]}" ${d!.kut <= 0 || mesgul ? "disabled" : ""}>
        <span class="dl-kart-ad" style="color:${RENK[c.unsur]}">${esc(kartAd(c.unsur, c.tur))}</span><span class="dl-kart-guc">${c.guc}</span>
        <span class="dl-kart-run">${runIkon(UNSUR_RUN[c.unsur], RENK[c.unsur])}${runIkon(TUR_RUN[c.tur], "var(--ink)")}</span></button>`).join("")}</div>
      <div class="row"><button class="btn small" data-o="birak">Bırak</button><span style="flex:1"></span><button class="btn primary" data-o="tur" ${mesgul ? "disabled" : ""}>Turu bitir</button></div></div>`;
  };
  const kartla = async (id: number) => {
    if (!k || !d || mesgul || d.kut <= 0) return; const c = d.el.find(x => x.id === id); if (!c) return;
    mesgul = true; draw();
    const q = await runePrompt(el, { runes: [UNSUR_RUN[c.unsur], TUR_RUN[c.tur]], ease, guide: 0.55, spellName: kartAd(c.unsur, c.tur) });
    kartOyna(k, d, id, q); olaylar(); mesgul = false; bitti(); draw();
  };
  el.addEventListener("click", e => {
    const tg = e.target as HTMLElement; const o = tg.closest<HTMLElement>("[data-o]")?.dataset.o;
    const kid = tg.closest<HTMLElement>("[data-kart]")?.dataset.kart; const oi = tg.closest<HTMLElement>("[data-odul]")?.dataset.odul;
    if (o === "cik") { el.remove(); kapat(); return; }
    if (o === "basla") { k = kosuBaslat(s.knownElements); rekor = false; yeniDuello(); draw(); return; }
    if (o === "birak" && k && d) { d.sonuc = "yenildi"; bitti(); draw(); return; }
    if (o === "tur" && k && d && !mesgul) { turBitir(k, d, rng); olaylar(); bitti(); draw(); return; }
    if (kid) { void kartla(Number(kid)); return; }
    if (oi !== undefined && k) { odulAl(k, odul[Number(oi)]); sfx("good"); yeniDuello(); draw(); }
  });
  draw();
}
