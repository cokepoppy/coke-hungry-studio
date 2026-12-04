#!/usr/bin/env python3
"""Rebuild the approximate store-promo crop and compare board geometry."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
PASS02 = HERE.parent / "pass-02"
LOCAL = HERE / "local-after-opening-390x640-dpr2.png"
SOURCE = PASS02 / "google-play-02-official.png"
REPLAY = json.loads((HERE / "native-touch-replay.json").read_text())

source_image = Image.open(SOURCE).convert("RGB")
local_image = Image.open(LOCAL).convert("RGB")
crop = {"x": 119, "y": 180, "width": 861, "height": 1415}
board_source = {"x": 140, "y": 504, "width": 808, "height": 808}
viewport = (390, 640)
source_crop = source_image.crop((crop["x"], crop["y"], crop["x"] + crop["width"], crop["y"] + crop["height"]))
source_viewport = source_crop.resize(viewport, Image.Resampling.LANCZOS)
local_viewport = local_image.resize(viewport, Image.Resampling.LANCZOS)

source_scale_x = viewport[0] / crop["width"]
source_scale_y = viewport[1] / crop["height"]
source_board_css = {
    "x": round((board_source["x"] - crop["x"]) * source_scale_x, 2),
    "y": round((board_source["y"] - crop["y"]) * source_scale_y, 2),
    "width": round(board_source["width"] * source_scale_x, 2),
    "height": round(board_source["height"] * source_scale_y, 2),
}
local_board = REPLAY["opening"]["boardCanvas"]
previous_board = {"x": 20, "y": 150, "width": 350, "height": 350}

def delta(a: dict, b: dict) -> dict:
    return {key: round(a[key] - b[key], 2) for key in ("x", "y", "width", "height")}

def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

result = {
    "source": {
        "official_google_play_screenshot": "../pass-02/google-play-02-official.png",
        "source_sha256": sha(SOURCE),
        "dimensions_px": list(source_image.size),
        "approximate_gameplay_crop_px": crop,
        "approximate_board_rect_px": board_source,
        "scale_to_390x640": {"x": round(source_scale_x, 6), "y": round(source_scale_y, 6)},
        "note": "The store card is a promotional phone composite; crop and board bounds are estimates, not captured app viewport coordinates.",
    },
    "local": {
        "screenshot": LOCAL.name,
        "sha256": sha(LOCAL),
        "captured_pixels": list(local_image.size),
        "css_viewport": list(viewport),
        "dpr": 2,
        "board_canvas_css_px": local_board,
    },
    "prior_pass02_board_canvas_css_px": previous_board,
    "estimated_source_board_css_px": source_board_css,
    "local_minus_source_estimated_css_px": delta(local_board, source_board_css),
    "pass02_minus_source_estimated_css_px": delta(previous_board, source_board_css),
    "pixel_mae": None,
    "pixel_mae_note": "Not calculated: the promotional frame is a different game state and includes marketing-rendered perspective/lighting, so whole-screen pixel error would not be a valid fidelity measure.",
}
(HERE / "layout-comparison.json").write_text(json.dumps(result, indent=2) + "\n")

label_h = 28
sheet = Image.new("RGB", (390 * 2, 640 + label_h), "#fff")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
draw.text((8, 8), "Official Google Play card 02 | estimated screen crop", fill="#222", font=font)
draw.text((398, 8), "Local mobile opening | 390x640", fill="#222", font=font)
sheet.paste(source_viewport, (0, label_h))
sheet.paste(local_viewport, (390, label_h))
sheet.save(HERE / "store-crop-vs-local-layout.png", optimize=True)
print(json.dumps({
    "estimated_source_board_css_px": source_board_css,
    "local_board_canvas_css_px": local_board,
    "local_minus_source_estimated_css_px": result["local_minus_source_estimated_css_px"],
    "image": "store-crop-vs-local-layout.png",
}, indent=2))
