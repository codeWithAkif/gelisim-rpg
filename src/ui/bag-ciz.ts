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
