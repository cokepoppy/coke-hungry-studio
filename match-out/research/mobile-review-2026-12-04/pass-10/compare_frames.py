from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent
source_path = ROOT / "source-level-2-25.9853.png"
baseline_path = ROOT / "pass10-before-level-2-opening-390x844.png"
candidate_path = ROOT / "pass10-seed-scale92-level-2-opening-390x844.png"


def pixels(path: Path) -> tuple[Image.Image, bytes]:
    raw = path.read_bytes()
    return Image.open(path).convert("RGB"), raw


def compare(reference: Image.Image, local_native: Image.Image) -> tuple[Image.Image, dict[str, float], dict[str, object]]:
    local = local_native.resize(reference.size, Image.Resampling.LANCZOS)
    ref = np.asarray(reference, dtype=np.int16)
    cur = np.asarray(local, dtype=np.int16)
    diff = np.abs(ref - cur)
    max_channel = diff.max(axis=2)
    result: dict[str, float] = {}
    regions = {
        "fullFrame": (0, 0, reference.width, reference.height),
        "headerAndGoal": (0, 0, reference.width, 141),
        "boardAndCollection": (0, 141, reference.width, 545),
        "boosters": (0, 545, reference.width, 614),
        "bottomInset": (0, 614, reference.width, reference.height),
    }
    for name, (x0, y0, x1, y1) in regions.items():
        region = diff[y0:y1, x0:x1]
        threshold = max_channel[y0:y1, x0:x1]
        result[name] = {
            "rgbMae": round(float(region.mean()), 4),
            "pixelsWithin16MaxChannelPercent": round(float((threshold <= 16).mean() * 100), 2),
        }
    hsv = np.asarray(local.convert("HSV"), dtype=np.uint8)
    y_grid = np.arange(hsv.shape[0])[:, None]
    mask = (hsv[:, :, 1] > 160) & (hsv[:, :, 2] > 60) & (y_grid >= 200) & (y_grid < 550)
    ys, xs = np.where(mask)
    envelope = {
        "mask": "HSV saturation > 160, value > 60, y in [200,550)",
        "bboxXYXY": [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)],
        "colorPixelCount": int(mask.sum()),
    }
    return local, result, envelope


source, source_bytes = pixels(source_path)
baseline_native, baseline_bytes = pixels(baseline_path)
candidate_native, candidate_bytes = pixels(candidate_path)
source_bytes_native = (source.width, source.height)
baseline_aligned, baseline_stats, baseline_envelope = compare(source, baseline_native)
candidate_aligned, candidate_stats, candidate_envelope = compare(source, candidate_native)

# The retained source-frame envelope comes from the documented pass-09 HSV mask.
source_envelope = {
    "mask": "HSV saturation > 160, value > 60, y in [200,550)",
    "bboxXYXY": [5, 232, 288, 529],
    "colorPixelCount": 28477,
    "sha256": hashlib.sha256(source_bytes).hexdigest(),
}

comparison = {
    "source": {
        "file": source_path.name,
        "sha256": source_envelope["sha256"],
        "requestedFrameSeconds": 26.0,
        "actualDecodedTimeSeconds": 25.9853039412,
        "presentationTimestamp": "Integer PTS/timescale unavailable: source partial stream was not preserved.",
        "dimensions": list(source_bytes_native),
        "origin": "Third-party IOSTouchplayHD gameplay capture; Level 2 opening.",
        "url": "https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s",
        "pixelEnvelope": source_envelope,
    },
    "baseline": {
        "file": baseline_path.name,
        "sha256": hashlib.sha256(baseline_bytes).hexdigest(),
        "nativeDimensions": list(baseline_native.size),
        "alignedDimensions": list(source.size),
        "resize": "Pillow Lanczos; full-frame resize, no crop, registration, or color correction.",
        "pixelEnvelope": baseline_envelope,
        "regions": baseline_stats,
    },
    "candidate": {
        "file": candidate_path.name,
        "sha256": hashlib.sha256(candidate_bytes).hexdigest(),
        "nativeDimensions": list(candidate_native.size),
        "alignedDimensions": list(source.size),
        "resize": "Pillow Lanczos; full-frame resize, no crop, registration, or color correction.",
        "pixelEnvelope": candidate_envelope,
        "regions": candidate_stats,
    },
    "deltaCandidateMinusBaseline": {
        name: {
            "rgbMae": round(candidate_stats[name]["rgbMae"] - baseline_stats[name]["rgbMae"], 4),
            "pixelsWithin16MaxChannelPercentagePoints": round(candidate_stats[name]["pixelsWithin16MaxChannelPercent"] - baseline_stats[name]["pixelsWithin16MaxChannelPercent"], 2),
        }
        for name in baseline_stats
    },
    "interpretation": "Raw frame-level error diagnostics, not similarity percentages. Pass 10 also improves manual same-family object-center placement, recorded in layout-comparison.json. The source 3D geometry, material, lighting, and occlusion still differ materially.",
}
(ROOT / "comparison.json").write_text(json.dumps(comparison, indent=2) + "\n")

labels = ["Source 25.9853s", "Before / Pass 09", "Pass 10 / source-fit seed"]
frames = [source, baseline_aligned, candidate_aligned]
header = 30
sheet = Image.new("RGB", (source.width * len(frames), source.height + header), "white")
draw = ImageDraw.Draw(sheet)
for index, (label, frame) in enumerate(zip(labels, frames)):
    draw.text((index * source.width + 8, 8), label, fill=(25, 28, 45))
    sheet.paste(frame, (index * source.width, header))
sheet.save(ROOT / "source-local-before-after.png")

candidate_diff = np.abs(np.asarray(source, dtype=np.int16) - np.asarray(candidate_aligned, dtype=np.int16))
Image.fromarray(np.clip(candidate_diff * 3, 0, 255).astype(np.uint8)).save(ROOT / "absolute-difference-x3.png")
print(json.dumps(comparison, indent=2))
