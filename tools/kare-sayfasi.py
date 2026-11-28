# Görsel üreticiden gelen 2×2 kare sayfalarını oyun için hazırlar (kâğıt zemini keser, etiketleri siler, kareleri ortak ölçek ve zemin çizgisiyle yeniden dizer).
# Kullanım: KARE_GIRDI=<kaynak klasör/> KARE_CIKTI=<çıktı klasör/> python3 -I tools/kare-sayfasi.py [sayfa_adı ...]
# JOBS: çıktı adı -> (kaynak dosya, dört karenin kutusu, karelerdeki etiket/yazı silme kutuları, yatay çevirme). Sayfa kuralı: tüm kareler SOLA bakar;
# gövde karenin genişliğinin %80'i, ayak çizgisi karenin %85'idir (ui/anim.ts drawQuad ve engine/foekinds.ts sheetHeight buna göre).
# Zemin: parlak, renksiz ve pürüzsüz bölgeler dışarıdan taşırılır; kenara bağlı olmayan büyük boşluklar da zemin sayılır. Yalnız numpy ve PIL gerekir.
import sys
import numpy as np
from PIL import Image, ImageFilter

import os
IM = os.environ.get("KARE_GIRDI", "girdi/") if True else ""
OUT = os.environ.get("KARE_CIKTI", "cikti/")

def shift(m, dy, dx):
    out = np.zeros_like(m); H, W = m.shape
    ys = slice(max(dy, 0), H + min(dy, 0)); yd = slice(max(-dy, 0), H + min(-dy, 0))
    xs = slice(max(dx, 0), W + min(dx, 0)); xd = slice(max(-dx, 0), W + min(-dx, 0))
    out[ys, xs] = m[yd, xd]; return out

def dilate(m, r=1):
    o = m.copy()
    for _ in range(r):
        o = o | shift(o, 1, 0) | shift(o, -1, 0) | shift(o, 0, 1) | shift(o, 0, -1)
    return o

def flood(seed, allowed, cap=6000):
    reach = seed & allowed
    for _ in range(cap):
        nxt = dilate(reach, 3) & allowed
        if nxt.sum() == reach.sum(): break
        reach = nxt
    return reach

