from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE_DIR = ROOT / "source"
SOURCE_FILE = SOURCE_DIR / "store-screenshot-01.jpg"
BASELINE_FILE = ROOT / "local-level10-before-294x640.png"
LOCAL_FILE = ROOT / "level-10-opening-294x640.png"
MIDDRAG_FILE = ROOT / "level-10-drag-target-294x640.png"
EXPECTED_SOURCE_SIZE = (221, 480)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rgb_mae(left: Image.Image, right: Image.Image) -> float:
    if left.size != right.size:
        raise ValueError(f"ROI sizes differ: {left.size} vs {right.size}")
    a, b = left.convert("RGB").tobytes(), right.convert("RGB").tobytes()
    return sum(abs(x - y) for x, y in zip(a, b)) / (len(a))


def fit_screen(path: Path) -> Image.Image:
    return Image.open(path).convert("RGB").resize(EXPECTED_SOURCE_SIZE, Image.Resampling.LANCZOS)


def add_label(image: Image.Image, label: str) -> Image.Image:
    top = 22
    panel = Image.new("RGB", (image.width, image.height + top), "#f4f7f8")
    panel.paste(image, (0, top))
    ImageDraw.Draw(panel).text((6, 5), label, fill="#31465b")
    return panel


source = Image.open(SOURCE_FILE).convert("RGB")
if source.size != EXPECTED_SOURCE_SIZE:
    raise ValueError(f"Expected official thumbnail {EXPECTED_SOURCE_SIZE}, got {source.size}")
baseline = fit_screen(BASELINE_FILE)
local = fit_screen(LOCAL_FILE)
mid_drag = fit_screen(MIDDRAG_FILE)

# The HUD is the exact state-aligned ROI: Level10, 1900 coins, and two red / one grey heart.
# The narrow left strip samples only the pale-blue gameplay background, clear of the source board.
roi_specs = {
    "header_hud": {
        "box221x480": [0, 0, 221, 55],
        "scope": "Back button, Level10 title, two red and one grey heart, 1900 coin pill.",
    },
    "blue_background_strip": {
        "box221x480": [0, 55, 9, 290],
        "scope": "Left-edge background pixels; the reference board begins to the right of this strip.",
    },
}
metrics = {
    "reference": {
        "name": "Apple App Store store-screenshot-01",
        "url": "https://apps.apple.com/us/app/mathcross-master/id6752387377",
        "assetUrl": "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/3a/52/cc/3a52cc20-801b-73df-dac2-9aa5bbc7a8f1/IOS-iphone-1320X2868-01.png/320x480bb.jpg",
        "file": "source/store-screenshot-01.jpg",
        "sha256": sha256(SOURCE_FILE),
        "sizePx": list(source.size),
        "state": "Level10; 1900 coins; two red hearts and one grey heart; tile 2 in drag state.",
    },
    "localCapture": {
        "file": LOCAL_FILE.name,
        "sha256": sha256(LOCAL_FILE),
        "viewportCssPx": [294, 640],
        "deviceScaleFactor": 1,
        "normalizedToPx": list(EXPECTED_SOURCE_SIZE),
        "resampling": "Pillow Lanczos; no crop or registration.",
    },
    "baselineCapture": {
        "file": BASELINE_FILE.name,
        "sha256": sha256(BASELINE_FILE),
        "revision": "git HEAD Pass07, before Pass08 implementation",
        "viewportCssPx": [294, 640],
        "normalizedToPx": list(EXPECTED_SOURCE_SIZE),
        "resampling": "Pillow Lanczos; no crop or registration.",
    },
    "metric": "Mean absolute per-channel RGB difference on 8-bit values (0..255), not a similarity percentage.",
    "rois": {},
    "exclusions": [
        "Only the HUD and the narrow empty background strip are scored: their state/location can be aligned directly.",
        "The Level10 board layout and values differ, so board-cell pixels are excluded.",
        "The official source tray values are 2, 2, 6, 6, 8, 10, 11; the local generated values differ, so tray values and tile positions are excluded.",
        "The lower source area contains App Store promotional clouds/tagline; it is not treated as an in-game screen surface.",
        "These local ROI diagnostics do not establish a whole-game fidelity percentage or release readiness.",
    ],
}

