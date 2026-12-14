// Elle çizilmiş görünüm: titrek mürekkep çizgileri, eskizler, vücut çizimi.
// Her şey SVG metni olarak üretilir; görsel dosya gerekmez.
import { _t } from "../i18n";

/** Tohuma bağlı küçük rastgelelik: aynı çizim her açılışta aynı titrer. */
function jitter(seed: number) {
  let t = seed | 0;
  return () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), t | 1); r ^= r + Math.imul(r ^ (r >>> 7), r | 61); return (((r ^ (r >>> 14)) >>> 0) / 4294967296) - 0.5; };
}
export function esc(v: unknown): string {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

/** Noktaları titreterek bir yol üretir. */
export function roughPath(pts: [number, number][], amp: number, seed: number, close = false): string {
  const j = jitter(seed);
  const p = pts.map(([x, y]) => [x + j() * amp, y + j() * amp]);
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i];
    const mx = (x0 + x1) / 2 + j() * amp, my = (y0 + y1) / 2 + j() * amp;
    d += ` Q${mx.toFixed(1)},${my.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return close ? d + " Z" : d;
}
export function roughEllipse(cx: number, cy: number, rx: number, ry: number, amp: number, seed: number, n = 14): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return roughPath(pts, amp, seed);
}

/** Mürekkep çubuk: değer/üst sınır, tarama doldurmalı. */
export function inkBar(frac: number, pendingFrac = 0, seed = 1): string {
  const w = 100, f = Math.max(0, Math.min(1, frac)), pf = Math.max(0, Math.min(1 - f, pendingFrac));
  const outline = roughPath([[0, 1], [w, 0.5], [w, 7], [0, 7.5]], 0.6, seed, true);
  let hatch = "";
  for (let x = 2; x < f * w; x += 3) hatch += `M${x},7 L${x + 3},1 `;
  return `<svg viewBox="-1 -1 102 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="${hatch}" stroke="var(--ink)" stroke-width=".9" fill="none" vector-effect="non-scaling-stroke"/>
    ${pf > 0 ? `<rect x="${f * w}" y="1" width="${pf * w}" height="6" fill="var(--green)" opacity=".35"/>` : ""}
    <path d="${outline}" stroke="var(--ink)" stroke-width="1.1" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
}

/** Kişi portresi: isme göre değişen basit eskiz. */
export function portrait(name: string, size = 46, known = true): string {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
  const j = jitter(h);
  const head = roughEllipse(23, 22, 11 + j() * 2, 13 + j() * 2, 1.2, h);
  const hair = roughPath([[11, 18], [15, 9 + j() * 3], [23, 7], [31, 9 + j() * 3], [35, 18]], 1.5, h + 1);
  const beard = (h & 3) === 0 ? `<path d="${roughPath([[14, 26], [18, 36], [23, 38], [28, 36], [32, 26]], 1.2, h + 2)}"/>` : "";
  const scarf = (h & 4) ? `<path d="${roughPath([[10, 14], [23, 4], [36, 14]], 1.4, h + 3)}" stroke-width="2"/>` : "";
  const body = roughPath([[6, 46], [10, 38], [23, 35], [36, 38], [40, 46]], 1.2, h + 4);
  if (!known) return `<svg width="${size}" height="${size}" viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="var(--pencil)" stroke-width="1.2" stroke-dasharray="3 3"><path d="${head}"/><path d="${body}"/></g><text x="23" y="27" text-anchor="middle" font-family="var(--f-hand)" font-size="16" fill="var(--pencil)">?</text></svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round">
    <path d="${body}"/><path d="${head}"/><path d="${hair}"/>${beard}${scarf}
    <circle cx="${19 + j()}" cy="21" r=".9" fill="var(--ink)"/><circle cx="${27 + j()}" cy="21" r=".9" fill="var(--ink)"/>
    <path d="${roughPath([[20, 29], [23, 30], [26, 29]], 0.6, h + 5)}"/></g></svg>`;
}

/** Kurt eskizi: gözlem yeteneği arttıkça çizim gelişir, bilinen zayıf noktalar kırmızıyla işaretlenir. */
/** Kurt hattı (200 × 130 kutuda, sola bakar). */
export const WOLF_OUTLINE: [number, number][] = [[10, 58], [26, 50], [40, 40], [47, 26], [54, 38], [61, 30], [64, 44], [82, 52], [112, 46], [142, 48], [166, 52], [182, 48], [196, 36], [192, 54], [176, 64], [171, 92], [175, 118], [165, 118], [158, 94], [150, 80], [120, 82], [98, 84], [88, 118], [78, 118], [79, 90], [70, 80], [60, 72], [46, 70], [30, 66], [12, 62]];
export function wolfSketch(opts: { detail: number; marks: { name: string; at: [number, number] }[]; width?: number; seed?: number; labels?: boolean }): string {
  const { detail, marks, width = 200, seed = 7, labels = true } = opts;
  const amp = detail < 12 ? 4 : detail < 25 ? 2 : 1.2;
  const outline = WOLF_OUTLINE;
  let body = `<path d="${roughPath(outline, amp, seed, true)}" fill="${detail >= 25 ? "rgba(42,39,34,.06)" : "none"}"/>`;
  if (detail >= 12) {
    body += `<path d="${roughPath(outline, amp * 1.2, seed + 9, true)}" opacity=".45"/>`;
    body += `<circle cx="36" cy="50" r="1.6" fill="var(--ink)"/>`;
    for (let i = 0; i < 7; i++) { const x = 90 + i * 11; body += `<path d="${roughPath([[x, 50], [x + 5, 58]], 0.8, seed + 20 + i)}" opacity=".6"/>`; }
  }
  if (detail >= 25) {
    body += `<path d="${roughPath([[64, 48], [74, 64], [70, 80]], 1, seed + 40)}" opacity=".5"/>`;
    body += `<path d="${roughPath([[150, 58], [160, 72], [158, 94]], 1, seed + 41)}" opacity=".5"/>`;
    for (let i = 0; i < 9; i++) { const x = 104 + i * 6; body += `<path d="M${x},${66} L${x + 4},${78}" opacity=".35"/>`; }
  }
  const mk = marks.map((m, i) => {
    const x = m.at[0] * 200, y = m.at[1] * 130;
    const lx = x < 100 ? 4 : 120, ly = 12 + i * 15;
    return `<g stroke="var(--red)" stroke-width="2" stroke-linecap="round"><path d="M${x - 5},${y - 5} L${x + 5},${y + 5} M${x + 5},${y - 5} L${x - 5},${y + 5}"/></g>
      ${labels ? `<path d="M${x},${y} L${lx + (x < 100 ? 30 : 0)},${ly + 3}" stroke="var(--red)" stroke-width=".8" fill="none" stroke-dasharray="2 2"/>
      <text x="${lx}" y="${ly}" font-family="var(--f-hand)" font-size="13" fill="var(--red)">${esc(m.name)}</text>` : ""}`;
  }).join("");
  const h = Math.round(width * 0.65);
  return _t`<svg width="${width}" height="${h}" viewBox="0 0 200 130" aria-label="Kurt eskizi"><g fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</g>${mk}</svg>`;
}

/** İnsan hattı (200 × 130 kutuda, sağ eli boş, sol elinde kılıç): kurt eskizi gibi gelişen karakalem. */
export const HUMAN_OUTLINE: [number, number][] = [[96, 26], [104, 26], [115, 31], [126, 50], [132, 65], [130, 69], [126, 67], [119, 52], [112, 40], [111, 55], [112, 72],
  [113, 90], [114, 106], [113, 124], [118, 126], [106, 126], [106, 106], [103, 80], [100, 76], [97, 80], [94, 106], [94, 126], [82, 126], [87, 124], [86, 106], [87, 90],
  [88, 72], [89, 55], [86, 42], [76, 54], [64, 66], [58, 68], [56, 64], [62, 58], [72, 46], [85, 31]];
