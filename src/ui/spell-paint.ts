// Büyü türlerinin çizimi: buz, su, kaya, rüzgâr ve perde her savaş sahnesinde aynı görünür (altıgen savaş, barikat,
// nöbet, harabe). Ateş ve şimşek kendi dosyalarında (fire-fx.ts, lightning.ts). Mürekkep çizgi + sulu boya dolgu;
// renk maddeden gelir (engine/spellfx.ts buyuRenk), yani ayaz topu ile tipi aynı türde ama ayrı renktedir.
import { PERDE, type Renk } from "../engine/spellfx";

export interface Boya { tur: string; x: number; y: number; r: number; t0: number; renk: Renk; seed: number; yatay?: boolean; uc?: [number, number] }   // uc: kılıç sırasının bittiği yer (nöbet)
/** Bu sahne çizimiyle gösterilen türler. */
export const BOYALI = new Set(["buz", "su", "kaya", "ruzgar", "perde", "camur", "sarmasik", "karga", "kilic"]);
/** Kadim büyüler: atılmaz, hedefin yerinde belirir (sarmaşık ve kılıç yerden çıkar, karga sürüsü gökten iner). */
export const YERINDE = new Set(["sarmasik", "karga", "kilic"]);
/** Ahdi tamamlanan kadim büyü türleri (engine/ahit.ts tamamTurler): görünüşleri değişir. Dört sahne de buradan okur. */
export const AHIT_TAMAM = new Set<string>();
export function ahitGorunus(turler: string[]) { AHIT_TAMAM.clear(); for (const t of turler) AHIT_TAMAM.add(t); }
export const boyaSure = (tur: string) => tur === "perde" ? PERDE.sure * 1000 : tur === "sarmasik" ? 1500 : tur === "camur" ? 1300 : tur === "karga" ? 1200 : tur === "kilic" ? 950 : tur === "ruzgar" ? 850 : tur === "kaya" ? 800 : 700;
const rnd = (seed: number, i: number) => { const j = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return j - Math.floor(j); };
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

