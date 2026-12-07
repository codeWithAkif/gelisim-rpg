// Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.
//
// Kurgunun tek kaynağı docs/hikaye-omurgasi.md (gizli gerçek, bölüm bölüm açılan sorular, karakter kartları).
// Kısaca: Büyük Ocak geleceğin yazlarından ödünç alıyor. Ardıç yangınını durdurmak için annem taşan hesabı
// yedi yaşındaki çocuğuna, yani oyuncuya yazdı; oyuncu o günden beri farkında olmadan çevresinden ısı çeker.
// Ana cümle Barlas Yasası'dır (scenes.ts MOTTO); yalnız açılışta ve finalde duyulur.
//
// Bölümler tanınırlık basamaklarını izler: köy → tüccar şehri → lordun kalesi → başkent.
import { YAN_MILESTONES } from "./yan-hikaye";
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
  /** Sahneden sonra "Defterin kenarında" penceresi: oyunun kuralı ve nereden yapılacağı. Kural sahnenin içinde anlatılmaz. */
  not?: string;
}
/** Perde: bölümün içindeki büyük adım. `ilk` perdenin ilk kilometre taşı; perde bir sonraki perdenin ilkine kadar sürer ve bir sahneyle kapanır. */
export interface Perde { ad: string; ilk: string; ozet: string }
export interface Chapter { id: string; title: string; place: string; milestones: Milestone[]; soon?: boolean; perdeler?: Perde[] }

// teslim bekleyen iş henüz bitmiş sayılmaz: sahnesi işi verenin yanında, ödülle birlikte oynar
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);
const has = (s: GameState, m: string) => s.story.reached.includes(m);

