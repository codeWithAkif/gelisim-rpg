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
  fadime: { name: _t("Fırıncı Fadime"), portrait: "portre_fadime" }, omer: { name: _t("Değirmenci Ömer"), portrait: "portre_omer" }, veli: { name: _t("Dülger Veli"), portrait: "portre_veli" },
  nuri: { name: _t("Ressam Nuri"), portrait: "portre_nuri" }, kemal: { name: _t("Demirci Kemal"), portrait: "portre_kemal" }, elif: { name: _t("Elif") }, bedri: { name: _t("Sayımcı Bedri") },
};

export const TASPINAR_SCENES: Record<string, Scene> = {
  // Sayımcı yayı (docs/hikaye-omurgasi.md): Lonca'nın sayımcısı pazar günü dövmesiz çocukları saymaya gelir.
  // Köy beni saklar mı, kim ihbar eder? Arada ipuçları: köy, ben geldim geleli soğuyor.
  t_firin: S("t_firin", [
    m(_t("Fırının kapısı ardına kadar açıktı; Fadime tezgâhın başında, kollarını dirseğine kadar hamura gömmüş, yüzü unlu, kaşları çatık, beni görmezden geliyordu.")),
    soz("fadime", _t("Dal getirdin mi? Islak olmasın.")),
    soz("sen", _t("Kuru. Koruda topladım.")),
    { t: "tek", id: "olay_harlama", vol: 0.8 },
    m(_t("Getirdiğim dallardan birini dizinde kırıp kokladı, sonra ocağa attı; alev bir an harlanıp yükseldi, ardından nedense yarısına kadar sindi.")),
    soz("fadime", _t("Kırk yıldır bu fırın böyle soğumadı. Bu hafta oldu. Hamur kabarmıyor.")),
    soz("fadime", _t("Pazar günü Lonca'nın sayımcısı gelecek. Ekmeğin yarısını o yer, yarısını atı.")),
    m(_t("Fırından çıkan ilk ekmeği bana uzattı; uzatırken gözü, sıyrılmış yenimin altında kalan çıplak kolumda takılıp kaldı.")),
    soz("fadime", _t("Bedava değil. Emeğinin karşılığı. Yarın da gel.")),
  ]),
  t_degirmen: S("t_degirmen", [
    m(_t("Değirmenin her zamanki gıcırtısı kesilmişti; Ömer çarkın başında, ellerini beline koymuş, suyu getirmeyen oluğa bakıyordu.")),
    soz("omer", _t("Üç gündür dönmüyor.")),
    m(_t("Dizlerime kadar soğuk suya girip oluğun ağzına uzandım; tıkayan şey bir dal değildi, ince ve bulanık bir buz tabakasıydı.")),
    m(_t("Yazın ortasında buz; yumruğumla kırdım, ama avucumda tuttuğum parçalar, güneşe rağmen, erimedi.")),
    soz("omer", _t("Yukarıdan donuyor. Yaylanın oradan.")),
    soz("sen", _t("Ağılın orası.")),
    m(_t("Ömer cevap vermedi; çark ağır ağır dönmeye başlarken heybesinden bir dilim peynir çıkarıp bana uzattı.")),
    m(_t("Bu köyde teşekkürü böyle ediyorlar, bir dilim peynirle; sormak istemedikleri şeyi de aynı peynirle sormadan geçiyorlar.")),
  ]),
  t_demir: S("t_demir", [
    { t: "tek", id: "olay_ors", vol: 0.6 },
    m(_t("Demirhanenin içi bunaltıcı derecede sıcaktı, duvarları yılların isiyle kapkara; örsün üstünde ince, sivri iğneler sıra sıra dizilmişti.")),
    soz("kemal", _t("Körüğü çevir. Soru sorma.")),
    m(_t("Bütün bir öğleden sonra körüğü çevirdim, ta ki kollarım omuzlarıma kadar yanıp sızlayana dek.")),
    m(_t("Bir ara örsten sıçrayan bir kıvılcım avucuma kondu; yakmadı, bir an orada, küçük bir yıldız gibi durdu, sonra söndü.")),
    m(_t("Kemal görmedi, ama ben gördüm; yine de sonra, kendimi tutamayıp sordum.")),
    soz("sen", _t("Bu iğneler ne için?")),
    soz("kemal", _t("Lonca otuz tane istedi. Sayımcıyla gidecek. Dövme iğnesi.")),
    m(_t("Kolumu farkında olmadan arkama çektim; bu kez Kemal gördü.")),
    soz("kemal", _t("Pazar günü kolunu sar. Biri sorarsa yanık de. Demirhanede yandı de.")),
    soz("kemal", _t("Fena değilsin. Körükte de, yalanda da öğrenirsin.")),
  ]),
  t_boya: S("t_boya", [
    m(_t("Nuri'nin duvarları tavana kadar tablolarla dolu; hepsinde aynı vadi, farklı mevsimlerde, farklı ışıklarda, ama hiçbirinde tek bir insan yok.")),
    soz("nuri", _t("Mor çiçek getirdin mi? Mürekkep yapacağım.")),
    m(_t("Getirdiğim mor çiçekleri havanda ezip kaynattı, sonra fırçasını mürekkebe batırıp bir kâğıda, kendiliğinden, düşünmeden çizmeye başladı.")),
    m(_t("Kâğıtta beliren bir dövme kalıbıydı, Lonca'nın kalıbı; çizgiler kusursuzdu, eli bir kez bile duraksamamıştı.")),
    soz("sen", _t("Bunu nereden biliyorsun?")),
    m(_t("Fırçası havada kaldı.")),
    soz("nuri", _t("Ardıç'ta Lonca'nın kalıplarını ben çizerdim. Yangından sonra kaçtım.")),
    soz("nuri", _t("Bir dövmeyi taklit edebilirim. Mürekkep tutarsa üç gün durur. Sorma kimin için.")),
  ]),
  t_dulger: S("t_dulger", [
    m(_t("Çeşmenin tahta oluğu boydan boya çatlamıştı; Veli yeni tahtayı yerine tutarken, ellerinin hafifçe titrediğini gördüm.")),
    soz("veli", _t("Gece sesler geliyor. Kapıma bir kazık daha çaktım.")),
    soz("sen", _t("Kurt mu?")),
    soz("veli", _t("Sen geldin geleli her gece.")),
    m(_t("Söyler söylemez dudaklarını ısırıp sustu; oluğu birlikte, tek kelime etmeden sabitledik.")),
    soz("veli", _t("Sayımcı yabancıları da soruyormuş. Nereden geldiğini, kimin nesi olduğunu.")),
    soz("veli", _t("Ben bir şey bilmem tabii. Ben dülgerim.")),
    m(_t("Sonra kazıkları iki kez, yüksek sesle saydı, bir kez bile bana bakmadan.")),
  ]),
  t_keci: S("t_keci", [
    m(_t("Hasan'ın yanında, eteğine yapışmış küçük bir kız ağlıyordu, torunu Elif; keçisi akşam sürüyle birlikte dönmemişti.")),
    soz("elif", _t("Adı Benek. Hiç uzaklaşmaz.")),
    m(_t("İzlerini koruda, ıslak toprağın üstünde buldum; Benek dikenli bir çalıya dolanmış, ipi boynuna sarılmış, titreyip duruyordu.")),
    soz("elif", _t("Teşekkür ederim! Annem hasta. Benek benimle uyuyor, beni ısıtıyor.")),
    soz("elif", _t("Annem diyor ki sen geldin, ev soğudu. Doğru mu?")),
    soz("hasan", _t("Elif. Keçini al, eve git.")),
    m(_t("Keçiyi getirdiğimde Hasan bana bakmadı; ipini ona uzatırken elimin, tuttuğum ıslak ipten bile soğuk olduğunu fark ettim.")),
  ]),
  t_otlar: S("t_otlar", [
    m(_t("Zehra'nın evinin her köşesi, tavandan sarkan demetlerden raflardaki kavanozlara kadar kurumuş otlarla doluydu; kokulardan başım dönüyordu.")),
    soz("zehra", _t("Papatya buraya. Adaçayı şuraya. Karıştırma.")),
    m(_t("Masanın ucunda, ötekilerden ayrı duran bir demet vardı; bağına iliştirilmiş küçük kâğıtta benim adım yazıyordu.")),
    soz("zehra", _t("Ellerin için merhem. Isıyı içeride tutar. Bir süre.")),
    m(_t("Merhemi sürerken ellerimi avuçlarının arasına aldı; parmaklarımın ucu bir an ısındı, sonra, o bırakır bırakmaz, yine buz kesti.")),
    soz("zehra", _t("Demek öyle.")),
    soz("sen", _t("Annemi tanıyor muydun?")),
    m(_t("Elleri bir an durdu.")),
    soz("zehra", _t("Nuri'nin mürekkebine kına karıştır. Terle akmasın. Pazar uzun sürer.")),
    m(_t("Sorduğuma cevap vermemişti; ama adımın yazılı olduğu o demet, ben bu kapıyı çalmadan çok önce bağlanmıştı.")),
  ]),
  t_pazar: S("t_pazar", [
    m(_t("Pazar sabahı uyandığımda kolumdaki Nuri'nin mürekkebi, kınası tutmuş, kurumuştu; yenimi sıyırınca Lonca'nın kalıbı bana bakıyordu.")),
    m(_t("Meydanın ortasında Esme, elindeki değnekle herkese yer gösteriyordu; kimin nerede duracağını, kimin kime komşu olacağını sanki önceden ezberlemişti.")),
    soz("ayse", _t("Fadime Ömer'in yanına konmaz; kavga ederler. Sen de en uca, Nuri'nin yanına.")),
    { t: "sec", prompt: _t("Fadime ile Ömer'in tezgâhını nereye koyarsın?"), secenekler: [
      { ad: _t("Ayrı uçlara koyarım."), flag: "pz_ayri", sonra: [soz("sen", _t("Kavga etmesinler diye ayrı uçlara koyuyorum.")), soz("ayse", _t("Akıllıca. Pazar sakin geçer."))] },
      { ad: _t("Yan yana koyarım, barışsınlar."), flag: "pz_yan", sonra: [soz("sen", _t("Yan yana duracaklar. Konuşmadan barışılmaz.")), soz("fadime", _t("Yan yana mı? Bana mı sordun?")), soz("omer", _t("Olur."))] },
    ] },
    m(_t("Öğleye doğru yokuştan bir atlı indi; kalın bir kürke sarınmıştı, belinde deri bir çanta vardı, sıvadığı kolunda da parlak bir dövme.")),
    soz("bedri", _t("Lonca adına sayım. On iki yaşını geçenler kollarını açsın.")),
    m(_t("Sıraların arasından ağır ağır geçti, herkesin kolunu tek tek tutup çevirdi; sonunda sıra bana geldi.")),
    m(_t("Kolumu tutup parmağını Nuri'nin çizgileri boyunca yavaşça gezdirdi; nefesimi tuttum, kına tuttu.")),
    soz("bedri", _t("Yabancısın. Bir yabancı var dediler. Sen misin?")),
    soz("fadime", _t("Sayımcı efendi! Ekmek soğuyor. Atınızın yemi de hazır.")),
    m(_t("Bedri kolumu bırakıp Fadime'nin tezgâhına yürüdü; Fadime ekmeklerini tartarken bir kez bile bana dönüp bakmadı.")),
  ]),
  t_un: S("t_un", [
    m(_t("Sayımcının payı un çuvallarıyla ödeniyordu; Ömer'le bütün gün o çuvalları sırtımızda dereden meydana taşıdık.")),
    m(_t("Son seferde Bedri'yi değirmende, başı masaya düşmüş uyurken bulduk; defteri yanında, açık duruyordu.")),
    { t: "incele", prompt: _t("Defterin açık sayfasına eğiliyorum."), spots: [
      { x: 0.3, y: 0.5, label: _t("Satır"), text: _t("\"Taşpınar. Yabancı bir genç. Ağılda kalıyor. Söyleyen: V.\"") },
      { x: 0.62, y: 0.42, label: _t("Not"), text: _t("\"Ağılın oradan soğuk geliyormuş. Dere yazın donmuş. Kayda geçti.\"") },
      { x: 0.5, y: 0.75, label: _t("Mühür"), text: _t("Sayfanın altında bir emir ve Vezir Sungur'un mührü: \"Soğuk nerede başlarsa dövmesiz orada aranacak.\"") },
    ] },
    m(_t("Defteri usulca kapattım; başımı kaldırınca Ömer'in kapının eşiğinde durmuş bana baktığını gördüm.")),
    soz("omer", _t("Gördün.")),
    soz("omer", _t("Veli korkudan yaptı. Söyleme. Köy kendi yarasını kendi sarar.")),
    m(_t("Sungur neden soğuğun peşindeydi? O gece bu soru, ben gözlerimi her kapadığımda yeniden aklıma düşüp uykumu kaçırdı.")),
    m(_t("Gece, mum ışığında, defterimin boş sayfasında alev gibi kıvrılan soluk bir çizgi belirdi; sabah baktığımda yoktu.")),
  ]),
  t_barikat: S("t_barikat", [
    m(_t("Veli meydanda kazıkları yan yana yere dizmişti; uçlarını sivriltmiş, kenarlarını kalın iplerle birbirine bağlamıştı.")),
    soz("veli", _t("Barikat üç şeyden olur: kazık, ip, sabır. Kazığı eğik dik, kurt üstüne atlamasın.")),
    { t: "tek", id: "olay_cekic", vol: 0.75 },
    m(_t("Birlikte bir sıra kurduk; çekiçlerin sesinden başka ses yoktu, bir süre ikimiz de konuşmadık.")),
    soz("veli", _t("Sayımcıya ben söyledim. Kurtlar seninle aynı hafta geldi. Korktum.")),
    soz("sen", _t("Biliyorum.")),
    soz("veli", _t("Bu gece kurtlar ağıla iner. Ben de oradayım. Borcumu böyle öderim.")),
    m(_t("O akşam defterime yeni bir sayfa açıp başına büyük harflerle yazdım: BARİKAT.")),
  ]),
  t_gece: S("t_gece", [
    { t: "gorsel", art: null },
    m(_t("Gece yaylada rüzgâr öyle sert esiyordu ki otlar yere yatıyordu; Hasan lambayı başının üstünde, yüksekte tuttu.")),
    soz("hasan", _t("Sayımcı gitti. Defterini de götürdü.")),
    m(_t("Uzaktan bir uluma geldi, sonra bir tane daha; sürünün çevresini baştan sona dolaştık, ama hiçbir hayvan eksik değildi.")),
    soz("hasan", _t("Bu sefer kuzuları almadılar. Ama yaklaşıyorlar.")),
    m(_t("Ağılın önünde ateş yaktık, Hasan kara tencerede çorba ısıttı; ayın altında, tepenin sırtında, kurtlar uzaktan bize bakıyordu.")),
    m(_t("Defterimin arasındaki yaprağı ateşe yaklaştırdım; kâğıt ısındıkça, solmuş mürekkebin altından harfler birer birer belirmeye başladı.")),
    { t: "metin", text: _t("ATEŞ. Isıyı tek yerde topla. Nefesin ona yakıt olur."), voice: "anne", center: true },
    soz("hasan", _t("O ne?")),
    soz("sen", _t("Annemin yaprağı. Isı görünce açılıyormuş.")),
    soz("hasan", _t("Köylüler bundan korkar. Sayımcı da korkar. Kimseye gösterme.")),
    m(_t("Yaprağı özenle defterime geri koydum; ateşi avucumda tutabileceğim güne kadar her gece çalışacaktım.")),
  ]),
  t_fisilti: S("t_fisilti", [
    m(_t("Meydana girdiğimde herkes sustu; kalabalığı yararak Esme yanıma geldi, elinde mühürlü bir kâğıt vardı.")),
    soz("ayse", _t("Ellerinde bir alev gördüler. Köy konuşuyor.")),
    soz("ayse", _t("Bu da sabah geldi. Sayımcı geri dönüyor. Bu kez muhafızlarla.")),
    m(_t("Biraz ötede Fadime kollarını kavuşturmuş bize bakıyordu; Veli de kapısının önündeydi, kapıyı kapatmadı.")),
    { t: "sec", prompt: _t("Köye ne anlatırsın?"), secenekler: [
      { ad: _t("Her şeyi açıkça anlatırım."), flag: "fi_acik", sonra: [soz("sen", _t("Defterimi ve alevi anlatacağım. Saklayacak bir şeyim yok.")), soz("ayse", _t("Cesursun. Herkes dinleyecek mi bilmem."))] },
      { ad: _t("Korkulacak bir şey olmadığını söylerim."), flag: "fi_gizli", sonra: [soz("sen", _t("Zarar vermem. Kimsenin kapısına gelmem.")), soz("veli", _t("Kapıma gel. Bu sefer açarım."))] },
      { ad: _t("Yarın meydanda küçük bir alev gösteririm."), flag: "fi_gosteri", sonra: [soz("sen", _t("Yarın meydanda küçük bir alev yakacağım. Kendi gözünüzle görün.")), soz("nuri", _t("Ben geleceğim. Bu kez bir insan çizeceğim."))] },
    ] },
    soz("ayse", _t("Sayımcı dönmeden işini bitir. Kurtları dağıt, sonra bu köyden git.")),
    soz("ayse", _t("Seni saklarız. Ama sonsuza kadar saklayamayız.")),
  ]),
  t_kurt_izi: S("t_kurt_izi", [
    m(_t("Hasan izleri bana koruda, eğilip tek tek parmağıyla göstererek anlattı; hepsi kuzeye gidiyordu, hepsi aynı yöne.")),
    soz("hasan", _t("Bir sürüden fazlası. Bir şey onları çağırıyor.")),
    m(_t("İzlerin bittiği yerde, ağaçların gölgesinde, kar vardı. Yazın ortasında, kar.")),
  ]),
  t_donmus_av: S("t_donmus_av", [
    m(_t("Zehra donmuş karacanın başına çöküp onu uzun uzun inceledi; tüylerine dokunurken eli bir an titredi.")),
    soz("zehra", _t("Soğuk dışarıdan gelmemiş. İçeriden gelmiş.")),
    soz("sen", _t("Ne demek bu?")),
    soz("zehra", _t("Birisi ısıyı çekmiş. Yavaş yavaş, canlıdan.")),
    m(_t("Merhemin kokusu hâlâ ellerimdeydi; Zehra konuşurken, ellerime bakmamak için gözünü bir kez bile karacadan ayırmadı.")),
  ]),
  t_kopek: S("t_kopek", [
    m(_t("Hasan kucağındaki yavruyu bana uzattı; kulakları kapkaraydı, gözleri hâlâ yarı kapalıydı.")),
    soz("hasan", _t("Adı Karabaş. Sana güvenecek.")),
    m(_t("Yavru kolumda kıvrılıp göğsüme sokuldu ve uyudu; bütün gece bir kez bile titremedi.")),
    m(_t("Bu köye geldiğimden beri ilk kez biri, benden hiçbir şey istemeden, hiçbir şey sormadan yanımda duruyordu.")),
  ]),
  t_hazirlik: S("t_hazirlik", [
    m(_t("Kemal kazıkları bir demet hâlinde bağlamış bekliyordu; elime bir bıçak tutuşturup uçlarını kendi elimle yontmamı istedi.")),
    soz("kemal", _t("Akyele'nin inine mi gidiyorsun?")),
    soz("sen", _t("Evet. Sonra da köyden.")),
    soz("kemal", _t("Akyele zeki. Kazığı sağa değil, ayak izine koy.")),
    m(_t("Sonra eğilip örsün altından kalın, üstü özenle işlenmiş bir deri kolluk çıkardı.")),
    soz("kemal", _t("Kolunu bununla sar. Mürekkep üç gün durur. Deri ömür boyu.")),
    soz("kemal", _t("Çırak olabilirsin. Önce dön.")),
  ]),
};