/** Etiketler işaretin hizasında, iki yandaki sütunlarda; üst üste binmesin diye aralanır. */
function yanEtiket(marks: { name: string; at: [number, number] }[], W: number, H: number, sol: number, sag: number): string {
  const yer = marks.map((m, i) => ({ m, i, x: m.at[0] * W, y: m.at[1] * H, sag: m.at[0] * W >= W / 2 }));
  let out = "";
  for (const yan of [false, true]) {
    const list = yer.filter(e => e.sag === yan).sort((p, q) => p.y - q.y); let son = -99;
    for (const e of list) {
      const w = e.m.name.length * 6.4;   // yazının yaklaşık genişliği
      let ly = Math.min(H - 4, Math.max(12, Math.max(e.y + 4, son + 15)));
      // yazı işarete yetişiyorsa işaretin biraz üstüne çıkar
      const carpar = yan ? sag - w < e.x + 8 : sol + w > e.x - 8;
      if (carpar) ly = Math.max(12, Math.max(e.y - 12, son + 15));
      son = ly;
      const lx = yan ? sag : sol;
      const ucX = yan ? Math.max(e.x + 6, sag - w - 3) : Math.min(e.x - 6, sol + w + 3);
      out += `<path d="M${e.x},${e.y} L${ucX},${ly - 4}" stroke="var(--red)" stroke-width=".8" fill="none" stroke-dasharray="2 2"/>
        <text x="${lx}" y="${ly}" text-anchor="${yan ? "end" : "start"}" font-family="var(--f-hand)" font-size="13" fill="var(--red)">${esc(e.m.name)}</text>`;
    }
  }
  return out;
}
/** İnsan eskizi (savaş paneli ve gözlemler). detail: gözlem ve anatomi bilgisi; arttıkça çizim oturur, tarama gölgeler gelir.
 *  iskelet: bütün zayıf noktalar bulununca kemiklerin yeri de soluk çizilir (kurt anatomisi gibi). */
export function humanSketch(opts: { marks: { name: string; at: [number, number] }[]; width?: number; labels?: boolean; seed?: number; detail?: number; iskelet?: boolean }): string {
  const { marks, width = 200, labels = true, seed = 3, detail = 20, iskelet = false } = opts;
  const amp = detail < 12 ? 3.5 : detail < 25 ? 1.8 : 1.1;
  const R = (pts: [number, number][], a: number, s: number, ek = "") => `<path d="${roughPath(pts, a, seed + s)}"${ek}/>`;
  let body = `<path d="${roughPath(HUMAN_OUTLINE, amp, seed, true)}" fill="${detail >= 25 ? "rgba(42,39,34,.07)" : "none"}"/>`
    + `<path d="${roughEllipse(100, 16, 8, 10, amp * 0.5, seed + 1)}"/>`
    + R([[58, 66], [40, 40]], amp * 0.4, 7, ' stroke-width="2.2" opacity=".75"');   // kılıç
  if (detail >= 12) {
    body += `<path d="${roughPath(HUMAN_OUTLINE, amp * 1.3, seed + 9, true)}" opacity=".4"/>`;
    body += `<circle cx="97" cy="15" r=".9" fill="var(--ink)"/><circle cx="103" cy="15" r=".9" fill="var(--ink)"/>` + R([[100, 16], [99, 19], [101, 19]], 0.3, 11, ' opacity=".6"');
    body += R([[92, 30], [100, 38], [108, 30]], 0.6, 12, ' opacity=".55"');          // yaka
    body += R([[89, 60], [111, 60]], 0.8, 13, ' opacity=".6"');                      // kemer
    body += R([[54, 62], [62, 70]], 0.4, 14, ' opacity=".7"');                       // kabza
    body += R([[87, 104], [93, 108]], 0.5, 15, ' opacity=".45"') + R([[107, 108], [113, 104]], 0.5, 16, ' opacity=".45"');   // diz kıvrımları
  }
  if (detail >= 25) {
    // karakalem tarama: gövdenin ve bacakların gölgede kalan yanı
    for (let i = 0; i < 8; i++) { const y = 36 + i * 4.5; body += `<path d="M${104 + (i % 2)},${y} L${110},${y + 4}" opacity=".35"/>`; }
    for (let i = 0; i < 9; i++) { const y = 80 + i * 4.8; body += `<path d="M${107},${y} L${112},${y + 4}" opacity=".3"/>`; }
    for (let i = 0; i < 5; i++) { const y = 8 + i * 3; body += `<path d="M${103},${y} L${107},${y + 3}" opacity=".3"/>`; }   // saç
    body += R([[92, 33], [99, 35]], 0.4, 17, ' opacity=".45"') + R([[101, 35], [108, 33]], 0.4, 18, ' opacity=".45"');      // köprücük
    body += R([[74, 52], [77, 56]], 0.4, 19, ' opacity=".45"') + R([[122, 50], [124, 55]], 0.4, 20, ' opacity=".45"');      // dirsekler
    body += R([[41, 41], [57, 64]], 0.3, 21, ' opacity=".4" stroke-width=".8"');                                              // kılıç sırtı
    body += `<path d="${roughEllipse(100, 127, 24, 2.5, 0.6, seed + 22)}" opacity=".3"/>`;                                    // yer gölgesi
  }
  if (detail >= 40) for (let i = 0; i < 6; i++) { const y = 40 + i * 5; body += `<path d="M${110},${y} L${105},${y + 4}" opacity=".22"/>`; }   // çapraz tarama
  const kemik = iskelet ? `<g stroke="#8A6A3A" stroke-width=".9" opacity=".55" fill="none" stroke-dasharray="1 1.5">
      ${R([[100, 27], [100, 70]], 0.3, 30)}${[36, 42, 48].map((y, i) => R([[92, y + 2], [100, y], [108, y + 2]], 0.3, 31 + i)).join("")}
      ${R([[92, 70], [100, 74], [108, 70]], 0.3, 35)}${R([[95, 74], [94, 106], [93, 124]], 0.3, 36)}${R([[105, 74], [106, 106], [109, 124]], 0.3, 37)}
      ${R([[89, 33], [74, 51], [61, 65]], 0.3, 38)}${R([[111, 33], [122, 51], [129, 66]], 0.3, 39)}</g>` : "";
  const mk = marks.map(m => { const x = m.at[0] * 200, y = m.at[1] * 130;
    return `<g stroke="var(--red)" stroke-width="2" stroke-linecap="round"><path d="M${x - 5},${y - 5} L${x + 5},${y + 5} M${x + 5},${y - 5} L${x - 5},${y + 5}"/></g>`; }).join("");
  return _t`<svg width="${width}" height="${Math.round(width * 0.65)}" viewBox="0 0 200 130" aria-label="İnsan eskizi"><g fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</g>${kemik}${mk}${labels ? yanEtiket(marks, 200, 130, 4, 196) : ""}</svg>`;
}

