// Kart düellosu ekranı (yan oyun): rakip seçimi ve deste önizlemesi; masa (üstte rakip, altta sen), elin altta.
// Kartına dokun: seçilir; yine dokun ya da masana dokun: oynanır. Hedef isteyen kartta parlayan hedefe dokun.
// Saldırmak için hazır dostuna (ya da silahın varsa kahramanına) dokun, sonra hedefe. Rakip adım adım oynar.
// Kural engine/kart.ts, desteler engine/kart-deste.ts, efektler ui/kart-fx.ts.
import { _t } from "../i18n";
import type { Config } from "../engine/config";
import type { GameState } from "../engine/state";
import { type Mac, type KartDef, type Hedef, type Birim, type Olay, macBaslat, kartOyna, saldir, turBitir, yzAdim, oynanabilir, hedefIster, buyuHedefleri, saldirabilir, saldiriHedefleri, NEFES_MAX, GUC_BEDEL, gucKullan, gucKullanabilir, gucHedefIster, gucHedefleri, type Guc } from "../engine/kart";
import { oyuncuDestesi, oyuncuGucu, RAKIPLER, rakip, rakipAcik, kartKaydet, kartKayit, rakipMasasi, rakipAvantaj, odulSeviyesi, kartOdulleri, alinanOduller, bekleyenOdul, kartOdulAl, ODUL_ARALIK, AVANTAJ_CAN, type Rakip } from "../engine/kart-deste";
import { artUrl, itemPic } from "./art";
import { verilenHtml, buyukHtml, buyukBagla } from "./yan-odul-view";
import { GUNLUK } from "../engine/yan-odul";
import { esc } from "./sketch";
import { sfx, buzz, type Sfx } from "./feel";
import { MERMI, MERMI_SN, VURUS_SN, mermiCiz, vurusCiz, simsekCiz, sifaCiz, zirhCiz, sayiCiz, fxIkon, type Nokta } from "./kart-fx";
import type { Ember } from "./fire-fx";
import type { Fx } from "../engine/kart";

const FX_SES: Record<Fx, Sfx> = { ates: "fire", ok: "whoosh", isirik: "bite", pence: "hit", kilic: "clang", simsek: "thunder", buz: "spark", kaya: "thunk", su: "splash", ruzgar: "whoosh", kok: "thunk", sifa: "good", zirh: "clang", yumruk: "hit" };
const KAYNAK_AD = (): Record<string, string> => ({ evcil: _t("Evcil"), adam: _t("Adamların"), silah: _t("Silah"), buyu: _t("Büyüler"), esya: _t("Eşya"), temel: _t("Temel") });

