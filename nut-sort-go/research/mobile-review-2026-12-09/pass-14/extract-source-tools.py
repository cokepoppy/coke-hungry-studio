#!/usr/bin/env python3
"""Extract the Level 4 tool buttons from the retained native-size source frame."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png"
OUTPUT = ROOT / "nut-sort-go/assets/nut-sort"
EXPECTED_SHA256 = "e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513"
MATTE = np.array([26.0, 21.0, 54.0], dtype=np.float32)
RECTS = {
    "tool-undo": (68, 720, 140, 797),
    "tool-hint": (160, 720, 232, 797),
    "tool-add-bolt": (250, 720, 322, 797),
}

source_hash = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
if source_hash != EXPECTED_SHA256:
    raise SystemExit(f"Source frame hash mismatch: {source_hash}")
OUTPUT.mkdir(parents=True, exist_ok=True)
source = np.asarray(Image.open(SOURCE).convert("RGB"), dtype=np.float32)

for name, (x0, y0, x1, y1) in RECTS.items():
    pixels = source[y0:y1, x0:x1]
    difference = pixels - MATTE[None, None, :]
    distance = np.sqrt(np.sum(difference * difference, axis=2))
    # Difference matting preserves the source-frame anti-aliasing when
    # composited over the sampled #1a1536 game-screen matte.
    alpha = np.clip(distance / 64.0, 0.0, 1.0)
    safe_alpha = np.maximum(alpha, 1.0 / 255.0)[..., None]
    foreground = (pixels - MATTE[None, None, :] * (1.0 - alpha[..., None])) / safe_alpha
    foreground = np.clip(foreground, 0, 255)
    foreground[alpha == 0] = 0
    rgba = np.dstack([foreground, alpha * 255]).round().astype(np.uint8)
    path = OUTPUT / f"{name}.png"
    Image.fromarray(rgba, "RGBA").save(path)
    print(f"{name}: {x0},{y0},{x1},{y1} {path.stat().st_size} bytes")