export function boyaEkle(list: Boya[], tur: string, x: number, y: number, r: number, renk: Renk, now: number, yatay = false, uc?: [number, number]) {
  list.push({ tur, x, y, r: Math.max(8, r), t0: now, renk, seed: (now | 0) % 9973 + list.length, yatay, uc });
}
/** Hepsini çizer; süresi dolanları siler. */
export function boyaCiz(g: CanvasRenderingContext2D, list: Boya[], now: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i]; const k = (now - b.t0) / boyaSure(b.tur); if (k > 1) { list.splice(i, 1); continue; } if (k < 0) continue;
    g.save(); g.lineCap = "round"; g.lineJoin = "round";
    if (b.tur === "buz") buz(g, b, k); else if (b.tur === "su") su(g, b, k); else if (b.tur === "kaya") kaya(g, b, k);
    else if (b.tur === "ruzgar") ruzgar(g, b, k); else if (b.tur === "perde") perde(g, b, k, now);
    else if (b.tur === "camur") camur(g, b, k, now);
    else if (b.tur === "sarmasik") sarmasik(g, b, k, now); else if (b.tur === "karga") karga(g, b, k, now); else if (b.tur === "kilic") kilic(g, b, k);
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
export interface Ucus { x1: number; y1: number; x2: number; y2: number; t0: number; dur: number; renk: Renk; ates: boolean; r: number; guclu?: boolean }
/** Süre uzaklığa göre (ms/px), kavis yüksekliği uzaklığın bu kadarı. */
export const UCUS = { msPx: 1.1, en: 240, cok: 520, kavis: 0.3 };
export const ucusSure = (d: number) => Math.max(UCUS.en, Math.min(UCUS.cok, d * UCUS.msPx));
/** Uçuşu ekler; topun yere ne kadar sonra düşeceğini (ms) döndürür: düşüş görüntüsü o kadar gecikir. */
/** dur: motorun verdiği uçuş süresi (ms); verilmezse ekrandaki uzaklıktan. */
export function ucusEkle(list: Ucus[], x1: number, y1: number, x2: number, y2: number, renk: Renk, ates: boolean, now: number, r: number, sure?: number, guclu = false): number {
  // guclu: çevreden çekilmiş (bağlı) büyü: top iri ve çevresi parlar (engine/bag.ts CEVRE_GUC)
  const dur = sure ?? ucusSure(Math.hypot(x2 - x1, y2 - y1)); list.push({ x1, y1, x2, y2, t0: now, dur, renk, ates, r: Math.max(3, r) * (guclu ? 1.45 : 1), guclu }); return dur;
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
    if (u.guclu) { const R = u.r * (2.4 + Math.sin(now / 70) * 0.25); const hg = g.createRadialGradient(x, y, u.r * 0.6, x, y, R);
      hg.addColorStop(0, rgba(acik, 0.75)); hg.addColorStop(1, rgba(ana, 0)); g.fillStyle = hg; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
      for (let j = 0; j < 4; j++) { const a = now / 90 + j * 1.57; g.fillStyle = acik; g.beginPath(); g.arc(x + Math.cos(a) * u.r * 1.7, y + Math.sin(a) * u.r * 1.7, Math.max(1, u.r * 0.18), 0, Math.PI * 2); g.fill(); } }
    const gr = g.createRadialGradient(x - u.r * 0.3, y - u.r * 0.3, 1, x, y, u.r); gr.addColorStop(0, acik); gr.addColorStop(1, ana);
    g.fillStyle = gr; g.strokeStyle = koyu; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, u.r * (1 + Math.sin(now / 50) * 0.06), 0, Math.PI * 2); g.fill(); g.stroke();
    if (u.ates) { const [px, py] = ucusNokta(u, Math.max(0, k - 0.05)); const a = Math.atan2(y - py, x - px) + Math.PI;
      g.fillStyle = "rgba(255,170,60,.85)"; g.beginPath(); g.moveTo(x + Math.cos(a + 1.2) * u.r * 0.8, y + Math.sin(a + 1.2) * u.r * 0.8);
      g.quadraticCurveTo(x + Math.cos(a) * u.r * 2.6, y + Math.sin(a) * u.r * 2.6, x + Math.cos(a - 1.2) * u.r * 0.8, y + Math.sin(a - 1.2) * u.r * 0.8); g.fill(); }
    g.restore();
  }
}

