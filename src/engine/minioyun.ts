// İşe göre küçük oyunların saf kuralları (DOM yok): kütük yarma, iz sürme, yavaş yaklaşma, denge.
// Çizim ve dokunma ui/minigame.ts içinde; burada puan ve adım kuralları durur (tests/minioyun.test.ts).
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export interface Nokta { x: number; y: number }

/* ---------- kütük yarma: lifin yönünü oku, budaktan kaçın ---------- */
/** Bir kütük: lif açısı (derece), yarıçap, budaklar (lif yönüne dik uzaklık ve lif boyunca konum, ikisi de yarıçapa oran). */
export interface Kutuk { aci: number; r: number; budaklar: { dik: number; boy: number }[]; buyuk: boolean }
export const BUDAK_R = 0.16;          // budağın yarıçapı (kütük yarıçapına oran)
/** Rastgele kütük: ilk ikisinde budak yok; büyük kütük iki vuruş ister; budak bazen tam ortadadır (ortadan vurulmaz, yandan yarılır). */
export function kutukUret(rnd: () => number, sira: number, r: number): Kutuk {
  const aci = 90 + (rnd() - 0.5) * 100;
  const n = sira < 2 ? 0 : sira < 4 ? 1 : 1 + Math.floor(rnd() * 2);
  const budaklar = Array.from({ length: n }, (_, i) => ({ dik: i === 0 && rnd() < 0.5 ? 0 : (rnd() < 0.5 ? -1 : 1) * (0.2 + rnd() * 0.3), boy: (rnd() - 0.5) * 1.1 }));
  return { aci, r, budaklar, buyuk: sira % 3 === 2 };
}
export type YarmaNeden = "kisa" | "aci" | "budak" | "kenar" | "iyi";
/** Bir vuruşun puanı: kütüğü baştan başa geçmeli, lif yönünde olmalı, budağa değmemeli. Ortadan geçen vuruş daha temiz yarar; hızlı vuruş daha iyi. */
export function yarmaPuani(k: Kutuk, merkez: Nokta, a: Nokta, b: Nokta, sureMs: number, ease: number): { q: number; neden: YarmaNeden } {
  const dx = b.x - a.x, dy = b.y - a.y; const len = Math.hypot(dx, dy);
  if (len < k.r * 1.4) return { q: 0, neden: "kisa" };
  const aci = Math.atan2(dy, dx) * 180 / Math.PI;
  const fark = Math.abs(((aci - k.aci) % 180 + 270) % 180 - 90);      // 0–90, yönsüz
  const tol = 22 * ease; if (fark > tol) return { q: 0.1, neden: "aci" };
  // vuruş çizgisinin merkeze dik uzaklığı (yarıçapa oran)
  const nx = -dy / len, ny = dx / len; const off = ((merkez.x - a.x) * nx + (merkez.y - a.y) * ny) / k.r;
  if (Math.abs(off) > 0.6) return { q: 0.1, neden: "kenar" };
  // budak: vuruş çizgisi budağın içinden geçiyor mu (budak kütük koordinatında, lif ekseninde)
  const ar = k.aci * Math.PI / 180; const ux = Math.cos(ar), uy = Math.sin(ar), px = -uy, py = ux;
  for (const bd of k.budaklar) {
    const bx = merkez.x + (ux * bd.boy + px * bd.dik) * k.r, by = merkez.y + (uy * bd.boy + py * bd.dik) * k.r;
    const d = Math.abs((bx - a.x) * nx + (by - a.y) * ny);
    if (d < BUDAK_R * k.r * 1.15) return { q: 0.2, neden: "budak" };
  }
  const yon = 1 - fark / tol; const hiz = clamp01(len / Math.max(1, sureMs) / 1.1); const orta = 1 - Math.abs(off) * 0.5;
  return { q: clamp01((0.45 + 0.55 * yon) * (0.65 + 0.35 * hiz) * orta), neden: "iyi" };
}

/* ---------- iz sürme: çatalda aradığın izi seç ---------- */
export type IzTur = "keci" | "kurt" | "insan" | "karaca" | "kopek";
/** Benzer izler: doğru izin yanında kolay karışanlar. */
export const IZ_BENZER: Record<IzTur, IzTur[]> = { keci: ["karaca", "kurt"], karaca: ["keci", "kopek"], kurt: ["kopek", "keci"], kopek: ["kurt", "karaca"], insan: ["kurt", "keci"] };
/** Bir çatal: kollar ve hangisinin doğru olduğu. İz zamanla siliniyor gibi (taze ve eski izler) zorlaşır. */
export interface Catal { kollar: IzTur[]; dogru: number; taze: boolean }
export function catallar(rnd: () => number, aranan: IzTur, n: number): Catal[] {
  return Array.from({ length: n }, (_, i) => {
    const k = i < 2 ? 2 : 3; const dogru = Math.floor(rnd() * k); const benzer = IZ_BENZER[aranan];
    const kollar = Array.from({ length: k }, (_, j) => j === dogru ? aranan : benzer[(j + i) % benzer.length]);
    return { kollar, dogru, taze: i < n - 2 || rnd() < 0.5 };
  });
}
/** Puan: doğru seçimler, hızla biraz artar; yanlış seçim izi kaybettirir (geri dönmek zaman yer). */
export function izPuani(dogru: number, toplam: number, kalanOran: number): number {
  return clamp01(dogru / Math.max(1, toplam) * (0.85 + 0.15 * clamp01(kalanOran)));
}

