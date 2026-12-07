// Taşpınar sahneleri (Bölüm 1, G6–G25): köylüler tek bir hikâyede buluşur. Lonca'nın sayımcısı dövmesizleri saymaya gelir;
// köy beni saklar, biri ihbar eder. Kurgu: docs/hikaye-omurgasi.md. Yazım: docs/anlatim-rehberi.md.
import { _t } from "../i18n";
import type { Scene, Beat } from "./scenes";

const m = (text: string): Beat => ({ t: "metin", text, center: false });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });
const ART: Record<string, string> = {
  t_firin: "yer_koy_meydani", t_degirmen: "yer_dere", t_demir: "yer_demirhane", t_boya: "yer_nuri_evi", t_dulger: "yer_koy_meydani", t_keci: "yer_koru",
  t_otlar: "yer_zehra_evi", t_pazar: "yer_koy_meydani", t_un: "yer_dere", t_barikat: "yer_koy_meydani", t_gece: "yer_yayla", t_fisilti: "yer_koy_meydani",
  t_kurt_izi: "hikaye_kar", t_donmus_av: "yer_zehra_evi", t_kopek: "yer_yayla", t_hazirlik: "yer_demirhane",
};
/** Her sahne yerin resmiyle açılır (karartma yok). */
const S = (id: string, beats: Beat[]): Scene => ({ id, beats: [{ t: "gorsel", art: ART[id] ?? null, gece: id === "t_gece" }, ...beats.filter((b, i) => !(i === 0 && b.t === "gorsel"))] });

export const TASPINAR_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  fadime: { name: _t("Fırıncı Fadime"), portrait: "portre_selvi" }, omer: { name: _t("Değirmenci Ömer"), portrait: "portre_bora" }, veli: { name: _t("Dülger Veli"), portrait: "portre_dilsiz" },
  nuri: { name: _t("Ressam Nuri"), portrait: "portre_nuri" }, kemal: { name: _t("Demirci Kemal"), portrait: "portre_kemal" }, elif: { name: _t("Elif") }, bedri: { name: _t("Sayımcı Bedri") },
};

