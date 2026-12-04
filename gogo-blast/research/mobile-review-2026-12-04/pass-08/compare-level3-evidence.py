#!/usr/bin/env python3
"""Compare exact YouTube Level 3 frames with same-size Chrome touch captures."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source-frames"
BEFORE = HERE
AFTER = HERE
FRAME_STATES = {
    16: "Level 3 opened · 0% · nine arrows",
    17: "Level 3 · 0% · nine arrows",
    18: "First clear · 11% · blue exit trail",
    19: "22% · Combo 2",
    20: "33% · Combo 3",
    21: "44% · Combo 4",
    22: "67% · Combo 6 (source skips the local 56% checkpoint)",
    23: "78% · Combo 7",
    24: "89% · Combo 8",
    25: "100% · Combo 9",
    26: "100% · empty board",
    27: "Level 3 victory · Level 4 / Normal / Back",
}

def png(path: Path) -> Image.Image:
    result = Image.open(path).convert("RGB")
    if result.size != (290, 640):
        raise ValueError(f"Expected a 290x640 frame: {path}")
    return result

def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

def rgb_stats(source: Image.Image, local: Image.Image, crop=None) -> dict:
    a = np.asarray(source).astype(np.int16)
    b = np.asarray(local).astype(np.int16)
    if crop:
        x1, y1, x2, y2 = crop
        a, b = a[y1:y2, x1:x2], b[y1:y2, x1:x2]
    delta = np.abs(a - b)
    return {
        "rgbMeanAbsoluteError": round(float(delta.mean()), 4),
        "pixelsWithin16MaxChannelPct": round(float((delta.max(axis=2) <= 16).mean() * 100), 2),
        "regionPx": [int(delta.shape[1]), int(delta.shape[0])],
    }

def path_mask(image: Image.Image) -> np.ndarray:
    rgb = np.asarray(image).astype(np.int32)
    luma = (rgb[:, :, 0] * 299 + rgb[:, :, 1] * 587 + rgb[:, :, 2] * 114) // 1000
    return luma < 105

def path_stats(source: Image.Image, local: Image.Image, crop=(72, 265, 220, 400)) -> dict:
    x1, y1, x2, y2 = crop
    a, b = path_mask(source)[y1:y2, x1:x2], path_mask(local)[y1:y2, x1:x2]
    intersection = np.logical_and(a, b).sum()
    union = np.logical_or(a, b).sum()
    near_a, near_b = np.zeros_like(a), np.zeros_like(b)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            y = slice(max(0, dy), min(a.shape[0], a.shape[0] + dy))
            x = slice(max(0, dx), min(a.shape[1], a.shape[1] + dx))
            sy = slice(max(0, -dy), min(a.shape[0], a.shape[0] - dy))
            sx = slice(max(0, -dx), min(a.shape[1], a.shape[1] - dx))
            near_a[y, x] |= a[sy, sx]
            near_b[y, x] |= b[sy, sx]
    precision = np.logical_and(b, near_a).sum() / max(b.sum(), 1)
    recall = np.logical_and(a, near_b).sum() / max(a.sum(), 1)
    return {
        "sourcePathPixels": int(a.sum()),
        "localPathPixels": int(b.sum()),
        "exactIoU": round(float(intersection / max(union, 1)), 5),
        "twoPxTolerantF1": round(float(2 * precision * recall / max(precision + recall, 1e-9)), 5),
        "cropPx": list(crop),
    }

def blue_mask(rgb: np.ndarray) -> np.ndarray:
    return (rgb[:, :, 0] < 120) & (rgb[:, :, 1] > 75) & (rgb[:, :, 1] < 190) & (rgb[:, :, 2] > 135) & (rgb[:, :, 2] < 240) & ((rgb[:, :, 2] - rgb[:, :, 0]) > 50)

def trail_stats(source: Image.Image, local: Image.Image, crop=(78, 95, 93, 240)) -> dict:
    x1, y1, x2, y2 = crop
    a, b = np.asarray(source).astype(np.int16), np.asarray(local).astype(np.int16)
    source_crop, local_crop = a[y1:y2, x1:x2], b[y1:y2, x1:x2]
    source_blue, local_blue = blue_mask(source_crop), blue_mask(local_crop)
    overlap = np.logical_and(source_blue, local_blue).sum()
    union = np.logical_or(source_blue, local_blue).sum()
    return {
        "roiPx": list(crop),
        "sourceBluePixels": int(source_blue.sum()),
        "localBluePixels": int(local_blue.sum()),
        "blueIoU": round(float(overlap / max(union, 1)), 5),
        "blueDice": round(float(2 * overlap / max(source_blue.sum() + local_blue.sum(), 1)), 5),
        "rgb": rgb_stats(Image.fromarray(source_crop.astype(np.uint8)), Image.fromarray(local_crop.astype(np.uint8))),
    }

def capture(name: str, folder: Path = HERE) -> dict:
    file = folder / name
    return {"file": name, "sha256": digest(file)}

source_files = {sec: SOURCE / f"source-level3-{sec:02d}s-290x640.png" for sec in FRAME_STATES}
sources = {sec: png(path) for sec, path in source_files.items()}
local_files = {
    "openingBefore": "level3-opening-before-290x640.png",
    "openingAfter": "level3-opening-after-290x640.png",
    "firstExitBefore": "level3-first-exit-255ms-before-290x640.png",
    "firstExitAfter": "level3-first-exit-255ms-after-290x640.png",
    "empty100Before": "level3-100pct-before-290x640.png",
    "empty100After": "level3-100pct-after-290x640.png",
    "victoryBefore": "level3-result-before-290x640.png",
    "victoryAfter": "level3-result-after-290x640.png",
}
locals_ = {key: png(HERE / name) for key, name in local_files.items()}

comparisons = {
    "level3Opening16s": {
        "sourceSecond": 16, "sourcePTS": 245760,
        "sourceFile": capture(source_files[16].name, SOURCE),
        "before": {**capture(local_files["openingBefore"]), "full": rgb_stats(sources[16], locals_["openingBefore"])},
        "after": {**capture(local_files["openingAfter"]), "full": rgb_stats(sources[16], locals_["openingAfter"]), "boardPathMask": path_stats(sources[16], locals_["openingAfter"])},
        "change": "No Level 3 opening art change in this pass; both real-touch captures are pixel-identical.",
    },
    "level3FirstExit18s": {
        "sourceSecond": 18, "sourcePTS": 276480,
        "sourceFile": capture(source_files[18].name, SOURCE),
        "before": {**capture(local_files["firstExitBefore"]), "full": rgb_stats(sources[18], locals_["firstExitBefore"]), "trail": trail_stats(sources[18], locals_["firstExitBefore"])},
        "after": {**capture(local_files["firstExitAfter"]), "full": rgb_stats(sources[18], locals_["firstExitAfter"]), "trail": trail_stats(sources[18], locals_["firstExitAfter"])},
        "change": "The first route now clears from the board while a source-blue trail remains from the moving head to the stage edge for 760 ms.",
    },
    "level3Empty100At26s": {
        "sourceSecond": 26, "sourcePTS": 399360,
        "sourceFile": capture(source_files[26].name, SOURCE),
        "after": {**capture(local_files["empty100After"]), "full": rgb_stats(sources[26], locals_["empty100After"])},
        "localProgress": "100%", "localRemainingArrows": 0,
    },
    "level3Victory27s": {
        "sourceSecond": 27, "sourcePTS": 414720,
        "sourceFile": capture(source_files[27].name, SOURCE),
        "before": {**capture(local_files["victoryBefore"]), "full": rgb_stats(sources[27], locals_["victoryBefore"])},
        "after": {**capture(local_files["victoryAfter"]), "full": rgb_stats(sources[27], locals_["victoryAfter"])},
        "localTransition": "Full natural touch route shows Well done! / Level 4 / Normal / Back.",
    },
}

report = {
    "source": {
        "title": "GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively",
        "creator": "Empty Fellow (third-party recording)",
        "url": "https://www.youtube.com/watch?v=FstZjKyfxXM",
        "videoSha256": "04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7",
        "dimensionsPx": [290, 640], "fps": 29.999998, "ptsTimescale": 15360,
        "frames": {str(sec): {"state": FRAME_STATES[sec], "pts": sec * 15360, "file": source_files[sec].name, "sha256": digest(source_files[sec])} for sec in FRAME_STATES},
    },
    "localReplay": {
        "browser": "Chrome 158.0.8127.108", "viewportPx": [290, 640], "dpr": 1,
        "touchEmulation": True, "physicalPhone": False,
        "replayFile": "touch-replay-after-290x640.json",
        "sourceOrder": ["a", "b", "c", "f", "h", "i", "e", "d", "g"],
        "progressAfterEachClear": ["11%", "22%", "33%", "44%", "56%", "67%", "78%", "89%", "100%"],
        "resultNext": "Level 4", "runtimeErrors": [],
    },
    "metricsLimit": "Unscaled 290x640 still-frame metrics and a focused blue-trail mask compare sampled Level 3 states only. They do not rate the complete game.",
    "comparisons": comparisons,
}
(HERE / "pixel-comparison.json").write_text(json.dumps(report, indent=2) + "\n")

rows = [
    ("Level 3 opening · PTS 245760 / 16.000s", sources[16], locals_["openingBefore"], locals_["openingAfter"]),
    ("First clear · PTS 276480 / 18.000s · local 305ms after touch-up", sources[18], locals_["firstExitBefore"], locals_["firstExitAfter"]),
    ("Empty board · PTS 399360 / 26.000s", sources[26], locals_["empty100Before"], locals_["empty100After"]),
    ("Victory · PTS 414720 / 27.000s", sources[27], locals_["victoryBefore"], locals_["victoryAfter"]),
]
canvas = Image.new("RGB", (870, len(rows) * 660), "white")
draw, font = ImageDraw.Draw(canvas), ImageFont.load_default()
y = 0
for title, source, before, after in rows:
    draw.text((5, y + 2), title, fill="black", font=font)
    y += 20
    for col, (label, image) in enumerate((("YouTube source", source), ("Baseline · commit 7e648b3", before), ("Pass 08", after))):
        draw.text((col * 290 + 5, y + 2), label, fill="black", font=font)
        canvas.paste(image, (col * 290, y + 18))
    y += 658
canvas.crop((0, 0, 870, y)).save(HERE / "source-local-comparison.png")
print(json.dumps({"outputs": ["pixel-comparison.json", "source-local-comparison.png"], "opening": comparisons["level3Opening16s"], "firstExit": comparisons["level3FirstExit18s"], "empty100": comparisons["level3Empty100At26s"], "victory": comparisons["level3Victory27s"]}, indent=2))
