// Kervan ticareti: ucuz al, uzağa götür, pahalı sat. Kervan oyun günleriyle yol alır; sonucu her gece uykuda işlenir.
// Yolun tehlikesi yola çıkmadan görünür: izci pusuyu önceden görür, savaşçı ve okçu saldırıyı karşılar. DOM yok.
import { _t } from "../i18n";
import type { GameState } from "./state";
import { Rng } from "./rng";
import { dayFactor, ledger, financeOpen } from "./finance";
import { est, heroOf, heroDef, heroStats, gainXp, heroSkill, practice, type Hero } from "./estate";
import { place, isOpen } from "./travel";
import { alisCarpan } from "./final";
import { GOODS, good, TRADE_POSTS, REGION_NAMES, route, CART_CAP, CART_COSTS, PAPERS, paper, FEAST_BONUS, FEAST_COST, type Region } from "../content/trade";
import { lodgingAt } from "./rest";
import { yolDoluluk, pusuCarpan, gucCarpan } from "./haydut";
import { MUHAFIZ, KURTARMA } from "../content/kervan";
import { atHazir } from "./at";
import { minutesLeft } from "./state";
import { homeBed } from "./estate";
import { yor, ziyafetKur } from "./yemek";

/** durum: yolda; pusu püskürtüldü; basıldı (bugün yetişilirse kurtarılır); kurtarıldı; yağmalandı. */
export type CaravanDurum = "yolda" | "puskurttu" | "baskin" | "kurtarildi" | "yagmalandi";
export interface Caravan { id: number; from: Region; to: Region; cargo: Record<string, number>; paid: number; guards: string[]; depart: number; arrive: number;
  muhafiz?: number; ucret?: number; eslik?: boolean;            // kiralık muhafız sayısı ve ücreti; oyuncu kervanla mı gidiyor
  durum?: CaravanDurum; gun?: number; pusuOldu?: boolean;         // gun: en son işlenen gün
  baskinGun?: number; kayipOran?: number; kayip?: number; not?: string; yarali?: string[]; haber?: boolean }
export interface TradeState { carts: number; caravans: Caravan[]; seq: number; history?: { day: number; text: string; profit: number }[];
  stats?: { trips: number; profitTrips: number; robbed: number; profit: number } }
export function tradeOf(s: GameState): TradeState { s.trade ??= { carts: 0, caravans: [], seq: 1 }; return s.trade; }

/** Kervan ticareti Karaçam'da öğrenilir (tüccar şehri). */
export const tradeOpen = (s: GameState) => financeOpen(s);
/** Bu yer bir ticaret yeri mi; öyleyse hangi bölgenin. */
export function postAt(placeId: string): Region | null {
  for (const [r, p] of Object.entries(TRADE_POSTS)) if (p === placeId) return r as Region;
  return null;
}
/** Ticaret yapılabilen yerler: haritada açılmış ve en az bir kez gidilmiş pazarlar (görmediğin pazarın fiyatını bilmezsin). */
export function openPosts(s: GameState): Region[] {
  return (Object.keys(TRADE_POSTS) as Region[]).filter(r => { const id = TRADE_POSTS[r]; const p = place(id); return !!p && isOpen(p, s) && (s.location === id || s.story.flags["v_" + id] !== undefined); });
}

/* ---------- fiyat ---------- */
/** Malın bölgedeki bugünkü değeri (günden güne oynar). */
export function goodValue(s: GameState, r: Region, id: string): number {
  const g = good(id)!; return g.base * g.price[r] * dayFactor(s, TRADE_POSTS[r], "mal:" + id);
}
/** Alış: değerin biraz üstü. Satış: biraz altı; aynı maldan çok satınca birim fiyat düşer. */
export const buyPrice = (s: GameState, r: Region, id: string) => Math.ceil(goodValue(s, r, id) * 1.1 * alisCarpan(s, hasPaper(s, "lonca")));   // Lonca üyeliği; final sonrası engine/final.ts
/** Yolun bu oyuncu için tehlikesi: kendi kervansarayın Karaçam yollarını güvenli kılar. */
export function routeDanger(s: GameState, a: Region, b: Region): number {
  const r = route(a, b); if (!r) return 0;
  return Math.round(r.danger * (hasPaper(s, "kervansaray") && (a === "karacam" || b === "karacam") ? 0.75 : 1));
}
export function sellTotal(s: GameState, r: Region, id: string, n: number): number {
  if (n <= 0) return 0; const unit = goodValue(s, r, id) * 0.95;
  const glut = Math.max(0.7, 1 - 0.0075 * (n - 1));
  return Math.floor(unit * n * glut);
}

