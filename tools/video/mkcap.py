import sys
from PIL import Image, ImageDraw, ImageFont
import os
F = os.environ.get("PLG_FONTS", "/home/user/produkty/escape-north-pole/fonts/")
def cap(out, line1, line2="", chip="", y0=280):
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    big = ImageFont.truetype(F + "AtkinsonHyperlegible-Bold.ttf", 84); sm = ImageFont.truetype(F + "AtkinsonHyperlegible-Bold.ttf", 30)
    lines = [(line1, (255, 255, 255)), (line2, (231, 181, 74))] if line2 else [(line1, (255, 255, 255))]
    y = y0
    if chip:
        w = d.textlength(chip.upper(), font=sm) + 44
        d.rounded_rectangle([540 - w / 2, y, 540 + w / 2, y + 54], 27, fill=(231, 181, 74)); d.text((540, y + 27), chip.upper(), font=sm, fill=(10, 18, 34), anchor="mm"); y += 80
    widths = [d.textlength(t, font=big) for t, _ in lines]; bw = max(widths) + 70; bh = 100 * len(lines) + 40
    d.rounded_rectangle([540 - bw / 2, y, 540 + bw / 2, y + bh], 34, fill=(10, 18, 34, 205))
    for i, (t, c) in enumerate(lines): d.text((540, y + 70 + i * 100), t, font=big, fill=c, anchor="mm")
    im.save(out)
cap("cap1.png", "Christmas Eve plan:", "a printable escape room", "We tried it at home")
cap("cap2.png", "Cut out the", "reindeer", "Lock 2")
cap("cap3.png", "Crack the", "picture code", "Lock 1")
cap("cap4.png", "Decode the", "frost message", "Lock 3")
cap("cap5.png", "Line up the", "reindeer stable", "Lock 2")
cap("cap7.png", "We did it!", "23 min 26 s", "Sleigh Crew level", y0=280)
