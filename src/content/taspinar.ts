// Taşpınar akışı (Bölüm 1, 25 görev): köylüler tek hikâyede buluşur (Lonca'nın sayımcısı); büyü 17. görevde. Günler enerji bitince uyumakla kendiliğinden geçer; gün kilidi yok.
// Bu dosya yalnız tür alır (world.ts içe aktarır); döngüsel bağımlılık olmasın.
import { _t } from "../i18n";
import type { QuestDef, Npc } from "./world";
import type { MiniKind } from "../engine/timing";

/** Görev → mini oyun (oynanınca puan 0–1 gelir; kazanç %60–%140 arası ölçeklenir). beceri: oyunun zorluğunu belirleyen özellik. */
export interface Oyun { kind: MiniKind; ad: string; beceri: string; tema?: string }   // tema: aynı kural, işe uyan görünüm (ui/minigame.ts)
export const TASPINAR_OYUN: Record<string, Oyun> = {
  mesaj: { kind: "kosu", ad: _t("Köye iniş"), beceri: "kardiyo" },
  agil_nobet: { kind: "mum", ad: _t("Nöbet sabrı"), beceri: "odak" },
  annenin_izi: { kind: "hafiza", ad: _t("Sandığın deseni"), beceri: "hafiza" },
  t_firin: { kind: "odun", ad: _t("Dal kes"), beceri: "ust_govde", tema: "dal" },
  t_degirmen: { kind: "ocak", ad: _t("Oluğun buzunu kır"), beceri: "ust_govde", tema: "buz" },
  t_demir: { kind: "ocak", ad: _t("Körüğü çevir"), beceri: "demircilik" },
  t_boya: { kind: "ayikla", ad: _t("Mor çiçeği bul"), beceri: "simya" },
  t_dulger: { kind: "cizgi", ad: _t("Tahtayı ölç"), beceri: "el_becerisi" },
  t_keci: { kind: "iz", ad: _t("Keçinin izini sür"), beceri: "iz_surme", tema: "keci" },
  t_otlar: { kind: "ayikla", ad: _t("Otları ayıkla"), beceri: "hafiza", tema: "otlar" },
  t_pazar: { kind: "hafiza", ad: _t("Tezgâhları diz"), beceri: "hafiza" },
  t_un: { kind: "denge", ad: _t("Çuvalla yamaç"), beceri: "ust_govde", tema: "cuval" },
  kurt_izi: { kind: "iz", ad: _t("Kardaki kurt izi"), beceri: "iz_surme", tema: "kurt" },
  donmus_av: { kind: "cizgi", ad: _t("Yarayı çiz"), beceri: "anatomi_hayvan" },
  kopek: { kind: "yaklas", ad: _t("Yavruya yaklaş"), beceri: "irade", tema: "yavru" },
  t_hazirlik: { kind: "cizgi", ad: _t("Kazığı yont"), beceri: "el_becerisi", tema: "yont" },
};
/** Görev → kazanılan özellikler (ham puan; oyun puanıyla ölçeklenir). */
export const TASPINAR_KAZANC: Record<string, Record<string, number>> = {
  mesaj: { kardiyo: 0.8, hitabet: 0.5 }, agil_nobet: { isitme: 0.8, gorus: 0.6, irade: 0.4 }, kurt: { kilic: 0.8, refleks: 0.6 }, annenin_izi: { hafiza: 1 },
  t_firin: { ust_govde: 1 }, t_degirmen: { kardiyo: 0.8, nefes: 0.6 }, t_demir: { demircilik: 1, el_becerisi: 0.6 }, t_boya: { simya: 0.8, gorus: 0.6 },
  t_dulger: { el_becerisi: 0.8, mekansal: 0.6 }, t_keci: { iz_surme: 1 }, t_otlar: { simya: 0.8, hafiza: 0.6 }, t_pazar: { hitabet: 0.8, hafiza: 0.4 },
  t_un: { ust_govde: 0.8, kardiyo: 0.6 }, t_barikat: { taktik: 1 }, t_gece: { gorus: 0.6, cevresel: 0.6, kilic: 0.4 },
  kurt_izi: { iz_surme: 1.5, koku: 0.8 }, donmus_av: { anatomi_hayvan: 1.5 }, kopek: { irade: 1 }, t_hazirlik: { demircilik: 0.8, el_becerisi: 0.6 },
};


