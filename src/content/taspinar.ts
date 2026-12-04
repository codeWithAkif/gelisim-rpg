// Taşpınar akışı (Bölüm 1, 25 görev): köylüleri tanıma; büyü 17. görevde. Günler enerji bitince uyumakla kendiliğinden geçer; gün kilidi yok.
// Bu dosya yalnız tür alır (world.ts içe aktarır); döngüsel bağımlılık olmasın.
import type { QuestDef, Npc } from "./world";
import type { MiniKind } from "../engine/timing";

/** Görev → mini oyun (oynanınca puan 0–1 gelir; kazanç %60–%140 arası ölçeklenir). beceri: oyunun zorluğunu belirleyen özellik. */
export interface Oyun { kind: MiniKind; ad: string; beceri: string }
export const TASPINAR_OYUN: Record<string, Oyun> = {
  mesaj: { kind: "kosu", ad: "Köye iniş", beceri: "kardiyo" },
  agil_nobet: { kind: "mum", ad: "Nöbet sabrı", beceri: "odak" },
  annenin_izi: { kind: "hafiza", ad: "Sandığın deseni", beceri: "hafiza" },
  t_firin: { kind: "odun", ad: "Dal kes", beceri: "ust_govde" },
  t_degirmen: { kind: "yuzme", ad: "Çarkı aç", beceri: "kardiyo" },
  t_demir: { kind: "ocak", ad: "Körüğü çevir", beceri: "demircilik" },
  t_boya: { kind: "ayikla", ad: "Mor çiçeği bul", beceri: "simya" },
  t_dulger: { kind: "cizgi", ad: "Tahtayı ölç", beceri: "el_becerisi" },
  t_keci: { kind: "kosu", ad: "İzi sür", beceri: "iz_surme" },
  t_otlar: { kind: "hafiza", ad: "Otları eşle", beceri: "hafiza" },
  t_pazar: { kind: "hafiza", ad: "Tezgâhları diz", beceri: "hafiza" },
  t_un: { kind: "tirmanma", ad: "Çuvalla yamaç", beceri: "ust_govde" },
  kurt_izi: { kind: "kosu", ad: "Kar izi", beceri: "iz_surme" },
  donmus_av: { kind: "cizgi", ad: "Yarayı çiz", beceri: "anatomi_hayvan" },
  kopek: { kind: "mum", ad: "Yavruyu sakinleştir", beceri: "irade" },
  t_hazirlik: { kind: "kesme", ad: "Kazığı sivrilt", beceri: "el_becerisi" },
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
  { id: "fadime", name: "Fırıncı Fadime", role: "Fırıncı", giver: "koylu", note: "Sabahın dördünde kalkar. Sert konuşur, ekmeği bedavaya vermez." },
  { id: "omer", name: "Değirmenci Ömer", role: "Değirmenci", giver: "koylu", note: "Çarkın sesinden başka bir şey duymaz. Dostu azdır, sözü sağlamdır." },
  { id: "veli", name: "Dülger Veli", role: "Dülger", giver: "koylu", note: "Her şeyi tamir eder, her şeye bir kazık çakar. Kurtlardan korkar." },
];
export const TASPINAR_NPC_PLACE: Record<string, string> = { fadime: "koy_meydani", omer: "dere", veli: "koy_meydani" };

const Q = (id: string, after: string, o: Omit<QuestDef, "id" | "after" | "story" | "importance"> & { importance?: QuestDef["importance"] }): QuestDef =>
  ({ importance: "basit", story: true, ...o, id, after });

