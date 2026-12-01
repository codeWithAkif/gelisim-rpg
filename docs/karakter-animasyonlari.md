# Ana karakter animasyonları: liste ve görsel istemleri (promptlar)

Amaç: ana karakter durduğu yerde bile hareketli olsun; oyundaki bütün durumların (durma, yürüme, savaş, büyü, harabe, günlük işler, hikâye) kendi animasyonu olsun. Bu belge hangi animasyonların gerektiğini ve her biri için görsel üretim istemini (Gemini ya da başka bir araç) içerir. Henüz kodlama yok; kod tarafı notları en altta.

## Sayfa biçimi (mevcut sistemle aynı)
- Her animasyon **2×2 kareli tek bir sayfa** (4 kare, soldan sağa, yukarıdan aşağıya). Dosya: `src/assets/art/anim_kahraman_<kimlik>.webp`.
- Karakter **sola bakar** (oyun sağa bakarken yansıtır). Her karede tam boy, aynı ölçek, ayaklar aynı zemin çizgisinde, hücrede ortalı.
- Kesme aracı: `tools/kare-sayfasi.py` (arka plan temizleme dahil). Mevcut sayfalar: `yuru`, `yay`, `buyu`, `ara`, `tirman` ve durağan pozlar `poz_kahraman_durus`, `poz_kahraman_vurus`, `poz_kahraman_savunma`.

## Ana istem (her sayfada başına eklenir)
Referans olarak `anim_kahraman_yuru.webp` ya da `poz_kahraman_durus.webp` eklenir.

> Use the attached reference image as the exact character: a young man in his early twenties, messy short brown hair, a sleeveless hooded brown-grey wool tunic over a cream linen long-sleeved shirt, a brown leather belt with a small pouch, linen leg wraps over earth-colored trousers, worn leather shoes, a burlap sack carried on his back. Hand-painted watercolor and fine ink linework, muted earthy colors, exactly the same illustration style as the reference. Create ONE 2x2 sprite sheet (4 frames, read left-to-right then top-to-bottom) of this SAME character performing the animation described below. Every frame: full body visible, same scale, same camera distance, side view facing left unless stated, feet on the same imaginary ground line, character centered in its cell with equal margins. Plain solid pure white background everywhere: no checkerboard, no paper texture, no shadows, no ground, no text, no labels, no borders, no extra characters. The four frames must read as a smooth sequence.

Her sayfa için aşağıdaki "KARELER" satırı bu metnin sonuna eklenir.

**Üretim ipuçları:** önce 2 sayfa dene (örneğin `durus_nefes`, `kos`) ve karakterin tutarlılığına bak; her istemde referans görseli yeniden ekle; çıktı çok büyükse küçültmek sorun değil. Sahte şeffaf zemin (damalı) çıkarsa istemin sonuna "solid flat white, not transparent" ekle.

## Öncelik
**P1 = ilk yapılacaklar (19 sayfa), P2 = sonra (23), P3 = en son (17); toplam 59 yeni sayfa** (mevcut 5 sayfa ve 3 poz dışında). Aşağıdaki liste kimlik, kullanım yeri, tür (döngü / tek seferlik) ve KARELER içeriyor.

---

## A. Durma (rastgele döngü; ayakta dururken sırayla oynar)

| Kimlik | Öncelik | Kullanım |
|---|---|---|
| `durus_nefes` | P1 | Her durma anının temeli, sürekli döngü |
| `durus_bak` | P1 | Etrafa bakınma |
| `durus_agirlik` | P1 | Ağırlık verme, asayla yere vurma |
| `durus_defter` | P1 | Annenin defterini açıp okuma (hikâye teması) |
| `durus_isit` | P1 | Soğukta ellerine üfleme (kış) |
| `durus_sirt` | P2 | Sırt çantasını düzeltme |
| `durus_esne` | P2 | Uzun beklemede esneme |
| `durus_tetik` | P2 | Harabede ve düşman yakınken tetikte duruş |
| `durus_yorgun` | P2 | Enerji düşükken ellerini dizine koyup soluma |
| `durus_dinle` | P3 | Sis ve ses sahnelerinde dinleme |

