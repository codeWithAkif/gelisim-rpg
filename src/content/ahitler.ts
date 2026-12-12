// Ahitler: ilk Ölçer Temür'ün izi (docs/ahitler.md). Her kadim büyü, bin yıl önce verilmiş bir sözün nişanıyla gelir.
// Üç adım: eşyayı bulmak (ah_*_bul), büyüyü bir süre kullanmak (ah_*_cagri: kullanım eşiği), hikâyeyi öğrenmek (ah_*_1…).
// Hikâyenin son görevi bitince ahit tamamlanır: büyü güçlenir, görünüşü değişir (engine/ahit.ts).
// Temür ölçerdi, Ilgın ezberlerdi; kavuşamadılar. Ilgın hâlâ kuzeyde Kış'a ninni söylüyor; Temür'ün sonu bilinmiyor.
// Yalnız tür alır (döngüsel bağımlılık olmasın).
import { _t } from "../i18n";
import type { QuestDef } from "./world";
import type { Milestone } from "./story";
import type { Scene, Beat } from "./scenes";
import type { GameState } from "../engine/state";
import type { SecimEtki } from "./taspinar";

export interface Ahit {
  id: string; ad: string;
  nisan: string;          // kadim eşya
  buyu: string;           // eşyanın öğrettiği büyü
  son: string;            // ahdi tamamlayan görev
  tur?: string;           // ahit tamamlanınca görünüşü değişen büyü türü (ui/spell-paint.ts)
  karsi: string;          // ahdin karşı tarafı (defterde hikâye bitince yazılır)
  ani: string;            // defterde tek satırlık anı
  bosSayfa?: boolean;     // sayaca girmez: karşı tarafı yazılmamış ahit
  kendi?: boolean;        // sayaca girmez: oyuncunun kendi ahdi (10. Ahd, content/onuncu-ahit.ts)
}
export const AHITLER: Ahit[] = [
  { id: "tuy", ad: _t("Kara tüy"), nisan: "kara_tuy", buyu: "karga_surusu", son: "ah_tuy_3", tur: "karga", karsi: _t("Kargalar"), ani: _t("Gözümüz senin gözün.") },
  { id: "kok", ad: _t("Yaşlı ardıç kökü"), nisan: "ardic_koku", buyu: "sarmasik", son: "ah_kok_3", tur: "sarmasik", karsi: _t("Ormanın son ardıcı"), ani: _t("Bunu taşı. Beni değil.") },
  { id: "gol", ad: _t("Göl taşı"), nisan: "gol_tasi", buyu: "gol_uyanisi", son: "ah_gol_3", karsi: _t("Kuruyan göl"), ani: _t("Su, onun sesini dinler gibi kıyıya kadar yükseldi.") },
  { id: "kabza", ad: _t("Paslı kabza"), nisan: "pasli_kabza", buyu: "yer_kiliclari", son: "ah_kabza_4", tur: "kilic", karsi: _t("Geçidi tutan bölük"), ani: _t("Yüz kırk üç. Emir gelmedi. Bırakmadık.") },
  { id: "kurt", ad: _t("Kurt dişi"), nisan: "kurt_disi", buyu: "suru_hucumu", son: "ah_kurt_3", karsi: _t("Kurtlar"), ani: _t("Sürü bir çocuğu evine taşıdı.") },
  { id: "civi", ad: _t("Gök çivisi"), nisan: "gok_civisi", buyu: "firtina_yagmuru", son: "ah_civi_2", karsi: _t("Fırtına"), ani: _t("Yıldırımın nereye düşeceğini o gün ilk kez yanlış ölçtü.") },
  { id: "dag", ad: _t("Dağ yüreği"), nisan: "dag_yuregi", buyu: "dagin_ofkesi", son: "ah_dag_3", karsi: _t("Dağ"), ani: _t("Ölçtün, ama kurtaramadın.") },
  { id: "kor", ad: _t("İlk kor"), nisan: "ilk_kor", buyu: "ahdin_alevi", son: "ah_kor_3", karsi: _t("Ateş"), ani: _t("Yalnızca sana verileni yak.") },
  { id: "sac", ad: _t("Ilgın'ın saç teli"), nisan: "ilgin_sac_teli", buyu: "kis_ninnisi", son: "ah_sac_2", karsi: _t("Kış"), ani: _t("Susarsa Kış uyanacaktı.") },
  { id: "on", ad: _t("Annenin gözyaşı"), nisan: "annenin_gozyasi", buyu: "yavrular", son: "ah_on_ahit", karsi: _t("İrbis Ana"), ani: _t("Yavrularıma bak. Onlar da sana bakacak."), kendi: true },
  { id: "bos", ad: _t("Boş sayfa"), nisan: "bos_sayfa", buyu: "olculmez", son: "ah_bos", karsi: _t("Yazılmamış"), ani: _t("Hâlâ yazıyor mu acaba?"), bosSayfa: true },
];

/* ---------- rastlantı ve kadim yardım ---------- */
/** Ahdin başı bir görevle gelmez: bu yerde etrafı ararken karşına çıkar (engine/rastlanti.ts). */
export interface AhitIz { id: string; yer: string; after: string; bayrak: string; nisan: string; ilk: string }
export const AHIT_IZ: AhitIz[] = [
  { id: "tuy", yer: "yayla", after: "kivilcim", bayrak: "iz_tuy", nisan: "kara_tuy", ilk: "ah_tuy_bul" },
  { id: "kok", yer: "koru", after: "ates_kurt", bayrak: "iz_kok", nisan: "ardic_koku", ilk: "ah_kok_bul" },
];
/** Ahdin son savaşında can azalınca yetişen karşı taraf (engine/kadim-yardim.ts): büyünün kendi etkisi, bütün düşmanlara. */
export interface KadimYardim { spell: string; tur: "karga" | "sarmasik"; kisa: string; metin: string }
export const AHIT_YARDIM: Record<string, KadimYardim> = {
  ah_tuy_3: { spell: "karga_surusu", tur: "karga", kisa: _t("Kargalar geldi!"), metin: _t("Gökyüzü karardı: ak kanatlının ardından yüzlerce karga indi, kurtların gözlerine daldı.") },
  ah_kok_3: { spell: "sarmasik", tur: "sarmasik", kisa: _t("Kökler tuttu!"), metin: _t("Toprak kıpırdadı: yaşlı ardıcın kökleri yerden fırlayıp baltacıların bileklerine dolandı.") },
};
/** Ahitlerin savaş haritaları (content/world.ts MAPS'e eklenir). flock: düşmanların gözündeki hedef (yavru kargalar, yaşlı ardıç). */
export const AHIT_MAPS = {
  kuru_agac: {
    name: _t("Kuru ağacın dibi"),
    rows: [
      "^^,..,^",
      "^,.,,.,",
      ",..*..,",
      ".,...,.",
      "..,.^,.",
      ".,..,..",
      "^..,..^",
    ],
    starts: [{ name: _t("Ağacın dibi"), at: [3, 3] as [number, number], note: _t("Yavruların yanında; her yandan gelinebilir.") },
      { name: _t("Kayalığın önü"), at: [1, 5] as [number, number], note: _t("Arkan kaya; ağaçtan biraz uzak.") }],
    enemies: [[1, 1], [5, 1], [3, 0]] as [number, number][],
    flock: [3, 2] as [number, number],
  },
  ardic_koru: {
    name: _t("Yaşlı ardıcın boşluğu"),
    rows: [
      "**,.,**",
      "*,...,*",
      ",..*..,",
      ".,...,.",
      "*,.,.,*",
      "**...**",
      "***.***",
    ],
    starts: [{ name: _t("Ardıcın önü"), at: [3, 3] as [number, number], note: _t("Ağacın önünde; baltacılar seni geçmeden ağaca varamaz.") }],
    enemies: [[3, 6], [2, 5], [4, 5]] as [number, number][],
    flock: [3, 2] as [number, number],
  },
};

/* ---------- kadim eşyalar ---------- */
// Açıklama yalnız tuhaf bir ayrıntı söyler; eşyanın ne olduğu hikâyede öğrenilir.
export const AHIT_RELICS = {
  gol_tasi: { id: "gol_tasi", name: _t("Göl taşı"), source: _t("Eski göl yatağı"), desc: _t("Yosun tutmuş bir taş; avuçta hiç kurumuyor. Kulağına tutunca çok uzakta biri şarkı söylüyor gibi. Yeni büyü: Göl uyanışı."), boosts: { su_buyu: 3, isitme: 1 } },
  kurt_disi: { id: "kurt_disi", name: _t("Kurt dişi"), source: _t("Geçidin kurt inleri"), desc: _t("Sürü başının bıraktığı bir diş. Çağırınca kurtların arasında hep küçük bir gölge koşuyor. Yeni büyü: Sürü hücumu."), boosts: { toprak_buyu: 2, hava_buyu: 2, stres: 1 } },
  gok_civisi: { id: "gok_civisi", name: _t("Gök çivisi"), source: _t("Ayazkale'nin tepesi"), desc: _t("Gökten düşmüş demirden bir çivi. Kaldırınca gök gürültüsünün içinde bir kahkaha duyuluyor. Yeni büyü: Fırtına yağmuru."), boosts: { simsek_buyu: 3, hava_buyu: 1 } },
  dag_yuregi: { id: "dag_yuregi", name: _t("Dağ yüreği"), source: _t("Ayazkale'nin eski madenleri"), desc: _t("Hâlâ sıcak, kalp gibi atan bir taş. Yarık kapanırken kayaların arasından bir inilti geliyor. Yeni büyü: Dağın öfkesi."), boosts: { toprak_buyu: 3, ates: 1 } },
  ilk_kor: { id: "ilk_kor", name: _t("İlk kor"), source: _t("Yanmış Ölçer okulunun altı"), desc: _t("Avuçta yanan ama eli yakmayan bir kor. Bir an titreyip yanmayı sürdürüyor, sanki bir şeyi hatırlıyor. Yeni büyü: Ahdin alevi."), boosts: { ates: 4, irade: 1 } },
  ilgin_sac_teli: { id: "ilgin_sac_teli", name: _t("Ilgın'ın saç teli"), source: _t("Kuzey"), desc: _t("Buzun içinden çıkan tek bir saç teli. Dokununca kuzeyden gelen şarkı bir an duruyor. Yeni büyü: Kış ninnisi."), boosts: { ayaz_buyu: 4, stres: 2 } },
  bos_sayfa: { id: "bos_sayfa", name: _t("Boş sayfa"), source: _t("Temür'ün kulübesi"), desc: _t("Temür'ün defterinin son sayfası. Üstünde \"Ilgın için\" yazıyor; gerisi boş, mürekkebi hâlâ ıslak. Yeni büyü: Ölçülmez."), boosts: { analiz: 3, mana: 3, hafiza: 2 } },
};

/* ---------- seçimlerin etkisi ---------- */
export const AHIT_SECIM: Record<string, SecimEtki> = {
  ah_kurt_birak: { gains: { stres: 0.6, anatomi_hayvan: 0.4 }, metin: _t("Sürüye av yerini bıraktın: Soğukkanlılık gelişti.") },
  ah_kurt_vur: { gains: { refleks: 0.5 }, metin: _t("Sürü başıyla dövüştün: Refleks gelişti.") },
  ah_kor_isi: { gains: { irade: 0.6 }, metin: _t("Ateşe kendi ısından verdin: İrade gelişti.") },
  ah_kor_odun: { gains: { analiz: 0.5 }, metin: _t("Ateşe odun verdin: Analiz gelişti.") },
};

export const AHIT_SPEAKERS: Record<string, { name: string; portrait?: string }> = {
  temur: { name: _t("Temür") }, ilgin: { name: _t("Ilgın") }, tugrul: { name: _t("Bölükbaşı Tuğrul") }, ardic_nine: { name: _t("Ardıç Nine") },
  selvi: { name: _t("Kara Selvi") }, bey: { name: _t("Bey") }, ates_ses: { name: _t("Ateş") }, ayaz: { name: _t("Ayaz") }, sozevi: { name: _t("Söz Evi'nin yaşlısı") },
};

