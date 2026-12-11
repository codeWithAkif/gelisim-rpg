// His: ses efektleri, ortam sesi ve titreşim.
// Dünya sesleri (vuruş, büyü, para…) gerçek kayıttır (src/assets/ses/efekt_*.ogg, hangi olayın hangi kaydı çaldığı engine/ses.ts);
// arayüz tonları WebAudio ile anında üretilir. Kayıt henüz çözülmemişse üretilmiş ses çalar (tamamen offline).
import { _t } from "../i18n";
import { settings } from "./settings";
import { ambientPlan, savasPlan, playableLayers, type Scape, type AmbTek } from "../engine/soundscape";
import { DUNYA_SESI, atisKaydi, buyuKaydi, perdeOyna, calabilir, kayitSec, duzeyKazanc, kalpDurumu, type Kayit } from "../engine/ses";
import type { BuyuTuru } from "../engine/spellfx";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
// kanallar: efekt ve ortam boğukluk süzgecinden geçer (düşük canda), müzik doğrudan ana çıkışa gider
let efektBus: GainNode | null = null, ortamBus: GainNode | null = null, muzikBus: GainNode | null = null, boguk: BiquadFilterNode | null = null;
function duzeyleriUygula() {
  const c = ctx; if (!c || !efektBus || !ortamBus || !muzikBus) return; const st = settings();
  efektBus.gain.setTargetAtTime(duzeyKazanc(st.volEfekt), c.currentTime, 0.05);
  ortamBus.gain.setTargetAtTime(duzeyKazanc(st.volOrtam), c.currentTime, 0.05);
  muzikBus.gain.setTargetAtTime(duzeyKazanc(st.volMuzik), c.currentTime, 0.05);
}
function ac(): AudioContext | null {
  if (ctx) { if (ctx.state === "suspended") void ctx.resume(); return ctx; }
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    boguk = ctx.createBiquadFilter(); boguk.type = "lowpass"; boguk.frequency.value = 20000; boguk.Q.value = 0.5; boguk.connect(master);
    efektBus = ctx.createGain(); efektBus.connect(boguk); ortamBus = ctx.createGain(); ortamBus.connect(boguk); muzikBus = ctx.createGain(); muzikBus.connect(master);
    duzeyleriUygula(); window.addEventListener("gelisim-ayar", duzeyleriUygula);
    efektleriCoz(ctx);
  } catch { ctx = null; }
  return ctx;
}
let noiseBuf: AudioBuffer | null = null;
function noise(c: AudioContext): AudioBuffer {
  if (noiseBuf) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
/** Kısa ton: frekans kayması ve sönümle. */
function tone(f0: number, f1: number, dur: number, vol: number, type: OscillatorType = "sine", delay = 0, dest?: AudioNode) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + delay; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest ?? efektBus!); o.start(t); o.stop(t + dur + 0.02);
}
/** Süzgeçli gürültü patlaması (hışırtı, darbe, alev). */
function hiss(dur: number, vol: number, freq: number, q = 1, delay = 0, type: BiquadFilterType = "bandpass", dest?: AudioNode) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + delay; const src = c.createBufferSource(); src.buffer = noise(c);
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(dest ?? efektBus!); src.start(t, Math.random()); src.stop(t + dur + 0.02);
}

/** Ahşap kapıya vuruş: alçak tok darbe + kısa çatırtı + hafif gıcırtı. Perde her seferinde biraz değişir (art arda vuruş makine gibi durmaz);
 * kapı güçlendikçe ses daha tok olur; aynı anda gelen vuruşlar tek sesle birleşir (hits arttıkça daha dolgun, ama gürültü olmaz). */
