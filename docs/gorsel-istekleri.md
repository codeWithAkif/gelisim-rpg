# Görsel istekleri: Gece Kedileri, 10. Ahd (Sürüm 0.1.227)

Her görselin bir **dosya adı** (oyun onu bu adla arar), **boyutu** ve İngilizce **istemi** var (görsel üreticiler İngilizceyle
daha iyi sonuç veriyor). Üretip bana dosya adıyla gönder; `src/assets/art/`'a koyup webp'ye çeviririm.
Görseli olmayan yerde oyun bugün eskiz gösteriyor ya da görsel göstermiyor; hiçbiri oyunu bekletmiyor.

Öncelik: **1** hemen fark edilir · **2** güzelleştirir · **3** sonra bağlanır (kod işi gerekir).

## Ortak stil (her istemin sonuna ekle)

Mevcut görsellerle aynı olsun diye:

- **Yer ve hikâye sahneleri:** `Hand-drawn ink line art with soft watercolor wash on aged cream paper, visible paper texture and slightly ragged edges, muted earthy palette (ochre, sage, slate blue, rust), Anatolian highland village, late medieval, storybook illustration, no text, no border.`
- **Portre:** aynı stil, `head and shoulders, three-quarter view, soft village background blurred in watercolor, square composition, no text.`
- **Düşman (savaş):** `Full body, side view facing LEFT, ink line art with light watercolor, plain pure white background, no shadow on the ground, no text, centered, whole figure visible.`
  (Hayvanlar sola bakar, mevcut kurt gibi. Arka plan beyaz olsun, ben şeffaf yaparım.)
- **Eşya:** `Single object, ink line art with watercolor, plain pure white background, centered, no text.`

---

## 10. Ahd

### 1. `yer_ardictepe.webp`: Ardıçtepe (öncelik 1)
Boyut: 364×478 (dikey, 3:4). Haritada yerin resmi; 10. Ahd sahnelerinin hepsi şimdilik yayla resmini kullanıyor, bu gelince onu kullanacak.

> A small mountain village of about fifteen low stone houses scattered among dark juniper trees on the far side of a high
> plateau, winter dusk, snow on the roofs and paths, heavy wooden doors with iron bolts, a few barns with straw-covered
> roofs, one barn larger than the others at the edge of the village, a juniper-covered ridge above the houses, cold blue
> evening light, a quiet and uneasy mood, not a single window lit.

### 2. `portre_gulbahar.webp`: Muhtar Gülbahar (öncelik 1)
Boyut: 320×320. Ardıçtepe'nin muhtarı, görevleri veren kişi.

> Portrait of a stern but kind Anatolian village headwoman in her late fifties, weathered face, grey hair under a dark
> wool headscarf tied at the nape, thick brown felt vest over a homespun dress, a heavy iron key ring at her belt, tired
> watchful eyes as if she hasn't slept well for a year, juniper trees and a stone house in the background.

### 3. `dusman_irbis.webp`: Karakoncolos / İrbis Ana (öncelik 1)
Boyut: yaklaşık 640×420, beyaz zemin. Tekrar tekrar dövüşülen büyük düşman; köylü korkusuyla "canavar", aslında yorgun bir anne.

> A huge snow leopard–like mother predator the size of a horse, long thick tail, silver-grey fur with faint traces of four
> colours in the coat (ember red, ice blue, earth brown, pale yellow lightning), powerful but gaunt from searching, slightly
> limping on the right forefoot, a broken arrowhead stuck in the nape of the neck, eyes like two embers, mouth closed, the
> look is haste and grief rather than rage. Majestic and sad, not monstrous.

### 4. `dusman_avcibasi.webp`: Avcı Bayram (öncelik 2)
Boyut: yaklaşık 290×480, beyaz zemin.

> A broad-shouldered village hunter in his forties, short dark beard, fur-lined leather coat, a recurve bow drawn with an
> arrow nocked, quiver of arrows with the same broken-tip style, a skinning knife at the belt, hard and greedy expression.

### 5. `dusman_avci.webp`: Avcı (öncelik 2)
Boyut: yaklaşık 290×480, beyaz zemin.

> A young village hunter, wool cap, sheepskin vest, simple short bow held ready, nervous stance, plain homespun clothes,
> a coil of rope and an iron cage hook at the belt.

### 6. `dusman_koylu.webp`: Ardıçtepe köylüsü (öncelik 2)
Boyut: yaklaşık 290×480, beyaz zemin. Savaşta oyuncunun yanında (müttefik), aynı resim üç köylü için kullanılır.

> An Anatolian highland villager holding a wooden pitchfork and a burning torch, wool coat, felt boots, determined and a
> little frightened, ready to help.

### 7. `hikaye_ah_on_soylenti.webp`: Yaylanın öbür yanı (öncelik 2)
Boyut: 480×720 (dikey, 2:3). Aşama açılınca deftere gelen resim.

> Night on the plateau; an old shepherd in a felt cap (Hasan) and a young traveller stand by a small fire looking toward a
> dark ridge far away; on the ridge, barely visible, two ember-like eyes. Wind blowing the fire sideways.

### 8. `hikaye_ah_on_irbis.webp`: Annenin gözyaşı (öncelik 1)
Boyut: 480×720.

> In a snowy village lane at night, the great silver predator lies on the snow, head turned toward a barn door; villagers
> with torches and pitchforks stand in a half circle, nobody striking; a single tear falling from her eye freezes in the
> air into a small stone with four colours turning inside. Grief, silence, steam of breath.

### 9. `hikaye_ah_on_avci.webp`: Dört kafes (öncelik 1)
Boyut: 480×720.

