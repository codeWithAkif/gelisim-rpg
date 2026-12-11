// Mutfak: malzemeler, kap kacak, pişmiş yemekler, tarifler, ocaklar (kural engine/yemek.ts; plan docs/yemek-plani.md).
// Her tarifin adımları gerçek yapılışıdır: bazlama yoğrulur, açılır, sacda çevrilir; mercimek çorbasında soğan doğranır,
// tereyağında kavrulur, mercimek eklenir, kaynatılır. Mini oyun (ui/mutfak-view.ts) bu adımları sırayla oynatır.
import { _t } from "../i18n";
import { GAME_ITEMS, MARKETS } from "./world";

/** Ne kadar tok tutar: atıştırma çabuk sindirilir, besleyici öğün uzun tutar. */
export type Tokluk = "atistirma" | "ogun" | "besleyici" | "ziyafet";
export type Kap = "kazan" | "sac" | "tava";
export type AdimTur = "dogra" | "yogur" | "ac" | "ekle" | "kavur" | "karistir" | "kaynat" | "cevir";
export interface Adim {
  tur: AdimTur;
  /** Ekranda yazan iş: "Soğanı doğra". */
  ne: string;
  /** ekle: atılacak malzemelerin doğru sırası; dogra: doğranan malzeme. */
  malz?: string[];
  /** kaynat/kavur: ateşin tutulacağı aralık (0 köz – 1 harlı). */
  ates?: [number, number];
  /** karistir: hep aynı yöne (yayla çorbası kesilmesin). */
  tekYon?: boolean;
  /** cevir: kaç yüzü pişer (bazlama iki). */
  yuz?: number;
}
export interface Tarif {
  id: string; ad: string; yemek: string; kap: Kap;
  malzeme: Record<string, number>; porsiyon: number; dakika: number;
  /** Kim öğretir, nerede, hikâyenin hangi sayfasından sonra. */
  ogretir: string; yer: string; acilis: string;
  /** Defterin Tarifler satırı: el yazısıyla kısa yapılış. */
  not: string;
  adimlar: Adim[];
}

const yiyecek = (id: string, name: string, satiety: number, tur: Tokluk, dayanim: number, besin: Record<string, number>, desc: string, price?: number) =>
  ({ id, name, slot: "Yiyecek" as const, satiety, tur, dayanim, besin, stack: 6, price, desc });
const malzeme = (id: string, name: string, price: number, desc: string, stack = 10) => ({ id, name, slot: "Malzeme" as const, stack, price, desc });

