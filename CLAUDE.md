# Gezgin Defteri — çalışma notları

- Dil: oyun metinleri ve kod yorumları Türkçe.
- `src/engine/` saf TypeScript kalmalı (DOM yok); her mekanik için `tests/` altına test ekle.
- Oyun verisinin kaynağı config editörü; `src/config/oyun-config.json` dosyasını elle düzenleme, `tools/editor-to-config.mjs` ile üret.
- Editörde karşılığı olmayan içerik `src/content/world.ts` içinde.
- **Dil (i18n):** oyuncuya görünen her metin `_t` ile yazılır: `_t("Tamam")`, `_t\`${ad} geldi.\``. Kaynak dil Türkçe, anahtar metnin kendisi; çeviriler `src/i18n/en.json` (`{0}` yerleri aynen kalır). Kimlik, sınıf adı, karşılaştırılan dizgi sarılmaz; mantık asla görünen metne bakmaz (kimliğe bakar). `node tools/ceviri.mjs --denetle` sarılmamış metni bulur (testte koşar), `--eksik en` çevrilmemişleri listeler. Dil açılışta bir kez okunur; değişince sayfa yeniden yüklenir. Terimler `docs/sozluk-en.md`; yeni metin eklerken İngilizcesini de yaz (`tests/i18n.test.ts` eksik çeviriyi düşürür). `DIL=xx` sahte dili her metni değiştirir: `DIL=xx npx vite-node tools/ekonomi.ts` çıktısındaki sayılar Türkçeyle aynı olmalı.
- Denge değişince `npm test` içindeki `tests/balance.test.ts` aralıklarını kontrol et.
- Görsel yön: kâğıt/mürekkep defter. Renkler `src/ui/style.css` başındaki değişkenlerde; yeni görsel öğeler `src/ui/sketch.ts` içindeki titrek çizgi yardımcılarıyla çizilir.
- Hedef: dikey ekran telefon, tamamen offline (dış ağ isteği yok, fontlar `@fontsource` ile paketli).
- Tutarlılık: bir büyü ya da mekanik birden çok savaş sahnesinde (altıgen savaş, barikat, nöbet, harabe) aynı kuralla çalışır ve aynı görünür. Kural tek yerde durur (`engine/spellfx.ts`, `engine/siege.ts` `spellAim`, `ui/fire-fx.ts`); yeni bir şey eklerken dört sahneyi de tara. Ayrıntı: `docs/modlar.md` "Tutarlılık".

## Araçlar ve bilinen tuzaklar
- **Yayın:** `tools/yayinla.sh "başlık"` test, commit, PR, birleştirme ve yayın sonucunu tek komutla yapar ve "Sürüm 0.1.N" yazar. Testler için `tools/ozet.sh` (tek satır özet). Sürüm = `0.1.<yayın akışı koşu numarası>`.
- **Kod haritası:** bir şeyi aramadan önce `docs/harita.md`'ye bak (dosya görevi ve dışa aktarılan adlar, satır numarasıyla); kod değişince `node tools/harita.mjs` ile yenile.
- **Ekran aracı:** `node tools/ekran.cjs harabe --nesne barut:66,avize:58 --serit ates:76 --kurt 2 --cikti x.png` oyunu telefon boyutunda açıp durumu kurar, görüntü alır ve ölçümleri JSON basar (`--yatay`, `--js "n.hp=1"`, `--site`, `--seviye`). Sunucuyu kendisi açıp kapatır. Görüntüye bakmadan önce JSON ölçümüne bak.
- **Bot:** `npx vite-node tools/bot.ts -- --site koru_kule --kosu 20 --beceri 0,1` harabeyi ekransız oynatıp çıktı/öldü, süre, can, bakır, atılma tablosu basar (denge ölçümü).
- **Oyunun akışı:** `npx vite-node tools/akis.ts` bütün oyunu Sıradaki adım ile oynayıp iş, sahne ve yeni sayfa sırasını basar (`docs/oyun-akisi.md`). Görev ya da açılış koşulu değişince bak.
- **Para akışı:** `npx vite-node tools/ekonomi.ts` bütün oyunu zayıf/orta/iyi oyuncuyla bütçe olarak oynatıp bölüm bölüm gelir, gider, alınamayanlar tablosu basar (`tools/para-akisi.ts`, bantlar `tests/para-akisi.test.ts`). Fiyat ya da ödül değişince bak.
- **Gifer paketini alma:** `python3 tools/gifer-al.py <paket klasörü>` sayfayı `src/assets/art/`'a koyar, sekansı `src/content/anim-sekanslar.json`'a yazar ve doğrular (`--kuru` yalnız denetler). `tests/art.test.ts` kayıtlı sayfaları kabul eder.
- **Yalnız `.md` değişiklikleri yayın akışını tetiklemez** (`paths-ignore`), yeni sürüm çıkmaz.
- **GitHub:** MCP araçları yok; `gh api` (REST) kullanılır. `gh pr`, `gh issue` gibi komutlar çalışmaz. Çıktıyı `--jq` ile kısalt (yayın listesi çok uzun).
- **Yayın akışında APK adımı Maven 429 ile düşebilir:** koda bağlı değil; `gh api -X POST repos/<repo>/actions/runs/<id>/rerun-failed-jobs` ile yeniden çalıştır.
- **`tests/chapters.test.ts` yavaş:** tam koşuda 5 sn sınırını aşıp düşebilir; tek başına geçer (`tools/ozet.sh` bunu kendiliğinden yeniden dener).
- **Test sonucunu `tail -3` ile değerlendirme;** düşen test gözden kaçar. Rehber adımları 170 karakterden kısa olmalı (`tests/coach.test.ts`).
- **Playwright:** betikler `.cjs` olmalı (`require("playwright")`); başlık ekranı `document.querySelectorAll(".title-screen,.intro,.scene")` ile kaldırılır; harabe `openScav(...)` ile açılır, deneme kancaları `window.__scav`.
- **Görseller:** hareketli görseller Gifer paketiyle gelir (`docs/gorsel-is-akisi.md`); elle kesme yok. Rapor temizse görsele ayrıca bakma.
- **Plan ve dünya:** `docs/gelistirme-plani.md`, `docs/dunya-kitabi.md`, `docs/karakter-animasyonlari.md`.
