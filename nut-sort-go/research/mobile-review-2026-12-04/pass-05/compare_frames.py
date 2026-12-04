#!/usr/bin/env python3
"""Rebuild source/local Level 4 frame metrics and a compact comparison sheet."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source-frames"
VIDEO_SHA256 = "31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0"
YOUTUBE = "https://www.youtube.com/watch?v=IMDGCcRem4s"
PAIRS = [
    (46.3, 1_384_000, "opening", "opening-46.3-pts-1384000.png", "level4-opening-local-392x854.png"),
    (52.0, 1_555_000, "first stack", "first-stack-52.0-pts-1555000.png", "level4-first-stack-local-392x854.png"),
    (54.1, 1_618_000, "second stack", "second-stack-54.1-pts-1618000.png", "level4-second-stack-local-392x854.png"),
    (57.1, 1_707_000, "clear banner", "clear-57.1-pts-1707000.png", "level4-clear-local-392x854.png"),
    (58.1, 1_737_000, "wallet 12 / x16", "result-wallet12-58.1-pts-1737000.png", "level4-result-wallet12-local-392x854.png"),
    (60.0, 1_794_000, "wallet 28 settled", "settled-wallet28-60.0-pts-1794000.png", "level4-result-wallet28-local-392x854.png"),
]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rgb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


records = []
source_frames = []
for seconds, pts, label, source_name, local_name in PAIRS:
    source_path = SOURCE / source_name
    local_path = ROOT / local_name
    source_pixels = rgb(source_path)
    local_pixels = rgb(local_path)
    if source_pixels.shape != local_pixels.shape:
        raise ValueError(f"Frame dimensions differ for {label}: {source_pixels.shape} / {local_pixels.shape}")
    records.append({
        "source_seconds": seconds,
        "source_pts": pts,
        "timescale": 29909,
        "state": label,
        "source_png": source_name,
        "source_png_sha256": sha256(source_path),
        "local_png": local_name,
        "local_png_sha256": sha256(local_path),
        "dimensions_px": [int(source_pixels.shape[1]), int(source_pixels.shape[0])],
        "full_frame_rgb_mae_0_255": round(float(np.abs(source_pixels - local_pixels).mean()), 4),
    })
    source_frames.append((label, source_path, local_path))

manifest = {
    "youtube_url": YOUTUBE,
    "source_proxy_sha256": VIDEO_SHA256,
    "proxy_dimensions_px": [392, 854],
    "pts_timescale": 29909,
    "frames": [{
        "seconds": seconds,
        "pts": pts,
        "file": source_name,
        "sha256": sha256(SOURCE / source_name),
    } for seconds, pts, _, source_name, _ in PAIRS],
}
(SOURCE / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")

report = {
    "method": "Unscaled RGB mean absolute error per channel on same-size 392x854 PNGs. Diagnostic only; not a similarity percentage.",
    "source": {"youtube_url": YOUTUBE, "proxy_sha256": VIDEO_SHA256, "viewport_px": [392, 854]},
    "states": records,
    "opening_before_after": {
        "source_seconds": 46.3,
        "source_png_sha256": records[0]["source_png_sha256"],
        "pass04_local_png_sha256": sha256(ROOT.parent / "pass-04" / "level4-opening-local-392x854.png"),
        "pass05_local_png_sha256": records[0]["local_png_sha256"],
        "pass04_full_frame_rgb_mae_0_255": round(float(np.abs(rgb(SOURCE / PAIRS[0][3]) - rgb(ROOT.parent / "pass-04" / "level4-opening-local-392x854.png")).mean()), 4),
        "pass05_full_frame_rgb_mae_0_255": records[0]["full_frame_rgb_mae_0_255"],
    },
}
(ROOT / "frame-comparison.json").write_text(json.dumps(report, indent=2) + "\n")

# Each source/local pair is shown at half scale; original-size captures above
# remain the basis of the pixel metrics.
thumb_w, thumb_h, label_h, pad = 196, 427, 24, 8
sheet = Image.new("RGB", (thumb_w * 2, (thumb_h + label_h + pad) * len(source_frames)), "#fff")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
for index, (label, source_path, local_path) in enumerate(source_frames):
    y = index * (thumb_h + label_h + pad)
    draw.text((4, y + 3), f"{label} | source", fill="#222", font=font)
    draw.text((thumb_w + 4, y + 3), f"{label} | local", fill="#222", font=font)
    source_image = Image.open(source_path).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    local_image = Image.open(local_path).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    sheet.paste(source_image, (0, y + label_h))
    sheet.paste(local_image, (thumb_w, y + label_h))
sheet.save(ROOT / "level4-checkpoints-source-vs-local.png", optimize=True)
print(json.dumps({"frame_count": len(records), "opening_before_after": report["opening_before_after"], "mae": [r["full_frame_rgb_mae_0_255"] for r in records]}, indent=2))
