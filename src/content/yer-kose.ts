// Bir yerin köşeleri: işler yerin içindeki sahibine ya da nesnesine dağılır (oyuncu isteği: meydanda her şey alt alta
// dizilmesin). Kural engine/yer-duzeni.ts içinde; burada köşelerin adı, simgesi, sahibi olabilecek kişiler ve sözleri.
// Bütün bölgeler aynı kalıpla çalışır: bir köşenin sahibi o yerde duran kişiyse konuşma olarak açılır, değilse nesne olarak.
import { _t } from "../i18n";

export type KoseId = "konak" | "ocak" | "pazar" | "ilan" | "usta" | "isaret" | "calisma";
export interface KoseTanim {
  id: KoseId; ad: string;
  /** sahibi olabilecek kişiler (kimlik); o yerde duranı köşenin sahibi olur */ sahip: string[];
  /** sahibi yoksa köşenin kısa tarifi */ tarif: string;
}
export const KOSELER: Record<KoseId, KoseTanim> = {
  konak: { id: "konak", ad: _t("Konaklama"), sahip: ["ayse", "yaren", "gulbahar"], tarif: _t("Kalacak yer ve yerleşme işleri.") },
  ocak: { id: "ocak", ad: _t("Ocak"), sahip: ["fadime", "gulizar"], tarif: _t("Ateş yanıyor; pişirmek ve sofra burada.") },
  pazar: { id: "pazar", ad: _t("Pazar"), sahip: ["selim"], tarif: _t("Tezgâhlar, sesler, koku: alışveriş ve ticaret.") },
  ilan: { id: "ilan", ad: _t("İlan tahtası"), sahip: [], tarif: _t("Tahtaya iğnelenmiş kâğıtlar: iş arayanlar ve teklifler.") },
  usta: { id: "usta", ad: _t("Örs"), sahip: ["kemal"], tarif: _t("Silah dövülür, bilenir.") },
  isaret: { id: "isaret", ad: _t("İşaretler"), sahip: [], tarif: _t("Taşa, ağaca kazınmış rün işaretleri.") },
  calisma: { id: "calisma", ad: _t("Çalışma"), sahip: [], tarif: _t("Koşu, idman, büyü ve buradaki dersler.") },
};
export const KOSE_SIRA: KoseId[] = ["konak", "ocak", "pazar", "ilan", "usta", "isaret", "calisma"];
/** Günün dilimi: sabah 06–11, öğle 11–17, akşam 17–21, gece 21 sonrası. */
export type Dilim = "sabah" | "ogle" | "aksam" | "gece";
/** Köşe sahibinin bir sözü. sonra: bu kilometre taşına (engine/curve.ts GOREVLER tas) ulaşıldıysa; once: henüz ulaşılmadıysa;
 *  saat: yalnız o dilimde; ev: oyuncunun evi varsa. Koşulu olan söz koşulsuzdan önce gelir; hikâyede ileri olan söz öncekinden. */