export function woodHit(hits = 1, level = 1) {
  if (!settings().sound) return;
  const p = 0.88 + Math.random() * 0.26, low = Math.max(0.6, 1 - level * 0.04), v = Math.min(1, 0.55 + hits * 0.15);
  tone(130 * p * low, 52 * low, 0.22, 0.5 * v, "sine");
  tone(78 * p * low, 40, 0.3, 0.3 * v, "triangle", 0.01);
  hiss(0.07, 0.38 * v, 1100 * p, 0.8, 0, "bandpass");
  hiss(0.045, 0.22 * v, 2600 * p, 1.4, 0.03);
  tone(210 * p, 150 * p, 0.22, 0.06 * v, "sawtooth", 0.05);
  for (let i = 1; i < Math.min(hits, 3); i++) { tone(110 * p * low * (1 + i * 0.07), 48, 0.18, 0.3 * v, "sine", i * 0.05); hiss(0.05, 0.2 * v, 900 * p, 0.8, i * 0.05); }
}

/* ---------- kayıtlı efektler ---------- */
const EFEKT_FILES = import.meta.glob("../assets/ses/efekt_*.ogg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const EFEKT: Record<string, string> = {};
for (const [path, url] of Object.entries(EFEKT_FILES)) EFEKT[path.split("/").pop()!.replace(/^efekt_|\.ogg$/g, "")] = url;
const efektBuf = new Map<string, AudioBuffer>();
const sonCalis = new Map<string, number>(); let calan = 0;
/** Bütün efektleri ses bağlamı açılınca bir kez çözer (toplam ~170 KB); ilk vuruşta gecikme olmasın. */
function efektleriCoz(c: AudioContext) {
  for (const [id, url] of Object.entries(EFEKT)) void fetch(url).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(buf => { efektBuf.set(id, buf); }).catch(() => undefined);
}
/** Kaydı çalar; çözülmemişse false döner (çağıran üretilmiş sese düşer). Yığılmayı engine/ses.ts calabilir sınırlar. */
function kayitCal(k: Kayit, yon = 0): boolean {
  const c = ac(); const buf = efektBuf.get(kayitSec(k, Math.random())) ?? efektBuf.get(k.ses); if (!c || !master || !buf) return false;
  if (!calabilir(c.currentTime, sonCalis.get(k.ses), calan)) return true;
  sonCalis.set(k.ses, c.currentTime); calan++;
  const src = c.createBufferSource(); src.buffer = buf; src.playbackRate.value = perdeOyna(Math.random());
  const g = c.createGain(); g.gain.value = k.vol; let son: AudioNode = src.connect(g);
  if (yon) { const p = c.createStereoPanner(); p.pan.value = yon; son = son.connect(p); }
  son.connect(efektBus!); src.onended = () => { calan--; }; src.start();
  return true;
}
/** Büyü vuruşu: türün kendi sesi; dört savaş sahnesi de vuruş anında bunu çağırır (engine/ses.ts BUYU_SESI). */
export function buyuSesi(tur: BuyuTuru | "other" | undefined, yon = 0) {
  if (!settings().sound) return;
  const k = buyuKaydi(tur); if (!kayitCal(k, yon)) sfx(tur === "ates" ? "fire" : tur === "simsek" ? "thunder" : tur === "su" || tur === "buz" ? "splash" : "thunk");
}
/** Atılan büyünün havalanışı (vuruş sesi ayrıca iniş anında gelir); ateş topu uçuş süresine (sn) göre uğuldar. */
export function atisSesi(tur?: BuyuTuru | "other", sn?: number) { if (settings().sound && !kayitCal(atisKaydi(tur, sn))) sfx("whoosh"); }

export type Sfx = "thunk" | "clang" | "splash" | "tap" | "page" | "step" | "hit" | "crit" | "miss" | "hurt" | "whoosh" | "fire" | "good" | "perfect" | "bad" | "beat" | "win" | "lose" | "coin" | "thunder" | "spark" | "draw" | "ok" | "bite" | "defter" | "yemek";
/** yon: -0,6 sol … 0,6 sağ (engine/ses.ts ekranYon); yalnız kayıtlı seslerde uygulanır. */
export function sfx(k: Sfx, yon = 0) {
  if (!settings().sound) return;
  const kayit = DUNYA_SESI[k]; if (kayit && kayitCal(kayit, yon)) return;
  switch (k) {
    case "ok": hiss(0.2, 0.2, 1100, 1.5); break;
    case "bite": tone(160, 60, 0.18, 0.45, "sine"); hiss(0.1, 0.3, 1200, 0.8); break;
    case "yemek": hiss(0.06, 0.35, 3000, 1); hiss(0.05, 0.2, 2200, 1, 0.25); hiss(0.05, 0.15, 2000, 1, 0.5); break;
    case "tap": tone(900, 700, 0.05, 0.12, "triangle"); break;
    case "thunk": tone(120, 60, 0.2, 0.55, "sine"); hiss(0.12, 0.35, 600, 0.7, 0, "lowpass"); break;
    case "clang": tone(1250, 1200, 0.5, 0.18, "triangle"); tone(1880, 1820, 0.35, 0.1, "sine", 0.01); hiss(0.05, 0.2, 4000, 1); break;
    case "splash": hiss(0.35, 0.22, 1400, 0.6); hiss(0.2, 0.12, 3200, 1, 0.05); break;
    case "page": hiss(0.12, 0.1, 3200, 0.4); break;
    case "defter": hiss(0.22, 0.18, 2600, 0.6); hiss(0.12, 0.1, 5000, 0.8, 0.08); break;
    case "step": hiss(0.08, 0.16, 500, 1.2, 0, "lowpass"); break;
    case "beat": tone(180, 90, 0.12, 0.35, "sine"); hiss(0.05, 0.08, 3000, 1); break;
    case "hit": tone(160, 60, 0.18, 0.45, "sine"); hiss(0.1, 0.3, 1200, 0.8); break;
    case "crit": tone(220, 50, 0.3, 0.6, "sine"); hiss(0.16, 0.4, 900, 0.7); tone(1400, 900, 0.18, 0.12, "triangle", 0.03); break;
    case "miss": hiss(0.25, 0.18, 1800, 2, 0, "bandpass"); break;
    case "whoosh": hiss(0.3, 0.2, 900, 1.5); break;
    case "hurt": tone(140, 70, 0.25, 0.4, "sawtooth"); hiss(0.12, 0.2, 700, 1); break;
    case "fire": hiss(0.6, 0.3, 500, 0.5, 0, "lowpass"); hiss(0.4, 0.12, 2500, 1, 0.1); break;
    case "thunder": hiss(0.09, 0.5, 5200, 0.6); tone(2600, 300, 0.12, 0.22, "sawtooth"); hiss(0.7, 0.45, 160, 0.5, 0.06, "lowpass"); tone(70, 38, 0.8, 0.4, "sine", 0.08); break;
    case "spark": tone(2200, 3200, 0.06, 0.08, "triangle"); break;
    case "draw": hiss(0.06, 0.05, 3500, 2); break;
    case "good": tone(660, 660, 0.12, 0.18, "triangle"); break;
    case "perfect": tone(660, 660, 0.1, 0.18, "triangle"); tone(990, 990, 0.18, 0.18, "triangle", 0.07); break;
    case "bad": tone(220, 180, 0.18, 0.15, "square"); break;
    case "coin": tone(1300, 1300, 0.08, 0.12, "triangle"); tone(1750, 1750, 0.16, 0.12, "triangle", 0.06); break;
    case "win": [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.35, 0.16, "triangle", i * 0.11)); break;
    case "lose": [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.4, 0.15, "triangle", i * 0.16)); break;
  }
}