export const TASPINAR_NPCS: Npc[] = [
  { id: "fadime", name: _t("Fırıncı Fadime"), role: _t("Fırıncı"), giver: "koylu", note: _t("Sabahın dördünde kalkar. Sert konuşur, ekmeği bedavaya vermez.") },
  { id: "omer", name: _t("Değirmenci Ömer"), role: _t("Değirmenci"), giver: "koylu", note: _t("Çarkın sesinden başka bir şey duymaz. Dostu azdır, sözü sağlamdır.") },
  { id: "veli", name: _t("Dülger Veli"), role: _t("Dülger"), giver: "koylu", note: _t("Her şeyi tamir eder, her şeye bir kazık çakar. Kurtlardan korkar.") },
];
export const TASPINAR_NPC_PLACE: Record<string, string> = { fadime: "koy_meydani", omer: "dere", veli: "koy_meydani" };

const Q = (id: string, after: string, o: Omit<QuestDef, "id" | "after" | "story" | "importance"> & { importance?: QuestDef["importance"] }): QuestDef =>
  ({ importance: "basit", story: true, ...o, id, after });

export const TASPINAR_QUESTS: QuestDef[] = [
  Q("t_firin", "iz", { teslim: true, title: _t("Soğuyan fırın"), giverNpc: "fadime", at: "koru", minutes: 60, doneText: _t("Dal topla"),
    text: _t("Fırıncı Fadime'nin fırını bu hafta ısı tutmuyor; hamur kabarmıyor. Koruda kuru dal topla, fırına götür. Pazar günü Lonca'nın sayımcısı geliyor."),
    rewards: { items: { ekmek: 2 }, money: 2, note: _t("Fadime ekmeği uzattı: \"Bedava değil, emeğinin karşılığı.\" Bir de bir çömlek köz: \"Gece meşalen sönmesin.\"") },
    afterText: _t("Fadime'nin fırını kırk yıldır ilk kez soğudu. Sayımcı pazar günü gelecek; Fadime'nin gözü kolumda kaldı.") }),
  Q("t_degirmen", "t_firin", { requires: ["b_kapi"], title: _t("Donan oluk"), giverNpc: "omer", at: "dere", minutes: 60, doneText: _t("Oluğu aç"),
    text: _t("Değirmenci Ömer'in çarkı üç gündür dönmüyor. Dere kenarında oluğu tıkayanı bul ve temizle."),
    rewards: { items: { peynir: 1 }, money: 3, note: _t("Ömer bir şey demedi, sadece peynir uzattı. Çark döndü.") },
    afterText: _t("Oluğu tıkayan dal değil, yazın ortasında buzdu. Ömer: \"Yukarıdan donuyor. Yaylanın oradan.\"") }),
  Q("t_demir", "t_degirmen", { title: _t("Lonca'nın iğneleri"), giverNpc: "kemal", at: "demirhane", minutes: 90, doneText: _t("Körüğü çevir"),
    text: _t("Demirci Kemal Lonca'nın siparişine yetişemiyor; körüğü tek başına çevirmek zor. Öğleden sonra körüğü çevir."),
    rewards: { items: { deri: 1 }, money: 4, note: _t("Kemal silahını taşa vurup biledi: \"Kör demir kurdu güldürür. Fena değilsin.\"") },
    afterText: _t("Kemal ocağın başında sayımcı için dövme iğnesi döküyordu; boş kolumu görünce elindeki çekici indirdi: \"Pazar günü kolunu sar. Yanık de.\"") }),
  Q("t_boya", "t_demir", { requires: ["b_agil"], teslim: true, title: _t("Mor mürekkep"), giverNpc: "nuri", at: "koru", minutes: 60, doneText: _t("Çiçek topla"),
    text: _t("Ressam Nuri mürekkep için mor çiçek istiyor. Koruda ve dere kenarında topla."),
    rewards: { items: { elma: 2 }, money: 3, note: _t("Nuri çiçeklere uzun uzun baktı: \"Tam aradığım renk.\"") },
    afterText: _t("Nuri Ardıç'ta Lonca'nın dövme kalıplarını çizermiş. Bir dövmeyi taklit edebilir; mürekkep üç gün durur.") }),
  Q("t_dulger", "t_boya", { title: _t("Çeşme oluğu"), giverNpc: "veli", at: "koy_meydani", minutes: 60, doneText: _t("Oluğu tamir et"),
    text: _t("Meydandaki çeşmenin oluğu çatlamış. Dülger Veli tek başına kaldıramıyor; tahtayı tutmana yardım et."),
    rewards: { items: { ip: 2 }, money: 3, note: _t("Veli artan tahtadan bir kazık yontup verdi: \"Geceleri kurtlar iniyor. Hepsi bir şey çakıyor.\"") },
    afterText: _t("Veli kurtların ben geldim geleli indiğini söyledi, sonra sustu. Sayımcının yabancıları sorduğunu biliyor.") }),
  Q("t_keci", "t_dulger", { teslim: true, title: _t("Kaybolan keçi"), giverNpc: "hasan", at: "koru", minutes: 60, doneText: _t("Keçiyi ara"),
    text: _t("Elif'in keçisi Benek akşam dönmemiş. Koruda izlerini ara ve eve getir."),
    rewards: { items: { yogurt: 1, ekmek: 1 }, money: 2, note: _t("Elif keçiye sarıldı. Hasan toprağa çömeldi, keçinin izinin yanına kurt izini çizdi: \"Artık ikisini ayırırsın.\"") },
    afterText: _t("Elif'in annesi hasta. Elif: \"Annem diyor ki sen geldin, ev soğudu.\" Hasan onu eve yolladı.") }),
  Q("t_otlar", "t_keci", { title: _t("El merhemi"), giverNpc: "zehra", at: "zehra_evi", minutes: 60, doneText: _t("Otları ayıkla"),
    text: _t("Şifacı Zehra kış için otları kurutuyor. Hangisinin ne işe yaradığını anlatıyor; sen ayıkla."),
    rewards: { items: { yara_merhemi: 2 }, money: 3, note: _t("Zehra senin için ayırdığı merhemi uzattı.") },
    afterText: _t("Zehra soğuk ellerim için merhem hazırlamış. Nuri'nin mürekkebine kına karıştırmamı söyledi: köy beni saklamaya karar vermiş.") }),
  Q("t_pazar", "t_otlar", { requires: ["b_bahce"], title: _t("Sayım günü"), giverNpc: "ayse", at: "koy_meydani", minutes: 60, doneText: _t("Tezgâhları diz"),
    text: _t("Pazar günü. Lonca'nın sayımcısı gelecek. Muhtar Esme tezgâhları dizdiriyor; kimin nerede duracağını o söylüyor, sen taşı."),
    rewards: { items: { ekmek: 1, peynir: 1 }, money: 4, note: _t("Esme kulağına eğildi: \"İyi dayandın.\"") },
    afterText: _t("Sayımcı Bedri kolumdaki sahte dövmeye parmağını sürdü. Fadime onu ekmekle uzaklaştırdı. Ama biri ona yabancıdan söz etmiş.") }),
  Q("t_un", "t_pazar", { teslim: true, title: _t("Sayımcının defteri"), giverNpc: "omer", at: "koy_meydani", minutes: 60, doneText: _t("Çuvalları taşı"),
    text: _t("Sayımcının payı unla ödenecek. Ömer'in çuvallarını dereden meydana taşı."),
    rewards: { items: { ekmek: 1, yumurta: 2 }, money: 4, note: _t("Ömer ilk kez gülümsedi. \"Güvenilir adamsın.\"") },
    afterText: _t("Sayımcının defterinde: \"Yabancı bir genç, ağılda kalıyor. Söyleyen: V.\" Altında Vezir Sungur'un emri: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"") }),
  Q("t_barikat", "t_un", { title: _t("Veli'nin barikatı"), giverNpc: "veli", at: "yayla", minutes: 90, siege: "ogretici",
    text: _t("Veli sayımcıya seni söylediğini itiraf etti. Şimdi ağıla barikat kuruyor; kazıkları nasıl dikeceğini gösterecek, sonra gelen kurtlara karşı birlikte savunacaksınız."),
    rewards: { items: { ip: 2 }, money: 5, note: _t("Veli kazıkları iki kez saydı: \"Borcum ödendi mi bilmem. Ama kuzu eksilmedi.\"") },
    afterText: _t("Barikat kurmayı öğrendin: kazıklar kurtları durdurur. Artık barikat savaşları senin için açık. Veli artık kapısını sana kapatmıyor.") }),
  Q("t_gece", "t_barikat", { title: _t("Gece gezintisi"), giverNpc: "hasan", at: "yayla", minutes: 120, night: true, battle: { enemies: ["kurt", "kurt"], map: "mera" },
    text: _t("Hasan geceleri sürüyü dolaşıyor. Bu gece seni de çağırdı; kurt izi var."),
    rewards: { items: { ekmek: 1 }, money: 3, note: _t("Hasan ateşte çorba ısıttı. \"Yarın daha sessiz olur,\" dedi.") },
    afterText: _t("Gece yaylada kurt uluması duydun. Uzakta, ama gittikçe yaklaşıyor.") }),
  Q("t_fisilti", "ates_kurt", { title: _t("Köyün konuşması"), giverNpc: "ayse", at: "koy_meydani", minutes: 30, doneText: _t("Esme'ye anlat"),
    text: _t("Köy avucundaki alevi konuşuyor. Üstelik sayımcı muhafızlarla geri dönüyor. Muhtar Esme senden açıklama bekliyor."),
    rewards: { money: 3, note: _t("Esme içini çekti: \"Seni saklarız. Ama sonsuza kadar saklayamayız.\"") },
    afterText: _t("Sayımcı muhafızlarla geri dönüyor. Esme: \"Kurtları dağıt, sonra bu köyden git.\"") }),
  Q("t_hazirlik", "kopek", { title: _t("Kazık yontmak"), giverNpc: "kemal", at: "demirhane", minutes: 90, doneText: _t("Kazık yont"),
    text: _t("Akyele'nin inine gitmeden önce Kemal'in yonttuğu kazıkları al ve ucunu sivrilt."),
    rewards: { items: { ip: 1 }, money: 4, note: _t("Kemal kazıkları bir demete bağladı, yanına bir deri kolluk koydu: \"Dönersen anlatırsın.\"") },
    afterText: _t("Kemal sana deri bir kolluk uzattı: \"Mürekkep üç gün durur. Deri ömür boyu. Çırak olabilirsin. Önce dön.\"") }),
  // Kurt baskınları: köy işlerinin arasında, yeni hazırlığı hemen sınayan kısa savaşlar (engine/hazirlik.ts BASKINLAR). Sıradaki iş baskından sonra açılır.
  Q("b_kapi", "t_firin", { title: _t("Fırının kapısı"), giverNpc: "fadime", at: "koy_meydani", minutes: 60, night: true, battle: { enemies: ["kurt", "kurt"], map: "patika" },
    text: _t("Gece biri fırının kapısını tırmalıyor. Fadime közü harlamış, seni çağırıyor: iki kurt meydana kadar inmiş."),
    rewards: { items: { ekmek: 1 }, money: 2, note: _t("Fadime kapıyı sürgüledi: \"Köz olmasa elini göremezdin.\"") },
    afterText: _t("Kurtlar köyün içine kadar indi. Fadime: \"Kırk yılda bir kez görmedim.\"") }),
  Q("b_agil", "t_demir", { title: _t("Gündüz baskını"), giverNpc: "hasan", at: "yayla", minutes: 60, battle: { enemies: ["kurt", "kurt"], map: "mera" },
    text: _t("Kurtlar bu kez güpegündüz ağıla daldı. Hasan sürüyü topluyor; Kemal'in bilediği silahla öne çık."),
    rewards: { items: { peynir: 1 }, money: 3, note: _t("Hasan soluk soluğa: \"Gündüz gelmeye başladılar. Bu iyiye işaret değil.\"") },
    afterText: _t("Kurtlar artık gün ışığından korkmuyor. Hasan: \"Bir şey onları buraya çekiyor.\"") }),
  // Kıvılcımdan sonra aynı gece: ilk kurt savaşının (Sürünün bekçisi) yeri ve kurtları, bu kez avuçta ateşle. Sonuç ilk geceyle kıyaslanır (combat.ts finishBattle).
  Q("ates_gece", "kivilcim", { title: _t("Aynı gece"), giverNpc: "hasan", at: "yayla", minutes: 90, night: true, battle: { enemies: ["kurt", "kurt"], map: "mera" },
    text: _t("Hasan meradaki kayalıkları gösterdi: \"İlk geldiğin gece burada iki kurtla boğuşmuştun. Yine iki tane indi. Bu kez avucunda ateş var.\""),
    rewards: { items: { ekmek: 1, ceviz: 2 }, money: 3, note: _t("Hasan uzun süre ateşe baktı: \"Aynı kurtlar, aynı kayalar. Değişen sensin.\"") },
    afterText: _t("Aynı kayalık, aynı iki kurt. İlk gece canımı zor kurtarmıştım; bu gece kurtlar ateşi görünce geri çekildi.") }),
  Q("b_bahce", "t_otlar", { title: _t("Şifacının bahçesi"), giverNpc: "zehra", at: "zehra_evi", minutes: 60, night: true, battle: { enemies: ["kurt", "kurt"], map: "patika" },
    text: _t("Gece Zehra'nın çitine kurtlar dayandı; kurutulmuş otlar talan oluyor. İzlerini oku, merhemini yanına al."),
    rewards: { items: { kekik: 1 }, money: 3, note: _t("Zehra kolumu sardı: \"Merhemi boşa harcamadın, iyi.\"") },
    afterText: _t("Kurtlar beni Zehra'nın evine kadar izlemiş. Zehra: \"Senin kokunu tanıyorlar.\"") }),
];

/** Konuşma seçimlerinin sonucu: kazanç ve dostluk. Seçim sahnede yapılır, sonuç bir bildirimle gösterilir. */
export interface SecimEtki { gains?: Record<string, number>; dost?: Record<string, number>; metin: string }
export const SECIM_ETKI: Record<string, SecimEtki> = {
  ay_durust: { gains: { hitabet: 0.6 }, dost: { ayse: 1 }, metin: _t("Dürüst konuştun: Hitabet gelişti, Esme ile dostluk +1.") },
  ay_sert: { gains: { aldatma: 0.4 }, metin: _t("Sert konuştun: Esme biraz mesafeli kaldı.") },
  ay_yardim: { gains: { insan_okuma: 0.6 }, dost: { ayse: 1 }, metin: _t("Yardım sözü verdin: İnsan okuma gelişti, Esme ile dostluk +1.") },
  pz_ayri: { gains: { insan_okuma: 0.6 }, dost: { ayse: 1 }, metin: _t("Pazar sakin geçti: Esme ile dostluk +1.") },
  pz_yan: { gains: { hitabet: 0.6 }, dost: { omer: 1, fadime: 0.5 }, metin: _t("Yan yana koydun: Ömer ile dostluk +1, Fadime ile +0,5.") },
  fi_acik: { gains: { hitabet: 0.6 }, dost: { ayse: 1, nuri: 1 }, metin: _t("Açık konuştun: Esme ve Nuri ile dostluk +1.") },
  fi_gizli: { gains: { aldatma: 0.6 }, dost: { veli: 1 }, metin: _t("Yatıştırdın: Veli ile dostluk +1.") },
  fi_gosteri: { gains: { hitabet: 0.4, ates: 0.2 }, dost: { nuri: 2 }, metin: _t("Gösteri sözü verdin: Nuri ile dostluk +2.") },
};