/* ---------- araba ---------- */
export const capacity = (s: GameState) => tradeOf(s).carts * CART_CAP;
export function nextCartCost(s: GameState): number | null { const n = tradeOf(s).carts; return n < CART_COSTS.length ? CART_COSTS[n] : null; }
export function buyCart(s: GameState): { ok: boolean; reason?: string } {
  if (!tradeOpen(s)) return { ok: false, reason: _t("Ticareti Karaçam'ın tüccarlarından öğrenirsin") };
  if (!postAt(s.location)) return { ok: false, reason: _t("Araba bir ticaret yerinde alınır") };
  const c = nextCartCost(s); if (c === null) return { ok: false, reason: _t("Daha fazla araba yönetemezsin") };
  if (s.money < c) return { ok: false, reason: _t`${c} bakır gerekir` };
  s.money -= c; tradeOf(s).carts++; ledger(s, _t`Araba aldın (${tradeOf(s).carts}. araba)`, -c);
  return { ok: true };
}
/** Yolda olan arabalar boşta değildir. */
export const cartsBusy = (s: GameState) => tradeOf(s).caravans.reduce((n, c) => n + Math.ceil(Object.values(c.cargo).reduce((a, b) => a + b, 0) / CART_CAP), 0);
export const cartsFree = (s: GameState) => Math.max(0, tradeOf(s).carts - cartsBusy(s));

/* ---------- korumalar ve tehlike ---------- */
const ROLE_FIGHT: Record<string, number> = { savasci: 1.2, okcu: 1.1, izci: 0.8, sifaci: 0.5, isci: 0.5, usta: 0.5 };
/** Korumaların gücü ve izci olup olmadığı. Kiralık muhafızlar sabit güç katar. */
export function guardPower(s: GameState, ids: string[], muhafiz = 0): { power: number; scout: boolean } {
  let power = muhafiz * MUHAFIZ.guc, scout = false;
  for (const id of ids) { const h = heroOf(s, id); if (!h) continue; const d = heroDef(h.id)!; power += heroStats(h).power * (ROLE_FIGHT[d.role] ?? 0.5) * (1 + 0.1 * heroSkill(h, "kervan")); if (d.role === "izci") scout = true; }
  return { power, scout };
}
/** Pusu olasılığı (0–1): izci pusuyu önceden görüp yolu değiştirir. */
export const ambushChance = (danger: number, scout: boolean) => Math.max(0.05, Math.min(0.7, danger / 100 * (scout ? 0.5 : 1)));
/** Pusuyu püskürtmek için gereken güç (ortalama). */
export const repelNeed = (danger: number) => danger / 2.4;
/** Bu sefer için pusu olasılığı: yolun tehlikesi × yoldaki haydut yataklarının doluluğu. */
export const routeAmbush = (s: GameState, a: Region, b: Region, scout: boolean) =>
  Math.max(0.03, Math.min(0.85, ambushChance(routeDanger(s, a, b), scout) * pusuCarpan(yolDoluluk(s, a, b))));
/** Pusuyu püskürtmek için gereken güç: dolu yataktan daha çok adam iner. */
export const routeNeed = (s: GameState, a: Region, b: Region) => { const r = route(a, b); return r ? repelNeed(r.danger) * gucCarpan(yolDoluluk(s, a, b)) : 0; };
/** Kiralık muhafız: kişi başı, yolun her günü için ücret. */
export const muhafizUcret = (days: number, n: number) => Math.max(0, n) * MUHAFIZ.gunluk * days;

