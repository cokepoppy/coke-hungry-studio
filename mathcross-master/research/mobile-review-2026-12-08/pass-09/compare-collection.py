#!/usr/bin/env python3
"""Compare the current store collection frame with the responsive web page."""
from pathlib import Path
import json

from PIL import Image, ImageChops, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / "mobile-review-2026-12-06/pass-08/source/store-screenshot-05-original.png"
LOCAL = HERE / "collection-opening-294x640.png"

source = Image.open(SOURCE).convert("RGB").resize((294, 640), Image.Resampling.LANCZOS)
local = Image.open(LOCAL).convert("RGB")
source.save(HERE / "official-collection-294x640.png")

def mae(left, right):
    return sum(ImageStat.Stat(ImageChops.difference(left, right)).mean) / 3

content_box = (0, 0, 294, 528)
trophy_box = (0, 60, 294, 528)
metrics = {
    "source": str(SOURCE),
    "local": str(LOCAL),
    "source_size": list(source.size),
    "local_size": list(local.size),
    "resampling": "Pillow Lanczos from 1320x2868 to 294x640; no crop or registration",
    "metric": "mean absolute per-channel RGB difference, 0-255; not a similarity percentage",
    "full_frame_mae": round(mae(source, local), 3),
    "screen_content_roi": {"box": content_box, "mae": round(mae(source.crop(content_box), local.crop(content_box)), 3)},
    "trophy_display_roi": {"box": trophy_box, "mae": round(mae(source.crop(trophy_box), local.crop(trophy_box)), 3)},
    "excluded_from_content_roi": "Bottom promotional clouds and 'Win the trophies' tagline below the final shelf are not reproduced as in-game UI.",
}
(HERE / "comparison-metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

side_by_side = Image.new("RGB", (588, 640), "white")
side_by_side.paste(source, (0, 0))
side_by_side.paste(local, (294, 0))
side_by_side.save(HERE / "official-vs-local-collection-294x640.png")

diff = ImageChops.difference(source, local).resize((294, 640))
diff.save(HERE / "official-local-difference-294x640.png")
print(json.dumps(metrics, indent=2))
