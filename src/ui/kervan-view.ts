// Kervan kaçışı ekranı (yan oyun): yandan bakış, kervan sağa koşar; üç şerit üst üste. Kurtlar, sonra haydutlar soldan kovalar.
// Yolun üstüne dokun ya da yukarı kaydır: üst şeride; altına dokun ya da aşağı kaydır: alt şeride. Büyü düğmesi rün çizdirir.
// Kural engine/kervan-kacis.ts; alev çizimi ui/fire-fx.ts (barikat ve nöbetle aynı).
import { _t } from "../i18n";
import type { GameState } from "../engine/state";
import { type Kacis, type KBuyu, type KTur, kacisBaslat, kacisAdim, seritDegis, kacisBuyu, kacisKaydet, kacisPuan, KBOY, KBUYU_AD, KBUYU_NE, KBUYU_RUN, RUN_MAX, OK_SURE, SERIT, HAYDUT_X } from "../engine/kervan-kacis";
import { RUNES } from "../engine/gesture";
import { skillEase } from "../engine/timing";
import { Rng } from "../engine/rng";
import { runePrompt } from "./gesture-view";
import { artUrl } from "./art";
import { quad, drawQuad, walkFrame } from "./anim";
import { drawFlames, drawEmbers, type Ember } from "./fire-fx";
import { esc } from "./sketch";
import { sfx, buzz } from "./feel";

