#!/usr/bin/env python3
"""Extract the source Level 4 result wordmark from both timed checkpoints."""
from pathlib import Path
import hashlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[4]
ASSET_DIR = ROOT / "nut-sort-go/assets/nut-sort"
RECT = (27, 214, 356, 355)
SOURCES = [
    (
        ROOT / "nut-sort-go/research/mobile-review-2026-12-08/pass-12/source-result-wallet12-58.1-pts-1737000.png",
        "92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826",
        "result-wordmark-wallet12.png",
    ),
    (
        ROOT / "nut-sort-go/research/mobile-review-2026-12-08/pass-12/source-settled-wallet28-60.0-pts-1794000.png",
        "36a6f4f2cddbae6f32761f7c18225c02e7ca82311168dbe6f08fe9d1f222d8d3",
        "result-wordmark-wallet28.png",
    ),
]
LOGO_POLYGON = [
    (202, 252), (210, 248), (245, 250), (255, 258), (260, 270),
    (257, 296), (249, 312), (240, 320), (216, 319), (204, 311),
    (199, 296), (200, 267),
]


def alpha_mask(crop):
    rgb = np.asarray(crop.convert("RGB"), dtype=np.uint8)
    r, g, b = [rgb[:, :, channel].astype(np.float32) for channel in range(3)]
    # Keep the yellow/orange lettering, its warm outline, and nearby glints.
    warm = ((r > g * 0.88) & (g > b * 1.12) & (r > 120)).astype(np.uint8) * 255
    mask = Image.fromarray(warm, "L").filter(ImageFilter.MaxFilter(5))
    scale = 4
    logo = Image.new("L", (crop.width * scale, crop.height * scale), 0)
    draw = ImageDraw.Draw(logo)
    draw.polygon(
        [((x - RECT[0]) * scale, (y - RECT[1]) * scale) for x, y in LOGO_POLYGON],
        fill=255,
    )
    logo = logo.resize(crop.size, Image.Resampling.LANCZOS)
    merged = Image.fromarray(np.maximum(np.asarray(mask), np.asarray(logo)).astype(np.uint8), "L")
    return merged.filter(ImageFilter.GaussianBlur(0.35))


ASSET_DIR.mkdir(parents=True, exist_ok=True)
for source_path, expected_hash, filename in SOURCES:
    actual_hash = hashlib.sha256(source_path.read_bytes()).hexdigest()
    if actual_hash != expected_hash:
        raise SystemExit(f"Source frame hash mismatch for {source_path.name}: {actual_hash}")
    frame = Image.open(source_path).convert("RGB")
    crop = frame.crop(RECT).convert("RGBA")
    crop.putalpha(alpha_mask(frame.crop(RECT)))
    output = ASSET_DIR / filename
    crop.save(output)
    print(f"{filename}: source={source_path.name} sha256={actual_hash} bytes={output.stat().st_size}")
