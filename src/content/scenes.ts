// Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş
// yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatıcı ui/scene-view.ts. Yazım kuralları:
// docs/anlatim-rehberi.md. Metin birinci tekil şahıs ("ben"), kısa cümle, göster-anlatma.
import { _t } from "../i18n";

/** Oyunun ana cümlesi: annenin defterindeki son cümle (ilk Ölçer Barlas'tan). Yalnız açılışta ve finalde duyulur. */
export const MOTTO = _t("Birinin kazancı başkasının kaybıdır.");

export type Voice = "anlatici" | "anne";
export interface AmbCue { id: string; vol: number }
export type Beat =
  | { t: "metin"; text: string; voice?: Voice; center?: boolean }   // anlatıcı (ben) ya da annenin el yazısı
  | { t: "soz"; who: string; text: string }                          // konuşma: who = kişi kimliği ya da "sen"
  | { t: "gorsel"; art: string | null; gece?: boolean }               // arka plan: hikaye_/yer_ görsel anahtarı, null = karanlık; gece = karartılmış
  | { t: "tek"; id: string; vol?: number }                            // tek seferlik ses (src/assets/ses/ içinden: harabe_uluma, kurt_uzak…)
  | { t: "incele"; prompt: string; spots: Spot[] }                    // görselin üstünde dokunarak incelenecek yerler (hepsi bulununca sürer)
  | { t: "ses"; layers: AmbCue[] }                                    // sahnenin ortam sesi (src/assets/ses/ortam_<id>.ogg)
  | { t: "bekle"; ms: number }
  | { t: "sec"; prompt: string; secenekler: { ad: string; flag: string; sonra: Beat[]; gerek?: string | string[] }[] }   // oyuncu seçer: flag kaydedilir, seçilenin beat'leri araya girer; gerek: bu hikâye bayrakları yoksa seçenek kapalı görünür (GEREK_NOT nedenini yazar)
  | { t: "eger"; bayrak: string | string[]; beats: Beat[]; yoksa?: Beat[] }   // koşullu: bayrakların hepsi varsa beats, yoksa yoksa araya girer ("!x": x yoksa). Önceki seçimlerin izi
  | { t: "ad" }                                                       // oyuncunun adı sorulur
  | { t: "kavga" }                                                    // açılış kavgası (oynanır, kazanılmaz): engine/ilk-kavga.ts
  | { t: "sis"; tur?: "damla" }                                       // sesi izleme (oynanır): sisin içinde çan, karanlık sarnıçta su damlası
  | { t: "baslik"; text: string; sub?: string };                      // bölüm kartı: karanlıkta büyük başlık
/** Koşul: bayrakların hepsi tutuyor mu ("!x" = x yok). Sahne oynatıcı ve testler aynı kuralı okur. */
export const kosul = (b: string | string[], var_: (f: string) => boolean) => [b].flat().every(k => k.startsWith("!") ? !var_(k.slice(1)) : var_(k));
/** Kapalı seçeneğin yanında yazan neden (gerek bayrağı yoksa). */
export const GEREK_NOT: Record<string, string> = { don_ilk: _t("önce bedeli bir düşmana yık (üçüncü bağ)"), ikna_tamam: _t("kalabalık sana inanmalı") };
/** Koşullu vuruşları bayraklara göre açar (iç içe olanlar dahil); seçimlerin içindekilere dokunmaz. Testler ve önizleme için. */
export function acBeats(beats: Beat[], var_: (f: string) => boolean): Beat[] {
  return beats.flatMap(b => b.t === "eger" ? acBeats(kosul(b.bayrak, var_) ? b.beats : b.yoksa ?? [], var_) : [b]);
}
export interface Spot { x: number; y: number; label: string; text: string }   // x, y: görselin üstünde 0–1
export interface Scene { id: string; beats: Beat[] }

import { TASPINAR_SCENES, TASPINAR_SPEAKERS } from "./taspinar-sahne";
import { YAN_SCENES, YAN_SPEAKERS } from "./yan-hikaye";
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const anne = (text: string): Beat => ({ t: "metin", text, voice: "anne", center: true });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });

/** Sonrası: finalden ve yol boyunca verilen büyük kararlardan kalan izler (her sonda aynı yerde, seçilmeyen satır görünmez). */
const SONRA_IZ: Beat[] = [
  { t: "eger", bayrak: "ikna_tamam", beats: [m(_t("Sungur'u Kül Ana'nın meclisi yargıladı. Asmadılar. Kül mahallesinde kendi elleriyle duvar örüyor."))],
    yoksa: [m(_t("Bir gece Sungur'un adamları onu kaçırdı. Lonca'da onun mührünü hâlâ taşıyan kâtipler var."))] },
  { t: "eger", bayrak: "kanit_1_dogru", beats: [m(_t("Derya Lonca'nın on iki yılını çarşıda yüksek sesle okudu. Kor taşının fiyatı bir haftada düştü."))] },
  { t: "eger", bayrak: "kanit_2_dogru", beats: [m(_t("Okulun çocukları DÖN'ü yanık duvarlara çizdi. Her biri günde bir avuç ısı geri veriyor."))] },
  { t: "eger", bayrak: "kanit_3_dogru", beats: [m(_t("Yanık duvardaki adların yanına annemin adını da yazdılar. Suçlu diye değil."))] },
  { t: "eger", bayrak: "koy_topla", beats: [m(_t("Ayazkale'nin aşağı köyünden haber geldi: o kış kimse donmadı. Gülizar her gece kapılara ateş yaktırmış."))] },
  { t: "eger", bayrak: "koy_birak", beats: [m(_t("Ayazkale'nin aşağı köyü kışı çıkardı. Taşlar sönünce kurtlar da gitti; giderken iki keçi aldılar."))] },
  { t: "eger", bayrak: "sofra_mektup", beats: [m(_t("Gülizar'dan bir somun geldi. İçinde bir not: \"Bileğim iyileşti. Ödeştik.\""))] },
  { t: "eger", bayrak: "sofra_sus", beats: [m(_t("Gülizar Ayazkale'nin mutfağını hâlâ çeviriyor. Beyin sofrasına artık kendisi oturuyor."))] },
  { t: "eger", bayrak: "gk_derya", beats: [m(_t("Gece Kedileri Derya'nın okulunun damında nöbet tutuyor. Sırma okumayı öğreniyor."))] },
  { t: "eger", bayrak: "gk_selim", beats: [m(_t("Selim'in kervanlarını artık Kediler koruyor. Sırma kârdan payını Aşağı mahalleye taşıyor."))] },
  { t: "eger", bayrak: "so_affet", beats: [m(_t("Toprak okulda en önde oturuyor. Ninesine taş değil, bir ocak yaptık."))] },
  { t: "eger", bayrak: "so_kov", beats: [m(_t("Toprak hâlâ arka sırada. Ama duvardaki en düzgün rünler onun."))] },
  { t: "eger", bayrak: "so_alev", beats: [m(_t("Melek on üç yaşına girdi. Kolu hâlâ boş. Avucunda küçük bir alev; kimseden almıyor."))] },
  { t: "eger", bayrak: "so_birak", beats: [m(_t("Melek sonunda dövmeyi yaptırdı. Her sabah bir yerden alıyor; artık kimden aldığını biliyor."))] },
  { t: "eger", bayrak: "fi_acik", beats: [m(_t("Taşpınar'da Nuri meydana Ölçerlerin terazisini çizmiş. Kimse silmiyor."))] },
  { t: "eger", bayrak: "fi_gizli", beats: [m(_t("Taşpınar'da kimse büyüden söz etmiyor. Veli bana bir kapı yaptı; sürgüsü içeriden."))] },
  { t: "eger", bayrak: "fi_gosteri", beats: [m(_t("Taşpınar'ın çocukları avuçlarını açıp alev yakar gibi oynuyor. Oyunu Nuri öğretmiş."))] },
  { t: "eger", bayrak: "ds_sakla", beats: [m(_t("Defterdeki ses hâlâ ara sıra annemin eski eliyle yazıyor. Artık ben de cevap yazıyorum."))] },
  { t: "eger", bayrak: "ds_anlat", beats: [m(_t("Defterdeki ses bir daha annemin eski eliyle yazmadı."))] },
];
const ELIF_MEKTUP: Beat[] = [m(_t("Taşpınar'dan bir kâğıt geldi. Elif yazmıştı: \"Beni ısıtan sendin. Kuzuları da hatırlıyorum. Bir kuzu sana ayırdım.\""))];
/** Bir kilometre taşının oynayacağı sahne: e_sonra, final seçimine göre ayrışır. */
export const sahneSec = (flags: Record<string, number>, id: string): string => {
  if (id !== "e_sonra") return id;
  return flags.final_yay !== undefined ? "e_sonra_yay" : flags.final_hesap !== undefined ? "e_sonra_hesap" : flags.final_ertele !== undefined ? "e_sonra_ertele" : id;
};
export const SCENES: Record<string, Scene> = {
  /** Soğuk açılış: dağ yolunda kurtlar (oynanır, kazanılmaz), sonra mottonun tek başına durduğu karanlık, sonra kısa geçmiş.
   *  İpuçları (docs/hikaye-omurgasi.md): kurtlar yemez, bekler; ısırık donar; annemin yangın gecesi buz gibi elleri;
   *  "sen geldin geleli" uzayan dağ kışları; üç gündür iniyorum. */
  acilis: { id: "acilis", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.55 }] },
    { t: "gorsel", art: "hikaye_yol", gece: true },
    m(_t("Üç gündür dağdan iniyorum; akşam, ben farkına varmadan yamaçtan aşağı süzülüp gelmiş, sis de onunla birlikte çökmüş, bir adım ötesini göremez olmuşum.")),
    { t: "tek", id: "kurt_uzak", vol: 0.8 },
    m(_t("Sisin içinde, yolun iki yanında, birer çift göz parladı; elimde çobandan kalma değnekten başka bir şey yoktu ve onu da titreyen parmaklarımla zor tutuyordum.")),
    { t: "kavga" },
    m(_t("Değnek elimden fırlayıp sisin içinde kayboldu; sırtüstü taşların üstüne düştüğümde nefesim göğsümde düğümlendi.")),
    m(_t("Kurt ön ayaklarını göğsüme bastı, ama ısırmadı; başını eğip yüzüme baktı ve bekledi, yüzüme vuran nefesi buz gibiydi.")),
    m(_t("Sonra, sisin derinliklerinde, sarı bir fener ışığı sallana sallana bize doğru gelmeye başladı.")),
    { t: "gorsel", art: null },
    { t: "bekle", ms: 1200 },
    anne(MOTTO),
    { t: "gorsel", art: "hikaye_defter" },
    m(_t("Bu cümle annemin defterinin son sayfasında yazılı; annem bir Ölçer'di, büyüyü dua gibi değil, hesap gibi inceleyen o bilginlerden biri.")),
    m(_t("Ona göre büyü dua değil hesaptı, ve her hesabın, er ya da geç, bir yerde bir ödeyeni vardı.")),
    { t: "gorsel", art: "hikaye_yangin" },
    m(_t("Yedi yaşındaydım, başkent Ardıç bir gecede yandığında; alevlerin ortasında beni kucağına aldığında annemin elleri buz gibiydi.")),
    m(_t("Suçu Ölçerlere attılar; annem beni dağda bir keçi çobanına bırakırken saçımı okşayıp \"Kışı geçirince dönerim,\" dedi. Dönmedi.")),
    { t: "ses", layers: [{ id: "kar", vol: 0.4 }] },
    { t: "gorsel", art: "hikaye_kar" },
    m(_t("O günden beri büyüyü Isı Loncası dağıtıyor; on iki yaşına basan herkesin koluna bir rün dövmesi işleniyor, dövmesi olmayan ise bir mum bile yakamıyor.")),
    m(_t("Çoban beni yıllarca Lonca'dan sakladı, o yüzden kolum hâlâ boş; dağın kışları hep uzun sürerdi, çoban da ocağı karıştırırken \"Sen geldin geleli böyle,\" derdi.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }] },
    { t: "gorsel", art: "hikaye_yol" },
    m(_t("Çoban bu bahar öldü; eşyalarını toplarken sandığının dibinde annemin bir mektubunu buldum, on iki yıl önce Taşpınar diye bir köyden yazılmıştı.")),
    m(_t("Belki orada, o köyde, annemin yüzünü hâlâ hatırlayan biri vardır.")),
  ] },

  /** Hasan: kurtların başından fenerle dağıttığı yolcu uyanır. Ad sorulur, ilk gizem (kurt böyle avlanmaz), sabah kırağısı, "on iki yıl önce bir kış". */
  varis: { id: "varis", beats: [
    { t: "baslik", text: _t("Bölüm 1"), sub: _t("Kıvılcım") },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.7 }] },
    { t: "gorsel", art: "hikaye_varis" },
    m(_t("Gözümü açtığımda sırtımın altında soğuk bir taş, burnumda ıslak yün kokusu vardı; başucuma çömelmiş yaşlı bir adam, fenerini yüzüme tutmuş, kaç gecedir uyumamış gözlerle bana bakıyordu.")),
    soz("hasan", _t("Kendine geldin mi? Kurtlar başında bekliyordu. Fenerimi görünce dağıldılar.")),
    soz("hasan", _t("Adın ne senin?")),
    { t: "ad" },
    soz("hasan", _t("{ad}… Buralı bir ad değil. Ne işin var bu dağda?")),
    soz("sen", _t("Annemi arıyorum. On iki yıl önce Taşpınar'dan yazmış. Bir Ölçer'di.")),
    soz("hasan", _t("O adı köyde yüksek sesle söyleme. Ardıç yangınından beri Lonca Ölçer arıyor.")),
    m(_t("Konuşurken gözü, kendinden habersiz, koluma kaydı; düşerken yırtılan yenimin altında, on iki yaşını geçmiş herkesin taşıdığı dövmenin olması gereken yer bomboştu.")),
    soz("hasan", _t("Dövmen de yok. Kolunu örtülü tut. Ben Hasan.")),
    soz("hasan", _t("Üç gecedir sürümden bir kuzu eksiliyor. Ne ısırık var ne kan. Buz gibi, kaskatı buluyorum.")),
    soz("hasan", _t("Otuz yıldır çobanım. Kurt böyle avlanmaz. Seni de yemediler.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.6 }] },
    { t: "gorsel", art: "yer_yayla" },
    m(_t("Hasan beni ağılın kapısına götürdüğünde güneş yamacı çoktan ısıtmış, otların üstündeki çiy kurumuştu; yine de kapının tahtasında, parmağımı değdirince eriyen ince bir kırağı duruyordu, oysa mevsimlerden yazdı.")),
    { t: "incele", prompt: _t("Ağılın çevresine bakıyorum."), spots: [
      { x: 0.25, y: 0.7, label: _t("Çit"), text: _t("Çitin bir direği kırılmış; eğilip bakınca kırık ucun dışarıya doğru büküldüğünü gördüm, dışarıdan bir şey yüklenmemiş, içeriden itilmiş gibi.") },
      { x: 0.55, y: 0.78, label: _t("İz"), text: _t("Toprakta ne kurdun ne köpeğin ayağına benzeyen bir iz var; basılan yer donup kabuk bağlamış, parmağımın ucuyla dokununca tırnağımın dibi sızladı.") },
      { x: 0.8, y: 0.55, label: _t("Kapı"), text: _t("Kırağı en kalın hâliyle kapının dibindeki tahtada, gece Hasan'ın beni yatırdığı yassı taşların hemen yanında duruyor.") },
    ] },
    soz("hasan", _t("Bunu bir kez görmüştüm. On iki yıl önce, bir kış.")),
    m(_t("Devamını bekledim, ama Hasan değneğini toprağa saplayıp sürüsüne döndü; ben kapının önünde, kırağının yavaş yavaş eridiği tahtaya bakarak kaldım.")),
    m(_t("On iki yıl önce, bir kış… Annemin mektubu da o kış yazılmıştı. O da bu kapının önünden geçmiş miydi?")),
    soz("hasan", _t("Köye in, muhtar Esme'ye anlat. Anneni de önce ona sor; bu köyde olan biteni en iyi o bilir.")),
  ] },

  /** Muhtar Esme: pınarda Lonca'nın fermanı; seni tanır gibi; fermanı söküp saklar. Gece ağılda beklemeni ister. */
  ayse: { id: "ayse", beats: [
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "hikaye_ilk_is" },
    m(_t("Yolun beni ilk getirdiği yer, ortasında taştan bir pınar duran küçük bir meydandı; başında testilerini dolduran kadınlar beni görünce konuşmayı kesip birbirlerine baktılar, yalnız oluktan akan suyun sesi kaldı.")),
    m(_t("Pınarın yosunlu taşına, çivisi daha paslanmamış yeni bir kâğıt çakılmıştı; rüzgârda kenarı kalkıp indikçe altındaki kırmızı mühür görünüyordu: Vezir Sungur'un mührü.")),
    m(_t("\"On iki yaşını geçmiş, dövmesi olmayan kim varsa Lonca'ya bildirilecek.\""), true),
    m(_t("Okurken elim, ben ne yaptığını anlamadan, yırtık yenimi bileğime kadar çekiştirdi.")),
    m(_t("On iki yaşımı dağda, kimsenin bilmediği bir çobanın yanında geçirmiştim. Annem beni oraya bu kâğıt yüzünden mi bırakmıştı?")),
    soz("ayse", _t("Yabancısın. Hasan mı gönderdi seni?")),
    soz("sen", _t("Her gece sürüden bir kuzu eksiliyor. Hasan, kurt böyle avlanmaz diyor.")),
    soz("ayse", _t("Hasan yaşlandı. Kurt kurttur.")),
    m(_t("Sonra uzun uzun yüzüme baktı; gözü bir an pınardaki fermana kaydı, oradan yine, bu kez daha yavaş, yüzüme döndü.")),
    soz("ayse", _t("Seni bir yerden tanıyor gibiyim.")),
    { t: "sec", prompt: _t("Esme'ye ne dersin?"), secenekler: [
      { ad: _t("Annemin izini arıyorum."), flag: "ay_durust", sonra: [soz("sen", _t("Annemin izini arıyorum. Mektubu buradan gönderilmiş.")), soz("ayse", _t("Dürüst konuşuyorsun. Bu köyde nadir görülür."))] },
      { ad: _t("Kurtlar köyün derdi, bana bakma."), flag: "ay_sert", sonra: [soz("sen", _t("Kurtlar köyün derdi. Ben yalnızca haber getirdim.")), soz("ayse", _t("Kaba konuşuyorsun. Ama haksız değilsin."))] },
      { ad: _t("Yardım edebilirim, ne gerekiyorsa söyle."), flag: "ay_yardim", sonra: [soz("sen", _t("Köyün neye ihtiyacı varsa söyle, yaparım.")), soz("ayse", _t("Bunu çok kişi söyler. Bakalım yaparsın da."))] },
    ] },
    m(_t("Dudakları bir şey söyleyecekmiş gibi aralandı, sonra kapandı; uzanıp fermanı çivisiyle birlikte pınarın taşından söktü, iki kez katlayıp kadınlara sırtını dönerek koynuna soktu.")),
    soz("ayse", _t("Rüzgâr düşürmüş. Olur böyle şeyler.")),
    soz("ayse", _t("Madem merak ettin, bu gece Hasan'la ağılda bekle. Kendi gözünle gör, sonra gel bana anlat.")),
  ] },

  /** Ağılda nöbet: gece, uzaktan kurtlar, kuzu meler; fenerle ağılı incelersin. Kuzu donmuş; kurtlar içeri girmemiş. */
  donmus_kuzu: { id: "donmus_kuzu", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.6 }, { id: "ruzgar", vol: 0.3 }, { id: "muzik_orman", vol: 0.3 }] },
    { t: "gorsel", art: "yer_yayla", gece: true },
    m(_t("Gece yarısını geçmiş; Hasan'la ağılın taş duvarının dibine çömelmiş, ağzımızı açmadan karanlığı dinliyoruz.")),
    m(_t("Fener çoktan söndü, ay da bulutların arkasına çekildi; dayandığım taşlardan yükselen soğuk, sırtımdan içeri, kemiklerime kadar işliyor.")),
    { t: "bekle", ms: 900 },
    { t: "tek", id: "kurt_uzak", vol: 0.7 },
    soz("hasan", _t("Duydun mu? Geldiler.")),
    m(_t("Ağılın öbür ucunda koyunların hışırtısı birden kesildi; sonra karanlığın içinden bir kuzu meledi. Bir kez.")),
    m(_t("Duvarın üstünden atlayıp koştuğumuzda, gölgeler kayalıklara doğru çoktan süzülüp gitmişti.")),
    { t: "incele", prompt: _t("Titreyen ellerimle feneri yeniden yaktım ve ağılın içine eğildim."), spots: [
      { x: 0.3, y: 0.68, label: _t("Kuzu"), text: _t("Kuzu yerde, yan yatmış; ne bir diş izi var ne bir damla kan, yalnız tüyleri kırağı tutmuş, dokununca buz gibi.") },
      { x: 0.62, y: 0.74, label: _t("İzler"), text: _t("Çamurdaki pençe izleri ağılın içine girmemiş; duvarın dibine kadar gelmiş, orada bir süre dolanıp geri dönmüşler.") },
      { x: 0.8, y: 0.5, label: _t("Duvar"), text: _t("Duvarın taşlarında ince bir kırağı var; kuzunun yattığı yerin tam öbür yüzünde, biraz önce Hasan'la biz oturuyorduk.") },
    ] },
    soz("hasan", _t("Kurt kuzuyu yer. Dondurmaz.")),
    m(_t("Kuzuyu kucağıma aldığımda soğuğu avuçlarıma geçti, ve ellerimi koltuk altlarıma soksam da uzun süre çıkmadı.")),
    soz("hasan", _t("İçeri de girmemişler. Bir şeyi bekleyip gitmişler.")),
    soz("hasan", _t("İzler meradaki kayalıklara gidiyor. Yarın gece orada bekleyelim.")),
  ] },

  /** Pusudan önce Hasan öğretir: rüzgâr, meşale, yüksek yer. Ardından plan senin. */
  pusu: { id: "pusu", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_suru" },
    m(_t("Hasan beni sabah erkenden meraya çıkardı; kayalıkların dibinde, ağılda kuzunun yanında gördüğümüz izlerin aynısı toprağa basılıydı.")),
    soz("hasan", _t("Kurt rüzgârı arkasına alır. Kokunu alırsa ya yaklaşmaz, ya da ansızın gelir.")),
    soz("hasan", _t("Meşale yak ama elinde tutma. Kayaya dik; ışık onların gözünü alır.")),
    soz("hasan", _t("Yüksek yere çık. Yukarıdan vuran, aşağıdan vurulandan uzun yaşar.")),
    m(_t("Değneğini taşlara dayayıp bana döndü; nereden gireceğim, ne zaman bekleyeceğim, ne kuracağım, gerisi artık bana kalmıştı.")),
  ] },

  /** Sürünün bekçisi: kaçan kurt dönüp bana bakar; kuzeyden uluma; "bir şeyin peşindeler"; Esme seni Zehra'ya yollar. */
  suru: { id: "suru", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "gece", vol: 0.5 }] },
    { t: "gorsel", art: "hikaye_suru", gece: true },
    m(_t("Kurtlardan biri yere serilip kıpırdamaz oldu; öbürü yaralı bacağını sürüyerek kayalıklara kaçtı.")),
    m(_t("Kayanın tepesine varınca durdu ve dönüp baktı. Hasan'a değil, bana.")),
    m(_t("Sonra dağın ardından, uzak kuzeyden gelen uzun bir uluma ona cevap verdi.")),
    { t: "tek", id: "harabe_uluma", vol: 0.85 },
    { t: "bekle", ms: 700 },
    soz("hasan", _t("Bu kurtlar aç değil, evlat. Bir şeyin peşindeler.")),
    soz("sen", _t("Neyin?")),
    soz("hasan", _t("Bilsem uyurdum.")),
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "yer_koy_meydani" },
    m(_t("Ertesi sabah köyün çeşmesinde, fırının önünde adım fısıltıyla anılmaya başlamıştı; öğleye doğru Muhtar Esme beni çağırttı.")),
    soz("ayse", _t("On iki yıl önce buraya bir kadın geldi. Bir defteri vardı; seninkine benziyordu.")),
    soz("ayse", _t("Gitmeden önce Şifacı Zehra'ya bir şey bıraktı. Git, ona sor.")),
    soz("sen", _t("Kimdi o kadın?")),
    soz("ayse", _t("Bir kış kaldı, gitti. Köy onu unuttu. Sen de onu başkasına sorma.")),
  ] },

  /** Annenin izi: Zehra avuçlarımı yoklar; sandık; soluk ATEŞ yaprağı, kenarda bir taş çizimi. Okunmuyor. */
  zehra: { id: "zehra", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_iz" },
    m(_t("Zehra'nın evi yaylaya tırmanan patikanın en ucunda, kayaya yaslanmış duruyor; kapısının üstünde demet demet kurumaya asılmış otlar rüzgârda hışırdıyor.")),
    soz("zehra", _t("Esme gönderdi seni. Biliyorum.")),
    soz("zehra", _t("Yüzün ona benziyor. Gözlerin değil; bakışın.")),
    m(_t("Ellerimi tutup avuçlarımı yukarı çevirdi, parmaklarını uzun uzun üstlerinde gezdirdi; bir şifacı gibi değil, kaybettiği bir şeyi arayan biri gibi.")),
    soz("zehra", _t("Hep böyle soğuk mudur ellerin?")),
    soz("sen", _t("Dağda büyüdüm.")),
    m(_t("Cevap vermedi; kalkıp içeri geçti ve bir süre sonra, tozunu eteğiyle sile sile, eski bir sandıkla döndü.")),
    soz("zehra", _t("On iki yıl önce bir kış gecesi geldi. Yanında bu heybe vardı, bir de defter.")),
    soz("zehra", _t("Bir yaprağı bıraktı. \"Çocuğum gelirse ona ver,\" dedi.")),
    m(_t("Annemin el yazısıydı, bunu ilk bakışta tanıdım; ama mürekkep öyle solmuştu ki harfleri, ne kadar eğilsem de seçemiyordum.")),
    m(_t("Sayfanın kenarında, kalemin ucuyla özenle çizilmiş küçük bir resim vardı: ortası parlıyormuş gibi taranmış, yuvarlak bir taş.")),
    soz("zehra", _t("Yazıyı şimdi okuyamazsın. Isı görmeden açılmıyor.")),
    soz("zehra", _t("Önce köyü tanı, köy seni tanısın. Zamanı gelince okursun.")),
    m(_t("Bir şey sakladığı belliydi, ama sormadım; on iki yıldır bekliyordum, birkaç gün daha bekleyebilirdim.")),
  ] },

  /** İlk kıvılcım: ilk alevin sevinci; Elif'i ısıtırım; sabah ahırın duvarında üç kuzu. Defter annemin eliyle borcu yazar.
   *  Borcun kuralı sahnede anlatılmaz; sahneden sonra "Defterin kenarında" notu olarak gelir (story.ts `not`). */
  kivilcim: { id: "kivilcim", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_kivilcim" },
    m(_t("Günlerdir, kulübenin ocağının başında oturup avuçlarıma bakıyorum.")),
    m(_t("Yapraktaki okunabilen tek satırı, gece uykumda bile sayıklayacak kadar ezberledim: ısıyı tek yerde topla.")),
    m(_t("Annem bunu kaç yaşında öğrendi? Bana neden öğretmedi?")),
    m(_t("Nefes al. Topla. Bırakma."), true),
    { t: "bekle", ms: 900 },
    m(_t("Uzun süre hiçbir şey olmadı; sonra, tam bırakacakken, parmaklarımın arasında bir ateş böceği kadar küçük bir ışık belirdi.")),
    m(_t("Kendimi tutamayıp güldüm, sesim kulübenin duvarlarında çınladı; ışık titreyip söndü, ama avucum hâlâ yanıyordu.")),
    { t: "bekle", ms: 700 },
    m(_t("O gece kapıya vuran el o kadar hafifti ki önce rüzgârın bir dalı kapıya sürttüğünü sandım.")),
    m(_t("Kapıyı açtığımda karşımda Hasan'ın torunu Elif duruyordu; ayakları çıplaktı, dudakları soğuktan morarmıştı.")),
    soz("elif", _t("Keçiyle uyumuşum. Uyandım, saçım buz olmuş.")),
    m(_t("Zehra'nın evi yaylanın öbür ucundaydı, karanlıkta yarım saatlik bir yol; Elif'in o hâliyle o yolu yürüyemeyeceğini biliyordum.")),
    m(_t("Ellerimi buz gibi yanaklarına koydum; ne yaptığımı bilmiyordum, yalnızca yapraktaki o tek satırı düşünerek topladım.")),
    m(_t("Isı geldi, hem de kolayca, kovadan dökülen su gibi; Elif'in yanakları kızardı ve az sonra avuçlarımın arasında uyuyakaldı.")),
    { t: "bekle", ms: 900 },
    m(_t("Sabah ahırın kapısını Hasan açtı, içeri bakıp uzun süre öylece kaldı ve bir şey demedi.")),
    m(_t("Gözü kulübeyle ahırın arasındaki duvardaydı; o duvarın taşları, yaz sabahının ortasında, buz kesmişti.")),
    m(_t("Duvarın dibinde üç kuzu yatıyordu, gece ısınmak için birbirlerine sokulmuşlardı; hiçbiri kıpırdamıyordu.")),
    soz("hasan", _t("Bu gece ahır niye soğudu, evlat?")),
    m(_t("Cevap veremedim; Hasan da beklemedi, kuzuları birer birer kucaklayıp ahırın dışına taşımaya başladı.")),
    m(_t("O akşam defterimi açtığımda son sayfanın kenarında, benim hiç yazmadığım bir satır duruyordu:")),
    anne(_t("Borç: üç kuzu.")),
    m(_t("Annemin el yazısıydı, ve mürekkebi, parmağımı değdirsem bulaşacak kadar tazeydi.")),
  ] },
  /* Bölüm 4'ün ikinci yarısı (eski Bölüm 5): Ocak'ın başında yenilen Sungur, defterin planı, açık hesap, final.
     Kurgu: docs/hikaye-omurgasi.md. Mekanik adımlar (borç, dövme, ad, DÖN) hikâyenin içinde anlam taşır. */
  e_kayit: { id: "e_kayit", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_defter" },
    m(_t("Kül mahallesinde, ateşin başında defterimi açtım. Bir sayfa kendiliğinden ısınmıştı.")),
    m(_t("Alınan ısı, verilen ısı. Yıllara bölünmüş bir hesap. Annemin el yazısı.")),
    m(_t("En altta, mürekkebi yeni bir satır:")),
    anne(_t("Ocak kırılamazsa ve ben düşersem: borcun tamamı {ad}'ın hesabına.")),
    { t: "bekle", ms: 1200 },
    m(_t("Defteri kapattım. Ateş harlıydı. Ellerim yine de ısınmadı.")),
    m(_t("Defterdeki ses beni Taşpınar'dan buraya adım adım getirmişti. Şimdi neden olduğunu biliyordum.")),
    { t: "eger", bayrak: "ds_sakla", beats: [
      m(_t("Ayazkale'de sakladığım sayfa hâlâ defterin arkasındaydı. \"Çocuğu Ardıç'a götür.\" Getirmişti.")),
    ], yoksa: [
      { t: "eger", bayrak: "ds_anlat", beats: [m(_t("Annem Ayazkale'de söylemişti: o ses, o zamanki o. Dinlememiştim. Doğru yapmıştım."))] },
    ] },
  ] },
  e_hesap: { id: "e_hesap", beats: [
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m(_t("Büyü yaptım. Çevreden çektim. Bir ağaç kurudu, bir kuyunun suyu buz tuttu.")),
    m(_t("Her çekişte defterin kenarına bir satır düştü. Annemin eliyle. Hiç şaşmadan.")),
    soz("derya", _t("Karaçam'dan geldim. Okulun çocuklarıyla. Sungur yenildi diye duyduk.")),
    soz("derya", _t("Soğuk bir yere yığılır. Yığılan yer önce kar tutar, sonra kurt çağırır.")),
    soz("sen", _t("Taşpınar'a ben geldiğimde kurtlar da geldi.")),
    m(_t("Derya cevap vermedi. Vermemesi yetti.")),
  ] },
  e_sungur: { id: "e_sungur", beats: [
    m(_t("Dövmeci kolumu sildi, sonra mürekkebi bastı. Deri kızardı.")),
    m(_t("Mürekkep tenime değince kolumun içinde bir şey kıpırdadı. Dövmenin altında, eski bir çizgi.")),
    soz("tolga", _t("Bu ne? Senin kolunda zaten bir yazı var. Mürekkepsiz. Derinin altında.")),
    m(_t("Lonca kalıbında küçük bir işaret vardı: Sungur'un mührü. Altımdaki çizgide de aynısı.")),
    m(_t("Biri bana çok önce bir hesap açmıştı. Kalıp onu tanıdı."), true),
  ] },
  e_kendi: { id: "e_kendi", beats: [
    m(_t("Deftere kendi bulduğum bir büyüyü yazdım. Defter durdu. İlk kez bir şey yazmadı.")),
    m(_t("Sonra benim el yazımla bir satır belirdi. Benim. Annemin değil.")),
    m(_t("Lonca'nın yasakladığı rün açıldı: DÖN. Aldığını geri verir, sonra yine alır.")),
    m(_t("Defterdeki ses bir hesap tutuyordu. Ben bir cümle yazabiliyordum."), true),
  ] },
  e_plan: { id: "e_plan", beats: [
    { t: "gorsel", art: "yer_ardic_kul", gece: true },
    m(_t("Borcumu ödedim. Sayfa temizdi. Sungur'u Kül Ana'nın torunları bir mahzende tutuyordu.")),
    soz("sungur", _t("Hesabın temiz. Ben de tam bunu istiyordum.")),
    soz("sungur", _t("On iki yıl önce annenle bu Ocak'ı birlikte kurduk. Ülke açtı. Biz ısı bulduk.")),
    soz("sungur", _t("Ocak taştı, şehir yandı. Annen taşan borcu en yakındaki açık hesaba yazdı.")),
    soz("sungur", _t("Sana. Yedi yaşındaydın. Yangın o gece senin sayende söndü.")),
    { t: "bekle", ms: 1200 },
    soz("sungur", _t("Bütün borcu sana yazarsam dört şehir bir daha donmaz. Bir kişi, bir ülkeye karşı.")),
    soz("sungur", _t("Annenin planı da buydu. Defterine sor.")),
    m(_t("Sormama gerek yoktu. Defter bunu bana bir hafta önce söylemişti.")),
  ] },
  e_kanit: { id: "e_kanit", beats: [
    { t: "gorsel", art: "yer_ardic_kul" },
    m(_t("Kolumdaki kendi rünüm ısındı. Borçsuz. Aldığını geri veriyor.")),
    m(_t("Sabah Kül mahallesine bir kervan girdi. Başında Yaren. Yanında kızı.")),
    soz("yaren", _t("Zehra yolladı. Annen geçen kış ona bir not yazmış. Mektubu ben taşıdım.")),
    m(_t("Notu açtım. Annemin eliyle, mektuptaki son satırla aynı mürekkep:")),
    anne(_t("Çocuğum geliyor. Isıyı çeken o. Ona ateşi öğret ki geri vermeyi de öğrensin.")),
    { t: "bekle", ms: 1200 },
    m(_t("Kuzeyde değil, aramızda. Üç bölge boyunca bir hain aramıştım."), true),
    m(_t("Annem Zehra'yı benden korumamıştı. Beni kendimden korumaya çalışmıştı.")),
    m(_t("Üç şeyim var: borç kayıtları, annemin sayfaları ve kendi rünüm. Sungur'un karşısına çıkacağım.")),
    { t: "eger", bayrak: "sofra_mektup", beats: [m(_t("Bir de Ayazkale'deki sofradan aldığım mektup. Altında Sungur'un mührü."))] },
  ] },
  e_final: { id: "e_final", beats: [
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m(_t("Ocak'ın başına döndük. Kül Ana, Derya, Yaren, okulun çocukları. Sungur ellerinden bağlı.")),
    m(_t("Arkamızda Ardıç halkı: Kül mahallesinden, saray avlusundan. Kimin yanında duracaklarını henüz bilmiyorlardı.")),
    soz("sungur", _t("Soğuk doğal bir şey. Ben kimseden bir şey çalmadım. Ödünç aldım.")),
    { t: "sec", prompt: _t("Ne gösteriyorsun?"), secenekler: [
      { ad: _t("Borç kayıtları"), flag: "kanit_1_dogru", sonra: [soz("sen", _t("Ödünç aldınız ama hiç geri vermediniz. İşte Lonca'nın on iki yılı.")), m(_t("Derya kayıtları okudu. Sungur sustu."))] },
      { ad: _t("Annemin sayfaları"), flag: "kanit_1_yanlis", sonra: [soz("sungur", _t("Annenin sayfaları mı? O sayfaları ikimiz yazdık.")), m(_t("Haklıydı. Sayfalar onun da hesabıydı."))] },
      { ad: _t("Kendi rünüm"), flag: "kanit_1_yanlis", sonra: [soz("sungur", _t("Bir dövme neyi kanıtlar?")), m(_t("Rünüm benim borçsuz olduğumu gösterir, Lonca'nın borcunu değil."))] },
    ] },
    soz("sungur", _t("Isıyı geri vermek mümkün olsaydı neden kimse yapmadı?")),
    { t: "sec", prompt: _t("Ne gösteriyorsun?"), secenekler: [
      { ad: _t("Kendi rünüm"), flag: "kanit_2_dogru", sonra: [soz("sen", _t("Yaptım. Rünüm aldığını geri veriyor. İşte borçsuz bir büyü.")), m(_t("Çocuklar rünün parladığını gördü. Sungur da gördü."))] },
      { ad: _t("Borç kayıtları"), flag: "kanit_2_yanlis", sonra: [soz("sungur", _t("Kayıtlar yapılmadığını gösterir, yapılamayacağını değil."))] },
      { ad: _t("Annemin sayfaları"), flag: "kanit_2_yanlis", sonra: [soz("sungur", _t("Sayfa yazmakla iş bitmez."))] },
    ] },
    soz("sungur", _t("Ya annen? Seni bıraktı, kendini kilitledi. Bir planın parçası olduğunu bilmiyor muydun?")),
    { t: "sec", prompt: _t("Ne gösteriyorsun?"), secenekler: [
      { ad: _t("Annemin sayfaları"), flag: "kanit_3_dogru", sonra: [soz("sen", _t("Kilit, borcun bana akmasını kesiyordu. On iki yıl. Sayfalarında yazıyor.")), m(_t("Kül Ana sayfaları aldı, uzun uzun okudu, başını salladı."))] },
      { ad: _t("Borç kayıtları"), flag: "kanit_3_yanlis", sonra: [soz("sungur", _t("Annenin kararını kayıtlar açıklamaz."))] },
      { ad: _t("Kendi rünüm"), flag: "kanit_3_yanlis", sonra: [soz("sungur", _t("Bunun annenle ne ilgisi var?"))] },
    ] },
    { t: "eger", bayrak: "sofra_mektup", beats: [
      m(_t("Bir kâğıdım daha vardı. Ayazkale'de, beyin sofrasından.")),
      soz("sen", _t("\"En soğuk eller kimdeyse Ardıç'a gönder.\" Altında senin mührün.")),
      m(_t("Sungur mührüne baktı. İnkâr etmedi.")),
    ] },
    { t: "eger", bayrak: ["kanit_1_dogru", "gk_derya"], beats: [m(_t("Derya Karaçam'daki aracının defterini de açtı. Taşpınar'dan Ardıç'a aynı mühür, aynı hesap."))] },
    { t: "eger", bayrak: "koy_birak", beats: [
      soz("sungur", _t("Ayazkale'nin köyünde taşları bıraktın. Bir çocuk donmasın diye. Benim hesabım da buydu.")),
      m(_t("Haklıydı. Bunu kalabalık da duydu.")),
    ] },
    { t: "eger", bayrak: "koy_topla", beats: [
      soz("sungur", _t("Ayazkale'de taşları toplamışsın. O gece köy üşüdü. Ya biri donsaydı?")),
      soz("sen", _t("O gece ısıyı ben verdim. Kimseden almadan.")),
    ] },
    { t: "eger", bayrak: "ikna_tamam", beats: [
      m(_t("Kül Ana ayağa kalktı. Arkasındakiler de kalktı.")),
      m(_t("Muhafızlardan biri kılıcını yere bıraktı. Sonra bir tane daha.")),
    ], yoksa: [
      m(_t("Kalabalık kıpırdandı. Sungur'un sesi benimkinden emindi.")),
      m(_t("Kimse bir şey demedi. Demeyişleri onun yanındaydı.")),
    ] },
    soz("sen", _t("Aldığını geri ver. Ödemeyi başkasına yazma.")),
    soz("sungur", _t("Peki sen? Bütün borç zaten sende duruyor. Ne yapacaksın?")),
    m(_t("Ocak'ın uğultusu bir an kesildi. Kimse konuşmadı. Hepsi bana bakıyordu.")),
    { t: "eger", bayrak: "ds_sakla", beats: [
      anne(_t("Borcun tamamı senin hesabına. Planı bitir.")),
      m(_t("Defterin sesiydi. Ayazkale'den beri sakladığım sayfanın sesi. Bu kez kimin sesi olduğunu biliyordum.")),
    ] },
    { t: "eger", bayrak: "ds_anlat", beats: [m(_t("Defter sustu. Annemin eski eli bir şey yazmadı. Ayazkale'deki gece onu susturmuştu."))] },
    anne(MOTTO),
    { t: "sec", prompt: _t("Seçim benimdi."), secenekler: [
      { ad: _t("Ertele"), flag: "final_ertele", sonra: [m(_t("Borcu erteledim. Annem kilidi taşımaya devam edecek. Ocak yanacak."), true), anne(_t("Biraz zaman kazandın. Bu zaman bir gün biter."))] },
      { ad: _t("Borcu kendi hesabıma yaz"), flag: "final_hesap", sonra: [m(_t("Borcu kendi hesabıma yazdım. Herkesin planladığını, bu kez kendim seçerek."), true), anne(_t("Bunu sana yaptırmak istemezdim. Ama yalnız değilsin."))] },
      { ad: _t("Borcu herkese yay (DÖN)"), gerek: ["don_ilk", "ikna_tamam"], flag: "final_yay", sonra: [m(_t("DÖN rününü Ocak'ın üstüne yazdım. Borcun taşıyıcısı, borcun yazarı oldu."), true), anne(_t("Yasaklı rün. Lonca bunu hiç unutmayacak."))] },
    ] },
  ] },
  e_sonra: { id: "e_sonra", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m(_t("Ertesi gün kar yağmadı, yağmur da yağmadı.")),
    m(_t("Hava olması gerektiği gibiydi. Kayısılar çiçek tuttu, kurtlar dağa döndü.")),
    ...ELIF_MEKTUP,
    anne(_t("Bu defterin yeni sayfaları artık senin elinde. Yaz.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 4 sonu"), sub: _t("Defterin açık kalıyor") },
  ] },
  e_sonra_ertele: { id: "e_sonra_ertele", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m(_t("Bir hafta hava düzgündü. Sonra sabahları yine kırağı düşmeye başladı.")),
    m(_t("Ocak yanmaya devam ediyor. Annem hâlâ Ayazkale'de, kilidin başında.")),
    m(_t("Her ay ona bir mektup yazıyorum. Yaren taşıyor. Bu kez cevap geliyor.")),
    ...SONRA_IZ,
    ...ELIF_MEKTUP,
    anne(_t("Zaman kazandın. Onu boşa harcama. Yaz.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 4 sonu"), sub: _t("Defterin açık kalıyor") },
  ] },
  e_sonra_hesap: { id: "e_sonra_hesap", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m(_t("Annem kilitten çıktı. Taşpınar'a birlikte döndük.")),
    m(_t("Her sabah avucum buz gibi uyanıyorum. Borç artık bilerek benim hesabımda.")),
    m(_t("Ama kış geri çekildi. Kayısılar çiçek tuttu, kurtlar dağa döndü.")),
    ...SONRA_IZ,
    ...ELIF_MEKTUP,
    anne(_t("Bunu yalnız taşımayacaksın. Defterin yeni sayfalarına birlikte yazarız.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 4 sonu"), sub: _t("Defterin açık kalıyor") },
  ] },
  e_sonra_yay: { id: "e_sonra_yay", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m(_t("Isı herkese eşit paylaştı. O yıl herkes biraz üşüdü, kimse ölmedi.")),
    { t: "eger", bayrak: "kanit_1_dogru", beats: [m(_t("Lonca DÖN rününü yeniden yasaklamak istedi. Kayıtları çarşıda okunmuştu; kimse dinlemedi."))],
      yoksa: [m(_t("Lonca DÖN rününü yasakladığı için peşime adam saldı. Kayısılar yine de çiçek tuttu."))] },
    m(_t("Annem kilitten çıktı. Hâlâ bana bakıyor; sanki ilk kez görüyor.")),
    ...SONRA_IZ,
    ...ELIF_MEKTUP,
    anne(_t("Yasak bir rün yazdın. Şimdi onun bedelini birlikte öğreneceğiz.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 4 sonu"), sub: _t("Defterin açık kalıyor") },
  ] },

  /** Ateş ve kurt: büyüyle kazanılan ilk savaş; bir kurt ateşin öbür yanında oturur; Hasan gördü ve susar; yeni ferman. */
  ates_kurt: { id: "ates_kurt", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.5 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_ates_kurt" },
    m(_t("Kurtlar avucumdan yükselen ateşi görünce kulaklarını yatırıp karanlığa dağıldılar.")),
    m(_t("Yalnız biri gitmedi; ateşin öbür yanına oturup uzun uzun bana baktı, sonra o da hiç acele etmeden kalkıp gitti.")),
    m(_t("Döndüğümde meranın kenarında, değneğine yaslanmış Hasan'ı gördüm; ne kadar zamandır orada durduğunu bilmiyordum.")),
    soz("hasan", _t("O {buyu} dediğin şeyi kimseye gösterme, evlat.")),
    soz("hasan", _t("On iki yıl önce bunun için insan astılar.")),
    soz("hasan", _t("Ahırı da kimseye anlatmadım. Anlatmam da.")),
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "yer_koy_meydani" },
    m(_t("Ertesi gün meydandan geçerken, yanından geçtiğim her kapının önünde konuşmalar kesiliyor, başlar öbür yana dönüyordu.")),
    m(_t("Pınarın taşına yeni bir ferman çakılmıştı; altında, kırmızı mumdan, yine aynı mühür.")),
    soz("ayse", _t("Dikkat et. Herkes Hasan kadar dilini tutmaz.")),
  ] },

  /** Kurtlar nereden geliyor: kaya yarığında donmuş karaca (yan hikâye). Sonuç anlatıcının değil, Zehra'nın. */
  karaca: { id: "karaca", beats: [
    { t: "ses", layers: [{ id: "koru", vol: 0.7 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_koru" },
    m(_t("İzleri koru boyunca, devrik ağaçların arasından sürdüm; sonunda korunun kuzey ucunda, eski bir kaya yarığının ağzına çıktılar.")),
    { t: "tek", id: "kurt_uzak", vol: 0.5 },
    { t: "incele", prompt: _t("Yarığın ağzında, otların arasında bir şey yatıyor."), spots: [
      { x: 0.45, y: 0.68, label: _t("Karaca"), text: _t("Bir karaca; yazın ortasında, gözleri açık donup kalmış, kahverengi tüylerini beyaz bir kırağı tutmuş.") },
      { x: 0.72, y: 0.48, label: _t("Yarık"), text: _t("Yarıktan yüzüme kış gibi soğuk bir hava esiyor, derinlerden de kulağımın dibinde değil, göğsümde duyduğum bir uğultu geliyor.") },
      { x: 0.24, y: 0.58, label: _t("İzler"), text: _t("Kurt izleri karacanın toynak izlerinin tam üstüne basıyor; onun peşinden, adım adım, buraya kadar inmişler.") },
    ] },
    m(_t("Karacanın yanına çöküp elimi boynuna koydum; kırağı, gölgemin üstüne düştüğü yerde daha kalındı.")),
    m(_t("Onu kucaklayıp sırtıma aldım ve Zehra'nın evine doğru yürümeye başladım; bunu anlayacak biri varsa, o Zehra'ydı.")),
  ] },

  /** Donmuş karacayı Zehra'ya anlatınca: kurtlar soğuğun peşinden iner; sürünün başı Akyele. Zehra bildiğinin yarısını söyler. */
  akyele_haber: { id: "akyele_haber", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_iz" },
    soz("zehra", _t("Yazın donmuş bir karaca, öyle mi?")),
    m(_t("Uzun süre sustu; konuşmaya hazırlanır gibi bir nefes aldı, sonra gözü bir an ellerime kaydı ve nefesini geri verdi.")),
    soz("zehra", _t("Kurtlar soğuğun peşinden iner. Soğuk nereye giderse onlar da oraya.")),
    soz("zehra", _t("Sürüyü Akyele dediğimiz yaşlı bir dişi yönetiyor. Boynunda beyaz bir yele var.")),
    soz("zehra", _t("O düşerse sürü dağılır. Yoksa her gece yenisi gelir.")),
  ] },

  /** Sürünün başı: Akyele düşer; inin dibinde sönmemiş bir kor. Avucumda ısınır, sonra soğur. */
  suru_basi: { id: "suru_basi", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.35 }, { id: "muzik_orman", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_suru_basi" },
    m(_t("Akyele sonunda düştü; beyaz yelesi, ayaklarının altındaki karın üstüne yayılıp onunla bir oldu.")),
    m(_t("Yazın ortasında, kar.")),
    m(_t("Sürü başsız kalınca kuzeye kaçtı; bir süre dağların arasından ulumaları geldi, sonra onlar da birer birer sustu.")),
    { t: "tek", id: "kurt_uzak", vol: 0.45 },
    { t: "incele", prompt: _t("İnin dibinde, karın altından bir şey parlıyor."), spots: [
      { x: 0.52, y: 0.64, label: _t("Kor"), text: _t("Karın içinde, sönmemiş bir kor duruyor; avucuma aldığımda sıcaklığı parmaklarıma yayıldı, ama yakmadı.") },
    ] },
    m(_t("Annemin yaprağının kenarındaki çizimin ta kendisiydi: ortası parlayan, yuvarlak bir taş.")),
    m(_t("Avucumda bir süre ısındı, öyle ki parmaklarımın arasından ışığı sızdı; sonra, ben avucumu kapatıp açana dek, bir çakıl taşı gibi soğuyuverdi.")),
    m(_t("Elim ilk kez sıcaktı.")),
  ] },

  /** Annenin mektubu: bölüm sonu. Zehra'nın sırrı (kucakta bir çocuk), mühürlü mektup; son satırın mürekkebi taze.
   *  "Aramızda" satırını oyuncu başkası sanır; asıl anlamı Bölüm 4'te açılır (docs/hikaye-omurgasi.md). */
  mektup: { id: "mektup", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_mektup" },
    m(_t("Sabah kapıyı açtığımda eşikte Zehra'yı buldum; elinde, kenarları sararmış, mühürlü bir mektup tutuyordu.")),
    soz("zehra", _t("Bunu da annen bıraktı. \"Ateşi öğrendiğinde ver,\" dedi.")),
    soz("zehra", _t("Bir şey daha var. Esme söylemememi istedi. Ama senin hakkın.")),
    soz("zehra", _t("Annen buraya yalnız gelmemişti. Kucağında bir çocuk vardı. Yedi yaşında, hasta.")),
    { t: "bekle", ms: 900 },
    soz("zehra", _t("O kış yaylada kuzular dondu. Hasan unutmadı.")),
    m(_t("Hiçbir şey hatırlamıyordum, ne bu köyü ne Zehra'yı; aklımda kalan tek şey annemin buz gibi elleriydi.")),
    m(_t("Mumun üstüne küçük bir terazi basılmıştı, Ölçerlerin işareti; başparmağımla bastırıp kırdım.")),
    anne(_t("Isıyı çeken biri var. Kuzeyde değil, aramızda.")),
    anne(_t("Karaçam'daki tüccar Selim'e git. Kimin için çalıştığını o bilir.")),
    m(_t("Kâğıt yılların ağırlığıyla sararmıştı, ama son satırın mürekkebi parlak ve tazeydi.")),
    m(_t("Biri o satırı geçen kış eklemişti, annemin eliyle.")),
    soz("zehra", _t("Sayımcı yarın sabah burada. Esme yolu açık tutacak. Git.")),
    soz("zehra", _t("Yolun açık olsun. Taşpınar seni bir kez unuttu. İkinci kez unutmaz.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 1 sona erdi"), sub: _t("Sırada: Karaçam") },
  ] },

  /* ================= Bölüm 2: Karaçam ================= */

  /** Varış: yazın ortasında kar, kürklü insanlar, ısı çeken taşlar. Hancı Yaren Selim'i gösterir. */
  k_varis: { id: "k_varis", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 2"), sub: _t("Karaçam") },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "carsi", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_varis" },
    m(_t("Karaçam'ın kapısından girerken nefesim buğulandı.")),
    m(_t("Yazın ortası. Ama yolun kenarında kar var.")),
    { t: "incele", prompt: _t("Kapının önü kalabalık."), spots: [
      { x: 0.86, y: 0.82, label: _t("Kürkler"), text: _t("Herkes kürk giymiş. Bir çocuk ellerini koltuk altına sokmuş, titriyor.") },
      { x: 0.14, y: 0.8, label: _t("Araba"), text: _t("Kervan arabalarında hasır sepetler. Sepetlerin arasından turuncu bir ışık sızıyor.") },
      { x: 0.42, y: 0.72, label: _t("Kar"), text: _t("Kar, şehrin içine doğru kalınlaşıyor. Soğuk dışarıdan değil, içeriden geliyor.") },
    ] },
    { t: "ses", layers: [{ id: "carsi", vol: 0.9 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam" },
    m(_t("Çarşıda kehribar renginde taşlar satılıyor. Yanlarından geçince elim ısınıyor.")),
    m(_t("Bir sepet taş, bir yük odundan pahalı. Yine de herkes alıyor.")),
    { t: "gorsel", art: "yer_karacam_han" },
    m(_t("Han kapısında bir kadın sazını akort ediyordu. Parmak uçları beyaz bir tozla kaplı.")),
    m(_t("Kapının pervazına Taşpınar'daki fermanın aynısı çakılmış. Aynı mühür.")),
    soz("yaren", _t("Yolcu, kuzeyden mi geldin? Yok… kuzeyden gelen kalmadı zaten.")),
    soz("sen", _t("Selim adında bir tüccar arıyorum.")),
    soz("yaren", _t("Selim mi? Çarşının en sıcak dükkânı onunki.")),
    soz("yaren", _t("Ama sorulardan hoşlanmaz. Ben de sormam; o yüzden iyi anlaşırız.")),
  ] },

  /** Selim'in dükkânı: "Ölçer" kelimesi yasak; taşlar ısı tutmuyor, çekiyor; kar tanesi mührü. */
  k_muhur: { id: "k_muhur", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    m(_t("Selim'in tezgâhının önünde kar erimiş. Dükkânın içi sıcak.")),
    soz("sen", _t("Annemi arıyorum. On iki yıl önce buraya geldi. Bir Ölçerdi.")),
    soz("selim", _t("Sus! Burada o kelimeyi yüksek sesle söyleme.")),
    soz("selim", _t("Tanımam. Kimseyi tanımam. Taş mı alacaksın? Almayacaksan yolu kapatma.")),
    { t: "ses", layers: [{ id: "carsi", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_k_muhur" },
    m(_t("Arkadaki sandığa bir sepet taş taşıdı. Bir taş yere düştü; eğilip aldım.")),
    { t: "incele", prompt: _t("Taş avucumda. Tezgâhta bir mum yanıyor."), spots: [
      { x: 0.3, y: 0.66, label: _t("Taş"), text: _t("Sıcak. Ama avucumu ısıtmıyor; avucumdan bir şey çekiyor.") },
      { x: 0.77, y: 0.58, label: _t("Mum"), text: _t("Mumun alevi dik yanmıyor. Taşlara doğru eğiliyor.") },
      { x: 0.57, y: 0.45, label: _t("Mühür"), text: _t("Sandığın üstünde lacivert bir mühür: bir kar tanesi. Ayazkale'nin mührü.") },
    ] },
    m(_t("Taşı sandığa bıraktım. Avucum bıraktıktan sonra da üşüdü.")),
    m(_t("Mektuptaki satır aklıma geldi. Annemin eliyle, taze mürekkeple:")),
    anne(_t("Isıyı çeken biri var. Kuzeyde değil, aramızda.")),
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", _t("Bir şey diyeceğim. Sonra hiç konuşmadık.")),
    soz("selim", _t("Her gece bir arabamı soyuyorlar. Hep dolu olanı.")),
    soz("selim", _t("Haydutlar hangisinin dolu olduğunu nereden biliyor? Bunu bulursan, sorularını konuşuruz.")),
    soz("selim", _t("Hanın sazına kulak ver. Yaren her kervanın ne taşıdığını bilir. Bildiğini de söylemez.")),
  ] },

  /** Hanın sazı (Bölüm 2 ara görevi): Yaren kuzeye mektup taşır; adımı duyunca teli kopar. Yanlış iz: tebeşir tozu. */
  k_saz: { id: "k_saz", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.35 }, { id: "carsi", vol: 0.15 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m(_t("Akşam han doldu. Yaren ocağın yanında çaldı; kervancılar sustu.")),
    m(_t("Kuzeyin türküsüydü. Karın, donan bir gölün, dönmeyen birinin türküsü.")),
    soz("yaren", _t("Beğendin mi? Kuzeyden öğrendim. Oraya mektup taşırım; kimin olduğunu sormam.")),
    soz("sen", _t("Ayazkale'ye mi?")),
    soz("yaren", _t("Kar geçidinin bu yanına kadar. Ötesine kimse geçmez. Adın neydi senin?")),
    soz("sen", "{ad}."),
    m(_t("Tel koptu. Ses bütün hana çınladı.")),
    soz("yaren", _t("Eski tel. Olur böyle.")),
    m(_t("Yeni teli takarken parmakları titriyordu. Parmak uçları yine beyazdı.")),
    m(_t("Gece avluda arabaları kollayacaktım. Selim öyle istemişti. Artık ben de istiyordum.")),
  ] },

  /** İşaretli arabalar (gece, inceleme): dolu arabalarda tebeşir çarpı; işareti koyan handan çıkmış. */
  tebesir: { id: "tebesir", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.55 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m(_t("Gece hanın avlusunda, arabaların arasında bekledim.")),
    m(_t("Develer uyuyor. Bekçi kapının dibinde horluyor.")),
    { t: "incele", prompt: _t("Yarın yola çıkacak arabalar burada."), spots: [
      { x: 0.88, y: 0.88, label: _t("Araba"), text: _t("Bu araba dolu. Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı.") },
      { x: 0.4, y: 0.62, label: _t("Kapı"), text: _t("Ahır kapısının dibinde tebeşir tozu. Ayak izleri hanın içine gidiyor.") },
      { x: 0.8, y: 0.47, label: _t("Balkon"), text: _t("Han balkonunda bir mum hâlâ yanıyor. Biri avluyu seyrediyor. Yanında bir sazın sapı.") },
    ] },
    m(_t("Balkondaki mum söndü. Kapanan kapının arkasından tek bir tel tınladı.")),
    { t: "bekle", ms: 900 },
    { t: "ses", layers: [{ id: "carsi", vol: 0.4 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", _t("Tebeşir mi? Hanın içinden?")),
    soz("selim", _t("İşaretleri silmeyeceğiz. Bırak gelsinler. Kervan yarın gece çıkıyor.")),
    soz("selim", _t("Sen de işaretli arabada ol.")),
  ] },

  /** Kervan yolu, savaştan önce (bir kez): işaretli arabanın içinde, taşların ışığında bekleyiş. */
  kervan_once: { id: "kervan_once", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "gece", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_yol", gece: true },
    m(_t("Kervan şehirden çıktı. Tekerlekler karda gıcırdıyor.")),
    m(_t("İşaretli araba en arkada. Ben içindeyim, sepetlerin arasında.")),
    m(_t("Taşların ışığı yüzüme vuruyor. Sıcak değil; üşütüyor.")),
    { t: "bekle", ms: 1000 },
    m(_t("Yolun kenarında bir ıslık. Sonra bir tane daha."), true),
    soz("sen", _t("Geldiler.")),
  ] },

  /** Kervandan sonra: haydutun heybesindeki not; Selim annesini anlatır, sarnıcı gösterir. */
  k_selim: { id: "k_selim", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_yol", gece: true },
    m(_t("Haydutlardan biri kaçarken heybesini düşürdü.")),
    m(_t("İçinde kor taşları ve katlanmış bir kâğıt.")),
    m(_t("\"Kuzeye. Kayhan Bey'in adamlarına.\""), true),
    { t: "ses", layers: [{ id: "carsi", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", _t("Kayhan Bey. Ayazkale'nin beyi. Taşları ona satıyorum.")),
    soz("selim", _t("Meğer kendi malını geri çaldırıyormuş.")),
    m(_t("Uzun süre sustu. Sonra sesini alçalttı.")),
    soz("selim", _t("Annen on iki yıl önce tezgâhıma bir taş koydu. Mumu yanına tuttu.")),
    soz("selim", _t("\"Bunlar ısıyı yerden çalıyor,\" dedi. Bir hafta sonra kayboldu.")),
    soz("selim", _t("Yalnız değildi. Yanında saraydan biri vardı. Uzun kaftanlı. Konuşan hep oydu.")),
    m(_t("Sormak istedim. Selim tezgâhın örtüsünü çekti; dükkân kapanmıştı.")),
    soz("selim", _t("Şehrin altında eski bir sarnıç var. Ölçerlerden biri hâlâ orada saklanıyor.")),
    soz("selim", _t("Suyun sesini takip et.")),
  ] },

  /** Sarnıç: karanlıkta su damlasını izleme (oynanır); Usta Derya, SU sayfası. */
  k_derya: { id: "k_derya", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.15 }] },
    { t: "gorsel", art: null },
    m(_t("Sarnıcın merdivenleri suya iniyor. Mumum ilk basamakta söndü.")),
    m(_t("Karanlık. Bir yerlerden su damlıyor.")),
    { t: "sis", tur: "damla" },
    { t: "ses", layers: [{ id: "dere", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m(_t("Kemerlerin dibinde bir mum yanıyor. Yanında yaşlı bir kadın.")),
    soz("derya", _t("Kimsin? Seni Selim mi gönderdi?")),
    m(_t("Annemin defterini açıp gösterdim. Kadının elleri titredi.")),
    soz("derya", _t("Bu el yazısını tanırım.")),
    m(_t("Ağladı. Sonra defterin boş bir sayfasına yazmaya başladı.")),
    soz("derya", _t("Annen bana suyu öğretmişti. Şimdi sıra sende.")),
    anne(_t("Su ısıyı emer, taşır ve geri verir.")),
    m(_t("Defterime yeni bir sayfa eklendi: SU.")),
    soz("derya", _t("Isı Loncası çocuklara on iki yaşında bir kalıp dövmesi yapar. Kalıp güç verir; gücü Büyük Ocak'tan çeker.")),
    soz("derya", _t("Sen dövmesizsin. Annen seni bu yüzden sakladı. Lonca dövmesizi hesapta tutamaz.")),
    soz("derya", _t("Ellerin. Ver bakayım.")),
    m(_t("Ellerimi tuttu. Zehra gibi; bir şey arar gibi. Sonra bıraktı.")),
    soz("derya", _t("Yarın gel. Sana annenin hesabını anlatacağım. Bir kısmını.")),
  ] },

  /** Derya'nın hesabı (Bölüm 2 ara görevi): Büyük Ocak'ın hesabını iki kişi yazdı; biri annemdi. Kim olduğunu söylemez. */
  k_hesap: { id: "k_hesap", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m(_t("Derya sarnıcın duvarına tebeşirle bir terazi çizdi. Bir kefeye kış, bir kefeye yaz.")),
    soz("derya", _t("Lonca'nın Büyük Ocak'ı yoktan ısı üretmez. Bir yerden alır.")),
    soz("derya", _t("Nereden aldığını bilen iki kişi vardı. Hesabı onlar yazdı.")),
    soz("sen", _t("Kimler?")),
    soz("derya", _t("Biri annendi.")),
    { t: "bekle", ms: 1000 },
    m(_t("Suyun sesi bir an kesildi sandım. Kesilen benim nefesimdi.")),
    soz("sen", _t("Öbürü?")),
    soz("derya", _t("Lonca'nın deposunda kayıt defteri var. Getir. Kendin gör. Benden duyarsan inanmazsın.")),
    m(_t("Tebeşir terazinin ortasında kırıldı. Derya parçaları toplamadı.")),
  ] },

  /** Loncanın defteri: kayıtları annem tutmuş; en altta başka bir el. Bölüm sonu. */
  k_defter: { id: "k_defter", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_k_defter" },
    m(_t("Loncanın kayıt defteri. Ay ay, sepet sepet.")),
    m(_t("Kaç sepet boş gitti, kaç sepet dolu döndü.")),
    { t: "incele", prompt: _t("Son sayfalar."), spots: [
      { x: 0.3, y: 0.17, label: _t("Yazı"), text: _t("Satırların yazısı birden değişiyor. Eğik, sık. Annemin el yazısı.") },
      { x: 0.8, y: 0.17, label: _t("Tarih"), text: _t("Son kayıt geçen aydan.") },
      { x: 0.5, y: 0.42, label: _t("Çizim"), text: _t("Kenara iliştirilmiş bir çizim: Karaçam'ın çarşısı. Sanki biri onu ezberden çizmiş.") },
    ] },
    m(_t("Bu kayıtları annem tutmuş. Geçen aya kadar.")),
    m(_t("En altta başka bir el, başka bir mürekkep:")),
    m(_t("\"Ölçer L. Soğuk Ocak'ta çalıştırılıyor. Kaçarsa taş akışı durur.\""), true),
    m(_t("Altında bir mühür. Terazinin üstünde bir alev. Taşpınar'ın pınarındaki mühür.")),
    m(_t("Annemin satırlarıyla Vezir Sungur'un mührü aynı sayfada. Yan yana. On iki yıldır.")),
    { t: "bekle", ms: 900 },
    m(_t("On iki yıl öldüğünü sandım.")),
    m(_t("Annem yaşıyor. Kuzeyde, Ayazkale'de."), true),
    { t: "gorsel", art: "hikaye_k_derya" },
    soz("derya", _t("Sana söylediğim gibi. Hesabı iki kişi yazdı.")),
    soz("sen", _t("Neden dönmedi? On iki yıl. Bir mektup bile.")),
    soz("derya", _t("Bunu ona sor. Ben yalnız suyun sesini bilirim.")),
    soz("derya", _t("Geçit karla kapalı. Ama kar kurtlarından korkmuyorsan yol var.")),
    soz("derya", _t("Bir de geçidin ağzında Kayhan'ın gümrükçüsü var. Loncanın beratı olmadan geçeni geri çevirmez; donmaya bırakır.")),
    soz("derya", _t("Berat ucuz değil. Selim'e git; parayı nasıl çoğaltacağını o bilir.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 2 sona erdi"), sub: _t("Sırada: Ayazkale") },
  ] },

  /* ================= Bölüm 3: Ayazkale ================= */

  /** Kar geçidi, savaştan önce (bir kez): donmuş kervan; tekerlekte aynı tebeşir çarpı; uluma. */
  gecit_once: { id: "gecit_once", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 3"), sub: _t("Ayazkale") },
    { t: "ses", layers: [{ id: "kar", vol: 0.85 }] },
    { t: "gorsel", art: "yer_ayaz_gecit" },
    m(_t("Geçidin yolu karla kapanmış. Rüzgâr yüzümü bıçak gibi kesiyor.")),
    m(_t("Yolun ortasında bir kervan. Arabalar yerinde, atlar yerinde. Hepsi donmuş.")),
    { t: "incele", prompt: _t("Donmuş kervan."), spots: [
      { x: 0.16, y: 0.64, label: _t("Araba"), text: _t("Arabalar kor taşıyla dolu. Taşların ışığı sönmüş; hepsi buz gibi.") },
      { x: 0.84, y: 0.76, label: _t("Tekerlek"), text: _t("Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı.") },
      { x: 0.52, y: 0.5, label: _t("İzler"), text: _t("Arabaların arasında iri pençe izleri. Kar kurtları. İzler taze.") },
    ] },
    m(_t("Karaçam'daki işaretin aynısı. Bu arabayı da biri seçmiş.")),
    { t: "tek", id: "harabe_uluma", vol: 0.8 },
    m(_t("Uluma geçidin iki yanından geldi."), true),
    soz("sen", _t("Ateşim varsa, şimdi yakmalıyım.")),
  ] },

  /** Geçidin tepesi: Ayazkale; tek tüten baca mutfağınki. */
  a_gecit: { id: "a_gecit", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.6 }] },
    { t: "gorsel", art: "hikaye_a_gecit" },
    m(_t("Son kurt karın içine çekildi. Nefesim ciğerlerimi yakıyor.")),
    m(_t("Geçidin tepesine tırmandım.")),
    { t: "gorsel", art: "yer_ayazkale" },
    m(_t("Ayazkale. Buza gömülü surlar.")),
    m(_t("Ortada bir kule. Tepesinden mavi bir soğuk sızıyor.")),
    m(_t("Göğe doğru değil. Aşağı doğru, kalenin içine akıyor.")),
    m(_t("Kalenin bacalarından duman çıkmıyor. Bir tanesi hariç.")),
    m(_t("Mutfağın bacası. Bu kalede sıcak bir yer varsa, orası."), true),
  ] },

  /** Mutfak: yamak olarak üç saat; ocağın başında kırağı; yarısı yanmış mektup ve saz çizimi; Gülizar konuşur. */
  a_iceride: { id: "a_iceride", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ayaz_mutfak" },
    m(_t("Üç saat odun taşıdım, ocak yaktım, sustum.")),
    m(_t("Kimse bir aşçı yamağının yüzüne bakmıyor.")),
    { t: "incele", prompt: _t("Gülizar ocağın başından ayrılınca etrafa baktım."), spots: [
      { x: 0.5, y: 0.6, label: _t("Ocak"), text: _t("Ocak gürül gürül yanıyor. Ama kazanın kenarında kırağı var.") },
      { x: 0.86, y: 0.42, label: _t("Duvar"), text: _t("Duvarda bir çatlak. Kulenin olduğu yandan ince bir soğuk akıyor.") },
      { x: 0.16, y: 0.74, label: _t("Kâğıt"), text: _t("Ocağın ağzında yarısı yanmış bir mektup: \"Karaçam hanından. Bu ay üç dolu araba.\" Altında küçük bir saz çizimi.") },
    ] },
    m(_t("Saz. Han kapısında akort edilen o saz.")),
    { t: "gorsel", art: "hikaye_a_iceride" },
    soz("gulizar", _t("Yeterince gördün. Kapıyı kapa.")),
    soz("gulizar", _t("Kulede bir kadın var. On iki yıldır.")),
    soz("gulizar", _t("Geceleri duvarlara formül yazıyor. Muhafızlar siliyor; o yine yazıyor.")),
    soz("gulizar", _t("Kardeşim geçitte dondu. Kayhan'ın ocağı yüzünden.")),
    soz("gulizar", _t("Bu gece beyin sofrasına Ardıç'tan bir konuk geliyor. Sofraya sen taşıyacaksın.")),
    soz("gulizar", _t("Yamağın yüzüne kimse bakmaz. Kulağına da bakmazlar.")),
  ] },

  /** Beyin sofrası (Bölüm 3, yeni): Sungur'un elçisi "çocuğu" istiyor; büyük seçim: mektubu al (finalde kanıt, Gülizar bedel öder) ya da sus. */
  a_sofra: { id: "a_sofra", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.25 }, { id: "ruzgar", vol: 0.15 }] },
    { t: "gorsel", art: "hikaye_a_iceride", gece: true },
    m(_t("Kayhan Bey'in sofrası uzun ve soğuk. Mumlar yanıyor, alevleri hep aynı yana eğik.")),
    m(_t("Masanın başında Kayhan. Karşısında kürkü kar tanesi mühürlü bir adam: Ardıç'tan gelen elçi.")),
    { t: "incele", prompt: _t("Kadehleri doldururken baktım."), spots: [
      { x: 0.3, y: 0.6, label: _t("Kayhan'ın eli"), text: _t("Kayhan avucunda bir kor taşı çeviriyor. Parmakları mavi. Taşı bir an bile bırakmıyor.") },
      { x: 0.7, y: 0.62, label: _t("Kâğıt"), text: _t("Elçinin dirseğinin altında katlanmış bir kâğıt. Mührü terazinin üstünde bir alev.") },
      { x: 0.5, y: 0.3, label: _t("Mumlar"), text: _t("Bütün alevler kuleye doğru eğiliyor. Pencereler kapalı.") },
    ] },
    soz("elci", _t("Vezir teşekkür ediyor. Taşlar her ay dolu geliyor.")),
    soz("kayhan", _t("Ocak doldurur, ben taşırım. Teşekkürü taşlara etsin.")),
    soz("elci", _t("Bir şey daha. Ölçer'in çocuğu kuzeye geliyor. Karaçam'da, sarnıçta görülmüş.")),
    m(_t("Kadeh elimde durdu. Şarap taşmadı. Taşmasına az kalmıştı.")),
    soz("kayhan", _t("Ölçer'in kendisi bende. Çocuğu bana ne?")),
    soz("elci", _t("Vezir anneyi değil, çocuğu istiyor. Anne bir kilit. Çocuk bir hesap.")),
    m(_t("Hesap. Annemin defterinin ilk sayfasından beri bu kelime peşimde.")),
    { t: "sec", prompt: _t("Mektup elçinin dirseğinin altında."), secenekler: [
      { ad: _t("Kadehi devir, mektubu al."), flag: "sofra_mektup", sonra: [
        m(_t("Kadeh devrildi. Şarap masaya yayıldı; elçi küfredip ayağa fırladı.")),
        m(_t("Kâğıt önlüğümün içine kaydı. Kimse görmedi. Gülizar gördü.")),
        soz("gulizar", _t("Yamak beceriksiz, efendim. Bir daha olmaz.")),
        m(_t("Mutfakta mektubu açtım:")),
        m(_t("\"Dövmesiz çocukların ellerini yokla. En soğuk eller kimdeyse Ardıç'a gönder. Vezir'in emri.\""), true)] },
      { ad: _t("Sus, kadehi doldur."), flag: "sofra_sus", sonra: [
        m(_t("Kadehi doldurdum. Elçi mektubu katlayıp kürkünün içine koydu.")),
        m(_t("Her kelimeyi aklıma yazdım. Kâğıda değil.")),
        soz("gulizar", _t("İyi ettin. Yamak dinler, yamak susar."))] },
    ] },
    soz("gulizar", _t("Yarın sabah kapıya yardım kervanı geliyor. Kuleye çıkmadan önce onu gör.")),
  ] },

  /** Yardım kervanı (Bölüm 3 ara görevi): Sungur'un ocağından gelen taşlar donan bir köyü kurtarır. Okur Sungur'a hak verir. */
  a_kervan: { id: "a_kervan", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.45 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ayazkale" },
    m(_t("Sabah kale kapısına on araba geldi. Brandaların altından turuncu bir ışık.")),
    m(_t("Arabaların yanında bir bayrak. Terazinin üstünde bir alev. Sungur'un mührü.")),
    m(_t("Kalenin altındaki köyden insanlar geldi. Kucaklarında çocuklar, sırtlarında battaniyeler.")),
    { t: "incele", prompt: _t("Kervanın başı kalabalık."), spots: [
      { x: 0.3, y: 0.66, label: _t("Çocuk"), text: _t("Mavi dudaklı bir çocuk. Annesi avucuna bir taş koydu. Bir süre sonra çocuk ağladı. Ağlayabildi.") },
      { x: 0.66, y: 0.6, label: _t("Kervancı"), text: _t("Kervancı taşları tek tek dağıtıyor: \"Vezir'in hediyesi. Büyük Ocak'tan. Para istemez.\"") },
      { x: 0.5, y: 0.3, label: _t("Kule"), text: _t("Kulenin tepesinden mavi soğuk akmaya devam ediyor. Kervana doğru, aşağı.") },
    ] },
    m(_t("O çocuk bu kışı çıkaracaktı. Sungur'un ocağı sayesinde.")),
    m(_t("Ve o taşın ısısı bir yerden gelmişti. Taşpınar'ın kırağısı, Karaçam'ın karı.")),
    soz("gulizar", _t("Kardeşim bu kervanlardan birini sürerdi. İyi bir iş sanırdı.")),
    soz("gulizar", _t("Belki iyi bir iştir. Bilmiyorum.")),
    soz("gulizar", _t("Taşlar bu gece aşağı köyün her evinde olacak. Kurtlar da olacak.")),
  ] },

  /** Aşağı köy, savaştan önce (bir kez): taşlı evler, kırağı, köyün içinden uluma. */
  koy_once: { id: "koy_once", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.55 }] },
    { t: "gorsel", art: "yer_ayazkale", gece: true },
    m(_t("Köyün pencerelerinden ışık sızmıyor. Ama her eşiğin dibinde turuncu bir parıltı var: kervanın taşları.")),
    m(_t("Taşlı evlerin çevresinde kar kalınlaşmış. Duvarlar kırağı tutmuş.")),
    { t: "tek", id: "harabe_uluma", vol: 0.8 },
    m(_t("Uluma dağdan gelmedi. Köyün içinden geldi."), true),
    soz("sen", _t("Kapıları kapatın. Çocuklar içeride kalsın.")),
  ] },

  /** Aşağı köy (Bölüm 3, yeni): taşlar ısıtıyor ve kurt çağırıyor. Büyük seçim: taşları topla (bedeli ben öderim) ya da bırak (Sungur'un hesabı). */
  a_koy: { id: "a_koy", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ayazkale" },
    m(_t("Son kurt karın içine çekildi. Kadınlar kapıları araladı.")),
    { t: "eger", bayrak: "sofra_mektup", beats: [
      soz("gulizar", _t("Kayhan dün gece mutfağı aradı. Bir mektup aradı.")),
      m(_t("Gülizar'ın bileğinde mor bir iz vardı. Kolunu önlüğünün içine çekti.")),
    ] },
    { t: "incele", prompt: _t("Kervanda gördüğüm çocuğun evi."), spots: [
      { x: 0.3, y: 0.62, label: _t("Taş"), text: _t("Ocağın yanında kervanın taşı. Turuncu, sıcak görünüyor. Elimi yaklaştırınca elim soğudu.") },
      { x: 0.66, y: 0.58, label: _t("Çocuk"), text: _t("Mavi dudaklı çocuk. Bu gece dudakları pembe. Uyuyor.") },
      { x: 0.5, y: 0.82, label: _t("İzler"), text: _t("Kurtların izleri bu kapıda düğümleniyor. Taşpınar'da ağılın kapısında da öyleydi.") },
    ] },
    soz("gulizar", _t("Taşlar kalırsa çocuk bu kışı çıkarır. Kurtlar da her gece gelir.")),
    { t: "sec", prompt: _t("Taşlara ne yaparsın?"), secenekler: [
      { ad: _t("Taşları topla; bu geceyi ben ısıtırım."), flag: "koy_topla", sonra: [
        m(_t("Taşları evlerden tek tek topladım. Kadınlar yüzüme bakmadı.")),
        m(_t("Çocuğun yanına oturdum, avucumu açtım. Aldığımı verdim. Bu kez nereden aldığımı biliyordum.")),
        soz("gulizar", _t("Ya yarın? Sen gidince kim ısıtacak?"))] },
      { ad: _t("Taşlar kalsın; çocuk donmasın."), flag: "koy_birak", sonra: [
        soz("sen", _t("Bu kışı çıkarın. Kapılara ateş yakın, kurtlar ateşten korkar.")),
        m(_t("Annesi taşı çocuğun avucuna geri koydu. Taşın çevresindeki kırağı halkası bir parmak büyüdü.")),
        soz("gulizar", _t("Sungur da tam böyle düşünüyor. Bir kış daha."))] },
    ] },
    m(_t("Kule karanlığın içinde mavi mavi parlıyordu.")),
    soz("gulizar", _t("Yarın gece kilerin arkasına gel. Merdiveni göstereceğim.")),
  ] },

  /** Gizli merdiven (gece, inceleme): kulenin dibi, duvarlarda annenin formülleri, çentikler. */
  merdiven: { id: "merdiven", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: null },
    m(_t("Gece yarısı. Gülizar kilerin arkasındaki taşı itti.")),
    m(_t("Dar bir merdiven. Her basamakta biraz daha soğuk.")),
    { t: "gorsel", art: "yer_ayaz_kule" },
    { t: "incele", prompt: _t("Kulenin dibi. Muhafızlar yukarıda."), spots: [
      { x: 0.18, y: 0.4, label: _t("Satırlar"), text: _t("Duvara kazınmış satırlar. Silinmiş, üstüne yeniden yazılmış. Annemin el yazısı.") },
      { x: 0.5, y: 0.62, label: _t("Kapı"), text: _t("Ocak odasının kapısı. Aralığından mavi bir ışık ve derin bir uğultu geliyor.") },
      { x: 0.82, y: 0.42, label: _t("Çentikler"), text: _t("Bir duvarda çentikler. Günleri saymış. Saymaya çalıştım; bıraktım.") },
    ] },
    anne(_t("Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?")),
    m(_t("Yukarıdan ayak sesleri. Gülizar kolumu çekti.")),
    soz("gulizar", _t("Üç muhafız var. Yarın gece. Hazırlan.")),
  ] },

  /** Kuleye çıkış, savaştan önce (bir kez): yukarıdan tanıdık bir ezgi. */
  kule_once: { id: "kule_once", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ayaz_kule" },
    m(_t("Merdivenleri ikişer ikişer çıktım.")),
    m(_t("Yukarıdan bir ses geliyor. Biri alçak sesle bir ezgi mırıldanıyor.")),
    m(_t("Bu ezgiyi bilirim. Çocukken, uyumadan önce…"), true),
    { t: "bekle", ms: 1000 },
    m(_t("Merdivenin başında üç muhafız. Biri döndü.")),
    soz("sen", _t("Şimdi.")),
  ] },

  /** Annem: tanımaz, sonra defteri görür; "Neden?" sorusuna yarım cevap. Ders ve borç açıklaması a_gece'de. */
  a_anne: { id: "a_anne", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    m(_t("Kapının ardında, pencerenin önünde bir kadın duruyordu.")),
    m(_t("Arkası dönüktü. Saçında ak vardı. Benim hatırladığım kadında yoktu.")),
    soz("sen", _t("Anne?")),
    m(_t("Döndü. Yüzüme baktı; kapıdaki muhafıza bakar gibi.")),
    { t: "bekle", ms: 1000 },
    m(_t("Bu anı on iki yıl boyunca yüz kez kurdum. Hiçbirinde bana yabancı gibi bakmıyordu.")),
    m(_t("Defteri uzattım. Elim titremedi. Buna ben de şaştım.")),
    m(_t("Parmakları sayfanın yırtık köşesine gitti. Onu ben yırtmıştım, yedi yaşımda.")),
    soz("anne", "{ad}."),
    m(_t("Adımı soru gibi söylemedi. Özür gibi söyledi.")),
    m(_t("Elimi tuttu. Elleri buz gibiydi. Yangın gecesindeki gibi.")),
    soz("sen", _t("Neden?")),
    m(_t("On iki yılın bütün soruları o tek kelimeye sığdı.")),
    soz("anne", _t("Çünkü kolunda dövme yoktu. Bunu herkesten saklamam gerekiyordu.")),
    soz("anne", _t("Senden de.")),
    { t: "bekle", ms: 900 },
    m(_t("Defterime bir sayfa sıkıştırdı. Okumadım. Ona bakıyordum.")),
    soz("anne", _t("Bu gece burada kal. Sana anlatabildiğim kadarını anlatayım.")),
  ] },

  /** Annemle bir gece (Bölüm 3 ara görevi): AYAZ dersi; kilidin anlamı; "Defterdeki sesi dinleme." */
  a_gece: { id: "a_gece", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    m(_t("Gece kule sustu. Annem pencerenin buzuna parmağıyla bir terazi çizdi.")),
    soz("anne", _t("Ayaz bir madde değil. Isının yokluğu. Isıyı bir yerden çekersen başka yere gider.")),
    soz("sen", _t("Biliyorum. Üç kuzu öğretti.")),
    m(_t("Parmağı buzda durdu.")),
    soz("anne", _t("Defter sana yazıyor mu? Benim elimle?")),
    soz("sen", _t("\"Borç: üç kuzu.\" Sen yazmadın mı?")),
    soz("anne", _t("Ben yazdım. On iki yıl önce. O defter, o zamanki ben.")),
    soz("anne", _t("Defterdeki sesi dinleme. O kadın bir planın peşinde. Ben artık değilim.")),
    soz("sen", _t("Ne planı?")),
    m(_t("Cevap vermedi. Kapıya, ocağın uğultusuna baktı.")),
    soz("anne", _t("Büyük Ocak ısıyı gelecek yazlardan ödünç alıyor. Bu borcun faturası uzayan kış.")),
    soz("anne", _t("Kimse beni kaçırmadı. Kendimi buraya kilitledim. Kilit benim.")),
    soz("anne", _t("Önce Kayhan'ın ocağını susturalım. Kalanı Ardıç'ta. Söz.")),
    m(_t("On iki yıl beklemiştim. Bir söz daha bekleyebilirdim. Ama bu kez saydım.")),
  ] },

  /** Defterin sesi (Bölüm 3, yeni): kilidin hesabından sonra defter annemin eski eliyle yazar. Büyük seçim: anneme göster ya da sakla. */
  a_ses: { id: "a_ses", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_a_anne", gece: true },
    m(_t("Annem teraziye son ağırlığı koydu. Kefeler durdu.")),
    soz("anne", _t("Yarın Kayhan'ın ocağı susar. Kilit yerinde kalır.")),
    m(_t("Annem sandalyede uyudu, kalemi elinde. Ben uyuyamadım.")),
    m(_t("Defterim dizimin üstünde kendiliğinden açıldı. Bir sayfa ısındı.")),
    anne(_t("Kilidi açtırma. Kilit açılırsa hesap dağılır.")),
    anne(_t("Çocuğu Ardıç'a götür. Ocak'ın başına. Hesabın tamamı orada yazılacak.")),
    m(_t("Annemin eli. On iki yıl önceki eli. Sandalyede uyuyan kadının değil.")),
    m(_t("Elçinin sofrada söylediği kelime aklıma geldi. Defter kimin hesabını tutuyordu?")),
    { t: "sec", prompt: _t("Annem uyuyor. Sayfa açık."), secenekler: [
      { ad: _t("Annemi uyandır, sayfayı göster."), flag: "ds_anlat", sonra: [
        m(_t("Annem sayfayı okudu. Yüzü kâğıdın rengini aldı.")),
        soz("anne", _t("Bunu ben yazdım. Ama artık o kadın değilim. Bana gösterdin…")),
        m(_t("Cümlesini bitirmedi. Elimi tuttu. Bu kez elleri o kadar soğuk değildi."))] },
      { ad: _t("Sayfayı sakla, sesi dinle."), flag: "ds_sakla", sonra: [
        m(_t("Sayfayı katlayıp defterin arkasına sıkıştırdım.")),
        m(_t("Defter bir satır daha yazdı: \"Akıllı çocuk.\" Annemin eli. Ensem ürperdi.")),
        m(_t("Annem benden bir şey saklamıştı. Ben de ondan saklayabilirdim."))] },
    ] },
    m(_t("Sabah ocağın uğultusu kalenin taşlarındaydı. Kayhan bekliyordu."), true),
  ] },

  /** Soğuk Ocak, savaştan önce (bir kez): Kayhan ocağın başında. */
  ocak_once: { id: "ocak_once", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_a_ocak" },
    m(_t("Soğuk Ocak bir ocak değil. Taşlarla çevrili, mavi bir ışık.")),
    m(_t("Yaklaştıkça avuçlarımdaki sıcaklık çekiliyor. Nefesim donup yere düşüyor.")),
    soz("kayhan", _t("Demek mutfaktaki yamak sendin.")),
    soz("kayhan", _t("Bu ocak taşları doldurur, taşlar dört şehri ısıtır. Kapatırsan kim donar, biliyor musun?")),
    soz("anne", _t("Kimse donmayacak. Taşları dolduran yanını bozacağım. Kilit yerinde kalır.")),
    soz("kayhan", _t("Kilit mi? On iki yıldır benim ocağımın başında oturan bir tutsaktın, Ölçer.")),
    soz("anne", _t("Öyle sandın. Sen onu oyala.")),
  ] },

  /** Ocak susar, buzlar damlar; Kayhan'ın son sözleri; annem kalır, TOPRAK; bölüm sonu. */
  a_ocak: { id: "a_ocak", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_a_ocak" },
    m(_t("Mavi ışık titredi. Çatladı. Sustu.")),
    { t: "ses", layers: [] },
    { t: "bekle", ms: 1000 },
    m(_t("Bir ses duydum. Tıp. Sonra bir tane daha."), true),
    m(_t("Kalenin buzları damlıyor. On iki yıldır ilk kez.")),
    soz("kayhan", _t("Ben yalnızca taşıyıcıyım. Taşları Vezir Sungur alır.")),
    soz("kayhan", _t("On iki yıl önce Ardıç'ı yakan da onun ocağıydı. Sor annene; hesabını kim yazdı?")),
    m(_t("Annem gözlerini kaçırdı. Bunu ilk kez gördüm.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    { t: "eger", bayrak: "ds_anlat", beats: [
      soz("anne", _t("Defterin dün gece ne yazdığını biliyorum. Ona inanma. Bana inan.")),
    ], yoksa: [
      m(_t("Çantamdaki defter ağırdı. Sakladığım sayfa annemin gözünün önündeydi; görmedi.")),
    ] },
    soz("anne", _t("Ben burada kalacağım. Kilidi bırakamam. Nedenini Ardıç'ta anlayacaksın.")),
    soz("anne", _t("Sana toprağı vereyim. Toprak sabırlıdır; ısıyı derinde saklar.")),
    m(_t("Defterime yeni bir sayfa eklendi: TOPRAK.")),
    soz("anne", _t("Bir şey daha. Karaçam hanındaki kadın… Ona sırtını dönme.")),
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 3 sona erdi"), sub: _t("Sırada: Ardıç") },
  ] },

  /* ================= Bölüm 4: Ardıç ================= */

  /** Varış: is kokan başkent, yanık duvardaki adlar, sarayın üstünde titreyen hava. */
  d_varis: { id: "d_varis", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: _t("Bölüm 4"), sub: _t("Ardıç") },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "carsi", vol: 0.25 }] },
    { t: "gorsel", art: "yer_ardic" },
    m(_t("Ardıç'ın kapısında iki muhafız. Yüzüme baktılar, yüküme baktılar, geçirdiler.")),
    { t: "gorsel", art: "hikaye_d_varis" },
    m(_t("Şehir is kokuyor. On iki yıl geçmiş; koku gitmemiş.")),
    { t: "incele", prompt: _t("Yanık şehrin üstüne yenisi kurulmuş."), spots: [
      { x: 0.62, y: 0.22, label: _t("Saray"), text: _t("Sarayın kubbeleri. Bacalarından duman çıkmıyor; ama üstünde hava titriyor, sıcak gibi.") },
      { x: 0.16, y: 0.6, label: _t("Duvar"), text: _t("Yanık bir duvara kazınmış adlar. Asılan Ölçerler. Her adın yanında küçük bir terazi.") },
      { x: 0.5, y: 0.78, label: _t("Kül"), text: _t("Çocuklar küllerin arasında oynuyor. Küller hâlâ ılık.") },
    ] },
    m(_t("Kral yıllardır görülmemiş. Şehri Vezir Sungur yönetiyor.")),
    m(_t("Kül mahallesinde yaşlı bir kadın, Ölçerlerin çocuklarını soruyormuş.")),
  ] },

  /** Kül Ana: o gecenin anlatısı (geçmişe bakış, inceleme); ŞİMŞEK sayfası; gece bir saz. */
  d_kul: { id: "d_kul", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    m(_t("Yıkıntıların arasında yaşlı bir kadın ateş yakmış.")),
    soz("kulana", _t("Ölçer çocuğu. Gözlerin annene benziyor. Gel, otur.")),
    soz("kulana", _t("Sana o geceyi anlatayım.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.55 }] },
    { t: "gorsel", art: "hikaye_d_kul" },
    soz("kulana", _t("O gece gökten şimşek inmedi.")),
    soz("kulana", _t("Toprak yarıldı. Sarayın altından mavi bir ışık çıktı. Sonra her şey tutuştu.")),
    { t: "incele", prompt: _t("Kül Ana anlatırken o geceyi görür gibi oldum."), spots: [
      { x: 0.3, y: 0.42, label: _t("Ağaç"), text: _t("Şehre adını veren ardıç. Kökünden yanıyor; ateş yukarıdan değil, aşağıdan gelmiş.") },
      { x: 0.62, y: 0.62, label: _t("Koşanlar"), text: _t("Ellerinde kovalar, yangına doğru koşanlar. Ölçerler. Kaçmıyorlar; söndürmeye gidiyorlar.") },
    ] },
    soz("kulana", _t("Ölçerler yangını söndürmeye koştu. Sungur onları kundakçı diye astırdı.")),
    soz("kulana", _t("Ama yangını onlar söndürmedi. Bir kadın kucağında bir çocukla ateşin ortasına yürüdü.")),
    soz("kulana", _t("Yangın söndü. Çocuk buz gibiydi. Kadın onu kürküne sardı, kaçtı.")),
    m(_t("Yangının ortasında buz gibi eller. Annemin değil. Benimkiler."), true),
    { t: "bekle", ms: 1000 },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    soz("kulana", _t("Annen bu sayfayı bana bıraktı. \"Çocuğum gelirse ver,\" dedi.")),
    anne(_t("Şimşek en kolay yolu seçer: suyu, metali, ıslak teni.")),
    m(_t("Defterime yeni bir sayfa eklendi: ŞİMŞEK.")),
    { t: "bekle", ms: 900 },
    m(_t("O gece Kül mahallesinde bir saz çaldı.")),
    m(_t("Bu ezgiyi Karaçam'da, bir han kapısında duymuştum."), true),
  ] },

  /** Yüzleşme: arabaları Yaren işaretledi; kızı Sungur'un elinde. Avlunun yolunu gösterir. */
  yaren: { id: "yaren", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ardic_kul", gece: true },
    m(_t("Sesi takip ettim. Yıkık bir evin eşiğinde bir kadın oturuyor.")),
    m(_t("Saz kucağında. Parmaklarında tebeşir tozu.")),
    soz("sen", _t("Yaren.")),
    soz("yaren", _t("Karaçam'dan buraya kadar geldin demek.")),
    soz("sen", _t("Arabaları sen işaretledin. Mektupları sen yazdın.")),
    m(_t("Uzun süre sustu. Bir tel titredi, sustu.")),
    soz("yaren", _t("Kızım saray mutfağında. Sungur'un elinde. Yedi yaşındaydı aldıklarında.")),
    soz("yaren", _t("Her ay üç araba, bir mektup. Karşılığında bir tutam saç; yaşadığını bileyim diye.")),
    m(_t("Avucunu açtı. İçinde saç telleri, iple bağlanmış. Ay ay.")),
    soz("yaren", _t("Bu ay gelmedi.")),
    { t: "bekle", ms: 900 },
    soz("yaren", _t("Saray avlusundan dehlize bir kapı iner. Mutfağın yanından geçer. Yolu gösteririm.")),
    soz("yaren", _t("Ama muhafızların ne zaman değiştiğini bilmeden girme. Saray kâtibinin yeğeni çizelgeyi satar. Ucuz değil.")),
    soz("yaren", _t("Kızımı bulursan…")),
    m(_t("Cümlesini bitirmedi. Ben de sormadım.")),
  ] },

  /** Saray avlusu, savaştan önce (bir kez): damlardan; mutfağın ışığı yanık. */
  saray_once: { id: "saray_once", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.35 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_saray", gece: true },
    m(_t("Kül Ana'nın torunları damlarda önümden koştu. Ayakları kiremitlere hiç ses etmiyor.")),
    m(_t("Avlunun ortasında muhafızlar. Sağda mutfağın kapısı; ışığı yanık.")),
    soz("sen", _t("Önce muhafızlar.")),
  ] },

  /** Avlu: mutfakta Yaren'in kızı; dehlizin ağzı (inceleme): kırağı ama sıcak hava, içe eğilen alevler. */
  d_saray: { id: "d_saray", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_saray", gece: true },
    m(_t("Muhafızlar düştü. Mutfağın kapısını açtım.")),
    m(_t("Kazanların arasında bir kız çocuğu. Elleri una bulanmış, parmakları mor.")),
    soz("sen", _t("Annen seni bekliyor. Saz çalan bir kadın.")),
    m(_t("Cevap vermedi. Saçının ucundan bir tutam kesilmişti.")),
    m(_t("Onu Kül Ana'nın torunlarına verdim. Damlardan, annesine.")),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_d_saray" },
    m(_t("Avlunun dibinde, nöbetçilerin bile bakmadığı bir kapı.")),
    { t: "incele", prompt: _t("Dehlizin ağzı."), spots: [
      { x: 0.24, y: 0.45, label: _t("Kırağı"), text: _t("Taşlarda kırağı var. Ama yüzüme vuran hava sıcak.") },
      { x: 0.88, y: 0.55, label: _t("Meşale"), text: _t("Meşalenin alevi içeri doğru eğiliyor. Selim'in mumu gibi.") },
      { x: 0.5, y: 0.5, label: _t("Karanlık"), text: _t("İçeriden derin bir uğultu. Bütün ülkenin ısısı buraya akıyor.") },
    ] },
    m(_t("Taşpınar'ın kırağısı, Karaçam'ın karı, Ayazkale'nin buzu."), true),
    m(_t("Hepsinin ısısı buraya gelmiş.")),
  ] },

  /** Büyük Ocak, savaştan önce (bir kez): Sungur mottoyu kendine çevirir. */
  buyuk_once: { id: "buyuk_once", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m(_t("Dehlizin dibinde Büyük Ocak. Mavi bir girdap; ortası kor gibi yanıyor.")),
    m(_t("Başında uzun kaftanlı bir adam. Avuçları ocağa uzanmış, buz mavisi.")),
    soz("sungur", _t("Ölçerin çocuğu. Senin yüzünü on iki yıldır arıyorum.")),
    soz("sungur", _t("Annen de bir zamanlar buraya kadar gelmişti. Seni kucağında taşıyarak.")),
    soz("sungur", _t("Isı yok olmaz. Benim ocağıma gelir.")),
    soz("sungur", _t("Bedelini başkaları öder.")),
    soz("sen", _t("O ısı senin değil.")),
    soz("sungur", _t("Isı kimin ki? Toplayanın olur.")),
    { t: "bekle", ms: 800 },
  ] },

  /** Ocak'ın kalbi: Sungur yenilir ama Ocak kırılmaz; kırılırsa borç bir anda gelir. Nereye? Final e_final'de. */
  d_bahar: { id: "d_bahar", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }] },
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m(_t("Sungur dizlerinin üstüne çöktü. Muhafızları dehlizden kaçtı.")),
    m(_t("Ocak'a yürüdüm. Mavi girdap yüzüme vurdu. Kırmak için elimi kaldırdım.")),
    soz("sungur", _t("Kır. Kırarsan on iki yılın borcu bir anda gelir.")),
    soz("sungur", _t("Nereye geleceğini biliyor musun? Ocak hesabı en yakındaki açık hesaba yazar.")),
    m(_t("Elim havada kaldı. Kolumun içinde bir şey kıpırdadı. Ocak'ın uğultusuyla aynı anda.")),
    { t: "bekle", ms: 1200 },
    soz("sungur", _t("Gördün mü? Seni tanıyor.")),
    m(_t("Elimi indirdim. Ocak'ı kırmadım. Sungur'u Kül Ana'nın torunlarına bıraktım.")),
    m(_t("Dehlizden çıktığımda Ardıç'ın üstünde hava titriyordu. Kış bitmemişti."), true),
    m(_t("Defterimi açmam gerekiyordu. Annemin bana söyleyemediği her şey orada yazılıydı.")),
  ] },

  /* ================= Selim'in defteri: ticaretin yan hikâyesi ================= */

  /** Selim'in dersi: ucuz al, pahalı sat; ilk araba. */
  selim_ders: { id: "selim_ders", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.6 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", _t("Annen sana ısıyı öğretmiş. Ben de sana parayı öğreteyim; ikisi aynı kurala bakar.")),
    soz("selim", _t("Bir yerde bol olan şey ucuzdur. Az olduğu yere götürürsen değerlenir.")),
    m(_t("Peynir Taşpınar'da ucuz, Karaçam'da pahalı. Kumaş tam tersi.")),
    soz("selim", _t("Al şu arabayı. Tekeri gıcırdar ama yolu bilir.")),
    m(_t("Bir araba. Benim arabam."), true),
    soz("selim", _t("Bir şey daha: yükü tek başına yollama. Haydudun gözü korumasız arabadadır.")),
  ] },

  /** İlk yük: kârla dönen ilk kervan; izci öğüdü. */
  selim_ilk_yuk: { id: "selim_ilk_yuk", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.7 }] },
    { t: "gorsel", art: "yer_karacam" },
    m(_t("İlk kervanım kârla döndü. Avucumda bakırlar; sayıyorum, yeniden sayıyorum.")),
    soz("selim", _t("Gördün mü? Isı gibi: bir yerde birikir, bir yerde eksilir.")),
    soz("selim", _t("Ama yol her zaman sakin geçmez. Bir izci bul. Gözü olmayan kervan kördür.")),
  ] },

  /** Çoban taşı: ateş topunun dizisi burada öğrenilir (kıvılcımda anlatılmaz). */
  isaret_is_yayla: { id: "isaret_is_yayla", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.4 }] },
    { t: "gorsel", art: "yer_yayla" },
    m(_t("Hasan'ın çoban taşı. Yüzünde yanık bir iz var.")),
    m(_t("Parmağımı izin üstünde gezdirdim. İki işaretten oluşuyor.")),
    { t: "bekle", ms: 600 },
    m(_t("Önce Alev: ısıyı avucuma toplar.")),
    m(_t("Sonra Hilal: ısıyı tek bir hedefe gönderir.")),
    m(_t("Alev, sonra Hilal. Ateş topu."), true),
    soz("hasan", _t("Eski çobanlar kurdu böyle korkutmuş. Taşa bakıp öğrenmişler.")),
    m(_t("Diziyi defterimin büyüler sayfasına da yazdım. Savaşta kimse hatırlatmaz; aklımda tutacağım.")),
  ] },

  /** İlk dövme: Karaçam'da Dövmeci Tolga; Lonca kalıbının sınırı, kendi rününün yavaş yolu. */
  dovmeci_ilk: { id: "dovmeci_ilk", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m(_t("Dövmeci Tolga'nın dükkânı çarşının arka sokağında. Duvarda yüzlerce kalıp asılı.")),
    soz("tolga", _t("Lonca kalıbı ezberdir. Herkes aynı on iki işareti öğrenir. Çabuk güç verir.")),
    soz("sen", _t("Ya kalıbın yetmediği bir durum çıkarsa?")),
    soz("tolga", _t("O zaman ezberci çaresiz kalır. Kalıp düşünmez.")),
    m(_t("İğneyi koluma indirdi. Mürekkep soğuktu.")),
    soz("tolga", _t("Kendi rününü yazarsan onu da dövebilirim. Yavaş başlar, günle güçlenir. Borç yazmaz.")),
    soz("tolga", _t("Lonca kalıbı hızlıdır ama her gün dünyaya borç yazar. Hangisini yaptıracağın sana kalmış.")),
  ] },

  /** Kayıp kervan: Selim'in izcisiz kervanı soyulur; tekerlekte yine tebeşir. */
  kayip_kervan: { id: "kayip_kervan", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "carsi", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m(_t("Selim'in kendi kervanı dönmedi. İki gün sonra arabalar boş geldi.")),
    { t: "incele", prompt: _t("Boş arabalar hanın avlusunda."), spots: [
      { x: 0.88, y: 0.86, label: _t("Tekerlek"), text: _t("Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı. Yine.") },
      { x: 0.4, y: 0.62, label: _t("Sürücü"), text: _t("Sürücü kapının dibinde oturmuş. İzci tutmamışlar; ucuz olsun diye.") },
    ] },
    soz("selim", _t("Tek başına tüccar haydudun lokmasıdır.")),
    soz("selim", _t("Loncaya gir. Lonca kervanına kimse kolay dokunmaz; loncadan mal alan da ucuza alır.")),
    soz("selim", _t("Aidat yüz bakır. Kâtip deponun başında oturur.")),
  ] },

  /** Lonca kapısı: annenin adının yazıldığı deftere adın yazılır. */
  lonca_kapisi: { id: "lonca_kapisi", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m(_t("Isı Loncası'nın defterine adımı yazdılar.")),
    m(_t("Annemin adının yazıldığı deftere.")),
    m(_t("Kâtip mührü bastı. Kar tanesi değil; terazi."), true),
    soz("selim", _t("Artık pazarlık senin lehine. Bir de… kendi hanını düşün. Kervanların bir yerde dinlenmeli.")),
  ] },

  /** Kendi kervansarayın: ticaret hikâyesinin sonu. */
  kervansaray: { id: "kervansaray", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.5 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m(_t("Karaçam'ın doğu kapısında eski bir kervansaray. Artık benim.")),
    m(_t("Arabalarım avluda dinleniyor. Korumalarım sıcak çorba içiyor.")),
    soz("selim", _t("Annen ısının bir yere toplandığını söylerdi. Para da öyle.")),
    soz("selim", _t("Ama sen onu tutmadın; yola çıkardın. Haydutlar artık bu kapının kimin olduğunu biliyor.")),
  ] },
};
Object.assign(SCENES, TASPINAR_SCENES, YAN_SCENES);

