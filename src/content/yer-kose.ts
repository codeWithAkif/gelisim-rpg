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
/** Köşenin sahibi konuşurken ilk söylediği. Kişiye özel söz yoksa köşenin genel sözü. */
export const KISI_SOZ: Record<string, string> = {
  ayse: _t("Hoş geldin. Kalacak yer arıyorsan köy odası açık. Buraya yerleşmek istersen ev işini de konuşuruz."),
  yaren: _t("Hanın kapısı açık, yolcu. Yatak da var, sıcak çorba da. Uzun kalacaksan söyle."),
  gulbahar: _t("Ardıçtepe'ye hoş geldin. Burada herkes birbirini tanır; sen de tanınırsın."),
  fadime: _t("Fırın sıcak! Malzemeni getirdiysen pişir. Akşam sofra kuruyorum, istersen sen de otur."),
  gulizar: _t("Kalenin mutfağı küçüktür ama ocağı hiç sönmez. Ne pişireceksin?"),
  kemal: _t("Örs soğumadan gel. Silahını bir daha döversem keskinleşir; emeği de parası da var."),
  selim: _t("Bak, seç, pazarlık et. Kervan kuracaksan yükünü burada hazırlarız."),
};
