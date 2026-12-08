// Büyüler sayfasındaki küçük resimler: her büyü savaşta nasıl görünüyorsa öyle çizilir (aynı boya, alev ve şimşek çizimleri).
// Kural tek yerde: tür ve renk engine/spellfx.ts'ten, çizim spell-paint.ts, fire-fx.ts ve lightning.ts'ten gelir.
import { SPELL_FX } from "../engine/magic";
import { fxKind, buyuRenk } from "../engine/spellfx";
import { BOYALI, boyaCiz, boyaSure, type Boya } from "./spell-paint";
import { drawFlames } from "./fire-fx";
import { bolt, drawBolt } from "./lightning";

/** Resmin donduğu an: efektin en dolu göründüğü yer (0 başlangıç, 1 sönmüş). */
const AN: Record<string, number> = { buz: 0.4, su: 0.3, kaya: 0.3, ruzgar: 0.35, perde: 0.3, camur: 0.25, sarmasik: 0.5, karga: 0.45, kilic: 0.4 };
const tohum = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

/** Tek bir büyünün resmi (S×S kanvas, kâğıt zemin üstüne). */
export function buyuResmi(g: CanvasRenderingContext2D, id: string, S: number) {
  const tur = fxKind(SPELL_FX[id]); const renk = buyuRenk(id, tur); const seed = tohum(id);
  g.clearRect(0, 0, S, S); g.save(); g.lineCap = "round"; g.lineJoin = "round";
  if (tur === "ates") drawFlames(g, [], S / 2, S * 0.78, S * 0.34, seed, 900, 1);
  else if (tur === "simsek") {
    drawBolt(g, { b: bolt([S * 0.62, S * 0.04], [S * 0.4, S * 0.92], seed, { forks: 3, depth: 5 }), t0: 0, delay: 0, dur: 1000, color: "90,150,255" }, 50, S / 120);
  } else if (BOYALI.has(tur)) {
    const k = AN[tur] ?? 0.35; const b: Boya = { tur, x: S / 2, y: tur === "karga" || tur === "sarmasik" || tur === "kilic" ? S * 0.82 : S * 0.66, r: S * (tur === "karga" ? 0.36 : 0.4), t0: 0, renk, seed, yatay: tur === "perde" || tur === "su" };
    boyaCiz(g, [b], k * boyaSure(tur));
  } else if (SPELL_FX[id]?.wall) {
    // duvar: maddesinin renginde iki sıra taş, mürekkep kontur
    const w = S * 0.2, h = S * 0.14, y0 = S * 0.72;
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row % 2); i++) {
      const x = S * 0.1 + i * w + (row % 2) * w / 2, y = y0 - row * h; const j = ((seed + i * 7 + row * 13) % 5) / 10;
      g.fillStyle = j > 0.2 ? renk.ana : renk.acik; g.strokeStyle = renk.koyu; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + w - 1, y + j); g.lineTo(x + w - 1.5, y - h + 1); g.lineTo(x + 1.5, y - h + 1 + j); g.closePath(); g.fill(); g.stroke();
    }
  } else {
    // türü olmayan büyü: maddesinin renginde sulu boya leke ve mürekkep halka
    const gr = g.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S * 0.42); gr.addColorStop(0, renk.acik); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S * 0.42, 0, Math.PI * 2); g.fill();
    g.strokeStyle = renk.koyu; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, S * 0.22, 0.3, Math.PI * 1.8); g.stroke();
  }
  g.restore();
}

/** Sayfadaki bütün `canvas.buyu-resim[data-spell]` öğelerini çizer (sayfa her çizildiğinde). */
export function buyuResimleriCiz(root: ParentNode) {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  for (const cv of root.querySelectorAll<HTMLCanvasElement>("canvas.buyu-resim[data-spell]")) {
    const S = Number(cv.dataset.size ?? 56); cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
    const g = cv.getContext("2d"); if (!g) continue; g.setTransform(dpr, 0, 0, dpr, 0, 0); buyuResmi(g, cv.dataset.spell!, S);
  }
}
