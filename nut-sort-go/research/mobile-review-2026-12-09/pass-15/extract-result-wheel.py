#!/usr/bin/env python3
"""Extract the source Level 4 reward wheel at its native screenshot scale."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "nut-sort-go/research/mobile-review-2026-12-08/pass-12/source-result-wallet12-58.1-pts-1737000.png"
OUTPUT = ROOT / "nut-sort-go/assets/nut-sort/reward-wheel.png"
EXPECTED_SHA256 = "92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826"
RECT = (159, 444, 233, 518)

source_hash = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
if source_hash != EXPECTED_SHA256:
    raise SystemExit(f"Source frame hash mismatch: {source_hash}")

image = np.asarray(Image.open(SOURCE).convert("RGB"), dtype=np.float32)
x0, y0, x1, y1 = RECT
pixels = image[y0:y1, x0:x1]
y, x = np.mgrid[0:pixels.shape[0], 0:pixels.shape[1]]
radius = np.sqrt((x - 37.0) ** 2 + (y - 37.0) ** 2)
# The wheel is a circular 3D token. Keep its native pixels and remove the
# sampled blue result-screen field just outside the round silhouette.
alpha = np.clip((36.2 - radius) / 1.25, 0.0, 1.0)
rgba = np.dstack([pixels, alpha * 255]).round().astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(OUTPUT)
print(f"saved {OUTPUT} from {RECT}, source sha256={source_hash}")
