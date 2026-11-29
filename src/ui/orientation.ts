// Ekran yönü: uygulama dikey kilitli başlar (AndroidManifest). Harabede (yan görünüm) döndürme serbest bırakılır, çıkınca yeniden dikeye kilitlenir.
// Yalnız telefonda (Capacitor) çalışır; tarayıcıda ve eklenti yokken sessizce hiçbir şey yapmaz.
// Dikkat: Capacitor eklentisi bir Proxy'dir; Promise ile doğrudan döndürülürse ".then" aranır (feel.ts'teki gibi kutuda taşınır).
import { settings } from "./settings";

type OrientationApi = { unlock(): Promise<void>; lock(o: { orientation: string }): Promise<void> };
let box: { api: OrientationApi | null } | undefined;
let loading: Promise<void> | null = null;
function load(): Promise<void> {
  loading ??= (async () => {
    try {
      const { Capacitor } = await import("@capacitor/core");
      if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("ScreenOrientation")) {
        const mod = await import("@capacitor/screen-orientation");
        box = { api: mod.ScreenOrientation as unknown as OrientationApi }; return;
      }
    } catch { /* yok */ }
    box = { api: null };
  })();
  return loading;
}
/** Harabeye girerken: ayar açıksa ekran telefonun yönüne göre dönebilir. */
export async function rotateFree(): Promise<void> {
  if (!settings().rotate) return;
  await load(); try { await box?.api?.unlock(); } catch { /* eklenti yok ya da izin yok */ }
}
/** Harabeden çıkarken: yeniden dikey. */
export async function lockPortrait(): Promise<void> {
  await load(); try { await box?.api?.lock({ orientation: "portrait" }); } catch { /* yok */ }
}
