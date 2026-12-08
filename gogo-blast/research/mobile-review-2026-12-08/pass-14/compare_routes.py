#!/usr/bin/env python3
"""Compute same-size pixel-change diagnostics for the Pass 14 route replay."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent


def read_image(relative: str) -> np.ndarray:
    return np.asarray(Image.open(ROOT / relative).convert("RGB"), dtype=np.int16)


def describe_change(before: np.ndarray, after: np.ndarray, box: tuple[int, int, int, int]) -> dict:
    x1, y1, x2, y2 = box
    a = before[y1:y2, x1:x2]
    b = after[y1:y2, x1:x2]
    delta = np.max(np.abs(a - b), axis=2)
    changed_y, changed_x = np.where(delta > 16)
    changed_box = None
    if changed_x.size:
        changed_box = [
            int(changed_x.min() + x1),
            int(changed_y.min() + y1),
            int(changed_x.max() + x1 + 1),
            int(changed_y.max() + y1 + 1),
        ]
    return {
        "roi": list(box),
        "rgb_mae": round(float(np.abs(a - b).mean()), 4),
        "pixels_with_max_channel_delta_le_16_percent": round(float((delta <= 16).mean() * 100), 2),
        "pixels_with_max_channel_delta_gt_16": int(np.count_nonzero(delta > 16)),
        "changed_pixel_bbox_max_channel_delta_gt_16": changed_box,
        "interpretation": "Raw same-size pixel-change diagnostic; not a perceptual or whole-game similarity score.",
    }


def digest(relative: str) -> str:
    return hashlib.sha256((ROOT / relative).read_bytes()).hexdigest()


source_before = read_image("source-frames/79.300s-290x640.png")
source_after = read_image("source-frames/79.400s-290x640.png")
local_before = read_image("level5-after-3-290x640.png")
local_after = read_image("level5-after-4-290x640.png")

result = {
    "method": "Compare adjacent same-size frames for the source motion and the local 6%-to-8% state change. The source camera zooms/pans during this sequence, so no full-frame source-to-local similarity is claimed.",
    "sourceTransition": {
        "videoSha256": "04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7",
        "before": {"seconds": 79.3, "pts": 1218048, "progress": "6%", "file": "source-frames/79.300s-290x640.png", "sha256": digest("source-frames/79.300s-290x640.png")},
        "after": {"seconds": 79.4, "pts": 1219584, "progress": "8%", "file": "source-frames/79.400s-290x640.png", "sha256": digest("source-frames/79.400s-290x640.png")},
        "regions": {
            "frame": describe_change(source_before, source_after, (0, 0, 290, 640)),
            "board": describe_change(source_before, source_after, (0, 150, 290, 500)),
            "blueHeadMotion": describe_change(source_before, source_after, (170, 280, 210, 315)),
        },
    },
    "localTransition": {
        "viewport": [290, 640],
        "before": {"progress": "6%", "file": "level5-after-3-290x640.png", "sha256": digest("level5-after-3-290x640.png")},
        "after": {"progress": "8%", "file": "level5-after-4-290x640.png", "sha256": digest("level5-after-4-290x640.png")},
        "regions": {
            "frame": describe_change(local_before, local_after, (0, 0, 290, 640)),
            "board": describe_change(local_before, local_after, (15, 205, 273, 463)),
            "blueRoute": describe_change(local_before, local_after, (15, 288, 205, 303)),
        },
    },
    "route": {
        "id": "l5-blue-upper-east-right",
        "direction": "right",
        "sourceFrameBoardImageCenterline": [[3, 90], [185, 90]],
        "evidence": "The blue head advances right between 79.300s and 79.400s as the source progress changes from 6% to 8%. The preceding 67.000s board crop provides the corresponding full horizontal route; later source frames confirm the exit trail continues through 79.700s.",
    },
}

(ROOT / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
