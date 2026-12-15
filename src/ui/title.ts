// Açılış menüsü: devam et, yeni oyun (sıfırlama), ayarlar.
import { _t, DILLER, dilNe, yerel } from "../i18n";
import { dilSec } from "./settings";
import { art } from "./intro";
import { MOTTO } from "../content/scenes";
import { esc } from "./sketch";
import { settings, saveSettings, type Settings, type BoolSetting, type VolSetting } from "./settings";
import { sfx } from "./feel";
import { APP_VERSION, APK_URL, lastUpdateStatus, updateLog } from "../update";
import { currentBackup, decodeBackup, restoreBackup, type BackupInfo } from "../engine/save";
import { ZORLUKLAR, ZORLUK_SIRA, type Zorluk } from "../engine/zorluk";

export interface TitleOpts { hasSave: boolean; summary: string; onContinue: () => void; onNew: (z: Zorluk) => void; zorluk: Zorluk; onZorluk: (z: Zorluk) => void; onGece?: () => void; onDuello?: () => void; onKervan?: () => void; onDerin?: () => void }

export function showTitle(o: TitleOpts) {
  const el = document.createElement("div");
  el.className = "intro title-screen"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Ana menü"));
  document.body.appendChild(el);
  let view: "menu" | "ayarlar" | "sil" | "yedek" | "geri" | "mevsim" | "kisOnay" = "menu";
  let secilen: Zorluk = o.hasSave ? o.zorluk : "guz";
  let pending: BackupInfo | null = null; let restoreErr = ""; let copied = false;
  const chip = (group: keyof Settings, val: string, label: string) =>
    `<button class="choice ${settings()[group] === val ? "on" : ""}" data-set="${group}" data-val="${val}"><b>${label}</b></button>`;
  const toggle = (k: BoolSetting, title: string, desc: string) =>
    _t`<section class="sec"><h3>${title}</h3><div class="choices"><button class="choice ${settings()[k] ? "on" : ""}" data-bool="${k}" data-val="1"><b>Açık</b></button><button class="choice ${settings()[k] ? "" : "on"}" data-bool="${k}" data-val="0"><b>Kapalı</b></button></div><p class="muted tiny" style="margin:0">${desc}</p></section>`;
  // ses düzeyi: üç kanal ayrı ayrı (ui/feel.ts kanallar); kaydırırken anında duyulur
  const duzey = (k: VolSetting, ad: string) =>
    `<label class="ses-duzey"><span>${ad}</span><input type="range" min="0" max="100" step="5" value="${settings()[k]}" data-vol="${k}" aria-label="${ad}"><b>${settings()[k]}</b></label>`;
  // dil seçici: her dil kendi adıyla yazılır (dili bilmeyen de bulsun); seçince oyun yeniden yüklenir
  const diller = () => `<div class="choices lang-choices">${DILLER.map(d => `<button class="choice ${dilNe() === d.id ? "on" : ""}" data-dil="${d.id}" lang="${d.id}"><b>${esc(d.ad)}</b></button>`).join("")}</div>`;
  // mevsim (zorluk): dört kart; Güz bugünkü oyun (engine/zorluk.ts)
  const mevsimler = (act: string) => `<div class="choices mevsim-choices">${ZORLUK_SIRA.map(z => { const m = ZORLUKLAR[z]; return `<button class="choice ${secilen === z ? "on" : ""}" data-${act}="${z}"><b>${esc(m.ad)}</b><span class="tiny muted">${esc(m.not)}</span></button>`; }).join("")}</div>`;
  const render = () => {
    if (view === "menu") el.innerHTML = _t`<div class="intro-page title-page">
      <div class="intro-art">${art("defter")}</div>
      <h1 class="title-name">Gezgin Defteri</h1>
      <p class="intro-text muted" style="text-align:center">${esc(MOTTO)}</p>
      ${o.hasSave ? `<p class="hand blue" style="text-align:center;margin:0">${esc(o.summary)}</p>` : ""}
      <div class="title-buttons">
        ${o.hasSave ? _t`<button class="btn primary" data-x="continue">Devam et</button>${o.onGece ? _t`<button class="btn blue" data-x="gece">Sonsuz gece</button>` : ""}${o.onDuello ? _t`<button class="btn blue" data-x="duello">Rün düellosu</button>` : ""}${o.onKervan ? _t`<button class="btn blue" data-x="kervan">Kervan kaçışı</button>` : ""}${o.onDerin ? _t`<button class="btn blue" data-x="derin">Derin harabe</button>` : ""}<button class="btn" data-x="new">Yeni oyun</button>` : _t`<button class="btn primary" data-x="start">Oyuna başla</button>`}
        <button class="btn" data-x="settings">Ayarlar</button>
        ${o.hasSave ? _t`<button class="btn" data-x="backup">Kaydı yedekle</button>` : _t`<button class="btn" data-x="restore">Yedekten yükle</button>`}
      </div>
      ${(() => { const u = lastUpdateStatus(); return u ? _t`<p class="tiny ${u.ok ? "muted" : "red"}" style="text-align:center;margin:0">Güncelleme: ${esc(u.text)}</p>` : ""; })()}
      <div class="title-lang">${diller()}</div>
      <p class="muted tiny" style="text-align:center;margin-top:auto">Sürüm ${esc(APP_VERSION)}</p></div>`;
    if (view === "ayarlar") el.innerHTML = _t`<div class="intro-page">
      <h1>Ayarlar</h1>
      <section class="sec"><h3>Dil · Language</h3>${diller()}</section>
      ${o.hasSave ? _t`<section class="sec"><h3>Mevsim (bu kayıt)</h3>${mevsimler("mevsim")}<p class="muted tiny" style="margin:0">Yolun sertliği: kurtların gücü ve sayısı, açlık ve yorgunluk, mini oyunların payı, yenilince kaybettiğin. Güz, oyunun bilinen ayarı.</p></section>` : ""}
      <section class="sec"><h3>Savaş canlandırmaları</h3><div class="choices">
        ${chip("anim", "yavas", _t("Yavaş"))}${chip("anim", "normal", _t("Normal"))}${chip("anim", "hizli", _t("Hızlı"))}${chip("anim", "kapali", _t("Kapalı"))}</div>
        <p class="muted tiny" style="margin:0">Yürüme, saldırı, ateş topu ve hasar yazılarının hızı.</p></section>
      ${toggle("timing", _t("Savaşta parmak hareketleri"), _t("Kurdun üstünden kesik çekmek, kaçmak için kaydırmak, büyü işaretini çizmek, itmek için sürüklemek. Kapalıysa savaş eskisi gibi zar ile."))}
      ${toggle("sound", _t("Ses efektleri"), _t("Vuruş, adım, kâğıt hışırtısı."))}
      ${toggle("ambient", _t("Ortam sesi"), _t("Gerçek doğa kayıtları: yaylada rüzgâr ve koyun çanları, derede su, çarşıda kalabalık; gece cırcırböcekleri."))}
      ${toggle("music", _t("Müzik"), _t("Bölge müzikleri (eklendikçe)."))}
      <section class="sec"><h3>${_t("Ses düzeyi")}</h3>${duzey("volEfekt", _t("Efektler"))}${duzey("volOrtam", _t("Ortam sesi"))}${duzey("volMuzik", _t("Müzik"))}<p class="muted tiny" style="margin:0">${_t("Canın azalınca kalbin duyulur, dünya boğuklaşır.")}</p></section>
      ${toggle("haptic", _t("Titreşim"), _t("Vuruşta, kritikte ve yaralanınca."))}
      ${toggle("rotate", _t("Harabede ekranı yana çevir"), _t("Harabeye girince ekran kendiliğinden yana döner (geniş görünüm); çıkınca yeniden dikey olur. Kapalıysa dikey kalır."))}
      ${toggle("notify", _t("Bildirimler"), _t("Çalışma bitince telefona haber ver."))}
      <section class="sec"><h3>Yazı boyutu</h3><div class="choices">${chip("text", "normal", _t("Normal"))}${chip("text", "buyuk", _t("Büyük"))}</div></section>
      <p class="muted tiny">Ayarlar kaydından ayrı tutulur; yeni oyuna başlamak ayarları silmez.</p>
      <section class="sec"><h3>Kayıt yedeği</h3>
        <p class="muted tiny" style="margin:0">Uygulamayı silersen kaydın da silinir. Önce yedek kodunu al ve bir yere (not, WhatsApp'ta kendine mesaj) yapıştır; yeniden kurunca geri yükle.</p>
        <div class="row"><button class="btn small" data-x="backup" ${o.hasSave ? "" : "disabled"}>Yedek kodu al</button><button class="btn small" data-x="restore">Yedekten yükle</button></div></section>
      <section class="sec"><h3>Güncelleme</h3>${(() => { const u = lastUpdateStatus(); return u ? `<p class="${u.ok ? "" : "red"}" style="margin:0">${esc(u.text)}</p><p class="muted tiny" style="margin:0">${new Date(u.at).toLocaleString(yerel())}</p>` : _t`<p class="muted" style="margin:0">Henüz denetlenmedi.</p>`; })()}
        <details class="update-log"><summary class="tiny muted">Güncelleme günlüğü (sorun olursa bunun ekran görüntüsünü gönder)</summary>
          ${updateLog().map(l => `<div class="tiny"><span class="muted">${new Date(l.at).toLocaleString(yerel(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> ${esc(l.text)}</div>`).join("") || _t`<div class="tiny muted">Henüz kayıt yok.</div>`}</details>
        <div class="row"><button class="btn small" data-x="check">Güncellemeleri denetle</button><a class="btn small" href="${APK_URL}">Son APK'yı indir</a></div>
        <p class="muted tiny" style="margin:0">APK'yı kurarken eski uygulamayı <b>silme</b>; üstüne kur. Böylece kaydın yerinde kalır.</p></section>
      <div class="intro-foot"><span class="muted tiny">Sürüm ${esc(APP_VERSION)}</span><button class="btn primary" data-x="back">Geri</button></div></div>`;
    if (view === "yedek") { const code = currentBackup() ?? ""; el.innerHTML = _t`<div class="intro-page">
      <h1>Yedek kodu</h1>
      <p class="intro-text">Bu kod kaydının tamamı. Kopyala ve güvenli bir yere yapıştır. Uygulamayı yeniden kurarsan "Yedekten yükle" ile geri getirirsin.</p>
      <textarea id="backupCode" class="backup-code" readonly>${esc(code)}</textarea>
      <p class="hand ${copied ? "green" : "muted"}" style="margin:0">${copied ? _t("Kopyalandı. Şimdi bir yere yapıştır.") : `${(code.length / 1024).toFixed(1)} KB`}</p>
      <div class="intro-foot"><button class="btn" data-x="back">Geri</button><button class="btn primary" data-x="copy">Kopyala</button></div></div>`; }
    if (view === "geri") el.innerHTML = _t`<div class="intro-page">
      <h1>Yedekten yükle</h1>
      <p class="intro-text">Daha önce aldığın yedek kodunu aşağıya yapıştır.</p>
      <textarea id="restoreCode" class="backup-code" placeholder="GD1:..."></textarea>
      ${restoreErr ? `<p class="red" style="margin:0">${esc(restoreErr)}</p>` : ""}
      ${pending ? _t`<p class="hand blue" style="margin:0">${esc(pending.name)} · Gün ${pending.day}. ${o.hasSave ? _t("Şu anki kaydın bununla değişecek.") : ""}</p>` : ""}
      <div class="intro-foot"><button class="btn" data-x="${o.hasSave ? "settings" : "back"}">Geri</button>${pending ? _t`<button class="btn primary" data-x="doRestore">Yükle ve başla</button>` : _t`<button class="btn primary" data-x="check-code">Kontrol et</button>`}</div></div>`;
    if (view === "mevsim") el.innerHTML = _t`<div class="intro-page">
      <h1>Hangi mevsimde yola çıkıyorsun?</h1>
      <p class="intro-text">Mevsim yolun sertliğidir: kurtların gücü, açlık ve yorgunluk, yenilince ne kaybettiğin. Hikâye ve ödüller hepsinde aynı. Sonra Ayarlar'dan değiştirebilirsin.</p>
      ${mevsimler("yeni")}
      <div class="intro-foot"><button class="btn" data-x="back">Geri</button><button class="btn primary" data-x="go-new">Yola çık</button></div></div>`;
    if (view === "kisOnay") el.innerHTML = _t`<div class="intro-page">
      <h1>Kış'a mı geçiyorsun?</h1>
      <p class="intro-text">Kurtlar daha sert ısırır, daha çok gelir; açlık ve yorgunluk daha çabuk basar. Bu kayıt Kış'ta sürer; istersen sonra yine değiştirirsin.</p>
      <div class="intro-foot"><button class="btn" data-x="settings">Vazgeç</button><button class="btn red" data-x="kis-ok">Kış olsun</button></div></div>`;
    if (view === "sil") el.innerHTML = _t`<div class="intro-page">
      <h1>Yeni oyun</h1>
      <p class="intro-text">Bu defterdeki her şey silinecek: gelişimin, tanıdıkların, eşyaların ve hikâyede geldiğin yer.</p>
      <p class="hand red">${esc(o.summary)}</p>
      <div class="intro-foot"><button class="btn" data-x="back">Vazgeç</button><button class="btn red" data-x="wipe">Sil ve baştan başla</button></div></div>`;
  };
  el.addEventListener("input", e => {
    const r = (e.target as HTMLElement).closest<HTMLInputElement>("input[data-vol]"); if (!r) return;
    saveSettings({ ...settings(), [r.dataset.vol!]: +r.value }); const b = r.parentElement?.querySelector("b"); if (b) b.textContent = r.value;
  });
  el.addEventListener("change", e => {
    const r = (e.target as HTMLElement).closest<HTMLInputElement>("input[data-vol]"); if (!r) return;
    if (r.dataset.vol === "volEfekt") sfx("hit");   // bıraktığında efekt düzeyini duy
  });
  el.addEventListener("click", e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.yeni) { secilen = b.dataset.yeni as Zorluk; sfx("tap"); render(); return; }
    if (b.dataset.mevsim) { const z = b.dataset.mevsim as Zorluk; secilen = z; if (z === "kis" && o.zorluk !== "kis") { view = "kisOnay"; render(); return; } o.zorluk = z; o.onZorluk(z); sfx("tap"); render(); return; }
    if (b.dataset.dil) { if (b.dataset.dil !== dilNe()) dilSec(b.dataset.dil); return; }
    if (b.dataset.set) { saveSettings({ ...settings(), [b.dataset.set]: b.dataset.val } as Settings); render(); return; }
    if (b.dataset.bool) { saveSettings({ ...settings(), [b.dataset.bool]: b.dataset.val === "1" }); sfx("tap"); render(); return; }
    switch (b.dataset.x) {
      case "continue": el.remove(); o.onContinue(); return;
      case "gece": el.remove(); o.onGece?.(); return;
      case "duello": el.remove(); o.onDuello?.(); return;
      case "kervan": el.remove(); o.onKervan?.(); return;
      case "derin": el.remove(); o.onDerin?.(); return;
      case "start": case "wipe": secilen = "guz"; view = "mevsim"; break;
      case "go-new": el.remove(); o.onNew(secilen); return;
      case "kis-ok": o.zorluk = "kis"; o.onZorluk("kis"); view = "ayarlar"; break;
      case "new": view = "sil"; break;
      case "settings": secilen = o.zorluk; view = "ayarlar"; break;
      case "back": view = "menu"; break;
      case "backup": copied = false; view = "yedek"; break;
      case "restore": pending = null; restoreErr = ""; view = "geri"; break;
      case "copy": {
        const ta = el.querySelector<HTMLTextAreaElement>("#backupCode")!;
        const done = () => { copied = true; render(); };
        navigator.clipboard?.writeText(ta.value).then(done, () => { ta.select(); try { document.execCommand("copy"); done(); } catch { /* elle seçsin */ } });
        if (!navigator.clipboard) { ta.select(); try { document.execCommand("copy"); copied = true; } catch { /* */ } }
        return;
      }
      case "check-code": {
        const v = el.querySelector<HTMLTextAreaElement>("#restoreCode")?.value ?? "";
        pending = decodeBackup(v); restoreErr = pending ? "" : _t("Kod okunamadı. Tamamını, GD1: ile başlayarak yapıştırdığından emin ol.");
        break;
      }
      case "doRestore": if (pending) { restoreBackup(pending); location.reload(); } return;
      case "check": window.dispatchEvent(new Event("gelisim-guncelle")); setTimeout(render, 2500); break;
    }
    render();
  });
  render();
}
