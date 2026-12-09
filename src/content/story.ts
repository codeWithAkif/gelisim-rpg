// Ana hikâye: açılış sayfaları, bölümler ve kilometre taşları.
//
// Kurgunun tek kaynağı docs/hikaye-omurgasi.md (gizli gerçek, bölüm bölüm açılan sorular, karakter kartları).
// Kısaca: Büyük Ocak geleceğin yazlarından ödünç alıyor. Ardıç yangınını durdurmak için annem taşan hesabı
// yedi yaşındaki çocuğuna, yani oyuncuya yazdı; oyuncu o günden beri farkında olmadan çevresinden ısı çeker.
// Ana cümle Barlas Yasası'dır (scenes.ts MOTTO); yalnız açılışta ve finalde duyulur.
//
// Bölümler tanınırlık basamaklarını izler: köy → tüccar şehri → lordun kalesi → başkent.
import { _t } from "../i18n";
import { YAN_MILESTONES } from "./yan-hikaye";
import { finalOzet } from "../engine/final";
import type { GameState } from "../engine/state";

export interface IntroPage { art: "defter" | "yangin" | "kar" | "yol"; title: string; text: string }
export const INTRO: IntroPage[] = [
  { art: "defter", title: _t("Annemin defteri"), text: _t("Annem bir Ölçer'di. Ateşin neden yandığını, suyun neden donduğunu ölçer, bu deftere yazardı. Büyü onun için dua değil, hesaptı.") },
  { art: "yangin", title: _t("Kül Yangını"), text: _t("On iki yıl önce başkent Ardıç bir gecede yandı. Kral suçu Ölçerlere yükledi. Defterleri yakıldı, büyü yasaklandı. Annem o gece ortadan kayboldu.") },
  { art: "kar", title: _t("Uzayan kışlar"), text: _t("O günden beri her kış bir öncekinden uzun. Kuzeyde göller yazın bile çözülmüyor. Annemin defterinin son yazılı sayfasında tek bir cümle var: \"Birinin kazancı başkasının kaybıdır.\"") },
  { art: "yol", title: _t("Taşpınar yolu"), text: _t("Defterin gerisi boş. Elimde bir çoban değneği, cebimde altı bakır var. Annemin son mektubu Taşpınar'dan gönderilmişti. Dağ yolundan vadiye iniyorum.") },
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
  /** Duruma göre yazılan kenar notu (ör. finalin oyunda neyi değiştirdiği); varsa `not` yerine gelir. */
  notFn?: (s: GameState) => string | undefined;
}
/** Perde: bölümün içindeki büyük adım. `ilk` perdenin ilk kilometre taşı; perde bir sonraki perdenin ilkine kadar sürer ve bir sahneyle kapanır. */
export interface Perde { ad: string; ilk: string; ozet: string }
export interface Chapter { id: string; title: string; place: string; milestones: Milestone[]; soon?: boolean; perdeler?: Perde[] }

// teslim bekleyen iş henüz bitmiş sayılmaz: sahnesi işi verenin yanında, ödülle birlikte oynar
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);
const has = (s: GameState, m: string) => s.story.reached.includes(m);

