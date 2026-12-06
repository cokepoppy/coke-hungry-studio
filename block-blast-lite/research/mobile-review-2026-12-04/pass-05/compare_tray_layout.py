#!/usr/bin/env python3
"""Compare three tray-slot centers against the current official Play screenshot."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
SOURCE = HERE / "google-play-screenshot-02-2026-12-06.png"
BEFORE = HERE / "baseline-640x390-before-touch.png"
AFTER = HERE / "after-640x390-before-touch.png"
AFTER_REPLAY = json.loads((HERE / "after-640x390-touch-replay.json").read_text())

PHONE_CROP = (119, 180, 861, 1415)
VIEWPORT = (390, 640)
SOURCE_BOARD = {"x": 140, "y": 504, "width": 808, "height": 808}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def grouped_x_bounds(mask: np.ndarray, *, max_gap: int, minimum_width: int) -> list[dict]:
    columns = np.flatnonzero(mask.any(axis=0))
    if not len(columns):
        return []
    runs: list[list[int]] = [[int(columns[0])]]
    for column in columns[1:]:
        column = int(column)
        if column - runs[-1][-1] <= max_gap + 1:
            runs[-1].append(column)
        else:
            runs.append([column])
    result = []
    for run in runs:
        left, right = run[0], run[-1]
        if right - left + 1 < minimum_width:
            continue
        ys, xs = np.where(mask[:, left:right + 1])
        result.append({
            "x_left": int(left),
            "x_right": int(right),
            "x_center": round((left + right) / 2, 2),
            "y_top": int(ys.min()),
            "y_bottom": int(ys.max()),
            "pixels": int(len(xs)),
        })
    return result


def local_yellow_groups(path: Path) -> list[dict]:
    image = np.asarray(Image.open(path).convert("RGB"))
    # Keep only the lower tray band so the yellow crown and score are excluded.
    roi = image[1000:, :, :]
    red, green, blue = roi[..., 0], roi[..., 1], roi[..., 2]
    mask = (red > 180) & (green > 90) & (blue < 70) & (red > green * 1.25)
    groups = grouped_x_bounds(mask, max_gap=2, minimum_width=20)
    return [{
        "left_px": group["x_left"],
        "right_px": group["x_right"],
        "center_px": group["x_center"],
        "center_css_px": round(group["x_center"] / 2, 2),
        "vertical_bounds_px": [group["y_top"] + 1000, group["y_bottom"] + 1000],
    } for group in groups]


def official_tray_groups(image: Image.Image) -> list[dict]:
    pixels = np.asarray(image.convert("RGB"))
    x0, y0, width, height = PHONE_CROP
    roi = pixels[1350:1530, x0:x0 + width, :]
    red, green, blue = roi[..., 0], roi[..., 1], roi[..., 2]
    masks = [
        (red > 130) & (green < 110) & (blue < 105),
        (red > 150) & (green > 90) & (blue < 90),
        (red > 100) & (blue > 95) & (green < 140) & (red > green * 1.2),
    ]
    color_names = ["red 2×2", "yellow line", "purple corner"]
    groups = []
    for name, mask in zip(color_names, masks):
        matches = grouped_x_bounds(mask, max_gap=10, minimum_width=35)
        if not matches:
            raise ValueError(f"No official tray cluster found for {name}")
        chosen = max(matches, key=lambda group: group["pixels"])
        source_center_px = x0 + chosen["x_center"]
        groups.append({
            "piece": name,
            "source_x_bounds_px": [x0 + chosen["x_left"], x0 + chosen["x_right"]],
            "source_center_px": round(source_center_px, 2),
            "screen_crop_center_css_px": round((source_center_px - x0) * VIEWPORT[0] / width, 2),
            "method": "color-mask horizontal extent; source ROI y=1350..1529 px",
        })
    return sorted(groups, key=lambda group: group["source_center_px"])


source_image = Image.open(SOURCE).convert("RGB")
before_image = Image.open(BEFORE).convert("RGB")
after_image = Image.open(AFTER).convert("RGB")
source_crop = source_image.crop((PHONE_CROP[0], PHONE_CROP[1], PHONE_CROP[0] + PHONE_CROP[2], PHONE_CROP[1] + PHONE_CROP[3]))
source_view = source_crop.resize(VIEWPORT, Image.Resampling.LANCZOS)
before_view = before_image.resize(VIEWPORT, Image.Resampling.LANCZOS)
after_view = after_image.resize(VIEWPORT, Image.Resampling.LANCZOS)

source_tray = official_tray_groups(source_image)
source_centers = [group["screen_crop_center_css_px"] for group in source_tray]
before_groups = local_yellow_groups(BEFORE)
after_groups = local_yellow_groups(AFTER)
if len(before_groups) != 3 or len(after_groups) != 3:
    raise ValueError(f"Expected three yellow local tray pieces; got before={before_groups}, after={after_groups}")
before_centers = [group["center_css_px"] for group in before_groups]
after_centers = [group["center_css_px"] for group in after_groups]


def deltas(values: list[float]) -> list[float]:
    return [round(value - expected, 2) for value, expected in zip(values, source_centers)]


before_delta = deltas(before_centers)
after_delta = deltas(after_centers)
before_rms = float(np.sqrt(np.mean(np.square(before_delta))))
after_rms = float(np.sqrt(np.mean(np.square(after_delta))))


def board_css_from_source() -> dict:
    x0, y0, width, height = PHONE_CROP
    sx, sy = VIEWPORT[0] / width, VIEWPORT[1] / height
    return {
        "x": round((SOURCE_BOARD["x"] - x0) * sx, 2),
        "y": round((SOURCE_BOARD["y"] - y0) * sy, 2),
        "width": round(SOURCE_BOARD["width"] * sx, 2),
        "height": round(SOURCE_BOARD["height"] * sy, 2),
    }


source_board_css = board_css_from_source()
local_board = AFTER_REPLAY["initial"]["board"]
board_delta = {key: round(local_board[key] - source_board_css[key], 2) for key in source_board_css}

label_height = 30
triptych = Image.new("RGB", (VIEWPORT[0] * 3, VIEWPORT[1] + label_height), "#ffffff")
draw = ImageDraw.Draw(triptych)
font = ImageFont.load_default()
captions = [
    "Official Play screenshot 2 crop · promo state",
    "Local before · 390×640 · blank board",
    "Local after · 390×640 · blank board",
]
views = [source_view, before_view, after_view]
centers_per_view = [source_centers, before_centers, after_centers]
for index, (caption, view, centers) in enumerate(zip(captions, views, centers_per_view)):
    left = index * VIEWPORT[0]
    draw.text((left + 6, 8), caption, fill="#222222", font=font)
    triptych.paste(view, (left, label_height))
    # Marks at the lower edge of the tray row make the measured centers visible.
    for center in centers:
        x = left + round(center)
        draw.line((x, label_height + 598, x, label_height + 612), fill="#ff4d52" if index == 0 else "#19cde0", width=2)
triptych.save(HERE / "screen-tray-triptych-390x640.png", optimize=True)

result = {
    "status": "focused-tray-layout-comparison; whole-game fidelity not passed",
    "source": {
        "official_listing": "https://play.google.com/store/apps/details?id=com.blockblast.lite",
        "official_gallery_item": "Screenshot 2 of 15, current gallery observed 2026-12-06",
        "image_url": "https://play-lh.googleusercontent.com/X-Wq5Ium2WcYhPYKYQ6Q82ze4lybbSUYnArFXBNiNZ6j_8YvHqIyM6pP48wWPQvqNnD0XUnER6_FoKeYHYBHYw=w1080-h1920",
        "image_file": SOURCE.name,
        "sha256": sha(SOURCE),
        "dimensions_px": list(source_image.size),
        "approximate_phone_screen_crop_px": {"x": PHONE_CROP[0], "y": PHONE_CROP[1], "width": PHONE_CROP[2], "height": PHONE_CROP[3]},
        "source_board_rect_px": SOURCE_BOARD,
        "source_board_rect_css_estimate": source_board_css,
        "tray_clusters": source_tray,
        "tray_center_uncertainty_css_px": 5,
        "limitations": "Promotional phone composite, not a live app capture. Crop, board rectangle, and tray cluster interpretation are estimates; source state and piece shapes differ from the local opening fixture.",
    },
    "local": {
        "browser": "Chrome 158 headless via CDP, mobile/touch emulation; not a physical Android device",
        "viewport_css_px": list(VIEWPORT),
        "dpr": 2,
        "comparison_images": {
            "before": BEFORE.name,
            "before_sha256": sha(BEFORE),
            "after": AFTER.name,
            "after_sha256": sha(AFTER),
            "triptych": "screen-tray-triptych-390x640.png",
        },
        "before_tray_piece_centers_css_px": before_centers,
        "before_tray_color_bounds": before_groups,
        "after_tray_piece_centers_css_px": after_centers,
        "after_tray_color_bounds": after_groups,
        "before_delta_from_source_centers_css_px": before_delta,
        "after_delta_from_source_centers_css_px": after_delta,
        "center_error_rms_css_px": {"before": round(before_rms, 2), "after": round(after_rms, 2)},
        "center_error_rms_reduction_percent": round((before_rms - after_rms) / before_rms * 100, 1),
        "board_canvas_css_px": local_board,
        "board_minus_source_estimate_css_px": board_delta,
        "tray_slots_after": AFTER_REPLAY["initial"]["traySlots"],
    },
    "pixel_mae": None,
    "pixel_mae_note": "Not calculated. The official image is a promotional mid-session composite while the local image is a deterministic blank-board opening; this pass compares tray center geometry only.",
}
(HERE / "tray-layout-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps({
    "source_centers_css_px": source_centers,
    "local_before_centers_css_px": before_centers,
    "local_after_centers_css_px": after_centers,
    "rms_error_before_after_css_px": [round(before_rms, 2), round(after_rms, 2)],
    "rms_reduction_percent": result["local"]["center_error_rms_reduction_percent"],
    "board_delta_css_px": board_delta,
    "comparison": "screen-tray-triptych-390x640.png",
}, indent=2))
