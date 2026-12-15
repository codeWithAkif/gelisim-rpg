#!/usr/bin/env python3
"""2×2 ızgara görseli dört parçaya böler ve src/assets/art/ altına oyunun aradığı adlarla webp yazar.
Kullanım: python3 tools/gorsel-bol.py <resim> <grup 1-26 ya da tek kimlik> [--kuru]
          python3 tools/gorsel-bol.py <resim> <ad> [--kuru]   (tek resim, ör. hikaye_ah_on_avci: bölmeden yazar)
Gruplar docs/gorsel-istekleri.md (1–6) ve docs/gorsel-istekleri-gece.md (7–11) ile aynı. Sıra: sol üst, sağ üst, sol alt, sağ alt.
- sahne: ölçü (en, boy) ise hücre ortadan kırpılır; yalnız en verilmişse oranı korunur (hikâye resimleri).
- doku: boyalı alanın içinden kırpılır, zemin kalmaz (yol, kaya, gök).
- kesik: kenardan bağlı beyaz zemin şeffaf olur (figür içindeki beyaz kalır), boşluk kırpılır, en büyük kenar sınıra sığdırılır.
"""
import sys, os
from PIL import Image, ImageChops

GRUPLAR = {
    1: [("dusman_irbis", "kesik", 640), ("dusman_avcibasi", "kesik", 480), ("dusman_avci", "kesik", 480), ("dusman_koylu", "kesik", 480)],
    2: [("esya_yavru_koz", "kesik", 320), ("esya_yavru_sacak", "kesik", 320), ("esya_yavru_yamac", "kesik", 320), ("esya_yavru_cakin", "kesik", 320)],
    3: [("hikaye_ah_on_soylenti", "sahne", 480), ("hikaye_ah_on_irbis", "sahne", 480), ("hikaye_ah_on_avci", "sahne", 480), ("hikaye_ah_on_kefaret", "sahne", 480)],
    4: [("hikaye_ah_on_ahit", "sahne", 480), ("hikaye_gk_kese", "sahne", 480), ("hikaye_gk_tebesir", "sahne", 480), ("hikaye_gk_son", "sahne", 480)],
    5: [("hikaye_gk_sinav", "sahne", 480), ("hikaye_gk_ambar", "sahne", 480), ("hikaye_gk_tekir", "sahne", 480), ("hikaye_gk_yangin", "sahne", 480)],
    6: [("yer_ardictepe", "sahne", (364, 478)), ("portre_gulbahar", "sahne", (320, 320)), ("hikaye_gk_cetele", "sahne", 480), ("esya_annenin_gozyasi", "kesik", 160)],
    # Sonsuz gece (docs/gorsel-istekleri-gece.md; adlar src/content/gece-gorsel.ts)
    7: [("gece_cam", "kesik", 360), ("gece_cali", "kesik", 256), ("gece_kaya", "kesik", 256), ("gece_golet", "kesik", 384)],
    8: [("gece_kule", "kesik", 420), ("gece_run", "kesik", 320), ("gece_kervan", "kesik", 384), ("gece_ocak", "kesik", 256)],
    9: [("gece_yolcu_1", "kesik", 360), ("gece_yolcu_2", "kesik", 360), ("gece_yolcu_3", "kesik", 360), ("gece_yolcu_4", "kesik", 360)],
    10: [("gece_leke_cimen", "kesik", 384), ("gece_leke_toprak", "kesik", 384), ("gece_leke_yaprak", "kesik", 384), ("gece_yanik", "kesik", 384)],
    11: [("gece_araba", "kesik", 384), ("gece_odun", "kesik", 256), ("gece_kazik_demet", "kesik", 256), ("gece_fici", "kesik", 256)],
    # 12: iki parçalı iki istemle geldi (12a ev+baraka, 12b ağıl+yol taşı), yarılar tek kimlikle alındı
    12: [("gece_harabe", "kesik", 512), ("gece_baraka", "kesik", 420), ("gece_agil", "kesik", 512), ("gece_yol_tasi", "kesik", 200)],
    # 11'in ilk gelişi karışık geldi: hücreler tek tek alındı (tek kimlikle); bunlar o gelişten
    13: [("gece_araba_2", "kesik", 384), ("gece_odun_2", "kesik", 256), ("gece_sandik", "kesik", 320), ("gece_kule_kare", "kesik", 420)],
    # Kervan kaçışı (docs/gorsel-istekleri-kervan.md sayfa 1–5; ui/kervan-view.ts)
    14: [("kervan_gok", "doku", 640), ("kervan_yol", "doku", 384), ("kervan_duvar", "doku", 384), ("kervan_gecit", "kesik", 512)],
    15: [("kervan_cam_1", "kesik", 400), ("kervan_cam_2", "kesik", 400), ("kervan_cam_3", "kesik", 400), ("kervan_ardic", "kesik", 320)],
    16: [("kervan_kutuk", "kesik", 320), ("kervan_cukur", "kesik", 320), ("kervan_kaya", "kesik", 320), ("kervan_sandik", "kesik", 256)],
    17: [("kervan_run_ates", "kesik", 200), ("kervan_run_ayaz", "kesik", 200), ("kervan_run_toprak", "kesik", 200), ("kervan_run_hava", "kesik", 200)],
    18: [("kervan_araba", "kesik", 420)],   # dört kare neredeyse aynı ve kırpımları farklı: ilki alınır, sallantı kodda
    # kervan kaçışı canlandırma sayfaları: "seri" = dört kare aynı kutuyla kırpılır (kareler arası zıplama olmaz)
    19: [(f"kervan_oyuncu_bekle_{i}", "seri", 300) for i in range(1, 5)],
    20: [(f"kervan_oyuncu_don_{i}", "seri", 300) for i in range(1, 5)],
    21: [(f"kervan_oyuncu_yay_{i}", "seri", 300) for i in range(1, 5)],
    22: [(f"kervan_oyuncu_buyu_{i}", "seri", 300) for i in range(1, 5)],
    23: [(f"kervan_oyuncu_sars_{i}", "seri", 300) for i in range(1, 5)],
    24: [(f"kervan_kurt_kos_{i}", "seri", 300) for i in range(1, 5)],
    25: [(f"kervan_kurt_vuruldu_{i}", "seri", 300) for i in range(1, 5)],
    26: [(f"kervan_haydut_{i}", "seri", 320) for i in range(1, 5)],
}