/* ---------- kadim büyüler ---------- */
/** Sarmaşık: yerden kıvrılarak fışkıran filizler, yapraklar; hedefin çevresine dolanır, bir süre tutar, sonra solar. */
function sarmasik(g: CanvasRenderingContext2D, b: Boya, k: number, now: number) {
  const { x, y, r, renk } = b; const grow = Math.min(1, k * 3), fade = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
  g.globalAlpha = fade;
  // yerde kök izi
  g.strokeStyle = rgba(renk.koyu, 0.5); g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { const a = rnd(b.seed, i) * Math.PI * 2, L = r * grow * (0.5 + rnd(b.seed, i + 5) * 0.5);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * L * 0.6, y + Math.sin(a + 0.5) * L * 0.25, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.42); g.stroke(); }
  // ahit tamam: ardıç "tut ama sıkma" demişti; halkanın içi ılık bir ışıkla dolar
  const ahit = AHIT_TAMAM.has("sarmasik");
  if (ahit) { const gl = g.createRadialGradient(x, y - r * 0.15, 0, x, y - r * 0.15, r * 0.6 * grow + 1); gl.addColorStop(0, "rgba(255,236,170,.55)"); gl.addColorStop(1, "rgba(255,236,170,0)");
    g.fillStyle = gl; g.beginPath(); g.ellipse(x, y - r * 0.15, r * 0.6 * grow + 1, r * 0.32 * grow + 1, 0, 0, Math.PI * 2); g.fill(); }
  // dolanan halka
  g.strokeStyle = renk.ana; g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y - r * 0.15, r * 0.45 * grow, r * 0.18 * grow, 0, Math.PI * 0.1, Math.PI * (0.1 + 1.9 * grow)); g.stroke();
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + rnd(b.seed, i + 9) * 0.5; const bx = x + Math.cos(a) * r * 0.55, by = y + Math.sin(a) * r * 0.25;
    const h = r * (0.7 + rnd(b.seed, i + 3) * 0.5) * grow; const sway = Math.sin(now / 260 + i) * r * 0.06; const lean = (x - bx) * 0.45;
    const tx = bx + lean + sway, ty = by - h;
    g.strokeStyle = renk.koyu; g.lineWidth = 3.2; g.beginPath(); g.moveTo(bx, by); g.bezierCurveTo(bx - r * 0.2, by - h * 0.35, bx + lean + r * 0.25, by - h * 0.7, tx, ty); g.stroke();
    g.strokeStyle = renk.ana; g.lineWidth = 1.8; g.stroke();
    // uçta kıvrım
    g.beginPath(); g.arc(tx + r * 0.06, ty, r * 0.07 * grow, Math.PI, Math.PI * 2.6); g.stroke();
    if (ahit && grow >= 1) { g.fillStyle = "#F4E7B8"; for (let j = 0; j < 4; j++) { const a2 = j * Math.PI / 2 + now / 900; g.beginPath(); g.arc(tx + Math.cos(a2) * 2.2, ty + Math.sin(a2) * 2.2, 1.6, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#C98F2E"; g.beginPath(); g.arc(tx, ty, 1.2, 0, Math.PI * 2); g.fill(); }
    // yapraklar
    for (let j = 1; j <= 2; j++) { const u = j / 3; const lx = bx + (tx - bx) * u + (j % 2 ? -1 : 1) * r * 0.08, ly = by + (ty - by) * u;
      g.save(); g.translate(lx, ly); g.rotate((j % 2 ? -0.7 : 0.7)); g.fillStyle = renk.acik; g.strokeStyle = renk.koyu; g.lineWidth = 0.9;
      g.beginPath(); g.ellipse(0, 0, r * 0.1 * grow, r * 0.045 * grow, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  }
}
/** Karga sürüsü: gökten dalıp hedefin üstünde dönen kara kuşlar, kanat çırpar; düşen tüyler. */
function karga(g: CanvasRenderingContext2D, b: Boya, k: number, now: number) {
  const { x, y, r, renk } = b; const inA = Math.min(1, k * 5), outA = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2;
  const dive = Math.max(0, 1 - k * 3);   // ilk anda yukarıdan iner
  g.fillStyle = rgba(renk.koyu, 0.15 * outA); g.beginPath(); g.ellipse(x, y, r * 0.8, r * 0.3, 0, 0, Math.PI * 2); g.fill();
  const N = 11;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + k * 7 * (i % 2 ? 1 : -0.8) + rnd(b.seed, i);
    const ak = i === 0, bas = ak && AHIT_TAMAM.has("karga");
    const rr = bas ? r * 0.25 : r * (0.35 + rnd(b.seed, i + 20) * 0.5); const hgt = (bas ? r * 1.1 : r * (0.5 + rnd(b.seed, i + 40) * 0.5)) + dive * r * 3;
    const bx = x + Math.cos(a) * rr, by = y - hgt + Math.sin(a) * rr * 0.45;
    const flap = Math.sin(now / 55 + i * 1.7); const w = r * (bas ? 0.24 : 0.16), dir = Math.cos(a + Math.PI / 2) > 0 ? 1 : -1;
    g.globalAlpha = inA * outA; g.strokeStyle = renk.koyu; g.lineWidth = 2.2;
    if (ak) { g.strokeStyle = "#F4EFE4"; g.lineWidth = bas ? 3 : 2.4; g.beginPath(); g.moveTo(bx - w, by - w * 0.6 * flap); g.quadraticCurveTo(bx - w * 0.4, by - w * 0.2, bx, by); g.quadraticCurveTo(bx + w * 0.4, by - w * 0.2, bx + w, by - w * 0.6 * flap); g.stroke(); g.strokeStyle = renk.koyu; g.lineWidth = 1; }
    g.beginPath(); g.moveTo(bx - w, by - w * 0.6 * flap); g.quadraticCurveTo(bx - w * 0.4, by - w * 0.2, bx, by); g.quadraticCurveTo(bx + w * 0.4, by - w * 0.2, bx + w, by - w * 0.6 * flap); g.stroke();
    g.fillStyle = renk.koyu; g.beginPath(); g.ellipse(bx + dir * w * 0.15, by + 1, w * 0.3, w * 0.18, 0, 0, Math.PI * 2); g.fill();
  }
  // düşen tüyler
  for (let i = 0; i < 5; i++) { const t = (k * 1.4 + rnd(b.seed, i + 60)) % 1; const fx = x + (rnd(b.seed, i + 70) - 0.5) * r * 1.4 + Math.sin(t * 9 + i) * r * 0.08, fy = y - r * 1.1 + t * r * 1.1;
    g.globalAlpha = 0.8 * outA * (1 - t); g.save(); g.translate(fx, fy); g.rotate(Math.sin(t * 7 + i) * 0.8); g.fillStyle = renk.ana; g.beginPath(); g.ellipse(0, 0, 3.2, 1.1, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
}
/** Yer kılıçları: toprak yarılır, sıra sıra kılıç ağzı yükselir (uç verilmişse o çizgi boyunca), sonra geri gömülür. */
function kilic(g: CanvasRenderingContext2D, b: Boya, k: number) {
  const { x, y, r, renk } = b; const pts: [number, number][] = [];
  if (b.uc) { const n = 9; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; pts.push([x + (b.uc[0] - x) * u, y + (b.uc[1] - y) * u]); } }
  else if (b.yatay) { for (let i = 0; i < 5; i++) pts.push([x + (i - 2) * r * 0.32, y]); }
  else { pts.push([x, y]); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + rnd(b.seed, i) * 0.4; pts.push([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.25]); } }
  const sz = b.uc ? Math.max(8, r * 0.6) : r * 0.55;
  pts.sort((p, q) => p[1] - q[1]);
  pts.forEach(([px, py], i) => {
    const kk = k - (b.uc ? i * 0.03 : rnd(b.seed, i + 30) * 0.12); if (kk <= 0) return;
    const up = kk < 0.2 ? kk / 0.2 : kk < 0.7 ? 1 : Math.max(0, 1 - (kk - 0.7) / 0.3); const h = sz * (1.6 + rnd(b.seed, i + 50) * 0.5) * up, w = sz * 0.2;
    // yarık toprak
    g.fillStyle = "rgba(60,44,28,.55)"; g.beginPath(); g.ellipse(px, py, w * 2.2, w * 0.7, 0, 0, Math.PI * 2); g.fill();
    if (h < 1) return;
    g.fillStyle = renk.acik; g.strokeStyle = renk.koyu; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(px - w, py); g.lineTo(px - w, py - h * 0.82); g.lineTo(px, py - h); g.lineTo(px + w, py - h * 0.82); g.lineTo(px + w, py); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1; g.beginPath(); g.moveTo(px - w * 0.3, py - 1); g.lineTo(px - w * 0.3, py - h * 0.8); g.stroke();
    g.strokeStyle = renk.koyu; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - h * 0.85); g.stroke();
    if (AHIT_TAMAM.has("kilic") && up > 0.6) { const gy = py - h * 0.04; g.strokeStyle = "#7A5A2A"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px - w * 2.1, gy); g.lineTo(px + w * 2.1, gy); g.stroke();
      g.strokeStyle = renk.koyu; g.lineWidth = 1; g.beginPath(); g.moveTo(px - w * 2.1, gy); g.lineTo(px + w * 2.1, gy); g.stroke();
      if (kk > 0.25 && kk < 0.5) { g.strokeStyle = "rgba(255,248,220,.9)"; g.lineWidth = 1.2; const tx = px, ty = py - h; for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(tx + Math.cos(a) * 2, ty + Math.sin(a) * 2); g.lineTo(tx + Math.cos(a) * 6, ty + Math.sin(a) * 6); g.stroke(); } } }
    // savrulan toprak parçaları
    if (kk < 0.35) { g.fillStyle = "rgba(90,66,40,.8)"; for (let j = 0; j < 3; j++) { const a = -Math.PI / 2 + (rnd(b.seed, i * 3 + j) - 0.5) * 2; const d = sz * kk * 3;
      g.beginPath(); g.arc(px + Math.cos(a) * d, py - w + Math.sin(a) * d + d * d / (sz * 2), 1.6, 0, Math.PI * 2); g.fill(); } }
  });
}

