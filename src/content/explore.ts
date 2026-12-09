// Keşif içeriği: her yerde etrafı arayınca neler bulunabilir, defterin koleksiyon sayfaları
// ve köylülerin günlük küçük istekleri. (Config editöründe karşılığı yok.)
import { _t } from "../i18n";

export type CollKind = "bitki" | "hayvan" | "nesne";
export interface Collectible {
  id: string; name: string; kind: CollKind;
  item?: string;             // çantaya giren eşya (yoksa sadece deftere işlenir: görülen hayvan vb.)
  note: string;              // deftere düşülen not
  hint: string;              // bulunmadan önce görünen ipucu
}
export const COLLECTIBLES: Collectible[] = [
  { id: "kekik", name: _t("Kekik"), kind: "bitki", item: "kekik", note: _t("Taş aralarında, rüzgâr yiyen yerlerde. Kokusu elimde kaldı."), hint: _t("Yaylada, taşların arasında.") },
  { id: "isirgan", name: _t("Isırgan"), kind: "bitki", item: "isirgan", note: _t("Yaprağın altındaki tüyler yakıyor. Zehra merhem yapıyor."), hint: _t("Suyun yakınında, nemli toprakta.") },
  { id: "nane", name: _t("Yabani nane"), kind: "bitki", item: "nane", note: _t("Kare gövdeli. Dere kıyısının her yerinde."), hint: _t("Dere kıyısında.") },
  { id: "adacayi", name: _t("Adaçayı"), kind: "bitki", item: "adacayi", note: _t("Gümüş tüylü yapraklar. Kurutulunca daha güçlü kokar."), hint: _t("Zehra'nın evinin çevresinde.") },
  { id: "mantar", name: _t("Kanlıca"), kind: "bitki", item: "mantar", note: _t("Kesince turuncu süt verir; zehirlisi beyaz süt verir."), hint: _t("Korunun çam altlarında.") },
  { id: "yaban_mersini", name: _t("Yaban mersini"), kind: "bitki", item: "yaban_mersini", note: _t("Gölgede, alçak çalılarda. Parmaklarım mora boyandı."), hint: _t("Korunun gölgesinde.") },
  { id: "ceviz", name: _t("Ceviz"), kind: "bitki", item: "ceviz", note: _t("Yaşlı ceviz ağacının altında, yeşil kabukları çatlamış. Ellerim kahverengiye boyandı."), hint: _t("Korunun kenarında, yaşlı bir ağacın dibinde.") },
  { id: "kartal", name: _t("Kaya kartalı"), kind: "hayvan", item: "kartal_tuyu", note: _t("Yaylanın üstünde süzülürken bir tüyünü düşürdü."), hint: _t("Yüksek yerlerde, gökyüzüne bak.") },
  { id: "dag_kecisi", name: _t("Dağ keçisi"), kind: "hayvan", note: _t("Sarp kayada, düşecekmiş gibi duruyor ama düşmüyor."), hint: _t("Yaylanın sarp yüzünde.") },
  { id: "alabalik", name: _t("Alabalık"), kind: "hayvan", note: _t("Akıntıya karşı duruyor; gölgem düşünce kayboldu."), hint: _t("Soğuk ve hızlı suda.") },
  { id: "tilki", name: _t("Kızıl tilki"), kind: "hayvan", note: _t("Bir an baktı, sonra kuyruğunu sallayıp çalılara daldı."), hint: _t("Korunun kenarında, alacakaranlıkta.") },
  { id: "karaca", name: _t("Karaca"), kind: "hayvan", note: _t("Kulakları önce dikildi; ses etmeden uzaklaştı."), hint: _t("Sık ağaçlıkta, sessiz olursan.") },
  { id: "baykus", name: _t("Kukumav"), kind: "hayvan", note: _t("Gece, Zehra'nın çatısında. Gözleri iki fener."), hint: _t("Gece, ev çatılarında.") },
  { id: "leylek", name: _t("Leylek"), kind: "hayvan", note: _t("Çınarın tepesindeki yuvada, gagasını takırdatıyor."), hint: _t("Köyün en yüksek ağacında.") },
  { id: "kurt", name: _t("Kurt"), kind: "hayvan", note: _t("Sürüye dadanan. Zayıf noktalarını Gözlemler'de çizdim."), hint: _t("Yaylada, sürünün peşinde.") },
  { id: "eski_sikke", name: _t("Eski sikke"), kind: "nesne", item: "eski_sikke", note: _t("Çeşmenin dibinde parladı. Üstünde silik bir taç."), hint: _t("Meydanda, suyun dibinde.") },
];
export const COLL_KIND_NAMES: Record<CollKind, string> = { bitki: _t("Bitkiler"), hayvan: _t("Hayvanlar"), nesne: _t("Nesneler") };

