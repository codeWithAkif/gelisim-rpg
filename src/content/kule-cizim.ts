// Nöbet kulesi resimlerinin oturuşu: resmin hangi satırı yere değer (taban), kahraman hangi satırda durur (ust).
// Oran, resmin yüksekliğine göre (0 üst, 1 alt). Kule motorda bir yer noktasıdır (TOWER); resim tabanından o noktaya oturur,
// böylece kurtların dayandığı yer resimde kulenin dibi olur. Yeni kule resmi gelince buraya eklenir.
export interface KuleOturus { taban: number; ust: number }
export const KULE_OTURUS: Record<string, KuleOturus> = {
  yayla: { taban: 0.78, ust: 0.24 },
  karacam_han: { taban: 0.88, ust: 0.2 },
  ayaz_mutfak: { taban: 0.85, ust: 0.22 },
  ardic_kul: { taban: 0.85, ust: 0.32 },
};
export const KULE_VARSAYILAN: KuleOturus = { taban: 0.82, ust: 0.25 };
/** Kahramanın elinin, ayağına göre yüksekliği (oyun birimi): ok ve büyü buradan çıkar görünür. */
export const EL_YUKSEK = 8;
