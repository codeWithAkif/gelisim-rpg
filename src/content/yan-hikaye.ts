// Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar.
//  Gece Kedileri (Karaçam, hırsızlar loncası): yoksula kor taşı çalan damların çocukları. Kurucuları Tekir, Lonca'nın kâtibi:
//    Lonca her kış yüz sandığı çalınsın diye ayırır, isyan olmasın diye. İçinde Fındık ile Nar'ın dostluğu ve yanlış anlaşılması.
//  Sarnıç Okulu (Karaçam → Ardıç, büyücüler okulu): Derya dövmesiz çocuklara yanmış Temür Evi'nden kalan ödev defteriyle
//    rün öğretir; sarnıç sıcaktır, çünkü dibinde Derya'nın Sungur'un eski ödevinden kurduğu, yukarıdaki evlerden ısı çeken
//    gizli bir ocak vardır. Muhbir Toprak'ın donan ninesinin evi de onun üstündedir. Okul sonunda Temür Evi'ne taşınır.
//  Ahitler (content/ahitler.ts): ilk Ölçer Temür'ün dokuz ahdi; eşya görevle bulunur, büyü kullanılınca hikâyesi açılır.
//  Gülizar'ın kardeşi (Ayazkale): geçitte donan Ilgaz okla vurulmuş; arabasında annemin bana yazdığı on bir mektup.
// Kurgu: docs/hikaye-omurgasi.md. Yazım: docs/anlatim-rehberi.md. Yalnız tür alır (döngüsel bağımlılık olmasın).
import { _t } from "../i18n";
import type { QuestDef, Npc } from "./world";
import type { Milestone } from "./story";
import type { Scene, Beat } from "./scenes";
import type { GameState } from "../engine/state";
import type { SecimEtki } from "./taspinar";
import { AHIT_QUESTS, AHIT_RELICS, AHIT_SECIM, AHIT_MILESTONES, AHIT_SCENES, AHIT_SPEAKERS } from "./ahitler";
import { ONUNCU_QUESTS, ONUNCU_RELICS, ONUNCU_MILESTONES, ONUNCU_SCENES, ONUNCU_SPEAKERS, ONUNCU_NPCS, ONUNCU_NPC_PLACE } from "./onuncu-ahit";

// teslim bekleyen iş henüz bitmiş sayılmaz: sahnesi işi verenin yanında, ödülle birlikte oynar
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);

/* ---------- kişiler ---------- */
export const YAN_NPCS: Npc[] = [
  { id: "sirma", name: _t("Kedi Sırma"), role: _t("Gece Kedileri'nin başı"), region: "karacam", giver: "koylu", note: _t("Damlarda yaşar, kapıdan girmez. Lonca'dan çaldığını yoksula dağıttığını söyler.") },
];
YAN_NPCS.push(...ONUNCU_NPCS);   // 10. Ahd (content/onuncu-ahit.ts)
export const YAN_NPC_PLACE: Record<string, string> = { sirma: "karacam", ...ONUNCU_NPC_PLACE };

