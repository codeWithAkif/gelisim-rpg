# Müzik istemleri (kopyala, yapıştır)

Müzik üreten bir sitede (Suno, Udio ya da benzeri) her parçayı ayrı üret. Sitede iki kutu varsa
**Üslup** (style) satırını üslup kutusuna, **İstem** satırını açıklama kutusuna yapıştır. Tek kutu varsa
ikisini art arda yapıştır. Sözsüz (instrumental) seçeneği varsa aç.

Gelen dosyayı (mp3 olur) bana gönder; ben baştaki ve sondaki sessizliği keser, başı sona bağlayıp kesintisiz
döngü yapar, ses düzeyini eşitler, küçültür ve `src/assets/music/` altına doğru adla koyarım.

**Lisans:** ücretsiz planların çoğunda üretilen müzik yalnız kişisel kullanım içindir. Oyunu satacak ya da
mağazada yayınlayacaksan sitenin koşullarına bak; gerekirse o parçayı ücretli planla yeniden üret.

## Ortak üslup (her parçada aynı)

Her istemin başına bu satır zaten eklendi; yalnız bilgi için:

```
instrumental, no vocals, Anatolian folk instruments, bağlama, kaval, ney, frame drum, slow, atmospheric, melancholic, loopable, seamless loop, no fade in, no fade out, 2-3 minutes
```

## 1. Taşpınar (şart) → `muzik_taspinar` ✅ eklendi (YuE2, 0.1.241)

Dağ köyü, yayla, koyun sürüsü, kış gelmek üzere; oyunun başladığı ev.

Üslup:
```
instrumental, no vocals, Anatolian folk, solo kaval and soft bağlama, gentle frame drum, slow, pastoral, warm but melancholic, loopable, seamless loop, no fade in, no fade out
```
İstem:
```
A quiet highland village before winter. A lone shepherd's kaval melody over soft bağlama plucking, wind in the grass, a simple pentatonic tune that feels like home and like something already lost. Calm, sparse, never dramatic. No vocals.
```

## 2. Karaçam (şart) → `muzik_karacam` ✅ eklendi (YuE2)

Surlu tüccar şehri, çarşı, han, Isı Loncası; kalabalık ama soğuk bir şehir.

Üslup:
```
instrumental, no vocals, Ottoman-Anatolian market music, oud and bağlama, darbuka, kanun, medium-slow, busy but uneasy, loopable, seamless loop, no fade in, no fade out
```
İstem:
```
A walled merchant city in a long winter. Oud and bağlama trade a playful melody over a steady darbuka, with a hint of kanun, like a bazaar where everyone is counting. Under the liveliness there is a cold, watchful tension. No vocals.
```

## 3. Ayazkale (şart) → `muzik_ayazkale` ✅ eklendi (YuE2)

Kar geçidinin tepesinde kale; donmuş kervanlar, soğuk ocak kulesi, kendini kilitlemiş bir anne.

Üslup:
```
instrumental, no vocals, dark Anatolian folk, ney and low bağlama drone, slow frame drum, cold, sparse, haunting, loopable, seamless loop, no fade in, no fade out
```
İstem:
```
A fortress on a frozen mountain pass. A slow ney melody over a deep bağlama drone, distant heavy drum beats like footsteps in snow. Icy, still and lonely, with a faint warmth hidden inside, like a mother's lullaby behind a locked door. No vocals.
```

## 4. Ardıç (şart) → `muzik_ardic` ✅ eklendi (YuE2)

Bir gecede yanmış başkent; Kül mahallesi, saray avlusu, Ocak'ın dehlizi. Hüzün ve isyan.

Üslup:
```
instrumental, no vocals, Anatolian lament, kemençe and bağlama, ney, slow frame drum, mournful, smoldering, quietly defiant, loopable, seamless loop, no fade in, no fade out
```
İstem:
```
A capital city that burned in a single night, years ago. A mournful kemençe and ney lament over slow bağlama and frame drum, like an old protest song sung only on days of mourning. Ashes, rooftops, a quiet pride that refuses to die. No vocals.
```

## İsteğe bağlı: gece parçaları

Gece o bölgede gündüz parçası yerine çalar. Yoksa gündüz parçası çalar; acele yok.

Ortak üslup (dördü için aynı):
```
instrumental, no vocals, Anatolian folk, very slow, minimal, night, soft ney or kaval, distant bağlama, no drums, loopable, seamless loop, no fade in, no fade out
```

