// Dil altyapısı: _t şablonu, sahte dil, çeviri dosyasının bütünlüğü ve kaynakta sarılmamış metin kalmaması.
import { describe, expect, it, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { _t, dilAyarla, dilNe, basHarf } from "../src/i18n";

afterEach(() => dilAyarla("tr"));

describe("dil", () => {
  it("Türkçe kaynak dildir: metin olduğu gibi, şablon yerine konur", () => {
    expect(dilNe()).toBe("tr");
    expect(_t("Tamam")).toBe("Tamam");
    const n = 3, ad = "Hasan";
    expect(_t`${ad} ${n} kurt gördü.`).toBe("Hasan 3 kurt gördü.");
  });
  it("sahte dil her metni değiştirir, değerleri yerinde bırakır (mantık metne bağlı mı denetimi)", () => {
    dilAyarla("xx");
    expect(_t("Tamam")).toBe("‹Tamam›");
    expect(_t`${"Hasan"} geldi`).toBe("‹Hasan geldi›");
  });
  it("İngilizcede baş harf Türkçe kuralıyla büyümez (i → I)", () => {
    expect(basHarf("iz")).toBe("İz");
    dilAyarla("en");
    expect(basHarf("iron")).toBe("Iron");
  });
  it("çeviri dosyası: her çeviri anahtarındaki {0}, {1}… yerlerini aynen taşır", () => {
    const en = JSON.parse(readFileSync("src/i18n/en.json", "utf8")) as Record<string, string>;
    const yerler = (s: string) => [...s.matchAll(/\{(\d+)\}/g)].map(m => m[1]).sort().join(",");
    const bozuk = Object.entries(en).filter(([k, v]) => typeof v !== "string" || yerler(k) !== yerler(v)).map(([k]) => k);
    expect(bozuk).toEqual([]);
  });
  it("İngilizce çeviri eksiksiz; {ad} gibi adlı yer tutucular da korunur", () => {
    const eksik = JSON.parse(execFileSync("node", ["tools/ceviri.mjs", "--eksik", "en"], { encoding: "utf8" })) as string[];
    expect(eksik).toEqual([]);
    const en = JSON.parse(readFileSync("src/i18n/en.json", "utf8")) as Record<string, string>;
    const adli = (s: string) => [...s.matchAll(/\{([a-z]+)\}/g)].map(m => m[1]).sort().join(",");
    expect(Object.keys(en).filter(k => adli(k) !== adli(en[k]))).toEqual([]);
  }, 60000);
  it("kaynakta sarılmamış oyuncu metni yok (tools/ceviri.mjs --denetle)", () => {
    const out = execFileSync("node", ["tools/ceviri.mjs", "--denetle"], { encoding: "utf8" });
    expect(out).toContain("bütün metinler sarılı");
  }, 60000);
});
