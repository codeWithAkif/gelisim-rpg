// Giyim ve silah kuşamı: hangi eşya nereye takılır, ne kadar korur, neyi güçlendirir.
// Baş, üst, alt, eller, iki takı; sağ el, sol el (ikinci silah ya da kalkan), iki elli silahlar;
// yay ayrı taşınır (normal silahla birlikte).
import { _t } from "../i18n";
import { GAME_ITEMS, CRAFTS, MARKETS, type GameItem, type Craft } from "./world";

export type WearPart = "bas" | "govde" | "alt" | "el" | "taki";
export interface GearMeta {
  part?: WearPart;            // giyilen yer
  hands?: 1 | 2;              // silah: tek elli / iki elli
  shield?: boolean;           // sol elde kalkan
  bow?: boolean;              // yay yuvasına takılır
  armor?: number; dodge?: number;                 // koruma, kaçınma (kalkan, hafif giysi)
  bonus?: Record<string, number>;                 // takılar ve bazı giysiler: özelliğe düz ek
}

/** Var olan eşyaların kuşam bilgisi. */
export const GEAR: Record<string, GearMeta> = {
  degnek: { hands: 2 },
  el_yapimi_bicak: { hands: 1 },
  dede_kilici: { hands: 1 },
  av_yayi: { bow: true },
  temiz_giysi: { part: "govde" },
  deri_zirh: { part: "govde" },
  zincir_zirh: { part: "govde", dodge: -4 },
  kurt_postu: { part: "govde", bonus: { irade: 1 } },
};

/** Yeni giyim, silah ve takılar. */
const NEW_ITEMS: GameItem[] = [
  // baş
  { id: "yun_bork", name: _t("Yün börk"), slot: "Zırh", armor: 1, price: 4, desc: _t("Kulakları örten kalın yün başlık. Ayazda iş görür.") },
  { id: "deri_baslik", name: _t("Deri başlık"), slot: "Zırh", armor: 2, price: 9, desc: _t("Sertleştirilmiş deri; kafaya inen sopayı yumuşatır.") },
  { id: "demir_migfer", name: _t("Demir miğfer"), slot: "Zırh", armor: 4, price: 30, desc: _t("Ağır ve sağlam. Görüşü biraz daraltır.") },
  // alt
  { id: "yun_salvar", name: _t("Yün şalvar"), slot: "Zırh", armor: 1, price: 5, desc: _t("Bol, sıcak, dizde dikişli.") },
  { id: "deri_tozluk", name: _t("Deri tozluk"), slot: "Zırh", armor: 2, price: 12, desc: _t("Baldırı dişten ve dikenden korur.") },
  // eller
  { id: "deri_eldiven", name: _t("Deri eldiven"), slot: "Zırh", armor: 1, price: 6, desc: _t("Isırgan da toplanır, kılıç da tutulur.") },
  { id: "demir_eldiven", name: _t("Demir zırhlı eldiven"), slot: "Zırh", armor: 2, price: 22, desc: _t("Parmak boğumlarında demir pullar.") },
  // takılar
  { id: "kemik_kolye", name: _t("Kurt dişi kolye"), slot: "Takı", price: 8, desc: _t("İpe dizilmiş kurt dişleri. Takanı sert gösterir; içini de sertleştirir.") },
  { id: "bakir_yuzuk", name: _t("Bakır yüzük"), slot: "Takı", price: 10, desc: _t("Ardıç işi, iç yüzünde bir dua yazılı. Dikkati toplar.") },
  { id: "nazar_boncugu", name: _t("Nazar boncuğu"), slot: "Takı", price: 3, desc: _t("Mavi cam göz. İnanırsan korkuyu azaltır.") },
  { id: "gumus_kupe", name: _t("Gümüş küpe"), slot: "Takı", price: 18, desc: _t("İnce işçilik. Kulağın her sesi daha iyi seçiyor sanki.") },
  // silahlar
  { id: "hancer", name: _t("Hançer"), slot: "Silah", damage: 5, critBonus: 6, price: 10, desc: _t("Kısa, sivri. Sol elde ikinci silah olarak iyi gider.") },
  { id: "odun_baltasi", name: _t("Odun baltası"), slot: "Silah", damage: 9, price: 14, desc: _t("İki elle savrulur. Yavaş ama ağır.") },
  { id: "mizrak", name: _t("Av mızrağı"), slot: "Silah", damage: 8, critBonus: 4, price: 16, desc: _t("İki elle tutulur; uzun sapı kurdu uzakta tutar.") },
  { id: "agac_kalkan", name: _t("Ağaç kalkan"), slot: "Silah", price: 8, desc: _t("Deri kaplı yuvarlak kalkan. Sol ele takılır.") },
  // eşsizler: harabelerin 5. derinlik seviyesinde mühürlü sandıktan çıkar (engine/scavenge.ts SITE_REWARDS); satılmaz
  { id: "cobanin_cizmesi", name: _t("Çobanın çizmesi"), slot: "Zırh", armor: 2, price: 60, desc: _t("Çamurda yürümek için yağlanmış eski çizme. Harabede çamur seni yavaşlatmaz.") },
  { id: "bekcibasi_kilici", name: _t("Bekçibaşının kılıcı"), slot: "Silah", damage: 11, critBonus: 4, price: 90, desc: _t("Hep nemli, hiç kurumayan bir kılıç. Harabede vurduğun düşman ıslanır; ıslağa şimşek ve buz daha çok işler.") },
  { id: "komurlesmis_yay", name: _t("Kömürleşmiş yay"), slot: "Silah", damage: 7, price: 90, desc: _t("Köşkün yangınından sağ kalmış. Harabede attığın ok ikinci bir düşmana sekip vurur.") },
  { id: "sarnic_feneri", name: _t("Sarnıç feneri"), slot: "Takı", price: 70, desc: _t("Kısık, hiç sönmeyen bir ışık. Harabede karanlık seni bunaltmaz, bekçiler yakından uyanır.") },
  // Ayazkale kapı önü tezgâhı (Bölüm 3): soğuğa göre kuşam; Karaçam derisinden iyi, Ardıç demirinden hafif
  { id: "kurk_kalpak", name: _t("Kürk kalpak"), slot: "Zırh", armor: 3, price: 34, desc: _t("Kar kurdu kürkünden, kulaklı. Ayazkale nöbetçileri bunu çıkarmaz.") },
  { id: "kar_cizmesi", name: _t("Kar çizmesi"), slot: "Zırh", armor: 3, price: 42, desc: _t("Keçe astarlı, kaymaz tabanlı. Karda ayağın üşümez, adımın şaşmaz.") },
  { id: "kul_maskesi", name: _t("Kül maskesi"), slot: "Zırh", armor: 2, price: 80, desc: _t("Kül Ana'nın torunlarının duman için taktığı bez maske. Harabede duman aramanı yavaşlatmaz.") },
];
for (const it of NEW_ITEMS) GAME_ITEMS[it.id] = it;
Object.assign(GEAR, {
  yun_bork: { part: "bas", bonus: { stres: 0.5 } }, deri_baslik: { part: "bas" }, demir_migfer: { part: "bas", bonus: { gorus: -2 } },
  yun_salvar: { part: "alt" }, deri_tozluk: { part: "alt" },
  deri_eldiven: { part: "el", bonus: { kavrama: 1 } }, demir_eldiven: { part: "el", bonus: { kavrama: 1 }, dodge: -2 },
  kemik_kolye: { part: "taki", bonus: { irade: 2, stres: 1 } }, bakir_yuzuk: { part: "taki", bonus: { odak: 2 } },
  nazar_boncugu: { part: "taki", bonus: { stres: 1.5 } }, gumus_kupe: { part: "taki", bonus: { isitme: 2, gorus: 1 } },
  hancer: { hands: 1 }, odun_baltasi: { hands: 2 }, mizrak: { hands: 2 },
  agac_kalkan: { shield: true, armor: 2, dodge: 4 },
  cobanin_cizmesi: { part: "alt", dodge: 3, bonus: { refleks: 1 } }, bekcibasi_kilici: { hands: 1 }, komurlesmis_yay: { bow: true },
  sarnic_feneri: { part: "taki", bonus: { gorus: 2, cevresel: 1 } }, kul_maskesi: { part: "bas", bonus: { irade: 1, stres: 1 } },
  kurk_kalpak: { part: "bas", bonus: { stres: 1 } }, kar_cizmesi: { part: "alt", dodge: 1, bonus: { refleks: 0.5 } },
} satisfies Record<string, GearMeta>);

