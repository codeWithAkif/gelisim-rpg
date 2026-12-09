// Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar.
//  Gece Kedileri (Karaçam, hırsızlar loncası): yoksula kor taşı çalan hırsızlar; taşlar mahalleyi daha çok üşütür,
//    ambarın kapısını onlara açan Lonca'nın kendisidir. Defterde Yaren'in hanı ve sayımcının payı çıkar.
//  Sarnıç Okulu (Karaçam → Ardıç, büyücüler okulu): Derya dövmesiz çocuklara rün öğretir. Muhbir en sevilen öğrencidir;
//    ona para veren adam "en soğuk elleri" arıyordur: Sungur'un açık hesap araması.
//  Gülizar'ın kardeşi (Ayazkale): geçitte donan Ilgaz okla vurulmuş; arabasında annemin bana yazdığı on bir mektup.
// Kurgu: docs/hikaye-omurgasi.md. Yazım: docs/anlatim-rehberi.md. Yalnız tür alır (döngüsel bağımlılık olmasın).
import { _t } from "../i18n";
import type { QuestDef, Npc } from "./world";
import type { Milestone } from "./story";
import type { Scene, Beat } from "./scenes";
import type { GameState } from "../engine/state";
import type { SecimEtki } from "./taspinar";

// teslim bekleyen iş henüz bitmiş sayılmaz: sahnesi işi verenin yanında, ödülle birlikte oynar
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);

/* ---------- kişiler ---------- */
export const YAN_NPCS: Npc[] = [
  { id: "sirma", name: _t("Kedi Sırma"), role: _t("Gece Kedileri'nin başı"), region: "karacam", giver: "koylu", note: _t("Damlarda yaşar, kapıdan girmez. Lonca'dan çaldığını yoksula dağıttığını söyler.") },
];
export const YAN_NPC_PLACE: Record<string, string> = { sirma: "karacam" };

