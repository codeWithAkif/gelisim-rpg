# Hikâye anlarına tek seferlik sesler

**Durum:** listedeki sesler oyunda (dinlenip seçildi). Tel kopması çıkarıldı; çatlama buz büyüsünün sesini, kılıç düşmesi yankılı kılıç çarpışmasını, uzak gök gürültüsü süzülmüş şimşek sesini kullanır; bendin yarılması göçük ve su kayıtlarının karışımıdır. İkinci kuş sesi sonlarda (ertesi sabah) çalar.

147 sahne tarandı. Kural: insan sesi ve konuşma yok; bir sahnede en çok bir-iki ses, ki özel kalsın.
Sesler sahne verisine `{ t: "tek", id }` satırıyla girer (oynatıcı `ui/scene-view.ts`, çalan `ui/feel.ts` `oneShot`).
"Var" yazanlar oyunda zaten olan kayıttır; "Yeni" yazanlar için CC0 aday aranacak.

## Ana hikâye

| # | Sahne | An | Ses | Kayıt |
|---|---|---|---|---|
| 1 | Açılış | Başkent Ardıç bir gecede yanıyor | büyük yangının uğultusu | Yeni: `yangin` |
| 2 | Kıvılcım | Avucunda ilk ışık belirir | küçük bir alevin tutuşması | Var: ateş tutuşma (kısık) |
| 3 | Kıvılcım | Kapıya hafif bir el vurur | tahta kapıya iki hafif vuruş | Yeni: `kapi_vurus` |
| 4 | Han (saz) | Kuzeyin türküsü çalınır | kısa bir saz ezgisi (sözsüz) | Yeni: `saz` |
| 5 | Han (saz) | Türkünün ortasında tel kopar | telin kopuşu | Yeni: `tel_kopma` |
| 6 | Kervan yola çıkar | Tekerlekler donmuş karda gıcırdar | araba tekerleği gıcırtısı | Yeni: `tekerlek` |
| 7 | Kervan yola çıkar | Yol kenarında bir ıslık, sonra bir daha | iki kısa ıslık | Yeni: `islik` |
| 8 | Sarnıç (Derya) | Karanlıkta damla damla su | yankılı tek damla | Yeni: `damla` |
| 9 | Sarnıç (hesap) | Tebeşir terazinin ortasında kırılır | tebeşir kırılması | Yeni: `tebesir` |
| 10 | Kalede ocak | Mavi ışık cam gibi çatlar | cam ya da buz çatlaması | Yeni: `catlama` |
| 11 | Final | Muhafız kılıcını taşa bırakır, dehlizde yankılanır | taşa düşen kılıç | Yeni: `kilic_dusme` |
| 12 | Taşpınar: barikat | Çekiç seslerinden başka ses yok | kazığa çekiç | Yeni: `cekic` |
| 13 | Taşpınar: demirhane | Örsten kıvılcım sıçrar | örse çekiç | Yeni: `ors` |
| 14 | Taşpınar: fırın | Alev bir an harlanıp yükselir | ateşin harlanması | Yeni: `harlama` |
| 15 | Kervansaray | Kapısı gıcırdıyor, ve artık benim | ağır kapı gıcırtısı | Yeni: `kapi_gicirti` |

## Yan hikâyeler

| # | Sahne | An | Ses | Kayıt |
|---|---|---|---|---|
| 16 | Gece Kedileri: tebeşir | Fındık tebeşiri kırar | tebeşir kırılması | `tebesir` (9 ile aynı) |
| 17 | Gece Kedileri: Tekir | Kedilerin ıslığı: üç uzun, bir kısa | ıslık işareti | `islik` (7'den kurulur) |
| 18 | Gece Kedileri: son | Kalabalık türküye katılır | coşan kalabalık uğultusu (söz anlaşılmaz) | Yeni: `kalabalik` |
| 19 | Sarnıç Okulu: ocak | Demir kapı açılır | `kapi_gicirti` (15 ile aynı) | |
| 20 | Sarnıç Okulu: ocak | Mavi alev küçülür, söner | alevin sönüşü | Yeni: `sonme` |
| 21 | Gülizar: ok | Ocağın ateşini harlar | `harlama` (14 ile aynı) | |

## Ahitler

| # | Sahne | An | Ses | Kayıt |
|---|---|---|---|---|
| 22 | Karga tüyü | Kargalar çığlık çığlığa havalanır | karga sürüsü | Yeni: `karga_suru` |
| 23 | Karga tüyü | Uzaktan kanat sesleri | kanat çırpışı | Var: karga büyüsü sesi |
| 24 | Kurt dişi | Sürü hep birlikte uluyor | sürü uluması | Var: harabe uluması |
| 25 | Kurt (Ayaz) | Dışarıda köpekler havlıyor | uzaktan köpek havlaması | Yeni: `kopek` |
| 26 | Fırtına çivisi | Yıldırımlar tepeye iniyor | yıldırım | Var: şimşek büyüsü sesi |
| 27 | Fırtına çivisi | Fırtına susar, uzaktan gök gürler | uzak gök gürültüsü | Yeni: `gok_uzak` |
| 28 | Fırtına (Temür ve Ilgın) | Yıldırım yanlarına düşer | yıldırım | Var: şimşek büyüsü sesi |
| 29 | Fırtına (Temür ve Ilgın) | Bin yıl sonra bir kuş öter | tek bir kuş ötüşü | Yeni: `kus` |
| 30 | Göl | Bent yarılır, su göğe yükselir | suyun fışkırması | Yeni: `fiskirma` |
| 31 | Kılıç kabzası | Yetmiş kılıç yerden yükselir | çok sayıda kılıcın çınlaması | Yeni: `kiliclar` |
| 32 | Dağ | Tavan çöker | taş göçüğü | Yeni: `gocuk` |
| 33 | Kor | Ocağın külünden çıtırtı | ateş çıtırtısı | Yeni: `citirti` |
| 34 | Kış ninnisi | Kuzeyde buz çatırdar | `catlama` (10 ile aynı) ya da buz büyüsü sesi | |

## 10. Ahd

| # | Sahne | An | Ses | Kayıt |
|---|---|---|---|---|
| 35 | İlk gece | Gülbahar kapıyı üç kez sürgüler | demir sürgü (üç kez) | Yeni: `surgu` |
| 36 | İlk gece | Karda ağır, yumuşak ayak sesleri | karda ayak sesi | Yeni: `kar_ayak` |
| 37 | İlk gece | Bir ahır kapısı gıcırdar | `kapi_gicirti` (15 ile aynı) | |
| 38 | Ahır | Aşağıda bir yay gerilir | yay gerilmesi | Yeni: `yay_gerilme` |
| 39 | Gözyaşı | Karakoncolos'un nefesi karda buhar olur | iri bir canavarın ağır nefesi | Yeni: `nefes` |

Toplam: 39 an; 28 yeni kayıt (beşi birden çok yerde), 5 an var olan kayıtla.
