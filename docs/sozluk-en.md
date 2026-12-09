# İngilizce terim sözlüğü

İngilizce çeviride (`src/i18n/en.json`) adların ve terimlerin hep aynı karşılıkla geçmesi için. Yeni metin çevirirken önce buraya bak; bir terimi değiştirirsen `en.json` içinde her geçtiği yeri birlikte değiştir.

## Genel ilke

- Ton: kâğıt/mürekkep defter, sade ve edebî. Kısa cümle, düz anlatım. Örnek: "Birinin kazancı başkasının kaybıdır." → "One's gain is another's loss."
- Hikâye defteri birinci kişi ("I"), oyuncuya hitap ikinci kişi ("you") kalır.
- Kişi ve yer adları Türkçe kalır (Taşpınar, Karaçam, Ayazkale, Ardıç, Hasan, Zehra…). Unvan çevrilir, ad kalır.
- Türkçe metinde cinsiyet yoktur. İngilizcede zamir gerekince kaynaktaki rol esas alındı (anne, muhtar kadın, "yaşlı kadın" gibi açık olanlar). Açık olmayan yerlerde zamirsiz kuruldu ("Hasan was watching from afar and came running."). Bir karakterin zamiri yanlışsa `en.json`'da düzelt.
- Yüzde: Türkçe `%{0}` → İngilizce `{0}%`. `{0}`, `{1}` ve `{ad}`, `{buyu}` gibi yer tutucular aynen kalır (test denetler).
- Oyunun adı: Gezgin Defteri → **The Wanderer's Notebook**.

## Kurumlar, roller, unvanlar

| Türkçe | İngilizce |
|---|---|
| Ölçer | Measurer |
| Isı Loncası / Lonca | the Heat Guild / the Guild |
| Ocak / Büyük Ocak / Soğuk Ocak | the Hearth / the Great Hearth / the Cold Hearth |
| Kül mahallesi | Ash Quarter |
| Kül Ana | Mother Ash |
| Kül Yangını | the Ash Fire |
| Gece Kedileri | the Night Cats |
| dövmesiz | unmarked |
| sayımcı | census-taker |
| Bekçibaşı | Head Warden |
| Muhtar (Esme) | the headwoman / Headwoman Esme |
| Demirci Kemal | Kemal the Smith |
| Fırıncı Fadime | Fadime the Baker |
| Dülger Veli | Veli the Carpenter |
| Usta Derya | Master Derya |
| Kayhan Bey | Lord Kayhan |
| Vezir Sungur | Vizier Sungur |
| Şifacı Zehra | Zehra the Healer |
| Kâtip | the clerk |

## Büyü ve rünler

| Türkçe | İngilizce |
|---|---|
| AL / VER / TUT / BAĞLA / DÖN / EĞER | TAKE / GIVE / HOLD / BIND / TURN / IF |
| madde (element) | element |
| biçim | shape |
| borç (hikâyede) | debt |
| iz (dünyadaki iz, eski borç sayacı) | scar |
| bağ (ısı bağı, çevre büyüsü) | link |
| Çevre (kaynak) | Surroundings |
| Ateş / Su / Toprak / Hava / Ayaz / Şimşek | Fire / Water / Earth / Air / Frost / Lightning |
| Hilal | Crescent |
| Top (biçim) | Bolt |
| Ateş topu / Ateş duvarı | Fire Bolt / Fire Wall |
| Bozulma (savaşta) | Fizzle |
| Ustalık | Mastery |
| kavrayış | grasp |
| Odak turu | Focus round |
| Sv (seviye) | Lv |

Büyü yazma kutusu (cevirmen) Türkçe ve İngilizce kelimeleri birlikte tanır: fire/flame, water/rain, earth/stone/mud, air/wind, frost/ice/cold, lightning/thunder; bolt/ball, wall, flow/wave, chain/rope, veil/shield, throw/arrow; surroundings, if, wet/burnt/frozen, hold, bind, give.

## Oyun terimleri

| Türkçe | İngilizce |
|---|---|
| bakır (para) | copper / coppers |
| Defter | Notebook |
| Vücut | Body |
| Çanta | Bag |
| Harita | Map |
| Diyar | Domain |
| harabe | ruin |
| nöbet | watch |
| baskın | raid |
| kırıntı (nöbette) | scraps |
| Kar geçidi | Snow Pass |
| berat | writ |
| tanınırlık / güven / nüfuz | renown / trust / influence |
| dostluk | friendship |
| El işi | Handiwork |
| göz (çanta yeri) | slot |
| ek bölme | extra pouch |
| tokluk | fullness |
| enerji / can | energy / health |
| kademe (silah) | tier |
| rütbe | rank |
| adam (tutulan) | man / men |
| işletme | business |
| ortaklık | partnership |
| kervan / araba / denk | caravan / cart / bale |
| muhafız (kiralık) | guard (hired guards) |
| haydut yatağı | bandit hideout |
| Pano / görev panosu | Board / job board |
| Benek | Speckle |
| Yolcu (varsayılan ad) | Traveller |
| Ben | Me |

## Eşya türleri

Kod bu adları kimlik olarak kullanır; ekranda `turAdi()` ile çevrilir.

| Türkçe | İngilizce |
|---|---|
| Silah / Zırh / Takı | Weapon / Armour / Trinket |
| Yiyecek / Malzeme / Eşya | Food / Materials / Item |
| Çanta / Yay / Yumruk | Bag / Bow / Fist |

## Yazım

İngiliz yazımı kullanılır: armour, recognise, travelling, defence.
