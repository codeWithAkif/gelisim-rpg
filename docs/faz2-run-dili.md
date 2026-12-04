# Faz 2: rün dili (tasarım ve durum)

Kod: `src/engine/runes.ts` (saf TS), test: `tests/runes.test.ts`. Henüz oyuna bağlı değil; oyun büyüsü `synthesize()` ile çalışıyor, bağlama Faz 3'te.

## Dil
Cümle sırası: `[AL [kaynak]] madde+ biçim [EĞER koşul] [TUT] [BAĞLA] [VER…] [DÖN]`
- **Madde ve biçim** mevcut rünlerdir (`el_ates`…, `f_top`…). Operatör içermeyen eski cümle aynı büyüyü verir, borçsuz (geriye uyum).
- **AL kaynak:** `k_mana` (kendi gücün: borçsuz, güç ×1), `k_cevre` (yakın yerden çeker: ×1,5, borç yazar), `k_ocak` (Lonca kalıbı, gelecekten ödünç: ×2, en çok borç). Kaynak yazılmazsa mana.
- **VER:** aldığını geri verir; her VER, taban gücün yarısı kadar borcu öder.
- **EĞER koşul** (`c_islak`, `c_yanik`, `c_donmus`): koşul doğruysa ×1,7 (ıslak + şimşek gibi mevcut tepkilerin genellemesi).
- **TUT:** etki 2 kat uzun sürer, borç ×1,5.
- **BAĞLA:** ikinci hedefe de uygular, ölçek +1.
- **DÖN:** Lonca'nın yasakladığı rün. Yalnız açıkken (`donAcik`) ve **borç tamamen ödenmişse** çalışır: güç ×3, ölçek +1, borç sıfır. Dengesizse hata verir. (Hikâyede G22'de açılır.)

## Sayılar
- Taban = biçimin maliyeti + 6. Borç = max(0, alınan − verilen); alınan = taban × kaynak borç katsayısı (× TUT).
- Ölçek 1–4 (`OLCEK_EN_COK`): akıntı ve perde +1, BAĞLA +1, DÖN +1.
- Tüm katsayılar `runes.ts` başında sabittir; denge ölçümüyle ayarlanır.

## Sonraki adım (Faz 3)
Derlemenin sonucunu (borç, ölçek) gerçek büyüye bağlamak: borç dünyaya yansır (çevre ve düşman çekimi), dört savaş sahnesi aynı değeri `spellfx.ts` üzerinden okur, `SAVE_VERSION` artar. Açık karar: Faz 3'e kadar oyuncunun ilk büyü yolculuğu (Bölüm 1) hangi kaynağı kullanır; öneri: çizerek yapılan ilk büyü `k_cevre`.
