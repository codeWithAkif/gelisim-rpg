// Sonsuz gece: ana oyunun yanında, ara ara açılan kısa bir hayatta kalma koşusu.
// Barikat motorunun (engine/siege.ts) üstünde durur: kenarlardan bitmeyen dalgalar gelir, her dalga
// biraz daha kalabalık ve güçlüdür. Dalga arasında üç güçlenmeden biri seçilir. Ölünce koşu biter.
// Koşu kaydın bir kopyasıyla oynanır: ana kayda yalnız en iyi sonuç yazılır.
import { _t } from "../i18n";
import type { Config } from "./config";
import type { GameState } from "./state";
import { maxHp } from "./combat";
import { maxMana } from "./derived";
import { hasBow } from "./gear";
import { spellOptions } from "./magic";
import { Rng } from "./rng";
import { createSiege, startWave, restBetween, step, type Siege, type SiegeDef, type SiegeWave } from "./siege";

/** Kaç dalgada bir bir önder gelir; dalga başına can artışı. */
export const GECE_ONDER = 5, GECE_GUC = 0.07;

/** n. dalga (0'dan): kurtla başlar, haydut, baltacı, kar kurdu katılır; her beşincide bir önder. */
export function geceDalga(n: number): SiegeWave {
  const sayi = 3 + Math.floor(n * 1.3);
  const tur: string[] = ["kurt"];
  if (n >= 2) tur.push("haydut");
  if (n >= 4) tur.push("baltaci");
  if (n >= 6) tur.push("kar_kurdu");
  if (n >= 9) tur.push("avci");
  const foes: SiegeWave["foes"] = [];
  for (let i = 0; i < sayi; i++) { const d = tur[i % tur.length]; const f = foes.find(x => x.def === d); if (f) f.count++; else foes.push({ def: d, count: 1 }); }
  if (n % GECE_ONDER === GECE_ONDER - 1) foes.push({ def: n >= 9 ? "akyele" : "muhafiz", count: 1 + Math.floor(n / 10) });
  return { foes, interval: Math.max(0.8, 2.6 - n * 0.12) };
}

export interface GecePerk { id: string; ad: string; metin: string }
interface PerkDef extends GecePerk { uygun?: (r: GeceKosu) => boolean; uygula: (r: GeceKosu) => void }

export interface GeceKosu {
  s: GameState;            // kaydın kopyası: koşuda ne olursa olsun ana kayıt değişmez
  sg: Siege;
  zk0: number;             // ilk dalganın can çarpanı
  secilen: string[];       // seçilen güçlenmeler (sırayla)
  secenek?: string[];      // dalga arası: seçilmeyi bekleyen üç güçlenme
}

const ustaliklar = (cfg: Config, s: GameState) => [...new Set(spellOptions(cfg, s).filter(o => o.known && o.spell.mastery).map(o => o.spell.mastery!))];
const art = (s: GameState, id: string, n: number) => { const a = (s.attrs[id] ??= { level: 10, pending: 0, peak: 10, lastUsedDay: 0 }); a.level += n; a.peak = Math.max(a.peak, a.level); };

function perkler(cfg: Config): PerkDef[] {
  return [
    { id: "kilic", ad: _t("Bilenmiş kılıç"), metin: _t("Yakın dövüşte daha sert ve daha sık vurursun."), uygula: r => { art(r.s, "kilic", 6); art(r.s, "ust_govde", 8); } },
    { id: "post", ad: _t("Kalın post"), metin: _t("En yüksek canın dörtte bir artar."), uygula: r => { const ek = Math.round(r.sg.maxHp * 0.25); r.sg.maxHp += ek; r.sg.hp += ek; } },
    { id: "ocak", ad: _t("Ocak başı"), metin: _t("Canın dolar, kanaman durur."), uygun: r => r.sg.hp < r.sg.maxHp * 0.85 || (r.sg.kanama ?? 0) > 0, uygula: r => { r.sg.hp = r.sg.maxHp; r.sg.kanama = 0; } },
    { id: "nefes", ad: _t("Derin nefes"), metin: _t("En yüksek manan dörtte bir artar ve dolar."), uygun: r => r.s.knownElements.length > 0, uygula: r => { r.sg.maxMana = Math.round(r.sg.maxMana * 1.25); r.sg.mana = r.sg.maxMana; } },
    { id: "akis", ad: _t("Mana akışı"), metin: _t("Mana daha çabuk dolar."), uygun: r => r.s.knownElements.length > 0, uygula: r => { r.sg.manaHiz = (r.sg.manaHiz ?? 1) + 0.7; } },
    { id: "cabuk", ad: _t("Çabuk el"), metin: _t("Büyüler daha çabuk yeniden dolar."), uygun: r => r.s.knownElements.length > 0, uygula: r => { r.sg.cdHiz = (r.sg.cdHiz ?? 1) + 0.3; } },
    { id: "usta", ad: _t("Rün ustalığı"), metin: _t("Bildiğin büyülerin hepsi daha güçlü vurur."), uygun: r => ustaliklar(cfg, r.s).length > 0, uygula: r => { for (const m of ustaliklar(cfg, r.s)) art(r.s, m, 6); } },
    { id: "sadak", ad: _t("Dolu sadak"), metin: _t("On beş ok daha."), uygun: r => hasBow(r.s), uygula: r => { r.s.inventory.ok = (r.s.inventory.ok ?? 0) + 15; } },
    { id: "goz", ad: _t("Keskin göz"), metin: _t("Okların daha sert ve daha isabetli gider."), uygun: r => hasBow(r.s), uygula: r => { art(r.s, "okculuk", 8); } },
    { id: "kazik", ad: _t("Kazık demeti"), metin: _t("İki kazık daha kurabilirsin."), uygula: r => { r.sg.budget += 2; } },
    { id: "civi", ad: _t("Çivili kazık"), metin: _t("Kazığa değen daha çok can kaybeder."), uygula: r => { r.sg.civi += 3; } },
    { id: "cevik", ad: _t("Çevik ayak"), metin: _t("Isırık ve darbelerden daha sık sıyrılırsın."), uygula: r => { art(r.s, "refleks", 8); } },
    { id: "kopek", ad: _t("Sadık diş"), metin: _t("Köpeğinin canı artar, yeniden ayağa kalkar."), uygun: r => !!r.sg.pet, uygula: r => { const p = r.sg.pet!; p.max += 8; p.hp = p.max; p.down = false; } },
  ];
}

