// Çeviri aracı: oyuncuya görünen metinleri bulur, _t() ile sarar, anahtarları çıkarır, eksik çevirileri sayar.
// Anahtar = Türkçe metnin kendisi; şablondaki ${…} yerleri {0}, {1}… olur. Çeviriler src/i18n/<dil>.json içinde.
// Kullanım:
//   node tools/ceviri.mjs --denetle        sarılmamış metin varsa listeler, çıkış kodu 1 (testte de koşar)
//   node tools/ceviri.mjs --sar            sarılmamış metinleri _t(...) ile sarar (dosyaya yazar)
//   node tools/ceviri.mjs --cikar          bütün anahtarları src/i18n/anahtarlar.json'a yazar, eksik çevirileri sayar
//   node tools/ceviri.mjs --eksik en       İngilizcesi olmayan anahtarları basar (JSON; --dosyali: dosyaya göre gruplar)
// Bir satırı bilerek dışarıda bırakmak için satıra `// dil:yok` yaz (ör. oyuncunun yazdığı Türkçe kelimeleri okuyan kod).
import ts from "typescript";
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const kok = new URL("..", import.meta.url).pathname;
const SRC = join(kok, "src");
/** Sarılmayan dosyalar: dil altyapısının kendisi, oyuncu girdisini Türkçe kelimelerle okuyan çözücü. */
const ATLA = new Set(["src/i18n/index.ts", "src/vite-env.d.ts"]);
/** Metin gibi görünen ama kod olan dizgiler. */
const KOD_METIN = new Set(["rune cast full", "eski paketleri temizleme"]);
/** Bu çağrıların argümanları metin değil, kod (seçici, sınıf, anahtar…). */
const KOD_CAGRI = new Set(["querySelector", "querySelectorAll", "getElementById", "closest", "matches", "add", "remove", "toggle", "contains", "replace", "replaceAll",
  "setAttribute", "getAttribute", "removeAttribute", "hasAttribute", "addEventListener", "removeEventListener", "dispatchEvent", "getItem", "setItem", "removeItem",
  "createElement", "matchMedia", "startsWith", "endsWith", "includes", "indexOf", "lastIndexOf", "split", "join", "has", "get", "set", "delete", "require",
  "log", "warn", "error", "info", "debug", "getContext", "setProperty", "getPropertyValue", "toLocaleLowerCase", "toLocaleUpperCase", "toLocaleString", "localeCompare",
  "Event", "CustomEvent", "Error", "RegExp", "artUrl", "fetch", "postMessage", "padStart", "padEnd", "assert", "createLinearGradient", "sfx", "play", "ses"]);
/** Bu adla doğrudan çağrılan işlevlerin argümanları kod. */
const KOD_ISLEV = new Set(["require", "fetch", "artUrl", "sfx", "Event", "CustomEvent", "Error", "RegExp", "img", "artImg", "matchMedia"]);
/** Bu özelliklere verilen değer metin değil. */
const KOD_OZELLIK = new Set(["id", "className", "font", "fillStyle", "strokeStyle", "cssText", "display", "cursor", "background", "color", "textAlign", "textBaseline",
  "globalCompositeOperation", "lineCap", "lineJoin", "transform", "transition", "animation", "filter", "src", "href", "type", "key", "code", "kind", "dir", "lang", "art", "img", "sheet", "anim", "renk", "color"]);

const dosyalar = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? dosyalar(p) : p.endsWith(".ts") && !p.endsWith(".d.ts") ? [p] : []; }).sort();

