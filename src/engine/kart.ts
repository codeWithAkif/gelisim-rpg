// Kart düellosu (yan oyun): karşılıklı kart oyunu. İki kahraman, her birinin destesi, eli ve masası.
// Her tur nefes bir artar (en çok 10); kartın ağırlığı kadar nefes harcanır. Dost kartlar masaya iner ve saldırır,
// büyüler ve eşyalar bir kez etki eder, silah kahramanın eline geçer. Kahramanın canı biten kaybeder.
// Kural burada (saf, DOM yok); desteler kart-deste.ts, ekran ui/kart-view.ts.
import { Rng } from "./rng";

export type KTip = "dost" | "buyu" | "silah";
/** Büyünün ya da eşyanın etkisi. */
export type Etki = "hasar" | "alan" | "zincir" | "dondur" | "zirh" | "sifa" | "cagir" | "guclen" | "cek";
/** Kahraman gücü (her tur bir kez, GUC_BEDEL nefes): ok (n hasar, karşılık yok, koruyucuya takılmaz), siper (n zırh), soluk (n kart çek).
 *  Oyuncunun gücü ana oyundaki kuşamından gelir (kart-deste.ts oyuncuGucu). */
export type GucTur = "ok" | "siper" | "soluk";
export interface Guc { tur: GucTur; n: number; ad: string }
/** Dostun özelliği. koruyucu: önce o vurulur. atak: indiği tur saldırır. uzak: saldırınca karşılık yemez.
 *  sifaci: senin turunun sonunda kahramanına şifa. kart: inince bir kart çektirir. zirhla: inince kahramana zırh. */
export type Ozellik = "koruyucu" | "atak" | "uzak" | "sifaci" | "kart" | "zirhla";
/** Görsel: alev topu, ok, ısırık, pençe, kılıç, şimşek, buz, kaya, su, rüzgâr, kök, şifa, zırh, yumruk. */
export type Fx = "ates" | "ok" | "isirik" | "pence" | "kilic" | "simsek" | "buz" | "kaya" | "su" | "ruzgar" | "kok" | "sifa" | "zirh" | "yumruk";
export interface KartDef {
  id: string; ad: string; tip: KTip; agirlik: number; fx: Fx; resim?: string;
  atk?: number; can?: number; ozellik?: Ozellik[]; ozDeger?: number;   // dost; ozDeger: şifacının şifası, zırhlayanın zırhı
  etki?: Etki; deger?: number; cagir?: KartDef; adet?: number;        // büyü/eşya
  dur?: number;                                                        // silah: kaç vuruş dayanır (atk vurur)
  kaynak?: string;                                                     // destede nereden geldiği (büyü, silah, adam, evcil, eşya, temel)
}
export interface Birim { uid: number; def: KartDef; atk: number; can: number; max: number; uyku: boolean; saldirdi: boolean; donuk: number }
export interface ElKart { uid: number; def: KartDef }
export interface Taraf {
  ad: string; resim?: string; can: number; max: number; zirh: number; nefes: number; nefesMax: number;
  deste: KartDef[]; el: ElKart[]; masa: Birim[]; silah?: { def: KartDef; atk: number; dur: number }; saldirdi: boolean; donuk: number; yorgun: number;
  guc?: Guc; gucKullandi: boolean;
}
/** Hedef: tarafın kahramanı (uid yok) ya da masasındaki bir birim. */
export interface Hedef { t: 0 | 1; uid?: number }
export type Olay =
  | { k: "oyna"; t: 0 | 1; def: KartDef; hedef?: Hedef; uid?: number }
  | { k: "saldir"; kaynak: Hedef; hedef: Hedef; fx: Fx }
  | { k: "vur"; kaynak?: Hedef; hedef: Hedef; dmg: number; fx: Fx }
  | { k: "sifa"; hedef: Hedef; n: number } | { k: "zirh"; t: 0 | 1; n: number }
  | { k: "dondur"; hedef: Hedef } | { k: "ol"; hedef: Hedef; def: KartDef } | { k: "cek"; t: 0 | 1; yandi?: KartDef }
  | { k: "yorgun"; t: 0 | 1; dmg: number } | { k: "tur"; t: 0 | 1 } | { k: "guclen"; t: 0 | 1; n: number } | { k: "kirildi"; t: 0 | 1 } | { k: "guc"; t: 0 | 1; guc: Guc; hedef?: Hedef };