def hucreler(im, pay=0.012):
    """Dört hücre; aradaki çizgi ya da boşluk kalmasın diye kenarlardan biraz içeri."""
    W, H = im.size; out = []
    for j in range(2):
        for i in range(2):
            x0, y0, x1, y1 = W * i // 2, H * j // 2, W * (i + 1) // 2, H * (j + 1) // 2
            px, py = int((x1 - x0) * pay), int((y1 - y0) * pay)
            out.append(im.crop((x0 + px, y0 + py, x1 - px, y1 - py)))
    return out

def sahne(c, olcu):
    if isinstance(olcu, int):   # yalnız genişlik: hücrenin oranı korunur (hikâye resmi defterde 30vh yüksekliğe kırpılır, kare de dikey de olur)
        return c.convert("RGB").resize((olcu, round(c.height * olcu / c.width)), Image.LANCZOS)
    w, h = olcu; r = w / h; cw, ch = c.size
    if cw / ch > r: nw = int(ch * r); c = c.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
    else: nh = int(cw / r); c = c.crop((0, (ch - nh) // 2, cw, (ch - nh) // 2 + nh))
    return c.convert("RGB").resize(olcu, Image.LANCZOS)

def doku(c, sinir):
    """Desen ya da manzara: kâğıt kenarı ve fırça payı kalmasın diye boyalı alanın biraz içinden kare olmayan kırpım."""
    c = c.convert("RGB"); g = c.convert("L").point(lambda v: 255 if v < 225 else 0); bb = g.getbbox() or (0, 0, c.width, c.height)
    w, h = bb[2] - bb[0], bb[3] - bb[1]; px, py = int(w * 0.05), int(h * 0.05)
    c = c.crop((bb[0] + px, bb[1] + py, bb[2] - px, bb[3] - py)); k = sinir / max(c.size)
    return c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS) if k < 1 else c

def kesik(c, sinir, esik=236):
    """Yalnız kenardan bağlı beyaz zemin silinir; figürün içindeki beyaz (kar, kürk) kalır."""
    c = zemin_sil(c, esik); W, H = c.size
    bb = c.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    if bb: c = c.crop((max(0, bb[0] - 4), max(0, bb[1] - 4), min(W, bb[2] + 4), min(H, bb[3] + 4)))
    k = sinir / max(c.size)
    return c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS) if k < 1 else c

