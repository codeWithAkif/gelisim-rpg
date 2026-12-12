// 10. Ahd (docs/onuncu-ahit.md): oyuncunun kendi ahdi. Ana hikâyeden bağımsız, Taşpınar'da başlayan bir yan dizi.
// Ardıçtepe'ye her gece Karakoncolos iner; aslında yavrularını arayan bir İrbis Ana. Oyuncu onu tekrar tekrar dener,
// her yenilgide bir zayıf noktasını öğrenir (engine/onuncu.ts), sonunda köyle birlikte yener. Ölürken yavrularını sorar.
// Avcılardan kurtarılan dört yavrudan en küçüğünü bir kadim eşya yaşatır (kefaret); ananın son dileği ahdin sözü olur.
// Rünü oyuncu çizer. Görevler "ah_on_" önekiyle Ahitler setindedir. Yalnız tür alır (döngüsel bağımlılık olmasın).
import { _t } from "../i18n";
import type { QuestDef, Npc } from "./world";
import type { Milestone } from "./story";
import type { Scene, Beat } from "./scenes";
import type { GameState } from "../engine/state";

/* ---------- kişi ve yer ---------- */
export const ONUNCU_NPCS: Npc[] = [
  { id: "gulbahar", name: _t("Muhtar Gülbahar"), role: _t("Ardıçtepe'nin muhtarı"), region: "taspinar", giver: "koylu", note: _t("Yaylanın öbür yanındaki küçük köyün muhtarı. Geceleri kapısını üç kez sürgüler.") },
];
export const ONUNCU_NPC_PLACE: Record<string, string> = { gulbahar: "ardictepe" };
export const ONUNCU_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  gulbahar: { name: _t("Muhtar Gülbahar") }, bayram: { name: _t("Avcı Bayram") }, irbis_ana: { name: _t("İrbis Ana") }, ebe: { name: _t("Ebe Saniye") },
};

/* ---------- kadim eşya ---------- */
export const ONUNCU_RELICS = {
  annenin_gozyasi: { id: "annenin_gozyasi", name: _t("Annenin gözyaşı"), source: _t("Ardıçtepe"), desc: _t("Donup taşa dönmüş bir gözyaşı. İçinde dört renk dönüyor; avuçta tutunca uzaktan bir yavru sesi geliyor. Yeni büyü: Yavrular."), boosts: { irade: 3, anatomi_hayvan: 2, stres: 2 } },
};

/* ---------- görevler ---------- */
const Q = (o: QuestDef): QuestDef => o;
export const ONUNCU_QUESTS: QuestDef[] = [
  Q({ id: "ah_on_irbis", after: "ah_on_soylenti", title: _t("Karakoncolos"), giverNpc: "gulbahar", importance: "hayati", night: true, minutes: 90, at: "ardictepe", before: "ah_on_ilk_gece",
    battle: { enemies: ["irbis"], map: "asagi_koy" },
    text: _t("Ardıçtepe'ye her gece Karakoncolos iniyor; ahırların kapısını tırmalıyor, hayvanlara dokunmuyor. Köy kapılarını sürgülüyor. Yenilsen de ölmezsin; köylüler seni içeri çeker. Her denemede onu biraz daha tanırsın."),
    rewards: { money: 6, gains: { anatomi_hayvan: 1, analiz: 0.8, irade: 0.8 }, note: _t("Karakoncolos düştü. Gözünden bir damla yaş aktı, ve yaş yere değmeden dondu.") } }),
  Q({ id: "ah_on_avci", after: "ah_on_irbis", title: _t("Ahırın altı"), giverNpc: "gulbahar", importance: "hayati", night: true, minutes: 90, at: "ardictepe", before: "ah_on_ahir",
    battle: { enemies: ["avcibasi", "avci", "avci"], map: "dehliz" },
    text: _t("Avcı Bayram'ın ahırının altında gizli bir bölme var; İrbis Ana'nın son gördüğü yer. Avcılar silahlı bekliyor. Bu kez köy senin yanında."),
    rewards: { money: 4, gains: { taktik: 0.8, irade: 0.6 }, note: _t("Dört kafes, dört yavru. En küçüğü kıpırdamıyordu.") } }),
  Q({ id: "ah_on_ahit", after: "ah_on_kefaret", title: _t("Onuncu ahit"), giverNpc: "gulbahar", importance: "hayati", minutes: 60, at: "ardictepe", doneText: _t("Ahdi yap"),
    text: _t("Yavrular iyileşti; köy onlara bakmaya söz verdi. Gözyaşı hâlâ avucunda. Defterin boş bir sayfası açık bekliyor."),
    rewards: { relics: ["annenin_gozyasi"], gains: { irade: 1, hafiza: 0.6 }, note: _t("Yavrularıma bak. Onlar da sana bakacak.") } }),
];

