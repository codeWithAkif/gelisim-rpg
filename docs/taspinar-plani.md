# Taşpınar planı: yavaş açılış, tanışma ve dostluk (Cilt 1, Bölüm 1 yeniden kurulur)

İstek (oyuncu): Taşpınar'a gelince herkesi tanıyacağız, köyü gezeceğiz. En az 15 gün ve 25 görev; günde 1–2 görev. Yardım ettikçe dostluk pekişir; ustalar tanınırlık arttıkça indirim, en sonda bedava ders verir. Büyü gücü gün 11 ya da 17. görevde keşfedilir. Herkesin bir karakteri var; büyüyü keşfedince bazılarının ilgisi düşer, sağladıkları avantaj azalır ya da biter. Barikat kurmayı öğrenmeden barikat oyunu açılmaz; barikat çivili olur, değenler can kaybeder; erken kurtlar zayıf, giderek güçlenir.

## Kararlar
- **Görev sayısı:** Bölüm 1 sekiz görevden 25 göreve çıkar. Büyü keşfi (İlk kıvılcım) 17. görevdir ve en erken 11. günde olur. Toplam görev 32'den yaklaşık 49'a çıkar; güç ve zorluk eğrisi (`engine/curve.ts`) yeniden ölçeklenir.
- **Tempo:** Günde en çok 2 görev. İlk 16 görev büyüsüzdür: yardım, tanışma, çalışma, ilk barikat. "Zorla yapabilme" hissi buradan gelir.
- **Dostluk:** Kişi başına 0–10 dostluk; yardım görevi artırır. Eşikler 3, 6, 10: ders ücreti %25 ve %50 iner, 10'da bedava. Mevcut `minRep` ve `fee` kuralının yerini alır.
- **Karakter:** Her köylünün huyu, sözleri ve görev zinciri vardır (kısa sahneler, düz üslup).
- **Büyü tepkisi:** Keşiften sonra her kişi büyüye tepki verir: Ayşe korkar (muhtar kolaylığı biter), Kemal çırağa güvenmez (indirim kalkar), Nuri ilgilenir (dostluk artar), Zehra temkinli, Hasan sadık.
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
