// Mangala masası: defter sayfasına çizilmiş tahta, iki sıra kuyu ve iki hazine. Kendi kuyuna dokun: taşlar teker teker düşer.
// Kural ve rakibin aklı engine/mangala.ts; burada yalnız çizim, sıra ve canlandırma.
import { _t } from "../i18n";
import { withGuide } from "./guide";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { type Mangala, type MOlay, type Rakip, mangalaBaslat, oyna, kazanan, mangalaSec, mangalaBitir, bahisSecenek, mangalaKayit, rakip as rakipAl } from "../engine/mangala";
import { npc } from "../engine/quests";
import { Rng } from "../engine/rng";
import type { GainReport } from "../engine/progression";
import { esc, roughPath, roughEllipse } from "./sketch";
import { sfx, buzz } from "./feel";
import { artUrl } from "./art";

export interface MangalaEnd { ad: string; sonuc: 0 | 1 | -1; para: number; ilk: boolean; gains: GainReport }

/** Kuyunun tahtadaki yeri (viewBox 100 × 50): alt sıra senin (soldan sağa 0–5), üst sıra rakibin (sağdan sola 7–12), hazineler iki uçta. */
function yer(i: number): { x: number; y: number; rx: number; ry: number } {
  if (i === 6) return { x: 92, y: 25, rx: 5.5, ry: 17 };
  if (i === 13) return { x: 8, y: 25, rx: 5.5, ry: 17 };
  const col = i < 6 ? i : 12 - i; return { x: 19.5 + col * 12.2, y: i < 6 ? 36 : 14, rx: 5.4, ry: 7.6 };
}
const TAS_RENK = ["#6F7F5C", "#9C5E3E", "#55657E", "#A88C4C", "#7A5C7A"];
/** Resimli tahta (mangala_tahta, 900 × 241): kuyuların yeri resimden ölçüldü (alt sıra senin, üst sıra rakibin, sol hazine rakibin, sağ hazine senin). */
const T_ALT: [number, number][] = [[182, 156], [288, 159], [391, 158], [502, 159], [607, 156], [714, 156]];
const T_UST: [number, number][] = [[190, 59], [295, 62], [399, 62], [502, 60], [601, 60], [710, 60]];
function tYer(i: number): { x: number; y: number; rx: number; ry: number } {
  if (i === 6) return { x: 817, y: 105, rx: 40, ry: 82 };
  if (i === 13) return { x: 86, y: 109, rx: 40, ry: 82 };
  const [x, y] = i < 6 ? T_ALT[i] : T_UST[12 - i]; return { x, y, rx: 43, ry: 40 };
}

