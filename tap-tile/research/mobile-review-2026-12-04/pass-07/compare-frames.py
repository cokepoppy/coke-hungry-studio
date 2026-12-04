#!/usr/bin/env python3
"""Build a state-aligned source/local sheet with measured tray/tool bounds."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "pass-05" / "source-portrait-1500ms-pts23040.png"
LOCAL = HERE / "local-406x720-source-sample-state.png"
MEASUREMENTS = HERE / "layout-measurements.json"
OUTPUT = HERE / "source-local-state-comparison.png"

source = Image.open(SOURCE).convert("RGB")
local = Image.open(LOCAL).convert("RGB")
assert source.size == local.size == (406, 720), (source.size, local.size)
measurements = json.loads(MEASUREMENTS.read_text())

pad, gap, label_h, note_h = 16, 16, 38, 76
width = pad * 2 + source.width * 2 + gap
height = pad * 2 + label_h + source.height + note_h
sheet = Image.new("RGB", (width, height), "#edf3f8")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
source_y = pad + label_h
source_box = measurements["reference"]["tray"]
local_box = measurements["localAfterPass07"]["tray"]
colors = {"tray": "#fff04a", "tools": "#ff45c8"}

def mark(image, x_offset, tray, centers):
    draw.rectangle((x_offset + tray["x"], source_y + tray["y"], x_offset + tray["x"] + tray["width"], source_y + tray["y"] + tray["height"]), outline=colors["tray"], width=2)
    for item in centers:
        radius = item["diameter"] / 2
        draw.ellipse((x_offset + item["x"] - radius, source_y + item["y"] - radius,
                      x_offset + item["x"] + radius, source_y + item["y"] + radius),
                     outline=colors["tools"], width=2)

sheet.paste(source, (pad, source_y))
sheet.paste(local, (pad + source.width + gap, source_y))
mark(source, pad, source_box, measurements["reference"]["toolButtonCenters"])
mark(local, pad + source.width + gap, local_box, measurements["localAfterPass07"]["toolButtonCenters"])
draw.text((pad, pad + 11), "SOURCE · 1.500 s · PTS 23040 · tray G×2/B×3", fill="#17344c", font=font)
draw.text((pad + source.width + gap, pad + 11), "LOCAL · matching tray state before clear", fill="#17344c", font=font)
note_y = source_y + source.height + 10
draw.text((pad, note_y), "Yellow = tray bounds; magenta = four tool bounds/centers. Same 406×720 crop.", fill="#38556b", font=font)
draw.text((pad, note_y + 17), "Tray inventory and Level 3 UI placement align; board arrangement, art, harbor, and tile rendering still differ.", fill="#38556b", font=font)
draw.text((pad, note_y + 34), "Local state was seeded by five touch events in a deterministic fixture; source tap points are not visible.", fill="#38556b", font=font)
sheet.save(OUTPUT, optimize=True)
print(OUTPUT)
