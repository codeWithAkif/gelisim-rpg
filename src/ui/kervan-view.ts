// Kervan kaçışı ekranı (yan oyun): kamera arabanın arkasında (üçüncü şahıs); yol ufka doğru daralır, engeller ufuktan üstümüze gelir.
// Kurtlar, sonra atlı haydutlar arkadan tek tek kovalar. Kervanın soluna/sağına dokun ya da yana kaydır: şerit değişir.
// Kovalayana dokun: kahraman döner, ok atar (yay yavaş dolar). Büyü kartına bas, rünü hedefin üstüne çiz (zaman yavaşlar).
// Kural engine/kervan-kacis.ts; alev çizimi ui/fire-fx.ts (barikat ve nöbetle aynı).
import { _t } from "../i18n";
import type { GameState } from "../engine/state";
import type { Config } from "../engine/config";
import { verilenHtml, buyukHtml, buyukBagla } from "./yan-odul-view";
import { GUNLUK, buyugeKalan } from "../engine/yan-odul";
import { type Kacis, type KBuyu, type KTur, type KHedef, type KKova, kacisBaslat, kacisAdim, seritDegis, kacisBuyu, kacisOkAt, kacisKaydet, kacisPuan, duruyor, seviyeBoy, acikSeviye, haydutX, SEVIYE_EN, KBUYU_AD, KBUYU_NE, KBUYU_RUN, RUN_MAX, OK_SURE, OK_DOLUM, SERIT, ALEV_R, AYAZ_R } from "../engine/kervan-kacis";
import { RUNES, runeScore, pathLength } from "../engine/gesture";
import { skillEase } from "../engine/timing";
import { Rng } from "../engine/rng";
import { artUrl } from "./art";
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
/** Kamera kervanın (atın göğsünün) KAMGERI m gerisinde; arabanın arka ucu kameradan ZA m ötede; şerit LW m; ufka UZAK m. */
const KAMGERI = 8.5, ZA = 5.5, LW = 2.6, UZAK = 70;

export function openKervan(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div"); el.className = "olcer kervan"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kervan kaçışı"));
  document.body.appendChild(el);
  let son: (ReturnType<typeof kacisKaydet> & { k: Kacis }) | null = null, sec = acikSeviye(s);
  /** Seviye seçimi: açılmış geçitler; sıradaki kilitli görünür. */
  const seviyeler = () => { const a = acikSeviye(s);
    return `<div class="kv-seviye">${Array.from({ length: Math.min(SEVIYE_EN, a + 1) }, (_, i) => i + 1).map(lv => lv > a
      ? `<button class="btn small" disabled>${_t`${lv}. geçit · kilitli`}</button>`
      : `<button class="btn small ${lv === sec ? "primary" : ""}" data-lv="${lv}">${_t`${lv}. geçit · ${seviyeBoy(lv)} adım`}</button>`).join("")}</div>
      ${sec === 1 ? `<p class="tiny muted" style="margin:0">${_t("Bu geçitte yalnız kurtlar var. Varınca sıradaki geçit açılır.")}</p>` : `<p class="tiny muted" style="margin:0">${_t("Varınca sıradaki geçit açılır.")}</p>`}`; };
  const giris = () => {
    const r = s.kacis;
    if (!son) el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Kervan kaçışı</p><h2 style="margin:0">Dar geçitte gece</h2>
      <p class="story-after" style="margin:0">Kervan karanlıkta yakalandı. Geçidin ağzına ${seviyeBoy(sec)} adım var; arkadan kurtlar geliyor, yolun yarısından sonra haydutlar da katılır.</p>
      <div class="card tiny"><b>Nasıl:</b> Arabanın arkasındasın; yol ufuktan üstüne akar. Kervanın soluna ya da sağına dokun (ya da yana kaydır): o yana şerit değiştirirsin. Kaya, kütük, çukur seni sarsar: yavaşlarsın, yük düşer. Sandık mal, mavi rün taşı büyü hakkı verir. Okçunun kırmızı gölgesi şeridine düşerse kaç. Kurtlar tek tek yaklaşır, yetişen ısırır: kurda dokun, ok at (yay yavaş dolar). Büyü kartına bas, rünü hedefin üstüne çiz: ateş kurda çizilirse ateş topu, yola çizilirse ateş duvarı; toprak öne engel kırar, arkaya kaya diker.</div>
      <p class="tiny muted" style="margin:0">${_t`Her varış ana oyuna birkaç bakır getirir; ${buyugeKalan(s, "kervan")} varış sonra büyük ödül.`}</p>
      ${buyukHtml(cfg, s)}
      ${r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · ${r.vardi}/${r.kosu} kez vardın</p>` : ""}
      <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Kervanı sür</button></div></div>`;
    if (!son) el.querySelector(".olcer-inner > .row")!.insertAdjacentHTML("beforebegin", seviyeler());
    else { const k = son.k; const vardi = k.faz === "vardi";
      el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Kervan kaçışı</p><h2 style="margin:0">${vardi ? _t("Geçidin ağzına vardın!") : k.faz === "yakalandi" ? _t("Yakalandın") : _t("Araba dağıldı")}</h2>
      <p class="story-after" style="margin:0">${vardi ? _t`Kurtlar geçidin dibinde kaldı. Yükün %${Math.round(k.yuk)} sağlam, ${k.mal} sandık kurtardın.` : _t`${Math.round(k.x)} adım gidebildin; geçide ${Math.round(k.boy - k.x)} adım kalmıştı.`}</p>
      <p class="hand ${son.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${son.puan} puan${son.rekor ? _t(" · yeni rekor!") : ""}</p>
      ${son.sayildi ? verilenHtml(cfg, son.verilen) : vardi ? `<p class="tiny muted" style="margin:0">${_t`Bugünlük kervan ödülü bitti (günde ${GUNLUK.kervan} varış); ertesi gün yeniden.`}</p>` : ""}
      ${buyukHtml(cfg, s)}
      ${r?.kosu ? _t`<p class="hand blue" style="margin:0">En iyi: ${r.enIyi} puan · ${r.vardi}/${r.kosu} kez vardın</p>` : ""}
      <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">Bir daha</button></div></div>`;
      if (son.yeniSeviye) el.querySelector(".olcer-inner > h2")!.insertAdjacentHTML("afterend", `<p class="hand green" style="margin:0;font-size:1.3em">${_t`${son.yeniSeviye}. geçit açıldı: ${seviyeBoy(son.yeniSeviye)} adım!`}</p>`);
      el.querySelector(".olcer-inner > .row")!.insertAdjacentHTML("beforebegin", seviyeler()); }
  };
  buyukBagla(el, cfg, s, persist, () => giris());
  el.addEventListener("click", e => {
    const o = (e.target as HTMLElement).closest<HTMLElement>("[data-o]")?.dataset.o;
    const lv = (e.target as HTMLElement).closest<HTMLElement>("[data-lv]")?.dataset.lv; if (lv) { sec = +lv; sfx("tap"); giris(); return; }
    if (o === "cik") { el.remove(); sfx("page"); kapat(); return; }
    if (o === "basla") { sfx("beat"); el.style.display = "none";
      const k = kacisBaslat(s.knownElements, sec);
      (window as unknown as { __kervan?: Kacis }).__kervan = k;   // deneme kancası (ekran betikleri)
      kacisEkrani(s, k, () => { son = { ...kacisKaydet(cfg, s, k), k }; if (son.yeniSeviye) sec = son.yeniSeviye; persist(); el.style.display = ""; giris(); }); }
  });
  giris();
}

