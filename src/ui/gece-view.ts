// Sonsuz gece (yan oyun): giriş sayfası, koşu ekranı, sonuç. Kurallar engine/gece.ts'te; burada çizim ve dokunma.
// Yürümek: arenada parmağını sürükle (sanal çubuk). Büyü: "Rün çiz" → büyü yuvaya oturur; yuvaya dokun, haritada
// hedefe dokun → kahramandan uçar. Çizerken ve nişan alırken zaman yavaşlar. Seviye atlayınca oyun durur, üç güçlenmeden biri seçilir.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { gunEvresi, geceBaslat, geceAdim, geceSec, geceRun, geceBuyuAt, geceOtoAt, geceDuvarAt, yuvaHazir, BUYU_MENZIL, geceBitir, geceRekorSil, GECE_ODUL, type GeceOdul, gecePerk, korGerek, CIZIM_ZAMAN, BARIKAT_R, BARIKAT_PARCA, KORUMA_R, YOLCULAR, type GeceKosu, type GeceYer, type GeceSonuc } from "../engine/gece";
import { cizimdenBuyu, cizimIsaretleri, kadimHemen, kadimDiziler } from "../engine/synthesis";
import { skillEase } from "../engine/timing";
import { buyuRenk } from "../engine/spellfx";
import { ENEMIES } from "../content/world";
import { castDrawPrompt } from "./gesture-view";
import { cevreNesnesi, cekisCiz, dugumHalkasi, kiragi, CEKIS_MS } from "./bag-ciz";
import { parsel as cevreParsel, yakinKaynaklar, BAG_CINS, BAG_YAKIN, PARSEL } from "../engine/gece-cevre";
import { bagSiniri, CINS } from "../engine/bag";
import { quad, drawQuad, walkFrame, gait } from "./anim";
import { chainFx, drawBolt, drawImpact, impact, type BoltFx, type Impact, type Pt } from "./lightning";
import { BOYALI, boyaEkle, boyaCiz, ucusEkle, ucusCiz, type Boya, type Ucus } from "./spell-paint";
import { drawFlames, drawEmbers, type Ember } from "./fire-fx";
import { artUrl } from "./art";
import { esc } from "./sketch";
import { itemInfo } from "../engine/inventory";
import { kazikCiz } from "./kazik-ciz";
import { sfx, buzz, buyuSesi, kalp, howl, sceneAmbience } from "./feel";
import { GECE_GORSEL } from "../content/gece-gorsel";
import { yapilar, yatayYol, dikeyYol, YOL_ARA, YOL_EN, type Yapi, type Duvar } from "../engine/gece-yer";
import { ganimetVar, ocakKur, kazikCak, ficiKoy, OCAK_R, OCAK_ODUN, FICI_R, YIGIN, TOPLANIR_AD } from "../engine/gece-hazirlik";
import { karanlik, ayAcik, KAR_SN, type Isik, isikDuzeyi } from "../engine/gece-isik";