/** Vücut çizimi: kas grupları seviyesine göre koyulaşır, uykuda işlenecek kazanç kesikli yeşil çizilir. */
/** grew: bu gece işlenen gelişme; olan kaslar sabah bir süre parlar. */
/** Dövme yerleri (siluet üstünde): Lonca kalıbı kırmızı kare-çarpı, kendi rün mavi daire-çizgi; yaptırdıkça sırayla dolar. */
const DOVME_YERLERI: [number, number][] = [[100, 100], [62, 120], [138, 120], [75, 85], [125, 85], [100, 150], [88, 230], [112, 230]];
function dovmeIsaretleri(list: { kalip: "lonca" | "kendi" }[]): string {
  return list.slice(0, 8).map((d, i) => { const [x, y] = DOVME_YERLERI[i]; const c = d.kalip === "lonca" ? "#C2483A" : "#5A7FB8";
    return d.kalip === "lonca" ? `<g stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/><rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="1"/></g>` : `<g stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="6"/><path d="M${x} ${y - 6}v12"/></g>`; }).join("");
}
export function bodySketch(lv: (id: string) => number, pend: (id: string) => number, names: (id: string) => string, imageUrl?: string | null, grew: (id: string) => number = () => 0, dovme: { kalip: "lonca" | "kendi" }[] = []): string {
  const s = 3;
  const fig = [
    roughEllipse(100, 40, 20, 25, 1.4, s),
    roughPath([[92, 64], [92, 74], [70, 82], [56, 96], [50, 140], [44, 186], [42, 222]], 1.4, s + 1),
    roughPath([[108, 64], [108, 74], [130, 82], [144, 96], [150, 140], [156, 186], [158, 222]], 1.4, s + 2),
    roughPath([[70, 96], [74, 150], [76, 196], [72, 250], [76, 300], [76, 348], [94, 350], [96, 300], [98, 214]], 1.4, s + 3),
    roughPath([[130, 96], [126, 150], [124, 196], [128, 250], [124, 300], [124, 348], [106, 350], [104, 300], [102, 214]], 1.4, s + 4),
    roughPath([[62, 112], [66, 160], [62, 196]], 1, s + 5), roughPath([[138, 112], [134, 160], [138, 196]], 1, s + 6),
  ];
  type M = { id: string; shapes: [number, number, number, number][]; label: [number, number, "l" | "r"] };
  // etiketler gövdenin iki yanındaki sütunlarda; çizgiler kasa uzanır
  const muscles: M[] = [
    { id: "ust_govde", shapes: [[76, 94, 12, 10], [124, 94, 12, 10], [88, 112, 12, 9], [112, 112, 12, 9], [58, 128, 6, 14], [142, 128, 6, 14]], label: [-66, 92, "l"] },
    { id: "kavrama", shapes: [[51, 172, 5, 16], [149, 172, 5, 16]], label: [-66, 176, "l"] },
    { id: "core", shapes: [[100, 150, 13, 24]], label: [266, 176, "r"] },
    { id: "bacak", shapes: [[86, 240, 10, 28], [114, 240, 10, 28], [86, 312, 7, 20], [114, 312, 7, 20]], label: [-66, 262, "l"] },
  ];
  const labelAt = (x: number, y: number, side: "l" | "r", name: string, val: string, color = "var(--ink)") =>
    `<text x="${x}" y="${y - 4}" text-anchor="${side === "l" ? "start" : "end"}" font-family="var(--f-hand)" font-size="16" fill="${color}">${esc(name)}</text>
     <text x="${x}" y="${y + 12}" text-anchor="${side === "l" ? "start" : "end"}" font-family="var(--f-hand)" font-size="15" fill="var(--ink-soft)">${val}</text>`;
  let parts = "";
  muscles.forEach((m, mi) => {
    const v = lv(m.id), p = pend(m.id);
    const op = Math.min(0.8, 0.05 + (v / 100) * 0.95);
    const sw = 0.8 + v / 35;
    m.shapes.forEach(([cx, cy, rx, ry], i) => {
      const grow = 1 + v / 250;
      const d = roughEllipse(cx, cy, rx * grow, ry * grow, 0.8, 50 + mi * 10 + i, 10);
      parts += `<path class="${grew(m.id) > 0.01 ? "grew" : ""}" d="${d}" fill="rgba(158,52,35,${op.toFixed(2)})" stroke="var(--red)" stroke-width="${sw.toFixed(2)}"/>`;
      if (p > 0.01) parts += `<path d="${roughEllipse(cx, cy, rx * grow + 3, ry * grow + 3, 0.6, 90 + mi * 10 + i, 10)}" fill="none" stroke="var(--green)" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    });
    const [lx, ly, side] = m.label;
    const target = side === "l" ? m.shapes[0] : m.shapes[0];
    const lineFrom = side === "l" ? lx + 52 : lx - 52;
    parts += `<path d="M${lineFrom},${ly + 2} L${target[0] - (side === "l" ? target[2] : -target[2])},${target[1]}" stroke="var(--pencil)" stroke-width=".7" fill="none"/>`;
    parts += labelAt(lx, ly, side, names(m.id), `${v.toFixed(1)}${p > 0.01 ? ` <tspan fill="var(--green)">+${p.toFixed(1)}</tspan>` : ""}`);
  });
  // kalp ve akciğerler: dayanıklılık ve nefes
  const kv = lv("kardiyo"), nv = lv("nefes"), kp = pend("kardiyo"), np = pend("nefes");
  parts += `<path d="${roughPath([[100, 126], [94, 120], [94, 114], [100, 117], [106, 114], [106, 120], [100, 126]], 0.4, 9)}" fill="rgba(158,52,35,${(0.15 + kv / 120).toFixed(2)})" stroke="var(--red)" stroke-width="1"/>
    <path d="${roughEllipse(90, 116, 7, 12, 0.5, 31)}" fill="none" stroke="var(--blue)" stroke-width="${(0.6 + nv / 40).toFixed(2)}" stroke-dasharray="2 2"/>
    <path d="${roughEllipse(110, 116, 7, 12, 0.5, 32)}" fill="none" stroke="var(--blue)" stroke-width="${(0.6 + nv / 40).toFixed(2)}" stroke-dasharray="2 2"/>
    <path d="M214,94 L106,120" stroke="var(--pencil)" stroke-width=".7" fill="none"/><path d="M214,134 L117,118" stroke="var(--pencil)" stroke-width=".7" fill="none"/>`;
  parts += labelAt(266, 92, "r", names("kardiyo"), `${kv.toFixed(1)}${kp > 0.01 ? ` <tspan fill="var(--green)">+${kp.toFixed(1)}</tspan>` : ""}`);
  parts += labelAt(266, 132, "r", names("nefes"), `${nv.toFixed(1)}${np > 0.01 ? ` <tspan fill="var(--green)">+${np.toFixed(1)}</tspan>` : ""}`, "var(--blue)");
  return _t`<svg viewBox="-70 0 340 360" role="img" aria-label="Vücut çizimi">${imageUrl ? `<image href="${imageUrl}" x="10" y="0" width="180" height="360" preserveAspectRatio="xMidYMid meet"/>` : ""}<g fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round">${imageUrl ? "" : fig.map(d => `<path d="${d}"/>`).join("")}</g>${parts}${dovmeIsaretleri(dovme)}</svg>`;
}

export const ICONS = {
  harita: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>`,
  canta: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h14l-1 11H6z"/><path d="M9 9V7a3 3 0 0 1 6 0v2M5 13h14"/></svg>`,
  defter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4.5c3-.8 5.5-.5 8 1.2v14c-2.5-1.7-5-2-8-1.2z"/><path d="M20 4.5c-3-.8-5.5-.5-8 1.2v14c2.5-1.7 5-2 8-1.2z"/></svg>`,
  vucut: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="4.5" r="2.3"/><path d="M6 9.5c4-1.5 8-1.5 12 0M12 8.5v6.5M12 15l-3 6.5M12 15l3 6.5M8 9.8 6.5 14.5M16 9.8l1.5 4.7"/></svg>`,
  calis: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="14.5" cy="4.5" r="2"/><path d="M8 9.5l4-2 3 3-2 4 3 3v3M13 14.5l-4 1-2 4M15 10.5l3.5 1.5"/></svg>`,
  uyku: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3.5a8.5 8.5 0 1 0 4.5 12.7A7.3 7.3 0 0 1 16 3.5z" fill="currentColor" fill-opacity=".12"/><path d="M5 5v3M3.5 6.5h3"/></svg>`,
  diyar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/><path d="M17 5v3.5"/></svg>`,
  isler: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 3.5h11v15.5c0 1.2-1 2-2 2H5"/><path d="M6 3.5c-1.4 0-2 1-2 2s.6 2 2 2M8.5 8h6M8.5 11.5h6M8.5 15h4"/></svg>`,
};

/** Çanta sekmelerinin simgeleri (Envanter, Teçhizat, El işi, Mutfak, Pazar): ince mürekkep hat, yazının rengini alır. */
const segSvg = (d: string) => `<svg class="seg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const SEG_ICONS: Record<string, string> = {
  // bağlı ağzı olan torba
  envanter: segSvg(`<path d="M9 6.5c-3 2-5 6-5 9.5 0 3 2.5 4.5 8 4.5s8-1.5 8-4.5c0-3.5-2-7.5-5-9.5"/><path d="M9 6.5h6M10 6.5 8.5 3.5h7L14 6.5"/><path d="M9.5 13.5c1.5 1 3.5 1 5 0"/>`),
  // kalkan ve arkasında kılıç
  techizat: segSvg(`<path d="M17.5 3.5 7 14M7 14l-1.5-1.5M7 14l1.5 1.5M5.5 15.5 3.5 17.5"/><path d="M14 9.5c2 .3 4 .3 6.5-.5 0 6-2.5 9.5-6.5 11.5-4-2-6.5-5.5-6.5-11.5" fill="currentColor" fill-opacity=".12"/>`),
  // çekiç ve keski
  elisi: segSvg(`<path d="M13.5 4.5 19.5 10.5M11.5 6.5l2-2 6 6-2 2z" fill="currentColor" fill-opacity=".12"/><path d="M13.5 9.5 4 19"/><path d="M5 5.5l3 3M6 4.5 4 6.5"/>`),
  // kulplu tencere ve buhar
  mutfak: segSvg(`<path d="M5 11h14v5.5c0 2-1.5 3.5-3.5 3.5h-7C6.5 20 5 18.5 5 16.5z" fill="currentColor" fill-opacity=".12"/><path d="M3.5 11h17M5 13H3M19 13h2"/><path d="M9.5 8c-.8-1 .8-2 0-3.5M14 8c-.8-1 .8-2 0-3.5"/>`),
  // tenteli tezgâh
  pazar: segSvg(`<path d="M3.5 9 5 4h14l1.5 5"/><path d="M3.5 9c0 1.3 1.1 2 2.2 2s2.1-.7 2.1-2c0 1.3 1 2 2.1 2s2.1-.7 2.1-2c0 1.3 1 2 2.1 2s2.1-.7 2.1-2c0 1.3 1 2 2.1 2s2.2-.7 2.2-2"/><path d="M5.5 11v9h13v-9M5.5 15.5h13"/><path d="M9 4l-1 5M15 4l1 5"/>`),
};

/** Defter sayfa sekmelerinin simgeleri: aynı ince mürekkep hat. */
export const DEFTER_ICONS: Record<string, string> = {
  hikaye: segSvg(`<path d="M5 4h11.5a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11.5M9 8h6M9 11h4"/>`),   // kapalı kitap
  gorev: segSvg(`<path d="M7 3.5h10v17H7z"/><path d="M9.5 8l1.2 1.2L13 7M9.5 12.5l1.2 1.2L13 11.5M15 8.2h0M9.5 17h5"/>`),   // işaretli liste
  tanidik: segSvg(`<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c.5-3.5 2.7-5.5 5.5-5.5s5 2 5.5 5.5"/><circle cx="16.5" cy="9" r="2.3"/><path d="M15.5 14c2.5 0 4.5 1.8 5 5"/>`),   // iki kişi
  evcil: segSvg(`<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="11.5" r="1.6"/><path d="M8 17c0-3 2.5-5.5 5-5.5s4.5 2 4 4.5c-.3 2-2.5 2.5-4.5 2-1.5-.3-2.5.8-3.5.5S8 18 8 17z" fill="currentColor" fill-opacity=".12"/>`),   // pati
  koleksiyon: segSvg(`<path d="M4 9.5h16v10H4z"/><path d="M4 9.5 6 5h12l2 4.5M9.5 13h5"/>`),   // kutu
  annem: segSvg(`<path d="M12 20.5c-3-3-8-5-8-10a4 4 0 0 1 8-1.5 4 4 0 0 1 8 1.5c0 5-5 7-8 10z" fill="currentColor" fill-opacity=".12"/>`),   // kalp
  buyu: segSvg(`<path d="M12 3c-1 3-3 4.5-3 8.5a3 3 0 0 0 6 0c0-1.7-1-3-1-4.5 1.5 1 3 3 3 6a5 5 0 0 1-10 0c0-4 3-6 5-10z" fill="currentColor" fill-opacity=".12"/>`),   // alev
  dovme: segSvg(`<path d="M12 3.5l2.2 5.2 5.3.6-4 3.6 1.2 5.6L12 15.6l-4.7 2.9 1.2-5.6-4-3.6 5.3-.6z"/>`),   // yıldız işaret
  kenar: segSvg(`<path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>`),   // kalem
  kadim: segSvg(`<path d="M5 20.5h14M7 20.5V10M17 20.5V10M12 20.5V10M4 10h16L12 4z"/>`),   // eski tapınak
  ahit: segSvg(`<path d="M6 4h12v16H6z"/><circle cx="12" cy="11" r="3.2"/><path d="M10.5 14l-1 4 2.5-1.3 2.5 1.3-1-4"/>`),   // mühürlü belge
  gozlem: segSvg(`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity=".2"/>`),   // göz
  hesap: segSvg(`<path d="M5 3.5h14v17H5z"/><path d="M8 7.5h8M8 11h2M12 11h2M16 11h0M8 14.5h2M12 14.5h2M8 18h8"/>`),   // hesap tahtası
  notlar: segSvg(`<path d="M6 3.5h9l4 4v13H6z"/><path d="M15 3.5v4h4M9 11h7M9 14h7M9 17h4"/>`),   // not kâğıdı
};

/** Yerin köşeleri (engine/yer-duzeni.ts): yer kartında ve haritada aynı simge. */
export const KOSE_ICONS: Record<string, string> = {
  konak: segSvg(`<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/><path d="M15.5 6v-2h2v3.6"/>`),   // ev
  ocak: segSvg(`<path d="M5 12h14v4c0 2.2-1.8 4-4 4H9c-2.2 0-4-1.8-4-4z" fill="currentColor" fill-opacity=".12"/><path d="M3.5 12h17"/><path d="M9.5 9c-.8-1.2.8-2.2 0-4M14 9c-.8-1.2.8-2.2 0-4"/>`),   // tencere
  pazar: SEG_ICONS.pazar,
  ilan: segSvg(`<path d="M4 4.5h16v11H4z"/><path d="M8 15.5v5M16 15.5v5"/><path d="M6.5 7h4.5v5.5H6.5zM13 7h4.5v3.5H13z" fill="currentColor" fill-opacity=".15"/><circle cx="8.7" cy="7" r=".6" fill="currentColor"/><circle cx="15.2" cy="7" r=".6" fill="currentColor"/>`),   // ilan tahtası
  usta: segSvg(`<path d="M4 8.5h12c0 2.5 2 3.5 4.5 3.5v1.5H8c-2.2 0-4-1.8-4-4z" fill="currentColor" fill-opacity=".12"/><path d="M9 13.5v3h-2.5v3h11v-3H15v-3"/>`),   // örs
  isaret: segSvg(`<path d="M7 20.5V8c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5v12.5z"/><path d="M12 7v9M9.5 9.5l2.5 2 2.5-2M10 14l2 2"/><path d="M4.5 20.5h15"/>`),   // rün taşı
  calisma: segSvg(`<circle cx="14.5" cy="4.5" r="2"/><path d="M8 9.5l4-2 3 3-2 4 3 3v3M13 14.5l-4 1-2 4M15 10.5l3.5 1.5"/>`),   // koşan
};

/** Eşya resimleri: suluboya dolgu + titrek mürekkep hat. */
export function itemIcon(id: string, size = 44): string {
  const P = (pts: [number, number][], fill: string, seed: number, close = true, extra = "") =>
    `<path d="${roughPath(pts, 0.9, seed, close)}" fill="${fill}" ${extra}/>`;
  const L = (pts: [number, number][], seed: number, extra = "") => `<path d="${roughPath(pts, 0.6, seed)}" fill="none" ${extra}/>`;
  let g = "";
  switch (id) {
    case "ekmek": g = P([[6, 30], [10, 18], [24, 13], [38, 18], [42, 30], [34, 36], [14, 36]], "#C98F4A", 1) + L([[16, 20], [20, 28]], 2) + L([[23, 18], [27, 27]], 3) + L([[30, 19], [34, 27]], 4); break;
    case "peynir": g = P([[6, 34], [40, 34], [40, 22], [6, 30]], "#E8C870", 5) + P([[6, 30], [40, 22], [30, 14]], "#F2DA8C", 6) + `<circle cx="18" cy="30" r="2.2" fill="#C9A24A"/><circle cx="30" cy="29" r="1.6" fill="#C9A24A"/>`; break;
    case "elma": g = P([[24, 14], [32, 11], [39, 18], [39, 30], [32, 40], [24, 38], [16, 40], [9, 30], [9, 18], [16, 11]], "#B8483A", 259) + L([[24, 14], [25, 6]], 260) + P([[25, 8], [33, 5], [30, 10]], "#5E8A45", 261) + `<circle cx="16" cy="20" r="2" fill="#E89A7A" stroke="none"/>`; break;
    // besleyici yiyecekler
    case "yumurta": g = P([[14, 40], [10, 30], [12, 18], [18, 10], [24, 8], [30, 10], [36, 18], [38, 30], [34, 40], [24, 43]], "#F4ECD8", 230) + P([[18, 26], [24, 22], [30, 26], [28, 32], [20, 32]], "#E8B84A", 231) + L([[10, 30], [16, 28], [20, 31], [26, 27], [32, 31], [38, 29]], 232); break;
    case "yogurt": g = P([[10, 20], [38, 20], [36, 40], [12, 40]], "#B9744A", 233) + P([[10, 20], [38, 20], [34, 15], [14, 15]], "#F6F1E4", 234) + L([[14, 26], [34, 26]], 235); break;
    case "pastirma": g = P([[8, 30], [14, 14], [40, 10], [40, 22], [34, 36], [12, 38]], "#9E3A2A", 236) + P([[8, 30], [12, 38], [34, 36], [36, 32], [14, 34]], "#C86A3A", 237) + L([[18, 18], [30, 30]], 238) + L([[26, 14], [36, 24]], 239); break;
    case "bal": g = P([[12, 16], [36, 16], [40, 26], [36, 42], [12, 42], [8, 26]], "#C9A05A", 240) + P([[14, 8], [34, 8], [36, 16], [12, 16]], "#E6D6B0", 241) + P([[14, 24], [22, 24], [24, 30], [16, 32]], "#E8A22A", 242) + P([[26, 28], [34, 28], [32, 36], [24, 36]], "#E8A22A", 243); break;
    case "pekmez": g = P([[16, 14], [32, 14], [38, 26], [34, 42], [14, 42], [10, 26]], "#6B3A2A", 244) + P([[18, 8], [30, 8], [30, 14], [18, 14]], "#C8B08A", 245) + L([[14, 30], [34, 30]], 246, 'stroke="#3A1A12"'); break;
    case "ceviz": g = P([[10, 24], [14, 12], [24, 8], [34, 12], [38, 24], [34, 36], [24, 40], [14, 36]], "#B88A5A", 247) + L([[24, 9], [22, 18], [26, 26], [22, 32], [24, 39]], 248) + L([[14, 20], [18, 26], [14, 30]], 249) + L([[34, 18], [30, 24], [34, 30]], 250); break;
    case "balik": g = P([[6, 24], [16, 14], [30, 14], [38, 22], [44, 14], [44, 34], [38, 26], [30, 34], [16, 34]], "#A88A5A", 251) + `<circle cx="14" cy="22" r="1.8" fill="var(--ink)"/>` + L([[22, 18], [24, 30]], 252) + L([[28, 18], [30, 30]], 253); break;
    case "leblebi": g = [[16, 22], [26, 18], [34, 26], [20, 32], [30, 34], [12, 32]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#E2C27A"/><path d="M${x - 2} ${y - 1}l2 3" fill="none"/>`).join(""); break;
    case "peksimet": g = P([[6, 34], [10, 24], [38, 18], [42, 26], [40, 34], [10, 40]], "#D9AE6A", 255) + P([[6, 34], [10, 40], [40, 34], [38, 30], [8, 32]], "#B98A4A", 256) + L([[16, 28], [18, 34]], 257) + L([[26, 25], [28, 32]], 258); break;
    case "degnek": g = L([[10, 40], [38, 8]], 7, 'stroke="#6B5235" stroke-width="4"') + L([[22, 26], [26, 25]], 8, 'stroke="#4A3A22" stroke-width="2"'); break;
    case "el_yapimi_bicak": g = P([[24, 24], [40, 8], [42, 10], [27, 27]], "#C9CDD1", 9) + P([[10, 38], [24, 24], [27, 27], [13, 41]], "#7B5A3A", 10) + L([[15, 32], [19, 36]], 11) + L([[18, 29], [22, 33]], 12); break;
    case "temiz_giysi": g = P([[14, 8], [20, 10], [24, 12], [28, 10], [34, 8], [42, 16], [36, 22], [34, 20], [34, 40], [14, 40], [14, 20], [12, 22], [6, 16]], "#8FA6C4", 13) + L([[24, 12], [24, 20]], 14); break;
    case "deri": g = P([[8, 14], [16, 8], [26, 10], [36, 8], [42, 16], [38, 26], [42, 36], [30, 40], [20, 36], [8, 40], [10, 28]], "#A0703F", 15) + L([[16, 18], [30, 20]], 16, 'stroke-dasharray="2 3"'); break;
    case "ip": g = `<ellipse cx="24" cy="26" rx="15" ry="11" fill="#D8C08A"/>` + [0, 1, 2, 3].map(i => `<ellipse cx="24" cy="26" rx="${15 - i * 3.5}" ry="${11 - i * 2.5}" fill="none"/>`).join("") + L([[36, 32], [42, 40]], 17); break;
    case "bez_torba": g = P([[12, 18], [36, 18], [40, 36], [24, 42], [8, 36]], "#D9C9A0", 18) + P([[18, 18], [22, 10], [26, 10], [30, 18]], "#CDBB93", 19) + L([[16, 18], [32, 18]], 20, 'stroke="#8B6A3A" stroke-width="2"'); break;
    case "deri_canta": g = P([[8, 16], [40, 16], [40, 40], [8, 40]], "#8A5A30", 21) + P([[8, 16], [40, 16], [38, 28], [10, 28]], "#A0703F", 22) + `<rect x="21" y="25" width="6" height="5" fill="#D9B54A"/>` + L([[14, 16], [20, 6], [28, 6], [34, 16]], 23, 'stroke="#5B3A1E" stroke-width="2"'); break;
    case "annenin_heybesi": g = P([[4, 14], [22, 14], [22, 40], [4, 38]], "#6E5070", 24) + P([[26, 14], [44, 14], [44, 38], [26, 40]], "#6E5070", 25) + P([[4, 14], [44, 14], [44, 20], [4, 20]], "#83647F", 26) + P([[13, 26], [16, 23], [19, 26], [16, 30]], "#9E3423", 27); break;
    case "dede_kilici": g = P([[22, 30], [40, 6], [43, 8], [26, 33]], "#D5D9DD", 28) + L([[16, 26], [30, 38]], 29, 'stroke="#8A6A2A" stroke-width="3"') + L([[8, 42], [22, 30]], 30, 'stroke="#5B3A1E" stroke-width="4"'); break;
    case "av_yayi": g = `<path d="M14,6 Q38,24 14,42" fill="none" stroke="#7B5A3A" stroke-width="3.5"/>` + L([[14, 6], [14, 42]], 31, 'stroke="#C9B98A"'); break;
    case "deri_zirh": g = P([[12, 8], [20, 12], [28, 12], [36, 8], [38, 40], [10, 40]], "#8A5A30", 32) + L([[24, 12], [24, 40]], 33) + L([[14, 24], [34, 24]], 34, 'stroke-dasharray="2 2"'); break;
    case "zincir_zirh": g = P([[12, 8], [20, 12], [28, 12], [36, 8], [38, 40], [10, 40]], "#A9ADB1", 35) + [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3].map(c => `<circle cx="${15 + c * 6 + (r % 2) * 3}" cy="${18 + r * 5}" r="2" fill="none" stroke-width=".8"/>`).join("")).join(""); break;
    case "kekik": case "nane": case "adacayi": case "isirgan": {
      const col = { kekik: "#7A8A4A", nane: "#5E9A55", adacayi: "#9AA89A", isirgan: "#4F6A34" }[id]!;
      g = L([[24, 44], [24, 8]], 40, 'stroke="#5B4A2A" stroke-width="1.6"');
      for (let i = 0; i < 4; i++) { const y = 12 + i * 8, w = id === "adacayi" ? 9 : 7;
        g += P([[24, y + 4], [24 - w, y], [24 - w - 2, y + 4], [24, y + 7]], col, 41 + i) + P([[24, y + 4], [24 + w, y], [24 + w + 2, y + 4], [24, y + 7]], col, 51 + i); }
      if (id === "isirgan") g += L([[16, 20], [14, 18]], 60) + L([[32, 28], [34, 26]], 61);
      break;
    }
    case "mantar": g = P([[18, 26], [30, 26], [29, 42], [19, 42]], "#EADCC0", 62) + P([[8, 28], [14, 14], [24, 10], [34, 14], [40, 28]], "#C96A2A", 63) + `<circle cx="18" cy="20" r="1.6" fill="#F2DAB0"/><circle cx="29" cy="18" r="1.4" fill="#F2DAB0"/>`; break;
    case "yaban_mersini": g = [[18, 24], [28, 22], [23, 32], [33, 32], [14, 33]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="#4A4A7A"/><circle cx="${x - 1.5}" cy="${y - 2}" r="1.2" fill="#9A9AC8" stroke="none"/>`).join("") + L([[28, 22], [34, 10]], 64) + P([[34, 10], [42, 8], [38, 14]], "#5E8A45", 65); break;
    case "kartal_tuyu": g = P([[10, 42], [18, 30], [30, 14], [40, 6], [36, 18], [24, 32]], "#8A6A45", 66) + L([[10, 42], [38, 8]], 67) + L([[22, 28], [16, 24]], 68) + L([[28, 20], [24, 14]], 69); break;
    case "eski_sikke": g = `<circle cx="24" cy="24" r="14" fill="#C9A24A"/><circle cx="24" cy="24" r="10" fill="none" stroke-dasharray="2 2"/>` + L([[18, 26], [20, 20], [24, 24], [28, 20], [30, 26]], 70) + L([[18, 28], [30, 28]], 71); break;
    case "yun_bork": g = P([[8, 30], [12, 14], [24, 8], [36, 14], [40, 30]], "#B9524A", 60) + P([[6, 30], [42, 30], [42, 36], [6, 36]], "#D9C9A0", 61) + L([[24, 8], [24, 4]], 62, 'stroke-width="3"'); break;
    case "deri_baslik": g = P([[8, 32], [10, 16], [24, 8], [38, 16], [40, 32], [34, 30], [24, 26], [14, 30]], "#8A5A30", 63) + L([[24, 9], [24, 26]], 64, 'stroke-dasharray="2 3"'); break;
    case "kurk_kalpak": g = P([[9, 30], [11, 12], [24, 6], [37, 12], [39, 30]], "#E8E2D4", 220) + P([[7, 28], [41, 28], [41, 36], [7, 36]], "#B9A98A", 221) + L([[16, 12], [18, 26]], 222) + L([[28, 10], [30, 26]], 223); break;
    case "kar_cizmesi": g = P([[12, 6], [22, 6], [22, 32], [30, 34], [32, 42], [10, 42]], "#6E5A44", 224) + P([[12, 6], [22, 6], [22, 14], [12, 14]], "#E8E2D4", 225) + L([[10, 40], [32, 40]], 226, 'stroke-width="2"'); break;
    case "demir_migfer": g = P([[8, 32], [10, 16], [24, 7], [38, 16], [40, 32]], "#A9AEB4", 65) + P([[22, 20], [26, 20], [26, 40], [22, 40]], "#8B9096", 66) + L([[8, 32], [40, 32]], 67, 'stroke-width="2"'); break;
    case "yun_salvar": g = P([[12, 8], [36, 8], [40, 40], [28, 40], [24, 22], [20, 40], [8, 40]], "#6F7FA0", 68) + L([[12, 12], [36, 12]], 69); break;
    case "deri_tozluk": g = P([[10, 8], [20, 8], [20, 40], [8, 40]], "#8A5A30", 70) + P([[28, 8], [38, 8], [40, 40], [28, 40]], "#8A5A30", 71) + L([[10, 18], [20, 18]], 72) + L([[28, 18], [38, 18]], 73) + L([[10, 28], [20, 28]], 74) + L([[28, 28], [39, 28]], 75); break;
    case "deri_eldiven": g = P([[12, 40], [12, 20], [14, 10], [18, 10], [19, 18], [21, 8], [25, 8], [26, 18], [28, 10], [32, 10], [32, 20], [38, 16], [40, 20], [32, 32], [30, 40]], "#A0703F", 76); break;
    case "demir_eldiven": g = P([[12, 40], [12, 20], [14, 10], [18, 10], [19, 18], [21, 8], [25, 8], [26, 18], [28, 10], [32, 10], [32, 20], [38, 16], [40, 20], [32, 32], [30, 40]], "#9BA1A8", 77) + L([[12, 30], [32, 30]], 78) + L([[14, 22], [32, 22]], 79); break;
    case "kemik_kolye": g = `<path d="M8,10 Q24,40 40,10" fill="none" stroke="#7B5A3A" stroke-width="1.5"/>` + [[14, 22], [19, 28], [24, 30], [29, 28], [34, 22]].map(([x, y], i) => P([[x - 2, y], [x + 2, y], [x, y + 8]], "#F2EAD6", 80 + i)).join(""); break;
    case "bakir_yuzuk": g = `<ellipse cx="24" cy="28" rx="12" ry="10" fill="none" stroke="#B87333" stroke-width="5"/><ellipse cx="24" cy="28" rx="12" ry="10" fill="none" stroke="var(--ink)" stroke-width="1"/>` + P([[20, 14], [28, 14], [26, 19], [22, 19]], "#C9A24A", 85); break;
    case "nazar_boncugu": g = `<circle cx="24" cy="24" r="14" fill="#2E5FA8" stroke="var(--ink)"/><circle cx="24" cy="24" r="9" fill="#F2F2F2"/><circle cx="24" cy="24" r="5.5" fill="#8EC3E8"/><circle cx="24" cy="24" r="2.5" fill="#1E1C1A"/>`; break;
    case "gumus_kupe": g = `<path d="M24,6 q6,6 0,12" fill="none" stroke="#C8CDD2" stroke-width="2.5"/>` + P([[24, 18], [32, 30], [24, 42], [16, 30]], "#DDE2E6", 86); break;
    case "hancer": g = P([[22, 26], [38, 6], [40, 8], [25, 29]], "#D5D9DD", 87) + L([[16, 24], [28, 34]], 88, 'stroke="#8A6A2A" stroke-width="3"') + L([[12, 40], [22, 28]], 89, 'stroke="#3E2A16" stroke-width="4"'); break;
    case "odun_baltasi": g = L([[12, 42], [32, 10]], 90, 'stroke="#7B5A3A" stroke-width="4"') + P([[28, 6], [40, 10], [42, 22], [32, 18], [28, 16]], "#A9AEB4", 91); break;
    case "mizrak": g = L([[8, 42], [36, 12]], 92, 'stroke="#7B5A3A" stroke-width="3"') + P([[34, 12], [44, 4], [40, 16]], "#C9CDD1", 93) + L([[32, 15], [36, 18]], 94, 'stroke="#B9524A" stroke-width="2"'); break;
    case "agac_kalkan": g = `<circle cx="24" cy="24" r="17" fill="#8A6A45" stroke="var(--ink)" stroke-width="1.4"/><circle cx="24" cy="24" r="12" fill="#A0703F"/><circle cx="24" cy="24" r="4" fill="#A9AEB4" stroke="var(--ink)"/>` + L([[9, 24], [39, 24]], 95, 'stroke-dasharray="2 3"'); break;
    default: g = mutfakIcon(id, P, L) ?? (P([[10, 10], [38, 10], [38, 38], [10, 38]], "#E1D5B8", 36) + `<text x="24" y="30" text-anchor="middle" font-family="var(--f-hand)" font-size="18" fill="var(--ink)">?</text>`);
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><g stroke="var(--ink)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`;
}

/** Gösterge simgeleri. */
export const VITAL_ICONS = {
  coin: `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="8" ry="5" fill="#9C5A2C" stroke="var(--ink)" stroke-width="1.2"/><ellipse cx="12" cy="11" rx="8" ry="5" fill="#C9813F" stroke="var(--ink)" stroke-width="1.2"/><ellipse cx="12" cy="11" rx="4.5" ry="2.6" fill="none" stroke="#7A4420" stroke-width="1"/></svg>`,
  hp: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#C2483A" stroke="var(--ink)" stroke-width="1.3"/></svg>`,
  energy: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 5 13h6l-1 9 8-12h-6z" fill="#E0B043" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  food: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14c1-5 5-8 8-8s7 3 8 8c-1 3-4 4-8 4s-7-1-8-4z" fill="#C98F4A" stroke="var(--ink)" stroke-width="1.3"/><path d="M9 9l1 4M13 8l1 5M17 10l0 4" stroke="var(--ink)" stroke-width="1" fill="none"/></svg>`,
  mana: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#5A7FB8" stroke="var(--ink)" stroke-width="1.3"/></svg>`,
  borc: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16" stroke="#7A5A8C" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="8" fill="none" stroke="var(--ink)" stroke-width="1.3"/></svg>`,
};

/** Yer kartındaki her satırın türünü gösteren küçük mürekkep simgeleri. */
const ai = (d: string, color = "var(--ink)") => `<svg class="act-ic" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ACT_ICONS: Record<string, string> = {
  // kılıç ve kalkan
  fight: ai('<path d="M3 3l10 10M3 3h3.5L14 10.5M3 3v3.5L10.5 14"/><path d="M8.5 15.5l-2 2M15.5 8.5l2-2"/><path d="M21 3l-6 6"/><path d="M13 14c0 3.2 2 5.5 5 7 3-1.5 5-3.8 5-7v-4c-1.8.6-3.4.4-5-1-1.6 1.4-3.2 1.6-5 1z" fill="rgba(158,52,35,.15)" transform="translate(-1.5 0) scale(.95)"/>', "var(--red)"),
  // görev kâğıdı
  accept: ai('<path d="M7 3h10l2 3v15H5V6z" fill="rgba(46,76,122,.08)"/><path d="M8 9h8M8 12h8M8 15h5"/><path d="M15 17l1.5 1.5L20 15"/>', "var(--blue)"),
  walk: ai('<path d="M7 3h10l2 3v15H5V6z" fill="rgba(46,76,122,.08)"/><path d="M8 9h8M8 12h8M8 15h5"/>'),
  // el ve sepet
  deliver: ai('<path d="M4 14h4l3 2h4a1.5 1.5 0 0 1 0 3H9"/><path d="M4 12v8"/><path d="M12 5h7l-1 6h-5z" fill="rgba(42,39,34,.08)"/><path d="M14 5l1-2M17 5l-1-2"/>'),
  // büyüteç
  search: ai('<circle cx="10" cy="10" r="6" fill="rgba(255,255,255,.3)"/><path d="M14.5 14.5 20 20"/><path d="M7.5 9a3 3 0 0 1 3-2.5"/>'),
  // terazi
  market: ai('<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6h6zM19 7l-3 6h6z"/><path d="M2 13a3 2 0 0 0 6 0M16 13a3 2 0 0 0 6 0"/>'),
  // sikke yığını
  partner: ai('<ellipse cx="12" cy="7" rx="7" ry="3" fill="rgba(200,150,60,.25)"/><path d="M5 7v4c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 11v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/>', "#8A5A10"),
  // hilal
  sleep: ai('<path d="M15 3a8 8 0 1 0 6 12A7 7 0 0 1 15 3z" fill="rgba(46,76,122,.1)"/><path d="M6 5v2M5 6h2"/>'),
  // gözetleme kulesi
  "pet-adopt": ai('<path d="M12 20c-5-3-8-6-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-3 7-8 10z" fill="rgba(158,52,35,.18)"/>', "var(--red)"),
  hire: ai('<circle cx="12" cy="7" r="3.2" fill="rgba(46,76,122,.15)"/><path d="M5 20c0-4 3-7 7-7s7 3 7 7"/><path d="M17 5l2 2 3-3"/>', "var(--blue)"),
  house: ai('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10" fill="rgba(139,106,69,.2)"/><path d="M10 20v-5.5h4V20"/>'),
  // açık kitap
  "session-pick": ai('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z"/><path d="M12 6v14.5"/>'),
  "show-place": ai('<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', "var(--blue)"),
};
ACT_ICONS.study = ACT_ICONS["session-pick"];
// Ölçer: termometre ve dalga
ACT_ICONS.olcer = ai('<path d="M9 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z"/><path d="M11 9v7" stroke="var(--red)"/><path d="M16 7c1.5 1 1.5 3 0 4M18.5 5.5c2.5 2 2.5 5 0 7"/>');


/** Mühendislik yapılarının mürekkep simgeleri. */
const si = (d: string, c = "var(--ink)") => `<svg class="act-ic" viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const STRUCT_ICONS: Record<string, string> = {
  barikat: si('<path d="M6 36h36" /><path d="M10 36V14l3-6 3 6v22M20 36V12l3-7 3 7v24M30 36V14l3-6 3 6v22" fill="rgba(139,106,69,.35)"/><path d="M6 28h36" stroke-dasharray="3 3"/>'),
  ilmik: si('<ellipse cx="24" cy="30" rx="14" ry="6" fill="rgba(139,106,69,.2)"/><path d="M12 30c0-10 24-10 24 0M24 12c-8 4-8 12 0 14s8-10 0-14z" /><path d="M24 12V6"/>'),
  cukur: si('<ellipse cx="24" cy="28" rx="16" ry="8" fill="rgba(42,39,34,.25)"/><path d="M14 28l3-10 3 10M22 28l3-12 3 12M30 28l3-9 3 9" fill="rgba(139,106,69,.35)"/>'),
  ates: si('<path d="M24 6c2 7 10 9 10 19a10 10 0 0 1-20 0c0-5 3-7 5-10 1 3 3 4 4 2 1-3 0-6 1-11z" fill="rgba(217,104,42,.35)" stroke="#9E3423"/><path d="M24 40a5 5 0 0 1-5-5c0-4 5-6 5-10 3 3 5 6 5 10a5 5 0 0 1-5 5z" fill="rgba(240,180,60,.6)" stroke="#B07A1E"/>'),
};

/** Görev setlerinin simgeleri (content/gorev-setleri.ts): her set bir bakışta ayırt edilsin. */
const setSvg = (d: string) => `<svg class="set-ic" viewBox="0 0 24 24" aria-hidden="true" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
export const SET_ICONS: Record<string, string> = {
  // ana hikâye: kırmızı mühür, içinde kıvılcım (Bölüm 1: Kıvılcım)
  ana: setSvg('<path d="M12 2.5l2.2 1.6 2.7-.3 1.1 2.5 2.4 1.3-.4 2.7 1.4 2.3-1.9 1.9.1 2.7-2.6.8-1.4 2.3-2.6-.8-2.4 1.4-1.9-1.9-2.7.1-.6-2.7-2.3-1.4.9-2.5-1-2.5 2.2-1.5.3-2.7 2.7-.4 1.5-2.3z" fill="#9E3423"/><path d="M12 7c.4 2 2.6 3 2.6 5.6A2.6 2.6 0 0 1 12 15.3a2.6 2.6 0 0 1-2.6-2.7c0-1.3.8-2 1.3-2.6.2 1 .8 1.4 1.1 1.4C11.6 10 11.4 8.6 12 7z" fill="#F2C14E" stroke="#5A1A10" stroke-width="1"/>'),
  // Ahitler (ilk Ölçer'in kadim büyüleri): mor mühür üstünde terazi, altında tutan iki el
  ah: setSvg('<circle cx="12" cy="12" r="9.5" fill="#5B3A6E"/><path d="M12 5.5v11M7 8h10M7 8l-2.2 4.6h4.4zM17 8l-2.2 4.6h4.4z" fill="none" stroke="#F2E3C0" stroke-width="1.2"/><path d="M4.8 12.6a2.2 1.2 0 0 0 4.4 0M14.8 12.6a2.2 1.2 0 0 0 4.4 0" fill="#F2C14E" stroke="#F2E3C0" stroke-width=".9"/><path d="M8.5 19.5c1.2-1.4 2.2-2 3.5-2s2.3.6 3.5 2" fill="none" stroke="#F2E3C0" stroke-width="1.2"/>'),
  // Gece Kedileri (hırsızlar loncası): kara kedi başı, sarı gözler
  gk: setSvg('<path d="M4.5 20.5V10L5.8 3.5l4 4.2h4.4l4-4.2 1.3 6.5v10.5z" fill="#3B3340"/><path d="M8 12.8c.8-.7 1.8-.7 2.4 0-.6.8-1.6.8-2.4 0zM13.6 12.8c.6-.7 1.6-.7 2.4 0-.8.8-1.8.8-2.4 0z" fill="#F2C14E" stroke="#F2C14E" stroke-width=".8"/><path d="M11.3 15.6h1.4l-.7.8z" fill="#C98F8F" stroke="none"/><path d="M3 15.5l4 .6M3.5 18l3.6-.6M21 15.5l-4 .6M20.5 18l-3.6-.6" stroke="#8C8292" stroke-width=".9"/>'),
  // Sarnıç Okulu (büyücüler): mavi su damlası, içinde parlayan rün
  so: setSvg('<path d="M12 2.5c3.4 5 6.5 8.2 6.5 12a6.5 6.5 0 0 1-13 0c0-3.8 3.1-7 6.5-12z" fill="#2E4C7A"/><path d="M12 9.5v8.5M12 12.5l-3-2.6M12 12.5l3-2.6M9.6 16.2 12 14.4l2.4 1.8" stroke="#BFE0EE" stroke-width="1.5" fill="none"/>'),
  // Gülizar'ın kardeşi: mühürlü mektup
  gz: setSvg('<path d="M3 6.5h18v12H3z" fill="#E8D6B0"/><path d="M3 6.5l9 7 9-7" fill="none"/><path d="M3 18.5l6.5-6M21 18.5l-6.5-6" fill="none" stroke-width="1"/><circle cx="12" cy="13.2" r="2.2" fill="#9E3423" stroke="#5A1A10" stroke-width="1"/>'),
  // yan hikâye: yeşil yaprak üstünde tüy kalem
  hikaye: setSvg('<path d="M19.5 3.5C11 4.5 6.5 9.5 5.5 18.5c3-1 4.5-2.5 6-4.5 2.6 0 5-1.5 6.2-4-1.5.2-2.6 0-3.5-.5 2.5-1 4.3-3 5.3-6z" fill="#7FA35A"/><path d="M4 20.5 15 8.5" fill="none" stroke="#2F4A1E"/>'),
  // yan iş: çekiç (küçük, tekrarlanan iş)
  yan: setSvg('<path d="M5.2 19.8 14 11" fill="none" stroke="#6B4A2E" stroke-width="2.6"/><path d="M5.2 19.8 14 11" fill="none" stroke="var(--ink)" stroke-width=".8"/><path d="M11.5 6.2l3.5-2.7 5.5 5.5-2.7 3.5-2-1.2-3.1-3.1z" fill="#8C939A"/>'),
  // günlük istek: güneş
  gunluk: setSvg('<circle cx="12" cy="12" r="4.2" fill="#E0B043"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" fill="none" stroke="#A0761C" stroke-width="1.6"/>'),
};

type Pf = (pts: [number, number][], fill: string, seed: number, close?: boolean, extra?: string) => string;
type Lf = (pts: [number, number][], seed: number, extra?: string) => string;
/** Mutfak: malzemeler, kap kacak, pişmiş yemekler (content/yemek.ts). Ortak biçimler: çuval, kâse, tabak, kavanoz. */
function mutfakIcon(id: string, P: Pf, L: Lf): string | null {
  const nokta = (c: string, pts: [number, number][], r = 1.8) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`).join("");
  const cuval = (c: string, ic: string, sd: number) => P([[12, 18], [16, 10], [32, 10], [36, 18], [40, 38], [24, 42], [8, 38]], "#D9C9A0", sd) + P([[14, 18], [34, 18], [30, 24], [18, 24]], c, sd + 1) + L([[16, 12], [32, 12]], sd + 2, 'stroke="#8B6A3A" stroke-width="2"') + ic;
  const kase = (c: string, ic: string, sd: number) => P([[6, 22], [42, 22], [36, 36], [24, 40], [12, 36]], "#B9744A", sd) + P([[6, 22], [42, 22], [36, 18], [12, 18]], c, sd + 1) + L([[18, 14], [20, 8]], sd + 2, 'stroke="#9AA" stroke-dasharray="2 2"') + L([[28, 14], [30, 8]], sd + 3, 'stroke="#9AA" stroke-dasharray="2 2"') + ic;
  const tabak = (ic: string, sd: number) => `<ellipse cx="24" cy="32" rx="19" ry="7" fill="#E9DFC6"/>` + L([[8, 32], [40, 32]], sd) + ic;
  const kavanoz = (c: string, sd: number) => P([[14, 14], [34, 14], [36, 22], [36, 40], [12, 40], [12, 22]], c, sd) + P([[16, 8], [32, 8], [32, 14], [16, 14]], "#C8B08A", sd + 1);
  switch (id) {
    case "un": return cuval("#F4F0E6", nokta("#D8D0BE", [[20, 30], [27, 33], [23, 36]]), 400);
    case "bugday": return cuval("#D9B46A", L([[18, 28], [22, 36]], 404) + L([[26, 28], [30, 36]], 405), 403);
    case "bulgur": return cuval("#C9984A", nokta("#9A6A2A", [[18, 30], [24, 34], [30, 30], [22, 37]]), 406);
    case "mercimek": return cuval("#D97A3A", nokta("#B8541E", [[19, 30], [25, 33], [30, 29], [23, 37]]), 409);
    case "nohut": return cuval("#E2C27A", nokta("#C9A24A", [[19, 31], [26, 34], [31, 30]], 3), 412);
    case "pirinc": return cuval("#F6F2E8", nokta("#D6D0C0", [[18, 30], [24, 33], [30, 30], [22, 37], [28, 36]], 1.3), 415);
    case "tarhana": return cuval("#D8A65A", nokta("#B07A3A", [[19, 30], [27, 34], [31, 29]], 2.4), 418);
    case "tereyag": return P([[8, 30], [30, 24], [40, 28], [18, 36]], "#F2D873", 421) + P([[8, 30], [18, 36], [18, 40], [8, 34]], "#E2C25A", 422) + P([[18, 36], [40, 28], [40, 32], [18, 40]], "#D9B44A", 423);
    case "sut": return P([[16, 16], [32, 16], [36, 28], [34, 40], [14, 40], [12, 28]], "#C9A27A", 424) + P([[18, 10], [30, 10], [32, 16], [16, 16]], "#F6F2E8", 425) + L([[36, 22], [42, 24], [40, 32], [35, 32]], 426);
    case "sogan": return P([[24, 10], [32, 18], [36, 30], [30, 40], [18, 40], [12, 30], [16, 18]], "#C98A4A", 427) + L([[24, 10], [22, 4]], 428) + L([[24, 14], [20, 30], [22, 40]], 429) + L([[26, 14], [30, 30], [28, 40]], 430);
    case "et": return P([[8, 26], [16, 14], [34, 12], [42, 22], [36, 36], [16, 38]], "#B8483A", 431) + P([[18, 22], [28, 20], [30, 28], [20, 30]], "#F2E2D0", 432);
    case "kuzu": return P([[8, 26], [16, 14], [34, 12], [42, 22], [36, 36], [16, 38]], "#D97A6A", 433) + L([[30, 16], [40, 8]], 434, 'stroke="#EEE" stroke-width="3"');
    case "salca": return kavanoz("#B8341E", 435);
    case "kazan": return P([[8, 18], [40, 18], [38, 36], [30, 42], [18, 42], [10, 36]], "#B8703A", 436) + `<ellipse cx="24" cy="18" rx="16" ry="4" fill="#8A4A22"/>` + L([[6, 22], [4, 16], [8, 14]], 437) + L([[42, 22], [44, 16], [40, 14]], 438);
    case "sac": return P([[4, 32], [12, 22], [24, 18], [36, 22], [44, 32]], "#5A5A5E", 439) + L([[4, 32], [44, 32]], 440);
    case "tava": return `<ellipse cx="20" cy="28" rx="15" ry="8" fill="#4A4A4E"/>` + L([[34, 26], [46, 18]], 441, 'stroke="#6B5235" stroke-width="3"');
    case "cakmak": return P([[10, 30], [16, 20], [28, 18], [32, 28], [24, 36], [14, 36]], "#8E8A80", 442) + L([[32, 16], [36, 10]], 443, 'stroke="#E89A2A" stroke-width="2"') + L([[34, 20], [40, 16]], 444, 'stroke="#E89A2A" stroke-width="2"');
    case "y_bazlama": return `<ellipse cx="24" cy="28" rx="18" ry="11" fill="#E0B070"/>` + nokta("#A8703A", [[16, 26], [26, 24], [32, 30], [20, 32]], 2.2);
    case "y_gozleme": return P([[6, 32], [12, 20], [24, 14], [36, 20], [42, 32]], "#E8C07A", 445) + L([[6, 32], [42, 32]], 446) + nokta("#6A8A4A", [[18, 26], [28, 24]], 1.6) + nokta("#A8703A", [[22, 21], [33, 27]], 1.8);
    case "y_cilbir": return tabak(`<ellipse cx="24" cy="28" rx="13" ry="5" fill="#F6F1E4"/>` + `<circle cx="20" cy="27" r="4" fill="#E8B84A"/><circle cx="29" cy="27" r="4" fill="#E8B84A"/>` + L([[14, 30], [34, 29]], 448, 'stroke="#C9402A"'), 447);
    case "y_tarhana": return kase("#C9703A", nokta("#5E8A45", [[18, 20], [30, 20]], 1.4), 450);
    case "y_mercimek": return kase("#E08A3A", "", 454);
    case "y_ayran_asi": return kase("#F2ECDA", nokta("#5E8A45", [[16, 20], [24, 19], [32, 21]], 1.4), 458);
    case "y_sutlac": return kase("#F4EAD0", P([[16, 19], [32, 19], [28, 22], [20, 22]], "#C98A4A", 462), 463);
    case "y_etli_nohut": return kase("#B85A30", nokta("#E2C27A", [[16, 20], [24, 19], [32, 20]], 2), 466);
    case "y_bulgur_pilavi": return tabak(P([[10, 30], [16, 22], [24, 18], [32, 22], [38, 30]], "#C9843A", 470) + nokta("#9A5A2A", [[18, 26], [26, 23], [30, 27]], 1.3), 471);
    case "y_sac_kavurma": return P([[4, 34], [12, 26], [24, 22], [36, 26], [44, 34]], "#5A5A5E", 472) + nokta("#8A3A22", [[16, 27], [22, 24], [28, 25], [33, 28], [20, 29]], 2.6) + nokta("#E8D8B0", [[25, 28], [30, 25]], 1.5);
    case "y_kavurma": return kavanoz("#E8D8A8", 474) + nokta("#8A3A22", [[20, 30], [26, 34], [30, 28], [22, 37]], 2.6);
    case "y_mihlama": return `<ellipse cx="20" cy="28" rx="15" ry="8" fill="#4A4A4E"/>` + `<ellipse cx="20" cy="27" rx="12" ry="5.5" fill="#F2D06A"/>` + L([[34, 26], [46, 18]], 476, 'stroke="#6B5235" stroke-width="3"') + L([[14, 26], [26, 28]], 477, 'stroke="#E8B030"');
    case "y_kuzu_guvec": return P([[10, 20], [38, 20], [40, 30], [34, 40], [14, 40], [8, 30]], "#A85A3A", 478) + P([[12, 20], [36, 20], [30, 14], [18, 14]], "#C9A06A", 479) + L([[22, 14], [24, 8]], 480, 'stroke="#9AA" stroke-dasharray="2 2"');
    case "y_keskek": return kase("#E6CC92", L([[16, 20], [30, 19]], 484, 'stroke="#E8B030"'), 485);
    case "y_helva": return tabak(P([[12, 30], [16, 20], [24, 16], [32, 20], [36, 30]], "#B8844A", 488) + L([[18, 24], [30, 24]], 489, 'stroke="#8A5A2A"'), 490);
    case "y_cevizli_sucuk": return P([[8, 12], [14, 10], [36, 34], [34, 40], [28, 38], [8, 16]], "#7A2A2A", 491) + nokta("#9A3A32", [[14, 16], [20, 22], [26, 28], [32, 34]], 3) + L([[8, 12], [4, 6]], 492);
  }
  return null;
}
