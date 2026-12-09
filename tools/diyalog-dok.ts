// Bütün sahneleri ve diyalogları görev görev markdown olarak yazar: npx vite-node tools/diyalog-dok.ts > docs/diyaloglar.md
import { SCENES, SPEAKERS, type Beat } from "../src/content/scenes";
import { CHAPTERS } from "../src/content/story";
import { QUESTS } from "../src/content/world";

const kisi = (w: string) => SPEAKERS[w]?.name ?? w;
function beat(b: Beat, ind = ""): string[] {
  switch (b.t) {
    case "metin": return [`${ind}${b.voice === "anne" ? "*(Annenin yazısı)* " : ""}${b.text}`];
    case "soz": return [`${ind}**${kisi(b.who)}:** ${b.text}`];
    case "baslik": return [`${ind}### ▌${b.text}${b.sub ? " — " + b.sub : ""}`];
    case "incele": return [`${ind}> *Oyuncu bakınır: ${b.prompt}*`, ...b.spots.map(x => `${ind}> - **${x.label}:** ${x.text}`)];
    case "sec": return [`${ind}> **SEÇİM: ${b.prompt}**`, ...b.secenekler.flatMap(o => [`${ind}> - *${o.ad}*${o.gerek ? ` (şart: ${o.gerek})` : ""}`, ...o.sonra.flatMap(x => beat(x, ind + ">   "))])];
    case "sis": return [`${ind}> *(Ses oyunu: sisin içinde yönünü bul)*`];
    case "ad": return [`${ind}> *(Oyuncu adını yazar)*`];
    case "kavga": return [`${ind}> *(Oynanır: dağ yolunda kurtlarla kavga; kaç ve vur, kazanılmaz)*`];
    default: return [];
  }
}
const gosterildi = new Set<string>();
function sahne(id: string | undefined, baslik: string): string[] {
  if (!id || !SCENES[id]) return [];
  gosterildi.add(id);
  return [`#### ${baslik} (\`${id}\`)`, "", ...SCENES[id].beats.flatMap(b => beat(b)).map(l => l.startsWith(">") || l.startsWith("#") ? l : l + "  "), ""];
}
const out: string[] = ["# Gezgin Defteri — bütün diyaloglar", "", "Sahne sahne, görev görev. Bu dosya `tools/diyalog-dok.ts` ile üretilir (elle düzenleme).", ""];
for (const c of CHAPTERS) {
  out.push(`## ${c.title}`, "");
  for (const m of c.milestones) {
    out.push(`### ${m.title}${m.side ? " (yan hikâye)" : ""}`, "");
    const q = QUESTS.find(x => x.id === m.accept || (x.story && m.reached.toString().includes(`"${x.id}"`)));
    const qs = QUESTS.filter(x => m.reached.toString().includes(`"${x.id}"`));
    for (const x of qs) {
      out.push(`**Görev: ${x.title}** — ${npcAd(x.giverNpc)}`, `> ${x.text}`, "");
      if (x.before) out.push(...sahne(x.before, "Savaştan önce"));
      if (x.scene) out.push(...sahne(x.scene, "Görev sahnesi"));
      if (x.afterText) out.push(`*Bittiğinde:* ${x.afterText}`, "");
    }
    void q;
    out.push(...sahne(m.scene && SCENES[m.scene] ? m.scene : undefined, "Hikâye sahnesi"));
    if (m.scene === "e_sonra") for (const id of ["e_sonra_ertele", "e_sonra_hesap", "e_sonra_yay"]) out.push(...sahne(id, "Sonuç (seçime göre)"));
    out.push(`*Defter sayfası:* ${m.text}`, "");
  }
}
const kalan = Object.keys(SCENES).filter(id => !gosterildi.has(id));
if (kalan.length) { out.push("## Diğer sahneler", ""); for (const id of kalan) out.push(...sahne(id, id)); }
function npcAd(id: string) { return SPEAKERS[id]?.name ?? id; }
console.log(out.join("\n"));