/** Şablonun anahtarı ve ham parçaları. */
function anahtar(n) {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  let s = n.head.text; n.templateSpans.forEach((sp, i) => { s += `{${i}}` + sp.literal.text; }); return s;
}
/** style.css'teki sınıf adları: yalnız bunlardan oluşan dizgi sınıf listesidir, metin değil. */
const SINIF = new Set([...readFileSync(join(SRC, "ui/style.css"), "utf8").matchAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)/g)].map(m => m[1]));
/** Kod konumunda (karşılaştırma, case, anahtar, tip) geçen dizgiler: tek kelimelik aynı dizgi başka yerde kimliktir, sarılmaz. */
const KOD_SET = new Set();
const KOD_IZ = process.argv.includes("--kodlu") ? new Set() : null;
/** İnsan dili mi? Etiketler, yer tutucular ve varlıklar atılınca kalan metne bakar. */
export function metinMi(s) {
  const nitelik = [...s.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)].map(m => m[1]).join(" "); // görünen nitelikler de metindir
  const yalin = (s.replace(/<[^>]*>/g, " ") + " " + nitelik).replace(/[\w-]+="[^"]*"/g, " ").replace(/\{\d+\}/g, " ").replace(/&[a-z#0-9]+;/gi, " ").trim();
  if (!/\p{L}/u.test(yalin) || KOD_METIN.has(s)) return false;
  // "hasar {0}", "{0} göz" gibi yer tutuculu kısa şablonlar: yer tutucuya boşlukla bitişen sınıf adı olmayan kelime metindir
  if (/\{\d+\}/.test(s) && !/[<>="]/.test(s) && s.split(/(\{\d+\})/).some(p => !/^\{\d+\}$/.test(p) && p.trim().split(/\s+/).some(w => /^\p{Ll}{3,}$/u.test(w) && !SINIF.has(w))) && /\s\{\d+\}|\{\d+\}\s/.test(s)) return true;
  if (/^[MLCQAZHVmlcqahvzst0-9 ,.\-]+$/.test(yalin)) return false;                       // svg yolu
  if (/^([a-z-]+\([^)]*\)\s*)+$/.test(yalin)) return false;                               // css işlevleri
  if (/^[A-Z][a-z]+[A-Z]\w*$/.test(yalin)) return false;                                    // PascalCase ad
  if (/^(#|https?:|data:|\.{0,2}\/|\.[a-z])/.test(yalin)) return false;                 // renk, adres, yol, seçici
  if (/\d+(px|em|rem|vh|vw|ms|deg)\b|\b(serif|sans-serif|monospace)\b/.test(yalin) && !/[çğıöşüÇĞİÖŞÜ]/.test(yalin)) return false; // css, font
  const kelimeler = yalin.split(/[\s,;:/·()]+/).filter(Boolean);
  if (kelimeler.every(k => SINIF.has(k) || /^[a-z0-9]+([_-][a-z0-9]+)+$/i.test(k) || /^[\d.]+$/.test(k))) return false; // sınıf listesi, kimlik
  if (/^[a-z_][a-zA-Z0-9_]*$/.test(yalin) && /[A-Z_]/.test(yalin)) return false;         // camelCase / snake_case kimlik
  const tek = !/\s/.test(yalin);
  if (KOD_SET.has(s)) { if (KOD_IZ) KOD_IZ.add(s); return false; }                                          // aynı kelime başka yerde kimlik
  if (tek && !/[çğıöşüâîûÇĞİÖŞÜ]/.test(yalin) && !/^\p{Lu}\p{Ll}+('\p{Ll}+)?[.!?…:]*$/u.test(yalin) && !/^\p{L}{2,}[.!?…]+$/u.test(yalin)) return false; // tek ASCII parça: kimlik olabilir, elle sarılır
  if (tek && /[_=/]|:\S/.test(yalin)) return false;
  if (/^[a-z0-9_\-:.]+$/.test(s.replace(/\{\d+\}/g, ""))) return false;        // anim_{0}_yuru gibi kimlik kalıbı
  if (/[çğıöşüâîûÇĞİÖŞÜ]/.test(yalin)) return true;
  if (kelimeler.length > 1) return true;
  if (/^\p{Lu}\p{Ll}{2,}/u.test(yalin)) return true;                                      // Büyük harfle başlayan ad
  if (/\p{L}{2,}/u.test(yalin) && (/[.!?…]$/.test(yalin) || /\{\d+\}/.test(s))) return true;
  return false;
}
/** Bu düğüm kod konumunda mı (sarılmamalı)? */
function kodKonumu(n, sf) {
  const p = n.parent;
  if (!p) return true;
  if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p) || ts.isImportTypeNode?.(p) || ts.isLiteralTypeNode(p)) return true;
  if (ts.isCallExpression(p) && p.expression.kind === ts.SyntaxKind.ImportKeyword) return true;
  if ((ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p) || ts.isEnumMember(p)) && p.name === n) return true;
  if (ts.isComputedPropertyName(p)) return true;
  if (ts.isElementAccessExpression(p) && p.argumentExpression === n) return true;
  if (ts.isCaseClause(p)) return true;
  if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword].includes(p.operatorToken.kind)) return true;
  if (ts.isTaggedTemplateExpression(p)) return true;
  if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.arguments?.includes(n)) {
    const e = p.expression; const ad = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isIdentifier(e) ? e.text : "";
    if (ad === "_t") return true;
    if (ad === "setAttribute" && p.arguments[1] === n && ts.isStringLiteral(p.arguments[0]) && /^(aria-label|title|placeholder|alt)$/.test(p.arguments[0].text)) return false; // görünen nitelik
    if (ts.isPropertyAccessExpression(e) ? KOD_CAGRI.has(ad) : KOD_ISLEV.has(ad)) return true;
  }
  if (ts.isPropertyAssignment(p) && p.initializer === n && ts.isIdentifier(p.name) && KOD_OZELLIK.has(p.name.text)) return true;
  if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken && p.right === n && ts.isPropertyAccessExpression(p.left) && KOD_OZELLIK.has(p.left.name.text)) return true;
  const satir = sf.text.slice(sf.text.lastIndexOf("\n", n.getStart(sf)) + 1, sf.text.indexOf("\n", n.getStart(sf)));
  if (satir.includes("dil:yok")) return true;
  return false;
}