export interface CaravanOpt { muhafiz?: number; eslik?: boolean }
export interface CaravanPlan { ok: boolean; reason?: string; cost: number; fee: number; units: number; carts: number; days: number; danger: number; threat: string; ambush: number; power: number; need: number; estimate: number; doluluk: number; beklenen: number }
export function planCaravan(s: GameState, to: Region, cargo: Record<string, number>, guards: string[], opt: CaravanOpt = {}): CaravanPlan {
  const from = postAt(s.location); const muh = Math.max(0, Math.min(MUHAFIZ.enCok, opt.muhafiz ?? 0));
  const units = Object.values(cargo).reduce((a, b) => a + Math.max(0, b), 0);
  const r = from ? route(from, to) : undefined;
  const { power: gp, scout } = guardPower(s, guards, muh);
  const power = gp + (opt.eslik ? oyuncuGucu(s) : 0);
  const goods = from ? Object.entries(cargo).reduce((n, [id, k]) => n + buyPrice(s, from, id) * Math.max(0, k), 0) : 0;
  const fee = muhafizUcret(r?.days ?? 0, muh); const cost = goods + fee;
  const estimate = Object.entries(cargo).reduce((n, [id, k]) => n + sellTotal(s, to, id, k), 0);
  const danger = from && r ? routeDanger(s, from, to) : 0;
  const doluluk = from && r ? yolDoluluk(s, from, to) : 0;
  const base: CaravanPlan = { ok: false, cost, fee, units, carts: Math.ceil(units / CART_CAP), days: r?.days ?? 0, danger, threat: r?.threat ?? "", ambush: r && from ? routeAmbush(s, from, to, scout) : 0, power, need: r && from ? routeNeed(s, from, to) : 0, estimate, doluluk, beklenen: 0 };
  base.beklenen = beklenenKar(base);
  if (!tradeOpen(s)) return { ...base, reason: _t("Ticareti Karaçam'ın tüccarlarından öğrenirsin") };
  if (!from) return { ...base, reason: _t("Kervan bir ticaret yerinden çıkar") };
  if (s.journey) return { ...base, reason: _t("Yoldasın") };
  if (!r || from === to) return { ...base, reason: _t("Bu yöne yol yok") };
  if (!openPosts(s).includes(to)) return { ...base, reason: _t`${REGION_NAMES[to]} pazarını henüz görmedin` };
  if (Object.keys(cargo).some(id => !good(id))) return { ...base, reason: _t("Bilinmeyen mal") };
  if (units <= 0) return { ...base, reason: _t("Yük yok") };
  if (units > cartsFree(s) * CART_CAP) return { ...base, reason: cartsFree(s) ? _t`Boştaki arabaların ${cartsFree(s) * CART_CAP} yük alır` : _t("Boşta araban yok") };
  if (cost > s.money) return { ...base, reason: _t`Yük${fee ? _t(" ve muhafız") : ""} ${cost} bakır tutuyor; cebinde ${s.money} var` };
  for (const id of guards) { const h = heroOf(s, id); if (!h) return { ...base, reason: _t("Böyle bir adamın yok") }; if (h.status !== "evde") return { ...base, reason: _t`${heroDef(id)!.name} şu an boşta değil` }; }
  if (opt.eslik && tradeOf(s).caravans.some(c => c.eslik)) return { ...base, reason: _t("Zaten bir kervana eşlik ediyorsun") };
  return { ...base, ok: true };
}
/** Pusuyu hesaba katan beklenen kâr: tahmini satış − maliyet − (pusu × püskürtülememe × yağma oranı × satış).
 *  Kural nightlyTrade ile aynı: gereken güç ×0,7–1,3 oynar; püskürtülemeyen pusu yükün %35–85'ini götürür. Atla yetişip kurtarmak hesaba katılmaz. */
export function beklenenKar(p: Pick<CaravanPlan, "estimate" | "cost" | "ambush" | "power" | "need">): number {
  if (!p.need) return p.estimate - p.cost;
  const oran = p.power / p.need;
  const puskurt = Math.max(0, Math.min(1, (oran - 0.7) / 0.6));
  const yagma = Math.max(0.35, Math.min(0.85, 0.35 + 0.5 * (1 - oran)));
  return Math.round(p.estimate * (1 - p.ambush * (1 - puskurt) * yagma) - p.cost);
}
/** Oyuncu kervanla giderse korumaya kattığı güç (kılıç, yay, büyü ve savaş deneyimi). */
export function oyuncuGucu(s: GameState): number {
  const lv = (a: string) => s.attrs[a]?.level ?? 10;
  return Math.max(6, (lv("kilic") + lv("refleks") + lv("ust_govde") + lv("ates")) / 4);
}
export function sendCaravan(s: GameState, to: Region, cargo: Record<string, number>, guards: string[], opt: CaravanOpt = {}): CaravanPlan & { id?: number } {
  const p = planCaravan(s, to, cargo, guards, opt); if (!p.ok) return p;
  const t = tradeOf(s); const from = postAt(s.location)!;
  const clean = Object.fromEntries(Object.entries(cargo).filter(([, k]) => k > 0));
  s.money -= p.cost;
  for (const id of guards) { const h = heroOf(s, id)!; h.status = "gorevde"; }
  const id = t.seq++; const muh = Math.max(0, Math.min(MUHAFIZ.enCok, opt.muhafiz ?? 0));
  t.caravans.push({ id, from, to, cargo: clean, paid: p.cost - p.fee, guards, depart: s.day, arrive: s.day + p.days, muhafiz: muh || undefined, ucret: p.fee || undefined, eslik: opt.eslik || undefined, durum: "yolda", gun: s.day });
  ledger(s, _t`Kervan yola çıktı: ${REGION_NAMES[from]} → ${REGION_NAMES[to]}${muh ? _t` (${muh} muhafız)` : ""}`, -p.cost);
  return { ...p, id };
}