function openMangalaInner(cfg: Config, s: GameState, rakipId: string, persist: () => void, onEnd: (r: MangalaEnd) => void) {
  const rk = rakipAl(rakipId) as Rakip; const kisi = npc(rk.id); const ad = kisi?.name ?? rk.id;
  const kayit = mangalaKayit(s); const rng = new Rng((s.seed ^ (s.day * 7919) ^ ((kayit.oyun[rk.id] ?? 0) * 104729)) >>> 0);
  const sec = bahisSecenek(s, rk);
  let faz: "bahis" | "oyun" | "son" = "bahis", bahis = sec.includes(2) ? 2 : sec[sec.length - 1] ?? 0;
  let t: Mangala = mangalaBaslat(((kayit.oyun[rk.id] ?? 0) % 2) as 0 | 1); let goster = t.k.slice(); let mesgul = false; let son: number[] = [];
  let laf = ""; let durum = ""; let kalkSor = false;
  const el = document.createElement("div"); el.className = "olcer mangala"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Mangala"));
  document.body.appendChild(el);
  const soz = (k: keyof Rakip["laf"]) => { const a = rk.laf[k]; laf = a[rng.int(0, a.length - 1)]; };
  const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));

  /** Resimli tahtada kuyu: taşlar ayrı resim (mangala_tas_1–8), sarmal dizilir; sayı tahtanın dışında. */
  const kuyuResim = (i: number) => {
    const p = tYer(i), n = goster[i], hz = i === 6 || i === 13; const can = faz === "oyun" && !mesgul && t.sira === 0 && i < 6 && t.k[i] > 0;
    let taslar = ""; const m = Math.min(n, hz ? 30 : 14), T = 27;
    for (let j = 0; j < m; j++) { const a = j * 2.39996 + i, rr = m === 1 ? 0 : Math.sqrt((j + 0.5) / Math.max(m, 4)) * 0.62;
      const x = p.x + Math.cos(a) * p.rx * rr, y = p.y + Math.sin(a) * p.ry * rr;
      taslar += `<image href="${artUrl(`mangala_tas_${((i * 7 + j * 3) % 8) + 1}`)}" x="${(x - T / 2).toFixed(1)}" y="${(y - T * 0.42).toFixed(1)}" width="${T}" height="${T * 0.82}" transform="rotate(${(i * 37 + j * 53) % 50 - 25} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
    const ly = i < 6 || hz ? 268 : -12;
    return `<g class="mg-kuyu${can ? " can" : ""}${son.includes(i) ? " son" : ""}" ${can ? `data-k="${i}" role="button" aria-label="${_t`Kuyu ${i + 1}: ${n} taş`}"` : ""}>
      <ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" class="mg-cukur"/>${taslar}
      <text x="${p.x}" y="${ly}" text-anchor="middle" class="mg-sayi" style="font-size:26px">${n}</text></g>`;
  };
  const tahtaSvg = (kim: (p: 0 | 1) => string) => artUrl("mangala_tahta")
    ? `<svg viewBox="0 -40 900 340" class="h-map mg-tahta"><image href="${artUrl("mangala_tahta")}" x="0" y="0" width="900" height="241"/>
        ${Array.from({ length: 14 }, (_, i) => kuyuResim(i)).join("")}<text x="450" y="296" text-anchor="middle" class="mg-ad" style="font-size:22px">${esc(kim(1))} ↑ · ↓ ${esc(kim(0))}</text></svg>`
    : `<svg viewBox="0 0 100 50" class="h-map mg-tahta">
        <path d="${roughPath([[1.5, 4], [98.5, 3.5], [98.8, 46.5], [1.2, 46], [1.5, 4]], 0.5, 7, true)}" fill="rgba(160,115,60,.13)" stroke="var(--ink)" stroke-width=".55"/>
        ${Array.from({ length: 14 }, (_, i) => kuyuSvg(i)).join("")}
        <text x="50" y="26.4" text-anchor="middle" class="mg-ad">${esc(kim(1))} ↑ · ↓ ${esc(kim(0))}</text>
      </svg>`;
  const kuyuSvg = (i: number) => {
    const p = yer(i), n = goster[i], hz = i === 6 || i === 13; const can = faz === "oyun" && !mesgul && t.sira === 0 && i < 6 && t.k[i] > 0;
    let taslar = ""; const m = Math.min(n, hz ? 30 : 18);
    for (let j = 0; j < m; j++) { const a = j * 2.39996 + i, rr = Math.sqrt((j + 0.5) / Math.max(m, 4)) * 0.78;
      const x = p.x + Math.cos(a) * p.rx * rr, y = p.y + Math.sin(a) * p.ry * rr * (hz ? 0.95 : 0.8);
      taslar += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="1.35" ry="1.15" fill="${TAS_RENK[(i * 7 + j * 3) % TAS_RENK.length]}" stroke="var(--ink)" stroke-width=".22"/>`; }
    const sekil = roughEllipse(p.x, p.y, p.rx, p.ry, 0.35, 30 + i);
    return `<g class="mg-kuyu${can ? " can" : ""}${son.includes(i) ? " son" : ""}" ${can ? `data-k="${i}" role="button" aria-label="${_t`Kuyu ${i + 1}: ${n} taş`}"` : ""}>
      <path d="${sekil}" fill="rgba(90,60,30,${hz ? 0.16 : 0.12})" stroke="var(--ink)" stroke-width="${can ? 0.75 : 0.45}"/>${taslar}
      <text x="${p.x}" y="${i < 6 ? p.y + p.ry + 4.2 : i === 6 || i === 13 ? p.y + p.ry + 4.2 : p.y - p.ry - 1.6}" text-anchor="middle" class="mg-sayi">${n}</text></g>`;
  };
  const draw = () => {
    const kim = (p: 0 | 1) => p === 0 ? _t("Sen") : ad;
    if (faz === "bahis") {
      const k = mangalaKayit(s);
      el.innerHTML = _t`<div class="olcer-inner">
        <div class="row" style="align-items:center;gap:10px">${artUrl("portre_" + rk.id) ? `<img src="${artUrl("portre_" + rk.id)}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover">` : ""}
          <div><p class="hand muted" style="margin:0">Mangala</p><h2 style="margin:0">${esc(ad)}</h2></div></div>
        <p class="tiny" style="margin:0">${esc(kisi?.role ?? "")} · oyunu <b>${rk.tarzAd}</b> · ${k.galip[rk.id] ?? 0}/${k.oyun[rk.id] ?? 0} yendin</p>
        <p class="story-after" style="margin:0">“${esc(rk.laf.basla[0])}”</p>
        <div class="card tiny"><b>Kural:</b> Kuyundaki bütün taşları al; birini aynı kuyuya bırak, kalanı saat yönünün tersine birer birer dağıt.
          Son taş hazinene düşerse bir daha oynarsın. Rakibin kuyusunu çift yaparsa hepsi senin. Kendi boş kuyuna düşer, karşısı doluysa ikisi de senin.
          Bir yanın kuyuları boşalınca oyun biter; kuyuları boşalan öbür yandakileri de alır.</div>
        <h3 style="margin:4px 0 0">Bahis</h3>
        <div class="row">${sec.map(b => `<button class="btn small ${b === bahis ? "primary" : ""}" data-b="${b}">${b ? _t`${b} bakır` : _t("Bahissiz")}</button>`).join("")}</div>
        <p class="tiny muted" style="margin:0">Cebinde ${s.money} bakır · ${esc(ad)} en çok ${rk.bahis} bakıra oynar.</p>
        <div class="row"><button class="btn" data-o="quit">Kalk</button><span style="flex:1"></span><button class="btn primary" data-o="otur">Otur</button></div></div>`;
      return;
    }
    const sonuc = kazanan(t);
    durum = faz === "son" ? (sonuc === 0 ? _t("Kazandın!") : sonuc === 1 ? _t`${ad} kazandı.` : _t("Berabere.")) : mesgul && t.sira === 1 ? _t`${ad} düşünüyor…` : t.sira === 0 ? _t("Sıra sende: kendi kuyuna dokun.") : _t`${ad} oynuyor…`;
    el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Mangala · ${esc(ad)}${bahis ? _t` · ${bahis} bakırına` : ""}</p>
      <div class="odds"><span>${esc(ad)} <b>${goster[13]}</b></span><span>Sen <b>${goster[6]}</b></span></div>
      <p class="story-after mg-laf" style="margin:0;min-height:1.4em">${laf ? `“${esc(laf)}”` : ""}</p>
      ${tahtaSvg(kim)}
      <p class="hand ${faz === "son" ? (sonuc === 0 ? "green" : sonuc === 1 ? "red" : "") : ""}" style="margin:0;font-size:${faz === "son" ? 22 : 17}px">${durum}</p>
      <div class="row">${faz === "son" ? _t`<span style="flex:1"></span><button class="btn primary" data-o="end">Deftere işle</button>` : kalkSor ? _t`<span class="tiny red">Kalkarsan bu eli kaybedersin.</span><button class="btn small" data-o="kalk">Yine de kalk</button>` : _t`<button class="btn small" data-o="kalk">Masadan kalk</button>`}</div></div>`;
  };
  /** Olayları sırayla canlandır: kaldır, taş taş düş, topla. */
  async function canlandir(olay: MOlay[], sonra: Mangala, kim: 0 | 1) {
    son = [];
    for (const o of olay) {
      if (o.t === "kaldir") { goster[o.i] = 0; son.push(o.i); draw(); sfx("tap"); await bekle(180); }
      else if (o.t === "dus") { goster[o.i]++; son.push(o.i); draw(); sfx("step"); await bekle(150); }
      else if (o.t === "topla") { await bekle(160); for (const q of o.kuyular) goster[q] = 0; goster[o.hazine] += o.n; draw(); sfx("coin"); buzz("light");
        if (o.neden !== "bitis") soz(kim === 1 ? "aldi" : "verdi"); await bekle(260); }
      else if (o.t === "tekrar" && kim === 1) soz("tekrar");
    }
    t = sonra; goster = t.k.slice(); draw();
  }
  async function oynat(i: number, kim: 0 | 1) {
    const r = oyna(t, i); if (!r) return; mesgul = true; await canlandir(r.olay, r.t, kim);
    if (t.bitti) { faz = "son"; mesgul = false; const k = kazanan(t); soz(k === 1 ? "kazandi" : "yenildi"); sfx(k === 0 ? "win" : k === 1 ? "lose" : "ok"); buzz("medium"); draw(); return; }
    if (t.sira === 1) { mesgul = true; draw(); await bekle(650); const sec = mangalaSec(t, rk.tarz, rng); await oynat(sec, 1); return; }
    mesgul = false; draw();
  }
  const bitir = () => { const r = mangalaBitir(cfg, s, rk, t, bahis); persist(); el.remove(); onEnd({ ad, sonuc: r.sonuc, para: r.para, ilk: r.ilk, gains: r.gains }); };
  el.addEventListener("click", e => {
    const tg = e.target as Element; const o = tg.closest<HTMLElement>("[data-o]")?.dataset.o; const b = tg.closest<HTMLElement>("[data-b]")?.dataset.b;
    if (b !== undefined) { bahis = Number(b); sfx("tap"); draw(); return; }
    if (o === "quit") { el.remove(); return; }
    if (o === "otur") { faz = "oyun"; soz("basla"); sfx("page"); draw(); if (t.sira === 1) { mesgul = true; draw(); setTimeout(() => oynat(mangalaSec(t, rk.tarz, rng), 1), 900); } return; }
    if (o === "kalk") { if (mesgul) return; if (kalkSor) { t = { ...t, bitti: false }; bitir(); return; } kalkSor = true; sfx("tap"); draw(); return; }
    if (o === "end") { bitir(); return; }
    const k = tg.closest<SVGGElement>("[data-k]")?.dataset.k;
    if (k !== undefined && !mesgul && faz === "oyun" && t.sira === 0) oynat(Number(k), 0);
  });
  draw();
}
/** İlk girişte öğüt, sonra masa. */
export function openMangala(...a: Parameters<typeof openMangalaInner>) { withGuide("mangala", a[1], () => openMangalaInner(...a)); }
