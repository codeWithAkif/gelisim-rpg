import { _t } from "../i18n";
import { alinanIlanlar, oyunYeri } from "../engine/ilan";
import { pazarHtml } from "./pazar-view";
import { agirMi, agirKalan, agirKapasite } from "../engine/agir-is";
import { enerjiTavani, molaYeter, uykuVakti } from "../engine/enerji";
import { tanidikDurum } from "../engine/tanidik";
import { buyuPuan, svBuyu, svMax, yetenekler, ESIK } from "../engine/buyugelisim";
// Ekranlar. Bilgi sayfaları: Defter (Görevler dahil), Vücut. Karar sayfaları: Çanta, Harita (Çalış yer kartından açılır).
import { dersUcreti, dostluk, dostRozet, tepki, TEPKI_METIN } from "../engine/dostluk";
import { notListesi } from "../engine/notlar";
import { matterOf, cellSpellId } from "../engine/synthesis";
import { okundu, okunanSayi } from "../engine/okuma";
import { ISARETLER } from "../content/okuma";
import { yerSayisi, dovmeler, bosYer, dovmeGuc, loncaSonme, DOVMECI_YER, FIYAT, SILME_FIYAT, YERLER, renkOf, ELEMENT_RENK, DOVME_ELEMENT, DOVME_BUYU } from "../engine/tattoo";
import { cevirmenAcik } from "../engine/kaynak";
import { cevreAcik, bagSiniri } from "../engine/bag";
import { BORC_TAVAN, borcKademe } from "../engine/borc";
// Her ekran HTML üretir; tıklamalar app.ts'deki data-act işleyicilerine gider.
import { attrUse } from "../content/attr-use";
import { RUNES, spellRunes } from "../engine/gesture";
import { spellSequence, cellCount, EXPERIMENT, pageFound, pageSolved, pagesWaiting, deneyBedeli, deneyKazanc, isaretOkundu } from "../engine/synthesis";
import { MOTHER_PAGES } from "../content/mother-pages";
import { FORMS } from "../content/synthesis";
import { spellOptions } from "../engine/magic";
import { openSideStories } from "../engine/story";
import type { Config } from "../engine/config";
import { type GameState, clock, minutesLeft, minutesToDark, repOf, isNight } from "../engine/state";
import { DEFERRED_CATEGORIES, lastNight, sinceStart, type GainReport } from "../engine/progression";
import { questList, npc, gorevSeti, setIlerleme, secimli } from "../engine/quests";
import { GOREV_SETLERI, type GorevSetId } from "../content/gorev-setleri";
import { maxHp } from "../engine/combat";
import { maxMana } from "../engine/derived";
import { healPower } from "../engine/healing";
import { isUnlocked, acik } from "../engine/unlocks";
import { nextStep } from "../engine/actions";
import { nextThreshold, attrShown } from "../engine/thresholds";
import { planSession, SESSION_OPTIONS, wounded, TIME_SCALE, fmtDur, saatYaz as isSaati } from "../engine/session";
import { itemInfo, stacks, capacity, bagOf, craftCheck, freeCount, pouchesOf, pouchSlots, inTab, turAdi, INV_TABS, MAX_POUCHES, POUCH_SHARE, type InvTab } from "../engine/inventory";
import { canSell, dayFactor, PARTNERS, stake, ITEM_VALUES } from "../engine/finance";
import { STRUCTURES, yapiOf, levelOf, canBuild, canUpgrade, upgradeNeed, engLevel, REFUND } from "../engine/engineering";
import { fill as fillPet, petType, petMul, moodWord, doing, perksOf, homePets, homeSlots, PET_TYPES, type Pet } from "../engine/pet";
import { isinHazirligi, BASKINLAR, hazirlik, hazirlikVar } from "../engine/hazirlik";
import { gearOf, slotsFor, weaponSet, totalArmor, totalDodge, gearBonus, wornIds, isTwoHanded, WEAR_SLOTS, SLOT_NAMES, type GearSlot } from "../engine/gear";
import { CHAPTERS, ELEMENT_PAGES, type Milestone } from "../content/story";
import { NPCS, ENEMIES, teacherOf, MARKETS, CRAFTS, GAME_ITEMS } from "../content/world";
import { besinYazi, bugunBesin } from "../engine/besin";
import { emanetHtml } from "./yan-odul-view";
import { esc, inkBar, roughPath, roughEllipse, wolfSketch, humanSketch, bodySketch, VITAL_ICONS, ICONS, STRUCT_ICONS, SET_ICONS, SEG_ICONS, DEFTER_ICONS } from "./sketch";
import { personPic, itemPic, motherPic, artUrl, petArt, structPic, relicPic } from "./art";
import { RELICS } from "../content/relics";
import { AHITLER, AHIT_IZ } from "../content/ahitler";
import { ahitBulundu, ahitTamam, ahitSayac } from "../engine/ahit";
import { kefaretEsya, KEFARET_VEDA, yavruSeviye, yavruBoy, yavruGuc, YAVRU_GUC, YAVRULAR, IRBIS_IZ, IRBIS_IPUCU, GOREV as AH10 } from "../engine/onuncu";
import { REGION_NAMES } from "../content/map";
import { collected, seenCount, dailyRequests } from "../engine/explore";
import { COLLECTIBLES, COLL_KIND_NAMES, type CollKind } from "../content/explore";
import { APP_VERSION } from "../update";
import { phase, PHASE_ICONS } from "./daylight";
import { here, place, activityPlace, activityOpen, activityHere } from "../engine/travel";
import { NPC_PLACE, SHOP_PLACE, PLACES } from "../content/map";

export interface UiState { lastResult?: { title: string; gains: GainReport; note?: string; at: number }; sel?: string; showDone?: boolean; page?: number; invTab?: InvTab; dovmeYer?: string; bagPage?: "envanter" | "techizat" | "elisi" | "pazar" | "mutfak"; tezgah?: string; jobTab?: "acik" | "biten" | "sonraki"; jobSet?: string; bodyTab?: string; diyarTab?: string;
  /** Defterdeki deney: seçilen işaretler, biçim ve son sonuç. */
  exp?: { els: string[]; form?: string; yaz?: string; cevri?: string; last?: { kind: string; text: string } };
  /** Büyüler sayfasında yalnız gösterilen grup (madde kimliği, "birlesik" ya da "kadim"); boşsa hepsi. */
  buyuGrup?: string;
  /** Büyüler sayfasının alt sekmesi: buyu, deney, cevre, isaret, bilmece. */
  buyuSekme?: string }

const fmt = (v: number) => (Math.abs(v) < 0.01 ? v.toFixed(3) : Math.abs(v) < 0.1 ? v.toFixed(2) : v.toFixed(1));
const catColor = (cfg: Config, id?: string) => cfg.cat.get(id ?? "")?.color ?? "var(--pencil)";

export function gainList(cfg: Config, g: GainReport, limit = 6): string {
  const rows = Object.entries(g).filter(([, v]) => v > 0.0004).sort((a, b) => b[1] - a[1]).slice(0, limit);
  if (!rows.length) return _t`<p class="muted">Belirgin bir gelişme yok.</p>`;
  return `<div class="gainlist">${rows.map(([id, v]) => {
    const a = cfg.attr.get(id); const later = DEFERRED_CATEGORIES.has(a?.cat ?? "");
    return `<div><span>${esc(a?.name ?? id)}${later ? _t` <span class="muted">· uykuda işlenecek</span>` : ""}</span><span class="g">+${fmt(v)}</span></div>`;
  }).join("")}</div>`;
}

/* ---------------- Göstergeler ve uyarılar ---------------- */
export interface Vital { key: "hp" | "energy" | "food" | "mana" | "borc"; label: string; value: number; max: number; color: string; tavan?: number }
export function vitals(cfg: Config, s: GameState): Vital[] {
  const hpM = maxHp(cfg, s);
  const out: Vital[] = [
    { key: "hp", label: _t("Can"), value: s.hp || hpM, max: hpM, color: "#C2483A" },
    { key: "energy", label: _t("Enerji"), value: s.energy, max: 100, color: "#D9A53A", tavan: enerjiTavani(s) },
    { key: "food", label: _t("Tokluk"), value: s.satiety, max: 100, color: "#A9783E" },
  ];
  if (s.knownElements.length) { const mm = maxMana(cfg, s); out.push({ key: "mana", label: _t("Mana"), value: s.mana < 0 ? mm : s.mana, max: mm, color: "#5A7FB8" }); }
  if ((s.borc ?? 0) > 0) out.push({ key: "borc", label: _t("İz"), value: Math.round(s.borc! * 10) / 10, max: BORC_TAVAN, color: "#7A5A8C" });
  return out;
}
export interface Alert { id: string; level: "red" | "amber"; text: string }
export function alerts(cfg: Config, s: GameState): Alert[] {
  const a: Alert[] = []; const hpM = maxHp(cfg, s), hp = s.hp || hpM;
  if (hp < hpM * 0.25) a.push({ id: "hp25", level: "red", text: _t("Ağır yaralısın. Savaşa girme; yemek ve uyku yaralarını kapatır.") });
  else if (hp < hpM * 0.5) a.push({ id: "hp50", level: "amber", text: _t("Yaralısın: bedensel çalışma daha az kazandırır, daha çok yorar.") });
  const gunduz = molaYeter(s);   // tavan yüksekse mola yeter, düşükse uyku vakti (engine/enerji.ts)
  if (s.energy < 15) a.push({ id: "en15", level: "red", text: gunduz ? _t("Bitkinsin. Ağır iş yapamazsın; bir mola ver.") : _t("Bitkinsin. Ağır iş yapamazsın; uyuman gerek.") });
  else if (s.energy < 30) a.push({ id: "en30", level: "amber", text: gunduz ? _t("Yorgunsun: çalışmanın verimi düşüyor. Kısa bir mola toparlar.") : _t("Yorgunsun: çalışmanın verimi düşüyor.") });
  if (s.satiety < 15) a.push({ id: "fd15", level: "red", text: _t("Çok açsın: aç uyursan kasların gelişmez. Çantandan bir şey ye.") });
  else if (s.satiety < 30) a.push({ id: "fd30", level: "amber", text: acik(s, "mutfak") ? _t("Acıktın. Pişmiş bir yemek uzun tok tutar; atıştırırsan çabuk acıkırsın.") : _t("Acıktın. Çantandan bir şey ye ya da pazardan al.") });
  // öğün vakti: bir kez hatırlatır (yediysen ya da tok isen susar)
  if (acik(s, "mutfak") && !tokMu(s)) { const v = ogunVakti(s); const m = mutfakOf(s); if (v && !(m.ogunler?.day === s.day && m.ogunler.yenen.includes(v.id))) a.push({ id: "ogun_" + v.id, level: "amber", text: _t`${v.ad} vakti. Pişmiş bir şey ye: uzun tok tutar, enerjin yavaş biter.` }); }
  if (minutesLeft(s) <= 0) a.push({ id: "day", level: "amber", text: _t("Gün bitti. Üstteki ay düğmesiyle uyu.") });
  else if (uykuVakti(s) && !s.journey) a.push({ id: "gece", level: uykuVakti(s) === 2 ? "red" : "amber", text: uykuVakti(s) === 2 ? _t("Gece yarısı geçiyor: uyumazsan yarın yorgun kalkarsın. Üstteki ay düğmesiyle uyu.") : _t("Gece oldu, uyku vakti. Ay düğmesinden uyanma saatini seç; 8 saat tam dinlendirir.") });
  return a.sort((x, y) => (x.level === "red" ? 0 : 1) - (y.level === "red" ? 0 : 1));
}

/** Kararmaya bu kadar dakika kala uyarı görünür; öncesinde üst şeritte yer kaplamaz. */
export const DARK_WARN_MIN = 120;
/** Saat yanındaki kısa zaman notu: yalnız akşam yaklaşınca, gece ve gün bitince. */
export function timeNote(s: GameState): { text: string; level: "" | "warn" | "red" } | null {
  const dark = minutesToDark(s); const lf = Math.floor(minutesLeft(s));
  const hm = (m: number) => m >= 60 ? _t`${Math.floor(m / 60)} sa ${Math.round(m % 60)} dk` : `${Math.round(m)} dk`;
  if (lf <= 0) return { text: _t("gün bitti"), level: "red" };
  if (dark <= 0) return { text: _t`gece · uyku sınırına ${hm(lf)}`, level: "red" };
  if (dark <= DARK_WARN_MIN) return { text: _t`kararmaya ${hm(dark)}`, level: "warn" };
  return null;
}

export function statusBar(cfg: Config, s: GameState): string {
  const g = vitals(cfg, s).map(v => {
    const f = Math.max(0, Math.min(1, v.value / v.max));
    const st = f < 0.25 ? "low" : f < 0.5 ? "warn" : "";
    const val = `${Math.round(v.value)}${v.key === "hp" || v.key === "mana" ? "/" + v.max : ""}`;
    return `<div class="gauge ${st}" title="${v.label}: ${val}"><span class="gi">${VITAL_ICONS[v.key]}</span>
      <div class="gw"><div class="gl"><span class="sr">${v.label}</span><b>${val}</b></div>
      <div class="gb"><div class="gf" style="width:${(f * 100).toFixed(1)}%;background:${v.color}"></div>${v.tavan !== undefined && v.tavan < v.max ? `<div class="gt" style="width:${(100 - v.tavan / v.max * 100).toFixed(1)}%"></div>` : ""}</div></div></div>`;
  }).join("");
  const al = alerts(cfg, s); const tn = timeNote(s); const ph = phase(s.minute);
  return _t`<header class="status">
    <div class="st-row">
      <div class="day">Gün ${s.day}<small>${clock(s)}</small><span class="phase" title="${ph.name}" aria-label="${ph.name}">${PHASE_ICONS[ph.icon]}</span></div>
      <button class="where" data-act="show-place" data-id="${esc(s.journey ? s.journey.to : s.location)}">⌖ ${s.journey ? _t`Yolda → ${esc(place(s.journey.to)?.name ?? "")}` : esc(here(s).name)}</button>
      <div class="money"><span class="coin">${VITAL_ICONS.coin}</span>${s.money}<span class="sr"> bakır</span><button class="sleepbtn ${isNight(s) || s.energy < 25 ? "hot" : ""}" data-act="sleep" aria-label="Uyu ya da dinlen" title="Uyu ya da dinlen">${ICONS.uyku}</button></div>
    </div>
    ${[tn, mideNotu(s)].map(n => n ? `<div class="tnote ${n.level}">${n.text}</div>` : "").join("")}
    ${s.session ? _t`<button class="sess-pill" data-act="session-open">${s.session.kind === "craft" ? _t("El işin sürüyor") : _t("Çalışıyorsun")} · <b id="sessLeft">${fmtDur(Math.max(0, s.session.durMs - (Date.now() - s.session.startMs)))}</b> <span class="muted">· aç</span></button>` : ""}
    <div class="vitals">${g}</div>
    ${al.length ? `<div class="alert-strip ${al[0].level}" role="status"><b>!</b><span>${esc(al[0].text)}${al.length > 1 ? ` <i>(+${al.length - 1})</i>` : ""}</span></div>` : ""}
  </header>`;
}

