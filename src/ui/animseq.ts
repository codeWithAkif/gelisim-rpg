// Sekanslı animasyonlar: Gifer paketinden gelen ızgaralı sayfa + kare sırası ve süreleri (src/content/anim-sekanslar.json, 0-tabanlı).
// Saf mantık (DOM yok): zaman → hangi sayfanın hangi karesi. Durma animasyonları kahramanın duruşunda rastgele aralıkla oynar.
import SEKANS from "../content/anim-sekanslar.json";

export interface Sekans { sayfa: string; izgara: [number, number]; kareler: { k: number; ms: number }[]; tur?: string; dongu?: { bas: number; son: number; tekrar: [number, number] } }
const KAYIT = SEKANS as unknown as Record<string, Sekans>;
/** Kahramanın ayakta dururken oynattığı sekanslar (kayıtta olanlar). */
export const DURMA_SEKANSLARI = () => Object.keys(KAYIT).filter(k => k.startsWith("kahraman_durus_"));
export const sekansVar = (id: string) => !!KAYIT[id];
/** Bu sayfalar bir hücreyi gövde %80 boyunda ve ayağı %85'te çizer (Gifer profili); durağan duruş resminin boyuna göre büyütme çarpanı. */
export const SEKANS_OLCEK = 1.25;
/** Tekrar bloğu `tekrar` kez oynatılmış hâliyle kare listesi: [önce] + [döngü]×tekrar + [sonra]. */
export function oynatmaListesi(id: string, tekrar: number): { k: number; ms: number }[] {
  const s = KAYIT[id]; if (!s) return [];
  const d = s.dongu; if (!d || tekrar < 1) return [...s.kareler];
  return [...s.kareler.slice(0, d.bas), ...Array.from({ length: tekrar }, () => s.kareler.slice(d.bas, d.son + 1)).flat(), ...s.kareler.slice(d.son + 1)];
}
export const sekansSuresi = (id: string, tekrar: number) => oynatmaListesi(id, tekrar).reduce((a, f) => a + f.ms, 0);
/** t ms sonra gösterilecek kare; süre dolduysa null. sayfa: görsel anahtarı (".webp" yok). */
export function sekansKaresi(id: string, t: number, tekrar: number): { sayfa: string; kare: number; cols: number; rows: number } | null {
  const s = KAYIT[id]; if (!s || t < 0) return null; let acc = 0;
  for (const f of oynatmaListesi(id, tekrar)) { acc += f.ms; if (t < acc) return { sayfa: s.sayfa.replace(/\.webp$/, ""), kare: f.k, cols: s.izgara[0], rows: s.izgara[1] }; }
  return null;
}
/** Rastgele tekrar sayısı (`tekrar` aralığında); rng 0..1. */
export const rastgeleTekrar = (id: string, rng: number) => { const t = KAYIT[id]?.dongu?.tekrar; return t ? t[0] + Math.floor(rng * (t[1] - t[0] + 1)) : 1; };