const RENK: Record<KBuyu, string> = { ates: "#B8461E", ayaz: "#4F9DB0", toprak: "#7A5A2E", hava: "#6F8A7A" };
const imgCache = new Map<string, HTMLImageElement | null>();
const img = (key: string) => { if (!imgCache.has(key)) { const u = artUrl(key); imgCache.set(key, u ? Object.assign(new Image(), { src: u }) : null); } const i = imgCache.get(key)!; return i && i.complete && i.naturalWidth ? i : null; };
const runIkon = (id: string, renk: string) => { const pts = RUNES[id].pts.map(([x, y]) => `${(2 + x * 20).toFixed(1)},${(2 + y * 20).toFixed(1)}`).join(" ");
  return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${renk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
/** Tohumlu gürültü (aynı yer hep aynı görünsün). */
const gur = (n: number) => { const j = Math.sin(n * 12.9898) * 43758.5453; return j - Math.floor(j); };
/** Görüş: kervanın GERI m gerisinden ILERI m ilerisine. */
const GERI = 17, ILERI = 25;

export function openKervan(s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div"); el.className = "olcer kervan"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kervan kaçışı"));
  document.body.appendChild(el);
  let son: { puan: number; rekor: boolean; k: Kacis } | null = null;
  const giris = () => {
    const r = s.kacis;
    if (!son) el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Kervan kaçışı</p><h2 style="margin:0">Dar geçitte gece</h2>
      <p class="story-after" style="margin:0">Kervan karanlıkta yakalandı. Geçidin ağzına ${KBOY} adım var; arkadan kurtlar geliyor, yolun yarısından sonra haydutlar da katılır.</p>
      <div class="card tiny"><b>Nasıl:</b> Yolun kervanın üstüne dokun ya da yukarı kaydır: üst şeride geçersin; altına dokun ya da aşağı kaydır: alt şeride. Kaya, kütük, çukur seni sarsar: yavaşlarsın, yük düşer. Sandık mal, mavi rün taşı büyü hakkı verir. Okçunun gölgesi şeridine düşerse şerit değiştir. Büyüye bas, işaretini çiz.</div>
      ${r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · ${r.vardi}/${r.kosu} kez vardın</p>` : ""}
      <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Kervanı sür</button></div></div>`;
    else { const k = son.k; const vardi = k.faz === "vardi";
      el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Kervan kaçışı</p><h2 style="margin:0">${vardi ? _t("Geçidin ağzına vardın!") : k.faz === "yakalandi" ? _t("Yakalandın") : _t("Araba dağıldı")}</h2>
      <p class="story-after" style="margin:0">${vardi ? _t`Kurtlar geçidin dibinde kaldı. Yükün %${Math.round(k.yuk)} sağlam, ${k.mal} sandık kurtardın.` : _t`${Math.round(k.x)} adım gidebildin; geçide ${Math.round(KBOY - k.x)} adım kalmıştı.`}</p>
      <p class="hand ${son.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${son.puan} puan${son.rekor ? _t(" · yeni rekor!") : ""}</p>
      ${r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · ${r.vardi}/${r.kosu} kez vardın</p>` : ""}
      <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Bir daha</button></div></div>`; }
  };
  el.addEventListener("click", e => {
    const o = (e.target as HTMLElement).closest<HTMLElement>("[data-o]")?.dataset.o;
    if (o === "cik") { el.remove(); sfx("page"); kapat(); return; }
    if (o === "basla") { sfx("beat"); el.style.display = "none";
      const k = kacisBaslat(s.knownElements);
      (window as unknown as { __kervan?: Kacis }).__kervan = k;   // deneme kancası (ekran betikleri)
      kacisEkrani(s, k, () => { son = { ...kacisKaydet(s, k), k }; persist(); el.style.display = ""; giris(); }); }
  });
  giris();
}

function kacisEkrani(s: GameState, k: Kacis, bitti: () => void) {
  const el = document.createElement("div"); el.className = "kv-oyun"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kervan kaçışı"));
  el.innerHTML = `<div class="kv-ust"><div class="kv-yol"><i></i><b></b></div><div class="kv-satir"><span class="kv-yuk"></span><span class="kv-takip"></span></div></div>
    <div class="kv-sahne"><canvas></canvas></div><div class="kv-alt"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas")!, sahne = el.querySelector<HTMLElement>(".kv-sahne")!, alt = el.querySelector<HTMLElement>(".kv-alt")!;
  const g = cv.getContext("2d")!;
  const rng = new Rng(((s.seed ^ Date.now()) >>> 0) || 1); const ease = skillEase(s, "odak");
  let W = 0, H = 0, m = 8, durdu = false, cizim = false, bitis = 0;
  const layout = () => { const b = sahne.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; m = W / (GERI + ILERI); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  layout(); const ro = new ResizeObserver(layout); ro.observe(sahne);
  // şerit yerleşimi: 0 üstte (uzak), 2 altta (yakın)
  const SH = () => Math.min(H * 0.19, 104);
  const seritY = (i: number) => H * 0.56 + (i - 1) * SH();
  const olcek = (i: number) => 0.86 + i * 0.07;
  let gsY = 1;   // kervanın çizimdeki şeridi (yumuşak geçiş)
  const X = (x: number) => (x - k.x + GERI) * m;
  /** Kervan çiziminin boyu ve başlangıcı: atın göğsü çarpma noktasında (k.x + 1, motorla aynı). */
  const kSz = (i: number) => SH() * 0.56 * olcek(i);
  const kervanX = (i: number) => X(k.x + 1) - 1.7 * kSz(i);
  /** Arabanın arka ucu: kovalayan bunun takip kadar gerisinde çizilir, alev şeridi hemen arkasında. */
  const arkaX = () => kervanX(k.serit) - 0.8 * kSz(k.serit);

  /* ---------- alt panel: büyüler ---------- */
  const panel = () => {
    alt.innerHTML = `<div class="kv-buyuler">${k.buyular.map(b => `<button class="spell-btn kv-buyu" data-b="${b}" style="border-color:${RENK[b]}" ${k.run < 1 ? "disabled" : ""}>
      <span class="kv-run">${runIkon(KBUYU_RUN[b], RENK[b])}</span><b style="color:${RENK[b]}">${esc(KBUYU_AD[b])}</b><small>${esc(KBUYU_NE[b])}</small></button>`).join("")}</div>
      <div class="row"><span class="hand kv-hak">${_t("Rün:")} ${Array.from({ length: RUN_MAX }, (_, i) => `<i class="${i < k.run ? "on" : ""}"></i>`).join("")}</span><span style="flex:1"></span><button class="btn small" data-o="birak">${_t("Bırak")}</button></div>`;
  };
  let sonRun = -1;
  alt.addEventListener("click", async e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b || cizim) return;
    if (b.dataset.o === "birak") { k.yuk = 0; k.faz = "dagildi"; return; }
    const tur = b.dataset.b as KBuyu | undefined; if (!tur || k.run < 1) return;
    cizim = true; sfx("tap");
    const q = await runePrompt(el, { runes: [KBUYU_RUN[tur]], ease, guide: 0.55, spellName: KBUYU_AD[tur] });
    cizim = false; onceki = performance.now();
    kacisBuyu(k, tur, q); panel();
  });

  /* ---------- şerit değiştirme: dokun ya da kaydır ---------- */
  let bas: { id: number; y: number; t: number } | null = null;
  sahne.addEventListener("pointerdown", e => { if (cizim) return; bas = { id: e.pointerId, y: e.clientY, t: performance.now() }; });
  sahne.addEventListener("pointermove", e => { if (!bas || e.pointerId !== bas.id) return; const dy = e.clientY - bas.y;
    if (Math.abs(dy) > 28) { if (seritDegis(k, Math.sign(dy))) { sfx("tap"); buzz("light"); } bas = null; } });
  sahne.addEventListener("pointerup", e => { if (!bas || e.pointerId !== bas.id) return; bas = null;
    const b = cv.getBoundingClientRect(); const y = e.clientY - b.top; const ky = seritY(k.serit);
    if (Math.abs(y - ky) > SH() * 0.35 && seritDegis(k, y < ky ? -1 : 1)) { sfx("tap"); buzz("light"); } });
  const tus = (e: KeyboardEvent) => { if (e.key === "ArrowUp" || e.key === "w") seritDegis(k, -1); if (e.key === "ArrowDown" || e.key === "s") seritDegis(k, 1); };
  window.addEventListener("keydown", tus);

  /* ---------- olaylar: ses, yazı ---------- */
  const yazilar: { x: number; y: number; t: number; m: string; r: string }[] = [];
  const say = (m2: string, r = "#2A2722") => yazilar.push({ x: kervanX(k.serit), y: seritY(k.serit) - 40, t: performance.now(), m: m2, r });
  const sarsinti = { t: 0 };
  const kirilan: { x: number; serit: number; tur: KTur; t: number }[] = [];
  const olaylar = (now: number) => {
    for (const o of k.olay) {
      if (o.k === "carpti") { sfx("hurt"); buzz("medium"); sarsinti.t = now; say(o.tur === "cukur" ? _t("Çukur!") : o.tur === "kutuk" ? _t("Kütük!") : _t("Kaya!"), "#7A2E1A"); }
      else if (o.k === "aldi") { sfx(o.tur === "run" ? "spark" : "good"); say(o.tur === "run" ? _t("+1 rün") : _t("+1 sandık"), o.tur === "run" ? "#2E6486" : "#3E6B2E"); }
      else if (o.k === "nisan") sfx("bad");
      else if (o.k === "ok" && o.vurdu) { sfx("hurt"); buzz("medium"); sarsinti.t = now; say(_t("Ok!"), "#7A2E1A"); }
      else if (o.k === "haydut") { sfx("beat"); say(_t("Haydutlar katıldı!"), "#7A2E1A"); }
      else if (o.k === "buyu") { if (o.c <= 0) { sfx("bad"); say(_t("İşaret dağıldı.")); } else { sfx("perfect"); buzz("light"); } }
      else if (o.k === "kirdi") for (const e of k.engeller) if (e.alindi && e.x > k.x && ["kaya", "kutuk", "cukur"].includes(e.tur) && !kirilan.some(q => q.x === e.x && q.serit === e.serit)) kirilan.push({ x: e.x, serit: e.serit, tur: e.tur, t: now });
    }
    k.olay = [];
  };

  /* ---------- çizim ---------- */
  const embers: Ember[] = [];
  const dag = (x0: number, taban: number, boy: number, tohum: number, renk: string, kay: number) => {   // titrek dağ sırtı (paralaks)
    g.fillStyle = renk; g.beginPath(); g.moveTo(0, taban);
    for (let px = 0; px <= W + 8; px += 8) { const wx = (px + x0 * kay) / 60; const i = Math.floor(wx), f = wx - i; const h = (gur(i + tohum) * (1 - f) + gur(i + 1 + tohum) * f) * boy + gur(px * 0.37 + tohum) * 3;
      g.lineTo(px, taban - h); }
    g.lineTo(W + 8, taban); g.closePath(); g.fill(); };
  const kutuk = (x: number, y: number, sz: number) => {
    g.save(); g.translate(x, y); g.fillStyle = "#7A5A3A"; g.strokeStyle = "#3B2A1A"; g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(0, -sz * 0.28, sz * 0.9, sz * 0.28, -0.08, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#C9A06A"; g.beginPath(); g.ellipse(sz * 0.82, -sz * 0.33, sz * 0.12, sz * 0.24, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "rgba(59,42,26,.6)"; g.beginPath(); g.moveTo(-sz * 0.6, -sz * 0.35); g.lineTo(sz * 0.4, -sz * 0.4); g.moveTo(-sz * 0.4, -sz * 0.18); g.lineTo(sz * 0.55, -sz * 0.2); g.stroke(); g.restore(); };
  const cukur = (x: number, y: number, sz: number) => {
    g.fillStyle = "rgba(30,24,18,.85)"; g.strokeStyle = "#2A2722"; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y - sz * 0.12, sz * 0.85, sz * 0.22, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(120,95,60,.5)"; g.beginPath(); g.ellipse(x, y - sz * 0.25, sz * 0.75, sz * 0.08, 0, 0, Math.PI); g.fill(); };
  const resim = (key: string, x: number, y: number, h: number) => { const im = img(key); if (!im) return false; const w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, x - w / 2, y - h * 0.92, w, h); return true; };
  const runTasi = (x: number, y: number, sz: number, now: number) => {
    const p = 0.5 + 0.5 * Math.sin(now / 200); g.save(); g.shadowColor = "rgba(80,150,220,.9)"; g.shadowBlur = 10 + p * 8;
    g.fillStyle = "#5E7C94"; g.strokeStyle = "#1F3446"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - sz * 0.35, y); g.lineTo(x - sz * 0.25, y - sz * 0.8); g.lineTo(x + sz * 0.2, y - sz * 0.9); g.lineTo(x + sz * 0.35, y); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.strokeStyle = `rgba(170,220,255,${0.6 + p * 0.4})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x - sz * 0.1, y - sz * 0.65); g.lineTo(x + sz * 0.05, y - sz * 0.4); g.lineTo(x - sz * 0.08, y - sz * 0.2); g.stroke(); };
  /** Kervan: atlı, örtülü araba (titrek mürekkep çizgi, tekerlek yolla döner). */
  const kervan = (x: number, y: number, sz: number, now: number, sars: number) => {
    const dn = Math.sin(now / 40) * sars * 3, tek = k.x / 0.6;
    g.save(); g.translate(x, y + dn); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = "#2A2722"; g.lineWidth = 1.8;
    // at: gövde, boyun, baş, yele, dört bacak (dörtnala), kuyruk
    const ad = Math.sin(now / 80), ax = sz * 1.3, gy = -sz * 0.66;
    g.fillStyle = "#6B4A2E";
    g.beginPath(); g.moveTo(ax - sz * 0.42, gy); g.bezierCurveTo(ax - sz * 0.45, gy - sz * 0.26, ax + sz * 0.3, gy - sz * 0.3, ax + sz * 0.38, gy - sz * 0.12);
    g.lineTo(ax + sz * 0.5, gy - sz * 0.42); g.lineTo(ax + sz * 0.62, gy - sz * 0.5);   // boyun önü
    g.lineTo(ax + sz * 0.86, gy - sz * 0.3); g.quadraticCurveTo(ax + sz * 0.92, gy - sz * 0.24, ax + sz * 0.86, gy - sz * 0.2);   // burun
    g.lineTo(ax + sz * 0.66, gy - sz * 0.3); g.lineTo(ax + sz * 0.42, gy + sz * 0.02);   // çene, boyun altı
    g.bezierCurveTo(ax + sz * 0.3, gy + sz * 0.16, ax - sz * 0.3, gy + sz * 0.18, ax - sz * 0.42, gy); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(ax + sz * 0.6, gy - sz * 0.5); g.lineTo(ax + sz * 0.58, gy - sz * 0.62); g.lineTo(ax + sz * 0.66, gy - sz * 0.52); g.stroke();   // kulak
    g.fillStyle = "#2A2722"; g.beginPath(); g.arc(ax + sz * 0.68, gy - sz * 0.4, sz * 0.025, 0, 7); g.fill();   // göz
    g.strokeStyle = "#3B2A1A"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(ax + sz * 0.58, gy - sz * 0.48);   // yele
    for (let i = 1; i <= 4; i++) g.lineTo(ax + sz * (0.58 - i * 0.07) + Math.sin(now / 70 + i) * sz * 0.02, gy - sz * (0.48 - i * 0.07) - (i % 2) * sz * 0.04); g.stroke();
    g.strokeStyle = "#2A2722"; g.lineWidth = 1.8;
    const bacak = (bx: number, f: number) => { const kx = ax + bx * sz + f * sz * 0.12, ky = gy + sz * 0.3; g.beginPath(); g.moveTo(ax + bx * sz, gy + sz * 0.08); g.lineTo(kx, ky); g.lineTo(kx - Math.abs(f) * sz * 0.08 + f * sz * 0.06, gy + sz * 0.62); g.stroke(); };
    bacak(-0.32, ad); bacak(-0.22, -ad); bacak(0.24, -ad * 0.9); bacak(0.34, ad * 0.9);
    g.beginPath(); g.moveTo(ax - sz * 0.42, gy - sz * 0.04); g.quadraticCurveTo(ax - sz * 0.62, gy + Math.sin(now / 90) * sz * 0.06, ax - sz * 0.6, gy + sz * 0.3); g.stroke();   // kuyruk
    g.beginPath(); g.moveTo(sz * 0.45, -sz * 0.45); g.lineTo(ax - sz * 0.25, gy - sz * 0.02); g.stroke();   // araba oku
    // kasa
    g.fillStyle = "#9B7650"; g.beginPath(); g.rect(-sz * 0.75, -sz * 0.62, sz * 1.2, sz * 0.36); g.fill(); g.stroke();
    g.strokeStyle = "rgba(42,39,34,.5)"; g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(-sz * 0.75 + i * sz * 0.3, -sz * 0.62); g.lineTo(-sz * 0.75 + i * sz * 0.3, -sz * 0.26); } g.stroke(); g.strokeStyle = "#2A2722";
    // örtü
    g.fillStyle = "#E9DFC6"; g.beginPath(); g.moveTo(-sz * 0.72, -sz * 0.62);
    for (let i = 0; i <= 3; i++) { const cx = -sz * 0.72 + i * sz * 0.38; g.quadraticCurveTo(cx - sz * 0.19, -sz * 1.32, cx, -sz * 1.18 + (i === 0 || i === 3 ? sz * 0.05 : 0)); }
    g.lineTo(sz * 0.42, -sz * 0.62); g.closePath(); g.fill(); g.stroke();
    // tekerlekler
    for (const wx of [-sz * 0.5, sz * 0.22]) { g.fillStyle = "rgba(233,223,198,.9)"; g.beginPath(); g.arc(wx, -sz * 0.22, sz * 0.22, 0, 7); g.fill(); g.stroke();
      g.beginPath(); for (let i = 0; i < 4; i++) { const a = tek + i * Math.PI / 4; g.moveTo(wx + Math.cos(a) * sz * 0.2, -sz * 0.22 + Math.sin(a) * sz * 0.2); g.lineTo(wx - Math.cos(a) * sz * 0.2, -sz * 0.22 - Math.sin(a) * sz * 0.2); } g.stroke(); }
    g.restore(); };
  const kovalayan = (x: number, now: number) => {
    const n = k.haydut ? 5 : 4;
    for (let i = 0; i < n; i++) { const s2 = i % SERIT, y = seritY(s2) + 4, xx = x - gur(i + 3) * 3 * m - (i >= 3 ? 2.5 * m : 0), sz = SH() * 0.9 * olcek(s2);
      const haydut = k.haydut && i === 4;
      if (haydut) { if (!resim("dusman_haydut", xx, y, sz * 1.25)) { g.fillStyle = "#2A2722"; g.fillRect(xx - 4, y - sz, 8, sz); } continue; }
      const q = quad("anim_kurt_yuru", walkFrame(now, i * 1.3, 14)); if (q) drawQuad(g, q, xx, y, sz, true, k.ayazT > 0 ? "saturate(.3) brightness(1.3) hue-rotate(150deg)" : "none");
      else resim("dusman_kurt", xx, y, sz * 0.8); } };

  let onceki = performance.now(), raf = 0;
  const yaz = () => {
    const p = k.x / KBOY; const yol = el.querySelector<HTMLElement>(".kv-yol i")!; yol.style.width = `${p * 100}%`;
    el.querySelector(".kv-yol b")!.textContent = _t`Geçide ${Math.max(0, Math.round(KBOY - k.x))} adım`;
    el.querySelector(".kv-yuk")!.innerHTML = _t`Yük <b>%${Math.round(k.yuk)}</b> · sandık ${k.mal}`;
    const tk = el.querySelector<HTMLElement>(".kv-takip")!; tk.textContent = _t`${k.haydut ? _t("Haydutlar") : _t("Kurtlar")} ${Math.round(k.takip)} adım geride`; tk.classList.toggle("yakin", k.takip < 8);
    if (k.run !== sonRun) { sonRun = k.run; panel(); }
  };
  const ciz = (now: number) => {
    const sh = SH();
    // gök ve dağlar (gece)
    const gk = g.createLinearGradient(0, 0, 0, H); gk.addColorStop(0, "#2E3446"); gk.addColorStop(0.55, "#4A4A55"); gk.addColorStop(1, "#5A5248"); g.fillStyle = gk; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(240,232,210,.85)"; g.beginPath(); g.arc(W * 0.8, H * 0.1, 14, 0, 7); g.fill();
    dag(k.x * m, seritY(0) - sh * 1.1, H * 0.22, 11, "#3A3C48", 0.15);
    dag(k.x * m, seritY(0) - sh * 0.55, H * 0.14, 37, "#4B4642", 0.45);
    // yol (toprak) ve uçurum
    const ust = seritY(0) - sh * 0.8, altY = seritY(SERIT - 1) + sh * 0.45;
    g.fillStyle = "#8C7A5E"; g.fillRect(0, ust, W, altY - ust);
    g.fillStyle = "#3B342C"; g.fillRect(0, altY, W, H - altY);
    g.strokeStyle = "#2A2722"; g.lineWidth = 1.6; g.beginPath(); for (let px = 0; px <= W; px += 10) g.lineTo(px, altY + gur(Math.floor((px + k.x * m) / 10)) * 4); g.stroke();
    g.strokeStyle = "rgba(42,39,34,.35)"; g.setLineDash([14, 12]); g.lineDashOffset = k.x * m; g.lineWidth = 1.4;
    for (let i = 0; i < SERIT - 1; i++) { const y = seritY(i) + sh * 0.22; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.setLineDash([]);
    // geçidin ağzı
    if (KBOY - k.x < ILERI + 4) { const gx = X(KBOY); g.fillStyle = "rgba(240,220,160,.35)"; g.fillRect(gx, ust - sh, W - gx + 10, altY - ust + sh); g.strokeStyle = "#2A2722"; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, ust - sh); g.lineTo(gx, altY); g.stroke(); }
    // ok gölgeleri
    for (const o of k.oklar) { const y = seritY(o.serit), f = 1 - o.t / OK_SURE, x = kervanX(o.serit) + 0.6 * kSz(o.serit);
      g.strokeStyle = `rgba(150,32,25,${0.4 + f * 0.6})`; g.fillStyle = `rgba(150,32,25,${0.12 + f * 0.25})`; g.lineWidth = 2; g.setLineDash([5, 4]);
      g.beginPath(); g.ellipse(x, y - 2, sh * (1.1 - f * 0.4), sh * 0.22, 0, 0, 7); g.fill(); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#962019"; g.font = `700 ${16 + f * 6}px Caveat, cursive`; g.textAlign = "center"; g.fillText("!", x, y - sh * 0.5); }
    // şerit şerit: engeller, kervan
    const ks = gsY;
    for (let i = 0; i < SERIT; i++) {
      const y = seritY(i), sz = sh * olcek(i);
      for (const e of k.engeller) { if (e.serit !== i || e.alindi) continue; const x = X(e.x); if (x < -60 || x > W + 60) continue;
        if (e.tur === "kaya") { if (!resim("gece_kaya", x, y, sz * 0.85)) { g.fillStyle = "#777"; g.beginPath(); g.arc(x, y - sz * 0.3, sz * 0.4, 0, 7); g.fill(); } }
        else if (e.tur === "kutuk") kutuk(x, y, sz * 0.7);
        else if (e.tur === "cukur") cukur(x, y, sz);
        else if (e.tur === "sandik") { if (!resim("gece_sandik", x, y, sz * 0.7)) { g.fillStyle = "#9B7650"; g.fillRect(x - sz * 0.3, y - sz * 0.5, sz * 0.6, sz * 0.5); } }
        else runTasi(x, y, sz * 0.7, now); }
      for (const q of kirilan) if (q.serit === i) { const f = (now - q.t) / 500; if (f > 1) continue; const x = X(q.x);
        g.fillStyle = `rgba(122,90,46,${1 - f})`; for (let j = 0; j < 6; j++) { const a = j * 1.05; g.beginPath(); g.arc(x + Math.cos(a) * f * sz * 0.8, y - sz * 0.3 + Math.sin(a) * f * sz * 0.5 - f * sz * 0.3, 3 * (1 - f) + 1, 0, 7); g.fill(); } }
      if (Math.round(ks) === i) { const sars = Math.max(0, 1 - (now - sarsinti.t) / 400);
        kervan(kervanX(ks), seritY(0) + ks * sh, kSz(ks), now, sars); }
    }
    // alev şeridi (arkada, bütün şeritlerde)
    if (k.atesT > 0) { const x = arkaX() - 1.2 * m; for (let i = 0; i < SERIT; i++) drawFlames(g, embers, x, seritY(i), sh * 0.55, i * 3.1, now, Math.min(1, k.atesT)); }
    drawEmbers(g, embers, now);
    // ayaz: kırağı
    if (k.ayazT > 0) { g.fillStyle = `rgba(200,230,245,${0.25 * Math.min(1, k.ayazT)})`; g.fillRect(0, ust, Math.max(0, arkaX() - k.takip * m * 0.45 + 3 * m), altY - ust); }
    // rüzgâr çizgileri
    if (k.hizT > 0) { g.strokeStyle = "rgba(240,236,220,.6)"; g.lineWidth = 1.4; for (let j = 0; j < 7; j++) { const y = ust + gur(j + 9) * (altY - ust), x = W - ((now / 2 + j * 97) % (W + 80)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y); g.stroke(); } }
    // kovalayanlar
    const kx = arkaX() - k.takip * m * 0.45;   // arka sıkıştırılmış: kovalayan 13 adımdan görünür
    if (kx > -20) kovalayan(kx, now);
    else { g.fillStyle = k.takip < 12 ? "#962019" : "rgba(240,232,210,.9)"; g.font = "700 15px Caveat, cursive"; g.textAlign = "left";
      g.fillText(`◀ ${Math.round(k.takip)}`, 6, seritY(1) - sh * 0.9); }
    // haydut uyarısı yaklaşırken
    if (!k.haydut && HAYDUT_X - k.x < 40) { g.fillStyle = "rgba(240,232,210,.85)"; g.font = "700 14px Caveat, cursive"; g.textAlign = "center"; g.fillText(_t("Arkada meşaleler…"), W / 2, ust - sh * 1.3); }
    // uçan yazılar
    for (let i = yazilar.length - 1; i >= 0; i--) { const y2 = yazilar[i], f = (now - y2.t) / 900; if (f > 1) { yazilar.splice(i, 1); continue; }
      g.globalAlpha = 1 - f; g.fillStyle = y2.r; g.font = "700 17px Caveat, cursive"; g.textAlign = "left"; g.fillText(y2.m, y2.x, y2.y - f * 24); g.globalAlpha = 1; }
  };
  const dongu = (now: number) => {
    const dt = Math.min(0.05, (now - onceki) / 1000); onceki = now;
    if (!cizim && !durdu) { kacisAdim(k, dt, rng); olaylar(now); }
    gsY += (k.serit - gsY) * Math.min(1, dt * 14); if (Math.abs(gsY - k.serit) < 0.02) gsY = k.serit;
    ciz(now); yaz();
    if (k.faz !== "oyun" && !durdu) { durdu = true; bitis = now; sfx(k.faz === "vardi" ? "win" : "lose"); buzz(k.faz === "vardi" ? "medium" : "heavy"); }
    if (durdu && now - bitis > 1300) { kapat(); return; }
    raf = requestAnimationFrame(dongu);
  };
  const kapat = () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", tus); el.remove(); bitti(); };
  panel(); raf = requestAnimationFrame(dongu);
}
