#!/usr/bin/env python3
"""Compare fresh Level 1-2 tutorial/clear captures with matched source frames."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "pass-19" / "source-frames"
PREFIX = "pass22-level1-392x854-online-frame-"
PAIRS = [
    ("Opening + rule tip (11.0 s)", "l12-opening-11.0.png", PREFIX + "opening.png", (45, 330, 347, 505), (35, 520, 357, 670)),
    ("Mid-play (17.7 s)", "l12-midplay-17.7.png", PREFIX + "move-final-pre-clear.png", (45, 330, 347, 505), (35, 520, 357, 670)),
    ("Clear expanded (19.0 s)", "l12-clear-expanded-19.0.png", PREFIX + "clear-animation-expanded-50ms.png", (0, 310, 392, 500), None),
    ("Clear settled (19.4 s)", "l12-clear-settled-19.4.png", PREFIX + "clear-animation-settled-420ms.png", (0, 310, 392, 500), None),
]

def mae(left, right):
    return round(sum(ImageStat.Stat(ImageChops.difference(left, right)).mean) / 3, 3)

font = ImageFont.load_default()
header, gutter = 28, 8
canvas = Image.new("RGB", (392 * 2 + gutter * 3, len(PAIRS) * (854 + header)), "#151629")
draw = ImageDraw.Draw(canvas)
diagnostics = []

for index, (label, source_name, local_name, board_box, tip_box) in enumerate(PAIRS):
    source = Image.open(SOURCE / source_name).convert("RGB")
    local = Image.open(ROOT / local_name).convert("RGB")
    if source.size != (392, 854) or local.size != source.size:
        raise ValueError(f"Expected matched 392x854 images for {label}: {source.size}, {local.size}")
    row_y = index * (854 + header)
    draw.text((gutter, row_y + 7), f"{label} | left source | right local v58 | full RGB MAE {mae(source, local)}", font=font, fill="#fff")
    canvas.paste(source, (gutter, row_y + header))
    canvas.paste(local, (392 + gutter * 2, row_y + header))
    item = {
        "state": label,
        "source": f"../pass-19/source-frames/{source_name}",
        "local": local_name,
        "dimensions": [392, 854],
        "fullFrameRGBMAE": mae(source, local),
        "interpretation": "localized image-distance diagnostic; not a similarity percentage",
    }
    if board_box:
        item["boardRegionRGBMAE"] = mae(source.crop(board_box), local.crop(board_box))
        item["boardRegion"] = list(board_box)
    if tip_box:
        item["ruleTipRegionRGBMAE"] = mae(source.crop(tip_box), local.crop(tip_box))
        item["ruleTipRegion"] = list(tip_box)
    diagnostics.append(item)

canvas.save(ROOT / "pass22-source-local-comparison.png", optimize=True)
(ROOT / "pass22-image-diagnostics.json").write_text(json.dumps(diagnostics, indent=2) + "\n")
