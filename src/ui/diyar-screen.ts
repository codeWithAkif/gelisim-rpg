// Diyar sayfası: rütbe, ev, işletmeler, adamlar, görev panosu. Karar sayfası.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import {
  est, rankOf, RANKS, HOUSES, HOME_PLACES, VENTURES, HEROES, ROLE_NAMES, heroDef, heroStats, heroLimit, houseOf, canBuyHouse, jobsFor, canAssign, successChance,
  canFound, canUpVenture, ventureUpCost, heroOf, xpFor, PARTY_MAX, togglePartyCheck, jobDef, rankNo, venturesOpen, heroSkill, SKILL_NAMES,
} from "../engine/estate";
import { homePets } from "../engine/pet";
import { itemInfo, freeCount } from "../engine/inventory";
import { place } from "../engine/travel";
import { esc, ICONS } from "./sketch";
import { personPic, itemPic } from "./art";
import type { UiState } from "./screens";
import { tradeOpen, tradeOf, cartsFree, nextCartCost, openPosts, postAt, goodValue, kurtarmaPlan, type Caravan } from "../engine/trade";
import { TRADE_POSTS, REGION_NAMES, CART_CAP, GOODS, good } from "../content/trade";
import { acikKamplar, kampDolu, kampKalan } from "../engine/haydut";
import { atHazir } from "../engine/at";
import { AT, KAMP_DOLMA } from "../content/kervan";

const TABS: [string, string][] = [["genel", _t("Genel")], ["kervan", _t("Ticaret")], ["ev", _t("Ev")], ["isletme", _t("İşletme")], ["adamlar", _t("Adamlar")], ["pano", _t("Pano")]];
const STATUS: Record<string, string> = { evde: "evde", yolda: "seninle", gorevde: _t("görevde"), yarali: _t("yaralı") };

export function diyarScreen(cfg: Config, s: GameState, ui: UiState): string {
  const open = venturesOpen(s); const tabs = TABS.filter(([id]) => (open || (id !== "isletme" && id !== "pano")) && (id !== "kervan" || tradeOpen(s)));
  const tab = tabs.some(([id]) => id === ui.diyarTab) ? ui.diyarTab! : tabs.some(([id]) => id === "kervan") && tradeOf(s).caravans.some(c => c.durum === "baskin") ? "kervan" : "genel";
  const seg = `<div class="seg" role="tablist">${tabs.map(([id, n]) => `<button role="tab" class="${tab === id ? "on" : ""}" data-act="diyartab" data-id="${id}" aria-selected="${tab === id}">${n}</button>`).join("")}</div>`;
  const body = tab === "kervan" ? kervanTab(s) : tab === "ev" ? evTab(cfg, s) : tab === "isletme" ? isletmeTab(cfg, s) : tab === "adamlar" ? adamlarTab(cfg, s) : tab === "pano" ? panoTab(cfg, s) : genelTab(cfg, s);
  return `<div class="page">${seg}${body}</div>`;
}
const chips = (cfg: Config, s: GameState, c: { money: number; items: Record<string, number> }) =>
  _t`<span class="chip ${s.money >= c.money ? "" : "miss"}">${c.money} bakır</span>` + Object.entries(c.items).map(([k, n]) => `<span class="chip ${freeCount(cfg, s, k) >= n ? "" : "miss"}">${n} ${esc(itemInfo(cfg, k).name)}</span>`).join("");

