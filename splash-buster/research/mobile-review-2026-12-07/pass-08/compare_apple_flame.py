from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source/store-screenshot-02-552x1200.jpg"
PLUME = HERE / "store-layout-apple-v12-plume-after-touch-440x956.png"
IMPACT = HERE / "store-layout-apple-impact-baseline-after-touch-440x956.png"
ROI = (230, 450, 322, 900)  # central projectile corridor in the Apple 552x1200 image


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB").resize((552, 1200), Image.Resampling.LANCZOS), dtype=np.int16)


def warm_mask(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    return (r > 160) & (g > 65) & (r > g * 1.08) & (g > b * 1.15)


def compare(source: np.ndarray, local: np.ndarray) -> dict[str, float | int]:
    x0, y0, x1, y1 = ROI
    src = source[y0:y1, x0:x1]
    dst = local[y0:y1, x0:x1]
    src_warm, local_warm = warm_mask(src), warm_mask(dst)
    union = int((src_warm | local_warm).sum())
    return {
        "rgbMae255": round(float(np.abs(src - dst).mean()), 4),
        "maxChannelDelta16OrLessPercent": round(float((np.abs(src - dst).max(axis=2) <= 16).mean() * 100), 4),
        "sourceWarmPixels": int(src_warm.sum()),
        "localWarmPixels": int(local_warm.sum()),
        "warmMaskIoU": round(int((src_warm & local_warm).sum()) / union if union else 1.0, 4),
    }


source = load(SOURCE)
plume, impact = load(PLUME), load(IMPACT)
result = {
    "reference": {
        "file": "source/store-screenshot-02-552x1200.jpg",
        "sha256": sha256(SOURCE),
        "sizePx": [552, 1200],
        "stateRelation": "official promo still and local Level 1 touch replay are different board states; these ROI values are diagnostics only",
    },
    "localCaptures": {
        "plume": {"file": PLUME.name, "sha256": sha256(PLUME), "captureDelayAfterTouchMs": 150},
        "impact": {"file": IMPACT.name, "sha256": sha256(IMPACT), "captureDelayAfterTouchMs": 420},
        "normalizedToPx": [552, 1200],
        "resampling": "Pillow Lanczos; no crop or registration",
    },
    "roi": {"xyxy": list(ROI), "description": "central warm projectile corridor on the current official promo screenshot; not a matched gameplay state"},
    "diagnostics": {"plume": compare(source, plume), "impact": compare(source, impact)},
    "interpretation": "Not a similarity score. The source promo depicts a different tower and level; the crop only records the visible warm shot-effect corridor for review.",
}
(HERE / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
