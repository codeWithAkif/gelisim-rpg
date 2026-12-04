// Taşpınar akışı (Bölüm 1, 25 görev): köylüleri tanıma, günde en çok 2 görev, büyü 17. görevde (en erken 11. gün).
// Bu dosya yalnız tür alır (world.ts içe aktarır); döngüsel bağımlılık olmasın.
import type { QuestDef, Npc } from "./world";

export const TASPINAR_NPCS: Npc[] = [
  { id: "fadime", name: "Fırıncı Fadime", role: "Fırıncı", giver: "koylu", note: "Sabahın dördünde kalkar. Sert konuşur, ekmeği bedavaya vermez." },
  { id: "omer", name: "Değirmenci Ömer", role: "Değirmenci", giver: "koylu", note: "Çarkın sesinden başka bir şey duymaz. Dostu azdır, sözü sağlamdır." },
  { id: "veli", name: "Dülger Veli", role: "Dülger", giver: "koylu", note: "Her şeyi tamir eder, her şeye bir kazık çakar. Kurtlardan korkar." },
];
export const TASPINAR_NPC_PLACE: Record<string, string> = { fadime: "koy_meydani", omer: "dere", veli: "koy_meydani" };

/** Görev → en erken gün. Günde en çok iki görev; ilk 16 görev büyüsüz geçer, büyü 17. görevde 11. günden sonra gelir. */
export const TASPINAR_GUN: Record<string, number> = {
  mesaj: 1, agil_nobet: 2, kurt: 3, annenin_izi: 3,
  t_firin: 4, t_degirmen: 5, t_demir: 5, t_boya: 6, t_dulger: 7, t_keci: 7, t_otlar: 8, t_pazar: 9, t_un: 9, t_barikat: 10, t_gece: 10,
  t_fisilti: 12, kurt_izi: 13, donmus_av: 14, kopek: 14, t_hazirlik: 15, akyele: 15,
};
/** Kilometre taşı → en erken gün (görevi olmayan taşlar da bekler). */
export const TASPINAR_TAS_GUN: Record<string, number> = { kivilcim: 11, ates_kurt: 12, mektup: 16 };

const Q = (id: string, after: string, o: Omit<QuestDef, "id" | "after" | "gun" | "story" | "importance"> & { importance?: QuestDef["importance"] }): QuestDef =>
  ({ importance: "basit", story: true, ...o, id, after, gun: TASPINAR_GUN[id] });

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
  Q("t_barikat", "t_un", { title: "İlk barikat", giverNpc: "veli", at: "koy_meydani", minutes: 90, doneText: "Barikat kur",
    text: "Veli kurtlara karşı meydana barikat kuruyor. Kazıkları nasıl dikeceğini gösterecek; sen de kur.",
    rewards: { items: { ip: 2 }, money: 5, note: "Veli kazıkları iki kez saydı: \"Kurtlar bunu bir gece dener. Sonra gelmezler.\"" },
    afterText: "Barikat kurmayı öğrendin: kazıklar kurtları durdurur. Artık barikat savaşları senin için açık." }),
  Q("t_gece", "t_barikat", { title: "Gece gezintisi", giverNpc: "hasan", at: "yayla", minutes: 120, night: true, doneText: "Hasan'la dolaş",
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
