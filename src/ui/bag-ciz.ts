// Çevre büyüsünün ısı bağları: dört savaş sahnesi (altıgen, barikat, nöbet, harabe) bağı aynı çizer (kural engine/bag.ts).
// Titrek mürekkep çizgisi, akış yönünde ok başları ve kaynaktan akan küçük ısı damlaları; donmuş canlıya kırağı.
import type { DugumTur } from "../engine/bag";

const TAU = Math.PI * 2;
/** Düğüm türünün mürekkep rengi: canlı yeşil, büyük mavi, yanıcı turuncu, düşman kırmızı, sen koyu. */
export const DUGUM_RENK: Record<DugumTur, string> = { ben: "#2A2722", canli: "#4E7A32", buyuk: "#2E6486", yanici: "#B8401C", dusman: "#9E3423" };
const titre = (i: number, seed: number) => Math.sin(i * 12.9898 + seed * 78.233) * 0.5;

/** Bağ çizgisi: (x1,y1)'den (x2,y2)'ye ısı akar. k: ölçek (piksel/birim değil, kalınlık çarpanı). */
export function bagCizgisi(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, now: number, k = 1, soluk = false) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
  const nx = -(y2 - y1) / L, ny = (x2 - x1) / L; const n = Math.max(4, Math.round(L / 9)); const seed = Math.round(x1 + y2);
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = soluk ? 0.45 : 0.9;
  if (soluk) c.setLineDash([5 * k, 4 * k]);
  for (const [w, col] of [[3.2 * k, "rgba(255,214,140,.55)"], [1.5 * k, "#7A2E1A"]] as const) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    for (let i = 0; i <= n; i++) { const t = i / n; const a = titre(i, seed) * 2.2 * k * Math.sin(t * Math.PI); const x = x1 + (x2 - x1) * t + nx * a, y = y1 + (y2 - y1) * t + ny * a; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
  }
  c.setLineDash([]);
  // akış yönünde ok başı (ortada)
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ux = (x2 - x1) / L, uy = (y2 - y1) / L, s = 6 * k;
  c.fillStyle = "#7A2E1A"; c.beginPath(); c.moveTo(mx + ux * s, my + uy * s); c.lineTo(mx - ux * s * 0.6 + nx * s * 0.7, my - uy * s * 0.6 + ny * s * 0.7); c.lineTo(mx - ux * s * 0.6 - nx * s * 0.7, my - uy * s * 0.6 - ny * s * 0.7); c.closePath(); c.fill();
  // akan ısı damlaları
  if (!soluk) for (let i = 0; i < 3; i++) { const t = ((now / 900) + i / 3) % 1; c.fillStyle = `rgba(232,120,40,${0.9 - t * 0.5})`; c.beginPath(); c.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2.2 * k, 0, TAU); c.fill(); }
  c.restore();
}
/** Bağlanabilen şeyin halkası (bağ kurarken görünür). secili: ilk dokunulan. */
export function dugumHalkasi(c: CanvasRenderingContext2D, x: number, y: number, r: number, tur: DugumTur, now: number, secili = false) {
  c.save(); c.strokeStyle = DUGUM_RENK[tur]; c.lineWidth = secili ? 2.6 : 1.5; c.globalAlpha = secili ? 1 : 0.55 + 0.25 * Math.sin(now / 260);
  c.setLineDash(secili ? [] : [4, 3]); c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, 0, TAU); c.stroke(); c.restore();
}
/** Isısı çekilip donmuş canlı: üstüne kırağı yıldızları. */
export function kiragi(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save(); c.fillStyle = "rgba(232,242,248,.55)"; c.beginPath(); c.ellipse(x, y, r, r * 0.6, 0, 0, TAU); c.fill();
  c.strokeStyle = "#6E93A8"; c.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const px = x + titre(i, 3) * r * 1.4, py = y + titre(i, 7) * r * 0.8, s = r * 0.22;
    for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3; c.beginPath(); c.moveTo(px - Math.cos(a) * s, py - Math.sin(a) * s); c.lineTo(px + Math.cos(a) * s, py + Math.sin(a) * s); c.stroke(); } }
  c.restore();
}
/** Üstten bakışlı sahnelerin (barikat, nöbet) çevre nesneleri: ağaç, ot, yalak suyu, kaya, kar yığını. k: birim başına piksel. */
export function cevreNesnesi(c: CanvasRenderingContext2D, cins: string, x: number, y: number, k: number, donmus: boolean, tukendi: boolean, kurumus = false) {
  c.save(); if (kurumus) { c.filter = "sepia(0.9) saturate(0.4) brightness(1.1)"; donmus = false; } c.lineWidth = 1.2; c.strokeStyle = "rgba(42,39,34,.75)";
  if (cins === "agac") {
    c.fillStyle = "rgba(42,39,34,.18)"; c.beginPath(); c.ellipse(x + k, y + k * 0.6, k * 5, k * 2.2, 0, 0, TAU); c.fill();
    c.fillStyle = "#6B4A2E"; c.fillRect(x - k * 0.6, y - k * 3, k * 1.2, k * 3);
    c.fillStyle = donmus ? "#C9D8E0" : "#6E8F4E"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + titre(i, 2) * k * 4, y - k * 5 + titre(i, 5) * k * 3, k * 2.6, 0, TAU); c.fill(); c.stroke(); }
  } else if (cins === "ot") {
    c.strokeStyle = donmus ? "#8FAFC0" : "#6E7C3C"; c.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) { const px = x + titre(i, 1) * k * 7, py = y + titre(i, 4) * k * 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px - k * 0.6, py - k * 2.4); c.moveTo(px, py); c.lineTo(px + k * 0.7, py - k * 2.1); c.stroke(); }
  } else if (cins === "su") {
    c.fillStyle = "#8A6A44"; c.beginPath(); c.ellipse(x, y, k * 5.2, k * 2.8, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = tukendi ? "rgba(141,179,191,.25)" : "#8DB3BF"; c.beginPath(); c.ellipse(x, y - k * 0.3, k * 4.2, k * 2, 0, 0, TAU); c.fill();
  } else if (cins === "kaya") {
    c.fillStyle = tukendi ? "#C9BFAE" : "#A9A08C"; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + (i - 1) * k * 2.4, y - (i % 2) * k, k * 2.4, k * 1.7, 0, 0, TAU); c.fill(); c.stroke(); }
  } else if (cins === "kar") {
    c.fillStyle = tukendi ? "#A08A66" : "#F4F7F9"; c.beginPath(); c.ellipse(x, y, k * 5, k * 2.6, 0, 0, TAU); c.fill(); c.stroke();
  }
  if (donmus) kiragi(c, x, y - (cins === "agac" ? k * 4 : 0), k * 4);
  c.restore();
}