/* ---------- görevler ---------- */
const Y = (o: QuestDef): QuestDef => o;
export const YAN_QUESTS: QuestDef[] = [
  // Gece Kedileri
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
    rewards: { money: 6, items: { ok: 4 }, gains: { taktik: 0.8 }, note: _t("Kediler taşları torbalara doldurdu. Sırma sana bir torba uzattı; Aşağı mahalleye sen götürdün.") } }),
  Y({ id: "gk_soguk", after: "gk_ambar", title: _t("Soğuyan mahalle"), giverNpc: "sirma", importance: "onemli", minutes: 60, at: "karacam", doneText: _t("Mahalleyi dolaş"),
    oyun: { kind: "hafiza", ad: _t("Evleri hatırla"), beceri: "hafiza" },
    text: _t("Aradan bir hafta geçti. Sırma kapıda belirdiğinde sesi titriyordu: \"Aşağı mahallede çocuklar hastalanıyor. Gel, bak.\""),
    rewards: { money: 2, gains: { analiz: 1, insan_okuma: 0.8 }, note: _t("Taşları evlerden tek tek topladın. Torbalar ağırdı; taşlar soğuktu.") } }),
  Y({ id: "gk_son", after: "gk_soguk", teslim: true, title: _t("Kedinin hesabı"), giverNpc: "sirma", importance: "hayati", night: true, minutes: 90, at: "karacam_han",
    text: _t("Kedilerin fazla taşlarını alan aracı bu gece hanın avlusunda taşları teslim alacak; Sırma onun kim olduğunu kendi gözüyle görmek istiyor, ama aracının yanında adamları var."),
    battle: { enemies: ["haydut", "haydut"], map: "kervan_yolu" },
    rewards: { money: 12, relics: ["kedi_pencesi"], note: _t("Aracının defteri senin elinde. Sırma bir kedi pençesi kolye taktı boynuna: \"Kedilerin borcu.\"") } }),

  // Sarnıç Okulu
  Y({ id: "so_ders", after: "k_derya", title: _t("Sarnıçtaki ders"), giverNpc: "derya", importance: "basit", minutes: 60, at: "karacam_sarnic", doneText: _t("Derse gir"),
    oyun: { kind: "hafiza", ad: _t("Rünleri eşle"), beceri: "hafiza" },
    text: _t("Derya bir sabah elimden tutup beni sarnıcın içerisine götürdü: \"Sarnıçta yalnız değilim. Kolu boş çocuklar var. Bugün onlara sen ders ver; ateşi nasıl topladığını göster.\""),
    rewards: { money: 2, gains: { hafiza: 0.8, hitabet: 0.8 }, note: _t("Çocuklar avucunun ışığına bakıp sustu. Derya ilk kez güldü.") } }),
  Y({ id: "so_melek", after: "so_ders", title: _t("Kayıp öğrenci"), giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_lonca", doneText: _t("Melek'i bul"),
    oyun: { kind: "kosu", ad: _t("Kalabalığı yar"), beceri: "kardiyo" },
    text: _t("Okulun en hırslısı Melek o sabah derse gelmedi; Derya'nın yüzü bembeyazdı: \"Lonca bugün dövme kapısını açtı.\""),
    rewards: { gains: { hitabet: 1, insan_okuma: 0.6 }, note: _t("Melek'i kapının önündeki kuyruktan çektin. Elini bırakmadı.") } }),
  Y({ id: "so_baskin", after: "so_melek", title: _t("Sarnıç baskını"), giverNpc: "derya", importance: "onemli", night: true, minutes: 90, at: "karacam_sarnic",
    text: _t("Muhafızlar, okuldan başka kimsenin bilmediği gizli kapıdan sarnıca iniyorlar; çocuklar arkada saklanırken muhafızları sen karşıla."),
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 5, gains: { taktik: 0.8, irade: 0.6 }, note: _t("Muhafızlar çekildi. Çocukların hepsi orada. Biri hariç herkes ağlıyordu.") } }),
  Y({ id: "so_toprak", after: "so_baskin", title: _t("Muhbir"), giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_han", doneText: _t("Toprak'ı bul"),
    oyun: { kind: "iz", ad: _t("İzleri oku"), beceri: "insan_okuma", tema: "insan" },
    text: _t("Baskın gecesi ağlamayan tek çocuk, Derya'nın en sevdiği öğrencisi Toprak'tı; akşam onun hanın arka kapısına gittiğini görmüşler."),
    rewards: { gains: { insan_okuma: 1, analiz: 0.6 }, note: _t("Toprak'ın cebinde üç kor taşı ve katlanmış bir kâğıt vardı.") } }),
  Y({ id: "so_tasima", after: "d_kul", title: _t("Okulu taşımak"), giverNpc: "kulana", importance: "onemli", minutes: 60, at: "ardic_kul", doneText: _t("Okulu kur"),
    oyun: { kind: "odun", ad: _t("Yıkıntıyı temizle"), beceri: "ust_govde" },
    text: _t("Karaçam artık güvenli olmadığından Derya okulun çocuklarıyla Ardıç'a gelmek istiyor; Kül Ana yıkıntıların arasında bir yer gösterdi: \"Çatısı yok ama ateşi var.\""),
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

/* ---------- kadim eşyalar ---------- */
export const YAN_RELICS = {
  kedi_pencesi: { id: "kedi_pencesi", name: _t("Kedi pençesi"), source: _t("Gece Kedileri"), desc: _t("Sırma'nın boynundan çıkardığı gümüş bir pençe. Takanın adımı hafifler, eli titremez."), boosts: { el_becerisi: 3, aldatma: 2, gorus: 2 } },
  derya_tebesiri: { id: "derya_tebesiri", name: _t("Derya'nın tebeşiri"), source: _t("Sarnıç Okulu"), desc: _t("Yarısı kırık bir tebeşir. Bir teraziyi kaç kez çizdiğini kimse bilmiyor. Elinde düşüncen berraklaşır."), boosts: { analiz: 3, hafiza: 2, mana: 2 } },
  annenin_mektuplari: { id: "annenin_mektuplari", name: _t("Annenin mektupları"), source: _t("Kar geçidi"), desc: _t("On bir yıl, on bir mektup. Hiçbiri sana ulaşmadı; hepsi şimdi defterinin arasında. Okuyan korkmaz."), boosts: { irade: 3, stres: 3, hafiza: 1 } },
};

/* ---------- seçimlerin etkisi ---------- */
export const YAN_SECIM: Record<string, SecimEtki> = {
  gk_durust: { gains: { hitabet: 0.5 }, dost: { sirma: 1 }, metin: _t("Dürüst konuştun: Sırma ile dostluk +1.") },
  gk_casus: { gains: { aldatma: 0.6 }, metin: _t("Niyetini sakladın: Aldatma gelişti.") },
  gk_derya: { gains: { analiz: 0.6 }, dost: { derya: 1 }, metin: _t("Defter Derya'da: Derya ile dostluk +1.") },
  gk_selim: { gains: { hitabet: 0.4 }, dost: { selim: 1 }, metin: _t("Defter Selim'de: Selim ile dostluk +1.") },
  so_alev: { gains: { ates: 0.3, hitabet: 0.3 }, dost: { derya: 1 }, metin: _t("Alevini gösterdin: Derya ile dostluk +1.") },
  so_birak: { gains: { insan_okuma: 0.6 }, metin: _t("Kararı Melek'e bıraktın: İnsan okuma gelişti.") },
  so_affet: { gains: { irade: 0.5 }, dost: { derya: 0.5 }, metin: _t("Toprak'ı affettin: İrade gelişti.") },
  so_kov: { gains: { analiz: 0.4 }, dost: { derya: 1 }, metin: _t("Kararı Derya'ya bıraktın: Derya ile dostluk +1.") },
};

/* ---------- hikâye sayfaları (yan) ---------- */
export const YAN_MILESTONES: Record<"b2" | "b3" | "b4", Milestone[]> = {
  b2: [
    { id: "gk_kese", side: true, after: "k_selim", title: _t("Gece Kedileri"), hint: _t("Selim'in dükkânının önünde biri keseni kesecek; peşinden git."), reached: s => done(s, "gk_kese"), scene: "gk_kese",
      text: _t("Kesemi kesen çocuğun peşinden damlara çıktım ve Gece Kedileri'ni buldum; başları Sırma, Lonca'dan çaldığını yoksula dağıttığını söylüyor.") },
    { id: "gk_sinav", side: true, after: "gk_kese", title: _t("Kedinin sınavı"), hint: _t("Gece Lonca deposunda kâtibin mührünü al (Sırma)."), reached: s => done(s, "gk_sinav"), scene: "gk_sinav",
      text: _t("Kâtibin mührünü belinden aldım ve Sırma beni Kedilere kabul etti. Kâtibin kapısı kilitsizdi; bunu kimse garip bulmadı.") },
    { id: "gk_ambar", side: true, after: "gk_sinav", title: _t("Ambar gecesi"), hint: _t("Kedilerle Lonca ambarına gir (Sırma)."), reached: s => done(s, "gk_ambar"), scene: "gk_ambar",
      text: _t("Lonca'nın ambarından taş çalıp Aşağı mahallenin evlerine dağıttık; ilk gece bütün ocaklar ısındı.") },
    { id: "gk_soguk", side: true, after: "gk_ambar", title: _t("Soğuyan mahalle"), hint: _t("Aşağı mahalleyi dolaş (Sırma)."), reached: s => done(s, "gk_soguk"), scene: "gk_soguk",
      text: _t("Bir hafta sonra Aşağı mahalle her zamankinden soğuktu, çünkü taşlar ısı vermiyor, çekiyordu. Kedilerin fazla taşını alan aracının da Lonca'ya çalıştığı ortaya çıktı.") },
    { id: "gk_son", side: true, after: "gk_soguk", title: _t("Kedinin hesabı"), hint: _t("Gece hanın avlusunda aracının adamlarını yen (Sırma)."), reached: s => done(s, "gk_son"), scene: "gk_son",
      text: _t("Aracının defterinde Lonca'nın mührü, Yaren'in hanından giden arabalar ve Taşpınar'daki sayımcının payı yazılıydı; ambarın kapısını Kedilere Lonca'nın kendisi açmıştı.") },
    { id: "so_ders", side: true, after: "k_derya", title: _t("Sarnıç Okulu"), hint: _t("Sarnıçta Derya'nın öğrencilerine ders ver."), reached: s => done(s, "so_ders"), scene: "so_ders",
      text: _t("Derya sarnıçta kolu boş çocuklara gizlice rün öğretiyordu; onlara ateşi nasıl topladığımı gösterdim, Toprak da çizdiğim rünü bir kerede kopyaladı.") },
    { id: "so_melek", side: true, after: "so_ders", title: _t("Kayıp öğrenci"), hint: _t("Lonca'nın dövme kapısında Melek'i bul (Derya)."), reached: s => done(s, "so_melek"), scene: "so_melek",
      text: _t("Melek dövme kuyruğunda bekliyordu; güç istiyordu, Lonca da gücü hızlı veriyordu.") },
    { id: "so_baskin", side: true, after: "so_melek", title: _t("Sarnıç baskını"), hint: _t("Sarnıca inen muhafızları durdur (Derya)."), reached: s => done(s, "so_baskin"), scene: "so_baskin",
      text: _t("Muhafızlar sarnıcın gizli kapısını biliyorlardı, demek ki biri onlara söylemişti; o gece ağlamayan tek çocuk Toprak'tı.") },
    { id: "so_toprak", side: true, after: "so_baskin", title: _t("Muhbir"), hint: _t("Toprak'ı hanın arka kapısında bul (Derya)."), reached: s => done(s, "so_toprak"), scene: "so_toprak",
      text: _t("Muhbir Toprak'tı. Ona taş veren adam dövmesiz çocukların ellerini yoklatıp en soğuk ellerin kimde olduğunu arıyordu; Toprak beni de söylemişti.") },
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
    { id: "so_tasima", side: true, after: "so_toprak", title: _t("Okulu taşımak"), hint: _t("Kül mahallesinde okula yer aç (Kül Ana)."), reached: s => done(s, "so_tasima"), scene: "so_tasima",
      text: _t("Okul Kül mahallesine taşındığında Derya tebeşirini bana verdi; Toprak ilk dersi en önde oturup dinledi.") },
  ],
};

/* ---------- sahneler ---------- */
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const anne = (text: string): Beat => ({ t: "metin", text, voice: "anne", center: true });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });

