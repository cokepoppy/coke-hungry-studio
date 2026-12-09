#!/usr/bin/env python3
"""Compare Pass 13 and Pass 14 against the same native-size source frames."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE_DIR = ROOT / "nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames"
BEFORE_DIR = HERE
STATES = [
    ("opening-46.3s", "opening-46.3-pts-1384000.png", "opening", "baseline-level4-opening-local-392x854.png", "pass14-level4-opening-local-392x854.png"),
    ("red-complete-52.0s", "first-stack-52.0-pts-1555000.png", "source-52s", "baseline-level4-source-52s-local-392x854.png", "pass14-level4-source-52s-local-392x854.png"),
    ("green-and-cyan-54.1s", "second-stack-54.1-pts-1618000.png", "source-54s", "baseline-level4-source-54s-local-392x854.png", "pass14-level4-source-54s-local-392x854.png"),
    ("clear-57.1s", "clear-57.1-pts-1707000.png", "clear", "baseline-level4-clear-local-392x854.png", "pass14-level4-clear-local-392x854.png"),
    ("result-wallet-12-at-58.1s", "result-wallet12-58.1-pts-1737000.png", "result", "baseline-level4-result-wallet12-local-392x854.png", "pass14-level4-result-wallet12-local-392x854.png"),
    ("settled-wallet-28-at-60.0s", "settled-wallet28-60.0-pts-1794000.png", "settled", "baseline-level4-settled-wallet28-local-392x854.png", "pass14-level4-settled-wallet28-local-392x854.png"),
]
REGIONS = {
    "full_frame": (0, 0, 392, 854),
    "board": (84, 268, 316, 562),
    "hud": (12, 38, 380, 171),
    "tools": (63, 712, 329, 802),
    "result_title": (28, 205, 364, 354),
}


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(source, local):
    output = {}
    for name, (x0, y0, x1, y1) in REGIONS.items():
        output[name] = round(float(np.abs(source[y0:y1, x0:x1] - local[y0:y1, x0:x1]).mean()), 4)
    return output


records = []
canvas = Image.new("RGB", (3 * 204, len(STATES) * 442), (236, 238, 243))
draw = ImageDraw.Draw(canvas)
for row, (name, source_name, current_prefix, before_name, after_name) in enumerate(STATES):
    source_path = SOURCE_DIR / source_name
    before_path = BEFORE_DIR / before_name
    after_path = HERE / after_name
    source = np.asarray(Image.open(source_path).convert("RGB"), dtype=np.int16)
    before = np.asarray(Image.open(before_path).convert("RGB"), dtype=np.int16)
    after = np.asarray(Image.open(after_path).convert("RGB"), dtype=np.int16)
    assert source.shape == before.shape == after.shape == (854, 392, 3), name
    before_metrics = metrics(source, before)
    after_metrics = metrics(source, after)
    records.append({
        "state": name,
        "source": {"file": str(source_path.relative_to(ROOT)), "sha256": sha256(source_path)},
        "before": {"file": str(before_path.relative_to(ROOT)), "sha256": sha256(before_path), "revision": "23dcef5 (unmodified Nut Sort branch HEAD in a clean worktree)", "rgb_mae_0_255": before_metrics},
        "after": {"file": str(after_path.relative_to(ROOT)), "sha256": sha256(after_path), "rgb_mae_0_255": after_metrics},
        "change_in_mae": {region: round(after_metrics[region] - before_metrics[region], 4) for region in REGIONS},
    })
    for col, (label, image) in enumerate((("source", source_path), ("pass13", before_path), ("pass14", after_path))):
        x, y = col * 204, row * 442
        draw.text((x + 4, y + 3), f"{name} / {label}", fill="black")
        canvas.paste(Image.open(image).convert("RGB").resize((200, 436)), (x + 2, y + 23))

result = {
    "method": "Same native 392x854 RGB source frames and same replay script / viewport. Before images were captured from commit 23dcef5 in a clean worktree; after images were captured from this working tree. Both use the same source-time touch sequence and screenshot-request timing. No image registration or color correction. MAE is image error, not a similarity percentage.",
    "source_video": "https://www.youtube.com/watch?v=IMDGCcRem4s",
    "regions": REGIONS,
    "states": records,
}
(HERE / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
canvas.save(HERE / "comparison.png")
print(json.dumps({record["state"]: {"before": record["before"]["rgb_mae_0_255"], "after": record["after"]["rgb_mae_0_255"]} for record in records}, indent=2))
