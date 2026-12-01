# Gifer'i "oyuna hazır çıktı" veren araca çevirme istemi

Bu metin, kendi bilgisayarındaki yapay zekâ kodlama asistanına (Claude Code, Gemini CLI vb.) verilmek üzere yazıldı. Ek olarak şu iki dosyayı da ver: `tools/kare-sayfasi.py` (oyun için arka plan temizleme ve kare dizme algoritması) ve `src/ui/anim.ts` (oyunun sayfayı nasıl okuduğu).

---

## İSTEM (kopyala ve yapıştır)

Elimde `gifer` adında bir Python aracı var (`gifer.py` komut satırı, `gifer_gui.pyw` masaüstü arayüzü; Pillow ve tkinter kullanıyor). Şu an görselleri ızgaraya bölüp GIF üretiyor. Bunu, bir 2D oyun için **doğrudan oyuna girebilecek temiz çıktı** veren bir araca dönüştürmek istiyorum. GIF yalnız önizleme olacak, asıl çıktı kare sayfası, sekans dosyası ve kalite raporu olacak. Amaç: ben aracı çalıştırıp çıktı klasörünü teslim ettiğimde oyunu geliştiren kişinin neredeyse hiç iş yapmasına gerek kalmasın.

### Bağlam
- Oyun, canvas ile çizen bir web oyunu. Karakter animasyonları yapay zekâ görsel üreticisinden (Gemini) gelen **beyaz zeminli kare sayfalarından** üretiliyor.
- Ham sayfalar genelde 1024×1024 ya da 2048×2048, 2×2, 3×2, 4×4 gibi ızgaralar, her hücrede aynı karakterin bir karesi, düz beyaz arka plan.
- Mevcut oyun sayfa biçimi: eşit hücreli ızgara, **tüm kareler SOLA bakar**, **ayak çizgisi hücre yüksekliğinin %85'inde**, gövde ortalı, saydam arka plan, `webp` dosyası. (Oyun ızgarayı dosya adına ve bir sekans dosyasına göre çözecek; aşağıya bakın.)

### Yapılacaklar

