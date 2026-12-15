// Yolda karşına çıkabilecekler. Her olayın koşulu, ağırlığı ve seçenekleri var;
// sonuçları engine/journey.ts uygular.
import { _t } from "../i18n";
export interface TravelEventDef {
  id: string; title: string; text: string; weight: number;
  when?: { patika?: boolean; night?: boolean; minMinutes?: number; notIn?: string[]; ozel?: boolean };
  choices: { id: string; label: string; need?: string }[];
}
export const TRAVEL_EVENTS: TravelEventDef[] = [
  { id: "kenevir", title: _t("Yol kenarında kenevir"), weight: 3, text: _t("Yol kenarında kendiliğinden bitmiş kenevir var. Biraz uğraşırsan ip yapacak kadar lif çıkar."),
    choices: [{ id: "topla", label: _t("Topla (15 dk)") }, { id: "gec", label: _t("Geç") }] },
  { id: "elma", title: _t("Yaban elması"), weight: 3, text: _t("Yamaçta dalları eğilmiş küçük bir yaban elması ağacı."),
    choices: [{ id: "topla", label: _t("Topla (10 dk)") }, { id: "gec", label: _t("Geç") }] },
  { id: "bakir", title: _t("Yerde bakırlar"), weight: 2, text: _t("Toprağın içinde parlayan üç bakır. Birinin kesesinden düşmüş olmalı."),
    choices: [{ id: "al", label: _t("Cebine koy") }, { id: "teslim", label: _t("Muhtara götürmek üzere ayır") }] },
  { id: "kurt", title: _t("Yolu kesen kurt"), weight: 2, when: { patika: true }, text: _t("Çalılığın arasından bir kurt çıktı; dişlerini gösteriyor, yolu kesmiş."),
    choices: [{ id: "savas", label: _t("Savaş") }, { id: "geri", label: _t("Gözünü ayırmadan yavaşça geri çekil") }, { id: "ates", label: _t("Avucunda ateş yak"), need: "ates" }] },
  { id: "yasli", title: _t("Yükü ağır bir yaşlı"), weight: 2, text: _t("Sırtında odun taşıyan yaşlı bir kadın soluklanıyor. Yolu senin gittiğin yöne."),
    choices: [{ id: "yardim", label: _t("Yükünü taşı (+20 dk)") }, { id: "gec", label: _t("Selam verip geç") }] },
  { id: "satici", title: _t("Seyyar satıcı"), weight: 1, text: _t("Eşeğine yüklenmiş heybelerle bir satıcı. Pazardan ucuza mal veriyor."),
    choices: [{ id: "ip", label: _t("İp al (1 bakır)") }, { id: "deri", label: _t("Deri al (2 bakır)") }, { id: "gec", label: _t("Teşekkür et") }] },
  { id: "iz", title: _t("Taze izler"), weight: 2, when: { patika: true }, text: _t("Çamurda taze pençe izleri; yön değiştirip çalılığa girmişler."),
    choices: [{ id: "incele", label: _t("Diz çöküp incele (+10 dk)") }, { id: "gec", label: _t("Geç") }] },
  { id: "saganak", title: _t("Ani sağanak"), weight: 2, when: { minMinutes: 20 }, text: _t("Bulutlar bir anda kapandı; iri damlalar düşmeye başladı."),
    choices: [{ id: "sigin", label: _t("Ağacın altına sığın (+20 dk)") }, { id: "devam", label: _t("Islanarak devam et") }] },
  { id: "suru", title: _t("Karanlıkta parlayan gözler"), weight: 3, when: { night: true }, text: _t("Yolun iki yanında, çalıların arasında gözler parlıyor. Bir değil, birkaç tane. Sürü seni çoktan kokladı."),
    choices: [{ id: "savas", label: _t("Karşıla") }, { id: "ates", label: _t("Avucunda ateş yak"), need: "ates" }] },
  { id: "tokez", title: _t("Taşlı yokuş"), weight: 2, when: { patika: true }, text: _t("Yokuş gevşek taşlarla dolu. Bir taş ayağının altından kaydı."),
    choices: [{ id: "devam", label: _t("Dengeni bul") }] },
  { id: "kervan_pusu", title: _t("Kervana pusu"), weight: 0, when: { ozel: true }, text: _t("Yolun iki yanındaki kayalardan adamlar indi; ilk arabanın atını tuttular. Haydutlar yükü istiyor."),
    choices: [{ id: "savas", label: _t("Kervanı savun") }, { id: "kac", label: _t("Atları kamçıla, geçide kaç") }, { id: "birak", label: _t("Bir arabayı bırak, ötekileri kaçır") }] },
];
