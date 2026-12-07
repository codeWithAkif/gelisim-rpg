// Yan hikâye dizileri: kendi içinde başlayan, kıvrılan ve biten, ödül veren hikâyeler. Ana hikâyeye zemin hazırlar.
//  Gece Kedileri (Karaçam, hırsızlar loncası): yoksula kor taşı çalan hırsızlar; taşlar mahalleyi daha çok üşütür,
//    ambarın kapısını onlara açan Lonca'nın kendisidir. Defterde Yaren'in hanı ve sayımcının payı çıkar.
//  Sarnıç Okulu (Karaçam → Ardıç, büyücüler okulu): Derya dövmesiz çocuklara rün öğretir. Muhbir en sevilen öğrencidir;
//    ona para veren adam "en soğuk elleri" arıyordur: Sungur'un açık hesap araması.
//  Gülizar'ın kardeşi (Ayazkale): geçitte donan Ilgaz okla vurulmuş; arabasında annemin bana yazdığı on bir mektup.
// Kurgu: docs/hikaye-omurgasi.md. Yazım: docs/anlatim-rehberi.md. Yalnız tür alır (döngüsel bağımlılık olmasın).
import type { QuestDef, Npc } from "./world";
import type { Milestone } from "./story";
import type { Scene, Beat } from "./scenes";
import type { GameState } from "../engine/state";
import type { SecimEtki } from "./taspinar";

// teslim bekleyen iş henüz bitmiş sayılmaz: sahnesi işi verenin yanında, ödülle birlikte oynar
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);

/* ---------- kişiler ---------- */
export const YAN_NPCS: Npc[] = [
  { id: "sirma", name: "Kedi Sırma", role: "Gece Kedileri'nin başı", region: "karacam", giver: "koylu", note: "Damlarda yaşar, kapıdan girmez. Lonca'dan çaldığını yoksula dağıttığını söyler." },
];
export const YAN_NPC_PLACE: Record<string, string> = { sirma: "karacam" };