/* ---------- güç çekişi: bağlı büyüde ısı zincirden akar, sana varınca parlar (dört sahnede aynı) ---------- */
export interface Cekis { yol: [number, number][]; t0: number; ates: boolean }
/** Akışın süresi (ms); son çeyreğinde varılan yerde halka açılır ve "×2" yazar. */
export const CEKIS_MS = 450;
export function cekisEkle(list: Cekis[], yol: [number, number][], yon: "ice" | "disari", now: number) { if (yol.length >= 2) list.push({ yol, t0: now, ates: yon === "ice" }); }
/** Yolun u (0..1) noktası. */
function yolNokta(yol: [number, number][], u: number): [number, number] {
  const L: number[] = [0]; for (let i = 1; i < yol.length; i++) L.push(L[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
  const hedef = Math.max(0, Math.min(1, u)) * L[L.length - 1];
  for (let i = 1; i < yol.length; i++) if (L[i] >= hedef) { const k = (hedef - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [yol[i - 1][0] + (yol[i][0] - yol[i - 1][0]) * k, yol[i - 1][1] + (yol[i][1] - yol[i - 1][1]) * k]; }
  return yol[yol.length - 1];
}
/** Ateşte sıcak turuncu, buzda soğuk mavi damlalar yol boyunca akar; sen (ya da buzda uç) parlar, "×2" yazar. */
export function cekisCiz(c: CanvasRenderingContext2D, list: Cekis[], now: number, k = 1) {
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i]; const t = (now - e.t0) / CEKIS_MS; if (t >= 1.6) { list.splice(i, 1); continue; }
    const [ana, acik] = e.ates ? ["#E0702A", "#FFE2A0"] : ["#4F8FC0", "#E6F4FF"];
    c.save(); c.globalCompositeOperation = "lighter";
    if (t < 1) for (let j = 0; j < 7; j++) {   // akan damlalar
      const u = t * 1.25 - j * 0.07; if (u < 0 || u > 1) continue; const [x, y] = yolNokta(e.yol, u); const r = (5 - j * 0.5) * k;
      const gr = c.createRadialGradient(x, y, 0, x, y, r * 2.2); gr.addColorStop(0, acik); gr.addColorStop(0.4, ana); gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    }
    const v = (t - 0.75) / 0.85; const [ex, ey] = e.yol[e.yol.length - 1];
    if (v > 0 && v < 1) {   // varınca: halka ve parıltı
      c.globalAlpha = 1 - v; c.strokeStyle = ana; c.lineWidth = 3 * k * (1 - v) + 0.5;
      c.beginPath(); c.arc(ex, ey, (8 + v * 26) * k, 0, TAU); c.stroke();
      const gr = c.createRadialGradient(ex, ey, 0, ex, ey, 22 * k); gr.addColorStop(0, acik); gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr; c.beginPath(); c.arc(ex, ey, 22 * k, 0, TAU); c.fill();
      c.globalCompositeOperation = "source-over"; c.globalAlpha = Math.min(1, (1 - v) * 1.6);
      c.font = `700 ${Math.round(30 * k)}px Caveat, cursive`; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(243,236,220,.9)";
      c.strokeText("×2", ex, ey - (18 + v * 10) * k); c.fillStyle = e.ates ? "#9E3423" : "#2E6486"; c.fillText("×2", ex, ey - (18 + v * 10) * k);
    }
    c.restore();
  }
}