KARELER:
- **durus_nefes** (döngü): 1) standing relaxed, wooden staff in right hand, shoulders low; 2) inhales, chest and shoulders rise slightly, head lifts a little; 3) peak of the breath, shoulders highest; 4) exhales, shoulders drop, knees soften.
- **durus_bak** (döngü): 1) looking ahead; 2) turns head to look behind over the right shoulder; 3) head fully turned back, eyebrows raised; 4) turns head forward again.
- **durus_agirlik** (döngü): 1) weight on the left leg; 2) hips shift toward the right; 3) weight on the right leg, taps the bottom of the staff on the ground; 4) returns to a relaxed stance.
- **durus_defter** (tek seferlik): 1) pulls a small worn leather notebook from his belt with one hand; 2) holds it open in both hands at chest height, staff tucked under the arm, looking down; 3) flips a page, eyes reading; 4) closes the notebook and tucks it away.
- **durus_isit** (döngü): 1) shoulders hunched from the cold, hands in front; 2) both hands raised to the mouth, blowing a small faint cloud of breath; 3) rubbing palms together; 4) hands lowered, shoulders hunched.
- **durus_sirt** (tek seferlik): 1) hand reaches for the strap across his chest; 2) pulls the strap forward with a shoulder shrug; 3) hitches the sack higher with a small hop; 4) lowers his hand, relieved.
- **durus_esne** (tek seferlik): 1) lifts both arms; 2) stretches up and back, chest out; 3) mid-yawn, eyes closed; 4) arms down, shakes out his shoulders.
- **durus_tetik** (döngü): 1) slight crouch, weight forward, staff held across the body with both hands; 2) eyes glance sideways; 3) head turned toward a distant sound, body still; 4) back to the crouch.
- **durus_yorgun** (döngü): 1) bent forward with hands on knees; 2) chest heaves up; 3) wipes the forehead with a sleeve; 4) chest heaves down.
- **durus_dinle** (tek seferlik): 1) head tilts; 2) cups a hand behind the ear; 3) eyes closed, listening; 4) opens eyes, lowers the hand.

## B. Hareket

| Kimlik | Öncelik | Kullanım |
|---|---|---|
| `kos` | P1 | Koşu, harabede hızlı hareket, kaçma |
| `atil` | P1 | Atılma (harabe) |
| `geri_sic` | P1 | Kurttan geri çekilme (kaç) |
| `yan_sic` | P1 | Sıyrılma, vuruştan yana çekilme |
| `sinsi` | P2 | Gizlenme sahnesinde eğilip yürüme |
| `yorgun_yuru` | P2 | Enerji düşükken yavaş yürüme |
| `kapi_it` | P2 | Kapıyı omuzla itme |
| `kapi_ac` | P2 | Kapıyı elle açıp kapatma |
| `kapi_guclendir` | P2 | Kapıyı çekiç ve iple güçlendirme |

KARELER:
- **kos** (döngü): 1) run contact pose, leaning forward; 2) passing pose, one leg under the body; 3) airborne, both feet off the ground, arms pumping; 4) the other passing pose. The sack bounces, the staff is tucked behind the back.
- **atil** (tek seferlik): 1) coiled crouch, leaning back; 2) explosive launch, body stretched nearly horizontal, arms back; 3) low fast glide just above the ground; 4) landing in a skid, one hand touching the ground, recovering.
- **geri_sic** (tek seferlik): 1) crouch; 2) hops backward, feet off the ground, leaning back; 3) airborne peak, arms out for balance; 4) lands in a ready crouch.
- **yan_sic** (tek seferlik): 1) sees the strike coming, tense; 2) twists his torso sideways, leaning away; 3) body bent with one leg lifted, the danger passes; 4) regains his stance.
- **sinsi** (döngü): 1) low crouching step, left foot forward, head up scanning; 2) weight moves forward; 3) right foot forward; 4) weight moves forward. Staff held low in one hand.
- **yorgun_yuru** (döngü): slow heavy walk cycle, slumped shoulders, head low, using the staff as a support, 4 frames.
- **kapi_it** (tek seferlik): 1) approaches, lowers one shoulder; 2) leans forward pressing shoulder and hands against an invisible door; 3) full-body push, legs straining; 4) stumbles forward as it gives way. No door drawn.
- **kapi_ac** (tek seferlik): 1) reaches forward to an invisible door handle; 2) pulls it toward himself; 3) pushes it away; 4) lets go. No door drawn.
- **kapi_guclendir** (döngü): 1) kneeling, holding a coil of rope and a small hammer; 2) raises the hammer; 3) strikes down; 4) pulls the rope tight.

## C. Harabe işleri

| Kimlik | Öncelik | Kullanım |
|---|---|---|
| `ara` | var | Kutu arama (mevcut) |
| `tirman` | var | Merdiven (mevcut) |
| `egil_al` | P2 | Yerden eşya alma |
| `tuzak_kur` | P2 | Tuzak kurma |

KARELER:
- **egil_al** (tek seferlik): 1) spots an item, steps toward it; 2) bends his knees, reaching down; 3) picks up a small object; 4) stands holding it, about to put it in the sack.
- **tuzak_kur** (tek seferlik): 1) kneels; 2) sets a small iron spiked trap on the ground; 3) presses it down to arm it; 4) steps back, wary.

## D. Savaş

