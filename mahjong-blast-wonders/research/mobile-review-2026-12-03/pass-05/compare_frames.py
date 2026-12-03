from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parent
source_path = ROOT / "source-39.000s.png"
local_path = ROOT / "level-2-source-counter-opening-390x844.png"
source_bytes = source_path.read_bytes()
local_bytes = local_path.read_bytes()
source = Image.open(source_path).convert("RGB")
local = Image.open(local_path).convert("RGB").resize(source.size, Image.Resampling.LANCZOS)
local.save(ROOT / "aligned-local-opening-294x640.png")

source_pixels = np.asarray(source, dtype=np.int16)
local_pixels = np.asarray(local, dtype=np.int16)
difference = np.abs(source_pixels - local_pixels)
channel_max = difference.max(axis=2)


def measure(box: tuple[int, int, int, int]) -> dict[str, float]:
    x0, y0, x1, y1 = box
    region = difference[y0:y1, x0:x1]
    maximum = channel_max[y0:y1, x0:x1]
    return {
        "rgbMae": round(float(region.mean()), 4),
        "pixelsWithin16MaxChannel": round(float((maximum <= 16).mean() * 100), 2),
    }


width, height = source.size
preview = np.clip(difference * 3, 0, 255).astype(np.uint8)
Image.fromarray(preview).save(ROOT / "absolute-difference-opening-x3.png")
comparison = {
    "source": {
        "file": source_path.name,
        "sha256": hashlib.sha256(source_bytes).hexdigest(),
        "timeSeconds": 39.0,
        "pts": "1167000/29939",
        "dimensions": [width, height],
    },
    "local": {
        "file": local_path.name,
        "sha256": hashlib.sha256(local_bytes).hexdigest(),
        "originalDimensions": list(Image.open(local_path).size),
        "resizedDimensions": [width, height],
        "resize": "Pillow Lanczos; no crop, registration, or color correction",
    },
    "regions": {
        "fullFrame": measure((0, 0, width, height)),
        "hud": measure((0, 42, width, 106)),
        "board": measure((34, 120, 260, 500)),
        "powerups": measure((0, 500, width, 590)),
        "bottom": measure((0, 590, width, height)),
    },
    "interpretation": "Raw pixel-error diagnostics; not a similarity percentage.",
    "artifacts": ["aligned-local-opening-294x640.png", "absolute-difference-opening-x3.png"],
}
(ROOT / "comparison.json").write_text(json.dumps(comparison, indent=2) + "\n")
print(json.dumps(comparison, indent=2))
