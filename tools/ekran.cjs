// Ekran aracı: oyunu telefon boyutunda açıp bir durum kurar, ekran görüntüsü alır ve ölçümleri JSON olarak yazar.
// Kullanım: node tools/ekran.cjs harabe [--site koru_kule] [--seviye 1] [--px 60] [--kurt 3] [--nesne barut:66,avize:58]
//             [--serit ates:76,yag:46] [--yatay] [--bekle 800] [--cikti /tmp/x.png] [--js "n.hp=1"]
//           node tools/ekran.cjs baslik [--cikti x.png]
// Geliştirme sunucusu (5199) kapalıysa kendisi başlatır ve işi bitince kapatır. Başlık ekranı kaldırılır.
const { chromium, devices } = require("playwright"); const { spawn } = require("child_process"); const http = require("http"); const path = require("path");
const a = process.argv.slice(2); const sahne = a[0] || "harabe";
const arg = (ad, varsayilan) => { const i = a.indexOf("--" + ad); return i >= 0 && a[i + 1] !== undefined && !a[i + 1].startsWith("--") ? a[i + 1] : varsayilan; };
const var_ = (ad) => a.includes("--" + ad); const PORT = 5199, URL = `http://127.0.0.1:${PORT}`;
const ayakta = () => new Promise((r) => { http.get(URL, () => r(true)).on("error", () => r(false)); });
(async () => {
  let sunucu = null;
  if (!(await ayakta())) { sunucu = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1"], { cwd: path.join(__dirname, ".."), stdio: "ignore" }); for (let i = 0; i < 40 && !(await ayakta()); i++) await new Promise((r) => setTimeout(r, 500)); }
  const b = await chromium.launch(); const cikti = arg("cikti", "/tmp/ekran.png"); const hatalar = [];
  try {
    const c = await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1 }); const p = await c.newPage();
    if (var_("yatay")) await p.setViewportSize({ width: 915, height: 412 });
    p.on("pageerror", (e) => hatalar.push(e.message)); p.on("console", (m) => { if (m.type() === "error") hatalar.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll(".title-screen,.intro,.scene").forEach((e) => e.remove()));
    let olcum = {};
    if (sahne === "harabe") {
      const secenek = { site: arg("site", "koru_kule"), seviye: +arg("seviye", 1) };
      await p.evaluate(async (o) => {
        const { config } = await import("/src/engine/config.ts"); const st = await import("/src/engine/state.ts"); const sc = await import("/src/engine/scavenge.ts"); const sv = await import("/src/ui/scav-view.ts");
        const s = st.newGame(config, 4); s.quests.kurt = { status: "bitti", count: 1 }; s.location = "koru"; s.energy = 90; s.inventory.ok = 9; s.equipped.bow = "av_yayi"; s.inventory.av_yayi = 1;
        if (o.seviye > 1) sc.harabeSave(s, o.site).level = o.seviye;
        sv.openScav(config, s, o.site, () => {}, () => {}, { kind: "yumruk", bow: true });
      }, secenek);
      await p.waitForTimeout(600);
      const kurt = +arg("kurt", 0), px = arg("px", null), nesne = arg("nesne", ""), serit = arg("serit", ""), js = arg("js", "");
      await p.evaluate(({ kurt, px, nesne, serit, js }) => {
        const n = window.__scav; n.raidT = 999; n.hp = n.maxHp = 1e6; n.atkCd = 1e9; if (px !== null) n.px = +px; n.foes = n.foes.filter((f) => !f.idle);
        const liste = (t) => t.split(",").filter(Boolean).map((x) => x.split(":")); let id = 1;
        if (nesne) n.objs = liste(nesne).map(([k, x]) => ({ id: id++, kind: k, x: +x, floor: n.floor }));
        if (serit) n.zones = liste(serit).map(([k, x]) => ({ id: id++, kind: k, x: +x, floor: n.floor, r: 7, t: 99 }));
        for (let i = 0; i < kurt; i++) n.foes.push({ id: 900 + i, def: "kurt", x: n.px + 12 + i * 6, floor: n.floor, hp: 1e6, max: 1e6, speed: 0, dmg: 0, cd: 99, human: false, climbT: 0, toFloor: 0, hitT: 0, root: 0, slow: 0, burn: 0 });
        if (js) new Function("n", js)(n);
      }, { kurt, px, nesne, serit, js });
      await p.waitForTimeout(+arg("bekle", 800));
      olcum = await p.evaluate(() => { const n = window.__scav; const e = window.__scavPos ? window.__scavPos() : null; return { px: n.px, kat: n.floor, can: Math.round(n.hp), dusman: n.foes.length, nesneler: n.objs.map((o) => `${o.kind}@${Math.round(o.x)}${o.gone ? "(yok)" : ""}`), seritler: n.zones.map((z) => `${z.kind}@${Math.round(z.x)}`), ekranda_oyuncu: e ? { x: Math.round(e.x), y: Math.round(e.y) } : null, genislik: innerWidth, yukseklik: innerHeight }; });
    } else if (sahne !== "baslik") throw new Error("bilinmeyen sahne: " + sahne);
    await p.screenshot({ path: cikti });
    console.log(JSON.stringify({ goruntu: cikti, ...olcum, hata: hatalar.slice(0, 3) }));
  } finally { await b.close(); if (sunucu) sunucu.kill(); }
})().catch((e) => { console.error("HATA:", e.message); process.exit(1); });