/* ---------- her gece: yoldaki kervanlar gün gün ilerler ---------- */
export interface CaravanReport { id: number; kind: "varis" | "baskin" | "puskurttu"; text: string; profit: number; lost: number; sold: number }
const caravanRng = (s: GameState, c: Caravan, day: number) => new Rng((s.seed * 31337 + c.id * 7919 + day * 131) | 0);
/** Kervanın yükünü yağmala: oran kadar mal gider. Giden birim sayısı döner. */
function yagmala(c: Caravan, frac: number): number {
  let lost = 0; for (const [id, k] of Object.entries(c.cargo)) { const l = Math.round(k * frac); c.cargo[id] = k - l; lost += l; } return lost;
}
/** Bu günün pusu olasılığı: seferin toplam olasılığı yolun ara günlerine bölünür. */
const dayAmbush = (total: number, days: number) => 1 - Math.pow(1 - total, 1 / Math.max(1, days - 1));
/** Basılan kervanı haydutlara bırak: kayıp yazılır. */
function baskinBitti(s: GameState, c: Caravan, frac: number, how: string) {
  const lost = yagmala(c, frac); c.durum = "yagmalandi"; c.kayip = (c.kayip ?? 0) + lost;
  c.not = _t`${how} Yükün ${lost} denki gitti.`; c.yarali = [...c.guards];
  return lost;
}
/** Kervan vardı: yük satılır, araba ve korumalar döner. */
export function satVaris(s: GameState, c: Caravan): CaravanReport {
  const t = tradeOf(s); t.caravans = t.caravans.filter(x => x !== c);
  const r = route(c.from, c.to)!; const rng = caravanRng(s, c, s.day + 7);
  const guards = c.guards.map(id => heroOf(s, id)).filter((h): h is Hero => !!h);
  const story = c.not ?? _t("Yol sakin geçti.");
  const lostUnits = c.kayip ?? 0;
  const sold = Object.entries(c.cargo).reduce((n, [id, k]) => n + sellTotal(s, c.to, id, k), 0);
  s.money += sold; const profit = sold - c.paid - (c.ucret ?? 0);
  const st = (t.stats ??= { trips: 0, profitTrips: 0, robbed: 0, profit: 0 }); st.trips++; st.profit += profit; if (profit > 0) st.profitTrips++; if (lostUnits) st.robbed++;
  let extra = "";
  for (const h of guards) {
    const hurt = c.yarali?.includes(h.id) && (c.durum === "yagmalandi" || rng.chance(20));
    if (hurt) { h.status = "yarali"; h.until = s.day + (c.durum === "yagmalandi" ? 2 : 1); h.hp = Math.max(1, Math.round(heroStats(h).maxHp * (c.durum === "yagmalandi" ? 0.3 : 0.5))); if (c.durum === "yagmalandi") h.loyalty -= 2; else extra += _t` ${heroDef(h.id)!.name} yaralandı.`; }
    else if (h.status === "gorevde") h.status = "evde";
    gainXp(s, h, 3 + Math.floor(r.danger / 10)); h.loyalty = Math.min(100, h.loyalty + 1); practice(h, "kervan");
  }
  const text = `${REGION_NAMES[c.from]} → ${REGION_NAMES[c.to]}: ${story}${extra} ${sold ? _t`Yük ${sold} bakıra satıldı` : _t("Satacak bir şey kalmadı")} (${profit >= 0 ? "+" : ""}${profit}).`;
  ledger(s, text, sold); (t.history ??= []).unshift({ day: s.day, text, profit }); t.history.length = Math.min(t.history.length, 12);
  return { id: c.id, kind: "varis", text, profit, lost: lostUnits, sold };
}
/** Her gece (uyuyunca): kervanlar kaçırılan günler dahil gün gün işlenir. Pusu yolun ara günlerinde kurulur;
 *  korumalar püskürtemezse kervan "basılır" ve o gün atla yetişilirse kurtarılır, yetişilmezse yağmalanır. */
