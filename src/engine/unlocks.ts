// Sistemlerin kademeli açılışı ve tanıtımı: her sistem kendi hikâye anına kadar görünmez; açıldığı an deftere
// bir kez "Yeni sayfa" olarak işlenir (arayüzde storyTick, hikâye sahneleriyle aynı anda). Tek kaynak bu dosya:
// arayüz ve yer kartı bir sistemi göstermeden önce `acik(s, id)` sorar. Sistem silinmez, yalnız geç görünür. DOM yok.
import type { GameState } from "./state";
import { MARKETS } from "../content/world";
import { diyarOpen, venturesOpen } from "./estate";
import { financeOpen } from "./finance";
import { olcerOpen } from "./olcer";

export interface Unlock {
  id: string; title: string; text: string; when: (s: GameState) => boolean;
  /** Kademeli açılan sistem: açılana kadar arayüzde görünmez (eski kayıtlarda baştan açık sayılır). */
  kademe?: boolean;
}
const vardi = (m: string) => (s: GameState) => s.story.reached.includes(m);

export const UNLOCKS: Unlock[] = [
  { id: "pazar", title: "Pazar", when: s => !!MARKETS[s.location],
    text: "Burada alıp satabiliyorum. Çanta'daki Pazar sayfasında günün fiyatları yazıyor; aynı maldan çok satarsam fiyat düşüyor." },
  // Bölüm 1 boyunca birer birer: ilk dakikalarda yalnız hikâye, çalışma ve kavga.
  { id: "av", kademe: true, title: "Ava çıkmak", when: vardi("suru"),
    text: "Kurtlar yaylada ve koruda dolanıyor. İstediğim zaman ava çıkabilirim: biraz zaman ve enerji alır, deri ve savaşta el alışkanlığı verir. Harita'da yer kartında: Ava çık." },
  { id: "kesif", kademe: true, title: "Etrafa bakmak", when: vardi("iz"),
    text: "Zehra her otun adını biliyor. Gittiğim yerde etrafı ararsam ot, hayvan, eski eşya bulurum; bulduklarım Defter'deki Koleksiyon sayfasına yazılır. Yer kartında: Etrafı ara." },
  { id: "harabe", kademe: true, title: "Harabeler", when: vardi("t_firin"),
    text: "Koruda dal toplarken yıkık bir avcı kulübesi gördüm. Harabelerde sandıklar var, bekçiler de. Koru'nun kartında: Harabeyi ara." },
  { id: "istek", kademe: true, title: "Küçük istekler", when: vardi("t_degirmen"),
    text: "Köylüler artık benden küçük şeyler istiyor: bir tutam ot, bir parça peynir. Her sabah yenilenir; getirirsem bakır ve güven kazanırım. Defter'deki Görevler sayfasında." },
  { id: "elisi", kademe: true, title: "El işi", when: vardi("t_demir"),
    text: "Kemal'in tezgâhında elim işe alıştı. Malzemem varsa merhem, sargı, çanta yapabilirim. Çanta'daki El işi sayfasında." },
  { id: "nobet", kademe: true, title: "Gözetleme kulesi", when: vardi("t_barikat"),
    text: "Veli'nin kazıklarıyla yayladaki gözetleme kulesini tutabilirim. Kurtlar dalga dalga gelir; ne kadar dayanırsam o kadar kazanırım. Yayla'nın kartında: Nöbet tut." },
  { id: "okuma", kademe: true, title: "Taştaki işaretler", when: s => s.knownElements.length > 0,
    text: "Annemin harfleri yalnız defterde değil. Taşlara, ağaçlara rün işaretleri kazınmış; maddesini bildiğim işareti okuyabilirim. Yer kartında: İşareti oku." },
  { id: "evcil", title: "Yol arkadaşı", when: s => !!s.pet,
    text: "Artık yalnız değilim. Karnını doyurup ilgilendikçe bağımız büyüyor; bağ büyüdükçe yeni şeyler yapıyor. Defter'deki Evcil sayfasında yazıyor." },
  { id: "olcer", title: "Annemin işi", when: olcerOpen,
    text: "Isı yok olmaz, yer değiştirir. Annem bunu ölçerdi. Köy meydanındaki pınar donmuş; ısıyı ölçüp yerinden taşıyabilirim. Harita'da meydanın kartında yazıyor." },
  { id: "diyar", title: "Adım duyuldu", when: diyarOpen,
    text: "Köyde artık beni tanıyorlar. Bir ev kurabilir, yanımda gezecek bir adam tutabilirim. Diyar sayfası açıldı." },
  { id: "ortaklik", title: "Ortaklık", when: financeOpen,
    text: "Karaçam'da para da çalışıyor. Birine para koyup her gece payımı alabilirim; ama yol, kış ve haydut parayı da yiyebilir." },
  { id: "isletme", title: "İşletme ve görev panosu", when: s => venturesOpen(s) && diyarOpen(s),
    text: "Şehirde iş büyük. Bir işletme kurup adamlarımdan birine verebilir, tekrar eden işleri görev panosundan onlara bırakabilirim." },
];
const key = (id: string) => "acildi_" + id;
export const isUnlocked = (s: GameState, id: string) => s.story.flags[key(id)] !== undefined;
/** Sistem görünür mü: bir kez açıldıysa hep açık; açılmadıysa anı geldi mi. */
export function acik(s: GameState, id: string): boolean {
  if (isUnlocked(s, id)) return true;
  const u = UNLOCKS.find(x => x.id === id); return !u || u.when(s);
}
/** Bu sürümle gelen kademeli açılım: yeni oyun bayrağı. Bayrağı olmayan, açılışı geçmiş eski kayıtta her şey açık kalır. */
export const ACILIM_BAYRAK = "acilim_v1";
export function acilimGoc(s: GameState) {
  if (s.story.flags[ACILIM_BAYRAK] !== undefined) return;
  if (s.introDone) for (const u of UNLOCKS) if (u.kademe) s.story.flags[key(u.id)] ??= s.day;
  s.story.flags[ACILIM_BAYRAK] = s.day;
}

/** Yeni açılan sistemleri işaretler ve döner (her biri yalnız bir kez). */
export function newUnlocks(s: GameState): Unlock[] {
  const out: Unlock[] = [];
  for (const u of UNLOCKS) if (!isUnlocked(s, u.id) && u.when(s)) { s.story.flags[key(u.id)] = s.day; out.push(u); }
  return out;
}