for name, detail in roi_specs.items():
    box = tuple(detail["box221x480"])
    ref_roi = source.crop(box)
    before_roi = baseline.crop(box)
    after_roi = local.crop(box)
    metrics["rois"][name] = {
        **detail,
        "maeBefore": round(rgb_mae(ref_roi, before_roi), 3),
        "maePass08": round(rgb_mae(ref_roi, after_roi), 3),
        "absoluteMaeDecrease": round(rgb_mae(ref_roi, before_roi) - rgb_mae(ref_roi, after_roi), 3),
    }

# Approximate screenshot box read from visible equation-cell extents. Store screenshot 01 is a
# sparse 7x7 board, while local generated Level10 is 9x9; this is a mismatch record, not a score.
local_data = json.loads((ROOT / "replay-294x640.json").read_text())
board = local_data["before"]["board"]
scale_x, scale_y = 221 / 294, 480 / 640
metrics["boardGeometry"] = {
    "sourceApproxPxAt221x480": {"x": 22, "y": 82, "width": 175, "height": 178, "gridDescription": "sparse 7x7 screen grid"},
    "localDomPxAt294x640": {k: round(board[k], 2) for k in ("x", "y", "width", "height")},
    "localNormalizedPxAt221x480": {
        "x": round(board["x"] * scale_x, 2),
        "y": round(board["y"] * scale_y, 2),
        "width": round(board["width"] * scale_x, 2),
        "height": round(board["height"] * scale_y, 2),
        "gridDescription": "local generated 9x9 Level10 board",
    },
    "comparison": "Not scored: different puzzle grid and content. The local state does not claim the official board was reconstructed.",
}

(ROOT / "comparison-metrics.json").write_text(json.dumps(metrics, indent=2, ensure_ascii=False) + "\n")

screen_panels = [
    add_label(source, "Apple screenshot 01"),
    add_label(local, "Local Pass 08 · normalized"),
]
screen_sheet = Image.new("RGB", (sum(p.width for p in screen_panels), max(p.height for p in screen_panels)), "#dfeaf0")
offset = 0
for panel in screen_panels:
    screen_sheet.paste(panel, (offset, 0))
    offset += panel.width
screen_sheet.save(ROOT / "official-01-vs-local-level10.png", optimize=True)

header_panels = [
    add_label(source.crop(tuple(roi_specs["header_hud"]["box221x480"])), "Official 01"),
    add_label(baseline.crop(tuple(roi_specs["header_hud"]["box221x480"])), "Before"),
    add_label(local.crop(tuple(roi_specs["header_hud"]["box221x480"])), "Pass 08"),
]
header_sheet = Image.new("RGB", (sum(p.width for p in header_panels), max(p.height for p in header_panels)), "#dfeaf0")
offset = 0
for panel in header_panels:
    header_sheet.paste(panel, (offset, 0))
    offset += panel.width
header_sheet.save(ROOT / "header-hud-roi-before-after.png", optimize=True)

drag_panels = [
    add_label(source, "Apple screenshot 01 drag frame"),
    add_label(mid_drag, "Chrome touch drag + target ring"),
]
drag_sheet = Image.new("RGB", (sum(p.width for p in drag_panels), max(p.height for p in drag_panels)), "#dfeaf0")
offset = 0
for panel in drag_panels:
    drag_sheet.paste(panel, (offset, 0))
    offset += panel.width
drag_sheet.save(ROOT / "official-01-vs-local-drag.png", optimize=True)

print(json.dumps({"rois": metrics["rois"], "boardGeometry": metrics["boardGeometry"], "artifacts": ["comparison-metrics.json", "official-01-vs-local-level10.png", "header-hud-roi-before-after.png", "official-01-vs-local-drag.png"]}, indent=2))
