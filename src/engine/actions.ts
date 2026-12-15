// Bir yerde ne yapılabilir: haritadaki yer kartı bunu gösterir, oradan doğrudan yapılır.
import { panoIlanlari, oyunlarBurada, oyunYeri } from "./ilan";
import { masaRakipleri, mangalaOturur, mangalaKayit } from "./mangala";
import { _t } from "../i18n";
import { USTA_YER, USTA_KADEME, ustaSiradaki, ustaYapilir, ustaSeviye } from "./usta";
import { barikatAcik, BARIKAT_KILIT } from "./encounter";
import { isaretlerAt, okunabilir } from "./okuma";
import type { Config } from "./config";
import type { GameState } from "./state";
import { barikatYapildi, questList, npc, questKind, KIND_ORDER, gorevSeti, adimSeti, secimli } from "./quests";
import type { GorevSetId } from "../content/gorev-setleri";
import { minutesLeft } from "./state";
import { canSearch, dailyRequests } from "./explore";
import { activityPlace, place } from "./travel";
import { nextMilestone, openSideStories } from "./story";
import { NPC_PLACE } from "../content/map";
import { FINDS, SEARCH_MINUTES } from "../content/explore";
import { MARKETS, QUESTS } from "../content/world";
import { partnerAt, partnerLock, stake } from "./finance";
import { lodgingAt, iyiMolaYeri } from "./rest";
import { enerjiTavani, molaKazanci, molaYeter, uykuVakti, MOLA } from "./enerji";
import { sitesAt, TIER_NAMES } from "./scavenge";
import { olcerOpen, nextLevel, solvedLevels, OLCER_PLACE, OLCER_LEVELS, canStartOlcer } from "./olcer";
import { PET_TYPES, canAdopt } from "./pet";
import { pagesAt } from "./synthesis";
import { nobetSite, nobetSave } from "./nobet";
import { tradeOpen, postAt, tradeOf, cartsFree, papersAt, hasPaper, feastHere } from "./trade";
import { REGION_NAMES, paper } from "../content/trade";
import { kampAt, kampDolu, kampKalan, baskinYapilir } from "./haydut";
import { atAlabilir } from "./at";
import { AT, BASKIN_DAKIKA, BASKIN_ENERJI } from "../content/kervan";
import { HUNTS, HUNT_MINUTES, HUNT_ENERGY, HUNT_MIN_ENERGY } from "../content/hunt";
import { acik } from "./unlocks";
import { ogrenilebilir, ocakBurada, mutfakOf, kampKurabilir } from "./yemek";
import { KAMP } from "../content/yemek";
import { diyarOpen } from "./estate";
import { homeBed, candidatesAt, canHire, canBuyHouse, HOUSES, HOME_PLACES, ROLE_NAMES } from "./estate";

