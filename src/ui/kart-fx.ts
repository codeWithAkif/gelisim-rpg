// Kart düellosu efektleri (tuval): alev topu (fire-fx.ts ile, barikat ve nöbetteki alevin aynısı), ok, buz, kaya, su,
// rüzgâr mermileri; ısırık, pençe, kılıç, yumruk, kök vuruşları; şimşek; şifa artısı, zırh kalkanı; uçan sayılar.
import { drawFlames, drawEmbers, type Ember } from "./fire-fx";
import type { Fx } from "../engine/kart";

export interface Nokta { x: number; y: number }
type G = CanvasRenderingContext2D;
const ease = (p: number) => 1 - (1 - p) * (1 - p);
const ara = (a: Nokta, b: Nokta, p: number): Nokta => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p });
const MUREKKEP = "#2A2722";
/** Kaynaktan hedefe uçan efektler; ötekiler hedefte belirir. */
export const MERMI = new Set<Fx>(["ates", "ok", "buz", "kaya", "su", "ruzgar"]);
export const MERMI_SN = 380, VURUS_SN = 360;

/** Mermi: p 0..1 yol boyunca. Kaya yay çizerek düşer. */
export function mermiCiz(g: G, fx: Fx, a: Nokta, b: Nokta, p: number, now: number, embers: Ember[]) {
  const q = ease(p); const c = ara(a, b, q); const ang = Math.atan2(b.y - a.y, b.x - a.x);
  if (fx === "kaya") c.y -= Math.sin(q * Math.PI) * 60;
  g.save();
  switch (fx) {
    case "ates": {
      g.translate(c.x, c.y); g.rotate(ang + Math.PI / 2); drawFlames(g, embers, 0, 10, 16, 3, now, 1); g.restore(); g.save();
      g.fillStyle = "#FFD27A"; g.beginPath(); g.arc(c.x, c.y, 7, 0, 7); g.fill();
      if (Math.random() < 0.6) embers.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 0.4, vy: -0.2 - Math.random() * 0.3, t0: now, smoke: Math.random() < 0.5 });
      break; }
    case "ok": {
      g.translate(c.x, c.y); g.rotate(ang); g.strokeStyle = "#6B4A2A"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-26, 0); g.lineTo(6, 0); g.stroke();
      g.fillStyle = MUREKKEP; g.beginPath(); g.moveTo(12, 0); g.lineTo(3, -4); g.lineTo(3, 4); g.closePath(); g.fill();
      g.strokeStyle = "#9E3423"; g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-26, 0); g.lineTo(-31, 5 * s); g.moveTo(-21, 0); g.lineTo(-26, 5 * s); g.stroke(); }
      break; }
    case "buz": {
      g.translate(c.x, c.y); g.rotate(ang); g.fillStyle = "rgba(170,220,235,.9)"; g.strokeStyle = "#2E6A86"; g.lineWidth = 1.3;
      for (const [dx, dy, s] of [[0, 0, 1], [-14, -6, 0.6], [-14, 6, 0.6]]) { g.beginPath(); g.moveTo(dx + 12 * s, dy); g.lineTo(dx - 8 * s, dy - 4 * s); g.lineTo(dx - 8 * s, dy + 4 * s); g.closePath(); g.fill(); g.stroke(); }
      break; }
    case "kaya": {
      g.fillStyle = "#8A6B44"; g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; g.translate(c.x, c.y); g.rotate(q * 6);
      g.beginPath(); g.moveTo(-9, -4); g.lineTo(-3, -10); g.lineTo(8, -7); g.lineTo(10, 3); g.lineTo(2, 10); g.lineTo(-9, 6); g.closePath(); g.fill(); g.stroke();
      break; }
    case "su": {
      g.fillStyle = "rgba(60,130,180,.85)"; g.strokeStyle = "#2E4C7A"; g.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) { const t = ara(a, b, Math.max(0, q - i * 0.06)); g.beginPath(); g.arc(t.x, t.y, 8 - i * 1.6, 0, 7); g.fill(); if (!i) g.stroke(); }
      break; }
    case "ruzgar": {
      g.strokeStyle = "rgba(90,110,100,.8)"; g.lineWidth = 2;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(c.x - i * 8 * Math.cos(ang), c.y - i * 8 * Math.sin(ang), 10 - i * 2, now / 90 + i, now / 90 + i + 4); g.stroke(); }
      break; }
  }
  g.restore();
}

