// Dünyayı okuma: yerlerde taşa, ağaca, duvara kazınmış rün işaretleri. Kaynağı okuyabilmek için işaretteki maddeleri bilmek gerekir.
// Okuyunca kısa bir not düşer ve bir büyünün dizisini gösterir (dizi ipucudur; büyüyü yine Deney'de açarsın ama kavrayış bedeli üçte bire iner).
export interface Isaret { id: string; yer: string; ad: string; els: string[]; bicim: string; metin: string; sahne?: string }
export const ISARETLER: Isaret[] = [
  { id: "is_yayla", yer: "yayla", ad: "Çoban taşı", sahne: "isaret_is_yayla", els: ["el_ates"], bicim: "top", metin: "Taşın yüzünde yanık bir iz var. Eski çobanlar kurdu böyle korkutmuş." },
  { id: "is_meydan", yer: "koy_meydani", ad: "Çeşme kitabesi", els: ["el_su"], bicim: "akinti", metin: "Çeşmenin kemerinde dalga gibi bir işaret kazılı. Su hiç kesilmemiş." },
  { id: "is_dere", yer: "dere", ad: "Dere kenarı taşı", els: ["el_su", "el_ayaz"], bicim: "duvar", metin: "Taşın altında soğuk bir nem var. Kışın dere burada donarmış." },
  { id: "is_koru", yer: "koru", ad: "Meşenin kabuğu", els: ["el_toprak"], bicim: "firlat", metin: "Kabuğa taşlar yağıyormuş gibi bir işaret oyulmuş. Koru bu yüzden kayalıktır." },
  { id: "is_demirhane", yer: "demirhane", ad: "Ocak taşı", els: ["el_ates", "el_toprak"], bicim: "firlat", metin: "Ocağın arkasındaki taş kararmış. Kemal'in dedesi buraya bir şey yazmış." },
];
export const isaret = (id: string) => ISARETLER.find(i => i.id === id);
