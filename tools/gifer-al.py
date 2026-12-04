#!/usr/bin/env python3
# Gifer paketini oyuna alır: sayfayı src/assets/art/'a kopyalar, sekansı src/content/anim-sekanslar.json'a ekler ve doğrular.
# Kullanım: python3 tools/gifer-al.py <paket klasörü> [--kok <depo kökü>] [--kuru]
# Paket: anim_<karakter>_<kimlik>.webp + <karakter>_<kimlik>.sekans.json (+ rapor.json, onizleme.gif; bunlar kopyalanmaz).
import json, re, shutil, sys
from pathlib import Path
from PIL import Image

def main():
    a = sys.argv[1:]; kuru = "--kuru" in a
    kok = Path(a[a.index("--kok") + 1]) if "--kok" in a else Path(__file__).resolve().parents[1]
    paket = next((Path(x) for x in a if not x.startswith("--") and (a.index(x) == 0 or a[a.index(x) - 1] != "--kok")), None)
    if not paket or not paket.is_dir(): print("Kullanım: gifer-al.py <paket klasörü> [--kok yol] [--kuru]"); return 2
    art = kok / "src/assets/art"; kayit_yolu = kok / "src/content/anim-sekanslar.json"
    kayit = json.loads(kayit_yolu.read_text(encoding="utf-8")) if kayit_yolu.exists() else {}
    sekanslar = sorted(paket.glob("*.sekans.json")); hatalar = []; eklenen = []
    if not sekanslar: print("Pakette *.sekans.json yok"); return 2
    for sp in sekanslar:
        s = json.loads(sp.read_text(encoding="utf-8")); ad = sp.name[: -len(".sekans.json")]
        if not re.fullmatch(r"[a-z0-9]+(_[a-z0-9]+)+", ad): hatalar.append(f"{sp.name}: ad '<karakter>_<kimlik>' biçiminde değil"); continue
        sayfa = paket / s.get("sayfa", f"anim_{ad}.webp")
        if sayfa.name != f"anim_{ad}.webp": hatalar.append(f"{sp.name}: sayfa adı anim_{ad}.webp olmalı (bulunan {sayfa.name})"); continue
        if not sayfa.is_file(): hatalar.append(f"{sp.name}: sayfa dosyası yok ({sayfa.name})"); continue
        if s.get("surum") != 1 or s.get("indeks") != 0: hatalar.append(f"{sp.name}: surum 1 ve indeks 0 (0-tabanlı) olmalı"); continue
        c, r = s["izgara"]; kareler = s["kareler"]
        if not kareler or any(not (0 <= k["k"] < c * r) or k["ms"] <= 0 for k in kareler): hatalar.append(f"{sp.name}: kare indeksi 0..{c*r-1} dışında ya da süre geçersiz"); continue
        d = s.get("dongu")
        if d and not (0 <= d["bas"] <= d["son"] < len(kareler)): hatalar.append(f"{sp.name}: dongu aralığı kare listesinin dışında"); continue
        im = Image.open(sayfa)
        if im.mode != "RGBA": hatalar.append(f"{sp.name}: sayfa saydam (RGBA) değil"); continue
        if im.width % c or im.height % r: hatalar.append(f"{sp.name}: sayfa boyutu {im.width}x{im.height}, {c}x{r} ızgaraya bölünmüyor"); continue
        kayit[ad] = {k: s[k] for k in ("sayfa", "izgara", "kareler", "tur", "dongu") if k in s}; eklenen.append(ad)
        if not kuru: shutil.copy2(sayfa, art / sayfa.name)
    if hatalar: print("HATA:\n  " + "\n  ".join(hatalar)); return 1
    if not kuru: kayit_yolu.write_text(json.dumps(kayit, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(f"{'(kuru koşu) ' if kuru else ''}alındı: {', '.join(eklenen)}"); return 0

sys.exit(main())
