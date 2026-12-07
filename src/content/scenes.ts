// Sahneler: hikâyenin büyük anları sinema gibi anlatılır (karanlık, şeritler, satır satır yazı, yavaş
// yakınlaşan görsel, sahnenin kendi sesi). Yalnız veri; oynatıcı ui/scene-view.ts. Yazım kuralları:
// docs/anlatim-rehberi.md. Metin birinci tekil şahıs ("ben"), kısa cümle, göster-anlatma.

/** Oyunun ana cümlesi: annenin defterindeki son cümle (ilk Ölçer Barlas'tan). Yalnız açılışta ve finalde duyulur. */
export const MOTTO = "Hiçbir şey yoktan çıkmaz, hiçbir şey yok olmaz. Birinin kazancı, başkasının kaybıdır.";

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
  | { t: "sec"; prompt: string; secenekler: { ad: string; flag: string; sonra: Beat[]; gerek?: string }[] }   // oyuncu seçer: flag kaydedilir, seçilenin beat'leri araya girer; gerek: bu hikâye bayrağı yoksa seçenek kapalı görünür
  | { t: "ad" }                                                       // oyuncunun adı sorulur
  | { t: "sis"; tur?: "damla" }                                       // sesi izleme (oynanır): sisin içinde çan, karanlık sarnıçta su damlası
  | { t: "baslik"; text: string; sub?: string };                      // bölüm kartı: karanlıkta büyük başlık
export interface Spot { x: number; y: number; label: string; text: string }   // x, y: görselin üstünde 0–1
export interface Scene { id: string; beats: Beat[] }

import { TASPINAR_SCENES, TASPINAR_SPEAKERS } from "./taspinar-sahne";
import { YAN_SCENES, YAN_SPEAKERS } from "./yan-hikaye";
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const anne = (text: string): Beat => ({ t: "metin", text, voice: "anne", center: true });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });

