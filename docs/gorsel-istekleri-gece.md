# Görsel istekleri: Sonsuz gece (kâğıt kesik diorama)

**4 istem, her biri tek resimde 4 görsel (2×2).** Kutudaki metni olduğu gibi Gemini'ye yapıştır; ortak stil her istemin
içinde var. Çıkan resmi bana "Grup N" diye gönder; dörde bölüp oyuna koyarım:
`python3 tools/gorsel-bol.py <resim> <N>` (sıra: sol üst, sağ üst, sol alt, sağ alt). Adlar ve oyundaki boyları
`src/content/gece-gorsel.ts`.

- **Kare resim** (ör. 1024×1024) olsun. Zemin **düz beyaz**; beyazı ben şeffaf yapar, kesikleri kâğıt gibi hafif gölgeyle koyarım.
- **Bakış:** harita yukarıdan bakıyor ama karakterler yandan görünüyor. Nesneler de bu yüzden **yukarıdan, eğik (üçte iki) açıyla**
  çizilsin: hem üstü hem önü görünsün. Lekeler (grup 10) tam yukarıdan.
- **Hücreler birbirine karışmasın;** bir nesne iki hücreye taşarsa o grubu yeniden üret.
- Gelmeyen görselde oyun bugünkü çizimini kullanır. Grupları sırayla, istediğin zaman gönderebilirsin.
- Gece karanlığını, ışığı ve gölgeyi oyun kendisi verir. Görseller **gündüz ışığında**, nötr renkte olsun.

---

## Grup 7: çevre (ağaç, çalı, kaya, gölet)

Oyunda: `gece_cam`, `gece_cali`, `gece_kaya`, `gece_golet`. Sonsuz haritaya serpiştirilir.

```
A 2x2 grid of four separate objects on a plain pure white background, each object alone and centered in its own cell with clear white space between cells, no borders, no text, no ground shadows, no grass around them. Every object is seen from a high three-quarter angle (looking down about 45 degrees) so both its top and its front are visible, like a cut-out paper piece for a tabletop diorama. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), Anatolian highland forest, storybook illustration, neutral daylight.
Top-left: a single tall black pine tree, layered dark green needle clusters, straight reddish-brown trunk visible at the bottom, narrow and upright.
Top-right: a low round juniper bush, dense blue-green foliage with a few dark berries, wider than tall.
Bottom-left: a small cluster of three grey weathered boulders with lichen spots, the largest in the back.
Bottom-right: a small shallow oval pond seen from above at an angle, still dark-blue water, muddy earth rim with a few reeds and pebbles on one side, much wider than tall.
```

## Grup 8: yerler (kule, rün taşı, kervan, kamp ocağı)

Oyunda: `gece_kule`, `gece_run`, `gece_kervan`, `gece_ocak`.

```
A 2x2 grid of four separate objects on a plain pure white background, each object alone and centered in its own cell with clear white space between cells, no borders, no text, no ground shadows, no people, no animals. Every object is seen from a high three-quarter angle (looking down about 45 degrees) so both its top and its front are visible, like a cut-out paper piece for a tabletop diorama. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands, storybook illustration, neutral daylight.
Top-left: a narrow old round watchtower of rough grey fieldstone, about three times taller than wide, crenellated top with a flat wooden platform visible from above, a small arched wooden door at the base, a few cracks and moss.
Top-right: a single standing rune stone, a tall weathered grey menhir with a rounded top, one simple carved rune line in the middle of its face painted faint pale blue, small stones at its base.
Bottom-left: an abandoned broken wooden caravan cart tipped slightly to one side, one wheel off and lying flat, torn canvas cover, a sheathed sword leaning against the cart.
Bottom-right: an unlit campfire ring: a circle of grey stones with charred crossed logs and ash in the middle, no flames, much wider than tall.
```

## Grup 9: yolcular (kurtarılınca kuleye girip ok atarlar)

Oyunda: `gece_yolcu_1` … `gece_yolcu_4` (oyundaki adlar: Oduncu, Çoban, Kervancı, Değirmenci, Demirci çırağı, Sürgün asker, Ebe kadın, Seyis; oduncu resmi Oduncu, Değirmenci, Demirci çırağı; çoban Çoban, Seyis; ebe Ebe kadın; asker Sürgün asker, Kervancı).