/** Tip denetçisi: bağlam tipi dizgi sabitleri olan yerler (ör. kind: "silah") kod konumudur. */
let denetci = null;
function program(liste) {
  const cfg = ts.getParsedCommandLineOfConfigFile(join(kok, "tsconfig.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
  const pr = ts.createProgram(liste, cfg.options);
  denetci = pr.getTypeChecker(); return pr;
}
function sabitTip(n) {
  if (!denetci) return false;
  const tip = denetci.getContextualType(n);
  if (!tip) return false;
  const parca = tip.isUnion() ? tip.types : [tip];
  return parca.some(x => x.isStringLiteral()) && !parca.some(x => x.flags & ts.TypeFlags.String);
}
function tara(p, pr) {
  const rel = relative(kok, p).replace(/\\/g, "/");
  const sf = pr.getSourceFile(p); const kaynak = sf.text;
  const sarilmamis = [], sarili = [];
  const gez = (n) => {
    // t("…") ve t`…` içindeki anahtar
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "_t" && n.arguments.length >= 1) {
      const a = n.arguments[0]; if (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) sarili.push(a.text);
    }
    if (ts.isTaggedTemplateExpression(n) && ts.isIdentifier(n.tag) && n.tag.text === "_t") sarili.push(anahtar(n.template));
    if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) && !ATLA.has(rel)) {
      const k = anahtar(n);
      if (metinMi(k) && !kodKonumu(n, sf) && !sabitTip(n)) sarilmamis.push({ n, k, satir: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 });
    }
    ts.forEachChild(n, gez);
  };
  gez(sf);
  return { rel, kaynak, sf, sarilmamis, sarili };
}

/** Düğümü t ile saran metin. Şablon ise içteki sarmalar da uygulanmış olmalı: içten dışa yazarız. */
function sar(kaynak, liste, sf) {
  // iç içe şablonlar: önce en içtekiler. Düzenlemeleri sondan başa uygula; dıştaki düzenleme içtekini kapsar,
  // bu yüzden kapsayan düğümleri ayrı ele al: dış düğümün metnini yeniden kurarken içtekilerin sarılmış hâlini kullan.
  const kumeler = liste.map(x => ({ ...x, bas: x.n.getStart(sf), son: x.n.getEnd() }));
  const icerik = (bas, son) => {
    let out = "", i = bas;
    for (const x of kumeler.filter(y => y.bas >= bas && y.son <= son && !(y.bas === bas && y.son === son)).sort((a, b) => a.bas - b.bas)) {
      if (x.bas < i) continue;                       // daha dıştakinin içinde, zaten yazıldı
      out += kaynak.slice(i, x.bas) + sarili(x); i = x.son;
    }
    return out + kaynak.slice(i, son);
  };
  const sarili = (x) => {
    const ic = icerik(x.bas, x.son);
    return ts.isTemplateExpression(x.n) || ts.isNoSubstitutionTemplateLiteral(x.n) ? `_t${ic}` : `_t(${ic})`;
  };
  return icerik(0, kaynak.length);
}

