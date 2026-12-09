#!/usr/bin/env python3
"""Measure the Pass 17 source-frame crop expansion against the saved source."""

from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source-12.6817s.png"
BEFORE = HERE / "local-before-346x640.png"
AFTER = HERE / "local-after-346x640.png"
NEW_RECTS = {
    2: (150, 95, 198, 148), 3: (198, 95, 246, 148),
    5: (52, 155, 100, 208), 6: (101, 155, 149, 208),
    7: (150, 155, 198, 208), 8: (198, 155, 246, 208),
    9: (249, 155, 297, 208), 11: (101, 215, 149, 268),
    17: (150, 275, 198, 328), 18: (198, 275, 246, 328),
    20: (52, 335, 100, 388), 21: (101, 335, 149, 388),
    22: (150, 335, 198, 388), 23: (198, 335, 246, 388),
    25: (52, 395, 100, 448), 26: (101, 395, 149, 448),
    29: (249, 395, 297, 448),
}
REGIONS = {
    "full": (0, 0, 346, 640),
    "hud": (0, 0, 346, 72),
    "board": (45, 80, 301, 571),
    "tile-footprint": (50, 94, 296, 568),
    "annotated-front-stack": (47, 120, 295, 236),
    "lower-stack": (47, 260, 298, 550),
    "boosters": (0, 570, 346, 640),
}


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def measure(source, local):
    if source.size != local.size:
        raise ValueError(f"Viewport mismatch: {source.size} vs {local.size}")
    diff = ImageChops.difference(source, local)
    raw = diff.tobytes()
    return {
        "rgb_mae": round(sum(ImageStat.Stat(diff).mean) / 3, 4),
        "pixels_max_channel_delta_le_16_fraction": round(
            sum(max(raw[i:i + 3]) <= 16 for i in range(0, len(raw), 3)) / (len(raw) // 3), 6
        ),
    }


def measure_mask(source, local, rects):
    mask = Image.new("1", source.size, 0)
    draw = ImageDraw.Draw(mask)
    for x0, y0, x1, y1 in rects:
        draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    difference = ImageChops.difference(source, local)
    values = [difference.getpixel((x, y)) for y in range(640) for x in range(346) if mask.getpixel((x, y))]
    return {
        "pixels": len(values),
        "rgb_mae": round(sum(sum(pixel) for pixel in values) / (3 * len(values)), 4),
        "pixels_max_channel_delta_le_16_fraction": round(sum(max(pixel) <= 16 for pixel in values) / len(values), 6),
    }


source = Image.open(SOURCE).convert("RGB")
before = Image.open(BEFORE).convert("RGB")
after = Image.open(AFTER).convert("RGB")
report = {
    "method": "346x640 native-size RGB, DPR 1, direct same-viewport comparison without alignment or color correction. MAE and threshold fraction are diagnostics, not similarity percentages.",
    "viewport": {"width": 346, "height": 640, "dpr": 1},
    "source": {"file": SOURCE.name, "requestedTimeSeconds": 12.6817, "actualTimeSeconds": 12.681656, "pts": "1141349/90000", "sha256": digest(SOURCE)},
    "before": {"file": BEFORE.name, "source": "Pass 16 capture copied byte-for-byte", "sha256": digest(BEFORE)},
    "after": {"file": AFTER.name, "sha256": digest(AFTER)},
    "newlyMappedLocalFixtureIds": sorted(NEW_RECTS),
    "newlyMappedVisibleSourceRects": list(NEW_RECTS.values()),
    "comparisons": {
        "before": {name: measure(source.crop(box), before.crop(box)) for name, box in REGIONS.items()},
        "after": {name: measure(source.crop(box), after.crop(box)) for name, box in REGIONS.items()},
    },
    "newlyMappedCropUnion": {
        "before": measure_mask(source, before, list(NEW_RECTS.values())),
        "after": measure_mask(source, after, list(NEW_RECTS.values())),
        "note": "Union of 17 manually assigned visible grid rectangles; overlapping pixels count once. IDs remain local fixture IDs and unreadable faces are not identified.",
    },
}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
sheet = Image.new("RGB", (346 * 3, 664), (24, 26, 36))
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
for index, (label, image) in enumerate((("SOURCE", source), ("PASS 16", before), ("PASS 17", after))):
    x = index * 346
    draw.text((x + 8, 7), label, fill=(238, 235, 225), font=font)
    sheet.paste(image, (x, 24))
sheet.save(HERE / "source-before-after-sheet.png")
print(json.dumps(report, indent=2))
