import { test, expect } from "vitest";
import { readdirSync, statSync, readFileSync } from "node:fs";
import { NPCS, GAME_ITEMS, CONFIG_WEAPON_DAMAGE, CONFIG_ARMOR } from "../src/content/world";
import "../src/content/gear";
import "../src/content/engineering";
import { PLACES } from "../src/content/map";
import { INTRO, CHAPTERS } from "../src/content/story";
import { HEROES } from "../src/content/estate";
import { PET_TYPES } from "../src/content/pets";
import { STRUCTURES } from "../src/content/engineering";
import { FOE_KINDS } from "../src/engine/foekinds";
import { YAVRULAR } from "../src/engine/onuncu";
import { RELICS } from "../src/content/relics";
import { GECE_GORSEL } from "../src/content/gece-gorsel";
const ANIM_SEKANS: Record<string, unknown> = JSON.parse(readFileSync(new URL("../src/content/anim-sekanslar.json", import.meta.url), "utf8"));   // tools/gifer-al.py ile kayıtlı sayfalar

// Görsel dosya adları ada göre eşleşir; yanlış yazılan ad oyunda sessizce eskize döner.
const DIR = "src/assets/art";
test("her görsel bilinen bir kişi, yer ya da eşyaya ait ve küçük boyutlu", () => {
  const items = new Set([...Object.keys(GAME_ITEMS), ...Object.keys(CONFIG_WEAPON_DAMAGE), ...Object.keys(CONFIG_ARMOR)]);
  for (const f of readdirSync(DIR)) {
    expect(f, f).toMatch(/^(portre|yer|esya|hikaye|dusman|poz|harita|anim|vucut|yapi|kule|harabe|gece|mangala|kervan)_[a-z0-9_]+\.webp$/);
    const [, kind, id] = f.match(/^([a-z]+)_(.+)\.webp$/)!;
    if (kind === "portre") expect(id === "anne" || NPCS.some(n => n.id === id) || HEROES.some(h => h.id === id), f).toBe(true);
    if (kind === "anim") expect(["kahraman_yuru", "kahraman_yay", "kahraman_ara", "kahraman_tirman", "kahraman_buyu", "kurt_yuru", ...Object.keys(ANIM_SEKANS), ...Object.keys(PET_TYPES).map(k => k + "_yuru"), ...Object.keys(FOE_KINDS).flatMap(k => [`kurt_${k}_yuru`, `kurt_${k}_saldir`])], f).toContain(id);
    if (kind === "yapi") expect(STRUCTURES.some(d => d.id === id), f).toBe(true);
    if (kind === "kule") expect(PLACES.some(p => p.id === id), f).toBe(true);   // eski nöbet kuleleri; kuşatma arka planı için saklı
    if (kind === "harabe") expect(/^(oda_(koru|karacam_sarnic|ardic_kul)|merdiven|kilit_kapi|kapi_acik|cikis|sandik|dolap|fici|cuval|raf|yatak|ocak|kasa|tas_nis|soba|anahtar|silah_(pasli_kilic|eski_mizrak|civili_sopa|kemik_balta|avci_yayi|kisa_yay))$/.test(id), f).toBe(true);
    if (kind === "vucut") expect(id, f).toMatch(/^(insan|deri)$/);
    if (kind === "gece") expect(!!GECE_GORSEL[id], f).toBe(true);
    if (kind === "kervan") expect(id, f).toMatch(/^(gok|yol|duvar|gecit|cam_[1-3]|ardic|kutuk|cukur|kaya|sandik|run_(ates|ayaz|toprak|hava)|araba|oyuncu_(bekle|don|yay|buyu|sars)_[1-4]|kurt_(kos|vuruldu)_[1-4]|haydut_[1-4])$/);   // kervan kaçışı (ui/kervan-view.ts, tools/gorsel-bol.py 14–18)
    if (kind === "mangala") expect(id, f).toMatch(/^(tahta|tas_[1-8])$/);   // mangala tahtası ve taşları (ui/mangala-view.ts)   // Sonsuz gece kâğıt kesikleri
    if (kind === "yer") expect(PLACES.some(p => p.id === id), f).toBe(true);
    if (kind === "esya") expect(items.has(id) || id === "mesale" || !!RELICS[id] || YAVRULAR.some(y => y.resim === id), f).toBe(true); // meşale savaş hazırlığında; kadim eşya ve 10. Ahd yavruları
    if (kind === "hikaye") expect(INTRO.some(p => p.art === id) || id === "defter" || CHAPTERS.some(c => c.milestones?.some(m => m.id === id)), f).toBe(true);
    expect(statSync(`${DIR}/${f}`).size, f).toBeLessThan(kind === "anim" || kind === "vucut" ? 320_000 : 200_000);
  }
});
