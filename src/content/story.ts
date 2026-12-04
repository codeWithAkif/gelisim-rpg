// Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.
//
// Özet (oyuncuya parça parça açılır):
// Annen bir Ölçer'di: büyüyü dua değil hesap olarak gören, ateşin ve suyun kurallarını ölçen
// bir loncanın üyesi. On iki yıl önce başkent Ardıç bir gecede yandı (Kül Yangını); kral suçu
// Ölçerlere yükledi, büyüyü yasakladı. Annen o gece kayboldu. O günden beri kışlar uzuyor.
// Annenin defterindeki son cümle: "Sönen her ateş, başka bir ocakta yanar."
// Gerçek: biri ülkenin ısısını çekip bir yerde topluyor. Kül Yangını, bu ısının bir anda
// başkente boşaldığı bir deneyin sonucuydu. Oyuncu köylüden krala doğru tanınırlık kazanarak
// ısının nereye gittiğini ve annesine ne olduğunu bulur.
//
// Bölümler tanınırlık basamaklarını izler: köy → tüccar şehri → lordun kalesi → başkent.
import type { GameState } from "../engine/state";

export interface IntroPage { art: "defter" | "yangin" | "kar" | "yol"; title: string; text: string }
export const INTRO: IntroPage[] = [
  { art: "defter", title: "Annemin defteri", text: "Annem bir Ölçer'di. Ateşin neden yandığını, suyun neden donduğunu ölçer, bu deftere yazardı. Büyü onun için dua değil, hesaptı." },
  { art: "yangin", title: "Kül Yangını", text: "On iki yıl önce başkent Ardıç bir gecede yandı. Kral suçu Ölçerlere yükledi. Defterleri yakıldı, büyü yasaklandı. Annem o gece ortadan kayboldu." },
  { art: "kar", title: "Uzayan kışlar", text: "O günden beri her kış bir öncekinden uzun. Kuzeyde göller yazın bile çözülmüyor. Annemin defterinin son yazılı sayfasında tek bir cümle var: \"Hiçbir şey yoktan çıkmaz, hiçbir şey yok olmaz. Birinin kazancı, başkasının kaybıdır.\"" },
  { art: "yol", title: "Taşpınar yolu", text: "Defterin gerisi boş. Elimde bir çoban değneği, cebimde altı bakır var. Annemin son mektubu Taşpınar'dan gönderilmişti. Dağ yolundan vadiye iniyorum." },
];

export interface Milestone {
  id: string; title: string;
  hint: string;                      // henüz ulaşılmadıysa oyuncuya ipucu
  reached: (s: GameState) => boolean;
  text: string;                      // ulaşınca açılan sayfa
  effects?: { learnElement?: string; items?: Record<string, number>; flag?: string; cart?: number; borc?: number };
  side?: boolean;                    // yan hikâye: bölümün bitmesini beklemez
  after?: string;                    // yan hikâye ancak bu sayfadan sonra görünür (bölümler boyu süren yan hikâyeler)
  /** Bir göreve bağlı olmayan hedeflerde "Sıradaki adım" kartının düğmesi (ör. Ateş çalış). */
  go?: { act: "session-pick" | "sleep"; id: string; button: string };
  scene?: string;                    // varsa "Yeni sayfa" penceresi yerine bu sahne oynar (content/scenes.ts)
  accept?: string;                   // sahne bitince bu iş kendiliğinden üstlenilir (sahnede söz verildiyse)
}
export interface Chapter { id: string; title: string; place: string; milestones: Milestone[]; soon?: boolean }

