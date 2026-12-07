#!/usr/bin/env python3
"""Extract the four Level 4 nut sprites from the retained native source frame."""
from hashlib import sha256
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png"
OUT = ROOT / "nut-sort-go/assets/nut-sort"
BACKGROUND = np.array([26.0, 21.0, 54.0], dtype=np.float32)

# These source crops isolate one complete colored nut each and omit the
# separate silver screw cap. The source background is near RGB(26, 21, 54),
# with small compression noise, so ignore low-distance matte noise.
PARTS = {
    "red": (106, 465, 164, 493),
    "yellow": (106, 322, 164, 350),
    "green": (184, 322, 242, 350),
    "cyan": (263, 322, 321, 350),
}

image = np.asarray(Image.open(SOURCE).convert("RGB"), dtype=np.float32)
OUT.mkdir(parents=True, exist_ok=True)

for name, bounds in PARTS.items():
    x0, y0, x1, y1 = bounds
    crop = image[y0:y1, x0:x1]
    distance = np.sqrt(np.square(crop - BACKGROUND).sum(axis=2))
    alpha = np.clip((distance - 28.0) / 18.0, 0.0, 1.0)

    # Remove the indigo matte from partially transparent edge pixels.
    safe_alpha = np.maximum(alpha, 0.08)[..., None]
    foreground = np.clip((crop - BACKGROUND[None, None, :] * (1.0 - alpha[..., None])) / safe_alpha, 0, 255)
    foreground[alpha == 0] = 0

    sprite = np.dstack((foreground, alpha * 255)).round().astype(np.uint8)
    target = OUT / f"nut-{name}.png"
    Image.fromarray(sprite, "RGBA").save(target)
    print(f"{target.name}: crop={bounds}, size={sprite.shape[1]}x{sprite.shape[0]}, sha256={sha256(target.read_bytes()).hexdigest()}")