/* ---------- görevler ---------- */
const Y = (o: QuestDef): QuestDef => o;
export const YAN_QUESTS: QuestDef[] = [
  // Gece Kedileri: Lonca'dan çalıp Aşağı mahalleye dağıtan damların çocukları. Kedileri Lonca'nın kâtibi Tekir kurmuştur:
  // Lonca her kış yüz sandığı çalınsın diye ayırır, isyan olmasın diye. İçinde iki çocuğun dostluğu: Fındık ve Nar.
  Y({ id: "gk_kese", after: "k_selim", title: _t("Kesilen kese"), giverNpc: "selim", importance: "basit", minutes: 40, at: "karacam", doneText: _t("Kapkaççıyı kovala"),
    oyun: { kind: "kosu", ad: _t("Damlarda kovalamaca"), beceri: "kardiyo" },
    text: _t("Çarşının kalabalığında bir çocuk keseni kesip damlara kaçtı; Selim olanı görünce güldü: \"Gece Kedileri. Peşinden gidersen ya keseni bulursun ya da onları.\""),
    rewards: { money: 3, gains: { kardiyo: 0.8, gorus: 0.6 }, note: _t("Kesen geri geldi. İçinde bir bakır fazlası ve bir kedi tüyü.") } }),
  Y({ id: "gk_sinav", after: "gk_kese", title: _t("Kedinin sınavı"), giverNpc: "sirma", importance: "onemli", night: true, minutes: 60, at: "karacam_lonca", doneText: _t("Mührü al"),
    oyun: { kind: "mum", ad: _t("Elini titretme"), beceri: "el_becerisi" },
    text: _t("Sırma bir bacaya yaslanıp gözlerini kıstı: \"Kedilere girmek istiyorsan Lonca kâtibinin mührünü getir. Uyurken, belinden. Kimse uyanmayacak.\""),
    rewards: { money: 4, gains: { el_becerisi: 1, aldatma: 0.8 }, note: _t("Mühür avucunda. Kâtip uykusunda bir kez döndü, uyanmadı.") } }),
  Y({ id: "gk_ambar", after: "gk_sinav", teslim: true, title: _t("Ambar gecesi"), giverNpc: "sirma", importance: "onemli", night: true, minutes: 90, at: "karacam_lonca",
    text: _t("Kediler bu gece Lonca'nın ambarından kor taşı çalıp Aşağı mahallenin üşüyen evlerine dağıtacaklar; kapıda bekleyen muhafızlar senin işin."),
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 6, items: { ok: 4 }, gains: { taktik: 0.8 }, note: _t("Kediler taşları torbalara doldurdu. Fındık ilk taşı cebine koydu; kime götüreceğini söylemedi.") } }),
  Y({ id: "gk_cetele", after: "gk_ambar", title: _t("Çentikler"), giverNpc: "sirma", importance: "onemli", minutes: 45, at: "karacam", doneText: _t("Çentikleri say"),
    oyun: { kind: "hafiza", ad: _t("Çentikleri eşle"), beceri: "analiz" },
    text: _t("Üçüncü soygundan sonra Fındık sana bir tahta gösterdi; her gecenin çentikleri, Nar'ın ona öğrettiği gibi atılmış: \"Sırma'ya söyleme. Saymak yasak.\""),
    rewards: { gains: { analiz: 1, hafiza: 0.6 }, note: _t("Ambar hep aynı geceler açık, muhafız hep iki, sandık hep yüz. Bu bir şans değildi.") } }),
  Y({ id: "gk_tebesir", after: "gk_cetele", title: _t("Kırık tebeşir"), giverNpc: "sirma", importance: "onemli", night: true, minutes: 45, at: "karacam_lonca", doneText: _t("Fındık'ı bul"),
    oyun: { kind: "yaklas", ad: _t("Kâtibin penceresi"), beceri: "cevresel" },
    text: _t("Fındık bu gece kâtibin odasının penceresine tırmanmış ve dönmemiş; Sırma'nın sesi gergin: \"Ne gördüyse gördü. Getir onu.\""),
    rewards: { gains: { insan_okuma: 1, cevresel: 0.6 }, note: _t("Nar'ın penceresinin dibinde, kırık bir tebeşirin yanında katlanmış bir liste buldun.") } }),
  Y({ id: "gk_tekir", after: "gk_tebesir", title: _t("Damdaki ihtiyar"), giverNpc: "sirma", importance: "onemli", night: true, minutes: 60, at: "karacam_lonca", doneText: _t("Kâtibi izle"),
    oyun: { kind: "iz", ad: _t("Damlarda bir gölge"), beceri: "iz_surme", tema: "insan" },
    text: _t("Kâtip her gece yarısı Lonca'dan çıkıp kimseye görünmeden bir yere gidiyor; Nar'ın dedesi o. Sırma onu izlemeni istiyor, ama kendisi gelmek istemiyor."),
    rewards: { gains: { iz_surme: 1, insan_okuma: 0.6 }, note: _t("Kâtip damlara çıktı ve Kedilerin ıslığını çaldı.") } }),
  Y({ id: "gk_yangin", after: "gk_tekir", title: _t("İs Gecesi"), giverNpc: "sirma", importance: "onemli", minutes: 60, at: "karacam", doneText: _t("Kâğıtları ayıkla"),
    oyun: { kind: "ayikla", ad: _t("Yanık kâğıtları ayır"), beceri: "hafiza" },
    text: _t("Tekir yangından beri sakladığı bir sandığı açtı; içindeki yarı yanık kâğıtları yalnızca okumayı bilen biri ayıklayabilir. Okuyabilen tek çocuk Nar."),
    rewards: { gains: { hafiza: 0.8, irade: 0.6 }, note: _t("Kâğıtlardan bir türkünün sözleri çıktı; Kedilerin ıslığının sözleri.") } }),
  Y({ id: "gk_son", after: "gk_yangin", teslim: true, title: _t("Gün ışığında"), giverNpc: "sirma", importance: "hayati", minutes: 90, at: "karacam_lonca",
    text: _t("Kediler ilk kez gündüz, kalabalığın gözü önünde Lonca'nın kapısına gidiyor; Lonca'nın adamları da onları bekliyor."),
    battle: { enemies: ["muhafiz", "muhafiz", "muhafiz"], map: "sokak" },
    rewards: { money: 12, relics: ["kedi_pencesi"], note: _t("Sırma bir kedi pençesi kolye taktı boynuna: \"Kedilerin borcu. Bu sefer biz ödedik.\"") } }),

  // Sarnıç Okulu: Derya'nın gizli okulu sıcaktır, çünkü dibinde yukarıdaki evlerden ısı çeken küçük bir ocak vardır.
  // Muhbir Toprak, ninesinin donan evi için taş alır; ninesini donduran da okulun ocağıdır. Okul sonunda Ardıç'ta yanmış Temür Evi'ne taşınır.
  Y({ id: "so_ders", after: "k_derya", title: _t("Sarnıçtaki ders"), giverNpc: "derya", importance: "basit", minutes: 60, at: "karacam_sarnic", doneText: _t("Derse gir"),
    oyun: { kind: "hafiza", ad: _t("Rünleri eşle"), beceri: "hafiza" },
    text: _t("Derya bir sabah elimden tutup beni sarnıcın içerisine götürdü: \"Sarnıçta yalnız değilim. Kolu boş çocuklar var. Bugün onlara sen ders ver; ateşi nasıl topladığını göster.\""),
    rewards: { money: 2, gains: { hafiza: 0.8, hitabet: 0.8 }, note: _t("Çocuklar avucunun ışığına bakıp sustu. Derya ilk kez güldü.") } }),
  Y({ id: "so_sicak", after: "so_ders", title: _t("Sıcak sarnıç"), giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_sarnic", doneText: _t("Sıcaklığın izini sür"),
    oyun: { kind: "iz", ad: _t("Sıcak taşların izi"), beceri: "cevresel" },
    text: _t("Yukarıda Karaçam'ın sokakları kar içindeyken sarnıcın kemerleri bir fırının içi gibi ılık; çocuklar yalınayak dolaşıyor. Bu sıcaklık bir yerden geliyor olmalı."),
    rewards: { gains: { cevresel: 0.8, analiz: 0.6 }, note: _t("Sıcaklığın izi sarnıcın en dibindeki kilitli bir demir kapıda bitti. Derya seni oradan uzaklaştırdı.") } }),
  Y({ id: "so_melek", after: "so_sicak", title: _t("Melek'in evi"), giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_lonca", doneText: _t("Melek'i bul"),
    oyun: { kind: "kosu", ad: _t("Kalabalığı yar"), beceri: "kardiyo" },
    text: _t("Okulun en hırslısı Melek o sabah derse gelmedi; Derya'nın yüzü bembeyazdı: \"Lonca bugün dövme kapısını açtı. Melek'in babası deponun hamalı.\""),
    rewards: { gains: { hitabet: 1, insan_okuma: 0.6 }, note: _t("Melek'i dövme kapısının önündeki kuyrukta buldun.") } }),
  Y({ id: "so_baskin", after: "so_melek", title: _t("Sarnıç baskını"), giverNpc: "derya", importance: "onemli", night: true, minutes: 90, at: "karacam_sarnic",
    text: _t("Muhafızlar, okuldan başka kimsenin bilmediği gizli kapıdan sarnıca iniyorlar; çocuklar arkada saklanırken muhafızları sen karşıla."),
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 5, gains: { taktik: 0.8, irade: 0.6 }, note: _t("Muhafızlar çekildi. Çocukların hepsi orada. Biri hariç herkes ağlıyordu.") } }),
  Y({ id: "so_toprak", after: "so_baskin", title: _t("Muhbir"), giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_han", doneText: _t("Toprak'ı bul"),
    oyun: { kind: "iz", ad: _t("İzleri oku"), beceri: "insan_okuma", tema: "insan" },
    text: _t("Baskın gecesi ağlamayan tek çocuk, Derya'nın en sevdiği öğrencisi Toprak'tı; akşam onun hanın arka kapısına gittiğini görmüşler."),
    rewards: { gains: { insan_okuma: 1, analiz: 0.6 }, note: _t("Toprak'ın cebinde üç kor taşı ve katlanmış bir kâğıt vardı.") } }),
  Y({ id: "so_ocak", after: "so_toprak", title: _t("Sarnıcın dibi"), giverNpc: "derya", importance: "hayati", night: true, minutes: 60, at: "karacam_sarnic", doneText: _t("Demir kapıyı aç"),
    oyun: { kind: "mum", ad: _t("Kilidin dişleri"), beceri: "el_becerisi" },
    text: _t("Toprak seni ninesinin evine götürdü: sarnıcın tam üstünde, duvarlarının içi kırağı tutmuş bir ev. Ev, aşağıdaki kilitli demir kapıya doğru soğuyor."),
    rewards: { money: 3, gains: { analiz: 0.8, irade: 0.8 }, note: _t("Demir kapının ardında küçük bir ocak vardı; okulu ısıtan, yukarıdaki evleri donduran.") } }),
  Y({ id: "so_tasima", after: "d_kul", requires: ["so_ocak"], title: _t("Okulu taşımak"), giverNpc: "kulana", importance: "onemli", minutes: 60, at: "ardic_kul", doneText: _t("Okulu kur"),
    oyun: { kind: "odun", ad: _t("Yıkıntıyı temizle"), beceri: "ust_govde" },
    text: _t("Karaçam artık güvenli olmadığından ve sarnıç ocaksız soğuduğundan Derya okulun çocuklarıyla Ardıç'a gelmek istiyor; Kül Ana yıkıntıların arasında bir yer gösterdi: \"Çatısı yok ama ateşi var.\""),
    rewards: { money: 4, relics: ["derya_tebesiri"], note: _t("Derya sana tebeşirini verdi: \"Artık öğretmen sensin.\"") } }),

  // Gülizar'ın kardeşi
  Y({ id: "gz_gecit", after: "a_iceride", title: _t("Geçitteki araba"), giverNpc: "gulizar", importance: "onemli", minutes: 90, at: "ayaz_gecit",
    text: _t("Gülizar bıçağını tezgâha bırakıp gözlerini kaçırdı: \"Kardeşim Ilgaz geçen kış geçitte dondu. Arabası hâlâ orada; kurtlar başında. Onu göremedim. Sen git.\""),
    battle: { enemies: ["kar_kurdu", "kar_kurdu"], map: "gecit" },
    rewards: { money: 3, gains: { agri: 0.8, iz_surme: 0.6 }, note: _t("Ilgaz'ın arabası karın altında. Kurtlar onu bulamamıştı.") } }),
  Y({ id: "gz_ok", after: "gz_gecit", title: _t("Okun sahibi"), giverNpc: "gulizar", importance: "onemli", minutes: 60, at: "ayaz_mutfak", doneText: _t("Oku incele"),
    oyun: { kind: "iz", ad: _t("Okçunun izini sür"), beceri: "analiz", tema: "insan" },
    text: _t("Ilgaz'ın sırtında tüyü kırmızı bir ok vardı; kalede kimin okunun kırmızı tüylü olduğunu bul."),
    rewards: { gains: { analiz: 1, anatomi_insan: 0.6 }, note: _t("Kırmızı tüy gümrükçünün. Gülizar bıçağını bileylemeye başladı; sen tuttun.") } }),
  Y({ id: "gz_mektup", after: "gz_ok", title: _t("On bir mektup"), giverNpc: "gulizar", importance: "hayati", minutes: 30, at: "ayaz_mutfak", doneText: _t("Mektupları oku"),
    text: _t("Ilgaz'ın arabasından getirdiğim deri çantada mühürlü mektuplar var; Gülizar onları açmadan bana geri uzattı: \"Hepsinin üstünde senin adın var.\""),
    rewards: { relics: ["annenin_mektuplari"], note: _t("On bir mektup. Her biri bir yıl. Hepsini defterinin arasına koydun.") } }),
];

YAN_QUESTS.push(...AHIT_QUESTS, ...ONUNCU_QUESTS);   // ahitler (content/ahitler.ts) ve 10. Ahd (content/onuncu-ahit.ts)

