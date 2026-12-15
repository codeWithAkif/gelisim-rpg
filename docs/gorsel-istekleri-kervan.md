# Kervan kaçışı: görsel istekleri (sulu boya)

Şu an her şey kodla çiziliyor (`src/ui/kervan-view.ts`). Bu belge kodla çizilen her şeyin sulu boya resminin istemini (promptunu) ve yeni tasarımda gereken karakter sayfalarını içerir. Henüz kodlama yok.

## Yeni sahne tasarımı (taslak, konuşuluyor)
- Kamera arabanın arkasında, biraz yukarıda (bugünkü gibi). Yol ufka doğru daralır, engeller ufuktan gelir.
- **Araba açık:** örtüsü yok, alçak kenarlı bir yük arabası. Önde sürücü (kervancı) sırtı dönük oturur; **oyuncu arabanın kasasında, sandıkların arasında**.
- Oyuncu boşta öne bakar (sırtı bize). Ok atarken ya da büyü yaparken **arkaya, yani kameraya döner**: yayı gerer ya da elini kaldırıp büyüyü atar, sonra yine öne döner. Hedef sola ya da sağa düşüyorsa gövdesini o yana çevirir (sol/sağ ayna ile).
- Kurtlar ve atlı haydutlar arabanın arkasındaki yolda koşar (arkadan görünür, arabaya doğru). Oklar ve büyüler oyuncudan onlara uçar.
- Resimler şeffaf ya da düz beyaz zeminli tek parçalar olarak gelir; kod onları derinliğe göre ölçekleyip yerleştirir. Yol ve geçit duvarı geometrisi kodda kalır, resimden doku olarak boyanır.

## Ortak üslup (her isteğin başına eklenir)
> Hand-painted watercolor with fine ink linework on warm off-white paper, muted earthy colors, soft wet edges and visible pigment granulation, same style as a hand-drawn travel journal. Night scene in a narrow mountain pass lit by moonlight and a warm lantern; keep colors readable, not too dark.

Karakter sayfalarında bunun yerine `docs/karakter-animasyonlari.md` "Ana istem" kullanılır (referans `poz_kahraman_durus.webp`), yalnız yön ve kareler aşağıdaki gibi değişir.

**Zemin kuralı:** sprite'larda "Plain solid pure white background, no checkerboard, no ground, no shadow, no text, no border". Dokularda "seamless tileable, fills the whole image edge to edge".

---

## A. Manzara ve yol (durağan)

| Dosya | Ne | Kullanım |
|---|---|---|
| `kervan_gok.webp` | Gece göğü ve uzak dağlar, geniş şerit | Ufkun üstü; yatayda yavaşça kayar |
| `kervan_yol_doku.webp` | Toprak yol dokusu | Yolun yüzeyi (desen) |
| `kervan_kaya_doku.webp` | Kaya yamacı dokusu | Geçit duvarları (desen) |
| `kervan_cam_1..3.webp` | Karaçam, üç çeşit | Yol kenarında, derinliğe göre ölçeklenir |
| `kervan_kutuk.webp` | Yola enine yatmış kütük, önden | Engel |
| `kervan_cukur.webp` | Yolda çukur, yukarıdan eğik | Engel |
| `kervan_run_ates/ayaz/toprak/hava.webp` | Dört renk rün taşı | Toplanan büyü hakkı |
| `kervan_gecit_agzi.webp` | Geçidin çıkışı, ışık | Yolun sonunda ufukta |

- **kervan_gok** (geniş, yaklaşık 4:1):
  > A wide panoramic night sky over a jagged mountain range, deep blue-violet sky with a pale full moon at the upper right and scattered small stars, two layers of distant mountain silhouettes in cool grey-blue fading into mist at their base. The left and right edges must match so the image tiles horizontally. No trees, no road, no people, no text.
