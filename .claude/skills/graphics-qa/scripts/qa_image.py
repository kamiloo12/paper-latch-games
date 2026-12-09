#!/usr/bin/env python3
"""Graphics QA – checks finished raster images and builds a review sheet with safe-zone overlays.

Usage: python3 qa_image.py <format> img1.png [img2.jpg ...] [--sheet out.jpg]
  format = key from ../formats.json, or "auto" (pick by pixel size).
Checks: exact pixel size / aspect ratio, content touching the canvas edge (cut-off text or
objects), content inside platform UI zones. Always writes a review sheet (default
./qa-sheet.jpg) that MUST be looked at with the Read tool before sending anything.
Exit code 1 if any ERROR.
"""
import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

HERE = pathlib.Path(__file__).resolve().parent
BLEED = False
FORMATS = {k: v for k, v in json.loads((HERE.parent / "formats.json").read_text()).items() if not k.startswith("_")}


def pick(size):
    for k, v in FORMATS.items():
        if tuple(v["size"]) == tuple(size):
            return k
    r = size[0] / size[1]
    return min(FORMATS, key=lambda k: abs(FORMATS[k]["size"][0] / FORMATS[k]["size"][1] - r))


def edge_map(im):
    """Binary map of 'detail' pixels: strong local edges (text, outlines, objects)."""
    g = im.convert("L").resize((im.width // 2, im.height // 2))
    e = g.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 60 else 0)
    return e.crop((2, 2, e.width - 2, e.height - 2))  # filter leaves artefacts on the outer pixels


def frac(e, box):
    c = e.crop(box)
    h = c.histogram()
    return h[255] / max(1, c.width * c.height)


def check(path, fmt_key):
    im = Image.open(path).convert("RGB")
    fk = pick(im.size) if fmt_key == "auto" else fmt_key
    f = FORMATS[fk]
    out = []
    tw, th = f["size"]
    if im.size != (tw, th):
        if abs(im.width / im.height - tw / th) > 0.01:
            out.append(("ERROR", f"zły format {im.width}×{im.height} (proporcje {im.width/im.height:.3f}), wymagane {tw}×{th}"))
        else:
            out.append(("WARN", f"rozmiar {im.width}×{im.height}, zalecane {tw}×{th} (proporcje OK)"))
    e = edge_map(im)
    W, H = e.size
    s = max(2, int(min(W, H) * 0.008))  # edge strip ~0.8%
    for side, box in {"lewej": (0, 0, s, H), "prawej": (W - s, 0, W, H), "górnej": (0, 0, W, s), "dolnej": (0, H - s, W, H)}.items():
        # scan the edge strip in 24 segments: cut text/objects show up as a dense local cluster
        horiz = box[2] - box[0] > box[3] - box[1]
        L = (box[2] - box[0]) if horiz else (box[3] - box[1]); n = 24
        seg = [frac(e, (box[0] + L * i // n, box[1], box[0] + L * (i + 1) // n, box[3]) if horiz else (box[0], box[1] + L * i // n, box[2], box[1] + L * (i + 1) // n)) for i in range(n)]
        hot = [i for i, v in enumerate(seg) if v > 0.08]
        if hot:
            lvl = "ERROR" if max(seg) > 0.15 and not BLEED else "WARN"
            out.append((lvl, f"treść dotyka {side} krawędzi (odcinki {hot[0]+1}–{hot[-1]+1}/24, max {max(seg)*100:.0f}% detali) – możliwe ucięcie; sprawdź na podglądzie"))
    sf = f["safe"]
    zones = []
    if sf.get("top"): zones.append(("górna strefa UI", (0, 0, W, int(H * sf["top"]))))
    if sf.get("bottom"): zones.append(("dolna strefa UI", (0, int(H * (1 - sf["bottom"])), W, H)))
    if sf.get("right"): zones.append(("przyciski po prawej", (int(W * (1 - sf["right"])), int(H * 0.45), W, H)))
    for name, box in zones:
        v = frac(e, box)
        if v > 0.03:
            out.append(("WARN", f"detale w strefie '{name}' ({v*100:.1f}%) – sprawdź na podglądzie, czy to nie tekst"))
    return fk, im, out


def overlay(im, fk):
    f = FORMATS[fk]
    sc = 360 / im.height
    t = im.resize((max(1, int(im.width * sc)), 360))
    if t.width > 640:
        sc = 640 / im.width
        t = im.resize((640, max(1, int(im.height * sc))))
    d = ImageDraw.Draw(t, "RGBA")
    W, H = t.size
    sf = f["safe"]
    if sf.get("top"): d.rectangle((0, 0, W, H * sf["top"]), fill=(255, 0, 0, 60))
    if sf.get("bottom"): d.rectangle((0, H * (1 - sf["bottom"]), W, H), fill=(255, 0, 0, 60))
    if sf.get("right"): d.rectangle((W * (1 - sf["right"]), H * .45, W, H), fill=(255, 0, 0, 60))
    if sf.get("side"): d.rectangle((W * sf["side"], 0, W * (1 - sf["side"]), H), outline=(255, 140, 0, 200))
    for name, (a, b) in f["crops"].items():
        r = a / b
        if r < W / H:
            cw = H * r; x = (W - cw) / 2; d.rectangle((x, 0, x + cw, H - 1), outline=(0, 120, 255, 230), width=2)
        else:
            ch = W / r; y = (H - ch) / 2; d.rectangle((0, y, W - 1, y + ch), outline=(0, 120, 255, 230), width=2)
        if a == b and "koło" in name:
            m = min(W, H); d.ellipse(((W - m) / 2, (H - m) / 2, (W + m) / 2, (H + m) / 2), outline=(0, 200, 120, 230), width=2)
    return t


def main():
    args = sys.argv[1:]
    sheet = pathlib.Path("qa-sheet.jpg")
    global BLEED
    BLEED = "--bleed" in args  # full-bleed photos: edge contact is expected -> only WARN
    if BLEED: args.remove("--bleed")
    if "--sheet" in args:
        i = args.index("--sheet"); sheet = pathlib.Path(args[i + 1]); del args[i:i + 2]
    if len(args) < 2:
        print(__doc__); sys.exit(2)
    fmt, files = args[0], args[1:]
    errs, thumbs = 0, []
    for p in files:
        fk, im, out = check(p, fmt)
        e = sum(1 for l, _ in out if l == "ERROR"); errs += e
        print(f"{'✗' if e else '✓'} {pathlib.Path(p).name} [{fk} {im.width}×{im.height}] {e} błędów, {len(out)-e} ostrzeżeń")
        for l, m in out: print(f"   {l}: {m}")
        thumbs.append((pathlib.Path(p).name, e, overlay(im, fk)))
    cols = min(4, len(thumbs)); rows = (len(thumbs) + cols - 1) // cols
    cw = max(t.width for _, _, t in thumbs) + 16; ch = max(t.height for _, _, t in thumbs) + 34
    S = Image.new("RGB", (cw * cols, ch * rows), (40, 40, 40)); d = ImageDraw.Draw(S)
    for i, (n, e, t) in enumerate(thumbs):
        x, y = (i % cols) * cw + 8, (i // cols) * ch + 8
        S.paste(t, (x, y)); d.text((x, y + t.height + 6), ("✗ " if e else "") + n[:40], fill=(255, 90, 90) if e else (230, 230, 230))
    S.save(sheet, quality=88)
    print(f"\nArkusz podglądu: {sheet.resolve()}  (czerwone = strefy UI, pomarańczowa ramka = margines, niebieskie = kadry platformy)")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