/** Kartın etki yazısı (görünen metin; mantık buna bakmaz). */
export function kartYazi(d: KartDef): string {
  const n = d.deger ?? 0;
  if (d.tip === "dost") return (d.ozellik ?? []).map(o => o === "koruyucu" ? _t("Koruyucu") : o === "atak" ? _t("Atak: hemen saldırır") : o === "uzak" ? _t("Uzaktan: karşılık yemez")
    : o === "sifaci" ? _t`Tur sonu kahramana +${d.ozDeger ?? 2} can` : o === "kart" ? _t("İnince kart çektirir") : _t`İnince +${d.ozDeger ?? 3} zırh`).join(" · ");
  if (d.tip === "silah") return d.ozellik?.includes("uzak") ? _t`Yay: ${d.atk} vuruş × ${d.dur}, karşılık yemez` : _t`Silah: ${d.atk} vuruş × ${d.dur}`;
  switch (d.etki) {
    case "hasar": return _t`${n} hasar`;
    case "dondur": return n ? _t`${n} hasar, dondurur` : _t("Dondurur: bir tur saldıramaz");
    case "zincir": return _t`${n} hasar, iki hedefe daha ${Math.max(1, n - 1)}`;
    case "alan": return _t`Karşı masanın hepsine ${n} hasar`;
    case "zirh": return _t`+${n} zırh`;
    case "sifa": return _t`+${n} can`;
    case "guclen": return _t`Masandakilere +${n} saldırı`;
    case "cagir": return _t`${d.adet ?? 1} × ${d.cagir?.ad ?? ""} (${d.cagir?.atk}/${d.cagir?.can})`;
    case "cek": return _t`${n} kart çek`;
  }
  return "";
}
/** Kahraman gücünün yazısı (görünen metin). */
export function gucYazi(g: Guc): string {
  return g.tur === "ok" ? _t`${g.n} hasar, karşılık yemez, koruyucuya takılmaz` : g.tur === "siper" ? _t`+${g.n} zırh` : _t`${g.n} kart çek`;
}
const GUC_FX: Record<Guc["tur"], Fx> = { ok: "ok", siper: "zirh", soluk: "sifa" };
function resimHtml(d: KartDef, boy: number): string {
  if (d.resim?.startsWith("esya_")) return itemPic(d.resim.slice(5), boy);
  const u = d.resim ? artUrl(d.resim) : undefined;
  return u ? `<img src="${u}" alt="" width="${boy}" height="${boy}" loading="lazy">` : fxIkon(d.fx, boy * 0.8);
}
/** Elde ya da önizlemede bir kart. */
export function kartHtml(d: KartDef, o: { uid?: number; oynar?: boolean; secili?: boolean; kucuk?: boolean } = {}): string {
  const alt = d.tip === "dost" ? `<i class="kt-atk">${d.atk}</i><i class="kt-can">${d.can}</i>` : d.tip === "silah" ? `<i class="kt-atk">${d.atk}</i><i class="kt-dur">${d.dur}</i>` : "";
  return `<div class="kt-kart kt-${d.tip}${o.oynar ? " oynar" : ""}${o.secili ? " secili" : ""}${o.kucuk ? " kucuk" : ""}"${o.uid !== undefined ? ` data-e="${o.uid}"` : ""}>
    <b class="kt-agir">${d.agirlik}</b><div class="kt-res">${resimHtml(d, o.kucuk ? 34 : 46)}</div>
    <div class="kt-ad">${esc(d.ad)}</div><div class="kt-yazi">${esc(kartYazi(d))}</div>${alt}</div>`;
}

