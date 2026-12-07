"""يبني أيقونات التطبيق (PWA) من شعار 7lbsaa الموجود في logos.js"""
import base64
import re

from PIL import Image, ImageDraw, ImageFilter

ACCENT = (26, 127, 240)
BG = (29, 30, 31, 255)

src = open("logos.js", encoding="utf-8").read()
b64 = re.search(r'mark:"data:image/webp;base64,([^"]+)"', src).group(1)
open("/tmp/mark.webp", "wb").write(base64.b64decode(b64))

mark = Image.open("/tmp/mark.webp").convert("RGBA")
mark = mark.crop(mark.getbbox())


def icon(size, ratio, path):
    bg = Image.new("RGBA", (size, size), BG)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    r = int(size * 0.42)
    c = size // 2
    draw.ellipse([c - r, c - r, c + r, c + r], fill=ACCENT + (46,))
    bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(size * 0.09)))
    h = int(size * ratio)
    w = int(mark.width * h / mark.height)
    bg.alpha_composite(mark.resize((w, h), Image.LANCZOS), ((size - w) // 2, (size - h) // 2))
    bg.convert("RGB").save(path, optimize=True)
    print("wrote", path)


icon(192, 0.62, "icon-192.png")
icon(512, 0.62, "icon-512.png")
icon(512, 0.50, "icon-512-maskable.png")
icon(180, 0.62, "apple-touch-icon.png")