/** Ekranın enine sığan dünya genişliği (arena birimi). */
const GORUS = 100;
const imgCache = new Map<string, HTMLImageElement | null>();
const img = (key: string) => { if (!imgCache.has(key)) { const u = artUrl(key); imgCache.set(key, u ? Object.assign(new Image(), { src: u }) : null); } const i = imgCache.get(key)!; return i && i.complete && i.naturalWidth ? i : null; };
const sure = (sn: number) => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, "0")}`;

export function openGece(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div");
  el.className = "intro gece-screen"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Sonsuz gece"));
  document.body.appendChild(el);
  let son: { sonuc: GeceSonuc; kosu: GeceKosu } | null = null;
  const rekor = () => { const g = s.gece; return g?.kosu ? _t`<p class="hand blue" style="text-align:center;margin:0">En iyi: ${g.enIyi} puan · en uzun ${sure(g.enSure ?? 0)} · ${g.kosu} gece</p>` : ""; };
  const esyaYaz = (e: Record<string, number>) => Object.entries(e).map(([id, n]) => `${esc(itemInfo(cfg, id).name)}${n > 1 ? ` ×${n}` : ""}`).join(", ");
  /** Ödül tablosu: her gecenin ana oyundaki karşılığı; bugün ödüllenmiş geceler işaretli. */
  const odulTablo = () => {
    const bugun = s.gece?.odulGun === s.day ? s.gece.odulGece ?? 0 : 0;
    return `<div class="card tiny gece-odul"><div><b>${_t("Şafağına vardığın her gece:")}</b>${GECE_ODUL.map((o, i) => `<br><span class="${i < bugun ? "muted" : ""}">${i < bugun ? "✓ " : ""}${_t`${i + 1}. gece`}${i === GECE_ODUL.length - 1 ? "+" : ""}: ${_t`${o.bakir} bakır`}, ${esyaYaz(o.esya)}</span>`).join("")}
      <br><span class="muted">${bugun ? _t`Bugün ${bugun} gecenin ödülünü aldın; daha çok gece atlatırsan fazlası gelir. Ertesi gün yeniden.` : _t("Ödül her oyun gününde bir kez verilir.")}</span></div></div>`;
  };
  const odulYaz = (o: GeceOdul) => {
    if (!o.geceler) return `<p class="intro-text muted" style="text-align:center">${_t("İlk şafağı göremedin; ödül yok.")}</p>`;
    if (!o.bakir) return `<p class="intro-text muted" style="text-align:center">${_t`${o.geceler} gece atlattın; bugünün ödülünü zaten aldın.`}</p>`;
    const bir = Object.keys(o.birakilan).length ? _t`<br><span class="red">Çantana sığmadı: ${esyaYaz(o.birakilan)}</span>` : "";
    return `<div class="card gece-odul"><div>${_t`<b>${o.geceler} gece atlattın.</b> Ana oyuna götürdüğün: ${o.bakir} bakır`}${Object.keys(o.esya).length ? ", " + esyaYaz(o.esya) : ""}${bir}</div></div>`;
  };
  const render = () => {
    if (!son) el.innerHTML = _t`<div class="intro-page">
      <h1 class="title-name">Sonsuz gece</h1>
      <p class="intro-text">Gece hiç bitmez. Kurtlar, sonra haydutlar karanlıktan sürü sürü gelir. Parmağınla yürü; yayın en yakındakine kendiliğinden atar, okun bitmez.</p>
      <p class="intro-text">Yolda kule, kazıklı barikat, sıkışmış yolcular, rün taşları bulursun. Rün taşı bir yuva açar: rün çiz, büyü yuvaya oturur; yuvaya dokun, haritada hedefe dokun. Düşenlerin korunu topla; kor dolunca üç güçlenmeden birini seç.</p>
      <p class="intro-text muted tiny">Gecede ne olursa olsun ana kaydın değişmez; yalnız şafağına vardığın her gece için ana oyuna ödül getirirsin.</p>
      ${odulTablo()}
      ${rekor()}
      <div class="intro-foot"><button class="btn" data-g="geri">Geri</button>${s.gece?.kosu ? _t`<button class="btn small" data-g="sil">Rekoru sil</button>` : ""}<button class="btn primary" data-g="basla">Ateşi yak</button></div></div>`;
    else { const r = son.sonuc; el.innerHTML = _t`<div class="intro-page">
      <h1 class="title-name">Sabah olmadı</h1>
      <p class="intro-text" style="text-align:center"><b>${sure(r.sure)}</b> dayandın, <b>${r.oldurme}</b> düşman indirdin, <b>${r.seviye}</b>. seviyeye vardın.</p>
      <p class="hand ${r.rekor ? "green" : ""}" style="text-align:center;font-size:1.6em;margin:0">${r.puan} puan${r.rekor ? _t(" · yeni rekor!") : ""}</p>
      ${Object.keys(son.kosu.perk).length ? `<p class="tiny muted" style="text-align:center">${Object.entries(son.kosu.perk).map(([id, n]) => esc(gecePerk(id)?.ad ?? id) + (n > 1 ? ` ${n}` : "")).join(" · ")}</p>` : ""}
      ${odulYaz(r.odul)}
      ${rekor()}
      <div class="intro-foot"><button class="btn" data-g="geri">Menüye dön</button><button class="btn primary" data-g="basla">Bir gece daha</button></div></div>`; }
  };
  el.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.g === "geri") { el.remove(); sfx("page"); kapat(); return; }
    if (b.dataset.g === "sil") { if (confirm(_t("Sonsuz gece rekoru silinsin mi? (Ödüller kalır.)"))) { geceRekorSil(s); persist(); son = null; sfx("page"); render(); } return; }
    if (b.dataset.g === "basla") {
      sfx("beat"); el.style.display = "none";
      const kosu = geceBaslat(cfg, s, (Date.now() & 0x7fffffff) | 0);
      (window as unknown as { __gece?: GeceKosu }).__gece = kosu;   // deneme kancası (ekran betikleri)
      geceEkrani(cfg, kosu, () => { son = { sonuc: geceBitir(s, kosu, cfg), kosu }; persist(); el.style.display = ""; render(); });
    }
  });
  render();
}

function geceEkrani(cfg: Config, r: GeceKosu, bitti: () => void) {
  const el = document.createElement("div"); el.className = "siege gece-oyun"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Sonsuz gece"));
  el.innerHTML = `<div class="siege-top"><div class="siege-title hand"></div><div class="siege-bars"><div class="gb"><div class="gf" id="gcHp" style="background:var(--red)"></div></div><div class="gb"><div class="gf" id="gcMana" style="background:var(--blue)"></div></div></div><div class="gb gece-kor"><div class="gf" id="gcKor"></div></div></div>
    <div class="siege-stage"><canvas></canvas></div><div class="siege-panel"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas")!, stage = el.querySelector<HTMLElement>(".siege-stage")!, panel = el.querySelector<HTMLElement>(".siege-panel")!;
  const g = cv.getContext("2d")!; const cs = getComputedStyle(document.documentElement); const C = (n: string) => cs.getPropertyValue(n).trim();
  let W = 0, H = 0, k = 4;
  const layout = () => { const b = stage.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; k = W / GORUS; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  // kamera kahramanı izler
  let kx = r.x, ky = r.y;
  const X = (x: number) => W / 2 + (x - kx) * k, Y = (y: number) => H / 2 + (y - ky) * k;
  // çevre süsü: harita sonsuz, 40 birimlik karelere tohumla serpilir (aynı kare hep aynı görünür)
  const parsel = (i: number, j: number) => cevreParsel(r.seed, i, j);   // motorla aynı serpiştirme (bağ bu nesnelere kurulur)
  // çevre bağı: güç çekişi (dünya biriminde tutulur, her karede ekrana çevrilir)
  const cekisler: { yol: [number, number][]; t0: number; ates: boolean }[] = [];
  /** Bağdan çıkmış nesnenin görünüşü: donan ağaç solar ve kırağı tutar, kuruyan sararır, yanan kararır, tükenen kaynak solar. */
  const IZ_FILTRE: Record<string, string> = { don: "saturate(.25) brightness(1.25) hue-rotate(150deg)", kurur: "sepia(1) saturate(.7) brightness(.72)", tutus: "brightness(.32) sepia(.4)", tukendi: "grayscale(.85) brightness(.85)" };

  /* ---------- dokunma: sanal çubuk ---------- */
  let cubuk: { id: number; x: number; y: number; cx: number; cy: number } | null = null;
  let duvarYol: { id: number; pts: [number, number][] } | null = null;   // duvar büyüsü: parmağın çizdiği yol (dünya birimi)
  const CUBUK = 46;
  stage.addEventListener("pointerdown", e => { if (cizim) return; const b = cv.getBoundingClientRect();
    if (kazikMod) { duvarYol = { id: e.pointerId, pts: [[kx + (e.clientX - b.left - W / 2) / k, ky + (e.clientY - b.top - H / 2) / k]] }; stage.setPointerCapture(e.pointerId); return; }
    if (secili !== null) {   // büyü seçili: dokunduğun yere at; duvar büyüsünde haritaya parmakla çiz
      const wx = kx + (e.clientX - b.left - W / 2) / k, wy = ky + (e.clientY - b.top - H / 2) / k;
      if (r.yuvalar[secili]?.duvar) { duvarYol = { id: e.pointerId, pts: [[wx, wy]] }; stage.setPointerCapture(e.pointerId); return; }
      if (geceBuyuAt(r, secili, wx, wy)) { sfx("spark"); buzz("light"); secili = null; son = performance.now(); renderPanel(); } else { sfx("bad"); }
      return; } cubuk = { id: e.pointerId, x: e.clientX - b.left, y: e.clientY - b.top, cx: e.clientX - b.left, cy: e.clientY - b.top }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", e => { if (duvarYol && e.pointerId === duvarYol.id) { const b = cv.getBoundingClientRect(); const p: [number, number] = [kx + (e.clientX - b.left - W / 2) / k, ky + (e.clientY - b.top - H / 2) / k];
      const q = duvarYol.pts[duvarYol.pts.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.8) duvarYol.pts.push(p); return; }
    if (!cubuk || e.pointerId !== cubuk.id) return; const b = cv.getBoundingClientRect(); cubuk.cx = e.clientX - b.left; cubuk.cy = e.clientY - b.top;
    const dx = cubuk.cx - cubuk.x, dy = cubuk.cy - cubuk.y, L = Math.hypot(dx, dy); const m = Math.min(1, L / CUBUK); r.yon = L > 4 ? [dx / L * m, dy / L * m] : [0, 0]; });
  const birak = (e: PointerEvent) => {
    if (duvarYol && e.pointerId === duvarYol.id && kazikMod) { const yol = duvarYol.pts; duvarYol = null;   // kazık hattı: barikatla aynı çizim
      if (kazikCak(r, yol)) { kazikMod = false; son = performance.now(); renderPanel(); } else { sfx("bad"); say(_t("Kazık hattını yakınından başlat ve biraz uzat."), "#7A2E1A", false); }
      return; }
    if (duvarYol && e.pointerId === duvarYol.id) { const yol = duvarYol.pts; duvarYol = null; if (secili === null) return;
      let L = 0; for (let i = 1; i < yol.length; i++) L += Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]);
      const ok = L < 3 ? geceBuyuAt(r, secili, yol[0][0], yol[0][1]) : geceDuvarAt(r, secili, yol);   // dokunuş: hedefte düz şerit
      if (ok) { sfx("spark"); buzz("light"); secili = null; son = performance.now(); renderPanel(); } else { sfx("bad"); say(_t("Duvarı menzilin içinden başlat."), "#7A2E1A", false); }
      return; }
    if (cubuk && e.pointerId === cubuk.id) { cubuk = null; r.yon = [0, 0]; } };
  stage.addEventListener("pointerup", birak); stage.addEventListener("pointercancel", birak);

  /* ---------- panel ---------- */
  let cizim = false; let kazikMod = false; let panelSecim = false; let yuvaGor = 0; let secili: number | null = null;   // nişan alınan yuva
  function renderPanel() {
    panelSecim = r.faz === "secim";
    if (r.faz === "secim") {
      panel.innerHTML = _t`<p class="hand green" style="margin:0">${r.seviye}. seviye! Birini seç:</p>` + `<div class="gece-perkler">${r.secenek.map(id => { const p = gecePerk(id)!; const n = (r.perk[id] ?? 0) + 1; return `<button class="btn gece-perk" data-perk="${id}"><b class="hand">${esc(p.ad)}${p.en > 1 && p.en < 99 ? ` <span class="muted">${n >= p.en ? _t("son kademe") : _t`kademe ${n}/${p.en}`}</span>` : ""}</b><small>${esc(p.metin)}</small></button>`; }).join("")}</div>`;
      return;
    }
    yuvaGor = r.yuvaSayi;
    const yuvalar = Array.from({ length: r.yuvaSayi }, (_, i) => r.yuvalar[i]);
    if (secili !== null && !r.yuvalar[secili]) secili = null;
    panel.innerHTML = `<div class="gece-yuvalar">${yuvalar.map((y, i) => y ? `<button class="spell-btn gece-yuva ${secili === i ? "on" : ""}" data-yuva-sec="${i}"><span class="cdf" data-yuva="${i}"></span><b>${esc(y.ad)}</b><small>${_t`${y.mana} mana`}</small></button>` : _t`<span class="spell-btn off gece-yuva bos"><b>Boş yuva</b><small>rün çiz</small></span>`).join("")}</div>
      ${hazirSatir()}
      <div class="row gece-alt">${kazikMod ? _t`<span class="hand" style="flex:1"><b>Haritaya kazık hattını çiz.</b></span><button class="btn small" data-g="vazgec">Vazgeç</button>` : secili !== null ? _t`<span class="hand" style="flex:1"><b>${r.yuvalar[secili]?.duvar ? _t("Haritaya duvarı çiz.") : _t("Hedefe dokun ya da büyüye yine bas.")}</b></span><button class="btn small" data-g="vazgec">Vazgeç</button>` : r.yuvaSayi ? `<button class="btn primary gece-ciz" data-g="ciz">${_t("Rün çiz")}</button>` : _t`<span class="hand muted" style="flex:1">Büyü için bir rün taşı bul.</span>`}<span style="flex:1"></span><button class="btn small" data-g="birak">${_t("Bırak")}</button></div>`;
  }
  /** Gündüz hazırlığı: taşıdıkların ve ne kurabileceğin (ocak, kazık, fıçı). */
  function hazirSatir(): string {
    const t = r.hz.tasima; if (!t.odun && !t.kazik && !t.fici) return "";
    const d = (g: string, ad: string, on: boolean) => `<button class="btn small" data-g="${g}" ${on ? "" : "disabled"}>${ad}</button>`;
    return `<div class="row gece-hazir"><span class="hand muted" style="flex:1">${_t`${t.odun} odun · ${t.kazik} kazık · ${t.fici} fıçı`}</span>${d("ocak", _t("Ocak kur"), t.odun >= OCAK_ODUN)}${d("kazik", _t("Kazık çak"), t.kazik > 0)}${d("fici", _t("Fıçı koy"), t.fici > 0)}</div>`;
  }
  function yuvaDolum() { r.yuvalar.forEach((y, i) => { const f = panel.querySelector<HTMLElement>(`[data-yuva="${i}"]`); if (f) f.style.height = `${y.kalan > 0 ? (y.kalan / y.cd) * 100 : 0}%`;
    const b = panel.querySelector<HTMLButtonElement>(`[data-yuva-sec="${i}"]`); if (b) b.disabled = !yuvaHazir(r, y) && secili !== i; }); }
  panel.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.perk) { if (geceSec(r, b.dataset.perk)) { sfx("perfect"); buzz("medium"); son = performance.now(); } renderPanel(); return; }
    if (b.dataset.yuvaSec !== undefined) return;   // yuva dokunma anında seçilir (aşağıda)
    if (b.dataset.g === "vazgec") { secili = null; kazikMod = false; sfx("tap"); renderPanel(); return; }
    if (b.dataset.g === "ocak") { if (!ocakKur(r)) { sfx("bad"); say(_t("Burada zaten bir ocak var."), "#7A2E1A", false); } renderPanel(); return; }
    if (b.dataset.g === "kazik") { kazikMod = !kazikMod; secili = null; sfx("tap"); renderPanel(); return; }
    if (b.dataset.g === "fici") { ficiKoy(r); renderPanel(); return; }
    if (b.dataset.g === "birak") { r.hp = 0; r.faz = "bitti"; return; }
    if (b.dataset.g === "ciz") void runCiz();
  });
  // Yuva seçimi pointerdown'da: bir parmak çubuktayken ikinci parmağın dokunuşu tarayıcıda "click" üretmez.
  panel.addEventListener("pointerdown", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-yuva-sec]"); if (!b || b.disabled) return; e.preventDefault();
    { const i = +b.dataset.yuvaSec!; kazikMod = false; son = performance.now();   // yürüyüş sürer (çubuk bırakılmaz)
      if (secili === i) {   // seçili yuvaya ikinci dokunuş: en kalabalık sürüye kendiliğinden at
        if (geceOtoAt(r, i)) { sfx("spark"); buzz("light"); secili = null; } else { sfx("bad"); say(_t("Menzilde kurt yok."), "#7A2E1A", false); }
        renderPanel(); return; }
      secili = i; sfx("tap"); renderPanel(); return; }
  });
  const say = (t: string, renk = C("--ink"), buyuk = true) => pops.push({ x: r.x, y: r.y - 14, t: performance.now(), text: t, color: renk, big: buyuk });
  async function runCiz() {
    if (cizim || r.faz !== "oyun") return;
    cizim = true; cubuk = null; r.yon = [0, 0];
    const res = await castDrawPrompt(stage, { allowed: cizimIsaretleri(cfg, r.s), ease: skillEase(r.s, "odak"), limitMs: 8000, kadim: { hemen: x => kadimHemen(cfg, r.s, x), dugme: kadimDiziler(cfg, r.s).length > 0 } });
    cizim = false; son = performance.now();
    if (!res) { renderPanel(); return; }
    const c = cizimdenBuyu(cfg, r.s, res.runes);
    if (!c.ok) { say(_t("Söndü"), C("--ink-soft")); sfx("bad"); renderPanel(); return; }
    const y = geceRun(cfg, r, c.spellId); if (!y) { say(_t("Söndü"), C("--ink-soft")); sfx("bad"); renderPanel(); return; }
    say(_t`${y.ad} yuvada!`, C("--blue")); sfx("spark"); buzz("medium");
    const i = r.yuvalar.indexOf(y); secili = yuvaHazir(r, y) ? i : null; renderPanel();
  }

  /* ---------- efektler ---------- */
  const pops: { x: number; y: number; t: number; text: string; color: string; big?: boolean }[] = [];
  const bolts: BoltFx[] = []; const impacts: Impact[] = []; const boyalar: Boya[] = []; const embers: Ember[] = [];
  const savurus: { t: number; r: number }[] = []; let flash = 0, shake = 0, sesT = 0;
  const pences: { x: number; y: number; t: number; a: number }[] = [];
  // kurtarılan yolcular kuleye yürür; içeri girince tepede okçu olarak görünürler
  const yuruyen: { resim: string; x0: number; y0: number; x1: number; y1: number; t: number }[] = []; const girisT = new Map<number, number>();
  const YURU_MS = 1600;
  const GOZ = { x: 0.62, y: 0.58 };   // kurdun gözü: boyunun bu katı kadar önde ve yukarıda (yan görünüş)
  const basla = performance.now() / 1000;
  // gece: rüzgâr, kar taneleri, sis, ay; karanlık ayrı katmanda çizilir, ışıklar onu deler
  const isikCv = document.createElement("canvas"); const ig = isikCv.getContext("2d")!;
  const kar: { x: number; y: number; v: number; s: number }[] = []; let ruzgar = 1, ayVar = false, karVar = false, ulumaT = performance.now() + 15000;
  sceneAmbience([{ id: "ortam_gece", vol: 0.55 }, { id: "ortam_ruzgar", vol: 0.3 }]);   // köpeğin, şahinin bıraktığı kırmızı pençe izleri (dünya koordinatı)
  for (const key of ["anim_kopek_yuru", "anim_sahin_yuru", "dusman_kopek", "dusman_sahin"]) { img(key); quad(key, 0); }   // ara ara gelenler ilk gelişte görünsün
  const ucuslar: Ucus[] = []; let yayT = 0, yaySag = false;   // atılan büyüler; yay çekişi (anim_kahraman_yay kareleri)

  /** Kâğıt kesik: Sonsuz gece görseli (gece_<id>), masaya yapıştırılmış gibi hafif gölgeli. Görsel yoksa false (eski çizim). */
  function kagit(id: string, x: number, y: number, sag = false, filtre = "none", alpha = 1, olcek = 1, sal = 0): boolean {
    const d = GECE_GORSEL[id], im = img("gece_" + id); if (!d || !im) return false;
    const h = (d.boy ?? d.en! * im.naturalHeight / im.naturalWidth) * olcek, w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha = alpha; g.translate(X(x), Y(y)); if (sal) g.rotate(sal); if (sag) g.scale(-1, 1); g.filter = filtre;
    g.shadowColor = "rgba(40,30,20,.35)"; g.shadowOffsetX = k * 0.5; g.shadowOffsetY = k * 0.6; g.shadowBlur = k * 0.8;
    g.drawImage(im, -w * k / 2, -h * k * 0.85, w * k, h * k); g.restore(); return true;
  }
  /** Toprak yol: kenarı yumuşak, ortası açık, iki tekerlek izi. Görünen parçası örneklenir. */
  function yolCiz() {
    const ciz = (pts: [number, number][]) => { if (pts.length < 2) return;
      const yol = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); };
      g.lineCap = "round"; g.lineJoin = "round";
      yol(); g.strokeStyle = "rgba(140,112,74,.38)"; g.lineWidth = YOL_EN * k * 1.15; g.stroke();
      yol(); g.strokeStyle = "rgba(196,170,124,.55)"; g.lineWidth = YOL_EN * k * 0.8; g.stroke();
      for (const s2 of [-1, 1]) { g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = pts[Math.max(0, i - 1)], [qx, qy] = pts[Math.min(pts.length - 1, i + 1)]; const L = Math.hypot(qx - px, qy - py) || 1; const ox = -(qy - py) / L * 1.6 * s2, oy = (qx - px) / L * 1.6 * s2;
          i ? g.lineTo(X(x + ox), Y(y + oy)) : g.moveTo(X(x + ox), Y(y + oy)); }); g.strokeStyle = "rgba(110,84,52,.35)"; g.lineWidth = Math.max(1, k * 0.45); g.stroke(); } };
    for (let j = Math.floor((ky - 100) / YOL_ARA); j <= Math.ceil((ky + 100) / YOL_ARA); j++) { const pts: [number, number][] = []; for (let x = kx - 70; x <= kx + 70; x += 3) pts.push([x, yatayYol(j, x)]); ciz(pts); }
    for (let i = Math.floor((kx - 90 - 70) / (YOL_ARA * 1.4)); i <= Math.ceil((kx - 90 + 70) / (YOL_ARA * 1.4)); i++) { const pts: [number, number][] = []; for (let y = ky - 100; y <= ky + 100; y += 3) pts.push([dikeyYol(i, y), y]); ciz(pts); }
  }
  /** Duvarın kendisi (3/4 bakış): taş duvar yüzü taş taş, tahta duvar dikine tahta, çit barikat kazığıyla aynı. */
  function duvarCiz(d: Duvar, a: Yapi, seed: number) {
    if (d.cins === "cit") { const L = Math.hypot(d.x2 - d.x1, d.y2 - d.y1) || 1; let ox = -(d.y2 - d.y1) / L, oy = (d.x2 - d.x1) / L; if (ox * ((d.x1 + d.x2) / 2 - a.x) + oy * ((d.y1 + d.y2) / 2 - a.y) < 0) { ox = -ox; oy = -oy; }
      kazikCiz(g, X(d.x1), Y(d.y1), X(d.x2), Y(d.y2), ox, oy, k * 0.75, 1, seed, false); return; }
    // taban dörtgeni yukarı kaldırılır: bakana dönen yan yüzler ve üst yüz çizilir (3/4 bakışta kalın duvar)
    const tas = d.cins === "tas", h = (tas ? 2.6 : 3.6) * (0.7 + ((seed * 7) % 6) / 10) * k, t = d.kalin / 2;
    const L = Math.hypot(d.x2 - d.x1, d.y2 - d.y1) || 1, nx = -(d.y2 - d.y1) / L * t, ny = (d.x2 - d.x1) / L * t;
    const taban: [number, number][] = [[d.x1 + nx, d.y1 + ny], [d.x2 + nx, d.y2 + ny], [d.x2 - nx, d.y2 - ny], [d.x1 - nx, d.y1 - ny]].map(([x, y]) => [X(x), Y(y)]);
    const ust = taban.map(([x, y]) => [x, y - h] as [number, number]);
    const merkez = taban.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
    g.lineJoin = "round"; g.lineWidth = 1;
    for (let e = 0; e < 4; e++) { const a = taban[e], b = taban[(e + 1) % 4]; const my = (a[1] + b[1]) / 2 - merkez[1]; if (my <= 0.01) continue;   // yalnız bakana dönen yüz
      g.fillStyle = tas ? "#857C6C" : "#654529"; g.strokeStyle = tas ? "rgba(50,42,34,.7)" : "rgba(35,22,12,.75)";
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0], b[1] - h); g.lineTo(a[0], a[1] - h); g.closePath(); g.fill(); g.stroke();
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (tas ? k * 1.5 : k * 1.05)));
      g.strokeStyle = tas ? "rgba(55,46,38,.45)" : "rgba(30,18,8,.5)";
      if (tas) for (let r2 = 0; r2 < 2; r2++) { g.beginPath(); g.moveTo(a[0], a[1] - h * (0.35 + r2 * 0.33)); g.lineTo(b[0], b[1] - h * (0.35 + r2 * 0.33)); g.stroke();   // taş sıraları ve derzler
        for (let i2 = 1; i2 < n; i2++) { const u = (i2 + (r2 % 2) * 0.5) / n; if (u >= 1) continue; const px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; g.beginPath(); g.moveTo(px, py - h * (0.35 + r2 * 0.33)); g.lineTo(px + (r2 ? 1 : -1), py - h * Math.min(1, 0.68 + r2 * 0.33)); g.stroke(); } }
      else for (let i2 = 1; i2 < n; i2++) { const u = i2 / n, px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - h); g.stroke(); } }   // tahtalar
    g.fillStyle = tas ? "#ADA492" : "#8A6440"; g.strokeStyle = tas ? "rgba(50,42,34,.7)" : "rgba(35,22,12,.75)";
    g.beginPath(); ust.forEach(([x, y], i2) => i2 ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
  }
  /** Kutu (3/4 bakış): (cx,cy) merkezli, aci yönünde en×boy taban; z0 yüksekliğinden yuk kadar. Bakana dönen yüzler ve üst. */
  function kutu(cx: number, cy: number, aci: number, en: number, boy: number, z0: number, yuk: number, yan: string, ust: string, cizgi = "rgba(35,22,12,.8)") {
    const ca = Math.cos(aci), sa = Math.sin(aci);
    const t: [number, number][] = [[-en / 2, -boy / 2], [en / 2, -boy / 2], [en / 2, boy / 2], [-en / 2, boy / 2]].map(([u, v]) => [X(cx + ca * u - sa * v), Y(cy + sa * u + ca * v) - z0 * k]);
    const m = t.reduce((q, p) => q + p[1] / 4, 0); g.lineJoin = "round"; g.lineWidth = 1.2; g.strokeStyle = cizgi;
    for (let e = 0; e < 4; e++) { const p = t[e], q = t[(e + 1) % 4]; if ((p[1] + q[1]) / 2 - m <= 0.01) continue;
      g.fillStyle = yan; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(q[0], q[1] - yuk * k); g.lineTo(p[0], p[1] - yuk * k); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = ust; g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y - yuk * k) : g.moveTo(x, y - yuk * k)); g.closePath(); g.fill(); g.stroke();
    return t;
  }
  /** Kırık at arabası: tekerleği çıkmış, kasası bir yana yatık; kollar yerde, düşen teker yanında. */
  function arabaCiz(a: Yapi) {
    const ca = Math.cos(a.aci), sa = Math.sin(a.aci), P = (u: number, v: number) => [a.x + ca * u - sa * v, a.y + sa * u + ca * v];
    g.strokeStyle = "#3A2614"; g.lineCap = "round"; g.lineWidth = k * 0.55;   // kollar (yerde)
    for (const v of [-1.4, 1.4]) { const [x1, y1] = P(5, v), [x2, y2] = P(11, v * 0.6); g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke(); }
    const [wx, wy] = P(-1, 4.6); g.lineWidth = k * 0.5; g.strokeStyle = "#4A3018"; g.beginPath(); g.ellipse(X(wx), Y(wy), k * 2.3, k * 1.0, a.aci, 0, 7); g.stroke();   // düşen teker
    for (let i = 0; i < 4; i++) { const q = i * 0.8 + a.aci; g.beginPath(); g.moveTo(X(wx), Y(wy)); g.lineTo(X(wx) + Math.cos(q) * k * 2.3, Y(wy) + Math.sin(q) * k * 1.0); g.stroke(); }
    const [cx, cy] = P(0, 0); kutu(cx, cy, a.aci, 10, 5, 1.1, 0.5, "#5A3C22", "#7A5634");                // kasa tabanı
    kutu(cx, cy - 0.01, a.aci, 10, 0.6, 1.6, 2.0, "#6B4A2E", "#8A6440");                                 // arka yan tahta
    const [fx, fy] = P(0, 2.3); kutu(fx, fy, a.aci, 10, 0.6, 1.6, 1.5, "#6B4A2E", "#8A6440");            // ön yan tahta (kırık, alçak)
    const [tx, ty] = P(-2.5, -2.8); g.lineWidth = k * 0.45; g.strokeStyle = "#3A2614"; g.beginPath(); g.ellipse(X(tx), Y(ty) - k * 1.6, k * 1.0, k * 1.8, 0, 0, 7); g.stroke();   // yerindeki teker
    for (let i = 0; i < 4; i++) { const q = i * 0.8; g.beginPath(); g.moveTo(X(tx), Y(ty) - k * 1.6); g.lineTo(X(tx) + Math.cos(q) * k * 1.0, Y(ty) - k * 1.6 + Math.sin(q) * k * 1.8); g.stroke(); }
  }
  /** Yapı: zemini, duvarları (uzaktan yakına), yıkıntısı ve yerindeki malzeme. */
  function yapiCiz(a: Yapi, now: number) {
    const ca = Math.cos(a.aci), sa = Math.sin(a.aci);
    if (a.tur === "tas") { kagit("yol_tasi", a.x, a.y); return; }
    const kim = a.kalip ? img("gece_" + a.kalip.resim) : null;
    if (a.kalip && kim) { const kp = a.kalip, [sx, sy] = [X(a.x - ((kp.x0 + kp.x1) / 2) / kp.s), Y(a.y + (kp.yOn - kp.yArka) / kp.s / 2 - kp.yOn / kp.s)];   // resim: tabanı duvar engeline oturur
      g.save(); g.shadowColor = "rgba(40,30,20,.3)"; g.shadowOffsetX = k * 0.5; g.shadowOffsetY = k * 0.6; g.shadowBlur = k * 0.8;
      g.drawImage(kim, sx, sy, kim.naturalWidth / kp.s * k, kim.naturalHeight / kp.s * k); g.restore();
      ganimetCiz(a, now); return; }
    if (a.tur !== "araba") { g.save(); g.translate(X(a.x), Y(a.y)); g.rotate(a.aci); g.fillStyle = a.tur === "agil" ? "rgba(150,128,86,.35)" : "rgba(120,98,70,.42)";
      g.beginPath(); g.rect(-a.en / 2 * k, -a.boy / 2 * k, a.en * k, a.boy * k); g.fill(); g.restore(); }
    if (a.tur === "harabe") for (let i = 0; i < 7; i++) { const u = ((a.seed * (i + 3)) % 97) / 97 - 0.5, v = ((a.seed * (i + 7)) % 89) / 89 - 0.5;   // yıkıntı taşları
      g.fillStyle = "#9A9182"; g.strokeStyle = "rgba(40,30,22,.6)"; g.lineWidth = 1; g.beginPath(); g.ellipse(X(a.x + ca * u * a.en * 1.1 - sa * v * a.boy * 1.1), Y(a.y + sa * u * a.en * 1.1 + ca * v * a.boy * 1.1), k * 0.9, k * 0.6, i, 0, 7); g.fill(); g.stroke(); }
    if (a.tur === "baraka") { g.strokeStyle = "#5A3E24"; g.lineWidth = k * 0.9; g.lineCap = "round"; for (let i = 0; i < 3; i++) { const u = (i - 1) * 0.28;   // çökmüş çatının kirişleri
      g.beginPath(); g.moveTo(X(a.x + ca * u * a.en - sa * a.boy * 0.4), Y(a.y + sa * u * a.en + ca * a.boy * 0.4) - k * 2); g.lineTo(X(a.x + ca * (u + 0.15) * a.en + sa * a.boy * 0.3), Y(a.y + sa * (u + 0.15) * a.en - ca * a.boy * 0.3) - k * (i % 2 ? 4 : 1)); g.stroke(); } }
    if (a.tur === "araba" && !kagit(a.seed % 2 ? "araba_2" : "araba", a.x, a.y + 1, a.seed % 3 === 0)) arabaCiz(a);   // kırık at arabası
    if (a.tur === "harabe" && a.seed % 2 === 0) { const u = -a.en / 2 + 3.5, v = a.boy / 2 - 3; kagit("sandik", a.x + ca * u - sa * v, a.y + sa * u + ca * v); }   // arka köşede sandık, çuval
    // duvarlar: uzaktakiler önce (yakındaki önünü örter)
    a.duvarlar.map((d, i) => ({ d, i })).sort((p, q) => (p.d.y1 + p.d.y2) - (q.d.y1 + q.d.y2)).forEach(({ d, i }) => duvarCiz(d, a, a.seed + i));
    ganimetCiz(a, now);
  }
  /** Yapının yerindeki malzeme (alınmadıysa); gündüz hafif parıltıyla. */
  function ganimetCiz(a: Yapi, now: number) {
    for (const t of a.ganimet) { if (!ganimetVar(r.hz, t)) continue; const x = X(t.x), y = Y(t.y);
      if (gunEvresi(r.t).gunduz) { const p = 0.5 + Math.sin(now / 400 + t.x) * 0.2; g.fillStyle = `rgba(255,236,170,${p * 0.45})`; g.beginPath(); g.ellipse(x, y, k * 4, k * 1.8, 0, 0, 7); g.fill(); }   // gündüz göze çarpsın
      if (t.tur === "odun" && !kagit((a.seed + t.x) % 2 > 1 ? "odun_2" : "odun", t.x, t.y)) { g.lineCap = "round"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { const lx = x + (j - (2 - i) / 2) * k * 1.4, ly = y - i * k * 1.1;   // istif: uçları görünen kütükler
        g.fillStyle = "#8A5A32"; g.strokeStyle = "#3A2614"; g.lineWidth = 1; g.beginPath(); g.ellipse(lx, ly, k * 0.72, k * 0.62, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#D2A86E"; g.beginPath(); g.ellipse(lx, ly, k * 0.4, k * 0.34, 0, 0, 7); g.fill(); } }
      else if (t.tur === "kazik" && !kagit("kazik_demet", t.x, t.y)) kazikCiz(g, x - k * 3, y, x + k * 3, y, 0, -1, k * 0.6, 1, a.seed, false);
      else if (t.tur === "fici" && !kagit("fici", t.x, t.y)) ficiCiz(t.x, t.y);
      else if (t.tur === "azik" && !kagit("azik", t.x, t.y)) azikCiz(x, y); }
  }
  /** Azık: düğümlü bez bohça, yanında somun. */
  function azikCiz(x: number, y: number) { g.lineWidth = 1.2; g.strokeStyle = "#3A2614";
    g.fillStyle = "#C9B48A"; g.beginPath(); g.ellipse(x - k * 0.6, y - k * 1.1, k * 1.7, k * 1.3, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - k * 1.2, y - k * 2.3); g.lineTo(x - k * 0.6, y - k * 1.9); g.lineTo(x, y - k * 2.4); g.stroke();   // düğüm
    g.fillStyle = "#B0773A"; g.beginPath(); g.ellipse(x + k * 1.4, y - k * 0.6, k * 1.2, k * 0.7, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#E3C08A"; g.beginPath(); g.moveTo(x + k * 1.0, y - k * 0.9); g.lineTo(x + k * 1.3, y - k * 0.5); g.moveTo(x + k * 1.5, y - k * 1.0); g.lineTo(x + k * 1.8, y - k * 0.6); g.stroke();
  }
  const ficiCiz = (x: number, y: number, s2 = 1) => { const ww = k * 3.4 * s2, hh = k * 4.2 * s2; g.save(); g.translate(X(x), Y(y)); g.lineWidth = 1.6; g.strokeStyle = "#1E160E";
    g.fillStyle = "#4B3A2A"; g.beginPath(); g.moveTo(-ww / 2, 0); g.lineTo(-ww * 0.58, -hh / 2); g.lineTo(-ww / 2, -hh); g.lineTo(ww / 2, -hh); g.lineTo(ww * 0.58, -hh / 2); g.lineTo(ww / 2, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#B8341E"; g.lineWidth = 2; for (const t of [0.25, 0.75]) { g.beginPath(); g.moveTo(-ww * 0.56, -hh * t); g.lineTo(ww * 0.56, -hh * t); g.stroke(); }
    g.strokeStyle = "#E8D9A8"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-ww * 0.16, -hh * 0.62); g.lineTo(ww * 0.16, -hh * 0.38); g.moveTo(ww * 0.16, -hh * 0.62); g.lineTo(-ww * 0.16, -hh * 0.38); g.stroke(); g.restore(); };
  /** Gündüz hazırlığı: yerdeki odun, kazık, fıçı; kurulan ocak, çakılan kazık, konan fıçı; kurt yatağı. */
  function hazirCiz(now: number) {
    const h = r.hz, gun = gunEvresi(r.t).gunduz;
    const fici = ficiCiz;
    if (h.sifa > 0) { g.fillStyle = "rgba(70,150,80,.75)"; g.font = `700 ${Math.round(k * 2.6)}px Caveat, cursive`; g.textAlign = "center";   // can doluyor: yükselen artılar
      for (let i = 0; i < 3; i++) { const u = ((now / 1100) + i / 3) % 1; g.globalAlpha = 1 - u; g.fillText("+", X(r.x) + (i - 1) * k * 2.2, Y(r.y) - k * (7 + u * 6)); } g.globalAlpha = 1; }
    if (h.yatak) { const x = X(h.yatak.x), y = Y(h.yatak.y);   // kurt yatağı: kemikli kuytu; yakılınca kül
      g.fillStyle = h.yatak.yandi ? "rgba(60,50,45,.55)" : "rgba(52,40,30,.7)"; g.beginPath(); g.ellipse(x, y, k * 7, k * 3.6, 0, 0, 7); g.fill();
      g.strokeStyle = h.yatak.yandi ? "rgba(30,25,20,.6)" : "#E8DCC0"; g.lineWidth = Math.max(1.5, k * 0.5); for (let i = 0; i < 4; i++) { const a = i * 1.7; g.beginPath(); g.moveTo(x + Math.cos(a) * k * 4, y + Math.sin(a) * k * 1.6); g.lineTo(x + Math.cos(a + 0.6) * k * 5.5, y + Math.sin(a + 0.6) * k * 2.2); g.stroke(); }
      if (h.yatak.yandi) drawFlames(g, embers, x, y, k * 1.6, 3, now, 0.6); }
    for (const o of h.ocaklar) { if (!kagit("ocak", o.x, o.y)) { g.fillStyle = "#8E8A7C"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(X(o.x + Math.cos(i * 0.9) * 2.6), Y(o.y + Math.sin(i * 0.9) * 1.4), k * 0.8, 0, 7); g.fill(); } }
      if (o.yakit > 0) drawFlames(g, embers, X(o.x), Y(o.y) - k, k * (gun ? 1.6 : 2.4) * Math.min(1, 0.45 + o.yakit / 40), gun ? 3 : 5, now, 1);
      else { g.fillStyle = "rgba(120,110,100,.5)"; g.beginPath(); g.arc(X(o.x), Y(o.y) - k * 3 - (now / 30) % 20, k, 0, 7); g.fill(); } }   // sönmüş: duman
    for (const l of h.kaziklar) { const L = Math.hypot(l.x2 - l.x1, l.y2 - l.y1) || 1; let ox = -(l.y2 - l.y1) / L, oy = (l.x2 - l.x1) / L;
      if (ox * ((l.x1 + l.x2) / 2 - r.x) + oy * ((l.y1 + l.y2) / 2 - r.y) < 0) { ox = -ox; oy = -oy; }   // uçlar senden dışarı bakar
      kazikCiz(g, X(l.x1), Y(l.y1), X(l.x2), Y(l.y2), ox, oy, k, l.hp / l.max, l.id, false); }
    for (const f of h.ficilar) if (!kagit("fici", f.x, f.y)) fici(f.x, f.y);
  }
  /** Yerdeki leke (üstten bakış): gölgesiz, ortalı, hafif döndürülmüş. */
  function leke(id: string, x: number, y: number, alpha: number, aci = 0, olcek = 1): boolean {
    const d = GECE_GORSEL[id], im = img("gece_" + id); if (!d || !im) return false;
    const w = (d.en ?? 16) * olcek, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha = alpha; g.translate(X(x), Y(y)); g.rotate(aci); g.drawImage(im, -w * k / 2, -h * k / 2, w * k, h * k); g.restore(); return true;
  }
  // YOLCULAR sırasıyla (Oduncu, Çoban, Kervancı, Değirmenci, Demirci çırağı, Sürgün asker, Ebe kadın, Seyis) → 1 oduncu, 2 çoban, 3 ebe kadın, 4 asker
  const YOLCU_RESMI = [1, 2, 4, 1, 1, 4, 3, 2];
  const CEVRE: Record<string, string> = { agac: "cam", cali: "cali", ot: "cali", kaya: "kaya", su: "golet" };
  function figure(key: string | null, x: number, y: number, h: number, sag: boolean, filter = "none", alpha = 1) {
    const im = key ? img(key) : null; if (!im) return false; const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha = alpha; g.translate(X(x), Y(y)); if (sag) g.scale(-1, 1); g.filter = filter;
    g.drawImage(im, -w * k / 2, -h * k * 0.85, w * k, h * k); g.restore(); return true;
  }
  /** Taş kule: mürekkep çizgili gövde, mazgallar; sarsıldıkça çatlar. */
  function kuleCiz(x: number, y: number, can: number, aktif: boolean) {
    const w = 9 * k, h = 15 * k, bx = X(x), by = Y(y) + k * 2;
    g.fillStyle = "rgba(40,36,30,.25)"; g.beginPath(); g.ellipse(bx, by, w * 0.7, k * 2, 0, 0, 7); g.fill();
    g.fillStyle = "#B9B2A0"; g.strokeStyle = C("--ink"); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(bx - w / 2, by); g.lineTo(bx - w * 0.42, by - h); g.lineTo(bx + w * 0.42, by - h); g.lineTo(bx + w / 2, by); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { const mx = bx - w * 0.42 + i * w * 0.28; g.fillRect(mx, by - h - k * 1.6, w * 0.16, k * 1.6); g.strokeRect(mx, by - h - k * 1.6, w * 0.16, k * 1.6); }
    g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(bx - w * 0.45, by - h * i / 5); g.lineTo(bx + w * 0.45, by - h * i / 5); g.stroke(); }
    if (can < 0.66) { g.strokeStyle = "#4A3A2A"; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - w * 0.1, by - h * 0.9); g.lineTo(bx + w * 0.08, by - h * 0.6); g.lineTo(bx - w * 0.12, by - h * 0.3); if (can < 0.33) { g.moveTo(bx + w * 0.3, by - h * 0.7); g.lineTo(bx + w * 0.15, by - h * 0.2); } g.stroke(); }
    if (aktif) { g.fillStyle = "rgba(234,224,200,.9)"; g.fillRect(bx - 20, by + 4, 40, 4); g.fillStyle = "#7A5A2E"; g.fillRect(bx - 20, by + 4, 40 * Math.max(0, can), 4); }
  }
  /** Yanında beklenecek yer: halka (içindeyken sayaç akar; dışındaysan soluk ve durur), kişiler, sayaç. */
  function bekleyenCiz(b: GeceYer) {
    const icinde = Math.hypot(r.x - b.x, r.y - b.y) < KORUMA_R, aktif = b.durum === "aktif";
    if (aktif) { g.strokeStyle = icinde ? "rgba(60,110,140,.7)" : "rgba(60,110,140,.35)"; g.setLineDash([4, 5]); g.lineWidth = 2; g.beginPath(); g.arc(X(b.x), Y(b.y), KORUMA_R * k, 0, 7); g.stroke(); g.setLineDash([]); }
    let ust = 10;
    if (b.tur === "yolcu") { ust = 16; for (const q of b.kisi!) kagit("yolcu_" + (YOLCU_RESMI[YOLCULAR.indexOf(q.ad)] ?? 1), q.x, q.y, q.x > b.x) || figure("poz_kahraman_durus", q.x, q.y, 14, q.x > b.x, "sepia(.7) hue-rotate(60deg) brightness(.85)"); }
    else if (b.tur === "kopek") { if (!figure("dusman_kopek", b.x, b.y, 7.5, false)) figure("dusman_kurt", b.x, b.y, 7.5, false, ENEMIES.kopek?.tint ?? "none"); }
    else { ust = 9; figure("dusman_sahin", b.x, b.y, 6, false); }
    g.fillStyle = aktif && !icinde ? "rgba(60,90,120,.45)" : C("--blue"); g.font = "700 22px Caveat, cursive"; g.textAlign = "center";
    g.fillText(aktif ? String(Math.ceil(b.sure ?? 0)) : "!", X(b.x), Y(b.y) - ust * k);
    if (aktif && !icinde) { g.font = "700 15px Caveat, cursive"; g.fillText(_t("yanına gel"), X(b.x), Y(b.y) - ust * k + 16); }
  }
  /** Kırmızı pençe izi: üç kavisli çizik, yavaşça solar. */
  function penceCiz(now: number) {
    for (let i = pences.length - 1; i >= 0; i--) { const p = pences[i], a = 1 - (now - p.t) / 2500; if (a <= 0) { pences.splice(i, 1); continue; }
      const px = X(p.x), py = Y(p.y); g.save(); g.translate(px, py); g.rotate(p.a); g.strokeStyle = `rgba(150,25,20,${0.85 * a})`; g.lineCap = "round";
      for (let j = -1; j <= 1; j++) { g.lineWidth = k * (j ? 0.55 : 0.7); g.beginPath(); g.moveTo(-k * 2.6, j * k * 1.3 - k * 0.6); g.quadraticCurveTo(0, j * k * 1.3 + k * 0.5, k * 2.6, j * k * 1.3 - k * 0.4); g.stroke(); }
      g.restore(); }
  }
  /** Gece: karanlık katman (zamanla koyulaşır, ay çıkınca açılır), ışık kaynakları onu deler; karanlıktaki kurtların gözleri parlar; sis ve kar. */
  function geceCiz(now: number) {
    const isiklar: Isik[] = []; const tit = (s: number) => 1 + Math.sin(now / 90 + s) * 0.04 + Math.sin(now / 37 + s * 3) * 0.03;
    isiklar.push({ x: r.x, y: r.y - 3, r: 24 * tit(1), g: 0.9, sicak: false });                          // kahramanın çevresi
    if (Math.hypot(r.x, r.y) < 120) isiklar.push({ x: 0, y: 0, r: 58 * tit(2), g: 1, sicak: true });      // kamp ateşi
    for (const b of r.yerler) { if (b.tur === "kule" && b.durum !== "bitti" && (b.okcu || b.durum === "aktif")) isiklar.push({ x: b.x, y: b.y - 6, r: (b.okcu ? 40 : 30) * tit(b.id), g: 0.95, sicak: true });
      if (b.tur === "run" && b.durum === "bekliyor") isiklar.push({ x: b.x, y: b.y - 5, r: 14 * tit(b.id), g: 0.7, sicak: false }); }
    for (const o of r.hz.ocaklar) if (o.yakit > 0) isiklar.push({ x: o.x, y: o.y - 2, r: OCAK_R * 1.7 * tit(o.id), g: Math.min(1, o.yakit / 8), sicak: true });   // ocak
    r.alanlar.forEach((z, i) => { if (z.tur === "ates") isiklar.push({ x: z.x, y: z.y, r: z.r * 2.6 * tit(i), g: Math.min(1, z.t), sicak: true }); });
    for (const f of r.dusman) { if (f.yanT > 0) isiklar.push({ x: f.x, y: f.y - 3, r: 11 * tit(f.id), g: 0.9, sicak: true });
      else if (f.insan) isiklar.push({ x: f.x, y: f.y - 10, r: 15 * tit(f.id), g: 0.8, sicak: true }); }   // haydutlar meşaleyle gelir
    for (const l of r.seritler) if (l.kind === "ates") { const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1), n = Math.max(1, Math.round(len / 9));
      for (let i = 0; i <= n; i++) isiklar.push({ x: l.x1 + (l.x2 - l.x1) * i / n, y: l.y1 + (l.y2 - l.y1) * i / n, r: 16 * tit(l.id + i), g: Math.min(1, l.t / 1.2), sicak: true }); }
    if (r.perk.halka) isiklar.push({ x: r.x, y: r.y, r: 22, g: 0.6, sicak: true });
    let ekran = 0; for (const u of ucuslar) if (u.ates && ekran < 6) { const p = Math.min(1, (now - u.t0) / u.dur); isiklar.push({ x: (u.x1 + (u.x2 - u.x1) * p - W / 2) / k + kx, y: (u.y1 + (u.y2 - u.y1) * p - H / 2) / k + ky, r: 16, g: 0.9, sicak: true }); ekran++; }
    // karanlık katman
    const dpr = window.devicePixelRatio || 1, cw = Math.round(W / 2), ch = Math.round(H / 2);   // yarım çözünürlük: yumuşak ve ucuz
    if (isikCv.width !== cw || isikCv.height !== ch) { isikCv.width = cw; isikCv.height = ch; }
    const gun = gunEvresi(r.t), D = karanlik(r.t, now / 1000 - basla, gun.aydinlik); ig.globalCompositeOperation = "source-over"; ig.clearRect(0, 0, cw, ch);
    ig.fillStyle = `rgba(5,6,16,${D})`; ig.fillRect(0, 0, cw, ch); ig.globalCompositeOperation = "destination-out";
    for (const s of isiklar) { const sx = X(s.x) / 2, sy = Y(s.y) / 2, sr = s.r * k / 2; if (sx < -sr || sx > cw + sr || sy < -sr || sy > ch + sr) continue;
      const gr = ig.createRadialGradient(sx, sy, 0, sx, sy, sr); gr.addColorStop(0, `rgba(0,0,0,${s.g})`); gr.addColorStop(0.45, `rgba(0,0,0,${s.g * 0.8})`); gr.addColorStop(1, "rgba(0,0,0,0)"); ig.fillStyle = gr; ig.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); }
    g.drawImage(isikCv, 0, 0, W, H); void dpr;
    // ateşin sıcak ışığı
    g.save(); g.globalCompositeOperation = "lighter";
    for (const s of isiklar) if (s.sicak) { const sx = X(s.x), sy = Y(s.y), sr = s.r * k * 0.8; const gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr); gr.addColorStop(0, `rgba(255,140,50,${0.12 * s.g})`); gr.addColorStop(1, "rgba(255,140,50,0)"); g.fillStyle = gr; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); }
    g.restore();
    // karanlıktaki kurtların gözleri: kırmızı, ara ara kırpılır
    g.save(); g.shadowColor = "rgba(255,40,20,.95)"; g.shadowBlur = k * 1.6;
    for (const f of r.dusman) { if (f.insan) continue; const L = isikDuzeyi(isiklar, f.x, f.y - 3), a = Math.min(1, (0.6 - L) / 0.3) * (D / 0.85); if (a <= 0.05) continue;
      if (((now / 1000 + f.id * 1.73) % 4.1) < 0.13) continue;   // göz kırpma
      const d = ENEMIES[f.def], h = 9.5 * (d.scale ?? 1) * (f.r / (d.scale ? 4.2 : 3.2)), yon = r.x > f.x ? 1 : -1;
      const ex = X(f.x) + yon * h * k * GOZ.x, ey = Y(f.y) - h * k * GOZ.y, gs = Math.max(1.4, k * 0.32) * (f.onder ? 1.4 : 1);
      g.fillStyle = `rgba(255,${f.onder ? 30 : 60},30,${a})`; g.beginPath(); g.ellipse(ex, ey, gs, gs * 0.7, 0, 0, 7); g.ellipse(ex - yon * gs * 2.2, ey + gs * 0.2, gs * 0.85, gs * 0.6, 0, 0, 7); g.fill(); }
    g.restore();
    // sis: karanlığın üstünde yavaş kayan soluk bantlar (gece ilerledikçe kalınlaşır)
    const sis = Math.min(0.11, 0.03 + r.t / 3000);
    for (let i = 0; i < 4; i++) { const sx = ((now / 60 * (i % 2 ? 1 : -0.7) + i * 271 - kx * k * 0.6) % (W + 400) + W + 400) % (W + 400) - 200, sy = (i + 0.5) * H / 4 + Math.sin(now / 4000 + i) * 30;
      g.save(); g.translate(sx, sy); g.scale(1, 0.4); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 220); gr.addColorStop(0, `rgba(190,198,215,${sis})`); gr.addColorStop(1, "rgba(190,198,215,0)"); g.fillStyle = gr; g.fillRect(-220, -220, 440, 440); g.restore(); }
    // kar: dördüncü dakikadan sonra başlar, giderek sıklaşır
    const karN = r.t < KAR_SN ? 0 : Math.min(90, Math.floor((r.t - KAR_SN) / 2));
    while (kar.length < karN) kar.push({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 30, s: 0.8 + Math.random() * 1.6 });
    if (kar.length > karN) kar.length = karN;
    g.fillStyle = "rgba(240,244,250,.8)"; for (const p of kar) { p.y += p.v * 0.016; p.x += Math.sin(now / 800 + p.v) * 0.4 - ruzgar * 0.3; if (p.y > H) { p.y = -4; p.x = Math.random() * W; } if (p.x < 0) p.x += W;
      g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
  }
  function ciz(now: number) {
    g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    // zemin: dünyanın dışı koyu orman
    g.fillStyle = "#C9C79A"; g.fillRect(0, 0, W, H);
    // ot çizgileri: kameraya göre kayan sabit desen
    g.strokeStyle = "#9C9C66"; g.lineWidth = 1; g.globalAlpha = 0.6; const T = 37;
    for (let gx = Math.floor((kx - 60) / T) * T; gx < kx + 60; gx += T) for (let gy = Math.floor((ky - 90) / T) * T; gy < ky + 90; gy += T)
      for (let i = 0; i < 6; i++) { const x = gx + ((i * 13.7 + gy * 0.31) % T), y = gy + ((i * 23.3 + gx * 0.17) % T); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + 1), Y(y - 1.8)); g.stroke(); }
    g.globalAlpha = 1;
    // kamp ateşi: başladığın yerde hep yanar
    const i0 = Math.floor((kx - 60) / PARSEL), i1 = Math.floor((kx + 60) / PARSEL), j0 = Math.floor((ky - 90) / PARSEL), j1 = Math.floor((ky + 90) / PARSEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of parsel(i, j)) if (o.cins.startsWith("leke")) leke(o.cins, o.x, o.y, 0.42, (o.x * 7.1) % 6.28, 0.85);
    yolCiz();
    for (const a of yapilar(r.seed, kx, ky, 110).sort((p, q) => p.y - q.y)) yapiCiz(a, now);
    if (Math.hypot(kx, ky) < 90) { kagit("ocak", 0, 1.2); drawFlames(g, embers, X(0), Y(0), k * 3, 7, now, 1); }
    const yerYakin = (x: number, y: number) => r.yerler.some(b => b.durum !== "bitti" && Math.hypot(b.x - x, b.y - y) < (b.tur === "barikat" ? BARIKAT_R + 4 : 10));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of parsel(i, j)) { if (o.cins.startsWith("leke") || yerYakin(o.x, o.y)) continue;
      // rüzgârda hafifçe sallanır; yanından kurt geçerse çalı, ağaç daha çok kıpırdar
      const bitki = o.cins === "agac" || o.cins === "cali" || o.cins === "ot";
      const sal = bitki ? Math.sin(now / 1300 + o.x * 0.7) * 0.018 * ruzgar + (r.dusman.some(f => Math.abs(f.x - o.x) < 5 && Math.abs(f.y - o.y) < 4) ? Math.sin(now / 70 + o.x) * 0.06 : 0) : 0;
      const iz = r.iz[o.id];
      if (!kagit(CEVRE[o.cins] ?? "", o.x, o.y, o.x % 2 > 1, iz ? IZ_FILTRE[iz] : "none", 1, o.cins === "ot" ? 0.55 : 1, iz ? 0 : sal)) cevreNesnesi(g, o.cins === "cali" ? "ot" : o.cins, X(o.x), Y(o.y), k, iz === "don", iz === "tukendi", iz === "kurur" || iz === "tutus");
      if (iz === "don") kiragi(g, X(o.x), Y(o.y) - k * (o.cins === "agac" ? 6 : 1), k * 4); }
    hazirCiz(now);
    // yerler: barikat halkası, kule, bekleyen yolcu
    for (const b of r.yerler) {
      if (b.tur === "barikat") { const n = b.parca.length;
        for (let i = 0; i < n; i++) { if (b.parca[i] <= 0) continue; const a1 = -Math.PI + i / n * Math.PI * 2, a2 = a1 + Math.PI * 2 / n * 0.92; const am = (a1 + a2) / 2;
          kazikCiz(g, X(b.x + Math.cos(a1) * BARIKAT_R), Y(b.y + Math.sin(a1) * BARIKAT_R), X(b.x + Math.cos(a2) * BARIKAT_R), Y(b.y + Math.sin(a2) * BARIKAT_R), Math.cos(am), Math.sin(am), k, b.parca[i] / BARIKAT_PARCA, b.id * 13 + i, false); } }
      if (b.tur === "kule" && b.durum !== "bitti") { const can = b.hp / Math.max(1, b.max), resimli = kagit(b.id % 2 ? "kule_kare" : "kule", b.x, b.y, false, can < 0.4 ? "brightness(.75) sepia(.3)" : "none");
        if (resimli) { if (b.durum === "aktif" && !b.okcu) { g.fillStyle = "rgba(234,224,200,.9)"; g.fillRect(X(b.x) - 20, Y(b.y) + 6, 40, 4); g.fillStyle = "#7A5A2E"; g.fillRect(X(b.x) - 20, Y(b.y) + 6, 40 * Math.max(0, can), 4); } }
        else kuleCiz(b.x, b.y, can, b.durum === "aktif" && !b.okcu);
        const tepe = resimli ? 17 : 13;
        if (b.okcu && now >= (girisT.get(b.id) ?? 0)) for (let i = 0; i < b.okcu; i++) kagit("yolcu_" + [4, 1, 2][i % 3], b.x - 2.5 + i * 2.5, b.y - tepe, i % 2 === 0, "none", 1, 0.6) || figure("poz_kahraman_yay", b.x - 2.5 + i * 2.5, b.y - tepe, 8, i % 2 === 0, "sepia(.7) hue-rotate(60deg) brightness(.85)") || figure("poz_kahraman_durus", b.x - 2.5 + i * 2.5, b.y - tepe, 8, false, "sepia(.7) hue-rotate(60deg) brightness(.85)"); }
      if (b.tur === "kule" && b.durum === "bitti") { g.fillStyle = "rgba(110,100,85,.6)"; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(X(b.x + Math.cos(i * 2.3) * 4), Y(b.y + Math.sin(i * 2.3) * 3), k * 1.6, k * 1, i, 0, 7); g.fill(); } }
      if (b.tur === "run" && b.durum === "bekliyor" && kagit("run", b.x, b.y)) { const p = 0.35 + Math.sin(now / 300) * 0.25; const gr = g.createRadialGradient(X(b.x), Y(b.y) - k * 6, 0, X(b.x), Y(b.y) - k * 6, k * 7); gr.addColorStop(0, `rgba(120,200,255,${p})`); gr.addColorStop(1, "rgba(120,200,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(X(b.x), Y(b.y) - k * 6, k * 7, 0, 7); g.fill(); }
      else if (b.tur === "run" && b.durum === "bekliyor") { const bx = X(b.x), by = Y(b.y); g.fillStyle = "#8E8A7C"; g.strokeStyle = C("--ink"); g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(bx - k * 2.6, by); g.lineTo(bx - k * 2, by - k * 9); g.quadraticCurveTo(bx, by - k * 11, bx + k * 2, by - k * 9); g.lineTo(bx + k * 2.6, by); g.closePath(); g.fill(); g.stroke();
        const p = 0.55 + Math.sin(now / 300) * 0.35; g.strokeStyle = `rgba(110,190,255,${p})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(bx, by - k * 8); g.lineTo(bx, by - k * 2.5); g.moveTo(bx - k, by - k * 6.5); g.lineTo(bx + k, by - k * 4.5); g.stroke(); }
      if (b.tur === "kilic" && b.durum === "bekliyor" && kagit("kervan", b.x, b.y)) { /* görsel */ }
      else if (b.tur === "kilic" && b.durum === "bekliyor") { const bx = X(b.x), by = Y(b.y); g.strokeStyle = "#6B4A2E"; g.lineWidth = 2; g.fillStyle = "#A27D52";
        g.beginPath(); g.ellipse(bx - k * 3, by - k, k * 2.4, k * 2.4, 0, 0, 7); g.stroke(); g.fillRect(bx - k * 6, by - k * 1.5, k * 8, k * 2.5); g.strokeRect(bx - k * 6, by - k * 1.5, k * 8, k * 2.5);
        g.strokeStyle = "#5A5F66"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(bx + k * 3, by); g.lineTo(bx + k * 3.5, by - k * 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(bx + k * 2, by - k * 5.5); g.lineTo(bx + k * 5, by - k * 5.2); g.stroke(); }
      if ((b.tur === "kopek" || b.tur === "sahin" || b.tur === "yolcu") && b.durum !== "bitti") bekleyenCiz(b);
    }
    for (let i = yuruyen.length - 1; i >= 0; i--) { const w = yuruyen[i], p = (now - w.t) / YURU_MS; if (p >= 1) { yuruyen.splice(i, 1); continue; }
      const e = p * p * (3 - 2 * p); kagit(w.resim, w.x0 + (w.x1 - w.x0) * e, w.y0 + (w.y1 - w.y0) * e, w.x1 > w.x0, "none", p > 0.8 ? (1 - p) / 0.2 : 1, 1, Math.sin(now / 90 + i) * 0.05); }
    // alanlar
    r.alanlar.forEach((z, i) => { if (z.tur === "ates") { const a = Math.min(1, z.t); if (!leke("yanik", z.x, z.y, 0.85 * a, i * 1.3, z.r * 2 / (GECE_GORSEL.yanik.en ?? 20))) { const gr = g.createRadialGradient(X(z.x), Y(z.y), 0, X(z.x), Y(z.y), z.r * k); gr.addColorStop(0, `rgba(70,40,20,${0.45 * a})`); gr.addColorStop(1, "rgba(70,40,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(X(z.x), Y(z.y), z.r * k, 0, 7); g.fill(); }
        // yanık toprak; üstünde birkaç küçük alev (alanın tamamı yakar, alev yalnız işaret)
        for (let j = 0; j < 3; j++) { const aa = j * 2.1 + i; drawFlames(g, embers, X(z.x + Math.cos(aa) * z.r * 0.45), Y(z.y + Math.sin(aa) * z.r * 0.35), k * 1.8, i * 13 + j * 5, now, a); } }
      else { const gr = g.createRadialGradient(X(z.x), Y(z.y), 0, X(z.x), Y(z.y), z.r * k); gr.addColorStop(0, "rgba(110,85,50,.55)"); gr.addColorStop(1, "rgba(110,85,50,0)"); g.fillStyle = gr; g.beginPath(); g.arc(X(z.x), Y(z.y), z.r * k, 0, 7); g.fill(); } });
    // yere çizilmiş şeritler (nöbetle aynı): ateş duvarı alev alev yanar; buz ve taş duvarı kendi renginde
    for (const l of r.seritler) { const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1), nSeg = Math.max(2, Math.round(len / 3.2)), fade = Math.min(1, l.t / 1.2);
      if (l.kind === "ates") leke("yanik", (l.x1 + l.x2) / 2, (l.y1 + l.y2) / 2, 0.5 * fade, Math.atan2(l.y2 - l.y1, l.x2 - l.x1), Math.max(0.4, len / (GECE_GORSEL.yanik.en ?? 20)));
      for (let i = 0; i <= nSeg; i++) { const x = l.x1 + (l.x2 - l.x1) * i / nSeg, y = l.y1 + (l.y2 - l.y1) * i / nSeg;
        if (l.kind === "ates") drawFlames(g, embers, X(x), Y(y), k * 3.3, l.id * 13 + i, now, fade);
        else { g.save(); g.globalAlpha = fade * 0.9; g.fillStyle = l.kind === "buz" ? "rgba(200,230,242,.95)" : "rgba(150,130,105,.9)"; g.strokeStyle = l.kind === "buz" ? "#4E7F8F" : "#6B5A40"; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(X(x) - k * 1.4, Y(y)); g.lineTo(X(x) - k * 0.4, Y(y) - k * 3.2); g.lineTo(X(x) + k * 0.9, Y(y) - k * 2.2); g.lineTo(X(x) + k * 1.4, Y(y)); g.closePath(); g.fill(); g.stroke(); g.restore(); } } }
    boyaCiz(g, boyalar, now); penceCiz(now);
    // korlar
    for (const o of r.korlar) { const p = 0.6 + Math.sin(now / 160 + o.x) * 0.25; g.fillStyle = `rgba(255,${o.deger > 1 ? 120 : 170},60,${p})`; g.beginPath(); g.arc(X(o.x), Y(o.y), k * (o.deger > 3 ? 1.5 : o.deger > 1 ? 1.1 : 0.75), 0, 7); g.fill(); }
    // köpek (yerden koşar) ve şahin (gölgesi yerde, kendisi havada)
    for (const d of r.dostlar) { if (d.faz === "yok") continue;
      if (d.tur === "kopek") { const q = quad("anim_kopek_yuru", walkFrame(now, 3, 18)); if (q) drawQuad(g, q, X(d.x), Y(d.y), 7 * k, d.x < r.x, "none"); else figure("dusman_kopek", d.x, d.y, 7, false); }
      else { g.fillStyle = "rgba(40,30,20,.25)"; g.beginPath(); g.ellipse(X(d.x), Y(d.y), k * 2.5, k * 1, 0, 0, 7); g.fill();
        const q = quad("anim_sahin_yuru", walkFrame(now, 5, 14)); if (q) drawQuad(g, q, X(d.x), Y(d.y - d.h), 8 * k, d.x < r.x, "none"); else figure("dusman_sahin", d.x, d.y - d.h, 8, false); } }
    // düşmanlar (arkadakiler önce)
    for (const f of [...r.dusman].sort((a, b) => a.y - b.y)) {
      const d = ENEMIES[f.def]; const sag = r.x > f.x; const h = (f.insan ? 15 : 9.5) * (d.scale ?? 1) * (f.r / ((d.scale ? 4.2 : 3.2)));
      const kendi = !!artUrl("dusman_" + f.def);
      const filt = (f.vurT ?? 0) > 0 ? "brightness(2.2)" : (kendi && f.insan) ? "none" : d.tint ?? "none";
      const mv = f.donT <= 0; const wq = mv && !(f.insan && kendi) ? quad(f.insan ? "anim_kahraman_yuru" : "anim_kurt_yuru", walkFrame(now, f.id)) : null; const gt = gait(now, f.id, mv && !wq);
      if (wq) drawQuad(g, wq, X(f.x), Y(f.y), h * k, sag, filt);
      else if (!figure(f.insan ? (kendi ? "dusman_" + f.def : "poz_kahraman_durus") : "dusman_kurt", f.x, f.y + gt.dy * h * 0.25, h, sag, filt)) { g.fillStyle = "#5E5850"; g.beginPath(); g.arc(X(f.x), Y(f.y), f.r * k, 0, 7); g.fill(); }
      if (f.yanT > 0) drawFlames(g, embers, X(f.x), Y(f.y) - f.r * k * 0.9, f.r * k * 0.9, f.id * 7, now, Math.min(1, f.yanT));
      else if (f.insan) drawFlames(g, embers, X(f.x) + (sag ? 1 : -1) * h * k * 0.22, Y(f.y) - h * k * 0.62, k * 1.2, f.id * 5, now, 1);   // haydudun meşalesi
      if (f.donT > 0) { g.fillStyle = "rgba(170,210,240,.45)"; g.beginPath(); g.ellipse(X(f.x), Y(f.y) - h * k * 0.35, f.r * k * 1.3, h * k * 0.45, 0, 0, 7); g.fill(); }
      if (f.onder || f.secme || f.hp < f.max) { const bw = f.onder ? 60 : 22; g.fillStyle = "rgba(234,224,200,.9)"; g.fillRect(X(f.x) - bw / 2, Y(f.y) - h * k * 0.95, bw, 4); g.fillStyle = f.onder ? "#7A2E1A" : C("--red"); g.fillRect(X(f.x) - bw / 2, Y(f.y) - h * k * 0.95, bw * Math.max(0, f.hp / f.max), 4); }
    }
    // kılıç savuruşu
    for (let i = savurus.length - 1; i >= 0; i--) { const t = (now - savurus[i].t) / 180; if (t > 1) { savurus.splice(i, 1); continue; }
      g.strokeStyle = `rgba(250,245,230,${0.8 * (1 - t)})`; g.lineWidth = k * 1.2; g.beginPath(); g.arc(X(r.x), Y(r.y) - k * 4, savurus[i].r * k, -Math.PI * 0.9 + t * Math.PI * 1.6, -Math.PI * 0.4 + t * Math.PI * 1.6); g.stroke(); }
    // kahraman
    const yur = Math.hypot(r.yon[0], r.yon[1]) > 0.05; const sola = r.yon[0] < -0.05;
    const YAY_MS = 320; const yq = yayT > now ? quad("anim_kahraman_yay", Math.min(3, Math.floor((1 - (yayT - now) / YAY_MS) * 4))) : null;
    const kq = yq ?? (yur ? quad("anim_kahraman_yuru", walkFrame(now, 0, 10)) : null);
    const ky0 = r.kulede ? r.y - (img("gece_kule") ? 17 : 9) : r.y;   // kulenin tepesinde (resimli kule daha uzun)
    if (kq) drawQuad(g, kq, X(r.x), Y(ky0), 17 * k, yq ? yaySag : !sola);
    else if (!figure(savurus.length ? "poz_kahraman_vurus" : "poz_kahraman_durus", r.x, ky0, 17, false)) { g.fillStyle = C("--blue"); g.beginPath(); g.arc(X(r.x), Y(r.y), 3 * k, 0, 7); g.fill(); }
    // dönen korlar
    const hn = r.perk.halka ?? 0; for (let i = 0; i < (hn ? hn + 1 : 0); i++) { const a = r.halkaA + i * Math.PI * 2 / (hn + 1); drawFlames(g, embers, X(r.x + Math.cos(a) * 14), Y(r.y + Math.sin(a) * 14), k * 1.6, i * 17, now, 1); }
    // nişan: büyünün menzili ve alanı
    if (secili !== null && r.yuvalar[secili]) { g.strokeStyle = "rgba(60,110,170,.8)"; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.arc(X(r.x), Y(r.y), BUYU_MENZIL * k, 0, 7); g.stroke(); g.setLineDash([]);
      g.fillStyle = "rgba(60,110,170,.12)"; g.beginPath(); g.arc(X(r.x), Y(r.y), BUYU_MENZIL * k, 0, 7); g.fill(); }
    ucusCiz(g, ucuslar, now);
    // oklar
    g.strokeStyle = "#5B4630"; g.lineWidth = 2; for (const a of r.oklar) { const L = Math.hypot(a.vx, a.vy) || 1; g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(a.x - a.vx / L * 4), Y(a.y - a.vy / L * 4)); g.stroke(); }
    for (let i = bolts.length - 1; i >= 0; i--) if (!drawBolt(g, bolts[i], now, Math.max(0.8, k / 4.5))) bolts.splice(i, 1);
    for (let i = impacts.length - 1; i >= 0; i--) if (!drawImpact(g, impacts[i], now)) impacts.splice(i, 1);
    drawEmbers(g, embers, now);
    geceCiz(now);
    // duvar çizilirken parmağın yolu (karanlığın üstünde)
    if (duvarYol && duvarYol.pts.length > 1) { g.strokeStyle = "rgba(255,150,60,.95)"; g.lineWidth = k * 1.2; g.lineCap = "round"; g.setLineDash([k * 2, k * 1.5]); g.beginPath();
      duvarYol.pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.setLineDash([]); }
    // bağ: büyü seçiliyken dibindeki kaynak halkalanır (büyü ondan çekecek); çekiş zincirden akar
    if (secili !== null && bagSiniri(r.s) > 0) { const o = yakinKaynaklar(r.seed, r.x, r.y, BAG_YAKIN).find(q => !r.iz[q.id]);
      if (o) dugumHalkasi(g, X(o.x), Y(o.y), k * 4.5, CINS[BAG_CINS[o.cins]].tur, now, true); }
    for (let i = cekisler.length - 1; i >= 0; i--) if (now - cekisler[i].t0 > CEKIS_MS * 1.6) cekisler.splice(i, 1);
    cekisCiz(g, cekisler.map(e => ({ ...e, yol: e.yol.map(([x, y]) => [X(x), Y(y) - k * 4] as [number, number]) })), now, Math.max(1, k / 3));
    if (flash > 0) { g.fillStyle = `rgba(160,20,20,${flash * 0.25})`; g.fillRect(0, 0, W, H); }
    // en yakın bekleyen yere ok: ekranın kenarında
    // rün taşı beklerken ok hep ona (büyü ancak rünle gelir); yoksa en yakın yere
    const bekleyen = r.yerler.filter(b => b.durum === "bekliyor").sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
    const hedef = bekleyen.find(b => b.tur === "run") ?? bekleyen[0];
    if (hedef?.tur === "run") { const sx = X(hedef.x), sy = Y(hedef.y); if (sx > 0 && sx < W && sy > 0 && sy < H) {   // ekrandayken nabız gibi atan halka
      g.strokeStyle = `rgba(120,170,255,${0.5 + 0.4 * Math.sin(now / 250)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, k * (6 + 1.5 * Math.sin(now / 250)), k * 3.5, 0, 0, 7); g.stroke(); } }
    if (hedef) { const sx = X(hedef.x), sy = Y(hedef.y); if (sx < 0 || sx > W || sy < 0 || sy > H) {
      const a = Math.atan2(sy - H / 2, sx - W / 2); const m = 26; const ex = Math.max(m, Math.min(W - m, W / 2 + Math.cos(a) * W)), ey = Math.max(m, Math.min(H - m, H / 2 + Math.sin(a) * H));
      g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = hedef.tur === "run" ? "rgba(140,185,255,.95)" : "rgba(250,240,210,.9)"; if (hedef.tur === "run") g.scale(1.4, 1.4); g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
      g.fillStyle = "rgba(250,240,210,.95)"; g.font = "700 15px Caveat, cursive"; g.textAlign = "center"; g.fillText(hedef.tur === "kule" ? _t("Kule") : hedef.tur === "barikat" ? _t("Barikat") : hedef.tur === "run" ? _t("Rün taşı") : hedef.tur === "kilic" ? _t("Kervan") : hedef.tur === "kopek" ? r.kopekAd : hedef.tur === "sahin" ? r.sahinAd : _t("Yolcular"), ex - Math.cos(a) * 22, ey - Math.sin(a) * 22 + 5); } }
    if (r.hz.yatak && !r.hz.yatak.yandi) { const sx = X(r.hz.yatak.x), sy = Y(r.hz.yatak.y); if (sx < 0 || sx > W || sy < 0 || sy > H) {   // kurt yatağına ok (gündüz)
      const a = Math.atan2(sy - H / 2, sx - W / 2); const m = 26; const ex = Math.max(m, Math.min(W - m, W / 2 + Math.cos(a) * W)), ey = Math.max(m, Math.min(H - m, H / 2 + Math.sin(a) * H));
      g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = "rgba(170,60,40,.9)"; g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
      g.fillStyle = "rgba(120,40,25,.95)"; g.font = "700 15px Caveat, cursive"; g.textAlign = "center"; g.fillText(_t("Kurt yatağı"), ex - Math.cos(a) * 22, ey - Math.sin(a) * 22 + 5); } }
    // sayılar
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; const t = (now - p.t) / (p.big ? 1300 : 650); if (t > 1) { pops.splice(i, 1); continue; }
      g.globalAlpha = 1 - t; g.fillStyle = p.color; g.font = `700 ${p.big ? 22 : 13}px Caveat, cursive`; g.textAlign = "center"; g.fillText(p.text, X(p.x), Y(p.y) - t * 26); g.globalAlpha = 1; }
    // sanal çubuk
    if (cubuk) { g.strokeStyle = "rgba(250,245,230,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(cubuk.x, cubuk.y, CUBUK, 0, 7); g.stroke();
      const dx = cubuk.cx - cubuk.x, dy = cubuk.cy - cubuk.y, L = Math.hypot(dx, dy), m = Math.min(L, CUBUK); g.fillStyle = "rgba(250,245,230,.55)"; g.beginPath(); g.arc(cubuk.x + (L ? dx / L * m : 0), cubuk.y + (L ? dy / L * m : 0), 16, 0, 7); g.fill(); }
    g.restore();
  }

  /* ---------- döngü ---------- */
  let son = performance.now(); let raf = 0; let bitis = false; let ust = 0;
  const loop = (now: number) => {
    const dt = (now - son) / 1000; son = now;
    if (cizim) { raf = requestAnimationFrame(loop); return; }   // rün çizerken oyun durur; sahne de çizilmez (çizim akıcı olsun)
    geceAdim(r, dt * (secili !== null ? CIZIM_ZAMAN : 1));
    kx += (r.x - kx) * Math.min(1, dt * 8); ky += (r.y - ky) * Math.min(1, dt * 8);
    let vurSes = 0;
    for (const f of r.fx.splice(0)) {
      if (f.k === "vur") { if (pops.length < 40) pops.push({ x: f.x, y: f.y - 6, t: now, text: `−${f.dmg}`, color: f.by === "ates" ? "#C2571E" : f.by === "kopek" ? "#962019" : f.by === "sahin" ? "#7A5A2E" : f.by === "buyu" ? C("--blue") : C("--ink") }); vurSes++; }
      if (f.k === "pence") { pences.push({ x: f.x, y: f.y, t: now, a: (Math.random() - 0.5) * 1.6 }); if (pences.length > 40) pences.shift(); }
      if (f.k === "dalis") { impacts.push(Object.assign(impact(X(f.x), Y(f.y), f.r * k * 0.8, (now | 0) % 997, now), { color: "200,180,140" })); shake = Math.max(shake, 5); sfx("clang"); }
      if (f.k === "kilic") savurus.push({ t: now, r: f.r });
      if (f.k === "atis") { yayT = now + 320; yaySag = f.x > r.x; if (now - sesT > 120) sfx("ok"); }
      if (f.k === "ucus") ucusEkle(ucuslar, X(f.from[0]), Y(f.from[1]) - k * 8, X(f.x), Y(f.y), buyuRenk(f.id, f.tur), f.tur === "ates", now, k * 1.8, f.sure * 1000);
      if (f.k === "yara") { flash = 1; shake = 6; sfx("hurt"); buzz("light"); }
      if (f.k === "olum" && now - sesT > 90) { sesT = now; sfx("thunk"); }
      if (f.k === "kor") sfx("coin");
      if (f.k === "hz") { renderPanel();
        if (f.ne === "topla" && f.tur) { say(`+${YIGIN[f.tur]} ${TOPLANIR_AD[f.tur]}`, "#7A5A2E", false); sfx("coin"); }
        else if (f.ne === "besle") { say(_t("Ateşe odun attın."), "#B8601E", false); sfx("fire"); }
        else if (f.ne === "ocak") { say(_t("Ocak yandı. Kurt ateşin halkasına giremez."), "#B8601E"); sfx("fire"); buzz("medium"); }
        else if (f.ne === "kazik" || f.ne === "fici") { sfx("thunk"); buzz("light"); }
        else if (f.ne === "patla") { impacts.push(Object.assign(impact(X(f.x), Y(f.y), FICI_R * k, (now | 0) % 997, now), { color: "255,170,70" })); shake = Math.max(shake, 12); flash = Math.max(flash, 0.3); sfx("thunder"); buzz("heavy"); }
        else if (f.ne === "azik") { say(_t`Azık buldun: +${f.n ?? 0} can.`, C("--green")); sfx("good"); buzz("light"); }
        else if (f.ne === "yatak") { say(_t("Kurt yatağını yaktın! Bu gece sürü seyrek gelir."), C("--green")); sfx("fire"); buzz("medium"); } }
      if (f.k === "bag") { cekisler.push({ yol: f.yol, t0: now, ates: f.yon === "ice" }); sfx("perfect"); buzz("medium");
        say(f.ilk ? _t("Çevreden çektin: mana gitmedi, büyü iki kat vurdu.") : f.metin, f.yon === "ice" ? "#9E3423" : "#2E6486", f.ilk); }
      if (f.k === "gun") { if (f.gunduz) { say(_t("Şafak söktü. Sürü çekiliyor; nefeslen."), "#B8860B"); sfx("good"); setTimeout(() => say(_t("Odun, kazık, fıçı topla; kurt yatağını bul. Isırılmazsan can dolar."), "#7A5A2E", false), 1600); }
        else { say(_t`Güneş battı. ${f.gece}. gece başlıyor!`, "#7A2E1A"); sfx("hurt"); howl(); buzz("heavy"); } }
      if (f.k === "seviye") { say(_t`${f.n}. seviye!`, C("--green")); sfx("perfect"); buzz("heavy"); }
      if (f.k === "yer" && f.tur === "kurtuldu") { const b = r.yerler.find(q => q.okcu && Math.hypot(q.x - f.x, q.y - f.y) < 0.5);
        if (b) { girisT.set(b.id, now + YURU_MS); for (const q of b.kisi ?? []) yuruyen.push({ resim: "yolcu_" + (YOLCU_RESMI[YOLCULAR.indexOf(q.ad)] ?? 1), x0: q.x + (q.x - b.x) * 2, y0: q.y + 4, x1: b.x, y1: b.y, t: now }); } }
      if (f.k === "yer") { const m = f.tur === "kule" ? _t("Kuleye çıktın! Dişleri sana ulaşmaz, ama kuleyi sarsarlar.") : f.tur === "barikat" ? _t("Barikatın içindesin! Sürü kazıklara takılır.") : f.tur === "run" ? _t`Rün taşı! ${f.n ?? 1}. rün yuvası açıldı: büyü çizebilirsin.` : f.tur === "kilic" ? _t("Terk edilmiş kervanda bir kılıç! Yanına geleni artık biçersin.") : f.tur === "kopek" ? _t`${r.kopekAd} sıkışmış! Yarım dakika yanında bekle.` : f.tur === "sahin" ? _t`${r.sahinAd} kanadından yaralı! Yarım dakika yanında bekle.` : f.tur === "kopek_geldi" ? _t`${f.ad ?? ""} kurtuldu! Ara ara çıkıp gelir, sürüyü dağıtır.` : f.tur === "sahin_geldi" ? _t`${f.ad ?? ""} göğe yükseldi! Ara ara en güçlüsüne dalar.` : f.tur === "yolcu" ? _t("Yolcuların yanında bir dakika bekle!") : f.tur === "kurtuldu" ? _t`Kurtuldular! ${f.n ?? 0} kişi kuleye girdi, oradan ok atacaklar.` : _t("Yıkıldı!");
        const kotu = f.tur === "yikildi";
        say(m, kotu ? "#7A2E1A" : C("--green")); sfx(f.tur === "kurtuldu" || f.tur === "kopek_geldi" || f.tur === "sahin_geldi" || f.tur === "run" || f.tur === "kilic" ? "perfect" : kotu ? "clang" : "beat"); buzz("medium"); }
      if (f.k === "onder") { say(_t`Önder geliyor: ${f.ad}!`, "#7A2E1A"); sfx("hurt"); buzz("heavy"); shake = 10; }
      if (f.k === "buyu") {
        buyuSesi(f.tur);
        if (f.zincir) { const pts: Pt[] = f.zincir.map(([x, y], i) => [X(x), Y(y) - k * (i ? 4 : 8)] as Pt); const fx = chainFx(pts, (now | 0) % 9973, now, k * 4); bolts.push(...fx.bolts); impacts.push(...fx.impacts); }
        else if (BOYALI.has(f.tur)) { boyaEkle(boyalar, f.tur, X(f.x), Y(f.y), f.r * k, buyuRenk(f.id, f.tur), now); if (f.tur === "kaya") shake = Math.max(shake, 5); }
        else impacts.push(Object.assign(impact(X(f.x), Y(f.y), f.r * k * 0.8, (now | 0) % 997, now), { color: f.tur === "ates" ? "255,150,60" : "150,200,150" }));
      }
    }
    if (vurSes && now - sesT > 70) { sesT = now; sfx("hit"); }
    shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt * 3);
    ciz(now);
    if ((ust -= dt) <= 0) { ust = 0.12;
      el.querySelector<HTMLElement>(".siege-title")!.textContent = (() => { const gn = gunEvresi(r.t); return gn.gunduz ? _t`${sure(r.t)} · gündüz, ${Math.ceil(gn.kalan)} sn · ${r.oldurme} av` : _t`${sure(r.t)} · ${gn.gece}. gece · ${r.oldurme} av · ${r.seviye}. seviye`; })();
      (el.querySelector("#gcHp") as HTMLElement).style.width = `${(r.hp / r.maxHp) * 100}%`;
      (el.querySelector("#gcMana") as HTMLElement).style.width = `${(r.mana / r.maxMana) * 100}%`;
      (el.querySelector("#gcKor") as HTMLElement).style.width = `${Math.min(1, r.kor / korGerek(r.seviye)) * 100}%`;
      yuvaDolum(); kalp(r.hp / r.maxHp); }
    if ((r.faz === "secim") !== panelSecim || r.yuvaSayi !== yuvaGor) renderPanel();
    // gece ilerler: ay ara ara bulutun arkasından çıkar, dördüncü dakikada kar başlar; karanlıktan uluma gelir
    ruzgar = 1 + Math.max(0, Math.sin(now / 9000)) * 1.5;
    const ay = ayAcik(now / 1000 - basla); if (ay !== ayVar) { ayVar = ay; if (ay && !gunEvresi(r.t).gunduz) say(_t("Ay bulutların arkasından çıktı."), "#C8D4E8", false); }
    if (!karVar && r.t >= KAR_SN) { karVar = true; say(_t("Kar başladı. Gece derinleşiyor."), "#C8D4E8"); sceneAmbience([{ id: "ortam_gece", vol: 0.45 }, { id: "ortam_kar", vol: 0.5 }, { id: "ortam_ruzgar", vol: 0.35 }]); }
    if (now > ulumaT) { ulumaT = now + 20000 + Math.random() * 25000; howl(); }
    if (r.faz === "bitti" && !bitis) { bitis = true; setTimeout(kapanis, 900); }
    raf = requestAnimationFrame(loop);
  };
  function kapanis() { kalp(null); sceneAmbience(null); cancelAnimationFrame(raf); ro.disconnect(); el.remove(); sfx("lose"); buzz("long"); bitti(); }
  const ro = new ResizeObserver(layout); ro.observe(stage);
  layout(); renderPanel(); raf = requestAnimationFrame(loop);
}