- **kervan_yol_doku** (kare):
  > Seamless tileable texture of a packed dirt mountain road seen from above: ochre and umber earth, faint wheel ruts running vertically, scattered pebbles and small stones, a few dry grass tufts. Even lighting, fills the whole image edge to edge, no objects, no text.
- **kervan_kaya_doku** (kare):
  > Seamless tileable texture of a rough grey-brown rock cliff face: vertical cracks, ledges, patches of moss and lichen, cool shadowed tones. Even lighting, fills the whole image edge to edge, no sky, no text.
- **kervan_cam_1..3** (dikey; üç ayrı görsel ya da 1×3 sayfa):
  > A single tall mountain pine (black pine) seen straight from the front at eye level, dark blue-green layered branches with ink outlines, a short brown trunk, full tree visible. Variant 1: tall and narrow; variant 2: wide and bushy; variant 3: slightly leaning, windswept. Plain solid pure white background, no ground, no shadow, no text.
- **kervan_kutuk**:
  > A fallen tree log lying horizontally across a road, seen from the front at a slightly high angle: rough brown bark, both cut ends visible with pale wood rings, a few broken twigs. Plain solid pure white background, no ground, no shadow, no text.
- **kervan_cukur** (yatık, yaklaşık 3:1):
  > A dark muddy pothole in a dirt road, seen from a low angle so it looks like a flat wide oval: dark wet center, crumbled earth rim, small stones around the edge. Plain solid pure white background, no text.
- **kervan_run_<madde>** (dört görsel, aynı kompozisyon):
  > A small standing rune stone about knee high, rough grey stone with a single glowing carved rune line, soft glow around it, seen from the front. Glow color: ates = warm orange-red, ayaz = icy pale blue, toprak = amber brown, hava = pale green. Plain solid pure white background, no ground, no text.
- **kervan_gecit_agzi** (yatık):
  > The exit of a narrow mountain gorge seen from inside: two dark rock walls framing an opening, warm dawn light and a valley glowing beyond. Plain solid pure white background outside the rock shapes, no people, no text.

## B. Araba ve sürücü

- **kervan_araba_arka.webp** (durağan, arkadan):
  > A small open wooden cargo wagon seen directly from behind and slightly above: low plank sides, NO canvas cover, two big spoked wheels at the sides, a lantern hanging from a pole at the right rear corner glowing warm yellow, a few sacks and two wooden crates tied in the back with rope, leaving an empty space in the middle of the cargo bed for a person to kneel. In front, the back and rump of one brown horse and the back of a hooded driver sitting on the front bench holding the reins. Plain solid pure white background, no ground, no shadow, no text.
- **anim_kervan_sarsinti** (2×2, isteğe bağlı): aynı araba, dört karede hafif yukarı-aşağı sarsılır, tekerlekler döner. Yoksa kod sallar.

## C. Oyuncu arabanın üstünde (2×2 sayfalar, Gifer ile)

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

## D. Kovalayanlar (2×2, Gifer ile)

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

## Kod tarafı notları (sonra)
- Yol ve duvarlar: geometri bugünkü perspektif çiziminden; yüzey `kervan_yol_doku` ve `kervan_kaya_doku` ile `createPattern` olarak doldurulur, üstüne hafif kâğıt dokusu ve kenarlarda titrek mürekkep çizgisi kalır.
- Çam, kütük, çukur, rün taşı, kaya (`gece_kaya`), sandık (`gece_sandik`): derinliğe göre `S/z` ile ölçeklenip uzaktan yakına çizilir (bugünkü sıralama).
- Oyuncu: araba resminin içindeki boşluğa, arabayla birlikte sallanır; ok ya da büyüde `don` → `yay`/`buyu` → `bekle`.
- Alev, buz, rüzgâr efektleri bugünkü gibi kodla (`fire-fx.ts`, tutarlılık kuralı).
- Resim gelmezse bugünkü kod çizimine düşer (her parça ayrı ayrı).
