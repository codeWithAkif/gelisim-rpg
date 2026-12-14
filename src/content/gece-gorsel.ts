// Sonsuz gece görselleri: kâğıt kesik diorama. Dosya adı `gece_<kimlik>.webp`; gelmeyen görselde sahne eski kod çizimine döner.
// İstemler docs/gorsel-istekleri-gece.md, bölme tools/gorsel-bol.py (grup 7–11). Ölçü dünya biriminde (kahraman ≈ 14 boy).
export interface GeceGorsel { id: string; boy?: number; en?: number }
export const GECE_GORSEL: Record<string, GeceGorsel> = {
  // grup 7: çevre
  cam: { id: "cam", boy: 21 }, cali: { id: "cali", boy: 8 }, kaya: { id: "kaya", boy: 6.5 }, golet: { id: "golet", en: 16 },
  // grup 8: yerler
  kule: { id: "kule", boy: 26 }, run: { id: "run", boy: 12 }, kervan: { id: "kervan", en: 17 }, ocak: { id: "ocak", en: 9 },
  // grup 9: yolcular (kurtarılınca okçu kulesine girerler)
  yolcu_1: { id: "yolcu_1", boy: 14 }, yolcu_2: { id: "yolcu_2", boy: 14 }, yolcu_3: { id: "yolcu_3", boy: 13.5 }, yolcu_4: { id: "yolcu_4", boy: 14 },
  // grup 10: yerdeki lekeler (üstten bakış) ve yanık toprak
  leke_cimen: { id: "leke_cimen", en: 22 }, leke_toprak: { id: "leke_toprak", en: 20 }, leke_yaprak: { id: "leke_yaprak", en: 18 }, yanik: { id: "yanik", en: 20 },
  // grup 11: yoldaki malzeme (gelene dek kod çizimi: gece-view arabaCiz, istif odun, kazık, fıçı)
  araba: { id: "araba", en: 18 }, odun: { id: "odun", en: 8 }, kazik_demet: { id: "kazik_demet", en: 8 }, fici: { id: "fici", boy: 5 },
  // grup 13 (11'in karışık gelişinden): ikinci araba ve odun, yıkık evin köşesindeki sandık yığını, kare taş kule
  // grup 12: yapılar (gece-yer.ts KALIP: duvar engeli resmin tabanına oturur; ölçü kalıbın s'sinden gelir) ve yol taşı
  harabe: { id: "harabe", en: 27 }, baraka: { id: "baraka", en: 17.5 }, agil: { id: "agil", en: 34 }, yol_tasi: { id: "yol_tasi", boy: 5 },
  araba_2: { id: "araba_2", en: 18 }, odun_2: { id: "odun_2", en: 8 }, sandik: { id: "sandik", en: 9 }, kule_kare: { id: "kule_kare", boy: 26 },
};