/* ---------- görevler ---------- */
const Y = (o: QuestDef): QuestDef => o;
export const YAN_QUESTS: QuestDef[] = [
  // Gece Kedileri
  Y({ id: "gk_kese", after: "k_selim", title: "Kesilen kese", giverNpc: "selim", importance: "basit", minutes: 40, at: "karacam", doneText: "Kapkaççıyı kovala",
    oyun: { kind: "kosu", ad: "Damlarda kovalamaca", beceri: "kardiyo" },
    text: "Çarşıda bir çocuk keseni kesip damlara kaçtı. Selim güldü: \"Gece Kedileri. Peşinden gidersen ya keseni bulursun ya da onları.\"",
    rewards: { money: 3, gains: { kardiyo: 0.8, gorus: 0.6 }, note: "Kesen geri geldi. İçinde bir bakır fazlası ve bir kedi tüyü." } }),
  Y({ id: "gk_sinav", after: "gk_kese", title: "Kedinin sınavı", giverNpc: "sirma", importance: "onemli", night: true, minutes: 60, at: "karacam_lonca", doneText: "Mührü al",
    oyun: { kind: "mum", ad: "Elini titretme", beceri: "el_becerisi" },
    text: "Sırma: \"Kedilere girmek istiyorsan Lonca kâtibinin mührünü getir. Uyurken, belinden. Kimse uyanmayacak.\"",
    rewards: { money: 4, gains: { el_becerisi: 1, aldatma: 0.8 }, note: "Mühür avucunda. Kâtip uykusunda bir kez döndü, uyanmadı." } }),
  Y({ id: "gk_ambar", after: "gk_sinav", teslim: true, title: "Ambar gecesi", giverNpc: "sirma", importance: "onemli", night: true, minutes: 90, at: "karacam_lonca",
    text: "Kediler bu gece Lonca'nın ambarından kor taşı çalacak, Aşağı mahallenin üşüyen evlerine dağıtacak. Kapıdaki muhafızlar senin işin.",
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 6, items: { ok: 4 }, gains: { taktik: 0.8 }, note: "Kediler taşları torbalara doldurdu. Sırma sana bir torba uzattı; Aşağı mahalleye sen götürdün." } }),
  Y({ id: "gk_soguk", after: "gk_ambar", title: "Soğuyan mahalle", giverNpc: "sirma", importance: "onemli", minutes: 60, at: "karacam", doneText: "Mahalleyi dolaş",
    oyun: { kind: "hafiza", ad: "Evleri hatırla", beceri: "hafiza" },
    text: "Bir hafta geçti. Sırma'nın sesi titriyor: \"Aşağı mahallede çocuklar hastalanıyor. Gel, bak.\"",
    rewards: { money: 2, gains: { analiz: 1, insan_okuma: 0.8 }, note: "Taşları evlerden tek tek topladın. Torbalar ağırdı; taşlar soğuktu." } }),
  Y({ id: "gk_son", after: "gk_soguk", teslim: true, title: "Kedinin hesabı", giverNpc: "sirma", importance: "hayati", night: true, minutes: 90, at: "karacam_han",
    text: "Kedilerin fazla taşlarını alan aracı bu gece hanın avlusunda taşları teslim alacak. Sırma onun kim olduğunu görmek istiyor. Yanında adamları var.",
    battle: { enemies: ["haydut", "haydut"], map: "kervan_yolu" },
    rewards: { money: 12, relics: ["kedi_pencesi"], note: "Aracının defteri senin elinde. Sırma bir kedi pençesi kolye taktı boynuna: \"Kedilerin borcu.\"" } }),

  // Sarnıç Okulu
  Y({ id: "so_ders", after: "k_derya", title: "Sarnıçtaki ders", giverNpc: "derya", importance: "basit", minutes: 60, at: "karacam_sarnic", doneText: "Derse gir",
    oyun: { kind: "hafiza", ad: "Rünleri eşle", beceri: "hafiza" },
    text: "Derya: \"Sarnıçta yalnız değilim. Kolu boş çocuklar var. Bugün onlara sen ders ver; ateşi nasıl topladığını göster.\"",
    rewards: { money: 2, gains: { hafiza: 0.8, hitabet: 0.8 }, note: "Çocuklar avucunun ışığına bakıp sustu. Derya ilk kez güldü." } }),
  Y({ id: "so_melek", after: "so_ders", title: "Kayıp öğrenci", giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_lonca", doneText: "Melek'i bul",
    oyun: { kind: "kosu", ad: "Kalabalığı yar", beceri: "kardiyo" },
    text: "Okulun en hırslısı Melek sabah derse gelmedi. Derya'nın yüzü bembeyaz: \"Lonca bugün dövme kapısını açtı.\"",
    rewards: { gains: { hitabet: 1, insan_okuma: 0.6 }, note: "Melek'i kapının önündeki kuyruktan çektin. Elini bırakmadı." } }),
  Y({ id: "so_baskin", after: "so_melek", title: "Sarnıç baskını", giverNpc: "derya", importance: "onemli", night: true, minutes: 90, at: "karacam_sarnic",
    text: "Muhafızlar sarnıcın gizli kapısından iniyor. Kapıyı bilen yalnız okul. Çocuklar arkada; muhafızları sen karşıla.",
    battle: { enemies: ["muhafiz", "muhafiz"], map: "depo" },
    rewards: { money: 5, gains: { taktik: 0.8, irade: 0.6 }, note: "Muhafızlar çekildi. Çocukların hepsi orada. Biri hariç herkes ağlıyordu." } }),
  Y({ id: "so_toprak", after: "so_baskin", title: "Muhbir", giverNpc: "derya", importance: "onemli", minutes: 45, at: "karacam_han", doneText: "Toprak'ı bul",
    oyun: { kind: "iz", ad: "İzleri oku", beceri: "insan_okuma", tema: "insan" },
    text: "Baskın gecesi ağlamayan tek çocuk Toprak'tı. Derya'nın en sevdiği öğrenci. Akşam hanın arka kapısına gittiğini gördüler.",
    rewards: { gains: { insan_okuma: 1, analiz: 0.6 }, note: "Toprak'ın cebinde üç kor taşı ve katlanmış bir kâğıt vardı." } }),
  Y({ id: "so_tasima", after: "d_kul", title: "Okulu taşımak", giverNpc: "kulana", importance: "onemli", minutes: 60, at: "ardic_kul", doneText: "Okulu kur",
    oyun: { kind: "odun", ad: "Yıkıntıyı temizle", beceri: "ust_govde" },
    text: "Derya okulun çocuklarıyla Ardıç'a gelmek istiyor; Karaçam artık güvenli değil. Kül Ana yıkıntıların arasında bir yer gösterdi: \"Çatısı yok ama ateşi var.\"",
    rewards: { money: 4, relics: ["derya_tebesiri"], note: "Derya sana tebeşirini verdi: \"Artık öğretmen sensin.\"" } }),

  // Gülizar'ın kardeşi
  Y({ id: "gz_gecit", after: "a_iceride", title: "Geçitteki araba", giverNpc: "gulizar", importance: "onemli", minutes: 90, at: "ayaz_gecit",
    text: "Gülizar: \"Kardeşim Ilgaz geçen kış geçitte dondu. Arabası hâlâ orada; kurtlar başında. Onu göremedim. Sen git.\"",
    battle: { enemies: ["kar_kurdu", "kar_kurdu"], map: "gecit" },
    rewards: { money: 3, gains: { agri: 0.8, iz_surme: 0.6 }, note: "Ilgaz'ın arabası karın altında. Kurtlar onu bulamamıştı." } }),
  Y({ id: "gz_ok", after: "gz_gecit", title: "Okun sahibi", giverNpc: "gulizar", importance: "onemli", minutes: 60, at: "ayaz_mutfak", doneText: "Oku incele",
    oyun: { kind: "iz", ad: "Okçunun izini sür", beceri: "analiz", tema: "insan" },
    text: "Ilgaz'ın sırtında bir ok vardı. Tüyü kırmızı. Kalede kimin oku kırmızı tüylü, bul.",
    rewards: { gains: { analiz: 1, anatomi_insan: 0.6 }, note: "Kırmızı tüy gümrükçünün. Gülizar bıçağını bileylemeye başladı; sen tuttun." } }),
  Y({ id: "gz_mektup", after: "gz_ok", title: "On bir mektup", giverNpc: "gulizar", importance: "hayati", minutes: 30, at: "ayaz_mutfak", doneText: "Mektupları oku",
    text: "Ilgaz'ın arabasındaki deri çantada mühürlü mektuplar var. Gülizar açmadı: \"Hepsinin üstünde senin adın var.\"",
    rewards: { relics: ["annenin_mektuplari"], note: "On bir mektup. Her biri bir yıl. Hepsini defterinin arasına koydun." } }),
];

