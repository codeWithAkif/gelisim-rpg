// Editörde karşılığı olmayan ek beceriler; config'e buradan eklenir.
import { _t } from "../i18n";
import type { Attribute } from "../engine/config";

export const EXTRA_ATTRS: Attribute[] = [
  { id: "ilk_yardim", name: _t("İlk yardım"), cat: "bilgi", base: 3, max: 100, learnRate: 1, diminish: 1, decayRate: 0.02, decayFloor: 60,
    desc: _t("Yara sarmayı bilmek. Sargı bezi ve merhem daha çok can verir, uykuda yaralar daha çabuk kapanır. Yara sararak gelişir."),
    transfers: [{ to: "anatomi_insan", w: 0.15 }], derivedTerms: [] },
];
