// Kadim çağrılar: element sayfasıyla değil, kadim bir eşyayı bulunca öğrenilen büyüler.
// Editörde karşılıkları yok; config'e buradan eklenir. Kaynak element yalnızca çizilecek işareti
// ve ortam etkisini belirler; büyüyü bilmek için eşya gerekir (RELIC_SPELLS).
import { _t } from "../i18n";
import type { Spell } from "../engine/config";
import type { BuyuTuru } from "./synthesis";

export const EXTRA_SPELLS: Spell[] = [
  { id: "sarmasik", name: _t("Sarmaşık bağı"), mastery: "toprak_buyu", minMastery: 0, manaCost: 10, castTime: 1.5, range: 20, area: 5, damage: 4, duration: 0, focusNeed: 12,
    effect: _t("Yerden sarmaşıklar fışkırır; hedefi yere bağlar, bir süre kıpırdayamaz."), sources: [{ id: "el_toprak", amount: 1 }] },
  { id: "karga_surusu", name: _t("Karga sürüsü"), mastery: "hava_buyu", minMastery: 0, manaCost: 14, castTime: 2, range: 30, area: 5, damage: 10, duration: 0, focusNeed: 15,
    effect: _t("Kara bir sürü çağırırsın; gözlerini gagalar, saldırıları boşa gider."), sources: [{ id: "el_hava", amount: 1 }] },
  { id: "yer_kiliclari", name: _t("Yerden yükselen kılıçlar"), mastery: "toprak_buyu", minMastery: 3, manaCost: 18, castTime: 2, range: 15, area: 5, damage: 22, duration: 0, focusNeed: 20,
    effect: _t("Toprak demir gibi sertleşip kılıç olur; vurduğunu havaya fırlatır, sersemletir."), sources: [{ id: "el_toprak", amount: 1 }] },
  // Ahit büyüleri (docs/ahitler.md): her biri ilk Ölçer Temür'ün bir ahdinin nişanıyla gelir; sonlara doğru iki element birleşir.
  { id: "gol_uyanisi", name: _t("Göl uyanışı"), mastery: "su_buyu", minMastery: 0, manaCost: 16, castTime: 1.8, range: 22, area: 6, damage: 20, duration: 0, focusNeed: 16,
    effect: _t("Hedefin altından bir su sütunu fışkırır; onu havaya kaldırıp çevresindekilerin üstüne savurur."), sources: [{ id: "el_su", amount: 1 }] },
  { id: "suru_hucumu", name: _t("Sürü hücumu"), mastery: "toprak_buyu", minMastery: 0, manaCost: 20, castTime: 2, range: 26, area: 6, damage: 24, duration: 0, focusNeed: 18,
    effect: _t("Sisin içinden hayalet kurtlar sıra hâlinde koşar; yollarındakileri devirip geçer."), sources: [{ id: "el_toprak", amount: 1 }, { id: "el_hava", amount: 1 }] },
  { id: "firtina_yagmuru", name: _t("Fırtına yağmuru"), mastery: "simsek_buyu", minMastery: 0, manaCost: 26, castTime: 2.2, range: 30, area: 10, damage: 30, duration: 0, focusNeed: 22,
    effect: _t("Alana yıldırım yağar; ıslak düşmana sekerek geçer."), sources: [{ id: "el_simsek", amount: 1 }, { id: "el_hava", amount: 1 }] },
  { id: "dagin_ofkesi", name: _t("Dağın öfkesi"), mastery: "toprak_buyu", minMastery: 0, manaCost: 24, castTime: 2, range: 18, area: 5, damage: 32, duration: 0, focusNeed: 20,
    effect: _t("Yer yarılır, yarıktan kor akar; üstündekini yakar ve sersemletir."), sources: [{ id: "el_toprak", amount: 1 }, { id: "el_ates", amount: 1 }] },
  { id: "ahdin_alevi", name: _t("Ahdin alevi"), mastery: "ates", minMastery: 0, manaCost: 30, castTime: 2.2, range: 20, area: 8, damage: 36, duration: 0, focusNeed: 24,
    effect: _t("Büyük bir alev halkası yükselir; yalnızca düşmanı yakar, çünkü ateş yalnız kendisine verileni yakar."), sources: [{ id: "el_ates", amount: 1 }] },
  { id: "kis_ninnisi", name: _t("Kış ninnisi"), mastery: "ayaz_buyu", minMastery: 0, manaCost: 28, castTime: 2.4, range: 30, area: 12, damage: 14, duration: 0, focusNeed: 22,
    effect: _t("Alandaki her şey yavaşlar, sonra donar; uzaktan kısa bir şarkı duyulur."), sources: [{ id: "el_ayaz", amount: 1 }, { id: "el_hava", amount: 1 }] },
  { id: "olculmez", name: _t("Ölçülmez"), mastery: "simsek_buyu", minMastery: 0, manaCost: 40, castTime: 2.6, range: 30, area: 10, damage: 45, duration: 0, focusNeed: 28,
    effect: _t("Bütün elementler aynı anda çıkar: yakar, dondurur, sersemletir, sıçrar. Nasıl çalıştığı ölçülemiyor."),
    sources: [{ id: "el_ates", amount: 1 }, { id: "el_su", amount: 1 }, { id: "el_toprak", amount: 1 }, { id: "el_hava", amount: 1 }, { id: "el_simsek", amount: 1 }] },
  // 10. Ahd (docs/onuncu-ahit.md): işaretini oyuncu kendisi çizer (engine/onuncu.ts KENDI_RUN). Bedelsiz; gücü yavrular büyüdükçe artar.
  { id: "yavrular", name: _t("Yavrular"), mastery: "irade", minMastery: 0, manaCost: 0, castTime: 1.6, range: 25, area: 5, damage: 30, duration: 0, focusNeed: 14,
    effect: _t("İrbis Ana'nın yavruları gelir; her biri kendi elementiyle saldırır, ikisi birlikte gelince büyüleri birleşir."), sources: [{ id: "kendi_run", amount: 1 }] },
];
/** Büyü → onu öğreten kadim eşya. */
export const RELIC_SPELLS: Record<string, string> = { sarmasik: "ardic_koku", karga_surusu: "kara_tuy", yer_kiliclari: "pasli_kabza",
  gol_uyanisi: "gol_tasi", suru_hucumu: "kurt_disi", firtina_yagmuru: "gok_civisi", dagin_ofkesi: "dag_yuregi", ahdin_alevi: "ilk_kor", kis_ninnisi: "ilgin_sac_teli", olculmez: "bos_sayfa", yavrular: "annenin_gozyasi" };