/* ---------------- Sıradaki adım ---------------- */
const STEP_KIND: Record<string, string> = { ana: _t("Ana hikâye"), hikaye: _t("Yan hikâye"), yan: _t("Yan görev"), uyku: _t("Dinlen") };
/** Defter'in en üstünde: şimdi ne yapmalı, tek düğmeyle. */
export function nextCard(s: GameState): string {
  const n = nextStep(s); if (!n) return "";
  const btn = n.act ? `<button class="btn small ${n.act === "fight" ? "red" : n.act === "show-place" ? "blue" : "primary"}" data-act="${n.act}" data-id="${esc(n.id ?? "")}">${esc(n.button ?? _t("Git"))}</button>` : "";
  // set rengi ve simgesi: hangi hikâyeyi takip ettiğin bir bakışta (content/gorev-setleri.ts)
  const sd = n.set ? GOREV_SETLERI[n.set] : null; const ad = n.also?.set ? GOREV_SETLERI[n.also.set] : null;
  const ac = `<section class="next-card${n.set ? ` set-${n.set}` : ""}" aria-label="${_t("Sıradaki adım")}"${sd ? ` style="--set:${sd.renk}"` : ""}>${n.set ? `<span class="nc-ic">${SET_ICONS[n.set]}</span>` : ""}`;
  return ac + _t`<div class="nc-text"><span class="nc-kind">Sıradaki adım${sd ? ` · ${esc(sd.ad)}` : n.kind ? ` · ${STEP_KIND[n.kind]}` : ""}</span>
    <b>${esc(n.title)}</b><span class="nc-sub">${esc(n.text)}</span>${n.also ? _t`<span class="nc-also">Ayrıca · ${(n.also.set ? SET_ICONS[n.also.set] : "") + esc(ad?.ad ?? STEP_KIND[n.also.kind])}: ${esc(n.also.title)} <i>(isteğe bağlı, Görevler'de)</i></span>` : ""}</div>${btn}</section>`;
}

/* ---------------- Defter (bilgi) ---------------- */
/** Defterin Ahitler sayfası: ilk Ölçer Temür'ün ahitleri. Bulunan eşyanın büyüsü, kullanılınca çağrısı, öğrenilince karşı tarafı ve sözü. */
/** 10. Ahd satırı: oyuncunun kendi ahdi (engine/onuncu.ts). Kefaret ve rün bekleyen adımın düğmesi burada da durur. */
function onuncuSatir(cfg: Config, s: GameState): string {
  const bitti = (q: string) => (s.quests[q]?.count ?? 0) > 0;
  const zayif = (s.journal.irbis ?? []).length;
  let ic: string;
  if (s.kendiRun?.length) {
    const pts = s.kendiRun.map(([x, y]) => `${(3 + x * 34).toFixed(1)},${(3 + y * 34).toFixed(1)}`).join(" ");
    const sv = yavruSeviye(s);
    ic = `<p class="hand blue" style="margin:0">${esc(_t("İrbis Ana"))}: “${esc(_t("Yavrularıma bak. Onlar da sana bakacak."))}”</p>
      <div class="row" style="gap:10px;align-items:center"><svg width="40" height="40" viewBox="0 0 40 40" aria-label="${esc(_t("Kendi rünün"))}"><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <p class="tiny" style="margin:0;flex:1;min-width:0">${esc(_t`Yavrular ${yavruBoy(s)}; büyünün gücü ×${yavruGuc(s).toFixed(2)}. Aynı anda ${sv} yavru gelir.`)}</p></div>
      <div class="yavru-sira">${YAVRULAR.map(y => { const url = artUrl("esya_" + y.resim); const h = Math.round(30 + 26 * (yavruGuc(s) - YAVRU_GUC.en) / (YAVRU_GUC.cok - YAVRU_GUC.en));   // yavrular günle büyür
        return `<figure>${url ? `<img src="${url}" style="height:${h}px" alt="">` : ""}<figcaption class="tiny">${esc(y.ad)}<br><span class="muted">${esc(y.el)}</span></figcaption></figure>`; }).join("")}</div>`;
  } else if (bitti(AH10.ahit)) ic = `<p class="hand" style="margin:0">${esc(_t("Defterin boş sayfası bekliyor: rünü sen çizeceksin."))}</p><button class="btn small primary" data-act="ah10-run">${esc(_t("Rününü çiz"))}</button>`;
  else if (bitti(AH10.avci) && s.story.flags.ah_on_kefaret === undefined) ic = `<p class="hand" style="margin:0">${esc(_t("En küçük yavru ölüyor. Bir kadim eşya onu tutabilir."))}</p><button class="btn small primary" data-act="ah10-kefaret">${esc(_t("Bir eşya ver"))}</button>`;
  else if (bitti(AH10.irbis)) ic = `<p class="hand" style="margin:0">${esc(_t("Karakoncolos bir anneymiş. Yavruları hâlâ bir yerde."))}</p>`;
  else ic = `<p class="hand" style="margin:0">${esc(_t`Ardıçtepe'de Karakoncolos. Bildiğin zayıf noktaları: ${zayif}/${IRBIS_IZ.length}.`)}</p>${(s.journal.irbis ?? []).map(id => `<p class="tiny" style="margin:0">· ${esc(IRBIS_IPUCU[IRBIS_IZ.indexOf(id as typeof IRBIS_IZ[number])] ?? "")}</p>`).join("")}`;
  return `<div class="page-sheet" style="border-left-color:#3A5E7A"><div class="ttl">${esc(_t("10. Ahd"))} · <span class="tiny">${esc(cfg.spell.get("yavrular")?.name ?? "")}</span></div>${ic}</div>`;
}
/** Anatomi sayfasında zayıf noktaların resimdeki yeri (0–1). Aşama resimleri (Gemini) son resimle aynı kompozisyonda çizilir. */
const ANATOMI_AT: Record<"kurt" | "insan", Record<string, [number, number]>> = {
  kurt: { boyun: [0.30, 0.42], burun: [0.10, 0.37], arka_bacak: [0.82, 0.68] },   // aşama resimlerine göre (_1 karakalem, _2 iskeletli)
  insan: { boyun: [0.526, 0.199], bilek: [0.366, 0.488], diz: [0.579, 0.693] },
};
/** Gözlemlerdeki çizim: aşama resmi varsa o (dusman_<tür>_anatomi_1 kaba, _2 karakalem, _3 boyalı), bütün noktalar bulununca
 *  son resim (dusman_<tür>_anatomi); aşama resmi yoksa titrek SVG eskiz. Bulunan noktalar resmin üstüne kırmızı halkayla işlenir. */
function anatomiCizim(tur: "kurt" | "insan", detail: number, marks: { id: string; name: string }[], tumu: boolean, eskiz: () => string): string {
  const son = artUrl(`dusman_${tur}_anatomi`);
  if (tumu && son) return `<img class="anatomy" src="${son}" alt="">`;
  const asama = detail < 12 ? 1 : detail < 25 ? 2 : 3;
  const url = artUrl(`dusman_${tur}_anatomi_${asama}`) ?? (asama > 1 ? artUrl(`dusman_${tur}_anatomi_${asama - 1}`) : undefined);
  if (!url) return eskiz();
  const halka = marks.map(m => { const at = ANATOMI_AT[tur][m.id]; if (!at) return ""; const x = at[0] * 100, y = at[1] * 100;
    const sol = x > 20 && x < 50;   // gövdenin solundaki nokta: yazı halkanın soluna, gövdenin üstüne düşmesin
    return `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="var(--red)" stroke-width=".7"/><text x="${x + (sol ? -5 : 5)}" y="${y - 4.5}" text-anchor="${sol ? "end" : "start"}" font-family="var(--f-hand)" font-size="4.4" fill="var(--red)" stroke="var(--paper)" stroke-width="1.2" paint-order="stroke">${esc(m.name)}</text>`; }).join("");
  return `<div class="anatomy-wrap"><img class="anatomy" src="${url}" alt=""><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${halka}</svg></div>`;
}
/** Gözlemler: zayıf noktaların listesi; bulunmayanlar için ne gerektiği, altta da eksik yeteneği neyin geliştirdiği. */
function zayifListe(cfg: Config, s: GameState, def: string, seen: string[]): string {
  const nereden = (a: string) => cfg.data.activities.filter(x => x.gains.some(g => g.attribute === a)).sort((x, y) => (y.gains.find(g => g.attribute === a)!.w) - (x.gains.find(g => g.attribute === a)!.w)).slice(0, 3).map(x => x.name);
  const eksikler = new Set<string>();
  const rows = ENEMIES[def].weakPoints.map(w => {
    if (seen.includes(w.id)) return `<li class="zayif-ok">✓ ${esc(w.name)}</li>`;
    const eksik = Object.entries(w.need).filter(([a, v]) => (s.attrs[a]?.level ?? 0) < v);
    if (!eksik.length) return _t`<li class="zayif-hazir">? <b>Bilgin yetiyor:</b> savaşta ona "Gözle" de, deftere işlensin.</li>`;
    eksik.forEach(([a]) => eksikler.add(a));
    return `<li class="muted">? ${eksik.map(([a, v]) => _t`${cfg.attr.get(a)?.name ?? a} ${v} (sende ${Math.floor(s.attrs[a]?.level ?? 0)})`).join(" · ")}</li>`;
  }).join("");
  const gelis = [...eksikler].filter(a => nereden(a).length).map(a => `<li><b>${esc(cfg.attr.get(a)?.name ?? a)}:</b> ${esc(nereden(a).join(", "))}</li>`).join("");
  return `<ul class="zayif-liste tiny">${rows}</ul>${gelis ? _t`<p class="tiny" style="margin:4px 0 0">Neyle gelişir:</p><ul class="zayif-liste tiny">${gelis}</ul>` : ""}`;
}
function ahitlerPage(cfg: Config, s: GameState): string {
  const say = ahitSayac(s);
  const satir = AHITLER.filter(a => (!a.bosSayfa || ahitBulundu(s, a)) && (!a.kendi || ahitBulundu(s, a))).map(a => {   // 10. Ahd sürprizi: satır ahit alınınca (eşya elde) görünür
    if (a.kendi) return onuncuSatir(cfg, s);
    const ver = kefaretEsya(s);
    if (ver === a.nisan) return `<div class="page-sheet"><div class="ttl">${esc(a.ad)}</div><p class="hand blue" style="margin:0">${esc(a.karsi)}: “${esc(a.ani)}”</p><p class="hand muted tiny" style="margin:0">${esc(_t("Kefaret: bir yavru için sözünü son kez tuttu ve sustu."))}</p><p class="tiny muted" style="margin:0">${esc(KEFARET_VEDA[a.nisan]?.[1] ?? "")}</p></div>`;
    const izde = AHIT_IZ.find(r => r.id === a.id && s.story.flags[r.bayrak] !== undefined);
    if (!ahitBulundu(s, a) && izde) return `<div class="page-sheet" style="border-left-color:#5B3A6E"><div class="ttl">${esc(a.ad)}</div><p class="hand" style="margin:0">${_t("İzini sürüyorsun; eşya henüz gelmedi. Hikâyesi Görevler'de.")}</p></div>`;
    if (!ahitBulundu(s, a)) return `<div class="page-sheet ahit-yok"><div class="ttl">?</div><p class="muted tiny" style="margin:0">${_t("Bu sayfa boş; ahdin nişanı henüz bulunmadı.")}</p></div>`;
    const buyu = esc(cfg.spell.get(a.buyu)?.name ?? a.buyu);
    if (a.bosSayfa) return `<div class="page-sheet"><div class="ttl">${esc(a.ad)}</div><p class="hand blue" style="margin:0">${_t("Karşı tarafı yazılmamış bir ahit. Mürekkebi hâlâ ıslak.")}</p><p class="tiny" style="margin:0">${buyu}</p><p class="hand red" style="margin:0">${_t("Hâlâ yazıyor mu acaba?")}</p></div>`;
    const durum = ahitTamam(s, a) ? `<p class="hand blue" style="margin:0">${esc(a.karsi)}: “${esc(a.ani)}”</p><p class="hand green tiny" style="margin:0">${_t("Ahit tamam: büyü güçlendi.")}</p>`
      : `<p class="hand" style="margin:0">${_t("Eşya çağırıyor. Hikâyesi Görevler'de.")}</p>`;
    return `<div class="page-sheet" style="border-left-color:#5B3A6E"><div class="ttl">${esc(a.ad)} · <span class="tiny">${buyu}</span></div>${durum}</div>`;
  }).join("");
  return `<section class="sec"><h2>${_t("Ahitler")}</h2><p class="muted tiny" style="margin:0">${_t`İlk Ölçer Temür'ün ahitleri: ${say.bulunan}/${say.toplam} bulundu, ${say.tamam} tamam.`}</p>${satir}</section>`;
}

export function defterScreen(cfg: Config, s: GameState, page = 0, ui: UiState = {}): string {
  const rep = Math.floor(repOf(s, s.region, "taninirlik"));
  const region = s.region ?? "taspinar";
  // tanıdıklar mekâna göre: önce bulunduğun bölge, sonra öbürleri; her kişinin altında durduğu yer
  const kisi = (n: (typeof NPCS)[number]) => {
    const known = tanidikDurum(s, n, rep, region) === "tanidik"; const yer = place(NPC_PLACE[n.id] ?? "");
    return `<div class="person">${personPic(n, 46, known)}<div><div class="nm">${known ? esc(n.name) : "?"}${known && dostluk(s, n.id) > 0 ? _t` <span class="muted tiny" title="Dostluk">${dostRozet(s, n.id)}</span>` : ""}</div><div class="rl">${known ? esc(n.role) : _t("Henüz tanışmadın")}</div>${known && yer ? `<div class="rl tiny yer-adi">⌖ ${esc(yer.name)}</div>` : ""}${known && tepki(s, n.id) ? `<div class="rl muted tiny">${esc(TEPKI_METIN[tepki(s, n.id)!])}</div>` : ""}</div></div>`;
  };
  const gorunen = NPCS.filter(n => tanidikDurum(s, n, rep, region) !== "gizli");
  const bolgeOf = (n: (typeof NPCS)[number]) => place(NPC_PLACE[n.id] ?? "")?.region ?? (n as { region?: string }).region ?? "taspinar";
  const bolgeler = [region, ...Object.keys(REGION_NAMES).filter(r => r !== region)];
  const people = bolgeler.map(r => { const list = gorunen.filter(n => bolgeOf(n) === r);
    if (!list.length) return "";
    // aynı bölgede yere göre sırala: aynı yerdekiler yan yana
    list.sort((a, b) => (PLACES.findIndex(p => p.id === NPC_PLACE[a.id]) - PLACES.findIndex(p => p.id === NPC_PLACE[b.id])));
    return `<h3 class="bolge-bas">${esc(REGION_NAMES[r as keyof typeof REGION_NAMES] ?? r)} <span class="tiny muted">${list.length}</span>${r === region ? ` <span class="tiny blue">${_t("buradasın")}</span>` : ""}</h3><div class="people">${list.map(kisi).join("")}</div>`;
  }).join("");
  const sawWolf = s.journal.kurt !== undefined || s.quests.kurt;
  const wolfMarks = (s.journal.kurt ?? []).map(id => ENEMIES.kurt.weakPoints.find(w => w.id === id)!).filter(Boolean);
  const analiz = s.attrs.analiz?.level ?? 0;
  const notes = s.log.slice(0, 8).map(l => `<div class="note${l.kind ? " note-" + l.kind : ""}"><small>${_t`G${l.day}`}</small>${esc(l.text)}</div>`).join("");
  const relics = (s.relics ?? []).map(id => RELICS[id]).filter(Boolean);
  const pages: { title: string; ic: string; html: string }[] = [
    { title: _t("Hikâye"), ic: "hikaye", html: _t`${storySection(cfg, s)}
    <section class="sec">
      <h1>${esc(REGION_NAMES[region as keyof typeof REGION_NAMES] ?? _t("Taşpınar"))}</h1>
      <p class="lede">${esc(REGION_DESC[region] ?? "")} ${rep <= 0 ? _t("Burada kimse seni tanımıyor.") : rep < 5 ? _t("Birkaç kişi adını duymuş.") : rep < 15 ? _t("Adın anılmaya başladı.") : _t("İnsanlar seni selamlıyor.")}</p>
      <p class="hand blue">${esc(s.name)} · tanınırlık ${rep} · güven ${Math.floor(repOf(s, s.region, "guven"))}</p>
    </section>` },
    { title: _t("Görevler"), ic: "gorev", html: gorevlerPage(cfg, s, ui) },
    { title: _t("Tanıdıklar"), ic: "tanidik", html: _t`<section class="sec"><h2>Tanıdıklar</h2>${people}</section>
</section>` },
    ...(s.pet || homePets(s).length ? [{ title: _t("Evcil"), ic: "evcil", html: petPage(cfg, s) }] : []),
    ...(acik(s, "kesif") || Object.keys(s.collection ?? {}).length ? [{ title: _t("Koleksiyon"), ic: "koleksiyon", html: collectionSection(s) }] : []),
  ];
  if (s.knownElements.length) pages.push({ title: _t("Annem"), ic: "annem", html: _t`<section class="sec"><h2>Annemin sayfaları</h2>${motherPic()}${s.knownElements.map(id => { const e = cfg.element.get(id); return `<div class="page-sheet" style="border-left-color:${esc(e?.color ?? "var(--red)")}"><div class="ttl">${esc(e?.name ?? id)}</div><p style="margin:0" class="hand blue">${esc(ELEMENT_PAGES[id] ?? e?.desc ?? "")}</p></div>`; }).join("")}</section>` });
  if (s.knownElements.length) pages.push({ title: _t("Büyüler"), ic: "buyu", html: spellsPage(cfg, s, ui) });
  if (yerSayisi(s) > 0) pages.push({ title: _t("Dövmeler"), ic: "dovme", html: dovmePage(s, ui) });
  if (notListesi(s).length) pages.push({ title: _t("Kenar notları"), ic: "kenar", html: _t`<section class="sec"><h2>Kenar notları</h2><p class="muted tiny" style="margin:0">Defter yaptıklarına göre kendi kendine not düşer.</p>${notListesi(s).map(n => `<p class="hand" style="margin:6px 0">${esc(n.metin)}</p>`).join("")}</section>` });
  if (relics.length) pages.push({ title: _t("Kadim"), ic: "kadim", html: _t`<section class="sec"><h2>Kadim eşyalar</h2><p class="muted tiny" style="margin:0">Taşıdığın sürece güçleri seninle.</p>${relics.map(r => `<div class="relic-card">${relicPic(r.id)}<div><h3>${esc(r.name)}</h3><p class="tiny" style="margin:0">${esc(r.desc)}</p><p class="hand green" style="margin:0">${Object.entries(r.boosts).map(([a, n]) => `${esc(cfg.attr.get(a)?.name ?? a)} +${n}`).join(" · ")}</p><p class="muted tiny" style="margin:0">${esc(r.source)}</p></div></div>`).join("")}</section>` });
  if (AHITLER.some(a => ahitBulundu(s, a))) pages.push({ title: _t("Ahitler"), ic: "ahit", html: ahitlerPage(cfg, s) });
  const insanDetay = analiz + (s.attrs.anatomi_insan?.level ?? 0) * 2;   // insan eskizi: gözlem ve insan anatomisiyle oturur
  const humanMarks = (s.journal.insan ?? []).map(id => ENEMIES.haydut.weakPoints.find(w => w.id === id)!).filter(Boolean);
  const humanCard = s.journal.insan !== undefined ? _t`<div class="card"><div class="entry-head"><span class="entry-title">İnsan</span><span class="entry-meta">${humanMarks.length}/${ENEMIES.haydut.weakPoints.length} zayıf nokta</span></div>
      ${anatomiCizim("insan", insanDetay, humanMarks, humanMarks.length === ENEMIES.haydut.weakPoints.length, () => humanSketch({ marks: humanMarks.map(w => ({ name: w.name, at: w.at })), width: 300, detail: insanDetay, iskelet: humanMarks.length === ENEMIES.haydut.weakPoints.length }))}
      ${zayifListe(cfg, s, "haydut", s.journal.insan ?? [])}
      <p style="margin:0;font-size:14px" class="muted">${humanMarks.length === ENEMIES.haydut.weakPoints.length ? _t("Üç zayıf noktayı da buldun; Zehra'nın dersindeki gibi kemiklerin yerini de çizdin.") : insanDetay < 12 ? _t("Çizimin kaba. Gözlem yeteneğin geliştikçe detaylar oturur (resim dersi işe yarar).") : _t("Çizgilerin netleşti; insanın yapısını görmeye başladın.")}</p></div>` : "";
  if (sawWolf || humanCard) pages.push({ title: _t("Gözlemler"), ic: "gozlem", html: _t`<section class="sec"><h2>Gözlemler</h2>
      <p class="muted tiny" style="margin:0">Savaşta bir düşmana dokunup "Gözle" dersen bir turunu harcar; bilgin yetiyorsa zayıf noktası buraya işlenir. Bulduğun noktaya nişan alınca kritik şansın artar.</p>${humanCard}
      <div class="card"><div class="entry-head"><span class="entry-title">Kurt</span><span class="entry-meta">${wolfMarks.length}/${ENEMIES.kurt.weakPoints.length} zayıf nokta</span></div>
      ${anatomiCizim("kurt", analiz, wolfMarks, wolfMarks.length === ENEMIES.kurt.weakPoints.length, () => wolfSketch({ detail: analiz, marks: wolfMarks.map(w => ({ name: w.name, at: w.at })), width: 300 }))}
      ${zayifListe(cfg, s, "kurt", s.journal.kurt ?? [])}
      <p style="margin:0;font-size:14px" class="muted">${wolfMarks.length === ENEMIES.kurt.weakPoints.length ? _t("Üç zayıf noktayı da buldun; Zehra'nın gösterdiği gibi iskeletini de çizdin.") : analiz < 12 ? _t("Çizimin kaba. Gözlem yeteneğin geliştikçe detaylar oturur (resim dersi işe yarar).") : _t("Çizgilerin netleşti; hayvanın yapısını görmeye başladın.")}</p></div></section>` });
  const parts = PARTNERS.filter(p => stake(s, p.id) > 0);
  if (parts.length || (s.ledger ?? []).length) pages.push({ title: _t("Hesap"), ic: "hesap", html: _t`<section class="sec"><h2>Hesap defteri</h2>
    <p class="hand blue" style="margin:0">Cebinde ${s.money} bakır${parts.length ? _t` · ortaklıklarda ${parts.reduce((a, p) => a + stake(s, p.id), 0)} bakır` : ""}</p>
    ${parts.map(p => { const st = s.partners![p.id]; return _t`<div class="card"><div class="entry-head"><span class="entry-title">${esc(p.name)}</span><span class="entry-meta">${st.amount} bakır</span></div><p class="tiny" style="margin:0">Gün ${st.since}'den beri · şimdiye kadar +${st.earned} bakır kazandırdı.</p></div>`; }).join("")}
    <h3>Son hareketler</h3><div class="ledger">${(s.ledger ?? []).slice(0, 14).map(l => `<div class="ledger-row"><small>G${l.day}</small><span>${esc(l.text)}</span><b class="${l.amount >= 0 ? "green" : "red"}">${l.amount >= 0 ? "+" : ""}${l.amount}</b></div>`).join("") || _t`<p class="muted">Henüz bir hareket yok.</p>`}</div></section>` });
  pages.push({ title: _t("Notlar"), ic: "notlar", html: _t`<section class="sec"><h2>Notlar</h2><div class="notes">${notes || _t`<div class="note">Köye yeni geldin. Çoban Hasan'ın bir derdi var gibi.</div>`}</div></section>
    <hr class="rule">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="menu">Ana menü ve ayarlar</button><span class="muted" style="font-size:13px">Sürüm ${esc(APP_VERSION)}</span></div>` });
  const cur = Math.max(0, Math.min(pages.length - 1, page));
  return _t`<div class="book">${nextCard(s)}
    <nav class="book-tabs" aria-label="Defter sayfaları">${pages.map((p, i) => `<button class="${i === cur ? "on" : ""}" data-page="${i}">${DEFTER_ICONS[p.ic] ?? ""}${esc(p.title)}</button>`).join("")}</nav>
    <div class="book-track">${pages.map((p, i) => `<article class="leaf" aria-label="${esc(p.title)}"><div class="page">${p.html}</div><div class="leaf-num">${i + 1}</div></article>`).join("")}</div>
  </div>`;
}

const REGION_DESC: Record<string, string> = {
  taspinar: _t("Dağ eteğinde, otuz hanelik bir köy."),
  karacam: _t("Surlu tüccar şehri; herkesin bir fiyatı var."),
  ayazkale: _t("Buzla kaplı bir kale; kimse yabancıya gülümsemez."),
  ardic: _t("Küllerinin üstüne yeniden kurulmuş başkent."),
};
const KIND_ICON: Record<CollKind, string> = {
  bitki: `<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round"><path d="M24 42V12"/><path d="M24 22c-8-2-12-8-12-12 6 0 11 4 12 12zM24 30c8-2 12-8 12-12-6 0-11 4-12 12z" fill="#7A9A5A"/></g></svg>`,
  hayvan: `<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><g fill="#6B5235" stroke="var(--ink)" stroke-width="1.2"><ellipse cx="24" cy="31" rx="8" ry="7"/><ellipse cx="13" cy="20" rx="3.5" ry="4.5"/><ellipse cx="20" cy="13" rx="3.5" ry="4.5"/><ellipse cx="28" cy="13" rx="3.5" ry="4.5"/><ellipse cx="35" cy="20" rx="3.5" ry="4.5"/></g></svg>`,
  nesne: `<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="12" fill="#C9A24A" stroke="var(--ink)" stroke-width="1.4"/></svg>`,
};
/** Defterin koleksiyon sayfaları: bitkiler, hayvanlar, nesneler. Bulunmayanlar ipucuyla. */
function collectionSection(s: GameState): string {
  const got = collected(s); const sc = seenCount(s);
  const groups = (["bitki", "hayvan", "nesne"] as CollKind[]).map(k => {
    const list = COLLECTIBLES.filter(c => c.kind === k);
    return `<div class="coll-group"><h3>${COLL_KIND_NAMES[k]} <span class="muted tiny">${list.filter(c => got.has(c.id)).length}/${list.length}</span></h3>
      <div class="coll">${list.map(c => got.has(c.id)
        ? `<div class="coll-item">${c.item ? itemPic(c.item, 40) : KIND_ICON[k]}<div><div class="nm">${esc(c.name)}</div><div class="tiny muted">${esc(c.note)}</div></div></div>`
        : `<div class="coll-item unknown"><span class="q">?</span><div><div class="tiny muted">${esc(c.hint)}</div></div></div>`).join("")}</div></div>`;
  }).join("");
  return _t`<section class="sec"><h2>Koleksiyon</h2><p class="muted tiny" style="margin:0">Vadide ${sc.seen}/${sc.total} yer keşfettin. Gittiğin yerde etrafı Harita'daki yer kartından ararsın.</p>${groups}</section>`;
}

/** Hikâye sekmesi şimdiki adımdan sonra kaç adımı adıyla gösterir. */
const SIRADAKI = 2;
function storySection(_cfg: Config, s: GameState): string {
  const ch = CHAPTERS.find(c => !c.soon && c.milestones.some(m => !m.side && !s.story.reached.includes(m.id)));
  const finished = CHAPTERS.filter(c => !c.soon && c !== ch && c.milestones.every(m => m.side || s.story.reached.includes(m.id)));
  const past = finished.length ? `<div class="muted tiny" style="margin-bottom:6px">${finished.map(c => `✓ ${esc(c.title)}`).join(" · ")}</div>` : "";
  if (!ch) return _t`<section class="sec"><h2>${esc(s.name)}'in yolu</h2>${past}<p class="hand blue">Hikâye tamamlandı. Isı geri döndü. Defterin açık: dolaşmaya, öğrenmeye devam edebilirsin.</p></section>`;
  // Perdeli bölüm: geçen perdeler tek satır, şimdiki perdede biten adımlar, şimdiki adım ve sıradaki iki adım; gelecek perdeler yalnız adıyla.
  const step = (m: Milestone) => s.story.reached.includes(m.id)
    ? `<div class="story-step done"><span class="mk" style="color:var(--green)">✓</span><span class="t">${esc(m.title)}</span></div>`
    : m.side ? _t`<div class="story-step"><span class="mk muted">◦</span><span><span class="t">${esc(m.title)}</span> <span class="muted tiny">yan hikâye</span><div class="h">${esc(m.hint)}</div></span></div>` : "";
  const nowStep = (m: Milestone) => _t`<div class="story-step now"><span class="mk red">→</span><span><span class="t">${esc(m.title)}</span> <span class="muted tiny">ana hikâye</span><div class="h">${esc(m.hint)}</div>${m.go ? `<button class="btn small primary" style="margin-top:4px" data-act="${m.go.act}" data-id="${esc(m.go.id)}">${esc(m.go.button)}</button>` : ""}</span></div>`;
  const ana = ch.milestones.filter(m => !m.side);
  // açık bir kurt baskını varsa sıradaki sayfadan önce o gelir (sıradaki iş baskından sonra açılır)
  const baskin = questList(s).find(v => BASKINLAR[v.def.id] && (v.status === "yeni" || v.status === "aktif"));
  const baskinSatir = baskin ? _t`<div class="story-step now"><span class="mk red">→</span><span><span class="t">${esc(baskin.def.title)}</span> <span class="muted tiny">kurt baskını</span><div class="h">${esc(baskin.def.text)}</div></span></div>` : "";
  const sira = ana.findIndex(m => !s.story.reached.includes(m.id));
  const liste = (ms: Milestone[]) => {
    const i = ms.findIndex(m => !s.story.reached.includes(m.id)); if (i < 0) return ms.map(step).join("");
    const once = ms.slice(0, i), sonra = ms.slice(i + 1), yakin = sonra.slice(0, SIRADAKI), kalan = sonra.length - yakin.length;
    const gecmis = once.length > 3 ? _t`<div class="story-step done"><span class="mk" style="color:var(--green)">✓</span><span class="t">${once.length - 2} adım</span></div>${once.slice(-2).map(step).join("")}` : once.map(step).join("");
    return gecmis + (baskinSatir ? baskinSatir + `<div class="story-step"><span class="mk muted">·</span><span class="t muted">${esc(ms[i].title)}</span></div>` : nowStep(ms[i])) + yakin.map(m => `<div class="story-step"><span class="mk muted">·</span><span class="t muted">${esc(m.title)}</span></div>`).join("")
      + (kalan > 0 ? _t`<div class="story-step"><span class="mk muted">·</span><span class="t muted tiny">${kalan} adım daha</span></div>` : "");
  };
  const yanlar = ch.milestones.filter(m => m.side && !m.after && !s.story.reached.includes(m.id)).map(step).join("");
  let steps: string;
  if (ch.perdeler?.length) {
    const basla = ch.perdeler.map(p => Math.max(0, ana.findIndex(m => m.id === p.ilk)));
    const perdeNo = (i: number) => basla.reduce((a, b0, k) => i >= b0 ? k : a, 0);
    const simdi = perdeNo(Math.max(0, sira));
    steps = ch.perdeler.map((p, k) => {
      const ms = ana.slice(basla[k], basla[k + 1] ?? ana.length); const baslik = _t`Perde ${k + 1} · ${esc(p.ad)}`;
      if (k < simdi) return `<div class="story-step done"><span class="mk" style="color:var(--green)">✓</span><span class="t">${baslik}</span></div>`;
      if (k > simdi) return `<div class="story-step"><span class="mk muted">○</span><span class="t muted">${baslik}</span></div>`;
      return `<h3 class="perde">${baslik}</h3><p class="muted tiny" style="margin:0 0 4px">${esc(p.ozet)}</p>${liste(ms)}`;
    }).join("") + yanlar;
  } else steps = liste(ana) + yanlar;
  const sides = openSideStories(s).map(m => _t`<div class="story-step"><span class="mk muted">◦</span><span><span class="t">${esc(m.title)}</span> <span class="muted tiny">yan hikâye</span><div class="h">${esc(m.hint)}</div></span></div>`).join("");
  const pw = pagesWaiting(s);
  const pagesLine = pw.length ? _t`<div class="story-step"><span class="mk muted">◦</span><span><span class="t">Annenin deney sayfaları</span> <span class="muted tiny">yan hikâye</span><div class="h">${pw.map(p => `${esc(p.giver)}: ${esc(place(p.place)?.name ?? p.place)}`).join(" · ")}</div></span></div>` : "";
  return `<section class="sec">${past}<h2>${esc(ch.title)}</h2><div>${steps}</div></section>${sides || pagesLine ? _t`<section class="sec"><h2>Yan hikâyeler</h2><div>${sides}${pagesLine}</div></section>` : ""}`;
}

/* ---------------- Vücut (bilgi) ---------------- */
export function vucutScreen(cfg: Config, s: GameState, ui: UiState = {}): string {
  const lv = (id: string) => s.attrs[id]?.level ?? 0;
  const pd = (id: string) => s.attrs[id]?.pending ?? 0;
  const nm = (id: string) => cfg.attr.get(id)?.name ?? id;
  // yalnız görünür özelliği olan kategoriler; görünmeyenler kategorinin sonunda katlanır
  const cats = cfg.data.attributeCategories.filter(c => cfg.data.attributes.some(a => a.cat === c.id && attrShown(cfg, s, a.id)));
  const cur = cats.find(c => c.id === ui.bodyTab) ?? cats[0];
  const pend = (c: { id: string }) => cfg.data.attributes.filter(a => a.cat === c.id).reduce((n, a) => n + (s.attrs[a.id]?.pending ?? 0), 0);
  const tabs = `<div class="seg" role="tablist">${cats.map(c => `<button role="tab" class="${c.id === cur.id ? "on" : ""}" data-act="bodytab" data-id="${c.id}" aria-selected="${c.id === cur.id}">${esc(c.name)}${pend(c) > 0.01 ? ` <i class="dot"></i>` : ""}</button>`).join("")}</div>`;
  const night = lastNight(s); const nightTop = Object.entries(night).filter(([, v]) => v > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const inCat = cfg.data.attributes.filter(a => a.cat === cur.id);
  const attrs = inCat.filter(a => attrShown(cfg, s, a.id)); const folded = inCat.filter(a => !attrShown(cfg, s, a.id));
  const row = (a: (typeof inCat)[number], i: number) => {
    const st = s.attrs[a.id]; const max = a.max ?? 100;
    return `<div class="attr${(night[a.id] ?? 0) > 0.01 ? " grew" : ""}"><span class="nm" title="${esc(attrUse(a.id) || a.desc || "")}">${esc(a.name)}</span><div class="bar">${inkBar(st.level / max, st.pending / max, i + 3)}</div>
      <span class="v">${st.level.toFixed(1)}${st.pending > 0.01 ? `<br><span class="pend">+${st.pending.toFixed(1)}</span>` : ""}</span>${(() => {
        const nx = nextThreshold(cfg, s, a.id); return nx ? `<span class="next-th">${nx.at}'de: ${esc(nx.t.text)}</span>` : ""; })()}<span class="attr-use">${esc(attrUse(a.id))}</span></div>`;
  };
  const list = `<section class="sec"><h3 style="color:${esc(cur.color)}">${esc(cur.name)}</h3><div class="attr-group">${attrs.map(row).join("")}</div>
    ${folded.length ? _t`<details class="more-attrs"><summary class="muted">Diğer ${folded.length} özellik</summary><div class="attr-group">${folded.map((a, i) => row(a, i + attrs.length)).join("")}</div></details>` : ""}</section>`;
  const since = sinceStart(cfg, s);
  const body = cur.id === "fiziksel" ? `<div class="body-wrap">${bodySketch(lv, pd, nm, artUrl("vucut_insan"), id => night[id] ?? 0, dovmeler(s))}</div>` : "";
  const growth = nightTop.length || since.length ? `<div class="card growth">
      ${nightTop.length ? _t`<p style="margin:0"><b class="hand green">Bu gece işlenen</b> ${nightTop.map(([id, v]) => `${esc(nm(id))} <b class="green">+${v.toFixed(1)}</b>`).join(" · ")}</p>` : ""}
      ${since.length ? _t`<p class="tiny muted" style="margin:0">Gün 1'den bu yana en çok: ${since.map(x => `${esc(x.name)} +${x.gain.toFixed(1)}`).join(" · ")}</p>` : ""}</div>` : "";
  return _t`<div class="page">${tabs}
    <section class="sec"><h1>Vücut</h1><p class="lede">Kesikli yeşil çizgi: bu gece uykuda işlenecek gelişme.</p>
    ${wounded(cfg, s) ? _t`<p class="red" style="margin:0">Yaralısın: can ${s.hp}/${maxHp(cfg, s)}. Uyku yaraların çoğunu kapatır.</p>` : ""}</section>
    ${growth}${body}${list}
  </div>`;
}

/* ---------------- Çanta (karar) ---------------- */
export function cantaScreen(cfg: Config, s: GameState, ui: UiState): string {
  const cap = capacity(cfg, s); const st = stacks(cfg, s);
  const slot = (label: string, id: string | undefined, key: string) => {
    const it = id ? itemInfo(cfg, id) : undefined;
    return `<button class="eq-slot ${ui.sel === "eq:" + key ? "sel" : ""}" data-act="pick" data-id="eq:${key}" aria-label="${label}${it ? ": " + esc(it.name) : _t(" boş")}">
      ${it ? itemPic(it.id, 40) : _t`<span class="muted tiny">boş</span>`}<span class="eq-l">${label}</span></button>`;
  };
  const tab: InvTab = ui.invTab ?? "hepsi";
  const shown = st.map((x, i) => ({ x, i })).filter(v => inTab(cfg, v.x.id, tab));
  const cells = (tab === "hepsi" ? Array.from({ length: cap }, (_, i) => ({ x: st[i], i })) : shown).map(({ x, i }) => {
    if (!x) return `<div class="cell empty" aria-hidden="true"></div>`;
    const it = itemInfo(cfg, x.id);
    return `<button class="cell ${ui.sel === "inv:" + i ? "sel" : ""}" data-act="pick" data-id="inv:${i}" aria-label="${esc(it.name)} ${x.count}">${itemPic(x.id, 38)}${x.count > 1 ? `<span class="cnt">${x.count}</span>` : ""}</button>`;
  }).join("");
  // seçili eşya ayrıntısı
  let selId: string | undefined, equippedKey: string | undefined;
  if (ui.sel?.startsWith("inv:")) selId = st[+ui.sel.slice(4)]?.id;
  if (ui.sel?.startsWith("eq:")) { equippedKey = ui.sel.slice(3); selId = equippedKey.startsWith("pouch") ? pouchesOf(s)[+equippedKey.slice(5)] : equippedKey === "bag" ? bagOf(s) : s.equipped[equippedKey as GearSlot]; }
  let detail = _t`<p class="muted tiny" style="margin:0">Bir eşyaya dokun: ne işe yaradığını gör, kuşan, ye ya da bırak.</p>`;
  if (selId) {
    const it = itemInfo(cfg, selId); const acts: string[] = [];
    if (!equippedKey && it.kind === "Çanta") acts.push(_t`<button class="btn small primary" data-act="equip" data-id="${esc(selId)}">Ana çanta yap</button>`);
    if (!equippedKey && (it.kind === "Silah" || it.kind === "Zırh" || it.kind === "Takı")) {
      const ss = slotsFor(selId); const g = gearOf(selId);
      const lbl = (k: GearSlot) => g.bow ? _t("Yayı tak") : g.shield ? _t("Sol ele al") : g.hands === 2 ? _t("İki elle tut") : k === "weapon" ? _t("Sağ ele al") : k === "offhand" ? _t("Sol ele al") : g.part === "taki" ? _t`Tak${ss.length > 1 ? ` (${k === "trinket1" ? "1" : "2"})` : ""}` : _t("Giy");
      for (const k of g.part === "taki" ? [ss.find(x => !s.equipped[x]) ?? ss[0]] : ss) acts.push(`<button class="btn small primary" data-act="equip" data-id="${esc(selId)}|${k}">${lbl(k)}</button>`);
    }
    if (equippedKey && equippedKey !== "bag" && !equippedKey.startsWith("pouch")) acts.push(_t`<button class="btn small" data-act="unequip" data-id="${esc(equippedKey)}">Çıkar</button>`);
    if (equippedKey?.startsWith("pouch")) acts.push(_t`<button class="btn small" data-act="detach" data-id="${equippedKey.slice(5)}">Sök</button>`);
    if (!equippedKey && it.kind === "Çanta") acts.push(_t`<button class="btn small" data-act="attach" data-id="${esc(selId)}" ${pouchesOf(s).length >= MAX_POUCHES ? "disabled" : ""}>${esc(itemInfo(cfg, bagOf(s)).name)}'na dik (+${pouchSlots(cfg, selId)} göz)</button>`);
    if (it.kind === "Yiyecek") acts.push(GAME_ITEMS[selId]?.besin ? _t`<button class="btn small primary" data-act="eat" data-id="${esc(selId)}">Ye (+${it.satiety} tokluk, besleyici)</button>` : _t`<button class="btn small primary" data-act="eat" data-id="${esc(selId)}">Ye (+${it.satiety} tokluk)</button>`);
    if (it.heal) acts.push(_t`<button class="btn small primary" data-act="heal" data-id="${esc(selId)}">Yarayı sar (+${Math.round(healPower(cfg, s, selId))} can)</button>`);
    if (!equippedKey && it.kind !== "Çanta") acts.push(_t`<button class="btn small red" data-act="drop" data-id="${esc(selId)}">Bırak</button>`);
    const val = ITEM_VALUES[selId] ?? it.price; const gm = gearOf(selId);
    const where = gm.bow ? "yay" : gm.shield ? _t("kalkan · sol el") : gm.hands === 2 ? _t("iki elli") : gm.hands === 1 ? _t("tek elli") : gm.part ? ({ bas: _t("baş"), govde: _t("üst"), alt: "alt", el: "eller", taki: _t("takı") } as const)[gm.part] : "";
    const bon = Object.entries(gm.bonus ?? {}).map(([a, v]) => `${cfg.attr.get(a)?.name ?? a} ${v > 0 ? "+" : ""}${v}`).join(", ");
    const stats = [where, it.damage ? _t`hasar ${it.damage}` : "", (gm.armor ?? it.armor) ? _t`koruma ${gm.armor ?? it.armor}` : "", gm.dodge ? _t`kaçınma ${gm.dodge > 0 ? "+" : ""}${gm.dodge}` : "", bon, val ? _t`değeri ~${val} bakır` : "", equippedKey?.startsWith("pouch") ? _t`ek bölme: +${pouchSlots(cfg, selId)} göz` : "", it.armor ? _t`koruma ${it.armor}` : "", it.capacity ? _t`${it.capacity} göz` : "", it.satiety ? _t`tokluk +${it.satiety}` : "", besinYazi(GAME_ITEMS[selId]?.besin) ? _t`gece gelişimi ${besinYazi(GAME_ITEMS[selId]?.besin)}` : "",
      it.kind === "Silah" && s.familiarity[selId] !== undefined ? _t`alışkınlık ${Math.round(s.familiarity[selId] ?? 0)}/100` : ""].filter(Boolean).join(" · ");
    // ne sağladığı: düz cümle; giyilmemişse şu an takılıyla fark
    const kor = gm.armor ?? it.armor ?? 0; const sag: string[] = [];
    if (kor) sag.push(_t`koruma +${kor} (gelen hasarı azaltır)`);
    if (gm.dodge) sag.push(_t`kaçınma ${gm.dodge > 0 ? "+" : ""}${gm.dodge}`);
    for (const [a, v] of Object.entries(gm.bonus ?? {})) sag.push(`${cfg.attr.get(a)?.name ?? a} ${v > 0 ? "+" : ""}${v}`);
    if (it.damage) sag.push(_t`vuruş ${it.damage}`);
    let fark = ""; const yer = !equippedKey && gm.part && gm.part !== "taki" ? ({ bas: "head", govde: "armor", alt: "legs", el: "hands" } as const)[gm.part] : undefined;
    if (yer && s.equipped[yer] && s.equipped[yer] !== selId) { const o = s.equipped[yer]!; const d = kor - (gearOf(o).armor ?? itemInfo(cfg, o).armor ?? 0); fark = _t` Şu an takılı ${itemInfo(cfg, o).name} yerine koruma ${d === 0 ? _t("aynı") : d > 0 ? "+" + d : d}.`; }
    const saglar = sag.length ? _t`<p class="hand blue" style="margin:2px 0">Sağladığı: ${esc(sag.join(", "))}.${esc(fark)}</p>` : "";
    detail = `<div class="item-detail">${itemPic(selId, 64)}<div><div class="entry-title">${esc(it.name)}</div><div class="muted tiny">${esc(turAdi(it.kind))}${stats ? " · " + stats : ""}</div>${saglar}
      <p style="margin:4px 0 8px;font-size:15px">${esc(it.desc)}</p><div class="row">${acts.join("")}</div></div></div>`;
  }
  const crafts = CRAFTS.map(c => {
    const chk = craftCheck(cfg, s, c); const p = itemInfo(cfg, c.product);
    const needs = Object.entries(c.needs).map(([id, n]) => `<span class="chip ${freeCount(cfg, s, id) >= n ? "" : "miss"}">${n} ${esc(itemInfo(cfg, id).name)}</span>`).join("");
    return `<div class="entry"><div class="item-detail">${itemPic(c.product, 48)}<div><div class="entry-head"><span class="entry-title">${esc(p.name)}</span><span class="entry-meta">${c.minutes} dk</span></div>${saglarHtml(cfg, s, c.product)}
      <div class="chips">${needs}${Object.entries(c.skill).map(([a, v]) => `<span class="chip">${esc(cfg.attr.get(a)?.name ?? a)} ${v}</span>`).join("")}</div>
      ${chk.ok ? _t`<div class="row" style="margin-top:6px"><button class="btn small" data-act="craft" data-id="${esc(c.id)}">Başla</button></div>` : `<div class="lock">${esc(chk.reason ?? "")}</div>`}</div></div></div>`;
  }).join("");
  const segs = ([["envanter", _t("Envanter")], ["techizat", _t("Teçhizat")], ["elisi", _t("El işi")], ["mutfak", _t("Mutfak")], ["pazar", _t("Pazar")]] as const).filter(([id]) => (id !== "pazar" || isUnlocked(s, "pazar") || !!MARKETS[s.location]) && (id !== "elisi" || acik(s, "elisi")) && (id !== "mutfak" || acik(s, "mutfak")));
  const bp = segs.some(([id]) => id === ui.bagPage) ? ui.bagPage! : "envanter";
  const seg = `<div class="seg" role="tablist">${segs.map(([id, n]) => `<button role="tab" class="${bp === id ? "on" : ""}" data-act="bagpage" data-id="${id}" aria-selected="${bp === id}">${SEG_ICONS[id] ?? ""}${n}</button>`).join("")}</div>`;
  const header = (title: string, right: string) => _t`<section class="sec"><div class="entry-head"><h1>${title}</h1><span class="hand">${right}</span></div>
      <div class="purse"><span class="coin">${VITAL_ICONS.coin}</span><span>Kese: <b>${s.money} bakır</b></span></div></section>`;
  if (bp === "techizat") return _t`<div class="page">${seg}<section class="sec"><div class="entry-head"><h1>Teçhizat</h1><span class="hand">${st.length}/${cap} göz</span></div>
      ${(() => { const ws = weaponSet(cfg, s); const bonus = [...new Set(wornIds(s).flatMap(id => Object.keys(gearOf(id).bonus ?? {})))].map(a => `${cfg.attr.get(a)?.name ?? a} ${gearBonus(s, a) > 0 ? "+" : ""}${+gearBonus(s, a).toFixed(1)}`).join(", ");
        return _t`<div class="gear-sum"><span>Vuruş <b>${+ws.dmg.toFixed(1)}</b>${ws.dual ? _t(" (çift)") : ws.twoHanded ? _t(" (iki el)") : ""}</span><span>Koruma <b>${totalArmor(s)}</b></span><span>Kaçınma <b>${totalDodge(s) >= 0 ? "+" : ""}${totalDodge(s)}</b></span>${bonus ? `<span>${esc(bonus)}</span>` : ""}</div>`; })()}
      <h3 class="eq-h">Giyim</h3><div class="eq-row">${WEAR_SLOTS.map(k => slot(SLOT_NAMES[k], s.equipped[k], k)).join("")}</div>
      <h3 class="eq-h">Eller</h3><div class="eq-row">${slot(_t("Sağ el"), s.equipped.weapon, "weapon")}${isTwoHanded(s.equipped.weapon) ? _t`<div class="eq-slot two"><span class="muted tiny">iki elli</span><span class="eq-l">Sol el</span></div>` : slot(_t("Sol el"), s.equipped.offhand, "offhand")}${slot("Yay", s.equipped.bow, "bow")}</div>
      <h3 class="eq-h">Çanta</h3><div class="eq-row">${slot(_t("Çanta"), bagOf(s), "bag")}${Array.from({ length: MAX_POUCHES }, (_, i) => slot(_t`Ek ${i + 1}`, pouchesOf(s)[i], "pouch" + i)).join("")}</div>
      <p class="muted tiny" style="margin:0">${esc(itemInfo(cfg, bagOf(s)).name)} ${itemInfo(cfg, bagOf(s)).capacity} göz${pouchesOf(s).map(p => ` + ${esc(itemInfo(cfg, p).name)} ${pouchSlots(cfg, p)}`).join("")} = <b>${cap} göz</b>. Boştaki bir çantayı ana çantaya dikersen kendi gözünün ancak %${Math.round(POUCH_SHARE * 100)}'ını katar.</p></section>
    <section class="sec inv-detail">${detail}</section></div>`;
  if (bp === "pazar") return `<div class="page">${seg}${pazarHtml(cfg, s, ui.tezgah)}</div>`;
  if (bp === "mutfak") return `<div class="page">${seg}${mutfakSection(cfg, s)}</div>`;
  if (bp === "elisi") return `<div class="page">${seg}${header(_t("El işi"), "")}
    ${craftingSection(cfg, s, crafts)}</div>`;
  return `<div class="page">${seg}${header(_t("Envanter"), _t`${st.length}/${cap} göz`)}
    <div class="inv-tabs" role="tablist">${INV_TABS.map(x => { const n = x.id === "hepsi" ? st.length : st.filter(v => inTab(cfg, v.id, x.id)).length;
      return `<button role="tab" class="inv-tab ${tab === x.id ? "on" : ""}" data-act="invtab" data-id="${x.id}" aria-selected="${tab === x.id}">${x.name}<small>${n}</small></button>`; }).join("")}</div>
    <div class="grid">${cells || _t`<p class="muted tiny" style="grid-column:1/-1;margin:6px 0">Bu bölmede bir şey yok.</p>`}</div>
    ${bugunBesin(s) ? _t`<p class="tiny blue" style="margin:4px 2px">Bugün besleyici yedin; bu gece gelişim: ${esc(bugunBesin(s))}.</p>` : ""}
    ${emanetHtml(cfg, s)}
    <section class="sec inv-detail">${detail}</section>
  </div>`;
}

/* ---------------- Çalış (karar) ---------------- */
export function calisScreen(cfg: Config, s: GameState, ui: UiState): string {
  const res = ui.lastResult && Date.now() - ui.lastResult.at < 120000 ? ui.lastResult : undefined;
  const row = (id: string) => {
    const a = cfg.act.get(id)!; const t = teacherOf(id);
    const perHour = 60 / (a.duration ?? 60);
    const best = SESSION_OPTIONS.map(o => planSession(cfg, s, id, o.ms)).find(p => p.ok);
    const any = planSession(cfg, s, id, SESSION_OPTIONS[0].ms);
    const chips = [...a.gains].sort((x, y) => y.w - x.w).slice(0, 4).map(g => {
      const at = cfg.attr.get(g.attribute);
      return `<span class="chip"><b style="background:${esc(catColor(cfg, at?.cat))}"></b>${esc(at?.name ?? g.attribute)}</span>`;
    }).join("");
    return _t`<div class="entry"><div class="entry-head"><span class="entry-title">${esc(a.name)}</span>
      <span class="entry-meta">saatte yorgunluk ${Math.round((a.fatigue ?? 0) * perHour)}${t ? ` · ${dersUcreti(s, t) ? dersUcreti(s, t) + " bakır/sa" : "bedava"}` : ""}</span></div>
      ${t ? _t`<div style="font-size:14px" class="muted">Öğretmen: ${esc(t.name)}</div>` : ""}
      <div class="chips">${chips}</div>
      <details class="uses-d"><summary class="tiny muted">Ne işe yarar?</summary>${usesHtml(cfg, s, [...a.gains].sort((x, y) => y.w - x.w).slice(0, 4).map(g => g.attribute))}</details>
      ${best ? _t`<div class="row"><button class="btn small" data-act="session-pick" data-id="${esc(id)}">Başla</button></div>` : `<div class="lock">${esc(any.reason ?? "")}</div>`}
      ${!best && activityPlace(id) && !activityPlace(id)!.includes(s.location) ? _t`<div class="row"><button class="btn small blue" data-act="show-place" data-id="${esc(activityPlace(id)![0])}">Haritada göster</button></div>` : ""}</div>`;
  };
  const isMagic = (a: { params?: Record<string, unknown> }) => typeof a.params?.element === "string";
  // yalnız açılmış bölgeler; önce burada yapılabilenler, ötekiler katlanmış listede
  const open = (a: { id: string }) => activityOpen(s, a.id);
  const all = cfg.data.activities.filter(a => (a.kind === "aktivite" && !isMagic(a)) || (a.kind === "ders" && teacherOf(a.id)));
  const hidden = all.filter(a => !open(a)).length;
  const hereActs = all.filter(a => open(a) && activityHere(s, a.id));
  const elsewhere = all.filter(a => open(a) && !activityHere(s, a.id));
  const magicActs = cfg.data.activities.filter(a => isMagic(a) && s.knownElements.includes(String(a.params!.element))).map(a => row(a.id)).join("");
  return _t`<div class="page">
    <section class="sec"><button class="btn small" data-act="back-map" style="align-self:flex-start">← Harita</button>
      <h1>Çalış <span class="hand muted" style="font-size:20px">· ${esc(here(s).name)}</span></h1>
      <p class="lede">Oyunda 1 saat gerçekte 1 dakika. Aynı şeyi tekrarlamak giderek az kazandırır.</p></section>
    ${res ? `<div class="card flash"><span class="entry-title">${esc(res.title)}</span>${gainList(cfg, res.gains)}${res.note ? `<p class="muted" style="margin:0;font-size:14px">${esc(res.note)}</p>` : ""}</div>` : ""}
    <section class="sec"><h2>Burada</h2><div>${hereActs.map(a => row(a.id)).join("") || _t`<p class="muted" style="margin:0">Burada yapılacak bir çalışma yok.</p>`}</div></section>
    ${magicActs ? _t`<section class="sec"><h2>Büyü</h2><p class="muted" style="margin:0;font-size:14px">Büyü de bir beceri: tekrar ettikçe ustalaşırsın.</p><div>${magicActs}</div></section>` : ""}
    ${elsewhere.length ? _t`<details class="sec elsewhere"><summary><h2 style="display:inline">Başka yerlerde</h2> <span class="muted">(${elsewhere.length})</span></summary>
      <p class="muted" style="margin:0;font-size:14px">Öğretmen tanıdığına ders verir; ücret saat başı.</p><div>${elsewhere.map(a => row(a.id)).join("")}</div></details>` : ""}
    ${hidden ? _t`<p class="tiny muted" style="margin:6px 0 0">Yeni yerlere vardıkça ${hidden} çalışma daha öğreneceksin.</p>` : ""}
  </div>`;
}

/** Bir çalışmanın kazandırdığı özellikler ne işe yarar: her biri için tek cümle ve sıradaki açılış. */
function usesHtml(cfg: Config, s: GameState, attrIds: string[]): string {
  return attrIds.map(id => { const at = cfg.attr.get(id); if (!at) return ""; const nx = nextThreshold(cfg, s, id);
    return `<div class="use"><b>${esc(at.name)}</b> <span class="muted">${(s.attrs[id]?.level ?? 0).toFixed(1)}</span><div class="tiny">${esc(attrUse(id))}</div>${nx ? `<div class="tiny blue">${nx.at}'de: ${esc(nx.t.text)}</div>` : ""}</div>`; }).join("");
}
/** Süre seçimi: her seçeneğin enerji maliyeti ve kapalıysa nedeni. */
export function sessionSheet(cfg: Config, s: GameState, actId: string): string {
  const a = cfg.act.get(actId)!; const perHour = 60 / (a.duration ?? 60);
  const hourGain = [...a.gains].sort((x, y) => y.w - x.w).slice(0, 4).map(g => {
    const at = cfg.attr.get(g.attribute)!; const lv = s.attrs[g.attribute]?.level ?? 0;
    const room = Math.max(0, 1 - lv / (at.max ?? 100));
    return `<span class="chip">${esc(at.name)} ≈ +${fmt(g.w * (at.learnRate ?? 1) * perHour * Math.pow(room, at.diminish ?? 1))}</span>`;
  }).join("");
  const opts = SESSION_OPTIONS.map(o => {
    const p = planSession(cfg, s, actId, o.ms);
    return _t`<button class="choice ${p.ok ? "" : "off"}" data-start="${o.ms}" ${p.ok ? "" : "disabled"}><b>${o.label}</b><span class="tiny muted">gerçekte ${fmtDur(o.ms / TIME_SCALE)}</span>
      <span class="tiny">${p.ok ? _t`enerji ${p.energy < 0 ? "+" + Math.round(-p.energy) : "−" + Math.ceil(p.energy)}${p.fee ? _t` · ${p.fee} bakır` : ""}` : esc(p.reason ?? "")}</span></button>`;
  }).join("");
  return _t`<p class="hand muted" style="margin:0">Ne kadar çalışacaksın?</p><h2>${esc(a.name)}</h2>
    ${a.desc ? `<p style="margin:0" class="muted">${esc(a.desc)}</p>` : ""}
    <div class="chips"><span class="tiny muted">Oyunda 1 saatte (gerçekte 1 dk):</span>${hourGain}</div>
    <div class="uses"><p class="hand muted" style="margin:0">Ne işe yarar?</p>${usesHtml(cfg, s, [...a.gains].sort((x, y) => y.w - x.w).slice(0, 4).map(g => g.attribute))}</div>
    ${agirMi(cfg, a) ? _t`<p class="hand ${agirKalan(cfg, s) < 60 ? "red" : "blue"}" style="margin:0">Ağır iş: bugün ${isSaati(agirKalan(cfg, s))} daha dayanırsın (günde ${isSaati(agirKapasite(cfg, s))}). Kasların güçlendikçe süre uzar, yorgunluk azalır.</p>` : ""}
    <div class="choices">${opts}</div>
    <p class="muted tiny" style="margin:0">Uygulamayı kapatsan da süre işler; yarıda bırakırsan geçen kadar kazanırsın.</p>`;
}

/* ---------------- Görevler (Defter sayfası) ---------------- */
/** Pazarda satılabilecekler: günün fiyatıyla; aynı maldan çok satınca fiyat düşer. */
function sellList(cfg: Config, s: GameState): string {
  const ids = [...new Set(stacks(cfg, s).map(x => x.id))];
  const rows = ids.map(id => {
    const it = itemInfo(cfg, id); const c = canSell(cfg, s, id); const n = freeCount(cfg, s, id);
    return `<div class="shop-item">${itemPic(id, 40)}<div><div class="nm">${esc(it.name)}${n > 1 ? ` <span class="muted tiny">×${n}</span>` : ""}</div><div class="muted tiny">${c.ok ? (dayFactor(s, s.location, id) > 1.1 ? _t("Bugün fiyatı iyi.") : dayFactor(s, s.location, id) < 0.9 ? _t("Bugün fiyatı düşük.") : "") : esc(c.reason ?? "")}</div></div>
      <button class="btn small price" data-act="sell" data-id="${id}" ${c.ok ? "" : "disabled"}><span class="coin">${VITAL_ICONS.coin}</span>+${c.price}</button></div>`;
  }).join("");
  return _t`<h3>Sat</h3><p class="muted tiny" style="margin:0">Fiyatlar her gün değişir; aynı maldan çok satarsan düşer. Şehir otu ve kürkü köyden iyi alır.</p>${rows || _t`<p class="muted" style="margin:0">Satacak bir şeyin yok.</p>`}`;
}

/** Günlük küçük istekler (köylülerden). */
function dailyCards(cfg: Config, s: GameState): string {
  const reqs = acik(s, "istek") ? dailyRequests(s).filter(r => r.alindi) : [];   // yalnız üstlendiklerin; ötekiler kişide teklif olarak bekler
  if (!reqs.length) return "";
  return _t`<section class="sec"><h2>Bugünün küçük istekleri</h2>${reqs.map(r => {
    const want = Object.entries(r.def.want).map(([k, n]) => `${itemPic(k, 22)} ${esc(itemInfo(cfg, k).name)} <b>${Math.min(n, s.inventory[k] ?? 0)}/${n}</b>`).join(" · ");
    const act = r.done ? _t`<span class="hand" style="color:var(--green)">Getirdin ✓</span>`
      : r.here && r.have ? _t`<button class="btn small primary" data-act="deliver" data-id="${r.def.id}">Ver</button>`
      : r.here ? _t`<span class="muted tiny">Çantanda yeterince yok.</span>`
      : _t`<button class="btn small blue" data-act="show-place" data-id="${r.place}">${esc(place(r.place)?.name ?? "")} · haritada göster</button>`;
    return _t`<div class="entry${r.done ? " done" : ""}"><div class="entry-head"><span class="entry-title" style="font-size:19px">${esc(r.npcName)}</span>${setChip("gunluk")}</div>
      <p style="margin:0">"${esc(r.def.text)}"</p><div class="want">${want}</div><div class="row"><span class="rl">${r.def.money} bakır${r.def.gift ? _t(" ve hediye") : ""} · güven</span>${act}</div></div>`;
  }).join("")}<p class="muted tiny" style="margin:0">İstekler her sabah yenilenir.</p></section>`;
}

/** Panodan üstlendiğin ilanlar: oyunun yeri ve ödül. */
function ilanCards(s: GameState): string {
  const ils = alinanIlanlar(s).filter(v => !v.bitti); if (!ils.length) return "";
  return `<section class="sec"><h2>${_t("Üstlendiğin ilanlar")}</h2>${ils.map(v => { const y = oyunYeri(v.def.oyun).yer;
    return `<div class="entry"><div class="entry-head"><span class="entry-title" style="font-size:19px">${esc(v.def.ad)}</span></div>
      <p style="margin:0">${esc(v.def.metin)}</p><div class="row"><span class="rl">${_t`${v.def.odul} bakır · güven`}</span><button class="btn small blue" data-act="show-place" data-id="${y}">${esc(place(y)?.name ?? "")} · ${_t("haritada göster")}</button></div></div>`; }).join("")}<p class="muted tiny" style="margin:0">${_t("Bitirmediğin ilan ertesi gün de durur.")}</p></section>`;
}

/** Görevin türü: neyi takip edeceğin anlaşılsın. */
export { questKind, type QuestKind } from "../engine/quests";
import { questKind, type QuestKind } from "../engine/quests";
export const KIND_NAMES: Record<QuestKind, string> = { ana: _t("Ana hikâye"), hikaye: _t("Yan hikâye"), yan: _t("Yan görev") };
/** Görevin set etiketi: simge, setin adı; dizilerde kısa tanım ve ilerleme (2/5). */
export function setChip(set: GorevSetId, ilerleme?: { bitti: number; toplam: number }): string {
  const d = GOREV_SETLERI[set]; const dizi = set === "gk" || set === "so" || set === "gz";
  return `<span class="set-chip set-${set}" style="--set:${d.renk}">${SET_ICONS[set]}<b>${esc(d.ad)}</b>${dizi ? `<i>${esc(d.alt)}${ilerleme ? ` · ${ilerleme.bitti}/${ilerleme.toplam}` : ""}</i>` : ""}</span>`;
}

/** Defter'in Görevler sayfası: açık, biten ve sıradaki işler; günlük istekler. */
export function gorevlerPage(cfg: Config, s: GameState, ui: UiState = {}): string {
  const left = Math.floor(minutesLeft(s));
  const kindOrder = { ana: 0, hikaye: 1, yan: 2 } as const; const stOrder = { aktif: 0, yeni: 1, kilitli: 2, bitti: 3 } as const;
  const localFirst = (q: { def: { at: string } }) => (PLACES.find(p => p.id === q.def.at)?.region ?? "taspinar") === (s.region ?? "taspinar") ? 0 : 1;
  const setF = ui.jobSet && ui.jobSet !== "hepsi" ? ui.jobSet : null;
  // seçimli işler (yan iş, yan hikâye) üstlenmeden Görevler'de görünmez: veren kişinin yanında teklif olarak bekler
  const all = questList(s).filter(q => !(secimli(q.def) && (q.status === "yeni" || q.status === "kilitli")) && (!setF || gorevSeti(q.def) === setF)).sort((a, b) => stOrder[a.status] - stOrder[b.status] || localFirst(a) - localFirst(b) || kindOrder[questKind(a.def)] - kindOrder[questKind(b.def)]);
  const open = all.filter(q => q.status === "aktif" || q.status === "yeni");
  const closed = all.filter(q => q.status === "bitti");
  const next = all.filter(q => q.status === "kilitli");
  const tab = ui.jobTab ?? "acik";
  const card = (q: (typeof all)[number]) => {
    const g = npc(q.def.giverNpc); const imp = cfg.importance(q.def.importance); const giver = cfg.giver(g.giver); const kind = questKind(q.def);
    let action = "";
    const giverAt = NPC_PLACE[q.def.giverNpc];
    const goBtn = (pl: string) => _t`<button class="btn small blue" data-act="show-place" data-id="${pl}">${esc(place(pl)?.name ?? pl)} · haritada göster</button>`;
    if (q.status === "yeni") action = s.location === giverAt ? _t`<button class="btn small" data-act="accept" data-id="${q.def.id}">Üstlen</button>` : _t`<span class="muted tiny">${esc(g.name)} ${esc(place(giverAt)?.name ?? "")} tarafında.</span>${goBtn(giverAt)}`;
    if (q.status === "aktif") action = s.location !== q.def.at ? goBtn(q.def.at) : q.def.siege
      ? _t`<button class="btn small red" data-act="fight" data-id="${q.def.id}" ${left < 30 ? "disabled" : ""}>Savunmaya geç</button>`
      : q.def.battle
      ? _t`<button class="btn small red" data-act="fight" data-id="${q.def.id}" ${left < 30 ? "disabled" : ""}>Meraya çık</button>`
      : _t`<button class="btn small blue" data-act="walk" data-id="${q.def.id}" ${left < q.def.minutes ? "disabled" : ""}>${esc(q.def.doneText ?? _t("Yap"))} (${q.def.minutes} dk)</button>`;
    const reward = q.status === "bitti"
      ? _t`<div class="hand green" style="color:var(--green)">Ödül: ${esc(q.def.rewards.note)}</div>`
      : _t`<div style="font-size:14px" class="muted">${esc(giver?.name ?? "")} · ${esc(imp?.name ?? "")} iş. Ödülü verenin imkânı kadar olur.</div>${(() => { const hz = isinHazirligi(q.def.id); const sin = BASKINLAR[q.def.id]; return hz ? _t`<div class="hand green" style="color:var(--green);font-size:15px">Kurtlara hazırlık: ${esc(hz.etki)}</div>` : sin ? _t`<div class="hand" style="font-size:15px">Sınanan hazırlık: ${sin.map(id => `${esc(hazirlik(id).ad)} ${hazirlikVar(s, id) ? "✓" : _t("(sende yok)")}`).join(", ")}</div>` : ""; })()}`;
    const set = gorevSeti(q.def);
    return `<div class="entry set-entry" style="--set:${GOREV_SETLERI[set].renk}"><div class="entry-head"><span class="entry-title">${SET_ICONS[set]}${esc(q.def.title)}</span><span class="entry-meta">${q.status === "bitti" ? _t("tamamlandı") : q.status === "aktif" ? _t("üstlendin") : q.status === "kilitli" ? "kilitli" : "yeni"}</span></div>
      <div class="chips" style="margin:0 0 2px">${setChip(set, set === "gk" || set === "so" || set === "gz" ? setIlerleme(s, set) : undefined)}</div>
      <div class="person">${personPic(g, 40)}<div><div class="nm" style="font-size:19px">${esc(g.name)}</div><div class="rl">${esc(g.role)}</div></div></div>
      <p style="margin:0">${esc(q.def.text)}</p>${reward}
      ${q.status === "bitti" ? _t`<div class="row"><button class="btn small" data-act="replay-quest" data-id="${q.def.id}">Tekrar oyna (deneme)</button></div>` : ""}
      ${q.status === "kilitli" ? `<div class="lock">${esc(q.reason ?? "")}</div>` : ""}<div class="row">${action}</div></div>`;
  };
  const tabs: [string, string, number][] = [["acik", _t("Açık işler"), open.length], ["biten", _t("Biten işler"), closed.length], ["sonraki", _t("Sonraki iş"), next.length]];
  const setler = (["ana", "ah", "gk", "so", "gz", "hikaye", "yan"] as GorevSetId[]).filter(id => questList(s).some(q => q.status !== "kilitli" && gorevSeti(q.def) === id));
  const suzgec = setler.length > 1 ? `<div class="set-filter" role="group" aria-label="${_t("Görev seti")}">${[["hepsi", _t("Hepsi")] as const, ...setler.map(id => [id, GOREV_SETLERI[id].ad] as const)].map(([id, ad]) =>
    `<button class="${(ui.jobSet ?? "hepsi") === id ? "on" : ""}" data-act="jobset" data-id="${id}" title="${esc(ad)}" aria-label="${esc(ad)}" style="--set:${id === "hepsi" ? "var(--ink)" : GOREV_SETLERI[id as GorevSetId].renk}">${id === "hepsi" ? esc(ad) : SET_ICONS[id]}</button>`).join("")}</div>` : "";
  const seg = `<div class="seg" role="tablist">${tabs.map(([id, n, c]) => `<button role="tab" class="${tab === id ? "on" : ""}" data-act="jobtab" data-id="${id}" aria-selected="${tab === id}">${n}${c ? ` <small>${c}</small>` : ""}</button>`).join("")}</div>`;
  const empty = (m: string) => `<p class="muted" style="margin:0">${m}</p>`;
  const body = tab === "biten" ? `<section class="sec">${closed.map(card).join("") || empty(_t("Henüz bitirdiğin bir iş yok."))}</section>`
    : tab === "sonraki" ? _t`<section class="sec"><p class="muted tiny" style="margin:0">Henüz açılmamış işler. Önce yazan işi bitirince bunlar açılır.</p>${next.map(card).join("") || empty(_t("Bilinen başka iş yok; insanlarla konuştukça yenileri çıkar."))}</section>`
    : `<section class="sec"><p class="muted tiny" style="margin:0">${s.region && s.region !== "taspinar" ? _t("Önce bulunduğun yerin işleri.") : _t("Önemli iş, veren için değerli bir şey demektir.")}</p>${open.map(card).join("") || empty(_t("Şu an açık bir iş yok. Köyü dolaş, insanlarla tanış."))}</section>${dailyCards(cfg, s)}${ilanCards(s)}`;
  return _t`<section class="sec"><h2>Görevler</h2></section>${seg}${suzgec + body}`;
}

/** Pazar: Çanta'nın bir sekmesi. Pazarın olduğu yerde alış-satış, değilse en yakın pazara yönlendirme. */
/** Bir eşyanın ne sağladığı (pazar ve el işinde de görünür); giyilebilirse şu an takılıyla farkı. */
export function saglarHtml(cfg: Config, s: GameState, id: string): string {
  const it = itemInfo(cfg, id); const gm = gearOf(id); const kor = gm.armor ?? it.armor ?? 0; const sag: string[] = [];
  if (kor) sag.push(_t`koruma +${kor}`);
  if (gm.dodge) sag.push(_t`kaçınma ${gm.dodge > 0 ? "+" : ""}${gm.dodge}`);
  for (const [a, v] of Object.entries(gm.bonus ?? {})) sag.push(`${cfg.attr.get(a)?.name ?? a} ${v > 0 ? "+" : ""}${v}`);
  if (it.damage) sag.push(_t`vuruş ${it.damage}`);
  if (it.satiety) sag.push(_t`tokluk +${it.satiety}`);
  if (besinYazi(GAME_ITEMS[id]?.besin)) sag.push(_t`gece gelişimi ${besinYazi(GAME_ITEMS[id]?.besin)}`);
  if (it.capacity) sag.push(_t`${it.capacity} göz`);
  let fark = ""; const yer = gm.part && gm.part !== "taki" ? ({ bas: "head", govde: "armor", alt: "legs", el: "hands" } as const)[gm.part] : undefined;
  if (yer) { const o = s.equipped[yer]; const d = kor - (o ? gearOf(o).armor ?? itemInfo(cfg, o).armor ?? 0 : 0); fark = o ? _t` (şu an ${itemInfo(cfg, o).name}: ${d === 0 ? _t("aynı") : d > 0 ? "+" + d + " fazla" : -d + " eksik"})` : _t(" (o yerin boş)"); }
  return sag.length ? _t`<div class="tiny blue"><b>Sağladığı:</b> ${esc(sag.join(", "))}${esc(fark)}</div>` : "";
}
export function pazarSection(cfg: Config, s: GameState): string {
  const market = MARKETS[s.location];
  if (!market) {
    const ids = Object.keys(MARKETS); const near = ids.find(id => (PLACES.find(p => p.id === id)?.region ?? "taspinar") === (s.region ?? "taspinar")) ?? ids[0];
    const nm = MARKETS[near]?.name ?? "pazar"; const pl = place(near)?.name ?? "";
    return _t`<section class="sec"><h2>Pazar</h2><p style="margin:0">Burada pazar yok.</p><p class="muted" style="margin:0">Alıp satmak istersen <b>${esc(pl)}</b> (${esc(nm)}) tarafına git.</p>
      <div class="row"><button class="btn small blue" data-act="show-place" data-id="${near}">${esc(pl)} · haritada göster</button></div></section>`;
  }
  const shop = market.items.map(id => {
    const it = itemInfo(cfg, id);
    return `<div class="shop-item">${itemPic(id, 40)}<div><div class="nm">${esc(it.name)}</div><div class="muted tiny">${esc(it.desc)}</div>${saglarHtml(cfg, s, id)}</div>
      <button class="btn small price" data-act="buy" data-id="${id}" ${s.money < (it.price ?? 0) ? "disabled" : ""}><span class="coin">${VITAL_ICONS.coin}</span>${it.price}</button></div>`;
  }).join("");
  return _t`<section class="sec"><div class="entry-head"><h2>${esc(market.name)}</h2><span class="hand">${s.money} bakır</span></div><h3>Al</h3><div>${shop}</div>${sellList(cfg, s)}</section>`;
}

/** El işi sayfasının gövdesi: mühendislik atölyesi (kalıcı yapılar) ve eşya yapımı. */
function craftingSection(cfg: Config, s: GameState, craftsHtml: string): string {
  const eng = engLevel(s);
  const chips = (cost: Record<string, number>) => Object.entries(cost).filter(([, n]) => n > 0).map(([id, n]) => `<span class="chip ${freeCount(cfg, s, id) >= n ? "" : "miss"}">${n} ${esc(itemInfo(cfg, id).name)}</span>`).join("");
  const structs = STRUCTURES.map(d => {
    const y = yapiOf(s, d.id); const chk = canBuild(cfg, s, d.id); const need = upgradeNeed(s, d.id); const cu = canUpgrade(cfg, s, d.id);
    const lv = levelOf(s, d.id);
    return _t`<div class="entry struct"><div class="item-detail">${structPic(d.id, 56) || STRUCT_ICONS[d.icon]}<div style="flex:1;min-width:0">
      <div class="entry-head"><span class="entry-title">${esc(d.name)}</span><span class="entry-meta">${y.n} adet · seviye ${lv}/${d.maxLv}</span></div>
      <div class="muted tiny">${esc(d.desc)}</div><div class="tiny" style="margin:2px 0"><b>Şimdi:</b> ${esc(d.effect(lv))}</div>
      <div class="chips">${chips(d.cost)}<span class="chip">${d.minutes} dk</span>${Object.entries(d.skill).map(([a, v]) => `<span class="chip ${(s.attrs[a]?.level ?? 0) >= v ? "" : "miss"}">${esc(cfg.attr.get(a)?.name ?? a)} ${v}</span>`).join("")}</div>
      <div class="row" style="margin-top:6px"><button class="btn small" data-act="build" data-id="${d.id}" ${chk.ok ? "" : "disabled"}>Yap</button>
        <button class="btn small" data-act="upgrade" data-id="${d.id}" ${cu.ok ? "" : "disabled"}>${need ? _t`Geliştir → ${need.lv + 1}` : _t("Tam seviye")}</button>
        <button class="btn small red" data-act="dismantle" data-id="${d.id}" ${y.n > 0 ? "" : "disabled"}>Sök (%${Math.round(REFUND * 100)} geri)</button></div>
      ${!chk.ok ? _t`<div class="tiny red">Yapmak için: ${esc(chk.reason ?? "")}</div>` : ""}
      ${need ? _t`<div class="tiny muted">Geliştirme: ${chips(need.cost)} · mühendislik ${need.eng}${!cu.ok && y.n > 0 ? ` <span class="red">(${esc(cu.reason ?? "")})</span>` : ""}</div>` : ""}
    </div></div></div>`;
  }).join("");
  return _t`<section class="sec"><h2>Mühendislik</h2><p class="muted tiny" style="margin:0">Barikat ve tuzaklar tükenmez; savaştan sonra yine senindir. Dilersen sökersin, malzemesi geri gelir; geliştirdiğin seviye türde kalır.
    Gelecekte kuşatma silahları da burada yapılacak.</p><p class="hand blue" style="margin:0">Mühendislik düzeyi: <b>${eng.toFixed(1)}</b> <span class="muted tiny">(el becerisi, taktik, gözlem, güç)</span></p>${structs}</section>
  <section class="sec"><h2>Eşya yapımı</h2><p class="muted tiny" style="margin:0">Malzemen ve becerin yetiyorsa kendin yap.</p>${craftsHtml}</section>`;
}

/* ---------------- Evcil hayvan sayfası ---------------- */
function petPage(_cfg: Config, s: GameState): string {
  const p = s.pet; const at = s.location === s.estate?.homePlace; const slots = homeSlots(s);
  const bar = (label: string, v: number, color: string) => `<div class="pet-bar"><span>${label}</span><div class="gb"><div class="gf" style="width:${Math.max(0, Math.min(100, v))}%;background:${color}"></div></div><b>${Math.round(v)}</b></div>`;
  const stage = (pet: Pet) => {
    const f = fillPet(pet); const sleepy = 6 + s.minute / 60 >= 21 || f.energy < 20; const hungry = f.satiety < 20;
    return `<div class="pet-stage ${sleepy ? "sleepy" : hungry ? "still" : ""}"><div class="pet-walk"><div class="pet-bob">${petArt(pet.id, 120, sleepy || hungry ? "dur" : "yuru", ENEMIES[pet.id]?.tint ?? "")}</div></div>${sleepy ? `<i class="zz">z z z</i>` : ""}</div>`;
  };
  let main = _t`<section class="sec"><h2>Evcil hayvan</h2><p class="muted tiny" style="margin:0">Bir seferde tek hayvan yanında gezer${slots ? _t`; evin ${slots} hayvanlık yer veriyor.` : _t(". Bir evin olursa diğerleri orada yaşar.")}</p></section>`;
  if (p) {
    const f = fillPet(p); const t = petType(p.id);
    main += _t`<section class="sec">${stage(p)}
      <div class="entry-head"><span class="entry-title" style="font-size:26px">${esc(p.name)}</span><span class="entry-meta">${esc(t.species)} · ${esc(t.role)} · ${moodWord(p)}</span></div>
      <p class="hand blue" style="margin:0">${esc(doing(s, p))}</p>
      ${bar(_t("Tokluk"), f.satiety, "var(--green)")}${bar(_t("Keyif"), f.mood, "#B07A1E")}${bar(_t("Enerji"), f.energy, "var(--blue)")}${bar(_t("Bağ"), p.bond, "var(--red)")}
      <p class="tiny muted" style="margin:0">${esc(t.desc)} Etkisi: ${Math.round(petMul(s) * 100)}% (tok ve keyifliyse tam çalışır).</p>
      <div class="row"><button class="btn small primary" data-act="pet-feed">Besle</button><button class="btn small" data-act="pet-caress">Sev</button><button class="btn small" data-act="pet-play">Oyna (30 dk)</button><button class="btn small" data-act="pet-rename">Adı değiştir</button></div>
      <h3>Yetenekler</h3>${perksOf(p).map(x => `<div class="perk ${x.on ? "on" : ""}"><b>${x.on ? "✓" : _t("bağ ") + x.bond}</b><span>${esc(x.text)}</span></div>`).join("")}
      <div class="row">${slots ? _t`<button class="btn small" data-act="pet-home" ${at && homePets(s).length < slots ? "" : "disabled"}>Evde bırak</button>` : ""}<button class="btn small red" data-act="pet-release">Salıver</button></div>
      ${slots && !at ? _t`<p class="tiny muted" style="margin:0">Değiştirmek için evinde olmalısın.</p>` : ""}</section>`;
  } else main += _t`<section class="sec"><p class="hand blue" style="margin:0">Yanında evcil hayvan yok.</p></section>`;
  const home = homePets(s);
  if (home.length) main += _t`<section class="sec"><h2>Evde yaşayanlar</h2>${home.map((h, i) => { const f = fillPet(h); const t = petType(h.id);
    return _t`<div class="card"><div class="item-detail">${petArt(h.id, 56, "dur", ENEMIES[h.id]?.tint ?? "")}<div style="flex:1;min-width:0"><div class="entry-head"><span class="entry-title">${esc(h.name)}</span><span class="entry-meta">${esc(t.species)} · ${moodWord(h)}</span></div>
      <div class="tiny muted">tokluk ${Math.round(f.satiety)} · keyif ${Math.round(f.mood)} · bağ ${Math.floor(h.bond)}</div><div class="row" style="margin-top:6px"><button class="btn small" data-act="pet-swap" data-id="${i}" ${at ? "" : "disabled"}>Yanıma al</button></div></div></div></div>`; }).join("")}</section>`;
  const shops = Object.values(PET_TYPES).filter(x => x.shop);
  main += _t`<section class="sec"><h2>Yavru bulmak</h2><p class="muted tiny" style="margin:0">Yavruları ilgili yerlerde bulursun; bir sorun çıkmaması için önce yer ayırmalısın.</p>${shops.map(x => _t`<div class="entry"><div class="item-detail">${petArt(x.id, 44, "dur", ENEMIES[x.id]?.tint ?? "")}<div><div class="entry-head"><span class="entry-title">${esc(x.species)}</span><span class="entry-meta">${x.price} bakır</span></div><div class="tiny muted">${esc(x.role)} · ${esc(x.desc)}</div><div class="tiny">Nerede: ${esc(place(x.shop!)?.name ?? x.shop!)}</div></div></div></div>`).join("")}</section>`;
  return main;
}

/* ---------------- Büyüler (Defter sayfası): bildiğin dizilerin listesi ve deney ---------------- */
/** Bir işaretin küçük çizimi (annenin defterindeki gibi). */
export function runeSvg(id: string, size = 26, renk?: string): string {
  const r = RUNES[id]; if (!r) return "";
  const pts = r.pts.map(([x, y]) => `${(2 + x * 20).toFixed(1)},${(2 + y * 20).toFixed(1)}`).join(" ");
  return `<svg class="rune-glyph" width="${size}" height="${size}" viewBox="0 0 24 24" aria-label="${esc(r.name)}"><polyline points="${pts}" fill="none" stroke="${renk ?? (id.startsWith("f_") ? "var(--red)" : "var(--blue)")}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function seqHtml(els: string[], form: string): string {
  return `<span class="spell-seq">${[...els, "f_" + form].map(id => `${runeSvg(id)}<span class="tiny">${esc(RUNES[id]?.name ?? id)}</span>`).join(`<span class="sep">·</span>`)}</span>`;
}
/** Vücut çizimi: açık yerler seçilebilir, dolu yerlerde dövme kendi renginde görünür. */
function dovmeBody(s: GameState, ui: UiState): string {
  const acik = yerSayisi(s); const dol = dovmeler(s);
  const svg = _t`<img class="dv-body" src="${artUrl("vucut_deri") ?? ""}" alt="İnsan vücudu" draggable="false">`;
  const nokta = YERLER.map((y, i) => {
    const d = dol.find(x => x.yer === y.id); const kilit = i >= acik; const sec = ui.dovmeYer === y.id;
    const ic = d ? (d.kalip === "lonca" ? `<b style="color:${renkOf(d)}">L</b>` : [...(d.els ?? []), ...(d.form ? ["f_" + d.form] : [])].map(r => runeSvg(r, 16, r.startsWith("f_") ? renkOf(d) : ELEMENT_RENK[r])).join("")) : kilit ? "" : "+";
    return `<button class="dv-slot ${d ? "full" : ""} ${kilit ? "lock" : ""} ${sec ? "sel" : ""}" style="left:${y.x}%;top:${y.y}%" ${kilit ? "disabled" : ""} data-act="dovme-yer" data-id="${y.id}" aria-label="${esc(y.ad)}${d ? " dolu" : kilit ? " kilitli" : _t(" boş")}">${ic}</button>`;
  }).join("");
  return `<div class="dv-wrap">${svg}${nokta}</div>`;
}
/** Dövmeler: vücut, yer seçimi, Lonca ve kendi rün kalıpları, silme. Dövmeci Karaçam'da. */
function dovmePage(s: GameState, ui: UiState = {}): string {
  const yer = YERLER.find(y => y.id === ui.dovmeYer && YERLER.indexOf(y) < yerSayisi(s)); const d = yer ? dovmeler(s).find(x => x.yer === yer.id) : undefined;
  const orada = s.location === DOVMECI_YER;
  const adi = (x: NonNullable<typeof d>) => x.kalip === "lonca" ? _t("Lonca kalıbı") : _t`Kendi rünün: ${[...(x.els ?? []).map(e => RUNES[e]?.name ?? e), ...(x.form ? [RUNES["f_" + x.form]?.name ?? x.form] : [])].join(" + ") || _t("işaretsiz")}`;
  const etki = (x: NonNullable<typeof d>) => x.kalip === "lonca" ? _t("Hızlı güç; her gün dünyaya borç yazar.") : x.els?.length ? (x.form ? _t`Bu diziye uyan büyüde +%${Math.round(DOVME_BUYU * 100)} güç ve iki kat gelişim puanı (gün geçtikçe tavana yürür).` : _t`Bu elementin her büyüsünde +%${Math.round(DOVME_ELEMENT * 100)} güç (gün geçtikçe tavana yürür).`) : _t("Yavaş başlar, günle güçlenir; borçsuz.");
  let panel = `<p class="muted tiny" style="margin:6px 0 0">${yerSayisi(s) ? _t("Vücutta bir yere dokun.") : _t("Henüz dövme yeri açılmadı.")}</p>`;
  if (yer && d) panel = _t`<div class="entry"><div class="entry-head"><span class="entry-title">${esc(yer.ad)}: ${esc(adi(d))}</span><span class="tiny muted">+${dovmeGuc(s, d).toFixed(1)} güç</span></div><div class="tiny muted">${esc(etki(d))}</div>${d.kalip === "lonca" && loncaSonme(s) < 1 ? _t`<div class="tiny red">Kalıp sönüyor: gücünü Büyük Ocak\'tan çekiyordu, Ocak zayıfladıkça sönüyor. Yerine kendi rününü yazabilirsin.</div>` : ""}${orada ? _t`<button class="chip" data-act="dovme-sil" data-id="${d.id}">Sil (${SILME_FIYAT} bakır)</button>` : ""}</div>`;
  else if (yer) panel = _t`<div class="entry"><div class="entry-title">${esc(yer.ad)} boş</div>${orada ? _t`<div class="chips"><button class="chip" data-act="dovme-ciz">Kendi rünün: çiz (${FIYAT.kendi} bakır)</button><button class="chip" data-act="dovme-yap" data-id="lonca">Lonca kalıbı (${FIYAT.lonca} bakır)</button></div><p class="tiny muted" style="margin:4px 0 0">Kendi rünün: bildiğin bir elementi çiz (yalnız ateş: bütün ateş büyülerine +%${Math.round(DOVME_ELEMENT * 100)}), sonra biçim ekle (ateş + hilal: Ateş topu +%${Math.round(DOVME_BUYU * 100)}, iki kat gelişim).</p>` : _t`<p class="tiny muted" style="margin:4px 0 0">Dövmeci Karaçam'da.</p>`}</div>`;
  const ozet = dovmeler(s).filter(x => !yer || x.yer !== yer.id).map(x => `<div class="tiny muted">${esc(YERLER.find(y => y.id === x.yer)?.ad ?? _t("Eski dövme"))}: ${esc(adi(x))}</div>`).join("");
  return _t`<section class="sec"><h2>Dövmeler</h2><p class="muted tiny" style="margin:0">${dovmeler(s).length}/${yerSayisi(s)} yer dolu. Hikâye ilerledikçe yeni yer açılır.</p>${dovmeBody(s, ui)}${panel}${ozet}</section>`;
}
/** Çevre büyüsü: ısı bağlarının kuralı (engine/bag.ts). Kıvılcımdan sonra açılır; bağ sayısı hikâyeyle artar. */
function kaynakHtml(s: GameState): string {
  if (!cevreAcik(s)) return "";
  const n = bagSiniri(s); const iz = borcKademe(s.borc ?? 0);
  const izMetin = [_t("Dünyada izin yok."), _t("Dünyada hafif bir izin var."), _t("Dünyada ağır bir izin var; kurtlar daha çok geliyor."), _t("Dünya izinden yaralı; kurtlar ve baskınlar azgın.")][iz];
  return _t`<section class="sec"><h2>Çevreden çekmek</h2><p class="muted tiny" style="margin:0">Savaşta önce büyünü seç (avucuna al), sonra iki şeye sırayla dokun: ısı ilkinden ikincisine akar. Bağ düğmesi yok.
    Ateş ısıyı sana çeker (ağaçtan sana), buz senin ısını verir (senden ağaca); öteki büyüler de ateş gibi çeker ve gücü alınan canlı kurur. Bağlı büyü mana harcamaz ve iki kat vurur, ama bedeli zincirin ucu öder:
    canlıysa donar ya da tutuşur; dere, kaya, kar ısıyı yutar ama tükenir.</p>
    <p class="tiny" style="margin:4px 0 0">En çok <b>${n}</b> bağ tutabiliyorsun.${n < 2 ? _t(" Hikâye ilerledikçe bağı bir şeyden ötekine uzatmayı öğreneceksin.") : n < 3 ? _t(" Daha ileride bedeli başkasına yıkmanın yolunu da öğreneceksin.") : _t(" Bedeli bir düşmana da yıkabilirsin.")} ${esc(izMetin)}</p></section>`;
}
/** Büyünün seviye çubuğu ve yetenekleri: açılanlar koyu, kilitliler soluk. */
function gelisimHtml(s: GameState, id: string): string {
  const puan = buyuPuan(s, id), sv = svBuyu(id, puan), yet = yetenekler(id), SV_MAX = svMax(id);
  const sonraki = sv < SV_MAX ? ESIK[sv] : 0; const oran = sv >= SV_MAX ? 1 : (puan - ESIK[sv - 1]) / (ESIK[sv] - ESIK[sv - 1]);
  const satir = yet.map((y, i) => _t`<li class="${sv >= i + 2 ? "" : "muted"}"><b>Sv${i + 2}</b> ${esc(y.ad)}: ${esc(y.not)}</li>`).join("");
  return _t`<div class="gel"><div class="row" style="gap:8px;align-items:center"><b class="hand">Sv${sv}</b><div class="gel-bar"><i style="width:${Math.round(oran * 100)}%"></i></div><span class="tiny muted">${sv >= SV_MAX ? _t("en üst") : `${puan}/${sonraki}`}</span></div><details class="gel-det"><summary class="tiny">${_t("Seviyeler")}</summary><ul class="gel-list tiny">${satir}</ul></details></div>`;
}
/** Büyünün defterdeki grubu: tek maddeli olanlar maddesine, birden çok maddeli olanlar "birleşik"e, dizisi olmayanlar "kadim"e. */
function buyuGrubu(id: string): string { const q = spellSequence(id); return !q ? "kadim" : q.els.length === 1 ? q.els[0] : "birlesik"; }
function spellsPage(cfg: Config, s: GameState, ui: UiState): string {
  const opts = spellOptions(cfg, { ...s, mana: 999 } as GameState);
  const satir = (o: (typeof opts)[number]) => { const q = spellSequence(o.spell.id); const kadim = q ? [] : spellRunes(cfg, o.spell.sources.map(x => x.id));
    const dizi = q ? seqHtml(q.els, q.form) : kadim.length ? _t`<span class="spell-seq">${kadim.map(id => `${runeSvg(id)}<span class="tiny">${esc(RUNES[id]?.name ?? id)}</span>`).join(`<span class="sep">·</span>`)}</span><span class="tiny muted">Kadim büyü: biçimi yok, işareti tek başına çizilir.</span>` : _t`<span class="tiny muted">Kadim eşyayla gelir; işaretini eşya bilir.</span>`;
    const madde = q && q.els.length > 1 ? matterOf(q.els).matter?.name : undefined;
    return `<div class="entry spell-entry"><canvas class="buyu-resim" data-spell="${esc(o.spell.id)}" data-size="56" width="56" height="56" aria-hidden="true"></canvas><div class="spell-body"><div class="entry-head"><span class="entry-title" style="font-size:20px">${esc(o.spell.name)}</span><span class="entry-meta">${madde ? `${esc(madde)} · ` : ""}mana ${o.spell.manaCost ?? 0}${o.ok ? "" : ` · ${esc(o.reason ?? "")}`}</span></div>
    ${dizi}<div class="tiny muted">${esc(o.spell.effect ?? "")}</div>${o.ok ? gelisimHtml(s, o.spell.id) : ""}</div></div>`; };
  // gruplar: maddeler config sırasıyla, sonra birleşikler, en sonda kadimler
  const sira = [...cfg.data.elements.map(e => e.id), "birlesik", "kadim"];
  const gruplar = sira.map(g => ({ g, list: opts.filter(o => buyuGrubu(o.spell.id) === g) })).filter(x => x.list.length);
  const grupAdi = (g: string) => g === "kadim" ? _t("Kadim büyüler") : g === "birlesik" ? _t("Birleşik büyüler") : _t`${cfg.data.elements.find(e => e.id === g)?.name ?? g} büyüleri`;
  const grupKisa = (g: string) => g === "kadim" ? _t("Kadim") : g === "birlesik" ? _t("Birleşik") : cfg.data.elements.find(e => e.id === g)?.name ?? g;
  const grupNot = (g: string) => g === "kadim" ? _t("Kadim eşyalardan gelir; biçimi yoktur.") : g === "birlesik" ? _t("İki ya da üç maddenin işareti birlikte çizilir.") : "";
  const grupRenk = (g: string) => cfg.data.elements.find(e => e.id === g)?.color ?? (g === "kadim" ? "var(--red)" : "var(--blue)");
  const grupSimge = (g: string) => g === "kadim" ? `<span class="buyu-grup-ic">✦</span>` : g === "birlesik" ? `<span class="buyu-grup-ic">⧉</span>` : runeSvg(g, 22);
  const secili = gruplar.some(x => x.g === ui.buyuGrup) ? ui.buyuGrup : undefined;
  const filtre = gruplar.length > 1 ? `<div class="chips buyu-filtre"><button class="chip ${secili ? "" : "on"}" data-act="buyu-grup" data-id="">${_t("Hepsi")} ${opts.length}</button>${gruplar.map(x => `<button class="chip ${secili === x.g ? "on" : ""}" data-act="buyu-grup" data-id="${x.g}" style="--g:${grupRenk(x.g)}">${grupSimge(x.g)} ${esc(grupKisa(x.g))} <span class="tiny">${x.list.length}</span></button>`).join("")}</div>` : "";
  const rows = gruplar.filter(x => !secili || x.g === secili).map(x => `<div class="buyu-grup" style="--g:${grupRenk(x.g)}"><div class="buyu-grup-bas">${grupSimge(x.g)}<span class="hand">${esc(grupAdi(x.g))}</span><span class="tiny muted">${x.list.length}</span></div>${grupNot(x.g) ? `<p class="tiny muted" style="margin:0 0 2px">${esc(grupNot(x.g))}</p>` : ""}${x.list.map(satir).join("")}</div>`).join("");
  const total = cellCount(); const found = opts.filter(o => spellSequence(o.spell.id)).length;
  const e = ui.exp ?? { els: [] };
  const elChips = s.knownElements.map(id => `<button class="chip ${e.els.includes(id) ? "on" : ""}" data-act="exp-el" data-id="${id}">${runeSvg(id, 20)} ${esc(RUNES[id]?.name ?? id)}</button>`).join("");
  const formChips = FORMS.map(f => `<button class="chip ${e.form === f.id ? "on" : ""}" data-act="exp-form" data-id="${f.id}">${runeSvg("f_" + f.id, 20)} ${esc(f.name)}</button>`).join("");
  const buyuHtml = _t`<section class="sec"><h2>Büyüler</h2>
    <p class="muted tiny" style="margin:0">Savaşta "Büyü çiz" ile maddenin işaretlerini, en sonda biçimin işaretini çizersin. Savaşta dizi görünmez: aklında tut.
    Bildiğin ${found} büyü; annenin hesabına göre ${total} büyü var.</p>${filtre}${rows || _t`<p class="hand blue" style="margin:0">Henüz bir büyü bilmiyorsun.</p>`}</section>`;
  const deneyHtml = _t`<section class="sec"><h2>Deney</h2><p class="muted tiny" style="margin:0">Bir ya da birkaç işaret seç, sonra bir biçim. Her deneme ${EXPERIMENT.mana} mana ve ${EXPERIMENT.minutes} dakika ister.
      Doğru dizi hemen tutmaz: her deneme büyünün kavrayış bedelinden ~${deneyKazanc(s)} öder (analiz ve odak arttırır); bedel dolunca deftere yazılır.
      O büyünün rün işaretini okuduysan bedel üçte bire iner. Uymayan dizi söner ve nedenini söyler; birbirini iten işaretler elinde patlar.</p>
      ${yarimHtml(cfg, s)}
      ${cevirmenAcik(s) ? _t`<div class="row" style="gap:6px;margin-top:6px"><input id="exp-yaz" type="text" maxlength="60" placeholder="Yaz: ateş topu, çevreden su duvarı…" value="${esc(e.yaz ?? "")}" style="flex:1;min-width:0"><button class="chip" data-act="exp-cevir">Çevir</button></div>`: ""}
      ${e.cevri ? `<p class="tiny muted" style="margin:4px 0 0">${esc(e.cevri)}</p>` : ""}
      <h3>Madde</h3><div class="chips">${elChips}</div><h3>Biçim</h3><div class="chips">${formChips}</div>
      <div class="row" style="margin-top:6px"><button class="btn primary" data-act="exp-try" ${e.els.length && e.form ? "" : "disabled"}>Dene · mana ${Math.floor(s.mana)}</button></div>
      ${e.last ? `<p class="${e.last.kind === "yeni" || e.last.kind === "ilerledi" ? "hand blue" : e.last.kind === "patladi" ? "red" : ""}" style="margin:4px 0 0">${esc(e.last.text)}</p>` : ""}</section>`;
  // alt sekmeler: büyülerim, deney, çevre, işaretler, bilmeceler; içi boş olan görünmez
  const cevre = kaynakHtml(s), isaret = isaretHtml(s), bilmece = riddlesHtml(s);
  const yarim = Object.keys(s.deney ?? {}).filter(id => !(s.spellbook ?? []).includes(id)).length;
  const sekmeler: [string, string, string][] = [["buyu", _t("Büyülerim"), String(opts.length)], ["deney", _t("Deney"), yarim ? String(yarim) : ""],
    ...(cevre ? [["cevre", _t("Çevre"), ""] as [string, string, string]] : []),
    ...(isaret ? [["isaret", _t("İşaretler"), `${okunanSayi(s)}/${ISARETLER.length}`] as [string, string, string]] : []),
    ...(bilmece ? [["bilmece", _t("Bilmeceler"), `${MOTHER_PAGES.filter(p => pageFound(s, p.id) && pageSolved(s, p)).length}/${MOTHER_PAGES.length}`] as [string, string, string]] : [])];
  const sek = sekmeler.some(x => x[0] === ui.buyuSekme) ? ui.buyuSekme! : "buyu";
  const seg = `<div class="seg buyu-seg" role="tablist">${sekmeler.map(([id, ad, n]) => `<button role="tab" class="${sek === id ? "on" : ""}" data-act="buyu-sekme" data-id="${id}" aria-selected="${sek === id}">${esc(ad)}${n ? ` <span class="tiny">${n}</span>` : ""}</button>`).join("")}</div>`;
  return seg + (sek === "deney" ? deneyHtml : sek === "cevre" ? cevre : sek === "isaret" ? isaret : sek === "bilmece" ? bilmece : buyuHtml);
}

/** Yarım kalan deneyler: hangi dizide ne kadar kavrayış birikti. */
function yarimHtml(cfg: Config, s: GameState): string {
  const rows = Object.entries(s.deney ?? {}).filter(([id]) => !(s.spellbook ?? []).includes(id)).map(([id, n]) => { const q = spellSequence(id); const total = deneyBedeli(s, id);
    return `<div class="entry"><div class="entry-head"><span class="entry-title" style="font-size:18px">${esc(cfg.spell.get(id)?.name ?? _t("Adsız büyü"))}</span><span class="entry-meta">${n}/${total}${isaretOkundu(s, id) ? _t(" · işaret okundu") : ""}</span></div>
      <div class="gb"><div class="gf" style="width:${Math.round(n / total * 100)}%;background:var(--blue)"></div></div>${q ? seqHtml(q.els, q.form) : ""}</div>`; }).join("");
  return rows ? _t`<h3>Yarım kalan deneyler</h3>${rows}` : "";
}
/** Okuduğun rün işaretleri: kısa not ve gösterdiği dizi. */
function isaretHtml(s: GameState): string {
  const rows = ISARETLER.filter(i => okundu(s, i.id)).map(i => { const m = matterOf(i.els).matter; const id = m ? cellSpellId(m, i.bicim as never) : null; const q = id ? spellSequence(id) : null;
    return `<div class="page-sheet"><div class="ttl">${esc(i.ad)} <span class="muted tiny">${esc(place(i.yer)?.name ?? i.yer)}</span></div><p class="tiny" style="margin:0">${esc(i.metin)}</p>${q ? seqHtml(q.els, q.form) : ""}</div>`; }).join("");
  if (!rows) return "";
  return _t`<section class="sec"><h2>Okuduğum işaretler <span class="muted tiny">${okunanSayi(s)}/${ISARETLER.length}</span></h2>${rows}</section>`;
}
function riddlesHtml(s: GameState): string {
  const found = MOTHER_PAGES.filter(p => pageFound(s, p.id)); const waiting = pagesWaiting(s);
  if (!found.length && !waiting.length) return "";
  const rows = found.map(p => { const ok = pageSolved(s, p); return `<div class="page-sheet"><div class="ttl">${ok ? "✓ " : ""}${esc(p.giver)}</div>
    <p class="hand blue" style="margin:0">${esc(p.riddle)}</p>${ok ? _t`<p class="tiny green" style="margin:0">Çözdün.</p>` : ""}</div>`; }).join("");
  return _t`<section class="sec"><h2>Annenin bilmeceleri <span class="muted tiny">${found.filter(p => pageSolved(s, p)).length}/${MOTHER_PAGES.length}</span></h2>${rows}
    ${waiting.length ? _t`<p class="tiny muted" style="margin:0">Bekleyen sayfa: ${waiting.map(p => esc(p.giver)).join(", ")}. Haritada yerine git.</p>` : ""}</section>`;
}

/* ---------------- Mutfak (Çanta sayfası): öğünler, ocak, tarifler ---------------- */
import { OGUNLER, ogunVakti, tokMu, atlananOgun, mutlak, TOKLUK, mutfakOf, ocakBurada, kampKurabilir, pisirebilir, tarifAcik, kaliteAdi, elAliskanligi } from "../engine/yemek";
import { TARIFLER, KAMP, KAP_ADI, type AdimTur } from "../content/yemek";
const saatYaz = (m: number) => m >= 60 ? _t`${Math.floor(m / 60)} sa ${Math.round(m % 60)} dk` : _t`${Math.round(m)} dk`;
export const ADIM_ADI: Record<AdimTur, string> = { dogra: _t("doğra"), yogur: _t("yoğur"), ac: _t("aç"), ekle: _t("ekle"), kavur: _t("kavur"), karistir: _t("karıştır"), kaynat: _t("kaynat"), cevir: _t("çevir") };
/** Üst şeritteki kısa mide notu: tok musun, öğün vakti mi, öğün atlandı mı. */
export function mideNotu(s: GameState): { text: string; level: "" | "warn" } | null {
  if (!acik(s, "mutfak")) return null;
  const m = mutfakOf(s); const yenen = m.ogunler?.day === s.day ? m.ogunler.yenen : []; const v = ogunVakti(s);
  if (tokMu(s)) return { text: _t`Tok · ${TOKLUK[s.mide!.tur].ad} · ${saatYaz(s.mide!.bitis - mutlak(s))} daha`, level: "" };
  if (v && !yenen.includes(v.id)) return { text: _t`${v.ad} vakti`, level: "warn" };
  const at = atlananOgun(s); if (at) return { text: _t`${at.ad} atlandı: çabuk acıkıp yorulursun`, level: "warn" };
  return null;
}
export function mutfakSection(cfg: Config, s: GameState): string {
  const m = mutfakOf(s); const o = ocakBurada(s); const yenen = m.ogunler?.day === s.day ? m.ogunler.yenen : []; const v = ogunVakti(s);
  const hm = (d: number) => `${String(Math.floor(d / 60) % 24).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;
  const ogun = `<div class="chips">${OGUNLER.map(x => `<span class="chip ${yenen.includes(x.id) ? "" : v?.id === x.id ? "miss" : ""}">${yenen.includes(x.id) ? "✓ " : ""}${esc(x.ad)} ${hm(x.bas)}–${hm(x.son)}</span>`).join("")}</div>`;
  const tok = tokMu(s) ? _t`<p class="hand blue" style="margin:4px 0 0">Toksun: ${esc(TOKLUK[s.mide!.tur].ad)}, ${saatYaz(s.mide!.bitis - mutlak(s))} daha tutar.</p>` : "";
  const k = kampKurabilir(s);
  const ocak = o ? _t`<p style="margin:6px 0 0">Ocak: <b>${esc(o.ad)}</b>${o.ucret ? _t` · ${o.ucret} bakır` : ""}${o.tur === "kamp" ? _t` · kamp ateşinde tarifin kabı gerekir` : ""}</p>`
    : _t`<p style="margin:6px 0 0">Burada ocak yok. ${KAMP.odun} odun ve çakmaktaşıyla kamp ateşi yakabilirsin; ${KAMP.yanar / 60} saat yanar.</p>${k.ok ? _t`<div class="row" style="margin-top:4px"><button class="btn small" data-act="kamp">Kamp ateşi yak (${KAMP.dakika} dk)</button></div>` : `<div class="lock">${esc(k.reason ?? "")}</div>`}`;
  const bilinen = TARIFLER.filter(t => m.tarifler.includes(t.id));
  const tarifHtml = bilinen.map(t => {
    const y = GAME_ITEMS[t.yemek]; const c = pisirebilir(s, t.id); const tur = TOKLUK[y?.tur ?? "atistirma"];
    const malz = Object.entries(t.malzeme).map(([id, n]) => `<span class="chip ${(s.inventory[id] ?? 0) >= n ? "" : "miss"}">${n} ${esc(itemInfo(cfg, id).name)}</span>`).join("");
    const kap = `<span class="chip ${o?.tur !== "kamp" || s.inventory[t.kap] ? "" : "miss"}">${esc(KAP_ADI[t.kap])}</span>`;
    const son = m.kalite[t.yemek] !== undefined && m.yapilan[t.id] ? _t` · son: ${kaliteAdi(m.kalite[t.yemek])}` : "";
    return `<div class="entry"><div class="item-detail">${itemPic(t.yemek, 48)}<div><div class="entry-head"><span class="entry-title">${esc(t.ad)}</span><span class="entry-meta">${_t`${t.dakika} dk · ${t.porsiyon} kişilik`}</span></div>
      <p class="tiny muted" style="margin:0">${_t`${esc(tur.ad.charAt(0).toLocaleUpperCase() + tur.ad.slice(1))}: ${saatYaz(tur.tutma)} tok tutar`}${y?.dayanim && y.dayanim > 2 ? _t` · ${y.dayanim} gün dayanır` : ""}${son}${elAliskanligi(s, t.id) > 0 ? _t` · elin alıştı` : ""}</p>
      <p class="hand blue" style="margin:2px 0">${esc(t.not)}</p>
      <p class="tiny" style="margin:0">${t.adimlar.map(a => esc(ADIM_ADI[a.tur])).join(" → ")}</p>
      <div class="chips">${malz}${kap}</div>
      ${c.ok ? _t`<div class="row" style="margin-top:6px"><button class="btn small primary" data-act="pisir" data-id="${esc(t.id)}">Pişir</button></div>` : `<div class="lock">${esc(c.reason ?? "")}</div>`}</div></div></div>`;
  }).join("");
  const ogrenilecek = TARIFLER.filter(t => !m.tarifler.includes(t.id) && tarifAcik(s, t));
  const kapali = TARIFLER.filter(t => !m.tarifler.includes(t.id) && !tarifAcik(s, t)).length;
  return _t`<section class="sec"><div class="entry-head"><h1>Mutfak</h1><span class="hand">${bilinen.length}/${TARIFLER.length} tarif</span></div>
    ${ogun}${tok}${ocak}
    <p class="tiny muted" style="margin:6px 0 0">Öğün vaktinde pişmiş yemek uzun tok tutar ve enerjin yavaş biter. Ayaküstü atıştırırsan çabuk acıkır, çabuk yorulursun.</p></section>
    <section class="sec">${tarifHtml || _t`<p class="muted" style="margin:0">Henüz bir tarif bilmiyorsun.</p>`}
    ${ogrenilecek.length ? _t`<h3>Öğrenebileceklerin</h3>${ogrenilecek.map(t => _t`<p class="tiny" style="margin:2px 0"><b>${esc(t.ad)}</b>: ${esc(NPCS.find(n => n.id === t.ogretir)?.name ?? t.ogretir)} gösterir (${esc(place(t.yer)?.name ?? "")})</p>`).join("")}` : ""}
    ${kapali ? _t`<p class="tiny muted" style="margin:4px 0 0">${kapali} tarif daha var; yolun düştükçe öğrenirsin.</p>` : ""}</section>`;
}
