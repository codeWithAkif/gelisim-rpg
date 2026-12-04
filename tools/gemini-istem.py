#!/usr/bin/env python3
"""Gemini'ye yapıştırılacak hazır istemi basar: ana istem + seçilen animasyonun KARELER satırı.
Kullanım: python3 tools/gemini-istem.py kos [atil ...]   |  --p1 (bütün P1 sayfaları)  |  --liste"""
import re, sys, pathlib
d = pathlib.Path(__file__).resolve().parent.parent / "docs" / "karakter-animasyonlari.md"
t = d.read_text(encoding="utf-8")
ana = re.search(r"^> (Use the attached.*)$", t, re.M).group(1)
kareler = {m.group(1): m.group(2) for m in re.finditer(r"^- \*\*(\w+)\*\* (\([^)]*\): .*)$", t, re.M)}
p1 = re.findall(r"^\| `(\w+)` \| P1 \|", t, re.M)
a = sys.argv[1:]
if not a or a[0] == "--liste":
    print("P1:", " ".join(p1)); print("Tümü:", " ".join(kareler)); sys.exit()
ids = p1 if a[0] == "--p1" else a
for i in ids:
    if i not in kareler: print(f"# {i}: bulunamadı", file=sys.stderr); continue
    print(f"=== {i} (referans görseli ekle) ===\n{ana}\n\nANIMATION: {i} {kareler[i]}\n\nSolid flat white background, not transparent.\n")