/** Vuruş hedefte: p 0..1. Mermiler de varınca kendi patlamasını çizer. */
export function vurusCiz(g: G, fx: Fx, b: Nokta, p: number, now: number, embers: Ember[]) {
  const s = 30; g.save(); g.lineCap = "round"; g.lineJoin = "round";
  switch (fx) {
    case "ates": drawFlames(g, embers, b.x, b.y + 12, 22 * (1 - p * 0.6), 5, now, 1 - p); break;
    case "isirik": {   // iki çene kapanır: üst ve alt diş sırası
      const k = Math.min(1, p * 2.2), acik = (1 - k) * 22; g.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
      for (const yon of [-1, 1]) { const y0 = b.y + yon * (4 + acik);
        g.fillStyle = "#F4EEDC"; g.strokeStyle = MUREKKEP; g.lineWidth = 1.4; g.beginPath(); g.moveTo(b.x - s, y0);
        for (let i = 0; i <= 6; i++) { const x = b.x - s + i * s / 3; g.lineTo(x, y0); if (i < 6) g.lineTo(x + s / 6, y0 - yon * 11); }
        g.closePath(); g.fill(); g.stroke(); }
      if (k >= 1) { g.fillStyle = "rgba(158,52,35,.75)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(b.x - s + 6 + i * s / 2.5, b.y + (i % 2 ? 5 : -5), 2.6, 0, 7); g.fill(); } }
      break; }
    case "pence": {   // üç pençe izi çapraz
      g.strokeStyle = "rgba(158,52,35,.9)"; g.lineWidth = 3.2; const k = Math.min(1, p * 2.5); g.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(b.x - 22 + i * 10, b.y - 24); g.lineTo(b.x - 22 + i * 10 + 40 * k, b.y - 24 + 46 * k); g.stroke(); }
      break; }
    case "kilic": {   // kılıç yayı: hilal bir çizgi ve parıltı
      const k = Math.min(1, p * 2); g.globalAlpha = p < 0.6 ? 1 : (1 - p) / 0.4;
      g.strokeStyle = "rgba(230,232,240,.95)"; g.lineWidth = 6; g.beginPath(); g.arc(b.x - 6, b.y + 10, 34, -2.6, -2.6 + 2.2 * k); g.stroke();
      g.strokeStyle = MUREKKEP; g.lineWidth = 1.6; g.beginPath(); g.arc(b.x - 6, b.y + 10, 37, -2.6, -2.6 + 2.2 * k); g.stroke();
      if (k >= 1) { g.strokeStyle = "rgba(158,52,35,.8)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(b.x - 18, b.y + 14); g.lineTo(b.x + 18, b.y - 10); g.stroke(); }
      break; }
    case "kok": {   // yerden kıvrılan sarmaşık
      g.strokeStyle = "#4F6A34"; g.lineWidth = 3; g.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3; const k = Math.min(1, p * 1.8);
      for (const yon of [-1, 1]) { g.beginPath(); g.moveTo(b.x + yon * 18, b.y + 30);
        for (let i = 0; i <= 12 * k; i++) { const t = i / 12; g.lineTo(b.x + yon * (18 - t * 20) + Math.sin(t * 9) * 6, b.y + 30 - t * 56); } g.stroke(); }
      break; }
    case "buz": {   // altı kollu kar kristali
      g.strokeStyle = "#2E6A86"; g.lineWidth = 2.4; g.globalAlpha = 1 - p * 0.8; const r = 10 + 20 * ease(Math.min(1, p * 2));
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); g.stroke(); }
      g.fillStyle = "rgba(170,220,235,.35)"; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
      break; }
    case "su": {
      g.fillStyle = "rgba(60,130,180,.75)"; g.globalAlpha = 1 - p;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const r = 6 + p * 34; g.beginPath(); g.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.7 - p * 10, 3.5, 0, 7); g.fill(); }
      break; }
    case "ruzgar": {
      g.strokeStyle = "rgba(90,110,100,.85)"; g.lineWidth = 2.2; g.globalAlpha = 1 - p;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(b.x, b.y, 10 + i * 9 + p * 8, p * 8 + i, p * 8 + i + 3.6); g.stroke(); }
      break; }
    case "kaya": case "yumruk": case "ok": default: {   // darbe yıldızı
      g.strokeStyle = MUREKKEP; g.lineWidth = 2; g.globalAlpha = 1 - p; const r = 8 + p * 22;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; g.beginPath(); g.moveTo(b.x + Math.cos(a) * r * 0.4, b.y + Math.sin(a) * r * 0.4); g.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); g.stroke(); }
      if (fx === "kaya") { g.fillStyle = "rgba(122,90,46,.6)"; for (let i = 0; i < 6; i++) { const a = i + 0.5; g.beginPath(); g.arc(b.x + Math.cos(a) * r * 1.1, b.y + Math.sin(a) * r * 0.8, 3, 0, 7); g.fill(); } }
      break; }
  }
  g.restore(); drawEmbers(g, embers, now);
}