// --- malzemeler ---
Object.assign(GAME_ITEMS, {
  un: malzeme("un", _t("Un"), 1, _t("Ömer'in değirmeninden buğday unu.")),
  tereyag: malzeme("tereyag", _t("Tereyağı"), 3, _t("Yayık tereyağı, kâse içinde.")),
  sut: malzeme("sut", _t("Süt"), 1, _t("Sabah sağılmış keçi sütü.")),
  sogan: malzeme("sogan", _t("Kuru soğan"), 1, _t("Kışlık, örgü hâlinde asılmış.")),
  tarhana: malzeme("tarhana", _t("Tarhana"), 2, _t("Yazdan kurutulmuş, ufalanmış çorbalık.")),
  et: malzeme("et", _t("Koyun eti"), 4, _t("Kemikli koyun eti. Çabuk bozulur; pişirmeden çok taşınmaz."), 6),
  bugday: malzeme("bugday", _t("Dövme buğday"), 2, _t("Taş havanda kabuğu ayrılmış buğday. Keşkeğe, aşa girer.")),
  bulgur: malzeme("bulgur", _t("Bulgur"), 2, _t("Pilavlık iri bulgur.")),
  mercimek: malzeme("mercimek", _t("Kırmızı mercimek"), 2, _t("Çorbalık, çabuk dağılır.")),
  nohut: malzeme("nohut", _t("Nohut"), 2, _t("Gece suya konursa sabah çabuk pişer.")),
  pirinc: malzeme("pirinc", _t("Pirinç"), 4, _t("Uzak ovalardan gelir; pahalı.")),
  salca: malzeme("salca", _t("Biber salçası"), 2, _t("Güneşte koyulaşmış, acımsı.")),
  kuzu: malzeme("kuzu", _t("Kuzu eti"), 6, _t("Kalede beyin sofrasından artanı satarlar."), 6),
  // kap kacak ve ateş
  kazan: { id: "kazan", name: _t("Bakır kazan"), slot: "Eşya" as const, price: 10, desc: _t("Kalaylı, kulplu. Çorba, pilav, haşlama. Kamp ateşinde gerekir.") },
  sac: { id: "sac", name: _t("Sac"), slot: "Eşya" as const, price: 6, desc: _t("Kubbeli demir sac. Bazlama, gözleme, sac kavurma.") },
  tava: { id: "tava", name: _t("Demir tava"), slot: "Eşya" as const, price: 5, desc: _t("Uzun saplı. Çılbır, mıhlama, kavurma, helva.") },
  cakmak: { id: "cakmak", name: _t("Çakmaktaşı ve kav"), slot: "Eşya" as const, price: 2, desc: _t("Çeliğe vurunca kıvılcım çıkar. Kamp ateşi yakılır.") },
  // pişmiş yemekler
  y_bazlama: yiyecek("y_bazlama", _t("Bazlama"), 30, "ogun", 4, {}, _t("Sacda kabarmış, yoğurtlu hamurdan ekmek. Yolda günlerce dayanır."), 3),
  y_gozleme: yiyecek("y_gozleme", _t("Peynirli gözleme"), 35, "ogun", 1, { kas: 1 }, _t("İnce açılmış hamur, içi peynir ve ısırgan.")),
  y_cilbir: yiyecek("y_cilbir", _t("Çılbır"), 30, "besleyici", 1, { kas: 3 }, _t("Sarımsaklı yoğurt üstünde haşlanmış yumurta, kızgın tereyağı.")),
  y_tarhana: yiyecek("y_tarhana", _t("Tarhana çorbası"), 35, "besleyici", 1, { dayaniklilik: 2 }, _t("Ekşimsi, naneli. Kış sabahının çorbası.")),
  y_sac_kavurma: yiyecek("y_sac_kavurma", _t("Sac kavurma"), 40, "besleyici", 1, { kas: 4 }, _t("Kendi yağında, soğanla kavrulmuş koyun eti.")),
  y_ayran_asi: yiyecek("y_ayran_asi", _t("Ayran aşı"), 30, "ogun", 1, { zihin: 2 }, _t("Yoğurtlu, buğdaylı, naneli; sıcak da içilir soğuk da.")),
  y_kavurma: yiyecek("y_kavurma", _t("Kavurma"), 25, "besleyici", 7, { kas: 3 }, _t("Kendi yağına gömülmüş et. Bozulmaz; yol azığıdır.")),
  y_mihlama: yiyecek("y_mihlama", _t("Mıhlama"), 40, "besleyici", 1, { dayaniklilik: 3 }, _t("Tereyağında un kavrulur, peynir eriyip uzar. Ağır ama tutar.")),
  y_mercimek: yiyecek("y_mercimek", _t("Mercimek çorbası"), 35, "besleyici", 1, { kas: 2, dayaniklilik: 1 }, _t("Hanın kazanından. Yanına bir dilim ekmek."), 4),
  y_bulgur_pilavi: yiyecek("y_bulgur_pilavi", _t("Bulgur pilavı"), 40, "ogun", 2, { dayaniklilik: 2 }, _t("Salçalı, tane tane.")),
  y_sutlac: yiyecek("y_sutlac", _t("Sütlaç"), 20, "ogun", 2, { zihin: 3 }, _t("Ballı, fırında üstü kızarmış.")),
  y_etli_nohut: yiyecek("y_etli_nohut", _t("Etli nohut"), 45, "besleyici", 1, { kas: 4 }, _t("Gülizar'ın kazanından; kale askerinin yemeği.")),
  y_kuzu_guvec: yiyecek("y_kuzu_guvec", _t("Kuzu güveç"), 55, "ziyafet", 1, { kas: 5 }, _t("Ağır ateşte saatlerce pişmiş. Beyin sofrasından.")),
  y_keskek: yiyecek("y_keskek", _t("Keşkek"), 60, "ziyafet", 1, { kas: 3, dayaniklilik: 3 }, _t("Buğday ve et, tahta kaşıkla dövülür. Düğün ve imece yemeği.")),
  y_helva: yiyecek("y_helva", _t("Un helvası"), 25, "ogun", 3, { zihin: 2 }, _t("Pekmezli. Ardıç'ta yangın gecesi anılırken pişirilir."), 3),
  y_cevizli_sucuk: yiyecek("y_cevizli_sucuk", _t("Cevizli sucuk"), 20, "atistirma", 10, { dayaniklilik: 2, zihin: 1 }, _t("Pekmeze batırılıp kurutulmuş ceviz dizisi. Bozulmaz.")),
});

