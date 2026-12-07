import { describe, it, expect } from "vitest";
import { config as cfg } from "../src/engine/config";
import { newGame } from "../src/engine/state";
import { ISARETLER } from "../src/content/okuma";
import { isaretlerAt, oku, okunabilir } from "../src/engine/okuma";
import { cevir } from "../src/engine/cevirmen";
import { placeActions } from "../src/engine/actions";
import { derle } from "../src/engine/runes";

describe("dünyayı okuma", () => {
  it("her işaret geçerli bir büyüyü gösterir", () => {
    const s = newGame(cfg, 4); s.knownElements = ["el_ates", "el_su", "el_toprak", "el_hava", "el_ayaz", "el_simsek"];
    for (const i of ISARETLER) { s.location = i.yer; const r = oku(s, i.id); expect(r.ok, i.id).toBe(true); }
  });
  it("maddeyi bilmiyorsan okuyamazsın; okuyunca bayrak düşer ve bir daha okunmaz", () => {
    const s = newGame(cfg, 4); s.location = "yayla"; s.knownElements = [];
    expect(okunabilir(s, "is_yayla").ok).toBe(false);
    s.knownElements = ["el_ates"]; expect(oku(s, "is_yayla").ok).toBe(true);
    expect(isaretlerAt(s, "yayla")).toHaveLength(0); expect(oku(s, "is_yayla").ok).toBe(false);
    expect(placeActions(cfg, s, "yayla").some(a => a.act === "oku")).toBe(false);
  });
  it("yerde okunabilir işaret eylem olarak görünür", () => {
    const s = newGame(cfg, 4); s.knownElements = ["el_ates"]; s.location = "yayla";
    const a = placeActions(cfg, s, "yayla").find(x => x.act === "oku"); expect(a?.disabled).toBeUndefined();
  });
});

describe("anahtar kelime çözücü", () => {
  const mk = () => { const s = newGame(cfg, 4); s.knownElements = ["el_ates", "el_su", "el_ayaz"]; return s; };
  it("ateş topu → ateş + top", () => { const c = cevir(mk(), "Ateş topu at!"); expect(c.ok).toBe(true); expect(c.els).toEqual(["el_ates"]); expect(c.bicim).toBe("top"); });
  it("ek almış kelimeleri tanır, 'sur' suyu karıştırmaz", () => {
    const c = cevir(mk(), "suyu duvara çevir, ayazı da kat"); expect(c.els.sort()).toEqual(["el_ayaz", "el_su"]); expect(c.bicim).toBe("duvar");
    expect(cevir(mk(), "ateşli sur").els).toEqual(["el_ates"]);
  });
  it("sayfası olmayan maddeyi atlar ve söyler", () => {
    const c = cevir(mk(), "şimşek ve ateş topu"); expect(c.ok).toBe(true); expect(c.els).toEqual(["el_ates"]); expect(c.notlar.join(" ")).toMatch(/sayfan yok/);
  });
  it("madde ya da biçim yoksa neden söyler", () => {
    expect(cevir(mk(), "bir şey yap").ok).toBe(false); expect(cevir(mk(), "ateş").hata).toMatch(/biçim/);
    expect(cevir(mk(), "top").hata).toMatch(/madde/);
  });
  it("operatörler yalnız çevre kaynağı açıkken işler; etkiyi motor hesaplar", () => {
    const s = mk(); const kapali = cevir(s, "çevreden ateş topu"); expect(kapali.ok).toBe(true); expect(kapali.derleme!.borc).toBe(0);
    s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul");
    const acik = cevir(s, "çevreden ateş topu bağla"); expect(acik.derleme!.borc).toBeGreaterThan(0); expect(acik.derleme!.olcek).toBe(2);
    expect(acik.derleme).toEqual(derle(["AL", "k_cevre", "el_ates", "f_top", "BAGLA"]));
  });
  it("İngilizce kelimeleri de tanır (büyük harf I dahil)", () => {
    const c = cevir(mk(), "Cast a FIRE BOLT!"); expect(c.ok).toBe(true); expect(c.els).toEqual(["el_ates"]); expect(c.bicim).toBe("top");
    expect(cevir(mk(), "a wall of ICE and water").els.sort()).toEqual(["el_ayaz", "el_su"]);
    const s = mk(); s.story.reached.push("kivilcim", "mektup", "k_derya", "a_anne", "d_kul");
    expect(cevir(s, "fire bolt from the surroundings, bind").derleme).toEqual(derle(["AL", "k_cevre", "el_ates", "f_top", "BAGLA"]));
  });
});