/* ---------- kadim eşyalar ---------- */
export const YAN_RELICS = {
  kedi_pencesi: { id: "kedi_pencesi", name: "Kedi pençesi", source: "Gece Kedileri", desc: "Sırma'nın boynundan çıkardığı gümüş bir pençe. Takanın adımı hafifler, eli titremez.", boosts: { el_becerisi: 3, aldatma: 2, gorus: 2 } },
  derya_tebesiri: { id: "derya_tebesiri", name: "Derya'nın tebeşiri", source: "Sarnıç Okulu", desc: "Yarısı kırık bir tebeşir. Bir teraziyi kaç kez çizdiğini kimse bilmiyor. Elinde düşüncen berraklaşır.", boosts: { analiz: 3, hafiza: 2, mana: 2 } },
  annenin_mektuplari: { id: "annenin_mektuplari", name: "Annenin mektupları", source: "Kar geçidi", desc: "On bir yıl, on bir mektup. Hiçbiri sana ulaşmadı; hepsi şimdi defterinin arasında. Okuyan korkmaz.", boosts: { irade: 3, stres: 3, hafiza: 1 } },
};

/* ---------- seçimlerin etkisi ---------- */
export const YAN_SECIM: Record<string, SecimEtki> = {
  gk_durust: { gains: { hitabet: 0.5 }, dost: { sirma: 1 }, metin: "Dürüst konuştun: Sırma ile dostluk +1." },
  gk_casus: { gains: { aldatma: 0.6 }, metin: "Niyetini sakladın: Aldatma gelişti." },
  gk_derya: { gains: { analiz: 0.6 }, dost: { derya: 1 }, metin: "Defter Derya'da: Derya ile dostluk +1." },
  gk_selim: { gains: { hitabet: 0.4 }, dost: { selim: 1 }, metin: "Defter Selim'de: Selim ile dostluk +1." },
  so_alev: { gains: { ates: 0.3, hitabet: 0.3 }, dost: { derya: 1 }, metin: "Alevini gösterdin: Derya ile dostluk +1." },
  so_birak: { gains: { insan_okuma: 0.6 }, metin: "Kararı Melek'e bıraktın: İnsan okuma gelişti." },
  so_affet: { gains: { irade: 0.5 }, dost: { derya: 0.5 }, metin: "Toprak'ı affettin: İrade gelişti." },
  so_kov: { gains: { analiz: 0.4 }, dost: { derya: 1 }, metin: "Kararı Derya'ya bıraktın: Derya ile dostluk +1." },
};

