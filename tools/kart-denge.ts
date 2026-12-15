// Kart düellosu dengesi: farklı ilerlemedeki oyuncu desteleri her rakibe karşı (yapay zekâ ikisini de oynar).
// npx vite-node tools/kart-denge.ts
import { config as cfg } from "../src/engine/config";
import { newGame, type GameState } from "../src/engine/state";
import { macBaslat, yzTur, type KartDef, type Guc } from "../src/engine/kart";
import { oyuncuDestesi, oyuncuGucu, RAKIPLER } from "../src/engine/kart-deste";
import { est } from "../src/engine/estate";

export function oyna(deste: KartDef[], r: typeof RAKIPLER[number], seed: number, guc?: Guc) {
  const m = macBaslat({ ad: "oyuncu", deste, guc }, { ad: r.ad, can: r.can, deste: r.deste() }, seed);
  for (let i = 0; i < 80 && m.kazanan === undefined; i++) yzTur(m);
  return { kazandi: m.kazanan === 0, tur: m.tur };
}
/** Örnek kayıtlar: yeni, orta (köpek, iki adam, ateş topu), ileri (çok büyü, yüksek ustalık). */
export function ornekler(): [string, GameState][] {
  const yeni = newGame(cfg, 7);
  const orta = newGame(cfg, 7);
  orta.pet = { id: "kopek", name: "Karabaş", bond: 40 }; orta.knownElements.push("el_ates");
  orta.attrs.ates.level = 25; orta.attrs.kilic.level = 25; orta.equipped.weapon = "odun_baltasi";
  est(orta).heroes!.push({ id: "bora", lv: 2, xp: 0, loyalty: 50, hp: 10, status: "evde" }, { id: "kirpi", lv: 1, xp: 0, loyalty: 50, hp: 10, status: "evde" });
  orta.inventory.sargi_bezi = 2;
  const ileri = structuredClone(orta);
  ileri.knownElements.push("el_su", "el_toprak", "el_hava", "el_simsek", "el_ayaz");
  for (const a of ["ates", "su_buyu", "toprak_buyu", "hava_buyu", "simsek_buyu", "ayaz_buyu", "kilic", "okculuk"]) ileri.attrs[a].level = 60;
  ileri.equipped.weapon = "bekcibasi_kilici"; ileri.equipped.bow = "av_yayi"; ileri.inventory.ok = 10; ileri.pet!.bond = 90;
  est(ileri).heroes!.push({ id: "ozan", lv: 3, xp: 0, loyalty: 50, hp: 10, status: "evde" }, { id: "selvi", lv: 3, xp: 0, loyalty: 50, hp: 10, status: "evde" });
  ileri.homePets = [{ id: "sahin", name: "Ayaz", bond: 70 }];
  return [["yeni", yeni], ["orta", orta], ["ileri", ileri]];
}
{
  const N = 200;
  for (const [ad, s] of ornekler()) {
    const d = oyuncuDestesi(cfg, s); const g = oyuncuGucu(cfg, s);
    console.log(`\n${ad} (güç ${g.tur} ${g.n}): ${d.map(k => `${k.ad}(${k.agirlik}:${k.tip === "dost" ? k.atk + "/" + k.can : k.tip === "silah" ? k.atk + "x" + k.dur : (k.etki ?? "") + (k.deger ?? "")})`).join(", ")}`);
    for (const r of RAKIPLER) { let w = 0, t = 0; for (let i = 0; i < N; i++) { const x = oyna(d, r, 1000 + i, g); if (x.kazandi) w++; t += x.tur; } console.log(`  ${r.id.padEnd(8)} %${Math.round(w / N * 100)}  ort. tur ${(t / N / 2).toFixed(1)}`); }
  }
}
