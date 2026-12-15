# Kervan kaçışı: görsel istekleri (sulu boya)

Şu an her şey kodla çiziliyor (`src/ui/kervan-view.ts`). Bu belge kodla çizilen her şeyin sulu boya resminin istemini (promptunu) ve yeni tasarımda gereken karakter sayfalarını içerir. Henüz kodlama yok.

## Yeni sahne tasarımı (taslak, konuşuluyor)
- Kamera arabanın arkasında, biraz yukarıda (bugünkü gibi). Yol ufka doğru daralır, engeller ufuktan gelir.
- **Araba açık:** örtüsü yok, alçak kenarlı bir yük arabası. Önde sürücü (kervancı) sırtı dönük oturur; **oyuncu arabanın kasasında, sandıkların arasında**.
- Oyuncu boşta öne bakar (sırtı bize). Ok atarken ya da büyü yaparken **arkaya, yani kameraya döner**: yayı gerer ya da elini kaldırıp büyüyü atar, sonra yine öne döner. Hedef sola ya da sağa düşüyorsa gövdesini o yana çevirir (sol/sağ ayna ile).
- Kurtlar ve atlı haydutlar arabanın arkasındaki yolda koşar (arkadan görünür, arabaya doğru). Oklar ve büyüler oyuncudan onlara uçar.
- Resimler 2×2 sayfalar halinde (bir sayfada 4 resim) düz beyaz zeminle gelir; kod onları derinliğe göre ölçekleyip yerleştirir. Yol ve geçit duvarı geometrisi kodda kalır, resimden doku olarak boyanır.

## Ortak üslup (her isteğin başına eklenir)
> Hand-painted watercolor with fine ink linework on warm off-white paper, muted earthy colors, soft wet edges and visible pigment granulation, same style as a hand-drawn travel journal. Night scene in a narrow mountain pass lit by moonlight and a warm lantern; keep colors readable, not too dark.

Karakter sayfalarında bunun yerine `docs/karakter-animasyonlari.md` "Ana istem" kullanılır (referans `poz_kahraman_durus.webp`), yalnız yön ve kareler aşağıdaki gibi değişir.

**Sayfa kuralı:** her istek **tek sayfada 4 resim, 2×2 ızgara** (soldan sağa, yukarıdan aşağıya). Her hücrede tek bir resim, hücrede ortalı, hücreler eşit boyda, aralarında boşluk. Her isteğin sonuna şu eklenir:
> Create ONE image that is a 2x2 grid of four separate pictures (read left-to-right, then top-to-bottom), equal cells with a clear white gap between them, each picture centered in its cell. Plain solid pure white background around every object: no checkerboard, no ground, no shadow, no text, no labels, no borders.

Doku hücrelerinde (sayfa 1'in üç hücresi) bu kural yerine "the picture fills its whole cell edge to edge" geçerli.

---

## A. Manzara ve yol (durağan, 4 sayfa)

### Sayfa 1 · `kervan_manzara.webp`
> Four pictures for a night mountain-pass scene.
> 1) Night sky over a jagged mountain range: deep blue-violet sky, pale full moon upper right, small stars, two layers of distant mountain silhouettes in cool grey-blue fading into mist at the bottom. The left and right edges must match so it tiles horizontally. Fills the whole cell.
> 2) Seamless tileable texture of a packed dirt road seen from above: ochre and umber earth, faint wheel ruts running vertically, pebbles, a few dry grass tufts. Fills the whole cell edge to edge.
> 3) Seamless tileable texture of a rough grey-brown rock cliff face: vertical cracks, ledges, moss and lichen patches, cool shadowed tones. Fills the whole cell edge to edge.
> 4) The exit of a narrow gorge seen from inside: two dark rock walls framing an opening with warm dawn light and a glowing valley beyond; white background outside the rock shapes.

Kullanım: 1 ufkun üstü (yatayda yavaş kayar), 2 yol yüzeyi, 3 geçit duvarları (desen), 4 yolun sonunda ufukta.

### Sayfa 2 · `kervan_agaclar.webp`
> Four separate roadside trees, each seen straight from the front at eye level, full tree visible, dark blue-green foliage with ink outlines:
> 1) a tall narrow black pine; 2) a wide bushy black pine; 3) a slightly leaning windswept pine; 4) a low juniper bush with a few dead branches.

Kullanım: yol kenarında, derinliğe göre ölçeklenir.

### Sayfa 3 · `kervan_engeller.webp`
> Four road obstacles, each seen from the front at a slightly high angle as if lying on a road ahead:
> 1) a fallen tree log lying horizontally, rough brown bark, both cut ends with pale rings visible;
> 2) a dark muddy pothole, seen low so it looks like a flat wide oval, crumbled earth rim and small stones;
> 3) a pile of three grey boulders with lichen;
> 4) a small wooden crate tied with rope, slightly battered.

Kullanım: kütük, çukur, kaya, sandık (bugünkü `gece_kaya` ve `gece_sandik` yerine, hepsi aynı üslupta).

### Sayfa 4 · `kervan_runler.webp`
> Four small standing rune stones about knee high, same rough grey stone and same composition, each with one glowing carved rune line and a soft glow around it, seen from the front:
> 1) warm orange-red glow (fire); 2) icy pale-blue glow (frost); 3) amber-brown glow (earth); 4) pale-green glow (wind).

Kullanım: toplanan büyü hakkı; renk hangi büyünün hakkı olduğunu söyler.

## B. Araba ve sürücü (1 sayfa)