// --- pazarlar: yerel malzeme ve kap kacak; hazır yemek az ve pahalı ---
MARKETS.koy_meydani.items.push("un", "tereyag", "sut", "sogan", "tarhana", "et", "y_bazlama", "kazan", "sac", "tava", "cakmak");
MARKETS.karacam.items.push("un", "tereyag", "sogan", "bulgur", "mercimek", "nohut", "pirinc", "salca", "et", "y_mercimek", "kazan", "sac", "tava", "cakmak");
MARKETS.ardic_kul.items.push("un", "tereyag", "pekmez", "ceviz", "y_helva", "cakmak");
MARKETS.ayaz_mutfak = { name: _t("Kale kileri"), items: ["kuzu", "et", "bugday", "nohut", "salca", "tereyag", "sogan", "un"] };

// --- tarifler ---
const T = (t: Tarif) => t;
export const TARIFLER: Tarif[] = [
  T({ id: "bazlama", ad: _t("Bazlama"), yemek: "y_bazlama", kap: "sac", malzeme: { un: 2, yogurt: 1 }, porsiyon: 3, dakika: 40,
    ogretir: "fadime", yer: "koy_meydani", acilis: "t_firin",
    not: _t("Unu yoğurtla yoğur, beze beze ayır, oklavayla aç. Sac kızınca at; kabarınca çevir."),
    adimlar: [
      { tur: "yogur", ne: _t("Unu yoğurtla yoğur") },
      { tur: "ac", ne: _t("Bezeyi oklavayla aç") },
      { tur: "cevir", ne: _t("Sacda pişir: kabarınca çevir"), yuz: 2 },
    ] }),
  T({ id: "gozleme", ad: _t("Peynirli gözleme"), yemek: "y_gozleme", kap: "sac", malzeme: { un: 2, peynir: 1, isirgan: 1 }, porsiyon: 2, dakika: 40,
    ogretir: "fadime", yer: "koy_meydani", acilis: "t_dulger",
    not: _t("Hamuru kâğıt inceliğinde aç, peyniri ve doğranmış ısırganı ser, kapat. Sacda iki yüzünü kızart."),
    adimlar: [
      { tur: "yogur", ne: _t("Hamuru yoğur") },
      { tur: "dogra", ne: _t("Isırganı doğra"), malz: ["isirgan"] },
      { tur: "ac", ne: _t("Yufkayı ince aç") },
      { tur: "cevir", ne: _t("Sacda kızart: iki yüzü"), yuz: 2 },
    ] }),
  T({ id: "tarhana", ad: _t("Tarhana çorbası"), yemek: "y_tarhana", kap: "kazan", malzeme: { tarhana: 1, tereyag: 1, nane: 1 }, porsiyon: 3, dakika: 30,
    ogretir: "zehra", yer: "zehra_evi", acilis: "t_otlar",
    not: _t("Tarhanayı soğuk suda ezip aç. Kaynayınca kısık ateşte karıştır; en son naneli tereyağını gezdir."),
    adimlar: [
      { tur: "ekle", ne: _t("Kazana sırayla at"), malz: ["tarhana", "tereyag", "nane"] },
      { tur: "karistir", ne: _t("Topaklanmasın diye karıştır") },
      { tur: "kaynat", ne: _t("Kısık ateşte kaynat"), ates: [0.3, 0.55] },
    ] }),
  T({ id: "cilbir", ad: _t("Çılbır"), yemek: "y_cilbir", kap: "tava", malzeme: { yumurta: 2, yogurt: 1, tereyag: 1 }, porsiyon: 2, dakika: 20,
    ogretir: "zehra", yer: "zehra_evi", acilis: "t_otlar",
    not: _t("Yumurtayı kaynamayan, titreyen suya kır. Yoğurdun üstüne al; tereyağını tavada köpürt, üstüne dök."),
    adimlar: [
      { tur: "kaynat", ne: _t("Suyu titret ama kaynatma"), ates: [0.35, 0.5] },
      { tur: "ekle", ne: _t("Sırayla hazırla"), malz: ["yumurta", "yogurt", "tereyag"] },
      { tur: "kavur", ne: _t("Tereyağını köpürt, yakma"), ates: [0.4, 0.6] },
    ] }),
  T({ id: "sac_kavurma", ad: _t("Sac kavurma"), yemek: "y_sac_kavurma", kap: "sac", malzeme: { et: 2, sogan: 1, tereyag: 1 }, porsiyon: 2, dakika: 40,
    ogretir: "hasan", yer: "yayla", acilis: "t_keci",
    not: _t("Eti küçük doğra, harlı sacda suyunu çekene kadar çevir. Soğanı en son at, diri kalsın."),
    adimlar: [
      { tur: "dogra", ne: _t("Eti kuşbaşı doğra"), malz: ["et"] },
      { tur: "dogra", ne: _t("Soğanı doğra"), malz: ["sogan"] },
      { tur: "kavur", ne: _t("Harlı sacda kavur"), ates: [0.65, 0.9] },
      { tur: "ekle", ne: _t("Sırayla at"), malz: ["tereyag", "et", "sogan"] },
    ] }),
  T({ id: "ayran_asi", ad: _t("Ayran aşı"), yemek: "y_ayran_asi", kap: "kazan", malzeme: { yogurt: 2, bugday: 1, nane: 1 }, porsiyon: 3, dakika: 50,
    ogretir: "hasan", yer: "yayla", acilis: "t_keci",
    not: _t("Buğdayı haşla. Yoğurdu suyla çırp, kazana yavaş yavaş kat; hep aynı yöne karıştır ki kesilmesin. Naneyi en son."),
    adimlar: [
      { tur: "kaynat", ne: _t("Buğdayı haşla"), ates: [0.55, 0.8] },
      { tur: "ekle", ne: _t("Sırayla kat"), malz: ["bugday", "yogurt", "nane"] },
      { tur: "karistir", ne: _t("Hep aynı yöne karıştır"), tekYon: true },
    ] }),
  T({ id: "kavurma", ad: _t("Kavurma (yol azığı)"), yemek: "y_kavurma", kap: "tava", malzeme: { et: 3, tereyag: 1 }, porsiyon: 3, dakika: 60,
    ogretir: "hasan", yer: "yayla", acilis: "t_hazirlik",
    not: _t("Eti doğra, kendi yağında suyunu tamamen çekene dek kavur. Soğuyunca yağı üstünü kapatır; günlerce bozulmaz."),
    adimlar: [
      { tur: "dogra", ne: _t("Eti doğra"), malz: ["et"] },
      { tur: "kavur", ne: _t("Suyunu çekene dek kavur"), ates: [0.5, 0.75] },
      { tur: "kaynat", ne: _t("Kısık ateşte yağına göm"), ates: [0.25, 0.45] },
    ] }),
  T({ id: "mihlama", ad: _t("Mıhlama"), yemek: "y_mihlama", kap: "tava", malzeme: { un: 1, tereyag: 1, peynir: 2 }, porsiyon: 2, dakika: 20,
    ogretir: "omer", yer: "dere", acilis: "t_un",
    not: _t("Tereyağında unu kokusu çıkana dek kavur, su ekle, peyniri at. Uzayana kadar karıştır."),
    adimlar: [
      { tur: "kavur", ne: _t("Unu tereyağında kavur"), ates: [0.4, 0.6] },
      { tur: "ekle", ne: _t("Sırayla at"), malz: ["tereyag", "un", "peynir"] },
      { tur: "karistir", ne: _t("Peynir uzayana dek karıştır") },
    ] }),
  T({ id: "mercimek", ad: _t("Mercimek çorbası"), yemek: "y_mercimek", kap: "kazan", malzeme: { mercimek: 2, sogan: 1, tereyag: 1 }, porsiyon: 4, dakika: 40,
    ogretir: "yaren", yer: "karacam_han", acilis: "k_varis",
    not: _t("Soğanı doğra, tereyağında pembeleşene dek kavur. Mercimeği ve suyu ekle, dağılana kadar kaynat."),
    adimlar: [
      { tur: "dogra", ne: _t("Soğanı doğra"), malz: ["sogan"] },
      { tur: "kavur", ne: _t("Tereyağında kavur"), ates: [0.45, 0.65] },
      { tur: "ekle", ne: _t("Sırayla ekle"), malz: ["tereyag", "sogan", "mercimek"] },
      { tur: "kaynat", ne: _t("Dağılana dek kaynat"), ates: [0.5, 0.75] },
    ] }),
  T({ id: "bulgur_pilavi", ad: _t("Bulgur pilavı"), yemek: "y_bulgur_pilavi", kap: "kazan", malzeme: { bulgur: 2, salca: 1, tereyag: 1 }, porsiyon: 4, dakika: 40,
    ogretir: "yaren", yer: "karacam_han", acilis: "k_varis",
    not: _t("Salçayı tereyağında kavur, bulguru çevir, suyu ekle. Kısık ateşte suyunu çeksin; karıştırma, demlensin."),
    adimlar: [
      { tur: "kavur", ne: _t("Salçayı kavur"), ates: [0.4, 0.6] },
      { tur: "ekle", ne: _t("Sırayla at"), malz: ["tereyag", "salca", "bulgur"] },
      { tur: "kaynat", ne: _t("Kısık ateşte suyunu çeksin"), ates: [0.2, 0.4] },
    ] }),
  T({ id: "sutlac", ad: _t("Sütlaç"), yemek: "y_sutlac", kap: "kazan", malzeme: { sut: 2, pirinc: 1, bal: 1 }, porsiyon: 3, dakika: 50,
    ogretir: "yaren", yer: "karacam_han", acilis: "k_selim",
    not: _t("Pirinci az suda haşla, sütü ekle. Dibi tutmasın diye hiç bırakmadan karıştır; balı en son."),
    adimlar: [
      { tur: "ekle", ne: _t("Sırayla ekle"), malz: ["pirinc", "sut", "bal"] },
      { tur: "kaynat", ne: _t("Taşırmadan pişir"), ates: [0.35, 0.55] },
      { tur: "karistir", ne: _t("Dibi tutmasın, karıştır") },
    ] }),
  T({ id: "etli_nohut", ad: _t("Etli nohut"), yemek: "y_etli_nohut", kap: "kazan", malzeme: { nohut: 2, et: 1, salca: 1 }, porsiyon: 4, dakika: 60,
    ogretir: "gulizar", yer: "ayaz_mutfak", acilis: "a_iceride",
    not: _t("Eti doğra, salçayla kavur, akşamdan ıslanmış nohudu ekle. Ağır ateşte nohut ezilene dek."),
    adimlar: [
      { tur: "dogra", ne: _t("Eti doğra"), malz: ["et"] },
      { tur: "kavur", ne: _t("Salçayla kavur"), ates: [0.5, 0.7] },
      { tur: "ekle", ne: _t("Sırayla at"), malz: ["et", "salca", "nohut"] },
      { tur: "kaynat", ne: _t("Ağır ateşte pişir"), ates: [0.35, 0.55] },
    ] }),
  T({ id: "kuzu_guvec", ad: _t("Kuzu güveç"), yemek: "y_kuzu_guvec", kap: "kazan", malzeme: { kuzu: 2, sogan: 1, salca: 1 }, porsiyon: 3, dakika: 90,
    ogretir: "gulizar", yer: "ayaz_mutfak", acilis: "a_sofra",
    not: _t("Kuzuyu ve soğanı iri doğra, salçayla kabın dibine diz. Ağzını hamurla kapat; köz ateşte saatlerce."),
    adimlar: [
      { tur: "dogra", ne: _t("Kuzuyu iri doğra"), malz: ["kuzu"] },
      { tur: "dogra", ne: _t("Soğanı doğra"), malz: ["sogan"] },
      { tur: "ekle", ne: _t("Dibe sırayla diz"), malz: ["sogan", "kuzu", "salca"] },
      { tur: "kaynat", ne: _t("Köz ateşte pişir"), ates: [0.2, 0.4] },
    ] }),
  T({ id: "keskek", ad: _t("Keşkek"), yemek: "y_keskek", kap: "kazan", malzeme: { bugday: 2, et: 2, tereyag: 1 }, porsiyon: 5, dakika: 120,
    ogretir: "gulizar", yer: "ayaz_mutfak", acilis: "a_koy",
    not: _t("Buğdayla eti bir gece kaynat. Kemiği ayıkla, tahta kaşıkla döv, döv; üstüne kızgın tereyağı."),
    adimlar: [
      { tur: "ekle", ne: _t("Sırayla at"), malz: ["bugday", "et", "tereyag"] },
      { tur: "kaynat", ne: _t("Bir gece kaynat"), ates: [0.4, 0.6] },
      { tur: "yogur", ne: _t("Tahta kaşıkla döv") },
    ] }),
  T({ id: "helva", ad: _t("Un helvası"), yemek: "y_helva", kap: "tava", malzeme: { un: 2, tereyag: 1, pekmez: 1 }, porsiyon: 4, dakika: 30,
    ogretir: "kulana", yer: "ardic_kul", acilis: "d_kul",
    not: _t("Unu tereyağında kokusu çıkana dek kavur, durmadan karıştır. Pekmezli suyu çekilerek dök; cızırdar."),
    adimlar: [
      { tur: "kavur", ne: _t("Unu tereyağında kavur"), ates: [0.45, 0.65] },
      { tur: "karistir", ne: _t("Durmadan karıştır") },
      { tur: "ekle", ne: _t("Sırayla dök"), malz: ["tereyag", "un", "pekmez"] },
    ] }),
  T({ id: "cevizli_sucuk", ad: _t("Cevizli sucuk"), yemek: "y_cevizli_sucuk", kap: "kazan", malzeme: { pekmez: 2, ceviz: 2, un: 1 }, porsiyon: 4, dakika: 40,
    ogretir: "kulana", yer: "ardic_kul", acilis: "d_kul",
    not: _t("Pekmezi unla koyulaştır. Cevizleri ipe diz, bulamaca batır; kurusun, yine batır."),
    adimlar: [
      { tur: "kaynat", ne: _t("Pekmezi koyulaştır"), ates: [0.4, 0.6] },
      { tur: "karistir", ne: _t("Topaklanmasın, karıştır") },
      { tur: "ekle", ne: _t("Sırayla hazırla"), malz: ["un", "pekmez", "ceviz"] },
    ] }),
];
export const tarif = (id: string) => TARIFLER.find(t => t.id === id);

/** Hazır ocaklar: burada odun ve kap gerekmez (ev sahibi verir); hanlarda küçük bir ücret. */
export const HAZIR_OCAK: Record<string, { ad: string; ucret: number }> = {
  koy_meydani: { ad: _t("Fadime'nin fırını"), ucret: 0 },
  zehra_evi: { ad: _t("Zehra'nın ocağı"), ucret: 0 },
  karacam_han: { ad: _t("Hanın mutfağı"), ucret: 2 },
  ayaz_mutfak: { ad: _t("Kale mutfağı"), ucret: 0 },
  ardic_kul: { ad: _t("Kül Ana'nın ocağı"), ucret: 0 },
};
/** Kamp ateşi: odun ve çakmaktaşı ister, bir süre yanar. */
export const KAMP = { odun: 3, dakika: 20, yanar: 120 } as const;
export const KAP_ADI: Record<Kap, string> = { kazan: _t("kazan"), sac: _t("sac"), tava: _t("tava") };