/** Elle yapılanlar ve nerede satıldıkları content/world.ts içinde (CRAFTS, MARKETS). */
export const GEAR_CRAFTS: Craft[] = [
  { id: "baslik_dik", product: "deri_baslik", needs: { deri: 1, ip: 1 }, skill: { el_becerisi: 11 }, minutes: 40, gains: { el_becerisi: 0.5 } },
  { id: "eldiven_dik", product: "deri_eldiven", needs: { deri: 1, ip: 1 }, skill: { el_becerisi: 10 }, minutes: 40, gains: { el_becerisi: 0.5, kavrama: 0.1 } },
  { id: "tozluk_dik", product: "deri_tozluk", needs: { deri: 2, ip: 1 }, skill: { el_becerisi: 12 }, minutes: 60, gains: { el_becerisi: 0.7 } },
];
CRAFTS.push(...GEAR_CRAFTS);
// pazarlar: köyde yün ve ağaç, çarşıda deri ve demir
MARKETS.koy_meydani.items.push("yun_bork", "yun_salvar", "nazar_boncugu", "agac_kalkan", "odun_baltasi");
MARKETS.karacam.items.push("deri_baslik", "deri_eldiven", "deri_tozluk", "hancer", "mizrak", "bakir_yuzuk", "kemik_kolye");
MARKETS.ardic_kul.items.push("demir_migfer", "demir_eldiven", "gumus_kupe");
// Ayazkale: kalenin kapısında küçük bir tezgâh; yol azığı ve soğuğa göre kuşam (Bölüm 3'te para harcanacak yer)
MARKETS.ayazkale = { name: _t("Kapı önü tezgâhı"), items: ["ekmek", "sargi_bezi", "yara_merhemi", "ok", "kurk_kalpak", "kar_cizmesi"] };
