// İlk girişte kısa öğütler: barikat, gizlenme, harabe ve Ölçer işi. Sayfa sayfa gösterilir, bir kez.
// Kim söylüyor, hangi portreyle. Savaştaki adım adım dersler (Hasan, Zehra) engine/coach.ts içinde.
import { _t } from "../i18n";
export interface Guide { who: string; portrait?: string; title: string; steps: string[] }
export const GUIDES: Record<"barikat" | "gizlenme" | "harabe" | "olcer" | "nobet" | "mangala", Guide> = {
  nobet: { who: _t("Hasan"), portrait: "portre_hasan", title: _t("Sonsuz nöbet"), steps: [
    _t("Kulenin tepesindesin. Menzile gireni yayla kendiliğinden vurursun; yayın yoksa yalnız yanına geleni."),
    _t("Düşenlerden kırıntı toplanır. Alttan hasarı, hızı, canı, menzili yükselt. Hepsi yalnız bu nöbet için."),
    _t("Defter sayfası dolunca üç karttan birini seç: çift ok, ateşli ok, Karabaş… Gece biter, kartlar sende kalmaz."),
    _t("Her beşinci dalgada bir lider ve bir kese gelir. Kalan, ne kadar dayandığın: rekorun. Okun ve refleksin de gelişir."),
    _t("Büyü için \"Büyü çiz\": çizerken ve hedefe dokunana kadar zaman durur."),
  ] },
  barikat: { who: _t("Hasan"), portrait: "portre_hasan", title: _t("Barikat gecesi"), steps: [
    _t("Dalga dalga gelecekler. Önce barikat: parmağını haritada sürükle, kısa bir çit kurarsın. Kazığın sınırlı."),
    _t("Çiti yolun ağzına kur. Kurt etrafından dolanmaya çalışır; dolandıkça sana vakit kalır."),
    _t("Savaş başlayınca: yayın varsa kendinden geriye çek, bırak. Yanına geleni kılıcınla kendin vurursun."),
    _t("Büyü için \"Büyü çiz\": diziyi aklından çiz, sonra hedefe dokun. Her büyü kullanıldıktan sonra dolmayı bekler."),
  ] },
  gizlenme: { who: _t("Hasan"), portrait: "portre_hasan", title: _t("Gizlenmek"), steps: [
    _t("Parmağını basılı tut: oraya sinsice yürürsün. Bırakınca durursun."),
    _t("Sarı koniler bakışlardır. Kurdun kokusu rüzgârla uzar: rüzgâra karşı yürü, çalının içinden geç."),
    _t("Kuşku çubuğu dolarsa görülürsün. Taş at: dokunduğun yere düşer, bakışlar oraya döner."),
    _t("Pusu yerine fark edilmeden varırsan savaş bir kurdun dibinde başlar; ilk vuruşun iki kat."),
  ] },
  harabe: { who: _t("Hasan"), portrait: "portre_hasan", title: _t("Harabeye girmeden"), steps: [
    _t("Sol alttaki çubukla yürürsün; merdivenin dibindeyken yukarı ya da aşağı it."),
    _t("Sandığa, rafa yaklaşınca \"Ara\" çıkar. Aramak vakit ister; bulduğun çantana girer, çantan sınırlı."),
    _t("Bekçiler uyur. Biri seni fark ederse ötekileri çağırır ve baskın sayacı başlar. Sessiz ol, çabuk ol."),
    _t("Odalar arası kapılar sen geçince kapanır; gelenler onu kırmaya çalışır. Kapının önünde durup \"Güçlendir\"e bas: her seferinde 200 dayanıklılık, en çok 2000."),
    _t("Atılmak için sağ alttaki alanda sağa ya da sola sürükle: sırasında vurulmazsın ama 3 soluk hakkın var, her biri ~5 sn'de dolar. Kırmızı \"!\" görünce at."),
    _t("Sağ alttaki düğmeler hep açık: büyüler, ok ve tuzak. Büyü ve oku yan ve yukarı çekip bırakırsan atış açılı gider; düz çekersen düz gider."),
    _t("Baskın sayacı hazırlık süresidir: nereden geleceği ekranda yazar. Kapıyı güçlendir, tuzak kur, yağ dök; az can kaybedersen \"Temiz savunma\" ödülü alırsın."),
    _t("Kurtlar aynı değil: yırtıcı uzaktan sıçrar, ağır kurt geç ama sert vurur, kalın postluya büyü iyi işler. Başındaki \"!\" işaretini görünce atıl."),
    _t("Odadaki fıçılara ve avizeye bak, ok ya da büyüyle vur: barut patlar, yağ kaydırır ve yanar, çamur yavaşlatır, su ıslatır. Avizeyi yukarı açılı atışla düşür."),
    _t("Üç kurt sürüdür, en güçlüsü alfa: onu devirirsen sürü dağılır. Kurt yanan yağa girmez. Sıradaki kurt arkana atlayabilir; sırtını duvara ver."),
    _t("Çıkış zemin katın solunda. Sayaç azalınca çık; ölürsen çantan düştüğün yerde kalır."),
  ] },
  olcer: { who: _t("Annemin defteri"), portrait: "portre_anne", title: _t("Ölçer işi"), steps: [
    _t("Isı kaybolmaz, bir yerden bir yere gider. Önce ısıyı alacağın yere, sonra yolla bağlı komşusuna dokun: bir birim taşınır."),
    _t("Bazı yerlerin ısısı görünmez. \"Ölç\" ile önce bak; ölçmeden boş yerden taşımaya kalkarsan hamlen boşa gider."),
    _t("Hamlen de ölçümün de sınırlı. Hesabı önce kafanda yap, sonra taşı."),
  ] },
  mangala: { who: _t("Mangala"), title: _t("Taş ve kuyu"), steps: [
    _t("Alt sıradaki altı kuyu senin, sağdaki uzun kuyu hazinen. Bir kuyuna dokun: taşlar saat yönünün tersine birer birer düşer."),
    _t("Son taşı hazinene düşürürsen bir daha oynarsın. Rakibin kuyusunu çift yaparsan hepsini alırsın."),
    _t("Her rakibin bir huyu var: kimi aceleci, kimi açgözlü, kimi tuzak kurar. Ona göre oyna."),
  ] },
};