export interface PlaceAction {
  act: "accept" | "istek-al" | "fight" | "walk" | "search" | "deliver" | "session-pick" | "study" | "market" | "show-place" | "partner" | "sleep" | "scav" | "pet-adopt" | "hire" | "house" | "olcer" | "caravan" | "paper" | "feast" | "mpage" | "oku" | "nobet" | "av" | "baskin" | "at-al" | "usta" | "tarif" | "mutfak" | "kamp" | "mola" | "mangala" | "ilan-al" | "yanoyun";
  id: string; label: string; sub?: string; disabled?: string; primary?: boolean;
  set?: GorevSetId;                                // iş satırıysa hangi sete ait (simgesi görünür)
}
/** Burada güvenli bir yatak var mı (evin ya da açık bir konak): uyku işi o zaman yerin Konak köşesine gider (engine/yer-duzeni.ts). */
export function konaklanir(s: GameState, placeId: string): boolean {
  const l = lodgingAt(placeId); return (placeId === s.location && !!homeBed(s)) || (!!l && !l.unlock(s));
}
/** Bulunduğun yerde yapılabilecekler, önem sırasıyla. */
export function placeActions(cfg: Config, s: GameState, placeId: string): PlaceAction[] {
  const out: PlaceAction[] = [];
  const qs = questList(s);
  for (const q of qs) if (q.status === "aktif" && q.def.at === placeId)
    out.push({ disabled: q.def.id === "t_barikat" && !barikatYapildi(s) ? _t("Önce El işi'nden kazık barikatı yap") : undefined, act: q.def.battle || q.def.siege ? "fight" : "walk", set: gorevSeti(q.def), id: q.def.id, label: q.def.siege ? _t`Savun: ${q.def.title}` : q.def.battle ? _t`Savaş: ${q.def.title}` : `${q.def.doneText ?? _t("Yap")}: ${q.def.title}`, sub: q.def.siege ? _t("Dalga dalga saldırı; önce barikat kurarsın.") : q.def.battle ? _t("Göğüs göğüse, barikat ya da gizlenerek.") : `${q.def.minutes} dk`, primary: true });
  for (const q of qs) if (q.status === "yeni" && NPC_PLACE[q.def.giverNpc] === placeId)
    out.push({ act: "accept", set: gorevSeti(q.def), id: q.def.id, label: secimli(q.def) ? _t`İş teklifi: ${q.def.title}` : _t`İşi üstlen: ${q.def.title}`, sub: `${npc(q.def.giverNpc).name} · ${place(q.def.at)?.name ?? ""}` });
  if (acik(s, "istek")) for (const r of dailyRequests(s)) if (r.place === placeId && !r.done)
    out.push(!r.alindi && !r.have ? { act: "istek-al", set: "gunluk", id: r.def.id, label: _t`${r.npcName}'in isteği: üstlen`, sub: r.def.text, disabled: placeId === s.location ? undefined : _t("Oraya git") } : { act: "deliver", set: "gunluk", id: r.def.id, label: _t`${r.npcName}'in isteği`, sub: r.def.text, disabled: r.have ? undefined : _t("Çantanda yeterince yok") });
  if (FINDS[placeId] && acik(s, "kesif")) { const c = placeId === s.location ? canSearch(s) : { ok: true }; out.push({ act: "search", id: "", label: _t`Etrafı ara (${SEARCH_MINUTES} dk)`, disabled: c.ok ? undefined : c.reason }); }
  // mutfak: tarif öğren, ocak varsa pişir, yoksa kamp kur (engine/yemek.ts)
  if (acik(s, "mutfak")) { const bilir = mutfakOf(s).tarifler.length > 0;
    for (const t of ogrenilebilir(s, placeId)) out.push({ act: "tarif", id: t.id, label: _t`Tarif öğren: ${t.ad}`, sub: _t`${npc(t.ogretir).name} gösterir · 20 dk`, disabled: placeId === s.location ? undefined : _t("Oraya git"), primary: true });
    if (placeId === s.location) { const o = ocakBurada(s);
      if (o) { if (bilir) out.push({ act: "mutfak", id: "", label: _t`Yemek pişir: ${o.ad}`, sub: o.ucret ? _t`Ocak ${o.ucret} bakır` : _t("Tarifini seç, malzemeni koy") }); }
      else if (bilir) { const k = kampKurabilir(s); out.push({ act: "kamp", id: "", label: _t`Kamp ateşi yak (${KAMP.dakika} dk)`, sub: _t`${KAMP.odun} odun ve çakmaktaşı · ${KAMP.yanar / 60} saat yanar`, disabled: k.ok ? undefined : k.reason }); } }
  }
  if (MARKETS[placeId]) out.push({ act: "market", id: placeId, label: MARKETS[placeId].name, sub: "Al, sat" });
  // kervan ticareti: ticaret yerinde yük alıp kervan yollarsın
  const post = postAt(placeId);
  if (post && tradeOpen(s)) { const t = tradeOf(s); out.push({ act: "caravan", id: placeId, label: _t`Kervan kur: ${REGION_NAMES[post]}`, sub: t.carts ? _t`${cartsFree(s)}/${t.carts} araba boşta · ${t.caravans.length} kervan yolda` : _t("Önce bir araba al"), disabled: placeId === s.location ? undefined : _t("Oraya git") }); }
  // haydut yatağı: basıp boşaltırsan yanındaki kervan yolları bir hafta sakin
  const kp = kampAt(placeId);
  if (kp) { const c = placeId === s.location ? baskinYapilir(s, kp.id) : { ok: false, reason: _t("Oraya git") };
    out.push({ act: "baskin", id: kp.id, label: _t`Baskın yap: ${kp.ad}`, sub: kampDolu(s, kp.id) ? _t`Dolu · ${kp.foes.length} haydut · ${BASKIN_DAKIKA} dk, enerji -${BASKIN_ENERJI}` : _t`Boş · ${kampKalan(s, kp.id)} gün sonra dolar`, disabled: c.ok ? undefined : c.reason, primary: c.ok }); }
  // at: pahalı, her gece yem ister
  if (placeId === AT.yer && tradeOpen(s) && !s.at) { const c = placeId === s.location ? atAlabilir(s) : { ok: false, reason: _t("Oraya git") };
    out.push({ act: "at-al", id: "", label: _t`At al (${AT.fiyat} bakır)`, sub: _t`Günlük ${AT.bakim} bakır yem · yol ${AT.hiz} kat kısa · basılan kervana yetişirsin`, disabled: c.ok ? undefined : c.reason }); }
  for (const p of pagesAt(s, placeId)) out.push({ act: "mpage", id: p.id, label: _t("Annenin bir sayfası"), sub: _t`${p.giver} · bir bilmece`, disabled: placeId === s.location ? undefined : _t("Oraya git"), primary: true });
  if (acik(s, "okuma")) for (const i of isaretlerAt(s, placeId)) { const c = okunabilir({ ...s, location: placeId } as GameState, i.id); out.push({ act: "oku", id: i.id, label: _t`İşareti oku: ${i.ad}`, sub: c.ok ? _t("Bir rün işareti") : (placeId === s.location ? _t("Maddelerini henüz tanımıyorsun") : _t("Oraya git")), disabled: c.ok && placeId === s.location ? undefined : (placeId === s.location ? c.reason : _t("Oraya git")), primary: i.sahne !== undefined }); }
  for (const p of papersAt(s, placeId)) out.push({ act: "paper", id: p.id, label: _t`Satın al: ${p.name}`, sub: _t`${p.seller} · ${p.cost} bakır`, disabled: placeId === s.location ? (s.money >= p.cost ? undefined : _t`${p.cost} bakır gerekir; cebinde ${s.money} var`) : _t("Oraya git"), primary: true });
  if (placeId === s.location) { const f = feastHere(s); if (f) out.push({ act: "feast", id: "", label: _t`Zengin sofra (${f.cost} bakır)`, sub: _t("Bu gece uykuda kasların %25 daha çok gelişir"), disabled: s.feast === s.day ? _t("Bu akşam zaten doydun") : s.money < f.cost ? _t`${f.cost} bakır gerekir` : undefined }); }
  // usta işi: Kemal silahını parayla yeniden döver (geç oyunda para güce dönüşür)
  if (placeId === USTA_YER && (s.story?.reached ?? []).includes(USTA_KADEME[0].tas)) { const k = ustaSiradaki(s);
    if (k) { const c = placeId === s.location ? ustaYapilir(s) : { ok: false as const, reason: _t("Oraya git") };
      out.push({ act: "usta", id: "", label: _t`Usta işi: silahını dövdür (${k.fiyat} bakır)`, sub: _t`Silah hasarı kalıcı +%${Math.round(k.pay * 100)} · ${ustaSeviye(s)}/${USTA_KADEME.length} kademe`, disabled: c.ok ? undefined : c.reason }); } }
  for (const p of partnerAt(placeId)) { const lock = partnerLock(s, p); const st = stake(s, p.id);
    if (!lock || st) out.push({ act: "partner", id: p.id, label: _t`Ortaklık: ${p.name}`, sub: st ? _t`Payın: ${st} bakır` : _t`En az ${p.min} bakır` }); }
  for (const pt of Object.values(PET_TYPES)) if (pt.shop === placeId) { const c = canAdopt(s, pt.id, placeId); out.push({ act: "pet-adopt", id: pt.id, label: _t`Yavru al: ${pt.species}`, sub: _t`${pt.price} bakır · ${pt.role}`, disabled: c.ok ? undefined : c.reason }); }
  if (diyarOpen(s)) for (const h of candidatesAt(s, placeId)) { const c = canHire(s, h.id); out.push({ act: "hire", id: h.id, label: _t`Adam tut: ${h.name}`, sub: _t`${ROLE_NAMES[h.role]} · ${h.hire} bakır, günlük ${h.wage} · ${h.bio}`, disabled: c.ok ? undefined : c.reason }); }
  if (HOME_PLACES.includes(placeId) && !(s.estate?.house) && diyarOpen(s)) { const c = canBuyHouse(cfg, s, placeId); out.push({ act: "house", id: placeId, label: _t`Ev kur: ${HOUSES[0].name}`, sub: _t`${HOUSES[0].cost.money} bakır + ${Object.entries(HOUSES[0].cost.items).map(([k, n]) => `${n} ${k}`).join(", ")} · ${HOUSES[0].desc}`, disabled: placeId === s.location ? (c.ok ? undefined : c.reason) : _t("Oraya git") }); }
  if (placeId === OLCER_PLACE && olcerOpen(s)) { const l = nextLevel(s); const n = solvedLevels(s).length; const c = canStartOlcer(s);
    out.push({ act: "olcer", id: l.id, label: _t`Ölçer işi: ${l.title}`, sub: n >= OLCER_LEVELS.length ? _t("Hepsini çözdün · alıştırma") : _t`Isıyı ölç ve taşı · ${n}/${OLCER_LEVELS.length}`, disabled: c.ok ? undefined : c.reason }); }
  // ilan panosu: günün ilanları (üstlen; işi oyunun yerinde yap) ve bu yerde oynanan yan oyunlar
  for (const v of panoIlanlari(s, placeId)) if (!v.bitti) out.push({ act: "ilan-al", id: v.def.id, label: v.alindi ? _t`İlan: ${v.def.ad} (üstlendin)` : _t`İlan: ${v.def.ad}`, sub: _t`${v.def.metin} · ${v.def.odul} bakır · ${place(oyunYeri(v.def.oyun).yer)?.name ?? ""}`, disabled: v.alindi ? _t("Üstlendin") : placeId === s.location ? undefined : _t("Oraya git") });
  for (const o of oyunlarBurada(s, placeId)) out.push({ act: "yanoyun", id: o.oyun, label: o.ad, sub: o.sub, disabled: placeId === s.location ? undefined : _t("Oraya git") });
  // mangala masası: yerin rakipleriyle bakırına bir el
  for (const rk of masaRakipleri(placeId)) { const c = mangalaOturur(s, rk); const k = mangalaKayit(s);
    out.push({ act: "mangala", id: rk.id, label: _t`Mangala oyna: ${npc(rk.id).name}`, sub: _t`Oyunu ${rk.tarzAd} · en çok ${rk.bahis} bakır · ${k.galip[rk.id] ?? 0}/${k.oyun[rk.id] ?? 0} yendin`, disabled: c.ok ? undefined : c.reason }); }
  // sonsuz nöbet: ne kadar dayanacaksın (güçlenmeler yalnız o nöbette)
  const ns = nobetSite(placeId);
  if (ns && !ns.unlock(s) && acik(s, "nobet")) out.push({ act: "nobet", id: placeId, label: _t`Nöbet tut: ${ns.name}`, sub: _t`Sonsuz dalga · rekor ${nobetSave(s).best[placeId] ?? 0}. dalga`, disabled: placeId === s.location ? undefined : _t("Oraya git") });
  // av: hikâyeden bağımsız, vahşi yerde kurtlarla dövüş (altıgen savaş, barikat ya da gizlenme)
  if (HUNTS[placeId] && acik(s, "av")) { const h = HUNTS[placeId]; const here = placeId === s.location;
    out.push({ act: "av", id: placeId, label: _t`Ava çık: ${h.title}`, sub: _t`${h.text} · ${HUNT_MINUTES} dk, enerji -${HUNT_ENERGY}`,
      disabled: !here ? _t("Oraya git") : s.journey ? _t("Yoldayken olmaz") : s.energy < HUNT_MIN_ENERGY ? _t("Dinç değilsin") : undefined }); }
  const ruins = acik(s, "harabe") ? sitesAt(placeId).filter(x => !x.unlock(s)) : [];
  if (ruins.length) out.push({ act: "scav", id: placeId, label: ruins.length > 1 ? _t`Harabeler (${ruins.length})` : _t`Harabeyi ara: ${ruins[0].name}`,
    sub: ruins.map(x => `${x.name} · ${TIER_NAMES[x.tier]}`).join(" / "), disabled: placeId === s.location ? undefined : _t("Oraya git") });
  // mola: işin yorgunluğu kısa dinlenmeyle geçer, ama günün tavanını aşamaz (engine/enerji.ts)
  if (placeId === s.location && !s.journey && !s.session && minutesLeft(s) >= MOLA.dk) { const tv = enerjiTavani(s), k = Math.round(molaKazanci(s, MOLA.dk, iyiMolaYeri(s)));
    if (tv - s.energy >= 8) out.push({ act: "mola", id: "", label: _t`Mola ver (${MOLA.dk} dk)`, sub: _t`Enerji +${k} · şu saatte en çok ${tv}`, primary: s.energy < 30 }); }
  if (placeId === s.location) {
    const l = lodgingAt(placeId); const hb = homeBed(s); const ok = konaklanir(s, placeId);
    out.push({ act: "sleep", id: "", label: ok ? _t`Konakla: ${hb?.name ?? l!.name}` : _t("Dinlen ya da kamp kur"), sub: ok ? _t("Güvenli uyku, dinlenme") : _t("Açıkta uyumak tehlikeli") });
  }
  for (const a of cfg.data.activities) {
    if (a.kind === "kullanim") continue;
    const where = activityPlace(a.id);
    if (where?.includes(placeId)) out.push({ act: "session-pick", id: a.id, label: _t`Çalış: ${a.name}`, sub: a.kind === "ders" ? _t("Ders") : _t("Yalnız burada yapılır") });
  }
  // her yerde yapılabilenler (koşu, idman, büyü...) için Çalış sayfası
  if (placeId === s.location && !s.journey) out.push({ act: "study", id: "", label: _t("Başka çalışmalar"), sub: _t("Koşu, idman, büyü ve buradaki dersler") });
  return out;
}
/** Burada yapacak bir şey yoksa: sıradaki iş nerede. */
export function nextHint(s: GameState): PlaceAction | null {
  const q = questList(s).find(v => v.status === "aktif" && v.def.at !== s.location);
  if (q) return { act: "show-place", id: q.def.at, label: _t`Sıradaki iş: ${q.def.title}`, sub: _t`${place(q.def.at)?.name ?? ""} tarafında` };
  const n = questList(s).find(v => v.status === "yeni" && !secimli(v.def) && NPC_PLACE[v.def.giverNpc] !== s.location);
  if (n) return { act: "show-place", id: NPC_PLACE[n.def.giverNpc], label: _t`Yeni iş: ${n.def.title}`, sub: `${npc(n.def.giverNpc).name}: ${place(NPC_PLACE[n.def.giverNpc])?.name ?? ""}` };
  const m = nextMilestone(s);
  return m?.hint ? { act: "show-place", id: "", label: m.title, sub: m.hint } : null;
}