/* ---------- titreşim ---------- */
type HapticsApi = { impact(o: { style: string }): Promise<void>; vibrate(o: { duration: number }): Promise<void> };
// Dikkat: Capacitor eklentisi bir Proxy'dir; Promise ile doğrudan döndürülürse ".then" aranır ve
// "Haptics.then() is not implemented" hatası atar. Bu yüzden bir kutu ({ api }) içinde taşınır.
let hap: { api: HapticsApi | null } | undefined;
let loading: Promise<void> | null = null;
function loadHaptics(): Promise<void> {
  loading ??= (async () => {
    try {
      const { Capacitor } = await import("@capacitor/core");
      if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable(_t("Haptics"))) {
        const mod = await import("@capacitor/haptics");
        hap = { api: mod.Haptics as unknown as HapticsApi }; return;
      }
    } catch { /* yok */ }
    hap = { api: null };
  })();
  return loading;
}
export type Buzz = "light" | "medium" | "heavy" | "long";
export function buzz(k: Buzz) {
  if (!settings().haptic) return;
  const run = () => {
    const h = hap?.api;
    try {
      if (h) { (k === "long" ? h.vibrate({ duration: 250 }) : h.impact({ style: k === "light" ? "LIGHT" : k === "medium" ? "MEDIUM" : "HEAVY" })).catch(() => {}); return; }
      navigator.vibrate?.(k === "light" ? 10 : k === "medium" ? 25 : k === "heavy" ? 45 : 220);
    } catch { /* titreşim yoksa sessizce geç */ }
  };
  if (hap) run(); else void loadHaptics().then(run, () => {});
}