/* ---------- görevler ---------- */
// Bulma görevi bölümün bir sayfasından sonra açılır; hikâye görevleri eşyanın çağrısından (ah_*_cagri) sonra.
const Q = (o: QuestDef): QuestDef => o;
export const AHIT_QUESTS: QuestDef[] = [
  // 1. Kara tüy: kül yılı. Görevle verilmez: yaylada etrafı ararken ak kanatlı karga paranı kapar (ah_tuy_iz, engine/rastlanti.ts),
  // peşinden gidilir, tahtanın bilmecesi çözülür, kuru ağacın kurtlarıyla savaşılır (kargalar en son yetişir), tüy en sonda gelir.
  Q({ id: "ah_tuy_bul", after: "ah_tuy_iz", title: _t("Parlak şey hırsızı"), giverNpc: "hasan", importance: "onemli", minutes: 60, at: "yayla", doneText: _t("Uçuruma tırman"),
    oyun: { kind: "tirmanma", ad: _t("Karga yuvasına tırman"), beceri: "ust_govde" },
    text: _t("Ak kanatlı bir karga bakır paranı kapıp yaylanın üstündeki uçuruma uçtu. Köyde bir haftadır kaybolan parlak şeyler de belki oradadır."),
    rewards: { money: 3, gains: { ust_govde: 0.8, gorus: 0.4 }, note: _t("Yuvada köyün kayıp her şeyi vardı, paran da. Ak kanatlı karga ise yaylanın tepesindeki kuru ağaca uçup seni bekliyor.") } }),
  Q({ id: "ah_tuy_1", after: "ah_tuy_bul", title: _t("Ak kanatlı karga"), giverNpc: "hasan", importance: "onemli", minutes: 45, at: "yayla", doneText: _t("Kargayı izle"),
    oyun: { kind: "iz", ad: _t("Ak kanatlının izini sür"), beceri: "gorus" },
    text: _t("Ak kanatlı karga bir dalda bekliyor, yaklaşınca bir sonrakine uçuyor. Hasan onu görünce sustu: \"O kuş benim dedemin zamanında da vardı.\""),
    rewards: { gains: { gorus: 0.6, analiz: 0.4 }, note: _t("Ak kanatlı karga seni yayladaki kuru ağaca götürdü.") } }),
  Q({ id: "ah_tuy_2", after: "ah_tuy_1", title: _t("Kül yılı"), giverNpc: "hasan", importance: "onemli", minutes: 45, at: "yayla", doneText: _t("Çentikleri oku"),
    text: _t("Kuru ağacın kovuğundaki tahta baştan sona çentiklerle dolu; her sıranın başında bir işaret var. Biri bunları bir şey anlamak için saymış."),
    rewards: { gains: { hafiza: 0.6, analiz: 0.8 }, note: _t("Çentikler, bin yıl önce düşen kargaların hangi yönden geldiğiydi.") } }),
  Q({ id: "ah_tuy_3", after: "ah_tuy_2", title: _t("Kuru ağacın kurtları"), giverNpc: "hasan", importance: "hayati", minutes: 60, at: "yayla", doneText: _t("Kuru ağaca koş"),
    battle: { enemies: ["kurt", "kurt", "kurt"], map: "kuru_agac" },
    text: _t("Kuru ağacın dibine bir kurt sürüsü dadandı; yuvadan düşen yavru kargaları avlıyorlar. Ak kanatlı karga ağacın tepesinden çığlık çığlığa sana bakıyor."),
    rewards: { money: 4, relics: ["kara_tuy"], gains: { kardiyo: 0.6, hava_buyu: 0.8 }, note: _t("Kargalar sana bir tüy bıraktı: Karga sürüsü artık senin, ahdi de tamam.") } }),

  // 2. Yaşlı ardıç kökü: kırk gece. Koruda etrafı ararken yol yer değiştirir (ah_kok_iz); ağaç bulunur, halkaları sıralanır,
  // baltacılara karşı korunur (kökler en son yetişir), kök en sonda gelir.
  Q({ id: "ah_kok_bul", after: "ah_kok_iz", title: _t("Yer değiştiren ağaç"), giverNpc: "veli", importance: "onemli", minutes: 60, at: "koru", doneText: _t("Ağacı bul"),
    oyun: { kind: "iz", ad: _t("Dalların yönünü oku"), beceri: "cevresel" },
    text: _t("Korudaki yollar sen yürürken yer değiştiriyor; bir an yaşlı bir ardıç gördün, sonra kayboldu. Veli balta vurmaya gidenlerin hep yolu şaşırdığını söylüyor."),
    rewards: { money: 2, gains: { cevresel: 0.8, toprak_buyu: 0.4 }, note: _t("Ağacın dibinde bir kök eline dokundu, sonra geri çekildi. Henüz değil.") } }),
  Q({ id: "ah_kok_1", after: "ah_kok_bul", title: _t("Ardıç Nine"), giverNpc: "zehra", importance: "onemli", minutes: 40, at: "koru", doneText: _t("Yaprakları ayır"),
    oyun: { kind: "ayikla", ad: _t("Ardıç yapraklarını ayır"), beceri: "simya", tema: "dal" },
    text: _t("Zehra yaşlı ardıcı duyunca bir an durdu: \"Ardıç Ninem…\" Kim olduğunu sorunca cevap vermedi; ağacın yapraklarından bir demet getirmeni istedi."),
    rewards: { gains: { simya: 0.6, insan_okuma: 0.4 }, note: _t("Zehra'nın ninesinin ninesi, ormanın halkından gelmiş.") } }),
  Q({ id: "ah_kok_2", after: "ah_kok_1", title: _t("Halkalar"), giverNpc: "zehra", importance: "onemli", minutes: 50, at: "koru", doneText: _t("Ağaca dokun"),
    text: _t("Zehra'nın türküsü halkalarında bir halkın adları yazılı bir ağaçtan söz ediyor. Yaşlı ardıcın gövdesine dokunup halkaları okuman gerek."),
    rewards: { gains: { odak: 0.6, hafiza: 0.6 }, note: _t("Ağacın halkalarında ormanın halkının adları vardı.") } }),
  Q({ id: "ah_kok_3", after: "ah_kok_2", title: _t("Baltacılar"), giverNpc: "veli", importance: "hayati", minutes: 60, at: "koru", doneText: _t("Ağacı koru"),
    battle: { enemies: ["baltaci", "baltaci", "baltaci"], map: "ardic_koru" },
    text: _t("Lonca'nın baltacıları yaşlı ardıcı kesmeye geldi. Bu kez yolu şaşırmadılar: ağaç sana yolu gösterirken onlar da arkandan izledi."),
    rewards: { money: 4, relics: ["ardic_koku"], gains: { cevresel: 0.6, toprak_buyu: 0.8 }, note: _t("Yaşlı ardıç avucuna bir kök bıraktı: Sarmaşık bağı artık senin, ahdi de tamam.") } }),

  // 3. Göl taşı: Ilgın
  Q({ id: "ah_gol_bul", after: "k_varis", title: _t("Göl yatağındaki ses"), giverNpc: "omer", importance: "onemli", night: true, minutes: 60, at: "dere", doneText: _t("Sesi izle"),
    oyun: { kind: "ezgi", ad: _t("Şarkının geldiği yer"), beceri: "isitme" },
    text: _t("Ömer, değirmenin yukarısındaki kurumuş göl yatağından her yıl aynı gece bir kadın sesinin geldiğini söylüyor: \"Dedem de duyardı. Bu gece o gece.\""),
    rewards: { money: 2, relics: ["gol_tasi"], gains: { isitme: 0.8, su_buyu: 0.4 }, note: _t("Sesin kesildiği yerde, yosun tutmuş, hâlâ ıslak bir taş buldun.") } }),
  Q({ id: "ah_gol_1", after: "ah_gol_cagri", title: _t("Yıkık bent"), giverNpc: "omer", importance: "onemli", minutes: 50, at: "dere", doneText: _t("Bendin taşlarını oku"),
    oyun: { kind: "iz", ad: _t("Taşların üstündeki arma"), beceri: "analiz" },
    text: _t("Göl uyanışının su sütunu her yükselişte bir an durup bir şeyi dinliyor gibi. Ömer göl yatağının ağzında yıkık bir bent olduğunu hatırladı."),
    rewards: { gains: { analiz: 0.6, mekansal: 0.4 }, note: _t("Bendin taşlarında eski bir beyin arması var.") } }),
  Q({ id: "ah_gol_2", after: "ah_gol_cagri", requires: ["ah_gol_1"], title: _t("Yağmur şarkısı"), giverNpc: "omer", importance: "onemli", night: true, minutes: 50, at: "dere", doneText: _t("Şarkıyı dinle"),
    oyun: { kind: "ezgi", ad: _t("Eski şarkının sözleri"), beceri: "hafiza" },
    text: _t("O gece göl yatağında ses yine duyuluyor; bu kez taş avucundayken sözleri de seçebiliyorsun."),
    rewards: { gains: { hafiza: 0.6, isitme: 0.6 }, note: _t("Şarkıyı söyleyen kadının adı Ilgın'mış.") } }),
  Q({ id: "ah_gol_3", after: "ah_gol_cagri", requires: ["ah_gol_2"], title: _t("Bendin yıkıldığı gün"), giverNpc: "omer", importance: "hayati", minutes: 60, at: "dere", doneText: _t("Kaynağı aç"),
    oyun: { kind: "odun", ad: _t("Kaynağı tıkayan taşlar"), beceri: "ust_govde", tema: "dal" },
    text: _t("Bendin kalıntısının altında, eski kaynağın ağzı hâlâ taşlarla tıkalı. Ömer elinde kazmayla bekliyor."),
    rewards: { money: 5, gains: { ust_govde: 0.6, su_buyu: 0.8 }, note: _t("Ahit tamamlandı: Göl uyanışı yükselirken uzaktan bir şarkının tek notası duyuluyor.") } }),

  // 4. Paslı kabza: yüz kırk üç gün
  Q({ id: "ah_kabza_bul", after: "k_defter", title: _t("Demirin şarkısı"), giverNpc: "selim", importance: "onemli", night: true, minutes: 90, at: "ayaz_gecit", doneText: _t("Tabyaya in"),
    oyun: { kind: "savustur", ad: _t("Gölgelerin kılıçları"), beceri: "refleks" },
    text: _t("Selim, geçide çıkan yolun kenarındaki yıkık taş tabyaya kervancıların uğramadığını söylüyor: geceleri orada demirin şarkı söylediği, otun bin yıldır bitmediği anlatılırmış."),
    rewards: { money: 3, relics: ["pasli_kabza"], gains: { refleks: 0.8, kilic: 0.4 }, note: _t("Taşa saplı kırık kılıcın kabzasını çektin; gölgeler durdu, bir an sana baktı ve kayboldu.") } }),
  Q({ id: "ah_kabza_1", after: "ah_kabza_cagri", title: _t("Yüz kırk üç çentik"), giverNpc: "gulizar", importance: "onemli", minutes: 50, at: "ayaz_gecit", doneText: _t("Duvarı oku"),
    oyun: { kind: "hafiza", ad: _t("Duvardaki nöbet listesi"), beceri: "hafiza" },
    text: _t("Kılıçlar her çıkışında bir an sana doğru eğiliyor; birinin üstünde \"Tuğrul\" diye bir ad kazılı. Gülizar, tabyanın duvarlarında yazılar olduğunu duymuş."),
    rewards: { gains: { hafiza: 0.6, analiz: 0.6 }, note: _t("Duvara yetmiş ad ve yüz kırk üç gün kazınmıştı.") } }),
  Q({ id: "ah_kabza_2", after: "ah_kabza_cagri", requires: ["ah_kabza_1"], title: _t("Gönderilmemiş mektuplar"), giverNpc: "gulizar", importance: "onemli", minutes: 50, at: "ayaz_gecit", doneText: _t("Taşların altını ara"),
    oyun: { kind: "iz", ad: _t("Tuğrul'un saklama yeri"), beceri: "iz_surme" },
    text: _t("Duvarın son satırının altında bir taş oynuyor. Tuğrul kardeşine mektuplar yazmış, ama hiçbirini gönderememiş."),
    rewards: { gains: { iz_surme: 0.6, insan_okuma: 0.6 }, note: _t("Mektuplar bir deri kesenin içinde, kurumuş bir çiçekle birlikte duruyordu.") } }),
  Q({ id: "ah_kabza_3", after: "ah_kabza_cagri", requires: ["ah_kabza_2"], title: _t("Beyin sofrası"), giverNpc: "gulizar", importance: "onemli", minutes: 50, at: "ayaz_mutfak", doneText: _t("Eski defteri aç"),
    oyun: { kind: "ayikla", ad: _t("Mahzendeki eski defterler"), beceri: "analiz" },
    text: _t("Gülizar, kalenin mahzeninde bin yıllık bir barış fermanının sureti olduğunu söylüyor. Ayazkale'yi kuran beyin soyu, o geçidin savaşını yapanlardanmış."),
    rewards: { gains: { analiz: 0.6, gorgu: 0.6 }, note: _t("Fermanın tarihi, duvardaki ilk çentikten öncesine düşüyordu.") } }),
  Q({ id: "ah_kabza_4", after: "ah_kabza_cagri", requires: ["ah_kabza_3"], title: _t("Ad ad"), giverNpc: "gulizar", importance: "hayati", night: true, minutes: 60, at: "ayaz_gecit", doneText: _t("Fermanı oku"),
    oyun: { kind: "mum", ad: _t("Yetmiş ad"), beceri: "irade" },
    text: _t("Tabyada, bin yıl önce okunan fermanı bir kez daha, yüksek sesle okumak istiyorsun; Gülizar yetmiş adı bir kâğıda yazıp sana verdi."),
    rewards: { money: 6, gains: { irade: 0.8, toprak_buyu: 0.8 }, note: _t("Ahit tamamlandı: Yerden kılıçlar artık önce selam duruyor, sonra iniyor.") } }),

  // 5. Kurt dişi: kurtların büyüttüğü kız
  Q({ id: "ah_kurt_bul", after: "a_gecit", title: _t("Öldürmeyen sürü"), giverNpc: "gulizar", importance: "onemli", minutes: 60, at: "ayaz_gecit", doneText: _t("İne yaklaş"),
    oyun: { kind: "yaklas", ad: _t("Sürü başına yaklaş"), beceri: "odak" },
    text: _t("Geçidin kurt inlerinde bir sürü başı yolcuları geçirmiyor, ama kimseyi de öldürmüyor; Gülizar onu kapıdan uzaktan gördüğünü, gözlerinin bir insanınki gibi baktığını söylüyor."),
    rewards: { money: 2, relics: ["kurt_disi"], gains: { odak: 0.8, anatomi_hayvan: 0.4 }, note: _t("Sürü başı önüne bir diş bırakıp geri çekildi.") } }),
  Q({ id: "ah_kurt_1", after: "ah_kurt_cagri", title: _t("Kıtlık kışı"), giverNpc: "gulizar", importance: "onemli", minutes: 45, at: "ayaz_gecit", doneText: _t("Eski av yolunu bul"),
    oyun: { kind: "iz", ad: _t("Kurtların av yolu"), beceri: "iz_surme", tema: "kurt" },
    text: _t("Sürü hücumunda kurtların arasında hep küçük, iki ayağı üstünde koşan bir gölge var. Gülizar, geçidin eski köyünde bir çocuğun kurtlarla yaşadığı masalını hatırladı."),
    rewards: { gains: { iz_surme: 0.6, anatomi_hayvan: 0.6 }, note: _t("Kayalara iki ayrı çizgi kazınmıştı: biri köyün, biri kurtların.") } }),
  Q({ id: "ah_kurt_2", after: "ah_kurt_cagri", requires: ["ah_kurt_1"], title: _t("Dişi kurdun ini"), giverNpc: "gulizar", importance: "onemli", minutes: 45, at: "ayaz_gecit", doneText: _t("İne in"),
    oyun: { kind: "yaklas", ad: _t("Uyuyan yavruların yanından"), beceri: "odak" },
    text: _t("Çizgilerin bittiği yerde eski bir in var; içinden hâlâ yavru sesleri geliyor."),
    rewards: { gains: { odak: 0.6, stres: 0.6 }, note: _t("İnin duvarında küçük bir elin izleri vardı.") } }),
  Q({ id: "ah_kurt_3", after: "ah_kurt_cagri", requires: ["ah_kurt_2"], title: _t("Gece koşusu"), giverNpc: "gulizar", importance: "hayati", night: true, minutes: 60, at: "ayazkale", doneText: _t("Sürüyle koş"),
    oyun: { kind: "kosu", ad: _t("Sürüyle birlikte"), beceri: "kardiyo" },
    text: _t("Bu gece geçitten kaleye kadar kurtlar sıra hâlinde koşacak; sürü başı seni de yanına çağırıyor."),
    rewards: { money: 5, gains: { kardiyo: 0.6, toprak_buyu: 0.6, hava_buyu: 0.6 }, note: _t("Ahit tamamlandı: Sürü hücumunun ortasında artık küçük bir kız koşuyor.") } }),

  // 6. Gök çivisi: fırtınanın sevinci
  Q({ id: "ah_civi_bul", after: "a_iceride", title: _t("Tepeden ayrılmayan fırtına"), giverNpc: "gulizar", importance: "onemli", minutes: 60, at: "ayazkale", doneText: _t("Tepeye çık"),
    oyun: { kind: "tirmanma", ad: _t("Yıldırımların arasından"), beceri: "refleks" },
    text: _t("Kalenin üstündeki tepeye her yıl aynı günlerde bir fırtına çöküyor ve tepeden hiç ayrılmıyor; Gülizar bu yıl fırtınanın erken geldiğini, tepede bir şeyin parladığını söylüyor."),
    rewards: { money: 3, relics: ["gok_civisi"], gains: { refleks: 0.8, simsek_buyu: 0.4 }, note: _t("Tepedeki taşa çakılı çiviyi çekince fırtına bir an sustu.") } }),
  Q({ id: "ah_civi_1", after: "ah_civi_cagri", title: _t("Çivilenmiş fırtına"), giverNpc: "gulizar", importance: "onemli", minutes: 50, at: "ayazkale", doneText: _t("Taşı oku"),
    oyun: { kind: "isaret", ad: _t("Taştaki eski dua"), beceri: "analiz" },
    text: _t("Fırtına yağmurunda, gök gürültüsünün içinde bir an kahkaha duyuluyor. Çivinin çıktığı taşın üstünde eski bir dua kazılı."),
    rewards: { gains: { analiz: 0.6, simsek_buyu: 0.4 }, note: _t("Dua, fırtınayı tepeye bağlamak için okunmuştu.") } }),
  Q({ id: "ah_civi_2", after: "ah_civi_cagri", requires: ["ah_civi_1"], title: _t("Yıldırımla yarış"), giverNpc: "gulizar", importance: "hayati", minutes: 60, at: "ayazkale", doneText: _t("Fırtınada koş"),
    oyun: { kind: "denge", ad: _t("Islak taşların üstünde"), beceri: "esneklik" },
    text: _t("Bir fırtına gecesi tepede iki kişi yıldırımların arasından koşmuş; çiviyi tutunca o geceyi görebiliyorsun."),
    rewards: { money: 5, gains: { esneklik: 0.6, simsek_buyu: 0.8, hava_buyu: 0.4 }, note: _t("Ahit tamamlandı: Fırtına yağmurunun yıldırımları artık dans eder gibi düşüyor.") } }),

  // 7. Dağ yüreği: kimi kurtarırsın
  Q({ id: "ah_dag_bul", after: "a_koy", title: _t("İnleyen maden"), giverNpc: "kemal", importance: "onemli", minutes: 70, at: "ayazkale", doneText: _t("Madene in"),
    oyun: { kind: "kosu", ad: _t("Çöken tavanın altından"), beceri: "kardiyo" },
    text: _t("Kemal, babasının Ayazkale'nin eski madenlerinden gelen demirle çalıştığını, ama dedesinin oraya inmeyi yasakladığını anlatıyor: \"Dağ inler,\" dermiş, \"çünkü bir şey hatırlıyor.\""),
    rewards: { money: 3, relics: ["dag_yuregi"], gains: { kardiyo: 0.8, toprak_buyu: 0.4 }, note: _t("Dağın dibinde hâlâ sıcak, kalp gibi atan bir taş buldun.") } }),
  Q({ id: "ah_dag_1", after: "ah_dag_cagri", title: _t("Madenciler"), giverNpc: "kemal", importance: "onemli", minutes: 45, at: "demirhane", doneText: _t("Kemal'in sandığını aç"),
    oyun: { kind: "ocak", ad: _t("Eski körük"), beceri: "demircilik" },
    text: _t("Dağın öfkesi yarığı kapanırken kayaların arasından bir inilti geliyor. Kemal'in demirhanesinin dibinde, dedesinden kalma bir sandık var."),
    rewards: { gains: { demircilik: 0.6, hafiza: 0.4 }, note: _t("Sandıkta bir madenci feneri ve bir kadının adı yazılı bir kazma vardı: Selvi.") } }),
  Q({ id: "ah_dag_2", after: "ah_dag_cagri", requires: ["ah_dag_1"], title: _t("Çöküş"), giverNpc: "kemal", importance: "onemli", minutes: 60, at: "ayazkale", doneText: _t("Madenin ağzına git"),
    oyun: { kind: "savustur", ad: _t("Düşen taşlar"), beceri: "refleks" },
    text: _t("Kemal'in feneri, madenin ağzına yaklaşınca kendiliğinden yanıyor."),
    rewards: { gains: { refleks: 0.6, irade: 0.6 }, note: _t("Madenin ağzında yarısı silinmiş bir ad: Doruk.") } }),
  Q({ id: "ah_dag_3", after: "ah_dag_cagri", requires: ["ah_dag_2"], title: _t("Ekmek"), giverNpc: "kemal", importance: "hayati", minutes: 45, at: "demirhane", doneText: _t("Kemal'e anlat"),
    text: _t("Kemal, dedesinin dedesinin bir madenci olduğunu biliyordu; başka bir şey bilmiyordu."),
    rewards: { money: 5, gains: { hitabet: 0.6, toprak_buyu: 0.8 }, note: _t("Ahit tamamlandı: Dağın öfkesinin yarığı kapanırken bir taş kendiliğinden yerine oturuyor.") } }),

  // 8. İlk kor: ateşin reddi
  Q({ id: "ah_kor_bul", after: "d_bahar", title: _t("Okulun mahzeni"), giverNpc: "kulana", importance: "onemli", minutes: 60, at: "ardic_kul", doneText: _t("Mahzene in"),
    oyun: { kind: "mum", ad: _t("Ateşin sorusu"), beceri: "irade" },
    text: _t("Kül mahallesinin ortasındaki yanmış okulun, yangından beri kimsenin inmediği bir mahzeni var. Kül Ana, Ocak susunca o mahzenden bir ışığın sızdığını söylüyor."),
    rewards: { money: 3, relics: ["ilk_kor"], gains: { irade: 0.8, ates: 0.4 }, note: _t("Mahzende ateş sana ne verdiğini sordu; cevabını duyunca bir kor uyandı.") } }),
  Q({ id: "ah_kor_1", after: "ah_kor_cagri", title: _t("Yanık sıralar"), giverNpc: "kulana", importance: "onemli", minutes: 45, at: "ardic_kul", doneText: _t("Sıraların altına bak"),
    oyun: { kind: "ayikla", ad: _t("Yarısı yanmış ödevler"), beceri: "analiz" },
    text: _t("Ahdin alevi halkası dostları yakmıyor; bunu ilk gördüğünde Kül Ana'nın gözleri doldu. Okulun yanık sıralarının altında hâlâ öğrencilerin ödevleri var."),
    rewards: { gains: { analiz: 0.6, hafiza: 0.6 }, note: _t("İki ödevin başlığı aynı konuyu soruyordu: kış ayini.") } }),
  Q({ id: "ah_kor_2", after: "ah_kor_cagri", requires: ["ah_kor_1"], title: _t("Seçilen"), giverNpc: "kulana", importance: "onemli", night: true, minutes: 50, at: "ardic_kul", doneText: _t("Koru ateşe tut"),
    oyun: { kind: "ocak", ad: _t("Korun hatırası"), beceri: "odak" },
    text: _t("Kül Ana, eski Söz Evi'nin bir kış ayinini anlatan bir türküyü hatırlıyor, ama sonunu hiç bilmemiş."),
    rewards: { gains: { odak: 0.6, ates: 0.6 }, note: _t("Ayinde her kış bir genç seçilirmiş; bir yıl seçilen Ilgın'mış.") } }),
  Q({ id: "ah_kor_3", after: "ah_kor_cagri", requires: ["ah_kor_2"], title: _t("Ateşin sözü"), giverNpc: "kulana", importance: "hayati", night: true, minutes: 60, at: "ardic_kul", doneText: _t("Ateşin önünde diz çök"),
    oyun: { kind: "mum", ad: _t("Halkanın ortasında"), beceri: "irade" },
    text: _t("Okulun mahzenindeki eski ocağın önünde, bin yıl önce verilen sözü bir kez daha duymak istiyorsun."),
    rewards: { money: 6, gains: { irade: 0.8, ates: 1 }, note: _t("Ahit tamamlandı: Ahdin alevi artık dostlarının çevresinde açılıp kapanıyor.") } }),

  // 9. Ilgın'ın saç teli: kış ninnisi (final sonrası)
  Q({ id: "ah_sac_bul", after: "e_sonra", title: _t("Kuzeyden gelen şarkı"), giverNpc: "gulizar", importance: "hayati", minutes: 90, at: "ayaz_gecit", doneText: _t("Sese doğru yürü"),
    oyun: { kind: "ezgi", ad: _t("Fırtınanın içinde ses"), beceri: "isitme" },
    text: _t("Ocak sustuktan sonra kuzeyden gelen rüzgârda, artık herkesin duyabildiği uzak bir şarkı var; Gülizar mutfağın penceresini her gece biraz aralık bırakıyor."),
    rewards: { money: 4, relics: ["ilgin_sac_teli"], gains: { isitme: 0.8, ayaz_buyu: 0.6 }, note: _t("Kar duvarının dibinde, buzun içinde tek bir saç teli buldun.") } }),
  Q({ id: "ah_sac_1", after: "ah_sac_cagri", title: _t("Kış'ın gelişi"), giverNpc: "gulizar", importance: "onemli", minutes: 60, at: "ayaz_gecit", doneText: _t("Kar duvarına yaklaş"),
    oyun: { kind: "denge", ad: _t("Tipinin içinde"), beceri: "esneklik" },
    text: _t("Kış ninnisini her kullanışında uzaktan kısa bir şarkı duyuluyor, ve her seferinde biraz daha yakından."),
    rewards: { gains: { esneklik: 0.6, ayaz_buyu: 0.6 }, note: _t("Kar duvarı, bir sesle örülmüş gibi titriyordu.") } }),
  Q({ id: "ah_sac_2", after: "ah_sac_cagri", requires: ["ah_sac_1"], title: _t("Duvar"), giverNpc: "gulizar", importance: "hayati", minutes: 60, at: "ayaz_gecit", doneText: _t("Saç teline dokun"),
    text: _t("Kar duvarının ardında biri hâlâ söylüyor."),
    rewards: { money: 6, gains: { stres: 0.8, ayaz_buyu: 1 }, note: _t("Ahit tamamlandı. Şarkı bir an durdu; kuzeyde bir yerde buz çatırdadı.") } }),

  // Boş sayfa: Temür'ün kulübesi
  Q({ id: "ah_bos", after: "ah_sac_2", title: _t("Taş kulübe"), giverNpc: "gulizar", importance: "hayati", minutes: 90, at: "ayaz_gecit", doneText: _t("Kulübeye gir"),
    oyun: { kind: "kosu", ad: _t("Karın içinden"), beceri: "kardiyo" },
    text: _t("Kar duvarının biraz gerisinde, yarısı kara gömülü bir taş kulübenin bacası görünüyor; dumanı yok, ama karı da tutmuyor."),
    rewards: { money: 8, relics: ["bos_sayfa"], gains: { analiz: 1, hafiza: 1 }, note: _t("Masada açık bir defter vardı; son sayfası boştu, mürekkebi ıslaktı.") } }),
];

