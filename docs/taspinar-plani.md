# Taşpınar planı: yavaş açılış, tanışma ve dostluk (Cilt 1, Bölüm 1 yeniden kurulur)

İstek (oyuncu): Taşpınar'a gelince herkesi tanıyacağız, köyü gezeceğiz. En az 15 gün ve 25 görev; günde 1–2 görev. Yardım ettikçe dostluk pekişir; ustalar tanınırlık arttıkça indirim, en sonda bedava ders verir. Büyü gücü gün 11 ya da 17. görevde keşfedilir. Herkesin bir karakteri var; büyüyü keşfedince bazılarının ilgisi düşer, sağladıkları avantaj azalır ya da biter. Barikat kurmayı öğrenmeden barikat oyunu açılmaz; barikat çivili olur, değenler can kaybeder; erken kurtlar zayıf, giderek güçlenir.

## Kararlar
- **Görev sayısı:** Bölüm 1 sekiz görevden 25 göreve çıkar. Büyü keşfi (İlk kıvılcım) 17. görevdir ve en erken 11. günde olur. Toplam görev 32'den yaklaşık 49'a çıkar; güç ve zorluk eğrisi (`engine/curve.ts`) yeniden ölçeklenir.
- **Tempo:** Günde en çok 2 görev. İlk 16 görev büyüsüzdür: yardım, tanışma, çalışma, ilk barikat. "Zorla yapabilme" hissi buradan gelir.
- **Dostluk:** Kişi başına 0–10 dostluk; yardım görevi artırır. Eşikler 3, 6, 10: ders ücreti %25 ve %50 iner, 10'da bedava. Mevcut `minRep` ve `fee` kuralının yerini alır.
- **Karakter:** Her köylünün huyu, sözleri ve görev zinciri vardır (kısa sahneler, düz üslup).
- **Büyü tepkisi:** Keşiften sonra her kişi büyüye tepki verir: Esme korkar (muhtar kolaylığı biter), Kemal çırağa güvenmez (indirim kalkar), Nuri ilgilenir (dostluk artar), Zehra temkinli, Hasan sadık.
- **Barikat kilidi:** Barikat savaş modu, "Barikat kur" öğretici görevi bitene dek açılmaz.
- **Çivili barikat:** Çivi yükseltmesi; barikata değen düşman her temasta can kaybeder. Kural tek yerde durur, barikat olan sahnelerde aynı çalışır (kuşatma, nöbet, harabe kapısı).
- **Erken kurtlar:** İlk görevlerde zayıf, görevle birlikte güçlenir (`zorlukOlcek`).

## Fazlar
- T0 Zemin: 25 görevli Taşpınar listesi, gün sınırı, eğri yeniden ölçek.
- T1 Tanışma: köylüler, karakterler, tanışma sahneleri, görev zincirleri.
- T2 Dostluk ve ustalar: dostluk puanı, indirim ve bedava ders.
- T3 Büyü keşfi 17. görevde: koşullar ve sahne.
- T4 Keşfin bedeli: ilgi düşmesi, avantaj kaybı.
- T5 Barikat kilidi ve öğretici görev.
- T6 Çivili barikat.
- T7 Zayıf başlayan kurtlar.
- T8 Dengeleme: bot ölçümü, testler.
- T9 Tek yayın.

## Durum (hepsi tek yayında)
- **T0 Zemin ✓** Bölüm 1 = 25 görev, toplam 49. `content/taspinar.ts` (3 yeni köylü, 11 tanışma görevi, görev/taş günleri), günde en çok 2 görev: görevlerde ve taşlarda `gun` ("yarın gel"; Sıradaki adım "Uyu"). `engine/curve.ts` `egriNo` yeni numarayı eski 32'lik tabloya çevirir.
- **T1 Tanışma ✓** `content/taspinar-sahne.ts`: her görev kısa sahne; Fadime, Ömer, Veli, Kemal, Nuri, Zehra, Hasan, Esme, Elif.
- **T2 Dostluk ✓** `engine/dostluk.ts`: görev +2 (hayati +3, tekrarlı +0,5), günlük istek +1; eşikler 3/6/10 → ders ücreti %75/%50/bedava.
- **T3 Büyü keşfi ✓** Annenin yaprağı Zehra'dan gelir ama okunmaz; gece ağılda (G16) ısıyla açılır (Ateş çalışılabilir). İlk kıvılcım G17, en erken 11. gün, tanışma görevleri bitmeden olmaz.
- **T4 Keşfin bedeli ✓** `BUYU_TEPKI`: Esme, Fadime, Veli korkar (görev parası yarıya, dostluk yarı hızlı); Kemal uzaklaşır (ders indirimi kalkar); Nuri ilgilenir (dostluk ×1,5); Hasan, Ömer sadık; Zehra temkinli. Defter'de kişinin altında yazar.
- **T5 Barikat kilidi ✓** `encounter.ts` `barikatAcik`: "İlk barikat" (G15, Veli) öncesi barikat modu, Ağıl gecesi ve nöbet kapalı. Eski kayıt: kıvılcımı geçenler tanışmayı yapmış sayılır (migrate).
- **T6 Çivili barikat ✓** `engineering.ts` `civiHasar`/`CIVI_ARALIK`: değen düşman 0,8 sn'de bir çivi hasarı alır (kuşatma ve nöbet; seviye arttıkça sertleşir).
- **T7 Zayıf kurtlar ✓** `curve.ts` `erkenCarpan`: G1'de canın %85'i, G17'de tam. (Başlangıç zorluğu kuralı yüzünden fazla düşürülmedi.)
- **T8 Dengeleme ✓** testler yeşil; tam akış testi (`tests/taspinar.test.ts`): 16 günde Bölüm 1 biter.

**Güncelleme (oyuncu kararı):** Gün sayısı kuralı kaldırıldı. Görev sayısı (25) ve sırası kalır; günler enerji bitince uyumakla kendiliğinden geçer. Görevlerde ve taşlarda `gun` kilidi, "Yarın" satırı ve gün sınırı yok.
