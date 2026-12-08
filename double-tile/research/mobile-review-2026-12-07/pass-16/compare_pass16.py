#!/usr/bin/env python3
"""Compare source and same-size Pass 15 / Pass 16 Level 2 frames."""

from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source-12.6817s.png"
BEFORE = HERE / "local-before-346x640.png"
AFTER = HERE / "local-after-346x640.png"
REGIONS = {
    "full": (0, 0, 346, 640),
    "hud": (0, 0, 346, 72),
    "board": (45, 80, 301, 571),
    "tile-footprint": (50, 94, 296, 568),
    "annotated-front-stack": (47, 120, 295, 236),
    "mapped-lower-stack": (47, 260, 298, 550),
    "boosters": (0, 570, 346, 640),
}
NEW_IDS = {0, 1, 4, 10, 12, 13, 14, 15, 16, 27, 34}
MAP = HERE.parents[1] / "mobile-review-2026-12-06" / "pass-12" / "source-visible-board-map.json"


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def measure(source: Image.Image, local: Image.Image, box: tuple[int, int, int, int] | None = None) -> dict:
    if source.size != local.size:
        raise ValueError(f"viewport mismatch: {source.size} vs {local.size}")
    if box:
        source, local = source.crop(box), local.crop(box)
    raw = ImageChops.difference(source, local).tobytes()
    mean = ImageStat.Stat(ImageChops.difference(source, local)).mean
    return {
        "rgb_mae": round(sum(mean) / 3, 4),
        "pixels_max_channel_delta_le_16_fraction": round(
            sum(max(raw[index:index + 3]) <= 16 for index in range(0, len(raw), 3)) / (len(raw) // 3), 6
        ),
    }


def mapped_mask() -> Image.Image:
    records = json.loads(MAP.read_text())["cards"]
    mask = Image.new("1", (346, 640), 0)
    draw = ImageDraw.Draw(mask)
    for entry in records:
        if entry["localFixtureTileId"] in NEW_IDS:
            x0, y0, x1, y1 = entry["sourceRect"]
            draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    return mask


source = Image.open(SOURCE).convert("RGB")
before = Image.open(BEFORE).convert("RGB")
after = Image.open(AFTER).convert("RGB")
mask = mapped_mask()
new_pixels = [index for index, value in enumerate(mask.getdata()) if value]
report = {
    "method": "346x640 native-size RGB frames, no alignment or color correction; raw pixel errors are diagnostics, not similarity percentages.",
    "viewport": {"width": 346, "height": 640, "dpr": 1},
    "source": {"file": SOURCE.name, "requestedTimeSeconds": 12.6817, "actualTimeSeconds": 12.681656, "pts": "1141349/90000", "sha256": digest(SOURCE)},
    "before": {"file": BEFORE.name, "source": "Pass 15 output copied byte-for-byte", "sha256": digest(BEFORE)},
    "after": {"file": AFTER.name, "sha256": digest(AFTER)},
    "newlyMappedCardRegions": {"localFixtureIds": sorted(NEW_IDS), "sourceRectUnionPixels": len(new_pixels)},
    "comparisons": {
        "before": {**{key: measure(source, before, box) for key, box in REGIONS.items()}, "newly-mapped-card-pixels": measure(source, before, None)},
        "after": {**{key: measure(source, after, box) for key, box in REGIONS.items()}, "newly-mapped-card-pixels": measure(source, after, None)},
    },
}

for stage, image in (("before", before), ("after", after)):
    differences = ImageChops.difference(source, image)
    masked = Image.new("RGB", source.size, (0, 0, 0))
    source_pixels = source.load()
    diff_pixels = differences.load()
    mask_pixels = mask.load()
    target_pixels = masked.load()
    for y in range(640):
        for x in range(346):
            if mask_pixels[x, y]:
                target_pixels[x, y] = diff_pixels[x, y]
    report["comparisons"][stage]["newly-mapped-card-pixels"] = {
        "rgb_mae": round(sum(ImageStat.Stat(masked).mean) / 3 * (346 * 640) / len(new_pixels), 4),
        "pixels_max_channel_delta_le_16_fraction": round(
            sum(max(target_pixels[x, y]) <= 16 for y in range(640) for x in range(346) if mask_pixels[x, y]) / len(new_pixels), 6
        ),
    }

report["newlyMappedCardRegions"]["metricNote"] = "The card-region diagnostic uses the union of the eleven newly patched source rectangles; overlaps are counted once."
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")

font = ImageFont.load_default()
sheet = Image.new("RGB", (346 * 3, 664), (24, 26, 36))
draw = ImageDraw.Draw(sheet)
for index, (label, image) in enumerate((("SOURCE", source), ("PASS 15", before), ("PASS 16", after))):
    x = index * 346
    draw.text((x + 8, 5), label, fill=(255, 255, 255), font=font)
    sheet.paste(image, (x, 24))
sheet.save(HERE / "source-before-after-sheet.png")
report["sheet"] = {"file": "source-before-after-sheet.png", "sha256": digest(HERE / "source-before-after-sheet.png")}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