/* ---------- hikâye sayfaları ---------- */
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);
/** 10. Ahd'in kapısı: Temür'ün ahitlerinden ONUNCU_ESIK tanesi tamamlandı (oyuncu ahdin ne olduğunu iyice bilir). */
const AHIT_SONLARI = ["ah_tuy_3", "ah_kok_3", "ah_gol_3", "ah_kabza_4", "ah_kurt_3", "ah_civi_2", "ah_dag_3", "ah_kor_3", "ah_sac_2"];
export const ONUNCU_ESIK = 3;
export const onuncuAcik = (s: GameState) => AHIT_SONLARI.filter(q => done(s, q)).length >= ONUNCU_ESIK;
const S = (id: string, after: string, title: string, hint: string, text: string, reached?: (s: GameState) => boolean, scene: string | undefined = id): Milestone =>
  ({ id, side: true, after, title, hint, reached: reached ?? (s => done(s, id)), ...(scene ? { scene } : {}), text });
export const ONUNCU_MILESTONES: Milestone[] = [
  S("ah_on_soylenti", "kivilcim", _t("Yaylanın öbür yanı"), _t("Temür'ün ahitlerinden üçünü tamamla; Hasan sana bir söylenti anlatacak."),
    _t("Hasan yaylanın öbür yanındaki Ardıçtepe'den haber getirdi: köye her gece Karakoncolos iniyor, ahırları yokluyor, kimseyi yemiyor."), onuncuAcik),
  S("ah_on_irbis", "ah_on_soylenti", _t("Ardıçtepe'nin geceleri"),   /* başlık sırrı vermesin: ana olduğu yenilince öğrenilir */ _t("Ardıçtepe'de Karakoncolos'u yen (Gülbahar). Her yenilgi bir zayıf noktasını öğretir."),
    _t("Karakoncolos bir İrbis Ana'ymış. Ölürken zihnime bir ses düştü: yavrularını köyün avcıları kaçırmış, satacaklarmış. O yalnızca onları arıyormuş."), undefined, "ah_on_gozyasi"),
  S("ah_on_avci", "ah_on_irbis", _t("Dört kafes"), _t("Ahırın altındaki avcılarla dövüş (Gülbahar)."),
    _t("Avcı Bayram'ın ahırının altında dört yavru bulduk; en küçüğü avcının okuyla yaralıydı ve ölüyordu. Ebe Saniye: \"Bunu ancak eski bir güç tutar.\""), undefined, "ah_on_yavrular"),
  S("ah_on_kefaret", "ah_on_avci", _t("Kefaret"), _t("En küçük yavruyu yaşatmak için bir kadim eşyanı ver."),
    _t("Anneyi biz öldürdük; yavrular bize bir şey borçlu değil. Bir kadim eşyamı yaranın üstüne koydum; eski ahdini son kez tuttu ve sustu. Yavru yaşıyor."),
    s => s.story.flags.ah_on_kefaret !== undefined),
  S("ah_on_ahit", "ah_on_kefaret", _t("Onuncu ahit"), _t("Ardıçtepe'de ahdi yap ve rününü kendin çiz (Gülbahar)."),
    _t("Ananın son dileği ahdin sözü oldu: \"Yavrularıma bak. Onlar da sana bakacak.\" Köy yavrulara bakıyor; rünü ben çizdim. Yavrular büyüdükçe büyüm de güçleniyor.")),
];

