#!/usr/bin/env python3
"""Arma el storyboard (PNG) de un episodio con un cuadro por línea de diálogo.
Uso: python3 motor/storyboard.py 04_escenas/EP01   (después de render.mjs --preview)"""
import json, os, sys, glob, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ep_dir = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "04_escenas", "EP01"))
TL = json.load(open(os.path.join(ep_dir, "timeline.json"), encoding="utf-8"))
EID = TL["id"]
fdir = os.path.join(ROOT, "03_storyboards", EID, "cuadros")
font_dir = os.path.join(ROOT, "06_recursos_graficos", "fuentes")
def F(size, bold=True):
    # Pillow no lee woff2: usa DejaVu si está disponible
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

cols, tw, th = 3, 600, 338
cap_h = 150
rows = (len(TL["lineas"]) + cols - 1) // cols
W = cols * tw + (cols + 1) * 20
H = 120 + rows * (th + cap_h + 20) + 20
sheet = Image.new("RGB", (W, H), (244, 246, 243))
d = ImageDraw.Draw(sheet)
d.rectangle([0, 0, W, 100], fill=(30, 158, 74))
d.text((24, 26), f"STORYBOARD {EID} – {TL['titulo']}", font=F(34), fill="white")
for i, ln in enumerate(TL["lineas"]):
    t = round(ln["start"] + ln["dur"] * 0.6, 2)
    path = os.path.join(fdir, f"{EID}_t{t:06.2f}.jpg")
    if not os.path.exists(path):
        cands = sorted(glob.glob(os.path.join(fdir, "*.jpg")), key=lambda p: abs(float(p.rsplit("_t", 1)[1][:-4]) - t))
        if not cands: continue
        path = cands[0]
    x = 20 + (i % cols) * (tw + 20); y = 120 + (i // cols) * (th + cap_h + 20)
    sheet.paste(Image.open(path).resize((tw, th)), (x, y))
    d.rectangle([x, y + th, x + tw, y + th + cap_h], fill="white")
    d.rectangle([x, y, x + 120, y + 34], fill=(20, 30, 40))
    d.text((x + 8, y + 6), f"{i+1:02d} · {ln['start']:.1f}s", font=F(18), fill="white")
    d.text((x + 10, y + th + 8), f"{ln['personaje']} · escena: {ln['escena']}", font=F(18), fill=(30, 120, 60))
    for k, line in enumerate(textwrap.wrap(ln["texto"], 58)[:5]):
        d.text((x + 10, y + th + 36 + k * 22), line, font=F(17, False), fill=(30, 30, 30))
out = os.path.join(ROOT, "03_storyboards", EID, f"{EID}_storyboard.png")
sheet.save(out); print(out)
