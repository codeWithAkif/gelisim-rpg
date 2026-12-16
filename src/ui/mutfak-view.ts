// Yemek yapma mini oyunu: tarifin adımları sırayla oynanır (doğra, yoğur, aç, ekle, kavur, karıştır, kaynat, çevir).
// Her adım gerçek işin hareketidir; puanlar engine/yemek-oyun.ts'te. Sonuç 0–1 (yemeğin kalitesi), vazgeçilirse -1.
import { _t } from "../i18n";
import { sfx, buzz } from "./feel";
import { GAME_ITEMS } from "../content/world";
import type { Tarif, Adim } from "../content/yemek";
import { dograPuan, yogurPuan, acPuan, YIRTIK, eklePuan, aralikPuan, karistirPuan, kavurPuan, KAVUR, kavurIlerle, yuzPuan, yemekPuani } from "../engine/yemek-oyun";
import { kaliteAdi } from "../engine/yemek";

interface Ink { ink: string; soft: string; red: string; green: string; blue: string; paper: string; paper2: string }
interface Adimci { hint: string; /** başlayınca ipucu gizlenir (ezber) */ gizle?: boolean; frame(t: number, g: CanvasRenderingContext2D): boolean; down?(x: number, y: number, t: number): void; move?(x: number, y: number, t: number): void; up?(t: number): void; score(): number }
const TAU = Math.PI * 2;
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const ad = (id: string) => GAME_ITEMS[id]?.name ?? id;
const RENK: Record<string, string> = { et: "#B8483A", kuzu: "#D97A6A", sogan: "#E8D8B0", isirgan: "#5E8A45", tereyag: "#F2D873", un: "#F4F0E6", yogurt: "#F6F1E4", peynir: "#F2DA8C", yumurta: "#F4ECD8", salca: "#B8341E", mercimek: "#D97A3A", bulgur: "#C9984A", nohut: "#E2C27A", pirinc: "#F6F2E8", sut: "#FBF8F0", bal: "#E8A22A", pekmez: "#6B3A2A", ceviz: "#B88A5A", tarhana: "#D8A65A", nane: "#6E9A55", bugday: "#D9B46A" };
const renk = (id: string) => RENK[id] ?? "#C9B38A";
/** Renk karışımı (a→b, k 0–1). */
function karis(a: string, b: string, k: number) {
  const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, k)))).join(",")})`;
}
function pop(g: CanvasRenderingContext2D, pops: { text: string; x: number; y: number; t: number; color: string }[], now: number) {
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; const a = (now - p.t) / 700; if (a > 1) { pops.splice(i, 1); continue; }
    g.globalAlpha = 1 - a; g.fillStyle = p.color; g.font = "700 24px Caveat, cursive"; g.textAlign = "center"; g.fillText(p.text, p.x, p.y - a * 26); g.globalAlpha = 1; }
}
const sayac = (g: CanvasRenderingContext2D, c: Ink, S: number, text: string) => { g.fillStyle = c.soft; g.font = "17px Alegreya, serif"; g.textAlign = "center"; g.fillText(text, S / 2, S - 10); };
const kalan = (D: number, t: number) => _t`${Math.max(0, Math.ceil((D - t) / 1000))} sn`;
function kazan(g: CanvasRenderingContext2D, c: Ink, S: number, ic: string, y = S * 0.42) {
  g.fillStyle = "#B8703A"; g.strokeStyle = c.ink; g.lineWidth = 2;
  g.beginPath(); g.moveTo(S * 0.2, y); g.lineTo(S * 0.8, y); g.lineTo(S * 0.74, y + S * 0.3); g.lineTo(S * 0.26, y + S * 0.3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = ic; g.beginPath(); g.ellipse(S / 2, y, S * 0.3, S * 0.07, 0, 0, TAU); g.fill(); g.stroke();
}
function atesCiz(g: CanvasRenderingContext2D, S: number, h: number, now: number, y = S * 0.8) {
  for (let i = 0; i < 7; i++) { const x = S * 0.3 + i * S * 0.067; const boy = (10 + h * 40) * (0.7 + 0.3 * Math.sin(now / 90 + i * 1.7));
    g.fillStyle = `rgba(240,${110 + h * 90},40,.85)`; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x, y - boy * 1.3, x + 7, y); g.fill(); }
}

/* ---------- doğra: bıçak işaretin üstüne gelince dokun ---------- */
function dogra(S: number, c: Ink, ease: number, malz: string): Adimci {
  const N = 6, x0 = S * 0.12, x1 = S * 0.88, y = S * 0.5, D = 5600 - ease * 1200, tol = 7 + ease * 18;
  const isaret = Array.from({ length: N }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / N); const alindi = new Set<number>();
  const sapma: number[] = []; const kesik: number[] = []; let fazla = 0; let bicak = x0; const pops: Parameters<typeof pop>[1] = [];
  return {
    hint: _t`${ad(malz)}: bıçak kesik çizgisinin üstüne gelince dokun. Eşit doğra.`,
    frame(t, g) {
      bicak = x0 + (x1 - x0 + 30) * Math.min(1, t / D);
      g.fillStyle = "#C9A06A"; g.strokeStyle = c.ink; g.lineWidth = 2; g.fillRect(S * 0.06, y - 50, S * 0.88, 100); g.strokeRect(S * 0.06, y - 50, S * 0.88, 100);
      g.fillStyle = renk(malz); g.beginPath(); g.ellipse(S / 2, y, (x1 - x0) / 2, 26, 0, 0, TAU); g.fill(); g.stroke();
      g.setLineDash([4, 4]); g.strokeStyle = c.soft; for (const [i, x] of isaret.entries()) if (!alindi.has(i)) { g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y + 30); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = c.ink; g.lineWidth = 2.5; for (const x of kesik) { g.beginPath(); g.moveTo(x, y - 28); g.lineTo(x, y + 28); g.stroke(); }
      g.fillStyle = "#C9CDD1"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bicak, y - 40); g.lineTo(bicak - 8, y - 110); g.lineTo(bicak + 10, y - 110); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#6B5235"; g.fillRect(bicak - 6, y - 140, 14, 32);
      pop(g, pops, t); sayac(g, c, S, _t`${kesik.length} / ${N} kesik`);
      return bicak >= x1 + 25;
    },
    down(_x, _y, t) {
      let en = -1, d = 1e9; isaret.forEach((x, i) => { if (!alindi.has(i) && Math.abs(x - bicak) < d) { d = Math.abs(x - bicak); en = i; } });
      kesik.push(bicak); sfx("thunk"); buzz("light");
      if (en < 0 || d > tol * 3) { fazla++; pops.push({ text: _t("Eğri"), x: bicak, y: y - 60, t, color: c.red }); return; }
      alindi.add(en); sapma.push(d); pops.push({ text: d <= tol ? _t("Düzgün") : _t("Biraz kaydı"), x: bicak, y: y - 60, t, color: d <= tol ? c.green : c.blue });
    },
    score: () => dograPuan([...sapma, ...Array(fazla).fill(1e3)], N, tol),
  };
}

/* ---------- yoğur: hamura bastırıp aşağı it ---------- */
function yogur(S: number, c: Ink, ease: number, ne: string): Adimci {
  const hedef = Math.max(6, 10 - Math.round(ease * 10)), D = 8000; let iyi = 0, kotu = 0; let bas: { x: number; y: number; t: number } | null = null; let ezik = 0; const pops: Parameters<typeof pop>[1] = [];
  return {
    hint: _t`${ne}: parmağını hamura koy, aşağı doğru bastırarak it. Çok hızlı dokunursan hamur yapışır.`,
    frame(t, g) {
      ezik = Math.max(0, ezik - 0.04);
      g.fillStyle = "#C9A06A"; g.strokeStyle = c.ink; g.lineWidth = 2; g.fillRect(S * 0.08, S * 0.6, S * 0.84, S * 0.2); g.strokeRect(S * 0.08, S * 0.6, S * 0.84, S * 0.2);
      const k = Math.min(1, iyi / hedef);
      g.fillStyle = karis("#E8D4A8", "#F4E8CC", k); g.beginPath(); g.ellipse(S / 2, S * 0.6 - 30 + ezik * 14, S * 0.22 + ezik * 30, 46 - ezik * 16, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = c.paper2; g.fillRect(S * 0.2, S * 0.18, S * 0.6, 12); g.fillStyle = c.green; g.fillRect(S * 0.2, S * 0.18, S * 0.6 * k, 12); g.strokeStyle = c.ink; g.strokeRect(S * 0.2, S * 0.18, S * 0.6, 12);
      g.fillStyle = c.soft; g.font = "16px Caveat, cursive"; g.textAlign = "center"; g.fillText(_t("kıvam"), S / 2, S * 0.16);
      pop(g, pops, t); sayac(g, c, S, _t`${iyi} / ${hedef} · ${kalan(D, t)}`);
      return t >= D || iyi >= hedef;
    },
    down(x, y, t) { bas = { x, y, t }; },
    up(t) {
      if (!bas) return; const b = bas; bas = null;
      if (t - b.t < 60) { kotu++; sfx("bad"); pops.push({ text: _t("Yapıştı"), x: S / 2, y: S * 0.4, t, color: c.red }); return; }
      ezik = 1; iyi++; sfx("thunk"); buzz("light");
    },
    move(x, y, t) { if (bas && y - bas.y > 50 && t - bas.t >= 60) { bas = null; ezik = 1; iyi++; sfx("thunk"); buzz("light"); } },
    score: () => yogurPuan(iyi, kotu, hedef),
  };
}

/* ---------- aç: oklavayı yufkanın üstünde ileri geri yuvarla; çizgiye varınca dur ---------- */
function ac(S: number, c: Ink, ease: number, ne: string): Adimci {
  const hedef = S * 0.36, D = 10000; let r = S * 0.14; let son: { x: number; y: number } | null = null; let bitti = false; let oy = S / 2;
  const btn = { x: S * 0.3, y: S * 0.83, w: S * 0.4, h: 30 };
  return {
    hint: _t`${ne}: parmağınla oklavayı sağa sola yuvarla. Yufka kesik çizgiye varınca "Tamam"a bas; fazla açarsan yırtılır.`,
    frame(t, g) {
      g.fillStyle = "#C9A06A"; g.strokeStyle = c.ink; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S * 0.45, S * 0.44, 0, TAU); g.fill(); g.stroke();
      g.setLineDash([5, 5]); g.strokeStyle = c.green; g.beginPath(); g.arc(S / 2, S * 0.45, hedef, 0, TAU); g.stroke(); g.setLineDash([]);
      const yirtik = r >= hedef * YIRTIK; g.strokeStyle = c.ink; g.fillStyle = "#F1E3C0";
      g.beginPath(); g.arc(S / 2, S * 0.45, r, 0, TAU); g.fill(); g.stroke();
      if (yirtik) { g.strokeStyle = c.red; g.lineWidth = 3; g.beginPath(); g.moveTo(S / 2 - 20, S * 0.45 - 30); g.lineTo(S / 2 + 6, S * 0.45); g.lineTo(S / 2 - 10, S * 0.45 + 30); g.stroke(); }
      g.fillStyle = "#B88A5A"; g.strokeStyle = c.ink; g.lineWidth = 2; g.fillRect(S * 0.1, oy - 9, S * 0.8, 18); g.strokeRect(S * 0.1, oy - 9, S * 0.8, 18);
      g.fillStyle = c.ink; g.fillRect(btn.x, btn.y, btn.w, btn.h); g.fillStyle = c.paper; g.font = "20px Caveat, cursive"; g.textAlign = "center"; g.fillText(_t("Tamam"), S / 2, btn.y + 21);
      sayac(g, c, S, kalan(D, t));
      if (yirtik && !bitti) { bitti = true; sfx("bad"); buzz("medium"); }
      return bitti || t >= D;
    },
    down(x, y) { if (x > btn.x && x < btn.x + btn.w && y > btn.y && y < btn.y + btn.h) { bitti = true; sfx("tap"); return; } son = { x, y }; oy = y; },
    move(x, y) { if (!son) return; r += Math.abs(x - son.x) * 0.018 * (S * 0.3 / r); oy = y; son = { x, y }; },
    up() { son = null; },
    score: () => acPuan(r, hedef),
  };
}

/* ---------- ekle: malzemeleri tarifteki sırayla kazana at ---------- */
function ekle(S: number, c: Ink, _ease: number, sira: string[], kap: string): Adimci {
  const D = 12000; const karisik = [...sira].sort(() => rnd() - 0.5); let i = 0, yanlis = 0; const atilan: { id: string; t: number }[] = []; const pops: Parameters<typeof pop>[1] = [];
  const yer = karisik.map((id, k) => ({ id, x: S * (0.25 + (k % 2) * 0.5), y: S * (0.72 + Math.floor(k / 2) * 0.12) }));
  return {
    hint: _t`Sıra: ${sira.map(ad).join(" → ")}. Aklında tut; başlayınca yazı silinir.`, gizle: true,
    frame(t, g) {
      if (kap === "kazan") kazan(g, c, S, "#D9C29A", S * 0.2);
      else { g.fillStyle = "#4A4A4E"; g.strokeStyle = c.ink; g.lineWidth = 2; g.beginPath(); g.ellipse(S / 2, S * 0.28, S * 0.34, S * 0.11, 0, 0, TAU); g.fill(); g.stroke();
        if (kap === "tava") { g.strokeStyle = "#6B5235"; g.lineWidth = 8; g.beginPath(); g.moveTo(S * 0.84, S * 0.28); g.lineTo(S * 0.98, S * 0.2); g.stroke(); g.lineWidth = 1.5; } }
      for (const a of atilan) { const k = Math.min(1, (t - a.t) / 400); g.fillStyle = renk(a.id); g.beginPath(); g.arc(S / 2 + (atilan.indexOf(a) - 1) * 22, S * 0.24 - 40 + k * 40, 10, 0, TAU); g.fill(); }
      for (const y of yer) { if (atilan.some(a => a.id === y.id)) continue;
        g.fillStyle = renk(y.id); g.strokeStyle = c.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(y.x - 50, y.y, 14, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = c.ink; g.font = "18px Alegreya, serif"; g.textAlign = "left"; g.fillText(ad(y.id), y.x - 30, y.y + 6); }
      pop(g, pops, t); sayac(g, c, S, _t`${i} / ${sira.length} · ${kalan(D, t)}`);
      return i >= sira.length || t >= D;
    },
    down(x, y, t) {
      const h = yer.find(p => !atilan.some(a => a.id === p.id) && Math.abs(p.x - x) < S * 0.24 && Math.abs(p.y - y) < S * 0.055); if (!h) return;
      if (h.id === sira[i]) { atilan.push({ id: h.id, t }); i++; sfx("splash"); }
      else { yanlis++; sfx("bad"); buzz("light"); pops.push({ text: _t("Sırası değil"), x: S / 2, y: S * 0.55, t, color: c.red }); }
    },
    score() { return eklePuan(yanlis + (sira.length - i), sira.length); },
  };
}

/* ---------- kavur: tavadaki parçaları çevir; karıştırmazsan dibi yanar ---------- */
function kavur(S: number, c: Ink, ease: number, ne: string, malz: string): Adimci {
  const D = KAVUR.sure, n = KAVUR.n, sinir = KAVUR.sinir(ease); const cx = S / 2, cy = S * 0.48, R = S * 0.34;   // kural engine/yemek-oyun.ts
  const p = Array.from({ length: n }, () => { const a = rnd() * TAU, d = rnd() * R * 0.8; return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, pis: 0, son: 0 }; });
  let last = 0;
  return {
    hint: _t`${ne}: parmağınla tavanın içinde dolaş, parçaları çevir. Uzun süre dokunulmayan parça yanar.`,
    frame(t, g) {
      const dt = last ? Math.min(50, t - last) : 16; last = t;
      for (const q of p) q.pis = kavurIlerle(q.pis, dt, t - q.son > sinir);
      atesCiz(g, S, 0.6, t, S * 0.9);
      g.fillStyle = "#4A4A4E"; g.strokeStyle = c.ink; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = "#6B5235"; g.lineWidth = 8; g.beginPath(); g.moveTo(cx + R, cy); g.lineTo(S * 0.98, cy - 30); g.stroke(); g.lineWidth = 1.5;
      for (const q of p) { g.fillStyle = q.pis > 0.95 ? "#2A1A12" : karis(renk(malz), "#A8622A", q.pis / 0.8); g.strokeStyle = c.ink; g.beginPath(); g.arc(q.x, q.y, 11, 0, TAU); g.fill(); g.stroke();
        if (t - q.son > sinir) { g.fillStyle = "rgba(90,90,90,.5)"; g.beginPath(); g.arc(q.x + 4, q.y - 16 - (t / 30) % 10, 4, 0, TAU); g.fill(); } }
      sayac(g, c, S, kalan(D, t));
      return t >= D;
    },
    move(x, y, t) { for (const q of p) { const d = Math.hypot(q.x - x, q.y - y); if (d < 46) { const a = Math.atan2(q.y - y, q.x - x); q.x += Math.cos(a) * 6; q.y += Math.sin(a) * 6; const r = Math.hypot(q.x - cx, q.y - cy); if (r > R - 12) { q.x = cx + (q.x - cx) * (R - 12) / r; q.y = cy + (q.y - cy) * (R - 12) / r; } if (t - q.son > 200) sfx("tap"); q.son = t; } } },
    down(x, y, t) { this.move!(x, y, t); },
    score: () => kavurPuan(p.filter(q => q.pis >= 0.5 && q.pis <= 0.95).length, p.filter(q => q.pis > 0.95).length, n),
  };
}

/* ---------- karıştır: kazanda daire çiz; ne yavaş ne hızlı ---------- */
function karistir(S: number, c: Ink, ease: number, ne: string, tekYon: boolean): Adimci {
  const D = 7000, lo = 2.2 - ease * 1.5, hi = 7 + ease * 4; const cx = S / 2, cy = S * 0.5;
  let son: { a: number; t: number } | null = null; let w = 0, wt = 0, aci = 0, icinde = 0, last = 0, donus = 0, yon = 0; const pops: Parameters<typeof pop>[1] = [];
  return {
    hint: tekYon ? _t`${ne}: kazanın içinde hep aynı yöne daire çiz. Yön değiştirirsen yoğurt kesilir.` : _t`${ne}: kazanın içinde daire çiz; çok yavaş dibi tutar, çok hızlı taşar.`,
    frame(t, g) {
      const dt = last ? Math.min(50, t - last) : 16; last = t;
      if (t - wt > 160) w *= 0.85;
      const aw = Math.abs(w); if (aw >= lo && aw <= hi) icinde += dt;
      aci += w * dt / 1000;
      kazan(g, c, S, "#E6CC92", S * 0.35);
      g.strokeStyle = "rgba(120,80,40,.6)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(cx, S * 0.35, S * (0.08 + i * 0.07), S * (0.02 + i * 0.016), 0, aci + i, aci + i + 2.4); g.stroke(); }
      g.strokeStyle = "#6B5235"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + Math.cos(aci) * S * 0.2, S * 0.35 + Math.sin(aci) * S * 0.04); g.lineTo(cx + Math.cos(aci) * S * 0.12, S * 0.12); g.stroke(); g.lineWidth = 1.5;
      // hız göstergesi
      const gx = S * 0.15, gw = S * 0.7, gy = S * 0.78, mx = 12; g.fillStyle = c.paper2; g.fillRect(gx, gy, gw, 12);
      g.fillStyle = "rgba(60,140,60,.35)"; g.fillRect(gx + gw * lo / mx, gy, gw * (Math.min(mx, hi) - lo) / mx, 12);
      g.fillStyle = aw < lo ? c.blue : aw > hi ? c.red : c.green; g.fillRect(gx + gw * Math.min(1, aw / mx) - 3, gy - 4, 6, 20); g.strokeStyle = c.ink; g.strokeRect(gx, gy, gw, 12);
      g.fillStyle = c.soft; g.font = "15px Caveat, cursive"; g.textAlign = "left"; g.fillText(_t("yavaş"), gx, gy - 6); g.textAlign = "right"; g.fillText(_t("taşar"), gx + gw, gy - 6);
      pop(g, pops, t); sayac(g, c, S, kalan(D, t));
      return t >= D;
    },
    down(x, y, t) { son = { a: Math.atan2(y - cy, x - cx), t }; },
    move(x, y, t) {
      if (!son) return; const a = Math.atan2(y - cy, x - cx); let da = a - son.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
      const dt = Math.max(1, t - son.t); const nw = da / dt * 1000; w = w * 0.6 + nw * 0.4; wt = t; son = { a, t };
      const s = Math.abs(w) > 1 ? Math.sign(w) : 0; if (s && yon && s !== yon) { donus++; if (tekYon) { sfx("bad"); pops.push({ text: _t("Kesiliyor!"), x: S / 2, y: S * 0.62, t, color: c.red }); } } if (s) yon = s;
    },
    up() { son = null; },
    score: () => karistirPuan(icinde, D, donus, tekYon),
  };
}

/* ---------- kaynat: ateşi aralıkta tut (bas: körükle, bırak: kıs) ---------- */
function kaynat(S: number, c: Ink, ease: number, ne: string, ates: [number, number]): Adimci {
  const D = 7000, lo = ates[0] - ease * 0.1, hi = ates[1] + ease * 0.1; let h = 0.2, bas = false, icinde = 0, last = 0;
  return {
    hint: _t`${ne}: ekrana basılı tut, ateş harlansın; bırak, kısılsın. İbreyi yeşil aralıkta tut.`,
    frame(t, g) {
      const dt = last ? Math.min(50, t - last) : 16; last = t;
      h = Math.max(0, Math.min(1, h + (bas ? 0.38 : -0.26) * dt / 1000 + Math.sin(t / 600) * 0.0006 * dt));
      if (h >= lo && h <= hi) icinde += dt;
      atesCiz(g, S, h, t); kazan(g, c, S, "#D9B48A");
      const kab = Math.round(h * 14); for (let i = 0; i < kab; i++) { g.strokeStyle = c.ink; g.fillStyle = c.paper; g.beginPath(); g.arc(S * 0.3 + ((i * 37 + t / 20) % (S * 0.4)), S * 0.42 - 4 - ((t / 6 + i * 13) % 14), 3 + (i % 3), 0, TAU); g.fill(); g.stroke(); }
      const bx = S * 0.9, by = S * 0.15, bh = S * 0.6; g.fillStyle = c.paper2; g.fillRect(bx - 8, by, 16, bh);
      g.fillStyle = "rgba(60,140,60,.4)"; g.fillRect(bx - 8, by + bh * (1 - hi), 16, bh * (hi - lo));
      g.fillStyle = h < lo ? c.blue : h > hi ? c.red : c.green; g.fillRect(bx - 12, by + bh * (1 - h) - 3, 24, 6); g.strokeStyle = c.ink; g.strokeRect(bx - 8, by, 16, bh);
      g.fillStyle = c.soft; g.font = "15px Caveat, cursive"; g.textAlign = "center"; g.fillText(h > hi ? _t("taşıyor") : h < lo ? _t("kaynamıyor") : _t("tıkır tıkır"), S / 2, S * 0.12);
      sayac(g, c, S, kalan(D, t));
      return t >= D;
    },
    down() { bas = true; sfx("fire"); }, up() { bas = false; },
    score: () => aralikPuan(icinde, D),
  };
}

/* ---------- çevir: sacda kızarınca çevir ---------- */
function cevir(S: number, c: Ink, ease: number, ne: string, yuz: number): Adimci {
  const sonuc: number[] = []; let renkV = 0, hiz = 0.85 + rnd() * 0.35, last = 0, ucus = -1e9; const pops: Parameters<typeof pop>[1] = [];
  const cevir1 = (t: number) => { const q = yuzPuan(renkV, ease); sonuc.push(q); pops.push({ text: q >= 0.95 ? _t("Altın gibi") : renkV < 0.55 ? _t("Çiğ kaldı") : renkV > 0.75 ? _t("Yandı") : _t("İyi"), x: S / 2, y: S * 0.3, t, color: q >= 0.95 ? c.green : q >= 0.5 ? c.blue : c.red });
    sfx(q >= 0.5 ? "good" : "bad"); renkV = 0; hiz = 0.85 + rnd() * 0.35; ucus = t; };
  return {
    hint: _t`${ne}: hamur kabarıp altın rengine dönünce dokun, çevir. Erken çevirirsen çiğ, geç kalırsan yanar.`,
    frame(t, g) {
      const dt = last ? Math.min(50, t - last) : 16; last = t;
      if (t - ucus > 350) renkV = Math.min(1.05, renkV + dt / 3600 * hiz);
      if (renkV >= 1.05) cevir1(t);
      atesCiz(g, S, 0.55, t, S * 0.85);
      g.fillStyle = "#5A5A5E"; g.strokeStyle = c.ink; g.lineWidth = 2; g.beginPath(); g.ellipse(S / 2, S * 0.62, S * 0.42, S * 0.12, 0, Math.PI, TAU); g.fill(); g.stroke();
      const k = t - ucus < 350 ? (t - ucus) / 350 : 1; const yy = S * 0.55 - Math.sin(k * Math.PI) * 60; const ry = S * 0.06 * Math.abs(Math.cos(k * Math.PI));
      const col = renkV < 0.6 ? karis("#F1E3C0", "#D9A050", renkV / 0.6) : karis("#D9A050", "#3A2416", (renkV - 0.6) / 0.45);
      g.fillStyle = col; g.beginPath(); g.ellipse(S / 2, yy, S * 0.3, Math.max(3, ry), 0, 0, TAU); g.fill(); g.stroke();
      if (renkV > 0.4) { g.fillStyle = "rgba(120,70,20,.5)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(S / 2 - S * 0.2 + i * S * 0.08, yy + (i % 2 ? -4 : 3), 3, 0, TAU); g.fill(); } }
      pop(g, pops, t); sayac(g, c, S, _t`${Math.min(yuz, sonuc.length + 1)}. yüz / ${yuz}`);
      return sonuc.length >= yuz && t - ucus > 500;
    },
    down(_x, _y, t) { if (t - ucus < 400 || sonuc.length >= yuz) return; cevir1(t); buzz("light"); },
    score: () => sonuc.length ? sonuc.reduce((a, b) => a + b, 0) / yuz : 0,
  };
}


/* ---------- nasıl yapılır: her adımdan önce, oyun beklerken okunur ---------- */
type Jest = "dokun" | "bastut" | "daire" | "surukle" | "it" | "sira" | "gezdir";
interface Nasil { jest: Jest; gorur: string; yap: string; dikkat: string }
export function nasilYapilir(a: Adim, t: Tarif): Nasil {
  const ilk = ad(a.malz?.[0] ?? Object.keys(t.malzeme)[0]);
  switch (a.tur) {
    case "dogra": return { jest: "dokun", gorur: _t`${ilk} tahtada; bıçak soldan sağa kendiliğinden kayar.`, yap: _t("Bıçak kesik çizgilerden birinin tam üstüne gelince ekrana dokun: bir dilim keser. Altı kesik var."), dikkat: _t("Çizgiden uzakta dokunursan dilim eğri olur; boşa dokunmak da puan götürür.") };
    case "yogur": return { jest: "it", gorur: _t("Hamur tezgâhta; üstteki çubuk kıvamı gösterir."), yap: _t("Parmağını hamura koy, aşağı doğru kaydırıp kaldır. Her itiş kıvamı artırır; çubuk dolunca biter."), dikkat: _t("Hızlı hızlı dokunup bırakma: hamur yapışır. Sakin, ritimli it.") };
    case "ac": return { jest: "surukle", gorur: _t("Yufka ortada, oklava üstünde; yeşil kesik daire olması gereken boyut."), yap: _t("Parmağını sağa sola sürükle: yufka büyür. Kenarı yeşil çizgiye varınca alttaki Tamam'a dokun."), dikkat: _t("Çizgiyi çok geçersen yufka yırtılır; erken bırakırsan küçük kalır.") };
    case "ekle": return { jest: "sira", gorur: _t`Doğru sıra: ${(a.malz ?? Object.keys(t.malzeme)).map(ad).join(" → ")}.`, yap: _t("Bu sırayı aklında tut. Başlayınca yazı kaybolur; malzemelerin adına bu sırayla dokun."), dikkat: _t("Sırası gelmeyen malzemeye dokunmak puan götürür.") };
    case "kavur": return { jest: "gezdir", gorur: _t("Tavada parçalar var, altta ateş yanıyor. Parçalar yavaş yavaş kızarır."), yap: _t("Parmağını tavanın içinde durmadan gezdir; değdiğin parça çevrilir. Hepsini sırayla dolaş."), dikkat: _t("Bir parçaya iki buçuk saniyeden uzun değmezsen dumanlanır, hızla kızarır ve sonunda yanar. Duman görünce ona koş.") };
    case "karistir": return { jest: "daire", gorur: _t("Kazan ocakta; alttaki çubuk karıştırma hızını gösterir."), yap: _t("Parmağınla kazanın içinde daire çiz. Hız ibresini yeşil bölgede tut."), dikkat: a.tekYon ? _t("Hep aynı yöne çevir: yön değiştirirsen yoğurt kesilir.") : _t("Çok yavaş dibi tutar, çok hızlı taşar.") };
    case "kaynat": return { jest: "bastut", gorur: _t("Kazan ocakta; sağdaki ibre ateşin harını gösterir, yeşil bölge doğru ateş."), yap: _t("Ekrana basılı tut: ateş harlanır, ibre yükselir. Bırak: ateş kısılır, ibre iner."), dikkat: _t("İbreyi 7 saniye boyunca yeşilde tutmaya çalış; ne kadar çok yeşilde kalırsa o kadar iyi.") };
    case "cevir": return { jest: "dokun", gorur: _t("Hamur sacda; yavaş yavaş kızarır."), yap: _t`Altın sarısına dönünce ekrana dokun: çevrilir. ${a.yuz ?? 2} yüzü çevireceksin.`, dikkat: _t("Erken çevirirsen çiğ, geç kalırsan kararır ve yanar.") };
  }
}
/** Hareket simgesi: dokun, basılı tut, daire çiz, sürükle, it, sırayla, gezdir. */
function jestSvg(j: Jest): string {
  const el = `<path d="M30 58 v-22 a4 4 0 0 1 8 0 v12 l10 3 a5 5 0 0 1 4 6 l-3 9 h-17 z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>`;
  const ok = (d: string) => `<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ic: Record<Jest, string> = {
    dokun: `<circle cx="34" cy="30" r="7" fill="none" stroke="var(--blue)" stroke-width="2"/><circle cx="34" cy="30" r="13" fill="none" stroke="var(--blue)" stroke-width="1.5" opacity=".5"/>${el}`,
    bastut: `<circle cx="34" cy="30" r="9" fill="var(--blue)" opacity=".35"/>${ok("M50 14 a12 12 0 1 1 -8 -4")}${ok("M42 6 l0 5 l5 -1")}${el}`,
    daire: `${ok("M34 8 a16 16 0 1 1 -15 10")}${ok("M15 13 l4 6 l6 -3")}${el}`,
    surukle: `${ok("M8 22 h52")}${ok("M14 16 l-6 6 l6 6")}${ok("M54 16 l6 6 l-6 6")}${el}`,
    it: `${ok("M20 8 v26")}${ok("M14 28 l6 7 l6 -7")}${el}`,
    sira: `<g font-family="var(--f-hand)" font-size="15" font-weight="700" fill="var(--blue)"><text x="6" y="22">1</text><text x="26" y="22">2</text><text x="46" y="22">3</text></g>${ok("M14 17 h8 M34 17 h8")}${el}`,
    gezdir: `${ok("M6 26 q10 -16 20 0 t20 0 t16 -4")}${el}`,
  };
  return `<svg class="jest" viewBox="0 0 68 76" aria-hidden="true">${ic[j]}</svg>`;
}

function adimci(a: Adim, S: number, c: Ink, ease: number, t: Tarif): Adimci {
  const ilk = a.malz?.[0] ?? Object.keys(t.malzeme)[0];
  switch (a.tur) {
    case "dogra": return dogra(S, c, ease, ilk);
    case "yogur": return yogur(S, c, ease, a.ne);
    case "ac": return ac(S, c, ease, a.ne);
    case "ekle": return ekle(S, c, ease, a.malz ?? Object.keys(t.malzeme), t.kap);
    case "kavur": return kavur(S, c, ease, a.ne, ilk);
    case "karistir": return karistir(S, c, ease, a.ne, !!a.tekYon);
    case "kaynat": return kaynat(S, c, ease, a.ne, a.ates ?? [0.4, 0.65]);
    case "cevir": return cevir(S, c, ease, a.ne, a.yuz ?? 2);
  }
}

/** Tarifi adım adım pişir. ease: el alışkanlığı (0–0.3). Sonuç 0–1, vazgeçilirse -1. */
export function playYemek(t: Tarif, ease: number): Promise<number> {
  return new Promise(resolve => {
    seed = (Date.now() % 100000) + 11;
    const el = document.createElement("div"); el.className = "minigame"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", t.ad);
    document.body.appendChild(el);
    const cs = getComputedStyle(document.documentElement); const v = (n: string) => cs.getPropertyValue(n).trim();
    const c: Ink = { ink: v("--ink"), soft: v("--ink-soft"), red: v("--red"), green: v("--green"), blue: v("--blue"), paper: v("--paper"), paper2: v("--paper-2") };
    const S = Math.floor(Math.min(window.innerWidth - 32, 400, window.innerHeight - 220));
    const puan: number[] = []; let raf = 0;
    const bitir = (sc: number) => { cancelAnimationFrame(raf); el.remove(); resolve(sc); };
    el.innerHTML = _t`<div class="mini-inner"><p class="hand muted" style="margin:0">Mutfak · ${t.adimlar.length} adım</p><h1>${t.ad}</h1>
      <p class="hand blue">${t.not}</p>
      <ol class="yemek-adimlar">${t.adimlar.map(a => `<li>${jestSvg(nasilYapilir(a, t).jest)}<span>${a.ne}</span></li>`).join("")}</ol>
      <p class="tiny muted" style="margin:0 0 8px">Her adımdan önce ne yapacağın anlatılır; hazır olunca başlarsın.</p>
      <div class="row" style="justify-content:center"><button class="btn primary" data-x="go">Başla</button><button class="btn" data-x="cancel">Vazgeç</button></div></div>`;
    el.addEventListener("click", e => {
      const x = (e.target as HTMLElement).closest<HTMLElement>("[data-x]")?.dataset.x;
      if (x === "cancel") bitir(-1);
      if (x === "go") adim(0);
      if (x === "hazir") oyna(Number(el.dataset.adim));
      if (x === "ok") bitir(Number(el.dataset.score));
    });
    /** Adımdan önce: ne göreceksin, ne yapacaksın, neye dikkat edeceksin. Oyun "Hazırım"a basınca başlar. */
    function adim(i: number) {
      if (i >= t.adimlar.length) return sonuc();
      const a = t.adimlar[i]; const n = nasilYapilir(a, t); sfx("page"); el.dataset.adim = String(i);
      el.innerHTML = _t`<div class="mini-inner nasil"><p class="hand muted" style="margin:0">Adım ${i + 1} / ${t.adimlar.length} · nasıl yapılır?</p><h2 style="margin:2px 0">${a.ne}</h2>
        <div class="nasil-ust">${jestSvg(n.jest)}<p>${n.gorur}</p></div>
        <p class="nasil-yap"><b>Ne yapacaksın:</b> ${n.yap}</p><p class="nasil-dikkat"><b>Dikkat:</b> ${n.dikkat}</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-x="hazir">Hazırım</button><button class="btn" data-x="cancel">Vazgeç</button></div></div>`;
    }
    function oyna(i: number) {
      const a = t.adimlar[i]; const n = nasilYapilir(a, t); const oyun = adimci(a, S, c, ease, t); sfx("tap");
      el.innerHTML = `<div class="mini-inner"><p class="hand muted" style="margin:0">${_t`Adım ${i + 1} / ${t.adimlar.length}`}</p><h2 style="margin:2px 0">${a.ne}</h2><canvas class="mini-canvas" style="width:${S}px;height:${S}px"></canvas><div class="mini-count hand"></div><p class="mini-hint tiny">${oyun.gizle ? oyun.hint : n.yap}</p></div>`;
      const cv = el.querySelector("canvas")!; const dpr = window.devicePixelRatio || 1;
      cv.width = S * dpr; cv.height = S * dpr; const g = cv.getContext("2d")!; g.scale(dpr, dpr);
      const sayi = el.querySelector<HTMLElement>(".mini-count")!;
      const t0 = performance.now() + (oyun.gizle ? 1500 : 1000); let bitti = -1; let gizlendi = false;
      const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
      cv.addEventListener("pointerdown", e => { const n = performance.now() - t0; if (n < 0 || bitti >= 0) return; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); oyun.down?.(x, y, n); });
      cv.addEventListener("pointermove", e => { const n = performance.now() - t0; if (n < 0 || bitti >= 0) return; const [x, y] = pos(e); oyun.move?.(x, y, n); });
      const up = () => { const n = performance.now() - t0; if (n >= 0 && bitti < 0) oyun.up?.(n); };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
      const dongu = () => {
        const n = performance.now() - t0; g.clearRect(0, 0, S, S);
        if (n < 0) { sayi.textContent = _t("Hazır…"); raf = requestAnimationFrame(dongu); return; }
        sayi.textContent = ""; if (oyun.gizle && !gizlendi) { gizlendi = true; el.querySelector<HTMLElement>(".mini-hint")!.style.visibility = "hidden"; }
        if (bitti < 0) { if (oyun.frame(n, g)) { bitti = n; const sc = Math.max(0, Math.min(1, oyun.score())); puan.push(sc); sfx(sc >= 0.6 ? "good" : "bad"); sayi.textContent = `%${Math.round(sc * 100)}`; } }
        else { oyun.frame(bitti, g); if (n - bitti > 900) return adim(i + 1); }
        raf = requestAnimationFrame(dongu);
      };
      raf = requestAnimationFrame(dongu);
    }
    function sonuc() {
      const sc = yemekPuani(puan, ease); el.dataset.score = String(sc);
      sfx(sc >= 0.6 ? "win" : "page"); if (sc >= 0.85) buzz("heavy");
      el.innerHTML = _t`<div class="mini-inner" style="text-align:center"><p class="hand muted" style="margin:0">${t.ad}</p>
        <div class="mini-score" style="color:var(${sc >= 0.6 ? "--green" : sc >= 0.25 ? "--blue" : "--red"})">%${Math.round(sc * 100)}</div><h2>${cap(kaliteAdi(sc))}</h2>
        <ul class="yemek-sonuc">${t.adimlar.map((a, i) => { const p = Math.round((puan[i] ?? 0) * 100); return `<li><span>${a.ne}</span><b class="${p >= 60 ? "green" : p >= 30 ? "" : "red"}">%${p}</b>${p < 50 ? `<div class="tiny blue">${_t("Bir dahakine:")} ${nasilYapilir(a, t).dikkat}</div>` : ""}</li>`; }).join("")}</ul>
        <div class="row" style="justify-content:center"><button class="btn primary" data-x="ok">Tamam</button></div></div>`;
    }
  });
}
const cap = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
