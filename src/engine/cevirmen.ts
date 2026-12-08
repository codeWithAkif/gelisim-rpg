// Anahtar kelime çözücü: yazdığın cümleden rün dizisini çıkarır (AI yok, tamamen çevrimdışı).
// Yalnız öneri üretir: element + biçim seçer ve operatör kelimelerini not eder; etkiyi motor (runes.ts) hesaplar.
import type { GameState } from "./state";
import { derle, type Derleme } from "./runes";
import { cevreAcik as kaynakAcik } from "./bag";
/** Eski rün duruşları (EĞER, TUT, BAĞLA, VER) oyundan kalktı; çevirmen onları artık cümleye koymaz (engine/bag.ts). */
const kuralAcik = (_s: GameState, _k: string) => false;
import { _t } from "../i18n";

// Oyuncunun yazdığı kelimeler: Türkçe ve İngilizce birlikte tanınır (dil seçiminden bağımsız).
const ELEMENT: [string, string[]][] = [ // dil:yok
  ["el_ates", ["ateş", "alev", "yangın", "yak", "fire", "flame", "blaze", "burn"]], ["el_su", ["su", "suyu", "suya", "suyla", "yağmur", "ıslak", "sel", "water", "rain", "flood"]], // dil:yok
  ["el_toprak", ["toprak", "taş", "kaya", "çamur", "earth", "stone", "rock", "mud"]], // dil:yok
  ["el_hava", ["hava", "rüzgâr", "rüzgar", "esinti", "air", "wind", "breeze"]], ["el_ayaz", ["ayaz", "buz", "don", "soğuk", "frost", "ice", "cold"]], // dil:yok
  ["el_simsek", ["şimşek", "simsek", "yıldırım", "yildirim", "çakın", "lightning", "thunder", "spark"]], // dil:yok
];
const BICIM: [string, string[]][] = [ // dil:yok
  ["top", ["top", "küre", "yumak", "gülle", "bolt", "ball", "orb"]], ["duvar", ["duvar", "sur", "set", "engel", "wall", "barrier"]], // dil:yok
  ["akinti", ["akıntı", "akinti", "dalga", "seli", "flow", "wave", "stream", "current"]], // dil:yok
  ["zincir", ["zincir", "bağ", "halat", "chain", "rope", "link"]], ["perde", ["perde", "kalkan", "örtü", "veil", "shield", "curtain"]], // dil:yok
  ["firlat", ["fırlat", "firlat", "ok", "mızrak", "throw", "hurl", "arrow", "spear"]], // dil:yok
];
/** İşleç kelimeleri: Türkçe kök ve İngilizce karşılığı. */
const ISLEC: Record<string, string[]> = { // dil:yok
  cevre: ["çevre", "surroundings", "around"], eger: ["eğer", "if"], islak: ["ıslak", "wet"], yanik: ["yanık", "burnt", "burning"], // dil:yok
  donmus: ["donmuş", "frozen"], tut: ["tut", "hold"], bagla: ["bağla", "bind"], ver: ["ver", "give"], // dil:yok
};
// Türkçe küçük harf (I→ı) İngilizce "IF" gibi kelimeleri bozmasın: ı'lı kelimenin i'li biçimi de denenir
const norm = (t: string) => t.toLocaleLowerCase("tr").replace(/[.,;:!?()"']/g, " ").split(/\s+/).filter(Boolean).flatMap(w => w.includes("ı") ? [w, w.replace(/ı/g, "i")] : [w]);
/** Kelime kökle başlıyorsa ve ek çok uzun değilse eşleşir (ateşi, topunu...). Kısa kökler yalnız tam ya da 1–2 harf ekle. */
function esles(w: string, kok: string): boolean { return w === kok || (w.startsWith(kok) && w.length - kok.length <= (kok.length <= 2 ? 0 : kok.length <= 3 ? 1 : 4)); }
const islec = (w: string, ad: string) => ISLEC[ad].some(k => esles(w, k));
const bul = (ws: string[], tablo: [string, string[]][]) => { const out: string[] = []; for (const w of ws) for (const [id, ks] of tablo) if (ks.some(k => esles(w, k)) && !out.includes(id)) out.push(id); return out; };

export interface Cevri {
  ok: boolean; els: string[]; bicim?: string; notlar: string[]; hata?: string; derleme?: Derleme;
}
/** Metni çöz: bilinen elementler ve bir biçim. Operatör kelimeleri (çevre, tut, bağla, ver, eğer ıslak/yanık/donmuş) sadece derleme önizlemesine girer. */
export function cevir(s: GameState, metin: string, donAcik = false): Cevri {
  const ws = norm(metin); const notlar: string[] = [];
  const bulunan = bul(ws, ELEMENT); const bil = bulunan.filter(e => s.knownElements.includes(e)); const yok = bulunan.filter(e => !s.knownElements.includes(e));
  if (yok.length) notlar.push(_t`${yok.length} madde sayfan yok, atladım.`);
  const bicimler = bul(ws, BICIM);
  if (!bil.length) return { ok: false, els: [], notlar, hata: bulunan.length ? _t("Bu maddelerin sayfası defterinde yok.") : _t("Bir madde söylemedin (ateş, su, toprak, hava, ayaz, şimşek).") };
  if (!bicimler.length) return { ok: false, els: bil.slice(0, 3), notlar, hata: _t("Bir biçim söylemedin (top, duvar, akıntı, zincir, perde, fırlat).") };
  const els = bil.slice(0, 3); const bicim = bicimler[0];
  const r: string[] = []; const cevre = ws.some(w => islec(w, "cevre")) && kaynakAcik(s);
  if (cevre) r.push("AL", "k_cevre"); r.push(...els, "f_" + bicim);
  const eg = ws.findIndex(w => islec(w, "eger")); const kos = eg >= 0 ? ws.slice(eg + 1).find(w => islec(w, "islak") || islec(w, "yanik") || islec(w, "donmus")) : undefined;
  if (cevre && kos && kuralAcik(s, "eger")) r.push("EGER", islec(kos, "islak") ? "c_islak" : islec(kos, "yanik") ? "c_yanik" : "c_donmus");
  if (cevre && kuralAcik(s, "tut") && ws.some(w => islec(w, "tut"))) r.push("TUT"); if (cevre && kuralAcik(s, "bagla") && ws.some(w => islec(w, "bagla"))) r.push("BAGLA");
  for (const w of ws) if (cevre && kuralAcik(s, "ver") && islec(w, "ver")) r.push("VER");
  const d = derle(r, { donAcik }); if (!d.ok) return { ok: false, els, bicim, notlar, hata: d.hata };
  if (!cevre && ws.some(w => islec(w, "cevre"))) notlar.push(_t("Çevre kaynağı henüz açık değil, kendi manan kullanıldı."));
  return { ok: true, els, bicim, notlar: [...notlar, ...d.notlar], derleme: d };
}