/** Kadim büyülerin nöbet ve harabe karşılığı (tür, hasar çarpanı, yarıçap, dolma süresi). İki sahne de buradan okur. */
export const KADIM_KIND: Record<string, { kind: BuyuTuru; mul: number; r: number; cd: number }> = {
  sarmasik: { kind: "sarmasik", mul: 0.6, r: 18, cd: 14 }, karga_surusu: { kind: "karga", mul: 0.5, r: 26, cd: 20 }, yer_kiliclari: { kind: "kilic", mul: 4, r: 5, cd: 16 },
  gol_uyanisi: { kind: "su", mul: 3.2, r: 16, cd: 16 }, suru_hucumu: { kind: "ruzgar", mul: 3.5, r: 20, cd: 18 }, firtina_yagmuru: { kind: "simsek", mul: 5, r: 22, cd: 24 },
  dagin_ofkesi: { kind: "ates", mul: 5, r: 16, cd: 20 }, ahdin_alevi: { kind: "ates", mul: 6, r: 22, cd: 26 }, kis_ninnisi: { kind: "buz", mul: 1.5, r: 26, cd: 22 },
  olculmez: { kind: "simsek", mul: 6.5, r: 24, cd: 30 },
  yavrular: { kind: "kaya", mul: 3, r: 18, cd: 20 },   // nöbet ve harabe her atışta yavruların parçalarını ayrı ayrı salar (engine/onuncu.ts yavruPlan)
};
