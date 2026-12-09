// Kadim eşyalar: nadir bulunan, bulununca güçte ani sıçrama yaratan eşyalar.
// Etkileri kalıcıdır ve doğrudan seviyeye eklenir (çalışmanın azalan getirisi işlemez).
import { _t } from "../i18n";
import { CHAPTER_RELICS } from "./chapters";
import { YAN_RELICS } from "./yan-hikaye";

export interface Relic { id: string; name: string; desc: string; boosts: Record<string, number>; source: string; journal?: string[] }
export const RELICS: Record<string, Relic> = {
  kor_tasi: {
    id: "kor_tasi", name: _t("Kadim kor taşı"), source: _t("Akyele'nin ini"),
    desc: _t("Yumruk büyüklüğünde, içinde hiç sönmeyen bir kor. Elinde tutunca nefesin ısınıyor. Annenin defterinde aynı taşın çizimi var."),
    boosts: { ates: 4, mana: 3, nefes: 1 },
  },
  akyele_disi: {
    id: "akyele_disi", name: _t("Akyele'nin dişi"), source: _t("Akyele'nin ini"),
    desc: _t("Sürü başının köpek dişi. Onu yakından görmek kurtların nasıl hareket ettiğini, nereden kırılgan olduklarını gösterdi."),
    boosts: { anatomi_hayvan: 4, analiz: 2 }, journal: ["kurt:boyun", "kurt:burun", "kurt:arka_bacak"],
  },
  olcer_pusulasi: {
    id: "olcer_pusulasi", name: _t("Ölçer pusulası"), source: _t("Keşif"),
    desc: _t("Çamurun içinde pirinç bir pusula. İğnesi kuzeyi değil, ısının çekildiği yeri gösteriyor. Kapağının içinde annenin işareti."),
    boosts: { mekansal: 4, gorus: 2, odak: 1 },
  },
  ardic_koku: {
    id: "ardic_koku", name: _t("Yaşlı ardıç kökü"), source: _t("Meşe korusu"),
    desc: _t("Kendiliğinden kıvrılan bir kök; avuca dolanır, bırakmaz. Sarmaşıkları bağladığını sıkmıyor, yalnızca tutuyor. Yeni büyü: Sarmaşık bağı."),
    boosts: { toprak_buyu: 3, cevresel: 1 },
  },
  kara_tuy: {
    id: "kara_tuy", name: _t("Kara tüy"), source: _t("Uçurumdaki karga yuvası"),
    desc: _t("Sapına küçük bir terazi kazınmış kara bir tüy. Islık çalınca uzaklardan kanat sesleri geliyor; sürünün içinde hep aynı ak kanatlı karga var. Yeni büyü: Karga sürüsü."),
    boosts: { hava_buyu: 3, isitme: 1 },
  },
  pasli_kabza: {
    id: "pasli_kabza", name: _t("Paslı kabza"), source: _t("Geçit yolundaki tabya"),
    desc: _t("Kırık bir kılıçtan kalan paslı kabza. Tutacağının içinde yüz kırk üç çentik var. Yeni büyü: Yerden yükselen kılıçlar."),
    boosts: { toprak_buyu: 2, kilic: 1, ust_govde: 1 },
  },
};
Object.assign(RELICS, CHAPTER_RELICS, YAN_RELICS);