/* ---------- kadim eşyalar ---------- */
export const YAN_RELICS = {
  kedi_pencesi: { id: "kedi_pencesi", name: _t("Kedi pençesi"), source: _t("Gece Kedileri"), desc: _t("Sırma'nın boynundan çıkardığı gümüş bir pençe. Takanın adımı hafifler, eli titremez."), boosts: { el_becerisi: 3, aldatma: 2, gorus: 2 } },
  derya_tebesiri: { id: "derya_tebesiri", name: _t("Derya'nın tebeşiri"), source: _t("Sarnıç Okulu"), desc: _t("Yarısı kırık bir tebeşir. Bir teraziyi kaç kez çizdiğini kimse bilmiyor. Elinde düşüncen berraklaşır."), boosts: { analiz: 3, hafiza: 2, mana: 2 } },
  ...AHIT_RELICS,
  ...ONUNCU_RELICS,
  annenin_mektuplari: { id: "annenin_mektuplari", name: _t("Annenin mektupları"), source: _t("Kar geçidi"), desc: _t("On bir yıl, on bir mektup. Hiçbiri sana ulaşmadı; hepsi şimdi defterinin arasında. Okuyan korkmaz."), boosts: { irade: 3, stres: 3, hafiza: 1 } },
};

/* ---------- seçimlerin etkisi ---------- */
export const YAN_SECIM: Record<string, SecimEtki> = {
  gk_durust: { gains: { hitabet: 0.5 }, dost: { sirma: 1 }, metin: _t("Dürüst konuştun: Sırma ile dostluk +1.") },
  gk_casus: { gains: { aldatma: 0.6 }, metin: _t("Niyetini sakladın: Aldatma gelişti.") },
  gk_anlat: { gains: { hitabet: 0.5 }, dost: { findik: 1 }, metin: _t("Fındık'a gördüğünü anlattın: Fındık ile dostluk +1.") },
  gk_sus: { gains: { insan_okuma: 0.6 }, dost: { nar: 1 }, metin: _t("Nar'ın sırrını ona bıraktın: Nar ile dostluk +1.") },
  gk_derya: { gains: { analiz: 0.6 }, dost: { derya: 1 }, metin: _t("Defter Derya'da: Derya ile dostluk +1.") },
  gk_selim: { gains: { hitabet: 0.4 }, dost: { selim: 1 }, metin: _t("Defter Selim'de: Selim ile dostluk +1.") },
  gk_gunduz: { gains: { irade: 0.6, hitabet: 0.4 }, dost: { sirma: 1 }, metin: _t("Kediler gün ışığına çıktı: Sırma ile dostluk +1.") },
  gk_anlasma: { gains: { taktik: 0.6, analiz: 0.4 }, dost: { sirma: 0.5 }, metin: _t("Kediler artık Lonca'yı sayıyor: Taktik gelişti.") },
  so_alev: { gains: { ates: 0.3, hitabet: 0.3 }, dost: { derya: 1 }, metin: _t("Alevini gösterdin: Derya ile dostluk +1.") },
  so_birak: { gains: { insan_okuma: 0.6 }, metin: _t("Kararı Melek'e bıraktın: İnsan okuma gelişti.") },
  so_affet: { gains: { irade: 0.5 }, dost: { derya: 0.5 }, metin: _t("Toprak'ı affettin: İrade gelişti.") },
  so_kov: { gains: { analiz: 0.4 }, dost: { derya: 1 }, metin: _t("Kararı Derya'ya bıraktın: Derya ile dostluk +1.") },
  ...AHIT_SECIM,
};

/* ---------- hikâye sayfaları (yan) ---------- */
export const YAN_MILESTONES: Record<"b1" | "b2" | "b3" | "b4", Milestone[]> = {
  b1: [],
  b2: [
    { id: "gk_kese", side: true, after: "k_selim", title: _t("Gece Kedileri"), hint: _t("Selim'in dükkânının önünde biri keseni kesecek; peşinden git."), reached: s => done(s, "gk_kese"), scene: "gk_kese",
      text: _t("Kesemi kesen çocuğun, Fındık'ın, peşinden damlara çıktım ve Gece Kedileri'ni buldum; başları Sırma, Lonca'dan çaldığını yoksula dağıttığını söylüyor.") },
    { id: "gk_sinav", side: true, after: "gk_kese", title: _t("Kedinin sınavı"), hint: _t("Gece Lonca deposunda kâtibin mührünü al (Sırma)."), reached: s => done(s, "gk_sinav"), scene: "gk_sinav",
      text: _t("Kâtibin mührünü aldım ve Kedilere girdim. Kâtibin kapısı kilitsizdi. Damda Fındık'ı Yukarı mahalleli bir kızla, Nar'la, fısıldaşırken gördüm.") },
    { id: "gk_ambar", side: true, after: "gk_sinav", title: _t("Ambar gecesi"), hint: _t("Kedilerle Lonca ambarına gir (Sırma)."), reached: s => done(s, "gk_ambar"), scene: "gk_ambar",
      text: _t("Lonca'nın ambarından taş çalıp Aşağı mahalleye dağıttık. Fındık ilk taşı Nar'a verdi; Nar ona karşılığında saymayı öğretiyordu.") },
    { id: "gk_cetele", side: true, after: "gk_ambar", title: _t("Çentikler"), hint: _t("Fındık'ın çentik tahtasını say (Sırma)."), reached: s => done(s, "gk_cetele"), scene: "gk_cetele",
      text: _t("Kedi yasası \"asla sayma\" diyor. Fındık'ın tahtası ise ambarın hep aynı geceler açık kaldığını gösterdi; biri kapıyı bizim için açık bırakıyordu.") },
    { id: "gk_tebesir", side: true, after: "gk_cetele", title: _t("Kırık tebeşir"), hint: _t("Kâtibin penceresinde Fındık'ı bul (Sırma)."), reached: s => done(s, "gk_tebesir"), scene: "gk_tebesir",
      text: _t("Fındık, Nar'ı kâtibin odasında, Kedilerin adlarını yazarken gördü ve tebeşirini kırdı. Listenin en altında Nar'ın eliyle \"Fındık\" yazıyordu.") },
    { id: "gk_tekir", side: true, after: "gk_tebesir", title: _t("Damdaki ihtiyar"), hint: _t("Gece Lonca kâtibini izle (Sırma)."), reached: s => done(s, "gk_tekir"), scene: "gk_tekir",
      text: _t("Kâtip, Nar'ın dedesi, Kedilerin kurucusu Tekir'di. Lonca her kış yüz sandığı çalınsın diye ayırıyordu; kapıyı o açık bırakıyordu.") },
    { id: "gk_yangin", side: true, after: "gk_tekir", title: _t("İs Gecesi"), hint: _t("Tekir'in sandığını aç (Sırma)."), reached: s => done(s, "gk_yangin"), scene: "gk_yangin",
      text: _t("İs Gecesi bastırılan bir isyandı. Tekir o gece yedi çocuğu yanan evlerden çıkardı; biri Sırma'ydı, biri Fındık. Nar türkünün sözlerini okudu.") },
    { id: "gk_son", side: true, after: "gk_yangin", title: _t("Gün ışığında"), hint: _t("Kedilerle gündüz Lonca'nın kapısına git (Sırma)."), reached: s => done(s, "gk_son"), scene: "gk_son",
      text: _t("Kediler ilk kez gündüz yürüdü ve Sırma türküyü sözleriyle söyledi. Fındık ile Nar aynı bacaya iki pençe çizdi.") },
    { id: "so_ders", side: true, after: "k_derya", title: _t("Sarnıç Okulu"), hint: _t("Sarnıçta Derya'nın öğrencilerine ders ver."), reached: s => done(s, "so_ders"), scene: "so_ders",
      text: _t("Derya sarnıçta kolu boş çocuklara gizlice rün öğretiyordu; elindeki defter, yanmış Temür Evi'nden kalan eski bir ödev defteriydi.") },
    { id: "so_sicak", side: true, after: "so_ders", title: _t("Sıcak sarnıç"), hint: _t("Sarnıcın sıcaklığının nereden geldiğini bul (Derya)."), reached: s => done(s, "so_sicak"), scene: "so_sicak",
      text: _t("Sarnıcın sıcaklığı en dipteki kilitli bir demir kapıdan geliyordu. Derya \"Oraya inme,\" dedi; ilk kez benden bir şey saklıyordu.") },
    { id: "so_melek", side: true, after: "so_sicak", title: _t("Kayıp öğrenci"), hint: _t("Lonca'nın dövme kapısında Melek'i bul (Derya)."), reached: s => done(s, "so_melek"), scene: "so_melek",
      text: _t("Melek dövme kuyruğundaydı; babası Lonca deposunun hamalıydı ve dövmeli bir kızın ailesine Lonca kış boyu kömür veriyordu.") },
    { id: "so_baskin", side: true, after: "so_melek", title: _t("Sarnıç baskını"), hint: _t("Sarnıca inen muhafızları durdur (Derya)."), reached: s => done(s, "so_baskin"), scene: "so_baskin",
      text: _t("Muhafızlar gizli kapıyı biliyordu. Herkes Lonca'nın kapısından dönen Melek'e baktı; o gece ağlamayan tek çocuk ise Toprak'tı.") },
    { id: "so_toprak", side: true, after: "so_baskin", title: _t("Muhbir"), hint: _t("Toprak'ı hanın arka kapısında bul (Derya)."), reached: s => done(s, "so_toprak"), scene: "so_toprak",
      text: _t("Muhbir Toprak'tı. Ninesinin evi sarnıcın tam üstündeydi ve okul açıldığından beri her kış biraz daha soğuyordu; Lonca'nın taşı için okulu satmıştı.") },
    { id: "so_ocak", side: true, after: "so_toprak", title: _t("Sarnıcın dibi"), hint: _t("Sarnıcın dibindeki demir kapıyı aç (Derya)."), reached: s => done(s, "so_ocak"), scene: "so_ocak",
      text: _t("Demir kapının ardında Derya'nın gizli ocağı vardı; Sungur'un eski bir ödevinden kurulmuştu, okulu ısıtıyor, yukarıdaki evleri donduruyordu.") },
  ],
  b3: [
    { id: "gz_gecit", side: true, after: "a_iceride", title: _t("Gülizar'ın kardeşi"), hint: _t("Kar geçidinde Ilgaz'ın arabasını bul (Gülizar)."), reached: s => done(s, "gz_gecit"), scene: "gz_gecit",
      text: _t("Ilgaz'ın arabasını geçitte, karın altında buldum; sırtında kırmızı tüylü bir ok vardı, onu öldüren soğuk olmamıştı.") },
    { id: "gz_ok", side: true, after: "gz_gecit", title: _t("Okun sahibi"), hint: _t("Kırmızı tüylü okun sahibini bul (Gülizar)."), reached: s => done(s, "gz_ok"), scene: "gz_ok",
      text: _t("Ok geçidin gümrükçüsünündü; Lonca ona Ölçer L.'nin mektuplarını durdurmasını emretmiş, Ilgaz da o mektupları gizlice geçitten kaçırıyormuş.") },
    { id: "gz_mektup", side: true, after: "gz_ok", title: _t("On bir mektup"), hint: _t("Ilgaz'ın çantasındaki mektupları oku (Gülizar)."), reached: s => done(s, "gz_mektup"), scene: "gz_mektup",
      text: _t("On bir mektup, her yıl için bir tane, hepsi bana yazılmış; annem her yıl yazmış.") },
  ],
  b4: [
    { id: "so_tasima", side: true, after: "so_ocak", title: _t("Okulu taşımak"), hint: _t("Kül mahallesinde yanmış Temür Evi'ni temizle (Kül Ana)."), reached: s => done(s, "so_tasima"), scene: "so_tasima",
      text: _t("Okul, Derya'nın annemle birlikte okuduğu yanmış Temür Evi'ne taşındı. Derya tebeşirini bana verdi; ilk dersi en önde oturup Toprak dinledi.") },
  ],
};