| Kimlik | Öncelik | Kullanım |
|---|---|---|
| `kilic_yatay` | P1 | Kılıçla yatay kesme |
| `yumruk` | P1 | Silahsız vuruş (harabede varsayılan) |
| `asa_vur` | P1 | Asayla vuruş |
| `calim` | P1 | Çalım at |
| `darbe` | P1 | Vurulunca sarsılma |
| `olum` | P1 | Ölüm |
| `iyiles` | P1 | Sargı bezi ve merhem kullanma |
| `kilic_dikey` | P2 | Kılıçla yukarıdan kesme |
| `sapla` | P2 | Kılıçla saplama |
| `yay_yukari` | P2 | Yukarı açıyla yay çekme |
| `yay_asagi` | P2 | Aşağı açıyla yay çekme |
| `savun` | P2 | Savunma (mevcut duruş pozunun animasyonu) |
| `yara_diz` | P2 | Canı azken yaralı duruş |
| `dus_kalk` | P2 | Yere düşüp kalkma |
| `yay` | var | Yay atışı (mevcut) |

KARELER:
- **kilic_yatay** (tek seferlik): 1) wind-up, short iron sword drawn back to the right side; 2) mid swing, torso rotating; 3) follow-through, the arc fully extended; 4) recovers to a guard.
- **yumruk** (tek seferlik): 1) fists raised in a guard; 2) torso twists, right fist pulled back; 3) punch fully extended; 4) recovers.
- **asa_vur** (tek seferlik): 1) staff raised behind both hands; 2) swings it down; 3) impact, staff nearly horizontal; 4) recovers.
- **calim** (tek seferlik): 1) steps left with a fake dip of the shoulder; 2) shifts weight right with a head fake; 3) spins around; 4) settles into a guarded stance.
- **darbe** (tek seferlik): 1) flinches; 2) knocked back, torso twisted; 3) staggers; 4) recovers his guard.
- **olum** (tek seferlik): 1) staggers; 2) drops to his knees; 3) falls forward onto the ground; 4) lies still.
- **iyiles** (tek seferlik): 1) pulls a roll of linen bandage from the pouch; 2) wraps it around his forearm; 3) ties the knot; 4) exhales in relief.
- **kilic_dikey** (tek seferlik): 1) sword raised overhead; 2) mid-descent; 3) impact, sword low; 4) recovers.
- **sapla** (tek seferlik): 1) pulls the sword back at the hip; 2) lunges forward; 3) full extension of the thrust; 4) recovers.
- **yay_yukari** (tek seferlik): 1) nocks an arrow, bow raised about 45 degrees upward; 2) draws the string; 3) full draw, aiming upward; 4) releases.
- **yay_asagi** (tek seferlik): same as above but aiming downward at about 45 degrees.
- **savun** (döngü): 1) raises the staff and forearm to guard; 2) braces his body; 3) absorbs an impact, leaning back; 4) steadies.
- **yara_diz** (döngü): 1) one knee down, hand pressed to his side; 2) grimacing, breathing hard; 3) pushes up using the staff; 4) stands unsteadily.
- **dus_kalk** (tek seferlik): 1) thrown backward off his feet; 2) lies on his back; 3) rolls onto hands and knees; 4) gets up.

## E. Büyü

| Kimlik | Öncelik | Kullanım |
|---|---|---|
| `buyu` | var | Büyü atma (mevcut) |
| `run_ciz` | P1 | Havada rün çizme |
| `buyu_firlat` | P1 | Büyüyü ileri fırlatma |
| `buyu_nisan` | P1 | Nişan alırken el kaldırma (döngü) |
| `buyu_duvar` | P2 | Yere avuç basarak duvar kurma |
| `buyu_kanal` | P2 | Ortak ritüel, kollar açık |
| `buyu_sok` | P2 | Borçlu büyünün geri tepmesi |
| `dovme_yaz` | P2 | Dövme yaptırma |
| `defter_yaz` | P2 | Rün stüdyosu: deftere yazma |
| `isit_cocuk` | P3 | Bölüm 1: çocuğu ısıtma sahnesi |

