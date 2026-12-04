from pathlib import Path
import hashlib
import json
from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parent
PAIRS = {
    "opening": ("before-level-2-opening-390x844.png", "after-level-2-opening-390x844.png"),
    "first_pick_mid_action": ("before-level-2-first-pick-mid-action-390x844.png", "after-level-2-first-pick-mid-action-390x844.png"),
    "first_pick_settled": ("before-level-2-first-pick-settled-390x844.png", "after-level-2-first-pick-settled-390x844.png"),
    "after_bunny_triple": ("before-level-2-after-bunny-triple-390x844.png", "after-level-2-after-bunny-triple-390x844.png"),
}

def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

result = {"method": "Same-size PNG comparisons only; RGB MAE is a raw pixel delta, not a similarity percentage.", "pairs": {}}
for name, (before_name, after_name) in PAIRS.items():
    before_path, after_path = ROOT / before_name, ROOT / after_name
    before, after = Image.open(before_path).convert("RGB"), Image.open(after_path).convert("RGB")
    if before.size != after.size:
        raise SystemExit(f"size mismatch for {name}: {before.size} vs {after.size}")
    diff = ImageChops.difference(before, after)
    mae = sum(ImageStat.Stat(diff).mean) / 3
    within16 = sum(1 for pixel in diff.get_flattened_data() if max(pixel) <= 16) / (before.width * before.height) * 100
    amplified = diff.point(lambda value: min(255, value * 3))
    diff_path = ROOT / f"{name}-before-after-diff-x3.png"
    amplified.save(diff_path)
    result["pairs"][name] = {
        "dimensions": list(before.size),
        "before": {"file": before_name, "sha256": sha256(before_path)},
        "after": {"file": after_name, "sha256": sha256(after_path)},
        "rgbMae": round(mae, 4),
        "pixelsWithinMaxChannelDelta16Percent": round(within16, 2),
        "differenceImage": diff_path.name,
        "differenceSha256": sha256(diff_path),
    }

(ROOT / "local-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
