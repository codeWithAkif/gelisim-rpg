# Sonsuz gece (yan oyun, prototip)

Ana menüde **Sonsuz gece** düğmesi (kayıt varsa). Ara ara açılıp 5–10 dakika oynanan hayatta kalma koşusu.

- **Motor:** `src/engine/gece.ts`, barikat motorunun (`engine/siege.ts`) üstünde. Kural tek yerde kalır: büyü, ok, kazık, köpek barikattaki gibi işler.
- **Kayıt:** koşu kaydın `structuredClone` kopyasıyla oynanır; ana kayda yalnız `s.gece = { enIyi, enDalga, kosu }` yazılır.
- **Dalgalar:** `geceDalga(n)`: 3 + 1.3n düşman; kurt → haydut (2) → baltacı (4) → kar kurdu (6) → avcı (9); her 5. dalgada önder (muhafız, 10'dan sonra Akyele). Can çarpanı dalga başına +%7 (`GECE_GUC`). Sıradaki dalga hep hazır durur ki motor "kazandın" demesin.
- **Güçlenmeler:** dalga bitince uygun olanlardan üçü sunulur (`geceSecenekCek`), biri seçilir (`geceSec`). Kılıç, can, şifa, mana, mana akışı (`sg.manaHiz`), çabuk el (`sg.cdHiz`), rün ustalığı, ok, kazık, çivi, refleks, köpek.
- **Büyü:** hep rün çizerek (çizerken zaman durur). Hiç element bilmeyen ateşi bilir; her ustalıkta en kolay büyü atılabilir olur.
- **Puan:** dalga × 100 + av × 10.
- **Ekran:** `ui/gece-view.ts` (giriş, sonuç), `ui/siege-view.ts` `openGeceArena` (gece kipi: güçlenme kartları, Bırak, karanlık kenar). Deneme kancası `window.__gece`.
- **Sonra:** kadim yardımcılar, başka haritalar, günlük tohum.
