#!/usr/bin/env python3
"""Number the clearly observed Level 3 tile faces in the retained source frame."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
DATA = HERE / "source-sample-visible-faces.json"
SOURCE = HERE.parent / "pass-05" / "source-portrait-1500ms-pts23040.png"
OUTPUT = HERE / "source-sample-visible-face-map.png"

record = json.loads(DATA.read_text())
image = Image.open(SOURCE).convert("RGB").resize((812, 1440))
draw = ImageDraw.Draw(image)
font = ImageFont.load_default()
for tile in record["visibleFaces"]:
    x, y = (int(value * 2) for value in tile["centerPx"])
    radius = 9
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill="#fff2a8", outline="#14354d", width=2)
    label = str(tile["id"])
    box = draw.textbbox((0, 0), label, font=font)
    w, h = box[2]-box[0], box[3]-box[1]
    draw.text((x-w/2, y-h/2-1), label, fill="#142e43", font=font)
image.save(OUTPUT, optimize=True)
print(OUTPUT)
