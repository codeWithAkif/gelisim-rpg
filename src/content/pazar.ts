// Pazar tezgâhları: pazarın sattığı mallar türüne göre tezgâhlara dağılır; oyuncu çarşıda tezgâhtan tezgâha gezer (ui/pazar-view.ts).
// Hangi pazar ne satar `MARKETS` (content/world.ts) içinde; burada yalnız hangi malın hangi tezgâhta durduğu ve tezgâhın görünüşü var.
import { _t } from "../i18n";

export interface Tezgah {
  id: string; ad: string; satici: string;
  /** Satıcının seslenişi (tezgâh açılınca). */
  ses: string;
  /** Tente çizgileri: iki renk. */
  renk: [string, string];
  mallar: string[];
}
export const TEZGAHLAR: Tezgah[] = [
  { id: "firin", ad: _t("Fırın"), satici: _t("Fırıncı"), ses: _t("Taze ekmek, sıcak bazlama! Daha dumanı üstünde."), renk: ["#C98B3E", "#EAD9B4"], mallar: ["ekmek", "peksimet", "y_bazlama", "y_mercimek", "y_helva"] },
  { id: "sut", ad: _t("Sütçü"), satici: _t("Sütçü"), ses: _t("Sabah sağıldı, akşam peynir oldu. Bal da var, pekmez de."), renk: ["#7C9DB8", "#F1EBDD"], mallar: ["sut", "yogurt", "peynir", "yumurta", "tereyag", "bal", "pekmez"] },
  { id: "erzak", ad: _t("Bakkal"), satici: _t("Bakkal"), ses: _t("Unun, bulgurun, nohudun... Kışa erzak burada."), renk: ["#7E8A4A", "#EDE3C6"], mallar: ["un", "bugday", "bulgur", "mercimek", "nohut", "pirinc", "salca", "tarhana", "sogan", "ceviz", "leblebi"] },
  { id: "kasap", ad: _t("Kasap"), satici: _t("Kasap"), ses: _t("Bugün kesildi. Pastırması da bizden."), renk: ["#9E3423", "#F0E2CF"], mallar: ["et", "kuzu", "pastirma", "balik"] },
  { id: "aktar", ad: _t("Aktar"), satici: _t("Aktar"), ses: _t("Yarana merhem, sargına bez. Şifası bizden, sağlığı Allah'tan."), renk: ["#4F6A34", "#E8E0C4"], mallar: ["sargi_bezi", "yara_merhemi"] },
  { id: "bakirci", ad: _t("Bakırcı"), satici: _t("Bakırcı"), ses: _t("Kalaylı kazan, ağır sac! Ateşsiz ocak olmaz, çakmak da al."), renk: ["#B8703A", "#F2E4CC"], mallar: ["kazan", "sac", "tava", "cakmak"] },
  { id: "sarac", ad: _t("Saraç ve terzi"), satici: _t("Saraç"), ses: _t("Deri, ip, çadır. Kışa yün börk, ayaza kürk."), renk: ["#6B4E33", "#E9DCC2"], mallar: ["deri", "ip", "cadir", "yun_bork", "yun_salvar", "deri_baslik", "deri_eldiven", "deri_tozluk", "deri_zirh", "kurk_kalpak", "kar_cizmesi"] },
  { id: "silah", ad: _t("Silahçı"), satici: _t("Silahçı"), ses: _t("Okun ucu sivri, yayın kirişi gergin. Kurt da korkar, haydut da."), renk: ["#4A4A52", "#E6DFD0"], mallar: ["ok", "av_yayi", "agac_kalkan", "hancer", "mizrak", "odun_baltasi"] },
  { id: "demir", ad: _t("Demirci"), satici: _t("Demirci"), ses: _t("Demir döver, miğfer çekeriz. Parça da satarız, işine yarar."), renk: ["#3E4A57", "#DCD6CA"], mallar: ["demir_migfer", "demir_eldiven", "demir_parca"] },
  { id: "kuyumcu", ad: _t("Kuyumcu"), satici: _t("Kuyumcu"), ses: _t("Nazara boncuk, gönüle yüzük. Bak, dokun, beğen."), renk: ["#8A5A9C", "#F1E7D6"], mallar: ["nazar_boncugu", "bakir_yuzuk", "kemik_kolye", "gumus_kupe"] },
  { id: "oduncu", ad: _t("Oduncu"), satici: _t("Oduncu"), ses: _t("Kuru odun, düz kütük. Kazığa da olur, ocağa da."), renk: ["#7A5A3A", "#E5D6B8"], mallar: ["odun"] },
];
/** Hiçbir tezgâha yazılmamış mal (yeni eklenmiş) seyyar satıcıda durur. */
export const SEYYAR: Tezgah = { id: "seyyar", ad: _t("Seyyar satıcı"), satici: _t("Seyyar"), ses: _t("Ne ararsan bende, bakmak bedava."), renk: ["#8B8270", "#EAE0C8"], mallar: [] };
/** Satış tezgâhı: oyuncunun çantasındakini alan tüccar. */
export const TUCCAR = { id: "sat", ad: _t("Tüccar"), satici: _t("Tüccar"), ses: _t("Getirdiğine bakarım. Fiyat her gün başka; aynı maldan çok getirirsen düşer."), renk: ["#2E4C7A", "#E3DCCB"] as [string, string] };