/** Şimşek: kaynaktan hedefe kırık çizgi, titreşerek söner. */
export function simsekCiz(g: G, a: Nokta, b: Nokta, p: number, tohum: number) {
  if (p > 0.85 && Math.floor(p * 40) % 2) return;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  const n = 9, pts: Nokta[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const j = Math.sin((tohum + i * 7 + Math.floor(p * 6)) * 12.9898) * 43758.5453; const r = j - Math.floor(j);
    const c = ara(a, b, t); const dx = -(b.y - a.y), dy = b.x - a.x, L = Math.hypot(dx, dy) || 1; const o = (i && i < n ? (r - 0.5) * 28 : 0);
    pts.push({ x: c.x + dx / L * o, y: c.y + dy / L * o }); }
  for (const [w, c] of [[7, "rgba(255,240,150,.45)"], [3, "#FFF6C8"], [1.2, "#2E4C7A"]] as [number, string][]) {
    g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = 1 - p * 0.6; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }
  g.restore();
}

/** Şifa: yükselen yeşil artılar. Zırh: belirip sönen kalkan. */
export function sifaCiz(g: G, b: Nokta, p: number) {
  g.save(); g.strokeStyle = "#4F6A34"; g.lineWidth = 3.2; g.lineCap = "round"; g.globalAlpha = 1 - p;
  for (let i = 0; i < 3; i++) { const x = b.x + (i - 1) * 16, y = b.y - p * 34 - (i % 2) * 10, r = 6;
    g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); }
  g.restore();
}
export function zirhCiz(g: G, b: Nokta, p: number) {
  g.save(); g.globalAlpha = p < 0.5 ? p * 2 : (1 - p) * 2; g.strokeStyle = "#5B5447"; g.fillStyle = "rgba(160,150,130,.35)"; g.lineWidth = 2.5;
  const w = 26, h = 32; g.beginPath(); g.moveTo(b.x, b.y - h); g.quadraticCurveTo(b.x + w, b.y - h + 4, b.x + w, b.y - h / 3); g.quadraticCurveTo(b.x + w * 0.8, b.y + h * 0.6, b.x, b.y + h);
  g.quadraticCurveTo(b.x - w * 0.8, b.y + h * 0.6, b.x - w, b.y - h / 3); g.quadraticCurveTo(b.x - w, b.y - h + 4, b.x, b.y - h); g.fill(); g.stroke();
  g.restore();
}
/** Uçan sayı: hasar kırmızı, şifa yeşil, zırh gri. */
export function sayiCiz(g: G, metin: string, renk: string, b: Nokta, p: number) {
  g.save(); g.font = `700 ${30 + (1 - p) * 8}px Caveat, cursive`; g.textAlign = "center"; g.globalAlpha = p < 0.75 ? 1 : (1 - p) / 0.25;
  g.lineWidth = 4; g.strokeStyle = "#EAE0C8"; g.strokeText(metin, b.x, b.y - 10 - p * 30); g.fillStyle = renk; g.fillText(metin, b.x, b.y - 10 - p * 30);
  g.restore();
}

