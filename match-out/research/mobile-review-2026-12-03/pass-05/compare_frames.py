from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parent
source_path = ROOT.parent / "pass-04" / "source-level-2-25.9853.png"
local_path = ROOT / "level-2-reference-pool-opening-390x844.png"
source_bytes = source_path.read_bytes()
local_bytes = local_path.read_bytes()
source = Image.open(source_path).convert("RGB")
local = Image.open(local_path).convert("RGB").resize(source.size, Image.Resampling.LANCZOS)
local.save(ROOT / "aligned-local-reference-pool-294x640.png")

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
diff_preview = np.clip(difference * 3, 0, 255).astype(np.uint8)
Image.fromarray(diff_preview).save(ROOT / "absolute-difference-reference-pool-x3.png")
result = {
    "source": {
        "file": "../pass-04/source-level-2-25.9853.png",
        "sha256": hashlib.sha256(source_bytes).hexdigest(),
        "actualDecodedTimeSeconds": 25.9853039412,
        "dimensions": [width, height],
        "origin": "third-party gameplay video frame, Match Out at 00:25.9853; source PNG retained in pass-04",
    },
    "local": {
        "file": local_path.name,
        "sha256": hashlib.sha256(local_bytes).hexdigest(),
        "originalDimensions": list(Image.open(local_path).size),
        "resizedDimensions": [width, height],
        "resize": "Pillow Lanczos; full-frame resize to source dimensions, no crop or registration",
    },
    "comparison": {
        "fullFrame": measure((0, 0, width, height)),
        "headerAndGoal": measure((0, 0, width, 141)),
        "boardAndCollection": measure((0, 141, width, 545)),
        "boosters": measure((0, 545, width, 614)),
        "bottomInset": measure((0, 614, width, height)),
        "interpretation": "Raw pixel-error statistics only; not a similarity percentage.",
    },
    "artifacts": ["aligned-local-reference-pool-294x640.png", "absolute-difference-reference-pool-x3.png"],
}
(ROOT / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
review_path = ROOT / "review.json"
review = json.loads(review_path.read_text())
review["pixelComparison"] = result["comparison"]
review_path.write_text(json.dumps(review, indent=2) + "\n")
print(json.dumps(result, indent=2))