function genelTab(_cfg: Config, s: GameState): string {
  const r = rankOf(s); const e = est(s); const wages = e.heroes!.reduce((n, h) => n + heroDef(h.id)!.wage, 0);
  const upkeep = VENTURES.reduce((n, d) => n + (e.ventures![d.id]?.worker ? d.upkeep * e.ventures![d.id].lv : 0), 0);
  return _t`<section class="sec"><h1>Diyar</h1><p class="lede">Tekrar eden işleri adamlarına bırakırsın.</p>
    <div class="card"><div class="entry-head"><span class="entry-title" style="font-size:26px">${esc(r.rank.name)}</span><span class="entry-meta">nüfuz ${r.score}${r.next ? ` / ${r.next.at}` : ""}</span></div>
      <div class="gb"><div class="gf" style="width:${Math.round(r.frac * 100)}%;background:var(--red)"></div></div>
      <p class="tiny" style="margin:4px 0 0">${esc(r.rank.unlocks)}</p>${r.next ? _t`<p class="tiny muted" style="margin:0">Sıradaki: <b>${esc(r.next.name)}</b>: ${esc(r.next.unlocks)}</p>${r.eksik.length ? _t`<p class="tiny red" style="margin:2px 0 0"><b>Eksik:</b> ${esc(r.eksik.join(" · "))}</p>` : ""}` : ""}
      <p class="tiny muted" style="margin:4px 0 0">Nüfuz; tanınırlık, güven, tamamlanan işler, evin, işletmelerin ve adamlarının toplamından gelir.</p></div></section>
    <section class="sec"><h2>Durum</h2><div class="odds">
      <span>Ev <b>${houseOf(s)?.name ?? "yok"}</b></span><span>İşletme <b>${Object.keys(e.ventures!).length}</b></span><span>Adam <b>${e.heroes!.length}/${heroLimit(s)}</b></span><span>Evcil <b>${(s.pet ? 1 : 0) + homePets(s).length}</b></span></div>
      <p class="tiny muted" style="margin:4px 0 0">Günlük gider: maaş ${wages} + bakım ${upkeep} bakır. Her gece uyuyunca ödenir.</p></section>
    ${e.reports!.length ? _t`<section class="sec"><h2>Dün gece</h2>${e.reports!.map(x => `<div class="note">${esc(x)}</div>`).join("")}</section>` : ""}
    <section class="sec"><h3>Nereden başlamalı?</h3><p class="tiny muted" style="margin:0">${venturesOpen(s) ? _t`1) Köy meydanında <b>ev kur</b>. 2) Bir <b>adam tut</b>. 3) Rütbe 2'de <b>işletme</b> kur, adama işletmeyi ver. 4) Tekrarlı işleri <b>Pano</b>'dan adamlarına ata.` : _t`1) Köy meydanında <b>ev kur</b>: kendi yatağında daha iyi dinlenirsin. 2) Bir <b>adam tut</b>: yanında gezen adam savaşta yardım eder. İşletme ve görev panosu ileride, adın şehre ulaşınca açılır.`}</p></section>`;
}
const DURUM: Record<string, [string, string]> = { yolda: ["yolda", ""], puskurttu: [_t("pusu püskürtüldü"), "green"], baskin: ["BASILDI", "red"], kurtarildi: [_t("kurtarıldı"), "green"], yagmalandi: [_t("yağmalandı"), "red"] };
function kervanKart(s: GameState, c: Caravan): string {
  const load = Object.entries(c.cargo).map(([id, n]) => `${n} ${good(id)?.name ?? id}`).join(", ");
  const g = c.guards.map(id => heroDef(id)?.name.split(" ")[0] ?? id);
  const korum = [...g, ...(c.muhafiz ? [_t`${c.muhafiz} kiralık muhafız`] : []), ...(c.eslik ? ["sen"] : [])].join(", ");
  const total = Math.max(1, c.arrive - c.depart); const frac = c.eslik ? 0.5 : Math.min(1, (s.day - c.depart) / total);
  const [dn, dc] = DURUM[c.durum ?? "yolda"];
  const kp = c.durum === "baskin" ? kurtarmaPlan(s, c.id) : null;
  return _t`<div class="card${c.durum === "baskin" ? " alert" : ""}"><div class="entry-head"><span class="entry-title" style="font-size:20px">${esc(REGION_NAMES[c.from])} → ${esc(REGION_NAMES[c.to])}</span>
      <span class="entry-meta ${dc}">${esc(dn)} · ${c.eslik ? "seninle" : c.arrive - s.day <= 0 ? _t("bu gece varır") : _t`${c.arrive - s.day} gün kaldı`}</span></div>
    <div class="gb"><div class="gf" style="width:${Math.round(frac * 100)}%;background:var(${c.durum === "baskin" ? "--red" : "--blue"})"></div></div>
    <div class="tiny">${esc(load)} · ${c.paid} bakırlık yük</div><div class="tiny muted">${korum ? _t`Koruyan: ${esc(korum)}` : _t("Korumasız")}${c.not ? ` · ${esc(c.not)}` : ""}</div>
    ${kp ? _t`<div class="row" style="margin-top:6px"><button class="btn small primary" data-act="kurtar" data-id="${c.id}" ${kp.ok ? "" : "disabled"}>Ata bin, yetiş (${kp.dakika} dk, ${kp.foes.length} haydut)</button></div>
      ${kp.ok ? _t`<div class="tiny muted">Bu gece yetişen olmazsa yük yağmalanır.</div>` : `<div class="tiny red">${esc(kp.reason ?? "")}</div>`}` : ""}</div>`;
}
function kervanTab(s: GameState): string {
  const t = tradeOf(s); const cc = nextCartCost(s); const post = postAt(s.location);
  const baskin = t.caravans.filter(c => c.durum === "baskin"); const road = t.caravans.filter(c => c.durum !== "baskin");
  const hist = (t.history ?? []).map(h => _t`<div class="ledger-row"><small>gün ${h.day}</small><span>${esc(h.text)}</span><b class="${h.profit >= 0 ? "green" : "red"}">${h.profit > 0 ? "+" : ""}${h.profit}</b></div>`).join("");
  const posts = openPosts(s);
  const at = s.at ? _t`<div class="card"><div class="entry-head"><span class="entry-title">${esc(s.at.ad)}</span><span class="entry-meta ${atHazir(s) ? "" : "red"}">${atHazir(s) ? _t("koşmaya hazır") : _t("aç, koşmaz")}</span></div>
      <p class="tiny" style="margin:0">Yem ve ahır her gece ${AT.bakim} bakır. Atla yol ${AT.hiz} kat kısa ve daha az yorucu; basılan kervana yetişirsin.</p>
      <div class="row" style="margin-top:6px"><button class="btn small" data-act="at-sat">Sat (${s.at.ac ? Math.round(AT.satis / 2) : AT.satis} bakır)</button></div></div>`
    : _t`<p class="tiny muted" style="margin:0">Atın yok. Karaçam çarşısındaki ahırda ${AT.fiyat} bakıra at alınır (her gece ${AT.bakim} bakır yem). Atsız, basılan kervana yetişemezsin.</p>`;
  const kamplar = acikKamplar(s).map(k => _t`<div class="entry"><div class="entry-head"><span class="entry-title" style="font-size:18px">${esc(k.ad)}</span>
      <span class="entry-meta ${kampDolu(s, k.id) ? "red" : "green"}">${kampDolu(s, k.id) ? "dolu" : _t`boş · ${kampKalan(s, k.id)} gün sonra dolar`}</span></div>
    <div class="tiny muted">${esc(k.yollar.map(([a, b]) => `${REGION_NAMES[a]}–${REGION_NAMES[b]}`).join(", "))}</div>
    <div class="row"><button class="btn small" data-act="show-place" data-id="${k.yer}">Haritada göster</button></div></div>`).join("");
  const fiyat = posts.length > 1 ? _t`<section class="sec"><h2>Bugünkü fiyatlar</h2><p class="tiny muted" style="margin:0">Her pazarda bir denkin değeri. Ucuz yerde al, pahalı yere götür.</p>
    <div class="cv-table"><table><tr><th></th>${posts.map(r => `<th>${esc(REGION_NAMES[r])}</th>`).join("")}</tr>
    ${GOODS.map(g => { const v = posts.map(r => Math.round(goodValue(s, r, g.id))); const lo = Math.min(...v), hi = Math.max(...v);
      return `<tr><td>${esc(g.name)}</td>${v.map(x => `<td class="${x === lo ? "green" : x === hi ? "red" : ""}">${x}</td>`).join("")}</tr>`; }).join("")}</table></div></section>` : "";
  return _t`<section class="sec"><h1>Ticaret</h1><p class="lede">Bir bölgede ucuz al, başkasında pahalı sat. Bir kervana sen eşlik edersin; ötekilerine adam ya da muhafız tutarsın.</p>
    <div class="odds"><span>Araba <b>${t.carts}</b> (${t.carts * CART_CAP} yük)</span><span>Boşta <b>${cartsFree(s)}</b></span><span>Yolda <b>${t.caravans.length}</b></span><span>Cebin <b>${s.money}</b></span></div>
    ${post ? _t`<div class="row" style="margin-top:6px"><button class="btn primary" data-act="caravan" data-id="${s.location}">Kervan kur: ${esc(REGION_NAMES[post])}</button></div>`
      : _t`<p class="tiny muted" style="margin:4px 0 0">Kervan bir ticaret yerinden çıkar: ${posts.map(r => esc(place(TRADE_POSTS[r])?.name ?? r)).join(", ")}.${cc !== null ? _t` Sıradaki araba ${cc} bakır.` : ""}</p>`}</section>
    ${baskin.length ? _t`<section class="sec"><h2 class="red">Baskında</h2>${baskin.map(c => kervanKart(s, c)).join("")}</section>` : ""}
    ${road.length ? _t`<section class="sec"><h2>Yolda</h2>${road.map(c => kervanKart(s, c)).join("")}</section>` : ""}
    <section class="sec"><h2>At</h2>${at}</section>
    ${kamplar ? _t`<section class="sec"><h2>Haydut yatakları</h2><p class="tiny muted" style="margin:0">Dolu yatak yanındaki yollara sık pusu kurar ve ağır basar. Basıp boşaltırsan ${KAMP_DOLMA} gün sonra yeniden dolar.</p>${kamplar}</section>` : ""}
    ${fiyat}
    ${hist ? _t`<section class="sec"><h2>Son seferler</h2>${hist}</section>` : ""}`;
}
function evTab(cfg: Config, s: GameState): string {
  const e = est(s); const h = houseOf(s); const lv = e.house ?? 0; const next = HOUSES[lv]; const c = canBuyHouse(cfg, s, s.location);
  const cur = h ? _t`<div class="card"><div class="entry-head"><span class="entry-title">${esc(h.name)}</span><span class="entry-meta">${esc(place(e.homePlace!)?.name ?? "")}</span></div><p class="tiny" style="margin:0">${esc(h.desc)}</p>
    <div class="odds"><span>Evcil <b>${h.pets}</b></span><span>Adam odası <b>${h.rooms}</b></span><span>Dinlenme <b>%${Math.round(h.bed * 100)}</b></span></div></div>` : _t`<p class="hand blue" style="margin:0">Henüz bir evin yok.</p>`;
  const where = lv === 0 ? _t`Ev şu yerlerde kurulur: ${HOME_PLACES.map(p => esc(place(p)?.name ?? p)).join(", ")}. Orada Harita kartındaki <b>Ev kur</b> satırını kullan.` : _t`Evini büyütmek için evde (${esc(place(e.homePlace!)?.name ?? "")}) olmalısın.`;
  return _t`<section class="sec"><h2>Ev</h2>${cur}
    ${next ? _t`<div class="card"><div class="entry-head"><span class="entry-title">${lv ? _t("Büyüt: ") : _t("Kur: ")}${esc(next.name)}</span><span class="entry-meta">rütbe ${Math.max(1, lv + 1)}</span></div><p class="tiny" style="margin:0">${esc(next.desc)}</p>
      <div class="chips">${chips(cfg, s, next.cost)}</div>
      <div class="row" style="margin-top:6px"><button class="btn small primary" data-act="house-up" ${c.ok ? "" : "disabled"}>${lv ? _t("Büyüt") : _t("Burada kur")}</button></div>
      ${!c.ok ? `<div class="tiny red">${esc(c.reason ?? "")}</div>` : ""}</div>` : ""}
    <p class="tiny muted" style="margin:0">${where} Evinde kendi yatağında güvenle uyursun; hayvanların ve adamların orada yaşar.</p></section>`;
}
function isletmeTab(cfg: Config, s: GameState): string {
  const e = est(s);
  const cards = VENTURES.map(d => {
    const v = e.ventures![d.id]; const w = v?.worker ? heroOf(s, v.worker) : undefined; const found = canFound(cfg, s, d.id); const up = v ? canUpVenture(cfg, s, d.id) : null;
    const it = itemPic(d.makes, 30);
    if (!v) return _t`<div class="card"><div class="entry-head"><span class="entry-title">${esc(d.name)}</span><span class="entry-meta">rütbe ${d.minRank}</span></div><p class="tiny" style="margin:0">${esc(d.desc)} Üretir: ${it} ${esc(itemInfo(cfg, d.makes).name)}.</p>
      <div class="chips">${chips(cfg, s, d.cost)}</div><div class="row" style="margin-top:6px"><button class="btn small" data-act="venture-found" data-id="${d.id}" ${found.ok ? "" : "disabled"}>Kur</button></div>${!found.ok ? `<div class="tiny red">${esc(found.reason ?? "")}</div>` : ""}</div>`;
    return _t`<div class="card"><div class="entry-head"><span class="entry-title">${esc(d.name)}</span><span class="entry-meta">seviye ${v.lv}/3 · bakım ${d.upkeep * v.lv}/gün</span></div>
      <div class="item-detail">${it}<div><div>Ambar: <b>${Math.floor(v.stock)}/${10 * v.lv}</b> ${esc(itemInfo(cfg, d.makes).name)}</div><div class="tiny muted">${w ? _t`Çalışan: ${esc(heroDef(w.id)!.name)}${heroDef(w.id)!.role === d.need ? "" : _t(" (rolü uymuyor, yarım verim)")}` : _t("Çalışan yok: üretmez.")}</div></div></div>
      <div class="chips">${e.heroes!.filter(h => h.status === "evde").map(h => `<button class="chip ${v.worker === h.id ? "on" : ""}" data-act="venture-worker" data-id="${d.id}|${h.id}">${esc(heroDef(h.id)!.name.split(" ")[0])}</button>`).join("") || _t`<span class="tiny muted">Evde boşta adam yok</span>`}${v.worker ? _t`<button class="chip" data-act="venture-worker" data-id="${d.id}|">Boşalt</button>` : ""}</div>
      <div class="row" style="margin-top:6px"><button class="btn small primary" data-act="venture-collect" data-id="${d.id}" ${v.stock >= 1 ? "" : "disabled"}>Teslim al</button>
        <button class="btn small" data-act="venture-up" data-id="${d.id}" ${up?.ok ? "" : "disabled"}>${v.lv >= 3 ? _t("Tam seviye") : _t("Geliştir")}</button></div>
      ${v.lv < 3 ? `<div class="chips" style="margin-top:4px">${chips(cfg, s, ventureUpCost(d, v.lv))}</div>` : ""}${up && !up.ok && v.lv < 3 ? `<div class="tiny red">${esc(up.reason ?? "")}</div>` : ""}</div>`;
  }).join("");
  return _t`<section class="sec"><h2>İşletmeler</h2><p class="muted tiny" style="margin:0">Evinde kurulur; çalışanı olan işletme her gece üretir ve bakım ister.</p>${cards}</section>`;
}
function adamlarTab(cfg: Config, s: GameState): string {
  const e = est(s);
  const roster = e.heroes!.map(h => {
    const d = heroDef(h.id)!; const st = heroStats(h); const inParty = e.party!.includes(h.id); const pc = togglePartyCheck(s, h.id);
    return _t`<div class="card"><div class="item-detail">${personPic({ id: h.id, name: d.name }, 52, true)}<div style="flex:1;min-width:0">
      <div class="entry-head"><span class="entry-title">${esc(d.name)}</span><span class="entry-meta">${ROLE_NAMES[d.role]} · sv.${h.lv}</span></div>
      <div class="tiny muted">${esc(d.bio)}</div>
      <div class="tiny">${STATUS[h.status]}${h.status === "yarali" ? _t` (gün ${h.until} dolana dek)` : ""} · can ${Math.round(h.hp)}/${st.maxHp} · sadakat ${Math.round(h.loyalty)} · maaş ${d.wage}/gün</div>
      <div class="tiny muted">Ustalık: ${(["kervan", "isletme", "savas"] as const).map(k => `${SKILL_NAMES[k]} ${heroSkill(h, k)}`).join(" · ")}</div>
      <div class="gb"><div class="gf" style="width:${(h.xp / xpFor(h.lv)) * 100}%;background:var(--blue)"></div></div>
      <div class="row" style="margin-top:6px"><button class="btn small ${inParty ? "primary" : ""}" data-act="hero-party" data-id="${h.id}" ${inParty || pc.ok ? "" : "disabled"}>${inParty ? _t("Eve gönder") : _t("Yanıma al")}</button><button class="btn small red" data-act="hero-dismiss" data-id="${h.id}">Terhis et</button></div>
      ${!inParty && !pc.ok ? `<div class="tiny red">${esc(pc.reason ?? "")}</div>` : ""}</div></div></div>`;
  }).join("");
  const open = HEROES.filter(h => !e.heroes!.some(x => x.id === h.id));
  return _t`<section class="sec"><h2>Adamların</h2><p class="muted tiny" style="margin:0">En çok ${PARTY_MAX} kişi yanında gezip savaşta yardım eder; evdekine haber salarsın.
    Maaşını her gece ödersin; ödemezsen sadakati düşer. Adam tutmak için bir evin ve rütben olmalı (en çok ${heroLimit(s)}).</p>${roster || _t`<p class="hand blue" style="margin:0">Henüz kimse yok.</p>`}</section>
    <section class="sec"><h2>Aranan kişiler</h2><p class="muted tiny" style="margin:0">Bulundukları yere gidince Harita kartından tutarsın.</p>${open.map(h => _t`<div class="entry"><div class="entry-head"><span class="entry-title">${esc(h.name)}</span><span class="entry-meta">${ROLE_NAMES[h.role]} · rütbe ${h.minRank}</span></div>
      <div class="tiny muted">${esc(h.bio)} · ${h.hire} bakır, maaş ${h.wage}/gün</div><div class="tiny">Nerede: ${esc(place(h.place)?.name ?? h.place)}</div></div>`).join("")}</section>`;
}
function panoTab(_cfg: Config, s: GameState): string {
  const e = est(s); const jobs = jobsFor(s);
  const active = e.missions!.map(m => { const j = jobDef(m.job)!; const h = heroOf(s, m.hero); return _t`<div class="entry"><div class="entry-head"><span class="entry-title">${esc(j.name)}</span><span class="entry-meta">${esc(h ? heroDef(h.id)!.name : "?")} · ${m.end - s.day <= 0 ? _t("bu gece") : (m.end - s.day) + _t(" gün")}</span></div>
    <div class="row"><button class="btn small" data-act="job-recall" data-id="${m.hero}">Geri çağır</button></div></div>`; }).join("");
  const free = e.heroes!.filter(h => h.status === "evde");
  const list = jobs.map(j => {
    const taken = e.missions!.some(m => m.job === j.id);
    const rewards = [j.money ? _t`${j.money} bakır` : "", ...Object.entries(j.items).map(([k, n]) => `${n} ${itemInfo(_cfg, k).name}`)].filter(Boolean).join(", ");
    return _t`<div class="entry"><div class="entry-head"><span class="entry-title">${esc(j.name)}</span><span class="entry-meta">${j.days} gün · zorluk ${j.diff}</span></div>
      <div class="tiny muted">${esc(j.desc)} Uygun: ${j.role.map(r => ROLE_NAMES[r]).join(", ")}. Ödül: ${esc(rewards || "—")}</div>
      <div class="chips">${taken ? _t`<span class="tiny muted">Bir adam gitti</span>` : free.length ? free.map(h => { const c = canAssign(s, j.id, h.id); return `<button class="chip" data-act="job-assign" data-id="${j.id}|${h.id}" ${c.ok ? "" : "disabled"}>${esc(heroDef(h.id)!.name.split(" ")[0])} %${Math.round(successChance(h, j) * 100)}</button>`; }).join("") : _t`<span class="tiny muted">Evde boşta adam yok</span>`}</div></div>`;
  }).join("");
  return _t`<section class="sec"><h2>Görev panosu</h2><p class="muted tiny" style="margin:0">Sonuç ertesi sabah belli olur. Yüzde başarı şansıdır; başarısız olan yaralı döner.</p>
    ${active ? _t`<h3>Yolda olanlar</h3>${active}` : ""}<h3>Açık işler</h3>${list || _t`<p class="tiny muted" style="margin:0">Rütben ve yaptığın işler arttıkça yenileri açılır.</p>`}</section>`;
}
void ICONS; void rankNo; void RANKS;