/** Bir yerde aranınca bulunabilecekler. w: ağırlık; sense: kolaylaştıran özellik; night: sadece gece / sadece gündüz. */
export interface Find { id: string; w: number; sense: string; night?: boolean }
export const FINDS: Record<string, Find[]> = {
  yayla: [{ id: "kekik", w: 5, sense: "koku" }, { id: "kartal", w: 2, sense: "gorus", night: false }, { id: "dag_kecisi", w: 2, sense: "gorus", night: false }],
  zehra_evi: [{ id: "adacayi", w: 5, sense: "koku" }, { id: "baykus", w: 3, sense: "isitme", night: true }],
  koy_meydani: [{ id: "leylek", w: 3, sense: "gorus", night: false }, { id: "eski_sikke", w: 1, sense: "gorus" }],
  nuri_evi: [{ id: "nane", w: 2, sense: "koku" }],
  dere: [{ id: "isirgan", w: 4, sense: "koku" }, { id: "nane", w: 4, sense: "koku" }, { id: "alabalik", w: 2, sense: "gorus", night: false }],
  koru: [{ id: "mantar", w: 4, sense: "koku" }, { id: "yaban_mersini", w: 4, sense: "gorus" }, { id: "ceviz", w: 2, sense: "gorus", night: false }, { id: "tilki", w: 2, sense: "isitme" }, { id: "karaca", w: 1, sense: "isitme" }],
};
/** Bir yerde günde en çok kaç kez bir şey bulunur (bitkiler tükenir, hayvanlar kaçar). */
/** Kadim çağrıları öğreten eşyalar: yalnız bu yerlerde, vadiyi biraz tanıyınca, nadiren çıkar. */
export interface RelicFind { relic: string; places: string[]; minCollected: number; chance: number; night?: boolean; text: string }
export const RELIC_FINDS: RelicFind[] = [
  { relic: "ardic_koku", places: ["koru"], minCollected: 2, chance: 22, text: _t("Devrilmiş yaşlı bir ardıcın kökü avucuna dolandı; bırakmadı. Kökün üstünde annenin defterindeki işaret oyulmuş.") },
  { relic: "kara_tuy", places: ["yayla", "dere"], minCollected: 3, chance: 22, text: _t("Bir karga tepende üç kez döndü, önüne kapkara bir tüy bıraktı. Tüy rüzgârsız havada titriyor.") },
  { relic: "pasli_kabza", places: ["koy_meydani", "dere"], minCollected: 4, chance: 20, text: _t("Toprağın içinden paslı bir kılıç kabzası çıktı. Tutunca ayağının altındaki toprak titredi.") },
];
export const FINDS_PER_DAY = 3;
export const SEARCH_MINUTES = 20;

/** Köylülerin günlük küçük istekleri. Her gün kayda göre ikisi seçilir. */
export interface RequestDef { id: string; npc: string; want: Record<string, number>; money: number; rep: number; text: string; thanks: string; gift?: Record<string, number> }
export const REQUESTS: RequestDef[] = [
  { id: "z_isirgan", npc: "zehra", want: { isirgan: 3 }, money: 6, rep: 0.6, text: _t("Merhem bitti. Dereden üç ısırgan getirir misin?"), thanks: _t("Elin yanmadı mı? İyi, demek doğru tuttun.") },
  { id: "z_adacayi", npc: "zehra", want: { adacayi: 2 }, money: 2, rep: 0.5, gift: { bal: 1 }, text: _t("Bahçenin dışındaki yabani adaçayından iki dal lazım."), thanks: _t("Kokusu tam yerinde.") },
  { id: "h_kekik", npc: "hasan", want: { kekik: 2 }, money: 2, rep: 0.5, gift: { peynir: 1 }, text: _t("Kuzuların karnı şişti. İki tutam kekik bulsan…"), thanks: _t("Al şu peyniri, taze.") },
  { id: "n_tuy", npc: "nuri", want: { kartal_tuyu: 1 }, money: 6, rep: 0.6, text: _t("İnce fırça için bir kartal tüyü arıyorum."), thanks: _t("Bununla senin portreni de yaparım bir gün.") },
  { id: "n_mersin", npc: "nuri", want: { yaban_mersini: 4 }, money: 4, rep: 0.4, text: _t("Mor boya bitti. Dört avuç yaban mersini getirir misin?"), thanks: _t("Bu mor başka hiçbir yerde yok.") },
  { id: "k_deri", npc: "kemal", want: { deri: 1 }, money: 5, rep: 0.5, text: _t("Körüğün derisi yırtıldı. Bir parça tabaklanmış deri bul."), thanks: _t("Ocak yine nefes alıyor.") },
  { id: "k_mantar", npc: "kemal", want: { mantar: 3 }, money: 4, rep: 0.4, text: _t("Akşama kanlıca kızartacağım. Üç tane bulursan payın da var."), thanks: _t("Turuncu süt verenlerden, aferin.") },
  { id: "a_sikke", npc: "ayse", want: { eski_sikke: 1 }, money: 10, rep: 1, text: _t("Çeşmenin dibinde eski para görenler olmuş. Bulursan bana getir."), thanks: _t("Ardıç sikkesi bu. Kimseye söyleme.") },
  { id: "a_nane", npc: "ayse", want: { nane: 3 }, money: 2, rep: 0.4, gift: { yogurt: 1 }, text: _t("Ayran için üç demet nane lazım."), thanks: _t("Sağ ol evladım.") },
];
export const REQUESTS_PER_DAY = 2;
