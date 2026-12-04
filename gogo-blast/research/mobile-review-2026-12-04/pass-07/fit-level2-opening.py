from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parent
SOURCE = Image.open(ROOT.parent / "pass-06" / "source-level2-06s-290x640.png").convert("RGB")
LOCAL = Image.open(ROOT / "level2-opening-after-290x640.png").convert("RGB")
CROP = (74, 245, 218, 425)
source = SOURCE.crop(CROP)
local = LOCAL.crop(CROP)
source_arr = np.asarray(source, dtype=np.uint8)
local_arr = np.asarray(local, dtype=np.uint8)


def dark_mask(image: np.ndarray) -> np.ndarray:
    # The arrow strokes use the dark navy ink; pale lattice dots are excluded.
    return (image[:, :, 0] < 100) & (image[:, :, 1] < 110) & (image[:, :, 2] < 150)


source_mask = dark_mask(source_arr)
local_mask = dark_mask(local_arr)


def score(mask: np.ndarray) -> tuple[float, float, float]:
    intersection = int(np.logical_and(source_mask, mask).sum())
    source_count = int(source_mask.sum())
    local_count = int(mask.sum())
    precision = intersection / max(local_count, 1)
    recall = intersection / max(source_count, 1)
    dice = 2 * intersection / max(source_count + local_count, 1)
    return dice, precision, recall


w, h = local.size
cx, cy = (w - 1) / 2, (h - 1) / 2
best = None
for scale in np.arange(0.94, 1.091, 0.002):
    inverse = 1 / scale
    for dx in range(-8, 9):
        for dy in range(-8, 9):
            # PIL maps output pixels back to the source image.
            coeffs = (
                inverse,
                0,
                cx - (cx + dx) * inverse,
                0,
                inverse,
                cy - (cy + dy) * inverse,
            )
            moved = local.transform(local.size, Image.Transform.AFFINE, coeffs, Image.Resampling.NEAREST)
            candidate = dark_mask(np.asarray(moved, dtype=np.uint8))
            dice, precision, recall = score(candidate)
            entry = {"scale": round(float(scale), 3), "dxPx": dx, "dyPx": dy, "dice": round(dice, 5), "precision": round(precision, 5), "recall": round(recall, 5)}
            if best is None or entry["dice"] > best["dice"]:
                best = entry

baseline_dice, baseline_precision, baseline_recall = score(local_mask)
scale = best["scale"]
inverse = 1 / scale
dx, dy = best["dxPx"], best["dyPx"]
coeffs = (inverse, 0, cx - (cx + dx) * inverse, 0, inverse, cy - (cy + dy) * inverse)
aligned = local.transform(local.size, Image.Transform.AFFINE, coeffs, Image.Resampling.BICUBIC)
aligned.save(ROOT / "aligned-level2-opening-144x180.png")
overlay = Image.blend(source, aligned, .5)
overlay.save(ROOT / "overlay-level2-opening-144x180.png")

report = {
    "reference": {"file": "../pass-06/source-level2-06s-290x640.png", "sourceTimeSeconds": 6, "pts": 92160, "timescale": 15360, "sha256": "e8a63a36bb5ec20bf4e9640dafc614ff2f24bd510d97fb6796f4b1e737e42cd5"},
    "local": {"file": "level2-opening-after-290x640.png", "viewportPx": [290, 640]},
    "cropPx": list(CROP),
    "mask": "dark navy path pixels: R<100, G<110, B<150; pale lattice dots excluded",
    "baseline": {"dice": round(baseline_dice, 5), "precision": round(baseline_precision, 5), "recall": round(baseline_recall, 5)},
    "bestRegistration": best,
    "limits": "The affine search is a diagnostic for board placement and scale. It cannot correct different route geometry, line weight, endpoint/head shapes, or source compression.",
}
(ROOT / "fit-level2-opening.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