### Sayfa 5 · `anim_kervan_araba.webp` (döngü, sarsılarak gider)
> Use the same wagon in all four pictures: a small open wooden cargo wagon seen directly from behind and slightly above: low plank sides, NO canvas cover, two big spoked wheels at the sides, a lantern on a pole at the right rear corner glowing warm yellow, a few sacks and two crates tied with rope, leaving an empty space in the middle of the cargo bed for a person to kneel. In front, the rump of one brown horse and the back of a hooded driver on the front bench holding the reins. Four frames of the wagon bumping along: 1) level; 2) lifted slightly, lantern swinging left; 3) level, wheels a quarter turn further; 4) dipped slightly, lantern swinging right. Same scale and position in every cell.

## C. Oyuncu arabanın üstünde (5 sayfa, 2×2, Gifer ile)

Ana istem `docs/karakter-animasyonlari.md`'den; şu satırla değiştirilir: *"side view facing left"* yerine **"seen from behind and slightly above, the character kneels in the back of a cart; show only the character, no cart"**. Karakter her karede aynı yerde, dizleri aynı çizgide.

| Kimlik | Tür | Kullanım |
|---|---|---|
| `anim_kahraman_araba_bekle` | döngü | Boşta, öne bakar (sırtı bize) |
| `anim_kahraman_araba_don` | tek seferlik | Arkaya (kameraya) döner |
| `anim_kahraman_araba_yay` | tek seferlik | Kameraya dönük ok atar |
| `anim_kahraman_araba_buyu` | tek seferlik | Kameraya dönük büyü atar |
| `anim_kahraman_araba_sars` | tek seferlik | Çarpmada sarsılır, tutunur |

KARELER:
- **araba_bekle** (döngü): 1) kneeling, back to the viewer, looking forward down the road, bow slung on the back, one hand holding the cart side; 2) body sways slightly left with the cart; 3) back to center, head turns a little to glance over the left shoulder; 4) sways slightly right.
- **araba_don**: 1) back to the viewer, kneeling; 2) turning over the right shoulder, three-quarter back view; 3) three-quarter front view, reaching for the bow; 4) fully facing the viewer, kneeling, bow in the left hand.
- **araba_yay**: 1) facing the viewer, kneeling, nocking an arrow; 2) drawing the bowstring, bow raised and aimed straight at the viewer, slightly foreshortened; 3) full draw, eyes narrowed; 4) release, string snaps forward, arrow gone, hand opens.
- **araba_buyu**: 1) facing the viewer, kneeling, left hand drawing a glowing line in the air; 2) the rune glows bright in front of the palm; 3) arm thrusts forward toward the viewer, light bursting from the palm; 4) follow-through, palm open, faint glow fading. (Kod büyünün rengini üstüne boyar; ışık beyaz-sarı kalsın.)
- **araba_sars**: 1) kneeling, back to the viewer; 2) jolted upward, both hands grabbing the cart sides; 3) landing, shoulders hunched; 4) steadying, looking back.

Sola ve sağa nişan için ayrı sayfa gerekmez: kod `araba_yay` ve `araba_buyu`'yu hedefin yanına doğru biraz döndürür ve gerekirse aynalar.

## D. Kovalayanlar (3 sayfa, 2×2, Gifer ile)

| Kimlik | Tür | Kullanım |
|---|---|---|
| `anim_kurt_arkadan_kos` | döngü | Arabaya doğru koşan kurt, arkadan |
| `anim_kurt_arkadan_vuruldu` | tek seferlik | Ok ya da büyü yiyip yuvarlanır, kaçar |
| `anim_haydut_atli_arkadan` | döngü | Meşaleli atlı haydut, arkadan |

- **kurt_arkadan_kos**:
  > Use the attached wolf image (`dusman_kurt.webp`) as the exact wolf. ONE 2x2 sprite sheet of this same grey wolf running away from the viewer down a road, seen from directly behind and slightly above: rump, tail, hind legs and the back of the head with ears visible. Frames: 1) hind legs pushed back, tail streaming; 2) all legs gathered under the body; 3) front legs reaching forward, back stretched; 4) landing, hind legs coming forward. Same scale and position in every cell. Plain solid pure white background, no ground, no shadow, no text.
- **kurt_arkadan_vuruldu**: aynı kurt; 1) hit, body jerks sideways, a yelp; 2) stumbling and rolling onto its side; 3) scrambling up; 4) running off to the side, tail down.
- **haydut_atli_arkadan**:
  > ONE 2x2 sprite sheet: a bandit on a dark brown horse galloping away from the viewer, seen from directly behind and slightly above: horse rump and tail, rider's back in a dark hooded cloak, right arm holding a burning torch high. Gallop cycle in 4 frames, same scale and position. Watercolor and ink, muted colors, warm torch glow. Plain solid pure white background, no ground, no shadow, no text.

## Durum

13 sayfa geldi ve oyunda (0.1.302): ayrıntı `docs/kervan-kacisi.md` "Çizimler". Yay pozu şimdilik okçu nişan alınca oynar; oklu kurt vurma tasarımı açık.

## Kod tarafı notları (sonra)
- Sayfalar kesilip hücre hücre kaydedilir (`tools/kare-sayfasi.py`). Yol ve duvarlar: geometri bugünkü perspektif çiziminden; yüzey `kervan_manzara` 2. ve 3. hücre ile `createPattern` olarak doldurulur, üstüne hafif kâğıt dokusu ve kenarlarda titrek mürekkep çizgisi kalır.
- Ağaçlar, engeller, rün taşları: derinliğe göre `S/z` ile ölçeklenip uzaktan yakına çizilir (bugünkü sıralama).
- Oyuncu: araba resminin içindeki boşluğa, arabayla birlikte sallanır; ok ya da büyüde `don` → `yay`/`buyu` → `bekle`.
- Alev, buz, rüzgâr efektleri bugünkü gibi kodla (`fire-fx.ts`, tutarlılık kuralı).
- Resim gelmezse bugünkü kod çizimine düşer (her parça ayrı ayrı).