const done = (s: GameState, q: string) => (s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti";
const has = (s: GameState, m: string) => s.story.reached.includes(m);

export const CHAPTERS: Chapter[] = [
  {
    id: "b1", title: "Bölüm 1: Kıvılcım", place: "Taşpınar",
    milestones: [
      { id: "varis", title: "Taşpınar'a varış", hint: "", reached: s => s.introDone, scene: "varis",
        text: "Dağ yolu bir yaylaya çıkıyor. Yaşlı bir çoban sürüsünü topluyor; gözleri yorgun, geceleri uyumadığı belli. Adı Hasan. Aşağıda vadide Taşpınar köyü görünüyor." },
      { id: "ilk_is", title: "İlk iş", hint: "Köy meydanına in, muhtar Ayşe'ye olanları anlat.", reached: s => done(s, "mesaj"), scene: "ayse",
        text: "Muhtar Ayşe haberi dinledi, sonra uzun uzun yüzüne baktı. \"Seni bir yerden tanıyorum,\" dedi. Sonra konuyu değiştirdi." },
      { id: "donmus_kuzu", title: "Donmuş kuzu", hint: "Yaylaya dön; Hasan'la gece ağılda nöbet tut.", reached: s => done(s, "agil_nobet"), scene: "donmus_kuzu", accept: "kurt",
        text: "Kuzu ısırılmamıştı. Donmuştu. Basılan toprak donmuş, yazın ortasında ağılın duvarında kırağı vardı. Kurt kuzuyu yer, dondurmaz." },
      { id: "suru", title: "Sürünün bekçisi", hint: "Hasan'la meradaki kayalıklarda pusu kur; kurtları sürüden uzaklaştır.", reached: s => done(s, "kurt"), scene: "suru", accept: "annenin_izi",
        text: "Köyde adın anılmaya başladı. Muhtar Ayşe seni çağırttı: \"On iki yıl önce buraya bir kadın geldi. Bir defteri vardı; seninkine benziyordu. Şifacı Zehra'ya bir şey bıraktı.\"" },
      { id: "iz", title: "Annenin izi", hint: "Muhtardan işi al; Zehra'nın evi yaylaya çıkan patikada.", reached: s => done(s, "annenin_izi"), scene: "zehra",
        effects: { learnElement: "el_ates" },
        text: "Zehra eski bir sandığı açtı. İçinde annenin elinden çıkmış tek bir yaprak vardı: ATEŞ. Yaprakta şunu yazıyor: ateş ısıyı tek yerde toplamaktır. Defterine yeni bir sayfa eklendi. Artık Ateş çalışabilirsin: Sıradaki adım kartındaki \"Ateş çalış\" ya da haritada bir yere dokunup Çalış." },
      { id: "kivilcim", title: "İlk kıvılcım", hint: "Ateş çalış: Ateş büyün 5 olunca avucunda ilk alev yanar. Her yerde çalışabilirsin.", reached: s => (s.attrs.ates?.level ?? 0) >= 5, scene: "kivilcim",
        go: { act: "session-pick", id: "calisma_ates", button: "Ateş çalış" },
        effects: { borc: 3 },
        text: "Donan çocuk Elif'i ilk alevinle ısıttın. Isı ahırın duvarından geldi: duvar soğudu, üç kuzu öldü. Defterde BORÇ yazdı: başka yerden ısı alırsan borcun artar ve çevrene daha çok kurt gelir. Uyuyunca borç azalır; baskını yaralanmadan savunursan daha çok azalır. Ateş topunun işaretini Hasan'ın yaylasındaki çoban taşında oku. Diziler Defter → Büyüler sayfasında; orada yeni büyüler de deneyebilirsin." },
      { id: "ates_kurt", title: "Ateş ve kurt", hint: "Bir savaşı büyü kullanarak kazan (Defter → Görevler: Meraya devriye).", reached: s => (s.story.flags.buyuluZafer ?? 0) > 0, scene: "ates_kurt",
        effects: { flag: "zaferGun" },
        text: "Kurtlar ateşi görünce dağıldı. Hasan uzaktan bakıp bir dua mırıldandı. Köyde biri yasak bir şey gördüğünü fısıldıyor." },
      { id: "suru_basi", side: true, title: "Sürünün başı", hint: "Kurtların neden çoğaldığını bul: Hasan'ın 'Kurtlar nereden geliyor?' işi.", reached: s => done(s, "akyele"), scene: "suru_basi",
        text: "Akyele düştü, sürü dağıldı. Ama donmuş karacayı unutamıyorsun: kuzeyde bir şey ısıyı çekiyor, ve annenin defterindeki çizimin aynısı olan kor taşı şimdi senin cebinde." },
      { id: "mektup", title: "Annenin mektubu", hint: "Sürünün başı Akyele'yi yen, sonra bir gece uyu; sabah Zehra seni bekliyor.", go: { act: "sleep", id: "", button: "Uyu" }, reached: s => has(s, "ates_kurt") && has(s, "suru_basi") && s.day > (s.story.flags.zaferGun ?? 1e9), scene: "mektup",
        text: "Zehra annenin bıraktığı mühürlü mektubu sana verdi: \"Isıyı çeken biri var. Kuzeyde değil, aramızda. Karaçam'daki tüccar Selim'e git; kimin için çalıştığını o bilir.\" Bölüm 1 burada bitiyor. Yeni kural: VER (Defter → Büyüler → Büyü kaynağı)." },
    ],
  },
  {
    id: "b2", title: "Bölüm 2: Karaçam", place: "Tüccar şehri",
    milestones: [
      { id: "k_varis", title: "Karaçam", hint: "Annenin mektubu seni Karaçam'a çağırıyor. Harita'dan demirhanenin doğusundaki yola çık.", reached: s => !!s.story.flags.v_karacam,
        scene: "k_varis", accept: "selim_dukkan",
        text: "Yazın ortasında Karaçam'ın sokaklarında kar var; herkes kürk giymiş. Çarşıda kehribar renginde taşlar satılıyor, yanlarından geçince elin ısınıyor. Hancı Yaren seni Selim'in dükkânına yolladı." },
      { id: "k_muhur", title: "Kar tanesi mührü", hint: "Çarşıda Selim'in dükkânını bul.", reached: s => done(s, "selim_dukkan"),
        scene: "k_muhur", accept: "isaretli_arabalar",
        text: "Kor taşları ısıyı tutmuyor, çekiyor; mumun alevi bile onlara eğiliyor. Sandıklarda Ayazkale'nin kar tanesi mührü. Selim annenin adını duyunca sustu; bir şey biliyor. Önce haydutların dolu arabaları nasıl bildiğini bulmanı istiyor." },
      { id: "k_tebesir", title: "İşaretli arabalar", hint: "Gece hanın avlusunda arabaları kolla.", reached: s => done(s, "isaretli_arabalar"),
        scene: "tebesir", accept: "kervan",
        text: "Dolu arabaların tekerleğinde tebeşirle çizilmiş bir çarpı. İşareti koyan handan çıkıp hana geri girmiş; balkonda biri avluyu seyrediyordu. Selim işaretleri silmedi: kervan çıkacak, sen işaretli arabada olacaksın." },
      { id: "k_selim", title: "Selim'in sözü", hint: "Selim'in kervanını haydutlara karşı koru.", reached: s => done(s, "kervan"),
        scene: "k_selim", accept: "sarnic", effects: { flag: "selimGun" },
        text: "Haydudun heybesinde bir not: \"Kuzeye, Kayhan Bey'in adamlarına.\" Selim sözünü tuttu: annen on iki yıl önce buradaydı, taşların ısıyı yerden çaldığını ilk o anladı. Şehrin altındaki sarnıçta bir Ölçer saklanıyor." },
      { id: "k_derya", title: "Su", hint: "Eski sarnıca in; suyun sesini takip et.", reached: s => done(s, "sarnic"),
        effects: { learnElement: "el_su" }, scene: "k_derya", accept: "lonca_defteri",
        text: "Usta Derya, annenin defterine SU sayfasını ekledi: \"Su ısıyı emer, taşır ve geri verir.\" Artık Su çalışabilirsin; ateşle birleşince buhar olur. Yeni kural: TUT ve büyüyü yazıyla çevirme (Büyüler → Deney)." },
      { id: "k_defter", title: "Annem yaşıyor", hint: "Derya'nın işi: Isı Loncası'nın deposundan kayıt defterini al.", reached: s => done(s, "lonca_defteri"),
        scene: "k_defter",
        text: "Loncanın kayıtlarını geçen aya kadar annen tutmuş. En altta başka bir el: \"Ölçer L. Soğuk Ocak'ta çalıştırılıyor.\" On iki yıl boyunca öldüğünü sandığın annen kuzeyde, Ayazkale'de. Kar geçidinin yolu açıldı (yayladan kuzeye), ama geçidin gümrüğü loncanın beratını ister (150 bakır, lonca kâtibi). Bölüm 2 burada bitiyor." },
      /* ---- Selim'in defteri: ticaretin yan hikâyesi (bölümler boyu sürer) ---- */
      { id: "dovmeci_ilk", side: true, title: "İlk dövme", hint: "Karaçam'da Dövmeci Tolga'ya git; Defter → Dövmeler.",
        reached: s => (s.dovmeler?.length ?? 0) >= 1, scene: "dovmeci_ilk",
        text: "İlk dövmeni yaptırdın. Tolga: Lonca kalıbı hızlıdır ama borç yazar; kendi rünün yavaştır ama borçsuz." },
      { id: "f_ders", side: true, after: "k_selim", title: "Selim'in dersi", hint: "Karaçam çarşısına uğra; Selim seni bekliyor.",
        reached: s => s.story.flags.selimGun !== undefined && s.day > s.story.flags.selimGun && s.location === "karacam", scene: "selim_ders", effects: { cart: 1 },
        text: "Selim ucuz al, pahalı sat'ı öğretti ve sana eski bir araba verdi. Haritada bir ticaret yerinin kartından Kervan kur." },
      { id: "f_ilk_yuk", side: true, after: "f_ders", title: "İlk yük", hint: "Bir kervanı kârla sat: ticaret yerinin kartından Kervan kur.",
        reached: s => (s.trade?.stats?.profitTrips ?? 0) >= 1, scene: "selim_ilk_yuk",
        text: "İlk kervanın kârla döndü. Selim: \"Gözü olmayan kervan kördür; bir izci bul.\"" },
      { id: "f_kayip", side: true, after: "f_ilk_yuk", title: "Kayıp kervan", hint: "Kervanlarını yollamaya devam et; Selim'den haber gelecek.",
        reached: s => (s.trade?.stats?.trips ?? 0) >= 3, scene: "kayip_kervan",
        text: "Selim'in izcisiz kervanı soyuldu; arabalar tebeşirli döndü. Selim loncaya girmeni öneriyor: aidat 100 bakır." },
      { id: "f_lonca", side: true, after: "f_kayip", title: "Lonca kapısı", hint: "Isı Loncası deposunda kâtibe üyelik aidatını öde (100 bakır).",
        reached: s => s.story.flags.belge_lonca !== undefined, scene: "lonca_kapisi",
        text: "Isı Loncası'na üye oldun: pazardan mal alırken %10 ucuz. Selim kendi hanını düşünmeni söyledi." },
      { id: "f_kervansaray", side: true, after: "f_lonca", title: "Kendi kervansarayın", hint: "Karaçam'ın doğu kapısındaki eski kervansarayı satın al (Selim, 300 bakır).",
        reached: s => s.story.flags.belge_kervansaray !== undefined, scene: "kervansaray",
        text: "Karaçam'da kendi kervansarayın var. Karaçam'dan çıkan ve Karaçam'a giden kervanlara pusu daha az kurulur." },
    ],
  },
  {
    id: "b3", title: "Bölüm 3: Ayazkale", place: "Kayhan Bey'in kalesi",
    milestones: [
      { id: "a_gecit", title: "Kar geçidi", hint: "Derya'nın işi: yayladan kuzeye, Kar geçidine çık ve kar kurtlarını aş.", reached: s => done(s, "gecit"),
        scene: "a_gecit", accept: "mutfak",
        text: "Geçitteki donmuş kervanın tekerleğinde Karaçam'daki tebeşir çarpının aynısı vardı. Tepeden Ayazkale göründü: buza gömülü surlar, ortada aşağıya soğuk sızdıran bir kule. Kalede tüten tek baca mutfağınki." },
      { id: "a_iceride", title: "Kalenin içinde", hint: "Kale mutfağında Aşçı Gülizar'ın yanında çalış.", reached: s => done(s, "mutfak"),
        scene: "a_iceride", accept: "gizli_merdiven",
        text: "Bir aşçı yamağına kimse bakmaz. Ocağın ağzında yarısı yanmış bir mektup: \"Karaçam hanından. Bu ay üç dolu araba.\" Altında bir saz çizimi. Gülizar'ın kardeşi geçitte Kayhan'ın soğuğuyla öldü; sana kulenin gizli merdivenini gösterecek." },
      { id: "a_merdiven", title: "Gizli merdiven", hint: "Gece Gülizar'la kilerin arkasındaki merdivene in.", reached: s => done(s, "gizli_merdiven"),
        scene: "merdiven", accept: "kule",
        text: "Kulenin dibindeki duvarlar annenin el yazısıyla dolu. Bir cümle sürekli yazılıp silinmiş: \"Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?\" Yukarıda üç muhafız var." },
      { id: "a_anne", title: "Annem", hint: "Kuleye çık; annenin yanındaki muhafızları geç.", reached: s => done(s, "kule"),
        effects: { learnElement: "el_ayaz" }, scene: "a_anne", accept: "soguk_ocak",
        text: "On iki yıl sonra annenin elini tuttun. Soğuktu. \"Ayaz bir madde değil,\" dedi, \"ısının yokluğu.\" Defterine AYAZ sayfası eklendi. Kaçtığını anlamasınlar diye önce Soğuk Ocak kapanmalı. Yeni kural: BAĞLA (Büyüler → Büyü kaynağı)." },
      { id: "a_ocak", title: "Soğuk Ocak", hint: "Annenin işi: Kayhan Bey'i ocağın başında durdur.", reached: s => done(s, "soguk_ocak"),
        effects: { learnElement: "el_toprak" }, scene: "a_ocak",
        text: "Soğuk Ocak sustu; Ayazkale'nin buzları ilk kez damladı. Kayhan: \"Taşları Vezir Sungur alır. Ardıç'ı yakan da onun ocağıydı.\" Annen kalıp kalenin insanlarına bakacak; sana TOPRAK sayfasını verdi ve Karaçam hanındaki kadına karşı uyardı. Bölüm 3 burada bitiyor." },
    ],
  },
  {
    id: "b4", title: "Bölüm 4: Ardıç", place: "Başkent",
    milestones: [
      { id: "d_varis", title: "Ardıç", hint: "Dere kenarından güneye, başkent Ardıç'a git.", reached: s => !!s.story.flags.v_ardic,
        scene: "d_varis", accept: "kul_ana",
        text: "On iki yıl önce yanan şehrin üstüne yenisi kurulmuş, ama sokaklar hâlâ is kokuyor. Yanık bir duvarda asılan Ölçerlerin adları. Kral yıllardır görülmemiş; şehri Vezir Sungur yönetiyor." },
      { id: "d_kul", title: "O gece", hint: "Kül mahallesinde Kül Ana'yı bul.", reached: s => done(s, "kul_ana"),
        effects: { learnElement: "el_simsek" }, scene: "d_kul", accept: "saz_sesi",
        text: "Kül Yangını gökten gelmedi; sarayın altından, Sungur'un ilk ocağından çıktı. Ölçerler yangını söndürmeye koştu ve kundakçı diye asıldı. Kül Ana sana annenin son sayfasını verdi: ŞİMŞEK. Gece mahallede tanıdık bir saz çaldı. Yeni kural: EĞER (Büyüler → Büyü kaynağı)." },
      { id: "d_yaren", title: "Sazın sahibi", hint: "Gece Kül mahallesinde sazın sesini izle.", reached: s => done(s, "saz_sesi"),
        scene: "yaren", accept: "saray_yolu",
        text: "Arabaları Yaren işaretlemiş, mektupları o yazmış: kızı yedi yaşından beri saray mutfağında, Sungur'un elinde. Her ay bir tutam saç; bu ay gelmedi. Yaren avludan dehlize inen yolu gösterdi; muhafızların nöbet çizelgesini saray kâtibinin yeğeni satıyor (250 bakır)." },
      { id: "d_saray", title: "Dehlizin ağzı", hint: "Saray avlusundaki muhafızları geç.", reached: s => done(s, "saray_yolu"),
        scene: "d_saray", accept: "buyuk_ocak",
        text: "Yaren'in kızını mutfakta buldun; Kül Ana'nın torunları onu annesine götürdü. Avlunun dibinde dehlizin kapısı: taşlarda kırağı, ama hava sıcak. Bütün ülkenin ısısı buraya akıyor." },
      { id: "d_bahar", title: "Bahar", hint: "Büyük Ocak'ı kır.", reached: s => done(s, "buyuk_ocak"),
        effects: { learnElement: "el_hava" }, scene: "d_bahar",
        text: "Büyük Ocak kırıldı. Isı patlamadı, dağıldı. Ardıç'a ılık bir yağmur yağdı, Ayazkale'nin buzları çözüldü, Taşpınar'da kayısılar çiçek açtı. Ama defterin yeni bir sayfası açıldı: her büyünün hesabı orada yazılı. Hikâye burada bitmiyor." },
    ],
  },
  {
    id: "b5", title: "Bölüm 5: Eksik Rün", place: "Başkent",
    milestones: [
      { id: "e_kayit", title: "Kayıt defteri", hint: "Ocak kırıldı. Defterini aç.", reached: s => has(s, "d_bahar"), scene: "e_kayit",
        text: "Ocak kırıldı ama ısı bir yerden gelmişti. Annenin defterinin son sayfasında bir hesap belirdi: alınan ısı, verilen ısı. Aradaki fark BORÇ." },
      { id: "e_hesap", title: "Lonca'nın hesabı", hint: "Çevreden güç çek ve borcun 3'e çıkmasına izin ver; hesabı gör.", reached: s => has(s, "e_kayit") && (s.story.flags.borcEn ?? 0) >= 3, scene: "e_hesap",
        text: "Lonca yıllardır çevreden ısı çekiyordu ve hiç geri vermiyordu. Borç büyüdükçe soğuk şimdi bir yere yığılmıştı. Hesabı kimse ödememişti." },
      { id: "e_sungur", title: "Sungur'un izi", hint: "Karaçam'da bir dövme yaptır; Lonca kalıbını bu iz tanır.", reached: s => has(s, "e_hesap") && (s.dovmeler?.length ?? 0) >= 1, scene: "e_sungur",
        text: "Dövme ışıldadı. Lonca kalıbında Sungur'un işareti var: borcu hep başkasına yazan bir imza." },
      { id: "e_kendi", title: "Kendi rünün", hint: "Bir büyüne kendi adını ver (Defter → Büyüler).", reached: s => has(s, "e_sungur") && Object.keys(s.adlar ?? {}).length >= 1, scene: "e_kendi",
        text: "Kendi adını verdiğin büyü artık senin. Lonca'nın yasakladığı döngü rünü, DÖN, sana açıldı." },
      { id: "e_plan", title: "Sungur'un planı", hint: "Borcunu sıfıra indir: uyu ya da baskını temiz savun.", reached: s => has(s, "e_kendi") && (s.borc ?? 0) <= 0.01, scene: "e_plan",
        text: "Borcunu ödeyince Sungur'un planı açıldı: son Ocak'ı kıracak, bütün soğuğu bir kente yığacaktı. Ödemeyi sana bırakacaktı." },
      { id: "e_kanit", title: "Kanıt", hint: "Karaçam'da kendi rününü dövme yaptır; kanıtın üçü tamam olsun.", reached: s => has(s, "e_plan") && (s.dovmeler ?? []).some(d => d.kalip === "kendi"), scene: "e_kanit",
        text: "Üç kanıtın var: borç kayıtları, annenin sayfaları, kendi yazdığın rün. Hepsi aynı şeyi söylüyor." },
      { id: "e_final", title: "Final seçimi", hint: "Borcun sıfırdayken Sungur'un karşısına çık.", reached: s => has(s, "e_kanit") && (s.borc ?? 0) <= 0.01, scene: "e_final", effects: { flag: "final_gun" },
        text: "Sungur'un karşısına kanıtlarla çıktın. Seçim senindi: ocağı kapatmak ya da dengeyi yeniden kurmak." },
      { id: "e_sonra", title: "Sonrası", hint: "Bir gün geçsin.", reached: s => has(s, "e_final") && s.day > (s.story.flags.final_gun ?? 1e9), scene: "e_sonra",
        text: "Ertesi gün kar yağmadı, yağmur da yağmadı. Hava olması gerektiği gibiydi." },
    ],
  },
];

/** Element sayfaları: annenin defterinden açılan notlar. */
export const ELEMENT_PAGES: Record<string, string> = {
  el_ates: "Isı, maddenin titreşimidir. Titreşimi tek noktada topla; nefesin yakıtındır. Ateş havasız yanmaz, suda boğulur. Kuru otu sever.",
  el_su: "Su ısıyı emer, akar ve iletir. Ateşi söndürür, şimşeği taşır.",
  el_toprak: "Toprak ağırdır ve sabırlıdır. Sıkıştırırsan taş olur.",
  el_hava: "Hava basınç farkıyla hareket eder. Önce kendi nefesini yönet.",
  el_ayaz: "Ayaz bir madde değil: ısının yokluğu. Isıyı bir yerden çekersen başka yere gider.",
  el_simsek: "Şimşek en kolay yolu seçer: suyu, metali, ıslak teni.",
};
