#!/usr/bin/env python3
"""Build a labelled source/local Level 3 board comparison sheet."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "pass-05" / "source-portrait-1500ms-pts23040.png"
LOCAL = HERE / "local-406x720-board-opening.png"
OUTPUT = HERE / "board-shape-contact-sheet.png"

source = Image.open(SOURCE).convert("RGB")
local = Image.open(LOCAL).convert("RGB")
assert source.size == local.size == (406, 720), (source.size, local.size)

font = ImageFont.load_default()
pad, gap, label_h, note_h = 16, 16, 36, 48
width = pad * 2 + source.width * 2 + gap
height = pad * 2 + label_h + source.height + note_h
sheet = Image.new("RGB", (width, height), "#edf3f8")
draw = ImageDraw.Draw(sheet)
draw.text((pad, pad + 10), "Source video · 1.50 s · 5 tiles in tray", fill="#17344c", font=font)
draw.text((pad + source.width + gap, pad + 10), "Local build · opening Level 3 · tray empty", fill="#17344c", font=font)
image_y = pad + label_h
sheet.paste(source, (pad, image_y))
sheet.paste(local, (pad + source.width + gap, image_y))
note = "Same 406×720 crop. Compare board silhouette only: source is mid-play; local is the opening board."
draw.text((pad, image_y + source.height + 12), note, fill="#38556b", font=font)
sheet.save(OUTPUT, optimize=True)
print(OUTPUT)
