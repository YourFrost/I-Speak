"""Génère icon.png, adaptive-icon.png et splash.png (bulle de dialogue sur fond vert). Usage : python -I tools/assets/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "assets"
GREEN, CREAM = (42, 93, 79), (250, 248, 245)

def bubble(size: int, fg, bg, scale=0.55) -> Image.Image:
    img = Image.new("RGBA", (size, size), bg)
    d = ImageDraw.Draw(img)
    w = int(size * scale); h = int(w * 0.72)
    x0 = (size - w) // 2; y0 = int(size * 0.5 - h * 0.55)
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), radius=int(w * 0.22), fill=fg)
    tail = [(x0 + int(w * 0.22), y0 + h - 4), (x0 + int(w * 0.2), y0 + h + int(h * 0.32)), (x0 + int(w * 0.48), y0 + h - 4)]
    d.polygon(tail, fill=fg)
    # trois points « on parle »
    r = int(w * 0.055); cy = y0 + h // 2
    for k in (-1, 0, 1):
        cx = size // 2 + k * int(w * 0.2)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=bg)
    return img

OUT.mkdir(exist_ok=True)
bubble(1024, CREAM, GREEN + (255,)).convert("RGB").save(OUT / "icon.png")
bubble(1024, CREAM, (0, 0, 0, 0), 0.42).save(OUT / "adaptive-icon.png")
bubble(1024, GREEN + (255,), CREAM + (255,), 0.5).convert("RGB").save(OUT / "splash.png")
print("ok")