/* ---------- ortam sesi ---------- */
// Gerçek alan kayıtları (CC0, kaynaklar src/assets/ses/KAYNAKLAR.md): her yerin kendi döngüleri,
// gece cırcır, koruda ve yaylada ara ara baykuş. Hangi yerde ne çalacağı engine/soundscape.ts'te.
const ORTAM_FILES = import.meta.glob("../assets/ses/ortam_*.ogg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const ORTAM: Record<string, string> = {};
for (const [path, url] of Object.entries(ORTAM_FILES)) ORTAM[path.split("/").pop()!.replace(/^ortam_|\.ogg$/g, "")] = url;
export const ambientAvailable = () => new Set(Object.keys(ORTAM));
const ambBufs = new Map<string, Promise<AudioBuffer | null>>();
function ambBuf(c: AudioContext, id: string): Promise<AudioBuffer | null> {
  let p = ambBufs.get(id);
  if (!p) { p = ORTAM[id] ? fetch(ORTAM[id]).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).catch(() => null) : Promise.resolve(null); ambBufs.set(id, p); }
  return p;
}
const AMB_VOL = 0.9;
type Amb = { gain: GainNode; timer: number; key: string; srcs: AudioBufferSourceNode[] };
let amb: Amb | null = null;
let sceneOn = false;
function stopAmb() {
  if (!amb) return; const a = amb; amb = null; a.gain.gain.setTargetAtTime(0, ctx!.currentTime, 0.5); clearInterval(a.timer);
  setTimeout(() => { a.srcs.forEach(x => { try { x.stop(); } catch { /* */ } }); a.gain.disconnect(); }, 2500);
}
/** Bir katman grubunu kurar (öncekini söndürerek). */
function startAmb(key: string, layers: { id: string; vol: number }[], owls: boolean, wolves = false, tekler: AmbTek[] = []) {
  if (amb && amb.key === key) return;
  stopAmb();
  const c = ac(); if (!c || !master) return;
  const g = c.createGain(); g.gain.value = 0; g.connect(ortamBus!); g.gain.setTargetAtTime(AMB_VOL, c.currentTime, 1.2);
  const me: Amb = { gain: g, timer: 0, key, srcs: [] }; amb = me;
  const have = ambientAvailable();
  for (const l of layers.filter(x => have.has(x.id))) void ambBuf(c, l.id).then(buf => {
    if (!buf || amb !== me) return;
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const lg = c.createGain(); lg.gain.value = l.vol; src.connect(lg).connect(g);
    src.start(0, Math.random() * buf.duration);   // her seferinde başka bir yerinden
    me.srcs.push(src);
  });
  const cal = (id: string, vol: number) => void ambBuf(c, id).then(buf => {
    if (!buf || amb !== me) return;
    const src = c.createBufferSource(); src.buffer = buf; const pan = c.createStereoPanner(); pan.pan.value = Math.random() * 1.4 - 0.7;
    const lg = c.createGain(); lg.gain.value = vol; src.connect(lg).connect(pan).connect(g); src.start();
  });
  if (owls || wolves || tekler.length) me.timer = window.setInterval(() => {
    if (amb !== me) return;
    // baykuş ya da uzaktan kurt sesi: arada bir, rastgele yönden
    const r = Math.random(); const id = wolves && r < 0.06 ? "kurt_uzak" : owls && r > 0.88 ? (Math.random() < 0.5 ? "baykus_1" : "baykus_2") : null;
    if (id) cal(id, 0.35 + Math.random() * 0.3);
    // savaşın tek sesleri: en çok biri birden
    const t = tekler.find(x => Math.random() < x.p); if (t) cal(t.id, t.vol * (0.75 + Math.random() * 0.5));
  }, 3000);
}
/**
 * Ortam sesi. on: oyun ekranında mıyız; night: gece mi; scape: yerin sesi.
 * Aynı yer ve aynı vakitte yeniden kurulmaz; değişince eskisi söner, yenisi yavaşça gelir.
 * Bir sahne oynarken sahnenin sesi geçerlidir.
 */