KARELER:
- **run_ciz** (tek seferlik): 1) raises the right hand with index and middle finger extended; 2) traces a curve in the air with a faint glowing ink line; 3) traces an angular stroke, more faint ink lines hang in the air; 4) completes the rune, hand at the end of the stroke.
- **buyu_firlat** (tek seferlik): 1) both hands cupped at the chest gathering a faint warm glow; 2) pulls the right hand back; 3) thrusts the open palm forward, arm fully extended; 4) follow-through, hand open.
- **buyu_nisan** (döngü): 1) raises the left hand with the palm forward as an aim; 2) the right hand ready near the chest; 3) holds focus, eyes narrowed; 4) a tiny steady sway.
- **buyu_duvar** (tek seferlik): 1) crouches; 2) both palms pointed down toward the ground; 3) pushes down with force, a little dust; 4) stands up.
- **buyu_kanal** (döngü): 1) arms rise to the sides; 2) arms wide open, head tilted up; 3) holds the pose trembling; 4) lowers his arms slowly.
- **buyu_sok** (tek seferlik): 1) hands thrust forward in a cast; 2) sudden recoil, hair and clothes whipped by a gust; 3) stumbles back clutching his chest; 4) coughs, breathing hard.
- **dovme_yaz** (tek seferlik): seated on a low stool, left sleeve rolled up, arm resting on his knee, no other person drawn. 1) holds the arm out; 2) grimaces, faint lines appear on the forearm; 3) holds still; 4) inspects the new mark on his forearm.
- **defter_yaz** (döngü): seated on the ground with the notebook on his knee. 1) writes with a charcoal stick; 2) pauses, thinking; 3) writes eagerly; 4) looks up.
- **isit_cocuk** (tek seferlik): 1) kneels with arms open; 2) cups both hands in front of him; 3) holds them close with a faint warm glow; 4) relieved, a small tired smile.

## F. Günlük işler ve mini oyunlar (P3)

Kimlik, kullanım, KARELER:
- **odun** (döngü), odun kesme: 1) axe raised; 2) mid swing; 3) impact; 4) lifts the axe.
- **yuzme** (döngü), kulaç: side-view swimming cycle, 4 frames (right arm forward, pull, recover, left arm forward). No water drawn.
- **orsi** (döngü), örs ve çekiç: 1) hammer raised; 2) strikes down; 3) rebound; 4) lifts again.
- **ot_topla** (tek seferlik), ot ayıklama: 1) kneels; 2) plucks a plant; 3) inspects it; 4) puts it in a pouch.
- **dans** (döngü), adım: simple folk dance steps, 4 frames, light on his feet.
- **saz** (döngü), saz çalma: seated, plays a small saz, 4 frames of strumming.

## G. Hikâye ve duygu (P3)

- **mektup_oku** (tek seferlik): 1) unfolds a letter; 2) reads, brow furrowed; 3) lowers it slowly; 4) looks up, shaken.
- **dusun** (döngü): 1) hand on chin; 2) eyes look to the side; 3) taps his chin; 4) nods slowly.
- **korku** (tek seferlik): 1) startled; 2) steps back, hands raised; 3) pulls back further; 4) holds a defensive stance.
- **rahatla** (tek seferlik): 1) tension in the shoulders; 2) exhales; 3) shoulders drop, a small smile; 4) relaxed.
- **yas** (tek seferlik): 1) stands head bowed; 2) knees bend; 3) kneels, face covered by one hand; 4) stays still.
- **ocak_basi** (döngü): seated by a fire. 1) hands held toward the fire; 2) rubs palms; 3) leans forward; 4) leans back, relaxed.
- **uyu** (döngü): lying on his side, breathing; 1) chest low; 2) chest rising; 3) chest high; 4) chest falling.
- **ye_ic** (tek seferlik): 1) takes a piece of bread from the sack; 2) bites; 3) chews; 4) swallows.
- **kapi_cal** (tek seferlik): 1) raises a fist; 2) knocks; 3) knocks again; 4) waits.

---

## Kod tarafı notları (henüz yapılmayacak)
- **Durma durum makinesi:** `ui/anim.ts` içinde kahramanın durma durumu seçilir: rahatsa nefes ve rastgele ara animasyon (4–9 sn'de bir), soğuksa ısıtma, tetikteyse tetik duruş, yorgunsa yorgun duruş, yaralıysa yaralı. Hareket olunca yürüme ya da koşu. Hiçbir sayfa yoksa mevcut durağan poza ve yürüme sallanmasına düşer (şimdiki `gait`).
- **Geçişler:** bir animasyon bitince durmaya yumuşak dönüş (ilk kareye kısa geçiş) için kare süreleri ayarlanır; saldırı ve büyü animasyonları durma animasyonlarını keser.
- **Dövme ve kıyafet katmanları:** dövmeler her sayfayı yeniden üretmeden, kod tarafında gövde noktalarına bağlı parlayan çizgi katmanı olarak çizilir. Kışlık kürk ve yara sargısı için de aynı yol (ya da küçük ek sayfalar).
- **Dosya boyutu:** her sayfa yaklaşık 50 KB; 60 sayfa yaklaşık 3 MB. Web güncellemesiyle yüklenebilir, ses ve görsel yükleme akışı aynı.
- **Test:** `tests/art.test.ts` yeni `anim_kahraman_<kimlik>` adlarını kabul edecek şekilde genişletilir (kurt çeşitlerinde yapıldığı gibi).