for (const k of ["b1", "b2", "b3", "b4"] as const) YAN_MILESTONES[k].push(...AHIT_MILESTONES[k]);
YAN_MILESTONES.b1.push(...ONUNCU_MILESTONES);   // 10. Ahd Taşpınar'da başlar; ilk ahit tamamlanınca açılır

/* ---------- sahneler ---------- */
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const anne = (text: string): Beat => ({ t: "metin", text, voice: "anne", center: true });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });

export const YAN_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  toprak: { name: "Toprak" }, // dil:yok (kişi adı; "toprak" öğesiyle karışmasın)
  sirma: { name: _t("Kedi Sırma") }, findik: { name: _t("Fındık") }, nar: { name: _t("Nar") }, tekir: { name: _t("Tekir Usta") }, melek: { name: _t("Melek") },
  ...AHIT_SPEAKERS,
  ...ONUNCU_SPEAKERS,
};

export const YAN_SCENES: Record<string, Scene> = {
  /* ---- Gece Kedileri ---- */
  gk_kese: { id: "gk_kese", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.6 }] },
    { t: "gorsel", art: "yer_karacam" },
    m(_t("Kesemi kesen el o kadar hızlıydı ki önce kalabalığın içinde rüzgâr çarptı sandım; sonra belimin hafiflediğini fark ettim.")),
    m(_t("Bir çocuktu; tezgâhların arasından sıyrılıp bir çardağa, oradan bir dama tırmandı, ben de soluk soluğa peşinden gittim.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.45 }, { id: "carsi", vol: 0.2 }] },
    m(_t("Damların üstünde bambaşka bir şehir vardı; çamaşır iplerinin, kiremitlerin, sessizce koşan çıplak ayakların şehri.")),
    soz("findik", _t("Abla! Peşimden geldi, bırakmadı!")),
    m(_t("Bir bacanın gölgesinden bir kadın çıktı; saçı kısacık kesilmişti, gözleri bir kedininki gibi sarıydı, elinde de benim kesem sallanıyordu.")),
    soz("sirma", _t("Kedileri izleyen kediyi görür. Keseni al. Bir bakır fazlası var; yorulmuşsundur.")),
    soz("sirma", _t("Bu Fındık. En küçüğümüz, en hızlımız. Biz Lonca'dan çalarız, Aşağı mahalleye veririz. Kışın orada çocuklar donar.")),
    m(_t("Fındık burnunu silip bana sırıttı; ön dişlerinden biri eksikti, elleri isten kapkaraydı.")),
    soz("sirma", _t("Bizim tek bir yasamız var: Lonca'dan al, Aşağı'ya ver, asla sayma. Ayakların iyi. Elin de iyiyse yarın gece gel.")),
  ] },
  gk_sinav: { id: "gk_sinav", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m(_t("Kâtibin odası deponun üstündeydi, ve kapısı kilitsizdi; o gece bunu hiç garip bulmadım.")),
    m(_t("Kâtip yaşlı bir adamdı, masasının başında uyuyakalmıştı; mührü belinden usulca çözüp aldım, bir kez döndü ama uyanmadı.")),
    m(_t("Masada iki tabak vardı, ikisi de boş. Biri büyük, biri bir çocuğunki kadar küçük.")),
    { t: "gorsel", art: "yer_karacam", gece: true },
    soz("sirma", _t("Gördünüz mü? Elinde mühür, nefesi düzgün. Kedi bu.")),
    m(_t("Dama çıktığımda çocuklar sessizce güldüler; içlerinden biri bana bir kedi tüyü uzattı.")),
    { t: "sec", prompt: _t("Kedilere neden katılıyorsun?"), secenekler: [
      { ad: _t("Aşağı mahalle için."), flag: "gk_durust", sonra: [soz("sen", _t("Donan çocukları gördüm. Taşpınar'da da donuyorlardı.")), soz("sirma", _t("O zaman bizdensin."))] },
      { ad: _t("Lonca'yı içeriden görmek için."), flag: "gk_casus", sonra: [soz("sen", _t("Lonca'nın ne sakladığını görmek istiyorum.")), soz("sirma", _t("Dürüst bir yalancı. Bunu da severiz."))] },
    ] },
    m(_t("Herkes dağılınca biraz ötede, bir bacanın dibinde Fındık'ı gördüm; yanında temiz giysili, saçları örgülü bir kız vardı.")),
    m(_t("Kız bir kiremidin üstüne tebeşirle bir şey yazıyordu, Fındık da dilini dişlerinin arasına sıkıştırmış, harfleri tek tek kopyalıyordu.")),
    soz("findik", _t("Bu Nar. Yukarılı. Kimseye söyleme. Bana yazmayı öğretiyor, ben de ona damlarda düşmemeyi.")),
    soz("nar", _t("Bacaya bir pençe çizersek \"buradayım\" demek. Siz de çizebilirsiniz. Ama yalnız bir kez.")),
  ] },
  gk_ambar: { id: "gk_ambar", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m(_t("Muhafızlar yere serilince Kediler sandıkları birer birer açtı; torbalar kor taşıyla doldu.")),
    m(_t("Ambarın arka kapısı aralık duruyordu; Sırma omuz silkip \"Şans,\" dedi. Ben de öyle sandım.")),
    { t: "gorsel", art: "yer_karacam" },
    m(_t("Aşağı mahalleye indik; yamuk evler, isten kararmış pencereler ve kapı eşiklerinde, soğuktan birbirine sokulmuş bekleyen çocuklar.")),
    m(_t("Her eve bir taş bıraktık; kadınlar taşı ocağın yanına koyup ellerini üstüne tuttular, sanki dua ediyorlarmış gibi.")),
    m(_t("Bir kız taşı yanağına bastırıp güldü; Sırma birden arkasını döndü, ağladığını görmeyeyim diye.")),
    soz("sirma", _t("Lonca bunu bir yılda yapmadı. Biz bir gecede yaptık.")),
    m(_t("Torbalar boşalınca Fındık kayboldu. Onu Yukarı mahallenin ilk damında buldum; avucundaki son taşı Nar'ın avucuna koyuyordu.")),
    soz("nar", _t("Bizim evimiz sıcak. Buna ihtiyacım yok.")),
    soz("findik", _t("İhtiyaç için değil. İlk taş. İlk taş hep birine verilir.")),
    m(_t("Nar taşı göğsüne bastırdı ve bir şey demedi; sonra cebinden bir tahta çıkardı, üstünde Fındık'ın atmayı öğrendiği ilk çentikler vardı.")),
  ] },
  gk_cetele: { id: "gk_cetele", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam" },
    m(_t("Üçüncü soygundan sonra Fındık beni bir bacanın arkasına çekti ve gömleğinin altından tahtayı çıkardı.")),
    soz("findik", _t("Nar her geceyi say dedi. Saymak yasak, biliyorum. Ama Nar sayınca her şey daha az korkutucu oluyor.")),
    { t: "incele", prompt: _t("Fındık'ın tahtasına bakıyorum."), spots: [
      { x: 0.25, y: 0.4, label: _t("Geceler"), text: _t("Üç soygun, üç gece; hepsi ayın aynı gününde, Lonca'nın sayım gününden bir gün önce.") },
      { x: 0.55, y: 0.45, label: _t("Muhafız"), text: _t("Her gecenin yanında iki küçük çizgi: muhafızlar. Hiç üç olmamış, hiç bir olmamış.") },
      { x: 0.75, y: 0.6, label: _t("Sandık"), text: _t("Sandıkların sayısı, Nar'ın düzgün eliyle: yüz, yüz, yüz.") },
    ] },
    m(_t("Bir şans üç kez aynı gece, aynı sayıda muhafızla, aynı sayıda sandıkla gelmezdi. Biri kapıyı bizim için açık bırakıyordu.")),
    soz("sirma", _t("Ne yapıyorsunuz orada?")),
    m(_t("Sırma tahtayı Fındık'ın elinden kaptı, çentiklere bir baktı, sonra yüzü kireç gibi oldu ve tahtayı damdan aşağı fırlattı.")),
    soz("sirma", _t("Sayma! Bu yasayı Tekir koydu. Tekir öldü ve bize bundan başka bir şey bırakmadı.")),
    m(_t("Fındık o gece hiç konuşmadı. Sabaha karşı aşağı inip tahtayı çamurun içinden çıkardı, temizledi ve yine gömleğinin altına sakladı.")),
  ] },
  gk_tebesir: { id: "gk_tebesir", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m(_t("Fındık'ı kâtibin penceresinin altında, kiremitlerin üstünde buldum; dizlerini göğsüne çekmiş, yumruklarını sıkmıştı.")),
    soz("findik", _t("Nar içerideydi. Kâtibin masasında. Elinde kalem.")),
    soz("findik", _t("Önünde bir liste vardı. Bizim adlarımız. Damdaki adlarımız, Nar'ın eliyle. Ona öğrettiğim her şeyi yazmış.")),
    m(_t("Arkamızda bir pencere açıldı; Nar başını uzattı, gözleri şişmişti, elinde sıcak bir tas çorba vardı.")),
    soz("nar", _t("Fındık, dur. Dedeme yemek getiriyorum, hep getiririm. Kâğıtları ben...")),
    soz("findik", _t("Lonca'nın kedisi.")),
    { t: "tek", id: "olay_tebesir", vol: 0.9 },
    m(_t("Fındık cebinden Nar'ın ona verdiği tebeşiri çıkardı ve kırdı; iki yarısını kiremidin üstüne bıraktı ve bir kez bile dönüp bakmadan damlardan uzaklaştı.")),
    m(_t("O gece Kediler toplandı. Sırma, Nar'ın bir daha damlara çıkmayacağını söyledi; kimse karşı çıkmadı. Nar'ın pençe işareti cevapsız kaldı.")),
    { t: "bekle", ms: 900 },
    { t: "gorsel", art: "yer_karacam", gece: true },
    m(_t("Sabaha karşı Nar'ın penceresinin dibine gittim. Kırık tebeşirin iki yarısı oradaydı, yanında da yağmurdan ıslanmış katlı bir kâğıt.")),
    { t: "incele", prompt: _t("Nar'ın kâğıdına bakıyorum."), spots: [
      { x: 0.35, y: 0.35, label: _t("Liste"), text: _t("Kedilerin damdaki adları, Nar'ın yuvarlak eliyle; kenarında başka, titrek bir elden kopyalandığı belli olan çizgiler.") },
      { x: 0.6, y: 0.5, label: _t("Asıl kâğıt"), text: _t("Altta, yaşlı bir elin yazısı: \"Çalınma payı: yüz sandık. Geceler: sayım öncesi.\" Kâtibin yazısı.") },
      { x: 0.5, y: 0.82, label: _t("En alt"), text: _t("Listenin en altına, kocaman, özenli harflerle tek bir ad yazılmış: Fındık. Nar'ın yazabildiği ilk ad.") },
    ] },
    m(_t("Nar yazıyı yalnızca alıştırma için kopyalamıştı; ama yaşlı elin yazdığı satırı da okumuş olmalıydı. Bir şey biliyordu, ve susuyordu.")),
    { t: "sec", prompt: _t("Ne yaparsın?"), secenekler: [
      { ad: _t("Fındık'a anlatırım."), flag: "gk_anlat", sonra: [soz("sen", _t("Fındık, listenin altında senin adın var. Onu yazmayı öğreniyordu.")), soz("findik", _t("Sen de mi onun tarafındasın?")), m(_t("İnanmadı; öfke ona daha kolay geldi. Ama tahtayı bir daha hiç fırlatmadı."))] },
      { ad: _t("Susarım, sırrı Nar'a bırakırım."), flag: "gk_sus", sonra: [m(_t("Kâğıdı katlayıp pencerenin pervazına bıraktım, tebeşirin iki yarısını da yanına.")), m(_t("Perde bir parmak aralandı, sonra kapandı."))] },
    ] },
  ] },
  gk_tekir: { id: "gk_tekir", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.5 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam", gece: true },
    m(_t("Kâtip gece yarısı Lonca'nın arka kapısından çıktı; bastonunu kapının yanına bıraktı, ve bastonsuz, bir genç gibi bir saçağa tutunup dama çıktı.")),
    { t: "tek", id: "olay_kedi_islik", vol: 0.7 },
    m(_t("Damların üstünde durdu ve ıslık çaldı; üç uzun, bir kısa. Kedilerin ıslığı.")),
    m(_t("Bir bacanın arkasından Sırma çıktı. Beni izlemiş olmalıydı. Yüzü bir çocuğunki gibiydi.")),
    soz("sirma", _t("Tekir.")),
    soz("tekir", _t("Büyümüşsün, kızım. Sesin annene benzemiş.")),
    soz("sirma", _t("Öldün sandık. Mezarına taş taşıdık.")),
    soz("tekir", _t("Ölen, Kediler'in Tekir'iydi. Kalan Lonca'nın kâtibi. İkisi aynı evde oturamaz.")),
    m(_t("Sırma'nın sesi titredi, sonra keskinleşti.")),
    soz("sirma", _t("Kapıyı sen açık bırakıyordun.")),
    soz("tekir", _t("Her kış yüz sandık. Lonca onları çalınsın diye ayırır. Aşağı mahalle ısınır, öfkesi söner, kimse taş atmaz. Ben bu hesabı yaptım.")),
    soz("tekir", _t("Sayma dedim, çünkü sayan bunu görürdü. Fındık saydı. O kızı ben okuttum.")),
    { t: "incele", prompt: _t("Tekir'in uzattığı kâğıda bakıyorum."), spots: [
      { x: 0.4, y: 0.4, label: _t("Pay"), text: _t("\"Aşağı mahallenin kış payı: yüz sandık. Çalınmaya bırakılacak. İsyan bundan ucuzdur.\"") },
      { x: 0.6, y: 0.75, label: _t("Mühür"), text: _t("Altta, terazinin üstünde bir alev: Sungur'un mührü.") },
    ] },
    { t: "sec", prompt: _t("Bu kâğıdı kime verirsin?"), secenekler: [
      { ad: _t("Derya'ya, hesabı çözsün."), flag: "gk_derya", sonra: [soz("sen", _t("Derya bu hesabı okur.")), soz("sirma", _t("Okusun. Kediler de okumayı öğrenir."))] },
      { ad: _t("Selim'e, kervanlarını korusun."), flag: "gk_selim", sonra: [soz("sen", _t("Selim'in arabalarını bunlar seçiyor.")), soz("sirma", _t("Tüccar bize borçlu kalsın. İyi."))] },
    ] },
    soz("sirma", _t("Neden?")),
    soz("tekir", _t("Çünkü bir kez çalmadan istemeyi denedik. Adı İs Gecesi oldu.")),
  ] },
  gk_yangin: { id: "gk_yangin", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }] },
    { t: "gorsel", art: "yer_karacam", gece: true },
    m(_t("Tekir'in sandığı ağırdı; içinde yarı yanmış kâğıtlar, bir çocuk ayakkabısı, bir de kurumuş bir türkü defterinin kalıntıları vardı.")),
    soz("tekir", _t("On iki yıl önce Aşağı mahalle Lonca'nın kapısına yürüdü. Çalmak için değil, istemek için. Bir türkü söyleyerek.")),
    soz("tekir", _t("Lonca kapıyı açmadı. Muhafızlar meşaleleri sokağa attı. Rüzgâr da vardı.")),
    m(_t("Tekir o geceyi anlatırken elleri hiç titremedi; yalnızca gözleri, sanki hâlâ alevlere bakıyormuş gibi, kısıldı.")),
    soz("tekir", _t("Yedi çocuk çıkardım. Birinin saçı yanıyordu, ona türkü söyledim, sustu. Sırma'ydı o.")),
    soz("tekir", _t("Sonuncusu bir beşikteydi. Annesi kapının önünde yatıyordu. Bebeğin yanağında is vardı, bir fındık kadar.")),
    m(_t("Fındık, damın kenarında, kimse fark etmeden gelmişti. Yüzü bembeyazdı.")),
    soz("findik", _t("Adımı sen mi koydun?")),
    soz("tekir", _t("Ben koydum. Ve ertesi gün Lonca'ya gidip kâtip oldum, bir daha kimse yanmasın diye. Isıyı ben sayacaktım, onlar değil.")),
    m(_t("Kâğıtlar ıslanmış, yanmış, birbirine yapışmıştı. Türkünün sözleri bir yerlerdeydi, ama hiçbirimiz okuyamıyorduk.")),
    soz("sirma", _t("Biri var.")),
    m(_t("Nar ertesi gece geldi. Fındık'a bakmadı. Kâğıtları teker teker ayırdı, mum ışığına tuttu ve okudu; Fındık da yanında, ona mumu tuttu.")),
    soz("nar", _t("\"Kapı kapanırsa dama çık, dam kapanırsa göğe. Isı bizimdir, sayan bizim.\" Bu sizin ıslığınız. Sözleri varmış.")),
    m(_t("Kül Ana'nın sesi yıllar önce aynı türküyü söylemiş olmalıydı. Eski Söz Evi'nin, yalnızca yas günlerinde söylenen isyan türküsü.")),
    soz("findik", _t("Tebeşirini kırdım.")),
    soz("nar", _t("Biliyorum. Ben de susmuştum. Dedem yüzünden.")),
    m(_t("Fındık bir şey demedi. Cebinden yeni bir tebeşir çıkardı ve Nar'ın avucuna koydu; Nar onu göğsüne bastırdı, ilk taşı bastırdığı gibi.")),
    soz("sirma", _t("Yarın gündüz Lonca'nın kapısına gideceğiz. Ama önce karar verin: Tekir'in hesabı ne olacak?")),
    { t: "sec", prompt: _t("Kediler ne yapsın?"), secenekler: [
      { ad: _t("Gün ışığında, bütün mahalleyle."), flag: "gk_gunduz", sonra: [soz("sen", _t("Çalınma payı yok artık. Mahalle kapıya gelsin, bu kez bütün şehir görsün.")), soz("tekir", _t("O zaman benim yerim kalmaz. Olsun."))] },
      { ad: _t("Anlaşma kalsın, ama artık biz sayalım."), flag: "gk_anlasma", sonra: [soz("sen", _t("Lonca yüz sandık ayırıyorsa, iki yüz ayıracak. Ve bunu artık Kediler sayacak.")), soz("tekir", _t("Saymayı öğrenmişsiniz. İyi."))] },
    ] },
  ] },
  gk_son: { id: "gk_son", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.5 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m(_t("Lonca'nın adamları yere serildiğinde meydan kalabalıktı; Aşağı mahalle, ilk kez gündüz, ilk kez yüzleri açık, Kedilerin arkasındaydı.")),
    { t: "tek", id: "olay_kalabalik", vol: 0.6 },
    m(_t("Sırma Lonca'nın kapısının önüne çıktı ve türküyü söyledi; bu kez ıslık değil, sözleriyle. Kalabalığın yarısı ikinci kıtada ona katıldı.")),
    { t: "eger", bayrak: "gk_gunduz", beats: [
      m(_t("Ambarın kapısı ardına kadar açıldı; taşlar gündüz, sayılarak, herkesin gözü önünde dağıtıldı. Nar her sandığı bir tahtaya yazdı, Fındık da okudu.")),
      m(_t("Lonca, Tekir'i ertesi hafta şehirden sürdü. Nar da onunla gitti; arabaları kuzey kapısından çıkarken Fındık bir dama tırmanıp arkalarından baktı.")),
      m(_t("O gece Fındık şehrin en yüksek bacasına bir pençe çizdi. Sabah yanında ikinci bir pençe vardı; yuvarlak, titrek, bir yolcunun eliyle.")),
    ], yoksa: [
      m(_t("Lonca'nın kâtibi kalabalığın önünde yeni hesabı okudu: iki yüz sandık, ve sayımı Kediler yapacak. Tekir okurken bir kez bile duraklamadı.")),
      m(_t("Tekir kâtip kaldı, ama artık gece damlara çıkıyordu. Nar da yanında, elinde Fındık'ın getirdiği yeni tebeşirle.")),
      m(_t("O gece Fındık ile Nar aynı bacaya iki pençe çizdi, yan yana. Sonra Nar, Fındık'ın tahtasına o gecenin ilk çentiğini attı.")),
    ] },
    { t: "eger", bayrak: "gk_anlat", beats: [ soz("findik", _t("Bana söylemiştin. İnanmadım. Sonra kendim gördüm. Söylediğin için sağ ol.")) ] },
    { t: "eger", bayrak: "gk_sus", beats: [ soz("nar", _t("Kâğıdı pervaza sen bıraktın. Bana kendi söylememe izin verdin. Sağ ol.")) ] },
    soz("sirma", _t("Kedi yasası değişti: Lonca'dan al, Aşağı'ya ver, ve say. Hep say.")),
  ] },

  /* ---- Sarnıç Okulu ---- */
  so_ders: { id: "so_ders", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m(_t("Sarnıcın en kuru kemerinin altında beş çocuk oturuyordu; kollarında dövme yoktu, ellerinde tebeşir vardı, ayakları çıplaktı.")),
    m(_t("Yukarıda Karaçam'ın sokakları dizlere kadar kardı. Burada ise taşlar ılıktı, nefesim buhar olmuyordu.")),
    soz("derya", _t("Bu çocuklar Lonca'nın sayımından kaçtı. Burada sayı yok. Ders var.")),
    m(_t("Derya dizinin üstünde eski bir defter tutuyordu; kapağı yanıktı, köşeleri kömür gibi kararmıştı.")),
    soz("derya", _t("Temür Evi'nden kalan tek defter. Yanmadan önce orada okudum. Derslerimi hâlâ bundan veriyorum.")),
    m(_t("Avucumu açtım; nefes al, topla, bırakma. Avucumda bir ateş böceği kadar ışık belirdi.")),
    m(_t("Çocuklar bir anda sustular; içlerinden en küçüğü elini ışığa uzattı ve geri çekmedi.")),
    soz("melek", _t("Lonca'nın dövmesi bundan büyük alev verir. Benim kuzenim bir ahırı yakar.")),
    soz("derya", _t("Verir. Sonra her gün bir yerden alır. Kimden aldığını söylemez.")),
    m(_t("Kenarda oturan bir oğlan, Toprak, benim çizdiğim rünü tebeşirle duvara kopyaladı; bir kerede, kusursuz.")),
    soz("derya", _t("Toprak benim en iyi öğrencim. Konuşmaz; bakar.")),
    { t: "incele", prompt: _t("Derya'nın yanık defterine bakıyorum."), spots: [
      { x: 0.32, y: 0.45, label: _t("Sol sayfa"), text: _t("İnce, eğik bir yazı: \"Aldığını geri ver. Ödev: bir ocağı söndürmeden ısısını bir eve taşı, sonra geri getir.\" Altında: L.") },
      { x: 0.68, y: 0.45, label: _t("Sağ sayfa"), text: _t("Sert, bastırılmış bir yazı: \"Isı bir yerde azsa başka yerde çoktur. Ödev: çoğu aza çek.\" Altında: S.") },
      { x: 0.5, y: 0.8, label: _t("Kenar"), text: _t("Sayfanın kenarına çocuksu bir el iki ismin arasına küçük bir terazi çizmiş.") },
    ] },
    m(_t("İki ödev aynı derste verilmiş, iki öğrenci iki ayrı yoldan gitmişti. Hangisinin doğru olduğunu defter söylemiyordu.")),
    m(_t("Ders bitince sarnıcın suyuna baktım; kıyısında, ılık taşların arasında, ince bir kırağı halkası vardı.")),
  ] },
  so_sicak: { id: "so_sicak", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.25 }] },
    { t: "gorsel", art: "yer_karacam_sarnic" },
    m(_t("Sıcaklık bir su gibi akıyordu; elimi taşlara koyup onu izledim, kemerden kemere, merdivenden aşağı, sarnıcın en dibine.")),
    m(_t("Orada su yoktu. Pas tutmuş, kilitli bir demir kapı vardı, ve kapının taşları elimi yakacak kadar sıcaktı.")),
    m(_t("Kapının üstündeki kemerde ise tavandan buz sarkıyordu; sıcağın tam üstünde bir avuç kış.")),
    { t: "bekle", ms: 800 },
    soz("derya", _t("Oraya inme.")),
    m(_t("Derya arkamdaydı; ne zaman geldiğini duymamıştım. Elindeki fener titriyordu.")),
    soz("sen", _t("Kapının ardında ne var?")),
    soz("derya", _t("Çocukların yalınayak dolaşabilmesi. Bu kadarını bil, yeter.")),
    m(_t("Derya'yı tanıdığımdan beri ilk kez benden bir şey saklıyordu; yüzüne bakınca, kendinden de sakladığını anladım.")),
  ] },
  so_melek: { id: "so_melek", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.55 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m(_t("Lonca'nın kapısının önünde uzun bir kuyruk vardı; on iki yaşına basmış çocuklar, yanlarında, elleri omuzlarında anneleri.")),
    m(_t("Melek kuyruğun ortasındaydı, tek başına; kolunu şimdiden dirseğine kadar sıvamıştı.")),
    m(_t("Kapının yanındaki tahtada yazıyordu: \"Dövmeli çocuğun hanesine kış boyu kömür. Lonca'nın lütfu.\"")),
    soz("melek", _t("Babam depoda hamal. Sırtı tutmuyor artık. Bu kış kömürümüz yok.")),
    soz("melek", _t("Gitme deme. Sen kolay söylersin. Senin ateşin var.")),
    { t: "sec", prompt: _t("Melek'e ne dersin?"), secenekler: [
      { ad: _t("Avucunda alevi göster."), flag: "so_alev", sonra: [m(_t("Avucumu açtım; alev küçüktü, ama benimdi.")), soz("sen", _t("Bu kimseden almıyor. Yavaş gelir. Gidince geri gelmez.")), soz("melek", _t("Yavaş gelen ateşle bu kış donarız."))] },
      { ad: _t("Kararı ona bırak."), flag: "so_birak", sonra: [soz("sen", _t("Karar senin. Ama dövmeden sonra bir daha dövmesiz olamazsın.")), m(_t("Melek dönüp kuyruğa baktı; kuyruk ona bakmadı."))] },
    ] },
    m(_t("Kuyruk bir adım ilerledi. Melek de ilerledi. Sonra durdu, ve bir sonraki adımı atmadı.")),
    m(_t("Kuyruktan çıkıp elimi tuttu, ve sarnıcın kapısına varana kadar bir kez bile bırakmadı.")),
    soz("melek", _t("Yarın belki. Bugün değil.")),
    m(_t("Kapının önündeki bir muhafız gidişimizi izledi; Melek'in yüzünü bir kâğıda bakıp bakıp ezberliyordu.")),
  ] },
  so_baskin: { id: "so_baskin", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_sarnic", gece: true },
    m(_t("Muhafızlar geri çekildi; biri giderken gizli kapının taşına bastı, nerede olduğunu çok iyi biliyordu.")),
    m(_t("O kapıyı okuldan başka kimse bilmiyordu.")),
    soz("derya", _t("Biri söyledi.")),
    m(_t("Bütün gözler aynı anda Melek'e döndü. Dün Lonca'nın kapısındaydı; herkes görmüştü.")),
    soz("melek", _t("Ben değildim. Ben kuyruktan çıktım. Ben... siz gördünüz.")),
    m(_t("Kimse bir şey demedi. Bir çocuk minderini Melek'in yanından çekip başka bir duvarın dibine götürdü.")),
    m(_t("Melek Derya'nın eteğine sarılıp hıçkıra hıçkıra ağladı; Derya onu itmedi, ama saçını da okşamadı.")),
    m(_t("Toprak ise kenarda duruyordu; gözleri kupkuruydu, elleri ceplerindeydi, bakışları da kimseye değil, yukarıya, tavana dönüktü.")),
  ] },
  so_toprak: { id: "so_toprak", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m(_t("Hanın arka kapısında Toprak'ı buldum; beni görünce kaçmadı. Cebinden üç kor taşı çıkarıp bana uzattı.")),
    soz("toprak", _t("Ninem için. Her söylediğim şey için üç taş.")),
    soz("toprak", _t("Melek değildi. Ben söyledim. Onu da söyleyecektim, yarın.")),
    m(_t("Sonra katlanmış bir kâğıt çıkardı; yazısı iri iri, bir emir gibiydi.")),
    m(_t("\"Dövmesiz çocukların ellerini yokla. En soğuk eller kimin? Bildir. Vezir'in emri.\""), true),
    soz("toprak", _t("En soğuk eller seninkiydi. Seni de söyledim.")),
    { t: "bekle", ms: 1000 },
    soz("sen", _t("Neden?")),
    soz("toprak", _t("Ninemin evi sarnıcın tam üstünde. Okul açıldığından beri her kış biraz daha soğuyor.")),
    soz("toprak", _t("Taşı ocağın yanına koyuyorum, ısıtmıyor. Duvarlar içeriden kırağı tutuyor. Ninem artık yataktan kalkmıyor.")),
    m(_t("Sarnıcın sıcaklığını düşündüm; dipteki demir kapıyı, kapının üstünde sarkan buzu. Isı bir yerde çoksa...")),
    { t: "sec", prompt: _t("Toprak'a ne yaparsın?"), secenekler: [
      { ad: _t("Affederim, okula dönsün."), flag: "so_affet", sonra: [soz("sen", _t("Ninene taşı ben bulurum. Isı vermeyen taşı değil.")), m(_t("Toprak o gün ilk kez ağladı."))] },
      { ad: _t("Derya'ya bırakırım."), flag: "so_kov", sonra: [soz("sen", _t("Kararı Derya verir. Ama önce ninenin evini görmek istiyorum.")), m(_t("Toprak başını salladı; korkmuyordu, yorgundu."))] },
    ] },
    soz("toprak", _t("Gel. Ninemin evinin duvarına elini koy. Ne olduğunu sen söyle.")),
  ] },
  so_ocak: { id: "so_ocak", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam", gece: true },
    m(_t("Toprak'ın ninesinin evi bir mezar kadar sessizdi. Yaşlı kadın üç battaniyenin altındaydı, nefesi pencereyi buğuluyordu.")),
    m(_t("Duvara elimi koydum. Isı duvardan akıp gidiyordu; yukarı değil, dışarı değil, aşağı, toprağın içine, sarnıca doğru.")),
    m(_t("Komşu evde de aynıydı; ondan sonrakinde de. Sarnıcın üstündeki bütün sokak, aşağıdaki bir şeye doğru soğuyordu.")),
    { t: "gorsel", art: "yer_karacam_sarnic", gece: true },
    m(_t("Demir kapının kilidi eskiydi, ama dişleri inceydi; Derya'nın tebeşiriyle aynı ince elden çıkmıştı.")),
    { t: "tek", id: "olay_kapi_gicirti", vol: 0.8 },
    m(_t("Kapı açıldı. İçeride, bir fırın büyüklüğünde, taştan bir ocak yanıyordu; odun yoktu, kömür yoktu, alevi ise maviydi.")),
    m(_t("Ocağın çevresine, yere, duvara, tavana rünler çizilmişti; hepsi içeriye, aleve dönük, hepsi alan, hiçbiri veren değil.")),
    { t: "incele", prompt: _t("Ocağın başındayım."), spots: [
      { x: 0.3, y: 0.4, label: _t("Rünler"), text: _t("Duvardaki rünlerden biri yanık defterin sağ sayfasındakinin aynısı: \"Çoğu aza çek.\" S.'nin ödevi.") },
      { x: 0.65, y: 0.6, label: _t("Alev"), text: _t("Mavi alevin içinde, çok uzaklardan geliyormuş gibi, bir öksürük sesi; yukarıdaki evlerden birinin.") },
      { x: 0.5, y: 0.85, label: _t("Kül"), text: _t("Ocağın dibinde küçük bir tebeşir parçası; yarısı kırık, Derya'nınki.") },
    ] },
    soz("derya", _t("Ben yaptım.")),
    m(_t("Derya kapının eşiğindeydi; bu sefer feneri yoktu. Yüzünü mavi alev aydınlatıyordu.")),
    soz("derya", _t("İlk kış iki çocuk donarak öldü. Bu sarnıçta, benim dersimde. Ertesi gün defteri açtım, Sungur'un ödevini buldum.")),
    soz("sen", _t("S. Sungur muydu?")),
    soz("derya", _t("Temür Evi'nde aynı sırada oturduk. O ödevi en iyi o yapardı. Şimdi Lonca'nın Ocağı da o ödevin büyüğü.")),
    soz("derya", _t("Yukarıdaki evleri biliyordum. Biraz, dedim. Az bir şey. Çocuklar donmasın yeter.")),
    m(_t("Toprak arkamızdaydı. Ocağa baktı, sonra Derya'ya baktı. Hiçbir şey demedi; bakar, demişti Derya, konuşmaz.")),
    soz("toprak", _t("Ninem.")),
    m(_t("Derya dizlerinin üstüne çöktü. Elini ocağın ağzına koydu, ve rünleri birer birer, tersinden, sildi.")),
    { t: "tek", id: "olay_sonme", vol: 0.8 },
    m(_t("Mavi alev küçüldü, sarardı, söndü. Sarnıcın taşları bir nefes içinde soğudu; yukarıda bir yerde bir pencere açıldı.")),
    soz("derya", _t("Annenin ödevi bunun tersiydi. Aldığını geri ver. Ben yanlış sayfayı ezberlemişim.")),
    m(_t("O gece çocukları ben ısıttım; avucumdan, yavaş yavaş, kimseden almadan. Az geldi. Ama yetti.")),
  ] },
  so_tasima: { id: "so_tasima", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    m(_t("Kül Ana bizi Kül mahallesinin en dibine, kapısı kemerli, çatısı çökmüş, isten kapkara bir yapıya götürdü.")),
    soz("kulana", _t("Temür Evi. Yangından beri içinde kimse bir şey öğrenmedi.")),
    m(_t("Derya eşikte durdu; içeri girmedi. Sonra ayakkabılarını çıkardı, çocuklar gibi, ve yalınayak girdi.")),
    m(_t("Yıkıntıyı hep birlikte temizledik; kirişlerin altından kararmış sıralar çıktı, sıraların birinin üstünde iki harf kazınmıştı.")),
    m(_t("L. ve S. Aralarında, çocuksu bir elle, küçük bir terazi."), true),
    soz("derya", _t("Ben çizdim onu. Ortada otururdum. İkisi de beni severdi; ben ikisini de.")),
    soz("derya", _t("L. annendi. Mektuplarının hepsini o sıranın üstünde yazmayı öğrendi.")),
    m(_t("Elimi sıraya koydum; ahşap soğuktu, ama altında, çok derinde, bir yerde, eski bir ısı vardı. Kimseden alınmamış.")),
    { t: "eger", bayrak: "so_affet", beats: [ m(_t("Toprak sıranın yanına bir minder serdi; ninesi Ardıç'a onunla birlikte gelmişti, yanaklarına renk gelmişti.")) ] },
    m(_t("Melek'in kolu hâlâ boştu. Kalabalığın arasından ilk o geçip ocağın başına oturdu; Lonca'nın kömürü olmadan bir kış geçirmişlerdi.")),
    m(_t("İlk ateşi Kül Ana yaktı, odunla, eski usul. Derya tebeşirini çıkardı; yarısı kırıktı, ocağın dibinde bulduğum parçayla birleşti.")),
    soz("derya", _t("Al. Bundan sonra dersi sen ver. Ben yanlış sayfadan öğrettim; sen doğrusunu öğret.")),
    m(_t("Okulun yeni yerindeki ilk dersimi verdim; konusu, aldığını geri vermekti. Toprak en öndeydi. Bu kez konuştu.")),
  ] },

  /* ---- Gülizar'ın kardeşi ---- */
  gz_gecit: { id: "gz_gecit", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.7 }] },
    { t: "gorsel", art: "yer_ayaz_gecit" },
    m(_t("Kurtlar dağılınca karın altından bir arabanın şekli belirdi; brandası yırtılmış, tekerleği kırılmıştı.")),
    { t: "incele", prompt: _t("Ilgaz'ın arabasının başındayım."), spots: [
      { x: 0.35, y: 0.6, label: _t("Ilgaz"), text: _t("Sürücü yerinde bir adam oturuyor; Gülizar'ın gözleri, kirpiklerini kırağı tutmuş.") },
      { x: 0.6, y: 0.5, label: "Ok", text: _t("Sırtına bir ok saplanmış, tüyü kırmızı; onu öldüren soğuk olmamış.") },
      { x: 0.78, y: 0.7, label: _t("Çanta"), text: _t("Koltuğun altında deri bir çanta var, ağzı mühürlü; mühürde küçük bir terazi.") },
    ] },
    m(_t("Ölçerlerin terazisiydi; çantayı açmadım, onu Gülizar'a götürecektim.")),
    m(_t("Ilgaz'ın gözlerini kapattım, yüzündeki karı avucumla sildim.")),
  ] },
  gz_ok: { id: "gz_ok", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ayaz_mutfak" },
    { t: "tek", id: "olay_harlama", vol: 0.7 },
    m(_t("Gülizar oku uzun uzun elinde tuttu; ağlamadı, kalkıp ocağın ateşini harladı.")),
    soz("gulizar", _t("Kırmızı tüy gümrükçünün. Geçidin ağzında beratı soran adam.")),
    soz("gulizar", _t("Kardeşim kervan sürmüyordu sadece. Bir şey kaçırıyordu. Hep gülerdi.")),
    m(_t("Gülizar kilerdeki muhafızın lafına kulak misafiri olmuştu; Lonca, Ölçer L.'nin mektuplarını yolda durdurtuyormuş.")),
    soz("gulizar", _t("On bir yıl. Kulenin kadını her yıl bir mektup yazdı. Kardeşim her yıl birini kaçırdı.")),
    soz("gulizar", _t("Sonuncusunda yakalandı.")),
    m(_t("Gülizar tezgâhın başına geçip bıçağı bileylemeye başladı; elini tuttum, bıçağı bıraktı.")),
  ] },
  gz_mektup: { id: "gz_mektup", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_mektup" },
    m(_t("Çantada on bir mektup vardı; her birinin üstünde benim adım yazıyordu, her biri bir yılın.")),
    anne(_t("Sekiz yaşındasın. Dişin düştü mü? Ben burada bir pencereyi ısıtmayı öğrendim.")),
    anne(_t("On yaşındasın. Çoban sana keçi sağmayı öğretti mi? Ben her gün kilidi sayıyorum.")),
    anne(_t("On iki yaşındasın. Lonca geldiyse ahıra saklan. Çoban bilir.")),
    m(_t("Çoban biliyordu; bütün o yıllar boyunca biliyordu, ve bana hiç söylemedi.")),
    anne(_t("On beş yaşındasın. Ellerin hâlâ soğuk mu? Özür dilerim. Bunu sana ben yaptım.")),
    { t: "bekle", ms: 1200 },
    anne(_t("On sekiz yaşındasın. Geliyorsan, Zehra'ya uğra. Ona bir not yolladım.")),
    m(_t("On iki yıl boyunca \"Bir mektup bile yazmadı\" demiştim; her yıl yazmış.")),
    m(_t("Mektupları defterimin sayfalarının arasına koydum; defter ilk kez, elimde, ağırlaştı.")),
  ] },
};
Object.assign(YAN_SCENES, AHIT_SCENES, ONUNCU_SCENES);