export function ambience(on: boolean, night = false, scape: Scape = { kind: "yayla", cold: false }, savas = false) {
  if (sceneOn) return;
  const want = on && settings().ambient && settings().sound && !document.hidden;
  if (!want) { stopAmb(); return; }
  const plan = savas ? savasPlan(scape, night) : ambientPlan(scape, night);
  startAmb(`${savas ? "savas|" : ""}${scape.kind}|${scape.cold}|${night}`, playableLayers(plan, ambientAvailable()), plan.owls, plan.wolves, plan.tekler);
}
/** Sahnenin sesi: verilen katmanlar çalar; null sahne bitti demektir (oyunun sesi geri gelir). */
export function sceneAmbience(layers: { id: string; vol: number }[] | null) {
  if (layers === null) { sceneOn = false; stopAmb(); return; }
  sceneOn = true;
  if (!settings().ambient || !settings().sound) { stopAmb(); return; }
  startAmb("sahne|" + layers.map(l => l.id + l.vol).join(","), layers, false);
}
/** Sis oyunu: koyun çanlarından kısa bir parça, verilen yandan (-1 sol … 1 sağ). */
export function bellCue(pan: number, kind: "can" | "damla" = "can") {
  if (!settings().sound) return;
  const c = ac(); if (!c || !master) return;
  // çan: koyun çanı kaydından bir parça; damla: dere kaydından kısa, tek yanlı bir şırıltı
  const [id, len, vol] = kind === "damla" ? ["dere", 1.3, 1.4] as const : ["koyun", 2.6, 1.1] as const;
  void ambBuf(c, id).then(buf => {
    if (!buf) return;
    const src = c.createBufferSource(); src.buffer = buf; const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    const g = c.createGain(); const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.12); g.gain.setTargetAtTime(0, t + len - 0.9, 0.22);
    src.connect(g).connect(p).connect(efektBus!); src.start(t, Math.random() * Math.max(0, buf.duration - len - 0.5), len);
  });
}