/** Kart üstündeki küçük işaret (resmi olmayan büyü kartları için): mürekkep çizgisi SVG. */
export function fxIkon(fx: Fx, boy = 40): string {
  const P: Record<Fx, string> = {
    ates: `<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 3-11 3 2 4 4 4 7 1-1 2-2 2-4 2 2 3 5 3 8 0 3-2 6-6 6z" fill="#D6621F" stroke="#9E3423"/><path d="M12 20c-2 0-3-1-3-3 0-2 2-3 2-5 2 2 3 3 3 5s-1 3-2 3z" fill="#FFD27A"/>`,
    ok: `<path d="M4 20L18 6" stroke="#6B4A2A" stroke-width="2"/><path d="M20 4l-6 1 5 5z" fill="#2A2722"/><path d="M4 20l-1-4M4 20l4 1M6 18l-1-4M6 18l4 1" stroke="#9E3423"/>`,
    isirik: `<path d="M3 8h18l-2 4-2-3-2 3-2-3-2 3-2-3-2 3-2-3zM3 16h18l-2-4-2 3-2-3-2 3-2-3-2 3-2-3-2 3z" fill="#F4EEDC" stroke="#2A2722"/>`,
    pence: `<path d="M5 4l10 15M9 3l10 15M13 2l8 13" stroke="#9E3423" stroke-width="2.2"/>`,
    kilic: `<path d="M5 19L18 6l2-2-1 3L7 20zM4 16l4 4M3 21l2-2" stroke="#2A2722" stroke-width="1.6" fill="#DCDDE4"/>`,
    simsek: `<path d="M14 2L5 13h6l-2 9 9-12h-6z" fill="#FFE88A" stroke="#2E4C7A"/>`,
    buz: `<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M10 4l2 2 2-2M10 20l2-2 2 2" stroke="#2E6A86" stroke-width="1.8"/>`,
    kaya: `<path d="M4 15l3-7 7-3 6 5 1 7-7 3-8-1z" fill="#8A6B44" stroke="#2A2722"/>`,
    su: `<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#3C82B4" stroke="#2E4C7A"/>`,
    ruzgar: `<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" stroke="#5B6F64" stroke-width="2"/>`,
    kok: `<path d="M12 22c0-6-6-7-6-12 0-3 3-5 5-4M12 22c0-5 6-6 6-11 0-3-2-4-4-3" stroke="#4F6A34" stroke-width="2"/><path d="M8 9c-2 0-3-1-3-3 2 0 3 1 3 3zM16 8c2 0 3-1 3-3-2 0-3 1-3 3z" fill="#7C9A4E"/>`,
    sifa: `<path d="M12 4v16M4 12h16" stroke="#4F6A34" stroke-width="4"/>`,
    zirh: `<path d="M12 2c3 1 6 2 8 2 0 9-3 15-8 18C7 19 4 13 4 4c2 0 5-1 8-2z" fill="#C9BFA6" stroke="#5B5447" stroke-width="1.6"/>`,
    yumruk: `<path d="M12 3l2 6 6-2-4 5 5 4-6 0 0 6-3-5-4 4 1-6-6-1 5-3-3-5 5 2z" fill="#F0C66A" stroke="#2A2722"/>`,
  };
  return `<svg width="${boy}" height="${boy}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[fx] ?? P.yumruk}</svg>`;
}