/** Ana oyunda kervan pusundan kaçış: doğrudan oyunu açar (giriş ekranı yok), bitince sonucu verir. Rekor ve yan oyun ödülü sayılmaz. */
export function kervanKacisiOyna(s: GameState, seviye: number, bitti: (k: Kacis) => void) {
  const k = kacisBaslat(s.knownElements, seviye);
  (window as unknown as { __kervan?: Kacis }).__kervan = k;
  kacisEkrani(s, k, () => bitti(k));
}
function kacisEkrani(s: GameState, k: Kacis, bitti: () => void) {
  const el = document.createElement("div"); el.className = "kv-oyun"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kervan kaçışı"));
  el.innerHTML = `<div class="kv-ust"><div class="kv-yol"><i></i><b></b></div><div class="kv-satir"><span class="kv-yuk"></span><span class="kv-takip"></span></div></div>
    <div class="kv-sahne"><canvas></canvas></div><div class="kv-alt"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas")!, sahne = el.querySelector<HTMLElement>(".kv-sahne")!, alt = el.querySelector<HTMLElement>(".kv-alt")!;
  const g = cv.getContext("2d")!;
  const rng = new Rng(((s.seed ^ Date.now()) >>> 0) || 1); const ease = skillEase(s, "odak");
  /* ---------- kamera: kervanın KAMGERI m arkasında, CH m yükseklikte; ufuk ekranın üstünde ---------- */
  let W = 0, H = 0, S = 1, hor = 0, CH = 3, durdu = false, bitis = 0;
  const layout = () => { const b = sahne.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    hor = H * 0.3; S = Math.min(W * 0.78, H * 0.62); CH = (H * 0.64 - hor) * ZA / S; };
  layout(); const ro = new ResizeObserver(layout); ro.observe(sahne);
  let gsY = 1, camLat = 0;   // kervanın çizimdeki şeridi (yumuşak geçiş), kameranın yanal yeri
  const camZ = () => k.x + 1 - KAMGERI;   // kameranın yol üstündeki yeri (atın göğsü k.x + 1, motorla aynı)
  const laneLat = (i: number) => (i - 1) * LW;
  /** Dünya noktası (yol boyunca wx, yanal lat, yükseklik h metre) → ekran; s: o uzaklıkta bir metrenin pikseli. */
  const P = (z: number, lat: number, h = 0) => { const sc = S / z; return { x: W / 2 + (lat - camLat) * sc, y: hor + (CH - h) * sc, s: sc }; };
  /** Ekranın alt kenarının derinliği; kovalayanın derinliği mesafesinden (30 m alt kenarda, 0 arabanın dibinde). */
  const zNe = () => Math.max(0.6, CH * S / (H - hor + 40));
  const kovaZ = (d: number) => ZA - 0.9 - d * (ZA - 0.9 - zNe() * 0.85) / 30;
  const kovaD = (z: number) => (ZA - 0.9 - z) * 30 / (ZA - 0.9 - zNe() * 0.85);

  /* ---------- alt panel: büyüler ---------- */
  const panel = () => {
    alt.innerHTML = `<div class="kv-buyuler">${k.buyular.map(b => `<button class="spell-btn kv-buyu${secili === b ? " secili" : ""}" data-b="${b}" style="border-color:${RENK[b]}" ${k.run < 1 ? "disabled" : ""}>
      <span class="kv-run">${runIkon(KBUYU_RUN[b], RENK[b])}</span><b style="color:${RENK[b]}">${esc(KBUYU_AD[b])}</b><small>${esc(KBUYU_NE[b])}</small></button>`).join("")}</div>
      <div class="row"><span class="hand kv-hak">${_t("Rün:")} ${Array.from({ length: RUN_MAX }, (_, i) => `<i class="${i < k.run ? "on" : ""}"></i>`).join("")}</span><span class="kv-yay hand">${_t("Yay")} <i><b></b></i></span><span style="flex:1"></span><button class="btn small" data-o="birak">${_t("Bırak")}</button></div>`;
  };
  let sonRun = -1;
  /** Seçili büyü: rün sahnede, hedefin üstüne çizilir; seçiliyken zaman yavaşlar. */
  let secili: KBuyu | null = null, iz: { x: number; y: number }[] = [], ciziyor = false, izSon = { t: -9999, renk: "#000", pts: [] as { x: number; y: number }[] };
  alt.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.o === "birak") { k.yuk = 0; k.faz = "dagildi"; return; }
    const tur = b.dataset.b as KBuyu | undefined; if (!tur || k.run < 1) return;
    secili = secili === tur ? null : tur; iz = []; ciziyor = false; sfx("tap"); panel();
  });

  /* ---------- dokunuş: kovalayana dokun = ok; kervanın soluna/sağına dokun ya da kaydır = şerit; büyü seçiliyken çizim = rün ---------- */
  const gec = (yon: number) => { if (seritDegis(k, yon)) { sfx("tap"); buzz("light"); } };
  let bas: { id: number; x: number } | null = null;
  const yerel = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  /** Ekrandaki kovalayanlar (her karede yeniden): dokunuş ve rün hedefi için. */
  let hedefler: { v: KKova; x: number; y: number; r: number }[] = [];
  const hedefAt = (x: number, y: number, pay = 1) => { let en: (typeof hedefler)[number] | null = null, ed = Infinity;
    for (const h of hedefler) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r * pay && d < ed) { ed = d; en = h; } } return en; };
  /** Rünün ortası nereye düştü: kovalayanın üstü, kervanın önü ya da arkadaki yol. */
  const hedefBul = (x: number, y: number): KHedef => {
    const h = hedefAt(x, y, 1.5); if (h) return { serit: h.v.serit, d: h.v.d, ates: "top" };
    const ka = P(ZA, laneLat(gsY)); if (y < ka.y - ka.s * 0.4) return { on: true };
    const z = Math.max(zNe() * 0.8, Math.min(ZA - 0.95, CH * S / Math.max(1, y - hor))), lat = (x - W / 2) * z / S + camLat;
    return { serit: Math.max(0, Math.min(SERIT - 1, Math.round(lat / LW) + 1)), d: Math.max(0.5, kovaD(z)), ates: "duvar" }; };
  sahne.addEventListener("pointerdown", e => { if (k.faz !== "oyun") return;
    if (secili) { ciziyor = true; iz = [yerel(e)]; sahne.setPointerCapture(e.pointerId); return; }
    bas = { id: e.pointerId, x: e.clientX }; });
  sahne.addEventListener("pointermove", e => {
    if (ciziyor) { const q = yerel(e); iz.push(q); if (iz.length % 6 === 0) sfx("draw"); return; }
    if (!bas || e.pointerId !== bas.id) return; const dx = e.clientX - bas.x;
    if (Math.abs(dx) > 28) { gec(Math.sign(dx)); bas = null; } });
  sahne.addEventListener("pointerup", e => {
    if (ciziyor && secili) { ciziyor = false; const tur = secili, pts = iz; iz = [];
      if (pathLength(pts) < 30) return;   // dokunuş: çizim sayılmaz
      const q = runeScore(pts, KBUYU_RUN[tur], ease), cx = pts.reduce((s2, p) => s2 + p.x, 0) / pts.length, cy = pts.reduce((s2, p) => s2 + p.y, 0) / pts.length;
      izSon = { t: performance.now(), renk: q >= 0.3 ? RENK[tur] : "#2A2722", pts };
      kacisBuyu(k, tur, q, hedefBul(cx, cy)); secili = null; panel(); return; }
    if (!bas || e.pointerId !== bas.id) return; bas = null;
    const { x, y } = yerel(e), h = hedefAt(x, y);
    if (h) { if (!kacisOkAt(k, h.v.id)) { sfx("bad"); say(_t("Yay dolmadı"), "#F0E8D2"); } return; }
    const kx = P(ZA, laneLat(k.serit)).x;
    if (Math.abs(x - kx) > LW * S / ZA * 0.3) gec(x < kx ? -1 : 1); });
  const tus = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "a") gec(-1); if (e.key === "ArrowRight" || e.key === "d") gec(1); };
  window.addEventListener("keydown", tus);

  /* ---------- olaylar: ses, yazı ---------- */
  const yazilar: { t: number; m: string; r: string }[] = [];
  const say = (m2: string, r = "#2A2722") => yazilar.push({ t: performance.now(), m: m2, r });
  const sarsinti = { t: 0 };
  /** Arabadaki kahramanın pozu: bekler; büyüde döner, işaret atar, geri döner; çarpınca tutunur; okçu nişan alınca ok atar. */
  const poz = { tur: "bekle" as "bekle" | "buyu" | "yay" | "sars", t: 0 };
  const vurus = new Map<number, number>();   // kovalayanın son vurulduğu/çarptığı an (vuruldu kareleri)
  const ekranKova = new Map<number, number>();   // kovalayanın ekrandaki yanal yeri (şerit değişince yumuşak kayar)
  const olenler: { tur: KKova["tur"]; d: number; lat: number; t: number }[] = [];
  const ucanOk: { hedef: number; t0: number; dur: number; x: number; y: number }[] = [];
  const etkiler: { tur: KBuyu; h: KHedef; c: number; t: number }[] = [];
  for (const ad of ["bekle", "don", "yay", "buyu", "sars"]) for (let i = 1; i <= 4; i++) img(`kervan_oyuncu_${ad}_${i}`);   // kareler önceden yüklensin (ilk dönüşte boş kalmasın)
  for (let i = 1; i <= 4; i++) { img(`kervan_kurt_kos_${i}`); img(`kervan_kurt_vuruldu_${i}`); img(`kervan_haydut_${i}`); }
  const kirilan: { x: number; serit: number; tur: KTur; t: number }[] = [];
  const olaylar = (now: number) => {
    for (const o of k.olay) {
      if (o.k === "carpti") { sfx("hurt"); buzz("medium"); sarsinti.t = now; poz.tur = "sars"; poz.t = now; say(o.tur === "cukur" ? _t("Çukur!") : o.tur === "kutuk" ? _t("Kütük!") : _t("Kaya!"), "#B8461E"); }
      else if (o.k === "aldi") { sfx(o.tur === "run" ? "spark" : "good"); say(o.tur === "run" ? _t("+1 rün") : _t("+1 sandık"), o.tur === "run" ? "#8FC6EE" : "#BFE3A0"); }
      else if (o.k === "nisan") sfx("bad");
      else if (o.k === "atti") { sfx("tap"); poz.tur = "yay"; poz.t = now; const v = k.kova.find(q => q.id === o.hedef); ucanOk.push({ hedef: o.hedef, t0: now, dur: (0.25 + (v?.d ?? 10) * 0.015) * 1000, x: 0, y: 0 }); }
      else if (o.k === "vurdu") { vurus.set(o.id, now); sfx(o.oldu ? "good" : "beat"); }
      else if (o.k === "carpdu") { vurus.set(o.id, now); sfx("beat"); }
      else if (o.k === "dustu") { olenler.push({ tur: o.tur, d: o.d, lat: ekranKova.get(o.id) ?? laneLat(o.serit), t: now }); ekranKova.delete(o.id); }
      else if (o.k === "isirdi") { sfx("hurt"); buzz("medium"); sarsinti.t = now; poz.tur = "sars"; poz.t = now; vurus.set(o.id, now); say(o.tur === "haydut" ? _t("Haydut yetişti!") : _t("Kurt ısırdı!"), "#B8461E"); }
      else if (o.k === "ok" && o.vurdu) { sfx("hurt"); buzz("medium"); sarsinti.t = now; poz.tur = "sars"; poz.t = now; say(_t("Ok!"), "#B8461E"); }
      else if (o.k === "haydut") { sfx("beat"); say(_t("Haydutlar katıldı!"), "#E0A060"); }
      else if (o.k === "buyu") { if (o.c <= 0) { sfx("bad"); say(_t("İşaret dağıldı."), "#F0E8D2"); } else { sfx("perfect"); buzz("light"); poz.tur = "buyu"; poz.t = now; if (o.tur === "ates") say(o.hedef.ates === "duvar" ? _t("Ateş duvarı") : _t("Ateş topu"), "#E0A060"); etkiler.push({ tur: o.tur, h: o.hedef, c: o.c, t: now }); } }
      else if (o.k === "kirdi") for (const e of k.engeller) if (e.alindi && e.x > k.x && ["kaya", "kutuk", "cukur"].includes(e.tur) && !kirilan.some(q => q.x === e.x && q.serit === e.serit)) kirilan.push({ x: e.x, serit: e.serit, tur: e.tur, t: now });
    }
    k.olay = [];
  };

  /* ---------- çizim yardımcıları (birim metre; p.s piksel/metre) ---------- */
  const embers: Ember[] = [];
  /** Sulu boya desen (yol, kaya duvar); resim yüklenince bir kez kurulur. */
  const desenler = new Map<string, [CanvasPattern, HTMLCanvasElement]>();
  const desen = (key: string): [CanvasPattern, HTMLCanvasElement] | null => { const im = img(key); if (!im) return null;   // aynalı 2×2: karo ek yeri görünmez
    let d = desenler.get(key); if (!d) { const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d")!;
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.setTransform(sx, 0, 0, sy, sx < 0 ? w * 2 : 0, sy < 0 ? h * 2 : 0); x.drawImage(im, 0, 0); }
      d = [g.createPattern(c, "repeat")!, c]; desenler.set(key, d); } return d; };
  /** Resmi genişliğe göre çiz: alt kenarı y'de (taban payı alt), ortası x'te. */
  const resimEn = (key: string, x: number, y: number, w: number, alt = 0.06) => { const im = img(key); if (!im) return false; const h = w * im.naturalHeight / im.naturalWidth;
    g.drawImage(im, x - w / 2, y - h * (1 - alt), w, h); return true; };
  const resim = (key: string, x: number, y: number, h: number, filtre = "none") => { const im = img(key); if (!im) return false; const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.filter = filtre; g.drawImage(im, x - w / 2, y - h * 0.92, w, h); g.restore(); return true; };
  const dag = (taban: number, boy: number, tohum: number, renk: string, kay: number) => {   // ufuktaki dağ sırtı (yol döndükçe az kayar)
    g.fillStyle = renk; g.beginPath(); g.moveTo(0, taban);
    for (let px = 0; px <= W + 8; px += 8) { const wx = (px + k.x * kay - camLat * 6 * kay) / 60; const i = Math.floor(wx), f = wx - i; const h = (gur(i + tohum) * (1 - f) + gur(i + 1 + tohum) * f) * boy + gur(px * 0.37 + tohum) * 3;
      g.lineTo(px, taban - h); }
    g.lineTo(W + 8, taban); g.closePath(); g.fill(); };
  const AGAC = ["kervan_cam_1", "kervan_cam_2", "kervan_cam_3", "kervan_ardic"];
  const cam = (z: number, lat: number, boy: number, cesit: number) => {   // yol kenarında karaçam (sulu boya; yoksa titrek üçgenler)
    const p = P(z, lat), s2 = p.s * boy;
    if (resim(AGAC[cesit], p.x, p.y, (cesit === 3 ? 0.45 : 1) * s2)) return; g.fillStyle = "#3B3A30"; g.fillRect(p.x - s2 * 0.04, p.y - s2 * 0.25, s2 * 0.08, s2 * 0.25);
    g.fillStyle = "#2F3D33"; g.strokeStyle = "#1F2620"; g.lineWidth = Math.max(0.6, p.s * 0.05);
    for (let j = 0; j < 3; j++) { const ty = p.y - s2 * (0.2 + j * 0.27), gw = s2 * (0.3 - j * 0.07);
      g.beginPath(); g.moveTo(p.x - gw, ty); g.lineTo(p.x + gw * 0.05, ty - s2 * 0.42); g.lineTo(p.x + gw, ty + s2 * 0.02); g.closePath(); g.fill(); g.stroke(); } };
  const kaya = (p: { x: number; y: number; s: number }) => { if (!resimEn("kervan_kaya", p.x, p.y, p.s * 1.7) && !resim("gece_kaya", p.x, p.y, p.s * 1.5)) { g.fillStyle = "#777"; g.beginPath(); g.arc(p.x, p.y - p.s * 0.45, p.s * 0.6, 0, 7); g.fill(); } };
  const kutuk = (p: { x: number; y: number; s: number }) => {   // yola enine yatmış kütük: uçları görünen silindir
    if (resimEn("kervan_kutuk", p.x, p.y, p.s * 2.4, 0.1)) return;
    const w = p.s * 1.1, r = p.s * 0.34; g.lineWidth = Math.max(1, p.s * 0.04); g.strokeStyle = "#3B2A1A"; g.fillStyle = "#7A5A3A";
    g.beginPath(); g.rect(p.x - w, p.y - r * 2, w * 2, r * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(59,42,26,.6)"; g.beginPath(); g.moveTo(p.x - w * 0.8, p.y - r * 1.4); g.lineTo(p.x + w * 0.5, p.y - r * 1.5); g.moveTo(p.x - w * 0.5, p.y - r * 0.7); g.lineTo(p.x + w * 0.7, p.y - r * 0.6); g.stroke();
    g.fillStyle = "#C9A06A"; g.strokeStyle = "#3B2A1A"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(p.x + sx * w, p.y - r, r * 0.45, r, 0, 0, 7); g.fill(); g.stroke(); } };
  const cukur = (z: number, lat: number) => {   // yerde çukur: yer düzleminde elips
    const p = P(z, lat), ry = Math.max(1.5, 0.7 * CH * S / (z * z));
    const ci = img("kervan_cukur"); if (ci) { const w = p.s * 2.1, h = Math.min(w * ci.naturalHeight / ci.naturalWidth, ry * 2.8); g.drawImage(ci, p.x - w / 2, p.y - h / 2, w, h); return; }
    g.fillStyle = "rgba(24,20,16,.9)"; g.strokeStyle = "#1A1714"; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(p.x, p.y, p.s * 0.95, ry, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(140,112,72,.55)"; g.beginPath(); g.ellipse(p.x, p.y - ry * 0.2, p.s * 0.85, ry * 0.7, 0, Math.PI, 0); g.fill(); };
  const runTasi = (p: { x: number; y: number; s: number }, now: number) => {
    const sz = p.s * 1.35, x = p.x, y = p.y, n = 0.5 + 0.5 * Math.sin(now / 200);
    if (img("kervan_run_ayaz")) { const hl = g.createRadialGradient(x, y - sz * 0.5, 1, x, y - sz * 0.5, sz * (0.8 + n * 0.3)); hl.addColorStop(0, "rgba(140,200,255,.55)"); hl.addColorStop(1, "rgba(140,200,255,0)");
      g.fillStyle = hl; g.beginPath(); g.arc(x, y - sz * 0.5, sz * (0.8 + n * 0.3), 0, 7); g.fill(); resim("kervan_run_ayaz", x, y, sz); return; } g.save(); g.shadowColor = "rgba(80,150,220,.9)"; g.shadowBlur = 8 + n * 12;
    g.fillStyle = "#5E7C94"; g.strokeStyle = "#1F3446"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - sz * 0.35, y); g.lineTo(x - sz * 0.25, y - sz * 0.8); g.lineTo(x + sz * 0.2, y - sz * 0.9); g.lineTo(x + sz * 0.35, y); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.strokeStyle = `rgba(170,220,255,${0.6 + n * 0.4})`; g.lineWidth = Math.max(1.2, sz * 0.05); g.beginPath(); g.moveTo(x - sz * 0.1, y - sz * 0.65); g.lineTo(x + sz * 0.05, y - sz * 0.4); g.lineTo(x - sz * 0.08, y - sz * 0.2); g.stroke(); };
  const sandik = (p: { x: number; y: number; s: number }) => { if (!resimEn("kervan_sandik", p.x, p.y, p.s * 1.1) && !resim("gece_sandik", p.x, p.y, p.s * 1.05)) { g.fillStyle = "#9B7650"; g.fillRect(p.x - p.s * 0.4, p.y - p.s * 0.6, p.s * 0.8, p.s * 0.6); } };
  /** Kahramanın şu anki karesi. Büyü ve ok: önce döner (dön 1→4), işi yapar, geri döner (dön 4→1). */
  const oyuncuKare = (now: number) => {
    const dt = now - poz.t, a = (n: string) => `kervan_oyuncu_${n}`;
    if (poz.tur === "sars") { if (dt < 520) return a(`sars_${1 + Math.floor(dt / 130) % 4}`); poz.tur = "bekle"; }
    if (poz.tur === "buyu" || poz.tur === "yay") { const is = poz.tur === "buyu" ? 640 : 420;
      if (dt < 220) return a(`don_${1 + Math.floor(dt / 55)}`); if (dt < 220 + is) return a(`${poz.tur}_${1 + Math.min(3, Math.floor((dt - 220) / (is / 4)))}`);
      if (dt < 440 + is) return a(`don_${4 - Math.floor((dt - 220 - is) / 55)}`); poz.tur = "bekle"; }
    return a(`bekle_${[1, 1, 2, 1, 1, 3, 1, 4][Math.floor(now / 650) % 8]}`); };
  /** Kervan arkadan: örtülü araba, iki tekerlek, sallanan fener; içinde sandıklar. */
  const kervan = (now: number) => {
    const sars = Math.max(0, 1 - (now - sarsinti.t) / 400), p = P(ZA, laneLat(gsY)), u = p.s;
    const sall = Math.sin(now / 90) * 0.012 + Math.sin(now / 35) * sars * 0.05, egim = (k.serit - gsY) * 0.12;
    // toz
    for (let j = 0; j < 5; j++) { const f = ((now / 500 + j / 5) % 1); g.fillStyle = `rgba(150,130,100,${0.28 * (1 - f)})`;
      for (const sx of [-0.85, 0.85]) { g.beginPath(); g.arc(p.x + (sx + (gur(j) - 0.5) * 0.4) * u * (1 + f * 0.6), p.y + f * u * 0.3, u * (0.12 + f * 0.3), 0, 7); g.fill(); } }
    g.save(); g.translate(p.x, p.y - Math.abs(Math.sin(now / 60)) * sars * u * 0.1); g.rotate(egim + sall);
    g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = "#2A2722"; g.lineWidth = Math.max(1.2, u * 0.035);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(0, 0, u * 1.15, u * 0.16, 0, 0, 7); g.fill();   // gölge
    const ai = img("kervan_araba");
    if (ai) { const w = u * 2.6, h = w * ai.naturalHeight / ai.naturalWidth; g.drawImage(ai, -w / 2, -h * 0.97, w, h);   // sulu boya açık araba, sürücü ve at önde
      const fx = w * 0.3, fy = -h * 0.8, fl = g.createRadialGradient(fx, fy, 1, fx, fy, u * 1.1); fl.addColorStop(0, "rgba(255,200,110,.4)"); fl.addColorStop(1, "rgba(255,200,110,0)");
      g.fillStyle = fl; g.beginPath(); g.arc(fx, fy, u * 1.1, 0, 7); g.fill();
      const ok = img(oyuncuKare(now)); if (ok) { const ph = w * 0.44, pw = ph * ok.naturalWidth / ok.naturalHeight; g.drawImage(ok, -pw / 2 - w * 0.02, -h * 0.33 - ph * 0.96, pw, ph); }   // kasada diz çökmüş kahraman
      g.restore(); return; }
    // tekerlekler (arkadan ince görünür) ve dingil
    g.beginPath(); g.moveTo(-u * 0.9, -u * 0.45); g.lineTo(u * 0.9, -u * 0.45); g.stroke();
    for (const sx of [-1, 1]) { g.fillStyle = "#5A4128"; g.beginPath(); g.ellipse(sx * u * 0.92, -u * 0.45, u * 0.11, u * 0.45, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = "rgba(233,223,198,.5)"; const d = (k.x * 3) % 1; g.beginPath(); for (let j = 0; j < 3; j++) { const yy = -u * 0.45 + Math.cos((d + j / 3) * Math.PI * 2) * u * 0.4; g.moveTo(sx * u * 0.84, yy); g.lineTo(sx * u * 1.0, yy); } g.stroke(); g.strokeStyle = "#2A2722"; }
    // kasa
    g.fillStyle = "#9B7650"; g.beginPath(); g.rect(-u * 0.85, -u * 1.2, u * 1.7, u * 0.62); g.fill(); g.stroke();
    g.strokeStyle = "rgba(42,39,34,.5)"; g.beginPath(); for (let j = 1; j < 3; j++) { g.moveTo(-u * 0.85, -u * 1.2 + j * u * 0.2); g.lineTo(u * 0.85, -u * 1.2 + j * u * 0.2); } g.stroke(); g.strokeStyle = "#2A2722";
    // örtü: kemer, içi karanlık, kaburgalar
    g.fillStyle = "#E9DFC6"; g.beginPath(); g.moveTo(-u * 0.92, -u * 1.2); g.bezierCurveTo(-u * 0.98, -u * 2.75, u * 0.98, -u * 2.75, u * 0.92, -u * 1.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3B2F24"; g.beginPath(); g.moveTo(-u * 0.66, -u * 1.2); g.bezierCurveTo(-u * 0.7, -u * 2.35, u * 0.7, -u * 2.35, u * 0.66, -u * 1.2); g.closePath(); g.fill();
    // içerideki yük: sandıklar (kurtarılan sandık sayısınca) ve çuvallar (yük oranınca)
    const cuval = Math.round(k.yuk / 34);
    for (let j = 0; j < cuval; j++) { g.fillStyle = "#C9B48A"; g.beginPath(); g.ellipse(-u * 0.35 + j * u * 0.35, -u * 1.32, u * 0.2, u * 0.15, 0, 0, 7); g.fill(); }
    for (let j = 0; j < Math.min(4, k.mal); j++) { g.fillStyle = "#8A5E36"; g.fillRect(-u * 0.5 + (j % 2) * u * 0.55, -u * 1.55 - Math.floor(j / 2) * u * 0.22, u * 0.42, u * 0.22); }
    g.strokeStyle = "rgba(42,39,34,.45)"; g.beginPath(); g.moveTo(-u * 0.8, -u * 2.1); g.quadraticCurveTo(0, -u * 2.55, u * 0.8, -u * 2.1); g.stroke(); g.strokeStyle = "#2A2722";
    // fener
    const fa = Math.sin(now / 180) * 0.35, fx = u * 0.95, fy = -u * 1.95;
    const fl = g.createRadialGradient(fx, fy + u * 0.3, 1, fx, fy + u * 0.3, u * 0.9); fl.addColorStop(0, "rgba(255,200,110,.45)"); fl.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = fl; g.beginPath(); g.arc(fx, fy + u * 0.3, u * 0.9, 0, 7); g.fill();
    g.save(); g.translate(fx, fy); g.rotate(fa); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, u * 0.18); g.stroke();
    g.fillStyle = "#FFD27A"; g.fillRect(-u * 0.08, u * 0.18, u * 0.16, u * 0.22); g.strokeRect(-u * 0.08, u * 0.18, u * 0.16, u * 0.22); g.restore();
    g.restore(); };
  /** Kurt arkadan (kervana koşar): gövde, iki arka bacak (dörtnala), kuyruk, kulaklar; donuksa kırağı rengi. */
  const kurt = (z: number, lat: number, now: number, i: number, donuk = false, vt = -1, alfa = 1) => {
    const p = P(z, lat), u = p.s, b = donuk ? 0 : Math.sin(now / 65 + i * 1.9), y = p.y - Math.max(0, b) * u * 0.08;
    const kare = donuk ? "kervan_kurt_kos_2" : vt >= 0 ? `kervan_kurt_vuruldu_${1 + Math.min(3, Math.floor(vt / 175))}` : `kervan_kurt_kos_${1 + (Math.floor(now / 95) + i) % 4}`, ki = img(kare);
    if (ki) {   // sulu boya kurt: resim sağa bakar, sağ yandakiler ortaya dönsün diye aynalanır; donuksa kırağı rengi
      const w = u * 1.35, h = w * ki.naturalHeight / ki.naturalWidth; g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(p.x, p.y, u * 0.4, u * 0.08, 0, 0, 7); g.fill();
      g.save(); g.globalAlpha = alfa; g.translate(p.x, p.y); if (lat > camLat + 0.3) g.scale(-1, 1); if (donuk) g.filter = "grayscale(.7) brightness(1.25) sepia(.3) hue-rotate(170deg)";
      g.drawImage(ki, -w / 2, -h * 0.95, w, h); g.restore(); return; }
    const govde = donuk ? "#A9C6D3" : "#5A5148", koyu = donuk ? "#5C7F8E" : "#2A2722";
    g.lineCap = "round"; g.strokeStyle = koyu; g.lineWidth = Math.max(1.2, u * 0.09);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(p.x, p.y, u * 0.38, u * 0.08, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { const ad = b * sx; g.beginPath(); g.moveTo(p.x + sx * u * 0.16, y - u * 0.5); g.lineTo(p.x + sx * u * 0.2, y - u * 0.22 - ad * u * 0.08); g.lineTo(p.x + sx * u * 0.17, y - ad * u * 0.12); g.stroke(); }
    g.fillStyle = govde; g.lineWidth = Math.max(1, u * 0.03); g.beginPath(); g.ellipse(p.x, y - u * 0.62, u * 0.3, u * 0.24, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(p.x, y - u * 0.9, u * 0.16, 0, 7); g.fill(); g.stroke();   // baş (ense)
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(p.x + sx * u * 0.06, y - u * 1.0); g.lineTo(p.x + sx * u * 0.15, y - u * 1.18); g.lineTo(p.x + sx * u * 0.16, y - u * 0.96); g.closePath(); g.fill(); g.stroke(); }
    g.lineWidth = Math.max(1.4, u * 0.1); g.strokeStyle = govde; g.beginPath(); g.moveTo(p.x, y - u * 0.5); g.quadraticCurveTo(p.x + Math.sin(now / 110 + i) * u * 0.15, y - u * 0.35, p.x + Math.sin(now / 90 + i) * u * 0.1, y - u * 0.2); g.stroke();
  };
  /** Atlı haydut arkadan: atın sağrısı ve kuyruğu, dörtnala arka bacaklar; kukuletalı binici, elinde meşale. */
  const haydut = (z: number, lat: number, now: number, donuk = false, vt = -1, alfa = 1) => {
    const p = P(z, lat), u = p.s, b = donuk ? 0 : Math.sin(now / 75), y = p.y - Math.abs(b) * u * 0.06;
    const hi = img(`kervan_haydut_${donuk ? 1 : 1 + Math.floor(now / 110) % 4}`);
    if (hi) { const hh = u * 2.6, hw = hh * hi.naturalWidth / hi.naturalHeight; g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(p.x, p.y, u * 0.5, u * 0.1, 0, 0, 7); g.fill();
      g.save(); g.globalAlpha = alfa; if (donuk) g.filter = "grayscale(.7) brightness(1.25) sepia(.3) hue-rotate(170deg)";
      if (vt >= 0 && vt < 400) { g.translate(p.x, p.y); g.rotate(Math.sin(vt / 40) * 0.08); g.translate(-p.x, -p.y); }   // vurulunca sarsılır
      g.drawImage(hi, p.x - hw / 2, y - hh * 0.97, hw, hh); g.restore(); if (donuk || alfa < 1) return; const fx = p.x - hw / 2 + hw * 0.78, fy = y - hh * 0.97 + hh * 0.08;   // meşalenin ışığı
      const fl = g.createRadialGradient(fx, fy, 1, fx, fy, u * 1.2); fl.addColorStop(0, "rgba(255,170,80,.35)"); fl.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = fl; g.beginPath(); g.arc(fx, fy, u * 1.2, 0, 7); g.fill(); return; }
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#1E1814"; g.lineWidth = Math.max(1, u * 0.035);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(p.x, p.y, u * 0.5, u * 0.1, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { const ad = b * sx; g.lineWidth = Math.max(1.4, u * 0.11); g.strokeStyle = "#3A2A1E";
      g.beginPath(); g.moveTo(p.x + sx * u * 0.17, y - u * 0.85); g.lineTo(p.x + sx * u * 0.2, y - u * 0.4 - ad * u * 0.1); g.lineTo(p.x + sx * u * 0.17, y - Math.max(0, ad) * u * 0.15); g.stroke(); }
    g.lineWidth = Math.max(1, u * 0.035); g.strokeStyle = "#1E1814";
    g.fillStyle = "#5A3E2A"; g.beginPath(); g.moveTo(p.x - u * 0.34, y - u * 0.8); g.bezierCurveTo(p.x - u * 0.42, y - u * 1.5, p.x + u * 0.42, y - u * 1.5, p.x + u * 0.34, y - u * 0.8);
    g.quadraticCurveTo(p.x, y - u * 0.62, p.x - u * 0.34, y - u * 0.8); g.closePath(); g.fill(); g.stroke();   // sağrı
    g.strokeStyle = "#2A1E16"; g.lineWidth = Math.max(1.4, u * 0.08); g.beginPath(); g.moveTo(p.x, y - u * 1.22); g.quadraticCurveTo(p.x + Math.sin(now / 80) * u * 0.12, y - u * 0.95, p.x + Math.sin(now / 70) * u * 0.08, y - u * 0.7); g.stroke();   // kuyruk
    g.lineWidth = Math.max(1, u * 0.035); g.strokeStyle = "#1E1814";
    g.fillStyle = "#3A2E2A"; g.beginPath(); g.moveTo(p.x - u * 0.24, y - u * 1.32); g.lineTo(p.x - u * 0.2, y - u * 1.85); g.quadraticCurveTo(p.x, y - u * 1.95, p.x + u * 0.2, y - u * 1.85); g.lineTo(p.x + u * 0.24, y - u * 1.32); g.closePath(); g.fill(); g.stroke();   // gövde, pelerin
    g.fillStyle = "#2A2220"; g.beginPath(); g.moveTo(p.x - u * 0.13, y - u * 1.84); g.quadraticCurveTo(p.x - u * 0.14, y - u * 2.18, p.x, y - u * 2.24); g.quadraticCurveTo(p.x + u * 0.14, y - u * 2.18, p.x + u * 0.13, y - u * 1.84); g.closePath(); g.fill(); g.stroke();   // kukulete
    const mx = p.x + u * 0.48, my = y - u * 2.3; g.strokeStyle = "#3A2A1E"; g.lineWidth = Math.max(1.2, u * 0.05); g.beginPath(); g.moveTo(p.x + u * 0.2, y - u * 1.7); g.lineTo(mx, my); g.stroke();
    drawFlames(g, embers, mx, my, u * 0.22, 7.7, now, 0.9); };

  let onceki = performance.now(), raf = 0;
  const yaz = () => {
    const p = k.x / k.boy; const yol = el.querySelector<HTMLElement>(".kv-yol i")!; yol.style.width = `${p * 100}%`;
    el.querySelector(".kv-yol b")!.textContent = _t`Geçide ${Math.max(0, Math.round(k.boy - k.x))} adım`;
    el.querySelector(".kv-yuk")!.innerHTML = _t`Yük <b>%${Math.round(k.yuk)}</b> · sandık ${k.mal}`;
    const tk = el.querySelector<HTMLElement>(".kv-takip")!; tk.textContent = _t`${k.haydut ? _t("Haydutlar") : _t("Kurtlar")} ${Math.round(k.takip)} adım geride`; tk.classList.toggle("yakin", k.takip < 8);
    if (k.run !== sonRun) { sonRun = k.run; if (k.run < 1) secili = null; panel(); }
    const yb = el.querySelector<HTMLElement>(".kv-yay b"); if (yb) { yb.style.width = `${(1 - k.dolum / OK_DOLUM) * 100}%`; yb.parentElement!.parentElement!.classList.toggle("dolu", k.dolum <= 0); }
  };
  const ciz = (now: number) => {
    const cz = camZ(), YOL = LW * 1.5 + 0.4, DUVAR = YOL + 5.5;
    // gök, ay, yıldızlar, dağlar
    const gok = img("kervan_gok");
    if (gok) {   // sulu boya gök ve dağlar: resmin alt kısmı (dağlar ufukta), yana hafif kayar
      const dw = W * 1.14, dh = hor + 14, sh = gok.naturalHeight * 0.74;   // ayı ve üst gökyüzünü dışarıda bırak, dağlar ufukta uzak dursun
      g.drawImage(gok, 0, gok.naturalHeight - sh, gok.naturalWidth, sh, -W * 0.07 - camLat * 5, 0, dw, dh);
      g.fillStyle = "rgba(24,26,52,.32)"; g.fillRect(0, 0, W, hor + 14);
      const ay = g.createRadialGradient(W * 0.8, hor * 0.14, 2, W * 0.8, hor * 0.14, 30); ay.addColorStop(0, "rgba(245,240,220,.95)"); ay.addColorStop(0.4, "rgba(245,240,220,.85)"); ay.addColorStop(0.45, "rgba(220,225,240,.25)"); ay.addColorStop(1, "rgba(220,225,240,0)");
      g.fillStyle = ay; g.beginPath(); g.arc(W * 0.8, hor * 0.14, 30, 0, 7); g.fill();
    } else {
      const gk = g.createLinearGradient(0, 0, 0, hor); gk.addColorStop(0, "#1E2333"); gk.addColorStop(1, "#4A4A58"); g.fillStyle = gk; g.fillRect(0, 0, W, hor + 2);
      g.fillStyle = "rgba(240,232,210,.8)"; for (let j = 0; j < 26; j++) { g.beginPath(); g.arc(gur(j + 50) * W, gur(j + 80) * hor * 0.8, 0.6 + gur(j + 99), 0, 7); g.fill(); }
      g.fillStyle = "rgba(240,232,210,.9)"; g.beginPath(); g.arc(W * 0.78, hor * 0.3, 13, 0, 7); g.fill();
      dag(hor + 2, hor * 0.55, 11, "#2C2F3C", 0.05); dag(hor + 2, hor * 0.3, 37, "#3B3A40", 0.12);
    }
    // zemin
    g.fillStyle = "#3A342C"; g.fillRect(0, hor, W, H - hor);
    const zNear = zNe(), zFar = UZAK;
    // geçit duvarları: iki yanda kaya yamaçları (uzaktan yakına şeritler)
    for (const sx of [-1, 1]) for (let z = zFar; z > zNear; z -= 2) { const z2 = Math.max(zNear, z - 2), n = Math.floor((cz + z) / 2);
      const h1 = 4 + gur(n + (sx > 0 ? 7 : 3)) * 5, h2 = 4 + gur(n - 1 + (sx > 0 ? 7 : 3)) * 5;
      const a = P(z, sx * DUVAR), b2 = P(z2, sx * DUVAR), c = P(z2, sx * DUVAR, h2), d = P(z, sx * DUVAR, h1);
      const ton = 40 + Math.round(gur(n * 3.1) * 14) + Math.round((1 - z / zFar) * 16);
      const dd = desen("kervan_duvar"); const yuz = () => { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x + sx * 0.5, b2.y + 0.5); g.lineTo(c.x + sx * 0.5, c.y); g.lineTo(d.x, d.y); g.closePath(); };
      if (dd) { const [pt, im] = dd, sc = P((z + z2) / 2, 0).s * 12 / im.width;   // kaya dokusu: her parça kendi yerine yapışık (6 m bir karo)
        pt.setTransform(new DOMMatrix([sc, 0, 0, sc, d.x - (((n * 2) % 12) / 12) * im.width * sc * sx, d.y])); g.fillStyle = pt; yuz(); g.fill();
        g.fillStyle = `rgba(28,30,44,${0.3 + (z / zFar) * 0.45})`; yuz(); g.fill(); }
      else { g.fillStyle = `rgb(${ton + 8},${ton + 4},${ton})`; yuz(); g.fill(); }
      g.strokeStyle = "rgba(20,18,16,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(c.x, c.y); g.stroke(); }
    // yol: toprak yüzey, kenar çizgileri, şerit kesikleri (yol akar)
    const yA = P(zFar, -YOL), yB = P(zFar, YOL), yC = P(zNear, YOL), yD = P(zNear, -YOL);
    const yd = desen("kervan_yol");
    if (yd) {   // toprak yol dokusu: uzaktan yakına şeritler, doku yola yapışık akar (bir karo yolun eni, KARO m boyu)
      const [pt, im] = yd, T = im.width, KARO = 9, EN = DUVAR + 0.6;   // aynalı karo 9 m (yarısı 4,5 m); yol kenarından duvara kadar toprak
      // satır satır (mode-7 gibi): her 2 px'lik ekran satırı kendi derinliğinde örneklenir, şerit ekleri görünmez
      for (let y = Math.floor(P(zFar, 0).y); y < H; y += 2) { const z = CH * S / (y + 1 - hor); if (z < zNear * 0.6) break;
        const s = S / z, sxx = KARO * s / T, v = (-(cz + z) * T / KARO) % T, x0 = W / 2 + (-EN - camLat) * s, x1 = W / 2 + (EN - camLat) * s;
        pt.setTransform(new DOMMatrix([sxx, 0, 0, sxx, W / 2 + (1.7 - camLat) * s, y - sxx * v])); g.fillStyle = pt; g.fillRect(x0, y, x1 - x0, 2.2); }   // ayna ekseni yolun ortasında durmasın
      const gece = g.createLinearGradient(0, hor, 0, H); gece.addColorStop(0, "rgba(28,30,48,.6)"); gece.addColorStop(1, "rgba(28,30,48,.18)"); g.fillStyle = gece; g.fillRect(0, hor, W, H - hor);
      g.fillStyle = "rgba(22,20,26,.45)";   // yol dışı (kenar) daha karanlık
      for (const sx of [-1, 1]) { const a = P(zFar, sx * YOL), b2 = P(zFar, sx * EN), c = P(zNear, sx * EN), d = P(zNear, sx * YOL); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); }
    } else {
      const yg = g.createLinearGradient(0, hor, 0, H); yg.addColorStop(0, "#5E5444"); yg.addColorStop(1, "#8C7A5E"); g.fillStyle = yg;
      g.beginPath(); g.moveTo(yA.x, yA.y); g.lineTo(yB.x, yB.y); g.lineTo(yC.x, yC.y); g.lineTo(yD.x, yD.y); g.closePath(); g.fill();
    }
    g.strokeStyle = "#2A2722"; g.lineWidth = 1.6; for (const sx of [-1, 1]) { g.beginPath(); for (let z = zFar; z >= zNear; z -= 1) { const q = P(z, sx * (YOL + (gur(Math.floor(cz + z)) - 0.5) * 0.25)); g.lineTo(q.x, q.y); } g.stroke(); }
    g.fillStyle = "rgba(42,39,34,.35)";
    for (const lat of [-LW / 2, LW / 2]) for (let wx = Math.ceil((cz + zNear) / 5) * 5; wx < cz + 45; wx += 5) { const z1 = wx - cz, z2 = z1 + 2.2; if (z1 < zNear) continue;
      const a = P(z1, lat - 0.08), b2 = P(z1, lat + 0.08), c = P(z2, lat + 0.08), d = P(z2, lat - 0.08); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); }
    // tekerlek izleri ve taşlar (yolun aktığını gösterir)
    g.fillStyle = "rgba(42,39,34,.3)"; for (let n = Math.ceil(cz + zNear); n < cz + 40; n++) { if (gur(n * 1.7) > 0.45) continue; const q = P(n - cz, (gur(n * 2.3) - 0.5) * YOL * 2); g.beginPath(); g.ellipse(q.x, q.y, Math.max(0.6, q.s * 0.08), Math.max(0.4, q.s * 0.03), 0, 0, 7); g.fill(); }
    // geçidin ağzı: ufukta ışık
    const kalan = k.boy - k.x; if (kalan < zFar) { const q = P(kalan + KAMGERI - 1, 0), w2 = q.s * (DUVAR + 1);
      resimEn("kervan_gecit", q.x, q.y, w2 * 2.3, 0.04); const ag = g.createRadialGradient(q.x, q.y - w2 * 0.3, 1, q.x, q.y - w2 * 0.3, w2);
      ag.addColorStop(0, "rgba(255,226,160,.75)"); ag.addColorStop(1, "rgba(255,226,160,0)"); g.fillStyle = ag; g.fillRect(q.x - w2, q.y - w2 * 1.3, w2 * 2, w2 * 1.4); }

    /* sahne nesneleri: uzaktan yakına sıralı çizilir */
    const liste: { z: number; f: () => void }[] = [];
    const ekle = (z: number, f: () => void) => { if (z > zNear * 0.6 && z < zFar) liste.push({ z, f }); };
    for (let n = Math.ceil((cz + zNear) / 7); n * 7 < cz + zFar; n++) for (const sx of [-1, 1]) { const r = gur(n * 5.3 + sx); if (r < 0.25) continue;
      const z = n * 7 + gur(n + sx * 3) * 4 - cz, lat = sx * (YOL + 1.2 + r * 3.2); const ce = Math.floor(gur(n * 2.7 + sx * 5) * 4); ekle(z, () => cam(z, lat, 4 + r * 3, ce)); }
    for (const e of k.engeller) { if (e.alindi) continue; const z = e.x - cz, lat = laneLat(e.serit);
      if (e.tur === "cukur") ekle(z + 0.5, () => cukur(z, lat));
      else ekle(z, () => { const p = P(z, lat); if (e.tur === "kaya") kaya(p); else if (e.tur === "kutuk") kutuk(p); else if (e.tur === "sandik") sandik(p); else runTasi(p, now); }); }
    for (const q of kirilan) { const f = (now - q.t) / 600; if (f > 1) continue; const z = q.x - cz, lat = laneLat(q.serit);
      ekle(z, () => { const p = P(z, lat); g.fillStyle = `rgba(122,90,46,${1 - f})`; for (let j = 0; j < 8; j++) { const a = j * 0.8; g.beginPath(); g.arc(p.x + Math.cos(a) * f * p.s * 1.2, p.y - p.s * 0.4 + Math.sin(a) * f * p.s * 0.6 - f * p.s * 0.8, Math.max(1, p.s * 0.12 * (1 - f)), 0, 7); g.fill(); } }); }
    ekle(ZA, () => kervan(now));
    // ok gölgeleri: hedef şeridin üstünde, kervanın biraz önünde; ok yandan süzülür
    for (const o of k.oklar) { const f = 1 - o.t / OK_SURE, lat = laneLat(o.serit), z = ZA + 0.6, sx = o.serit === 0 ? -1 : o.serit === 2 ? 1 : (o.id % 2 ? 1 : -1);
      ekle(z - 0.01, () => { const p = P(z, lat), ry = Math.max(2, 0.9 * CH * S / (z * z));
        g.strokeStyle = `rgba(150,32,25,${0.4 + f * 0.6})`; g.fillStyle = `rgba(150,32,25,${0.12 + f * 0.25})`; g.lineWidth = 2; g.setLineDash([5, 4]);
        g.beginPath(); g.ellipse(p.x, p.y, p.s * (1.1 - f * 0.4), ry * (1.1 - f * 0.4), 0, 0, 7); g.fill(); g.stroke(); g.setLineDash([]);
        const a = P(z + 3, lat + sx * (DUVAR - 0.5), 6), b2 = P(z, lat, 1), ox = a.x + (b2.x - a.x) * f, oy = a.y + (b2.y - a.y) * f - Math.sin(f * Math.PI) * p.s * 0.8;
        const an = Math.atan2(b2.y - a.y, b2.x - a.x); g.lineCap = "round";   // düşman oku: açık kenarlı kalın gövde, gece de seçilsin
        for (const [r2, w2] of [["rgba(240,232,210,.85)", 5], ["#2A2722", 2.6]] as const) { g.strokeStyle = r2; g.lineWidth = w2; g.beginPath(); g.moveTo(ox - Math.cos(an) * p.s * 0.6, oy - Math.sin(an) * p.s * 0.6); g.lineTo(ox, oy); g.stroke(); }
        g.fillStyle = "#F0E8D2"; g.font = `700 ${18 + f * 8}px Caveat, cursive`; g.textAlign = "center"; g.fillText("!", p.x, p.y - p.s * 0.9); }); }
    // kaya duvarlar (toprak arkaya): şeridin üstünde, yerde durur, geride kalır
    for (const w of k.duvarlar) { const z = kovaZ(w.d); if (z <= zNear * 0.6) continue;
      if (w.tur === "ates") ekle(z, () => { for (let i = -4; i <= 4; i++) { const p = P(z, i * LW * 0.42); if (p.x < -60 || p.x > W + 60) continue; drawFlames(g, embers, p.x, p.y, p.s * 0.42, i * 3.1 + w.id, now, Math.min(1, w.t)); } });   // bir sıra alev, yolun enince (barikat ve nöbetle aynı alev)
      else ekle(z, () => { const p = P(z, laneLat(w.serit)); if (!resimEn("kervan_kaya", p.x, p.y, p.s * 2.2)) kaya(p); }); }
    // kovalayanlar: her biri kendi şeridinde, mesafesine göre derinlikte; alt kenarın gerisindekiler sayılır
    hedefler = []; let altta = 0, alttaD = 99;
    for (const v of k.kova) { const z = kovaZ(v.d), hl = laneLat(v.serit) + (gur(v.id) - 0.5) * 0.8;
      const lat = (ekranKova.get(v.id) ?? hl) + (hl - (ekranKova.get(v.id) ?? hl)) * 0.12; ekranKova.set(v.id, lat);
      if (z <= zNear * 0.75) { altta++; alttaD = Math.min(alttaD, v.d); continue; }
      const p = P(z, lat), vt0 = vurus.get(v.id), vt = duruyor(v) || (vt0 !== undefined && now - vt0 < 700) ? now - (vt0 ?? now - 700) : -1;
      hedefler.push({ v, x: p.x, y: p.y - p.s * (v.tur === "haydut" ? 1.2 : 0.5), r: Math.max(30, p.s * (v.tur === "haydut" ? 1.4 : 0.9)) });
      ekle(z, () => v.tur === "haydut" ? haydut(z, lat, now, v.donT > 0, vt) : kurt(z, lat, now, v.id, v.donT > 0, vt)); }
    (window as unknown as { __kvHedef?: unknown }).__kvHedef = hedefler.map(h => ({ id: h.v.id, x: h.x, y: h.y }));   // deneme kancası
    for (let i = olenler.length - 1; i >= 0; i--) { const o = olenler[i], f = (now - o.t) / 1400; if (f > 1) { olenler.splice(i, 1); continue; }
      o.d += 0.25; const z = kovaZ(o.d); if (z <= zNear * 0.75) continue;
      ekle(z, () => o.tur === "haydut" ? haydut(z, o.lat, now, false, 0, 1 - f) : kurt(z, o.lat, now, 0, false, Math.min(500, now - o.t), f < 0.6 ? 1 : (1 - f) / 0.4)); }
    // büyü etkileri hedefte
    for (let i = etkiler.length - 1; i >= 0; i--) { const e = etkiler[i], f = (now - e.t) / 900; if (f > 1 || e.c <= 0) { etkiler.splice(i, 1); continue; }
      const h = e.h; if ("on" in h) continue;   // öne: kırılan engel ve hız çizgileri ayrı çizilir
      const z = kovaZ(h.d), lat = laneLat(h.serit); if (z <= zNear * 0.6) continue;
      ekle(z - 0.02, () => { const p = P(z, lat);
        if (e.tur === "ates" && h.ates === "duvar") return;
        if (e.tur === "ates") { const r = ALEV_R * e.c * p.s * 0.5; g.fillStyle = `rgba(255,150,60,${0.28 * (1 - f)})`; g.beginPath(); g.ellipse(p.x, p.y, r * (0.5 + f), r * 0.35 * (0.5 + f), 0, 0, 7); g.fill();
          drawFlames(g, embers, p.x, p.y, p.s * 0.9 * e.c, e.t % 7, now, 1 - f); }
        else if (e.tur === "ayaz") { const r = AYAZ_R * e.c * p.s * 0.5 * Math.min(1, f * 3); g.strokeStyle = `rgba(200,235,250,${1 - f})`; g.fillStyle = `rgba(170,215,240,${0.3 * (1 - f)})`; g.lineWidth = 2.5;
          g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.3, 0, 0, 7); g.fill(); g.stroke(); }
        else if (e.tur === "hava") { g.strokeStyle = `rgba(235,240,230,${0.8 * (1 - f)})`; g.lineWidth = 2; for (let j = 0; j < 7; j++) { const yy = p.y - p.s * (0.2 + j * 0.25), sx = Math.sin(j * 1.7 + now / 90) * p.s * 0.6;
          g.beginPath(); g.moveTo(p.x + sx - p.s * 0.8, yy); g.quadraticCurveTo(p.x + sx, yy - p.s * 0.2, p.x + sx + p.s * (0.8 + f), yy + f * p.s); g.stroke(); } }
        else { g.fillStyle = `rgba(122,90,46,${1 - f})`; for (let j = 0; j < 8; j++) { const a = j * 0.8; g.beginPath(); g.arc(p.x + Math.cos(a) * f * p.s * 1.2, p.y - p.s * 0.4 - Math.sin(a) * f * p.s, Math.max(1, p.s * 0.12 * (1 - f)), 0, 7); g.fill(); } } }); }
    liste.sort((a, b) => b.z - a.z); for (const o of liste) o.f();
    drawEmbers(g, embers, now);
    // uçan oklar: kahramandan hedefe
    const kp0 = P(ZA, laneLat(gsY));
    for (let i = ucanOk.length - 1; i >= 0; i--) { const o = ucanOk[i], f = (now - o.t0) / o.dur, h = hedefler.find(q => q.v.id === o.hedef); if (h) { o.x = h.x; o.y = h.y; }
      if (f > 1 || (!h && !o.x)) { ucanOk.splice(i, 1); continue; }
      const sx = kp0.x, sy = kp0.y - kp0.s * 1.4, x = sx + (o.x - sx) * f, y = sy + (o.y - sy) * f - Math.sin(f * Math.PI) * 20, an = Math.atan2(o.y - sy, o.x - sx);
      // ateşli ok: parlayan kuyruk izi, kalın gövde, alevli uç
      const cx2 = Math.cos(an), sy2 = Math.sin(an), L2 = 34;
      const iz2 = g.createLinearGradient(x - cx2 * 70, y - sy2 * 70, x, y); iz2.addColorStop(0, "rgba(255,140,40,0)"); iz2.addColorStop(1, "rgba(255,190,90,.85)");
      g.strokeStyle = iz2; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(x - cx2 * 70, y - sy2 * 70 + Math.sin(f * Math.PI) * 6); g.lineTo(x, y); g.stroke();
      g.strokeStyle = "#1E1814"; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - cx2 * L2, y - sy2 * L2); g.lineTo(x, y); g.stroke();
      g.strokeStyle = "#F0E8D2"; g.lineWidth = 2; g.beginPath(); for (const s3 of [-1, 1]) { g.moveTo(x - cx2 * L2, y - sy2 * L2); g.lineTo(x - cx2 * (L2 + 7) - sy2 * 5 * s3, y - sy2 * (L2 + 7) + cx2 * 5 * s3); } g.stroke();   // tüy
      const fl2 = g.createRadialGradient(x, y, 0, x, y, 19); fl2.addColorStop(0, "rgba(255,240,180,1)"); fl2.addColorStop(0.4, "rgba(255,150,40,.9)"); fl2.addColorStop(1, "rgba(255,90,20,0)");
      g.fillStyle = fl2; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); drawFlames(g, embers, x, y + 4, 9, o.hedef % 7, now, 0.9); }
    // geride kalan kovalayanlar: alt kenarda gösterge
    if (altta) { g.fillStyle = alttaD < 34 ? "#E06A50" : "rgba(240,232,210,.9)"; g.font = "700 16px Caveat, cursive"; g.textAlign = "center"; g.fillText(`▼ ${altta}`, W / 2, H - 8); }
    // rün: seçiliyken köşede rehber ve yazı, çizilen iz
    if (secili) { const rp = RUNES[KBUYU_RUN[secili]].pts, bx = 12, by = 12, bw = 64;
      g.fillStyle = "rgba(240,232,210,.82)"; g.fillRect(bx - 4, by - 4, bw + 8, bw + 8); g.strokeStyle = RENK[secili]; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath();
      rp.forEach(([x, y], j) => { const px = bx + x * bw, py = by + y * bw; j ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.setLineDash([]);
      g.font = "700 18px Caveat, cursive"; g.textAlign = "center"; g.lineWidth = 3.5; g.strokeStyle = "rgba(30,26,22,.85)"; const m = _t("Rünü hedefin üstüne çiz"); g.strokeText(m, W / 2 + 30, 32); g.fillStyle = "#F0E8D2"; g.fillText(m, W / 2 + 30, 32); }
    const izCiz = (pts: { x: number; y: number }[], renk: string, a: number) => { if (pts.length < 2) return; g.globalAlpha = a; g.strokeStyle = renk; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
      g.shadowColor = renk; g.shadowBlur = 10; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1; };
    if (ciziyor && secili) izCiz(iz, RENK[secili], 1);
    const fz = (now - izSon.t) / 600; if (fz < 1) izCiz(izSon.pts, izSon.renk, 1 - fz);
    // rüzgâr (öne): ufuktan dışa hız çizgileri
    if (k.hizT > 0) { g.strokeStyle = "rgba(240,236,220,.55)"; g.lineWidth = 1.4; for (let j = 0; j < 12; j++) { const a = gur(j + 9) * Math.PI * 2, f = (now / 400 + gur(j + 20)) % 1, r1 = 30 + f * W * 0.6, r2 = r1 + 30 + f * 40;
      g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r1, hor + Math.sin(a) * r1 * 0.6); g.lineTo(W / 2 + Math.cos(a) * r2, hor + Math.sin(a) * r2 * 0.6); g.stroke(); } }
    // haydut uyarısı yaklaşırken
    if (!k.haydut && haydutX(k) - k.x < 40) { g.fillStyle = "rgba(240,232,210,.9)"; g.font = "700 15px Caveat, cursive"; g.textAlign = "center"; g.fillText(_t("Arkada meşaleler…"), W / 2, H - 26); }
    // uçan yazılar: kervanın üstünde
    const kp = P(ZA, laneLat(gsY));
    for (let i = yazilar.length - 1; i >= 0; i--) { const y2 = yazilar[i], f = (now - y2.t) / 900; if (f > 1) { yazilar.splice(i, 1); continue; }
      const yy = kp.y - kp.s * 2.9 - f * 26 - (yazilar.length - 1 - i) * 22;
      g.globalAlpha = 1 - f; g.font = "700 21px Caveat, cursive"; g.textAlign = "center"; g.lineWidth = 3.5; g.strokeStyle = "rgba(30,26,22,.85)"; g.strokeText(y2.m, kp.x, yy); g.fillStyle = y2.r; g.fillText(y2.m, kp.x, yy); g.globalAlpha = 1; }
  };
  const dongu = (now: number) => {
    const dt = Math.min(0.05, (now - onceki) / 1000); onceki = now;
    if (!durdu) { kacisAdim(k, secili ? dt * 0.3 : dt, rng); olaylar(now); }   // rün seçiliyken zaman yavaşlar
    gsY += (k.serit - gsY) * Math.min(1, dt * 12); if (Math.abs(gsY - k.serit) < 0.02) gsY = k.serit;
    camLat += (laneLat(gsY) * 0.55 - camLat) * Math.min(1, dt * 6);
    ciz(now); yaz();
    if (k.faz !== "oyun" && !durdu) { durdu = true; bitis = now; sfx(k.faz === "vardi" ? "win" : "lose"); buzz(k.faz === "vardi" ? "medium" : "heavy"); }
    if (durdu && now - bitis > 1300) { kapat(); return; }
    raf = requestAnimationFrame(dongu);
  };
  const kapat = () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", tus); el.remove(); bitti(); };
  panel(); raf = requestAnimationFrame(dongu);
}
