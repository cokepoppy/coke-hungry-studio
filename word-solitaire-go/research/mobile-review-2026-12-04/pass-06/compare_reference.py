#!/usr/bin/env python3
"""Compare the first Apple still with current/baseline web screenshots.

Run after downloading the Apple still to a local temporary path:
  python3 compare_reference.py /tmp/wsg-official1.jpg
The Apple source image is intentionally not copied into the repository.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

HERE = Path(__file__).parent
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/wsg-official1.jpg")
BEFORE = HERE / "before-opening-390x844-dpr3.png"
AFTER = HERE / "opening-390x844-dpr3.png"
REGIONS = {
    "full_frame": (0, 0, 221, 480),
    "toolbar_and_badges": (10, 390, 211, 430),
    "toolbar_symbols": (12, 390, 210, 426),
}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(ref: Image.Image, candidate: Image.Image, box: tuple[int, int, int, int]) -> dict[str, float]:
    a = np.asarray(ref.crop(box), dtype=np.int16)
    b = np.asarray(candidate.crop(box), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        "rgb_mae_0_255": round(float(delta.mean()), 4),
        "pixels_max_channel_delta_le_16": round(float((delta <= 16).all(axis=2).mean()), 6),
    }


source = Image.open(SOURCE).convert("RGB")
if source.size != (221, 480):
    raise SystemExit(f"Expected current Apple screenshot at 221x480, got {source.size}")
before = Image.open(BEFORE).convert("RGB").resize(source.size, Image.Resampling.LANCZOS)
after = Image.open(AFTER).convert("RGB").resize(source.size, Image.Resampling.LANCZOS)

report = {
    "method": "Full-frame and toolbar-region raw RGB diagnostics after resizing the local 390x844 CSS capture to the Apple still's native 221x480 size. No registration or color correction. States are not identical, so pixel error is not an overall fidelity score.",
    "source": {
        "url": "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg",
        "sha256": sha(SOURCE),
        "size_px": list(source.size),
        "listing": "https://apps.apple.com/us/app/word-solitaire-go/id6758197491",
        "note": "The exact same scene as Pass 05 was retrieved on 2026-12-04 but returned different JPEG bytes than its recorded hash, likely due to CDN re-encoding; the visible foundation values and scene match the Pass 05 observations.",
    },
    "local": {
        "viewport_css": [390, 844],
        "device_scale_factor": 3,
        "comparison_px": [221, 480],
        "before_png": {"file": BEFORE.name, "sha256": sha(BEFORE)},
        "after_png": {"file": AFTER.name, "sha256": sha(AFTER)},
        "toolbar_geometry_css": {
            "before_toolbar_row_y": 690,
            "before_inferred_button_centers_css": [[54.6, 715], [124.8, 715], [195, 715], [265.2, 715], [335.4, 715]],
            "after_toolbar_row_y": 688,
            "after_button_boxes_css": [[34, 692, 42, 42], [104, 692, 42, 42], [174, 692, 42, 42], [244, 692, 42, 42], [314, 692, 42, 42]],
            "after_button_centers_in_source_px": [[31.17, 405.17], [70.83, 405.17], [110.5, 405.17], [150.17, 405.17], [189.83, 405.17]],
        },
    },
    "regions": {
        name: {
            "crop_xyxy": list(box),
            "before": metrics(source, before, box),
            "after": metrics(source, after, box),
        }
        for name, box in REGIONS.items()
    },
    "interpretation": "The five control centers now fall within roughly 0–2 px of visually estimated source centers (about x=32,72,112,151,190 and y=405). Their displayed outer diameter is about 24 px at 221×480, matching the first-party still's roughly 22–24 px controls; the older rectangles were about 35 px wide. Icon identities and unknown booster behaviors remain different/unverified.",
}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
strip = Image.new("RGB", (source.width * 3, source.height), (24, 24, 24))
strip.paste(source, (0, 0))
strip.paste(after, (source.width, 0))
strip.paste(ImageChops.difference(source, after), (source.width * 2, 0))
strip.save(HERE / "source-local-diff-strip.png")
toolbar = Image.new("RGB", (source.width * 3, 50), (24, 24, 24))
toolbar.paste(source.crop((0, 390, 221, 440)), (0, 0))
toolbar.paste(before.crop((0, 390, 221, 440)), (221, 0))
toolbar.paste(after.crop((0, 390, 221, 440)), (442, 0))
toolbar.save(HERE / "toolbar-source-before-after.png")
print(json.dumps(report, indent=2))
