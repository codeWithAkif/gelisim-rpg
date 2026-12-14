// Rün düellosu dengesi: çizim kalitesine göre bir koşuda kaç gölge yenildiği (bot: tools/duello-bot.ts).
import { botKosu } from "./duello-bot";
  const a = process.argv; const arg = (n: string, v: number) => { const i = a.indexOf(n); return i > 0 ? Number(a[i + 1]) : v; };
  const N = arg("--kosu", 200);
  for (const q of a.includes("--q") ? [arg("--q", 0.8)] : [0.35, 0.55, 0.75, 0.95]) {
    const say = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) say[botKosu(i + 1, q)]++;
    console.log(`çizim ${q}: ` + say.map((n, i) => `${i} gölge %${Math.round(n / N * 100)}`).join(" · "));
  }