export const CHAPTERS: Chapter[] = [
  {
    id: "b1", title: "Bölüm 1: Kıvılcım", place: "Taşpınar",
    perdeler: [
      { ad: "Yayla", ilk: "varis", ozet: "Hasan'ın donan kuzuları ve annemin izi." },
      { ad: "Sayım", ilk: "t_firin", ozet: "Lonca'nın sayımcısı geliyor; köy beni saklıyor, kurtlar köye iniyor." },
      { ad: "Kıvılcım", ilk: "t_barikat", ozet: "Barikat, ilk ateş ve sürünün başı." },
    ],
    milestones: [
      { id: "varis", title: "Taşpınar'a varış", hint: "", reached: s => s.introDone, scene: "varis",
        text: "Dağ yolu bir yaylaya çıkıyor. Yaşlı bir çoban sürüsünü topluyor; gözleri yorgun, geceleri uyumadığı belli. Adı Hasan. Aşağıda vadide Taşpınar köyü görünüyor." },
      { id: "ilk_is", title: "İlk iş", hint: "Köy meydanına in, muhtar Ayşe'ye olanları anlat.", reached: s => done(s, "mesaj"), scene: "ayse",
        text: "Pınarda Lonca'nın fermanı asılıydı: dövmesiz olanlar bildirilecek. Muhtar Ayşe yüzüme uzun uzun baktı, \"Seni bir yerden tanıyorum,\" dedi. Sonra fermanı söküp koynuna koydu." },
      { id: "donmus_kuzu", title: "Donmuş kuzu", hint: "Yaylaya dön; Hasan'la gece ağılda nöbet tut.", reached: s => done(s, "agil_nobet"), scene: "donmus_kuzu", accept: "kurt",
        text: "Kuzu ısırılmamıştı. Donmuştu. Basılan toprak donmuş, yazın ortasında ağılın duvarında kırağı vardı. Kurt kuzuyu yer, dondurmaz." },
      { id: "suru", title: "Sürünün bekçisi", hint: "Hasan'la meradaki kayalıklarda pusu kur; kurtları sürüden uzaklaştır.", reached: s => done(s, "kurt"), scene: "suru", accept: "annenin_izi",
        text: "Kaçan kurt kayanın tepesinde durup bana baktı. Hasan: \"Bu kurtlar aç değil. Bir şeyin peşindeler.\" Muhtar Ayşe: \"On iki yıl önce buraya bir kadın geldi. Zehra'ya bir şey bıraktı.\"" },
      { id: "iz", title: "Annenin izi", hint: "Muhtardan işi al; Zehra'nın evi yaylaya çıkan patikada.", reached: s => done(s, "annenin_izi"), scene: "zehra",
        text: "Zehra eski bir sandığı açtı. İçinde annenin elinden çıkmış tek bir yaprak vardı. Mürekkebi soluk; ısı görmeden okunmuyor. Zehra ellerimin neden soğuk olduğunu sordu." },
      { id: "t_firin", title: "Soğuyan fırın", hint: "Fırıncı Fadime meydandaki fırında; koruda dal topla.", reached: s => done(s, "t_firin"), scene: "t_firin",
        text: "Fadime'nin fırını kırk yıldır ilk kez soğudu. Pazar günü Lonca'nın sayımcısı gelecek; Fadime'nin gözü boş kolumda kaldı." },
      { id: "t_degirmen", title: "Donan oluk", hint: "Değirmenci Ömer dere kenarında; çarkını temizle.", reached: s => done(s, "t_degirmen"), scene: "t_degirmen",
        text: "Değirmenin oluğunu yazın ortasında buz tıkamıştı. Ömer: \"Yukarıdan donuyor. Yaylanın oradan.\"" },
      { id: "t_demir", title: "Lonca'nın iğneleri", hint: "Demirci Kemal'in demirhanesinde körüğü çevir.", reached: s => done(s, "t_demir"), scene: "t_demir",
        text: "Kemal sayımcı için dövme iğnesi döküyor. Boş kolumu gördü: \"Pazar günü kolunu sar. Yanık de.\"" },
      { id: "t_boya", title: "Mor mürekkep", hint: "Ressam Nuri'ye mor çiçek topla.", reached: s => done(s, "t_boya"), scene: "t_boya",
        text: "Nuri Ardıç'ta Lonca'nın dövme kalıplarını çizermiş. Yangından sonra kaçmış. Bir dövmeyi taklit edebilir." },
      { id: "t_dulger", title: "Çeşme oluğu", hint: "Dülger Veli meydanda; çeşmeyi onarmasına yardım et.", reached: s => done(s, "t_dulger"), scene: "t_dulger",
        text: "Veli: \"Sen geldin geleli her gece kurt.\" Sayımcının yabancıları sorduğunu biliyor." },
      { id: "t_keci", title: "Kaybolan keçi", hint: "Hasan'dan Elif'in keçisini ara.", reached: s => done(s, "t_keci"), scene: "t_keci",
        text: "Elif'in annesi hasta. Elif: \"Annem diyor ki sen geldin, ev soğudu. Doğru mu?\"" },
      { id: "t_otlar", title: "El merhemi", hint: "Şifacı Zehra'nın otlarını ayıkla.", reached: s => done(s, "t_otlar"), scene: "t_otlar",
        text: "Zehra soğuk ellerim için merhem hazırlamış. Köy beni sayımcıdan saklamaya karar vermiş." },
      { id: "t_pazar", title: "Sayım günü", hint: "Muhtar Ayşe pazar için yardım istiyor; sayımcı geliyor.", reached: s => done(s, "t_pazar"), scene: "t_pazar",
        text: "Sayımcı Bedri kolumdaki sahte dövmeye parmağını sürdü. Fadime onu ekmekle uzaklaştırdı. Biri ona bir yabancıdan söz etmiş." },
      { id: "t_un", title: "Sayımcının defteri", hint: "Ömer'in un çuvallarını meydana taşı.", reached: s => done(s, "t_un"), scene: "t_un",
        text: "Sayımcının defterinde: \"Yabancı bir genç, ağılda kalıyor. Söyleyen: V.\" Altında Sungur'un emri: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"" },
      { id: "t_barikat", title: "Veli'nin barikatı", hint: "Dülger Veli'den barikat kurmayı öğren.", reached: s => done(s, "t_barikat"), scene: "t_barikat",
        text: "Veli sayımcıya beni söylediğini itiraf etti; kurtlar benimle aynı hafta gelmiş. Barikatı birlikte kurduk." },
      { id: "t_gece", title: "Gece gezintisi", hint: "Hasan'la geceleyin yaylayı dolaş.", reached: s => done(s, "t_gece"),
        effects: { learnElement: "el_ates" }, scene: "t_gece",
        not: "Defterine ATEŞ sayfası eklendi. Artık Ateş çalışabilirsin: Sıradaki adım kartındaki \"Ateş çalış\" ya da haritada bir yere dokunup Çalış.",
        text: "Ağılın ateşinde annenin yaprağı ısındı; harfler belirdi: ATEŞ. Isıyı tek yerde topla." },
      { id: "kivilcim", title: "İlk kıvılcım", hint: "Ateş çalış: Ateş büyün 5 olunca avucunda ilk alev yanar. Her yerde çalışabilirsin.", reached: s => has(s, "t_gece") && (s.attrs.ates?.level ?? 0) >= 5, scene: "kivilcim",
        go: { act: "session-pick", id: "calisma_ates", button: "Ateş çalış" },
        effects: { borc: 3 },
        not: "BORÇ: Başka yerden ısı alırsan o yer soğur ve borcun artar. Borç arttıkça çevrene daha çok kurt gelir. Uyuyunca borç azalır; bir baskını yaralanmadan savunursan daha çok azalır. Ateş topunun işaretini Hasan'ın yaylasındaki çoban taşında oku. Diziler Defter → Büyüler sayfasında; orada yeni büyüler de deneyebilirsin.",
        text: "İlk alev avucumda yandı. O gece donan Elif'i ısıttım. Sabah ahırın duvarı buz kesmişti; üç kuzu ölmüştü. Defterde annemin eliyle bir satır belirdi: \"Borç: üç kuzu.\"" },
      { id: "ates_kurt", title: "Ateş ve kurt", hint: "Hasan seni meraya çağırıyor: ilk gecenin kayalıklarına bu kez ateşle dön (Görevler: Aynı gece). Büyüyle kazan.", reached: s => has(s, "kivilcim") && (s.story.flags.buyuluZafer ?? 0) > 0, scene: "ates_kurt",
        effects: { flag: "zaferGun" },
        text: "Kurtlar ateşi görünce dağıldı; biri gitmeden önce ateşin öbür yanında oturup bana baktı. Hasan gördü ve sustu. Pınarda yeni bir ferman var." },
      { id: "t_fisilti", title: "Köyün konuşması", hint: "Muhtar Ayşe köyün büyü hakkındaki konuşmasını anlatmak istiyor.", reached: s => done(s, "t_fisilti"), scene: "t_fisilti",
        text: "Sayımcı muhafızlarla geri dönüyor. Ayşe: \"Seni saklarız. Ama sonsuza kadar saklayamayız.\"" },
      { id: "kurt_izi", title: "Kurtlar nereden geliyor?", hint: "Hasan'dan izleri sürmeyi iste: koruya git.", reached: s => done(s, "kurt_izi"), scene: "t_kurt_izi",
        text: "Kurt izleri kuzeye gidiyor. Orada donmuş bir karaca var." },
      { id: "donmus_av", title: "Donmuş karaca", hint: "Zehra'ya donmuş karacayı göster.", reached: s => done(s, "donmus_av"), scene: "t_donmus_av",
        text: "Zehra karacayı inceledi. Soğuk yerden değil, içeriden gelmiş." },
      { id: "kopek", title: "Öksüz yavru", hint: "Hasan'ın öksüz yavrusunu al.", reached: s => done(s, "kopek"), scene: "t_kopek",
        text: "Karabaş artık seninle." },
      { id: "t_hazirlik", title: "Kazık yontmak", hint: "Kemal'in demirhanesinde kazık yont; Akyele'ye hazırlan.", reached: s => done(s, "t_hazirlik"), scene: "t_hazirlik",
        text: "Kemal sana deri bir kolluk verdi: \"Mürekkep üç gün durur. Deri ömür boyu. Çırak olabilirsin. Önce dön.\"" },
      { id: "suru_basi", title: "Sürünün başı", hint: "Muhtar Ayşe'nin Akyele işini üstlen ve sürünün başını yen.", reached: s => done(s, "akyele"), scene: "suru_basi",
        text: "Akyele düştü, sürü dağıldı. İninin dibindeki kor taşı annenin yaprağındaki çizimin aynısı. Avucumda ısındı, sonra soğudu; elim ilk kez sıcaktı." },
      { id: "mektup", title: "Annenin mektubu", hint: "Sürünün başı Akyele'yi yen, sonra bir gece uyu; sabah Zehra seni bekliyor.", go: { act: "sleep", id: "", button: "Uyu" }, reached: s => has(s, "ates_kurt") && has(s, "suru_basi") && s.day > (s.story.flags.zaferGun ?? 1e9), scene: "mektup",
        not: "Bölüm 1 bitti. Yeni kural: VER. Aldığın ısıyı geri verebilirsin (Defter → Büyüler → Büyü kaynağı).",
        text: "Zehra sırrını açtı: annem on iki yıl önce buraya kucağında bir çocukla gelmiş, o kış kuzular donmuş. Mektupta: \"Isıyı çeken biri var. Kuzeyde değil, aramızda. Karaçam'daki tüccar Selim'e git.\" Son satırın mürekkebi taze." },
    ],
  },
  {
    id: "b2", title: "Bölüm 2: Karaçam", place: "Tüccar şehri",
    milestones: [
      { id: "k_varis", title: "Karaçam", hint: "Annenin mektubu seni Karaçam'a çağırıyor. Harita'dan demirhanenin doğusundaki yola çık.", reached: s => !!s.story.flags.v_karacam,
        scene: "k_varis", accept: "selim_dukkan",
        text: "Yazın ortasında Karaçam'ın sokaklarında kar var; herkes kürk giymiş. Çarşıda ısı çeken kehribar taşlar satılıyor. Han kapısında saz akort eden Yaren'in parmak uçları beyaz bir tozla kaplı." },
      { id: "k_muhur", title: "Kar tanesi mührü", hint: "Çarşıda Selim'in dükkânını bul.", reached: s => done(s, "selim_dukkan"),
        scene: "k_muhur", accept: "yaren_saz",
        text: "Kor taşları avucumdan ısı çekiyor; mumun alevi bile onlara eğiliyor. Sandıklarda Ayazkale'nin kar tanesi mührü. Selim annemin adını duyunca sustu. Önce haydutların dolu arabaları nasıl bildiğini bulmamı istiyor." },
      { id: "k_tebesir", title: "İşaretli arabalar", hint: "Hanın sazını dinle (Yaren); sonra gece hanın avlusunda arabaları kolla.", reached: s => done(s, "isaretli_arabalar"),
        scene: "tebesir", accept: "kervan",
        text: "Dolu arabaların tekerleğinde tebeşirle çizilmiş bir çarpı. Balkonda biri avluyu seyrediyordu; kapanan kapının ardından bir saz teli tınladı. Selim işaretleri silmedi: kervan çıkacak, ben işaretli arabada olacağım." },
      { id: "k_selim", title: "Selim'in sözü", hint: "Selim'in kervanını haydutlara karşı koru.", reached: s => done(s, "kervan"),
        scene: "k_selim", accept: "sarnic", effects: { flag: "selimGun" },
        text: "Haydudun heybesinde bir not: \"Kuzeye, Kayhan Bey'in adamlarına.\" Selim sözünü tuttu: annem on iki yıl önce buradaymış, yanında saraydan uzun kaftanlı biriyle. Şehrin altındaki sarnıçta bir Ölçer saklanıyor." },
      { id: "k_derya", title: "Su", hint: "Eski sarnıca in; suyun sesini takip et.", reached: s => done(s, "sarnic"),
        effects: { learnElement: "el_su" }, scene: "k_derya", accept: "derya_ders",
        not: "Defterine SU sayfası eklendi. Su ısıyı emer, taşır, geri verir; ateşle birleşince buhar olur. Yeni kural: TUT ve büyüyü yazıyla çevirme (Defter → Büyüler → Deney). Karaçam'daki Dövmeci Tolga kendi rününü dövme yapabilir; Lonca kalıbı hızlıdır ama her gün borç yazar.",
        text: "Usta Derya annemin el yazısını tanıdı ve ağladı. Defterime SU sayfasını ekledi. Ellerimi tuttu, bir şey arar gibi." },
      { id: "k_defter", title: "Annem yaşıyor", hint: "Derya'nın hesabını dinle; sonra Isı Loncası'nın deposundan kayıt defterini al.", reached: s => done(s, "lonca_defteri"),
        scene: "k_defter",
        not: "Bölüm 2 bitti. Kar geçidinin yolu açıldı (yayladan kuzeye). Geçidin gümrüğü Lonca'nın beratını ister: 150 bakır, Lonca kâtibi.",
        text: "Loncanın kayıtlarını geçen aya kadar annem tutmuş. En altta: \"Ölçer L. Soğuk Ocak'ta çalıştırılıyor.\" Yanında Vezir Sungur'un mührü. Büyük Ocak'ın hesabını iki kişi yazmış; biri annem. Annem yaşıyor, Ayazkale'de." },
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
        scene: "a_iceride", accept: "yardim_kervani",
        text: "Bir aşçı yamağına kimse bakmaz. Ocağın ağzında yarısı yanmış bir mektup: \"Karaçam hanından. Bu ay üç dolu araba.\" Altında bir saz çizimi. Gülizar'ın kardeşi geçitte öldü. Kuleye çıkmadan önce Sungur'un yardım kervanını görmemi istiyor." },
      { id: "a_merdiven", title: "Gizli merdiven", hint: "Gece Gülizar'la kilerin arkasındaki merdivene in.", reached: s => done(s, "gizli_merdiven"),
        scene: "merdiven", accept: "kule",
        text: "Kulenin dibindeki duvarlar annemin el yazısıyla dolu: \"Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?\" Yukarıda üç muhafız var." },
      { id: "a_anne", title: "Annem", hint: "Kuleye çık; annenin yanındaki muhafızları geç.", reached: s => done(s, "kule"),
        effects: { learnElement: "el_ayaz" }, scene: "a_anne", accept: "anne_gece",
        not: "Defterine AYAZ sayfası eklendi. Yeni kural: BAĞLA (Defter → Büyüler → Büyü kaynağı).",
        text: "On iki yıl sonra annemin elini tuttum. Buz gibiydi. \"Neden?\" diye sordum. \"Çünkü kolunda dövme yoktu. Bunu herkesten saklamam gerekiyordu. Senden de.\"" },
      { id: "a_ocak", title: "Soğuk Ocak", hint: "Annenin işi: Kayhan Bey'i ocağın başında durdur.", reached: s => done(s, "soguk_ocak"),
        effects: { learnElement: "el_toprak" }, scene: "a_ocak",
        not: "Defterine TOPRAK sayfası eklendi. Bölüm 3 bitti; Ardıç'ın yolu açıldı.",
        text: "Soğuk Ocak sustu; Ayazkale'nin buzları ilk kez damladı. Kayhan: \"Ardıç'ı yakan Sungur'un ocağıydı. Sor annene; hesabını kim yazdı?\" Annem gözlerini kaçırdı ve kilidin başında kaldı. Bana TOPRAK sayfasını verdi, Karaçam hanındaki kadına karşı uyardı." },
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
        not: "Defterine ŞİMŞEK sayfası eklendi. Yeni kural: EĞER (Defter → Büyüler → Büyü kaynağı).",
        text: "Kül Yangını sarayın altından, Sungur'un ilk ocağından çıktı. Yangını Ölçerler söndürmedi: bir kadın kucağında bir çocukla ateşin ortasına yürüdü, yangın söndü, çocuk buz gibiydi. Kül Ana bana annemin son sayfasını verdi: ŞİMŞEK." },
      { id: "d_yaren", title: "Sazın sahibi", hint: "Gece Kül mahallesinde sazın sesini izle.", reached: s => done(s, "saz_sesi"),
        scene: "yaren", accept: "saray_yolu",
        not: "Muhafızların nöbet çizelgesini saray kâtibinin yeğeni satıyor: 250 bakır.",
        text: "Arabaları Yaren işaretlemiş: kızı yedi yaşından beri saray mutfağında, Sungur'un elinde. Her ay bir tutam saç; bu ay gelmedi. Yaren dehlize inen yolu gösterdi." },
      { id: "d_saray", title: "Dehlizin ağzı", hint: "Saray avlusundaki muhafızları geç.", reached: s => done(s, "saray_yolu"),
        scene: "d_saray", accept: "buyuk_ocak",
        text: "Yaren'in kızını mutfakta buldum; Kül Ana'nın torunları onu annesine götürdü. Dehlizin kapısında taşlar kırağılı ama hava sıcak. Bütün ülkenin ısısı buraya akıyor." },
      { id: "d_bahar", title: "Ocak'ın kalbi", hint: "Büyük Ocak'ın başında Sungur'u durdur.", reached: s => done(s, "buyuk_ocak"),
        effects: { learnElement: "el_hava" }, scene: "d_bahar",
        not: "Defterine HAVA sayfası eklendi.",
        text: "Sungur yenildi ama Ocak'ı kırmadım. \"Kırarsan borç bir anda gelir,\" dedi, \"en yakındaki açık hesaba.\" Elimi kaldırdığımda kolumun içinde bir şey Ocak'la birlikte kıpırdadı." },
      { id: "e_kayit", title: "Defterin planı", hint: "Ocak'ı kırmadın. Defterini aç.", reached: s => has(s, "d_bahar"), scene: "e_kayit",
        text: "Defterin son sayfasında annemin eliyle bir hesap ve yeni bir satır: \"Ocak kırılamazsa ve ben düşersem: borcun tamamı benim hesabıma.\" Defterdeki ses beni buraya bu yüzden getirmiş." },
      { id: "e_hesap", title: "Kurtların sebebi", hint: "Çevreden güç çek ve borcun 3'e çıkmasına izin ver; hesabı gör.", reached: s => has(s, "e_kayit") && (s.story.flags.borcEn ?? 0) >= 3, scene: "e_hesap",
        text: "Her çekişimi defter annemin eliyle yazıyor. Derya okulun çocuklarıyla Ardıç'a geldi. Soğuk yığıldığı yere kurt çağırır; Taşpınar'a ben geldiğimde kurtlar da gelmişti." },
      { id: "e_sungur", title: "Derinin altındaki yazı", hint: "Karaçam'da bir dövme yaptır; Lonca kalıbı izi tanır.", reached: s => has(s, "e_hesap") && (s.dovmeler?.length ?? 0) >= 1, scene: "e_sungur",
        text: "Dövmeci kolumda mürekkepsiz, derinin altında bir yazı buldu. Lonca kalıbındaki Sungur mührü onu tanıdı: biri bana çok önce bir hesap açmış." },
      { id: "e_kendi", title: "Kendi rünün", hint: "Bir büyüne kendi adını ver (Defter → Büyüler).", reached: s => has(s, "e_sungur") && Object.keys(s.adlar ?? {}).length >= 1, scene: "e_kendi",
        not: "Lonca'nın yasakladığı döngü rünü DÖN açıldı: aldığını geri verir. Defter → Büyüler sayfasında.",
        text: "Bir büyüye kendi adımı verdim. Defterde ilk kez benim el yazımla bir satır belirdi. DÖN açıldı." },
      { id: "e_plan", title: "Sungur'un planı", hint: "Borcunu sıfıra indir: uyu ya da baskını temiz savun.", reached: s => has(s, "e_kendi") && (s.borc ?? 0) <= 0.01, scene: "e_plan",
        text: "Sungur anlattı: Ocak'ı annemle birlikte kurmuşlar. Yangın gecesi annem taşan borcu bana yazmış; yangın benim sayemde sönmüş. Sungur bütün borcu bana yazmak istiyor. Annemin eski planı da buymuş." },
      { id: "e_kanit", title: "Aramızda", hint: "Karaçam'da kendi rününü dövme yaptır; kanıtın üçü tamam olsun.", reached: s => has(s, "e_plan") && (s.dovmeler ?? []).some(d => d.kalip === "kendi"), scene: "e_kanit",
        text: "Yaren, annemin Zehra'ya yazdığı notu getirdi: \"Çocuğum geliyor. Isıyı çeken o. Ona ateşi öğret ki geri vermeyi de öğrensin.\" Kuzeyde değil, aramızda: bendim." },
      { id: "e_final", title: "Final seçimi", hint: "Borcun sıfırdayken Sungur'un karşısına çık.", reached: s => has(s, "e_kanit") && (s.borc ?? 0) <= 0.01, scene: "e_final", effects: { flag: "final_gun" },
        text: "Ocak'ın başında Sungur'un karşısına kanıtlarla çıktım. Bütün borç zaten bendeydi. Seçim benimdi." },
      { id: "e_sonra", title: "Sonrası", hint: "Bir gün geçsin.", reached: s => has(s, "e_final") && s.day > (s.story.flags.final_gun ?? 1e9), scene: "e_sonra",
        text: "Ertesi gün kar yağmadı, yağmur da yağmadı. Defterin yeni sayfaları artık benim elimde." },
    ],
  },
];

// Yan hikâye dizileri (Gece Kedileri, Sarnıç Okulu, Gülizar'ın kardeşi) ilgili bölümlerin sonuna eklenir.
for (const ch of CHAPTERS) { const ek = YAN_MILESTONES[ch.id as keyof typeof YAN_MILESTONES]; if (ek) ch.milestones.push(...ek); }

/** Element sayfaları: annenin defterinden açılan notlar. */
export const ELEMENT_PAGES: Record<string, string> = {
  el_ates: "Isı, maddenin titreşimidir. Titreşimi tek noktada topla; nefesin yakıtındır. Ateş havasız yanmaz, suda boğulur. Kuru otu sever.",
  el_su: "Su ısıyı emer, akar ve iletir. Ateşi söndürür, şimşeği taşır.",
  el_toprak: "Toprak ağırdır ve sabırlıdır. Sıkıştırırsan taş olur.",
  el_hava: "Hava basınç farkıyla hareket eder. Önce kendi nefesini yönet.",
  el_ayaz: "Ayaz bir madde değil: ısının yokluğu. Isıyı bir yerden çekersen başka yere gider.",
  el_simsek: "Şimşek en kolay yolu seçer: suyu, metali, ıslak teni.",
};
