#!/usr/bin/env python3
"""Compare Level 4 result checkpoints before and after Pass 07 at 392x854."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[2]
SOURCE = GAME / "research/mobile-review-2026-12-04/pass-05/source-frames"
BASELINE = GAME / "research/mobile-review-2026-12-04/pass-06"
CURRENT = HERE
PAIRS = [
    (58.1, 1_737_000, "wallet 12 / x16", "result-wallet12-58.1-pts-1737000.png", "pass06-level4-result-wallet12-local-392x854.png", "pass07-level4-result-wallet12-local-392x854.png"),
    (60.0, 1_794_000, "wallet 28 / settled", "settled-wallet28-60.0-pts-1794000.png", "pass06-level4-result-wallet28-local-392x854.png", "pass07-level4-result-wallet28-local-392x854.png"),
]
REGIONS = {
    "title_and_glow": (10, 190, 382, 360),
    "title_wordmark": (30, 220, 350, 340),
    "upper_WELL": (25, 220, 220, 280),
    "lower_DONE": (140, 280, 350, 340),
    "logo_nut": (195, 246, 266, 323),
    "reward": (95, 390, 297, 575),
    "reward_badge": (157, 442, 235, 524),
    "reward_label": (166, 522, 226, 557),
    "lower_buttons": (25, 635, 367, 780),
}


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pixels(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def mae(a: np.ndarray, b: np.ndarray, region: tuple[int, int, int, int] | None = None) -> float:
    if region:
        x0, y0, x1, y1 = region
        a, b = a[y0:y1, x0:x1], b[y0:y1, x0:x1]
    return round(float(np.abs(a - b).mean()), 4)


def wheel_bounds(path: Path) -> dict[str, object]:
    """Bound colored wheel sectors, excluding the blue hub/background."""
    hsv = np.asarray(Image.open(path).convert("HSV"), dtype=np.int16)
    y0, y1, x0, x1 = 438, 519, 155, 237
    yy, xx = np.mgrid[y0:y1, x0:x1]
    radius = np.hypot(xx - 196, yy - 480)
    hue, saturation, value = (hsv[y0:y1, x0:x1, i] for i in range(3))
    mask = (saturation > 85) & (value > 80) & ((hue < 100) | (hue > 240)) & (radius < 38)
    ys, xs = np.where(mask)
    if not len(xs):
        return {
            "visible": False,
            "mask_pixel_count": 0,
            "mask_definition": "392x854 RGB frame converted to PIL HSV; hue <100 or >240, saturation >85, value >80, within 38px of (196,480)",
        }
    x_min, x_max = int(xs.min() + x0), int(xs.max() + x0)
    y_min, y_max = int(ys.min() + y0), int(ys.max() + y0)
    return {
        "visible": True,
        "colored_sector_bbox_xyxy_inclusive": [x_min, y_min, x_max, y_max],
        "colored_sector_size_px": [x_max - x_min + 1, y_max - y_min + 1],
        "mask_pixel_count": int(mask.sum()),
        "mask_definition": "392x854 RGB frame converted to PIL HSV; hue <100 or >240, saturation >85, value >80, within 38px of (196,480)",
    }


records = []
panels = []
for seconds, pts, label, source_name, before_name, after_name in PAIRS:
    source_path = SOURCE / source_name
    before_path = BASELINE / before_name
    after_path = CURRENT / after_name
    source, before, after = map(pixels, (source_path, before_path, after_path))
    if source.shape != before.shape or source.shape != after.shape or source.shape[:2] != (854, 392):
        raise ValueError(f"Expected same-size 392x854 frames for {label}")
    records.append({
        "source_seconds": seconds,
        "source_pts": pts,
        "timescale": 29909,
        "state": label,
        "source_file": source_name,
        "source_sha256": digest(source_path),
        "pass06_local": {"file": before_name, "sha256": digest(before_path), "full_frame_rgb_mae_0_255": mae(source, before)},
        "pass07_local": {"file": after_name, "sha256": digest(after_path), "full_frame_rgb_mae_0_255": mae(source, after)},
        "reward_wheel_geometry": {
            "source": wheel_bounds(source_path),
            "pass07_local": wheel_bounds(after_path),
            "css_box_px": [70, 70],
            "note": "Detected colored-sector bounds exclude the blue center; anti-aliased edge pixels are threshold-dependent.",
        },
        "regions_rgb_mae_0_255": {
            name: {"crop_xyxy": list(box), "pass06": mae(source, before, box), "pass07": mae(source, after, box)}
            for name, box in REGIONS.items()
        },
    })
    panels.append((label, source_path, before_path, after_path))

report = {
    "method": "Unscaled raw RGB MAE on source/local 392x854 PNGs. MAE is a pixel-error diagnostic, not a visual similarity percentage. No registration or color correction.",
    "source_video": "https://www.youtube.com/watch?v=IMDGCcRem4s",
    "source_video_sha256": "31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0",
    "states": records,
}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")

thumb_w, thumb_h, label_h = 196, 427, 24
sheet = Image.new("RGB", (thumb_w * 3, (thumb_h + label_h) * len(panels)), "#fff")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
for row, (label, source_path, before_path, after_path) in enumerate(panels):
    y = row * (thumb_h + label_h)
    for col, (tag, path) in enumerate((("source", source_path), ("pass06", before_path), ("pass07", after_path))):
        x = col * thumb_w
        draw.text((x + 4, y + 3), f"{label} | {tag}", fill="#222", font=font)
        image = Image.open(path).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(image, (x, y + label_h))
sheet.save(HERE / "result-checkpoints-source-pass06-pass07.png", optimize=True)
print(json.dumps({"states": [{"state": row["state"], "pass06_mae": row["pass06_local"]["full_frame_rgb_mae_0_255"], "pass07_mae": row["pass07_local"]["full_frame_rgb_mae_0_255"], "regions": row["regions_rgb_mae_0_255"]} for row in records]}, indent=2))
