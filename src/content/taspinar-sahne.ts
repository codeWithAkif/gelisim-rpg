// Taşpınar sahneleri (Bölüm 1, G6–G25): köylüler tek bir hikâyede buluşur. Lonca'nın sayımcısı dövmesizleri saymaya gelir;
// köy beni saklar, biri ihbar eder. Kurgu: docs/hikaye-omurgasi.md. Yazım: docs/anlatim-rehberi.md.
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
  fadime: { name: "Fırıncı Fadime", portrait: "portre_selvi" }, omer: { name: "Değirmenci Ömer", portrait: "portre_bora" }, veli: { name: "Dülger Veli", portrait: "portre_dilsiz" },
  nuri: { name: "Ressam Nuri", portrait: "portre_nuri" }, kemal: { name: "Demirci Kemal", portrait: "portre_kemal" }, elif: { name: "Elif" }, bedri: { name: "Sayımcı Bedri" },
};

export const TASPINAR_SCENES: Record<string, Scene> = {
  // Sayımcı yayı (docs/hikaye-omurgasi.md): Lonca'nın sayımcısı pazar günü dövmesiz çocukları saymaya gelir.
  // Köy beni saklar mı, kim ihbar eder? Arada ipuçları: köy, ben geldim geleli soğuyor.
  t_firin: S("t_firin", [
    m("Fırının kapısı açıktı. Fadime hamurun başında, yüzü unlu, kaşları çatık."),
    soz("fadime", "Dal getirdin mi? Islak olmasın."),
    soz("sen", "Kuru. Koruda topladım."),
    m("Dalı kırdı, kokladı, ocağa attı. Alev yükseldi, sonra yarıya indi."),
    soz("fadime", "Kırk yıldır bu fırın böyle soğumadı. Bu hafta oldu. Hamur kabarmıyor."),
    soz("fadime", "Pazar günü Lonca'nın sayımcısı gelecek. Ekmeğin yarısını o yer, yarısını atı."),
    m("İlk ekmeği bana uzattı. Uzatırken gözü kolumda kaldı. Yenim sıyrılmıştı."),
    soz("fadime", "Bedava değil. Emeğinin karşılığı. Yarın da gel."),
  ]),
  t_degirmen: S("t_degirmen", [
    m("Değirmenin sesi kesilmişti. Ömer çarkın başında durmuş, oluğa bakıyordu."),
    soz("omer", "Üç gündür dönmüyor."),
    m("Soğuk suya girdim. Oluğu tıkayan dal değildi. İnce, bulanık bir buzdu."),
    m("Yazın ortasında. Elimle kırdım; parçaları avucumda erimedi."),
    soz("omer", "Yukarıdan donuyor. Yaylanın oradan."),
    soz("sen", "Ağılın orası."),
    m("Ömer cevap vermedi. Çark ağır ağır döndü. Bir dilim peynir uzattı."),
    m("Köyde böyle teşekkür ediyorlar. Bir şeyi de böyle sormuyorlar."),
  ]),
  t_demir: S("t_demir", [
    m("Demirhanenin içi sıcak, duvarlar siyahtı. Örsün üstünde ince, sivri iğneler."),
    soz("kemal", "Körüğü çevir. Soru sorma."),
    m("Bir öğleden sonra körüğü çevirdim. Kollarım yandı."),
    m("Bir kıvılcım örsten sıçrayıp avucuma kondu. Yakmadı. Bir an orada durdu, sonra söndü."),
    m("Kemal görmedi. Ben gördüm. Sonra yine de sordum."),
    soz("sen", "Bu iğneler ne için?"),
    soz("kemal", "Lonca otuz tane istedi. Sayımcıyla gidecek. Dövme iğnesi."),
    m("Kolumu farkında olmadan arkama çektim. Kemal gördü."),
    soz("kemal", "Pazar günü kolunu sar. Biri sorarsa yanık de. Demirhanede yandı de."),
    soz("kemal", "Fena değilsin. Körükte de, yalanda da öğrenirsin."),
  ]),
  t_boya: S("t_boya", [
    m("Nuri'nin duvarları tablolarla dolu. Hepsi aynı vadi. Hiçbirinde insan yok."),
    soz("nuri", "Mor çiçek getirdin mi? Mürekkep yapacağım."),
    m("Çiçekleri ezdi, havanda kaynattı. Sonra bir kâğıda kendiliğinden çizmeye başladı."),
    m("Bir dövme kalıbı. Lonca'nınki. Çizgiler kusursuz, el hiç duraksamadan."),
    soz("sen", "Bunu nereden biliyorsun?"),
    m("Fırçası havada kaldı."),
    soz("nuri", "Ardıç'ta Lonca'nın kalıplarını ben çizerdim. Yangından sonra kaçtım."),
    soz("nuri", "Bir dövmeyi taklit edebilirim. Mürekkep tutarsa üç gün durur. Sorma kimin için."),
  ]),
  t_dulger: S("t_dulger", [
    m("Çeşmenin oluğu çatlamıştı. Veli tahtayı tutarken ellerinin titrediğini gördüm."),
    soz("veli", "Gece sesler geliyor. Kapıma bir kazık daha çaktım."),
    soz("sen", "Kurt mu?"),
    soz("veli", "Sen geldin geleli her gece."),
    m("Söyler söylemez sustu. Oluğu birlikte sabitledik."),
    soz("veli", "Sayımcı yabancıları da soruyormuş. Nereden geldiğini, kimin nesi olduğunu."),
    soz("veli", "Ben bir şey bilmem tabii. Ben dülgerim."),
    m("Kazıkları iki kez saydı. Bana bakmadan."),
  ]),
  t_keci: S("t_keci", [
    m("Hasan'ın yanında küçük bir kız ağlıyordu: Elif. Keçisi akşam dönmemişti."),
    soz("elif", "Adı Benek. Hiç uzaklaşmaz."),
    m("Koruda izlerini buldum. Benek dikenli bir çalıya dolanmış, titriyordu."),
    soz("elif", "Teşekkür ederim! Annem hasta. Benek benimle uyuyor, beni ısıtıyor."),
    soz("elif", "Annem diyor ki sen geldin, ev soğudu. Doğru mu?"),
    soz("hasan", "Elif. Keçini al, eve git."),
    m("Hasan bana bakmadı. Keçinin ipini tutan elim, ipten soğuktu."),
  ]),
  t_otlar: S("t_otlar", [
    m("Zehra'nın evinin her yeri kurumuş otlarla dolu. Kokulardan başım döndü."),
    soz("zehra", "Papatya buraya. Adaçayı şuraya. Karıştırma."),
    m("Masanın ucunda ayrı bir demet. Bağında bir kâğıt: benim adım."),
    soz("zehra", "Ellerin için merhem. Isıyı içeride tutar. Bir süre."),
    m("Merhemi sürerken ellerimi avucuna aldı. Parmaklarımın ucu bir an ısındı, sonra yine buz kesti."),
    soz("zehra", "Demek öyle."),
    soz("sen", "Annemi tanıyor muydun?"),
    m("Elleri bir an durdu."),
    soz("zehra", "Nuri'nin mürekkebine kına karıştır. Terle akmasın. Pazar uzun sürer."),
    m("Sorduğuma cevap vermemişti. Ama köyde benden habersiz bir plan kurulmuştu."),
  ]),
  t_pazar: S("t_pazar", [
    m("Pazar sabahı. Kolumda Nuri'nin mürekkebi, kınası kurumuş. Lonca'nın kalıbı."),
    m("Ayşe herkese yer gösteriyordu: kimin nerede duracağını, kime kimin komşu olacağını."),
    soz("ayse", "Fadime Ömer'in yanına konmaz; kavga ederler. Sen de en uca, Nuri'nin yanına."),
    { t: "sec", prompt: "Fadime ile Ömer'in tezgâhını nereye koyarsın?", secenekler: [
      { ad: "Ayrı uçlara koyarım.", flag: "pz_ayri", sonra: [soz("sen", "Kavga etmesinler diye ayrı uçlara koyuyorum."), soz("ayse", "Akıllıca. Pazar sakin geçer.")] },
      { ad: "Yan yana koyarım, barışsınlar.", flag: "pz_yan", sonra: [soz("sen", "Yan yana duracaklar. Konuşmadan barışılmaz."), soz("fadime", "Yan yana mı? Bana mı sordun?"), soz("omer", "Olur.")] },
    ] },
    m("Öğleye doğru bir atlı geldi. Kalın kürk, deri çanta, kolunda parlak bir dövme."),
    soz("bedri", "Lonca adına sayım. On iki yaşını geçenler kollarını açsın."),
    m("Sıra sıra geçti. Kolları tek tek çevirdi. Sıra bana geldi."),
    m("Kolumu tuttu. Parmağını Nuri'nin çizgisinde gezdirdi. Kına tuttu."),
    soz("bedri", "Yabancısın. Bir yabancı var dediler. Sen misin?"),
    soz("fadime", "Sayımcı efendi! Ekmek soğuyor. Atınızın yemi de hazır."),
    m("Bedri kolumu bıraktı. Fadime'nin tezgâhına yürüdü. Fadime bana dönüp bakmadı bile."),
  ]),
  t_un: S("t_un", [
    m("Sayımcının payı un çuvallarıyla ödeniyordu. Ömer'le dereden meydana taşıdık."),
    m("Son seferde Bedri değirmende uyuyakalmıştı. Defteri açık, masanın üstünde."),
    { t: "incele", prompt: "Defterin açık sayfası.", spots: [
      { x: 0.3, y: 0.5, label: "Satır", text: "\"Taşpınar. Yabancı bir genç. Ağılda kalıyor. Söyleyen: V.\"" },
      { x: 0.62, y: 0.42, label: "Not", text: "\"Ağılın oradan soğuk geliyormuş. Dere yazın donmuş. Kayda geçti.\"" },
      { x: 0.5, y: 0.75, label: "Mühür", text: "Sayfanın altında bir emir ve Vezir Sungur'un mührü: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"" },
    ] },
    m("Defteri kapattım. Ömer kapının eşiğinde durmuş, bakıyordu."),
    soz("omer", "Gördün."),
    soz("omer", "Veli korkudan yaptı. Söyleme. Köy kendi yarasını kendi sarar."),
    m("Sungur neden soğuğun peşindeydi? Bu soru o gece uykumu kaçırdı."),
    m("Gece defterin boş sayfasında soluk bir çizgi belirdi. Alev gibi kıvrık. Sabah yoktu."),
  ]),
  t_barikat: S("t_barikat", [
    m("Veli meydanda kazıkları yere dizmişti. Uçları sivri, kenarları iplerle bağlı."),
    soz("veli", "Barikat üç şeyden olur: kazık, ip, sabır. Kazığı eğik dik, kurt üstüne atlamasın."),
    m("Birlikte bir sıra kurduk. Bir süre ikimiz de konuşmadık."),
    soz("veli", "Sayımcıya ben söyledim. Kurtlar seninle aynı hafta geldi. Korktum."),
    soz("sen", "Biliyorum."),
    soz("veli", "Bu gece kurtlar ağıla iner. Ben de oradayım. Borcumu böyle öderim."),
    m("Defterime yeni bir sayfa ekledim: BARİKAT."),
  ]),
  t_gece: S("t_gece", [
    { t: "gorsel", art: null },
    m("Gece yaylada rüzgâr sertti. Hasan lambayı yüksek tuttu."),
    soz("hasan", "Sayımcı gitti. Defterini de götürdü."),
    m("Uzaktan bir uluma geldi. Sonra bir tane daha. Sürüyü dolaştık, kimse kaybolmamıştı."),
    soz("hasan", "Bu sefer kuzuları almadılar. Ama yaklaşıyorlar."),
    m("Ağılda ateş yaktık. Hasan çorba ısıttı. Ayın altında kurtlar uzaktan bakıyordu."),
    m("Defterimdeki yaprağı ateşe yaklaştırdım. Isındıkça harfler belirdi."),
    { t: "metin", text: "ATEŞ. Isıyı tek yerde topla. Nefesin ona yakıt olur.", voice: "anne", center: true },
    soz("hasan", "O ne?"),
    soz("sen", "Annemin yaprağı. Isı görünce açılıyormuş."),
    soz("hasan", "Köylüler bundan korkar. Sayımcı da korkar. Kimseye gösterme."),
    m("Yaprağı defterime koydum. Ateşi avucumda tutabilene kadar çalışacaktım."),
  ]),
  t_fisilti: S("t_fisilti", [
    m("Meydanda herkes sustu. Ayşe yanıma geldi. Elinde mühürlü bir kâğıt."),
    soz("ayse", "Ellerinde bir alev gördüler. Köy konuşuyor."),
    soz("ayse", "Bu da sabah geldi. Sayımcı geri dönüyor. Bu kez muhafızlarla."),
    m("Biraz uzakta Fadime kolunu bağlamış, bakıyordu. Veli kapısının önündeydi; kapatmadı."),
    { t: "sec", prompt: "Köye ne anlatırsın?", secenekler: [
      { ad: "Her şeyi açıkça anlatırım.", flag: "fi_acik", sonra: [soz("sen", "Defterimi ve alevi anlatacağım. Saklayacak bir şeyim yok."), soz("ayse", "Cesursun. Herkes dinleyecek mi bilmem.")] },
      { ad: "Korkulacak bir şey olmadığını söylerim.", flag: "fi_gizli", sonra: [soz("sen", "Zarar vermem. Kimsenin kapısına gelmem."), soz("veli", "Kapıma gel. Bu sefer açarım.")] },
      { ad: "Yarın meydanda küçük bir alev gösteririm.", flag: "fi_gosteri", sonra: [soz("sen", "Yarın meydanda küçük bir alev yakacağım. Kendi gözünüzle görün."), soz("nuri", "Ben geleceğim. Bu kez bir insan çizeceğim.")] },
    ] },
    soz("ayse", "Sayımcı dönmeden işini bitir. Kurtları dağıt, sonra bu köyden git."),
    soz("ayse", "Seni saklarız. Ama sonsuza kadar saklayamayız."),
  ]),
  t_kurt_izi: S("t_kurt_izi", [
    m("Hasan izleri koruda gösterdi. Hepsi kuzeye gidiyordu, hepsi aynı yönde."),
    soz("hasan", "Bir sürüden fazlası. Bir şey onları çağırıyor."),
    m("İzlerin sonunda kar vardı. Yazın ortasında kar."),
  ]),
  t_donmus_av: S("t_donmus_av", [
    m("Zehra donmuş karacayı inceledi. Eli bir an titredi."),
    soz("zehra", "Soğuk dışarıdan gelmemiş. İçeriden gelmiş."),
    soz("sen", "Ne demek bu?"),
    soz("zehra", "Birisi ısıyı çekmiş. Yavaş yavaş, canlıdan."),
    m("Merhemin kokusu hâlâ ellerimdeydi. Zehra ellerime bakmamaya çalışıyordu."),
  ]),
  t_kopek: S("t_kopek", [
    m("Hasan yavruyu bana uzattı. Kulakları kara, gözleri hâlâ yarı kapalı."),
    soz("hasan", "Adı Karabaş. Sana güvenecek."),
    m("Yavru kolumda uyudu. Kıvrıldı, sokuldu. Hiç titremedi."),
    m("İlk kez bu köyde biri benden hiçbir şey istemeden yanımda durdu."),
  ]),
  t_hazirlik: S("t_hazirlik", [
    m("Kemal kazıkları bir demete bağlamıştı. Ucunu elimle yontmamı istedi."),
    soz("kemal", "Akyele'nin inine mi gidiyorsun?"),
    soz("sen", "Evet. Sonra da köyden."),
    soz("kemal", "Akyele zeki. Kazığı sağa değil, ayak izine koy."),
    m("Sonra örsün altından bir deri kolluk çıkardı. Kalın, işlenmiş."),
    soz("kemal", "Kolunu bununla sar. Mürekkep üç gün durur. Deri ömür boyu."),
    soz("kemal", "Çırak olabilirsin. Önce dön."),
  ]),
};