export const YAN_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  toprak: { name: "Toprak" }, // dil:yok (kişi adı; "toprak" öğesiyle karışmasın)
  sirma: { name: _t("Kedi Sırma") }, cocuk: { name: _t("Kedi yavrusu") }, melek: { name: _t("Melek") }, arac: { name: _t("Aracı") },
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
    soz("cocuk", _t("Abla! Peşimden geldi, bırakmadı!")),
    m(_t("Bir bacanın gölgesinden bir kadın çıktı; saçı kısacık kesilmişti, gözleri bir kedininki gibi sarıydı, elinde de benim kesem sallanıyordu.")),
    soz("sirma", _t("Kedileri izleyen kediyi görür. Keseni al. Bir bakır fazlası var; yorulmuşsundur.")),
    soz("sirma", _t("Biz Lonca'dan çalarız, Aşağı mahalleye veririz. Kışın orada çocuklar donar.")),
    soz("sirma", _t("Ayakların iyi. Elin de iyiyse yarın gece gel.")),
  ] },
  gk_sinav: { id: "gk_sinav", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m(_t("Kâtibin odası deponun üstündeydi, ve kapısı kilitsizdi; o gece bunu hiç garip bulmadım.")),
    m(_t("Mührü belinden usulca çözüp aldım; kâtip bir kez döndü, uykusunda bir şey mırıldandı, sonra horlamaya devam etti.")),
    { t: "gorsel", art: "yer_karacam", gece: true },
    soz("sirma", _t("Gördünüz mü? Elinde mühür, nefesi düzgün. Kedi bu.")),
    m(_t("Dama çıktığımda çocuklar sessizce güldüler; içlerinden biri bana bir kedi tüyü uzattı.")),
    { t: "sec", prompt: _t("Kedilere neden katılıyorsun?"), secenekler: [
      { ad: _t("Aşağı mahalle için."), flag: "gk_durust", sonra: [soz("sen", _t("Donan çocukları gördüm. Taşpınar'da da donuyorlardı.")), soz("sirma", _t("O zaman bizdensin."))] },
      { ad: _t("Lonca'yı içeriden görmek için."), flag: "gk_casus", sonra: [soz("sen", _t("Lonca'nın ne sakladığını görmek istiyorum.")), soz("sirma", _t("Dürüst bir yalancı. Bunu da severiz."))] },
    ] },
    soz("sirma", _t("Üç gün sonra ambar. Hazırlan.")),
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
  ] },
  gk_soguk: { id: "gk_soguk", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }] },
    { t: "gorsel", art: "yer_karacam" },
    m(_t("Bir hafta sonra Aşağı mahalleye döndüğümde bütün kapılar kapalıydı; pencerelerin içine kırağı düşmüştü.")),
    { t: "incele", prompt: _t("Kapısı aralık bir evin içine giriyorum."), spots: [
      { x: 0.3, y: 0.6, label: _t("Ocak"), text: _t("Ocağın yanındaki taş hâlâ parlıyor, ama ocak sönmüş; taşın çevresinde, yere çizilmiş gibi, bir halka kırağı var.") },
      { x: 0.65, y: 0.55, label: _t("Çocuk"), text: _t("O kız; yanağında taşın bıraktığı soluk bir iz var, battaniyesinin altında öksürüp duruyor.") },
      { x: 0.5, y: 0.3, label: _t("Kiriş"), text: _t("Kirişte bir kâğıt: \"Fazla taşları Perşembe alırım. İyi para. — Aracı.\"") },
    ] },
    m(_t("Taşlar ısı vermiyordu, çekiyordu; tıpkı Selim'in tezgâhındaki mumun alevi gibi, evdeki her şey onlara doğru eğiliyordu.")),
    soz("sirma", _t("Ben bunu bilmiyordum. Yemin ederim, bilmiyordum.")),
    m(_t("Taşları evlerden tek tek geri topladık; torbalar, getirdiğimiz geceden çok daha ağırdı.")),
    soz("sirma", _t("Fazla taşlarımızı her ay bir aracı alırdı. İyi para verirdi. Kime sattığını hiç sormadım.")),
    soz("sirma", _t("Perşembe gecesi hanın avlusunda. Bu sefer soracağım.")),
  ] },
  gk_son: { id: "gk_son", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m(_t("Aracının adamları karanlığa kaçtı, ama aracı kaçamadı; kürkünü açınca altından Lonca kâtiplerinin cüppesi çıktı.")),
    soz("arac", _t("Bana dokunursanız ambarın kapısı bir daha açılmaz.")),
    soz("sirma", _t("Açık bırakan sizdiniz.")),
    soz("arac", _t("Tabii ki biz. Taşlar evleri boşaltır, dolar. Dolu taşları biz geri alırız. Kuzeye gider.")),
    soz("arac", _t("Siz çalarsınız, Lonca dolu taş toplar. Herkes kazanır. Aşağı mahalle hariç.")),
    { t: "incele", prompt: _t("Aracının defterini açıyorum."), spots: [
      { x: 0.3, y: 0.45, label: _t("Mühür"), text: _t("Her sayfanın altında aynı mühür var, terazinin üstünde bir alev: Sungur'un mührü.") },
      { x: 0.65, y: 0.4, label: _t("Han"), text: _t("\"Ayda üç araba, Yaren'in hanından. İşaretler tamam.\"") },
      { x: 0.5, y: 0.72, label: _t("Pay"), text: _t("\"Taşpınar sayımcısı Bedri: on sepet. Soğuk bildirimleri için.\"") },
    ] },
    m(_t("Taşpınar'dan buraya kadar aynı defter, aynı mühür, aynı hesap.")),
    { t: "sec", prompt: _t("Defteri kime verirsin?"), secenekler: [
      { ad: _t("Derya'ya, hesabı çözsün."), flag: "gk_derya", sonra: [soz("sen", _t("Derya bu hesabı okur.")), soz("sirma", _t("Okusun. Kediler de okumayı öğrenir."))] },
      { ad: _t("Selim'e, kervanlarını korusun."), flag: "gk_selim", sonra: [soz("sen", _t("Selim'in arabalarını bunlar seçiyor.")), soz("sirma", _t("Tüccar bize borçlu kalsın. İyi."))] },
    ] },
    soz("sirma", _t("Kediler bir daha Lonca'nın kapısından girmeyecek. Kendi kapımızı açacağız.")),
  ] },

  /* ---- Sarnıç Okulu ---- */
  so_ders: { id: "so_ders", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m(_t("Sarnıcın en kuru kemerinin altında beş çocuk oturuyordu; kollarında dövme yoktu, ellerinde de tebeşir vardı.")),
    soz("derya", _t("Bu çocuklar Lonca'nın sayımından kaçtı. Burada sayı yok. Ders var.")),
    m(_t("Avucumu açtım; nefes al, topla, bırakma. Avucumda bir ateş böceği kadar ışık belirdi.")),
    m(_t("Çocuklar bir anda sustular; içlerinden biri, en küçüğü, elini ışığa uzattı ve geri çekmedi.")),
    soz("melek", _t("Lonca'nın dövmesi bundan büyük alev verir. Benim kuzenim bir ahırı yakar.")),
    soz("derya", _t("Verir. Sonra her gün bir yerden alır. Kimden aldığını söylemez.")),
    m(_t("Kenarda oturan bir oğlan, Toprak, benim çizdiğim rünü tebeşirle duvara kopyaladı; bir kerede, kusursuz.")),
    soz("derya", _t("Toprak benim en iyi öğrencim. Konuşmaz; bakar.")),
  ] },
  so_melek: { id: "so_melek", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.55 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m(_t("Lonca'nın kapısının önünde uzun bir kuyruk vardı; on iki yaşına basmış çocuklar, yanlarında elleri omuzlarında anneleri.")),
    m(_t("Melek kuyruğun ortasındaydı, tek başına; kolunu şimdiden dirseğine kadar sıvamıştı.")),
    soz("melek", _t("Gitme deme. Sen kolay söylersin. Senin ateşin var.")),
    { t: "sec", prompt: _t("Melek'e ne dersin?"), secenekler: [
      { ad: _t("Avucunda alevi göster."), flag: "so_alev", sonra: [m(_t("Avucumu açtım; alev küçüktü, ama benimdi.")), soz("sen", _t("Bu kimseden almıyor. Yavaş gelir. Gidince geri gelmez."))] },
      { ad: _t("Kararı ona bırak."), flag: "so_birak", sonra: [soz("sen", _t("Karar senin. Ama dövmeden sonra bir daha dövmesiz olamazsın.")), m(_t("Melek dönüp kuyruğa baktı; kuyruk ona bakmadı."))] },
    ] },
    m(_t("Melek kuyruktan çıkıp elimi tuttu, ve sarnıcın kapısına varana kadar bir kez bile bırakmadı.")),
    soz("melek", _t("Yarın belki. Bugün değil.")),
  ] },
  so_baskin: { id: "so_baskin", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_sarnic" },
    m(_t("Muhafızlar geri çekildi; biri giderken gizli kapının taşına bastı, nerede olduğunu çok iyi biliyordu.")),
    m(_t("O kapıyı okuldan başka kimse bilmiyordu.")),
    soz("derya", _t("Biri söyledi.")),
    m(_t("Çocuklar Derya'nın eteğine sarılmış ağlıyorlardı; Melek bile.")),
    m(_t("Toprak ise kenarda duruyordu; gözleri kupkuruydu, elleri de ceplerindeydi.")),
  ] },
  so_toprak: { id: "so_toprak", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m(_t("Hanın arka kapısında Toprak'ı buldum; cebinden üç kor taşı çıkarıp bana uzattı.")),
    soz("toprak", _t("Ninem için. Her baskından sonra üç taş.")),
    m(_t("Sonra katlanmış bir kâğıt çıkardı; yazısı iri iri, bir emir gibiydi.")),
    m(_t("\"Dövmesiz çocukların ellerini yokla. En soğuk eller kimin? Bildir. Vezir'in emri.\""), true),
    soz("toprak", _t("En soğuk eller seninkiydi. Seni de söyledim.")),
    { t: "bekle", ms: 1000 },
    m(_t("Taşpınar'daki sayımcının defteri aklıma geldi, soğuk nerede başlarsa diyordu; bu da aynı aramaydı.")),
    { t: "sec", prompt: _t("Toprak'a ne yaparsın?"), secenekler: [
      { ad: _t("Affederim, okula dönsün."), flag: "so_affet", sonra: [soz("sen", _t("Ninene taşı ben bulurum. Isı vermeyen taşı değil.")), m(_t("Toprak o gün ilk kez ağladı."))] },
      { ad: _t("Derya'ya bırakırım."), flag: "so_kov", sonra: [soz("sen", _t("Kararı Derya verir.")), m(_t("Derya onu kovmadı; ama bir daha en ön sıraya oturtmadı."))] },
    ] },
    soz("derya", _t("Okul burada kalamaz. Karaçam artık bizi biliyor.")),
  ] },
  so_tasima: { id: "so_tasima", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    m(_t("Kül mahallesinde çatısı çökmüş bir ev bulduk; yıkıntıyı hep birlikte temizledik, ilk ateşi de Kül Ana yaktı.")),
    m(_t("Derya beş çocukla geldi; Melek'in kolu hâlâ boştu.")),
    soz("kulana", _t("Yangından beri bu duvarların arasında kimse bir şey öğrenmedi. İyi ki geldiniz.")),
    m(_t("Toprak duvara ilk rünü çizdi; bu kez kimseye söylemeden, gizlice değil, herkesin gözü önünde.")),
    soz("derya", _t("Tebeşirimi al. Yarısı kırık. Bundan sonra yarısını sen taşı.")),
    m(_t("Okulun yeni yerindeki ilk dersini ben verdim; konusu, aldığını geri vermekti.")),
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