/** Koşuyu başlat: kaydın kopyası, can ve mana dolu, en az yirmi ok (yayın varsa). */
export function geceBaslat(cfg: Config, kayit: GameState, seed: number): GeceKosu {
  const s: GameState = structuredClone(kayit);
  s.hp = maxHp(cfg, s); s.mana = maxMana(cfg, s);
  if (hasBow(s)) s.inventory.ok = Math.max(20, s.inventory.ok ?? 0);
  // gece büyüsüz geçmez: hiç element bilmeyen ateşi bilir; her ustalıkta en az bir büyü atılabilir olur
  if (!s.knownElements.length) s.knownElements = ["el_ates"];
  const esik: Record<string, number> = {};
  for (const o of spellOptions(cfg, s)) if (o.known && o.spell.mastery) esik[o.spell.mastery] = Math.min(esik[o.spell.mastery] ?? Infinity, o.spell.minMastery ?? 0);
  for (const [m, n] of Object.entries(esik)) { const l = s.attrs[m]?.level ?? 0; if (l < n) art(s, m, n - l); }
  const def: SiegeDef = { id: "sonsuz_gece", name: _t("Sonsuz gece"), ground: "cayir", waves: [geceDalga(0), geceDalga(1)] };
  const sg = createSiege(cfg, s, def, seed);
  sg.def.waves = [geceDalga(0), geceDalga(1)];   // zorluk sayıyı değiştirmez: sonsuz gece herkese aynı başlar
  return { s, sg, zk0: sg.zk ?? 1, secilen: [] };
}

/** Sıradaki dalgayı başlat. Hep bir sonraki dalga hazır durur ki barikat motoru "kazandın" demesin. */
export function geceDalgaBaslat(r: GeceKosu) {
  const sg = r.sg; if (sg.phase !== "build" && sg.phase !== "rest") return;
  if (sg.phase === "rest") restBetween(r.s, sg);
  r.secenek = undefined;
  while (sg.def.waves.length < sg.wave + 2) sg.def.waves.push(geceDalga(sg.def.waves.length));
  sg.zk = r.zk0 * (1 + sg.wave * GECE_GUC);
  startWave(sg);
}

/** Zamanı ilerlet; dalga bitince üç güçlenme çekilir. */
export function geceAdim(cfg: Config, r: GeceKosu, dt: number) {
  const once = r.sg.phase; step(cfg, r.s, r.sg, dt);
  if (once === "fight" && r.sg.phase === "rest") r.secenek = geceSecenekCek(cfg, r);
}

/** Dalga arası üç güçlenme: uygun olanlardan, koşunun tohumuyla. */
export function geceSecenekCek(cfg: Config, r: GeceKosu): string[] {
  const uygun = perkler(cfg).filter(p => !p.uygun || p.uygun(r));
  const rng = new Rng(r.sg.seed + r.sg.wave * 7919); const out: string[] = [];
  while (out.length < 3 && uygun.length) out.push(uygun.splice(Math.floor(rng.next() * uygun.length), 1)[0].id);
  return out;
}
export function gecePerk(cfg: Config, id: string): GecePerk | undefined { const p = perkler(cfg).find(x => x.id === id); return p && { id: p.id, ad: p.ad, metin: p.metin }; }

/** Güçlenmeyi seç (yalnız sunulanlardan). */
export function geceSec(cfg: Config, r: GeceKosu, id: string): boolean {
  if (r.sg.phase !== "rest" || !r.secenek?.includes(id)) return false;
  perkler(cfg).find(p => p.id === id)!.uygula(r);
  r.secilen.push(id); r.secenek = [];
  return true;
}

export interface GeceSonuc { dalga: number; oldurme: number; puan: number; rekor: boolean }
/** Koşu bitti: puan ve ana kayda en iyi sonuç. */
export function geceBitir(kayit: GameState, r: GeceKosu): GeceSonuc {
  const dalga = r.sg.wave, oldurme = r.sg.stats.kills, puan = dalga * 100 + oldurme * 10;
  const g = (kayit.gece ??= { enIyi: 0, enDalga: 0, kosu: 0 });
  const rekor = puan > g.enIyi; g.kosu++; g.enIyi = Math.max(g.enIyi, puan); g.enDalga = Math.max(g.enDalga, dalga);
  return { dalga, oldurme, puan, rekor };
}
