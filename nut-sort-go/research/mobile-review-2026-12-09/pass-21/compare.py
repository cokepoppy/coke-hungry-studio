#!/usr/bin/env python3
"""Build source/local diagnostics for the captured early result-screen states."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "pass-19" / "source-frames"
PAIRS = [
    (
        "Level 1-2 result reveal, source 20.6 s",
        "l12-result-reveal-20.6.png",
        "pass21-level1-392x854-online-frame-result-reveal.png",
        "pass19-level1-392x854-online-frame-result-reveal.png",
    ),
    (
        "Level 1-2 Home tutorial, source 21.0 s",
        "l12-result-home-tutorial-21.0.png",
        "pass21-level1-392x854-online-frame-result-home-tutorial.png",
        None,
    ),
    (
        "Level 3 result reveal, source 43.5 s",
        "l3-result-reveal-43.5.png",
        "pass21-level3-392x854-online-frame-result-reveal.png",
        "pass19-level3-392x854-online-frame-result-reveal.png",
    ),
    (
        "Level 3 result screen, source 44.0 s",
        "l3-result-home-tutorial-44.0.png",
        "pass21-level3-392x854-online-frame-result-home-tutorial.png",
        None,
    ),
]

font = ImageFont.load_default()
gutter = 8
header = 26
canvas = Image.new("RGB", (392 * 2 + gutter * 2, len(PAIRS) * (854 + header)), "#151629")
draw = ImageDraw.Draw(canvas)
diagnostics = []

for index, (label, source_name, local_name, pass19_file) in enumerate(PAIRS):
    source = Image.open(SOURCE / source_name).convert("RGB")
    local = Image.open(ROOT / local_name).convert("RGB")
    if source.size != (392, 854) or local.size != source.size:
        raise ValueError(f"Expected matched 392x854 images for {label}, found {source.size} and {local.size}")
    mean_error = round(sum(ImageStat.Stat(ImageChops.difference(source, local)).mean) / 3, 3)
    row_y = index * (854 + header)
    draw.text((gutter, row_y + 6), f"{label} | left source | right local v57 | RGB MAE {mean_error}", font=font, fill="#ffffff")
    canvas.paste(source, (gutter, row_y + header))
    canvas.paste(local, (392 + gutter * 2, row_y + header))
    record = {
        "comparison": label,
        "sourceFile": f"../pass-19/source-frames/{source_name}",
        "localFile": local_name,
        "dimensions": [392, 854],
        "meanAbsoluteRGBError": mean_error,
        "interpretation": "localized image-distance diagnostic; not a fidelity percentage",
    }
    if pass19_file is not None:
        previous_local = Image.open(ROOT.parent / "pass-19" / pass19_file).convert("RGB")
        old_error = round(sum(ImageStat.Stat(ImageChops.difference(source, previous_local)).mean) / 3, 3)
        record["pass19MeanAbsoluteRGBError"] = old_error
        record["deltaFromPass19"] = round(mean_error - old_error, 3)
    diagnostics.append(record)

canvas.save(ROOT / "pass21-source-local-comparison.png", optimize=True)
(ROOT / "pass21-image-diagnostics.json").write_text(json.dumps(diagnostics, indent=2) + "\n")
