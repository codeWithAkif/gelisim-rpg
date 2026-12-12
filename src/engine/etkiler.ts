// Oyuncunun savaştaki durum etkileri (kanama, yanma, savunma, yorgunluk): dört savaş sahnesi (altıgen savaş, barikat,
// nöbet, harabe) sağ üstte aynı listeyi gösterir. Kural tek yerde: hangi etkinin ne dediği burada; DOM yok.
import { _t } from "../i18n";
import { KANAMA } from "./curve";

export type EtkiId = "kanama" | "yaniyor" | "savunma" | "yorgun" | "yuksek" | "ok" | "kusatma";
export interface Etki { id: EtkiId; ad: string; deger?: string; not: string; kotu: boolean }
export interface EtkiGirdi {
  /** kalan kanama payı (her pay 1 can götürür) */ kanama?: number;
  /** altıgen savaş tur sayar, gerçek zamanlı sahneler saniye */ turla?: boolean;
  /** ateş şeridinin içinde mi */ yaniyor?: boolean;
  /** değnekle savunmada mı (altıgen savaş) */ savunma?: boolean;
  /** oyuncunun enerjisi; YORGUN altında savaşta zayıf düşer */ enerji?: number;
  /** nöbet: toprak yavrusu kuleyi yükseltti, kalan saniye */ yuksek?: number;
  /** nöbet: kulenin ok stoğu (yay yoksa verilmez) */ ok?: number;
  /** dibine (yakın dövüş menziline) gelmiş düşman sayısı */ dipte?: number;
}
/** Bu kadar ya da daha az ok kalınca uyarı çıkar. */
export const OK_AZ = 5;
/** Bu enerjinin altında savaşta yorgunsun (combat.ts: isabetin düşer, kurt daha kolay ısırır). */
export const YORGUN = 25;
export function oyuncuEtkileri(g: EtkiGirdi): Etki[] {
  const out: Etki[] = [];
  const k = Math.max(0, Math.ceil(g.kanama ?? 0));
  if (k > 0) out.push({ id: "kanama", ad: _t("Kanama"), deger: `−${k}`, kotu: true,
    not: g.turla ? _t`Her tur 1 can; ${k} tur sürer. Zırh kanamayı keser.` : _t`Her ${KANAMA.saniye} saniyede 1 can; ${k} kez daha. Zırh kanamayı keser.` });
  if (g.yaniyor) out.push({ id: "yaniyor", ad: _t("Yanıyor"), kotu: true, not: _t("Ateşin içindesin: çık, yoksa can gider.") });
  if (g.savunma) out.push({ id: "savunma", ad: _t("Savunmada"), kotu: false, not: _t("Bu tur kurdun isabeti düşük, hasarı 1 az.") });
  if (g.enerji !== undefined && g.enerji < YORGUN) out.push({ id: "yorgun", ad: _t("Yorgun"), kotu: true, not: _t("Enerjin düşük: vuruşun daha sık ıskalar, kurt daha kolay ısırır.") });
  if ((g.dipte ?? 0) > 0) out.push({ id: "kusatma", ad: _t("Kuşatıldın"), deger: String(g.dipte), kotu: true, not: _t`${g.dipte} düşman dibine dayandı: her biri can götürür. Eldeki silahla en yakınına vurursun.` });
  if (g.ok !== undefined && g.ok <= 0) out.push({ id: "ok", ad: _t("Ok bitti"), kotu: true, not: _t("Yalnız dibine gelene vurabilirsin; köyden ok gelmesini bekle.") });
  else if (g.ok !== undefined && g.ok <= OK_AZ) out.push({ id: "ok", ad: _t("Ok azaldı"), deger: String(g.ok), kotu: true, not: _t`${g.ok} ok kaldı; köyden biri yenisini getirecek.` });
  if ((g.yuksek ?? 0) > 0) out.push({ id: "yuksek", ad: _t("Yüksekte"), deger: _t`${Math.ceil(g.yuksek!)} sn`, kotu: false, not: _t("Toprak yavrusu kuleyi yükseltti: menzilin arttı.") });
  return out;
}