/** Sel ve çamur: yerden kabaran dalga dışa doğru yayılır (köpüklü, dalgalı kenar), arkasında bulanık su birikintisi kalır. */
function camur(g: CanvasRenderingContext2D, b: Boya, k: number, now: number) {
  const { x, y, r, renk } = b; const sp = Math.min(1, k * 2.2), fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
  // birikinti
  g.globalAlpha = fade; g.fillStyle = rgba(renk.ana, 0.35); g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; const rr = r * sp * (0.92 + Math.sin(a * 5 + b.seed) * 0.06); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.42; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  // yayılan dalga: kalın, dalgalı kenar ve köpük
  if (k < 0.75) { const w = 1 - k / 0.75;
    g.strokeStyle = rgba(renk.koyu, 0.85 * w); g.lineWidth = 3.5 * w + 1; g.beginPath();
    for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; const rr = r * sp * (1 + Math.sin(a * 9 + now / 80) * 0.05); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.42 - r * 0.12 * w * (Math.sin(a) < 0 ? 1 : 0.4); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    // dalga tepeleri: halkanın üstünde kabarıp kıvrılan su; arkadakiler önce, öndekiler sonra çizilir
    const N = 14, h = r * 0.42 * Math.sin(Math.min(1, k / 0.75) * Math.PI) + 2;
    const tepe = [...Array(N).keys()].map(i => (i / N) * Math.PI * 2 + rnd(b.seed, i + 90) * 0.2).sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const a of tepe) { const px = x + Math.cos(a) * r * sp, py = y + Math.sin(a) * r * sp * 0.42; const ww = r * 0.2, hh = h * (0.7 + rnd(b.seed, Math.round(a * 10)) * 0.5), dir = Math.cos(a) >= 0 ? 1 : -1;
      g.fillStyle = rgba(renk.ana, 0.9); g.strokeStyle = renk.koyu; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(px - ww, py); g.quadraticCurveTo(px - ww * 0.6, py - hh, px + dir * ww * 0.35, py - hh); g.quadraticCurveTo(px + dir * ww * 0.7, py - hh * 0.95, px + dir * ww * 0.5, py - hh * 0.65);
      g.quadraticCurveTo(px + ww * 0.6, py - hh * 0.3, px + ww, py); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = rgba(renk.acik, 0.95); g.beginPath(); g.arc(px + dir * ww * 0.3, py - hh * 0.92, ww * 0.22, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = rgba(renk.acik, 0.95 * w);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + rnd(b.seed, i) * 0.3; const px = x + Math.cos(a) * r * sp, py = y + Math.sin(a) * r * sp * 0.42 - r * 0.14 * w;
      g.beginPath(); g.arc(px, py, 1.6 + rnd(b.seed, i + 5) * 1.8, 0, Math.PI * 2); g.fill(); } }
  // içte ikinci dalga ve kabarcık
  g.strokeStyle = rgba(renk.ana, 0.7 * fade); g.lineWidth = 1.6; const k2 = Math.max(0, sp - 0.3);
  if (k2 > 0) { g.beginPath(); g.ellipse(x, y, r * k2, r * k2 * 0.42, 0, 0, Math.PI * 2); g.stroke(); }
  for (let i = 0; i < 6; i++) { const t = (k * 3 + rnd(b.seed, i + 30)) % 1; const a = rnd(b.seed, i + 40) * Math.PI * 2, d = r * sp * 0.7 * rnd(b.seed, i + 50);
    g.strokeStyle = rgba(renk.koyu, 0.6 * (1 - t) * fade); g.lineWidth = 1; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.42, 1 + t * 3, 0, Math.PI * 2); g.stroke(); }
}