const arg = process.argv.slice(2);
const liste = dosyalar(SRC); const pr = program(liste);
const KOD_IKILI = [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken];
for (const p of liste) {
  const kodGez = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const q = n.parent;
      if ((ts.isBinaryExpression(q) && KOD_IKILI.includes(q.operatorToken.kind)) || ts.isCaseClause(q) || ts.isLiteralTypeNode(q) || (ts.isElementAccessExpression(q) && q.argumentExpression === n)
        || ((ts.isPropertyAssignment(q) || ts.isPropertySignature(q)) && q.name === n) || (ts.isCallExpression(q) && ts.isPropertyAccessExpression(q.expression) && ["includes", "has", "get", "indexOf"].includes(q.expression.name.text))) KOD_SET.add(n.text);
    }
    if ((ts.isPropertyAssignment(n) || ts.isPropertySignature(n)) && ts.isIdentifier(n.name)) KOD_SET.add(n.name.text);
    ts.forEachChild(n, kodGez);
  };
  kodGez(pr.getSourceFile(p));
}
const hepsi = liste.map(p => tara(p, pr));
if (arg.includes("--sar")) {
  let toplam = 0;
  for (const f of hepsi) {
    if (!f.sarilmamis.length) continue;
    let yeni = sar(f.kaynak, f.sarilmamis, f.sf);
    if (!/^import \{[^}]*\b_t\b[^}]*\} from /m.test(yeni)) {
      const yol = relative(join(kok, f.rel, ".."), join(SRC, "i18n")).replace(/\\/g, "/");
      const imp = `import { _t } from "${yol.startsWith(".") ? yol : "./" + yol}";\n`;
      // ilk yorum bloğundan sonra, ilk import'tan önce
      const m = yeni.match(/^(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\n)*/);
      const yer = m ? m[0].length : 0;
      yeni = yeni.slice(0, yer) + imp + yeni.slice(yer);
    }
    writeFileSync(join(kok, f.rel), yeni); toplam += f.sarilmamis.length;
    console.log(`${f.rel}: ${f.sarilmamis.length}`);
  }
  console.log(`sarıldı: ${toplam}`);
} else if (arg.includes("--denetle")) {
  const kalan = hepsi.flatMap(f => f.sarilmamis.map(x => `${f.rel}:${x.satir}  ${x.k.slice(0, 90)}`));
  if (kalan.length) { console.log(`Sarılmamış metin (${kalan.length}). _t("…") ile sar ya da satıra // dil:yok yaz:\n` + kalan.join("\n")); process.exit(1); }
  console.log("bütün metinler sarılı");
} else if (arg.includes("--kodlu")) {
  // metin gibi görünen ama başka yerde kimlik olarak da geçen dizgiler: elle bakılır
  for (const f of hepsi) f.sf.forEachChild(function g(n) { if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && KOD_IZ.has(n.text) && !ts.isLiteralTypeNode(n.parent)) console.log(`${f.rel}:${f.sf.getLineAndCharacterOfPosition(n.getStart(f.sf)).line + 1}\t${n.text}`); n.forEachChild(g); });
} else if (arg.includes("--liste")) {
  for (const f of hepsi) for (const x of f.sarilmamis) console.log(`${f.rel}:${x.satir}\t${x.k.slice(0, 120).replace(/\n/g, "⏎")}`);
} else {
  const anahtarlar = [...new Set(hepsi.flatMap(f => f.sarili))];
  const cfg = JSON.parse(readFileSync(join(SRC, "config/oyun-config.json"), "utf8"));
  const cfgMetin = [];
  const gezJ = (o) => { if (Array.isArray(o)) o.forEach(gezJ); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (["name", "desc", "effect"].includes(k) && typeof v === "string" && v.trim()) cfgMetin.push(v); else gezJ(v); } };
  gezJ(cfg);
  const tum = [...new Set([...anahtarlar, ...cfgMetin])];
  if (arg.includes("--cikar")) {
    writeFileSync(join(SRC, "i18n/anahtarlar.json"), JSON.stringify(tum.sort((a, b) => a.localeCompare(b, "tr")), null, 0).replace(/","/g, "\",\n\"") + "\n");
    console.log(`anahtar: ${tum.length}`);
  }
  const di = arg.indexOf("--eksik"); const dil = di >= 0 ? arg[di + 1] : "en";
  const yol = join(SRC, `i18n/${dil}.json`); const soz = existsSync(yol) ? JSON.parse(readFileSync(yol, "utf8")) : {};
  const eksik = tum.filter(k => !(k in soz));
  if (di >= 0 && arg.includes("--dosyali")) {
    // eksikleri ilk geçtikleri dosyaya göre grupla (çevirirken bağlam için); config metinleri "config" altında
    const es = new Set(eksik), out = {};
    for (const f of hepsi) for (const k of f.sarili) if (es.has(k)) { (out[f.rel] ??= []).push(k); es.delete(k); }
    if (es.size) out.config = [...es];
    console.log(JSON.stringify(out, null, 1));
  } else if (di >= 0) console.log(JSON.stringify(eksik, null, 1));
  else console.log(`${dil}: ${tum.length - eksik.length}/${tum.length} çevrildi, ${eksik.length} eksik`);
}
