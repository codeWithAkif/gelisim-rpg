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
  { art: "defter", title: _t("Annemin defteri"), text: _t("Annem bir Ölçer'di; ateşin neden yandığını, suyun neden donduğunu ölçer, bulduğunu gece geç saatlere kadar bu deftere yazardı. Büyü onun için bir dua değil, sabırla tutulan bir hesaptı.") },
  { art: "yangin", title: _t("Kül Yangını"), text: _t("On iki yıl önce başkent Ardıç bir gecede yandığında Kral suçu Ölçerlere yükledi; defterleri meydanlarda yakıldı, büyü yasaklandı, ve annem o gece, kimseye bir şey demeden ortadan kayboldu.") },
  { art: "kar", title: _t("Uzayan kışlar"), text: _t("O günden beri her kış bir öncekinden biraz daha uzun sürüyor, kuzeydeki göller artık yazın bile çözülmüyor. Annemin defterinin son yazılı sayfasında yalnızca tek bir cümle var: \"Birinin kazancı başkasının kaybıdır.\"") },
  { art: "yol", title: _t("Taşpınar yolu"), text: _t("Defterin gerisi bomboş. Elimde bir çoban değneği, cebimde altı bakırla, annemin son mektubunu gönderdiği Taşpınar'a varmak için dağ yolundan vadiye iniyorum.") },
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
        text: _t("Kuzu ısırılmamış, donmuştu; üstüne basılan toprak taş kesilmiş, yazın ortasında ağılın duvarına kırağı düşmüştü. Kurt kuzuyu yer, dondurmaz.") },
      { id: "suru", title: _t("Sürünün bekçisi"), hint: _t("Hasan'la meradaki kayalıklarda pusu kur; kurtları sürüden uzaklaştır."), reached: s => done(s, "kurt"), scene: "suru", accept: "annenin_izi",
        text: _t("Kaçan kurt kayanın tepesinde durup uzun uzun bana baktı. Hasan \"Bu kurtlar aç değil, bir şeyin peşindeler,\" dedi; Muhtar Esme ise on iki yıl önce köye bir kadının geldiğini, Zehra'ya bir şey bıraktığını anlattı.") },
      { id: "iz", title: _t("Annenin izi"), hint: _t("Muhtardan işi al; Zehra'nın evi yaylaya çıkan patikada."), reached: s => done(s, "annenin_izi"), scene: "zehra",
        text: _t("Zehra eski bir sandığı açtığında içinden annemin elinden çıkmış tek bir yaprak çıktı; mürekkebi o kadar solmuştu ki ısı görmeden okunmuyordu. Yaprağı bana uzatırken Zehra ellerimin neden bu kadar soğuk olduğunu sordu.") },
      { id: "t_firin", title: _t("Soğuyan fırın"), hint: _t("Fırıncı Fadime meydandaki fırında; koruda dal topla."), reached: s => done(s, "t_firin"), scene: "t_firin",
        text: _t("Fadime'nin fırını kırk yıldır ilk kez soğudu. Pazar günü Lonca'nın sayımcısının geleceğini söylerken Fadime'nin gözü boş koluma takılıp orada kaldı.") },
      { id: "t_degirmen", title: _t("Donan oluk"), hint: _t("Değirmenci Ömer dere kenarında; çarkını temizle."), reached: s => done(s, "t_degirmen"), scene: "t_degirmen",
        text: _t("Yazın ortasında değirmenin oluğunu buz tıkamıştı; Ömer buzu kırarken başını kaldırıp yukarıyı gösterdi: \"Yukarıdan donuyor. Yaylanın oradan.\"") },
      { id: "t_demir", title: _t("Lonca'nın iğneleri"), hint: _t("Demirci Kemal'in demirhanesinde körüğü çevir."), reached: s => done(s, "t_demir"), scene: "t_demir",
        text: _t("Kemal ocağın başında sayımcı için dövme iğnesi döküyordu; boş kolumu görünce elindeki çekici indirdi: \"Pazar günü kolunu sar. Yanık de.\"") },
      { id: "t_boya", title: _t("Mor mürekkep"), hint: _t("Ressam Nuri'ye mor çiçek topla."), reached: s => done(s, "t_boya"), scene: "t_boya",
        text: _t("Nuri bir zamanlar Ardıç'ta Lonca'nın dövme kalıplarını çizermiş, yangından sonra da buraya kaçmış; bir dövmeyi, istese, aslından ayırt edilmeyecek kadar iyi taklit edebilir.") },
      { id: "t_dulger", title: _t("Çeşme oluğu"), hint: _t("Dülger Veli meydanda; çeşmeyi onarmasına yardım et."), reached: s => done(s, "t_dulger"), scene: "t_dulger",
        text: _t("Veli kapının önünde, kollarını kavuşturmuş, \"Sen geldin geleli her gece kurt,\" dedi; sayımcının köye gelen yabancıları sorup soruşturduğunu biliyordu.") },
      { id: "t_keci", title: _t("Kaybolan keçi"), hint: _t("Hasan'dan Elif'in keçisini ara."), reached: s => done(s, "t_keci"), scene: "t_keci",
        text: _t("Elif'in annesi yatağa düşmüştü; Elif eteğimi çekiştirip yüzüme baktı: \"Annem diyor ki sen geldin, ev soğudu. Doğru mu?\"") },
      { id: "t_otlar", title: _t("El merhemi"), hint: _t("Şifacı Zehra'nın otlarını ayıkla."), reached: s => done(s, "t_otlar"), scene: "t_otlar",
        text: _t("Zehra soğuk ellerim için bir merhem hazırlamıştı; onu ellerime sürerken köyün beni sayımcıdan saklamaya karar verdiğini söyledi.") },
      { id: "t_pazar", title: _t("Sayım günü"), hint: _t("Muhtar Esme pazar için yardım istiyor; sayımcı geliyor."), reached: s => done(s, "t_pazar"), scene: "t_pazar",
        text: _t("Sayımcı Bedri kolumdaki sahte dövmeye parmağını sürüp uzun uzun baktı, ta ki Fadime önüne sıcak bir ekmek koyup onu oradan uzaklaştırana kadar; biri ona bir yabancıdan söz etmişti.") },
      { id: "t_un", title: _t("Sayımcının defteri"), hint: _t("Ömer'in un çuvallarını meydana taşı."), reached: s => done(s, "t_un"), scene: "t_un",
        text: _t("Sayımcının defterinde: \"Yabancı bir genç, ağılda kalıyor. Söyleyen: V.\" Altında Sungur'un emri: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"") },
      { id: "t_barikat", title: _t("Veli'nin barikatı"), hint: _t("Dülger Veli'den barikat kurmayı öğren."), reached: s => done(s, "t_barikat"), scene: "t_barikat",
        text: _t("Veli sayımcıya beni kendisinin söylediğini itiraf etti, çünkü kurtlar benimle aynı hafta gelmişti; sonra hiçbir şey demeden yanıma geçti ve barikatı birlikte kurduk.") },
      { id: "t_gece", title: _t("Gece gezintisi"), hint: _t("Hasan'la geceleyin yaylayı dolaş."), reached: s => done(s, "t_gece"),
        effects: { learnElement: "el_ates" }, scene: "t_gece",
        not: _t("Defterine ATEŞ sayfası eklendi. Artık Ateş çalışabilirsin: Sıradaki adım kartındaki \"Ateş çalış\" ya da haritada bir yere dokunup Çalış."),
        text: _t("Ağılın ateşine tuttuğumda annemin yaprağı ısındı ve soluk harfler birer birer belirdi: ATEŞ. Isıyı tek yerde topla.") },
      { id: "kivilcim", title: _t("İlk kıvılcım"), hint: _t("Ateş çalış: Ateş büyün 5 olunca avucunda ilk alev yanar. Her yerde çalışabilirsin."), reached: s => has(s, "t_gece") && (s.attrs.ates?.level ?? 0) >= 5, scene: "kivilcim",
        go: { act: "session-pick", id: "calisma_ates", button: _t("Ateş çalış") },
        effects: { borc: 3 },
        not: _t("ÇEVRE: Savaşta büyünü seç, sonra ısısını alacağın şeye ve kendine sırayla dokun: büyü mana harcamaz ve iki kat vurur, ama ısısı alınan canlı donar ve dünyada iz kalır. İz ağırlaştıkça çevrene daha çok kurt gelir; uyuyunca ya da bir baskını yaralanmadan savununca kapanır. Ateş topunun işaretini Hasan'ın yaylasındaki çoban taşında oku. Diziler Defter → Büyüler sayfasında; orada yeni büyüler de deneyebilirsin."),
        text: _t("İlk alev avucumda yandı ve o gece donmak üzere olan Elif'i onunla ısıttım; sabah ahırın duvarı buz kesmiş, üç kuzu ölmüştü. Defterde annemin eliyle yeni bir satır belirdi: \"Borç: üç kuzu.\"") },
      // önceki büyülü zaferler sayılmaz: sahne "Aynı gece" işi bitince oynar (yoksa kıvılcımın hemen ardından gelirdi)
      { id: "ates_kurt", title: _t("Ateş ve kurt"), hint: _t("Hasan seni meraya çağırıyor: ilk gecenin kayalıklarına bu kez ateşle dön (Görevler: Aynı gece). Büyüyle kazan."), reached: s => has(s, "kivilcim") && done(s, "ates_gece"), scene: "ates_kurt",
        effects: { flag: "zaferGun" },
        text: _t("Kurtlar ateşi görünce dağıldılar, ama biri gitmeden önce ateşin öbür yanına oturup bana baktı; Hasan bunu gördü ve hiçbir şey demedi. Sabah pınarın taşında yeni bir ferman asılıydı.") },
      { id: "t_fisilti", title: _t("Köyün konuşması"), hint: _t("Muhtar Esme köyün büyü hakkındaki konuşmasını anlatmak istiyor."), reached: s => done(s, "t_fisilti"), scene: "t_fisilti",
        text: _t("Sayımcı bu kez yanında muhafızlarla geri dönüyordu; Esme pencereden yolu izlerken \"Seni saklarız,\" dedi, \"ama sonsuza kadar saklayamayız.\"") },
      { id: "kurt_izi", title: _t("Kurtlar nereden geliyor?"), hint: _t("Hasan'dan izleri sürmeyi iste: koruya git."), reached: s => done(s, "kurt_izi"), scene: "t_kurt_izi",
        text: _t("Kurt izleri karın üstünde kuzeye doğru gidiyor, ve izlerin bittiği yerde donmuş bir karaca yatıyor.") },
      { id: "donmus_av", title: _t("Donmuş karaca"), hint: _t("Zehra'ya donmuş karacayı göster."), reached: s => done(s, "donmus_av"), scene: "t_donmus_av",
        text: _t("Zehra karacanın başına çömelip onu uzun uzun inceledi; soğuk yerden değil, içeriden gelmişti.") },
      { id: "kopek", title: _t("Öksüz yavru"), hint: _t("Hasan'ın öksüz yavrusunu al."), reached: s => done(s, "kopek"), scene: "t_kopek",
        text: _t("Karabaş artık seninle; nereye gidersen bir adım gerinden geliyor.") },
      { id: "t_hazirlik", title: _t("Kazık yontmak"), hint: _t("Kemal'in demirhanesinde kazık yont; Akyele'ye hazırlan."), reached: s => done(s, "t_hazirlik"), scene: "t_hazirlik",
        text: _t("Kemal sana deri bir kolluk uzattı: \"Mürekkep üç gün durur. Deri ömür boyu. Çırak olabilirsin. Önce dön.\"") },
      { id: "suru_basi", title: _t("Sürünün başı"), hint: _t("Muhtar Esme'nin Akyele işini üstlen ve sürünün başını yen."), reached: s => done(s, "akyele"), scene: "suru_basi",
        text: _t("Akyele düşünce sürü dağıldı. İninin dibinde bulduğum kor taşı, annemin yaprağındaki çizimin aynısıydı; avucumda önce ısındı, sonra soğudu, ve elim ilk kez sıcaktı.") },
      { id: "mektup", title: _t("Annenin mektubu"), hint: _t("Sürünün başı Akyele'yi yen, sonra bir gece uyu; sabah Zehra seni bekliyor."), go: { act: "sleep", id: "", button: _t("Uyu") }, reached: s => has(s, "ates_kurt") && has(s, "suru_basi") && s.day > (s.story.flags.zaferGun ?? 1e9), scene: "mektup",
        not: _t("Bölüm 1 bitti. Artık iki bağ tutabilirsin: ısıyı ağaçtan alıp dereye ya da kayaya aktar. Büyük şeyler ısıyı yutar, kimse zarar görmez (Defter → Büyüler → Çevreden çekmek)."),
        text: _t("Zehra sonunda sırrını açtı: annem on iki yıl önce buraya kucağında bir çocukla gelmiş, o kış da kuzular donmuş. Mektupta \"Isıyı çeken biri var. Kuzeyde değil, aramızda. Karaçam'daki tüccar Selim'e git.\" yazıyordu; son satırın mürekkebi tazeydi.") },
    ],
  },
  {
    id: "b2", title: _t("Bölüm 2: Karaçam"), place: _t("Tüccar şehri"),
    milestones: [
      { id: "k_varis", title: _t("Karaçam"), hint: _t("Annenin mektubu seni Karaçam'a çağırıyor. Harita'dan demirhanenin doğusundaki yola çık."), reached: s => !!s.story.flags.v_karacam,
        scene: "k_varis", accept: "selim_dukkan",
        text: _t("Yazın ortasında Karaçam'ın sokaklarında kar vardı ve herkes kürklere bürünmüştü; çarşıda ısı çeken kehribar taşlar satılıyordu. Han kapısında sazını akort eden Yaren'in parmak uçları beyaz bir tozla kaplıydı.") },
      { id: "k_muhur", title: _t("Kar tanesi mührü"), hint: _t("Çarşıda Selim'in dükkânını bul."), reached: s => done(s, "selim_dukkan"),
        scene: "k_muhur", accept: "yaren_saz",
        text: _t("Kor taşları avucumdan ısı çekiyordu, mumun alevi bile onlara doğru eğiliyordu; sandıkların üstünde Ayazkale'nin kar tanesi mührü vardı. Selim annemin adını duyunca sustu, önce haydutların dolu arabaları nasıl bildiğini bulmamı istedi.") },
      { id: "k_tebesir", title: _t("İşaretli arabalar"), hint: _t("Hanın sazını dinle (Yaren); sonra gece hanın avlusunda arabaları kolla."), reached: s => done(s, "isaretli_arabalar"),
        scene: "tebesir", accept: "kervan",
        text: _t("Dolu arabaların tekerleğinde tebeşirle çizilmiş bir çarpı vardı; balkonda biri avluyu seyrediyor, kapanan kapının ardından bir saz teli tınlıyordu. Selim işaretleri silmedi: kervan yola çıkacak, ben de işaretli arabada olacaktım.") },
      { id: "k_selim", title: _t("Selim'in sözü"), hint: _t("Selim'in kervanını haydutlara karşı koru."), reached: s => done(s, "kervan"),
        scene: "k_selim", accept: "sarnic", effects: { flag: "selimGun" },
        text: _t("Haydudun heybesinden bir not çıktı: \"Kuzeye, Kayhan Bey'in adamlarına.\" Selim sözünü tuttu ve anlattı; annem on iki yıl önce buradaymış, yanında saraydan uzun kaftanlı biriyle. Şehrin altındaki sarnıçta da bir Ölçer saklanıyormuş.") },
      { id: "k_derya", title: "Su", hint: _t("Eski sarnıca in; suyun sesini takip et."), reached: s => done(s, "sarnic"),
        effects: { learnElement: "el_su" }, scene: "k_derya", accept: "derya_ders",
        not: _t("Defterine SU sayfası eklendi. Su ısıyı emer, taşır, geri verir; ateşle birleşince buhar olur. Yeni kural: TUT ve büyüyü yazıyla çevirme (Defter → Büyüler → Deney). Karaçam'daki Dövmeci Tolga kendi rününü dövme yapabilir; Lonca kalıbı hızlıdır ama her gün borç yazar."),
        text: _t("Usta Derya annemin el yazısını görür görmez tanıdı ve ağladı; defterime SU sayfasını ekledikten sonra ellerimi tuttu, içlerinde bir şey arar gibi.") },
      { id: "k_defter", title: _t("Annem yaşıyor"), hint: _t("Derya'nın hesabını dinle; sonra Isı Loncası'nın deposundan kayıt defterini al."), reached: s => done(s, "lonca_defteri"),
        scene: "k_defter",
        not: _t("Bölüm 2 bitti. Kar geçidinin yolu açıldı (yayladan kuzeye). Geçidin gümrüğü Lonca'nın beratını ister: 150 bakır, Lonca kâtibi."),
        text: _t("Loncanın kayıtlarını geçen aya kadar annem tutmuştu. En altta \"Ölçer L. Soğuk Ocak'ta çalıştırılıyor.\" yazıyordu, yanında Vezir Sungur'un mührüyle; Büyük Ocak'ın hesabını iki kişi yazmıştı, biri annemdi. Annem yaşıyordu, Ayazkale'de.") },
      /* ---- Selim'in defteri: ticaretin yan hikâyesi (bölümler boyu sürer) ---- */
      { id: "dovmeci_ilk", side: true, title: _t("İlk dövme"), hint: _t("Karaçam'da Dövmeci Tolga'ya git; Defter → Dövmeler."),
        reached: s => (s.dovmeler?.length ?? 0) >= 1, scene: "dovmeci_ilk",
        text: _t("İlk dövmeni yaptırdın; Tolga iğneyi bırakırken anlattı, Lonca kalıbı hızlıdır ama borç yazar, kendi rünün yavaştır ama borçsuzdur.") },
      { id: "f_ders", side: true, after: "k_selim", title: _t("Selim'in dersi"), hint: _t("Karaçam çarşısına uğra; Selim seni bekliyor."),
        reached: s => s.story.flags.selimGun !== undefined && s.day > s.story.flags.selimGun && s.location === "karacam", scene: "selim_ders", effects: { cart: 1 },
        text: _t("Selim sana ucuz alıp pahalı satmayı öğretti, sonra avlunun köşesindeki eski arabasını verdi. Haritada bir ticaret yerinin kartından Kervan kur.") },
      { id: "f_ilk_yuk", side: true, after: "f_ders", title: _t("İlk yük"), hint: _t("Bir kervanı kârla sat: ticaret yerinin kartından Kervan kur."),
        reached: s => (s.trade?.stats?.profitTrips ?? 0) >= 1, scene: "selim_ilk_yuk",
        text: _t("İlk kervanın kârla döndüğünde Selim keseni tartıp güldü: \"Gözü olmayan kervan kördür; bir izci bul.\"") },
      { id: "f_kayip", side: true, after: "f_ilk_yuk", title: _t("Kayıp kervan"), hint: _t("Kervanlarını yollamaya devam et; Selim'den haber gelecek."),
        reached: s => (s.trade?.stats?.trips ?? 0) >= 3, scene: "kayip_kervan",
        text: _t("Selim'in izcisiz yola çıkan kervanı soyuldu, arabalar tekerleklerinde tebeşirle döndü; Selim artık loncaya girmeni öneriyor, aidatı 100 bakır.") },
      { id: "f_lonca", side: true, after: "f_kayip", title: _t("Lonca kapısı"), hint: _t("Isı Loncası deposunda kâtibe üyelik aidatını öde (100 bakır)."),
        reached: s => s.story.flags.belge_lonca !== undefined, scene: "lonca_kapisi",
        text: _t("Isı Loncası'na üye oldun, artık pazardan mal alırken %10 ucuza alıyorsun; Selim de bundan sonra kendi hanını düşünmeni söyledi.") },
      { id: "f_kervansaray", side: true, after: "f_lonca", title: _t("Kendi kervansarayın"), hint: _t("Karaçam'ın doğu kapısındaki eski kervansarayı satın al (Selim, 300 bakır)."),
        reached: s => s.story.flags.belge_kervansaray !== undefined, scene: "kervansaray",
        text: _t("Karaçam'da artık kendi kervansarayın var; Karaçam'dan çıkan ve Karaçam'a giden kervanlara yolda daha az pusu kuruluyor.") },
    ],
  },
  {
    id: "b3", title: _t("Bölüm 3: Ayazkale"), place: _t("Kayhan Bey'in kalesi"),
    milestones: [
      { id: "a_gecit", title: _t("Kar geçidi"), hint: _t("Derya'nın işi: yayladan kuzeye, Kar geçidine çık ve kar kurtlarını aş."), reached: s => done(s, "gecit"),
        scene: "a_gecit", accept: "mutfak",
        text: _t("Geçitteki donmuş kervanın tekerleğinde Karaçam'daki tebeşir çarpının aynısı vardı. Tepeye çıkınca Ayazkale göründü, buza gömülü surları ve ortasında aşağıya soğuk sızdıran kulesiyle; kalede tüten tek baca mutfağınkiydi.") },
      { id: "a_iceride", title: _t("Kalenin içinde"), hint: _t("Kale mutfağında Aşçı Gülizar'ın yanında çalış."), reached: s => done(s, "mutfak"),
        scene: "a_iceride", accept: "sofra",
        text: _t("Bir aşçı yamağına kimse bakmıyordu. Ocağın ağzında yarısı yanmış bir mektup buldum, \"Karaçam hanından. Bu ay üç dolu araba.\" diyordu, altında bir saz çizimiyle. Gülizar'ın kardeşi geçitte ölmüştü; bu gece beyin sofrasına Ardıç'tan bir konuk geliyordu ve yemeği ben taşıyacaktım.") },
      { id: "a_sofra", title: _t("Beyin sofrası"), hint: _t("Gece Kayhan Bey'in sofrasına hizmet et (Gülizar, kale mutfağı)."), reached: s => done(s, "sofra"),
        scene: "a_sofra", accept: "yardim_kervani",
        text: _t("Sofrada Sungur'un elçisi şarabını yudumlarken konuştu: \"Vezir anneyi değil, çocuğu istiyor. Anne bir kilit, çocuk bir hesap.\" En soğuk eller kimdeyse Ardıç'a gidecekti. Gülizar kuleye çıkmadan önce Sungur'un yardım kervanını görmemi istedi.") },
      { id: "a_koy", title: _t("Aşağı köy"), hint: _t("Kervanı gör, sonra gece aşağı köyü kar kurtlarına karşı koru (Gülizar)."), reached: s => done(s, "asagi_koy"),
        scene: "a_koy", accept: "gizli_merdiven",
        text: _t("Kervanın getirdiği taşlar köyü ısıttı, ama kurtları da çağırdı; karın üstündeki izler, taş bırakılan kapıların önünde düğümleniyordu. Taşlara ne olacağına ben karar verdim.") },
      { id: "a_merdiven", title: _t("Gizli merdiven"), hint: _t("Gece Gülizar'la kilerin arkasındaki merdivene in."), reached: s => done(s, "gizli_merdiven"),
        scene: "merdiven", accept: "kule",
        text: _t("Kulenin dibindeki duvarlar baştan aşağı annemin el yazısıyla doluydu: \"Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?\" Merdivenin yukarısında üç muhafız bekliyordu.") },
      { id: "a_anne", title: _t("Annem"), hint: _t("Kuleye çık; annenin yanındaki muhafızları geç."), reached: s => done(s, "kule"),
        effects: { learnElement: "el_ayaz" }, scene: "a_anne", accept: "anne_gece",
        not: _t("Defterine AYAZ sayfası eklendi. Yeni kural: BAĞLA (Defter → Büyüler → Büyü kaynağı; Çevre seçiliyken)."),
        text: _t("On iki yıl sonra annemin elini tuttum; buz gibiydi. \"Neden?\" diye sorduğumda gözlerini kaldırmadan cevap verdi: \"Çünkü kolunda dövme yoktu. Bunu herkesten saklamam gerekiyordu. Senden de.\"") },
      { id: "a_ses", title: _t("Defterin sesi"), hint: _t("Annenle bir gece kal, sonra kilidin hesabını birlikte tut (Soğuk Ocak kulesi)."), reached: s => done(s, "kilit_hesabi"),
        scene: "a_ses", accept: "soguk_ocak",
        text: _t("Annem uyurken defter kendi kendine, annemin on iki yıl önceki eliyle yazmaya başladı: \"Kilidi açtırma. Çocuğu Ardıç'a götür.\" O sayfayı ne yapacağıma ben karar verdim.") },
      { id: "a_ocak", title: _t("Soğuk Ocak"), hint: _t("Annenin işi: Kayhan Bey'i ocağın başında durdur."), reached: s => done(s, "soguk_ocak"),
        effects: { learnElement: "el_toprak" }, scene: "a_ocak",
        not: _t("Defterine TOPRAK sayfası eklendi. Bölüm 3 bitti; Ardıç'ın yolu açıldı."),
        text: _t("Soğuk Ocak susunca Ayazkale'nin buzları ilk kez damlamaya başladı. Kayhan \"Ardıç'ı yakan Sungur'un ocağıydı. Sor annene; hesabını kim yazdı?\" dedi; annem gözlerini kaçırıp kilidin başında kaldı, bana TOPRAK sayfasını verdi ve Karaçam hanındaki kadına karşı uyardı.") },
    ],
  },
  {
    id: "b4", title: _t("Bölüm 4: Ardıç"), place: _t("Başkent"),
    milestones: [
      { id: "d_varis", title: _t("Ardıç"), hint: _t("Dere kenarından güneye, başkent Ardıç'a git."), reached: s => !!s.story.flags.v_ardic,
        scene: "d_varis", accept: "kul_ana",
        text: _t("On iki yıl önce yanan şehrin üstüne yenisi kurulmuştu, ama sokaklar hâlâ is kokuyordu; yanık bir duvarda asılan Ölçerlerin adları yazılıydı. Kral yıllardır görülmemişti, şehri Vezir Sungur yönetiyordu.") },
      { id: "d_kul", title: _t("O gece"), hint: _t("Kül mahallesinde Kül Ana'yı bul."), reached: s => done(s, "kul_ana"),
        effects: { learnElement: "el_simsek" }, scene: "d_kul", accept: "saz_sesi",
        not: _t("Defterine ŞİMŞEK sayfası eklendi. Yeni kural: EĞER (Defter → Büyüler → Büyü kaynağı; Çevre seçiliyken)."),
        text: _t("Kül Yangını sarayın altından, Sungur'un ilk ocağından çıkmıştı. Yangını Ölçerler söndürmemişti; bir kadın kucağında bir çocukla ateşin ortasına yürümüş, yangın sönmüş, çocuk buz gibi kalmıştı. Kül Ana bana annemin son sayfasını verdi: ŞİMŞEK.") },
      { id: "d_yaren", title: _t("Sazın sahibi"), hint: _t("Gece Kül mahallesinde sazın sesini izle."), reached: s => done(s, "saz_sesi"),
        scene: "yaren", accept: "saray_yolu",
        not: _t("Muhafızların nöbet çizelgesini saray kâtibinin yeğeni satıyor: 250 bakır."),
        text: _t("Arabaları Yaren işaretlemişti, çünkü kızı yedi yaşından beri saray mutfağında, Sungur'un elindeydi; her ay ona kızından bir tutam saç gelirmiş, bu ay gelmemiş. Yaren bana dehlize inen yolu gösterdi.") },
      { id: "d_saray", title: _t("Dehlizin ağzı"), hint: _t("Saray avlusundaki muhafızları geç."), reached: s => done(s, "saray_yolu"),
        scene: "d_saray", accept: "buyuk_ocak",
        text: _t("Yaren'in kızını mutfakta buldum, Kül Ana'nın torunları onu annesine götürdü. Dehlizin kapısındaki taşlar kırağı tutmuştu, ama hava sıcaktı; bütün ülkenin ısısı buraya akıyordu.") },
      { id: "d_bahar", title: _t("Ocak'ın kalbi"), hint: _t("Büyük Ocak'ın başında Sungur'u durdur."), reached: s => done(s, "buyuk_ocak"),
        effects: { learnElement: "el_hava" }, scene: "d_bahar",
        not: _t("Defterine HAVA sayfası eklendi."),
        text: _t("Sungur yenildi, ama Ocak'ı kırmadım. \"Kırarsan borç bir anda gelir,\" dedi, \"en yakındaki açık hesaba.\" Elimi kaldırdığımda kolumun içinde bir şey Ocak'la birlikte kıpırdadı.") },
      { id: "e_kayit", title: _t("Defterin planı"), hint: _t("Ocak'ı kırmadın. Defterini aç."), reached: s => has(s, "d_bahar"), scene: "e_kayit",
        text: _t("Defterin son sayfasında annemin eliyle yazılmış bir hesap, altında da yeni bir satır vardı: \"Ocak kırılamazsa ve ben düşersem: borcun tamamı benim hesabıma.\" Defterdeki ses beni buraya bu yüzden getirmişti.") },
      { id: "e_hesap", title: _t("Kurtların sebebi"), hint: _t("Çevreden çekip canlı bir şeyi dondur; dünyadaki izin 3'e çıksın, hesabı gör."), reached: s => has(s, "e_kayit") && (s.story.flags.borcEn ?? 0) >= 3, scene: "e_hesap",
        text: _t("Isıyı her çekişimi defter annemin eliyle yazıyordu. Derya okulun çocuklarıyla Ardıç'a geldi. Soğuk yığıldığı yere kurt çağırır; Taşpınar'a ben geldiğimde kurtlar da gelmişti.") },
      { id: "e_sungur", title: _t("Derinin altındaki yazı"), hint: _t("Karaçam'da bir dövme yaptır; Lonca kalıbı izi tanır."), reached: s => has(s, "e_hesap") && (s.dovmeler?.length ?? 0) >= 1, scene: "e_sungur",
        text: _t("Dövmeci kolumda mürekkepsiz, derinin altına gizlenmiş bir yazı buldu; Lonca kalıbındaki Sungur mührü onu tanıdı. Biri bana çok önce bir hesap açmıştı.") },
      { id: "e_kendi", title: _t("Kendi rünün"), hint: _t("Deney'de kendin yeni bir büyü bul; defterine kendi elinle yaz (Defter → Büyüler → Deney)."), reached: s => has(s, "e_sungur") && s.story.flags.kendiBuyu !== undefined, scene: "e_kendi",
        not: _t("Üçüncü bağ açıldı: bedeli canlı bir düşmana yıkabilirsin. Lonca'nın yasakladığı şey buydu."),
        text: _t("Deftere kendi bulduğum bir büyüyü yazdığımda sayfada ilk kez benim el yazımla bir satır belirdi; artık ısıyı üç halkalı bir zincirle taşıyabiliyordum.") },
      { id: "e_plan", title: _t("Sungur'un planı"), hint: _t("Dünyadaki izini kapat: uyu ya da baskını temiz savun."), reached: s => has(s, "e_kendi") && (s.borc ?? 0) <= 0.01, scene: "e_plan",
        text: _t("Sungur her şeyi anlattı: Ocak'ı annemle birlikte kurmuşlar. Yangın gecesi annem taşan borcu bana yazmış, yangın benim sayemde sönmüş. Şimdi Sungur bütün borcu bana yazmak istiyordu; annemin eski planı da buymuş.") },
      { id: "e_kanit", title: _t("Aramızda"), hint: _t("Karaçam'da kendi rününü dövme yaptır; kanıtın üçü tamam olsun."), reached: s => has(s, "e_plan") && (s.dovmeler ?? []).some(d => d.kalip === "kendi"), scene: "e_kanit",
        text: _t("Yaren, annemin Zehra'ya yazdığı notu getirdi: \"Çocuğum geliyor. Isıyı çeken o. Ona ateşi öğret ki geri vermeyi de öğrensin.\" Kuzeyde değil, aramızda; bendim.") },
      { id: "e_final", title: _t("Final seçimi"), hint: _t("İzin kapanınca Sungur'un karşısına çık."), reached: s => has(s, "e_kanit") && (s.borc ?? 0) <= 0.01, scene: "e_final", effects: { flag: "final_gun" },
        text: _t("Ocak'ın başında, elimde kanıtlarla Sungur'un karşısına çıktım; bütün borç zaten bendeydi, ve seçim de benimdi.") },
      { id: "e_sonra", title: _t("Sonrası"), hint: _t("Bir gün geçsin."), reached: s => has(s, "e_final") && s.day > (s.story.flags.final_gun ?? 1e9), scene: "e_sonra", notFn: finalOzet,
        text: _t("Ertesi gün ne kar yağdı ne yağmur; defterin yeni sayfaları artık benim elimdeydi.") },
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