/** Defter'in üstündeki "Sıradaki adım": tek cümle ve tek düğme. */
export interface NextStep { title: string; text: string; act?: PlaceAction["act"]; id?: string; button?: string; kind?: "ana" | "hikaye" | "yan" | "uyku"; set?: GorevSetId;
  /** Aynı anda süren ikinci iplik (ör. ana hedefin yanında yan hikâye): kafa karışmasın diye adıyla gösterilir. */
  also?: { title: string; kind: "ana" | "hikaye" | "yan"; set?: GorevSetId } }
export function nextStep(s: GameState): NextStep | null {
  const r = stepCore(s);
  // ana iş gösterilirken süren bir yan hikâye varsa kartın altında adıyla anılır
  if (r && r.kind === "ana" && !r.also) {
    const side = questList(s).find(v => (v.status === "aktif" || (v.status === "yeni" && !secimli(v.def))) && questKind(v.def) === "hikaye" && v.def.title !== r.title);
    if (side) r.also = { title: side.def.title, kind: "hikaye", set: gorevSeti(side.def) };
    else { const ss = openSideStories(s)[0]; if (ss) r.also = { title: ss.title, kind: "hikaye", set: adimSeti(ss) }; }
  }
  return r;
}
function stepCore(s: GameState): NextStep | null {
  // gündüz bitkinlik: mola toparlar (tavan yüksekken uyumaya gerek yok)
  if (!s.journey && !s.session && s.energy < 15 && minutesLeft(s) >= MOLA.dk && molaYeter(s))
    return { title: _t("Bitkinsin"), text: _t("Bir mola ver: yorgunluk geçer, ama akşama doğru tavan düşer."), act: "mola", id: "", button: _t("Mola ver"), kind: "uyku" };
  if (!s.journey && (minutesLeft(s) <= 0 || s.energy < 15 || uykuVakti(s) === 2))
    return { title: minutesLeft(s) <= 0 ? _t("Gün bitti") : s.energy < 15 ? _t("Bitkinsin") : _t("Uyku vakti"), text: _t("Uyu ya da dinlen; kasların uykuda gelişir."), act: "sleep", id: "", button: _t("Uyu"), kind: "uyku" };
  // teslim bekleyen iş: önce işi verene dön, ödülünü al
  const tz = (s.teslim ?? []).map(t => QUESTS.find(q => q.id === t.id)).find(d => d && NPC_PLACE[d.giverNpc] && NPC_PLACE[d.giverNpc] !== s.location);
  if (tz && !s.journey) { const g = npc(tz.giverNpc), yer = NPC_PLACE[tz.giverNpc];
    return { title: tz.title, text: _t`İş bitti. ${g.name} ödülünü verecek: ${place(yer)?.name ?? ""} tarafına dön.`, act: "show-place", id: yer, button: _t("Haritada göster"), kind: questKind(tz), set: gorevSeti(tz) }; }
  const local = (at: string) => (place(at)?.region ?? "taspinar") === (s.region ?? "taspinar") ? 0 : 1;
  const open = questList(s).filter(q => q.status === "aktif" || (q.status === "yeni" && !secimli(q.def)))   // seçimli iş teklifi Sıradaki adım'a girmez
    .sort((a, b) => (a.status === "aktif" ? 0 : 1) - (b.status === "aktif" ? 0 : 1) || KIND_ORDER[questKind(a.def)] - KIND_ORDER[questKind(b.def)] || (a.def.repeatable ? 1 : 0) - (b.def.repeatable ? 1 : 0) || local(a.def.at) - local(b.def.at));   // tekrarlanan iş hikâyeyi bekletmez
  // ana hikâyenin sıradaki sayfası bir göreve bağlı değilse (ör. Ateş çalış) ve önde ana görev yoksa, önce o gösterilir
  const m0 = nextMilestone(s);
  const side = open.find(v => questKind(v.def) !== "ana");
  if (m0?.go && !s.journey && !open.some(v => questKind(v.def) === "ana"))
    return { title: m0.title, text: m0.hint, act: m0.go.act, id: m0.go.id, button: m0.go.button, kind: "ana", set: adimSeti(m0),
      also: side ? { title: side.def.title, kind: questKind(side.def), set: gorevSeti(side.def) } : undefined };
  // yalnız tekrarlanan işler kaldıysa ve hikâyenin sıradaki sayfası bekliyorsa (Karaçam'a git), önce hikâye gösterilir
  const q = open.find(v => !v.def.repeatable || v.status === "aktif") ?? (m0 ? undefined : open[0]);
  if (q) {
    const kind = questKind(q.def), set = gorevSeti(q.def); const giverAt = NPC_PLACE[q.def.giverNpc]; const g = npc(q.def.giverNpc);
    if (s.journey) return { title: q.def.title, text: _t`Yoldasın: ${place(s.journey.to)?.name ?? ""} tarafına gidiyorsun.`, kind, set };
    if (q.status === "yeni") return giverAt === s.location
      ? { title: q.def.title, text: _t`${g.name} burada. İşi üstlen.`, act: "accept", id: q.def.id, button: _t("Üstlen"), kind, set }
      : { title: q.def.title, text: _t`${g.name} ile konuş: ${place(giverAt)?.name ?? ""}.`, act: "show-place", id: giverAt, button: _t("Haritada göster"), kind, set };
    // parayla alınan belge gerekiyorsa önce o
    if (q.def.needPaper && !hasPaper(s, q.def.needPaper)) { const pp = paper(q.def.needPaper)!;
      return s.money >= pp.cost
        ? { title: _t`Önce: ${pp.name}`, text: _t`${pp.seller} satıyor (${pp.cost} bakır): ${place(pp.place)?.name ?? ""}.`, act: s.location === pp.place ? "paper" : "show-place", id: s.location === pp.place ? pp.id : pp.place, button: s.location === pp.place ? _t("Satın al") : _t("Haritada göster"), kind, set }
        : { title: _t`Önce: ${pp.name}`, text: _t`${pp.cost} bakır gerekir; cebinde ${s.money} var. Kervanla ticaret yap, adamlarını işe yolla.`, act: "show-place", id: pp.place, button: _t("Kâtibi göster"), kind, set }; }
    if (q.def.at !== s.location) return { title: q.def.title, text: _t`${place(q.def.at)?.name ?? ""} tarafına git.`, act: "show-place", id: q.def.at, button: _t("Haritada göster"), kind, set };
    if (q.def.id === "t_barikat" && !barikatYapildi(s))
      return { title: q.def.title, text: _t("Önce kazık barikatı yap: Çanta → El işi. Veli malzemeyi verdi; kurtlara yaptığın kadar barikatla girersin."), kind, set };
    const fight = !!(q.def.battle || q.def.siege);
    return { title: q.def.title, text: fight ? (q.def.siege ? _t("Buradasın. Savunmaya hazırlan.") : _t("Buradasın. Savaşa hazırlan.")) : _t`Buradasın. ${q.def.doneText ?? _t("İşi yap")} (${q.def.minutes} dk).`,
      act: fight ? "fight" : "walk", id: q.def.id, button: fight ? _t("Hazırlan") : (q.def.doneText ?? _t("Yap")), kind, set };
  }
  const m = m0;
  if (m?.go && !s.journey) return { title: m.title, text: m.hint, act: m.go.act, id: m.go.id, button: m.go.button, kind: "ana", set: adimSeti(m) };
  return m ? { title: m.title, text: m.hint ?? _t("Defterin bir sonraki sayfası seni bekliyor.") } : null;
}
