// Rün dili (Faz 2): rünler kelime ve kuraldır. Bir rün cümlesi → etki, ölçek (1–4) ve denge borcu.
// Bu katman mevcut büyü sentezinin (engine/synthesis.ts: madde × biçim) üstüne oturur: operatör içermeyen eski cümleler aynen aynı büyüyü verir ve borç taşımaz.
// Saf TS (DOM yok). Henüz oyuna bağlı değil: oyun büyüsü şu an synthesize() ile çalışıyor; bağlama Faz 3'te.
import { _t } from "../i18n";
import { matterOf, cellSpellId } from "./synthesis";
import { form, type FormId } from "../content/synthesis";
import { ELEMENT_RUNES, FORM_RUNES } from "./gesture";

/** Operatör ve yardımcı rünler. */
export const OPERATORLER = ["AL", "VER", "TUT", "BAGLA", "EGER", "DON"] as const;
export type Operator = (typeof OPERATORLER)[number];
/** AL'ın kaynağı: mana (kendi gücün, borçsuz), çevre (yakındaki yerden çeker), ocak (Lonca kalıbı: gelecekten ödünç alır). */
export const KAYNAKLAR = { k_mana: { guc: 1, borc: 0 }, k_cevre: { guc: 1.5, borc: 1 }, k_ocak: { guc: 2, borc: 2 } } as const;
export type Kaynak = keyof typeof KAYNAKLAR;
/** EĞER'in koşulları: koşul doğruysa etki KOSUL_CARPAN kat güçlenir (ıslak + şimşek gibi). */
export const KOSULLAR = ["c_islak", "c_yanik", "c_donmus"] as const;
export const KOSUL_CARPAN = 1.7;
export const TUT_SURE = 2, TUT_BORC = 1.5, DON_TEKRAR = 3, VER_ORAN = 0.5, OLCEK_EN_COK = 4;

export interface Cumle { kaynak: Kaynak; maddeler: string[]; bicim: FormId; kosul?: string; tut: boolean; bagla: boolean; ver: number; don: boolean }
export interface Derleme { ok: true; cumle: Cumle; buyuId: string; guc: number; borc: number; olcek: number; sure: number; hedef: number; notlar: string[] }
export interface Hata { ok: false; hata: string }
export interface Secenek { donAcik?: boolean }

const bicimId = (r: string) => r.replace(/^f_/, "") as FormId;
/** Dizgiyi (rün adları) cümleye çevirir. Sıra: [AL [kaynak]] madde+ biçim [EGER koşul] [TUT] [BAGLA] [VER…] [DON]. */
export function ayristir(rünler: string[], opt: Secenek = {}): { ok: true; cumle: Cumle } | Hata {
  const r = [...rünler]; let kaynak: Kaynak = "k_mana"; const maddeler: string[] = [];
  if (r[0] === "AL") { r.shift(); if (r[0] && r[0] in KAYNAKLAR) kaynak = r.shift() as Kaynak; }
  while (r.length && ELEMENT_RUNES.includes(r[0])) maddeler.push(r.shift()!);
  if (!maddeler.length) return { ok: false, hata: _t("Önce maddenin işaretini çiz.") };
  if (!r.length || !FORM_RUNES.includes(r[0])) return { ok: false, hata: _t("Maddeden sonra bir biçim işareti gerekir.") };
  const bicim = bicimId(r.shift()!); const c: Cumle = { kaynak, maddeler, bicim, tut: false, bagla: false, ver: 0, don: false };
  if (r[0] === "EGER") { r.shift(); if (!r[0] || !(KOSULLAR as readonly string[]).includes(r[0])) return { ok: false, hata: _t("EĞER'den sonra bir koşul gerekir (ıslak, yanık, donmuş).") }; c.kosul = r.shift(); }
  if (r[0] === "TUT") { r.shift(); c.tut = true; }
  if (r[0] === "BAGLA") { r.shift(); c.bagla = true; }
  while (r[0] === "VER") { r.shift(); c.ver++; }
  if (r[0] === "DON") { r.shift(); if (!opt.donAcik) return { ok: false, hata: _t("DÖN, Lonca'nın yasakladığı rün; henüz çözemedin.") }; c.don = true; }
  if (r.length) return { ok: false, hata: _t`Beklenmeyen işaret: ${r[0]}` };
  return { ok: true, cumle: c };
}

/** Cümlenin etkisi: eski büyü kimliği, güç çarpanı, denge borcu ve ölçek. */
export function derle(rünler: string[], opt: Secenek = {}): Derleme | Hata {
  const p = ayristir(rünler, opt); if (!p.ok) return p; const c = p.cumle;
  const mo = matterOf(c.maddeler); if (!mo.matter) return { ok: false, hata: mo.reason ?? _t("Bu madde olmuyor.") };
  const f = form(c.bicim); const id = f ? cellSpellId(mo.matter, c.bicim) : null; if (!f || !id) return { ok: false, hata: _t("Bu biçim bu maddeyle olmuyor.") };
  const notlar: string[] = []; const k = KAYNAKLAR[c.kaynak]; const taban = f.cost + 6;
  let guc = k.guc; if (c.kosul) { guc *= KOSUL_CARPAN; notlar.push(_t`Koşul doğruysa ×${KOSUL_CARPAN}`); }
  let alinan = taban * k.borc * (c.tut ? TUT_BORC : 1); const verilen = c.ver * taban * VER_ORAN;
  let borc = Math.max(0, alinan - verilen); let olcek = 1 + (f.id === "akinti" || f.id === "perde" ? 1 : 0) + (c.bagla ? 1 : 0); let hedef = c.bagla ? 2 : 1; const sure = c.tut ? TUT_SURE : 1;
  if (c.don) {   // dolaşım: borç ödenmişse yok olur ve ölçek bir artar; ödenmemiş döngü borcu katlar
    if (borc > 0) return { ok: false, hata: _t("Dengesiz DÖN: her AL'ın karşılığı VER olmalı, yoksa borç katlanır.") };
    olcek += 1; guc *= DON_TEKRAR; notlar.push(_t`Döngü ${DON_TEKRAR} kez döner, borçsuz`);
  }
  if (borc === 0 && c.kaynak !== "k_mana") notlar.push(_t("Ödenmiş borç"));
  return { ok: true, cumle: c, buyuId: id, guc, borc: Math.round(borc * 10) / 10, olcek: Math.min(OLCEK_EN_COK, olcek), sure, hedef, notlar };
}
