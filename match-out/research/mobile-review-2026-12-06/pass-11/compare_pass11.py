from __future__ import annotations

import hashlib
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent
SOURCE = ROOT / "source-level-2-25.9853.png"
BASELINE = ROOT / "pass11-baseline-level-2-opening-390x844.png"
CANDIDATE = ROOT / "pass11-source-map-mid-390-level-2-opening-390x844.png"
ANCHORS = json.loads((ROOT / "source-visible-anchors.json").read_text())["source"]["families"]
BASELINE_REPLAY = json.loads((ROOT / "pass11-baseline-level-2-replay.json").read_text())
CANDIDATE_REPLAY = json.loads((ROOT / "pass11-source-map-mid-390-level-2-replay.json").read_text())


def aligned(path: Path, size: tuple[int, int]) -> tuple[np.ndarray, Image.Image, bytes]:
    raw = path.read_bytes()
    native = Image.open(path).convert("RGB")
    return np.asarray(native.resize(size, Image.Resampling.LANCZOS), dtype=np.int16), native, raw


source_native = Image.open(SOURCE).convert("RGB")
source = np.asarray(source_native, dtype=np.int16)
metrics: dict[str, object] = {
    "method": "The 294x640 official-reference still is compared with 390x844 local captures resized to 294x640 using Pillow Lanczos. No registration, crop, or color correction.",
    "source": {"file": SOURCE.name, "sha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(), "size": list(source_native.size), "decodedTimeSeconds": 25.9853039412, "annotationUncertainty": "Manual visible centers are approximately +/-4 source pixels."},
    "baseline": {},
    "candidate": {},
    "regions": {},
    "sourceAnchorResidualByFamily": {},
    "limits": ["This compares one Level 2 opening still, not whole-game fidelity.", "The visible-center coordinates are manual annotations reused as local positions, so the near-zero residual measures implementation alignment to the annotation, not independent annotation accuracy.", "The remaining 21 local objects are inferred rear objects paired behind selected front objects; source data does not expose their complete locations or families."]
}

regions = {"fullFrame": (0, 0, 294, 640), "headerGoal": (0, 0, 294, 141), "boardCollection": (0, 141, 294, 545), "boosters": (0, 545, 294, 614), "bottomInset": (0, 614, 294, 640)}
aligned_frames = []
for label, path in (("baseline", BASELINE), ("candidate", CANDIDATE)):
    image, native, raw = aligned(path, source_native.size)
    diff = np.abs(source - image)
    max_channel = diff.max(axis=2)
    entry: dict[str, object] = {"file": path.name, "sha256": hashlib.sha256(raw).hexdigest(), "nativeSize": list(native.size), "alignedSize": list(source_native.size), "regions": {}}
    for name, (x0, y0, x1, y1) in regions.items():
        d = diff[y0:y1, x0:x1]
        m = max_channel[y0:y1, x0:x1]
        entry["regions"][name] = {"rgbMae": round(float(d.mean()), 4), "pixelsWithin16MaxChannelPercent": round(float((m <= 16).mean() * 100), 2)}
    hsv = np.asarray(Image.fromarray(image.astype(np.uint8)).convert("HSV"), dtype=np.uint8)
    rows = np.arange(640)[:, None]
    mask = (hsv[:, :, 1] > 160) & (hsv[:, :, 2] > 60) & (rows >= 200) & (rows < 550)
    yy, xx = np.where(mask)
    entry["coloredPileEnvelope"] = {"mask": "HSV saturation >160, value >60, y in [200,550)", "xyxy": [int(xx.min()), int(yy.min()), int(xx.max() + 1), int(yy.max() + 1)], "pixelCount": int(mask.sum())}
    metrics[label] = entry
    aligned_frames.append(Image.fromarray(image.astype(np.uint8)))

metrics["regions"] = {
    name: {
        "baselineRgbMae": metrics["baseline"]["regions"][name]["rgbMae"],
        "candidateRgbMae": metrics["candidate"]["regions"][name]["rgbMae"],
        "deltaCandidateMinusBaseline": round(metrics["candidate"]["regions"][name]["rgbMae"] - metrics["baseline"]["regions"][name]["rgbMae"], 4),
        "baselineWithin16Percent": metrics["baseline"]["regions"][name]["pixelsWithin16MaxChannelPercent"],
        "candidateWithin16Percent": metrics["candidate"]["regions"][name]["pixelsWithin16MaxChannelPercent"]
    }
    for name in regions
}

def unique_center_mean(replay: dict, family: str, points: list[list[float]], only_front: bool) -> float:
    items = [item for item in replay["openingItems"] if item["family"] == family and (not only_front or item.get("layer") == 1)]
    local = [item["center294x640"] for item in items]
    distances = [[float(np.hypot(sx - lx, sy - ly)) for lx, ly in local] for sx, sy in points]
    @lru_cache(None)
    def solve(index: int, used: int) -> tuple[float, tuple[int, ...]]:
        if index == len(points):
            return 0.0, ()
        best_cost, best_path = float("inf"), ()
        for j, distance in enumerate(distances[index]):
            bit = 1 << j
            if used & bit:
                continue
            rest, path = solve(index + 1, used | bit)
            if distance + rest < best_cost:
                best_cost, best_path = distance + rest, (j,) + path
        return best_cost, best_path
    return solve(0, 0)[0] / len(points)

for family, points in ANCHORS.items():
    baseline_mean = unique_center_mean(BASELINE_REPLAY, family, points, False)
    candidate_mean = unique_center_mean(CANDIDATE_REPLAY, family, points, True)
    metrics["sourceAnchorResidualByFamily"][family] = {"sourceAnnotations": len(points), "baselineUniqueCenterMeanPx": round(baseline_mean, 2), "candidateFrontLayerUniqueCenterMeanPx": round(candidate_mean, 2), "annotationUncertaintyPx": 4}

sheet = Image.new("RGB", (294 * 3, 670), "white")
draw = ImageDraw.Draw(sheet)
for i, (label, frame) in enumerate(zip(("Source 25.9853s", "Before / Pass 10", "Pass 11 source anchors"), (source_native, *aligned_frames))):
    draw.text((i * 294 + 6, 8), label, fill=(25, 28, 45))
    sheet.paste(frame, (i * 294, 30))
sheet.save(ROOT / "source-local-pass11.png")
candidate_diff = np.abs(source - np.asarray(aligned_frames[1], dtype=np.int16))
Image.fromarray(np.clip(candidate_diff * 3, 0, 255).astype(np.uint8)).save(ROOT / "pass11-absolute-difference-x3.png")
(ROOT / "comparison.json").write_text(json.dumps(metrics, indent=2) + "\n")
print(json.dumps(metrics, indent=2))