const ELIF_MEKTUP: Beat[] = [m("Taşpınar'dan bir kâğıt geldi. Elif yazmıştı: \"Beni ısıtan sendin. Kuzuları da hatırlıyorum. Bir kuzu sana ayırdım.\"")];
/** Bir kilometre taşının oynayacağı sahne: e_sonra, final seçimine göre ayrışır. */
export const sahneSec = (flags: Record<string, number>, id: string): string => {
  if (id !== "e_sonra") return id;
  return flags.final_yay !== undefined ? "e_sonra_yay" : flags.final_hesap !== undefined ? "e_sonra_hesap" : flags.final_ertele !== undefined ? "e_sonra_ertele" : id;
};
export const SCENES: Record<string, Scene> = {
  /** Soğuk açılış: defterin son cümlesi, yangın gecesi, dağdaki çoban, uzayan kış, dağ yolu. Sonunda sis.
   *  İpuçları (docs/hikaye-omurgasi.md): annemin yangın gecesi buz gibi elleri; "sen geldin geleli" uzayan dağ kışları; üç gündür iniyorum. */
  acilis: { id: "acilis", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.45 }] },
    { t: "gorsel", art: null },
    anne(MOTTO),
    { t: "bekle", ms: 900 },
    { t: "gorsel", art: "hikaye_defter" },
    m("Bu cümle annemin defterinin son dolu sayfasında. Altı boş, devamı gelecekmiş gibi."),
    m("Annem bir Ölçer'di. Ölçerler büyünün nasıl çalıştığını inceleyen bilginlerdi."),
    m("Ateşin neden yandığını, suyun neden donduğunu ölçerdi."),
    m("Ona göre büyü dua değildi. Hesaptı. Her hesabın bir ödeyeni vardı."),
    { t: "gorsel", art: "hikaye_yangin" },
    m("Yedi yaşındaydım. Başkent Ardıç bir gecede yandı."),
    m("O geceden aklımda yalnız annemin elleri kaldı. Yangının ortasında buz gibiydiler."),
    m("Sabah olunca yangını Ölçerlerin çıkardığını söylediler."),
    m("Defterlerini meydanlarda yaktılar. Kendilerini her yerde aradılar."),
    m("Annem beni dağda yaşlı bir keçi çobanına bıraktı. \"Kışı geçirince dönerim,\" dedi."),
    m("O kış bitmedi. Annem de dönmedi."),
    { t: "ses", layers: [{ id: "kar", vol: 0.4 }] },
    { t: "gorsel", art: "hikaye_kar" },
    m("Ölçerlerin yerini Isı Loncası aldı. Bugün büyüyü yalnız Lonca dağıtıyor."),
    m("Bu ülkede çocuklar on iki yaşında Lonca'ya götürülür, kollarına bir rün dövmesi yapılır."),
    m("Ateşi yakan, ocağı ısıtan o dövmedir. Dövmesi olmayanın büyüsü de yoktur."),
    m("Lonca'nın adamları dağa çıktığında çoban beni ahıra, keçilerin arasına sakladı. Nedenini hiç söylemedi."),
    m("Kolum bu yüzden boş. Elimde yalnız annemin defteri var."),
    m("Dağın kışları hep uzundu. Çoban \"Sen geldin geleli böyle,\" der, gülerdi."),
    m("Şimdi bütün ülkede kışlar uzuyor. İnsanlar ocaklarını harlıyor, evler ısınmıyor."),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }] },
    { t: "gorsel", art: "hikaye_yol" },
    m("Çoban bu bahar öldü. Eşyalarının arasından annemin bir mektubu çıktı."),
    m("On iki yıl önce, Taşpınar diye bir dağ köyünden yazılmış."),
    m("Annem oradaymış. Belki hâlâ biri onu hatırlıyordur."),
    m("Defteri, çobanın değneğini ve altı bakırı aldım. Üç gündür Taşpınar'a iniyorum."),
    m("Akşam oluyor. Sis çöküyor."),
    { t: "gorsel", art: null },
    { t: "sis" },
  ] },

  /** Hasan'la karşılaşma: ad sorulur, ilk gizem (kurt böyle avlanmaz), sabah kırağısı, "on iki yıl önce bir kış". */
  varis: { id: "varis", beats: [
    { t: "baslik", text: "Bölüm 1", sub: "Kıvılcım" },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.7 }] },
    { t: "gorsel", art: "hikaye_varis" },
    m("Sisin içinden bir fener çıkıyor. Arkasında yaşlı, uykusuz bir yüz."),
    soz("hasan", "Kim var orada? Yolcu musun, eşkıya mı?"),
    soz("sen", "Yolcuyum. Taşpınar'a iniyorum."),
    soz("hasan", "Bu sisle mi? Bu dağ gece yolcuyu yutar. Gel, ağılın yanında yer var."),
    soz("hasan", "Adın ne senin?"),
    { t: "ad" },
    soz("hasan", "{ad}… Buralı bir ad değil."),
    m("Feneri yüzüme kaldırdı. Bir şey hatırlamaya çalışır gibiydi. Sonra feneri indirdi."),
    soz("hasan", "Ne işin var Taşpınar'da?"),
    soz("sen", "Annemi arıyorum. On iki yıl önce kayboldu. Elimde bu köyden yazdığı bir mektup var."),
    soz("hasan", "Annen kimdi?"),
    soz("sen", "Bir Ölçer."),
    soz("hasan", "O adı köyde yüksek sesle söyleme. Ardıç yangınından beri Lonca Ölçer arıyor."),
    m("Gözü koluma kaydı. Yenim sıyrılmıştı."),
    soz("hasan", "Kolun boş. Dövmen yok mu?"),
    soz("sen", "Yok. Beni büyüten çoban Lonca'dan sakladı."),
    soz("hasan", "Dövmesiz biri ateş yakamaz, ocak ısıtamaz. Bu kışta zor. Kolunu örtülü tut."),
    soz("hasan", "Ben Hasan. Kusura bakma, üç gecedir gözüme uyku girmiyor."),
    soz("hasan", "Her gece sürüden bir kuzu eksiliyor. Köydekiler kurt diyor."),
    soz("hasan", "Otuz yıldır çobanım. Kurt böyle avlanmaz."),
    soz("sen", "Nasıl avlanmaz?"),
    soz("hasan", "Kurt yer, evlat. Benimkiler yenmiyor. Sabah buluyorum: ısırık yok, kan yok. Buz gibi, kaskatı."),
    { t: "ses", layers: [{ id: "gece", vol: 0.6 }, { id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "yer_yayla" },
    m("Ağılın duvarına sırtımı verip uyudum. Rüyamda yine annemin elleri vardı."),
    m("Hasan sabaha kadar fenerini söndürmedi."),
    m("Sabah ağılın kapısında kırağı vardı. Mevsimlerden yazdı."),
    { t: "incele", prompt: "Ağılın çevresine bakıyorum.", spots: [
      { x: 0.25, y: 0.7, label: "Çit", text: "Çitin bir direği kırık. Kırık yer dışarıdan değil, içeriden bükülmüş." },
      { x: 0.55, y: 0.78, label: "İz", text: "Toprakta bir iz var. Ne kurt ne köpek; basılan yer donmuş." },
      { x: 0.8, y: 0.55, label: "Kapı", text: "Kapının tahtasında kırağı. Gece sırtımı verdiğim taşların hemen yanında." },
    ] },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.6 }] },
    soz("hasan", "Bunu bir kez görmüştüm. On iki yıl önce, bir kış."),
    m("Devamını bekledim. Gelmedi."),
    soz("hasan", "Ben sürüyü bırakamam. Köye in, muhtar Ayşe'ye anlat. Belki seni dinler."),
    soz("hasan", "Anneni soracaksan da önce ona sor. Bu köyde olan biteni en iyi o bilir."),
  ] },

  /** Muhtar Ayşe: pınarda Lonca'nın fermanı; seni tanır gibi; fermanı söküp saklar. Gece ağılda beklemeni ister. */
  ayse: { id: "ayse", beats: [
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "hikaye_ilk_is" },
    m("Köy meydanında taştan bir pınar. Başında su dolduran kadınlar beni görünce sustu."),
    m("Pınarın taşına yeni bir kâğıt çakılmış. Altında Vezir Sungur'un mührü."),
    m("\"On iki yaşını geçmiş, dövmesi olmayan kim varsa Lonca'ya bildirilecek.\"", true),
    m("Kolumu farkında olmadan yenime çektim."),
    soz("ayse", "Yabancısın. Hasan mı gönderdi seni?"),
    soz("sen", "Her gece sürüden bir kuzu eksiliyor. Hasan, kurt böyle avlanmaz diyor."),
    soz("ayse", "Hasan yaşlandı. Kurt kurttur."),
    m("Sonra yüzüme baktı. Fermana baktı. Yine yüzüme."),
    soz("ayse", "Seni bir yerden tanıyor gibiyim."),
    { t: "sec", prompt: "Ayşe'ye ne dersin?", secenekler: [
      { ad: "Annemin izini arıyorum.", flag: "ay_durust", sonra: [soz("sen", "Annemin izini arıyorum. Mektubu buradan gönderilmiş."), soz("ayse", "Dürüst konuşuyorsun. Bu köyde nadir görülür.")] },
      { ad: "Kurtlar köyün derdi, bana bakma.", flag: "ay_sert", sonra: [soz("sen", "Kurtlar köyün derdi. Ben yalnızca haber getirdim."), soz("ayse", "Kaba konuşuyorsun. Ama haksız değilsin.")] },
      { ad: "Yardım edebilirim, ne gerekiyorsa söyle.", flag: "ay_yardim", sonra: [soz("sen", "Köyün neye ihtiyacı varsa söyle, yaparım."), soz("ayse", "Bunu çok kişi söyler. Bakalım yaparsın da.")] },
    ] },
    m("Bir şey diyecekti. Vazgeçti. Fermanı pınarın taşından söktü, katlayıp koynuna koydu."),
    soz("ayse", "Rüzgâr düşürmüş. Olur böyle şeyler."),
    soz("ayse", "Madem merak ettin, bu gece Hasan'la ağılda bekle. Kendi gözünle gör, sonra gel bana anlat."),
  ] },

  /** Ağılda nöbet: gece, uzaktan kurtlar, kuzu meler; fenerle ağılı incelersin. Kuzu donmuş; kurtlar içeri girmemiş. */
  donmus_kuzu: { id: "donmus_kuzu", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.6 }, { id: "ruzgar", vol: 0.3 }, { id: "muzik_orman", vol: 0.3 }] },
    { t: "gorsel", art: "yer_yayla", gece: true },
    m("Gece yarısı. Hasan'la ağılın taş duvarının dibinde bekliyoruz."),
    m("Fener söndü. Ay bulutların arkasında. Soğuk sırtımdan içeri işliyor."),
    { t: "bekle", ms: 900 },
    { t: "tek", id: "kurt_uzak", vol: 0.7 },
    soz("hasan", "Duydun mu? Geldiler."),
    m("Ağılın öbür ucunda koyunlar birden sustu. Sonra bir kuzu meledi. Bir kez."),
    m("Koştuğumuzda gölgeler kayalıklara doğru çoktan kaybolmuştu."),
    { t: "incele", prompt: "Feneri yaktım. Ağılın içine bakıyorum.", spots: [
      { x: 0.3, y: 0.68, label: "Kuzu", text: "Kuzu yerde. Ne diş izi var ne kan. Tüyleri kırağı tutmuş; buz gibi." },
      { x: 0.62, y: 0.74, label: "İzler", text: "Pençe izleri ağıla girmemiş. Duvarın dibine kadar gelip dönmüşler." },
      { x: 0.8, y: 0.5, label: "Duvar", text: "Duvarda kırağı. Kuzunun yattığı yerin öbür yüzünde biz oturuyorduk." },
    ] },
    soz("hasan", "Kurt kuzuyu yer. Dondurmaz."),
    m("Kuzuyu kucağıma aldım. Soğuğu avuçlarıma geçti ve bir süre çıkmadı."),
    soz("hasan", "İçeri de girmemişler. Bir şeyi bekleyip gitmişler."),
    soz("hasan", "İzler meradaki kayalıklara gidiyor. Yarın gece orada bekleyelim."),
  ] },

  /** Pusudan önce Hasan öğretir: rüzgâr, meşale, yüksek yer. Ardından plan senin. */
  pusu: { id: "pusu", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_suru" },
    m("Hasan beni meraya çıkardı. Kayalıkların dibinde, kuzunun yanındaki izlerin aynısı."),
    soz("hasan", "Kurt rüzgârı arkasına alır. Kokunu alırsa ya yaklaşmaz, ya da ansızın gelir."),
    soz("hasan", "Meşale yak ama elinde tutma. Kayaya dik; ışık onların gözünü alır."),
    soz("hasan", "Yüksek yere çık. Yukarıdan vuran, aşağıdan vurulandan uzun yaşar."),
    m("Nereden gireceğim, ne zaman bekleyeceğim, ne kuracağım: gerisi bana kaldı."),
  ] },

  /** Sürünün bekçisi: kaçan kurt dönüp bana bakar; kuzeyden uluma; "bir şeyin peşindeler"; Ayşe seni Zehra'ya yollar. */
  suru: { id: "suru", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "gece", vol: 0.5 }] },
    { t: "gorsel", art: "hikaye_suru", gece: true },
    m("Kurtlardan biri yere serildi. Öbürü yaralı, kayalıklara kaçtı."),
    m("Kayanın tepesinde durdu. Dönüp baktı. Hasan'a değil, bana."),
    m("Sonra dağın arkasından, kuzeyden bir uluma ona cevap verdi."),
    { t: "tek", id: "harabe_uluma", vol: 0.85 },
    { t: "bekle", ms: 700 },
    soz("hasan", "Bu kurtlar aç değil, evlat. Bir şeyin peşindeler."),
    soz("sen", "Neyin?"),
    soz("hasan", "Bilsem uyurdum."),
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "yer_koy_meydani" },
    m("Ertesi sabah köyde adım anılmaya başlamıştı. Muhtar Ayşe beni çağırttı."),
    soz("ayse", "On iki yıl önce buraya bir kadın geldi. Bir defteri vardı; seninkine benziyordu."),
    soz("ayse", "Gitmeden önce Şifacı Zehra'ya bir şey bıraktı. Git, ona sor."),
    soz("sen", "Kimdi o kadın?"),
    soz("ayse", "Bir kış kaldı, gitti. Köy onu unuttu. Sen de onu başkasına sorma."),
  ] },

  /** Annenin izi: Zehra avuçlarımı yoklar; sandık; soluk ATEŞ yaprağı, kenarda bir taş çizimi. Okunmuyor. */
  zehra: { id: "zehra", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_iz" },
    m("Zehra'nın evi yaylaya çıkan patikanın en ucunda. Kapıda kurumaya asılmış otlar."),
    soz("zehra", "Ayşe gönderdi seni. Biliyorum."),
    soz("zehra", "Yüzün ona benziyor. Gözlerin değil; bakışın."),
    m("Ellerimi tuttu, avuçlarımı çevirdi. Bir şifacı gibi değil, bir şey arar gibi."),
    soz("zehra", "Hep böyle soğuk mudur ellerin?"),
    soz("sen", "Dağda büyüdüm."),
    m("Cevap vermedi. İçeriden eski bir sandık çıkardı."),
    soz("zehra", "On iki yıl önce bir kış gecesi geldi. Yanında bu heybe vardı, bir de defter."),
    soz("zehra", "Bir yaprağı bıraktı. \"Çocuğum gelirse ona ver,\" dedi."),
    m("Annemin el yazısı. Ama mürekkep soluk, harfler seçilmiyor."),
    m("Kenarında küçük bir çizim: ortası parlayan, yuvarlak bir taş."),
    soz("zehra", "Yazıyı şimdi okuyamazsın. Isı görmeden açılmıyor."),
    soz("zehra", "Önce köyü tanı, köy seni tanısın. Zamanı gelince okursun."),
    m("Bir şey saklıyordu. On iki yıldır bekliyordum; birkaç gün daha bekleyebilirdim."),
  ] },

  /** İlk kıvılcım: ilk alevin sevinci; Elif'i ısıtırım; sabah ahırın duvarında üç kuzu. Defter annemin eliyle borcu yazar.
   *  Borcun kuralı sahnede anlatılmaz; sahneden sonra "Defterin kenarında" notu olarak gelir (story.ts `not`). */
  kivilcim: { id: "kivilcim", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_kivilcim" },
    m("Günlerdir avuçlarıma bakıyorum."),
    m("Yapraktaki tek satırı ezberledim: ısıyı tek yerde topla."),
    m("Annem bunu kaç yaşında öğrendi? Bana neden öğretmedi?"),
    m("Nefes al. Topla. Bırakma.", true),
    { t: "bekle", ms: 900 },
    m("Hiçbir şey olmadı. Sonra parmaklarımın arasında, ateş böceği kadar bir ışık."),
    m("Güldüm. Sesim kulübede çınladı. Işık titredi, söndü. Avucum yanıyordu."),
    { t: "bekle", ms: 700 },
    m("Kapıya vuran el o kadar hafifti ki önce rüzgâr sandım."),
    m("Elif'ti. Hasan'ın torunu. Ayakları çıplak, dudakları mor."),
    soz("elif", "Keçiyle uyumuşum. Uyandım, saçım buz olmuş."),
    m("Zehra'nın evi yaylanın öbür ucunda. Elif o yolu yürüyemezdi."),
    m("Ellerimi yanaklarına koydum. Ne yaptığımı bilmiyordum. Yalnızca topladım."),
    m("Isı geldi. Kolayca, kovadan dökülen su gibi. Elif avuçlarımın arasında uyudu."),
    { t: "bekle", ms: 900 },
    m("Sabah ahırın kapısını Hasan açtı. Bir şey demedi."),
    m("Kulübeyle ahırın arasındaki duvara bakıyordu. Taşlar buz kesmişti."),
    m("Duvarın dibinde üç kuzu. Birbirine sokulmuş, kıpırdamıyorlardı."),
    soz("hasan", "Bu gece ahır niye soğudu, evlat?"),
    m("Cevap veremedim. Hasan da cevap beklemedi."),
    m("Defterimi açtım. Son sayfanın kenarında, benim yazmadığım bir satır:"),
    anne("Borç: üç kuzu."),
    m("Annemin el yazısı. Mürekkebi tazeydi."),
  ] },
  /* Bölüm 4'ün ikinci yarısı (eski Bölüm 5): Ocak'ın başında yenilen Sungur, defterin planı, açık hesap, final.
     Kurgu: docs/hikaye-omurgasi.md. Mekanik adımlar (borç, dövme, ad, DÖN) hikâyenin içinde anlam taşır. */
  e_kayit: { id: "e_kayit", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_defter" },
    m("Kül mahallesinde, ateşin başında defterimi açtım. Bir sayfa kendiliğinden ısınmıştı."),
    m("Alınan ısı, verilen ısı. Yıllara bölünmüş bir hesap. Annemin el yazısı."),
    m("En altta, mürekkebi yeni bir satır:"),
    anne("Ocak kırılamazsa ve ben düşersem: borcun tamamı {ad}'ın hesabına."),
    { t: "bekle", ms: 1200 },
    m("Defteri kapattım. Ateş harlıydı. Ellerim yine de ısınmadı."),
    m("Defterdeki ses beni Taşpınar'dan buraya adım adım getirmişti. Şimdi neden olduğunu biliyordum."),
  ] },
  e_hesap: { id: "e_hesap", beats: [
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m("Büyü yaptım. Çevreden çektim. Bir ağaç kurudu, bir kuyunun suyu buz tuttu."),
    m("Her çekişte defterin kenarına bir satır düştü. Annemin eliyle. Hiç şaşmadan."),
    soz("derya", "Karaçam'dan geldim. Okulun çocuklarıyla. Sungur yenildi diye duyduk."),
    soz("derya", "Soğuk bir yere yığılır. Yığılan yer önce kar tutar, sonra kurt çağırır."),
    soz("sen", "Taşpınar'a ben geldiğimde kurtlar da geldi."),
    m("Derya cevap vermedi. Vermemesi yetti."),
  ] },
  e_sungur: { id: "e_sungur", beats: [
    m("Dövmeci kolumu sildi, sonra mürekkebi bastı. Deri kızardı."),
    m("Mürekkep tenime değince kolumun içinde bir şey kıpırdadı. Dövmenin altında, eski bir çizgi."),
    soz("tolga", "Bu ne? Senin kolunda zaten bir yazı var. Mürekkepsiz. Derinin altında."),
    m("Lonca kalıbında küçük bir işaret vardı: Sungur'un mührü. Altımdaki çizgide de aynısı."),
    m("Biri bana çok önce bir hesap açmıştı. Kalıp onu tanıdı.", true),
  ] },
  e_kendi: { id: "e_kendi", beats: [
    m("Bir büyüye kendi adımı verdim. Defter durdu. İlk kez bir şey yazmadı."),
    m("Sonra benim el yazımla bir satır belirdi. Benim. Annemin değil."),
    m("Lonca'nın yasakladığı rün açıldı: DÖN. Aldığını geri verir, sonra yine alır."),
    m("Defterdeki ses bir hesap tutuyordu. Ben bir cümle yazabiliyordum.", true),
  ] },
  e_plan: { id: "e_plan", beats: [
    { t: "gorsel", art: "yer_ardic_kul", gece: true },
    m("Borcumu ödedim. Sayfa temizdi. Sungur'u Kül Ana'nın torunları bir mahzende tutuyordu."),
    soz("sungur", "Hesabın temiz. Ben de tam bunu istiyordum."),
    soz("sungur", "On iki yıl önce annenle bu Ocak'ı birlikte kurduk. Ülke açtı. Biz ısı bulduk."),
    soz("sungur", "Ocak taştı, şehir yandı. Annen taşan borcu en yakındaki açık hesaba yazdı."),
    soz("sungur", "Sana. Yedi yaşındaydın. Yangın o gece senin sayende söndü."),
    { t: "bekle", ms: 1200 },
    soz("sungur", "Bütün borcu sana yazarsam dört şehir bir daha donmaz. Bir kişi, bir ülkeye karşı."),
    soz("sungur", "Annenin planı da buydu. Defterine sor."),
    m("Sormama gerek yoktu. Defter bunu bana bir hafta önce söylemişti."),
  ] },
  e_kanit: { id: "e_kanit", beats: [
    { t: "gorsel", art: "yer_ardic_kul" },
    m("Kolumdaki kendi rünüm ısındı. Borçsuz. Aldığını geri veriyor."),
    m("Sabah Kül mahallesine bir kervan girdi. Başında Yaren. Yanında kızı."),
    soz("yaren", "Zehra yolladı. Annen geçen kış ona bir not yazmış. Mektubu ben taşıdım."),
    m("Notu açtım. Annemin eliyle, mektuptaki son satırla aynı mürekkep:"),
    anne("Çocuğum geliyor. Isıyı çeken o. Ona ateşi öğret ki geri vermeyi de öğrensin."),
    { t: "bekle", ms: 1200 },
    m("Kuzeyde değil, aramızda. Üç bölge boyunca bir hain aramıştım.", true),
    m("Annem Zehra'yı benden korumamıştı. Beni kendimden korumaya çalışmıştı."),
    m("Üç şeyim var: borç kayıtları, annemin sayfaları ve kendi rünüm. Sungur'un karşısına çıkacağım."),
  ] },
  e_final: { id: "e_final", beats: [
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m("Ocak'ın başına döndük. Kül Ana, Derya, Yaren, okulun çocukları. Sungur ellerinden bağlı."),
    soz("sungur", "Soğuk doğal bir şey. Ben kimseden bir şey çalmadım. Ödünç aldım."),
    { t: "sec", prompt: "Ne gösteriyorsun?", secenekler: [
      { ad: "Borç kayıtları", flag: "kanit_1_dogru", sonra: [soz("sen", "Ödünç aldınız ama hiç geri vermediniz. İşte Lonca'nın on iki yılı."), m("Derya kayıtları okudu. Sungur sustu.")] },
      { ad: "Annemin sayfaları", flag: "kanit_1_yanlis", sonra: [soz("sungur", "Annenin sayfaları mı? O sayfaları ikimiz yazdık."), m("Haklıydı. Sayfalar onun da hesabıydı.")] },
      { ad: "Kendi rünüm", flag: "kanit_1_yanlis", sonra: [soz("sungur", "Bir dövme neyi kanıtlar?"), m("Rünüm benim borçsuz olduğumu gösterir, Lonca'nın borcunu değil.")] },
    ] },
    soz("sungur", "Isıyı geri vermek mümkün olsaydı neden kimse yapmadı?"),
    { t: "sec", prompt: "Ne gösteriyorsun?", secenekler: [
      { ad: "Kendi rünüm", flag: "kanit_2_dogru", sonra: [soz("sen", "Yaptım. Rünüm aldığını geri veriyor. İşte borçsuz bir büyü."), m("Çocuklar rünün parladığını gördü. Sungur da gördü.")] },
      { ad: "Borç kayıtları", flag: "kanit_2_yanlis", sonra: [soz("sungur", "Kayıtlar yapılmadığını gösterir, yapılamayacağını değil.")] },
      { ad: "Annemin sayfaları", flag: "kanit_2_yanlis", sonra: [soz("sungur", "Sayfa yazmakla iş bitmez.")] },
    ] },
    soz("sungur", "Ya annen? Seni bıraktı, kendini kilitledi. Bir planın parçası olduğunu bilmiyor muydun?"),
    { t: "sec", prompt: "Ne gösteriyorsun?", secenekler: [
      { ad: "Annemin sayfaları", flag: "kanit_3_dogru", sonra: [soz("sen", "Kilit, borcun bana akmasını kesiyordu. On iki yıl. Sayfalarında yazıyor."), m("Kül Ana sayfaları aldı, uzun uzun okudu, başını salladı.")] },
      { ad: "Borç kayıtları", flag: "kanit_3_yanlis", sonra: [soz("sungur", "Annenin kararını kayıtlar açıklamaz.")] },
      { ad: "Kendi rünüm", flag: "kanit_3_yanlis", sonra: [soz("sungur", "Bunun annenle ne ilgisi var?")] },
    ] },
    soz("sen", "Aldığını geri ver. Ödemeyi başkasına yazma."),
    soz("sungur", "Peki sen? Bütün borç zaten sende duruyor. Ne yapacaksın?"),
    m("Ocak'ın uğultusu bir an kesildi. Kimse konuşmadı. Hepsi bana bakıyordu."),
    anne(MOTTO),
    { t: "sec", prompt: "Seçim benimdi.", secenekler: [
      { ad: "Ertele", flag: "final_ertele", sonra: [m("Borcu erteledim. Annem kilidi taşımaya devam edecek. Ocak yanacak.", true), anne("Biraz zaman kazandın. Bu zaman bir gün biter.")] },
      { ad: "Borcu kendi hesabıma yaz", flag: "final_hesap", sonra: [m("Borcu kendi hesabıma yazdım. Herkesin planladığını, bu kez kendim seçerek.", true), anne("Bunu sana yaptırmak istemezdim. Ama yalnız değilsin.")] },
      { ad: "Borcu herkese yay (DÖN)", gerek: "don_ilk", flag: "final_yay", sonra: [m("DÖN rününü Ocak'ın üstüne yazdım. Borcun taşıyıcısı, borcun yazarı oldu.", true), anne("Yasaklı rün. Lonca bunu hiç unutmayacak.")] },
    ] },
  ] },
  e_sonra: { id: "e_sonra", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m("Ertesi gün kar yağmadı, yağmur da yağmadı."),
    m("Hava olması gerektiği gibiydi. Kayısılar çiçek tuttu, kurtlar dağa döndü."),
    ...ELIF_MEKTUP,
    anne("Bu defterin yeni sayfaları artık senin elinde. Yaz."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 4 sonu", sub: "Defterin açık kalıyor" },
  ] },
  e_sonra_ertele: { id: "e_sonra_ertele", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m("Bir hafta hava düzgündü. Sonra sabahları yine kırağı düşmeye başladı."),
    m("Ocak yanmaya devam ediyor. Annem hâlâ Ayazkale'de, kilidin başında."),
    m("Her ay ona bir mektup yazıyorum. Yaren taşıyor. Bu kez cevap geliyor."),
    ...ELIF_MEKTUP,
    anne("Zaman kazandın. Onu boşa harcama. Yaz."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 4 sonu", sub: "Defterin açık kalıyor" },
  ] },
  e_sonra_hesap: { id: "e_sonra_hesap", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m("Annem kilitten çıktı. Taşpınar'a birlikte döndük."),
    m("Her sabah avucum buz gibi uyanıyorum. Borç artık bilerek benim hesabımda."),
    m("Ama kış geri çekildi. Kayısılar çiçek tuttu, kurtlar dağa döndü."),
    ...ELIF_MEKTUP,
    anne("Bunu yalnız taşımayacaksın. Defterin yeni sayfalarına birlikte yazarız."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 4 sonu", sub: "Defterin açık kalıyor" },
  ] },
  e_sonra_yay: { id: "e_sonra_yay", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.4 }, { id: "koyun", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_d_bahar" },
    m("Isı herkese eşit paylaştı. O yıl herkes biraz üşüdü, kimse ölmedi."),
    m("Lonca DÖN rününü yasakladığı için peşime adam saldı. Kayısılar yine de çiçek tuttu."),
    m("Annem kilitten çıktı. Hâlâ bana bakıyor; sanki ilk kez görüyor."),
    ...ELIF_MEKTUP,
    anne("Yasak bir rün yazdın. Şimdi onun bedelini birlikte öğreneceğiz."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 4 sonu", sub: "Defterin açık kalıyor" },
  ] },

  /** Ateş ve kurt: büyüyle kazanılan ilk savaş; bir kurt ateşin öbür yanında oturur; Hasan gördü ve susar; yeni ferman. */
  ates_kurt: { id: "ates_kurt", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.5 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_ates_kurt" },
    m("Kurtlar ateşi görünce dağıldı."),
    m("Biri gitmedi. Ateşin öbür yanına oturdu, bana baktı. Sonra o da gitti."),
    m("Meranın kenarında Hasan duruyordu. Her şeyi görmüştü."),
    soz("hasan", "O {buyu} dediğin şeyi kimseye gösterme, evlat."),
    soz("hasan", "On iki yıl önce bunun için insan astılar."),
    soz("hasan", "Ahırı da kimseye anlatmadım. Anlatmam da."),
    { t: "ses", layers: [{ id: "meydan", vol: 0.8 }] },
    { t: "gorsel", art: "yer_koy_meydani" },
    m("Ertesi gün meydandan geçerken konuşmalar kesiliyordu."),
    m("Pınarın taşında yeni bir ferman vardı. Aynı mühür."),
    soz("ayse", "Dikkat et. Herkes Hasan kadar dilini tutmaz."),
  ] },

  /** Kurtlar nereden geliyor: kaya yarığında donmuş karaca (yan hikâye). Sonuç anlatıcının değil, Zehra'nın. */
  karaca: { id: "karaca", beats: [
    { t: "ses", layers: [{ id: "koru", vol: 0.7 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_koru" },
    m("İzler korunun kuzeyine, eski bir kaya yarığına çıkıyor."),
    { t: "tek", id: "kurt_uzak", vol: 0.5 },
    { t: "incele", prompt: "Yarığın ağzında bir şey yatıyor.", spots: [
      { x: 0.45, y: 0.68, label: "Karaca", text: "Bir karaca. Yazın ortasında donmuş; tüyleri kırağı tutmuş." },
      { x: 0.72, y: 0.48, label: "Yarık", text: "Yarıktan soğuk bir hava esiyor. İçeriden derin bir uğultu geliyor." },
      { x: 0.24, y: 0.58, label: "İzler", text: "Kurt izleri karacanın izlerinin üstüne basıyor. Avlarının peşinden inmişler." },
    ] },
    m("Karacanın yanına çöktüm. Kırağı, gölgemin düştüğü yerde daha kalındı."),
    m("Onu sırtıma aldım. Zehra bir şey bilirdi."),
  ] },

  /** Donmuş karacayı Zehra'ya anlatınca: kurtlar soğuğun peşinden iner; sürünün başı Akyele. Zehra bildiğinin yarısını söyler. */
  akyele_haber: { id: "akyele_haber", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }] },
    { t: "gorsel", art: "hikaye_iz" },
    soz("zehra", "Yazın donmuş bir karaca, öyle mi?"),
    m("Uzun süre sustu. Gözü bir an ellerime kaydı."),
    soz("zehra", "Kurtlar soğuğun peşinden iner. Soğuk nereye giderse onlar da oraya."),
    soz("zehra", "Sürüyü Akyele dediğimiz yaşlı bir dişi yönetiyor. Boynunda beyaz bir yele var."),
    soz("zehra", "O düşerse sürü dağılır. Yoksa her gece yenisi gelir."),
  ] },

  /** Sürünün başı: Akyele düşer; inin dibinde sönmemiş bir kor. Avucumda ısınır, sonra soğur. */
  suru_basi: { id: "suru_basi", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.4 }, { id: "ruzgar", vol: 0.35 }, { id: "muzik_orman", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_suru_basi" },
    m("Akyele düştü. Beyaz yelesi karın üstünde."),
    m("Yazın ortasında, kar."),
    m("Sürü kuzeye kaçtı. Bir süre uzaktan ulumaları geldi; sonra sustular."),
    { t: "tek", id: "kurt_uzak", vol: 0.45 },
    { t: "incele", prompt: "İnin dibinde bir şey parlıyor.", spots: [
      { x: 0.52, y: 0.64, label: "Kor", text: "Karın içinde sönmemiş bir kor. Avucuma aldım: sıcak, ama yakmıyor." },
    ] },
    m("Annemin yaprağındaki çizimin aynısı. Ortası parlayan, yuvarlak bir taş."),
    m("Avucumda bir süre ısındı. Sonra soğudu. Isısı bir yere gitmişti."),
    m("Elim ilk kez sıcaktı."),
  ] },

  /** Annenin mektubu: bölüm sonu. Zehra'nın sırrı (kucakta bir çocuk), mühürlü mektup; son satırın mürekkebi taze.
   *  "Aramızda" satırını oyuncu başkası sanır; asıl anlamı Bölüm 4'te açılır (docs/hikaye-omurgasi.md). */
  mektup: { id: "mektup", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_mektup" },
    m("Sabah kapımda Zehra vardı. Elinde mühürlü bir mektup."),
    soz("zehra", "Bunu da annen bıraktı. \"Ateşi öğrendiğinde ver,\" dedi."),
    soz("zehra", "Bir şey daha var. Ayşe söylemememi istedi. Ama senin hakkın."),
    soz("zehra", "Annen buraya yalnız gelmemişti. Kucağında bir çocuk vardı. Yedi yaşında, hasta."),
    { t: "bekle", ms: 900 },
    soz("zehra", "O kış yaylada kuzular dondu. Hasan unutmadı."),
    m("Hiçbir şey hatırlamıyordum. Ne bu köyü, ne Zehra'yı. Yalnız buz gibi elleri."),
    m("Mühürde küçük bir terazi vardı. Ölçerlerin işareti. Kırdım."),
    anne("Isıyı çeken biri var. Kuzeyde değil, aramızda."),
    anne("Karaçam'daki tüccar Selim'e git. Kimin için çalıştığını o bilir."),
    m("Kâğıt sararmıştı. Ama son satırın mürekkebi tazeydi."),
    m("Biri onu geçen kış eklemişti. Annemin eliyle."),
    soz("zehra", "Sayımcı yarın sabah burada. Ayşe yolu açık tutacak. Git."),
    soz("zehra", "Yolun açık olsun. Taşpınar seni bir kez unuttu. İkinci kez unutmaz."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 1 sona erdi", sub: "Sırada: Karaçam" },
  ] },

  /* ================= Bölüm 2: Karaçam ================= */

  /** Varış: yazın ortasında kar, kürklü insanlar, ısı çeken taşlar. Hancı Yaren Selim'i gösterir. */
  k_varis: { id: "k_varis", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 2", sub: "Karaçam" },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "carsi", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_varis" },
    m("Karaçam'ın kapısından girerken nefesim buğulandı."),
    m("Yazın ortası. Ama yolun kenarında kar var."),
    { t: "incele", prompt: "Kapının önü kalabalık.", spots: [
      { x: 0.86, y: 0.82, label: "Kürkler", text: "Herkes kürk giymiş. Bir çocuk ellerini koltuk altına sokmuş, titriyor." },
      { x: 0.14, y: 0.8, label: "Araba", text: "Kervan arabalarında hasır sepetler. Sepetlerin arasından turuncu bir ışık sızıyor." },
      { x: 0.42, y: 0.72, label: "Kar", text: "Kar, şehrin içine doğru kalınlaşıyor. Soğuk dışarıdan değil, içeriden geliyor." },
    ] },
    { t: "ses", layers: [{ id: "carsi", vol: 0.9 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam" },
    m("Çarşıda kehribar renginde taşlar satılıyor. Yanlarından geçince elim ısınıyor."),
    m("Bir sepet taş, bir yük odundan pahalı. Yine de herkes alıyor."),
    { t: "gorsel", art: "yer_karacam_han" },
    m("Han kapısında bir kadın sazını akort ediyordu. Parmak uçları beyaz bir tozla kaplı."),
    m("Kapının pervazına Taşpınar'daki fermanın aynısı çakılmış. Aynı mühür."),
    soz("yaren", "Yolcu, kuzeyden mi geldin? Yok… kuzeyden gelen kalmadı zaten."),
    soz("sen", "Selim adında bir tüccar arıyorum."),
    soz("yaren", "Selim mi? Çarşının en sıcak dükkânı onunki."),
    soz("yaren", "Ama sorulardan hoşlanmaz. Ben de sormam; o yüzden iyi anlaşırız."),
  ] },

  /** Selim'in dükkânı: "Ölçer" kelimesi yasak; taşlar ısı tutmuyor, çekiyor; kar tanesi mührü. */
  k_muhur: { id: "k_muhur", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    m("Selim'in tezgâhının önünde kar erimiş. Dükkânın içi sıcak."),
    soz("sen", "Annemi arıyorum. On iki yıl önce buraya geldi. Bir Ölçerdi."),
    soz("selim", "Sus! Burada o kelimeyi yüksek sesle söyleme."),
    soz("selim", "Tanımam. Kimseyi tanımam. Taş mı alacaksın? Almayacaksan yolu kapatma."),
    { t: "ses", layers: [{ id: "carsi", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_k_muhur" },
    m("Arkadaki sandığa bir sepet taş taşıdı. Bir taş yere düştü; eğilip aldım."),
    { t: "incele", prompt: "Taş avucumda. Tezgâhta bir mum yanıyor.", spots: [
      { x: 0.3, y: 0.66, label: "Taş", text: "Sıcak. Ama avucumu ısıtmıyor; avucumdan bir şey çekiyor." },
      { x: 0.77, y: 0.58, label: "Mum", text: "Mumun alevi dik yanmıyor. Taşlara doğru eğiliyor." },
      { x: 0.57, y: 0.45, label: "Mühür", text: "Sandığın üstünde lacivert bir mühür: bir kar tanesi. Ayazkale'nin mührü." },
    ] },
    m("Taşı sandığa bıraktım. Avucum bıraktıktan sonra da üşüdü."),
    m("Mektuptaki satır aklıma geldi. Annemin eliyle, taze mürekkeple:"),
    anne("Isıyı çeken biri var. Kuzeyde değil, aramızda."),
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", "Bir şey diyeceğim. Sonra hiç konuşmadık."),
    soz("selim", "Her gece bir arabamı soyuyorlar. Hep dolu olanı."),
    soz("selim", "Haydutlar hangisinin dolu olduğunu nereden biliyor? Bunu bulursan, sorularını konuşuruz."),
    soz("selim", "Hanın sazına kulak ver. Yaren her kervanın ne taşıdığını bilir. Bildiğini de söylemez."),
  ] },

  /** Hanın sazı (Bölüm 2 ara görevi): Yaren kuzeye mektup taşır; adımı duyunca teli kopar. Yanlış iz: tebeşir tozu. */
  k_saz: { id: "k_saz", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.35 }, { id: "carsi", vol: 0.15 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m("Akşam han doldu. Yaren ocağın yanında çaldı; kervancılar sustu."),
    m("Kuzeyin türküsüydü. Karın, donan bir gölün, dönmeyen birinin türküsü."),
    soz("yaren", "Beğendin mi? Kuzeyden öğrendim. Oraya mektup taşırım; kimin olduğunu sormam."),
    soz("sen", "Ayazkale'ye mi?"),
    soz("yaren", "Kar geçidinin bu yanına kadar. Ötesine kimse geçmez. Adın neydi senin?"),
    soz("sen", "{ad}."),
    m("Tel koptu. Ses bütün hana çınladı."),
    soz("yaren", "Eski tel. Olur böyle."),
    m("Yeni teli takarken parmakları titriyordu. Parmak uçları yine beyazdı."),
    m("Gece avluda arabaları kollayacaktım. Selim öyle istemişti. Artık ben de istiyordum."),
  ] },

  /** İşaretli arabalar (gece, inceleme): dolu arabalarda tebeşir çarpı; işareti koyan handan çıkmış. */
  tebesir: { id: "tebesir", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.55 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_han", gece: true },
    m("Gece hanın avlusunda, arabaların arasında bekledim."),
    m("Develer uyuyor. Bekçi kapının dibinde horluyor."),
    { t: "incele", prompt: "Yarın yola çıkacak arabalar burada.", spots: [
      { x: 0.88, y: 0.88, label: "Araba", text: "Bu araba dolu. Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı." },
      { x: 0.4, y: 0.62, label: "Kapı", text: "Ahır kapısının dibinde tebeşir tozu. Ayak izleri hanın içine gidiyor." },
      { x: 0.8, y: 0.47, label: "Balkon", text: "Han balkonunda bir mum hâlâ yanıyor. Biri avluyu seyrediyor. Yanında bir sazın sapı." },
    ] },
    m("Balkondaki mum söndü. Kapanan kapının arkasından tek bir tel tınladı."),
    { t: "bekle", ms: 900 },
    { t: "ses", layers: [{ id: "carsi", vol: 0.4 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", "Tebeşir mi? Hanın içinden?"),
    soz("selim", "İşaretleri silmeyeceğiz. Bırak gelsinler. Kervan yarın gece çıkıyor."),
    soz("selim", "Sen de işaretli arabada ol."),
  ] },

  /** Kervan yolu, savaştan önce (bir kez): işaretli arabanın içinde, taşların ışığında bekleyiş. */
  kervan_once: { id: "kervan_once", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "gece", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_yol", gece: true },
    m("Kervan şehirden çıktı. Tekerlekler karda gıcırdıyor."),
    m("İşaretli araba en arkada. Ben içindeyim, sepetlerin arasında."),
    m("Taşların ışığı yüzüme vuruyor. Sıcak değil; üşütüyor."),
    { t: "bekle", ms: 1000 },
    m("Yolun kenarında bir ıslık. Sonra bir tane daha.", true),
    soz("sen", "Geldiler."),
  ] },

  /** Kervandan sonra: haydutun heybesindeki not; Selim annesini anlatır, sarnıcı gösterir. */
  k_selim: { id: "k_selim", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_yol", gece: true },
    m("Haydutlardan biri kaçarken heybesini düşürdü."),
    m("İçinde kor taşları ve katlanmış bir kâğıt."),
    m("\"Kuzeye. Kayhan Bey'in adamlarına.\"", true),
    { t: "ses", layers: [{ id: "carsi", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", "Kayhan Bey. Ayazkale'nin beyi. Taşları ona satıyorum."),
    soz("selim", "Meğer kendi malını geri çaldırıyormuş."),
    m("Uzun süre sustu. Sonra sesini alçalttı."),
    soz("selim", "Annen on iki yıl önce tezgâhıma bir taş koydu. Mumu yanına tuttu."),
    soz("selim", "\"Bunlar ısıyı yerden çalıyor,\" dedi. Bir hafta sonra kayboldu."),
    soz("selim", "Yalnız değildi. Yanında saraydan biri vardı. Uzun kaftanlı. Konuşan hep oydu."),
    m("Sormak istedim. Selim tezgâhın örtüsünü çekti; dükkân kapanmıştı."),
    soz("selim", "Şehrin altında eski bir sarnıç var. Ölçerlerden biri hâlâ orada saklanıyor."),
    soz("selim", "Suyun sesini takip et."),
  ] },

  /** Sarnıç: karanlıkta su damlasını izleme (oynanır); Usta Derya, SU sayfası. */
  k_derya: { id: "k_derya", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.15 }] },
    { t: "gorsel", art: null },
    m("Sarnıcın merdivenleri suya iniyor. Mumum ilk basamakta söndü."),
    m("Karanlık. Bir yerlerden su damlıyor."),
    { t: "sis", tur: "damla" },
    { t: "ses", layers: [{ id: "dere", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m("Kemerlerin dibinde bir mum yanıyor. Yanında yaşlı bir kadın."),
    soz("derya", "Kimsin? Seni Selim mi gönderdi?"),
    m("Annemin defterini açıp gösterdim. Kadının elleri titredi."),
    soz("derya", "Bu el yazısını tanırım."),
    m("Ağladı. Sonra defterin boş bir sayfasına yazmaya başladı."),
    soz("derya", "Annen bana suyu öğretmişti. Şimdi sıra sende."),
    anne("Su ısıyı emer, taşır ve geri verir."),
    m("Defterime yeni bir sayfa eklendi: SU."),
    soz("derya", "Isı Loncası çocuklara on iki yaşında bir kalıp dövmesi yapar. Kalıp güç verir; gücü Büyük Ocak'tan çeker."),
    soz("derya", "Sen dövmesizsin. Annen seni bu yüzden sakladı. Lonca dövmesizi hesapta tutamaz."),
    soz("derya", "Ellerin. Ver bakayım."),
    m("Ellerimi tuttu. Zehra gibi; bir şey arar gibi. Sonra bıraktı."),
    soz("derya", "Yarın gel. Sana annenin hesabını anlatacağım. Bir kısmını."),
  ] },

  /** Derya'nın hesabı (Bölüm 2 ara görevi): Büyük Ocak'ın hesabını iki kişi yazdı; biri annemdi. Kim olduğunu söylemez. */
  k_hesap: { id: "k_hesap", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.35 }] },
    { t: "gorsel", art: "hikaye_k_derya" },
    m("Derya sarnıcın duvarına tebeşirle bir terazi çizdi. Bir kefeye kış, bir kefeye yaz."),
    soz("derya", "Lonca'nın Büyük Ocak'ı yoktan ısı üretmez. Bir yerden alır."),
    soz("derya", "Nereden aldığını bilen iki kişi vardı. Hesabı onlar yazdı."),
    soz("sen", "Kimler?"),
    soz("derya", "Biri annendi."),
    { t: "bekle", ms: 1000 },
    m("Suyun sesi bir an kesildi sandım. Kesilen benim nefesimdi."),
    soz("sen", "Öbürü?"),
    soz("derya", "Lonca'nın deposunda kayıt defteri var. Getir. Kendin gör. Benden duyarsan inanmazsın."),
    m("Tebeşir terazinin ortasında kırıldı. Derya parçaları toplamadı."),
  ] },

  /** Loncanın defteri: kayıtları annem tutmuş; en altta başka bir el. Bölüm sonu. */
  k_defter: { id: "k_defter", beats: [
    { t: "ses", layers: [{ id: "dere", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_k_defter" },
    m("Loncanın kayıt defteri. Ay ay, sepet sepet."),
    m("Kaç sepet boş gitti, kaç sepet dolu döndü."),
    { t: "incele", prompt: "Son sayfalar.", spots: [
      { x: 0.3, y: 0.17, label: "Yazı", text: "Satırların yazısı birden değişiyor. Eğik, sık. Annemin el yazısı." },
      { x: 0.8, y: 0.17, label: "Tarih", text: "Son kayıt geçen aydan." },
      { x: 0.5, y: 0.42, label: "Çizim", text: "Kenara iliştirilmiş bir çizim: Karaçam'ın çarşısı. Sanki biri onu ezberden çizmiş." },
    ] },
    m("Bu kayıtları annem tutmuş. Geçen aya kadar."),
    m("En altta başka bir el, başka bir mürekkep:"),
    m("\"Ölçer L. Soğuk Ocak'ta çalıştırılıyor. Kaçarsa taş akışı durur.\"", true),
    m("Altında bir mühür. Terazinin üstünde bir alev. Taşpınar'ın pınarındaki mühür."),
    m("Annemin satırlarıyla Vezir Sungur'un mührü aynı sayfada. Yan yana. On iki yıldır."),
    { t: "bekle", ms: 900 },
    m("On iki yıl öldüğünü sandım."),
    m("Annem yaşıyor. Kuzeyde, Ayazkale'de.", true),
    { t: "gorsel", art: "hikaye_k_derya" },
    soz("derya", "Sana söylediğim gibi. Hesabı iki kişi yazdı."),
    soz("sen", "Neden dönmedi? On iki yıl. Bir mektup bile."),
    soz("derya", "Bunu ona sor. Ben yalnız suyun sesini bilirim."),
    soz("derya", "Geçit karla kapalı. Ama kar kurtlarından korkmuyorsan yol var."),
    soz("derya", "Bir de geçidin ağzında Kayhan'ın gümrükçüsü var. Loncanın beratı olmadan geçeni geri çevirmez; donmaya bırakır."),
    soz("derya", "Berat ucuz değil. Selim'e git; parayı nasıl çoğaltacağını o bilir."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 2 sona erdi", sub: "Sırada: Ayazkale" },
  ] },

  /* ================= Bölüm 3: Ayazkale ================= */

  /** Kar geçidi, savaştan önce (bir kez): donmuş kervan; tekerlekte aynı tebeşir çarpı; uluma. */
  gecit_once: { id: "gecit_once", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 3", sub: "Ayazkale" },
    { t: "ses", layers: [{ id: "kar", vol: 0.85 }] },
    { t: "gorsel", art: "yer_ayaz_gecit" },
    m("Geçidin yolu karla kapanmış. Rüzgâr yüzümü bıçak gibi kesiyor."),
    m("Yolun ortasında bir kervan. Arabalar yerinde, atlar yerinde. Hepsi donmuş."),
    { t: "incele", prompt: "Donmuş kervan.", spots: [
      { x: 0.16, y: 0.64, label: "Araba", text: "Arabalar kor taşıyla dolu. Taşların ışığı sönmüş; hepsi buz gibi." },
      { x: 0.84, y: 0.76, label: "Tekerlek", text: "Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı." },
      { x: 0.52, y: 0.5, label: "İzler", text: "Arabaların arasında iri pençe izleri. Kar kurtları. İzler taze." },
    ] },
    m("Karaçam'daki işaretin aynısı. Bu arabayı da biri seçmiş."),
    { t: "tek", id: "harabe_uluma", vol: 0.8 },
    m("Uluma geçidin iki yanından geldi.", true),
    soz("sen", "Ateşim varsa, şimdi yakmalıyım."),
  ] },

  /** Geçidin tepesi: Ayazkale; tek tüten baca mutfağınki. */
  a_gecit: { id: "a_gecit", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.6 }] },
    { t: "gorsel", art: "hikaye_a_gecit" },
    m("Son kurt karın içine çekildi. Nefesim ciğerlerimi yakıyor."),
    m("Geçidin tepesine tırmandım."),
    { t: "gorsel", art: "yer_ayazkale" },
    m("Ayazkale. Buza gömülü surlar."),
    m("Ortada bir kule. Tepesinden mavi bir soğuk sızıyor."),
    m("Göğe doğru değil. Aşağı doğru, kalenin içine akıyor."),
    m("Kalenin bacalarından duman çıkmıyor. Bir tanesi hariç."),
    m("Mutfağın bacası. Bu kalede sıcak bir yer varsa, orası.", true),
  ] },

  /** Mutfak: yamak olarak üç saat; ocağın başında kırağı; yarısı yanmış mektup ve saz çizimi; Gülizar konuşur. */
  a_iceride: { id: "a_iceride", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ayaz_mutfak" },
    m("Üç saat odun taşıdım, ocak yaktım, sustum."),
    m("Kimse bir aşçı yamağının yüzüne bakmıyor."),
    { t: "incele", prompt: "Gülizar ocağın başından ayrılınca etrafa baktım.", spots: [
      { x: 0.5, y: 0.6, label: "Ocak", text: "Ocak gürül gürül yanıyor. Ama kazanın kenarında kırağı var." },
      { x: 0.86, y: 0.42, label: "Duvar", text: "Duvarda bir çatlak. Kulenin olduğu yandan ince bir soğuk akıyor." },
      { x: 0.16, y: 0.74, label: "Kâğıt", text: "Ocağın ağzında yarısı yanmış bir mektup: \"Karaçam hanından. Bu ay üç dolu araba.\" Altında küçük bir saz çizimi." },
    ] },
    m("Saz. Han kapısında akort edilen o saz."),
    { t: "gorsel", art: "hikaye_a_iceride" },
    soz("gulizar", "Yeterince gördün. Kapıyı kapa."),
    soz("gulizar", "Kulede bir kadın var. On iki yıldır."),
    soz("gulizar", "Geceleri duvarlara formül yazıyor. Muhafızlar siliyor; o yine yazıyor."),
    soz("gulizar", "Kardeşim geçitte dondu. Kayhan'ın ocağı yüzünden."),
    soz("gulizar", "Kuleye çıkmadan önce bir şey gör. Yarın sabah kapıya yardım kervanı geliyor."),
  ] },

  /** Yardım kervanı (Bölüm 3 ara görevi): Sungur'un ocağından gelen taşlar donan bir köyü kurtarır. Okur Sungur'a hak verir. */
  a_kervan: { id: "a_kervan", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.45 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ayazkale" },
    m("Sabah kale kapısına on araba geldi. Brandaların altından turuncu bir ışık."),
    m("Arabaların yanında bir bayrak. Terazinin üstünde bir alev. Sungur'un mührü."),
    m("Kalenin altındaki köyden insanlar geldi. Kucaklarında çocuklar, sırtlarında battaniyeler."),
    { t: "incele", prompt: "Kervanın başı kalabalık.", spots: [
      { x: 0.3, y: 0.66, label: "Çocuk", text: "Mavi dudaklı bir çocuk. Annesi avucuna bir taş koydu. Bir süre sonra çocuk ağladı. Ağlayabildi." },
      { x: 0.66, y: 0.6, label: "Kervancı", text: "Kervancı taşları tek tek dağıtıyor: \"Vezir'in hediyesi. Büyük Ocak'tan. Para istemez.\"" },
      { x: 0.5, y: 0.3, label: "Kule", text: "Kulenin tepesinden mavi soğuk akmaya devam ediyor. Kervana doğru, aşağı." },
    ] },
    m("O çocuk bu kışı çıkaracaktı. Sungur'un ocağı sayesinde."),
    m("Ve o taşın ısısı bir yerden gelmişti. Taşpınar'ın kırağısı, Karaçam'ın karı."),
    soz("gulizar", "Kardeşim bu kervanlardan birini sürerdi. İyi bir iş sanırdı."),
    soz("gulizar", "Belki iyi bir iştir. Bilmiyorum. Bu gece sana kulenin merdivenini göstereceğim."),
  ] },

  /** Gizli merdiven (gece, inceleme): kulenin dibi, duvarlarda annenin formülleri, çentikler. */
  merdiven: { id: "merdiven", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: null },
    m("Gece yarısı. Gülizar kilerin arkasındaki taşı itti."),
    m("Dar bir merdiven. Her basamakta biraz daha soğuk."),
    { t: "gorsel", art: "yer_ayaz_kule" },
    { t: "incele", prompt: "Kulenin dibi. Muhafızlar yukarıda.", spots: [
      { x: 0.18, y: 0.4, label: "Satırlar", text: "Duvara kazınmış satırlar. Silinmiş, üstüne yeniden yazılmış. Annemin el yazısı." },
      { x: 0.5, y: 0.62, label: "Kapı", text: "Ocak odasının kapısı. Aralığından mavi bir ışık ve derin bir uğultu geliyor." },
      { x: 0.82, y: 0.42, label: "Çentikler", text: "Bir duvarda çentikler. Günleri saymış. Saymaya çalıştım; bıraktım." },
    ] },
    anne("Çekilen ısı bir yere toplanır. Bu ocağı kim besliyor?"),
    m("Yukarıdan ayak sesleri. Gülizar kolumu çekti."),
    soz("gulizar", "Üç muhafız var. Yarın gece. Hazırlan."),
  ] },

  /** Kuleye çıkış, savaştan önce (bir kez): yukarıdan tanıdık bir ezgi. */
  kule_once: { id: "kule_once", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ayaz_kule" },
    m("Merdivenleri ikişer ikişer çıktım."),
    m("Yukarıdan bir ses geliyor. Biri alçak sesle bir ezgi mırıldanıyor."),
    m("Bu ezgiyi bilirim. Çocukken, uyumadan önce…", true),
    { t: "bekle", ms: 1000 },
    m("Merdivenin başında üç muhafız. Biri döndü."),
    soz("sen", "Şimdi."),
  ] },

  /** Annem: tanımaz, sonra defteri görür; "Neden?" sorusuna yarım cevap. Ders ve borç açıklaması a_gece'de. */
  a_anne: { id: "a_anne", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    m("Kapının ardında, pencerenin önünde bir kadın duruyordu."),
    m("Arkası dönüktü. Saçında ak vardı. Benim hatırladığım kadında yoktu."),
    soz("sen", "Anne?"),
    m("Döndü. Yüzüme baktı; kapıdaki muhafıza bakar gibi."),
    { t: "bekle", ms: 1000 },
    m("Bu anı on iki yıl boyunca yüz kez kurdum. Hiçbirinde bana yabancı gibi bakmıyordu."),
    m("Defteri uzattım. Elim titremedi. Buna ben de şaştım."),
    m("Parmakları sayfanın yırtık köşesine gitti. Onu ben yırtmıştım, yedi yaşımda."),
    soz("anne", "{ad}."),
    m("Adımı soru gibi söylemedi. Özür gibi söyledi."),
    m("Elimi tuttu. Elleri buz gibiydi. Yangın gecesindeki gibi."),
    soz("sen", "Neden?"),
    m("On iki yılın bütün soruları o tek kelimeye sığdı."),
    soz("anne", "Çünkü kolunda dövme yoktu. Bunu herkesten saklamam gerekiyordu."),
    soz("anne", "Senden de."),
    { t: "bekle", ms: 900 },
    m("Defterime bir sayfa sıkıştırdı. Okumadım. Ona bakıyordum."),
    soz("anne", "Bu gece burada kal. Sana anlatabildiğim kadarını anlatayım."),
  ] },

  /** Annemle bir gece (Bölüm 3 ara görevi): AYAZ dersi; kilidin anlamı; "Defterdeki sesi dinleme." */
  a_gece: { id: "a_gece", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.25 }, { id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    m("Gece kule sustu. Annem pencerenin buzuna parmağıyla bir terazi çizdi."),
    soz("anne", "Ayaz bir madde değil. Isının yokluğu. Isıyı bir yerden çekersen başka yere gider."),
    soz("sen", "Biliyorum. Üç kuzu öğretti."),
    m("Parmağı buzda durdu."),
    soz("anne", "Defter sana yazıyor mu? Benim elimle?"),
    soz("sen", "\"Borç: üç kuzu.\" Sen yazmadın mı?"),
    soz("anne", "Ben yazdım. On iki yıl önce. O defter, o zamanki ben."),
    soz("anne", "Defterdeki sesi dinleme. O kadın bir planın peşinde. Ben artık değilim."),
    soz("sen", "Ne planı?"),
    m("Cevap vermedi. Kapıya, ocağın uğultusuna baktı."),
    soz("anne", "Büyük Ocak ısıyı gelecek yazlardan ödünç alıyor. Bu borcun faturası uzayan kış."),
    soz("anne", "Kimse beni kaçırmadı. Kendimi buraya kilitledim. Kilit benim."),
    soz("anne", "Önce Kayhan'ın ocağını susturalım. Kalanı Ardıç'ta. Söz."),
    m("On iki yıl beklemiştim. Bir söz daha bekleyebilirdim. Ama bu kez saydım."),
  ] },

  /** Soğuk Ocak, savaştan önce (bir kez): Kayhan ocağın başında. */
  ocak_once: { id: "ocak_once", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_a_ocak" },
    m("Soğuk Ocak bir ocak değil. Taşlarla çevrili, mavi bir ışık."),
    m("Yaklaştıkça avuçlarımdaki sıcaklık çekiliyor. Nefesim donup yere düşüyor."),
    soz("kayhan", "Demek mutfaktaki yamak sendin."),
    soz("kayhan", "Bu ocak taşları doldurur, taşlar dört şehri ısıtır. Kapatırsan kim donar, biliyor musun?"),
    soz("anne", "Kimse donmayacak. Taşları dolduran yanını bozacağım. Kilit yerinde kalır."),
    soz("kayhan", "Kilit mi? On iki yıldır benim ocağımın başında oturan bir tutsaktın, Ölçer."),
    soz("anne", "Öyle sandın. Sen onu oyala."),
  ] },

  /** Ocak susar, buzlar damlar; Kayhan'ın son sözleri; annem kalır, TOPRAK; bölüm sonu. */
  a_ocak: { id: "a_ocak", beats: [
    { t: "ses", layers: [{ id: "kar", vol: 0.3 }] },
    { t: "gorsel", art: "hikaye_a_ocak" },
    m("Mavi ışık titredi. Çatladı. Sustu."),
    { t: "ses", layers: [] },
    { t: "bekle", ms: 1000 },
    m("Bir ses duydum. Tıp. Sonra bir tane daha.", true),
    m("Kalenin buzları damlıyor. On iki yıldır ilk kez."),
    soz("kayhan", "Ben yalnızca taşıyıcıyım. Taşları Vezir Sungur alır."),
    soz("kayhan", "On iki yıl önce Ardıç'ı yakan da onun ocağıydı. Sor annene; hesabını kim yazdı?"),
    m("Annem gözlerini kaçırdı. Bunu ilk kez gördüm."),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "hikaye_a_anne" },
    soz("anne", "Ben burada kalacağım. Kilidi bırakamam. Nedenini Ardıç'ta anlayacaksın."),
    soz("anne", "Sana toprağı vereyim. Toprak sabırlıdır; ısıyı derinde saklar."),
    m("Defterime yeni bir sayfa eklendi: TOPRAK."),
    soz("anne", "Bir şey daha. Karaçam hanındaki kadın… Ona sırtını dönme."),
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 3 sona erdi", sub: "Sırada: Ardıç" },
  ] },

  /* ================= Bölüm 4: Ardıç ================= */

  /** Varış: is kokan başkent, yanık duvardaki adlar, sarayın üstünde titreyen hava. */
  d_varis: { id: "d_varis", beats: [
    { t: "gorsel", art: null },
    { t: "baslik", text: "Bölüm 4", sub: "Ardıç" },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "carsi", vol: 0.25 }] },
    { t: "gorsel", art: "yer_ardic" },
    m("Ardıç'ın kapısında iki muhafız. Yüzüme baktılar, yüküme baktılar, geçirdiler."),
    { t: "gorsel", art: "hikaye_d_varis" },
    m("Şehir is kokuyor. On iki yıl geçmiş; koku gitmemiş."),
    { t: "incele", prompt: "Yanık şehrin üstüne yenisi kurulmuş.", spots: [
      { x: 0.62, y: 0.22, label: "Saray", text: "Sarayın kubbeleri. Bacalarından duman çıkmıyor; ama üstünde hava titriyor, sıcak gibi." },
      { x: 0.16, y: 0.6, label: "Duvar", text: "Yanık bir duvara kazınmış adlar. Asılan Ölçerler. Her adın yanında küçük bir terazi." },
      { x: 0.5, y: 0.78, label: "Kül", text: "Çocuklar küllerin arasında oynuyor. Küller hâlâ ılık." },
    ] },
    m("Kral yıllardır görülmemiş. Şehri Vezir Sungur yönetiyor."),
    m("Kül mahallesinde yaşlı bir kadın, Ölçerlerin çocuklarını soruyormuş."),
  ] },

  /** Kül Ana: o gecenin anlatısı (geçmişe bakış, inceleme); ŞİMŞEK sayfası; gece bir saz. */
  d_kul: { id: "d_kul", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    m("Yıkıntıların arasında yaşlı bir kadın ateş yakmış."),
    soz("kulana", "Ölçer çocuğu. Gözlerin annene benziyor. Gel, otur."),
    soz("kulana", "Sana o geceyi anlatayım."),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.55 }] },
    { t: "gorsel", art: "hikaye_d_kul" },
    soz("kulana", "O gece gökten şimşek inmedi."),
    soz("kulana", "Toprak yarıldı. Sarayın altından mavi bir ışık çıktı. Sonra her şey tutuştu."),
    { t: "incele", prompt: "Kül Ana anlatırken o geceyi görür gibi oldum.", spots: [
      { x: 0.3, y: 0.42, label: "Ağaç", text: "Şehre adını veren ardıç. Kökünden yanıyor; ateş yukarıdan değil, aşağıdan gelmiş." },
      { x: 0.62, y: 0.62, label: "Koşanlar", text: "Ellerinde kovalar, yangına doğru koşanlar. Ölçerler. Kaçmıyorlar; söndürmeye gidiyorlar." },
    ] },
    soz("kulana", "Ölçerler yangını söndürmeye koştu. Sungur onları kundakçı diye astırdı."),
    soz("kulana", "Ama yangını onlar söndürmedi. Bir kadın kucağında bir çocukla ateşin ortasına yürüdü."),
    soz("kulana", "Yangın söndü. Çocuk buz gibiydi. Kadın onu kürküne sardı, kaçtı."),
    m("Yangının ortasında buz gibi eller. Annemin değil. Benimkiler.", true),
    { t: "bekle", ms: 1000 },
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_kul" },
    soz("kulana", "Annen bu sayfayı bana bıraktı. \"Çocuğum gelirse ver,\" dedi."),
    anne("Şimşek en kolay yolu seçer: suyu, metali, ıslak teni."),
    m("Defterime yeni bir sayfa eklendi: ŞİMŞEK."),
    { t: "bekle", ms: 900 },
    m("O gece Kül mahallesinde bir saz çaldı."),
    m("Bu ezgiyi Karaçam'da, bir han kapısında duymuştum.", true),
  ] },

  /** Yüzleşme: arabaları Yaren işaretledi; kızı Sungur'un elinde. Avlunun yolunu gösterir. */
  yaren: { id: "yaren", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.45 }, { id: "ruzgar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ardic_kul", gece: true },
    m("Sesi takip ettim. Yıkık bir evin eşiğinde bir kadın oturuyor."),
    m("Saz kucağında. Parmaklarında tebeşir tozu."),
    soz("sen", "Yaren."),
    soz("yaren", "Karaçam'dan buraya kadar geldin demek."),
    soz("sen", "Arabaları sen işaretledin. Mektupları sen yazdın."),
    m("Uzun süre sustu. Bir tel titredi, sustu."),
    soz("yaren", "Kızım saray mutfağında. Sungur'un elinde. Yedi yaşındaydı aldıklarında."),
    soz("yaren", "Her ay üç araba, bir mektup. Karşılığında bir tutam saç; yaşadığını bileyim diye."),
    m("Avucunu açtı. İçinde saç telleri, iple bağlanmış. Ay ay."),
    soz("yaren", "Bu ay gelmedi."),
    { t: "bekle", ms: 900 },
    soz("yaren", "Saray avlusundan dehlize bir kapı iner. Mutfağın yanından geçer. Yolu gösteririm."),
    soz("yaren", "Ama muhafızların ne zaman değiştiğini bilmeden girme. Saray kâtibinin yeğeni çizelgeyi satar. Ucuz değil."),
    soz("yaren", "Kızımı bulursan…"),
    m("Cümlesini bitirmedi. Ben de sormadım."),
  ] },

  /** Saray avlusu, savaştan önce (bir kez): damlardan; mutfağın ışığı yanık. */
  saray_once: { id: "saray_once", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.35 }, { id: "ruzgar", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_saray", gece: true },
    m("Kül Ana'nın torunları damlarda önümden koştu. Ayakları kiremitlere hiç ses etmiyor."),
    m("Avlunun ortasında muhafızlar. Sağda mutfağın kapısı; ışığı yanık."),
    soz("sen", "Önce muhafızlar."),
  ] },

  /** Avlu: mutfakta Yaren'in kızı; dehlizin ağzı (inceleme): kırağı ama sıcak hava, içe eğilen alevler. */
  d_saray: { id: "d_saray", beats: [
    { t: "ses", layers: [{ id: "gece", vol: 0.3 }] },
    { t: "gorsel", art: "yer_ardic_saray", gece: true },
    m("Muhafızlar düştü. Mutfağın kapısını açtım."),
    m("Kazanların arasında bir kız çocuğu. Elleri una bulanmış, parmakları mor."),
    soz("sen", "Annen seni bekliyor. Saz çalan bir kadın."),
    m("Cevap vermedi. Saçının ucundan bir tutam kesilmişti."),
    m("Onu Kül Ana'nın torunlarına verdim. Damlardan, annesine."),
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.45 }] },
    { t: "gorsel", art: "hikaye_d_saray" },
    m("Avlunun dibinde, nöbetçilerin bile bakmadığı bir kapı."),
    { t: "incele", prompt: "Dehlizin ağzı.", spots: [
      { x: 0.24, y: 0.45, label: "Kırağı", text: "Taşlarda kırağı var. Ama yüzüme vuran hava sıcak." },
      { x: 0.88, y: 0.55, label: "Meşale", text: "Meşalenin alevi içeri doğru eğiliyor. Selim'in mumu gibi." },
      { x: 0.5, y: 0.5, label: "Karanlık", text: "İçeriden derin bir uğultu. Bütün ülkenin ısısı buraya akıyor." },
    ] },
    m("Taşpınar'ın kırağısı, Karaçam'ın karı, Ayazkale'nin buzu.", true),
    m("Hepsinin ısısı buraya gelmiş."),
  ] },

  /** Büyük Ocak, savaştan önce (bir kez): Sungur mottoyu kendine çevirir. */
  buyuk_once: { id: "buyuk_once", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.5 }, { id: "kar", vol: 0.2 }] },
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m("Dehlizin dibinde Büyük Ocak. Mavi bir girdap; ortası kor gibi yanıyor."),
    m("Başında uzun kaftanlı bir adam. Avuçları ocağa uzanmış, buz mavisi."),
    soz("sungur", "Ölçerin çocuğu. Senin yüzünü on iki yıldır arıyorum."),
    soz("sungur", "Annen de bir zamanlar buraya kadar gelmişti. Seni kucağında taşıyarak."),
    soz("sungur", "Isı yok olmaz. Benim ocağıma gelir."),
    soz("sungur", "Bedelini başkaları öder."),
    soz("sen", "O ısı senin değil."),
    soz("sungur", "Isı kimin ki? Toplayanın olur."),
    { t: "bekle", ms: 800 },
  ] },

  /** Ocak'ın kalbi: Sungur yenilir ama Ocak kırılmaz; kırılırsa borç bir anda gelir. Nereye? Final e_final'de. */
  d_bahar: { id: "d_bahar", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.35 }] },
    { t: "gorsel", art: "yer_ardic_dehliz" },
    m("Sungur dizlerinin üstüne çöktü. Muhafızları dehlizden kaçtı."),
    m("Ocak'a yürüdüm. Mavi girdap yüzüme vurdu. Kırmak için elimi kaldırdım."),
    soz("sungur", "Kır. Kırarsan on iki yılın borcu bir anda gelir."),
    soz("sungur", "Nereye geleceğini biliyor musun? Ocak hesabı en yakındaki açık hesaba yazar."),
    m("Elim havada kaldı. Kolumun içinde bir şey kıpırdadı. Ocak'ın uğultusuyla aynı anda."),
    { t: "bekle", ms: 1200 },
    soz("sungur", "Gördün mü? Seni tanıyor."),
    m("Elimi indirdim. Ocak'ı kırmadım. Sungur'u Kül Ana'nın torunlarına bıraktım."),
    m("Dehlizden çıktığımda Ardıç'ın üstünde hava titriyordu. Kış bitmemişti.", true),
    m("Defterimi açmam gerekiyordu. Annemin bana söyleyemediği her şey orada yazılıydı."),
  ] },

  /* ================= Selim'in defteri: ticaretin yan hikâyesi ================= */

  /** Selim'in dersi: ucuz al, pahalı sat; ilk araba. */
  selim_ders: { id: "selim_ders", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.6 }] },
    { t: "gorsel", art: "hikaye_k_selim" },
    soz("selim", "Annen sana ısıyı öğretmiş. Ben de sana parayı öğreteyim; ikisi aynı kurala bakar."),
    soz("selim", "Bir yerde bol olan şey ucuzdur. Az olduğu yere götürürsen değerlenir."),
    m("Peynir Taşpınar'da ucuz, Karaçam'da pahalı. Kumaş tam tersi."),
    soz("selim", "Al şu arabayı. Tekeri gıcırdar ama yolu bilir."),
    m("Bir araba. Benim arabam.", true),
    soz("selim", "Bir şey daha: yükü tek başına yollama. Haydudun gözü korumasız arabadadır."),
  ] },

  /** İlk yük: kârla dönen ilk kervan; izci öğüdü. */
  selim_ilk_yuk: { id: "selim_ilk_yuk", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.7 }] },
    { t: "gorsel", art: "yer_karacam" },
    m("İlk kervanım kârla döndü. Avucumda bakırlar; sayıyorum, yeniden sayıyorum."),
    soz("selim", "Gördün mü? Isı gibi: bir yerde birikir, bir yerde eksilir."),
    soz("selim", "Ama yol her zaman sakin geçmez. Bir izci bul. Gözü olmayan kervan kördür."),
  ] },

  /** Çoban taşı: ateş topunun dizisi burada öğrenilir (kıvılcımda anlatılmaz). */
  isaret_is_yayla: { id: "isaret_is_yayla", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.3 }, { id: "koyun", vol: 0.4 }] },
    { t: "gorsel", art: "yer_yayla" },
    m("Hasan'ın çoban taşı. Yüzünde yanık bir iz var."),
    m("Parmağımı izin üstünde gezdirdim. İki işaretten oluşuyor."),
    { t: "bekle", ms: 600 },
    m("Önce Alev: ısıyı avucuma toplar."),
    m("Sonra Hilal: ısıyı tek bir hedefe gönderir."),
    m("Alev, sonra Hilal. Ateş topu.", true),
    soz("hasan", "Eski çobanlar kurdu böyle korkutmuş. Taşa bakıp öğrenmişler."),
    m("Diziyi defterimin büyüler sayfasına da yazdım. Savaşta kimse hatırlatmaz; aklımda tutacağım."),
  ] },

  /** İlk dövme: Karaçam'da Dövmeci Tolga; Lonca kalıbının sınırı, kendi rününün yavaş yolu. */
  dovmeci_ilk: { id: "dovmeci_ilk", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.4 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m("Dövmeci Tolga'nın dükkânı çarşının arka sokağında. Duvarda yüzlerce kalıp asılı."),
    soz("tolga", "Lonca kalıbı ezberdir. Herkes aynı on iki işareti öğrenir. Çabuk güç verir."),
    soz("sen", "Ya kalıbın yetmediği bir durum çıkarsa?"),
    soz("tolga", "O zaman ezberci çaresiz kalır. Kalıp düşünmez."),
    m("İğneyi koluma indirdi. Mürekkep soğuktu."),
    soz("tolga", "Kendi rününü yazarsan onu da dövebilirim. Yavaş başlar, günle güçlenir. Borç yazmaz."),
    soz("tolga", "Lonca kalıbı hızlıdır ama her gün dünyaya borç yazar. Hangisini yaptıracağın sana kalmış."),
  ] },

  /** Kayıp kervan: Selim'in izcisiz kervanı soyulur; tekerlekte yine tebeşir. */
  kayip_kervan: { id: "kayip_kervan", beats: [
    { t: "ses", layers: [{ id: "ruzgar", vol: 0.4 }, { id: "carsi", vol: 0.2 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m("Selim'in kendi kervanı dönmedi. İki gün sonra arabalar boş geldi."),
    { t: "incele", prompt: "Boş arabalar hanın avlusunda.", spots: [
      { x: 0.88, y: 0.86, label: "Tekerlek", text: "Tekerleğin iç yüzünde tebeşirle çizilmiş küçük bir çarpı. Yine." },
      { x: 0.4, y: 0.62, label: "Sürücü", text: "Sürücü kapının dibinde oturmuş. İzci tutmamışlar; ucuz olsun diye." },
    ] },
    soz("selim", "Tek başına tüccar haydudun lokmasıdır."),
    soz("selim", "Loncaya gir. Lonca kervanına kimse kolay dokunmaz; loncadan mal alan da ucuza alır."),
    soz("selim", "Aidat yüz bakır. Kâtip deponun başında oturur."),
  ] },

  /** Lonca kapısı: annenin adının yazıldığı deftere adın yazılır. */
  lonca_kapisi: { id: "lonca_kapisi", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.3 }] },
    { t: "gorsel", art: "yer_karacam_lonca" },
    m("Isı Loncası'nın defterine adımı yazdılar."),
    m("Annemin adının yazıldığı deftere."),
    m("Kâtip mührü bastı. Kar tanesi değil; terazi.", true),
    soz("selim", "Artık pazarlık senin lehine. Bir de… kendi hanını düşün. Kervanların bir yerde dinlenmeli."),
  ] },

  /** Kendi kervansarayın: ticaret hikâyesinin sonu. */
  kervansaray: { id: "kervansaray", beats: [
    { t: "ses", layers: [{ id: "carsi", vol: 0.5 }] },
    { t: "gorsel", art: "yer_karacam_han" },
    m("Karaçam'ın doğu kapısında eski bir kervansaray. Artık benim."),
    m("Arabalarım avluda dinleniyor. Korumalarım sıcak çorba içiyor."),
    soz("selim", "Annen ısının bir yere toplandığını söylerdi. Para da öyle."),
    soz("selim", "Ama sen onu tutmadın; yola çıkardın. Haydutlar artık bu kapının kimin olduğunu biliyor."),
  ] },
};
Object.assign(SCENES, TASPINAR_SCENES, YAN_SCENES);

/** Konuşanın görünen adı ve portresi: "sen" oyuncudur. */
export const SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  sen: { name: "Ben" },
  hasan: { name: "Hasan", portrait: "portre_hasan" },
  ayse: { name: "Muhtar Ayşe", portrait: "portre_ayse" },
  zehra: { name: "Şifacı Zehra", portrait: "portre_zehra" },
  yaren: { name: "Hancı Yaren", portrait: "portre_yaren" },
  selim: { name: "Tüccar Selim", portrait: "portre_selim" },
  derya: { name: "Usta Derya", portrait: "portre_derya" },
  gulizar: { name: "Aşçı Gülizar", portrait: "portre_gulizar" },
  anne: { name: "Annem", portrait: "portre_anne" },
  kayhan: { name: "Kayhan Bey" },
  kulana: { name: "Kül Ana", portrait: "portre_kulana" },
  sungur: { name: "Vezir Sungur" },
  tolga: { name: "Dövmeci Tolga" },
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
export const fill = (text: string, name: string, buyu = "ateş topu") => text.replace(/\{ad\}/g, name || "Yolcu").replace(/\{buyu\}/g, buyu);
