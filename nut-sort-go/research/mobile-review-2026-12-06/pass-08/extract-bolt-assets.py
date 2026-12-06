#!/usr/bin/env python3
"""Extract source-visible metal hardware from the retained Level 4 frame."""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png"
OUT = ROOT / "nut-sort-go/assets/nut-sort"
OUT.mkdir(parents=True, exist_ok=True)
image = Image.open(SOURCE).convert("RGB")
parts = {
    # These native source crops isolate the top fastener cap and the exposed
    # threaded stem plus foot of an empty bolt at x=212 in the 392x854 frame.
    "bolt-tip": (192, 433, 232, 454),
    "bolt-hardware": (180, 454, 246, 559),
}
for name, rect in parts.items():
    crop = np.asarray(image.crop(rect), dtype=np.float32)
    border = np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]])
    matte = np.median(border, axis=0)
    distance = np.sqrt(((crop - matte) ** 2).sum(axis=2))
    alpha = np.clip((distance - 5.0) / 24.0, 0.0, 1.0)
    safe_alpha = np.maximum(alpha, 0.12)[..., None]
    foreground = np.clip((crop - matte[None, None, :] * (1.0 - alpha[..., None])) / safe_alpha, 0, 255)
    foreground[alpha == 0] = 0
    rgba = np.dstack([foreground, alpha * 255]).round().astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(OUT / f"{name}.png")
    print(f"{name}: crop={rect}, sprite={rgba.shape[1]}x{rgba.shape[0]}, matte={matte.astype(int).tolist()}")
