// Kod haritası: src/ altındaki her dosyanın görevi (ilk yorum satırları) ve dışa aktardığı adlar (satır numarasıyla) → docs/harita.md.
// Kullanım: node tools/harita.mjs   (--kontrol: dosya güncel değilse hata verir)
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
const kok = new URL("..", import.meta.url).pathname; const src = join(kok, "src");
const dosyalar = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? dosyalar(p) : p.endsWith(".ts") ? [p] : []; }).sort();
const gruplar = new Map();
for (const p of dosyalar(src)) {
  const satirlar = readFileSync(p, "utf8").split("\n"); const rel = relative(kok, p).replace(/\\/g, "/");
  const gorev = []; for (const s of satirlar.slice(0, 8)) { if (s.startsWith("//")) gorev.push(s.replace(/^\/\/\s?/, "").trim()); else if (gorev.length || s.trim()) break; }
  const adlar = []; satirlar.forEach((s, i) => { const m = s.match(/^export\s+(?:async\s+)?(function|const|class|interface|type|enum)\s+([A-Za-z0-9_]+)/); if (m) adlar.push(`${m[2]}:${i + 1}`); });
  const dir = rel.split("/").slice(0, -1).join("/"); if (!gruplar.has(dir)) gruplar.set(dir, []);
  gruplar.get(dir).push({ rel, satir: satirlar.length, gorev: gorev.join(" ").slice(0, 160), adlar });
}
let md = "# Kod haritası\n\nOtomatik üretilir: `node tools/harita.mjs`. Elle düzenleme. Dosya, satır sayısı, görevi (dosyanın ilk yorumu) ve dışa aktardığı adlar (`ad:satır`).\n";
for (const [dir, liste] of gruplar) {
  md += `\n## ${dir}\n`;
  for (const f of liste) md += `\n- **${f.rel.split("/").pop()}** (${f.satir} satır)${f.gorev ? ` — ${f.gorev}` : ""}${f.adlar.length ? `\n  ${f.adlar.slice(0, 40).join(", ")}${f.adlar.length > 40 ? ` … (+${f.adlar.length - 40})` : ""}` : ""}`;
  md += "\n";
}
const hedef = join(kok, "docs/harita.md");
if (process.argv.includes("--kontrol")) { let eski = ""; try { eski = readFileSync(hedef, "utf8"); } catch {} if (eski !== md) { console.error("docs/harita.md güncel değil: node tools/harita.mjs"); process.exit(1); } console.log("harita güncel"); }
else { writeFileSync(hedef, md); console.log(`docs/harita.md yazıldı · ${[...gruplar.values()].flat().length} dosya · ${md.length} karakter`); }