/* ---------- sahneler ---------- */
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });
const ses = (id: string, vol: number): Beat => ({ t: "ses", layers: [{ id, vol }] });
const gor = (art: string, gece = false): Beat => ({ t: "gorsel", art, gece });
const sc = (id: string, beats: Beat[]): [string, Scene] => [id, { id, beats }];
/** Ahit sahnesinde hangi eşyanın verildiği (kefaret_<eşya> bayrağı). */
const VERILEN: [string, string][] = [
  ["kara_tuy", _t("Kargalar artık gelmiyor; ama sabahları pencerenin pervazında bir tüy buluyorum.")],
  ["ardic_koku", _t("Avucum artık boş; ama korudan geçerken dallar hâlâ bana doğru eğiliyor.")],
  ["gol_tasi", _t("Göl taşı kurudu; dere kenarında o şarkıyı artık duymuyorum.")],
  ["pasli_kabza", _t("Kılıçlar bir daha kalkmadı; geçide her uğrayışımda toprağa bir selam bırakıyorum.")],
  ["kurt_disi", _t("Sürü artık gelmiyor; ama geceleri uzaktan, küçük bir gölgenin uluması duyuluyor.")],
  ["gok_civisi", _t("Gök artık bana gülmüyor; ama fırtınalı gecelerde yıldırım evimin uzağına düşüyor.")],
  ["dag_yuregi", _t("Dağ yüreği soğudu; en küçük yavrunun kalbi onun ritmiyle atıyor.")],
  ["ilk_kor", _t("İlk kor söndü; en küçük yavrunun tüyleri hep biraz sıcak.")],
  ["ilgin_sac_teli", _t("Kuzeyden gelen şarkı artık bana dönmüyor; ama en küçük yavru o ninniyi mırıldanıyor.")],
];