export const CHAPTERS: Chapter[] = [
  {
    id: "b1", title: _t("Bölüm 1: Kıvılcım"), place: _t("Taşpınar"),
    perdeler: [
      { ad: _t("Yayla"), ilk: "varis", ozet: _t("Hasan'ın donan kuzuları ve annemin izi.") },
      { ad: _t("Sayım"), ilk: "t_firin", ozet: _t("Lonca'nın sayımcısı geliyor; köy beni saklıyor, kurtlar köye iniyor.") },
      { ad: _t("Kıvılcım"), ilk: "t_barikat", ozet: _t("Barikat, ilk ateş ve sürünün başı.") },
    ],
    milestones: [
      { id: "varis", title: _t("Taşpınar'a varış"), hint: "", reached: s => s.introDone, scene: "varis",
        text: _t("Dağ yolunda, sisin içinde kurtlar beni yere serdiğinde ısırmadılar, yalnız başımda beklediler; yaşlı bir çoban fenerini sallayarak üstlerine yürüyünce sise karışıp dağıldılar. Adı Hasan'mış. Aşağıda, vadinin dibinde, Taşpınar'ın damları sabah dumanına gömülü duruyor.") },
      { id: "ilk_is", title: _t("İlk iş"), hint: _t("Köy meydanına in, muhtar Esme'ye olanları anlat."), reached: s => done(s, "mesaj"), scene: "ayse",
        text: _t("Pınarın taşında Lonca'nın fermanı asılıydı, dövmesiz olanların bildirileceğini yazıyordu; Muhtar Esme yüzüme uzun uzun bakıp \"Seni bir yerden tanıyor gibiyim,\" dedikten sonra fermanı söküp koynuna soktu.") },
      { id: "donmus_kuzu", title: _t("Donmuş kuzu"), hint: _t("Yaylaya dön; Hasan'la gece ağılda nöbet tut."), reached: s => done(s, "agil_nobet"), scene: "donmus_kuzu", accept: "kurt",
        text: _t("Kuzu ısırılmamıştı. Donmuştu. Basılan toprak donmuş, yazın ortasında ağılın duvarında kırağı vardı. Kurt kuzuyu yer, dondurmaz.") },
      { id: "suru", title: _t("Sürünün bekçisi"), hint: _t("Hasan'la meradaki kayalıklarda pusu kur; kurtları sürüden uzaklaştır."), reached: s => done(s, "kurt"), scene: "suru", accept: "annenin_izi",
        text: _t("Kaçan kurt kayanın tepesinde durup bana baktı. Hasan: \"Bu kurtlar aç değil. Bir şeyin peşindeler.\" Muhtar Esme: \"On iki yıl önce buraya bir kadın geldi. Zehra'ya bir şey bıraktı.\"") },
      { id: "iz", title: _t("Annenin izi"), hint: _t("Muhtardan işi al; Zehra'nın evi yaylaya çıkan patikada."), reached: s => done(s, "annenin_izi"), scene: "zehra",
        text: _t("Zehra eski bir sandığı açtı. İçinde annenin elinden çıkmış tek bir yaprak vardı. Mürekkebi soluk; ısı görmeden okunmuyor. Zehra ellerimin neden soğuk olduğunu sordu.") },
      { id: "t_firin", title: _t("Soğuyan fırın"), hint: _t("Fırıncı Fadime meydandaki fırında; koruda dal topla."), reached: s => done(s, "t_firin"), scene: "t_firin",
        text: _t("Fadime'nin fırını kırk yıldır ilk kez soğudu. Pazar günü Lonca'nın sayımcısı gelecek; Fadime'nin gözü boş kolumda kaldı.") },
      { id: "t_degirmen", title: _t("Donan oluk"), hint: _t("Değirmenci Ömer dere kenarında; çarkını temizle."), reached: s => done(s, "t_degirmen"), scene: "t_degirmen",
        text: _t("Değirmenin oluğunu yazın ortasında buz tıkamıştı. Ömer: \"Yukarıdan donuyor. Yaylanın oradan.\"") },
      { id: "t_demir", title: _t("Lonca'nın iğneleri"), hint: _t("Demirci Kemal'in demirhanesinde körüğü çevir."), reached: s => done(s, "t_demir"), scene: "t_demir",
        text: _t("Kemal sayımcı için dövme iğnesi döküyor. Boş kolumu gördü: \"Pazar günü kolunu sar. Yanık de.\"") },
      { id: "t_boya", title: _t("Mor mürekkep"), hint: _t("Ressam Nuri'ye mor çiçek topla."), reached: s => done(s, "t_boya"), scene: "t_boya",
        text: _t("Nuri Ardıç'ta Lonca'nın dövme kalıplarını çizermiş. Yangından sonra kaçmış. Bir dövmeyi taklit edebilir.") },
      { id: "t_dulger", title: _t("Çeşme oluğu"), hint: _t("Dülger Veli meydanda; çeşmeyi onarmasına yardım et."), reached: s => done(s, "t_dulger"), scene: "t_dulger",
        text: _t("Veli: \"Sen geldin geleli her gece kurt.\" Sayımcının yabancıları sorduğunu biliyor.") },
      { id: "t_keci", title: _t("Kaybolan keçi"), hint: _t("Hasan'dan Elif'in keçisini ara."), reached: s => done(s, "t_keci"), scene: "t_keci",
        text: _t("Elif'in annesi hasta. Elif: \"Annem diyor ki sen geldin, ev soğudu. Doğru mu?\"") },
      { id: "t_otlar", title: _t("El merhemi"), hint: _t("Şifacı Zehra'nın otlarını ayıkla."), reached: s => done(s, "t_otlar"), scene: "t_otlar",
        text: _t("Zehra soğuk ellerim için merhem hazırlamış. Köy beni sayımcıdan saklamaya karar vermiş.") },
      { id: "t_pazar", title: _t("Sayım günü"), hint: _t("Muhtar Esme pazar için yardım istiyor; sayımcı geliyor."), reached: s => done(s, "t_pazar"), scene: "t_pazar",
        text: _t("Sayımcı Bedri kolumdaki sahte dövmeye parmağını sürdü. Fadime onu ekmekle uzaklaştırdı. Biri ona bir yabancıdan söz etmiş.") },
      { id: "t_un", title: _t("Sayımcının defteri"), hint: _t("Ömer'in un çuvallarını meydana taşı."), reached: s => done(s, "t_un"), scene: "t_un",
        text: _t("Sayımcının defterinde: \"Yabancı bir genç, ağılda kalıyor. Söyleyen: V.\" Altında Sungur'un emri: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"") },
      { id: "t_barikat", title: _t("Veli'nin barikatı"), hint: _t("Dülger Veli'den barikat kurmayı öğren."), reached: s => done(s, "t_barikat"), scene: "t_barikat",
        text: _t("Veli sayımcıya beni söylediğini itiraf etti; kurtlar benimle aynı hafta gelmiş. Barikatı birlikte kurduk.") },
      { id: "t_gece", title: _t("Gece gezintisi"), hint: _t("Hasan'la geceleyin yaylayı dolaş."), reached: s => done(s, "t_gece"),
        effects: { learnElement: "el_ates" }, scene: "t_gece",
        not: _t("Defterine ATEŞ sayfası eklendi. Artık Ateş çalışabilirsin: Sıradaki adım kartındaki \"Ateş çalış\" ya da haritada bir yere dokunup Çalış."),
        text: _t("Ağılın ateşinde annenin yaprağı ısındı; harfler belirdi: ATEŞ. Isıyı tek yerde topla.") },
      { id: "kivilcim", title: _t("İlk kıvılcım"), hint: _t("Ateş çalış: Ateş büyün 5 olunca avucunda ilk alev yanar. Her yerde çalışabilirsin."), reached: s => has(s, "t_gece") && (s.attrs.ates?.level ?? 0) >= 5, scene: "kivilcim",
        go: { act: "session-pick", id: "calisma_ates", button: _t("Ateş çalış") },
        effects: { borc: 3 },
        not: _t("ÇEVRE: Savaşta Bağ'a dokun, ısıyı bir şeyden kendine çek: büyü mana harcamaz ve iki kat vurur, ama ısısı alınan canlı donar ve dünyada iz kalır. İz ağırlaştıkça çevrene daha çok kurt gelir; uyuyunca ya da bir baskını yaralanmadan savununca kapanır. Ateş topunun işaretini Hasan'ın yaylasındaki çoban taşında oku. Diziler Defter → Büyüler sayfasında; orada yeni büyüler de deneyebilirsin."),
        text: _t("İlk alev avucumda yandı. O gece donan Elif'i ısıttım. Sabah ahırın duvarı buz kesmişti; üç kuzu ölmüştü. Defterde annemin eliyle bir satır belirdi: \"Borç: üç kuzu.\"") },
      // önceki büyülü zaferler sayılmaz: sahne "Aynı gece" işi bitince oynar (yoksa kıvılcımın hemen ardından gelirdi)
      { id: "ates_kurt", title: _t("Ateş ve kurt"), hint: _t("Hasan seni meraya çağırıyor: ilk gecenin kayalıklarına bu kez ateşle dön (Görevler: Aynı gece). Büyüyle kazan."), reached: s => has(s, "kivilcim") && done(s, "ates_gece"), scene: "ates_kurt",
        effects: { flag: "zaferGun" },
        text: _t("Kurtlar ateşi görünce dağıldı; biri gitmeden önce ateşin öbür yanında oturup bana baktı. Hasan gördü ve sustu. Pınarda yeni bir ferman var.") },
      { id: "t_fisilti", title: _t("Köyün konuşması"), hint: _t("Muhtar Esme köyün büyü hakkındaki konuşmasını anlatmak istiyor."), reached: s => done(s, "t_fisilti"), scene: "t_fisilti",
        text: _t("Sayımcı muhafızlarla geri dönüyor. Esme: \"Seni saklarız. Ama sonsuza kadar saklayamayız.\"") },
      { id: "kurt_izi", title: _t("Kurtlar nereden geliyor?"), hint: _t("Hasan'dan izleri sürmeyi iste: koruya git."), reached: s => done(s, "kurt_izi"), scene: "t_kurt_izi",
        text: _t("Kurt izleri kuzeye gidiyor. Orada donmuş bir karaca var.") },
      { id: "donmus_av", title: _t("Donmuş karaca"), hint: _t("Zehra'ya donmuş karacayı göster."), reached: s => done(s, "donmus_av"), scene: "t_donmus_av",
        text: _t("Zehra karacayı inceledi. Soğuk yerden değil, içeriden gelmiş.") },
      { id: "kopek", title: _t("Öksüz yavru"), hint: _t("Hasan'ın öksüz yavrusunu al."), reached: s => done(s, "kopek"), scene: "t_kopek",
        text: _t("Karabaş artık seninle.") },
      { id: "t_hazirlik", title: _t("Kazık yontmak"), hint: _t("Kemal'in demirhanesinde kazık yont; Akyele'ye hazırlan."), reached: s => done(s, "t_hazirlik"), scene: "t_hazirlik",
        text: _t("Kemal sana deri bir kolluk verdi: \"Mürekkep üç gün durur. Deri ömür boyu. Çırak olabilirsin. Önce dön.\"") },
      { id: "suru_basi", title: _t("Sürünün başı"), hint: _t("Muhtar Esme'nin Akyele işini üstlen ve sürünün başını yen."), reached: s => done(s, "akyele"), scene: "suru_basi",
        text: _t("Akyele düştü, sürü dağıldı. İninin dibindeki kor taşı annenin yaprağındaki çizimin aynısı. Avucumda ısındı, sonra soğudu; elim ilk kez sıcaktı.") },
      { id: "mektup", title: _t("Annenin mektubu"), hint: _t("Sürünün başı Akyele'yi yen, sonra bir gece uyu; sabah Zehra seni bekliyor."), go: { act: "sleep", id: "", button: _t("Uyu") }, reached: s => has(s, "ates_kurt") && has(s, "suru_basi") && s.day > (s.story.flags.zaferGun ?? 1e9), scene: "mektup",
        not: _t("Bölüm 1 bitti. Artık iki bağ tutabilirsin: ısıyı ağaçtan alıp dereye ya da kayaya aktar. Büyük şeyler ısıyı yutar, kimse zarar görmez (Defter → Büyüler → Çevreden çekmek)."),
        text: _t("Zehra sırrını açtı: annem on iki yıl önce buraya kucağında bir çocukla gelmiş, o kış kuzular donmuş. Mektupta: \"Isıyı çeken biri var. Kuzeyde değil, aramızda. Karaçam'daki tüccar Selim'e git.\" Son satırın mürekkebi taze.") },
    ],
  },
  {
    id: "b2", title: _t("Bölüm 2: Karaçam"), place: _t("Tüccar şehri"),
    milestones: [
      { id: "k_varis", title: _t("Karaçam"), hint: _t("Annenin mektubu seni Karaçam'a çağırıyor. Harita'dan demirhanenin doğusundaki yola çık."), reached: s => !!s.story.flags.v_karacam,
        scene: "k_varis", accept: "selim_dukkan",
        text: _t("Yazın ortasında Karaçam'ın sokaklarında kar var; herkes kürk giymiş. Çarşıda ısı çeken kehribar taşlar satılıyor. Han kapısında saz akort eden Yaren'in parmak uçları beyaz bir tozla kaplı.") },
      { id: "k_muhur", title: _t("Kar tanesi mührü"), hint: _t("Çarşıda Selim'in dükkânını bul."), reached: s => done(s, "selim_dukkan"),
        scene: "k_muhur", accept: "yaren_saz",
        text: _t("Kor taşları avucumdan ısı çekiyor; mumun alevi bile onlara eğiliyor. Sandıklarda Ayazkale'nin kar tanesi mührü. Selim annemin adını duyunca sustu. Önce haydutların dolu arabaları nasıl bildiğini bulmamı istiyor.") },
      { id: "k_tebesir", title: _t("İşaretli arabalar"), hint: _t("Hanın sazını dinle (Yaren); sonra gece hanın avlusunda arabaları kolla."), reached: s => done(s, "isaretli_arabalar"),
        scene: "tebesir", accept: "kervan",
        text: _t("Dolu arabaların tekerleğinde tebeşirle çizilmiş bir çarpı. Balkonda biri avluyu seyrediyordu; kapanan kapının ardından bir saz teli tınladı. Selim işaretleri silmedi: kervan çıkacak, ben işaretli arabada olacağım.") },
      { id: "k_selim", title: _t("Selim'in sözü"), hint: _t("Selim'in kervanını haydutlara karşı koru."), reached: s => done(s, "kervan"),
        scene: "k_selim", accept: "sarnic", effects: { flag: "selimGun" },
        text: _t("Haydudun heybesinde bir not: \"Kuzeye, Kayhan Bey'in adamlarına.\" Selim sözünü tuttu: annem on iki yıl önce buradaymış, yanında saraydan uzun kaftanlı biriyle. Şehrin altındaki sarnıçta bir Ölçer saklanıyor.") },
      { id: "k_derya", title: "Su", hint: _t("Eski sarnıca in; suyun sesini takip et."), reached: s => done(s, "sarnic"),
        effects: { learnElement: "el_su" }, scene: "k_derya", accept: "derya_ders",
        not: _t("Defterine SU sayfası eklendi. Su ısıyı emer, taşır, geri verir; ateşle birleşince buhar olur. Yeni kural: TUT ve büyüyü yazıyla çevirme (Defter → Büyüler → Deney). Karaçam'daki Dövmeci Tolga kendi rününü dövme yapabilir; Lonca kalıbı hızlıdır ama her gün borç yazar."),
        text: _t("Usta Derya annemin el yazısını tanıdı ve ağladı. Defterime SU sayfasını ekledi. Ellerimi tuttu, bir şey arar gibi.") },
      { id: "k_defter", title: _t("Annem yaşıyor"), hint: _t("Derya'nın hesabını dinle; sonra Isı Loncası'nın deposundan kayıt defterini al."), reached: s => done(s, "lonca_defteri"),
        scene: "k_defter",
        not: _t("Bölüm 2 bitti. Kar geçidinin yolu açıldı (yayladan kuzeye). Geçidin gümrüğü Lonca'nın beratını ister: 150 bakır, Lonca kâtibi."),
        text: _t("Loncanın kayıtlarını geçen aya kadar annem tutmuş. En altta: \"Ölçer L. Soğuk Ocak'ta çalıştırılıyor.\" Yanında Vezir Sungur'un mührü. Büyük Ocak'ın hesabını iki kişi yazmış; biri annem. Annem yaşıyor, Ayazkale'de.") },
      /* ---- Selim'in defteri: ticaretin yan hikâyesi (bölümler boyu sürer) ---- */
      { id: "dovmeci_ilk", side: true, title: _t("İlk dövme"), hint: _t("Karaçam'da Dövmeci Tolga'ya git; Defter → Dövmeler."),
        reached: s => (s.dovmeler?.length ?? 0) >= 1, scene: "dovmeci_ilk",
        text: _t("İlk dövmeni yaptırdın. Tolga: Lonca kalıbı hızlıdır ama borç yazar; kendi rünün yavaştır ama borçsuz.") },
      { id: "f_ders", side: true, after: "k_selim", title: _t("Selim'in dersi"), hint: _t("Karaçam çarşısına uğra; Selim seni bekliyor."),
        reached: s => s.story.flags.selimGun !== undefined && s.day > s.story.flags.selimGun && s.location === "karacam", scene: "selim_ders", effects: { cart: 1 },
        text: _t("Selim ucuz al, pahalı sat'ı öğretti ve sana eski bir araba verdi. Haritada bir ticaret yerinin kartından Kervan kur.") },
      { id: "f_ilk_yuk", side: true, after: "f_ders", title: _t("İlk yük"), hint: _t("Bir kervanı kârla sat: ticaret yerinin kartından Kervan kur."),
        reached: s => (s.trade?.stats?.profitTrips ?? 0) >= 1, scene: "selim_ilk_yuk",
        text: _t("İlk kervanın kârla döndü. Selim: \"Gözü olmayan kervan kördür; bir izci bul.\"") },
      { id: "f_kayip", side: true, after: "f_ilk_yuk", title: _t("Kayıp kervan"), hint: _t("Kervanlarını yollamaya devam et; Selim'den haber gelecek."),
        reached: s => (s.trade?.stats?.trips ?? 0) >= 3, scene: "kayip_kervan",
        text: _t("Selim'in izcisiz kervanı soyuldu; arabalar tebeşirli döndü. Selim loncaya girmeni öneriyor: aidat 100 bakır.") },
      { id: "f_lonca", side: true, after: "f_kayip", title: _t("Lonca kapısı"), hint: _t("Isı Loncası deposunda kâtibe üyelik aidatını öde (100 bakır)."),
        reached: s => s.story.flags.belge_lonca !== undefined, scene: "lonca_kapisi",
        text: _t("Isı Loncası'na üye oldun: pazardan mal alırken %10 ucuz. Selim kendi hanını düşünmeni söyledi.") },
      { id: "f_kervansaray", side: true, after: "f_lonca", title: _t("Kendi kervansarayın"), hint: _t("Karaçam'ın doğu kapısındaki eski kervansarayı satın al (Selim, 300 bakır)."),
        reached: s => s.story.flags.belge_kervansaray !== undefined, scene: "kervansaray",
        text: _t("Karaçam'da kendi kervansarayın var. Karaçam'dan çıkan ve Karaçam'a giden kervanlara pusu daha az kurulur.") },
    ],
  },
  {
    id: "b3", title: _t("Bölüm 3: Ayazkale"), place: _t("Kayhan Bey'in kalesi"),
    milestones: [
      { id: "a_gecit", title: _t("Kar geçidi"), hint: _t("Derya'nın işi: yayladan kuzeye, Kar geçidine çık ve kar kurtlarını aş."), reached: s => done(s, "gecit"),
        scene: "a_gecit", accept: "mutfak",
        text: _t("Geçitteki donmuş kervanın tekerleğinde Karaçam'daki tebeşir çarpının aynısı vardı. Tepeden Ayazkale göründü: buza gömülü surlar, ortada aşağıya soğuk sızdıran bir kule. Kalede tüten tek baca mutfağınki.") },
      { id: "a_iceride", title: _t("Kalenin içinde"), hint: _t("Kale mutfağında Aşçı Gülizar'ın yanında çalış."), reached: s => done(s, "mutfak"),
        scene: "a_iceride", accept: "sofra",
        text: _t("Bir aşçı yamağına kimse bakmaz. Ocağın ağzında yarısı yanmış bir mektup: \"Karaçam hanından. Bu ay üç dolu araba.\" Altında bir saz çizimi. Gülizar'ın kardeşi geçitte öldü. Bu gece beyin sofrasına Ardıç'tan bir konuk geliyor; sofraya ben taşıyacağım.") },
      { id: "a_sofra", title: _t("Beyin sofrası"), hint: _t("Gece Kayhan Bey'in sofrasına hizmet et (Gülizar, kale mutfağı)."), reached: s => done(s, "sofra"),
        scene: "a_sofra", accept: "yardim_kervani",
        text: _t("Sofrada Sungur'un elçisi: \"Vezir anneyi değil, çocuğu istiyor. Anne bir kilit, çocuk bir hesap.\" En soğuk eller kimdeyse Ardıç'a. Gülizar kuleye çıkmadan önce Sungur'un yardım kervanını görmemi istiyor.") },
      { id: "a_koy", title: _t("Aşağı köy"), hint: _t("Kervanı gör, sonra gece aşağı köyü kar kurtlarına karşı koru (Gülizar)."), reached: s => done(s, "asagi_koy"),
        scene: "a_koy", accept: "gizli_merdiven",
        text: _t("Kervanın taşları köyü ısıttı, kurtları da çağırdı. Kurtların izleri taşlı kapılarda düğümleniyordu. Taşlara ne olacağına ben karar verdim.") },
      { id: "a_merdiven", title: _t("Gizli merdiven"), hint: _t("Gece Gülizar'la kilerin arkasındaki merdivene in."), reached: s => done(s, "gizli_merdiven"),
        scene: "merdiven", accept: "kule",
        text: _t("Kulenin dibindeki duvarlar annemin el yazısıyla dolu: \"Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?\" Yukarıda üç muhafız var.") },
      { id: "a_anne", title: _t("Annem"), hint: _t("Kuleye çık; annenin yanındaki muhafızları geç."), reached: s => done(s, "kule"),
        effects: { learnElement: "el_ayaz" }, scene: "a_anne", accept: "anne_gece",
        not: _t("Defterine AYAZ sayfası eklendi. Yeni kural: BAĞLA (Defter → Büyüler → Büyü kaynağı; Çevre seçiliyken)."),
        text: _t("On iki yıl sonra annemin elini tuttum. Buz gibiydi. \"Neden?\" diye sordum. \"Çünkü kolunda dövme yoktu. Bunu herkesten saklamam gerekiyordu. Senden de.\"") },
      { id: "a_ses", title: _t("Defterin sesi"), hint: _t("Annenle bir gece kal, sonra kilidin hesabını birlikte tut (Soğuk Ocak kulesi)."), reached: s => done(s, "kilit_hesabi"),
        scene: "a_ses", accept: "soguk_ocak",
        text: _t("Annem uyurken defter kendi kendine yazdı, annemin on iki yıl önceki eliyle: \"Kilidi açtırma. Çocuğu Ardıç'a götür.\" Sayfayı ne yapacağıma ben karar verdim.") },
      { id: "a_ocak", title: _t("Soğuk Ocak"), hint: _t("Annenin işi: Kayhan Bey'i ocağın başında durdur."), reached: s => done(s, "soguk_ocak"),
        effects: { learnElement: "el_toprak" }, scene: "a_ocak",
        not: _t("Defterine TOPRAK sayfası eklendi. Bölüm 3 bitti; Ardıç'ın yolu açıldı."),
        text: _t("Soğuk Ocak sustu; Ayazkale'nin buzları ilk kez damladı. Kayhan: \"Ardıç'ı yakan Sungur'un ocağıydı. Sor annene; hesabını kim yazdı?\" Annem gözlerini kaçırdı ve kilidin başında kaldı. Bana TOPRAK sayfasını verdi, Karaçam hanındaki kadına karşı uyardı.") },
    ],
  },
  {
    id: "b4", title: _t("Bölüm 4: Ardıç"), place: _t("Başkent"),
    milestones: [
      { id: "d_varis", title: _t("Ardıç"), hint: _t("Dere kenarından güneye, başkent Ardıç'a git."), reached: s => !!s.story.flags.v_ardic,
        scene: "d_varis", accept: "kul_ana",
        text: _t("On iki yıl önce yanan şehrin üstüne yenisi kurulmuş, ama sokaklar hâlâ is kokuyor. Yanık bir duvarda asılan Ölçerlerin adları. Kral yıllardır görülmemiş; şehri Vezir Sungur yönetiyor.") },
      { id: "d_kul", title: _t("O gece"), hint: _t("Kül mahallesinde Kül Ana'yı bul."), reached: s => done(s, "kul_ana"),
        effects: { learnElement: "el_simsek" }, scene: "d_kul", accept: "saz_sesi",
        not: _t("Defterine ŞİMŞEK sayfası eklendi. Yeni kural: EĞER (Defter → Büyüler → Büyü kaynağı; Çevre seçiliyken)."),
        text: _t("Kül Yangını sarayın altından, Sungur'un ilk ocağından çıktı. Yangını Ölçerler söndürmedi: bir kadın kucağında bir çocukla ateşin ortasına yürüdü, yangın söndü, çocuk buz gibiydi. Kül Ana bana annemin son sayfasını verdi: ŞİMŞEK.") },
      { id: "d_yaren", title: _t("Sazın sahibi"), hint: _t("Gece Kül mahallesinde sazın sesini izle."), reached: s => done(s, "saz_sesi"),
        scene: "yaren", accept: "saray_yolu",
        not: _t("Muhafızların nöbet çizelgesini saray kâtibinin yeğeni satıyor: 250 bakır."),
        text: _t("Arabaları Yaren işaretlemiş: kızı yedi yaşından beri saray mutfağında, Sungur'un elinde. Her ay bir tutam saç; bu ay gelmedi. Yaren dehlize inen yolu gösterdi.") },
      { id: "d_saray", title: _t("Dehlizin ağzı"), hint: _t("Saray avlusundaki muhafızları geç."), reached: s => done(s, "saray_yolu"),
        scene: "d_saray", accept: "buyuk_ocak",
        text: _t("Yaren'in kızını mutfakta buldum; Kül Ana'nın torunları onu annesine götürdü. Dehlizin kapısında taşlar kırağılı ama hava sıcak. Bütün ülkenin ısısı buraya akıyor.") },
      { id: "d_bahar", title: _t("Ocak'ın kalbi"), hint: _t("Büyük Ocak'ın başında Sungur'u durdur."), reached: s => done(s, "buyuk_ocak"),
        effects: { learnElement: "el_hava" }, scene: "d_bahar",
        not: _t("Defterine HAVA sayfası eklendi."),
        text: _t("Sungur yenildi ama Ocak'ı kırmadım. \"Kırarsan borç bir anda gelir,\" dedi, \"en yakındaki açık hesaba.\" Elimi kaldırdığımda kolumun içinde bir şey Ocak'la birlikte kıpırdadı.") },
      { id: "e_kayit", title: _t("Defterin planı"), hint: _t("Ocak'ı kırmadın. Defterini aç."), reached: s => has(s, "d_bahar"), scene: "e_kayit",
        text: _t("Defterin son sayfasında annemin eliyle bir hesap ve yeni bir satır: \"Ocak kırılamazsa ve ben düşersem: borcun tamamı benim hesabıma.\" Defterdeki ses beni buraya bu yüzden getirmiş.") },
      { id: "e_hesap", title: _t("Kurtların sebebi"), hint: _t("Çevreden çekip canlı bir şeyi dondur; dünyadaki izin 3'e çıksın, hesabı gör."), reached: s => has(s, "e_kayit") && (s.story.flags.borcEn ?? 0) >= 3, scene: "e_hesap",
        text: _t("Her çekişimi defter annemin eliyle yazıyor. Derya okulun çocuklarıyla Ardıç'a geldi. Soğuk yığıldığı yere kurt çağırır; Taşpınar'a ben geldiğimde kurtlar da gelmişti.") },
      { id: "e_sungur", title: _t("Derinin altındaki yazı"), hint: _t("Karaçam'da bir dövme yaptır; Lonca kalıbı izi tanır."), reached: s => has(s, "e_hesap") && (s.dovmeler?.length ?? 0) >= 1, scene: "e_sungur",
        text: _t("Dövmeci kolumda mürekkepsiz, derinin altında bir yazı buldu. Lonca kalıbındaki Sungur mührü onu tanıdı: biri bana çok önce bir hesap açmış.") },
      { id: "e_kendi", title: _t("Kendi rünün"), hint: _t("Deney'de kendin yeni bir büyü bul; defterine kendi elinle yaz (Defter → Büyüler → Deney)."), reached: s => has(s, "e_sungur") && s.story.flags.kendiBuyu !== undefined, scene: "e_kendi",
        not: _t("Üçüncü bağ açıldı: bedeli canlı bir düşmana yıkabilirsin. Lonca'nın yasakladığı şey buydu."),
        text: _t("Deftere kendi bulduğum bir büyüyü yazdım. Defterde ilk kez benim el yazımla bir satır belirdi. Artık ısıyı üç halkalı bir zincirle taşıyabiliyorum.") },
      { id: "e_plan", title: _t("Sungur'un planı"), hint: _t("Dünyadaki izini kapat: uyu ya da baskını temiz savun."), reached: s => has(s, "e_kendi") && (s.borc ?? 0) <= 0.01, scene: "e_plan",
        text: _t("Sungur anlattı: Ocak'ı annemle birlikte kurmuşlar. Yangın gecesi annem taşan borcu bana yazmış; yangın benim sayemde sönmüş. Sungur bütün borcu bana yazmak istiyor. Annemin eski planı da buymuş.") },
      { id: "e_kanit", title: _t("Aramızda"), hint: _t("Karaçam'da kendi rününü dövme yaptır; kanıtın üçü tamam olsun."), reached: s => has(s, "e_plan") && (s.dovmeler ?? []).some(d => d.kalip === "kendi"), scene: "e_kanit",
        text: _t("Yaren, annemin Zehra'ya yazdığı notu getirdi: \"Çocuğum geliyor. Isıyı çeken o. Ona ateşi öğret ki geri vermeyi de öğrensin.\" Kuzeyde değil, aramızda: bendim.") },
      { id: "e_final", title: _t("Final seçimi"), hint: _t("İzin kapanınca Sungur'un karşısına çık."), reached: s => has(s, "e_kanit") && (s.borc ?? 0) <= 0.01, scene: "e_final", effects: { flag: "final_gun" },
        text: _t("Ocak'ın başında Sungur'un karşısına kanıtlarla çıktım. Bütün borç zaten bendeydi. Seçim benimdi.") },
      { id: "e_sonra", title: _t("Sonrası"), hint: _t("Bir gün geçsin."), reached: s => has(s, "e_final") && s.day > (s.story.flags.final_gun ?? 1e9), scene: "e_sonra", notFn: finalOzet,
        text: _t("Ertesi gün kar yağmadı, yağmur da yağmadı. Defterin yeni sayfaları artık benim elimde.") },
    ],
  },
];

// Yan hikâye dizileri (Gece Kedileri, Sarnıç Okulu, Gülizar'ın kardeşi) ilgili bölümlerin sonuna eklenir.
for (const ch of CHAPTERS) { const ek = YAN_MILESTONES[ch.id as keyof typeof YAN_MILESTONES]; if (ek) ch.milestones.push(...ek); }

/** Element sayfaları: annenin defterinden açılan notlar. */
export const ELEMENT_PAGES: Record<string, string> = {
  el_ates: _t("Isı, maddenin titreşimidir. Titreşimi tek noktada topla; nefesin yakıtındır. Ateş havasız yanmaz, suda boğulur. Kuru otu sever."),
  el_su: _t("Su ısıyı emer, akar ve iletir. Ateşi söndürür, şimşeği taşır."),
  el_toprak: _t("Toprak ağırdır ve sabırlıdır. Sıkıştırırsan taş olur."),
  el_hava: _t("Hava basınç farkıyla hareket eder. Önce kendi nefesini yönet."),
  el_ayaz: _t("Ayaz bir madde değil: ısının yokluğu. Isıyı bir yerden çekersen başka yere gider."),
  el_simsek: _t("Şimşek en kolay yolu seçer: suyu, metali, ıslak teni."),
};
