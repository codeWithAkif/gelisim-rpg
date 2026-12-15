// Eşlik: oyuncu kervanla birlikte yola çıkar. Kervan oyuncunun adımıyla (arabalar yüzünden daha yavaş) yürür;
// yolda pusu olursa haydutları oyuncu karşılar. Varınca yük orada satılır; geri dönersen kervan da döner. DOM yok.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { minutesLeft } from "./state";
import { Rng } from "./rng";
import { startJourney } from "./journey";
import { planTravel } from "./travel";
import { sendCaravan, planCaravan, tradeOf, routeAmbush, guardPower, satVaris, postAt, type CaravanReport, type Caravan } from "./trade";
import { heroOf, gainXp, practice } from "./estate";
import { yolDoluluk } from "./haydut";
import { TRADE_POSTS, REGION_NAMES, route, type Region } from "../content/trade";
import { ESLIK_YAVAS } from "../content/kervan";
import { ledger } from "./finance";

export const eslikKervan = (s: GameState): Caravan | undefined => tradeOf(s).caravans.find(c => c.eslik);
/** Pusuda karşına çıkanlar: yatak doluysa kalabalık; kiralık muhafızlar her iki kişide bir haydudu tutar. */
export function eslikDusman(s: GameState, from: Region, to: Region, muhafiz: number, rng: Rng): string[] {
  const r = route(from, to)!; const n = 2 + (yolDoluluk(s, from, to) >= 0.5 ? 1 : 0) + (r.danger >= 40 ? 1 : 0) + (rng.chance(30) ? 1 : 0);
  const left = Math.max(1, n - Math.floor(muhafiz / 2));
  return Array.from({ length: left }, (_, i) => r.danger >= 30 && i === left - 1 && left > 2 ? "muhafiz" : "haydut");
}
/** Kervanla gitmek olur mu: kervanın kendisi ve senin yolun. */
export function eslikPlan(cfg: Config, s: GameState, to: Region, cargo: Record<string, number>, guards: string[], muhafiz: number) {
  const p = planCaravan(s, to, cargo, guards, { muhafiz, eslik: true });
  const tp = planTravel(cfg, s, TRADE_POSTS[to]);
  const minutes = Math.round(tp.minutes * ESLIK_YAVAS);
  if (!p.ok) return { ...p, minutes };
  if (!tp.ok && !/varamazsın/.test(tp.reason ?? "")) return { ...p, ok: false, reason: tp.reason, minutes };
  if (minutes > minutesLeft(s)) return { ...p, ok: false, reason: _t`Arabalarla ${Math.round(minutes / 60)} saat sürer; bugün yetişmez, önce uyu`, minutes };
  if (s.energy < tp.energy * 1.2 + 10) return { ...p, ok: false, reason: _t("Kervanla yürüyecek gücün yok"), minutes };
  return { ...p, minutes };
}
/** Kervanı yükle ve onunla yola çık. */
export function kervanlaGit(cfg: Config, s: GameState, to: Region, cargo: Record<string, number>, guards: string[], muhafiz: number, now: number): { ok: boolean; reason?: string } {
  const pl = eslikPlan(cfg, s, to, cargo, guards, muhafiz); if (!pl.ok) return { ok: false, reason: pl.reason };
  const from = postAt(s.location)!;
  const sent = sendCaravan(s, to, cargo, guards, { muhafiz, eslik: true }); if (!sent.ok) return { ok: false, reason: sent.reason };
  const j0 = startJourney(cfg, s, TRADE_POSTS[to], now);
  if (!j0.ok) { // olmaz ama: kervanı geri al
    const c = eslikKervan(s)!; tradeOf(s).caravans = tradeOf(s).caravans.filter(x => x !== c); s.money += sent.cost;
    for (const id of guards) { const h = heroOf(s, id); if (h) h.status = "evde"; }
    return { ok: false, reason: j0.reason };
  }
  const j = s.journey!; const c = eslikKervan(s)!;
  j.kervan = c.id; j.minutes = Math.round(j.minutes * ESLIK_YAVAS); j.durMs = Math.round(j.durMs * ESLIK_YAVAS); j.energy *= 1.2;
  // pusu: yolun tehlikesi ve yataklar; senin gözün de bir izci kadar yolu kollar
  const rng = new Rng((s.seed * 97 + c.id * 389 + s.day * 13) | 0);
  const { scout } = guardPower(s, guards, muhafiz);
  if (rng.chance(routeAmbush(s, from, to, scout) * 100)) {
    j.events = j.events.filter(e => e.at < 0.3 || e.at > 0.75);
    j.events.push({ id: "kervan_pusu", at: 0.4 + rng.next() * 0.3, foes: eslikDusman(s, from, to, muhafiz, rng) });
    j.events.sort((a, b) => a.at - b.at);
  }
  return { ok: true };
}
/** Pusudan kaçış (Kervan kaçışı): yolun tehlikesi geçidin zorluğunu belirler (1–5). */
export function kacisSeviyesi(s: GameState): number {
  const c = eslikKervan(s); const r = c ? route(c.from, c.to) : undefined;
  return Math.max(1, Math.min(5, Math.ceil((r?.danger ?? 20) / 12)));
}
/** Kaçışta yükün ne kadarı gider: varırsan yalnız araba sarsıntısında düşen (sağlam yükün tersi, en çok yarısı); varamazsan çoğu. */
export const kacisKaybi = (vardi: boolean, yuk: number) => vardi ? Math.min(0.5, Math.max(0, (100 - yuk) / 200)) : 0.6;
/** Yoldaki pusunun sonucu: savunduysan yük güvende; kaybettin ya da bıraktıysan bir kısmı gider. Kaçtıysan (kac) sağlam kalan yüke göre. */
export function eslikPusuSonuc(s: GameState, sonuc: "won" | "lost" | "birak" | "kac", kacis?: { vardi: boolean; yuk: number }): string {
  const c = eslikKervan(s); if (!c) return "";
  c.pusuOldu = true; c.yarali = [...c.guards];
  if (sonuc === "won") { c.durum = "puskurttu"; c.not = _t("Haydutlar yolu kesti; kervanı sen savundun."); return _t("Arabalar sağlam; yük yerinde."); }
  const frac = sonuc === "kac" ? kacisKaybi(!!kacis?.vardi, kacis?.yuk ?? 0) : sonuc === "birak" ? 0.3 : 0.55; let lost = 0;
  for (const [id, k] of Object.entries(c.cargo)) { const l = Math.round(k * frac); c.cargo[id] = k - l; lost += l; }
  if (sonuc === "kac" && kacis?.vardi) {
    c.durum = lost ? "yagmalandi" : "puskurttu"; c.kayip = (c.kayip ?? 0) + lost;
    c.not = lost ? _t`Geçide kaçtın; sarsıntıda ${lost} denk yük yola döküldü.` : _t("Geçide kaçtın; yükün hepsi sağlam.");
    return lost ? _t`Geçide vardın. Sarsıntıda ${lost} denk yük döküldü.` : _t("Geçide vardın; yükün hepsi sağlam.");
  }
  c.durum = "yagmalandi"; c.kayip = (c.kayip ?? 0) + lost;
  if (sonuc === "kac") { c.not = _t`Kaçamadın; haydutlar ${lost} denk yükle kaçtı.`; return _t`Yakalandın. Haydutlar ${lost} denk yükle kaçtı.`; }
  c.not = sonuc === "birak" ? _t`Pusuda bir arabayı bıraktın; ${lost} denk gitti.` : _t`Haydutlar ağır bastı; ${lost} denk yükle kaçtılar.`;
  return sonuc === "birak" ? _t`${lost} denk yük haydutlarda kaldı.` : _t`Haydutlar ${lost} denk yükle kaçtı.`;
}
/** Yolculuk bitince: varış yerindeysen yük satılır; geri döndüysen mal aldığın yere geri verilir. */
export function eslikVaris(s: GameState): CaravanReport | null {
  const c = eslikKervan(s); if (!c) return null;
  if (s.location === TRADE_POSTS[c.to]) {
    const rep = satVaris(s, c);
    for (const id of c.guards) { const h = heroOf(s, id); if (h) { gainXp(s, h, 1); practice(h, "kervan"); } }
    return rep;
  }
  // geri dönüş: kervan seninle döner, mal satıcısına geri verilir (muhafız ücreti geri gelmez)
  const t = tradeOf(s); t.caravans = t.caravans.filter(x => x !== c);
  const back = Math.round(c.paid * (1 - (c.kayip ? 0.5 : 0)));
  s.money += back; ledger(s, _t`Kervan geri döndü: mal ${REGION_NAMES[c.from]}'a geri verildi`, back);
  for (const id of c.guards) { const h = heroOf(s, id); if (h && h.status === "gorevde") h.status = "evde"; }
  const text = _t`Kervanla geri döndün; malı geri verdin (${back} bakır).${c.ucret ? _t` Muhafız ücreti (${c.ucret}) gitti.` : ""}`;
  return { id: c.id, kind: "varis", text, profit: back - c.paid - (c.ucret ?? 0), lost: c.kayip ?? 0, sold: back };
}