export const ONUNCU_SCENES: Record<string, Scene> = Object.fromEntries([
  sc("ah_on_soylenti", [
    ses("ruzgar", 0.5), gor("yer_yayla", true),
    soz("hasan", _t("Yaylanın öbür yanında Ardıçtepe diye bir köy var. On beş hane. Geceleri kapılarını üç kez sürgülüyorlar.")),
    soz("hasan", _t("Karakoncolos iniyormuş. Kış geceleri kapı kapı dolaşan, cevap vermeyeni götüren cin. Ninem öyle anlatırdı.")),
    soz("sen", _t("Kimi götürmüş?")),
    soz("hasan", _t("Kimseyi. Tuhaf olan da bu. Ahırları tırmalıyor, kapıları yokluyor, sonra gidiyor. Bir koyun bile eksilmemiş.")),
    m(_t("Hasan sustu, yaylanın karanlık sırtına baktı. Rüzgâr dönünce uzaktan, çok uzaktan bir ses geldi; ne kurda benziyordu ne köpeğe.")),
    m(_t("Bir ahdin ne olduğunu artık biliyordum: iki taraf da bir şey verir. Ama o gece bunu düşünmedim. Yalnızca o sesi düşündüm."), true),
  ]),
  sc("ah_on_ilk_gece", [
    ses("gece", 0.5), gor("yer_ardictepe", true),
    { t: "tek", id: "olay_surgu", vol: 0.7 },
    m(_t("Ardıçtepe karanlıktı; tek bir pencere bile yanmıyordu. Muhtar Gülbahar kapısını üç kez sürgüledikten sonra beni içeri aldı.")),
    soz("gulbahar", _t("Gece yarısı gelir. Kocaman. Gözleri iki kor. Avcılarımız bile çıkmıyor artık, yay tutan elleri titriyor.")),
    soz("gulbahar", _t("Sen yabancısın, seni tanımaz. Belki dinler. Belki de dinlemez.")),
    { t: "tek", id: "olay_kar_ayak", vol: 0.7 },
    { t: "bekle", ms: 1800 },
    { t: "tek", id: "olay_kapi_gicirti", vol: 0.55 },
    m(_t("Gece yarısı karın üstünde ayak sesleri duydum; ağır, yumuşak, acele etmeyen. Sonra bir ahır kapısı gıcırdadı.")),
    m(_t("Pencereden baktım: gümüş tüylü, uzun kuyruklu, bir atın boyunda bir yırtıcı, burnunu bir ahırın eşiğine dayamış, kokluyordu.")),
    m(_t("Başını kaldırıp bana baktı. Gözlerinde öfke yoktu. Acele vardı."), true),
  ]),
  sc("ah_on_gozyasi", [
    ses("gece", 0.3), gor("yer_ardictepe", true),
    { t: "tek", id: "olay_nefes", vol: 0.6 },
    m(_t("Karakoncolos dizlerinin üstüne çöktü; köylülerin dirgenleri hâlâ havadaydı, ama kimse vurmadı. Nefesi karın üstünde buhar olup yükseliyordu.")),
    m(_t("Başını Avcı Bayram'ın ahırına çevirdi ve bir kez, çok alçak, bir anne kedinin yavrusunu çağırdığı gibi seslendi.")),
    { t: "gorsel", art: null }, { t: "bekle", ms: 800 },
    m(_t("Zihnime bir ses düştü; kelimesiz, ama anlaşılır. Karanlık bir ahır. Demir kafesler. Dört küçük ses. Bir adam gülüyor: ovada iyi para eder.")),
    soz("irbis_ana", _t("Yavrularım. Onları arıyordum. Kimseyi yemedim. Yalnızca arıyordum.")),
    gor("yer_ardictepe", true),
    m(_t("Gözünden bir damla yaş aktı; yaş yere değmeden dondu, avucuma düştü ve taşa döndü. İçinde dört renk dönüyordu.")),
    m(_t("Öldüğünde canavar değildi. Gümüş tüylü, kürkünde dört rengin izi olan, yorgun bir anneydi."), true),
    soz("gulbahar", _t("Biz ne yaptık?")),
    m(_t("Kimse cevap vermedi. Köylülerin hepsi Bayram'ın ahırına bakıyordu; Bayram ise orada değildi.")),
  ]),
  sc("ah_on_ahir", [
    ses("gece", 0.4), gor("yer_ardictepe", true),
    { t: "tek", id: "olay_yay_gerilme", vol: 0.7 },
    m(_t("Bayram'ın ahırının samanlarının altında bir kapak vardı. Kapağı kaldırınca aşağıdan bir yavru sesi geldi, sonra bir yay gerildi.")),
    soz("bayram", _t("Bu köy benim avımla kış geçiriyor, Gülbahar. Ovada bir yavrunun kürkü bir yıllık ekmek.")),
    soz("gulbahar", _t("Anasını kapımıza sen getirdin. Bir yıl boyunca her gece.")),
    m(_t("Arkamda köylüler birer birer ahıra girdi; ellerinde dirgen, meşale, tırpan. Bu kez Karakoncolos için değil.")),
  ]),
  sc("ah_on_yavrular", [
    ses("gece", 0.3), gor("yer_ardictepe", true),
    m(_t("Dört kafes, dört yavru. Biri kafesinin demirini ısıtmış, kıvılcımlar saçıyordu; biri demiri buzla kaplamıştı.")),
    m(_t("Biri kafesinin dibine taş yığmış, üstüne çıkmıştı.")),
    m(_t("Dördüncüsü en küçükleriydi; köşede kıpırdamıyordu, tüyleri arada bir çıtırdıyordu. Böğründe kırık bir okun ucu.")),
    soz("ebe", _t("Çok kan kaybetmiş. Ot, sargı, dua, hiçbiri tutmaz. Bunu ancak eski bir güç tutar.")),
    m(_t("Temür'ün ahitlerinde karşı taraf hep kurtarılmıştı; ahit, kurtarılanın teşekkürüydü. Ben anneyi kurtarmadım. Öldürdüm.")),
    m(_t("Yavrular bana bir şey borçlu değildi. Borçlu olan bendim. Ana hayatını ve gözyaşını vermişti; şimdi sıra bendeydi."), true),
  ]),
  sc("ah_on_kefaret", [
    ses("gece", 0.2), gor("yer_ardictepe", true),
    m(_t("En küçük yavru gözlerini açtı ve emmek için bir şey aradı; Gülbahar ona bir tas süt getirdi, köyün çocukları da kapıya doluştu.")),
    m(_t("Eski bir dostum vardı, şimdi yok. Ama bir yavru nefes alıyordu."), true),
  ]),
  sc("ah_on_ahit", [
    ses("ruzgar", 0.3), gor("yer_ardictepe"),
    m(_t("İrbis Ana'yı köyün üstündeki ardıçların arasına gömdük; Bayram'ı köy ovaya sürdü, kafesleri de demirciye verip eritti.")),
    soz("gulbahar", _t("Yavrulara biz bakacağız. Her kış. Anasına borcumuz var.")),
    m(_t("Gözyaşını avucumda tutunca zihnime son bir kez o ses düştü; artık acele etmiyordu.")),
    soz("irbis_ana", _t("Yavrularıma bak. Onlar da sana bakacak.")),
    m(_t("Defterim kendiliğinden açıldı, boş bir sayfaya. Annemin işaretleri değil; bu sayfaya ben ne çizersem o olacaktı."), true),
    ...VERILEN.map(([r, t]): Beat => ({ t: "eger", bayrak: "kefaret_" + r, beats: [m(t)] })),
  ]),
]);
