from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / "mobile-review-2026-12-03" / "pass-04" / "source-level5-88-5-294x640.png"
LOCAL = HERE / "level-5-opening-294x640.png"
OUT_SHEET = HERE / "comparison-native-294x640.png"
OUT_DIFF = HERE / "difference-native-294x640.png"
OUT_JSON = HERE / "comparison-metrics.json"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


source = Image.open(SOURCE).convert("RGB")
local = Image.open(LOCAL).convert("RGB")
if source.size != local.size:
    raise ValueError(f"Image dimensions differ: source={source.size}, local={local.size}")

width, height = source.size
font = ImageFont.load_default()
sheet = Image.new("RGB", (width * 2, height + 30), (245, 238, 221))
draw = ImageDraw.Draw(sheet)
draw.text((8, 8), "SOURCE · PTS 88.521855 s", fill=(58, 43, 30), font=font)
draw.text((width + 8, 8), "LOCAL · 294 × 640 CSS px", fill=(58, 43, 30), font=font)
sheet.paste(source, (0, 30))
sheet.paste(local, (width, 30))
sheet.save(OUT_SHEET)

diff = ImageChops.difference(source, local)
diff.save(OUT_DIFF)


def region_metrics(box: tuple[int, int, int, int]) -> dict[str, float | int | list[int]]:
    a = source.crop(box)
    b = local.crop(box)
    delta = ImageChops.difference(a, b)
    extrema = delta.getextrema()
    total = a.width * a.height
    channel_mae = [sum(value * count for value, count in enumerate(delta.getchannel(i).histogram())) / total for i in range(3)]
    raw = delta.tobytes()
    different = sum(1 for i in range(0, len(raw), 3) if raw[i] or raw[i + 1] or raw[i + 2])
    return {
        "box_xyxy": list(box),
        "rgb_mae_0_255": round(sum(channel_mae) / 3, 4),
        "pixels_with_any_channel_difference": different,
        "pixel_count": total,
        "different_pixel_share": round(different / total, 6),
        "max_channel_deltas": [value[1] for value in extrema],
    }


report = {
    "method": "Raw same-resolution RGB comparison; no alignment, crop, scale, or color correction.",
    "source": {"file": SOURCE.name, "size": list(source.size), "sha256": sha256(SOURCE)},
    "local": {"file": LOCAL.name, "size": list(local.size), "sha256": sha256(LOCAL)},
    "whole_frame": region_metrics((0, 0, width, height)),
    "header_hud": region_metrics((0, 45, width, 121)),
    "puzzle_board": region_metrics((30, 125, 264, 410)),
    "tile_shelf": region_metrics((0, 418, width, 540)),
    "outputs": {
        OUT_SHEET.name: sha256(OUT_SHEET),
        OUT_DIFF.name: sha256(OUT_DIFF),
    },
}
OUT_JSON.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
print(json.dumps(report, indent=2))
