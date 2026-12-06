#!/usr/bin/env python3
"""Compare the Level 12 opening source frame with old and revised local frames."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SOURCE_DIR = HERE.parent.parent / "mobile-review-2026-12-04" / "pass-08" / "source-frames" / "opening-states"
SOURCE_NAME = "frame-00030-req-240.000000-pts-3686400.png"
SOURCE_HASH = "6cc5e30211c2519b27f280866fce5abafe7cf2270d12c73973a5e9b59ee268ec"
BOARD = (20, 330, 568, 1050)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def metrics(source: np.ndarray, local: np.ndarray, rect: tuple[int, int, int, int] | None = None) -> dict:
    if rect:
        x1, y1, x2, y2 = rect
        source, local = source[y1:y2, x1:x2], local[y1:y2, x1:x2]
    delta = np.abs(source - local)
    return {
        "rgb_mae_0_255": round(float(delta.mean()), 4),
        "max_channel_delta_le_16_fraction": round(float(np.all(delta <= 16, axis=2).mean()), 6),
    }


def main() -> None:
    source_path = SOURCE_DIR / SOURCE_NAME
    before_path = HERE / "local-level-12-before-588x1280.png"
    after_path = HERE / "local-level-12-after-588x1280.png"
    for path, expected in ((source_path, SOURCE_HASH), (before_path, "66e1145f99bc0d6e09143872b735743f7b430e3946e24a8f41ab885866761899")):
        if digest(path) != expected:
            raise ValueError(f"SHA-256 mismatch for {path}")

    source, before, after = read(source_path), read(before_path), read(after_path)
    if source.shape != before.shape or source.shape != after.shape:
        raise ValueError(f"Expected identical 588x1280 frames, got {source.shape}, {before.shape}, {after.shape}")

    result = {
        "reference": {
            "url": "https://www.youtube.com/watch?v=tJ0kVDFUmQU",
            "attribution": "IOSTouchplayHD third-party 60 fps gameplay capture",
            "time_seconds": 240.0,
            "pts": 3686400,
            "timescale": 15360,
            "png": SOURCE_NAME,
            "sha256": digest(source_path),
            "dimensions_px": [588, 1280],
        },
        "method": "Same-size raw RGB comparison with no crop, registration, or color correction. MAE and pixel thresholds are diagnostics, not similarity percentages.",
        "board_crop_xyxy": list(BOARD),
        "captures": {},
    }
    for label, path, pixels in (("before_pass09", before_path, before), ("after_pass09", after_path, after)):
        result["captures"][label] = {
            "png": path.name,
            "sha256": digest(path),
            "full_frame": metrics(source, pixels),
            "hud_y0_330": metrics(source, pixels, (0, 0, 588, 330)),
            "board": metrics(source, pixels, BOARD),
            "lower_y1050_1280": metrics(source, pixels, (0, 1050, 588, 1280)),
        }
    result["change"] = {
        "full_frame_mae_delta": round(result["captures"]["after_pass09"]["full_frame"]["rgb_mae_0_255"] - result["captures"]["before_pass09"]["full_frame"]["rgb_mae_0_255"], 4),
        "board_mae_delta": round(result["captures"]["after_pass09"]["board"]["rgb_mae_0_255"] - result["captures"]["before_pass09"]["board"]["rgb_mae_0_255"], 4),
        "interpretation": "Negative deltas indicate lower raw RGB error for this single Level 12 opening frame; they do not imply whole-game fidelity.",
    }
    (HERE / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")

    cell_w, cell_h = 294, 640
    sheet = Image.new("RGB", (cell_w * 3, cell_h + 24), "#272522")
    draw = ImageDraw.Draw(sheet)
    for index, (label, path) in enumerate((("SOURCE · 240s", source_path), ("BEFORE · Pass05 layout", before_path), ("AFTER · Pass09 layout", after_path))):
        image = Image.open(path).convert("RGB").resize((cell_w, cell_h))
        x = index * cell_w
        sheet.paste(image, (x, 24))
        draw.rectangle((x, 0, x + cell_w - 1, 23), fill="#272522")
        draw.text((x + 6, 6), label, fill="#ffffff")
    sheet.save(HERE / "level-12-opening-comparison.png")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
