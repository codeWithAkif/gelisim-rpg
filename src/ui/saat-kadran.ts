// Saat kadranı (uyu ya da dinlen): 24 saatlik defter çizimi. Gece yarısı altta, öğlen üstte; ibreyi sürükleyerek
// uyanacağın ya da dinlenmeyi bitireceğin saati seçersin. Neyin olacağına motor karar verir (engine/enerji.ts beklemeHesapla).
import { roughEllipse, roughPath } from "./sketch";
import { _t } from "../i18n";

const C = 120, R = 92;
/** Gece yarısından dakika → kadranda açı (gece yarısı altta, saat yönünde). */
const aci = (m: number) => (m / 1440) * Math.PI * 2 + Math.PI / 2;
const nokta = (m: number, r: number): [number, number] => [C + Math.cos(aci(m)) * r, C + Math.sin(aci(m)) * r];
const f = (n: number) => n.toFixed(1);
/** a'dan b'ye saat yönünde yay (dakika). */
function yay(a: number, b: number, r: number): string {
  const span = ((b - a) % 1440 + 1440) % 1440; if (span < 1) return "";
  const [x0, y0] = nokta(a, r), [x1, y1] = nokta(a + span, r);
  return `M${f(x0)},${f(y0)} A${r},${r} 0 ${span > 720 ? 1 : 0} 1 ${f(x1)},${f(y1)}`;
}
export const saatStr = (m: number) => { const h = Math.floor(((m % 1440) + 1440) % 1440 / 60), mm = Math.round(((m % 60) + 60) % 60); return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; };

/** Durağan kısım: çerçeve, gece dilimi, saat çizgileri, güneş ve ay. */
function zemin(): string {
  let tik = "";
  for (let h = 0; h < 24; h++) { const [x0, y0] = nokta(h * 60, R - (h % 6 ? 5 : 10)), [x1, y1] = nokta(h * 60, R); tik += `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)} `; }
  const etiket = [0, 6, 12, 18].map(h => { const [x, y] = nokta(h * 60, R - 22); return `<text x="${f(x)}" y="${f(y + 4)}" text-anchor="middle" class="kd-et">${String(h).padStart(2, "0")}</text>`; }).join("");
  const [gx, gy] = nokta(720, R + 17), [ax, ay] = nokta(0, R + 17);
  const isin = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${f(gx + Math.cos(a) * 9)},${f(gy + Math.sin(a) * 9)} L${f(gx + Math.cos(a) * 13)},${f(gy + Math.sin(a) * 13)}`; }).join(" ");
  return `<path d="M${C},${C} L${f(nokta(20 * 60, R)[0])},${f(nokta(20 * 60, R)[1])} ${yay(20 * 60, 6 * 60, R).replace(/^M[^A]+/, "")} Z" class="kd-gece"/>
    <path d="${roughEllipse(C, C, R, R, 1.6, 7, 20)}" class="kd-cerceve"/>
    <path d="${tik}" class="kd-tik"/>${etiket}
    <circle cx="${f(gx)}" cy="${f(gy)}" r="6" class="kd-gunes"/><path d="${isin}" class="kd-tik"/>
    <path d="M${f(ax - 6)},${f(ay - 6)} A8,8 0 1 0 ${f(ax + 6)},${f(ay + 5)} A6,6 0 1 1 ${f(ax - 6)},${f(ay - 6)} Z" class="kd-ay"/>`;
}
/** Değişen kısım: şimdiden hedefe yay, ibre, şimdi işareti. */
export function kadranIbre(simdi: number, hedef: number, uygun: boolean): string {
  const [hx, hy] = nokta(hedef, R - 4), [sx, sy] = nokta(simdi, R), [si, sj] = nokta(simdi, R - 12);
  return `<path d="${yay(simdi, hedef, R - 6)}" class="kd-yay${uygun ? "" : " off"}"/>
    <path d="M${f(si)},${f(sj)} L${f(sx)},${f(sy)}" class="kd-simdi"/>
    <path d="${roughPath([[C, C], [hx, hy]], 1.2, Math.round(hedef))}" class="kd-ibre"/>
    <circle cx="${f(hx)}" cy="${f(hy)}" r="9" class="kd-tutamak${uygun ? "" : " off"}"/><circle cx="${C}" cy="${C}" r="4" class="kd-merkez"/>`;
}
export function kadranHtml(simdi: number, hedef: number, uygun: boolean): string {
  return `<svg class="kadran" viewBox="0 0 240 240" role="slider" aria-label="${_t("Uyanma ya da kalkma saati")}" aria-valuetext="${saatStr(hedef)}" tabindex="0">${zemin()}<g class="kd-ibre-g">${kadranIbre(simdi, hedef, uygun)}</g></svg>`;
}
/** Sürükleme ve dokunma: kadrandaki noktayı 15 dakikaya yuvarlanmış saate çevirir. */
export function kadranBagla(svg: SVGSVGElement, degisti: (dk: number) => void) {
  const al = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 240 - C, y = (e.clientY - r.top) / r.height * 240 - C;
    if (Math.hypot(x, y) < 14) return;
    let m = ((Math.atan2(y, x) - Math.PI / 2) / (Math.PI * 2)) * 1440; m = ((m % 1440) + 1440) % 1440;
    degisti(Math.round(m / 15) * 15 % 1440);
  };
  let basili = false;
  svg.addEventListener("pointerdown", e => { basili = true; svg.setPointerCapture(e.pointerId); al(e); e.preventDefault(); });
  svg.addEventListener("pointermove", e => { if (basili) al(e); });
  svg.addEventListener("pointerup", () => { basili = false; });
  svg.addEventListener("pointercancel", () => { basili = false; });
}