export interface Soz { metin: string; sonra?: string; once?: string; saat?: Dilim; ev?: boolean }
const S = (metin: string, o: Omit<Soz, "metin"> = {}): Soz => ({ metin, ...o });
/** Köşe sahiplerinin sözleri: saate ve hikâyeye göre değişir (engine/yer-duzeni.ts kisiSozu). */
export const KISI_SOZLER: Record<string, Soz[]> = {
  ayse: [
    S(_t("Hoş geldin. Kalacak yer arıyorsan köy odası açık. Buraya yerleşmek istersen ev işini de konuşuruz.")),
    S(_t("Erkencisin. Köy daha uyanmadı; ben de defterlerime bakıyorum. Ne lazım?"), { saat: "sabah" }),
    S(_t("Öğlen herkes tarlada. Sen de bir iş arıyorsan doğru yere geldin."), { saat: "ogle" }),
    S(_t("Akşam oluyor. Kapıları erken kapatıyoruz bu aralar; kurtlar yaklaştı."), { saat: "aksam" }),
    S(_t("Bu saatte dışarıda ne işin var? Köy odası açık, git uyu."), { saat: "gece" }),
    S(_t("Sayım bitti, defterler kapandı. Lonca'nın adamları bir daha gelmez umarım."), { sonra: "t_pazar" }),
    S(_t("Avucundaki ateşi herkes konuşuyor. Korkan da var, sevinen de. Ben sevinenlerdenim."), { sonra: "kivilcim" }),
    S(_t("Kurtların izini sürüyormuşsun. Dikkat et; köyün sana ihtiyacı var."), { sonra: "kurt_izi" }),
    S(_t("Annenin mektubunu duydum. Gideceksin, değil mi? Odan hep hazır olacak."), { sonra: "mektup" }),
    S(_t("Karaçam'dan dönmüşsün! Yol nasıldı? Buralar sensiz sessizdi."), { sonra: "k_varis" }),
    S(_t("Evin nasıl, sobası iyi yanıyor mu? Bir eksiğin olursa Veli'ye söyle."), { ev: true }),
  ],
  fadime: [
    S(_t("Fırın sıcak! Malzemeni getirdiysen pişir. Akşam sofra kuruyorum, istersen sen de otur.")),
    S(_t("Fırın bu sabah tutuşmuyor, taşları buz gibi. Bir şey yapabilen var mı bilmem."), { once: "t_firin" }),
    S(_t("Sabahın ilk ekmeği çıktı, kokusunu aldın mı? Tarifini seç, sıra sende."), { saat: "sabah" }),
    S(_t("Öğle yemeği vakti geldi geçti; aç gezme, bir şey pişir."), { saat: "ogle" }),
    S(_t("Akşam sofrası kuruluyor. Zengin sofra kurarsam uykuda kasların daha çok gelişir derler."), { saat: "aksam" }),
    S(_t("Fırın sönmeye yüz tuttu ama közü hâlâ sıcak. Geç kaldın, çabuk ol."), { saat: "gece" }),
    S(_t("Fırınım senin sayende yine harlı. Ekmeğin parasını almam, bilesin."), { sonra: "t_firin" }),
    S(_t("Ateşle bu kadar iyi anlaşan biri fırından anlamaz mı? Gel, pişir bakalım."), { sonra: "kivilcim" }),
  ],
  yaren: [
    S(_t("Hanın kapısı açık, yolcu. Yatak da var, sıcak çorba da. Uzun kalacaksan söyle.")),
    S(_t("Sabah kervanları çıktı, han sessiz. Bir oda boş kaldı, istersen senin."), { saat: "sabah" }),
    S(_t("Akşam olunca han dolar: kervancılar, kâtipler, bir de dinleyen kulaklar. Az konuş."), { saat: "aksam" }),
    S(_t("Gece yarısı kapıyı çalan ya kaçaktır ya yorgun. Sen yorgun görünüyorsun; gel."), { saat: "gece" }),
    S(_t("Mühürlü arabaları sordun, duydum. Burada duvarların da kulağı var."), { sonra: "k_tebesir" }),
    S(_t("Sazımı buldun demek. O tel bir daha çalınır mı bilmiyorum, ama sana borçluyum."), { sonra: "d_yaren" }),
  ],
  gulbahar: [
    S(_t("Ardıçtepe'ye hoş geldin. Burada herkes birbirini tanır; sen de tanınırsın.")),
    S(_t("Sabah ayazı keskin olur burada. Isın, sonra konuşalım."), { saat: "sabah" }),
    S(_t("Gece dağdan sesler gelir. Karakoncolos derler; ben inanmam ama kapıyı da açmam."), { saat: "gece" }),
  ],
  gulizar: [
    S(_t("Kalenin mutfağı küçüktür ama ocağı hiç sönmez. Ne pişireceksin?")),
    S(_t("Beyin kahvaltısı çıkmadan ocağa yanaşma. Sonra istediğin kadar."), { saat: "sabah" }),
    S(_t("Akşam yemeği kalenin en uzun işidir. Bir tencere de senin için kaynatırım."), { saat: "aksam" }),
    S(_t("Beyin sofrasında neler konuşuldu, duydum. Mutfakta sır durmaz."), { sonra: "a_sofra" }),
  ],
  kemal: [
    S(_t("Örs soğumadan gel. Silahını bir daha döversem keskinleşir; emeği de parası da var.")),
    S(_t("Sabah örs soğuktur, ilk vuruş en zorudur. Ama getir, bakarım."), { saat: "sabah" }),
    S(_t("Akşam ocağı küllüyorum; yarın erken gel, işini o zaman yaparım. Ama acelen varsa söyle."), { saat: "aksam" }),
    S(_t("Lonca'nın iğneleri yüzünden kaç gün körük çekemedim. Sağ ol, demir yine benim."), { sonra: "t_demir" }),
    S(_t("Elinde ateş tutan biri örsün başında… Bir gün birlikte bir kılıç döveriz belki."), { sonra: "kivilcim" }),
  ],
  selim: [
    S(_t("Bak, seç, pazarlık et. Kervan kuracaksan yükünü burada hazırlarız.")),
    S(_t("Sabah fiyatı akşam fiyatı değildir. Erken gelen iyi mal alır."), { saat: "sabah" }),
    S(_t("Akşam tezgâhları topluyoruz. Son pazarlık, son indirim."), { saat: "aksam" }),
    S(_t("Sözümü tuttum, sen de tuttun. Bu çarşıda bu kadarı az bulunur."), { sonra: "k_selim" }),
  ],
};