export const TASPINAR_SCENES: Record<string, Scene> = {
  // Sayımcı yayı (docs/hikaye-omurgasi.md): Lonca'nın sayımcısı pazar günü dövmesiz çocukları saymaya gelir.
  // Köy beni saklar mı, kim ihbar eder? Arada ipuçları: köy, ben geldim geleli soğuyor.
  t_firin: S("t_firin", [
    m(_t("Fırının kapısı açıktı. Fadime hamurun başında, yüzü unlu, kaşları çatık.")),
    soz("fadime", _t("Dal getirdin mi? Islak olmasın.")),
    soz("sen", _t("Kuru. Koruda topladım.")),
    m(_t("Dalı kırdı, kokladı, ocağa attı. Alev yükseldi, sonra yarıya indi.")),
    soz("fadime", _t("Kırk yıldır bu fırın böyle soğumadı. Bu hafta oldu. Hamur kabarmıyor.")),
    soz("fadime", _t("Pazar günü Lonca'nın sayımcısı gelecek. Ekmeğin yarısını o yer, yarısını atı.")),
    m(_t("İlk ekmeği bana uzattı. Uzatırken gözü kolumda kaldı. Yenim sıyrılmıştı.")),
    soz("fadime", _t("Bedava değil. Emeğinin karşılığı. Yarın da gel.")),
  ]),
  t_degirmen: S("t_degirmen", [
    m(_t("Değirmenin sesi kesilmişti. Ömer çarkın başında durmuş, oluğa bakıyordu.")),
    soz("omer", _t("Üç gündür dönmüyor.")),
    m(_t("Soğuk suya girdim. Oluğu tıkayan dal değildi. İnce, bulanık bir buzdu.")),
    m(_t("Yazın ortasında. Elimle kırdım; parçaları avucumda erimedi.")),
    soz("omer", _t("Yukarıdan donuyor. Yaylanın oradan.")),
    soz("sen", _t("Ağılın orası.")),
    m(_t("Ömer cevap vermedi. Çark ağır ağır döndü. Bir dilim peynir uzattı.")),
    m(_t("Köyde böyle teşekkür ediyorlar. Bir şeyi de böyle sormuyorlar.")),
  ]),
  t_demir: S("t_demir", [
    m(_t("Demirhanenin içi sıcak, duvarlar siyahtı. Örsün üstünde ince, sivri iğneler.")),
    soz("kemal", _t("Körüğü çevir. Soru sorma.")),
    m(_t("Bir öğleden sonra körüğü çevirdim. Kollarım yandı.")),
    m(_t("Bir kıvılcım örsten sıçrayıp avucuma kondu. Yakmadı. Bir an orada durdu, sonra söndü.")),
    m(_t("Kemal görmedi. Ben gördüm. Sonra yine de sordum.")),
    soz("sen", _t("Bu iğneler ne için?")),
    soz("kemal", _t("Lonca otuz tane istedi. Sayımcıyla gidecek. Dövme iğnesi.")),
    m(_t("Kolumu farkında olmadan arkama çektim. Kemal gördü.")),
    soz("kemal", _t("Pazar günü kolunu sar. Biri sorarsa yanık de. Demirhanede yandı de.")),
    soz("kemal", _t("Fena değilsin. Körükte de, yalanda da öğrenirsin.")),
  ]),
  t_boya: S("t_boya", [
    m(_t("Nuri'nin duvarları tablolarla dolu. Hepsi aynı vadi. Hiçbirinde insan yok.")),
    soz("nuri", _t("Mor çiçek getirdin mi? Mürekkep yapacağım.")),
    m(_t("Çiçekleri ezdi, havanda kaynattı. Sonra bir kâğıda kendiliğinden çizmeye başladı.")),
    m(_t("Bir dövme kalıbı. Lonca'nınki. Çizgiler kusursuz, el hiç duraksamadan.")),
    soz("sen", _t("Bunu nereden biliyorsun?")),
    m(_t("Fırçası havada kaldı.")),
    soz("nuri", _t("Ardıç'ta Lonca'nın kalıplarını ben çizerdim. Yangından sonra kaçtım.")),
    soz("nuri", _t("Bir dövmeyi taklit edebilirim. Mürekkep tutarsa üç gün durur. Sorma kimin için.")),
  ]),
  t_dulger: S("t_dulger", [
    m(_t("Çeşmenin oluğu çatlamıştı. Veli tahtayı tutarken ellerinin titrediğini gördüm.")),
    soz("veli", _t("Gece sesler geliyor. Kapıma bir kazık daha çaktım.")),
    soz("sen", _t("Kurt mu?")),
    soz("veli", _t("Sen geldin geleli her gece.")),
    m(_t("Söyler söylemez sustu. Oluğu birlikte sabitledik.")),
    soz("veli", _t("Sayımcı yabancıları da soruyormuş. Nereden geldiğini, kimin nesi olduğunu.")),
    soz("veli", _t("Ben bir şey bilmem tabii. Ben dülgerim.")),
    m(_t("Kazıkları iki kez saydı. Bana bakmadan.")),
  ]),
  t_keci: S("t_keci", [
    m(_t("Hasan'ın yanında küçük bir kız ağlıyordu: Elif. Keçisi akşam dönmemişti.")),
    soz("elif", _t("Adı Benek. Hiç uzaklaşmaz.")),
    m(_t("Koruda izlerini buldum. Benek dikenli bir çalıya dolanmış, titriyordu.")),
    soz("elif", _t("Teşekkür ederim! Annem hasta. Benek benimle uyuyor, beni ısıtıyor.")),
    soz("elif", _t("Annem diyor ki sen geldin, ev soğudu. Doğru mu?")),
    soz("hasan", _t("Elif. Keçini al, eve git.")),
    m(_t("Hasan bana bakmadı. Keçinin ipini tutan elim, ipten soğuktu.")),
  ]),
  t_otlar: S("t_otlar", [
    m(_t("Zehra'nın evinin her yeri kurumuş otlarla dolu. Kokulardan başım döndü.")),
    soz("zehra", _t("Papatya buraya. Adaçayı şuraya. Karıştırma.")),
    m(_t("Masanın ucunda ayrı bir demet. Bağında bir kâğıt: benim adım.")),
    soz("zehra", _t("Ellerin için merhem. Isıyı içeride tutar. Bir süre.")),
    m(_t("Merhemi sürerken ellerimi avucuna aldı. Parmaklarımın ucu bir an ısındı, sonra yine buz kesti.")),
    soz("zehra", _t("Demek öyle.")),
    soz("sen", _t("Annemi tanıyor muydun?")),
    m(_t("Elleri bir an durdu.")),
    soz("zehra", _t("Nuri'nin mürekkebine kına karıştır. Terle akmasın. Pazar uzun sürer.")),
    m(_t("Sorduğuma cevap vermemişti. Ama köyde benden habersiz bir plan kurulmuştu.")),
  ]),
  t_pazar: S("t_pazar", [
    m(_t("Pazar sabahı. Kolumda Nuri'nin mürekkebi, kınası kurumuş. Lonca'nın kalıbı.")),
    m(_t("Ayşe herkese yer gösteriyordu: kimin nerede duracağını, kime kimin komşu olacağını.")),
    soz("ayse", _t("Fadime Ömer'in yanına konmaz; kavga ederler. Sen de en uca, Nuri'nin yanına.")),
    { t: "sec", prompt: _t("Fadime ile Ömer'in tezgâhını nereye koyarsın?"), secenekler: [
      { ad: _t("Ayrı uçlara koyarım."), flag: "pz_ayri", sonra: [soz("sen", _t("Kavga etmesinler diye ayrı uçlara koyuyorum.")), soz("ayse", _t("Akıllıca. Pazar sakin geçer."))] },
      { ad: _t("Yan yana koyarım, barışsınlar."), flag: "pz_yan", sonra: [soz("sen", _t("Yan yana duracaklar. Konuşmadan barışılmaz.")), soz("fadime", _t("Yan yana mı? Bana mı sordun?")), soz("omer", _t("Olur."))] },
    ] },
    m(_t("Öğleye doğru bir atlı geldi. Kalın kürk, deri çanta, kolunda parlak bir dövme.")),
    soz("bedri", _t("Lonca adına sayım. On iki yaşını geçenler kollarını açsın.")),
    m(_t("Sıra sıra geçti. Kolları tek tek çevirdi. Sıra bana geldi.")),
    m(_t("Kolumu tuttu. Parmağını Nuri'nin çizgisinde gezdirdi. Kına tuttu.")),
    soz("bedri", _t("Yabancısın. Bir yabancı var dediler. Sen misin?")),
    soz("fadime", _t("Sayımcı efendi! Ekmek soğuyor. Atınızın yemi de hazır.")),
    m(_t("Bedri kolumu bıraktı. Fadime'nin tezgâhına yürüdü. Fadime bana dönüp bakmadı bile.")),
  ]),
  t_un: S("t_un", [
    m(_t("Sayımcının payı un çuvallarıyla ödeniyordu. Ömer'le dereden meydana taşıdık.")),
    m(_t("Son seferde Bedri değirmende uyuyakalmıştı. Defteri açık, masanın üstünde.")),
    { t: "incele", prompt: _t("Defterin açık sayfası."), spots: [
      { x: 0.3, y: 0.5, label: _t("Satır"), text: _t("\"Taşpınar. Yabancı bir genç. Ağılda kalıyor. Söyleyen: V.\"") },
      { x: 0.62, y: 0.42, label: _t("Not"), text: _t("\"Ağılın oradan soğuk geliyormuş. Dere yazın donmuş. Kayda geçti.\"") },
      { x: 0.5, y: 0.75, label: _t("Mühür"), text: _t("Sayfanın altında bir emir ve Vezir Sungur'un mührü: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"") },
    ] },
    m(_t("Defteri kapattım. Ömer kapının eşiğinde durmuş, bakıyordu.")),
    soz("omer", _t("Gördün.")),
    soz("omer", _t("Veli korkudan yaptı. Söyleme. Köy kendi yarasını kendi sarar.")),
    m(_t("Sungur neden soğuğun peşindeydi? Bu soru o gece uykumu kaçırdı.")),
    m(_t("Gece defterin boş sayfasında soluk bir çizgi belirdi. Alev gibi kıvrık. Sabah yoktu.")),
  ]),
  t_barikat: S("t_barikat", [
    m(_t("Veli meydanda kazıkları yere dizmişti. Uçları sivri, kenarları iplerle bağlı.")),
    soz("veli", _t("Barikat üç şeyden olur: kazık, ip, sabır. Kazığı eğik dik, kurt üstüne atlamasın.")),
    m(_t("Birlikte bir sıra kurduk. Bir süre ikimiz de konuşmadık.")),
    soz("veli", _t("Sayımcıya ben söyledim. Kurtlar seninle aynı hafta geldi. Korktum.")),
    soz("sen", _t("Biliyorum.")),
    soz("veli", _t("Bu gece kurtlar ağıla iner. Ben de oradayım. Borcumu böyle öderim.")),
    m(_t("Defterime yeni bir sayfa ekledim: BARİKAT.")),
  ]),
  t_gece: S("t_gece", [
    { t: "gorsel", art: null },
    m(_t("Gece yaylada rüzgâr sertti. Hasan lambayı yüksek tuttu.")),
    soz("hasan", _t("Sayımcı gitti. Defterini de götürdü.")),
    m(_t("Uzaktan bir uluma geldi. Sonra bir tane daha. Sürüyü dolaştık, kimse kaybolmamıştı.")),
    soz("hasan", _t("Bu sefer kuzuları almadılar. Ama yaklaşıyorlar.")),
    m(_t("Ağılda ateş yaktık. Hasan çorba ısıttı. Ayın altında kurtlar uzaktan bakıyordu.")),
    m(_t("Defterimdeki yaprağı ateşe yaklaştırdım. Isındıkça harfler belirdi.")),
    { t: "metin", text: _t("ATEŞ. Isıyı tek yerde topla. Nefesin ona yakıt olur."), voice: "anne", center: true },
    soz("hasan", _t("O ne?")),
    soz("sen", _t("Annemin yaprağı. Isı görünce açılıyormuş.")),
    soz("hasan", _t("Köylüler bundan korkar. Sayımcı da korkar. Kimseye gösterme.")),
    m(_t("Yaprağı defterime koydum. Ateşi avucumda tutabilene kadar çalışacaktım.")),
  ]),
  t_fisilti: S("t_fisilti", [
    m(_t("Meydanda herkes sustu. Ayşe yanıma geldi. Elinde mühürlü bir kâğıt.")),
    soz("ayse", _t("Ellerinde bir alev gördüler. Köy konuşuyor.")),
    soz("ayse", _t("Bu da sabah geldi. Sayımcı geri dönüyor. Bu kez muhafızlarla.")),
    m(_t("Biraz uzakta Fadime kolunu bağlamış, bakıyordu. Veli kapısının önündeydi; kapatmadı.")),
    { t: "sec", prompt: _t("Köye ne anlatırsın?"), secenekler: [
      { ad: _t("Her şeyi açıkça anlatırım."), flag: "fi_acik", sonra: [soz("sen", _t("Defterimi ve alevi anlatacağım. Saklayacak bir şeyim yok.")), soz("ayse", _t("Cesursun. Herkes dinleyecek mi bilmem."))] },
      { ad: _t("Korkulacak bir şey olmadığını söylerim."), flag: "fi_gizli", sonra: [soz("sen", _t("Zarar vermem. Kimsenin kapısına gelmem.")), soz("veli", _t("Kapıma gel. Bu sefer açarım."))] },
      { ad: _t("Yarın meydanda küçük bir alev gösteririm."), flag: "fi_gosteri", sonra: [soz("sen", _t("Yarın meydanda küçük bir alev yakacağım. Kendi gözünüzle görün.")), soz("nuri", _t("Ben geleceğim. Bu kez bir insan çizeceğim."))] },
    ] },
    soz("ayse", _t("Sayımcı dönmeden işini bitir. Kurtları dağıt, sonra bu köyden git.")),
    soz("ayse", _t("Seni saklarız. Ama sonsuza kadar saklayamayız.")),
  ]),
  t_kurt_izi: S("t_kurt_izi", [
    m(_t("Hasan izleri koruda gösterdi. Hepsi kuzeye gidiyordu, hepsi aynı yönde.")),
    soz("hasan", _t("Bir sürüden fazlası. Bir şey onları çağırıyor.")),
    m(_t("İzlerin sonunda kar vardı. Yazın ortasında kar.")),
  ]),
  t_donmus_av: S("t_donmus_av", [
    m(_t("Zehra donmuş karacayı inceledi. Eli bir an titredi.")),
    soz("zehra", _t("Soğuk dışarıdan gelmemiş. İçeriden gelmiş.")),
    soz("sen", _t("Ne demek bu?")),
    soz("zehra", _t("Birisi ısıyı çekmiş. Yavaş yavaş, canlıdan.")),
    m(_t("Merhemin kokusu hâlâ ellerimdeydi. Zehra ellerime bakmamaya çalışıyordu.")),
  ]),
  t_kopek: S("t_kopek", [
    m(_t("Hasan yavruyu bana uzattı. Kulakları kara, gözleri hâlâ yarı kapalı.")),
    soz("hasan", _t("Adı Karabaş. Sana güvenecek.")),
    m(_t("Yavru kolumda uyudu. Kıvrıldı, sokuldu. Hiç titremedi.")),
    m(_t("İlk kez bu köyde biri benden hiçbir şey istemeden yanımda durdu.")),
  ]),
  t_hazirlik: S("t_hazirlik", [
    m(_t("Kemal kazıkları bir demete bağlamıştı. Ucunu elimle yontmamı istedi.")),
    soz("kemal", _t("Akyele'nin inine mi gidiyorsun?")),
    soz("sen", _t("Evet. Sonra da köyden.")),
    soz("kemal", _t("Akyele zeki. Kazığı sağa değil, ayak izine koy.")),
    m(_t("Sonra örsün altından bir deri kolluk çıkardı. Kalın, işlenmiş.")),
    soz("kemal", _t("Kolunu bununla sar. Mürekkep üç gün durur. Deri ömür boyu.")),
    soz("kemal", _t("Çırak olabilirsin. Önce dön.")),
  ]),
};