/* ---------- hikâye sayfaları (yan) ---------- */
export const YAN_MILESTONES: Record<"b2" | "b3" | "b4", Milestone[]> = {
  b2: [
    { id: "gk_kese", side: true, after: "k_selim", title: "Gece Kedileri", hint: "Selim'in dükkânının önünde biri keseni kesecek; peşinden git.", reached: s => done(s, "gk_kese"), scene: "gk_kese",
      text: "Keseni kesen çocuk beni damlara, Gece Kedileri'ne götürdü. Başları Sırma, Lonca'dan çaldığını yoksula dağıttığını söylüyor." },
    { id: "gk_sinav", side: true, after: "gk_kese", title: "Kedinin sınavı", hint: "Gece Lonca deposunda kâtibin mührünü al (Sırma).", reached: s => done(s, "gk_sinav"), scene: "gk_sinav",
      text: "Kâtibin mührünü aldım. Sırma beni Kedilere kabul etti. Kâtibin kapısı kilitsizdi; bunu kimse garip bulmadı." },
    { id: "gk_ambar", side: true, after: "gk_sinav", title: "Ambar gecesi", hint: "Kedilerle Lonca ambarına gir (Sırma).", reached: s => done(s, "gk_ambar"), scene: "gk_ambar",
      text: "Lonca ambarından taş çaldık, Aşağı mahallenin evlerine dağıttık. Ocaklar ilk gece ısındı." },
    { id: "gk_soguk", side: true, after: "gk_ambar", title: "Soğuyan mahalle", hint: "Aşağı mahalleyi dolaş (Sırma).", reached: s => done(s, "gk_soguk"), scene: "gk_soguk",
      text: "Bir hafta sonra Aşağı mahalle her zamankinden soğuktu. Taşlar ısı vermiyor, çekiyordu. Kedilerin fazla taşını alan aracı da Lonca'ya çalışıyormuş." },
    { id: "gk_son", side: true, after: "gk_soguk", title: "Kedinin hesabı", hint: "Gece hanın avlusunda aracının adamlarını yen (Sırma).", reached: s => done(s, "gk_son"), scene: "gk_son",
      text: "Aracının defterinde Lonca'nın mührü, Yaren'in hanından giden arabalar ve Taşpınar'daki sayımcının payı vardı. Ambarın kapısını Kedilere Lonca'nın kendisi açmış." },
    { id: "so_ders", side: true, after: "k_derya", title: "Sarnıç Okulu", hint: "Sarnıçta Derya'nın öğrencilerine ders ver.", reached: s => done(s, "so_ders"), scene: "so_ders",
      text: "Derya sarnıçta kolu boş çocuklara gizlice rün öğretiyor. Ateşi nasıl topladığımı gösterdim. Toprak çizdiğim rünü bir kerede kopyaladı." },
    { id: "so_melek", side: true, after: "so_ders", title: "Kayıp öğrenci", hint: "Lonca'nın dövme kapısında Melek'i bul (Derya).", reached: s => done(s, "so_melek"), scene: "so_melek",
      text: "Melek dövme kuyruğundaydı. Güç istiyordu; Lonca hızlı veriyordu." },
    { id: "so_baskin", side: true, after: "so_melek", title: "Sarnıç baskını", hint: "Sarnıca inen muhafızları durdur (Derya).", reached: s => done(s, "so_baskin"), scene: "so_baskin",
      text: "Muhafızlar sarnıcın gizli kapısını biliyordu. Biri onlara söylemişti. O gece ağlamayan tek çocuk Toprak'tı." },
    { id: "so_toprak", side: true, after: "so_baskin", title: "Muhbir", hint: "Toprak'ı hanın arka kapısında bul (Derya).", reached: s => done(s, "so_toprak"), scene: "so_toprak",
      text: "Muhbir Toprak'tı. Ona taş veren adam dövmesiz çocukların ellerini yoklatıyordu: en soğuk eller kimin? Toprak beni de söylemiş." },
  ],
  b3: [
    { id: "gz_gecit", side: true, after: "a_iceride", title: "Gülizar'ın kardeşi", hint: "Kar geçidinde Ilgaz'ın arabasını bul (Gülizar).", reached: s => done(s, "gz_gecit"), scene: "gz_gecit",
      text: "Ilgaz'ın arabası geçitte, karın altında. Sırtında kırmızı tüylü bir ok vardı. Soğuk onu öldürmemişti." },
    { id: "gz_ok", side: true, after: "gz_gecit", title: "Okun sahibi", hint: "Kırmızı tüylü okun sahibini bul (Gülizar).", reached: s => done(s, "gz_ok"), scene: "gz_ok",
      text: "Ok geçidin gümrükçüsünündü. Lonca ona Ölçer L.'nin mektuplarını durdurmasını emretmiş. Ilgaz onları kaçırıyormuş." },
    { id: "gz_mektup", side: true, after: "gz_ok", title: "On bir mektup", hint: "Ilgaz'ın çantasındaki mektupları oku (Gülizar).", reached: s => done(s, "gz_mektup"), scene: "gz_mektup",
      text: "On bir mektup, her yıl bir tane. Hepsi bana yazılmış. Annem her yıl yazmış." },
  ],
  b4: [
    { id: "so_tasima", side: true, after: "so_toprak", title: "Okulu taşımak", hint: "Kül mahallesinde okula yer aç (Kül Ana).", reached: s => done(s, "so_tasima"), scene: "so_tasima",
      text: "Okul Kül mahallesine taşındı. Derya tebeşirini bana verdi. Toprak, ilk dersi en önde dinledi." },
  ],
};

