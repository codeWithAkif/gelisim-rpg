// Açılış kavgası: dağ yolunda, akşam sisinde kurtlar. Oyunun ilk dakikası; kazanılmaz.
// Oyuncu elindeki tek şeyle, çobanın değneğiyle dövüşür: atılan kurttan yana kaçar, açık parlayınca vurur.
// İyi oynayan daha çok kurdu geri püskürtür, kötü oynayan daha erken düşer; sonuç aynı: kurtlar seni yere serer,
// ama yemez (docs/hikaye-omurgasi.md: kurtlar oyuncunun borcunun peşinde). Hareketler savaştakilerle aynı
// (ui/gesture-view.ts dodgePrompt, slashPrompt); burada yalnız sıra, nefes ve satırlar durur. Çizim: ui/ilk-kavga-view.ts.
import { _t } from "../i18n";

/** Bir adım: "kac" atılan kurttan yana kaç (from: kurdun geldiği yön, derece), "vur" açığı kes. katil: bu adımda sisten bir kurt daha çıkar. */
export type KavgaAdim = { k: "kac"; from: number; katil?: boolean } | { k: "vur"; katil?: boolean };
/** Sıra sabittir: her oyuncu aynı kavgayı görür (ilk dakika öğreticidir). Son adım arkadan gelen kurttur. */
export const KAVGA: KavgaAdim[] = [
  { k: "kac", from: 200 },
  { k: "vur" },
  { k: "kac", from: 340, katil: true },
  { k: "vur" },
  { k: "kac", from: 160 },
  { k: "vur", katil: true },
  { k: "kac", from: 20 },
  { k: "kac", from: 270 },
];
/** Kaçamayınca giden nefes (1'den başlar). Dört tam ısırık düşürür. */
export const ISIRIK = 0.3;
/** Kalite eşiği: bundan iyisi başarılı sayılır (gesture-view'deki "İyi" sınırı). */
export const BASARI = 0.55;

export interface Kavga { i: number; nefes: number; kurt: number; geri: number; isirik: number; bitti: boolean }
export const kavgaBaslat = (): Kavga => ({ i: 0, nefes: 1, kurt: 1, geri: 0, isirik: 0, bitti: false });
export const siradaki = (k: Kavga): KavgaAdim | undefined => k.bitti ? undefined : KAVGA[k.i];
/** Hareketin türü ilk kez geliyorsa oyun durur ve el gösterimi çıkar (ilk kaçış, ilk vuruş). */
export const gosterimVar = (k: Kavga): boolean => { const a = siradaki(k); return !!a && KAVGA.findIndex(b => b.k === a.k) === k.i; };
/** Adımdan önce çıkan kısa satır (yeni kurt geldiyse onu söyler). */
export function onceSatir(k: Kavga): string | undefined {
  const a = siradaki(k); if (!a) return undefined;
  if (a.katil) return k.kurt >= 2 ? _t("Sisin içinden üçüncüsü çıktı.") : _t("Sisin içinden bir kurt daha çıktı.");
  return undefined;
}
/** Bir hareketin sonucunu işler (q: 0–1, ui'nin döndürdüğü kalite) ve olanı anlatan satırı döndürür. */
export function kavgaIsle(k: Kavga, q: number): string {
  const a = siradaki(k); if (!a) return "";
  if (a.katil) k.kurt++;
  let satir: string;
  if (a.k === "kac") {
    if (q >= BASARI) satir = _t("Yana atıldım. Dişleri boşa kapandı.");
    else if (q > 0) { k.nefes -= ISIRIK / 2; satir = _t("Son anda kaçtım. Dişleri yenimi yırttı."); }
    else { k.nefes -= ISIRIK; k.isirik++; satir = k.isirik === 1 ? _t("Kolumu ısırdı. Isırık yanmadı; dondu.") : _t("Yine ısırdı. Kolumu hissetmiyorum."); }
  } else {
    if (q >= BASARI) { k.geri++; satir = k.geri === 1 ? _t("Değnek başına indi. Kurt sendeledi, geri çekildi.") : _t("Birini daha geri püskürttüm. Gitmediler; çevremde dönüyorlar."); }
    else satir = _t("Değnek boşa savruldu.");
  }
  k.i++;
  if (k.nefes <= 0.001 || k.i >= KAVGA.length) k.bitti = true;
  return satir;
}
/** Kavganın son satırı: ne kadar dayandığını söyler. Sonuç hep aynıdır: düşersin. */
export function sonSatir(k: Kavga): string {
  if (k.nefes <= 0.001) return _t("Dizlerim boşaldı. Değneği kaldıracak gücüm kalmadı.");
  if (k.geri >= 2) return _t("Hepsini geri püskürttüm. Hiçbiri gitmedi. Sonuncusu arkamdan geldi.");
  return _t("Sonuncusu arkamdan geldi.");
}
/** Kayda giden iz: kaç kurdu geri püskürttün, kaç kez ısırıldın. */
export const kavgaIz = (k: Kavga) => ({ acilis_geri: k.geri, acilis_isirik: k.isirik });
