#!/usr/bin/env python3
"""Create exact-viewport source/local diagnostics for Double Tile pass 07."""

from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

HERE = Path(__file__).resolve().parent
PAIRS = [
    ("level2-opening", "source-12.6817s.png", "local-level2-opening-346x640.png", 12.6817, "1141349/90000", "12.681656"),
    ("first-match-pop", "source-14.0000s.png", "local-match-1-after-200ms-346x640.png", 14.0, "1258569/90000", "13.984100"),
    ("first-match-settled", "source-15.0000s.png", "local-level2-after-pair-1-346x640.png", 15.0, "1348026/90000", "14.978067"),
    ("second-match", "source-16.0000s.png", "local-level2-after-pair-2-346x640.png", 16.0, "1437483/90000", "15.972033"),
    ("combo-start", "source-17.0000s.png", "local-combo-after-200ms-346x640.png", 17.0, "1526940/90000", "16.966000"),
    ("combo-peak", "source-17.2000s.png", "local-combo-after-200ms-346x640.png", 17.2, "1545449/90000", "17.171656"),
    ("combo-hold", "source-17.6000s.png", "local-combo-after-600ms-346x640.png", 17.6, "1582465/90000", "17.582944"),
    ("combo-end", "source-18.0000s.png", "local-combo-after-1000ms-346x640.png", 18.0, "1619482/90000", "17.994244"),
]


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def metrics(source: Image.Image, local: Image.Image) -> dict:
    if source.size != local.size:
        raise ValueError(f"viewport mismatch: {source.size} vs {local.size}")
    regions = {
        "full": (0, 0, 346, 640),
        "hud": (0, 0, 346, 72),
        "board": (45, 80, 301, 571),
        "boosters": (0, 570, 346, 640),
    }
    result = {}
    for name, box in regions.items():
        a = source.crop(box)
        b = local.crop(box)
        diff = ImageChops.difference(a, b)
        mean = ImageStat.Stat(diff).mean
        pixels = diff.tobytes()
        result[name] = {
            "rgb_mae": round(sum(mean) / 3, 4),
            "pixels_max_channel_delta_le_16_fraction": round(
                sum(max(pixels[i:i + 3]) <= 16 for i in range(0, len(pixels), 3)) / (len(pixels) // 3), 6
            ),
        }
    return result


font = ImageFont.load_default()
report = {
    "method": "Same-size RGB comparison only; no alignment, crop tuning, color correction, or inferred similarity percentage.",
    "viewport": {"width": 346, "height": 640, "dpr": 1},
    "pairs": [],
}
cell_height = 676
sheet = Image.new("RGB", (692, cell_height * len(PAIRS)), (248, 245, 236))
draw = ImageDraw.Draw(sheet)

for index, (name, source_name, local_name, requested_seconds, pts, actual_seconds) in enumerate(PAIRS):
    source_path = HERE / source_name
    local_path = HERE / local_name
    source = Image.open(source_path).convert("RGB")
    local = Image.open(local_path).convert("RGB")
    y = index * cell_height
    draw.text((8, y + 5), f"{name} | YouTube frame {actual_seconds}s (PTS {pts})", fill=(35, 35, 35), font=font)
    draw.text((8, y + 20), "SOURCE", fill=(90, 54, 24), font=font)
    draw.text((354, y + 20), "LOCAL", fill=(25, 74, 100), font=font)
    sheet.paste(source, (0, y + 36))
    sheet.paste(local, (346, y + 36))
    report["pairs"].append({
        "name": name,
        "source": {"file": source_name, "requestedTimeSeconds": requested_seconds, "actualTimeSeconds": float(actual_seconds), "pts": pts, "sha256": digest(source_path)},
        "local": {"file": local_name, "sha256": digest(local_path)},
        "diagnostics": metrics(source, local),
    })

sheet.save(HERE / "source-local-comparison-sheet.png")
report["comparisonSheet"] = {"file": "source-local-comparison-sheet.png", "sha256": digest(HERE / "source-local-comparison-sheet.png")}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps({"pairs": report["pairs"], "comparisonSheet": report["comparisonSheet"]}, indent=2))