/* ---------- sahneler ---------- */
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const anne = (text: string): Beat => ({ t: "metin", text, voice: "anne", center: true });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });

export const YAN_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  sirma: { name: "Kedi Sırma" }, cocuk: { name: "Kedi yavrusu" }, melek: { name: "Melek" }, toprak: { name: "Toprak" }, arac: { name: "Aracı" },
};

export const YAN_SCENES: Record<string, Scene> = {
  /* ---- Gece Kedileri ---- */
  gk_kese: { id: "gk_kese", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.6 }] },
    { t: "gorsel", art: "yer_karacam" },
    m("Kesemi kesen el o kadar hızlıydı ki önce rüzgâr sandım. Sonra belim hafifledi."),
    m("Bir çocuk. Tezgâhların arasından, bir çardaktan, bir damdan. Peşinden gittim."),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.45 }, { id: "carsi", vol: 0.2 }] },
    m("Damların üstünde bir başka şehir var. Çamaşır ipleri, kiremitler, sessiz ayaklar."),
    soz("cocuk", "Abla! Peşimden geldi, bırakmadı!"),
    m("Bacanın gölgesinden bir kadın çıktı. Saçı kısa, gözleri sarı, elinde benim kesem."),
    soz("sirma", "Kedileri izleyen kediyi görür. Keseni al. Bir bakır fazlası var; yorulmuşsundur."),
    soz("sirma", "Biz Lonca'dan çalarız, Aşağı mahalleye veririz. Kışın orada çocuklar donar."),
    soz("sirma", "Ayakların iyi. Elin de iyiyse yarın gece gel."),
  ] },
  gk_sinav: { id: "gk_sinav", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m("Kâtibin odası deponun üstünde. Kapısı kilitsizdi. Bunu o gece garip bulmadım."),
    m("Mührü belinden aldım. Kâtip bir kez döndü, bir şey mırıldandı, uyumaya devam etti."),
    { t: "gorsel", art: "yer_karacam", gece: true },
    soz("sirma", "Gördünüz mü? Elinde mühür, nefesi düzgün. Kedi bu."),
    m("Damdaki çocuklar güldü. Biri bana bir kedi tüyü uzattı."),
    { t: "sec", prompt: "Kedilere neden katılıyorsun?", secenekler: [
      { ad: "Aşağı mahalle için.", flag: "gk_durust", sonra: [soz("sen", "Donan çocukları gördüm. Taşpınar'da da donuyorlardı."), soz("sirma", "O zaman bizdensin.")] },
      { ad: "Lonca'yı içeriden görmek için.", flag: "gk_casus", sonra: [soz("sen", "Lonca'nın ne sakladığını görmek istiyorum."), soz("sirma", "Dürüst bir yalancı. Bunu da severiz.")] },
    ] },
    soz("sirma", "Üç gün sonra ambar. Hazırlan."),
  ] },
  gk_ambar: { id: "gk_ambar", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam_lonca", gece: true },
    m("Muhafızlar düştü. Kediler sandıkları açtı; torbalar doldu."),
    m("Ambarın arka kapısı aralıktı. Sırma, \"Şans,\" dedi. Ben de öyle sandım."),
    { t: "gorsel", art: "yer_karacam" },
    m("Aşağı mahalle. Yamuk evler, isli pencereler, kapıda bekleyen çocuklar."),
    m("Her eve bir taş bıraktık. Kadınlar taşı ocağın yanına koydu, ellerini üstüne tuttu."),
    m("Bir kız taşı yanağına bastırdı ve güldü. Sırma arkasını döndü; ağladığını görmeyeyim diye."),
    soz("sirma", "Lonca bunu bir yılda yapmadı. Biz bir gecede yaptık."),
  ] },
  gk_soguk: { id: "gk_soguk", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }] },
    { t: "gorsel", art: "yer_karacam" },
    m("Bir hafta sonra Aşağı mahallenin kapıları kapalıydı. Pencerelerde kırağı."),
    { t: "incele", prompt: "Bir evin içi.", spots: [
      { x: 0.3, y: 0.6, label: "Ocak", text: "Ocağın yanındaki taş parlıyor. Ocak sönmüş. Taşın çevresinde bir halka kırağı." },
      { x: 0.65, y: 0.55, label: "Çocuk", text: "O kız. Yanağında taşın bıraktığı soluk bir iz. Öksürüyor." },
      { x: 0.5, y: 0.3, label: "Kiriş", text: "Kirişte bir kâğıt: \"Fazla taşları Perşembe alırım. İyi para. — Aracı.\"" },
    ] },
    m("Taşlar ısı vermiyordu. Çekiyordu. Selim'in tezgâhındaki mum gibi, her şey onlara eğiliyordu."),
    soz("sirma", "Ben bunu bilmiyordum. Yemin ederim, bilmiyordum."),
    m("Taşları evlerden tek tek topladık. Torbalar ağırdı."),
    soz("sirma", "Fazla taşlarımızı her ay bir aracı alırdı. İyi para verirdi. Kime sattığını hiç sormadım."),
    soz("sirma", "Perşembe gecesi hanın avlusunda. Bu sefer soracağım."),
  ] },
  gk_son: { id: "gk_son", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m("Aracının adamları kaçtı. Aracı kaçamadı. Kürkünün altında Lonca kâtiplerinin cüppesi."),
    soz("arac", "Bana dokunursanız ambarın kapısı bir daha açılmaz."),
    soz("sirma", "Açık bırakan sizdiniz."),
    soz("arac", "Tabii ki biz. Taşlar evleri boşaltır, dolar. Dolu taşları biz geri alırız. Kuzeye gider."),
    soz("arac", "Siz çalarsınız, Lonca dolu taş toplar. Herkes kazanır. Aşağı mahalle hariç."),
    { t: "incele", prompt: "Aracının defteri.", spots: [
      { x: 0.3, y: 0.45, label: "Mühür", text: "Her sayfada aynı mühür: terazinin üstünde bir alev. Sungur'un mührü." },
      { x: 0.65, y: 0.4, label: "Han", text: "\"Ayda üç araba, Yaren'in hanından. İşaretler tamam.\"" },
      { x: 0.5, y: 0.72, label: "Pay", text: "\"Taşpınar sayımcısı Bedri: on sepet. Soğuk bildirimleri için.\"" },
    ] },
    m("Taşpınar'dan buraya kadar aynı defter. Aynı mühür. Aynı hesap."),
    { t: "sec", prompt: "Defteri kime verirsin?", secenekler: [
      { ad: "Derya'ya, hesabı çözsün.", flag: "gk_derya", sonra: [soz("sen", "Derya bu hesabı okur."), soz("sirma", "Okusun. Kediler de okumayı öğrenir.")] },
      { ad: "Selim'e, kervanlarını korusun.", flag: "gk_selim", sonra: [soz("sen", "Selim'in arabalarını bunlar seçiyor."), soz("sirma", "Tüccar bize borçlu kalsın. İyi.")] },
    ] },
    soz("sirma", "Kediler bir daha Lonca'nın kapısından girmeyecek. Kendi kapımızı açacağız."),
  ] },

  /* ---- Sarnıç Okulu ---- */
  so_ders: { id: "so_ders", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m("Sarnıcın en kuru kemerinin altında beş çocuk. Kolları boş. Ellerinde tebeşir."),
    soz("derya", "Bu çocuklar Lonca'nın sayımından kaçtı. Burada sayı yok. Ders var."),
    m("Avucumu açtım. Nefes al, topla, bırakma. Bir ateş böceği kadar ışık."),
    m("Çocuklar sustu. Biri, en küçüğü, elini ışığa uzattı ve geri çekmedi."),
    soz("melek", "Lonca'nın dövmesi bundan büyük alev verir. Benim kuzenim bir ahırı yakar."),
    soz("derya", "Verir. Sonra her gün bir yerden alır. Kimden aldığını söylemez."),
    m("Kenarda bir oğlan, Toprak, çizdiğim rünü tebeşirle duvara kopyaladı. Bir kerede, kusursuz."),
    soz("derya", "Toprak benim en iyi öğrencim. Konuşmaz; bakar."),
  ] },
  so_melek: { id: "so_melek", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.55 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m("Lonca'nın kapısında uzun bir kuyruk. On iki yaşında çocuklar, yanlarında anneleri."),
    m("Melek kuyruğun ortasındaydı. Yalnız. Kolunu şimdiden sıvamıştı."),
    soz("melek", "Gitme deme. Sen kolay söylersin. Senin ateşin var."),
    { t: "sec", prompt: "Melek'e ne dersin?", secenekler: [
      { ad: "Avucunda alevi göster.", flag: "so_alev", sonra: [m("Avucumu açtım. Alev küçüktü ama benimdi."), soz("sen", "Bu kimseden almıyor. Yavaş gelir. Gidince geri gelmez.")] },
      { ad: "Kararı ona bırak.", flag: "so_birak", sonra: [soz("sen", "Karar senin. Ama dövmeden sonra bir daha dövmesiz olamazsın."), m("Melek kuyruğa baktı. Kuyruk ona bakmadı.")] },
    ] },
    m("Melek kuyruktan çıktı. Elimi tuttu. Sarnıca kadar bırakmadı."),
    soz("melek", "Yarın belki. Bugün değil."),
  ] },
  so_baskin: { id: "so_baskin", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_sarnic" },
    m("Muhafızlar çekildi. Biri giderken gizli kapının taşına bastı; nerede olduğunu biliyordu."),
    m("O kapıyı okul dışında kimse bilmiyordu."),
    soz("derya", "Biri söyledi."),
    m("Çocuklar Derya'nın eteğine sarılmış ağlıyordu. Melek bile."),
    m("Toprak kenarda duruyordu. Gözü kurdu. Elleri cebindeydi."),
  ] },
  so_toprak: { id: "so_toprak", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m("Hanın arka kapısında Toprak. Cebinden üç kor taşı çıkardı, bana uzattı."),
    soz("toprak", "Ninem için. Her baskından sonra üç taş."),
    m("Katlanmış bir kâğıt da çıkardı. Yazı iri, emir gibi."),
    m("\"Dövmesiz çocukların ellerini yokla. En soğuk eller kimin? Bildir. Vezir'in emri.\"", true),
    soz("toprak", "En soğuk eller seninkiydi. Seni de söyledim."),
    { t: "bekle", ms: 1000 },
    m("Taşpınar'daki sayımcının defteri. Soğuk nerede başlarsa. Bu da aynı arama."),
    { t: "sec", prompt: "Toprak'a ne yaparsın?", secenekler: [
      { ad: "Affederim, okula dönsün.", flag: "so_affet", sonra: [soz("sen", "Ninene taşı ben bulurum. Isı vermeyen taşı değil."), m("Toprak ilk kez ağladı.")] },
      { ad: "Derya'ya bırakırım.", flag: "so_kov", sonra: [soz("sen", "Kararı Derya verir."), m("Derya onu kovmadı. Ama bir daha en öne oturtmadı.")] },
    ] },
    soz("derya", "Okul burada kalamaz. Karaçam artık bizi biliyor."),
  ] },
  so_tasima: { id: "so_tasima", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    m("Kül mahallesinde çatısız bir ev. Yıkıntıyı temizledik, ateşi Kül Ana yaktı."),
    m("Derya beş çocukla geldi. Melek'in kolu hâlâ boştu."),
    soz("kulana", "Yangından beri bu duvarların arasında kimse bir şey öğrenmedi. İyi ki geldiniz."),
    m("Toprak duvara ilk rünü çizdi. Bu kez kimseye söylemeden değil; herkesin önünde."),
    soz("derya", "Tebeşirimi al. Yarısı kırık. Bundan sonra yarısını sen taşı."),
    m("Okulun ilk dersini ben verdim. Konusu: aldığını geri vermek."),
  ] },

  /* ---- Gülizar'ın kardeşi ---- */
  gz_gecit: { id: "gz_gecit", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.7 }] },
    { t: "gorsel", art: "yer_ayaz_gecit" },
    m("Kurtlar dağıldı. Karın altında bir araba. Brandası yırtık, tekerleği kırık."),
    { t: "incele", prompt: "Ilgaz'ın arabası.", spots: [
      { x: 0.35, y: 0.6, label: "Ilgaz", text: "Sürücü yerinde bir adam. Gülizar'ın gözleri. Kırağı tutmuş." },
      { x: 0.6, y: 0.5, label: "Ok", text: "Sırtında bir ok. Tüyü kırmızı. Soğuk onu öldürmemiş." },
      { x: 0.78, y: 0.7, label: "Çanta", text: "Koltuğun altında deri bir çanta. Ağzı mühürlü. Mühürde küçük bir terazi." },
    ] },
    m("Ölçerlerin terazisi. Çantayı açmadım. Gülizar'a götürecektim."),
    m("Ilgaz'ın gözlerini kapattım. Karı yüzünden sildim."),
  ] },
  gz_ok: { id: "gz_ok", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ayaz_mutfak" },
    m("Gülizar oku uzun uzun tuttu. Ağlamadı. Ocağın ateşini harladı."),
    soz("gulizar", "Kırmızı tüy gümrükçünün. Geçidin ağzında beratı soran adam."),
    soz("gulizar", "Kardeşim kervan sürmüyordu sadece. Bir şey kaçırıyordu. Hep gülerdi."),
    m("Kilerdeki muhafızın lafını Gülizar dinlemişti: Lonca, Ölçer L.'nin mektuplarını durdurtuyormuş."),
    soz("gulizar", "On bir yıl. Kulenin kadını her yıl bir mektup yazdı. Kardeşim her yıl birini kaçırdı."),
    soz("gulizar", "Sonuncusunda yakalandı."),
    m("Gülizar bıçağı bileylemeye başladı. Elini tuttum. Bıçağı bıraktı."),
  ] },
  gz_mektup: { id: "gz_mektup", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_mektup" },
    m("Çantada on bir mektup. Her birinin üstünde benim adım. Bir yıl, bir yıl."),
    anne("Sekiz yaşındasın. Dişin düştü mü? Ben burada bir pencereyi ısıtmayı öğrendim."),
    anne("On yaşındasın. Çoban sana keçi sağmayı öğretti mi? Ben her gün kilidi sayıyorum."),
    anne("On iki yaşındasın. Lonca geldiyse ahıra saklan. Çoban bilir."),
    m("Biliyordu. Çoban biliyordu. Hiç söylemedi."),
    anne("On beş yaşındasın. Ellerin hâlâ soğuk mu? Özür dilerim. Bunu sana ben yaptım."),
    { t: "bekle", ms: 1200 },
    anne("On sekiz yaşındasın. Geliyorsan, Zehra'ya uğra. Ona bir not yolladım."),
    m("On iki yıl \"Bir mektup bile yazmadı\" demiştim. Her yıl yazmış."),
    m("Mektupları defterimin arasına koydum. Defter ilk kez ağırlaştı."),
  ] },
};