> A hidden cellar under a barn lit by torches; four small iron cages with four cubs: one with glowing ember-red fur
> heating its bars until they spark, one coating its bars with frost, one standing on a little pile of stones it has
> stacked, one with bristling fur crackling with tiny lightning; in the corner the smallest cub lies still with a broken
> arrow in its side. Villagers coming down the ladder behind.

### 10. `hikaye_ah_on_kefaret.webp`: Kefaret (öncelik 2)
Boyut: 480×720.

> Inside a warm village house, an old midwife kneels by a tiny wounded cub wrapped in cloth; the traveller's hand lays an
> old glowing relic on the wound; the relic's light fades as the cub's breath returns. Children watching from the door,
> a bowl of milk on the floor. Tender, bittersweet.

### 11. `hikaye_ah_on_ahit.webp`: Onuncu ahit (öncelik 1)
Boyut: 480×720.

> An open notebook on a wooden table, a blank page with a single freshly drawn rune glowing faintly; beside it a small
> stone tear with four colours inside; behind, through the window, four cubs playing in the snow among junipers and a
> grave marked with juniper branches on the ridge.

### 12. `esya_annenin_gozyasi.webp`: Annenin gözyaşı (öncelik 3)
Boyut: 160×160, beyaz zemin.

> A small tear-shaped stone, translucent like frozen water, with four coloured swirls turning inside it (ember red, ice
> blue, earth brown, pale lightning yellow), a faint inner glow, resting on its own.

(Kadim eşyalar bugün resimle gösterilmiyor; bu ve aşağıdaki eşyalar gelince Defter'de göstermeyi bağlarım.)

### 13. `yavrular_sayfa.webp`: Dört yavru (öncelik 3)
Boyut: 640×640, 2×2, beyaz zemin. Defter → Ahitler'de yavruların büyüdüğünü göstermek için (gelince bağlarım).

> Four snow leopard cubs in a 2x2 grid, each a separate full-body drawing facing left: top-left Köz, ember-red fur with
> glowing paws; top-right Saçak, pale blue fur with tiny icicles on the whiskers; bottom-left Yamaç, brown stocky cub
> standing on a stone; bottom-right Çakın, yellow-grey bristling fur with small sparks. Cute but wild.

---

## Gece Kedileri

Dizinin sahneleri şimdilik Karaçam ve Lonca resimlerini kullanıyor. Aşama resimleri (480×720) deftere gelir.
Karakterler: **Fındık** (Aşağı mahalleli, 11-12 yaşında, yamalı ceket, cebinde tebeşir, çevik sokak çocuğu), **Nar**
(Yukarı mahalleli, aynı yaşta, temiz yünlü elbise, örgülü saç, mürekkepli parmaklar), **Sırma** (Kedilerin başı, genç kadın,
kara pelerin), **Tekir Usta** (Lonca kâtibi, yaşlı, gözlüklü, Nar'ın dedesi). Kedilerin işareti bacalara tebeşirle çizilen
kedi pençesi.

### 14. `hikaye_gk_kese.webp`: Gece Kedileri (öncelik 2)
> Night rooftops of a crowded stone trading town (Karaçam), a barefoot boy in a patched jacket (Fındık) leaping between
> roofs with a stolen coin purse, a hooded young woman (Sırma) waiting by a chimney marked with a chalk cat paw.

### 15. `hikaye_gk_sinav.webp`: Kedinin sınavı (öncelik 3)
> A dim guild warehouse office at night, an unlocked door slightly open, a heavy brass seal on a clerk's desk lit by
> moonlight; on the roof outside the window, two children whispering: a street boy and a neat girl with braided hair.

### 16. `hikaye_gk_ambar.webp`: Ambar gecesi (öncelik 3)
> Children of the Night Cats carrying sacks out of a guild granary at night into a poor lower district; the street boy
> hands the first small sack to the braided girl, who is teaching him to count on her fingers.

### 17. `hikaye_gk_cetele.webp`: Çentikler (öncelik 3)
> Close-up of a wooden tally board covered in carved notches, held by a boy's dirty hands on a rooftop at dawn, a piece of
> chalk beside it.

### 18. `hikaye_gk_tebesir.webp`: Kırık tebeşir (öncelik 1)
> Seen through a clerk's window at night: the braided girl writing names in a ledger by candlelight; outside on the
> windowsill the street boy stares in, a broken piece of chalk falling from his hand. Betrayal and misunderstanding.

### 19. `hikaye_gk_tekir.webp`: Damdaki ihtiyar (öncelik 2)
> An old clerk with spectacles (Tekir) sitting alone on a rooftop at night beside a chimney with a faded chalk cat paw,
> an old ledger on his knees, looking down at the guild warehouse whose door he has left open.

### 20. `hikaye_gk_yangin.webp`: İs Gecesi (öncelik 2)
> An old chest opened in a dusty attic: soot-stained papers, a list of seven children's names, a small burnt wooden cat;
> in the soft background, a faded memory of burning houses and an old man carrying a child out of the smoke.

### 21. `hikaye_gk_son.webp`: Gün ışığında (öncelik 1)
> Morning sunlight in the town square, the Night Cats walking in daylight for the first time, the hooded young woman
> singing; on a chimney the street boy and the braided girl each draw a chalk cat paw side by side, smiling.

---

## Gönderirken

- Dosya adını aynen kullan (`yer_ardictepe.png` olsa da olur, uzantıyı ben çeviririm).
- Düşman ve eşyada zemin düz beyaz olsun; gölge düşürmesin.
- Hareketli görsel (yavruların yürüyüşü gibi) istersen Gifer akışıyla gelir (`docs/gorsel-is-akisi.md`); bu liste durağan resimler.