def seri(hucre, sinir, esik=236):
    """Canlandırma kareleri: zemin her karede silinir, kırpım dört karenin ortak kutusu, ölçek de ortak."""
    cs = [zemin_sil(c, esik) for c in hucre]; W = min(c.width for c in cs); H = min(c.height for c in cs)
    cs = [c.crop((0, 0, W, H)) for c in cs]; kutu = [c.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox() for c in cs]
    kutu = [b for b in kutu if b]; bb = (max(0, min(b[0] for b in kutu) - 4), max(0, min(b[1] for b in kutu) - 4), min(W, max(b[2] for b in kutu) + 4), min(H, max(b[3] for b in kutu) + 4))
    cs = [c.crop(bb) for c in cs]; k = min(1, sinir / max(cs[0].size))
    return [c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS) for c in cs]

def zemin_sil(c, esik=236):
    c = c.convert("RGBA"); W, H = c.size
    k0 = int(min(W, H) * 0.05); c = c.crop((k0, k0, W - k0, H - k0)); px = c.load(); W, H = c.size   # hücre çerçevesinin kâğıt çizgisi kalmasın
    acik = lambda x, y: min(px[x, y][:3]) >= esik - 24
    zemin = bytearray(W * H); yigin = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)]
    while yigin:
        x, y = yigin.pop()
        if zemin[y * W + x] or not acik(x, y): continue
        zemin[y * W + x] = 1
        if x > 0: yigin.append((x - 1, y))
        if x < W - 1: yigin.append((x + 1, y))
        if y > 0: yigin.append((x, y - 1))
        if y < H - 1: yigin.append((x, y + 1))
    # kapalı boşluklar (yay ile kiriş arası, kol arası): saf beyaz ve yeterince büyükse o da zemin; kürkün gölgeli beyazı kalır
    saf = lambda x, y: min(px[x, y][:3]) >= 247
    gorulen = bytearray(W * H)
    for y0 in range(H):
        for x0 in range(W):
            if zemin[y0 * W + x0] or gorulen[y0 * W + x0] or not saf(x0, y0): continue
            parca, yigin = [], [(x0, y0)]
            while yigin:
                x, y = yigin.pop()
                if gorulen[y * W + x] or zemin[y * W + x] or not saf(x, y): continue
                gorulen[y * W + x] = 1; parca.append((x, y))
                yigin += [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H]
            if len(parca) >= 120:
                for x, y in parca: zemin[y * W + x] = 1
    for y in range(H):
        for x in range(W):
            if not zemin[y * W + x]: continue
            r, g, b, a = px[x, y]; m = min(r, g, b)
            px[x, y] = (r, g, b, 0 if m >= esik else int(255 * (esik - m) / 24))   # yumuşak kenar
    return c

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]; kuru = "--kuru" in sys.argv
    tek = {x[0]: x for g in GRUPLAR.values() for x in g}
    if len(a) != 2 or not ((a[1].isdigit() and int(a[1]) in GRUPLAR) or a[1] in tek): print(__doc__); sys.exit(1)
    im = Image.open(a[0]); hedef = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "art")
    isler = list(zip(GRUPLAR[int(a[1])], hucreler(im))) if a[1].isdigit() else [(tek[a[1]], im)]
    if all(x[0][1] == "seri" for x in isler) and len(isler) > 1: ciktilar = seri([c for _, c in isler], isler[0][0][2])
    else: ciktilar = [sahne(c, o) if tur == "sahne" else doku(c, o) if tur == "doku" else kesik(c, o) for (_, tur, o), c in isler]
    for ((ad, tur, olcu), _), o in zip(isler, ciktilar):
        yol = os.path.join(hedef, ad + ".webp")
        if not kuru: o.save(yol, "WEBP", quality=86, method=6)
        print(f"{'(kuru) ' if kuru else ''}{ad}.webp {o.size[0]}×{o.size[1]}")

if __name__ == "__main__":
    main()