export function nightlyTrade(s: GameState): CaravanReport[] {
  const t = tradeOf(s); const out: CaravanReport[] = [];
  for (const c of [...t.caravans]) {
    if (c.eslik) continue;                       // oyuncu yanında: yolculuk bitince satılır (engine/kervan-eslik.ts)
    c.durum ??= "yolda"; c.gun ??= c.depart;
    const r = route(c.from, c.to)!;
    for (let x = c.gun + 1; x <= s.day; x++) {
      c.gun = x; const rng = caravanRng(s, c, x);
      if (c.durum === "baskin" && (c.baskinGun ?? x) < x) baskinBitti(s, c, c.kayipOran ?? 0.5, _t`${r.threat.split(",")[0]} kervanı bastı; yetişen olmadı.`);
      if (x >= c.arrive && c.durum !== "baskin") { out.push(satVaris(s, c)); break; }
      if (x < c.arrive && x > c.depart && !c.pusuOldu && c.durum === "yolda") {
        const { power, scout } = guardPower(s, c.guards, c.muhafiz ?? 0);
        if (!rng.chance(dayAmbush(routeAmbush(s, c.from, c.to, scout), r.days) * 100)) continue;
        c.pusuOldu = true;
        const need = routeNeed(s, c.from, c.to) * (0.7 + rng.next() * 0.6);
        if (power >= need) { c.durum = "puskurttu"; c.not = _t`${r.threat.split(",")[0]} yolu kesti; korumalar püskürttü.`; c.yarali = [...c.guards]; }
        else {
          // korumasız kervan yükün çoğunu kaybeder ama her şeyini değil; korumalar zayıfsa kayıp azalır
          c.durum = "baskin"; c.baskinGun = x;
          c.kayipOran = Math.max(0.35, Math.min(0.85, 0.35 + 0.5 * (1 - power / need)));
        }
      }
    }
    if (t.caravans.includes(c) && c.durum === "baskin" && c.baskinGun === s.day)
      out.push({ id: c.id, kind: "baskin", text: _t`${REGION_NAMES[c.from]} → ${REGION_NAMES[c.to]} kervanın basıldı! ${atHazir(s) ? _t("Atına binip bugün yetişirsen kurtarırsın (Diyar → Ticaret).") : _t("Atın olsaydı yetişebilirdin; bu gece yağmalanacak.")}`, profit: 0, lost: 0, sold: 0 });
    else if (t.caravans.includes(c) && c.durum === "puskurttu" && c.gun === s.day && c.not && !c.haber) {
      out.push({ id: c.id, kind: "puskurttu", text: `${REGION_NAMES[c.from]} → ${REGION_NAMES[c.to]}: ${c.not}`, profit: 0, lost: 0, sold: 0 }); c.haber = true;
    }
  }
  return out;
}

