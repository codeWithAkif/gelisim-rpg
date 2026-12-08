// Açılış kavgası ekranı: sahnenin içinde, savaştaki aynı parmak hareketleriyle (kaç, kes) oynanır.
// Kural ve satırlar engine/ilk-kavga.ts içinde; burada yalnız sıra, nefes çubuğu ve satırların gösterimi.
import { _t } from "../i18n";
import { kavgaBaslat, siradaki, onceSatir, kavgaIsle, sonSatir, kavgaIz, gosterimVar, type Kavga } from "../engine/ilk-kavga";
import { dodgePrompt, slashPrompt } from "./gesture-view";
import { inkBar } from "./sketch";
import { sfx, buzz } from "./feel";

export interface KavgaOpts {
  /** Kaçma ve kesme kolaylığı (savaştakiyle aynı hesap: timing.ts skillEase). */
  ease: { kac: number; vur: number };
  /** Zamanlama oyunları kapalıysa hareketler kendiliğinden, orta kalitede oynanır. */
  oyna: boolean;
  /** Satırı sahnenin yazı yerine koyar. */
  say: (text: string) => void;
  /** Animasyon çarpanı (0 = kapalı). */
  speed: number;
}

export async function playKavga(host: HTMLElement, o: KavgaOpts): Promise<Record<string, number>> {
  const k: Kavga = kavgaBaslat();
  const bar = document.createElement("div"); bar.className = "sc-nefes";
  const draw = () => { bar.innerHTML = _t`<span class="hand">Nefes</span>${inkBar(k.nefes, 0, 7)}<span class="sc-kurt hand">${k.kurt} kurt</span>`; };
  draw(); host.appendChild(bar);
  const wait = (ms: number) => new Promise(r => setTimeout(r, ms * Math.max(0.35, o.speed || 0.35)));
  let tip = true;   // ilk iki harekette kısa öğüt (savaştaki Hasan öğüdüyle aynı söz)
  for (let a = siradaki(k); a; a = siradaki(k)) {
    const once = onceSatir(k);
    if (once) { o.say(once); sfx("bad"); await wait(1300); }
    let q: number;
    if (!o.oyna) { q = 0.6; await wait(700); }
    else if (a.k === "kac") q = await dodgePrompt(host, { foe: "kurt", from: a.from, ease: o.ease.kac, tip: tip ? _t("Çalımına kanma. Havadayken parmağını yana kaydır.") : undefined,
      demo: gosterimVar(k) ? _t("Kurt sana sıçrayınca parmağını böyle yana çek. Çömelip duruyorsa bekle.") : undefined });
    else { q = await slashPrompt(host, { foe: "kurt", detail: 10, ease: o.ease.vur, tip: tip ? _t("Açık parlayınca parmağını içinden hızla geçir.") : undefined,
      demo: gosterimVar(k) ? _t("Kurdun üstünde sarı halka parlayınca parmağını böyle içinden hızla geçir.") : undefined }); }
    if (a.k === "vur") tip = false;
    const before = k.nefes;
    o.say(kavgaIsle(k, q)); draw();
    if (k.nefes < before) { bar.classList.remove("hurt"); void bar.offsetWidth; bar.classList.add("hurt"); buzz("heavy"); }
    await wait(1500);
  }
  o.say(sonSatir(k)); sfx("hurt"); buzz("heavy");
  await wait(1800);
  bar.classList.add("off"); setTimeout(() => bar.remove(), 600);
  return kavgaIz(k);
}