- `muzik_taspinar_gece`:
  ```
  Night in a mountain village, crickets and stars. A very soft kaval melody, almost a lullaby, with long pauses. No vocals.
  ```
- `muzik_karacam_gece`:
  ```
  Night in a walled merchant city, empty streets, cats on rooftops. A whispering ney and a few bağlama notes, secretive and quiet. No vocals.
  ```
- `muzik_ayazkale_gece`:
  ```
  Night in a snowbound fortress, wind against the walls. A slow, cold ney over a barely audible drone. No vocals.
  ```
- `muzik_ardic_gece`:
  ```
  Night over the ashes of a burned capital. A slow kemençe phrase, distant and tired, like someone remembering. No vocals.
  ```

## İsteğe bağlı: savaş → `muzik_savas` (denendi, çıkarıldı: savaşta müzik yok, tehlikeli orman sesi çalar: sert rüzgâr, kurt, hırlama, karga, baykuş)

Gece savunması (barikat), nöbet ve savaş sırasında çalar.

Üslup:
```
instrumental, no vocals, Anatolian folk battle, davul and zurna, bağlama, fast frame drums, tense, driving, loopable, seamless loop, no fade in, no fade out
```
İstem:
```
Night defence of a village against wolves and raiders. Driving davul and frame drums, a sharp zurna call, fast bağlama strumming. Tense and urgent but not heroic; people protecting their homes. No vocals.
```

## YuE2 için kısa üsluplar (Taşpınar böyle üretildi)

YuE2 söz ister; sesi sonra UVR ile ayırıyoruz. Söz kutusu: `[intro]` `[verse] aa aa oo` `[inst]` `[chorus] oo aa` `[inst]` `[outro]`. Dosya adı bölgeyle başlasın (`karacam_1.flac`).

| Dosya | Üslup |
|---|---|
| `karacam` | instrumental, Ottoman-Anatolian market music, oud and bağlama, darbuka, kanun, medium-slow, busy but uneasy, turkish folk, middle eastern |
| `ayazkale` | instrumental, dark Anatolian folk, ney and low bağlama drone, slow frame drum, cold, sparse, haunting, turkish folk, middle eastern |
| `ardic` | instrumental, Anatolian lament, kemençe and bağlama, ney, slow frame drum, mournful, smoldering, quietly defiant, turkish folk |
| `savas` | instrumental, Anatolian folk battle, davul and zurna, fast bağlama, fast frame drums, tense, driving, turkish folk |
| `<bölge>_gece` | instrumental, Anatolian folk, very slow, minimal, night, soft ney or kaval, distant bağlama, no drums, lullaby, turkish folk |

## Kendi bilgisayarında (ComfyUI) üretmek

- **Model:** Sözsüz parça için önce ComfyUI'nin "Müzik ve Efektler" şablonlarında **ACE-Step** var mı bak. Sözsüz müzikte daha iyi ve daha hızlı. Yoksa **YuE2** (metinden şarkıya) da olur. İkisinin lisansı da Apache 2.0; ürettiğin müzik oyunda satışta da kullanılabilir.
- **YuE2 şarkı sözüyle çalışır:** söz kutusuna metin yazma, yalnız bölüm etiketleri koy. Örnek: `[intro]` `[inst]` `[inst]` `[outro]`. Üslup kutusuna parçanın İngilizce **Üslup** satırını yapıştır; şarkı söyleyen ses çıkmasın diye `instrumental, no vocals` ifadesi kalsın.
- **Enstrüman adları:** Model "bağlama", "kaval", "kemençe" gibi adları bilmeyebilir. Çıkan ses Batı müziğine kaçarsa üsluba `turkish folk, middle eastern, saz, flute` ekle.
- **Uzunluk:** 90–180 sn yeter. Döngüyü ben yaparım, sonu sönse de olur.
- **Kaç tane:** Her parçayı 2–3 farklı tohumla (seed) üret, beğendiğini seç. Ya da hepsini gönder, birlikte seçelim.
- **Dosya:** wav ya da flac gönder; mp3 de olur. Dosya adına bölgeyi yaz (`taspinar_1.wav` gibi).
- **Kaynak:** Hangi modelle ürettiğini söyle; `src/assets/music/` altındaki kaynak listesine yazarım.
