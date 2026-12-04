// Taşpınar tanışma sahneleri (Bölüm 1, G6–G25): her köylünün bir huyu var; cümleler kısa ve düz.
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
  nuri: { name: "Ressam Nuri", portrait: "portre_nuri" }, kemal: { name: "Demirci Kemal", portrait: "portre_kemal" }, elif: { name: "Elif" },
};

export const TASPINAR_SCENES: Record<string, Scene> = {
  t_firin: S("t_firin", [
    m("Fırının kapısı açıktı ama içeride kimse konuşmadı. Fadime hamuru yoğuruyordu."),
    soz("fadime", "Dal getirdin mi? Islak olmasın."),
    soz("sen", "Kuru. Koruda topladım."),
    soz("fadime", "Bir kere kontrol edeceğim. Herkes kuru diyor, sonra ekmek yanmıyor."),
    m("Dalı kırdı, kokladı, ocağa attı. Sonra ilk ekmeği bana uzattı."),
    soz("fadime", "Bedava değil. Emeğinin karşılığı. Yarın da gel, çıraklar yetişmiyor."),
    m("Sert biri. Ama ekmeği sıcaktı."),
  ]),
  t_degirmen: S("t_degirmen", [
    m("Değirmenin sesi dereden geliyordu. Ömer çarkın başında durmuş, dallara bakıyordu."),
    soz("omer", "Üç gündür dönmüyor."),
    soz("sen", "Dalları ben çıkarırım."),
    m("Ömer başını salladı. Soğuk suya girdim, dalları tek tek çektim. Çark ağır ağır döndü."),
    soz("omer", "Teşekkür ederim."),
    m("Başka bir şey demedi. Ama bir dilim peynir uzattı. Köyde böyle teşekkür ediyorlar."),
  ]),
  t_demir: S("t_demir", [
    m("Demirhanenin içi sıcak, duvarlar siyahtı. Kemal örsün başında bana bakmadı."),
    soz("kemal", "Çırağım gitti. Körüğü çevirebilir misin?"),
    soz("sen", "Denerim."),
    m("Bir öğleden sonra körüğü çevirdim. Kollarım yandı. Kemal bir kere bile teşekkür etmedi."),
    soz("kemal", "Fena değilsin."),
    m("Köylüler Kemal'in kimseye güvenmediğini söylüyor. Belki zamanla güvenir."),
  ]),
  t_boya: S("t_boya", [
    m("Nuri'nin evinin duvarları tablolarla doluydu. Hepsi aynı vadiyi gösteriyordu ama hiçbirinde insan yoktu."),
    soz("nuri", "Mor çiçek lazım. Kış gelmeden yetişmeli."),
    soz("sen", "Neden hiç insan çizmiyorsun?"),
    m("Fırçası havada kaldı."),
    soz("nuri", "Şehirde çok çizdim. Onlar da beni çizdi, bir tablo gibi sattılar."),
    m("Başka bir şey söylemedi. Çiçekleri aldı, uzun uzun baktı."),
  ]),
  t_dulger: S("t_dulger", [
    m("Çeşmenin oluğu çatlamıştı. Veli tahtayı tutarken ellerinin titrediğini gördüm."),
    soz("veli", "Gece sesler geliyor. Kapıma bir kazık daha çaktım."),
    soz("sen", "Kurt mu?"),
    soz("veli", "Kurttan fazlası. Sürü geliyor."),
    m("Oluğu sabitledik. Veli kazıkları iki kere sayıp bana döndü."),
    soz("veli", "Bir gün sana barikat kurmayı gösteririm. Köyü korumak için."),
  ]),
  t_keci: S("t_keci", [
    m("Hasan'ın yanında küçük bir kız ağlıyordu: Elif. Keçisi akşam dönmemişti."),
    soz("elif", "Adı Benek. Hiç uzaklaşmaz."),
    m("Koruda izlerini buldum. Keçi dikenli bir çalıya dolanmıştı."),
    soz("elif", "Teşekkür ederim! Annem hasta. Benek benimle uyuyor."),
    m("Elif keçiye sarıldı. Hasan başını salladı. Küçük bir köyde küçük şeyler büyük."),
  ]),
  t_otlar: S("t_otlar", [
    m("Zehra'nın evinin her yeri kurumuş otlarla doluydu. Kokulardan başım döndü."),
    soz("zehra", "Papatya buraya. Adaçayı şuraya. Karıştırma."),
    soz("sen", "Annemi tanıyor muydun?"),
    m("Elleri bir an durdu."),
    soz("zehra", "Bazı şeyleri zamanı gelince anlatırım."),
    m("Bir şey biliyordu. Ama kapıyı henüz açmadı."),
  ]),
  t_pazar: S("t_pazar", [
    m("Meydan tezgâhla doldu. Ayşe herkese yer gösteriyordu: kimin nerede duracağını, kime kimin komşu olacağını."),
    soz("ayse", "Fadime Ömer'in yanına konmaz; kavga ederler. Veli de ortaya."),
    soz("sen", "Hepsini nereden biliyorsun?"),
    soz("ayse", "Bu köyü kırk yıldır ben çeviriyorum."),
    { t: "sec", prompt: "Fadime ile Ömer'in tezgâhını nereye koyarsın?", secenekler: [
      { ad: "Ayrı uçlara koyarım.", flag: "pz_ayri", sonra: [soz("sen", "Kavga etmesinler diye ayrı uçlara koyuyorum."), soz("ayse", "Akıllıca. Pazar sakin geçer.")] },
      { ad: "Yan yana koyarım, barışsınlar.", flag: "pz_yan", sonra: [soz("sen", "Yan yana duracaklar. Konuşmadan barışılmaz."), soz("fadime", "Yan yana mı? Bana mı sordun?"), soz("omer", "Olur.")] },
    ] },
    m("Pazar günü ilk kez köylülerle birlikte güldüm. Ayşe beni artık adımla çağırıyor."),
  ]),
  t_un: S("t_un", [
    m("Ömer'in un çuvalları ağırdı. Dereden meydana beş sefer yaptım."),
    soz("omer", "Güvenilir adamsın."),
    soz("sen", "Neden bu kadar az konuşuyorsun?"),
    soz("omer", "Çarkın sesi konuşuyor. Ben dinliyorum."),
    m("İlk kez gülümsedi. Dost bildiği çok az kişi varmış. Artık ben de onlardan biriyim."),
  ]),
  t_barikat: S("t_barikat", [
    m("Veli meydanda kazıkları yere dizmişti. Uçları sivri, kenarları iplerle bağlı."),
    soz("veli", "Barikat üç şeyden olur: kazık, ip, sabır. Kazığı eğik dik, kurt üstüne atlamasın."),
    m("Birlikte bir sıra kurduk. Kazıkları eğik diktim, ipi çaprazladım."),
    soz("veli", "Sivri uç kurda değerse can kaybeder. Ama onu ancak yanına gelirse yer."),
    m("Defterime yeni bir sayfa ekledim: BARİKAT. Artık kurtlara karşı barikat kurabilirim."),
    m("Veli ilk kez rahat nefes aldı."),
  ]),
  t_gece: S("t_gece", [
    { t: "gorsel", art: null },
    m("Gece yaylada rüzgâr sertti. Hasan lambayı yüksek tuttu."),
    soz("hasan", "Dinle."),
    m("Uzaktan bir uluma geldi. Sonra bir tane daha. Sürüyü dolaştık, kimse kaybolmamıştı."),
    soz("hasan", "Bu sefer kuzuları almadılar. Ama yaklaşıyorlar."),
    m("Ağılda ateş yaktık. Hasan çorba ısıttı. Ayın altında kurtlar uzaktan bakıyordu."),
    m("Defterimdeki yaprağı ateşe yaklaştırdım. Isındıkça harfler belirdi."),
    { t: "metin", text: "ATEŞ. Isıyı tek yerde topla. Nefesin ona yakıt olur.", voice: "anne", center: true },
    soz("hasan", "O ne?"),
    soz("sen", "Annemin yaprağı. Isı görünce açılıyormuş."),
    soz("hasan", "Köylüler bundan korkar. Kimseye anlatma, sürüden önce."),
    m("Yaprağı defterime koydum. Ateşi çalışmam gerek; avucumda tutabilene kadar."),
  ]),
  t_fisilti: S("t_fisilti", [
    m("Meydanda herkes sustu. Ayşe yanıma geldi."),
    soz("ayse", "Ellerinde bir alev gördüler. Köy konuşuyor."),
    soz("sen", "Ben kimseye zarar vermem."),
    soz("ayse", "Biliyorum. Ama köy korkunun akıl yürütmesini sevmez."),
    m("Biraz uzakta Fadime kolunu bağlamış, bakıyordu. Veli kapısına çekilmişti. Nuri ise merakla gülümsedi."),
    { t: "sec", prompt: "Köye ne anlatırsın?", secenekler: [
      { ad: "Her şeyi açıkça anlatırım.", flag: "fi_acik", sonra: [soz("sen", "Defterimi ve alevi anlatacağım. Saklayacak bir şeyim yok."), soz("ayse", "Cesursun. Herkes dinleyecek mi bilmem.")] },
      { ad: "Korkulacak bir şey olmadığını söylerim.", flag: "fi_gizli", sonra: [soz("sen", "Zarar vermem. Kimsenin kapısına gelmem."), soz("veli", "Kapıma gelme yeter.")] },
      { ad: "Yarın meydanda küçük bir alev gösteririm.", flag: "fi_gosteri", sonra: [soz("sen", "Yarın meydanda küçük bir alev yakacağım. Kendi gözünüzle görün."), soz("nuri", "Ben geleceğim. Yakından çizmek isterim.")] },
    ] },
    soz("ayse", "Zaman geçer. Bazıları alışır, bazıları alışmaz."),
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
    m("Annemin defterindeki çizim aklıma geldi."),
  ]),
  t_kopek: S("t_kopek", [
    m("Hasan yavruyu bana uzattı. Kulakları kara, gözleri hâlâ yarı kapalı."),
    soz("hasan", "Adı Karabaş. Sana güvenecek."),
    m("Yavru kolumda uyudu. İlk kez bu köyde biri bana sadece güvendi."),
  ]),
  t_hazirlik: S("t_hazirlik", [
    m("Kemal kazıkları bir demete bağlamıştı. Ucunu elimle yontmamı istedi."),
    soz("kemal", "Akyele'nin inine mi gidiyorsun?"),
    soz("sen", "Evet."),
    soz("kemal", "Akyele zeki. Kazığı sağa değil, ayak izine koy. Dönersen anlatırsın."),
    m("Sonra eliyle omzuma dokundu. İlk kez."),
    soz("kemal", "Çırak olabilirsin. Önce dön."),
  ]),
};