**1. Oyuna hazır sayfa çıktısı (asıl iş)**
- Girdi: ham sayfa (png/jpg/webp), ızgara (`--grid 4x4` ya da otomatik), isteğe bağlı kare sırası ve eleme.
- Her kareyi şunlarla işle ve **yeni bir sayfa** olarak yaz:
  - **Arka plan temizleme (yüksek kaliteli):** kenardan başlayan taşırma (flood fill) ile beyaz/parlak/renksiz zemini sil; karakterin içindeki kapalı beyaz bölgeleri (kitap sayfası, göz akı, ceket yakası) **silme**. Kenarlarda yumuşak (anti-aliased) alfa üret, tek bitlik değil. Beyaz hale (halo) bırakma: kenar piksellerini beyazdan arındır (alfa'ya göre rengi düzelt). Gölge, yazı, etiket ve kareler arasındaki çizgileri sil.
  - **Soluk efektleri koru:** nefes bulutu gibi çok açık renkli ama kasıtlı efektler zeminle karıştığı için silinebilir. Bunu önlemek için "koruma bölgesi" seçeneği ver (arayüzde fırça ya da dikdörtgenle işaretle, CLI'de `--keep "kare:x1,y1,x2,y2"`).
  - **Ortak ölçek:** karakterin gövde boyunu (baştan ayağa; asa, kılıç gibi uzun eşyalar hariç) bir **karakter profili** dosyasındaki hedef orana getir. Profil: `{ "karakter": "kahraman", "hucre_yukseklik": 448, "ayak_cizgisi": 0.85, "govde_boyu": 0.80, "olcek_kaynagi": "boy", "bakis": "sol" }` gibi (hücre genişliği sayfaya göre otomatik, aşağıdaki "Netleştirmeler" bölümüne bak). Bir referans poz görseli verildiğinde (örneğin ayakta duruş) profilin ölçeğini ondan hesapla. Böylece farklı sayfalardaki karakter aynı boyda çıkar.
  - **Hizalama:** ayak çizgisini her karede profildeki yere sabitle. Yatayda gövde ortasını (omuz ve kalçanın ortası) sabit tut. Hareketin kendisi kaybolmasın: yalnız kare içindeki gereksiz kaymayı düzelt, kasıtlı öne eğilme gibi hareketlere dokunma (`--hizala ayak|yok` seçeneği).
  - **Bakış yönü:** karakter sağa bakıyorsa otomatik çevir (`--bakis sol`). Hangi yöne baktığını yüz ve gövde yönünden tahmin edemezsen kullanıcıdan iste.
  - **Aynı kareleri bul:** birebir ya da çok benzer kareleri (ortalama piksel farkı çok düşük) bulup uyar ve eleme öner (`--tekrarlari-at`).
- Çıktı dosyası: `anim_<karakter>_<kimlik>.webp` (saydam, kayıpsız ya da yüksek kalite), ızgara aynı sayfada.

**2. Sekans dosyası**
- Hangi kare, ne kadar süre (ms) ve kaç kez gösterilecek. Biçim (JSON):
```json
{
  "kimlik": "durus_defter",
  "sayfa": "anim_kahraman_durus_defter.webp",
  "izgara": [4, 4],
  "surum": 1,
  "indeks": 0,
  "kareler": [ { "k": 0, "ms": 380 }, { "k": 1, "ms": 450 } ],
  "dongu": { "bas": 5, "son": 10, "tekrar": [2, 4] },
  "tur": "tek_seferlik"
}
```
- `tur`: `dongu` ya da `tek_seferlik`. `dongu` bloğu (varsa): bu kare aralığı rastgele `tekrar[0]`–`tekrar[1]` kez tekrar eder.
- Arayüzde bir **zaman çizelgesi** olsun: kareleri sürükleyerek sırala, kareye çift tıkla süreyi değiştir, aralık seç ve "tekrar bloğu yap" de.

**3. Önizleme**
- GIF üret (mevcut gibi), ama ayrıca **beyaz, koyu ve kareli** üç zemin üstünde göster. Soğuk ve sıcak zeminde halo olup olmadığı görülsün.
- Arayüzde: soğan kabuğu (onion skin: önceki ve sonraki kareyi soluk göster), kare kare ileri geri, hız kaydırıcısı.

**4. Kalite raporu (`rapor.json` + arayüzde özet)**
Her sayfa için ölç ve uyarı üret:
- Kare başına: gövde kutusu, ayak y'si, gövde boyu, genişlik.
- **Ayak çizgisi kayması** (medyandan 3 pikselden fazla sapma) ve **ölçek kayması** (%3'ten fazla) uyarısı.
- **Birbirine çok benzeyen kareler** (ardışık fark çok düşük): animasyon hissi vermez, uyar. Özellikle 2 pozun tekrar edildiği "4 karede 2 poz" durumu: benzersiz poz sayısını hesapla.
- **Döngü kapanışı:** son kare ile ilk kare arasındaki fark (ve referans duruş pozundan farkı). Birinci ve son karenin referans duruşa benzememesi uyarısı (karakterin asası kaybolması gibi).
- **Kimlik kayması:** karelerin ortalama renk dağılımı (kıyafet rengi) medyandan çok sapıyorsa uyar.
- Beklenmeyen şeyler: kenara değen kare, kenarda artık piksel, çok küçük ya da çok büyük karakter.
- Rapor metni Türkçe ve kısa olsun (örnek: "Kare 3: ayak çizgisi 6 piksel yukarıda", "Kare 9 ile 10 birebir aynı").

**5. Video girdisi (isteğe bağlı, ikinci aşama)**
- `--video dosya.mp4 --kare-sayisi 8`: ffmpeg varsa kareleri eşit aralıkla ya da hareket farkına göre seç, sonra yukarıdaki hattan geçir. Arka plan beyaz değilse (video) basit renk anahtarı ya da fark maskesiyle ayırmayı dene; olmazsa net bir hata ver.

**6. Komut satırı (yapay zekâ ajanları için)**
```
gifer build --girdi sayfa.png --izgara 4x4 --kimlik durus_defter --profil kahraman.json \
            --sira "1-5,6-11,12-16" --sureler "380,450,..." --cikti dist/ --json
gifer qc    --girdi sayfa.png --izgara 4x4 --profil kahraman.json --json
gifer onizle --girdi dist/anim_kahraman_durus_defter.webp --json
```
- Çıktı klasörü: `anim_<karakter>_<kimlik>.webp`, `<kimlik>.sekans.json`, `onizleme.gif`, `rapor.json`. Birden çok sayfayı bir seferde işleyen `gifer build --toplu liste.json` olsun.
- `--json` bayrağıyla makine okunur sonuç ver (var olan `--json` yapısını koru).

### Teknik kısıtlar
- Python 3.11+, yalnızca Pillow ve numpy (ağır bağımlılık yok; OpenCV ve rembg yok). tkinter arayüzü kalsın.
- Windows yolları (boşluk ve Türkçe karakter) çalışmalı. Dosya kodlaması UTF-8.
- Mevcut `gifer.py` komutları (`--split`, `--order`, `--delays`, `--fade-frames`, `--transparent-white` vb.) geriye dönük çalışmaya devam etsin.
- Kod modüler olsun: `gifer/temizle.py` (arka plan), `gifer/hizala.py`, `gifer/rapor.py`, `gifer/sekans.py`, `gifer/cli.py`, `gifer/gui.py`. Türkçe yorum.
- Testler (`pytest`): sentetik görsellerle arka plan temizleme (içte kalan beyaz korunuyor, halo yok), hizalama, tekrar kare bulma, sekans doğrulama, rapor uyarıları.

### Kabul ölçütleri
1. Beyaz zeminli 2048×2048 4×4 bir sayfa verince, tek komutla: saydam, halo'suz, ayak çizgisi sabit, ölçeği referansa uygun bir `webp` sayfa, bir `sekans.json`, bir önizleme GIF'i ve bir `rapor.json` üretiyor.
2. İyi bir sayfada rapor uyarısız; "4 karede 2 poz" gibi zayıf bir sayfada **uyarı** veriyor.
3. Kasıtlı soluk bir efekt (nefes bulutu) "koruma bölgesi" ile siliniyor mu silinmiyor mu gösteriliyor.
4. Çıktı klasörünü olduğu gibi oyun deposuna kopyalamak yeterli: dosya adları ve sekans biçimi yukarıdaki gibi.
5. Mevcut `gifer` komutları bozulmuyor.

Başlamadan önce kodu oku, bir plan çıkar, belirsiz yerleri bana sor; sonra aşama aşama ilerle: önce arka plan temizleme ve hizalama, sonra sekans ve rapor, sonra arayüz, en son video.

---

## Netleştirmeler (kesin kararlar)

1. **Ölçek boya göre.** Karakterler için ölçek, bir **referans karenin gövde boyuna** göre hesaplanır: baştan ayağa (asa, kılıç ve havaya kalkmış kollar hariç) hücre yüksekliğinin %80'i, ayak çizgisi %85. Genişliğe göre ölçek (`kare-sayfasi.py`'deki %80) yalnız dört ayaklı hayvanlar içindir: profilde `"olcek_kaynagi": "boy" | "genislik"` (karakter için varsayılan `boy`). **Sayfa başına tek ölçek** kullan, kare başına ayrı ölçekleme yapma (çömelme ya da eğilme karelerini yanlış büyütür). Referans kare: `--referans poz.png` verilirse ondan, verilmezse sayfadaki 1. kare (dinlenme pozu); `--olcek-kare N` ile değiştirilebilir.
2. **Hücre genişliği sayfaya göre otomatik.** Mevcut sayfalar da böyle: hücre yüksekliği hep 300, genişlik sayfaya göre değişiyor (yürüme 171, yay 238, büyü 267, ara 191, tırman 139). Araç hücre yüksekliğini profilden alır, genişliği o sayfadaki en geniş karenin gövde genişliğine %10 pay ekleyerek hesaplar (en az yüksekliğin %40'ı). Böylece koşu, atılma ve vuruş gibi geniş pozlar kesilmez. Oyun, hücre boyutunu sayfa boyutundan çıkardığı için bu sorun değildir.
3. **JSON anahtarları yalnız ASCII yazılır** (`govde_boyu`). Okurken `gövde_boyu` gibi Türkçe karakterli eş anlamlıyı da kabul et, yazarken hep ASCII.
4. **Sekans indeksi 0-tabanlı** (oyunun `quad()` fonksiyonuyla aynı). Dosyada `"indeks": 0` alanı ve `"surum": 1` yazılı olsun. Komut satırı ve arayüzde kullanıcı girdisi (`--sira "1-5,6-11"`) mevcut Gifer gibi **1-tabanlı** kalsın, dosyaya yazarken dönüştürülsün. `dongu.bas` ve `dongu.son` 0-tabanlı ve ikisi de dahil.
5. **Karakter adı** profildeki `"karakter"` alanından gelir, `--karakter` bayrağı bunu ezer. İkisi de yoksa hata ver (tahmin etme). Dosya adı: `anim_<karakter>_<kimlik>.webp`; sekans dosyası `<karakter>_<kimlik>.sekans.json`.
6. **Bakış yönü sessizce çevrilmez.** Kaynak sayfanın hangi yöne baktığı **açıkça** verilir: profilde `"bakis"` (hedef, her zaman `sol`) ve `--kaynak-bakis sol|sag` (varsayılan `sol`, çünkü istemlerimiz sola baktırıyor). `--cevir` zorla çevirir. Pillow ve numpy ile yapılan tahmin kesin olmadığı için **yalnız uyarı** üretir (örneğin "kaynak sola bakıyor görünmüyor"); güven düşükse hiç çevirme, "yön doğrulanamadı" uyarısı ver. Arayüzde "Çevir" düğmesi ve ön izleme olsun. Çıktı raporuna `"cevrildi": true|false` yaz.
7. **Testler `unittest` ile yazılır** (ek kurulum yok), pytest uyumlu olsun (aynı dosyalar `python -m unittest` ve `pytest` ile çalışsın). pytest isteğe bağlı, çalışma zamanı bağımlılığı değil.
8. **Eski sayfalar bu kurala uymuyor.** Ölçtüm: `anim_kahraman_yuru` ve `anim_kahraman_yay` sayfalarında ayak çizgisi hücrenin %96–97'sinde, gövde boyu %91–94; `buyu`, `ara` ve `tirman` ise ayak %85, boy %80 ile kurala uyuyor. Oyun ayak çizgisini %85 varsayıyor. Araç, mevcut bir sayfayı da bu kurala göre yeniden dizebilsin (`gifer yeniden-diz --girdi anim_kahraman_yuru.webp --izgara 2x2 --profil kahraman.json`).

## Oyun tarafındaki sözleşme (bilgi için)
- Oyun, sayfayı `src/ui/anim.ts` içindeki `quad(sayfa, kare)` ile okuyor; şimdilik 2×2. Izgara bilgisi ve sekans dosyası desteği oyuna eklenecek (plandaki durma animasyonları işinin parçası).
- Çıktı klasörü gelince: sayfayı `src/assets/art/`'a, sekansları bir sekans dosyasına ekleyip `tests/art.test.ts` adlandırma kuralını denetlemek yeterli.
