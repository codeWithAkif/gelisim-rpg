// Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı).
// Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini not eder; etkiyi motor (runes.ts) hesaplar.
import type { GameState } from "./state";
import { derle, type Derleme } from "./runes";
import { kaynakAcik, kuralAcik } from "./kaynak";

const ELEMENT: [string, string[]][] = [
  ["el_ates", ["ateş", "alev", "yangın", "yak"]], ["el_su", ["su", "suyu", "suya", "suyla", "yağmur", "ıslak", "sel"]], ["el_toprak", ["toprak", "taş", "kaya", "çamur"]],
  ["el_hava", ["hava", "rüzgâr", "rüzgar", "esinti"]], ["el_ayaz", ["ayaz", "buz", "don", "soğuk"]], ["el_simsek", ["şimşek", "simsek", "yıldırım", "yildirim", "çakın"]],
];
const BICIM: [string, string[]][] = [
  ["top", ["top", "küre", "yumak", "gülle"]], ["duvar", ["duvar", "sur", "set", "engel"]], ["akinti", ["akıntı", "akinti", "dalga", "seli"]],
  ["zincir", ["zincir", "bağ", "halat"]], ["perde", ["perde", "kalkan", "örtü"]], ["firlat", ["fırlat", "firlat", "ok", "mızrak"]],
];
const norm = (t: string) => t.toLocaleLowerCase("tr").replace(/[.,;:!?()"']/g, " ").split(/\s+/).filter(Boolean);
/** Kelime kökle başlıyorsa ve ek çok uzun değilse eşleşir (ateşi, topunu...). Kısa kökler yalnız tam ya da 1–2 harf ekle. */
function esles(w: string, kok: string): boolean { return w === kok || (w.startsWith(kok) && w.length - kok.length <= (kok.length <= 2 ? 0 : kok.length <= 3 ? 1 : 4)); }
const bul = (ws: string[], tablo: [string, string[]][]) => { const out: string[] = []; for (const w of ws) for (const [id, ks] of tablo) if (ks.some(k => esles(w, k)) && !out.includes(id)) out.push(id); return out; };

export interface Cevri {
  ok: boolean; els: string[]; bicim?: string; notlar: string[]; hata?: string; derleme?: Derleme;
}
/** Metni çöz: bilinen elementler ve bir biçim. Operatör kelimeleri (çevre, tut, bağla, ver, eğer ıslak/yanık/donmuş) sadece derleme önizlemesine girer. */
export function cevir(s: GameState, metin: string, donAcik = false): Cevri {
  const ws = norm(metin); const notlar: string[] = [];
  const bulunan = bul(ws, ELEMENT); const bil = bulunan.filter(e => s.knownElements.includes(e)); const yok = bulunan.filter(e => !s.knownElements.includes(e));
  if (yok.length) notlar.push(`${yok.length} madde sayfan yok, atladım.`);
  const bicimler = bul(ws, BICIM);
  if (!bil.length) return { ok: false, els: [], notlar, hata: bulunan.length ? "Bu maddelerin sayfası defterinde yok." : "Bir madde söylemedin (ateş, su, toprak, hava, ayaz, şimşek)." };
  if (!bicimler.length) return { ok: false, els: bil.slice(0, 3), notlar, hata: "Bir biçim söylemedin (top, duvar, akıntı, zincir, perde, fırlat)." };
  const els = bil.slice(0, 3); const bicim = bicimler[0];
  const r: string[] = []; const cevre = ws.some(w => esles(w, "çevre")) && kaynakAcik(s);
  if (cevre) r.push("AL", "k_cevre"); r.push(...els, "f_" + bicim);
  const eg = ws.findIndex(w => esles(w, "eğer")); const kos = eg >= 0 ? ws.slice(eg + 1).find(w => esles(w, "ıslak") || esles(w, "yanık") || esles(w, "donmuş")) : undefined;
  if (cevre && kos && kuralAcik(s, "eger")) r.push("EGER", esles(kos, "ıslak") ? "c_islak" : esles(kos, "yanık") ? "c_yanik" : "c_donmus");
  if (cevre && kuralAcik(s, "tut") && ws.some(w => esles(w, "tut"))) r.push("TUT"); if (cevre && kuralAcik(s, "bagla") && ws.some(w => esles(w, "bağla"))) r.push("BAGLA");
  for (const w of ws) if (cevre && kuralAcik(s, "ver") && esles(w, "ver")) r.push("VER");
  const d = derle(r, { donAcik }); if (!d.ok) return { ok: false, els, bicim, notlar, hata: d.hata };
  if (!cevre && ws.some(w => esles(w, "çevre"))) notlar.push("Çevre kaynağı henüz açık değil, kendi manan kullanıldı.");
  return { ok: true, els, bicim, notlar: [...notlar, ...d.notlar], derleme: d };
}