/** Konuşanın görünen adı ve portresi: "sen" oyuncudur. */
export const SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  sen: { name: _t("Ben") },
  hasan: { name: _t("Hasan"), portrait: "portre_hasan" },
  ayse: { name: _t("Muhtar Esme"), portrait: "portre_ayse" },
  zehra: { name: _t("Şifacı Zehra"), portrait: "portre_zehra" },
  yaren: { name: _t("Hancı Yaren"), portrait: "portre_yaren" },
  selim: { name: _t("Tüccar Selim"), portrait: "portre_selim" },
  derya: { name: _t("Usta Derya"), portrait: "portre_derya" },
  gulizar: { name: _t("Aşçı Gülizar"), portrait: "portre_gulizar" },
  anne: { name: _t("Annem"), portrait: "portre_anne" },
  kayhan: { name: _t("Kayhan Bey") },
  kulana: { name: _t("Kül Ana"), portrait: "portre_kulana" },
  sungur: { name: _t("Vezir Sungur") },
  elci: { name: _t("Vezirin elçisi") },
  tolga: { name: _t("Dövmeci Tolga") },
  ...TASPINAR_SPEAKERS,
  ...YAN_SPEAKERS,
};

/** Sis oyunu: çan sesi hangi yandan gelir (0 sol, 1 sağ). Tohumdan, art arda aynı yan en çok iki kez. */
export function sisSides(seed: number, rounds = 3): (0 | 1)[] {
  const out: (0 | 1)[] = []; let a = (seed >>> 0) + 0x6d2b79f5;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32
  for (let i = 0; i < rounds; i++) {
    let side = (rnd() < 0.5 ? 0 : 1) as 0 | 1;
    if (i >= 2 && out[i - 1] === side && out[i - 2] === side) side = (1 - side) as 0 | 1;
    out.push(side);
  }
  return out;
}
/** Metindeki {ad} yerine oyuncunun adı. */
/** {ad} oyuncunun adı; {buyu} ilk büyüne verdiği ad (yoksa "ateş topu"): NPC'ler büyüyü senin adınla anar. */
export const fill = (text: string, name: string, buyu = _t("ateş topu")) => text.replace(/\{ad\}/g, name || _t("Yolcu")).replace(/\{buyu\}/g, buyu);