export function openKart(cfg: Config, s: GameState, persist: () => void, kapat: () => void) {
  const el = document.createElement("div"); el.className = "olcer kartd"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Kart düellosu"));
  document.body.appendChild(el);
  let secRakip = RAKIPLER.filter(r => rakipAcik(s, r.id)).at(-1)!.id;
  let son: { kazandi: boolean; r: Rakip; odul: ReturnType<typeof kartKaydet> } | null = null;

  const giris = () => {
    const k = kartKayit(s); const deste = oyuncuDestesi(cfg, s);
    const gruplar = new Map<string, KartDef[]>(); for (const d of deste) { const g = d.kaynak ?? "temel"; gruplar.set(g, [...(gruplar.get(g) ?? []), d]); }
    const ad = KAYNAK_AD();
    el.innerHTML = _t`<div class="olcer-inner">
      <p class="hand muted" style="margin:0">Kart düellosu</p>
      <h2 style="margin:0">${son ? (son.kazandi ? _t`${son.r.ad} yenildi` : _t`${son.r.ad} kazandı`) : _t("Masaya otur")}</h2>
      ${son ? (son.kazandi ? (son.odul.sayildi ? verilenHtml(cfg, son.odul.verilen) : `<p class="tiny muted" style="margin:0">${_t`Bugünlük kart ödülü bitti (günde ${GUNLUK.kart} galibiyet); ertesi gün yeniden.`}</p>`) : _t`<p class="hand red" style="margin:0">Desteni güçlendir: büyü ustalığın, silahın, adamların ve evcilin kartlarını büyütür.</p>`) : ""}
      ${buyukHtml(cfg, s)}
      ${odulSecimHtml()}
      <p class="tiny muted" style="margin:0">${_t`Her galibiyet ana oyuna biraz bakır getirir. Her ${ODUL_ARALIK}. seviyede üç ödül (🎁) var: her yenişte birini alırsın; yeniden girişte rakip küçük bir avantajla (+${AVANTAJ_CAN} can) başlar.`}</p>
      <div class="card tiny"><div><b>Nasıl:</b> Her tur bir nefes fazla (en çok ${NEFES_MAX}); kartın sol üstündeki sayı ağırlığıdır, o kadar nefes ister. Dostlar masaya iner, bir tur sonra saldırır. Kartına dokun, sonra hedefine. Saldırınca iki taraf birbirine vurur; ok simgeli (uzaktan) dostlar ve yay karşılık yemez. Koruyucu önce vurulmalı. Karşı kahramanın canı biterse kazanırsın.</div></div>
      <h3 style="margin:4px 0 0">Rakip</h3>
      <div class="kt-seviyeler">${RAKIPLER.map(r => { const acik = rakipAcik(s, r.id), g = k.galip[r.id] ?? 0, kalan = odulSeviyesi(r) ? 3 - alinanOduller(s, r.id).length : 0;
        return `<button class="kt-sv${r.id === secRakip ? " secili" : ""}${g ? " yenildi" : ""}" data-r="${r.id}" ${acik ? "" : "disabled"} aria-label="${esc(_t`Seviye ${r.seviye}`)}"><b>${r.seviye}</b>${kalan ? `<i>🎁${kalan < 3 ? kalan : ""}</i>` : g ? "<i>✓</i>" : ""}</button>`; }).join("")}</div>
      ${(() => { const r = rakip(secRakip), g = k.galip[r.id] ?? 0, av = rakipAvantaj(s, r.id), al = alinanOduller(s, r.id).length;
        return `<div class="kt-rakip secili">${artUrl(r.resim) ? `<img src="${artUrl(r.resim)}" alt="" width="44" height="44">` : ""}<span><b>${esc(_t`Seviye ${r.seviye}: ${r.ad}`)}</b><br><span class="tiny">${esc(r.aciklama)} ${esc(_t`Can ${r.can + av}`)}${av ? esc(_t` (tekrar girişte +${av})`) : ""}</span>
          ${odulSeviyesi(r) ? `<br><span class="tiny">🎁 ${al < 3 ? esc(_t`Üç ödülden ${al} tanesini aldın; yenince birini daha seç.`) : esc(_t("Üç ödülü de aldın."))}</span>` : ""}</span>${g ? `<i class="tiny green">✓${g}</i>` : ""}</div>`; })()}
      ${(() => { const gc = oyuncuGucu(cfg, s); return `<div class="kt-guc-tanit">${fxIkon(GUC_FX[gc.tur], 22)}<span>${_t`<b>Kahraman gücü: ${gc.ad}</b> (${GUC_BEDEL} nefes, turda bir) · ${gucYazi(gc)}`}<br><span class="tiny muted">${_t("Yay kuşanınca ok atar, iyi bir silahla siper alır, yoksa soluklanıp kart çeker.")}</span></span></div>`; })()}
      <h3 style="margin:4px 0 0">Desten <span class="tiny muted">(${deste.length} kart; oyunda kazandıkların)</span></h3>
      ${[...gruplar].map(([g, ks]) => `<p class="tiny muted" style="margin:2px 0 0">${esc(ad[g] ?? g)}</p><div class="kt-onizle">${[...new Map(ks.map(d => [d.id, d])).values()].map(d => { const n = ks.filter(x => x.id === d.id).length; return `<span class="kt-onizle-k">${kartHtml(d, { kucuk: true })}${n > 1 ? `<i>×${n}</i>` : ""}</span>`; }).join("")}</div>`).join("")}
      ${k.oyun ? _t`<p class="hand blue" style="margin:0">${Object.values(k.galip).reduce((a, b) => a + b, 0)} galibiyet · ${k.oyun} oyun</p>` : ""}
      <div class="row"><button class="btn" data-o="cik">Çık</button><span style="flex:1"></span><button class="btn primary" data-o="basla">${son ? _t("Yeniden otur") : _t("Kartları dağıt")}</button></div></div>`;
    el.scrollTop = 0;
  };
  /** Bekleyen kart ödülü: seviyenin üç ödülü, alınmış olanlar kapalı. */
  function odulSecimHtml(): string {
    const id = bekleyenOdul(s); if (!id) return "";
    const al = alinanOduller(s, id);
    return `<div class="card yo-buyuk"><div><b class="hand" style="font-size:1.4em">${esc(_t`Seviye ${rakip(id).seviye} ödülü`)}</b><br><span class="tiny">${esc(_t("Birini seç. Ötekiler kalır: bu seviyeyi yeniden yenince birini daha alırsın."))}</span></div>
      <div class="yo-secenek">${kartOdulleri(cfg, s, id).map(x => { const alindi = al.includes(x.id === "ok" ? "buyu" : x.id);
        return `<button class="yo-sec" data-kodul="${esc(x.id)}" ${alindi ? "disabled" : ""}>${x.esya ? itemPic(Object.keys(x.esya)[0], 40) : fxIkon("simsek", 34)}<span><b>${esc(x.ad)}</b><br><span class="tiny">${esc(alindi ? _t("alındı") : x.not)}</span></span></button>`; }).join("")}</div></div>`;
  }
  buyukBagla(el, cfg, s, persist, () => giris());
  el.addEventListener("click", e => {
    const t = e.target as HTMLElement;
    const ko = t.closest<HTMLElement>("[data-kodul]")?.dataset.kodul;
    if (ko) { const id = bekleyenOdul(s); const x = id ? kartOdulAl(cfg, s, id, ko) : undefined; if (!x) return;
      persist(); sfx("perfect"); buzz("heavy"); giris();
      const not = document.createElement("div"); not.className = "yo-toast";
      not.textContent = x.buyu ? _t`${x.ad}: yeni yetenek açıldı.` : Object.keys(x.emanete).length ? _t`${x.ad} senin. Çantana sığmadı: emanet sandığında (Çanta ekranı) bekliyor.` : _t`${x.ad} senin, çantanda.`;
      document.body.appendChild(not); setTimeout(() => not.remove(), 2600); return; }
    const r = t.closest<HTMLElement>("[data-r]")?.dataset.r; if (r) { secRakip = r; sfx("tap"); giris(); return; }
    const o = t.closest<HTMLElement>("[data-o]")?.dataset.o;
    if (o === "cik") { el.remove(); sfx("page"); kapat(); return; }
    if (o === "basla") { el.style.display = "none"; sfx("draw"); oyun(rakip(secRakip)); }
  });
  giris();

  /* ---------- maç ---------- */
  function oyun(r: Rakip) {
    const m: Mac = macBaslat({ ad: s.name || _t("Sen"), resim: "poz_kahraman_durus", deste: oyuncuDestesi(cfg, s), guc: oyuncuGucu(cfg, s) }, rakipMasasi(s, r.id), (Date.now() % 100000) + 1);
    const ek = document.createElement("div"); ek.className = "kt-ekran"; ek.setAttribute("role", "dialog"); ek.setAttribute("aria-label", _t("Kart düellosu"));
    document.body.appendChild(ek);
    const tuval = document.createElement("canvas"); tuval.className = "kt-fx"; document.body.appendChild(tuval);
    const g = tuval.getContext("2d")!;
    const boyut = () => { const d = window.devicePixelRatio || 1; tuval.width = innerWidth * d; tuval.height = innerHeight * d; tuval.style.width = innerWidth + "px"; tuval.style.height = innerHeight + "px"; g.setTransform(d, 0, 0, d, 0, 0); };
    boyut(); addEventListener("resize", boyut);
    type Sec = { k: "el"; uid: number } | { k: "kaynak"; h: Hedef } | { k: "guc" } | null;
    let sec: Sec = null, mesgul = false, bitti = false, ipucu = "";

    const hKey = (h: Hedef) => h.uid === undefined ? `k${h.t}` : `u${h.uid}`;
    const ayni = (a: Hedef, b: Hedef) => a.t === b.t && a.uid === b.uid;
    /** Şu an parlayan hedefler. */
    const hedefler = (): Hedef[] => {
      if (!sec || m.sira !== 0) return [];
      if (sec.k === "kaynak") return saldiriHedefleri(m);
      if (sec.k === "guc") return gucHedefleri(m);
      const k = m.taraf[0].el.find(e => e.uid === (sec as { uid: number }).uid); return k && hedefIster(k.def) ? buyuHedefleri(m, k.def) : [];
    };
    const birimHtml = (b: Birim, t: 0 | 1, hs: Hedef[]) => {
      const h = { t, uid: b.uid }; const hazir = t === 0 && m.sira === 0 && saldirabilir(m, h);
      const isaret = [b.def.ozellik?.includes("uzak") ? fxIkon("ok", 14) : "", b.def.ozellik?.includes("sifaci") ? fxIkon("sifa", 14) : "", b.donuk > 0 ? fxIkon("buz", 14) : ""].join("");
      return `<div class="kt-birim${b.def.ozellik?.includes("koruyucu") ? " koruyucu" : ""}${hazir ? " hazir" : ""}${b.donuk > 0 ? " donuk" : ""}${hs.some(x => ayni(x, h)) ? " hedef" : ""}${sec?.k === "kaynak" && ayni(sec.h, h) ? " secili" : ""}" data-h="${hKey(h)}" title="${esc(b.def.ad + " · " + kartYazi(b.def))}">
        <div class="kt-res">${resimHtml(b.def, 50)}</div>${b.uyku && t === 0 ? `<span class="kt-uyku">z</span>` : ""}<span class="kt-isaret">${isaret}</span>
        <i class="kt-atk">${b.atk}</i><i class="kt-can${b.can < b.max ? " yarali" : ""}">${b.can}</i></div>`;
    };
    const kahramanHtml = (t: 0 | 1, hs: Hedef[]) => {
      const x = m.taraf[t], h: Hedef = { t }; const u = x.resim ? artUrl(x.resim) : undefined;
      const hazir = t === 0 && m.sira === 0 && saldirabilir(m, h);
      return `<div class="kt-kahraman kt-k${t}${hazir ? " hazir" : ""}${hs.some(y => ayni(y, h)) ? " hedef" : ""}${sec?.k === "kaynak" && ayni(sec.h, h) ? " secili" : ""}${x.donuk > 0 ? " donuk" : ""}" data-h="${hKey(h)}">
        <div class="kt-portre">${u ? `<img src="${u}" alt="">` : ""}</div>
        <div class="kt-kbilgi"><b>${esc(x.ad)}</b>
          <div class="kt-satir"><span class="kt-hp">${x.can}</span>${x.zirh ? `<span class="kt-zirh">${x.zirh}</span>` : ""}${x.silah ? `<span class="kt-silah" title="${esc(x.silah.def.ad)}">${fxIkon(x.silah.def.fx, 16)}${x.silah.atk}·${x.silah.dur}</span>` : ""}</div>
          <div class="kt-nefes">${Array.from({ length: x.nefesMax }, (_, i) => `<i class="${i < x.nefes ? "on" : ""}"></i>`).join("")}<span class="tiny">${x.nefes}/${x.nefesMax}</span></div></div>
        ${t === 1 ? `<div class="kt-arka">${x.el.map(() => "<i></i>").join("")}<span class="tiny">${_t`${x.deste.length} deste`}</span></div>` : `<span class="tiny muted kt-deste">${_t`${x.deste.length} deste`}</span>`}</div>`;
    };
    const ciz = () => {
      const hs = hedefler(); const ben = m.taraf[0];
      const seciliKart = sec?.k === "el" ? ben.el.find(e => e.uid === (sec as { uid: number }).uid) : undefined;
      ek.innerHTML = `${kahramanHtml(1, hs)}
        <div class="kt-masa kt-m1">${m.taraf[1].masa.map(b => birimHtml(b, 1, hs)).join("") || `<span class="tiny muted">${_t("Masa boş")}</span>`}</div>
        <div class="kt-orta"><span class="hand">${esc(ipucu || (m.sira === 0 ? _t("Senin sıran") : _t("Rakip düşünüyor…")))}</span></div>
        <div class="kt-masa kt-m0${seciliKart && !hedefIster(seciliKart.def) ? " birak" : ""}" data-h="masa">${ben.masa.map(b => birimHtml(b, 0, hs)).join("") || `<span class="tiny muted">${seciliKart && !hedefIster(seciliKart.def) ? _t("Buraya bırak") : _t("Masan boş")}</span>`}</div>
        <div class="kt-alt">${kahramanHtml(0, hs)}<div class="kt-dugmeler">${ben.guc ? `<button class="kt-guc${sec?.k === "guc" ? " secili" : ""}${m.sira === 0 && gucKullanabilir(m) ? " hazir" : ""}" data-o="guc" ${m.sira !== 0 || mesgul || !gucKullanabilir(m) ? "disabled" : ""} title="${esc(gucYazi(ben.guc))}">${fxIkon(GUC_FX[ben.guc.tur], 18)}<span>${esc(ben.guc.ad)}</span><b>${GUC_BEDEL}</b></button>` : ""}<button class="btn small" data-o="pes">${_t("Pes et")}</button><button class="btn primary kt-tur${m.sira === 0 && !ben.el.some(k => oynanabilir(m, k)) && !ben.masa.some(b => saldirabilir(m, { t: 0, uid: b.uid })) && !saldirabilir(m, { t: 0 }) && !gucKullanabilir(m) ? " vurgu" : ""}" data-o="tur" ${m.sira !== 0 || mesgul ? "disabled" : ""}>${_t("Turu bitir")}</button></div></div>
        <div class="kt-el">${ben.el.map(k => kartHtml(k.def, { uid: k.uid, oynar: m.sira === 0 && oynanabilir(m, k), secili: seciliKart?.uid === k.uid })).join("")}</div>`;
    };

    /* efekt kuyruğu */
    let embers: Ember[] = []; const anims: { t0: number; sure: number; f: (p: number, now: number) => void }[] = []; let dongu = 0;
    const kare = (now: number) => {
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; const p = (now - a.t0) / a.sure; if (p < 0) continue; if (p >= 1) { anims.splice(i, 1); continue; } a.f(p, now); }
      if (anims.length || embers.length) dongu = requestAnimationFrame(kare); else { dongu = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
    };
    const anim = (gecikme: number, sure: number, f: (p: number, now: number) => void) => { anims.push({ t0: performance.now() + gecikme, sure, f }); if (!dongu) dongu = requestAnimationFrame(kare); };
    const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
    const merkez = (r: DOMRect): Nokta => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const olc = () => { const o = new Map<string, DOMRect>(); ek.querySelectorAll<HTMLElement>("[data-h]").forEach(e => o.set(e.dataset.h!, e.getBoundingClientRect())); return o; };

    /** Bir hamleyi uygula ve olaylarını sırayla oynat; sonra masayı yeniden çiz. */
    async function uygula(f: () => boolean, elKaynak?: DOMRect): Promise<boolean> {
      const rs = olc(); m.olay = []; if (!f()) return false;
      const olaylar: Olay[] = m.olay; m.olay = []; mesgul = true; let t = 0, sonGoster: KartDef | undefined;
      const yer = (h: Hedef) => { const r = rs.get(hKey(h)); return r ? merkez(r) : { x: innerWidth / 2, y: h.t === 1 ? innerHeight * 0.3 : innerHeight * 0.62 }; };
      const elmn = (h: Hedef) => ek.querySelector<HTMLElement>(`[data-h="${hKey(h)}"]`);
      for (const o of olaylar) {
        if (o.k === "oyna") {
          if (o.t === 1 && sonGoster?.cagir !== o.def) { sonGoster = o.def; await rakipGoster(o.def); }
          sfx(o.def.tip === "dost" ? "draw" : "page");
        } else if (o.k === "saldir") {
          const e = elmn(o.kaynak); const a = yer(o.kaynak), b = yer(o.hedef);
          if (e) e.animate([{ transform: "none" }, { transform: `translate(${(b.x - a.x) * 0.55}px,${(b.y - a.y) * 0.55}px) scale(1.08)` }, { transform: "none" }], { duration: 340, easing: "ease-in-out" });
          await bekle(170); t = 0;
        } else if (o.k === "vur") {
          const b = yer(o.hedef); const a = elKaynak && o.kaynak && o.kaynak.uid === undefined && o.kaynak.t === 0 ? merkez(elKaynak) : o.kaynak ? yer(o.kaynak) : yer({ t: o.hedef.t === 0 ? 1 : 0 });
          const mermi = MERMI.has(o.fx);
          let gec = t;
          if (o.fx === "simsek") { const tohum = Math.random() * 100; anim(gec, 420, p => simsekCiz(g, a, b, p, tohum)); gec += 140; }
          else if (mermi) { anim(gec, MERMI_SN, (p, now) => mermiCiz(g, o.fx, a, b, p, now, embers)); gec += MERMI_SN; }
          anim(gec, VURUS_SN, (p, now) => vurusCiz(g, o.fx, b, p, now, embers));
          anim(gec + 80, 800, p => sayiCiz(g, `-${o.dmg}`, "#9E3423", b, p));
          setTimeout(() => { sfx(FX_SES[o.fx] ?? "hit"); const e = elmn(o.hedef); if (e) e.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 220 }); if (o.hedef.t === 0 && o.hedef.uid === undefined) buzz("medium"); }, gec);
          t = gec + 60;
        } else if (o.k === "sifa") { const b = yer(o.hedef); anim(t, 800, p => sifaCiz(g, b, p)); anim(t + 60, 800, p => sayiCiz(g, `+${o.n}`, "#4F6A34", b, p)); setTimeout(() => sfx("good"), t); t += 200; }
        else if (o.k === "zirh") { const b = yer({ t: o.t }); anim(t, 700, p => zirhCiz(g, b, p)); anim(t + 60, 800, p => sayiCiz(g, `+${o.n}`, "#5B5447", b, p)); setTimeout(() => sfx("clang"), t); t += 200; }
        else if (o.k === "dondur") { const b = yer(o.hedef); anim(t, 600, (p, now) => vurusCiz(g, "buz", b, p, now, embers)); t += 120; }
        else if (o.k === "ol") { const e = elmn(o.hedef); const d = t + 200; setTimeout(() => e?.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "rotate(-12deg) translateY(14px)" }], { duration: 380, fill: "forwards" }), d); t = d + 120; }
        else if (o.k === "guclen") { setTimeout(() => sfx("beat"), t); t += 150; }
        else if (o.k === "guc") { const e = elmn({ t: o.t }); e?.animate([{ transform: "none" }, { transform: "scale(1.06)" }, { transform: "none" }], { duration: 300 }); if (o.t === 1 || o.guc.tur !== "ok") setTimeout(() => sfx(o.guc.tur === "soluk" ? "draw" : "tap"), t); t += 120; }
        else if (o.k === "kirildi") { setTimeout(() => sfx("miss"), t); }
        else if (o.k === "yorgun") { ipucu = o.t === 0 ? _t`Desten bitti: yorgunluk ${o.dmg}` : _t`Rakibin destesi bitti: yorgunluk ${o.dmg}`; }
        else if (o.k === "cek" && o.yandi && o.t === 0) { ipucu = _t`Elin dolu: ${o.yandi.ad} yandı`; }
      }
      await bekle(t + 380);
      mesgul = false; ciz();
      if (m.kazanan !== undefined && !bitti) await bitir();
      return true;
    }
    /** Rakibin oynadığı kart ortada kısa bir an görünür. */
    async function rakipGoster(d: KartDef) {
      const k = document.createElement("div"); k.className = "kt-goster"; k.innerHTML = kartHtml(d); document.body.appendChild(k);
      await bekle(750); k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }); await bekle(200); k.remove();
    }
    async function bitir() {
      bitti = true; const kazandi = m.kazanan === 0;
      const odul = kartKaydet(cfg, s, r.id, kazandi); persist(); sfx(kazandi ? "win" : "lose"); buzz(kazandi ? "long" : "heavy");
      ipucu = kazandi ? _t("Kazandın!") : _t("Kaybettin."); ciz(); await bekle(1300);
      kapan(); son = { kazandi, r, odul }; el.style.display = ""; giris();
    }
    const kapan = () => { cancelAnimationFrame(dongu); removeEventListener("resize", boyut); ek.remove(); tuval.remove(); };
    async function rakipTuru() {
      ipucu = ""; ciz(); await bekle(500);
      for (let i = 0; i < 30 && !bitti && m.sira === 1; i++) {
        const ok = await uygula(() => yzAdim(m)); if (!ok) break; await bekle(250);
      }
      if (bitti) return;
      if (m.sira === 1) { await uygula(() => { turBitir(m); return true; }); }
      ipucu = ""; sfx("page"); ciz();
    }

    ek.addEventListener("click", async e => {
      if (mesgul || bitti) return;
      const t = e.target as HTMLElement;
      const o = t.closest<HTMLElement>("[data-o]")?.dataset.o;
      if (o === "pes") { if (confirm(_t("Pes edip masadan kalkılsın mı?"))) { m.kazanan = 1; await bitir(); } return; }
      if (m.sira !== 0) return;
      if (o === "guc") {
        const g = m.taraf[0].guc; if (!g || !gucKullanabilir(m)) return;
        if (gucHedefIster(g)) { if (sec?.k === "guc") { sec = null; ipucu = ""; } else { sec = { k: "guc" }; ipucu = _t("Oku kime atsın?"); sfx("tap"); } ciz(); return; }
        sec = null; ipucu = ""; await uygula(() => gucKullan(m)); return;
      }
      if (o === "tur") { sec = null; ipucu = ""; await uygula(() => { turBitir(m); return true; }); await rakipTuru(); return; }
      const kart = t.closest<HTMLElement>("[data-e]"); const hEl = t.closest<HTMLElement>("[data-h]");
      // elden kart
      if (kart) {
        const uid = +kart.dataset.e!; const k = m.taraf[0].el.find(x => x.uid === uid)!; ipucu = "";
        if (!oynanabilir(m, k)) { ipucu = k.def.agirlik > m.taraf[0].nefes ? _t`Nefes yetmiyor (${k.def.agirlik})` : _t("Masa dolu"); sec = null; sfx("bad"); ciz(); return; }
        if (sec?.k === "el" && sec.uid === uid && !hedefIster(k.def)) { sec = null; const r0 = kart.getBoundingClientRect(); await uygula(() => kartOyna(m, uid), r0); return; }
        sec = { k: "el", uid }; if (hedefIster(k.def)) ipucu = _t("Hedefe dokun"); else ipucu = _t("Yine dokun ya da masana bırak"); sfx("tap"); ciz(); return;
      }
      if (hEl) {
        const key = hEl.dataset.h!;
        if (key === "masa") { if (sec?.k === "el") { const k = m.taraf[0].el.find(x => x.uid === (sec as { uid: number }).uid); if (k && !hedefIster(k.def)) { const uid = k.uid; sec = null; ipucu = ""; await uygula(() => kartOyna(m, uid)); return; } } }
        else {
          const h: Hedef = key.startsWith("k") ? { t: +key.slice(1) as 0 | 1 } : { t: m.taraf[0].masa.some(b => b.uid === +key.slice(1)) ? 0 : 1, uid: +key.slice(1) };
          if (sec && hedefler().some(x => ayni(x, h))) {
            const s0 = sec; sec = null; ipucu = "";
            if (s0.k === "guc") { await uygula(() => gucKullan(m, h)); return; }
            if (s0.k === "el") { const r0 = ek.querySelector<HTMLElement>(`[data-e="${s0.uid}"]`)?.getBoundingClientRect(); await uygula(() => kartOyna(m, s0.uid, h), r0); }
            else await uygula(() => saldir(m, s0.h, h));
            return;
          }
          if (h.t === 0) {
            if (saldirabilir(m, h)) { sec = { k: "kaynak", h }; ipucu = _t("Kime saldırsın?"); sfx("tap"); ciz(); return; }
            const b = m.taraf[0].masa.find(x => x.uid === h.uid);
            ipucu = b ? (b.uyku ? _t("Yeni indi: bir tur sonra saldırır") : b.donuk ? _t("Donmuş") : b.atk <= 0 ? _t("Saldıramaz") : _t("Bu tur saldırdı")) : (m.taraf[0].silah ? _t("Bu tur vurdun") : _t("Silahın yok"));
            sec = null; ciz(); return;
          }
          if (sec?.k === "kaynak") { ipucu = _t("Önce koruyucuyu vur"); sfx("bad"); ciz(); return; }
        }
      }
      if (sec) { sec = null; ipucu = ""; ciz(); }
    });
    ciz();
  }
}