/* ---------- hikâye sayfaları ---------- */
const done = (s: GameState, q: string) => ((s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti") && !s.teslim?.some(t => t.id === q);
/** Kullanım eşiği (engine/ahit.ts AHIT_ESIK ile aynı): eşya bulundu ve büyü yeterince kullanıldı. */
const cagri = (relic: string, spell: string) => (s: GameState) => (s.relics ?? []).includes(relic) && (s.buyuPuan?.[spell] ?? 0) >= 8;
const S = (id: string, after: string, title: string, hint: string, text: string, reached?: (s: GameState) => boolean): Milestone =>
  ({ id, side: true, after, title, hint, reached: reached ?? (s => done(s, id)), scene: id, text });
/** Sahne bitince bir sonraki adım kendiliğinden üstlenilir: ahdin hikâyesi kimseden görev beklemeden sürer. */
const A = (m: Milestone, accept: string): Milestone => ({ ...m, accept });
/** Rastlantı (engine/rastlanti.ts) ya da eski kayıt: ilk görev bitmiş ya da eşya zaten elde. */
const iz = (bayrak: string, ilk: string, nisan: string) => (s: GameState) => s.story.flags[bayrak] !== undefined || done(s, ilk) || (s.relics ?? []).includes(nisan);
const CAGRI = (a: string, after: string, relic: string, spell: string, title: string, hint: string, text: string) => S(`ah_${a}_cagri`, after, title, hint, text, cagri(relic, spell));

export const AHIT_MILESTONES: Record<"b1" | "b2" | "b3" | "b4", Milestone[]> = {
  b1: [
    A(S("ah_tuy_iz", "kivilcim", _t("Ak kanatlı hırsız"), _t("Yaylada etrafı ararken gözünü dört aç: köyde parlak ne varsa kayboluyor."),
      _t("Yaylada ararken ak kanatlı bir karga bakır paramı kapıp uçurumdaki bir oyuğa uçtu. Hasan o kuşu çocukluğundan beri görürmüş; dedesi de."), iz("iz_tuy", "ah_tuy_bul", "kara_tuy")), "ah_tuy_bul"),
    A(S("ah_tuy_bul", "ah_tuy_iz", _t("Parlak şey hırsızı"), _t("Yayladaki uçuruma, karga yuvasına tırman."),
      _t("Köyde kaybolan parlak şeylerin hepsi uçurumdaki yuvadaydı. Ak kanatlı karga paramı geri almama ses etmedi; yaylanın tepesindeki kuru ağaca uçup beni bekledi.")), "ah_tuy_1"),
    A(S("ah_tuy_1", "ah_tuy_bul", _t("Kuru ağaç"), _t("Ak kanatlı kargayı yaylada izle."),
      _t("Ak kanatlı karga beni yayladaki kuru ağaca götürdü; kovuğunda bir çocuğun tahta oyuncakları, yüzlerce parlak taş ve baştan sona çentikli bir tahta vardı.")), "ah_tuy_2"),
    A(S("ah_tuy_2", "ah_tuy_1", _t("Kül yılı"), _t("Kovuktaki tahtanın çentiklerini oku."),
      _t("Bin yıl önce gökyüzü bir yıl boyunca külle kapanmış; köylüler kargaları kara haber getiriyor diye öldürürken bir çocuk, Temür, onları babasının ahırına saklayıp hangi yönden düştüklerini saymış. Kargalar doğudan, külden kaçıyormuş.")), "ah_tuy_3"),
    S("ah_tuy_3", "ah_tuy_2", _t("Gözümüz senin gözün"), _t("Kuru ağacın dibindeki kurtları kov."),
      _t("Temür kargaların peşinden batıya yürümüş, babası köyde kalmış. Kargalar ona bir tüy bırakmış: gözümüz senin gözün. Kurtlarla dövüşürken onlar da bana yetişti; tüyü bu kez bana bıraktılar.")),
    A(S("ah_kok_iz", "ates_kurt", _t("Kıpırdayan yol"), _t("Koruda etrafı ararken yolların değiştiğine dikkat et."),
      _t("Koruda ararken patika ayağımın altında yer değiştirdi; bir sarmaşık bileğime dolanıp bıraktı. Ağaçların arasında yaşlı bir ardıç gördüm, göz kırpınca yoktu."), iz("iz_kok", "ah_kok_bul", "ardic_koku")), "ah_kok_bul"),
    A(S("ah_kok_bul", "ah_kok_iz", _t("Yer değiştiren ağaç"), _t("Dalların eğildiği yönü okuyup korudaki yaşlı ardıcı bul."),
      _t("Dalların ışığa ve suya yönelişini okuyunca yaşlı ardıcın dibine vardım. Bir kök elime dokunup geri çekildi; henüz değil, der gibi. Gövdesinde taze bir balta izi vardı.")), "ah_kok_1"),
    A(S("ah_kok_1", "ah_kok_bul", _t("Ardıç Nine"), _t("Zehra için ardıcın yapraklarını ayıkla."),
      _t("Zehra'nın ninesinin ninesi ormanın halkındanmış; Ardıç Nine'yi bir türküden tanıyordu: yanan ormanın son tohumunu bir yolcuya veren kadın.")), "ah_kok_2"),
    A(S("ah_kok_2", "ah_kok_1", _t("Halkalar"), _t("Yaşlı ardıcın gövdesine dokunup halkaları oku."),
      _t("Halkalarda ormanın halkının adları yazılı. Orman yanarken Ardıç Nine son tohumu genç bir yolcuya vermiş: \"Bunu taşı. Beni değil.\" Yolcu Temür'müş; tohumu kırk gece taşıyıp bu vadiye ekmiş.")), "ah_kok_3"),
    S("ah_kok_3", "ah_kok_2", _t("Bunu taşı"), _t("Baltacıları yaşlı ardıçtan uzak tut."),
      _t("Lonca'nın baltacıları ağacı kesmeye geldi. Can çekişirken kökler yerden fırlayıp onları tuttu. Yaşlı ardıç bana bir kök bıraktı: bunu taşı, beni değil. Sarmaşığım artık bir avuç gibi tutuyor.")),
  ],
  b2: [
    S("ah_gol_bul", "k_varis", _t("Göl yatağındaki ses"), _t("Gece değirmenin yukarısındaki kuru göl yatağına çık (Ömer)."),
      _t("Kurumuş göl yatağında, her yıl aynı gece duyulan sesin kesildiği yerde, hiç kurumayan yosunlu bir taş buldum.")),
    CAGRI("gol", "ah_gol_bul", "gol_tasi", "gol_uyanisi", _t("Dinleyen su"), _t("Göl uyanışını savaşta kullan; taş bir gün seni çağıracak."),
      _t("Su sütunu her yükselişte bir an durup bir şeyi dinliyordu; bir gece taş avucumda ıslandı, ve dereden yine o ses geldi.")),
    S("ah_gol_1", "ah_gol_cagri", _t("Yıkık bent"), _t("Göl yatağının ağzındaki bendin taşlarını oku (Ömer)."),
      _t("Göl kendiliğinden kurumamıştı; bin yıl önce bir bey kaynağın önüne bent yaptırıp suyu şehre satmaya başlamış, köyün çocukları susuzluktan hastalanmış.")),
    S("ah_gol_2", "ah_gol_1", _t("Yağmur şarkısı"), _t("Gece göl yatağında şarkıyı dinle (Ömer)."),
      _t("Söz Evi köye yağmur getirsin diye en genç sesini göndermiş: Ilgın. Şarkısı o kadar güzelmiş ki Temür dibe inmeden önce sonuna kadar dinlemiş. Yağmur gelmemiş.")),
    S("ah_gol_3", "ah_gol_2", _t("Bendin yıkıldığı gün"), _t("Kaynağı tıkayan taşları kaldır (Ömer)."),
      _t("Ilgın yağmur şarkısını bırakıp köye bir isyan türküsü söylemiş, Temür bendin hangi taştan çatlayacağını ölçmüş. Su göğe kadar yükselmiş. Ilgın bunun için bir yıl susmakla cezalandırılmış, ve o yıl Temür'le tek kelime söylemeden yürümüş.")),
  ],
  b3: [
    S("ah_kabza_bul", "k_defter", _t("Demirin şarkısı"), _t("Gece geçit yolundaki yıkık tabyaya in (Selim)."),
      _t("Yıkık tabyanın altında, beni düşman sanıp saldıran gölgelerin arasından geçip taşa saplı kırık bir kılıcın kabzasını çektim. Kabzanın içinde yüz kırk üç çentik var.")),
    CAGRI("kabza", "ah_kabza_bul", "pasli_kabza", "yer_kiliclari", _t("Eğilen kılıçlar"), _t("Yerden kılıçları savaşta kullan; kabza bir gün seni çağıracak."),
      _t("Kılıçlar her çıkışlarında bir an bana doğru eğiliyordu; birinin üstünde, ancak yakından okunan bir ad vardı: Tuğrul.")),
    S("ah_kabza_1", "ah_kabza_cagri", _t("Yüz kırk üç çentik"), _t("Tabyanın duvarındaki yazıları oku (Gülizar)."),
      _t("Bin yıl önce bir bey yedi köyden yetmiş delikanlı toplayıp başlarına demirci çırağı Tuğrul'u koymuş. Emir tekmiş: ben gelene kadar geçidi bırakmayın. Savaş o sonbahar bitmiş, ama bölüğe kimse haber vermemiş.")),
    S("ah_kabza_2", "ah_kabza_1", _t("Gönderilmemiş mektuplar"), _t("Tuğrul'un mektuplarını bul (Gülizar)."),
      _t("Bölük bütün kış geçidi tutmuş; Tuğrul her gün kabzasına bir çentik atmış, kardeşine yazdığı mektupları taşın altına saklamış. Son satır: \"Yüz kırk üç. Emir gelmedi. Bırakmadık.\"")),
    S("ah_kabza_3", "ah_kabza_2", _t("Beyin sofrası"), _t("Kalenin mahzenindeki eski fermanı bul (Gülizar)."),
      _t("Temür barışı yapan beyden fermanı istemiş, bey vermemiş. Ilgın beyin sofrasında yetmiş delikanlının adını tek tek okumuş; bey her adda biraz daha eğilmiş ve sonunda fermanı masaya bırakmış.")),
    S("ah_kabza_4", "ah_kabza_3", _t("Ad ad"), _t("Gece tabyada fermanı oku (Gülizar)."),
      _t("Temür fermanı tabyada okumuş: savaş bitti, eve dönebilirsiniz. Mezarları Temür kazmış, adları Ilgın söylemiş; hiçbir asker adsız gömülmemiş. Yerden çıkan kılıçlar onların kılıçlarıymış; eğilmeleri bir selam.")),
    S("ah_kurt_bul", "a_gecit", _t("Öldürmeyen sürü"), _t("Geçidin kurt inlerinde sürü başına yaklaş (Gülizar)."),
      _t("Geçidin inlerinde sürü başıyla yüz yüze geldim; önüme bir diş bırakıp geri çekildi.")),
    CAGRI("kurt", "ah_kurt_bul", "kurt_disi", "suru_hucumu", _t("Küçük gölge"), _t("Sürü hücumunu savaşta kullan; diş bir gün seni çağıracak."),
      _t("Hayalet kurtların arasında hep kurtlardan küçük, iki ayağı üstünde koşan bir gölge vardı.")),
    S("ah_kurt_1", "ah_kurt_cagri", _t("Kıtlık kışı"), _t("Geçitte kurtların eski av yolunu bul (Gülizar)."),
      _t("Bir kıtlık kışında geçit köyünün insanları ve kurtları aynı sürüyü avlarmış; köy ormanı zehirlemeye karar verdiği kış muhtarın beş yaşındaki kızı Ayaz ormanda kaybolmuş.")),
    S("ah_kurt_2", "ah_kurt_1", _t("Dişi kurdun ini"), _t("Eski ine in (Gülizar)."),
      _t("Temür zehirli yemleri toplamak için ormana girdiğinde Ayaz'ı bir dişi kurdun ininde, yavrularla birlikte, onların sıcaklığıyla kışı geçirirken bulmuş.")),
    S("ah_kurt_3", "ah_kurt_2", _t("Gece koşusu"), _t("Gece sürüyle birlikte koş (Gülizar)."),
      _t("Kızı köye kurtlar getirmiş: meşalelerle bekleyen köylülerin önünden sıra hâlinde koşarak. Kimse taş atmamış. O kış köy ile sürü arasına iki çizgi çizilmiş, ve dişi kurt Temür'e bir diş bırakmış.")),
    S("ah_civi_bul", "a_iceride", _t("Tepeden ayrılmayan fırtına"), _t("Kalenin üstündeki tepeye çık (Gülizar)."),
      _t("Yıldırımların arasından tepeye vardım; taşa çakılı demir çiviyi çekince fırtına bin yıl sonra ilk kez bir an sustu.")),
    CAGRI("civi", "ah_civi_bul", "gok_civisi", "firtina_yagmuru", _t("Kahkaha"), _t("Fırtına yağmurunu savaşta kullan; çivi bir gün seni çağıracak."),
      _t("Yıldırımlar düşerken gök gürültüsünün içinde bir an kahkaha duyuluyordu.")),
    S("ah_civi_1", "ah_civi_cagri", _t("Çivilenmiş fırtına"), _t("Çivinin çıktığı taştaki duayı oku (Gülizar)."),
      _t("Söz Evi'nin bir duası fırtınayı tepeye çivileyip vadiyi korumuş; vadi korunmuş, ama çivilenmiş fırtına her yıl öfkeyle kendi kendini yemiş.")),
    S("ah_civi_2", "ah_civi_1", _t("Yıldırımla yarış"), _t("Fırtınalı gece tepede koş (Gülizar)."),
      _t("Temür ile Ilgın bir fırtına gecesi yıldırımların arasından çiviye koşmuşlar; Ilgın gülüyormuş, Temür yıldırımın düşeceği yeri ilk kez yanlış ölçmüş, ve ıslak taşların üstünde ilk kez öpüşmüşler. Fırtına çiviyi teşekkür olarak bırakmış.")),
    S("ah_dag_bul", "a_koy", _t("İnleyen maden"), _t("Ayazkale'nin eski madenine in (Kemal)."),
      _t("Çöken tavanların altından dağın dibine indim; orada hâlâ sıcak, kalp gibi atan bir taş vardı.")),
    CAGRI("dag", "ah_dag_bul", "dag_yuregi", "dagin_ofkesi", _t("İnilti"), _t("Dağın öfkesini savaşta kullan; taş bir gün seni çağıracak."),
      _t("Yarık kapanırken kayaların arasından bir inilti geliyordu; bir gece taş avucumda iki kez, bir insan kalbi gibi attı.")),
    S("ah_dag_1", "ah_dag_cagri", _t("Madenciler"), _t("Kemal'in dedesinden kalan sandığı aç (Kemal)."),
      _t("Bin yıl önce bir bey dağın kalbindeki kor damarını kazdırıyormuş; madencilerin başı dul bir kadınmış, Kara Selvi, oğlu Doruk'la birlikte çalışırmış.")),
    S("ah_dag_2", "ah_dag_1", _t("Çöküş"), _t("Madenin ağzına git (Kemal)."),
      _t("Temür dağın çökeceğini ölçmüş, madencileri çıkarmaya çalışmış, Kara Selvi onu kovmuş. Dağ çökmüş; Temür içeridekilerin yarısını çıkarabilmiş. Doruk çıkamamış.")),
    S("ah_dag_3", "ah_dag_2", _t("Ekmek"), _t("Kemal'e öğrendiklerini anlat (Kemal)."),
      _t("Temür dağla ahitleşmiş ve madencilere ölçmeyi öğretmiş; ilk Ölçer öğrencileri onlarmış. Yıllar sonra Kara Selvi ilk sınıfa kendi elleriyle ekmek getirmiş. Kemal'in soyu o madencilerden geliyor.")),
  ],
  b4: [
    S("ah_kor_bul", "d_bahar", _t("Okulun mahzeni"), _t("Kül mahallesindeki yanmış okulun mahzenine in (Kül Ana)."),
      _t("Yanmış okulun mahzeninde ateş bana ne verdiğimi sordu; cevabımı duyunca bir kor uyandı, avucumda bir an titreyip yanmayı sürdürdü.")),
    CAGRI("kor", "ah_kor_bul", "ilk_kor", "ahdin_alevi", _t("Yakmayan halka"), _t("Ahdin alevini savaşta kullan; kor bir gün seni çağıracak."),
      _t("Alev halkası düşmanı yakıyor, dostlarımı yakmıyordu; bir gece kor avucumda bir an titreyip okulun yanık kapısını gösterdi.")),
    S("ah_kor_1", "ah_kor_cagri", _t("Yanık sıralar"), _t("Okulun yanık sıralarının altına bak (Kül Ana)."),
      _t("Okul Temür'ün adını taşıyormuş. Sıraların altında annemin ödevi vardı, \"Ateşe vermeyi nasıl öğretiriz?\"; yanında Sungur'unki: \"Kış ayinini ahdi bozmadan nasıl büyütürüz?\" Hocaları kenarına yazmış: \"Bozmadan olmaz.\"")),
    S("ah_kor_2", "ah_kor_1", _t("Seçilen"), _t("Gece koru okulun ocağına tut (Kül Ana)."),
      _t("Temür'den önce Söz Evi her kış bir genci seçip ocağın ortasına oturturmuş; ateş onun ısısıyla bütün köyü ısıtırmış, seçilen bahara çıkmazmış. İlk uzun kışta seçilen Ilgın'mış.")),
    S("ah_kor_3", "ah_kor_2", _t("Ateşin sözü"), _t("Gece eski ocağın önünde diz çök (Kül Ana)."),
      _t("Temür ateşin önüne diz çökmüş: yalnızca sana verileni yak, yaşayan hiçbir şeyden alma. Ateş Ilgın'ın çevresinde halka olup yükselmiş, ama ona dokunmamış. Sungur'un Ocak'ı, Temür'ün bitirdiği o ayinin büyütülmüş hâliymiş.")),
    S("ah_sac_bul", "e_sonra", _t("Kuzeyden gelen şarkı"), _t("Geçitte kuzeyden gelen şarkının sesine doğru yürü (Gülizar)."),
      _t("Kar fırtınasının içinde sesin geldiği yere yürüdüm; ses kesildiğinde gölgeler saldırıyor, ses dönünce çekiliyordu. Kar duvarının dibinde buzun içinde tek bir saç teli buldum.")),
    CAGRI("sac", "ah_sac_bul", "ilgin_sac_teli", "kis_ninnisi", _t("Yaklaşan şarkı"), _t("Kış ninnisini savaşta kullan; saç teli bir gün seni çağıracak."),
      _t("Kış ninnisini her kullanışımda uzaktan kısa bir şarkı duyuluyordu, ve her seferinde biraz daha yakından.")),
    S("ah_sac_1", "ah_sac_cagri", _t("Kış'ın gelişi"), _t("Tipinin içinde kar duvarına yaklaş (Gülizar)."),
      _t("Ateş ahdinden sonraki kış, Kış'ın kendisi gelmiş; Temür onu ölçmeye çalışmış ama Kış ölçülemeyecek kadar büyükmüş. Onu uyutan eski ninniyi yalnızca Ilgın biliyormuş.")),
    S("ah_sac_2", "ah_sac_1", _t("Duvar"), _t("Kar duvarının dibindeki saç teline dokun (Gülizar)."),
      _t("Ilgın bir gece kimseye söylemeden kuzeye yürümüş, buzun ortasına oturup ninniyi söylemeye başlamış. Kış uyumuş, bahar gelmiş, ve o hiç dönmemiş. Temür onu görebiliyormuş, ama ona dokunamıyormuş.")),
    S("ah_bos", "ah_sac_2", _t("Boş sayfa"), _t("Kar duvarının gerisindeki taş kulübeye gir (Gülizar)."),
      _t("Masada açık bir defter vardı. Son sayfanın üstünde \"Ilgın için\" yazıyordu; karşı tarafın adının yazılacağı yer boştu. Mürekkep kurumamıştı. Hâlâ yazıyor mu acaba?")),
  ],
};

/* ---------- sahneler ---------- */
const m = (text: string, center = false): Beat => ({ t: "metin", text, center });
const soz = (who: string, text: string): Beat => ({ t: "soz", who, text });
const ses = (id: string, vol: number): Beat => ({ t: "ses", layers: [{ id, vol }] });
const gor = (art: string, gece = false): Beat => ({ t: "gorsel", art, gece });
/** Anıya geçiş: karanlık, sonra o günün görseli gece tonunda. */
const ani = (art: string): Beat[] => [{ t: "gorsel", art: null }, { t: "bekle", ms: 700 }, gor(art, true)];
const sc = (id: string, beats: Beat[]): [string, Scene] => [id, { id, beats }];
/** Temür'ün tahtası: her sıra bir hafta; işaretin yanındaki çentikler o yönden düşen kargalar (beşerli öbek). Toplamlar: doğu 19, güney 18, kuzey 11, batı 2. */
const centik = (n: number) => Array.from({ length: Math.ceil(n / 5) }, (_, i) => "|".repeat(Math.min(5, n - i * 5))).join(" ");
const TAHTA_SIRA: [string, number][][] = [
  [[_t("doğan güneş"), 7], [_t("öğle güneşi"), 5], [_t("kutup yıldızı"), 2]],
  [[_t("doğan güneş"), 4], [_t("batan güneş"), 1], [_t("öğle güneşi"), 6]],
  [[_t("doğan güneş"), 8], [_t("kutup yıldızı"), 6]],
  [[_t("öğle güneşi"), 7], [_t("batan güneş"), 1], [_t("kutup yıldızı"), 3]],
];
export const TAHTA = TAHTA_SIRA.map((r, i) => _t`${i + 1}. hafta` + ": " + r.map(([ad, n]) => `${ad} ${centik(n)}`).join(" · "));

const SAHNE_1: [string, Scene][] = [
  /* ---- 1. Kara tüy ---- */
  sc("ah_tuy_iz", [
    ses("ruzgar", 0.5), gor("yer_yayla"),
    m(_t("Otların arasına eğilmiş bir şey ararken kuşağımdaki bakır para güneşte bir an parladı.")),
    { t: "tek", id: "efekt_karga", vol: 0.5 },
    m(_t("Kanat sesini duymadım bile. Bir karga yere değer değmez parayı gagasına aldı ve havalandı; kanadının ucu bembeyazdı.")),
    m(_t("Peşinden koştum. Karga hiç acele etmeden, sanki beni bekleyerek, yaylanın üstündeki uçuruma uçtu ve bir kayanın oyuğunda kayboldu.")),
    soz("hasan", _t("Bir haftadır köyde parlak ne varsa kayboluyor. Fadime'nin yüksüğü, Kemal'in iğnesi… Demek oymuş.")),
    soz("hasan", _t("O ak kanatlıyı ben çocukken de görürdüm. Dedem de görmüş. Bir karga bu kadar yaşamaz.")),
    m(_t("Uçurumun yüzüne baktım. Tırmanılırdı, ama kolay değildi.")),
  ]),
  sc("ah_tuy_bul", [
    ses("ruzgar", 0.5), gor("yer_yayla"),
    { t: "tek", id: "olay_karga_suru", vol: 0.75 },
    m(_t("Kargalar uçurumun yüzüne yapışmış yuvalarından çığlık çığlığa havalandı; ben bir kayadan ötekine tutunarak yukarı çıktıkça tepemde dönüp yüzüme dalıyorlardı.")),
    m(_t("Yuva, kayanın bir oyuğuna kurulmuştu ve bir hazine gibi parlıyordu: Fadime'nin yüksüğü, Kemal'in iğnesi, Elif'in küpesi, bir sürü cam kırığı, bir de benim param.")),
    m(_t("Ak kanatlı karga oyuğun kenarında duruyordu. Paramı aldığımda ses etmedi; yalnızca başını eğdi, sonra kanatlarını açıp yaylanın tepesine uçtu.")),
    m(_t("Tepede, bin yıldır yaprak vermeyen kuru ağacın en üst dalına kondu ve oradan bana baktı. Beni bir yere çağırıyordu.")),
  ]),
  sc("ah_tuy_1", [
    ses("ruzgar", 0.4), gor("yer_yayla"),
    soz("hasan", _t("O kuş benim dedemin zamanında da vardı. Dedem ona dokunma derdi. Kim dokunursa kargalar onun gözünü bekler.")),
    m(_t("Ak kanatlı karga yaylanın en üstündeki kuru ağaca kondu; ağacın bin yıldır yaprak vermediğini, ama hiç devrilmediğini Hasan da biliyordu.")),
    { t: "incele", prompt: _t("Kuru ağacın kovuğuna bakıyorum."), spots: [
      { x: 0.4, y: 0.55, label: _t("Oyuncaklar"), text: _t("Çürümüş bir torbanın içinde bir çocuğun tahta oyuncakları; bir at, bir kuş, ucu kırık bir terazi.") },
      { x: 0.62, y: 0.45, label: _t("Taşlar"), text: _t("Yüzlerce parlak taş, cam, bakır parçası; kargalar bin yıl boyunca buraya bir şeyler getirip bırakmış.") },
      { x: 0.5, y: 0.72, label: _t("Tahta"), text: _t("Kararmış bir tahta, baştan sona çentiklerle dolu; her sıranın başında bir yön işareti var.") },
    ] },
    soz("hasan", _t("Kargalar buraya bir şey getirir, alıp götürmez. Mezar gibi.")),
    m(_t("Tahtayı kovuktan çıkardım. Ak kanatlı karga başımın üstündeki dalda, gözünü tahtadan ayırmıyordu.")),
  ]),
  sc("ah_tuy_2", [
    ses("ruzgar", 0.3), gor("yer_yayla", true),
    m(_t("Tahtayı dizlerimin üstüne koydum. Her sıra bir haftaydı; sıraların içinde işaretler, işaretlerin yanında çentikler.")),
    { t: "bilmece", soru: _t("Kargalar en çok hangi yönden düşmüş?"), tahta: TAHTA,
      secenekler: [_t("Doğudan"), _t("Güneyden"), _t("Kuzeyden"), _t("Batıdan")], dogru: 0,
      ipucu: _t("Tek sıraya değil, bütün sıralara bak. Öğle güneşi güneyde durur; aradaki fark bir çentik.") },
    m(_t("Parmağımı son çentikte tuttum; tüm sıralar boyunca doğu, güneyi bir çentikle geçiyordu. Sayılar bir yerden sonra bir sese dönüştü.")),
    ...ani("hikaye_yangin"),
    m(_t("Gökyüzü külle kapanmıştı; doğuda bir dağ patlamış, külü bir yıl boyunca bütün vadinin üstüne yağmıştı. Güneş, öğlen bile bir bakır para kadardı.")),
    m(_t("Kargalar köylere ölü düşüyordu. Söz Evi'nin ezberi açıktı, ve köydekiler onu bir dua gibi okuyordu: karga kara haber getirir.")),
    m(_t("Köylüler kargaları taşlayıp öldürdü, çünkü külü onların getirdiğine inanıyorlardı; düşenleri bir çukura atıp üstlerini yaktılar.")),
    m(_t("On iki yaşında bir oğlan, düşen kargaları gizlice toplayıp babasının ahırına saklıyordu. Her gün kaç tanesinin, hangi yönden düştüğünü bir tahtaya çentikliyordu.")),
    soz("temur", _t("Doğudan geliyorlar. Hep doğudan. Kül de doğudan geliyor.")),
    { t: "bilmece", soru: _t("Kül doğudan geliyor. Temür köyü hangi yöne götürmeli?"),
      secenekler: [_t("Doğuya"), _t("Güneye"), _t("Kuzeye"), _t("Batıya")], dogru: 3,
      ipucu: _t("Bir karga neden düşer? Kaçarken. Hiç karga gelmeyen yönde kaçacak bir şey yok demektir.") },
    m(_t("Bir ay sonra çentikler ona da aynı şeyi söylemişti: kargalar külü getirmiyordu, külden kaçıyordu. Batıdan neredeyse hiç karga gelmiyordu, çünkü batıda kaçacak bir şey yoktu.")),
    { t: "gorsel", art: "yer_yayla", gece: true },
    m(_t("Bin yıl önce on iki yaşında bir çocuk, köyün bütün ezberine karşı, yalnızca saymıştı.")),
    { t: "tek", id: "kurt_uzak", vol: 0.7 },
    m(_t("Tahtayı kovuğa geri koyarken yaylanın aşağısından bir uluma geldi. Ağacın dibinde, otların arasında, yuvadan düşmüş yavru kargalar vardı.")),
  ]),
  sc("ah_tuy_3", [
    ses("ruzgar", 0.4), gor("yer_yayla"),
    m(_t("Son kurt da kuyruğunu kısıp yayladan aşağı kaçtı. Kargalar kuru ağacın dallarına geri kondu; gökyüzü yeniden açıldı.")),
    m(_t("Ak kanatlı karga önümdeki taşa indi. Gözlerini gözlerimden ayırmadan bekledi, ve tüy, daha elime almadan, avucumda ısınmaya başladı gibi geldi.")),
    ...ani("hikaye_yangin"),
    m(_t("Oğlanın babası köyün ezberini en iyi bilen adamdı. Ahırdaki kargaları bulduğu gece onları boğmak için içeri girdi.")),
    soz("temur", _t("Kül onlardan değil, baba. Say. Sadece say.")),
    m(_t("Babası oğlunu iterek geçti, ama oğlan yeniden önüne durdu, sonra yeniden; sonunda baba, ahırın kapısında, bir şey söylemeden geri döndü.")),
    m(_t("O gece oğlan köyü batıya götürmek için kapı kapı dolaştı; kimse dinlemedi. Ertesi hafta kül köyün üstüne çöktü.")),
    m(_t("Oğlan kargaların peşinden batıya yürüdü; önce annesi geldi arkasından, sonra birkaç aile. Babası köyde kaldı.")),
    m(_t("Yolda ölen son karganın yanında ilk kez ağladı. Hayatta kalanlar onu bırakmadı, ve temiz havaya vardıklarında en yaşlısı avucuna bir tüy bıraktı.")),
    m(_t("Gözümüz senin gözün."), true),
    { t: "gorsel", art: "yer_yayla" },
    m(_t("Ak kanatlı karga kovuktan kapkara bir tüy çıkarıp avucuma bıraktı. Hiç parlamıyordu; sapına küçücük bir terazi kazınmıştı.")),
    m(_t("Sonra omzuma kondu. Temür'ün ahırda iyileştirdiği ilk karganın kırkıncı kuşağıydı; kargalar o gün dostlarının gözünü korumaya söz vermişti.")),
    soz("hasan", _t("Babası köyden hiç çıkmamış. Dedem derdi ki kargalar her bahar onun mezarının üstüne parlak bir taş bırakırmış.")),
  ]),

  /* ---- 2. Ardıç kökü ---- */
  sc("ah_kok_iz", [
    ses("koru", 0.6), gor("yer_koru"),
    m(_t("Korunun dibinde mantar ararken patika ayağımın altında kaydı; az önce geçtiğim yerin üstüne sarmaşıklar inmişti.")),
    m(_t("Bir sarmaşık bileğime dolandı. Sıkmadı; yalnızca tuttu, bir çocuğu düşmesin diye tutar gibi. Sonra bıraktı.")),
    m(_t("Başımı kaldırdım: ağaçların arasında, gövdesi bir adamın kollarıyla saramayacağı kadar kalın, yaşlı bir ardıç duruyordu.")),
    m(_t("Göz kırptım. Ardıç yoktu; yerinde sıradan bir meşe vardı.")),
    m(_t("Veli'nin anlattığını hatırladım: balta vurmaya gidenler o ağacı hiç bulamamış, hep yolu şaşırıp geri dönmüşler.")),
  ]),
  sc("ah_kok_bul", [
    ses("koru", 0.6), gor("yer_koru"),
    m(_t("Bu kez dallara baktım: hepsi aynı yöne, korunun ortasındaki bir boşluğa doğru eğiliyordu, ışığa ve suya yönelir gibi.")),
    m(_t("Boşluğun ortasında yaşlı ardıç duruyordu; çevresindeki toprakta hiçbir ağacın kökü yoktu.")),
    m(_t("Dibinde, topraktan yarı çıkmış bir kök kıpırdadı ve parmaklarıma dokundu. Sonra geri çekildi. Henüz değil, der gibi.")),
    m(_t("Gövdeye elimi koyduğumda bir şey gördüm: kabuğun bir yanında taze, beyaz bir balta izi. Biri yolu bir kez bulmuştu.")),
  ]),
  sc("ah_kok_1", [
    ses("koru", 0.5), gor("yer_zehra_evi"),
    soz("zehra", _t("Ardıç Ninem de böyle sarardı. Annemin annesi anlatırdı; ben görmedim.")),
    soz("zehra", _t("Bizim soy ormandan gelmiş derler. Hangi ormandan, bilen kalmadı. Yalnız bir türkü kaldı.")),
    m(_t("Zehra yavaşça, sesi titreyerek eski bir türkü söyledi; sözlerini anlamıyordum, ama ayıkladığım yapraklar avucumda ılıdı.")),
    m(_t("\"Yanan ormanın son tohumunu Ardıç Nine bir yolcuya verdi; yolcu dağı aştı, tohum kırk gece uyumadı. Adlarımız halkasında.\""), true),
    soz("zehra", _t("Annem bu türküyü söylerken hep ağlardı. Neden ağladığını sormadım. Şimdi soracak kimse yok.")),
    soz("zehra", _t("Ağaca dokun. Halkalarına bak. Türkü öyle der.")),
  ]),
  sc("ah_kok_2", [
    ses("koru", 0.5), gor("yer_koru"),
    m(_t("Yaşlı ardıç bu kez beni bekliyordu; dalları hep birlikte bana doğru eğildi.")),
    m(_t("Avucumu gövdeye koydum. Kabuğun altında, ağacın içinde, halkalar bir an yeşil yeşil ışıdı; her halkada bir ad vardı, ama karışık, sırasız.")),
    { t: "sirala", soru: _t("Halkaları en içtekinden (en eskisinden) kabuğa doğru sırala."),
      ipuclari: [_t("Ardıç'ın halkası kabuğa en yakın olandır."), _t("Meşe, Kayın'dan eskidir; Kayın da Söğüt'ten."), _t("Çınar ile Söğüt yan yana değildir."), _t("En içteki halka Çınar'ın değil.")],
      adlar: [_t("Söğüt"), _t("Ardıç"), _t("Çınar"), _t("Meşe"), _t("Kayın")], dogru: [3, 2, 4, 0, 1],   // Meşe, Çınar, Kayın, Söğüt, Ardıç
      ipucu: _t("Halkalar bir an söndü. Önce kesin olanı yerleştir, sonra ipuçlarını tek tek yeniden oku.") },
    m(_t("Halkalar sırayla, içten dışa yandı. En dıştaki, Ardıç'ın halkası yanınca ağacın içinden bir ses geldi.")),
    ...ani("hikaye_yangin"),
    m(_t("Bin yıl önce burada değil, dağların öbür yanında bir orman vardı; ağaçlarla konuşan bir halkı vardı. Orman yanıyordu.")),
    m(_t("Ormanın son yaşlısı, Ardıç Nine, yanmamış son tohumu avucunda tutuyordu; yanına genç bir yolcu sığınmıştı, kargalarla dolaşan bir oğlan.")),
    soz("ardic_nine", _t("Bunu taşı. Beni değil.")),
    m(_t("Yolcu onu da taşımak istedi. Yaşlı kadın başını iki yana salladı, tohumu onun avucuna koyup parmaklarını üstüne kapattı.")),
    m(_t("Yolcu tohumu dağların öbür yanına taşıdı. Her gece ateşe tuttu, ısıyı sevsin diye; her sabah kara gömdü, uykusundan uyanmasın diye.")),
    m(_t("Hangisinin onu canlı tuttuğunu bilmiyordu, ve bilmek istiyordu; her geceyi ve her sabahı bir yaprağa yazdı. Ölçmek kelimesini ilk kez orada kullandı.")),
    m(_t("Kırkıncı gecenin sabahı tohumu bir vadinin ortasına ekti; vadi o zaman boştu, Taşpınar yoktu. Yanan ormanın yerine sonra bir şehir kuruldu, adını ormandan aldı: Ardıç.")),
    { t: "gorsel", art: "yer_koru" },
    m(_t("Elimi gövdeden çektim. Uzaktan, korunun girişinden, balta sesleri geliyordu.")),
  ]),
  sc("ah_kok_3", [
    ses("koru", 0.5), gor("yer_koru"),
    m(_t("Baltacılar sarmaşıklardan kurtulunca baltalarını bırakıp koşa koşa korudan çıktı; arkalarından yol bir kez daha yer değiştirdi.")),
    m(_t("Yaşlı ardıcın dibine çöktüm. Kollarım titriyordu. Topraktan bir kök çıktı, bu kez geri çekilmedi; avucuma dolandı ve kendini oradan kopardı.")),
    m(_t("Bunu taşı. Beni değil."), true),
    m(_t("Halkalardaki adlar yerinde duruyordu; Ardıç Nine'nin halkı unutulmamıştı, ağacın içindeydi. Bana düşen, tohum gibi taşınabilecek olanı taşımaktı.")),
    m(_t("Sarmaşıkların düşmanı bir avuç gibi tutması, kırk gece bir tohumu tutan elin hatırasıydı.")),
  ]),

  /* ---- 3. Göl taşı ---- */
  sc("ah_gol_bul", [
    ses("gece", 0.5), gor("yer_dere", true),
    soz("omer", _t("Dedem de duyardı. Bu gece o gece. Ben duymak istemem, değirmende kalırım.")),
    m(_t("Değirmenin yukarısındaki kurumuş göl yatağına çıktığımda ay yeni doğuyordu; çatlamış dibin ortasından bir kadın sesi yükseliyordu, uzaktan, rüzgârla gelip giden.")),
    m(_t("Sese doğru yürüdükçe çatlakların içinde bir şeyler kıpırdandı; bin yıldır susuz kalmış dipte uyuyanlar uyanıyordu.")),
    m(_t("Ses bir yerde birden kesildi. Kesildiği yerde, çatlak toprağın ortasında, yosun tutmuş ve hâlâ ıslak bir taş duruyordu.")),
    m(_t("Taşı avucuma aldığımda parmaklarımdan su süzüldü; taş hiç kurumuyordu. Kulağıma tuttum: çok uzakta biri şarkı söylüyordu.")),
  ]),
  sc("ah_gol_cagri", [
    ses("dere", 0.4), gor("yer_dere", true),
    m(_t("Su sütunu her yükselişinde bir an duruyordu, havada, bir şeyi dinler gibi; sonra düşüyordu.")),
    m(_t("Bir gece taş avucumda ıslandı ve damla damla akmaya başladı; dereden yine o ses geliyordu, ama bu kez ay dolunay değildi.")),
  ]),
  sc("ah_gol_1", [
    ses("dere", 0.5), gor("yer_dere"),
    m(_t("Göl yatağının dar ağzında yıkık bir bent vardı; taşları yosun tutmuş, yarısı toprağa gömülmüştü.")),
    { t: "incele", prompt: _t("Bendin kalıntısına bakıyorum."), spots: [
      { x: 0.35, y: 0.5, label: _t("Arma"), text: _t("Büyük bir taşın yüzünde silik bir arma: bir testinin üstünde bir taç.") },
      { x: 0.62, y: 0.62, label: _t("Kaynak"), text: _t("Bendin arkasında kaynağın eski ağzı; taşlarla tıkanmış, ama aralarından hâlâ serin bir hava geliyor.") },
      { x: 0.5, y: 0.35, label: _t("Çatlak"), text: _t("Bendin ortasındaki taşta yukarıdan aşağı inen tek bir çatlak; sanki biri tam oraya vurmuş.") },
    ] },
    soz("omer", _t("Testinin üstünde taç. Su satan beylerin arması bu. Dedem böyle beyler olduğunu anlatırdı, inanmazdım.")),
    ...ani("yer_dere"),
    m(_t("Bin yıl önce bu göl aşağıdaki köyü doyuruyordu. Bir bey kaynağın önüne bent yaptırdı ve suyu fıçılarla şehre satmaya başladı.")),
    m(_t("Göl bir yazda kurudu. Köyün çocukları önce susadı, sonra hastalandı; bey her sabah fıçılarını bendin ağzından doldurtup yola çıkarıyordu.")),
  ]),
  sc("ah_gol_2", [
    ses("gece", 0.4), gor("yer_dere", true),
    m(_t("O gece ses yine geldi; bu kez taş avucumdaydı, ve sözleri seçebiliyordum.")),
    ...ani("yer_dere"),
    m(_t("Söz Evi köye yağmur getirsin diye en genç sesini göndermişti. Kıyıda, çatlak toprağın üstünde, beyaz giysili bir kız eski bir yağmur şarkısı söylüyordu.")),
    m(_t("Bir yolcu kıyıya geldi; ayağının tozu, omzunda bir karga. Dibe inip kaynağı aramaya geldiği belliydi, ama durdu.")),
    m(_t("Şarkı o kadar güzeldi ki yolcu dibe inmeden önce sonuna kadar dinledi. Yağmur gelmedi.")),
    soz("ilgin", _t("Dinledin ama yağmur gelmedi. Demek ki ya ben yanlış söyledim, ya sen yanlış dinledin.")),
    soz("temur", _t("Belki şarkı doğru, yer yanlış. Su yukarıdan değil, aşağıdan gelecek.")),
    soz("ilgin", _t("Ezberde böyle bir şey yok.")),
    soz("temur", _t("Ezberi kim yazdı?")),
    m(_t("Kız bir an sustu; bu soruyu ona hiç kimse sormamıştı. Sonra güldü, ve adını söyledi: Ilgın.")),
  ]),
  sc("ah_gol_3", [
    ses("dere", 0.6), gor("yer_dere"),
    m(_t("Ömer'le birlikte kaynağın ağzındaki taşları birer birer kaldırdık; her taşın altından biraz daha serin bir hava, sonra bir damla, sonra bir sızıntı geldi.")),
    ...ani("yer_dere"),
    m(_t("Temür bendi buldu, ama yıkamazdı; beyin adamları gece gündüz başında bekliyordu. Bir adamın tek başına vurabileceği bir duvar değildi.")),
    m(_t("Ilgın bunu duyunca yağmur şarkısını bıraktı ve köyün ortasında, Söz Evi'nin bin yıldır yalnızca yas günlerinde söylediği eski bir isyan türküsünü söyledi.")),
    m(_t("Türkü bitmeden köyün bütün erkekleri, kadınları, susuz çocukları ellerinde kazmalarla bendin başına yürüdü.")),
    { t: "tek", id: "olay_bent", vol: 0.6 },
    m(_t("Temür bendin hangi taşından çatlayacağını ölçmüştü; parmağıyla gösterdi, köylüler o taşa vurdu. Bent ortasından yarıldı, su göğe kadar yükseldi.")),
    m(_t("Göl dolarken su, Ilgın'ın sesini dinler gibi kıyıya kadar geldi; Ilgın ilk kez söylediği bir şeyin işe yaradığını gördü ve güldü.")),
    m(_t("Söz Evi onu bunun için cezalandırdı: eski bir türküyü yerinden başka bir iş için söylediği için, bir yıl boyunca tek bir şarkı söylemesi yasaklandı.")),
    m(_t("Ilgın o yıl Temür'le yürüdü, ve tek kelime söylemeden."), true),
    { t: "gorsel", art: "yer_dere" },
    m(_t("Taşların sonuncusunu kaldırdığımızda kaynak bin yıl sonra ilk kez fışkırdı; Ömer ıslanmış yüzüyle gülüyordu.")),
    m(_t("Taşın üstünde, Temür'ün elinden olduğunu bildiğim bir satır vardı: \"Bugün bir şarkının ne işe yaradığını ölçemedim. İlk kez ölçmek istemedim.\"")),
  ]),
];

const SAHNE_2: [string, Scene][] = [
  /* ---- 4. Paslı kabza ---- */
  sc("ah_kabza_bul", [
    ses("ruzgar", 0.6), gor("yer_ayaz_gecit", true),
    m(_t("Tabya yolun kenarında, bir kayanın yarısına oyulmuş bir taş yığınıydı; çevresinde, geçidin her yerinde biten yabani ot bir adım bile yaklaşmıyordu.")),
    m(_t("Yıkık kapının arkasından aşağı inen merdivenler kemerli bir dehlize açıldı; dehlizin dibinden gerçekten bir ses geliyordu, demirin demire sürtünmesi gibi, ama bir şarkı gibi de.")),
    m(_t("Siperlerin arasından zırhlı gölgeler çıktı; yüzleri yoktu, kılıçları vardı. Beni görünce bir an durdular, sonra hep birlikte üstüme yürüdüler.")),
    m(_t("Kılıçlarını savuştura savuştura en dibe indim. Bir taşın içine saplanmış kırık bir kılıç vardı; ağzından yalnızca bir karış kalmıştı.")),
    m(_t("Kabzasını kavrayıp çektim. Gölgelerin hepsi aynı anda durdu, bana döndü, ve bir an, yalnızca bir an, bakıştık; sonra kayboldular.")),
    m(_t("Kabzayı ışığa tuttum: tutacağının içine, sıra sıra, yüz kırk üç çentik atılmıştı.")),
  ]),
  sc("ah_kabza_cagri", [
    ses("ruzgar", 0.3), gor("yer_ayaz_gecit", true),
    m(_t("Kılıçlar yerden her çıkışlarında, düşmana inmeden önce, bir an bana doğru eğiliyordu; ilk başta toprağın yamukluğu sandım.")),
    m(_t("Sonra birinin ağzında, ancak yakından okunan bir ad gördüm, kazıyla yazılmış gibi derin: Tuğrul.")),
    m(_t("O gece kabza avucumda ağırlaştı, ve uykumda bir nöbetçinin \"Kim var orada?\" diye seslendiğini duydum.")),
  ]),
  sc("ah_kabza_1", [
    ses("ruzgar", 0.4), gor("hikaye_a_gecit"),
    soz("gulizar", _t("Eski tabya mı? Ninem oradan geçerken başını öbür yana çevirirdi. Duvarları yazı dolu derdi.")),
    m(_t("Gündüz gözüyle dehlizin duvarları bambaşkaydı: baştan sona, bir adamın boyu kadar yükseğe kadar, taşa kazınmış adlar ve sayılar.")),
    { t: "incele", prompt: _t("Tabyanın duvarını okuyorum."), spots: [
      { x: 0.3, y: 0.4, label: _t("Adlar"), text: _t("Yedi sütun, her sütunun başında bir köyün adı, altında on ad; yetmiş delikanlı.") },
      { x: 0.65, y: 0.45, label: _t("Nöbet"), text: _t("Bir nöbet listesi: her gece iki ad, her sabah yanlarına bir çizgi. Listenin sonuna doğru adlar azalıyor.") },
      { x: 0.5, y: 0.75, label: _t("Emir"), text: _t("En alta, iri harflerle: \"Geçidi tutun. Ben gelene kadar bırakmayın.\" Altında bir beyin adı.") },
    ] },
    ...ani("hikaye_a_gecit"),
    m(_t("Bin yıl önce iki bey bu geçit için savaşıyordu. Beylerden biri yedi köyden yetmiş delikanlı topladı, başlarına köylerden birinin demirci çırağını koydu.")),
    soz("tugrul", _t("Yaşım yirmi, bölükbaşıyım. Kılıcı ben yapmadım ama ben taşıyorum. Kardeşim bana gülecek.")),
    m(_t("Savaş o sonbahar bitti; iki bey geçidi bölüşüp barıştı. Ama bölüğe kimse haber vermedi.")),
    { t: "gorsel", art: "hikaye_a_gecit" },
    soz("gulizar", _t("Haber vermemişler mi? Neden?")),
    m(_t("Neden olduğunu henüz bilmiyordum; ama kabza avucumda, cevabı bildiğini söyler gibi ağırdı.")),
  ]),
  sc("ah_kabza_2", [
    ses("kar", 0.4), gor("yer_ayaz_gecit"),
    m(_t("Duvarın son satırının altındaki taş oynuyordu; çekince arkasından bir deri kese çıktı, içinde katlanmış kâğıtlar ve kurumuş, rengi solmuş bir dağ çiçeği.")),
    ...ani("yer_ayaz_gecit"),
    m(_t("Bölük o kış geçidi tuttu. Erzak ilk ayın sonunda bitti, kar ikinci ayda yolu kapattı; Tuğrul her sabah kabzasına bir çentik attı.")),
    soz("tugrul", _t("Kardeşim, bugün kırk. Kar dizimizde. Bey gelecek dediler, gelecek. Annemize söyle, ayaklarım üşümüyor.")),
    soz("tugrul", _t("Kardeşim, bugün doksan. Bugün Kara Ali'yi gömdük. Toprak kazılmıyor, karın altına koyduk. Çiçeği sana getiremedim.")),
    m(_t("Karşı tepede de aynı şeyi yapan, onlar gibi unutulmuş bir başka bölük vardı. Baharın ilk günü iki bölük, aç ve yarı donmuş, birbirine saldırdı.")),
    soz("tugrul", _t("Kardeşim, yüz kırk üç. Kimse kalmadı. Ben nöbetteyim.")),
    m(_t("Yüz kırk üç. Emir gelmedi. Bırakmadık."), true),
    { t: "gorsel", art: "yer_ayaz_gecit" },
    m(_t("Mektupları kesenin içine geri koydum. Avucumdaki kabza titriyordu; ya da benim elimdi titreyen.")),
  ]),
  sc("ah_kabza_3", [
    ses("kar", 0.2), gor("yer_ayaz_mutfak"),
    soz("gulizar", _t("Mahzende beyin atalarının defterleri var. Kayhan Bey oraya hiç inmez. Ben inerim, peynir orada durur.")),
    m(_t("Defterlerin en eskisinde bir barış fermanının sureti vardı; tarihi, tabyanın duvarındaki ilk çentikten öncesine düşüyordu. Altında Ayazkale'yi kuran beyin adı.")),
    m(_t("Fermanın kenarında başka bir yazı vardı: \"Bölüğe söylenmesin. Söz verilen altın, gelmezlerse bizde kalır.\""), true),
    soz("gulizar", _t("Altın için. Yetmiş çocuğu altın için.")),
    ...ani("yer_ayazkale"),
    m(_t("Baharın sonunda Temür ile Ilgın geçitten geçerken tabyada nöbet yerlerinde donmuş askerleri buldular; Temür duvardaki çentikleri saydı ve ne olduğunu anladı.")),
    m(_t("Geceleri tabyadan hâlâ nöbet sesleri geliyordu; ölüler rahat etmiyordu, çünkü emri bekliyorlardı.")),
    m(_t("Temür beyin sarayına gidip barış fermanını istedi. Bey onu sofrasına oturttu, şarabını uzattı, ve fermanı vermedi.")),
    soz("bey", _t("Ölmüş askerler için bir kâğıt mı? Ölüler okuyamaz, yolcu.")),
    m(_t("O zaman Ilgın ayağa kalktı ve yedi köyün ezberinden, yetmiş delikanlının adını tek tek, anneleriyle, babalarıyla birlikte okudu.")),
    m(_t("Bey her adda biraz daha eğildi. Altmışıncı adda başını kaldıramıyordu; yetmişincide fermanı masaya bıraktı ve odadan çıktı.")),
    { t: "gorsel", art: "yer_ayaz_mutfak" },
    soz("gulizar", _t("Kayhan'ın kanında bu da varmış demek. Bilseydi yine de fermanı vermezdi.")),
  ]),
  sc("ah_kabza_4", [
    ses("ruzgar", 0.5), gor("yer_ayaz_gecit", true),
    m(_t("Gece tabyaya indiğimde nöbet sesleri yine geliyordu; Gülizar'ın yazdığı yetmiş ad elimdeydi, fermanın sureti cebimde.")),
    ...ani("yer_ayaz_gecit"),
    m(_t("Temür tabyanın ortasında durup fermanı yüksek sesle okudu: \"Savaş bitti. Eve dönebilirsiniz.\" O gece nöbet sesleri sustu.")),
    m(_t("Mezarları Temür kazdı, adları Ilgın söyledi; Söz Evi o köylerden çıkan herkesin adını ezberden saklıyordu, ve o gün hiçbir asker adsız gömülmedi.")),
    soz("temur", _t("Ezber de bir ölçüymüş. Zamanın ölçüsü. Bunu bana kimse söylemedi.")),
    soz("ilgin", _t("Sen kimseye sormadın.")),
    m(_t("Ölüler gömülmeden önce, son kez, kılıçlarını göğe kaldırdılar; yetmiş kılıç, yetmiş ad, hepsi Temür'e dönük.")),
    soz("tugrul", _t("Bir daha kimsenin emrini beklemeyeceğiz. Ama seni, ve senin izinden yürüyeni gördüğümüzde kalkacağız.")),
    m(_t("Tuğrul'un mektuplarını kardeşine Temür kendi eliyle götürdü. Kardeşi kırk yaşındaydı, ve her bahar geçidin yoluna bakardı.")),
    { t: "gorsel", art: "yer_ayaz_gecit", gece: true },
    m(_t("Ben de fermanı okudum, bin yıl sonra, aynı sözlerle. Sonra adları okudum, birer birer; yetmişincide sesim titredi.")),
    { t: "tek", id: "olay_kiliclar", vol: 0.7 },
    m(_t("Toprak titredi, ve yerden yetmiş kılıç bir sıra hâlinde yükseldi; ucu göğe, hepsi bana dönük. Selam durdular, sonra yavaşça indiler.")),
    m(_t("Yetmiş kılıç, yetmiş ad; bir daha hiçbiri bir emri beklemeyecekti, ama hepsi bir dostu bekliyordu.")),
  ]),

  /* ---- 5. Kurt dişi ---- */
  sc("ah_kurt_bul", [
    ses("kar", 0.6), gor("hikaye_suru_basi"),
    m(_t("İnlerin ağzında sürü başı bekliyordu; iri, gri bir dişi, yelesi kırağı tutmuş, gözleri gerçekten de bir insanınki gibi düz bakıyordu.")),
    m(_t("Arkasındaki yamaçta sürü yatıyordu, ve sürünün önünde, karın içinde, yarısı yenmiş bir dağ keçisi. Burası onların av yeriydi.")),
    { t: "sec", prompt: _t("Sürü başı yolu kesiyor. Ne yaparsın?"), secenekler: [
      { ad: _t("Av yerini bırak, geri çekil."), flag: "ah_kurt_birak", sonra: [
        m(_t("Değneğimi indirdim, yavaşça geri çekildim; yoldan çıkıp av yerinin etrafından dolaşmaya başladım.")),
        m(_t("Sürü başı uzun uzun baktı. Sonra önüme kadar yürüdü, karın üstüne bir diş bırakıp geri döndü.")) ] },
      { ad: _t("Dövüş, yolu aç."), flag: "ah_kurt_vur", sonra: [
        m(_t("Üstüne yürüdüm; sürü başı bir kez saldırdı, omzumu yırttı, ama sürüsü yerinden kıpırdamadı.")),
        m(_t("Değneğim kafasına inince geri sıçradı, kanayan ağzıyla karın üstüne bir diş tükürüp sürünün arasına çekildi.")) ] },
    ] },
    { t: "tek", id: "harabe_uluma", vol: 0.7 },
    m(_t("Dişi avucuma aldığımda sürü hep birlikte uludu; ama ulumaları bir tehdit gibi değil, bir şeyi hatırlar gibiydi.")),
  ]),
  sc("ah_kurt_cagri", [
    ses("kurt_uzak", 0.4), gor("yer_ayaz_gecit", true),
    m(_t("Hayalet sürü her koşuşunda aralarında kurtlardan küçük bir gölge vardı; iki ayağı üstünde koşan, saçları uçuşan bir gölge.")),
    m(_t("Bir gece diş avucumda ılıdı, ve geçitten tek bir kurt uludu; bir çocuğun ağlamasına benzeyen bir ulumaydı bu.")),
  ]),
  sc("ah_kurt_1", [
    ses("kar", 0.4), gor("yer_ayaz_gecit"),
    soz("gulizar", _t("Ninem anlatırdı: geçidin eski köyünde bir kız kurtlarla bir kış geçirmiş. Masal sanırdım. Herkes masal sanır.")),
    m(_t("Kurtların eski av yolunu izlediğimde kayalara kazınmış iki uzun çizgi buldum, birbirine hiç değmeden vadiye inen; biri köyün sürüsüne, biri ormanın derinine.")),
    ...ani("yer_ayaz_gecit"),
    m(_t("Bir kıtlık kışında geçit köyünün insanları ve kurtları aynı sürüyü avlıyordu; köyün kuzusu azaldıkça kurtlar köye indi, kurtlar indikçe köy daha çok kurt öldürdü.")),
    m(_t("Sonunda köy ormanı zehirlemeye karar verdi; kurtların inlerine giden bütün yollara zehirli et bırakılacaktı.")),
    m(_t("O kış muhtarın beş yaşındaki kızı Ayaz ormanda kayboldu. Bir hafta arandı, bulunamadı; köy yas tuttu, ve zehir hazırlığına öfkeyle devam etti.")),
  ]),
  sc("ah_kurt_2", [
    ses("kurt_uzak", 0.3), gor("hikaye_suru", true),
    m(_t("Çizgilerin bittiği yerde eski bir in vardı; içinden hâlâ yavru sesleri geliyordu, ve inin taş duvarında küçük bir elin izleri.")),
    ...ani("hikaye_suru"),
    m(_t("Temür zehirli etleri toplamak için ormana girdiğinde bir inin ağzında küçük bir ayak izi gördü; kurt izlerinin arasında, onlarla aynı adımda.")),
    m(_t("İnin içinde, bir dişi kurdun karnına sokulmuş, yavruların arasında uyuyan bir kız vardı; yanakları kırmızıydı, elleri sıcaktı.")),
    { t: "tek", id: "olay_kopek", vol: 0.6 },
    soz("ayaz", _t("Annem burada. Öbür annem. Bana süt veriyor. Ama dışarıda köpekler bağırıyor, korkuyorum.")),
    m(_t("Dişi kurt başını kaldırıp Temür'e baktı; dişlerini göstermedi. Kız onun sıcaklığıyla bir haftadır kışı geçiriyordu.")),
    m(_t("Temür kızı almadı. Önce kurtların av yollarını ölçtü, köyün sürüsünün otladığı yerle kurtların avladığı yeri iki ayrı çizgiyle ayırdı.")),
    soz("temur", _t("Köy beni dinlemeden önce kızını görmek ister. Kızını ben götürürsem beni dinlemez. Sen götür.")),
  ]),
  sc("ah_kurt_3", [
    ses("kurt_uzak", 0.6), gor("yer_ayazkale", true),
    m(_t("Geçitten kaleye kadar sürüyle birlikte koştum; karın içinde onların ayak sesleri, benim nefesim, ve arkamızda hep küçük bir gölge.")),
    ...ani("hikaye_ates_kurt"),
    m(_t("Köylüler meşaleleriyle köyün girişinde bekliyordu; zehirli etler torbalardaydı, sabah ormana gidilecekti.")),
    m(_t("Sürü karanlıktan sıra hâlinde koşarak geldi. Ortalarında, onlarla birlikte, aynı adımla koşan küçük bir kız vardı.")),
    m(_t("Kimse taş atmadı. Sürü kızı köyün ortasına bıraktı ve geri döndü; dişi kurt bir kez dönüp baktı, sonra karanlığa karıştı.")),
    m(_t("Kurtlar o kış köyün tek kuzusuna dokunmadı; köylüler de bir daha ormanın derinine tuzak kurmadı. Dişi kurt Temür'e bir diş bıraktı.")),
    m(_t("Ayaz büyüyünce köy ile sürü arasında konuşan kişi oldu. Ölene kadar her kış inin ağzına bir kuzu bıraktı.")),
    { t: "eger", bayrak: "ah_kurt_vur", beats: [
      m(_t("Değneğimin bıraktığı yara sürü başının kafasında hâlâ duruyordu. O da Ayaz'ın sürüsündendi; ve bana yine de diş bırakmıştı.")) ] },
    { t: "gorsel", art: "yer_ayazkale", gece: true },
    m(_t("Temür'ün defterinden bir satır: \"Kurtlar sözü unutmaz. Söz bozulunca, bozulduğu yere gelirler.\"")),
    m(_t("Sürü hücumunun ortasındaki küçük gölge Ayaz'dı; kurtların bir çocuğu evine taşıdığı gecenin hatırası.")),
  ]),

  /* ---- 6. Gök çivisi ---- */
  sc("ah_civi_bul", [
    ses("ruzgar", 0.8), gor("yer_ayazkale", true),
    { t: "tek", id: "efekt_simsek", vol: 0.6 },
    m(_t("Tepeye çıkan yol fırtınanın içinde kayboluyordu; yıldırımlar her birkaç nefeste bir tepenin çıplak kayalarına iniyor, havada yanık taş kokusu kalıyordu.")),
    m(_t("Yıldırımların arasını saydım, bir, iki, üç, ve her üçte bir koştum. Tepede kuş da yoktu ot da; yalnızca ortada bir taş, taşın ortasında bir parıltı.")),
    m(_t("Taşa gökten düşmüş demirden bir çivi çakılmıştı, kolum kadar uzun. Avucumu çivinin başına koyup çektim.")),
    { t: "tek", id: "olay_gok_uzak", vol: 0.8 },
    m(_t("Fırtına bir an sustu. Rüzgâr durdu, yıldırım durdu, gök bile durdu; sonra uzaktan, çok uzaktan bir gök gürültüsü geldi, ama bu kez tepenin dışından.")),
  ]),
  sc("ah_civi_cagri", [
    ses("ruzgar", 0.3), gor("yer_ayazkale", true),
    m(_t("Fırtına yağmurunu her çağırışımda, yıldırımların arasında bir an, gök gürültüsünün içine karışmış bir kahkaha duyuluyordu.")),
    m(_t("Bir gece çivi avucumda karıncalandı, ve tepenin üstünde, havası açık bir gecede, tek bir şimşek çaktı.")),
  ]),
  sc("ah_civi_1", [
    ses("ruzgar", 0.4), gor("yer_ayazkale"),
    { t: "incele", prompt: _t("Çivinin çıktığı taşa bakıyorum."), spots: [
      { x: 0.4, y: 0.5, label: _t("Dua"), text: _t("Taşın yüzüne kazınmış eski bir dua: \"Gök burada kalsın, vadiye inmesin.\"") },
      { x: 0.6, y: 0.62, label: _t("Yanık"), text: _t("Taşın çevresinde bin yılın yıldırım izleri; kaya cam gibi erimiş, sonra donmuş.") },
    ] },
    ...ani("hikaye_kar"),
    m(_t("Söz Evi'nin bir duası, fırtınayı bir tepeye çivileyip vadiyi korumak için okunurdu. Vadi korundu; ama tepeye çivilenmiş fırtına her yıl öfkeyle kendi kendini yedi.")),
    m(_t("Tepede ne kuş kaldı ne ot; fırtına her yıl aynı günlerde uyanıp tepenin taşlarını dövdü, çünkü gidemiyordu.")),
    soz("ilgin", _t("Bu duayı ben de ezberden bilirim. Hiç düşünmedim, fırtınaya ne olduğunu.")),
    soz("temur", _t("Düşünmek zorunda değildin. Duayı söyleyen kimse fırtınaya sormadı.")),
  ]),
  sc("ah_civi_2", [
    ses("ruzgar", 0.8), gor("yer_ayazkale", true),
    m(_t("Çiviyi avucumda sıkıp ıslak taşların üstünde koşarken o geceyi gördüm; yıldırımların arasında, benden bin yıl önce koşan iki kişiyi.")),
    ...ani("hikaye_kar"),
    m(_t("Temür yıldırımların düşüş aralığını ölçüyordu, dudakları kıpırdayarak: bir, iki, üç. Ilgın onun yanında duanın tersini söylüyordu, fırtınaya bağırarak.")),
    m(_t("İkisi birlikte, yıldırımların arasından koşarak tepeye vardılar. Ilgın fırtınanın ortasında gülüyordu, saçları ıslak, sesi gök gürültüsünü bastırıyordu.")),
    m(_t("Temür hesabını bırakıp ona baktı; yıldırımın nereye düşeceğini o gün ilk kez yanlış ölçtü.")),
    { t: "tek", id: "efekt_simsek", vol: 0.8 },
    m(_t("Yıldırım yanlarına düştü, ikisi de yere savruldu; ve yerde, ıslak taşların üstünde, kulakları çınlarken ilk kez öpüştüler.")),
    soz("ilgin", _t("Hesabın yanlış çıktı.")),
    soz("temur", _t("Bir kez. İlk kez. Sayıyı tut.")),
    m(_t("Birlikte çiviyi çektiler. Fırtına bin yıl sonra ilk kez tepeden ayrıldı, vadinin üstünde dans eder gibi döndü, ve giderken çiviyi onların avucuna bıraktı.")),
    { t: "gorsel", art: "yer_ayazkale" },
    { t: "tek", id: "olay_kus", vol: 0.6 },
    m(_t("Fırtına yağmurunun yıldırımları, serbest kalan bir fırtınanın sevinç dansıydı. Tepede, bin yıl sonra, bir kuş öttü.")),
  ]),
];

const SAHNE_3: [string, Scene][] = [
  /* ---- 7. Dağ yüreği ---- */
  sc("ah_dag_bul", [
    ses("ruzgar", 0.3), gor("yer_ayaz_kule", true),
    soz("kemal", _t("Dedem derdi ki dağ inler, çünkü bir şey hatırlıyor. Ben dağın bir şey hatırlayacağına inanmam. Ama oraya da inmem.")),
    m(_t("Madenin ağzından aşağı inen raylar paslanmış, kirişler çürümüştü; ben adımımı attıkça dağın içinden derin bir inilti geliyordu.")),
    { t: "tek", id: "olay_gocuk", vol: 0.8 },
    m(_t("İkinci dönemeçte tavan çöktü. Arkamda yol kapandı, önümde yarıklar açıldı; dağın dibine doğru, taşların düşüşünden kaçarak koştum.")),
    m(_t("En dipte, kor damarının bittiği yerde, kayanın içine gömülü bir taş vardı; hâlâ sıcaktı, ve avucuma alınca iki kez, bir kalp gibi attı.")),
    m(_t("Ben taşı alınca dağ sustu; çöken yol, arkamda, ağır ağır kendiliğinden açıldı.")),
  ]),
  sc("ah_dag_cagri", [
    ses("demirhane", 0.2), gor("yer_ayazkale", true),
    m(_t("Dağın öfkesinin yarığı her kapanışında kayaların arasından bir inilti geliyordu; bir hayvanın değil, bir insanın iniltisi.")),
    m(_t("Bir gece taş avucumda iki kez, bir insan kalbi gibi attı, ve aklıma Kemal'in dedesi geldi.")),
  ]),
  sc("ah_dag_1", [
    ses("demirhane", 0.5), gor("yer_demirhane"),
    m(_t("Kemal'in demirhanesinin dibinde, yıllardır üstüne bir şey konmuş, hiç açılmamış eski bir sandık vardı.")),
    { t: "incele", prompt: _t("Kemal'in dedesinin sandığını açıyorum."), spots: [
      { x: 0.35, y: 0.5, label: _t("Fener"), text: _t("Bir madenci feneri; camı is tutmuş, ama fitili hâlâ yerinde.") },
      { x: 0.62, y: 0.55, label: _t("Kazma"), text: _t("Sapı ele göre aşınmış küçük bir kazma; sapın üstüne bir kadın adı kazınmış: Selvi.") },
      { x: 0.5, y: 0.75, label: _t("Yaprak"), text: _t("Kurumuş bir yaprağa yazılmış birkaç sayı: suyun, havanın ve taşın ne zaman tehlikeli olduğunu gösteren bir çizelge.") },
    ] },
    soz("kemal", _t("Bu çizelgeyi dedem hep ezbere söylerdi. Neden olduğunu bilmeden. Babam da öyle. Ben de.")),
    ...ani("yer_ayaz_kule"),
    m(_t("Bin yıl önce bir bey dağın kalbindeki kor damarını kazdırıyordu; dağ her kazmada biraz daha titriyordu.")),
    m(_t("Madencilerin başı dul bir kadındı, Kara Selvi; oğlu Doruk'la birlikte madende çalışıyordu, çünkü başka bir işleri, başka ekmekleri yoktu.")),
    soz("selvi", _t("Dağ titrer, biz de titreriz. Ama aç karın titremesi daha kötü. Kazmaya devam.")),
  ]),
  sc("ah_dag_2", [
    ses("ruzgar", 0.3), gor("yer_ayaz_kule", true),
    m(_t("Kemal'in feneri madenin ağzına yaklaşınca kendiliğinden yandı; ışığında, kapının yanındaki kayaya kazınmış, yarısı silinmiş bir ad okunuyordu: Doruk.")),
    ...ani("yer_ayaz_kule"),
    m(_t("Temür dağın çökeceğini ölçtü. Madeni kapatırsa madenciler aç kalacaktı, kapatmazsa dağ hepsini gömecekti; ikisinin ortası yoktu.")),
    soz("temur", _t("Üç gün. Belki dört. Dağın kalbine daha çok yaklaşırsanız, üstünüze kapanır.")),
    soz("selvi", _t("Sen ölçersin, biz açlıktan ölürüz. Defol madenimden.")),
    m(_t("Dördüncü gün dağ çöktü. Temür içeride kalanların yarısını kendi elleriyle çıkardı, kollarıyla taşları kaldırarak, kanayan parmaklarla.")),
    m(_t("Doruk çıkamadı."), true),
    m(_t("Kara Selvi madenin ağzında oğlunun adını kayaya kazırken Temür'e döndü ve bir lanet gibi söyledi.")),
    soz("selvi", _t("Ölçtün, ama kurtaramadın.")),
    m(_t("Temür buna bir cevap veremedi. O gece defterine yazdı: \"Herkesi kurtaramıyorum. Kimi kurtardığımı ben seçiyorum. Bu da bir hesap. Ve ben bu hesaptan nefret ediyorum.\"")),
  ]),
  sc("ah_dag_3", [
    ses("demirhane", 0.5), gor("yer_demirhane"),
    m(_t("Kemal'e her şeyi anlattım; dinlerken çekici elinden bırakmadı, ama örse bir kez bile vurmadı.")),
    ...ani("yer_ayazkale"),
    m(_t("Temür dağla ahitleşti: dağ bir daha çökmeyecek, insanlar da onun kalbine değil, yalnızca yüzüne dokunacaktı.")),
    m(_t("Sonra madencilere ölçmeyi öğretti: taşın, suyun ve havanın ne zaman tehlikeli olduğunu. Bin yıl sonra Kemal'in ezbere bildiği çizelge buydu.")),
    m(_t("İlk Ölçer öğrencileri o madencilerdi. Yıllar sonra Kara Selvi, Temür'ün ilk sınıfına kendi elleriyle pişirdiği ekmeği getirdi; tek kelime söylemeden bıraktı, gitti.")),
    { t: "gorsel", art: "yer_demirhane" },
    soz("kemal", _t("Selvi. Dedemin dedesinin annesinin adı. Kazma onunmuş demek.")),
    soz("kemal", _t("Biz ölçmeyi ezberden öğrenmişiz. Ezberden. Yazık.")),
    m(_t("Kemal sandıktaki çizelgeyi çıkarıp demirhanenin duvarına, ocağın tam üstüne çiviledi.")),
    m(_t("Dağın öfkesi, çöküş gününün öfkesiydi; yarık kapanırken yerine oturan taş da dağın verdiği söz.")),
  ]),

  /* ---- 8. İlk kor ---- */
  sc("ah_kor_bul", [
    ses("ruzgar", 0.2), gor("hikaye_d_kul", true),
    soz("kulana", _t("Ocak sustuğundan beri bu mahzenden bir ışık sızıyor. Yangından beri kimse inmedi. Ben de inmedim; dizlerim inmiyor.")),
    m(_t("Yanmış okulun mahzeni bir ocak odasıydı; ortasında yüzyıllardır sönmüş, kenarları kararmış büyük bir ocak, duvarlarında öğrencilerin elleriyle yazılmış sayılar.")),
    { t: "tek", id: "olay_citirti", vol: 0.6 },
    m(_t("Ocağın külünün içinden bir ses geldi; bir alevin çıtırtısı gibi, ama kelimeleri olan bir çıtırtı.")),
    soz("ates_ses", _t("Bana ne veriyorsun?")),
    { t: "sec", prompt: _t("Ateş, ona ne verdiğini soruyor."), secenekler: [
      { ad: _t("Avucumu uzatırım: kendi ısımdan."), flag: "ah_kor_isi", sonra: [
        m(_t("Avucumu ocağın üstüne uzattım; içimdeki ısıdan biraz, bir nefes kadar, ateşe akıttım.")),
        soz("ates_ses", _t("Verdin. Kimse vermiyordu artık. Hep alıyorlardı.")) ] },
      { ad: _t("Ocağa odun koyarım."), flag: "ah_kor_odun", sonra: [
        m(_t("Kenardaki kurumuş kirişlerden birini kırıp ocağın ortasına koydum.")),
        soz("ates_ses", _t("Odun. Eskiden herkes odun getirirdi. Yeniden mi başlıyoruz?")) ] },
    ] },
    m(_t("Külün içinde bir kor uyandı. Avucuma aldığımda yanıyordu, ama elimi yakmıyordu; bir an titredi, sanki bir şeyi hatırladı, sonra yanmayı sürdürdü.")),
  ]),
  sc("ah_kor_cagri", [
    ses("ruzgar", 0.2), gor("yer_ardic_kul", true),
    m(_t("Alev halkası her yükselişinde düşmanı yakıyor, ama içinden geçen dostlarıma dokunmuyordu; bunu ilk gördüğünde Kül Ana'nın gözleri doldu.")),
    m(_t("Bir gece kor avucumda titredi ve ucunu okulun yanık kapısına çevirdi.")),
  ]),
  sc("ah_kor_1", [
    ses("ruzgar", 0.3), gor("yer_ardic_kul"),
    soz("kulana", _t("Bu okul Temür Evi'ydi. Ölçerler kendi adlarını değil, ilk hocalarının adını verirdi.")),
    m(_t("Okulun yanık sıraları hâlâ yerindeydi; altlarına sıkıştırılmış kâğıtlar yangında kenarlarından kömürleşmiş, ama ortaları okunuyordu.")),
    { t: "incele", prompt: _t("Yanık sıraların altına bakıyorum."), spots: [
      { x: 0.32, y: 0.5, label: _t("Bir ödev"), text: _t("Temiz, yuvarlak bir el yazısı: \"Ateşe vermeyi nasıl öğretiriz?\" Altında: Leyla. Annemin elini tanıdım.") },
      { x: 0.66, y: 0.5, label: _t("Öbür ödev"), text: _t("Sert, sağa yatık bir yazı: \"Kış ayinini ahdi bozmadan nasıl büyütürüz?\" Altında: Sungur.") },
      { x: 0.5, y: 0.76, label: _t("Kenar notu"), text: _t("Sungur'un ödevinin kenarına, kırmızı mürekkeple, hocanın eliyle: \"Bozmadan olmaz.\"") },
    ] },
    m(_t("Annemle Sungur aynı sırada oturmuştu; aynı ateşe bakıp biri vermeyi, öbürü almayı sormuştu.")),
    soz("kulana", _t("Kış ayini. Ben o sözü yalnızca bir türküden bilirim. Annem söylerdi, sonunu hiç söylemezdi.")),
  ]),
  sc("ah_kor_2", [
    ses("gece", 0.4), gor("hikaye_d_kul", true),
    m(_t("Koru eski ocağın ortasına tuttuğumda Kül Ana türküyü söylemeye başladı; ilk kez sonuna kadar, kendi bile bilmediği sözlerle.")),
    ...ani("hikaye_yangin"),
    m(_t("Temür'den önce Söz Evi'nin bir kış ayini vardı: her kış bir genç seçilir, ocağın ortasına oturtulurdu. Ateş onun ısısıyla bütün köyü bir kış boyunca ısıtırdı.")),
    m(_t("Seçilen bahara çıkmazdı. Ezber böyle söylüyordu, ve kimse ezberi sorgulamazdı."), true),
    m(_t("Fırtına tepesinden bir yıl sonra, ilk uzun kışta, Söz Evi o yıl Ilgın'ı seçti; ezberi en iyi bilen kişi oydu, ve ezber en iyi bileni isterdi.")),
    soz("ilgin", _t("Ezberi ben savundum, Temür. Bütün ömrümü. Şimdi kaçarsam hangi yüzle söylerim onu?")),
    soz("temur", _t("Ezber seni yakacak. Ben ateşi ölçtüm. Ateş bunu istemiyor, ona öyle öğretildi.")),
    { t: "gorsel", art: "hikaye_d_kul", gece: true },
    soz("kulana", _t("Ninem bu yerde ağlardı. Bilmiyordu neden. Ben şimdi biliyorum.")),
  ]),
  sc("ah_kor_3", [
    ses("gece", 0.3), gor("hikaye_d_kul", true),
    m(_t("Eski ocağın önünde, bin yıl önce birinin diz çöktüğü yerde, ben de diz çöktüm; kor avucumda sıcacıktı.")),
    ...ani("hikaye_yangin"),
    m(_t("Ayin gecesi Ilgın ocağın ortasına oturmuştu, beyaz giysisiyle, gözleri kapalı; köy çevrede, Söz Evi'nin yaşlıları başta.")),
    m(_t("Temür kalabalığın arasından yürüyüp ateşin önüne diz çöktü.")),
    soz("temur", _t("Yalnızca sana verileni yak. Yaşayan hiçbir şeyden alma. Karşılığında sana her ocakta, her kış yakacak vereceğiz.")),
    m(_t("Ateş Ilgın'ın çevresinde bir halka olup yükseldi, göğe kadar; ama ona dokunmadı. Ilgın gözlerini açtı, halkanın içinde, yanmadan.")),
    m(_t("Köylüler birer birer evlerine koşup odunlarını getirdi; ateş odunu yaktı, Ilgın'ı yakmadı. O gece köy yine ısındı, ve kimse ölmedi.")),
    soz("sozevi", _t("Ateşi bağladın. Ezberi bozdun. Kış gelirse senin yüzünden gelecek.")),
    m(_t("Söz Evi bunu bağışlamadı: Ilgın'ın Söz Evi'ndeki yeri elinden alındı, adı ezberden silindi. Temür'ün adı ise hiç yazılmadı.")),
    { t: "gorsel", art: "hikaye_d_kul" },
    m(_t("Ahdin alevi, Ilgın'ı yakmayı reddeden ateşti; halkanın dostları yakmaması bu yüzdendi.")),
    m(_t("Sungur'un Ocak'ı ise o eski ayinin, Temür'ün bitirdiği şeyin, ölçülüp büyütülmüş hâliydi. Bin yıllık bir söz bozulmuştu; kışlar bu yüzden uzuyordu.")),
    { t: "eger", bayrak: "ah_kor_isi", beats: [ m(_t("Ateşe kendi ısımdan vermiştim; yıllardır ona veren ilk kişi bendim. Bunu düşününce ellerim ilk kez kendiliğinden ısındı.")) ],
      yoksa: [ m(_t("Ateşe odun vermiştim, bin yıl önceki köylüler gibi; söz, en basit hâliyle, yeniden başlamıştı.")) ] },
  ]),

  /* ---- 9. Ilgın'ın saç teli ---- */
  sc("ah_sac_bul", [
    ses("kar", 0.8), gor("hikaye_kar", true),
    soz("gulizar", _t("Her gece pencereyi biraz aralık bırakıyorum. Çok güzel söylüyor. Kim olduğunu bilmiyorum, ama ağlatıyor.")),
    m(_t("Geçidin ötesinde kar fırtınası başladı; şarkı rüzgârın içinden geliyordu, bir yükselip bir alçalan, bir annenin sesi gibi.")),
    m(_t("Ses kesildiği anlarda karın içinden beyaz gölgeler çıkıp üstüme yürüdü; ses geri gelince durup çekildiler, sanki onu dinliyorlardı.")),
    m(_t("Ninninin geldiği yerde karşıma bir kar duvarı çıktı, bir kalenin suru kadar yüksek; duvar titriyordu, bir sesle örülmüş gibi.")),
    m(_t("Duvarın dibinde, buzun içinde, tek bir saç teli vardı; buzdan dışarı taşan ucu rüzgârda kıpırdıyordu.")),
  ]),
  sc("ah_sac_cagri", [
    ses("kar", 0.4), gor("hikaye_kar", true),
    m(_t("Kış ninnisini her kullanışımda uzaktan kısa bir şarkı duyuluyordu; her seferinde biraz daha yakından, sanki biri beni duyuyor, bana doğru dönüyordu.")),
  ]),
  sc("ah_sac_1", [
    ses("kar", 0.7), gor("yer_ayaz_gecit", true),
    m(_t("Tipinin içinde kar duvarına yaklaştıkça saç teli avucumda ısındı; duvarın ötesinde biri vardı, ve söylüyordu.")),
    ...ani("hikaye_kar"),
    m(_t("Ateş ahdinden sonraki kış, Kış'ın kendisi geldi; her zamankinden büyük, her şeyi örten, gökyüzünü bile donduran bir kış.")),
    m(_t("Söz Evi bunu Temür'ün ahdine yükledi; ateşi bağladın, dediler, dengeyi bozdun.")),
    m(_t("Temür Kış'ı ölçmeye çalıştı, günlerce, gecelerce; ama Kış ölçülemeyecek kadar büyüktü, ve bütün hesapları boş çıktı.")),
    soz("temur", _t("Bunu ölçemiyorum, Ilgın. İlk kez. Elimde hiçbir sayı kalmadı.")),
    m(_t("Kış'ı uyutan eski bir ninni vardı; Söz Evi onu yüzyıllardır ezberden saklıyordu, ama artık kimse anlamını bilmiyordu.")),
    m(_t("Ilgın biliyordu. Adı ezberden silinmişti, ama ezber onu silmemişti."), true),
  ]),
  sc("ah_sac_2", [
    ses("kar", 0.5), gor("hikaye_kar", true),
    m(_t("Saç telini kar duvarına dokundurdum.")),
    ...ani("hikaye_kar"),
    m(_t("Ilgın bir gece kimseye bir şey söylemeden kuzeye yürüdü. Giderken Temür'ün defterinin arasına bir saç teli bıraktı.")),
    m(_t("Buzun ortasına oturup ninniyi söylemeye başladı. Kış uyudu, bahar geldi, ve Ilgın hiç dönmedi; dönemezdi, çünkü susarsa Kış uyanacaktı.")),
    m(_t("Temür kuzeye vardığında Ilgın'ı görebiliyordu, ama ona dokunamıyordu; aralarında, Ilgın'ın sesiyle örülmüş bir kar duvarı vardı.")),
    soz("temur", _t("Seni geri alacağım. Bir yolu var. Her şeyin bir yolu var, ben onu ölçeceğim.")),
    m(_t("Ilgın şarkısını kesmeden ona gülümsedi."), true),
    { t: "gorsel", art: "hikaye_kar", gece: true },
    { t: "tek", id: "efekt_buz", vol: 0.6 },
    m(_t("Duvara dokunduğum anda şarkı bir an, yalnızca bir an, durdu. Kuzeyde bir yerde buz çatırdadı.")),
    m(_t("Sonra şarkı yeniden başladı; ama bu kez bir notası değişmişti, sanki biri, çok uzakta, bir an başını çevirip birini görmüştü.")),
    m(_t("Ilgın'ı kurtaramazdım. Bu kışta kimse kurtaramazdı. Kış ninnisi, onun ninnisiydi; her şeyi yavaşlatıp uyutan.")),
    m(_t("Şarkısı inceydi; Ocak her kış ateşe verilmeyeni yaktırdıkça biraz daha inceliyordu. Uzayan kış, bozulan ahit, susmaya yüz tutan bir ses: hepsi aynı hesaptı.")),
  ]),

  /* ---- Boş sayfa ---- */
  sc("ah_bos", [
    ses("kar", 0.3), gor("hikaye_defter", true),
    m(_t("Kar duvarının biraz gerisinde, yarısı kara gömülü bir taş kulübe vardı; bacasından duman çıkmıyordu, ama damının üstünde tek bir kar tanesi bile durmuyordu.")),
    m(_t("Kapı itince açıldı. İçeride bir masa, bir sandalye, sönmüş bir ocak; duvarlar baştan sona sayılarla, çizimlerle, yarım bırakılmış hesaplarla doluydu.")),
    { t: "incele", prompt: _t("Temür'ün masasına bakıyorum."), spots: [
      { x: 0.4, y: 0.5, label: _t("Defter"), text: _t("Açık bir defter. Son sayfanın üst satırında \"Ilgın için\" yazıyor; karşı tarafın adının yazılacağı yer boş.") },
      { x: 0.62, y: 0.45, label: _t("Hokka"), text: _t("Mürekkep hokkası ağzına kadar dolu. Parmağımı batırdım; mürekkep sıcaktı.") },
      { x: 0.5, y: 0.72, label: _t("Kalem"), text: _t("Kalemin ucu ıslak; sanki biri az önce yazmayı bırakmış, birazdan da dönecekmiş gibi.") },
    ] },
    m(_t("Sayfayı defterden kopardım; kopardığım anda sayfa avucumda bir an bütün elementlerin renginde parladı, sonra yeniden boş kaldı.")),
    m(_t("Temür'ün nerede, nasıl öldüğünü kimse bilmiyordu; öldüğünü bile. Kulübeden çıkarken arkama baktım.")),
    m(_t("Hâlâ yazıyor mu acaba?"), true),
  ]),
];
export const AHIT_SCENES: Record<string, Scene> = Object.fromEntries([...SAHNE_1, ...SAHNE_2, ...SAHNE_3]);
