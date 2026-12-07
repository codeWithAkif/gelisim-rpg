// Kazık barikat çizimi: barikat savaşında ve nöbette aynı. İki yatay kütük, düşmana doğru eğik, ucu sivriltilmiş kazıklar;
// yerde gölge. Hasar aldıkça kazıklar eksilir, kalanlar yamulur. Buz duvarı aynı biçimde buz renginde.
export interface KazikRenk { govde: string; acik: string; uc: string; murekkep: string; kutuk: string }
const AGAC: KazikRenk = { govde: "#8A6A45", acik: "#B08A5E", uc: "#D9BC8C", murekkep: "#3A2A1A", kutuk: "#6B4A2E" };
const BUZ: KazikRenk = { govde: "#BFE0EE", acik: "#E6F4FA", uc: "#FFFFFF", murekkep: "#3C6E8C", kutuk: "#8CC4E0" };
const rnd = (seed: number, i: number) => { const j = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return j - Math.floor(j); };

/**
 * ax..by: barikatın iki ucu (ekran px). ox, oy: düşmana bakan yön (birim vektör, ekran). s: bir oyun biriminin px karşılığı.
 * f: kalan dayanıklılık (0..1). seed: barikatın kimliği (kazıkların düzensizliği sabit kalsın).
 */
export function kazikCiz(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, ox: number, oy: number, s: number, f: number, seed: number, buz = false) {
  const R = buz ? BUZ : AGAC; const L = Math.hypot(bx - ax, by - ay); if (L < 1) return;
  const n = Math.max(3, Math.round(L / (s * 1.5))); const lean = s * 1.3;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  // yerdeki gölge
  g.strokeStyle = "rgba(40,30,20,.22)"; g.lineWidth = s * 1.6; g.beginPath(); g.moveTo(ax + ox * s * 0.6, ay + s * 0.5); g.lineTo(bx + ox * s * 0.6, by + s * 0.5); g.stroke();
  const kutuk = (h: number) => { g.strokeStyle = R.murekkep; g.lineWidth = s * 0.75 + 2; g.beginPath(); g.moveTo(ax, ay - h); g.lineTo(bx, by - h); g.stroke();
    g.strokeStyle = R.kutuk; g.lineWidth = s * 0.75; g.stroke(); g.strokeStyle = R.acik; g.lineWidth = Math.max(1, s * 0.18); g.beginPath(); g.moveTo(ax, ay - h - s * 0.2); g.lineTo(bx, by - h - s * 0.2); g.stroke(); };
  kutuk(s * 0.45);
  for (let i = 0; i < n; i++) {
    const kirik = f < 0.7 && rnd(seed, i) > f + 0.25; if (kirik) continue;   // hasar aldıkça kazık eksilir
    const u = (i + 0.5) / n; const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
    const yam = (1 - f) * (rnd(seed, i + 40) - 0.5) * 1.2; const h = s * (3 + rnd(seed, i + 9) * 0.8);
    const tx = x + ox * lean + yam * s, ty = y - h + oy * lean * 0.2; const w = s * 0.32;   // düşmana eğik ama hep yukarı
    // kazık gövdesi: altta kalın, uca doğru sivrilir
    const px = -(ty - y), py = tx - x, pl = Math.hypot(px, py) || 1; const nx = px / pl * w, ny = py / pl * w;
    const sx = x + (tx - x) * 0.78, sy = y + (ty - y) * 0.78;   // sivriltilmiş kısmın başladığı yer
    g.fillStyle = R.govde; g.strokeStyle = R.murekkep; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(x - nx, y - ny); g.lineTo(sx - nx, sy - ny); g.lineTo(tx, ty); g.lineTo(sx + nx, sy + ny); g.lineTo(x + nx, y + ny); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = R.uc; g.beginPath(); g.moveTo(sx - nx, sy - ny); g.lineTo(tx, ty); g.lineTo(sx + nx, sy + ny); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = R.acik; g.lineWidth = Math.max(1, s * 0.12); g.beginPath(); g.moveTo(x - nx * 0.4, y - ny * 0.4); g.lineTo(sx - nx * 0.4, sy - ny * 0.4); g.stroke();
  }
  kutuk(s * 1.25);
  // bağ ipi: kütüklerin kazıklara bağlandığı yerler
  g.strokeStyle = R.murekkep; g.lineWidth = 1;
  for (let i = 0; i < n; i += 2) { const u = (i + 0.5) / n; const x = ax + (bx - ax) * u, y = ay + (by - ay) * u; g.beginPath(); g.moveTo(x - s * 0.25, y - s * 1.0); g.lineTo(x + s * 0.25, y - s * 1.45); g.stroke(); }
  if (f < 1) { const mx = (ax + bx) / 2, my = (ay + by) / 2 - s * 3.6, W = Math.min(26, L * 0.6);
    g.fillStyle = "rgba(20,16,10,.6)"; g.fillRect(mx - W / 2 - 1, my - 1, W + 2, 5); g.fillStyle = f > 0.4 ? "#5B8A3A" : "#9E3423"; g.fillRect(mx - W / 2, my, W * Math.max(0, f), 3); }
  g.restore();
}