```
A 2x2 grid of four separate character drawings on a plain pure white background, each figure alone in its own cell with clear white space between cells, no borders, no text, no ground shadows. Every figure is full body, side view facing LEFT, standing, whole figure visible and centered in its cell, all four the same height and scale. They are frightened travellers caught on the road at night, holding a simple weapon. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands, storybook illustration.
Top-left: a sturdy woodcutter in his thirties, felt cap, short beard, rolled sleeves, leather apron, holding a wood axe in both hands.
Top-right: a young shepherd boy of about sixteen, wool cloak with stripes, long shepherd's crook, a sling hanging at his belt.
Bottom-left: an old village midwife, headscarf, long layered skirt and wool vest, a cloth bag over her shoulder, holding a lit lantern and a walking stick.
Bottom-right: an exiled soldier, worn padded gambeson and a dented iron helmet, short recurve bow in hand, quiver at the hip, tired but steady.
```

## Grup 10: yerdeki lekeler (tam yukarıdan)

Oyunda: `gece_leke_cimen`, `gece_leke_toprak`, `gece_leke_yaprak`, `gece_yanik`. Zemine yarı saydam serilir; düz
zemin tekrar etmesin diye.

```
A 2x2 grid of four separate ground patches on a plain pure white background, each patch alone and centered in its own cell with wide white space around it, no borders, no text, no objects standing up. Every patch is seen from directly above (top-down), an irregular organic blob shape roughly twice as wide as tall, its edges soft and broken, fading into the white. Style: loose watercolor wash with a few ink strokes, muted earthy palette, storybook illustration, neutral daylight, flat with no cast shadows.
Top-left: a patch of thick wild meadow grass and clover, sage and ochre greens, a few tiny white and yellow flowers.
Top-right: a patch of bare brown earth and mud with small pebbles and a few faint footprints.
Bottom-left: a patch of fallen autumn leaves and pine needles over dark soil, rust and ochre tones.
Bottom-right: a patch of scorched burnt ground, black and dark brown ash in the middle fading to singed brown grass at the edges, a few dim glowing orange embers.
```

## Grup 11: yoldaki malzeme (kırık araba, istif odun, kazık demeti, barut fıçısı)

Oyunda: `gece_araba`, `gece_odun`, `gece_kazik_demet`, `gece_fici`. Araba yolun üstünde durur, odun barakanın ve arabanın
yanında, kazık ağılda, fıçı yıkık taş evin içinde. Gelene dek kodla çizilir.

```
A 2x2 grid of four separate objects on a plain pure white background, each object alone and centered in its own cell with clear white space between cells, no borders, no text, no ground shadows, no people, no animals. Every object is seen from a high three-quarter angle (looking down about 45 degrees) so both its top and its front are visible, like a cut-out paper piece for a tabletop diorama. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands, storybook illustration, neutral daylight.
Top-left: a broken two-wheeled wooden ox cart abandoned on a dirt road, one wheel snapped off and lying flat beside it so the cart bed tilts down to that side, the two long shafts resting on the ground, split firewood logs and a few planks spilling out of the bed, much wider than tall.
Top-right: a neat stacked pile of split firewood logs, round cut ends facing the viewer, bound with a rope, about as wide as tall.
Bottom-left: a bundle of five or six sharpened wooden stakes tied together with rope, lying on the ground at a slight angle, pale fresh points, wider than tall.
Bottom-right: a single small dark oak powder keg with two rusty iron hoops and a faded red cross painted on its side, a short fuse on top, standing upright.
```


## Grup 12: yapılar (yıkık taş ev, çökmüş baraka, ağıl, yol kenarı)

Oyunda: `gece_harabe`, `gece_baraka`, `gece_agil`, `gece_yol_tasi`. Gelince yapılar kod çizimi yerine bu resimlerle
gösterilir; duvar engelleri resmin taban çizgisine göre elle oturtulur (kapı hep öne, bakana döner). Önce grup 11.

```
A 2x2 grid of four separate objects on a plain pure white background, each object alone and centered in its own cell with clear white space between cells, no borders, no text, no ground shadows, no people, no animals. Every object is seen from a high three-quarter angle (looking down about 45 degrees) so both its top and its front are visible, like a cut-out paper piece for a tabletop diorama, the front side facing the viewer squarely (not rotated). Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands, storybook illustration, neutral daylight.
Top-left: a roofless ruined rectangular house of rough grey fieldstone, about one and a half times wider than deep, walls waist to shoulder high and broken down in two places, an empty doorway in the middle of the front wall, packed earth floor inside with a few fallen stones and a charred beam, grass growing at the wall bases.
Top-right: a small collapsed wooden shack of weathered vertical planks, the roof caved in with two or three rafters sticking up at angles, a doorway in the middle of the front wall, a stack of split firewood leaning against its right side.
Bottom-left: an empty sheep pen seen from above at an angle, a rectangular fence of sharpened wooden stakes tied with rope, wider than deep, a gap for a gate in the middle of the front side, two or three stakes fallen over, trampled earth and some straw inside.
Bottom-right: a single old roadside milestone, a short weathered grey stone pillar with a rounded top and a faint carved mark, a few small stones and tufts of grass at its base.
```
