#!/usr/bin/env python3
"""Same-size still-frame comparison for the Level 2 board calibration pass."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
PREVIOUS = HERE.parent / "pass-06"
FILES = {
    "openingSource": (PREVIOUS, "source-level2-06s-290x640.png"),
    "openingBefore": (PREVIOUS, "level2-opening-after-290x640.png"),
    "openingAfter": (HERE, "level2-opening-after-290x640.png"),
    "exitSource": (PREVIOUS, "source-level2-07s-290x640.png"),
    "exitBefore": (PREVIOUS, "level2-exit-200ms-after-290x640.png"),
    "exitAfter": (HERE, "level2-exit-200ms-after-290x640.png"),
    "clearedSource": (PREVIOUS, "source-level2-08s-290x640.png"),
    "clearedBefore": (PREVIOUS, "level2-after-first-exit-after-290x640.png"),
    "clearedAfter": (HERE, "level2-after-first-exit-after-290x640.png"),
}

def load(key: str) -> Image.Image:
    folder, name = FILES[key]
    return Image.open(folder / name).convert("RGB")

def digest(key: str) -> str:
    folder, name = FILES[key]
    return hashlib.sha256((folder / name).read_bytes()).hexdigest()

def stats(left: Image.Image, right: Image.Image, crop: tuple[int, int, int, int] | None = None) -> dict:
    a, b = np.asarray(left), np.asarray(right)
    if crop:
        x1, y1, x2, y2 = crop
        a, b = a[y1:y2, x1:x2], b[y1:y2, x1:x2]
    delta = np.abs(a.astype(np.int16) - b.astype(np.int16))
    return {
        "rgbMeanAbsoluteError": round(float(delta.mean()), 4),
        "pixelsWithin16MaxChannelPct": round(float((delta.max(axis=2) <= 16).mean() * 100), 2),
        "regionPx": [int(a.shape[1]), int(a.shape[0])],
    }

def path_mask(image: Image.Image) -> np.ndarray:
    a = np.asarray(image)
    return (a[:, :, 0] < 100) & (a[:, :, 1] < 110) & (a[:, :, 2] < 150)

def dice(left: Image.Image, right: Image.Image, crop=(74, 245, 218, 425)) -> float:
    x1, y1, x2, y2 = crop
    a, b = path_mask(left)[y1:y2, x1:x2], path_mask(right)[y1:y2, x1:x2]
    return round(float(2 * np.logical_and(a, b).sum() / max(a.sum() + b.sum(), 1)), 5)

images = {key: load(key) for key in FILES}
if any(image.size != (290, 640) for image in images.values()):
    raise SystemExit("All still-frame inputs must be 290x640.")

opening_crop = (74, 245, 218, 425)
trail_crop = (142, 90, 165, 360)
comparisons = {
    "opening": {
        "source": "openingSource",
        "before": {"frame": "openingBefore", "full": stats(images["openingSource"], images["openingBefore"]), "board": stats(images["openingSource"], images["openingBefore"], opening_crop), "darkPathDice": dice(images["openingSource"], images["openingBefore"])},
        "after": {"frame": "openingAfter", "full": stats(images["openingSource"], images["openingAfter"]), "board": stats(images["openingSource"], images["openingAfter"], opening_crop), "darkPathDice": dice(images["openingSource"], images["openingAfter"])},
    },
    "firstExit": {
        "source": "exitSource",
        "before": {"frame": "exitBefore", "full": stats(images["exitSource"], images["exitBefore"]), "trail": stats(images["exitSource"], images["exitBefore"], trail_crop)},
        "after": {"frame": "exitAfter", "full": stats(images["exitSource"], images["exitAfter"]), "trail": stats(images["exitSource"], images["exitAfter"], trail_crop)},
    },
    "clearedBoard": {
        "source": "clearedSource",
        "before": {"frame": "clearedBefore", "full": stats(images["clearedSource"], images["clearedBefore"]), "board": stats(images["clearedSource"], images["clearedBefore"], opening_crop)},
        "after": {"frame": "clearedAfter", "full": stats(images["clearedSource"], images["clearedAfter"]), "board": stats(images["clearedSource"], images["clearedAfter"], opening_crop)},
    },
}
report = {
    "dimensionsPx": [290, 640],
    "metricLimit": "Raw still-frame diagnostics for sampled Level 2 states only; not a whole-game similarity score.",
    "source": {
        "youtubeUrl": "https://www.youtube.com/watch?v=FstZjKyfxXM",
        "videoSha256": "04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7",
        "timescale": 15360,
        "frames": {"opening": {"seconds": 6, "pts": 92160, "sha256": "e8a63a36bb5ec20bf4e9640dafc614ff2f24bd510d97fb6796f4b1e737e42cd5"}, "firstExit": {"seconds": 7, "pts": 107520, "sha256": "d927a08f5210bcb79d70f75a6ef32a02e19da39afc59900ae9fa2e96c33f9a7e"}, "cleared": {"seconds": 8, "pts": 122880, "sha256": "abc449b3804dab0ad61ef20e30b800c673ba85f9b18e48ab9714f852b2827e7d"}},
    },
    "files": {key: {"name": FILES[key][1], "sha256": digest(key)} for key in FILES},
    "cropsPx": {"openingBoard": list(opening_crop), "firstExitTrail": list(trail_crop)},
    "comparisons": comparisons,
}
(HERE / "pixel-comparison.json").write_text(json.dumps(report, indent=2) + "\n")

font = ImageFont.load_default()
rows = [
    ("Level 2 opening · source 6s / PTS 92160", ["openingSource", "openingBefore", "openingAfter"], ["YouTube source", "pass-06 before", "pass-07 after"]),
    ("First exit · source 7s / PTS 107520", ["exitSource", "exitBefore", "exitAfter"], ["YouTube source", "pass-06 before", "pass-07 after"]),
    ("One arrow cleared · source 8s / PTS 122880", ["clearedSource", "clearedBefore", "clearedAfter"], ["YouTube source", "pass-06 before", "pass-07 after"]),
]
canvas = Image.new("RGB", (870, len(rows) * 660), "white")
draw = ImageDraw.Draw(canvas)
y = 0
for title, keys, labels in rows:
    draw.text((6, y + 3), title, fill="black", font=font)
    y += 20
    for col, (key, label) in enumerate(zip(keys, labels)):
        draw.text((col * 290 + 6, y + 3), label, fill="black", font=font)
        canvas.paste(images[key], (col * 290, y + 18))
    y += 658
canvas.crop((0, 0, 870, y)).save(HERE / "source-local-comparison.png")
print(json.dumps({"outputs": ["pixel-comparison.json", "source-local-comparison.png"], "opening": comparisons["opening"], "firstExit": comparisons["firstExit"], "clearedBoard": comparisons["clearedBoard"]}, indent=2))