def largest_component(mask, grow=3, pool=4):
    """Maskenin en büyük bağlı parçası (tüy kılları kopmasın diye şişirilerek)."""
    H, W = mask.shape; h, w = H // pool, W // pool
    small = mask[:h * pool, :w * pool].reshape(h, pool, w, pool).any(axis=(1, 3))
    small = dilate(small, grow)
    seen = np.zeros_like(small, dtype=bool); best = None; best_n = 0
    for y in range(h):
        for x in range(w):
            if small[y, x] and not seen[y, x]:
                stack = [(y, x)]; seen[y, x] = True; comp = []
                while stack:
                    cy, cx = stack.pop(); comp.append((cy, cx))
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1), (cy + 1, cx + 1), (cy - 1, cx - 1), (cy + 1, cx - 1), (cy - 1, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and small[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; stack.append((ny, nx))
                if len(comp) > best_n: best_n = len(comp); best = comp
    keep = np.zeros_like(small)
    for (cy, cx) in best: keep[cy, cx] = True
    up = np.kron(keep, np.ones((pool, pool), dtype=bool))
    full = np.zeros_like(mask); full[:up.shape[0], :up.shape[1]] = up
    return full

def local_range(g, r):
    mx = g.copy(); mn = g.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dy == 0 and dx == 0: continue
            s = np.roll(np.roll(g, dy, 0), dx, 1); mx = np.maximum(mx, s); mn = np.minimum(mn, s)
    return mx - mn

def components(mask, min_area):
    """min_area ve üstü bağlı parçaların birleşimi (tam çözünürlük, 8 komşu)."""
    H, W = mask.shape; seen = np.zeros_like(mask); out = np.zeros_like(mask)
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if seen[y0, x0]: continue
        stack = [(y0, x0)]; seen[y0, x0] = True; comp = []
        while stack:
            y, x = stack.pop(); comp.append((y, x))
            for ny in (y - 1, y, y + 1):
                for nx in (x - 1, x, x + 1):
                    if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True; stack.append((ny, nx))
        if len(comp) >= min_area:
            for (y, x) in comp: out[y, x] = True
    return out

def matte(rgb, hole=250):
    a = rgb.astype(np.int16)
    ring = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    paper = np.median(ring, axis=0)
    diff = np.abs(a - paper).max(axis=2)
    gray = a.mean(axis=2)
    mxc = a.max(axis=2); mnc = a.min(axis=2)
    cand = (mnc > 205) & ((mxc - mnc) < 42) & (local_range(gray, 2) < 14)   # kâğıt: parlak, renksiz ve pürüzsüz (tüy ve çizgi dokulu değil)
    H, W = cand.shape
    border = np.zeros_like(cand); border[0, :] = border[-1, :] = True; border[:, 0] = border[:, -1] = True
    bg = flood(border, cand)
    bg = bg | components(cand & ~bg, hole)                    # bacak arası gibi büyük kapalı boşluklar da zemin; küçük parlak lekeler (kar, ışık) gövdede kalır
    light = (mnc > 185) & ((mxc - mnc) < 55)
    for _ in range(3):                                         # siluet kenarındaki açık renkli halkayı soy
        bg = bg | (dilate(bg, 2) & light & ~bg)
    fg = ~bg
    body = fg & largest_component(fg)
    body = ~dilate(~body, 2)                                  # kenardaki açık renkli halka kalmasın
    alpha = Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    alpha = np.clip((np.asarray(alpha).astype(np.float32) - 70) * 1.7, 0, 255).astype(np.uint8)
    return np.dstack([rgb, alpha])

def cell(img, box, erase, flip=False, hole=250):
    x0, y0, x1, y1 = box
    arr = np.asarray(img.convert("RGB")).copy()
    paper = np.median(arr[y0 + 2:y0 + 12, x0 + 2:x0 + 12].reshape(-1, 3), axis=0).astype(np.uint8)
    for (ex0, ey0, ex1, ey1) in erase: arr[ey0:ey1, ex0:ex1] = paper
    crop = arr[y0:y1, x0:x1]
    rgba = matte(crop, hole)
    im = Image.fromarray(rgba, "RGBA")
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im

def bbox(im):
    return im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()

def build(name, cells, wc=420):
    """4 kareyi tek 2×2 sayfaya koy: ortak ölçek (gövde ≈ kare genişliğinin %80'i), ortak zemin çizgisi (karenin %85'i)."""
    boxes = [bbox(c) for c in cells]
    widths = sorted(b[2] - b[0] for b in boxes); med_w = (widths[1] + widths[2]) / 2
    s = 0.8 * wc / med_w
    bottoms = sorted(b[3] for b in boxes); base_src = (bottoms[1] + bottoms[2]) / 2     # zeminde duran karelerin alt çizgisi
    above = max(base_src - b[1] for b in boxes) * s; below = max(0, max(b[3] - base_src for b in boxes)) * s
    hc = int(max(above / 0.85, below / 0.15) * 1.04) + 2
    wc = max(wc, int(max((b[2] - b[0]) for b in boxes) * s * 1.04) + 2)
    sheet = Image.new("RGBA", (wc * 2, hc * 2), (0, 0, 0, 0))
    for i, (c, b) in enumerate(zip(cells, boxes)):
        piece = c.crop(b); piece = piece.resize((max(1, round(piece.width * s)), max(1, round(piece.height * s))), Image.LANCZOS)
        cx = (i % 2) * wc + wc // 2 - piece.width // 2
        top = (i // 2) * hc + round(0.85 * hc - (base_src - b[1]) * s)
        sheet.alpha_composite(piece, (cx, top))
    sheet.save(OUT + name + ".webp", "WEBP", quality=88, method=6)
    prev = Image.new("RGBA", sheet.size, (40, 34, 28, 255)); prev.alpha_composite(sheet)
    d = prev.convert("RGB")
    from PIL import ImageDraw
    dr = ImageDraw.Draw(d)
    for i in range(2):
        dr.line([(0, int(i * hc + 0.85 * hc)), (wc * 2, int(i * hc + 0.85 * hc))], fill=(120, 60, 60), width=1)
    dr.line([(wc, 0), (wc, hc * 2)], fill=(90, 90, 90)); dr.line([(0, hc), (wc * 2, hc)], fill=(90, 90, 90))
    d.save(OUT + name + "_onizleme.png")
    print(name, sheet.size, "hücre", wc, hc, "oran", round(wc / hc, 2), "ölçek", round(s, 2))

QUAD = [(0, 0, 506, 506), (518, 0, 1024, 506), (0, 518, 506, 1024), (518, 518, 1024, 1024)]
JOBS = {
    "anim_kurt_hizli_yuru": ("4.webp", QUAD, [[]] * 4, [False] * 4),
    "anim_kurt_agir_yuru": ("5.webp", QUAD, [[]] * 4, [False] * 4),
    "anim_kurt_kalin_yuru": ("6.webp", QUAD, [[]] * 4, [False] * 4),
    "anim_kurt_hizli_saldir": ("7.webp", [(28, 28, 506, 506), (518, 28, 1000, 506), (28, 518, 506, 1000), (518, 518, 1000, 1000)],
        [[(170, 28, 340, 100)], [(670, 28, 860, 100)], [(170, 515, 330, 585)], [(640, 515, 880, 585)]], [False] * 4),
    "anim_kurt_agir_saldir": ("10.webp", QUAD,
        [[(190, 24, 330, 64), (95, 452, 430, 506)], [(670, 24, 855, 66), (605, 452, 915, 506)], [(205, 524, 320, 575), (150, 915, 400, 1024)], [(665, 524, 865, 575), (580, 915, 960, 1024)]], [False] * 4),
    "anim_kurt_kalin_saldir": ("9.webp", [(40, 45, 490, 490), (535, 45, 985, 490), (40, 535, 490, 964), (535, 535, 985, 964)],
        [[(30, 428, 500, 498)], [(525, 428, 995, 498)], [(30, 900, 500, 972)], [(525, 900, 995, 972)]], [False] * 4),
}

if __name__ == "__main__":
    import os; os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or list(JOBS)
    for n in names:
        f, boxes, erases, flips = JOBS[n]
        img = Image.open(IM + f)
        hole = 30 if '_agir_' in n else 250   # karanlık tüyde küçük parlak boşluk kâğıttır; karlı tüyde kar tanesidir
        cells = [cell(img, b, e, fl, hole) for b, e, fl in zip(boxes, erases, flips)]
        build(n, cells)