/* ---------- atla yetişip kurtarmak ---------- */
/** Basılan kervana yetişmek: kaç dakika, ne kadar yorar; olur mu. */
export function kurtarmaPlan(s: GameState, id: number): { ok: boolean; reason?: string; dakika: number; foes: string[] } {
  const c = tradeOf(s).caravans.find(x => x.id === id);
  const r = c ? route(c.from, c.to) : undefined;
  const dakika = r ? KURTARMA.dakika + KURTARMA.gunBasi * Math.max(0, r.days - 2) : 0;
  const n = r && c ? 2 + (yolDoluluk(s, c.from, c.to) >= 0.5 ? 1 : 0) + (r.danger >= 40 ? 1 : 0) : 0;
  const foes = Array.from({ length: n }, (_, i) => r && r.danger >= 30 && i === n - 1 ? "muhafiz" : "haydut");
  const no = (reason: string) => ({ ok: false, reason, dakika, foes });
  if (!c || c.durum !== "baskin") return no(_t("Basılan bir kervan yok"));
  if (!s.at) return no(_t("Yaya yetişemezsin; at gerekir"));
  if (!atHazir(s)) return no(_t`${s.at.ad} aç; önce yem parası öde`);
  if (s.journey) return no(_t("Yoldasın"));
  if (s.energy < KURTARMA.enAzEnerji) return no(_t("Ata binecek hâlin yok; dinlen"));
  if (minutesLeft(s) < dakika) return no(_t("Gün bitiyor; yetişemezsin"));
  return { ok: true, dakika, foes };
}
/** Yetişme yolu: zaman ve enerji gider (savaştan önce). */
export function kurtarmayaGit(s: GameState, id: number): boolean {
  const p = kurtarmaPlan(s, id); if (!p.ok) return false;
  s.minute += p.dakika; yor(s, KURTARMA.enerji); return true;
}
/** Kurtarma savaşının sonucu: kazanırsan yük kurtulur, kaybedersen kervan yağmalanır. */
export function kurtarmaSonuc(s: GameState, id: number, won: boolean): string {
  const c = tradeOf(s).caravans.find(x => x.id === id); if (!c || c.durum !== "baskin") return "";
  if (won) {
    c.durum = "kurtarildi"; c.not = _t("Haydutlar kervanı bastı; atınla yetişip dağıttın."); c.yarali = [...c.guards];
    for (const h of c.guards.map(g => heroOf(s, g)).filter((h): h is Hero => !!h)) h.loyalty = Math.min(100, h.loyalty + 3);
    return _t("Arabalar kurtuldu; kervan yoluna devam ediyor. Korumaların sana minnettar.");
  }
  const lost = baskinBitti(s, c, Math.min(0.9, (c.kayipOran ?? 0.5) + 0.1), _t("Yetiştin ama haydutlar ağır bastı."));
  return _t`Haydutlar ${lost} denk yükle kaçtı; kalanını kervan götürüyor.`;
}

/* ---------- belgeler ---------- */
export const hasPaper = (s: GameState, id: string) => s.story.flags["belge_" + id] !== undefined;
/** Bu yerde satılan ve artık alınabilir olan belgeler. */
export const papersAt = (s: GameState, placeId: string) => PAPERS.filter(p => p.place === placeId && s.story.reached.includes(p.after) && !hasPaper(s, p.id));
export function buyPaper(s: GameState, id: string): { ok: boolean; reason?: string } {
  const p = paper(id); if (!p) return { ok: false, reason: _t("Böyle bir belge yok") };
  if (hasPaper(s, id)) return { ok: false, reason: _t("Zaten sende") };
  if (s.location !== p.place) return { ok: false, reason: _t`${p.seller} ${place(p.place)?.name ?? ""} tarafında` };
  if (!s.story.reached.includes(p.after)) return { ok: false, reason: _t("Henüz kimse sana bundan söz etmedi") };
  if (s.money < p.cost) return { ok: false, reason: _t`${p.cost} bakır gerekir; cebinde ${s.money} var` };
  s.money -= p.cost; s.story.flags["belge_" + id] = s.day; ledger(s, _t`${p.name} aldın`, -p.cost);
  return { ok: true };
}

/* ---------- iyi sofra ---------- */
/** Burada zengin sofra kurulabilir mi; bedeli. Handa ve konaklanan yerlerde pahalı, kendi evinde ucuz. */
export function feastHere(s: GameState): { cost: number; where: string } | null {
  if (homeBed(s)) return { cost: FEAST_COST.home, where: _t("Evinde") };
  const l = lodgingAt(s.location); if (l && !l.unlock(s) && l.cost > 0) return { cost: FEAST_COST.lodging, where: l.name };
  return null;
}
export function feast(s: GameState): { ok: boolean; reason?: string } {
  const f = feastHere(s); if (!f) return { ok: false, reason: _t("Burada sofra kurulmaz") };
  if (s.feast === s.day) return { ok: false, reason: _t("Bu akşam zaten doydun") };
  if (s.money < f.cost) return { ok: false, reason: _t`${f.cost} bakır gerekir` };
  s.money -= f.cost; s.feast = s.day; s.satiety = 100; ziyafetKur(s); ledger(s, _t("Zengin sofra"), -f.cost);
  return { ok: true };
}
export { FEAST_BONUS, GOODS, REGION_NAMES };
