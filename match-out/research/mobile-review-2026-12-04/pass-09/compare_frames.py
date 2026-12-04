from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parent
source_path = ROOT / "source-level-2-25.9853.png"
local_path = ROOT / "pass09-level-2-opening-390x844.png"
source_bytes = source_path.read_bytes()
local_bytes = local_path.read_bytes()
source = Image.open(source_path).convert("RGB")
local = Image.open(local_path).convert("RGB").resize(source.size, Image.Resampling.LANCZOS)
local.save(ROOT / "pass09-aligned-local-opening-294x640.png")

source_pixels = np.asarray(source, dtype=np.int16)
local_pixels = np.asarray(local, dtype=np.int16)
difference = np.abs(source_pixels - local_pixels)
channel_max = difference.max(axis=2)
source_hsv = np.asarray(source.convert("HSV"), dtype=np.uint8)
local_hsv = np.asarray(local.convert("HSV"), dtype=np.uint8)


def saturated_envelope(hsv: np.ndarray) -> dict[str, object]:
    # Approximate the colorful toy/food silhouette while excluding the HUD and
    # lower controls. This is a transparent threshold mask, not semantic AI.
    y_grid = np.arange(hsv.shape[0])[:, None]
    mask = (hsv[:, :, 1] > 160) & (hsv[:, :, 2] > 60) & (y_grid >= 200) & (y_grid < 550)
    y, x = np.where(mask)
    return {
        "mask": "HSV saturation > 160, value > 60, y in [200,550)",
        "bboxXYXY": [int(x.min()), int(y.min()), int(x.max() + 1), int(y.max() + 1)],
        "colorfulPixelCount": int(len(x)),
    }


def measure(box: tuple[int, int, int, int]) -> dict[str, float]:
    x0, y0, x1, y1 = box
    region = difference[y0:y1, x0:x1]
    maximum = channel_max[y0:y1, x0:x1]
    return {
        "rgbMae": round(float(region.mean()), 4),
        "pixelsWithin16MaxChannel": round(float((maximum <= 16).mean() * 100), 2),
    }


width, height = source.size
Image.fromarray(np.clip(difference * 3, 0, 255).astype(np.uint8)).save(ROOT / "pass09-absolute-difference-opening-x3.png")
pass08 = json.loads((ROOT.parent / "pass-08" / "comparison.json").read_text())
pass08_source = Image.open(ROOT.parent / "pass-08" / "source-level-2-25.9853.png").convert("RGB")
pass08_local = Image.open(ROOT.parent / "pass-08" / "aligned-local-opening-294x640.png").convert("RGB")
pass08_difference = np.abs(np.asarray(pass08_source, dtype=np.int16) - np.asarray(pass08_local, dtype=np.int16))
pass08_max = pass08_difference.max(axis=2)


def baseline_measure(box: tuple[int, int, int, int]) -> dict[str, float]:
    x0, y0, x1, y1 = box
    region = pass08_difference[y0:y1, x0:x1]
    maximum = pass08_max[y0:y1, x0:x1]
    return {
        "rgbMae": round(float(region.mean()), 4),
        "pixelsWithin16MaxChannel": round(float((maximum <= 16).mean() * 100), 2),
    }


result = {
    "source": {
        "file": source_path.name,
        "sha256": hashlib.sha256(source_bytes).hexdigest(),
        "requestedFrameSeconds": 26.0,
        "actualDecodedTimeSeconds": 25.9853039412,
        "sourcePresentationTimestamp": "Not separately archived; this checkout has the decoded frame PNG but not the partial source video stream.",
        "dimensions": [width, height],
        "origin": "third-party gameplay video frame, Match Out at 00:25.9853",
        "url": "https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s",
        "pixelEnvelope": saturated_envelope(source_hsv),
    },
    "local": {
        "file": local_path.name,
        "sha256": hashlib.sha256(local_bytes).hexdigest(),
        "originalDimensions": list(Image.open(local_path).size),
        "resizedDimensions": [width, height],
        "resize": "Pillow Lanczos; full-frame resize to source dimensions, no crop or registration",
        "pixelEnvelope": saturated_envelope(local_hsv),
    },
    "comparison": {
        "fullFrame": measure((0, 0, width, height)),
        "headerAndGoal": measure((0, 0, width, 141)),
        "boardAndCollection": measure((0, 141, width, 545)),
        "boosters": measure((0, 545, width, 614)),
        "bottomInset": measure((0, 614, width, height)),
        "pass08Baseline": {
            "fullFrame": baseline_measure((0, 0, width, height)),
            "boardAndCollection": baseline_measure((0, 141, width, 545)),
            "boardAndCollectionDelta16": round(float((channel_max[141:545] <= 16).mean() * 100), 2),
            "baselineBoardAndCollectionDelta16": round(float((pass08_max[141:545] <= 16).mean() * 100), 2),
        },
        "interpretation": "Raw pixel-error statistics only; not a similarity percentage.",
    },
}
result["comparison"]["pass08Baseline"]["fullFrameRgbMaeDelta"] = round(result["comparison"]["fullFrame"]["rgbMae"] - result["comparison"]["pass08Baseline"]["fullFrame"]["rgbMae"], 4)
result["comparison"]["pass08Baseline"]["boardAndCollectionRgbMaeDelta"] = round(result["comparison"]["boardAndCollection"]["rgbMae"] - result["comparison"]["pass08Baseline"]["boardAndCollection"]["rgbMae"], 4)
(ROOT / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
