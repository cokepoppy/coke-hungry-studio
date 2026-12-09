#!/usr/bin/env python3
"""Build repeatable same-size source/local early-clear comparisons."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "pass-19" / "source-frames"
PREVIOUS = ROOT.parent / "pass-19" / "pass19-image-diagnostics.json"
PAIRS = [
    (
        "Level 3 expanded clear",
        "l3-clear-expanded-42.0.png",
        "pass20-level3-392x854-online-frame-clear-animation-expanded-50ms.png",
        "Level 3 expanded clear",
    ),
    (
        "Level 3 settled clear",
        "l3-clear-settled-42.3.png",
        "pass20-level3-392x854-online-frame-clear-animation-settled-420ms.png",
        "Level 3 settled clear",
    ),
    (
        "Level 3 result reveal",
        "l3-result-reveal-43.5.png",
        "pass20-level3-392x854-online-frame-result-reveal.png",
        "Level 3 result",
    ),
    (
        "Level 1-2 settled clear",
        "l12-clear-settled-19.4.png",
        "pass20-level1-392x854-online-frame-clear-animation-settled-420ms.png",
        "Level 1-2 settled clear",
    ),
    (
        "Level 1-2 result reveal",
        "l12-result-reveal-20.6.png",
        "pass20-level1-392x854-online-frame-result-reveal.png",
        "Level 1-2 result",
    ),
]

previous = {item["comparison"]: item["meanAbsoluteRGBError"] for item in json.loads(PREVIOUS.read_text())}
font = ImageFont.load_default()
gutter = 8
header = 26
canvas = Image.new("RGB", (392 * 2 + gutter * 2, len(PAIRS) * (854 + header)), "#151629")
draw = ImageDraw.Draw(canvas)
diagnostics = []

for index, (label, source_name, local_name, baseline_label) in enumerate(PAIRS):
    source_path = SOURCE / source_name
    local_path = ROOT / local_name
    source = Image.open(source_path).convert("RGB")
    local = Image.open(local_path).convert("RGB")
    if source.size != (392, 854) or local.size != source.size:
        raise ValueError(f"Expected matched 392x854 images for {label}, found {source.size} and {local.size}")
    mean_error = round(sum(ImageStat.Stat(ImageChops.difference(source, local)).mean) / 3, 3)
    row_y = index * (854 + header)
    draw.text((gutter, row_y + 6), f"{label} | left source | right local v56 | RGB MAE {mean_error}", font=font, fill="#ffffff")
    canvas.paste(source, (gutter, row_y + header))
    canvas.paste(local, (392 + gutter * 2, row_y + header))
    diagnostics.append(
        {
            "comparison": label,
            "sourceFile": f"../pass-19/source-frames/{source_name}",
            "localFile": local_name,
            "dimensions": [392, 854],
            "meanAbsoluteRGBError": mean_error,
            "pass19MeanAbsoluteRGBError": previous[baseline_label],
            "deltaFromPass19": round(mean_error - previous[baseline_label], 3),
            "interpretation": "localized image-distance diagnostic; not a fidelity percentage",
        }
    )

canvas.save(ROOT / "pass20-source-local-comparison.png", optimize=True)
(ROOT / "pass20-image-diagnostics.json").write_text(json.dumps(diagnostics, indent=2) + "\n")