/* ---------- yavaş yaklaş: hayvan bakarken kıpırdama ---------- */
export interface Yaklas { yol: number; korku: number; bakiyor: boolean; uyari: boolean; sonraki: number; donus: number; kacti: boolean; t: number }
export const YAKLAS = { hiz: 0.12, uyari: 650, bakma: 1400, korkuEsik: 1, korkuArtis: 0.9, korkuAzal: 0.12, geriKacis: 0.18 };
export const yaklasBasla = (): Yaklas => ({ yol: 0, korku: 0, bakiyor: false, uyari: false, sonraki: 1600, donus: 0, kacti: false, t: 0 });
/** dt ms; ilerliyor: parmak basılı. Hayvan arada başını çevirir (önce kulağı kıpırdar: uyarı). Bakarken ilerlersen korkar; çok korkarsa kaçar ve geri çekilmen gerekir. */
export function yaklasAdim(y: Yaklas, dt: number, ilerliyor: boolean, rnd: () => number, ease: number): Yaklas {
  const n = { ...y, t: y.t + dt };
  if (n.kacti) return n;
  if (!n.bakiyor && !n.uyari && n.t >= n.sonraki) { n.uyari = true; n.donus = n.t + YAKLAS.uyari * Math.min(1.6, ease); }
  if (n.uyari && n.t >= n.donus) { n.uyari = false; n.bakiyor = true; n.donus = n.t + YAKLAS.bakma; }
  if (n.bakiyor && n.t >= n.donus) { n.bakiyor = false; n.sonraki = n.t + 900 + rnd() * 1800 / Math.min(1.6, ease); }
  if (ilerliyor) {
    n.yol = Math.min(1, n.yol + YAKLAS.hiz * dt / 1000);
    if (n.bakiyor) n.korku += YAKLAS.korkuArtis * dt / 1000 / ease;
  } else n.korku = Math.max(0, n.korku - YAKLAS.korkuAzal * dt / 1000);
  if (n.korku >= YAKLAS.korkuEsik) { n.yol = Math.max(0, n.yol - YAKLAS.geriKacis); n.korku = 0.4; }
  return n;
}
/** Puan: ne kadar yaklaştın; ürküttükçe biraz düşer. */
export const yaklasPuani = (y: Yaklas, urkutme: number) => clamp01(y.yol * 1.05 - urkutme * 0.08);

/* ---------- denge: yük kayar, parmağınla düzelt ---------- */
export interface Denge { aci: number; hiz: number; yuk: number; icinde: number; toplam: number; t: number }
export const DENGE = { bolge: 12, sinir: 40, yukArtis: 0.08 };
export const dengeBasla = (): Denge => ({ aci: 0, hiz: 0, yuk: 1, icinde: 0, toplam: 0, t: 0 });
/** el: parmağın ekranın ortasından sapması (−1…1, sola eksi); yük hangi yana kayıyorsa parmak öbür yana. Yük arttıkça kayma güçlenir; rüzgâr (itme) rastgele gelir. */
export function dengeAdim(d: Denge, dt: number, el: number, itme: number, ease: number): Denge {
  const s = dt / 1000; const n = { ...d, t: d.t + dt };
  const devrilme = n.aci * 0.9 * n.yuk;                       // eğim büyüdükçe kendini büyütür
  n.hiz += (devrilme + itme * 30 * n.yuk + el * 120) * s;            // parmak kaymanın tersine: sağa kayıyorsa sola sürükle
  n.hiz *= Math.pow(0.35, s);                                  // sürtünme
  n.aci = Math.max(-DENGE.sinir, Math.min(DENGE.sinir, n.aci + n.hiz * s));
  n.yuk = 1 + DENGE.yukArtis * n.t / 1000 / Math.max(0.8, ease);
  n.toplam += dt; if (Math.abs(n.aci) <= DENGE.bolge * Math.min(1.5, ease)) n.icinde += dt;
  return n;
}
export const dengePuani = (d: Denge, dustu: number) => clamp01(d.icinde / Math.max(1, d.toplam) * 1.1 - dustu * 0.15);
