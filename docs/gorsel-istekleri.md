# Görsel istekleri: Gece Kedileri ve 10. Ahd (Sürüm 0.1.227)

**6 istem, her biri tek resimde 4 görsel (2×2).** Kutudaki metni olduğu gibi kopyalayıp görsel üreticiye yapıştır; ortak
stil her istemin içinde zaten var. Çıkan resmi bana "Grup N" diye gönder; ben dörde bölüp oyuna koyarım:
`python3 tools/gorsel-bol.py <resim> <N>` (sıra: sol üst, sağ üst, sol alt, sağ alt).

- **Resim boyu:** hepsi kare olabilir (ör. 1024×1024). Hikâye resimleri defterde alçak bir çerçevede (ekranın %30'u)
  gösterildiği için kare hücre dikeyden daha iyi oturur; araç hücrenin oranını korur. Grup 6'daki Ardıçtepe (3:4) ve
  portre hücreden ortadan kırpılır.
- **Beyaz zeminli olanlar** (düşmanlar, yavrular, taş): zemin düz beyaz kalsın, ben şeffaf yaparım.
- **Hücreler birbirine karışmasın:** istemde ince boşluk istedim; bir sahne iki hücreye taşarsa o grubu yeniden üret.

**GIF gerekmiyor.** Yeni düşmanlar yalnız altıgen savaşta çıkıyor ve orada düşmanlar durağan resimle çiziliyor (kurt gibi
yürüme/saldırı sayfası yalnız harabe ve nöbette var). Yavrular büyüde kodla çizilen efekt olarak geliyor. İleride İrbis'i
harabeye ya da nöbete koyarsak o zaman Gifer akışıyla (`docs/gorsel-is-akisi.md`) yürüme ve saldırı sayfası isterim.

---

## Grup 1: düşmanlar (kare, beyaz zemin)

Oyunda: `dusman_irbis`, `dusman_avcibasi`, `dusman_avci`, `dusman_koylu` (köylü savaşta senin yanında).

```
A 2x2 grid of four separate character drawings on a plain pure white background, each figure alone in its own cell with clear white space between cells, no borders, no text, no ground shadows. Every figure is full body, side view facing LEFT, whole figure visible and centered in its cell. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands, storybook illustration.
Top-left: a huge snow-leopard-like mother predator the size of a horse, long thick tail, silver-grey fur with faint traces of four colours in the coat (ember red, ice blue, earth brown, pale lightning yellow), powerful but gaunt from searching, slightly limping on the right forefoot, a broken arrowhead stuck in the nape of her neck, eyes like two embers, mouth closed; haste and grief rather than rage, majestic and sad, not monstrous.
Top-right: a broad-shouldered village hunter in his forties, short dark beard, fur-lined leather coat, drawing a recurve bow with an arrow nocked, quiver on his back, skinning knife at the belt, hard and greedy expression.
Bottom-left: a young village hunter, wool cap, sheepskin vest, simple short bow held ready, nervous stance, homespun clothes, a coil of rope and an iron cage hook at his belt.
Bottom-right: an Anatolian highland villager holding a wooden pitchfork and a burning torch, wool coat, felt boots, determined but a little frightened.
```

## Grup 2: dört yavru (kare, beyaz zemin)

Oyunda: `esya_yavru_koz`, `esya_yavru_sacak`, `esya_yavru_yamac`, `esya_yavru_cakin`. Defter → Ahitler'de yavruların
büyüdüğünü göstermek için; gelince bağlarım (bugün kullanılmıyor).

```
A 2x2 grid of four separate snow leopard cub drawings on a plain pure white background, each cub alone in its own cell with clear white space between cells, no borders, no text, no ground shadows. Every cub is full body, side view facing LEFT, centered. Same breed and same size for all four, cute but wild, big paws, thick tails. Style: hand-drawn ink line art with light watercolor wash, muted earthy palette, storybook illustration.
Top-left: a cub with ember-red fur and softly glowing paws, tiny sparks around its feet.
Top-right: a cub with pale ice-blue fur and tiny icicles on its whiskers and tail tip.
Bottom-left: a stocky earth-brown cub standing proudly on a small pile of stones.
Bottom-right: a yellow-grey cub with bristling fur crackling with small lightning sparks.
```

## Grup 3: 10. Ahd hikâye resimleri (kare olur)

Oyunda: `hikaye_ah_on_soylenti`, `hikaye_ah_on_irbis`, `hikaye_ah_on_avci`, `hikaye_ah_on_kefaret` (aşama açılınca deftere gelir).

```
A square 2x2 grid of four separate storybook illustrations, each panel square and complete on its own, separated by thin cream gaps, no text, no captions, no frames. Style for every panel: hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette (ochre, sage, slate blue, rust), Anatolian highland village in winter, late medieval.
Top-left: night on a high plateau; an old shepherd in a felt cap and a striped wool cloak and a young traveller stand by a small fire, wind bending the flames, both looking at a dark ridge far away where two ember-like eyes are barely visible.
Top-right: a snowy village lane at night; a huge silver-furred snow-leopard-like mother predator lies dying on the snow, head turned toward a barn door; villagers with torches and pitchforks stand in a half circle, nobody striking; a single tear falling from her eye freezes in the air into a small stone with four colours swirling inside. Grief and silence, breath steaming.
Bottom-left: a hidden cellar under a barn, lit by torches; four small iron cages with four cubs: one with ember-red fur heating its bars until they spark, one coating its bars with frost, one standing on a pile of stones it stacked, one with bristling fur crackling with tiny lightning; in the corner the smallest grey cub lies still with a broken arrow in its side; villagers coming down a ladder behind.
Bottom-right: inside a warm stone village house, an old midwife kneels beside a tiny wounded cub wrapped in cloth; a traveller's hand lays an old glowing relic on the wound and the relic's light fades as the cub breathes again; village children watch from the doorway, a bowl of milk on the floor. Tender and bittersweet.
```

## Grup 4: onuncu ahit ve Gece Kedileri'nin üç önemli anı (kare olur)

Oyunda: `hikaye_ah_on_ahit`, `hikaye_gk_kese`, `hikaye_gk_tebesir`, `hikaye_gk_son`.

```
A square 2x2 grid of four separate storybook illustrations, each panel square and complete on its own, separated by thin cream gaps, no text, no captions, no frames. Style for every panel: hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian setting.
Top-left: an open notebook on a wooden table, its blank page holding a single freshly drawn rune that glows faintly; beside it a small tear-shaped stone with four colours swirling inside; through the window behind, four snow leopard cubs (red, blue, brown, yellow-grey) play in the snow among juniper trees, and a grave marked with juniper branches stands on the ridge.
Top-right: night rooftops of a crowded stone trading town; a barefoot 11-year-old boy in a patched jacket leaps between roofs clutching a stolen coin purse; a hooded young woman in a black cloak waits by a chimney marked with a chalk cat paw.
Bottom-left: seen through a lit clerk's window at night: a neat 11-year-old girl with braided hair and inky fingers writes names in a big ledger by candlelight; outside on the windowsill the same street boy stares in, a broken piece of chalk falling from his hand. Betrayal, misunderstanding.
Bottom-right: morning sunlight over the town square; a band of ragged children walks openly in daylight for the first time, the hooded young woman singing at their front; on a chimney the street boy and the braided girl each draw a chalk cat paw side by side, smiling.
```

## Grup 5: Gece Kedileri (kare olur)

Oyunda: `hikaye_gk_sinav`, `hikaye_gk_ambar`, `hikaye_gk_tekir`, `hikaye_gk_yangin`.

```
A square 2x2 grid of four separate storybook illustrations, each panel square and complete on its own, separated by thin cream gaps, no text, no captions, no frames. Style for every panel: hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian stone trading town at night. Recurring characters: a barefoot 11-year-old street boy in a patched jacket with chalk in his pocket; a neat 11-year-old girl with braided hair and inky fingers; an old guild clerk with round spectacles.
Top-left: a dim guild warehouse office at night, its door left unlocked and slightly open, a heavy brass seal on the clerk's desk lit by moonlight; on the roof outside the window the boy and the girl whisper together.
Top-right: children carrying small sacks out of a guild granary at night into a poor lower district; the boy hands the first sack to the girl, who is teaching him to count on her fingers.
Bottom-left: the old clerk sits alone on a rooftop at night beside a chimney with a faded chalk cat paw, an old ledger on his knees, looking down at the warehouse whose door he has left open.
Bottom-right: an old chest opened in a dusty attic: soot-stained papers, a list of seven children's names, a small burnt wooden cat; faintly in the background, a memory of burning houses and the clerk, younger, carrying a child out of the smoke.
```

## Grup 6: Ardıçtepe, Gülbahar, çetele, gözyaşı taşı (kare olur)

Oyunda: `yer_ardictepe` (haritadaki yer resmi; 10. Ahd sahneleri bugün yayla resmini kullanıyor, gelince bunu kullanır),
`portre_gulbahar` (görevleri veren muhtar), `hikaye_gk_cetele`, `esya_annenin_gozyasi` (eşya; gelince Defter'e bağlarım).

```
A square 2x2 grid of four separate panels, each panel square and complete on its own, separated by thin cream gaps, no text, no captions, no frames. Style: hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highlands.
Top-left: a small mountain village of about fifteen low stone houses scattered among dark juniper trees on the far side of a high plateau, winter dusk, snow on roofs and paths, heavy wooden doors with iron bolts, straw-roofed barns with one larger barn at the village edge, a juniper ridge above, cold blue evening light, uneasy and quiet, not a single window lit.
Top-right: head-and-shoulders portrait, three-quarter view, of a stern but kind village headwoman in her late fifties, weathered face, grey hair under a dark wool headscarf tied at the nape, brown felt vest over a homespun dress, a heavy iron key ring at her belt, tired watchful eyes as if she has not slept well for a year, juniper trees and a stone house softly blurred behind her; keep the face in the middle of the panel.
Bottom-left: close-up of a wooden tally board covered in carved notches, held in a boy's dirty hands on a rooftop at dawn, a stub of chalk beside it.
Bottom-right: on a plain pure white background with no paper texture and no shadow: a single small tear-shaped stone, translucent like frozen water, with four coloured swirls turning inside (ember red, ice blue, earth brown, pale lightning yellow) and a faint inner glow, centered.
```

---

## Gelenlerin denetimi (istemle karşılaştırma)

| Görsel | Sonuç | Not |
|---|---|---|
| dusman_irbis | tam (2. çizim) | kor gözler, ensede ok, omuzda buz mavisi ve saçaklar, sırtta kor kırmızısı, kalçada taş kahvesi, kuyrukta şimşek ve duman. Yele ve kenarlarda kırağı sisi hafif kaldı |
| dusman_avcibasi, dusman_avci, dusman_koylu | tam | yay, sadak, bıçak, ip ve kanca, dirgen ve meşale hepsi var |
| esya_yavru_* (4) | tam | renkler, buz saçağı, taş, kıvılcım doğru |
| hikaye_ah_on_soylenti | tam | sırtta iki kor göz var; Hasan'ın keçe külahı ve çizgili aba portresiyle uyumlu |
| hikaye_ah_on_irbis | tam (2. çizim) | düşman resmiyle aynı işaretler, kor gözde yaş, ahır kapısına bakıyor; taş yerde |
| hikaye_ah_on_avci (1. deneme) | yanlıştı | beş yavru çizilmişti; hikâye metni de beş yavru diyordu, düzeltildi |
| hikaye_ah_on_kefaret | tam | |
| hikaye_ah_on_avci (3. deneme) | tam | dört kafes, dört yavru; kızıl demir kızdırıyor, mavi buzda, kahverengi taşta, en küçüğü Çakın kıvılcımlar içinde okla yaralı |
| hikaye_ah_on_ahit | tam | rün, dört renkli taş, pencereden dört yavru, sırtta mezar |
| hikaye_gk_kese | tam | |
| hikaye_gk_tebesir | tam | |
| hikaye_gk_son | tam | bacada iki değil bir pençe (küçük eksik) |
| hikaye_gk_sinav | tam | çocuklar damda değil pencere pervazında |
| hikaye_gk_ambar | tam | |
| hikaye_gk_tekir | tam | ambara değil defterine bakıyor |
| hikaye_gk_yangin | tam | sandığı Tekir açıyor (oyunda oyuncu açar); sahneyi bozmuyor |
| yer_ardictepe | tam | 10. Ahd'nin Ardıçtepe sahneleri artık bunu kullanır (söylenti yaylada kalır) |
| portre_gulbahar | tam | anahtar halkası değil iki anahtar |
| hikaye_gk_cetele | tam | tebeşir yanında değil elde |
| esya_annenin_gozyasi | tam | kadim eşya kartlarında parlamanın içinde gösterilir (`ui/art.ts` `relicPic`; resmi olan her kadim eşya böyle görünür) |

### Yeniden: `hikaye_ah_on_avci` (tek resim, kare)

Bunu tek resim olarak üret; `python3 tools/gorsel-bol.py <resim> hikaye_ah_on_avci` ile bölmeden yazarım.

```
A single square storybook illustration, no text, no frame. Hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette (ochre, sage, slate blue, rust), late medieval Anatolian highland village in winter.
A hidden cellar under a barn, lit by wall torches; villagers with pitchforks and torches coming down a wooden ladder behind. Exactly four small iron cages and exactly four snow leopard cubs, one cub per cage, no other animals: first cage, a cub with ember-red fur heating its bars until they spark; second cage, a pale ice-blue cub whose bars are coated in frost; third cage, a stocky brown cub standing on top of a small pile of stones it has stacked inside its cage; fourth cage, in the corner, the smallest cub, yellow-grey fur with faint sparks, lying still on its side with a broken arrow in its flank. Worry and urgency.
```

## İrbis Ana daha fantastik (yeniden)

İlk çizimde sıradan bir kar leoparı gibi duruyor. Aynı karakter tarifi iki resimde de kullanılır ki savaşta ve hikâyede aynı
yaratık görünsün. Yavrular (Grup 2) zaten anne tarifindeki dört elementi taşıyor.

### `dusman_irbis` (tek resim, kare, beyaz zemin)

`python3 tools/gorsel-bol.py <resim> dusman_irbis`

```
A single full-body creature drawing on a plain pure white background, side view facing LEFT, whole body visible and centered, no ground shadow, no text. Style: hand-drawn ink line art with watercolor wash, muted earthy palette with glowing accents, Anatolian folklore, storybook fantasy illustration.
Mother Irbis, an ancient mythical snow leopard spirit the size of a horse, called Karakoncolos by frightened villagers. Long silver-white fur that turns to drifting frost-mist at the edges, a thick mane of frosted fur around the neck and shoulders, an extremely long tail that fades into swirling snow and smoke at the tip. Her rosettes are not ordinary spots but faint glowing rune-like markings in four colours: ember red along the back, ice blue on the shoulders with small icicles hanging from the fur, earth brown on the haunches like veins of stone, pale yellow lightning crackling along the tail. Eyes glowing like two embers. A broken hunter's arrow lodged in the nape of her neck. She limps slightly on the right forefoot. Gaunt and tired from searching, mouth closed, majestic and sorrowful rather than monstrous.
```

### `hikaye_ah_on_irbis` (tek resim, kare)

`python3 tools/gorsel-bol.py <resim> hikaye_ah_on_irbis`

```
A single square storybook illustration, no text, no frame. Hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture, muted earthy palette with glowing accents, Anatolian highland village in winter at night, folklore fantasy.
A snowy village lane beside a barn door. Mother Irbis, an ancient mythical snow leopard spirit the size of a horse, lies dying on the snow: long silver-white fur fading into frost-mist at the edges, a frosted mane, a very long tail dissolving into swirling snow, faint glowing rune-like markings in four colours (ember red, ice blue, earth brown, pale lightning yellow) dimming on her coat, a broken arrow in the nape of her neck. Her ember eyes are turned toward the barn door. Villagers with torches and pitchforks stand in a half circle, nobody striking. A single tear falling from her eye freezes in the air into a small stone with four colours swirling inside. Grief and silence, breath steaming.
```

## Benim tarafım (resim gelince)

1. `python3 tools/gorsel-bol.py <resim> <grup> --kuru` ile ölçüleri denerim, sonra `--kuru` olmadan yazarım.
2. `tests/art.test.ts` adları denetler; Grup 2 ve taş için Defter'e küçük bir bağlantı eklerim.
3. Bölünen parçalardan biri kötü çıkarsa o tek görseli ayrı istemle isterim.
