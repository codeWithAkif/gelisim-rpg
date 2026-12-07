// Her özellik oyunda ne işe yarar: çalışma ekranında ve Vücut sayfasında tek cümle. Config editöründe karşılığı yok.
// Yalnızca kodda gerçekten işleyen etkiler yazılır; hiçbir şeyi etkilemeyen özellik bunu açıkça söyler.
// Sıradaki açılış (şu seviyede şunu yaparsın) engine/thresholds.ts nextThreshold ile veriden gelir.
import { _t } from "../i18n";
export const ATTR_USE: Record<string, string> = {
  // fiziksel
  ust_govde: _t("Kılıç ve balta vuruşunu güçlendirir; barikatı sağlamlaştırır; harabede yakın dövüşü artırır."),
  bacak: _t("Yolculukta ve harabede daha hızlı yürürsün; kaçınmana katkı verir."),
  core: _t("Canını artırır (savaşta ve harabede); itme şansını yükseltir."),
  kavrama: _t("Harabede merdiveni daha çabuk çıkarsın; iki silahı birlikte kullanmayı kolaylaştırır."),
  kardiyo: _t("Canını artırır; yolculuğu hızlandırır; uzun ve ağır çalışmaları kaldırabilirsin."),
  nefes: _t("Harabede büyü daha çabuk dolar; yüzme çalışmasını ve büyü süresini belirler."),
  esneklik: _t("Kaçınma şansını artırır; harabede yürümeyi ve tırmanmayı hızlandırır."),
  refleks: _t("Kaçınma ve kritik şansını artırır; kaçınma ve saldırı oyunlarında doğru an penceresi genişler; nöbette atışı hızlandırır."),
  el_becerisi: _t("Barikat ve tuzakları sağlamlaştırır; harabede aramayı hızlandırır; el işlerini ve yapıları açar."),
  agri: _t("Canını artırır; harabede darbeye dayanırsın."),
  // algısal
  gorus: _t("Menzilli isabeti artırır; gece ve sisli havada daha uzağı görürsün; nöbette menzili uzatır."),
  cevresel: _t("Gizlenirken kuşkunun dolmasını yavaşlatır; kaçınmana katkı verir; harabede ilk baskına kalan süreyi uzatır."),
  isitme: _t("Gizlenirken kuşkunun dolmasını yavaşlatır; harabede ilk baskına kalan süreyi uzatır; etrafı ararken sesle bulunanları (baykuş gibi) kolaylaştırır."),
  koku: _t("Etrafı ararken kokuyla bulunanları kolaylaştırır: otlar ve mantarlar."),
  mekansal: _t("Menzilli isabeti ve büyünün isabetini artırır; gizlenirken kuşkunun dolmasını yavaşlatır."),
  // zihinsel
  odak: _t("Büyünün elinde dağılma şansını düşürür; büyü çizerken işaretleri tanımayı kolaylaştırır ve süreyi uzatır; harabede büyüyü üst üste salmanı sağlar."),
  hafiza: _t("Ezgi, ot ayıklama, satranç ve hitabet dersi gibi hafıza oyunlarını kolaylaştırır."),
  analiz: _t("Kritik şansını artırır; savaşta zayıf noktaları fark etmeni sağlar; harabede aramayı hızlandırır; yapıları güçlendirir."),
  taktik: _t("Barikat ve tuzak gibi yapıların seviyesini yükseltir."),
  irade: _t("Gizlenirken kuşkunun dolmasını yavaşlatır; yolculukta çıkan sınavlarda dayanma şansını artırır."),
  stres: _t("Yolculukta çıkan sınavlarda dayanma şansını artırır."),
  // sosyal
  hitabet: _t("Pazarda mallarını biraz daha iyi fiyata satarsın."),
  insan_okuma: _t("Pazarda mallarını biraz daha iyi fiyata satarsın."),
  gorgu: _t("İyi davranışların bölge halkının nezdinde daha çok yankılanır (güven ve itibar kazancı artar)."),
  aldatma: _t("Gizlenirken nöbetçilerin kuşkusu daha yavaş dolar."),
  // büyü
  mana: _t("Mana deposunu büyütür (10 + 1,5 × seviye); harabede büyünün vuruş gücünü artırır."),
  ates: _t("Ateş büyülerinin hasarını artırır ve sönme şansını düşürür; yeni ateş büyülerini açar."),
  su_buyu: _t("Su büyülerinin hasarını artırır ve sönme şansını düşürür; yeni su büyülerini açar."),
  toprak_buyu: _t("Toprak büyülerinin hasarını artırır ve sönme şansını düşürür; yeni toprak büyülerini açar."),
  hava_buyu: _t("Hava büyülerinin hasarını artırır ve sönme şansını düşürür; yeni hava büyülerini açar."),
  simsek_buyu: _t("Şimşek büyülerinin hasarını artırır ve sönme şansını düşürür; yeni şimşek büyülerini açar."),
  ayaz_buyu: _t("Ayaz büyülerinin hasarını artırır ve sönme şansını düşürür; yeni ayaz büyülerini açar."),
  // bilgi
  kilic: _t("Yakın dövüşte isabet ve kritik şansını artırır; harabede vuruşu güçlendirir."),
  okculuk: _t("Ok isabetini ve kritik şansını artırır; harabede sadağı büyütür; nöbette kulenin hasarını artırır."),
  anatomi_insan: _t("İnsanların zayıf noktalarını fark etmeni sağlar; kritik şansını artırır."),
  anatomi_hayvan: _t("Hayvanların (kurt gibi) zayıf noktalarını fark etmeni sağlar."),
  iz_surme: _t("Yolculukta pusuya ve sürprize daha az denk gelirsin."),
  ilk_yardim: _t("Sargı bezi ve merhem daha çok can verir; uykuda yaralar daha çabuk kapanır."),
  simya: _t("Otlardan yapılan ilaçlar (merhem) daha güçlü olur; 100. seviyede iki kat."),
  demircilik: _t("Silahı bilemek daha çok güç katar; 100. seviyede %25."),
};
export const attrUse = (id: string): string => ATTR_USE[id] ?? "";
