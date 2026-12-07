// Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat,
// nöbet, harabe). Ateş ve şimşek kendi dosyalarında (fire-fx.ts, lightning.ts). Mürekkep çizgi + sulu boya dolgu;
// renk maddeden gelir (engine/spellfx.ts buyuRenk), yani ayaz topu ile tipi aynı türde ama ayrı renktedir.
import { PERDE, type Renk } from "../engine/spellfx";

export interface Boya { tur: string; x: number; y: number; r: number; t0: number; renk: Renk; seed: number; yatay?: boolean }
/** Bu sahne çizimiyle gösterilen türler. */
export const BOYALI = new Set(["buz", "su", "kaya", "ruzgar", "perde"]);
export const boyaSure = (tur: string) => tur === "perde" ? PERDE.sure * 1000 : tur === "ruzgar" ? 850 : tur === "kaya" ? 800 : 700;
const rnd = (seed: number, i: number) => { const j = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return j - Math.floor(j); };
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

export function boyaEkle(list: Boya[], tur: string, x: number, y: number, r: number, renk: Renk, now: number, yatay = false) {
  list.push({ tur, x, y, r: Math.max(8, r), t0: now, renk, seed: (now | 0) % 9973 + list.length, yatay });
}
/** Hepsini çizer; süresi dolanları siler. */
export function boyaCiz(g: CanvasRenderingContext2D, list: Boya[], now: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i]; const k = (now - b.t0) / boyaSure(b.tur); if (k > 1) { list.splice(i, 1); continue; } if (k < 0) continue;
    g.save(); g.lineCap = "round"; g.lineJoin = "round";
    if (b.tur === "buz") buz(g, b, k); else if (b.tur === "su") su(g, b, k); else if (b.tur === "kaya") kaya(g, b, k);
    else if (b.tur === "ruzgar") ruzgar(g, b, k); else if (b.tur === "perde") perde(g, b, k, now);
    g.restore();
  }
}
/** Buz: yerde kırağı halkası, dışa doğru büyüyen sivri kristaller; sonra çatlayıp söner. */
function buz(g: CanvasRenderingContext2D, b: Boya, k: number) {
  const { x, y, r, renk } = b; const grow = Math.min(1, k * 3.5), fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
  g.globalAlpha = fade;
  g.fillStyle = rgba(renk.acik, 0.45); g.strokeStyle = rgba(renk.ana, 0.8); g.lineWidth = 1.2;
  g.beginPath(); g.ellipse(x, y, r * grow, r * grow * 0.45, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  const N = 8;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + rnd(b.seed, i) * 0.4; const L = r * (0.45 + rnd(b.seed, i + 9) * 0.5) * grow;
    const bx = x + Math.cos(a) * r * 0.15, by = y + Math.sin(a) * r * 0.07;
    const tx = x + Math.cos(a) * L * 0.9, ty = y + Math.sin(a) * L * 0.4 - L * 0.55; const w = r * 0.09;
    g.beginPath(); g.moveTo(bx - Math.sin(a) * w, by + Math.cos(a) * w * 0.5); g.lineTo(tx, ty); g.lineTo(bx + Math.sin(a) * w, by - Math.cos(a) * w * 0.5); g.closePath();
    g.fillStyle = rgba(renk.acik, 0.85); g.fill(); g.strokeStyle = renk.koyu; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(bx, by); g.lineTo((bx + tx) / 2, (by + ty) / 2); g.strokeStyle = "rgba(255,255,255,.9)"; g.stroke();
  }
  // kırağı tozu
  for (let i = 0; i < 10; i++) { const a = rnd(b.seed, i + 30) * Math.PI * 2, d = r * (0.3 + k * 1.1) * rnd(b.seed, i + 40);
    g.fillStyle = rgba(renk.acik, 0.9 * (1 - k)); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.5 - r * 0.3 * k, 1.3, 0, 7); g.fill(); }
}
/** Su: yerde dışa açılan halkalar, kavis çizip düşen damlalar; ıslak iz kalır. */
function su(g: CanvasRenderingContext2D, b: Boya, k: number) {
  const { x, y, r, renk } = b; const fade = 1 - k;
  g.fillStyle = rgba(renk.ana, 0.22 * fade); g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.4, 0, 0, Math.PI * 2); g.fill();
  for (let j = 0; j < 3; j++) { const kk = Math.max(0, Math.min(1, k * 1.6 - j * 0.22)); if (kk <= 0 || kk >= 1) continue;
    g.strokeStyle = rgba(j ? renk.ana : renk.koyu, 0.85 * (1 - kk)); g.lineWidth = 2.2 - j * 0.5;
    g.beginPath(); g.ellipse(x, y, r * (0.25 + kk), r * (0.25 + kk) * 0.42, 0, 0, Math.PI * 2); g.stroke(); }
  // ortadan kalkan su sütunu
  const col = Math.sin(Math.min(1, k * 2.2) * Math.PI); if (col > 0) {
    g.fillStyle = rgba(renk.acik, 0.75 * col); g.strokeStyle = rgba(renk.koyu, 0.7 * col); g.lineWidth = 1.2; const h = r * 0.9 * col, w = r * 0.22;
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.4, y - h * 0.6, x, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.6, x + w, y); g.closePath(); g.fill(); g.stroke(); }
  for (let i = 0; i < 12; i++) {
    const a = rnd(b.seed, i) * Math.PI * 2, sp = r * (0.5 + rnd(b.seed, i + 20) * 0.8), up = r * (0.6 + rnd(b.seed, i + 50) * 0.6);
    const dx = Math.cos(a) * sp * k, dy = Math.sin(a) * sp * k * 0.45 - (up * k - up * k * k * 1.3);
    if (k > 0.85) continue;
    g.fillStyle = rgba(renk.ana, 0.9); g.strokeStyle = renk.koyu; g.lineWidth = 0.8;
    g.beginPath(); g.ellipse(x + dx, y + dy, 1.8, 2.6, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
}
/** Kaya: yer çatlar, köşeli taşlar havalanıp düşer, toz bulutu yükselir. */
function kaya(g: CanvasRenderingContext2D, b: Boya, k: number) {
  const { x, y, r, renk } = b; const fade = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
  // toz
  for (let i = 0; i < 6; i++) { const a = rnd(b.seed, i + 70) * Math.PI * 2, d = r * 0.6 * Math.min(1, k * 2);
    g.fillStyle = rgba(renk.acik, 0.35 * (1 - k)); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.4 - r * 0.25 * k, r * (0.2 + 0.35 * k), 0, 7); g.fill(); }
  // çatlaklar
  g.globalAlpha = fade; g.strokeStyle = renk.koyu; g.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + rnd(b.seed, i) * 0.6; const L = r * Math.min(1, k * 4) * (0.6 + rnd(b.seed, i + 5) * 0.5);
    g.beginPath(); g.moveTo(x, y); let px = x, py = y;
    for (let s = 1; s <= 3; s++) { const j = (rnd(b.seed, i * 7 + s) - 0.5) * 0.7; px = x + Math.cos(a + j) * L * s / 3; py = y + Math.sin(a + j) * L * s / 3 * 0.45; g.lineTo(px, py); }
    g.stroke(); }
  // taşlar
  for (let i = 0; i < 7; i++) {
    const a = rnd(b.seed, i + 11) * Math.PI * 2, sp = r * (0.4 + rnd(b.seed, i + 12) * 0.7), up = r * (0.8 + rnd(b.seed, i + 13) * 0.7), s = r * (0.1 + rnd(b.seed, i + 14) * 0.1);
    const kk = Math.min(1, k * 1.25); const cx = x + Math.cos(a) * sp * kk, cy = y + Math.sin(a) * sp * kk * 0.45 - Math.max(0, up * kk - up * kk * kk);
    const rot = k * 6 * (rnd(b.seed, i + 15) - 0.5);
    g.save(); g.translate(cx, cy); g.rotate(rot); g.beginPath();
    for (let v = 0; v < 5; v++) { const va = (v / 5) * Math.PI * 2, vr = s * (0.7 + rnd(b.seed, i * 5 + v) * 0.5); v ? g.lineTo(Math.cos(va) * vr, Math.sin(va) * vr) : g.moveTo(Math.cos(va) * vr, Math.sin(va) * vr); }
    g.closePath(); g.fillStyle = renk.ana; g.fill(); g.strokeStyle = renk.koyu; g.lineWidth = 1.1; g.stroke(); g.restore();
  }
}
/** Rüzgâr: dönerek açılan girdap çizgileri, savrulan yaprak ve toz; ortada hafif bir boşluk. */
function ruzgar(g: CanvasRenderingContext2D, b: Boya, k: number) {
  const { x, y, r, renk } = b; const fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; const rot = k * 5;
  g.globalAlpha = fade;
  for (let j = 0; j < 4; j++) {
    const base = (j / 4) * Math.PI * 2 + rot; g.beginPath();
    for (let s = 0; s <= 18; s++) { const u = s / 18; const a = base + u * 2.6; const rr = r * (0.15 + u * (0.6 + k * 0.7)); const px = x + Math.cos(a) * rr, py = y - r * 0.2 + Math.sin(a) * rr * 0.5; s ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.strokeStyle = rgba(j % 2 ? renk.koyu : renk.ana, 0.95); g.lineWidth = 3 - j * 0.4; g.stroke();
  }
  // savrulan yapraklar
  for (let i = 0; i < 7; i++) { const a = rnd(b.seed, i) * Math.PI * 2 + rot * 1.3, d = r * (0.3 + k * 1.2) * (0.5 + rnd(b.seed, i + 3) * 0.5);
    const px = x + Math.cos(a) * d, py = y - r * 0.2 + Math.sin(a) * d * 0.5 - k * r * 0.3;
    g.save(); g.translate(px, py); g.rotate(a + rot * 2); g.fillStyle = rgba(renk.acik, 0.9); g.strokeStyle = renk.koyu; g.lineWidth = 0.8;
    g.beginPath(); g.ellipse(0, 0, 3, 1.4, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
}
/** Perde: yere çöken, yavaşça kayan bulut öbekleri; süresi boyunca durur, sonra dağılır. */
function perde(g: CanvasRenderingContext2D, b: Boya, k: number, now: number) {
  const { x, y, r, renk } = b; const inA = Math.min(1, k * 8), outA = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2; const a = inA * outA;
  const N = 8;
  for (let i = 0; i < N; i++) {
    const ang = rnd(b.seed, i) * Math.PI * 2 + now / 4000 * (rnd(b.seed, i + 8) - 0.5); const d = r * 0.75 * rnd(b.seed, i + 16);
    const px = x + Math.cos(ang) * d, py = y - r * 0.15 + Math.sin(ang) * d * 0.45; const pr = r * (0.35 + rnd(b.seed, i + 24) * 0.25) * (0.7 + 0.3 * inA);
    const gr = g.createRadialGradient(px, py, pr * 0.1, px, py, pr);
    gr.addColorStop(0, rgba(renk.acik, 0.75 * a)); gr.addColorStop(0.7, rgba(renk.ana, 0.45 * a)); gr.addColorStop(1, rgba(renk.ana, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
  }
  // mürekkep kenar: bulutun dış çizgisi titrek
  g.strokeStyle = rgba(renk.koyu, 0.35 * a); g.lineWidth = 1; g.setLineDash([3, 4]);
  g.beginPath(); g.ellipse(x, y - r * 0.1, r * 1.05, r * 0.5, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
}

/* ---------- atılan büyünün uçuşu: ok gibi dümdüz değil, top gibi kavis çizerek gider (nöbet ve barikat; altıgen savaşta battle-render) ---------- */
export interface Ucus { x1: number; y1: number; x2: number; y2: number; t0: number; dur: number; renk: Renk; ates: boolean; r: number }
/** Süre uzaklığa göre (ms/px), kavis yüksekliği uzaklığın bu kadarı. */
export const UCUS = { msPx: 1.1, en: 240, cok: 520, kavis: 0.3 };
export const ucusSure = (d: number) => Math.max(UCUS.en, Math.min(UCUS.cok, d * UCUS.msPx));
/** Uçuşu ekler; topun yere ne kadar sonra düşeceğini (ms) döndürür: düşüş görüntüsü o kadar gecikir. */
export function ucusEkle(list: Ucus[], x1: number, y1: number, x2: number, y2: number, renk: Renk, ates: boolean, now: number, r: number): number {
  const dur = ucusSure(Math.hypot(x2 - x1, y2 - y1)); list.push({ x1, y1, x2, y2, t0: now, dur, renk, ates, r: Math.max(3, r) }); return dur;
}
/** Kavisteki konum: u 0..1. */
export function ucusNokta(u: Ucus, k: number): [number, number] {
  const h = Math.hypot(u.x2 - u.x1, u.y2 - u.y1) * UCUS.kavis;
  return [u.x1 + (u.x2 - u.x1) * k, u.y1 + (u.y2 - u.y1) * k - Math.sin(k * Math.PI) * h];
}
export function ucusCiz(g: CanvasRenderingContext2D, list: Ucus[], now: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    const u = list[i]; const k = (now - u.t0) / u.dur; if (k >= 1) { list.splice(i, 1); continue; } if (k < 0) continue;
    const { ana, koyu, acik } = u.ates ? { ana: "#D66220", koyu: "#9E3423", acik: "#FFD27A" } : u.renk;
    g.save();
    // yerdeki gölge: topun havada olduğunu gösterir
    const gx = u.x1 + (u.x2 - u.x1) * k, gy = u.y1 + (u.y2 - u.y1) * k;
    g.fillStyle = "rgba(40,30,20,.18)"; g.beginPath(); g.ellipse(gx, gy, u.r * 0.9, u.r * 0.35, 0, 0, Math.PI * 2); g.fill();
    // kuyruk
    for (let j = 6; j >= 1; j--) { const [tx, ty] = ucusNokta(u, Math.max(0, k - j * 0.035)); g.globalAlpha = 0.5 * (1 - j / 7);
      g.fillStyle = u.ates ? (j > 3 ? "rgba(90,80,75,.8)" : ana) : ana; g.beginPath(); g.arc(tx, ty, u.r * (1 - j * 0.1), 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1; const [x, y] = ucusNokta(u, k);
    const gr = g.createRadialGradient(x - u.r * 0.3, y - u.r * 0.3, 1, x, y, u.r); gr.addColorStop(0, acik); gr.addColorStop(1, ana);
    g.fillStyle = gr; g.strokeStyle = koyu; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, u.r * (1 + Math.sin(now / 50) * 0.06), 0, Math.PI * 2); g.fill(); g.stroke();
    if (u.ates) { const [px, py] = ucusNokta(u, Math.max(0, k - 0.05)); const a = Math.atan2(y - py, x - px) + Math.PI;
      g.fillStyle = "rgba(255,170,60,.85)"; g.beginPath(); g.moveTo(x + Math.cos(a + 1.2) * u.r * 0.8, y + Math.sin(a + 1.2) * u.r * 0.8);
      g.quadraticCurveTo(x + Math.cos(a) * u.r * 2.6, y + Math.sin(a) * u.r * 2.6, x + Math.cos(a - 1.2) * u.r * 0.8, y + Math.sin(a - 1.2) * u.r * 0.8); g.fill(); }
    g.restore();
  }
}
