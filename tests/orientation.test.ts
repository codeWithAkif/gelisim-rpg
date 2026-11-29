// Ekran yönü yardımcısı: tarayıcıda (eklenti yok) sessizce hiçbir şey yapmaz, hata atmaz.
import { test, expect } from "vitest";
import { lockLandscape, lockPortrait } from "../src/ui/orientation";
import { settings } from "../src/ui/settings";

test("telefon dışında döndürme çağrıları hata atmaz; ayar varsayılan açık", async () => {
  expect(settings().rotate).toBe(true);
  await expect(lockLandscape()).resolves.toBeUndefined();
  await expect(lockPortrait()).resolves.toBeUndefined();
});