/* ---------- harabe: ürkütücü müzik, ayak sesi, uluma (src/assets/ses/harabe_*.ogg) ---------- */
const HARABE_FILES = import.meta.glob("../assets/ses/harabe_*.ogg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
for (const [path, url] of Object.entries(HARABE_FILES)) ORTAM[path.split("/").pop()!.replace(/\.ogg$/, "")] = url;
// hikâye anlarının tek seferlik sesleri (olay_*) ve sahnede yeniden kullanılan efektler (efekt_*): tam adlarıyla (content/scenes.ts { t: "tek" })
const OLAY_FILES = import.meta.glob("../assets/ses/olay_*.ogg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
for (const [path, url] of Object.entries({ ...OLAY_FILES, ...EFEKT_FILES })) ORTAM[path.split("/").pop()!.replace(/\.ogg$/, "")] = url;
type HarabeAudio = { music?: AudioBufferSourceNode; steps?: AudioBufferSourceNode; stepGain: GainNode; out: GainNode; mout: GainNode; timer?: number };
let harabe: HarabeAudio | null = null;
const harabeNow = (): HarabeAudio | null => harabe;
/** Harabeye girince müzik ve (yürürken açılan) ayak sesi kurulur; çıkınca söner. */
export function harabeAudio(on: boolean, wolves = false) {
  const c = ac(); if (!c || !master) return;
  if (!on) { if (harabe) { const h = harabe; harabe = null; clearInterval(h.timer); h.out.gain.setTargetAtTime(0, c.currentTime, 0.4); h.mout.gain.setTargetAtTime(0, c.currentTime, 0.4); setTimeout(() => { try { h.music?.stop(); h.steps?.stop(); } catch { /* */ } h.out.disconnect(); h.mout.disconnect(); }, 1800); } return; }
  if (harabe || !settings().sound) return;
  const out = c.createGain(); out.gain.value = 0; out.connect(ortamBus!); out.gain.setTargetAtTime(1, c.currentTime, 1);
  const mout = c.createGain(); mout.gain.value = 0; mout.connect(muzikBus!); mout.gain.setTargetAtTime(1, c.currentTime, 1);
  const stepGain = c.createGain(); stepGain.gain.value = 0; stepGain.connect(out);
  const me: HarabeAudio = { stepGain, out, mout }; harabe = me;
  if (settings().music) void ambBuf(c, "harabe_muzik").then(buf => { if (!buf || harabeNow() !== me) return; const src = c.createBufferSource(); src.buffer = buf; src.loop = true; const g = c.createGain(); g.gain.value = 0.28; src.connect(g).connect(mout); src.start(0, Math.random() * buf.duration); me.music = src; });
  void ambBuf(c, "harabe_ayak").then(buf => { if (!buf || harabeNow() !== me) return; const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(stepGain); src.start(0, Math.random() * buf.duration); me.steps = src; });
  // kurtlu harabede arada bir uzaktan uluma (fark edilmeden önce de içeride bir şeyler olduğunu söyler)
  if (wolves) me.timer = window.setInterval(() => { if (harabeNow() !== me || Math.random() > 0.08) return; void ambBuf(c, "kurt_uzak").then(buf => { if (!buf || harabeNow() !== me) return; const src = c.createBufferSource(); src.buffer = buf; const p = c.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; const g = c.createGain(); g.gain.value = 0.5; src.connect(g).connect(p).connect(out); src.start(); }); }, 3000);
}
/** Yolculukta toprak yolda ayak sesi: yürürken döner, durunca kesilir. */
let road: { src: AudioBufferSourceNode; g: GainNode } | null = null; let roadOn = false;
export function travelSteps(on: boolean) {
  const c = ctx; on = on && settings().sound;
  if (on === roadOn) return; roadOn = on;
  if (!c) { if (on) ac(); }
  const cc = ac(); if (!cc || !master) return;
  if (on) {
    if (road) { road.g.gain.setTargetAtTime(1, cc.currentTime, 0.1); return; }
    void ambBuf(cc, "ayak_toprak").then(buf => {
      if (!buf || !roadOn || road) return; const src = cc.createBufferSource(); src.buffer = buf; src.loop = true; const g = cc.createGain(); g.gain.value = 0;
      src.connect(g).connect(ortamBus!); src.start(0, Math.random() * buf.duration); g.gain.setTargetAtTime(1, cc.currentTime, 0.1); road = { src, g };
    });
  } else if (road) { const r = road; road = null; r.g.gain.setTargetAtTime(0, cc.currentTime, 0.15); setTimeout(() => { try { r.src.stop(); } catch { /* */ } r.g.disconnect(); }, 800); }
}
/** Birkaç adım (sis oyununda doğru yöne yürüyünce). */
export function stepsBurst() {
  if (!settings().sound) return; const c = ac(); if (!c || !master) return;
  void ambBuf(c, "ayak_toprak").then(buf => { if (!buf) return; const src = c.createBufferSource(); src.buffer = buf; const g = c.createGain(); const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.1, t + 0.05); g.gain.setTargetAtTime(0, t + 1.3, 0.15); src.connect(g).connect(efektBus!); src.start(t, Math.random() * Math.max(0, buf.duration - 2), 1.9); });
}
/** Yürürken ayak sesi duyulur, durunca kesilir. */
export function harabeSteps(moving: boolean) { const c = ctx; if (!harabe || !c) return; harabe.stepGain.gain.setTargetAtTime(moving ? 0.8 : 0, c.currentTime, moving ? 0.05 : 0.08); }
/** Kurt uluması: bekçiler fark edince. */
export function howl() {
  if (!settings().sound) return; const c = ac(); if (!c || !master) return;
  void ambBuf(c, "harabe_uluma").then(buf => { if (!buf) return; const src = c.createBufferSource(); src.buffer = buf; const p = c.createStereoPanner(); p.pan.value = Math.random() * 0.8 - 0.4; const g = c.createGain(); g.gain.value = 0.9; src.connect(g).connect(p).connect(efektBus!); src.start(); });
}

/** Tek seferlik kayıt (sahnelerde: uluma, uzaktan kurtlar…). */
export function oneShot(id: string, vol = 0.8) {
  if (!settings().sound) return; const c = ac(); if (!c || !master) return;
  void ambBuf(c, id).then(buf => { if (!buf) return; const src = c.createBufferSource(); src.buffer = buf; const g = c.createGain(); g.gain.value = vol; src.connect(g).connect(efektBus!); src.start(); });
}
/** Ortak ses bağlamı ve müzik kanalı (müzik çalar kullanır; düzeyi ayarlardaki müzik kaydırgacı). */
export function audioOut(): { c: AudioContext; out: GainNode } | null { const c = ac(); return c && muzikBus ? { c, out: muzikBus } : null; }

/* ---------- düşük can: kalp atışı ve boğukluk ---------- */
// Savaş sahneleri her karede kalp(can/en çok) der; sahne bitince kalp(null). Kural engine/ses.ts kalpDurumu.
// Sahne kalp demeyi bırakırsa (kapanış kaçarsa) 1,5 sn sonra kendiliğinden susar.
let kalpSon = 0, kalpSonraki = 0, kalpZaman = 0;
let kalpHal: ReturnType<typeof kalpDurumu> = null;
function kalpVur(c: AudioContext, t: number, gur: number) {
  // "lup-dup": alçak iki darbe, ikincisi biraz daha hafif
  for (const [d, v] of [[0, 1], [0.16, 0.7]] as const) {
    const o = c.createOscillator(); const g = c.createGain(); o.type = "sine";
    o.frequency.setValueAtTime(62, t + d); o.frequency.exponentialRampToValueAtTime(38, t + d + 0.16);
    g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gur * v), t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
    o.connect(g).connect(master!); o.start(t + d); o.stop(t + d + 0.25);   // kalp boğuk süzgeçten geçmez: içeriden gelir
  }
}
export function kalp(oran: number | null) {
  const c = ctx; if (!c || !boguk) return;
  const hal = settings().sound ? kalpDurumu(oran) : null; kalpSon = performance.now();
  if (!!hal !== !!kalpHal || (hal && kalpHal && Math.abs(hal.bogukHz - kalpHal.bogukHz) > 50)) boguk.frequency.setTargetAtTime(hal ? hal.bogukHz : 20000, c.currentTime, 0.25);
  kalpHal = hal;
  if (hal && !kalpZaman) { kalpSonraki = c.currentTime + 0.05; kalpZaman = window.setInterval(kalpCiz, 60); }
}
function kalpCiz() {
  const c = ctx; if (!c || !boguk) return;
  if (!kalpHal || performance.now() - kalpSon > 1500) {
    if (kalpHal) boguk.frequency.setTargetAtTime(20000, c.currentTime, 0.25);
    kalpHal = null; clearInterval(kalpZaman); kalpZaman = 0; return;
  }
  while (kalpSonraki < c.currentTime + 0.12) { kalpVur(c, Math.max(kalpSonraki, c.currentTime), kalpHal.gur * duzeyKazanc(settings().volEfekt)); kalpSonraki += kalpHal.aralik; }
}

/** Tarayıcı sesi ilk dokunuştan sonra açar. */
export function unlockAudio() {
  const go = () => { ac(); window.removeEventListener("pointerdown", go); };
  window.addEventListener("pointerdown", go);
}

/** Çalgı notası (0–5): pentatonik, kopuz gibi tellerde. */
export function note(i: number) {
  if (!settings().sound) return;
  const f = [294, 330, 392, 440, 523, 587][i % 6];
  tone(f, f * 0.995, 0.6, 0.22, "triangle"); tone(f * 2, f * 2, 0.25, 0.05, "sine");
}