export interface Mac { taraf: [Taraf, Taraf]; sira: 0 | 1; tur: number; kazanan?: 0 | 1; olay: Olay[]; uid: number; rng: Rng }

export const NEFES_MAX = 10, EL_MAX = 7, MASA_MAX = 5, KAHRAMAN_CAN = 30, ILK_EL = 3, GUC_BEDEL = 2;

const birimDen = (m: Mac, def: KartDef): Birim => ({ uid: m.uid++, def, atk: def.atk ?? 0, can: def.can ?? 1, max: def.can ?? 1, uyku: !def.ozellik?.includes("atak"), saldirdi: false, donuk: 0 });
const ozel = (b: Birim, o: Ozellik) => !!b.def.ozellik?.includes(o);

type TarafGir = { ad: string; resim?: string; can?: number; deste: KartDef[]; guc?: Guc };
export function macBaslat(a: TarafGir, b: TarafGir, seed: number): Mac {
  const rng = new Rng(seed || 1);
  const karis = (d: KartDef[]) => { const x = [...d]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng.next() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const taraf = (o: typeof a): Taraf => ({ ad: o.ad, resim: o.resim, can: o.can ?? KAHRAMAN_CAN, max: o.can ?? KAHRAMAN_CAN, zirh: 0, nefes: 0, nefesMax: 0, deste: karis(o.deste), el: [], masa: [], saldirdi: false, donuk: 0, yorgun: 0, guc: o.guc, gucKullandi: false });
  const m: Mac = { taraf: [taraf(a), taraf(b)], sira: 0, tur: 0, olay: [], uid: 1, rng };
  for (let i = 0; i < ILK_EL; i++) { cek(m, 0); cek(m, 1); }
  cek(m, 1);   // ikinci oynayan bir kart fazla alır
  m.olay = []; turBasla(m, 0); return m;
}

/** Desteden bir kart çek; deste bittiyse yorgunluk (her seferinde bir fazla can). El doluysa kart yanar. */
export function cek(m: Mac, t: 0 | 1) {
  const x = m.taraf[t]; const d = x.deste.shift();
  if (!d) { x.yorgun++; hasar(m, { t }, x.yorgun, "yumruk"); m.olay.push({ k: "yorgun", t, dmg: x.yorgun }); return; }
  if (x.el.length >= EL_MAX) { m.olay.push({ k: "cek", t, yandi: d }); return; }
  x.el.push({ uid: m.uid++, def: d }); m.olay.push({ k: "cek", t });
}

function turBasla(m: Mac, t: 0 | 1) {
  const x = m.taraf[t]; m.sira = t; m.tur++;
  x.nefesMax = Math.min(NEFES_MAX, x.nefesMax + 1); x.nefes = x.nefesMax; x.saldirdi = false; x.gucKullandi = false;
  for (const b of x.masa) { b.uyku = false; b.saldirdi = false; }
  m.olay.push({ k: "tur", t }); cek(m, t);
}

/** Turu bitir: şifacılar iyileştirir, donukluk çözülür, sıra karşıya geçer. */
export function turBitir(m: Mac) {
  if (m.kazanan !== undefined) return;
  const t = m.sira, x = m.taraf[t];
  for (const b of x.masa) if (ozel(b, "sifaci")) sifa(m, { t }, b.def.ozDeger ?? 2);
  for (const b of x.masa) if (b.donuk > 0) b.donuk--;
  if (x.donuk > 0) x.donuk--;
  turBasla(m, t === 0 ? 1 : 0);
}

const bul = (m: Mac, h: Hedef) => h.uid === undefined ? undefined : m.taraf[h.t].masa.find(b => b.uid === h.uid);
const var_ = (m: Mac, h: Hedef) => h.uid === undefined || !!bul(m, h);

/** Hasar ver: kahramanda önce zırh emer. Ölenler kalkar, kahraman ölünce maç biter. */
export function hasar(m: Mac, h: Hedef, n: number, fx: Fx, kaynak?: Hedef) {
  if (n <= 0) return;
  m.olay.push({ k: "vur", kaynak, hedef: h, dmg: n, fx });
  if (h.uid === undefined) { const x = m.taraf[h.t]; const z = Math.min(x.zirh, n); x.zirh -= z; x.can -= n - z; if (x.can <= 0 && m.kazanan === undefined) m.kazanan = h.t === 0 ? 1 : 0; return; }
  const b = bul(m, h); if (!b) return; b.can -= n;
  if (b.can <= 0) { m.taraf[h.t].masa = m.taraf[h.t].masa.filter(x => x !== b); m.olay.push({ k: "ol", hedef: h, def: b.def }); }
}
function sifa(m: Mac, h: Hedef, n: number) {
  if (h.uid === undefined) { const x = m.taraf[h.t]; const once = x.can; x.can = Math.min(x.max, x.can + n); if (x.can > once) m.olay.push({ k: "sifa", hedef: h, n: x.can - once }); return; }
  const b = bul(m, h); if (!b) return; const once = b.can; b.can = Math.min(b.max, b.can + n); if (b.can > once) m.olay.push({ k: "sifa", hedef: h, n: b.can - once });
}

/** Kart hedef ister mi: tek hedefli hasar, zincir, dondur. Şifa hedefsiz (kahraman). */
export const hedefIster = (d: KartDef) => d.tip === "buyu" && (d.etki === "hasar" || d.etki === "zincir" || d.etki === "dondur");
/** Kartın geçerli hedefleri (büyüler koruyucuya takılmaz; her şeye atılır). */
export function buyuHedefleri(m: Mac, d: KartDef): Hedef[] {
  if (!hedefIster(d)) return [];
  const o: 0 | 1 = m.sira === 0 ? 1 : 0;
  const hs: Hedef[] = [{ t: o }, ...m.taraf[o].masa.map(b => ({ t: o, uid: b.uid }))];
  if (d.etki === "hasar") hs.push(...m.taraf[m.sira].masa.map(b => ({ t: m.sira, uid: b.uid })));
  return hs;
}
export const oynanabilir = (m: Mac, k: ElKart) => m.kazanan === undefined && k.def.agirlik <= m.taraf[m.sira].nefes && (k.def.tip !== "dost" || m.taraf[m.sira].masa.length < MASA_MAX);

/** Elden kart oyna. Hedef isteyen büyüye hedef gerekir. */
export function kartOyna(m: Mac, elUid: number, hedef?: Hedef): boolean {
  const t = m.sira, x = m.taraf[t], o: 0 | 1 = t === 0 ? 1 : 0;
  const k = x.el.find(e => e.uid === elUid); if (!k || !oynanabilir(m, k)) return false;
  const d = k.def;
  if (hedefIster(d)) { if (!hedef || !buyuHedefleri(m, d).some(h => h.t === hedef.t && h.uid === hedef.uid) || !var_(m, hedef)) return false; }
  x.nefes -= d.agirlik; x.el = x.el.filter(e => e !== k);
  if (d.tip === "dost") {
    const b = birimDen(m, d); x.masa.push(b); m.olay.push({ k: "oyna", t, def: d, uid: b.uid });
    if (ozel(b, "kart")) cek(m, t);
    if (ozel(b, "zirhla")) { x.zirh += d.ozDeger ?? 3; m.olay.push({ k: "zirh", t, n: d.ozDeger ?? 3 }); }
    return true;
  }
  if (d.tip === "silah") { x.silah = { def: d, atk: d.atk ?? 1, dur: d.dur ?? 2 }; m.olay.push({ k: "oyna", t, def: d }); return true; }
  m.olay.push({ k: "oyna", t, def: d, hedef });
  const n = d.deger ?? 0;
  switch (d.etki) {
    case "hasar": hasar(m, hedef!, n, d.fx, { t }); break;
    case "dondur": hasar(m, hedef!, n, d.fx, { t }); if (var_(m, hedef!)) { const b = bul(m, hedef!); if (b) b.donuk = 1; else m.taraf[hedef!.t].donuk = 1; m.olay.push({ k: "dondur", hedef: hedef! }); } break;
    case "zincir": { hasar(m, hedef!, n, d.fx, { t }); const digerleri = [{ t: o } as Hedef, ...m.taraf[o].masa.map(b => ({ t: o, uid: b.uid }))].filter(h => !(h.t === hedef!.t && h.uid === hedef!.uid));
      for (let i = 0; i < 2 && digerleri.length; i++) { const j = Math.floor(m.rng.next() * digerleri.length); const h = digerleri.splice(j, 1)[0]; hasar(m, h, Math.max(1, n - 1), d.fx, hedef); } break; }
    case "alan": for (const b of [...m.taraf[o].masa]) hasar(m, { t: o, uid: b.uid }, n, d.fx, { t }); break;
    case "zirh": x.zirh += n; m.olay.push({ k: "zirh", t, n }); break;
    case "sifa": sifa(m, { t }, n); break;
    case "guclen": for (const b of x.masa) { b.atk += n; } m.olay.push({ k: "guclen", t, n }); break;
    case "cek": for (let i = 0; i < n; i++) cek(m, t); break;
    case "cagir": for (let i = 0; i < (d.adet ?? 1) && x.masa.length < MASA_MAX && d.cagir; i++) { const b = birimDen(m, d.cagir); x.masa.push(b); m.olay.push({ k: "oyna", t, def: d.cagir, uid: b.uid }); } break;
  }
  return true;
}

/* ---------- kahraman gücü ---------- */
/** Güç şimdi kullanılabilir mi: sıradaki tarafın gücü var, bu tur kullanmadı, nefesi yetiyor (soluk için destede kart olmalı). */
export function gucKullanabilir(m: Mac): boolean {
  const x = m.taraf[m.sira];
  return m.kazanan === undefined && !!x.guc && !x.gucKullandi && x.nefes >= GUC_BEDEL && (x.guc.tur !== "soluk" || x.deste.length > 0);
}
export const gucHedefIster = (g?: Guc) => g?.tur === "ok";
/** Ok gücünün hedefleri: karşı kahraman ve karşı masanın hepsi (büyü gibi koruyucuya takılmaz). */
export function gucHedefleri(m: Mac): Hedef[] {
  const o: 0 | 1 = m.sira === 0 ? 1 : 0;
  return [{ t: o }, ...m.taraf[o].masa.map(b => ({ t: o, uid: b.uid }))];
}
/** Kahraman gücünü kullan. */
export function gucKullan(m: Mac, hedef?: Hedef): boolean {
  if (!gucKullanabilir(m)) return false;
  const t = m.sira, x = m.taraf[t], g = x.guc!;
  if (gucHedefIster(g) && (!hedef || !gucHedefleri(m).some(h => h.t === hedef.t && h.uid === hedef.uid) || !var_(m, hedef))) return false;
  x.nefes -= GUC_BEDEL; x.gucKullandi = true; m.olay.push({ k: "guc", t, guc: g, hedef });
  if (g.tur === "ok") hasar(m, hedef!, g.n, "ok", { t });
  else if (g.tur === "siper") { x.zirh += g.n; m.olay.push({ k: "zirh", t, n: g.n }); }
  else for (let i = 0; i < g.n; i++) cek(m, t);
  return true;
}

/** Saldırabilir mi: dost uyumuyor, bu tur saldırmadı, donuk değil, saldırısı var. Kahraman: silahı varsa. */
export function saldirabilir(m: Mac, kaynak: Hedef): boolean {
  if (m.kazanan !== undefined || kaynak.t !== m.sira) return false;
  const x = m.taraf[kaynak.t];
  if (kaynak.uid === undefined) return !!x.silah && x.silah.atk > 0 && !x.saldirdi && x.donuk <= 0;
  const b = bul(m, kaynak); return !!b && !b.uyku && !b.saldirdi && b.donuk <= 0 && b.atk > 0;
}
/** Saldırının geçerli hedefleri: karşıda koruyucu varsa yalnız onlar. */
export function saldiriHedefleri(m: Mac): Hedef[] {
  const o: 0 | 1 = m.sira === 0 ? 1 : 0; const masa = m.taraf[o].masa;
  const kor = masa.filter(b => ozel(b, "koruyucu"));
  return kor.length ? kor.map(b => ({ t: o, uid: b.uid })) : [{ t: o }, ...masa.map(b => ({ t: o, uid: b.uid }))];
}
/** Saldır: iki taraf birbirine vurur (uzak saldıran karşılık yemez; kahraman karşılık vermez). */
export function saldir(m: Mac, kaynak: Hedef, hedef: Hedef): boolean {
  if (!saldirabilir(m, kaynak) || !saldiriHedefleri(m).some(h => h.t === hedef.t && h.uid === hedef.uid)) return false;
  const x = m.taraf[kaynak.t]; const b = bul(m, kaynak);
  const atk = b ? b.atk : x.silah!.atk; const fx: Fx = b ? b.def.fx : x.silah!.def.fx;
  const uzak = b ? ozel(b, "uzak") : !!x.silah!.def.ozellik?.includes("uzak");
  const karsi = bul(m, hedef); const karsiAtk = karsi ? karsi.atk : 0;
  m.olay.push({ k: "saldir", kaynak, hedef, fx });
  if (b) b.saldirdi = true; else { x.saldirdi = true; }
  hasar(m, hedef, atk, fx, kaynak);
  if (!uzak && karsiAtk > 0) hasar(m, kaynak, karsiAtk, karsi!.def.fx, hedef);
  if (!b && x.silah) { x.silah.dur--; if (x.silah.dur <= 0) { x.silah = undefined; m.olay.push({ k: "kirildi", t: kaynak.t }); } }
  return true;
}

/* ---------- rakibin aklı (ve dengenin botu) ---------- */
const deger = (b: Birim) => b.atk * 1.2 + b.can;
/** Bir adım oyna: en iyi kartı ya da en iyi saldırıyı yap. Yapacak bir şey kalmadıysa false (sonra turBitir). */
export function yzAdim(m: Mac): boolean {
  if (m.kazanan !== undefined) return false;
  const t = m.sira, o: 0 | 1 = t === 0 ? 1 : 0, x = m.taraf[t], y = m.taraf[o];
  // 1) kart
  let en: { puan: number; uid: number; hedef?: Hedef } | null = null;
  const dene = (puan: number, uid: number, hedef?: Hedef) => { if (puan > 0 && (!en || puan > en.puan)) en = { puan, uid, hedef }; };
  const yuzCan = y.can + y.zirh;
  for (const k of x.el) {
    if (!oynanabilir(m, k)) continue; const d = k.def, n = d.deger ?? 0;
    if (d.tip === "dost") { dene(2 + d.agirlik * 1.5, k.uid); continue; }
    if (d.tip === "silah") { if (!x.silah) dene(1 + (d.atk ?? 1) * (d.dur ?? 1) * 0.6, k.uid); continue; }
    switch (d.etki) {
      case "hasar": case "zincir": case "dondur": {
        if (d.etki !== "dondur" && n >= yuzCan) { dene(100, k.uid, { t: o }); break; }
        for (const b of y.masa) { const ol = b.can <= n; const p = d.etki === "dondur" ? (b.donuk ? 0 : b.atk * 0.9 + (ol ? deger(b) : 0)) : ol ? deger(b) * 1.1 : n * 0.4; dene(p, k.uid, { t: o, uid: b.uid }); }
        if (d.etki !== "dondur") dene(n * 0.6 + (y.masa.length ? 0 : 0.5), k.uid, { t: o });
        break; }
      case "alan": { let p = 0; for (const b of y.masa) p += b.can <= n ? deger(b) : n * 0.4; dene(p - 1, k.uid); break; }
      case "sifa": dene(x.can <= x.max - n * 0.7 ? n * 0.8 : 0, k.uid); break;
      case "zirh": dene(n * 0.5, k.uid); break;
      case "guclen": dene(x.masa.length * n * 1.2 - 0.5, k.uid); break;
      case "cagir": if (x.masa.length < MASA_MAX) dene(2 + d.agirlik * 1.4, k.uid); break;
      case "cek": dene(x.el.length + n <= EL_MAX && x.deste.length >= n ? 1.5 + n * 1.2 : 0, k.uid); break;
    }
  }
  if (en) { const e = en as { uid: number; hedef?: Hedef }; if (kartOyna(m, e.uid, e.hedef)) return true; }
  // 1b) kahraman gücü: kartlardan artan nefesle
  if (gucKullanabilir(m)) { const g = x.guc!;
    if (g.tur === "ok") { const olen = y.masa.filter(b => b.can <= g.n).sort((a, b) => deger(b) - deger(a))[0];
      if (gucKullan(m, olen ? { t: o, uid: olen.uid } : { t: o })) return true; }
    else if (g.tur === "siper" || x.el.length + g.n <= EL_MAX) { if (gucKullan(m)) return true; } }
  // 2) saldırı
  const kaynaklar: Hedef[] = [...x.masa.map(b => ({ t, uid: b.uid })), { t }].filter(h => saldirabilir(m, h));
  if (!kaynaklar.length) return false;
  const hedefler = saldiriHedefleri(m);
  const k = kaynaklar[0]; const kb = bul(m, k); const atk = kb ? kb.atk : x.silah!.atk; const kcan = kb ? kb.can : x.can + x.zirh;
  const uzak = kb ? ozel(kb, "uzak") : !!x.silah?.def.ozellik?.includes("uzak");
  // öldürücü mü: masadaki bütün saldırı yüze yeter mi
  const toplam = kaynaklar.reduce((s, h) => { const b = bul(m, h); return s + (b ? b.atk : x.silah!.atk); }, 0);
  let sec: Hedef | null = null, puan = -Infinity;
  for (const h of hedefler) {
    if (h.uid === undefined) { const p = toplam >= yuzCan ? 100 : atk * 0.55 + (y.masa.length ? 0 : 1); if (p > puan) { puan = p; sec = h; } continue; }
    const b = bul(m, h)!; const oldur = atk >= b.can; const olur = !uzak && b.atk >= kcan;
    let p = (oldur ? deger(b) : atk * 0.3) - (olur ? (kb ? deger(kb) : kcan) : (uzak ? 0 : b.atk * 0.3));
    if (ozel(b, "koruyucu")) p += 0.5;
    if (p > puan) { puan = p; sec = h; }
  }
  if (sec && (puan > 0 || sec.uid === undefined || hedefler.every(h => h.uid !== undefined))) return saldir(m, k, sec);
  // hiçbir iyi hedef yoksa yüze (koruyucu yoksa); varsa en az kötü olanı
  const yuz = hedefler.find(h => h.uid === undefined);
  return saldir(m, k, yuz ?? sec ?? hedefler[0]);
}
/** Bir turu sonuna dek oyna (bot ve testler için). */
export function yzTur(m: Mac) { for (let i = 0; i < 40 && yzAdim(m); i++); turBitir(m); }
