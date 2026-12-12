// Ahitler: kadim büyülerin kökü (docs/ahitler.md). Her kadim eşya, ilk Ölçer Temür'ün bir ahdinin nişanıdır.
// Üç adım: eşyayı bulmak (bir görev), büyüyü bir süre kullanmak (kullanım eşiği hikâyenin kapısını açar),
// hikâyeyi öğrenmek (son görev bitince ahit tamamlanır, büyü bir kez güçlenir ve görünüşü değişir).
// Kara tüy ve ardıç kökü başka yoldan gelir: rastlantı (engine/rastlanti.ts), takip, bilmece, son savaşta kadim yardım
// (engine/kadim-yardim.ts); eşya en sonda, ahit tamamlanırken verilir.
// Kural tek yerde: dört savaş sahnesi gücü buyugelisim.ts buyuGuc üzerinden, görünüşü ui/spell-paint.ts üzerinden okur.
import type { GameState } from "./state";
import { AHITLER, type Ahit } from "../content/ahitler";

/** Hikâyenin kapısı: büyü bu kadar kullanım puanına ulaşınca eşya "çağırır" (temiz çizim çift sayar). */
export const AHIT_ESIK = 8;
/** Ahdi tamamlanan büyünün güç çarpanı. */
export const AHIT_GUC = 1.25;

const bitti = (s: GameState, q: string) => (s.quests[q]?.count ?? 0) > 0 || s.quests[q]?.status === "bitti";
export const ahit = (id: string) => AHITLER.find(a => a.id === id);
export const ahitOfSpell = (spellId: string): Ahit | undefined => AHITLER.find(a => a.buyu === spellId);
export const ahitBulundu = (s: GameState, a: Ahit) => (s.relics ?? []).includes(a.nisan);
/** Kullanım eşiği aşıldı: eşya çağırıyor (hikâyenin ilk adımı açılır). */
export const ahitCagri = (s: GameState, a: Ahit) => ahitBulundu(s, a) && (s.buyuPuan?.[a.buyu] ?? 0) >= AHIT_ESIK;
export const ahitTamam = (s: GameState, a: Ahit) => bitti(s, a.son);
/** Büyünün ahit çarpanı: ahdi tamamlanmışsa AHIT_GUC, değilse 1. */
export function ahitGuc(s: GameState, spellId: string): number {
  const a = ahitOfSpell(spellId); return a && ahitTamam(s, a) ? AHIT_GUC : 1;
}
/** Tamamlanan ahitlerin büyü türleri (görünüş değişimi için): kılıç selam durur, karga omza konar, sarmaşık avuç gibi kapanır. */
export function tamamTurler(s: GameState): string[] {
  return AHITLER.filter(a => a.tur && ahitTamam(s, a)).map(a => a.tur!);
}
/** Defterin Ahitler sayfası: bulunan ve tamamlanan sayısı. */
export function ahitSayac(s: GameState): { bulunan: number; tamam: number; toplam: number } {
  const say = AHITLER.filter(a => !a.bosSayfa && !a.kendi);
  return { bulunan: say.filter(a => ahitBulundu(s, a)).length, tamam: say.filter(a => ahitTamam(s, a)).length, toplam: say.length };
}
