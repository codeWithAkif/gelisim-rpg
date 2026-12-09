// Sahneler: her görsel, ses ve konuşan tanımlı; açılış kavgayla başlar, motto ardından gelir, ad sorusu yerinde.
import { test, expect } from "vitest";
import { readdirSync } from "node:fs";
import { SCENES, SPEAKERS, MOTTO, sisSides, fill, type Beat } from "../src/content/scenes";
import { CHAPTERS } from "../src/content/story";
import { QUESTS } from "../src/content/world";

const arts = new Set(readdirSync("src/assets/art").map(f => f.replace(/\.webp$/, "")));
const sounds = new Set(readdirSync("src/assets/ses").filter(f => f.endsWith(".ogg")).map(f => f.replace(/^ortam_|\.ogg$/g, "")));

/** Sahnenin bütün vuruşları: koşullu satırların iki dalı ve seçimlerin içi dahil. */
const tum = (beats: Beat[]): Beat[] => beats.flatMap(b => b.t === "eger" ? [b, ...tum(b.beats), ...tum(b.yoksa ?? [])] : b.t === "sec" ? [b, ...b.secenekler.flatMap(o => tum(o.sonra))] : [b]);
test("her sahnenin görseli, sesi ve konuşanı var; metinler boş değil (koşullu ve seçimli satırlar dahil)", () => {
  for (const sc of Object.values(SCENES)) for (const b of tum(sc.beats)) {
    if (b.t === "gorsel" && b.art) expect(arts.has(b.art), `${sc.id}: ${b.art}`).toBe(true);
    if (b.t === "ses") for (const l of b.layers) expect(sounds.has(l.id), `${sc.id}: ${l.id}`).toBe(true);
    if (b.t === "soz") { expect(SPEAKERS[b.who], `${sc.id}: ${b.who}`).toBeTruthy(); const p = SPEAKERS[b.who].portrait; if (p) expect(arts.has(p)).toBe(true); }
    if (b.t === "metin" || b.t === "soz") expect(b.text.trim().length).toBeGreaterThan(0);
  }
});

test("açılış kavgayla başlar, ardından ilk annenin yazısı motto olur; açılış kısa; Hasan adı sorar", () => {
  const a = SCENES.acilis.beats; const kavga = a.findIndex(b => b.t === "kavga");
  expect(kavga).toBeGreaterThanOrEqual(0); expect(kavga).toBeLessThan(6);           // ilk dakika: kavgadan önce en çok birkaç satır
  const anneSatir = a.filter(b => b.t === "metin" && b.voice === "anne");
  expect(anneSatir).toHaveLength(1); expect(anneSatir[0].t === "metin" && anneSatir[0].text).toBe(MOTTO);
  expect(a.findIndex(b => b.t === "metin" && b.voice === "anne")).toBeGreaterThan(kavga);
  expect(a.some(b => b.t === "sis")).toBe(false);
  // kontrol oyuncuya geçmeden okunan satır: açılış ve Hasan birlikte en çok 40
  const satir = [...a, ...SCENES.varis.beats].filter(b => b.t === "metin" || b.t === "soz").length;
  expect(satir).toBeLessThanOrEqual(40);
  expect(SCENES.varis.beats.some(b => b.t === "ad")).toBe(true);
  const ad = SCENES.varis.beats.findIndex(b => b.t === "ad"); const after = SCENES.varis.beats[ad + 1];
  expect(after.t === "soz" && after.text.includes("{ad}")).toBe(true);
});

test("sahneye bağlı hikâye sayfaları var olan sahneleri gösterir", () => {
  for (const ch of CHAPTERS) for (const m of ch.milestones) if (m.scene) expect(SCENES[m.scene], m.id).toBeTruthy();
});

test("sis: çan iki yandan gelir, aynı yandan üst üste üç kez gelmez; tohum aynıysa aynı; ad yerine konur", () => {
  for (let seed = 1; seed < 400; seed++) {
    const s = sisSides(seed, 5);
    for (let i = 2; i < s.length; i++) expect(s[i] === s[i - 1] && s[i] === s[i - 2]).toBe(false);
  }
  expect(sisSides(42)).toEqual(sisSides(42));
  const all = new Set(Array.from({ length: 50 }, (_, k) => sisSides(k + 1).join("")));
  expect(all.size).toBeGreaterThan(2);
  expect(fill("{ad}… Buralı değil.", "Akif")).toBe("Akif… Buralı değil."); expect(fill("{ad}", "")).toBe("Yolcu");
});

test("işlere bağlı sahneler ve sahnede söz verilen işler var; bütün bölümlerin ana sayfaları sahne", () => {
  for (const q of QUESTS) if (q.scene) expect(SCENES[q.scene], q.id).toBeTruthy();
  const ids = new Set(QUESTS.map(q => q.id));
  for (const ch of CHAPTERS) for (const m of ch.milestones) if (m.accept) expect(ids.has(m.accept), m.id).toBe(true);
  for (const q of QUESTS) if (q.before) expect(SCENES[q.before], q.id).toBeTruthy();
  for (const ch of CHAPTERS.map(c => c.id)) for (const m of CHAPTERS.find(c => c.id === ch)!.milestones) expect(m.scene, m.id).toBeTruthy();
  const b2end = SCENES.k_defter.beats[SCENES.k_defter.beats.length - 1];
  expect(b2end.t).toBe("baslik");
  expect(SCENES.a_ocak.beats[SCENES.a_ocak.beats.length - 1].t).toBe("baslik");
  for (const id of ["e_sonra", "e_sonra_ertele", "e_sonra_hesap", "e_sonra_yay"]) { const fin = SCENES[id].beats; expect(fin[fin.length - 1], id).toMatchObject({ t: "baslik", text: "Bölüm 4 sonu" }); }
  expect(SCENES.k_derya.beats.some(b => b.t === "sis" && b.tur === "damla")).toBe(true);
  const last = SCENES.mektup.beats[SCENES.mektup.beats.length - 1];
  expect(last.t).toBe("baslik");
});

test("sahneler oyun kılavuzu değil: menü yolu ve kural açıklaması sahnede yok, kenar notuna gider", () => {
  for (const sc of Object.values(SCENES)) for (const b of sc.beats) {
    if (b.t === "metin" || b.t === "soz") expect(b.text.includes("→"), `${sc.id}: ${b.text}`).toBe(false);
  }
  const b1 = CHAPTERS.find(c => c.id === "b1")!;
  for (const m of CHAPTERS.flatMap(c => c.milestones).filter(m => m.scene)) expect(m.text.includes("→"), `${m.id}: menü yolu text yerine not'ta olmalı`).toBe(false);
  for (const id of ["t_gece", "kivilcim", "mektup"]) expect(b1.milestones.find(m => m.id === id)!.not, id).toBeTruthy();
});

test("sahne satırı telefonda resmin yarısını kapatmaz: anlatı, konuşma ve inceleme metni en çok 220 karakter (docs/anlatim-rehberi.md)", () => {
  for (const [id, sc] of Object.entries(SCENES)) for (const b of tum(sc.beats)) {
    const yazi = b.t === "metin" || b.t === "soz" ? [b.text] : b.t === "incele" ? b.spots.map(x => x.text) : [];
    for (const y of yazi) expect(y.length, `${id}: ${y.slice(0, 40)}…`).toBeLessThanOrEqual(220);
  }
});