export const TASPINAR_QUESTS: QuestDef[] = [
  Q("t_firin", "iz", { title: "Fırının odunu", giverNpc: "fadime", at: "koru", minutes: 60, doneText: "Dal topla",
    text: "Fırıncı Fadime'nin odunu bitti, sabah ekmeği pişmeyecek. Koruda kuru dal topla, fırına götür.",
    rewards: { items: { ekmek: 2 }, money: 2, note: "Fadime ekmeği uzattı: \"Bedava değil, emeğinin karşılığı.\"" },
    afterText: "Fadime sert biri ama adil. Fırının ilk ekmeğini sana ayırdı." }),
  Q("t_degirmen", "t_firin", { title: "Takılan çark", giverNpc: "omer", at: "dere", minutes: 60, doneText: "Çarkı aç",
    text: "Değirmenci Ömer'in çarkına dallar sıkışmış, un öğütemiyor. Dere kenarında çarkı temizle.",
    rewards: { items: { peynir: 1 }, money: 3, note: "Ömer bir şey demedi, sadece peynir uzattı. Çark döndü." },
    afterText: "Ömer az konuşuyor. Çarkın sesi köyün kalp atışı gibi." }),
  Q("t_demir", "t_degirmen", { title: "Körük", giverNpc: "kemal", at: "demirhane", minutes: 90, doneText: "Körüğü çevir",
    text: "Demirci Kemal çırağını kovdu, körüğü tek başına çevirmek zor. Öğleden sonra körüğü çevir.",
    rewards: { items: { deri: 1 }, money: 4, note: "Kemal ellerini bir bezle sildi: \"Fena değilsin.\"" },
    afterText: "Kemal çırak arıyor ama kimseye güvenmiyor. Bir gün güvenir belki." }),
  Q("t_boya", "t_demir", { title: "Boya çiçeği", giverNpc: "nuri", at: "koru", minutes: 60, doneText: "Çiçek topla",
    text: "Ressam Nuri boyası için mor çiçekler istiyor. Koruda ve dere kenarında topla.",
    rewards: { items: { elma: 2 }, money: 3, note: "Nuri çiçeklere uzun uzun baktı: \"Tam aradığım renk.\"" },
    afterText: "Nuri şehirden kaçmış. Neden kaçtığını söylemedi." }),
  Q("t_dulger", "t_boya", { title: "Çeşme oluğu", giverNpc: "veli", at: "koy_meydani", minutes: 60, doneText: "Oluğu tamir et",
    text: "Meydandaki çeşmenin oluğu çatlamış. Dülger Veli tek başına kaldıramıyor; tahtayı tutmana yardım et.",
    rewards: { items: { ip: 2 }, money: 3, note: "Veli çakılı kazığı gösterdi: \"Geceleri kurtlar iniyor. Hepsi bir şey çakıyor.\"" },
    afterText: "Veli kurtlardan korkuyor. Meydan sessizleşince kapısını iki kez kilitliyor." }),
  Q("t_keci", "t_dulger", { title: "Kaybolan keçi", giverNpc: "hasan", at: "koru", minutes: 60, doneText: "Keçiyi ara",
    text: "Elif'in keçisi akşam dönmemiş. Koruda izlerini ara ve eve getir.",
    rewards: { items: { ekmek: 1 }, money: 2, note: "Elif keçiye sarıldı. Hasan başını salladı." },
    afterText: "Elif köyün en küçüğü. Annesi hastaymış. Keçi onun tek arkadaşı." }),
  Q("t_otlar", "t_keci", { title: "Kış otları", giverNpc: "zehra", at: "zehra_evi", minutes: 60, doneText: "Otları ayıkla",
    text: "Şifacı Zehra kış için otları kurutuyor. Hangisinin ne işe yaradığını anlatıyor; sen ayıkla.",
    rewards: { items: { elma: 1 }, money: 3, note: "Zehra yarım ağız bir gülümsedi. Çok nadir görülen bir şey." },
    afterText: "Zehra annenin adını anınca duruyor. Bir şey biliyor ama söylemiyor." }),
  Q("t_pazar", "t_otlar", { title: "Pazar yeri", giverNpc: "ayse", at: "koy_meydani", minutes: 60, doneText: "Tezgâhları diz",
    text: "Muhtar Ayşe pazar için tezgâhları dizdiriyor. Kimin nerede duracağını o söylüyor; sen taşı.",
    rewards: { items: { ekmek: 1, peynir: 1 }, money: 4, note: "Ayşe bir tezgâhı sana gösterdi: \"Yarın istersen sat.\"" },
    afterText: "Ayşe herkesi tanıyor. Seni de artık adınla çağırıyor." }),
  Q("t_un", "t_pazar", { title: "Un çuvalları", giverNpc: "omer", at: "koy_meydani", minutes: 60, doneText: "Çuvalları taşı",
    text: "Ömer'in unu fırına ve pazara gidecek. Çuvalları dereden meydana taşı.",
    rewards: { items: { ekmek: 2 }, money: 4, note: "Ömer ilk kez gülümsedi. \"Güvenilir adamsın.\"" },
    afterText: "Ömer artık seninle konuşuyor. Dost bildiği çok az kişi var." }),
  Q("t_barikat", "t_un", { title: "İlk barikat", giverNpc: "veli", at: "yayla", minutes: 90, siege: "ogretici",
    text: "Veli kurtlara karşı ağıla barikat kuruyor. Kazıkları nasıl dikeceğini gösterecek; sonra gelen kurtlara karşı sen savun.",
    rewards: { items: { ip: 2 }, money: 5, note: "Veli kazıkları iki kez saydı: \"Kurtlar bunu bir gece dener. Sonra gelmezler.\"" },
    afterText: "Barikat kurmayı öğrendin: kazıklar kurtları durdurur. Artık barikat savaşları senin için açık." }),
  Q("t_gece", "t_barikat", { title: "Gece gezintisi", giverNpc: "hasan", at: "yayla", minutes: 120, night: true, battle: { enemies: ["kurt", "kurt"], map: "mera" },
    text: "Hasan geceleri sürüyü dolaşıyor. Bu gece seni de çağırdı; kurt izi var.",
    rewards: { items: { ekmek: 1 }, money: 3, note: "Hasan ateşte çorba ısıttı. \"Yarın daha sessiz olur,\" dedi." },
    afterText: "Gece yaylada kurt uluması duydun. Uzakta, ama gittikçe yaklaşıyor." }),
  Q("t_fisilti", "ates_kurt", { title: "Köyün konuşması", giverNpc: "ayse", at: "koy_meydani", minutes: 30, doneText: "Ayşe'ye anlat",
    text: "Köy avucundaki alevi konuşuyor. Kimi korkuyor, kimi merak ediyor. Muhtar Ayşe senden açıklama bekliyor.",
    rewards: { money: 3, note: "Ayşe içini çekti: \"Köyün sana alışması zaman alır.\"" },
    afterText: "Bazıları artık sana farklı bakıyor. Büyü hem kapı açıyor hem kapı kapatıyor." }),
  Q("t_hazirlik", "kopek", { title: "Kazık yontmak", giverNpc: "kemal", at: "demirhane", minutes: 90, doneText: "Kazık yont",
    text: "Akyele'nin inine gitmeden önce Kemal'in yonttuğu kazıkları al ve ucunu sivrilt.",
    rewards: { items: { ip: 1 }, money: 4, note: "Kemal kazıkları bir demete bağladı: \"Dönersen anlatırsın.\"" },
    afterText: "Kemal sana ilk kez dedi ki: \"Çırak olabilirsin. Önce dön.\"" }),
];

