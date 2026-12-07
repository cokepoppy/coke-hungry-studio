from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent
SOURCE = ROOT / "source-level-2-25.9853.png"
BASELINE = ROOT / "pass12-baseline-level-2-opening-390x844.png"
CANDIDATE = ROOT / "pass12-candidate-level-2-opening-390x844.png"
SIZE = (294, 640)
REGIONS = {
    "fullFrame": (0, 0, 294, 640),
    "headerGoal": (0, 0, 294, 141),
    "boardCollection": (0, 141, 294, 545),
    "boardTopBlank": (0, 141, 294, 187),
    "boosters": (0, 545, 294, 614),
    "bottomInset": (0, 614, 294, 640),
}


def read(path: Path) -> tuple[np.ndarray, Image.Image, bytes]:
    raw = path.read_bytes()
    image = Image.open(path).convert("RGB")
    return np.asarray(image.resize(SIZE, Image.Resampling.LANCZOS), dtype=np.int16), image, raw


source_native = Image.open(SOURCE).convert("RGB")
source = np.asarray(source_native, dtype=np.int16)
result: dict[str, object] = {
    "method": "Compare 294x640 source with mobile Chrome screenshots at 390x844 resized to 294x640 using Pillow Lanczos. No crop, registration, or color correction.",
    "reference": {
        "video": "https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s",
        "kind": "Third-party gameplay video; not an official Hungry Studio capture",
        "decodedTimeSeconds": 25.9853039412,
        "integerPts": "Unavailable: the partial video copy was not retained, so its integer PTS/time base cannot be independently reported.",
        "file": SOURCE.name,
        "sha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "size": list(source_native.size),
    },
    "browser": "Chrome 158.0.8127.108, headless mobile emulation, DPR 1",
    "baseline": {},
    "candidate": {},
    "regions": {},
    "limits": [
        "This is one Level 2 opening still comparison, not a whole-game fidelity percentage.",
        "A background-only CSS adjustment improves the board background; object art and source pile layering remain substantially different.",
        "The source recording is mixed audio and no isolated original music/effect stems were available.",
        "Chrome emulation is not a physical Android handset test.",
    ],
}
aligned: list[Image.Image] = []
for name, path in (("baseline", BASELINE), ("candidate", CANDIDATE)):
    arr, image, raw = read(path)
    diff = np.abs(source - arr)
    max_channel = diff.max(axis=2)
    per_region = {}
    for region, (x0, y0, x1, y1) in REGIONS.items():
        d = diff[y0:y1, x0:x1]
        m = max_channel[y0:y1, x0:x1]
        per_region[region] = {
            "rgbMae255": round(float(d.mean()), 4),
            "pixelsWithinMaxChannelDelta16Percent": round(float((m <= 16).mean() * 100), 2),
        }
    result[name] = {
        "file": path.name,
        "sha256": hashlib.sha256(raw).hexdigest(),
        "nativeSize": list(image.size),
        "regions": per_region,
    }
    aligned.append(Image.fromarray(arr.astype(np.uint8)))

result["regions"] = {
    region: {
        "baselineRgbMae255": result["baseline"]["regions"][region]["rgbMae255"],
        "candidateRgbMae255": result["candidate"]["regions"][region]["rgbMae255"],
        "deltaCandidateMinusBaseline": round(
            result["candidate"]["regions"][region]["rgbMae255"]
            - result["baseline"]["regions"][region]["rgbMae255"],
            4,
        ),
        "baselineWithin16Percent": result["baseline"]["regions"][region]["pixelsWithinMaxChannelDelta16Percent"],
        "candidateWithin16Percent": result["candidate"]["regions"][region]["pixelsWithinMaxChannelDelta16Percent"],
    }
    for region in REGIONS
}

sheet = Image.new("RGB", (294 * 3, 670), "white")
draw = ImageDraw.Draw(sheet)
for i, (label, frame) in enumerate(zip(("Source 25.9853s", "Baseline Pass 11", "Pass 12 candidate"), (source_native, *aligned))):
    draw.text((i * 294 + 6, 8), label, fill=(25, 28, 45))
    sheet.paste(frame, (i * 294, 30))
sheet.save(ROOT / "source-local-pass12.png")
candidate_arr = np.asarray(aligned[-1], dtype=np.int16)
candidate_diff = np.abs(source - candidate_arr)
Image.fromarray(np.clip(candidate_diff * 3, 0, 255).astype(np.uint8)).save(ROOT / "pass12-absolute-difference-x3.png")
(ROOT / "comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
