#!/usr/bin/env python3
"""Compare the fixed Pass 10 source frame with Pass 10 and Pass 11 local captures."""

from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / "mobile-review-2026-12-04" / "pass-10" / "source-12.6817s.png"
BEFORE = HERE.parent.parent / "mobile-review-2026-12-04" / "pass-10" / "local-after-346x640.png"
AFTER = HERE / "local-after-346x640.png"
REGIONS = {
    "full": (0, 0, 346, 640),
    "hud": (0, 0, 346, 72),
    "board": (45, 80, 301, 571),
    "tile-footprint": (50, 94, 296, 568),
    "annotated-front-stack": (47, 120, 295, 236),
    "boosters": (0, 570, 346, 640),
}


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def measure(source: Image.Image, local: Image.Image) -> dict:
    if source.size != local.size:
        raise ValueError(f"viewport mismatch: {source.size} vs {local.size}")
    diff = ImageChops.difference(source, local)
    mean = ImageStat.Stat(diff).mean
    raw = diff.tobytes()
    return {
        "rgb_mae": round(sum(mean) / 3, 4),
        "pixels_max_channel_delta_le_16_fraction": round(
            sum(max(raw[index:index + 3]) <= 16 for index in range(0, len(raw), 3)) / (len(raw) // 3), 6
        ),
    }


source = Image.open(SOURCE).convert("RGB")
before = Image.open(BEFORE).convert("RGB")
after = Image.open(AFTER).convert("RGB")
report = {
    "method": "Same 346x640 RGB frames, no alignment or color correction; errors are diagnostics and not similarity scores.",
    "viewport": {"width": 346, "height": 640, "dpr": 1},
    "source": {
        "file": SOURCE.name,
        "requestedTimeSeconds": 12.6817,
        "actualTimeSeconds": 12.681656,
        "pts": "1141349/90000",
        "sha256": digest(SOURCE),
    },
    "before": {
        "file": BEFORE.name,
        "source": "Pass 10 local opening capture, copied without recompression",
        "sha256": digest(BEFORE),
    },
    "after": {"file": AFTER.name, "sha256": digest(AFTER)},
    "comparisons": {},
}

for label, local in (("before", before), ("after", after)):
    report["comparisons"][label] = {
        name: measure(source.crop(box), local.crop(box)) for name, box in REGIONS.items()
    }

font = ImageFont.load_default()
sheet = Image.new("RGB", (1038, 676), (248, 245, 236))
draw = ImageDraw.Draw(sheet)
for index, (image, label) in enumerate(
    ((source, "SOURCE · PTS 1141349/90000"), (before, "LOCAL BEFORE"), (after, "LOCAL AFTER"))
):
    x = index * 346
    draw.text((x + 8, 6), label, fill=(50, 40, 30), font=font)
    sheet.paste(image, (x, 24))
sheet_path = HERE / "source-before-after-sheet.png"
sheet.save(sheet_path)
report["sheet"] = {"file": sheet_path.name, "sha256": digest(sheet_path)}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