/** Konuşma seçimlerinin sonucu: kazanç ve dostluk. Seçim sahnede yapılır, sonuç bir bildirimle gösterilir. */
export interface SecimEtki { gains?: Record<string, number>; dost?: Record<string, number>; metin: string }
export const SECIM_ETKI: Record<string, SecimEtki> = {
  ay_durust: { gains: { hitabet: 0.6 }, dost: { ayse: 1 }, metin: "Dürüst konuştun: Hitabet gelişti, Ayşe ile dostluk +1." },
  ay_sert: { gains: { aldatma: 0.4 }, metin: "Sert konuştun: Ayşe biraz mesafeli kaldı." },
  ay_yardim: { gains: { insan_okuma: 0.6 }, dost: { ayse: 1 }, metin: "Yardım sözü verdin: İnsan okuma gelişti, Ayşe ile dostluk +1." },
  pz_ayri: { gains: { insan_okuma: 0.6 }, dost: { ayse: 1 }, metin: "Pazar sakin geçti: Ayşe ile dostluk +1." },
  pz_yan: { gains: { hitabet: 0.6 }, dost: { omer: 1, fadime: 0.5 }, metin: "Yan yana koydun: Ömer ile dostluk +1, Fadime ile +0,5." },
  fi_acik: { gains: { hitabet: 0.6 }, dost: { ayse: 1, nuri: 1 }, metin: "Açık konuştun: Ayşe ve Nuri ile dostluk +1." },
  fi_gizli: { gains: { aldatma: 0.6 }, dost: { veli: 1 }, metin: "Yatıştırdın: Veli ile dostluk +1." },
  fi_gosteri: { gains: { hitabet: 0.4, ates: 0.2 }, dost: { nuri: 2 }, metin: "Gösteri sözü verdin: Nuri ile dostluk +2." },
};
