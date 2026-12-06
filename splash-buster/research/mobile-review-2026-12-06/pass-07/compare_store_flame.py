from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "../../mobile-review-2026-12-02/google-play-screen-2.jpg"
BASELINE = HERE / "store-layout-official-flame-baseline-after-touch-390x694.png"
UPDATED = HERE / "store-layout-official-flame-corrected-150ms-after-touch-390x694.png"
IMPACT = HERE / "store-layout-official-impact-final-420ms-after-touch-390x694.png"
OUT = HERE / "source-local-flame-comparison.png"
ROI = (68, 145, 100, 254)  # x, y, exclusive right, exclusive bottom on the 166×296 source.


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_aligned(path: Path, size: tuple[int, int]) -> Image.Image:
    return Image.open(path).convert("RGB").resize(size, Image.Resampling.LANCZOS)


def warm_mask(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    return (r > 160) & (g > 65) & (r > g * 1.08) & (g > b * 1.15)


def metrics(source: Image.Image, local: Image.Image) -> dict[str, float | int]:
    x0, y0, x1, y1 = ROI
    src = np.asarray(source, dtype=np.int16)[y0:y1, x0:x1]
    dst = np.asarray(local, dtype=np.int16)[y0:y1, x0:x1]
    src_warm, dst_warm = warm_mask(src), warm_mask(dst)
    intersection = int((src_warm & dst_warm).sum())
    union = int((src_warm | dst_warm).sum())
    return {
        "roi_rgb_mae_255": round(float(np.abs(src - dst).mean()), 4),
        "roi_pixels_max_channel_delta_le_16_percent": round(float((np.abs(src - dst).max(axis=2) <= 16).mean() * 100), 4),
        "source_warm_mask_pixels": int(src_warm.sum()),
        "local_warm_mask_pixels": int(dst_warm.sum()),
        "warm_mask_iou": round(intersection / union if union else 1.0, 4),
    }


source = Image.open(SOURCE).convert("RGB")
size = source.size
baseline = load_aligned(BASELINE, size)
updated = load_aligned(UPDATED, size)
impact = load_aligned(IMPACT, size)
before, after = metrics(source, baseline), metrics(source, updated)

canvas = Image.new("RGB", (size[0] * 4, size[1] + 38), "#f5f0df")
draw = ImageDraw.Draw(canvas)
font = ImageFont.load_default()
for index, (label, image) in enumerate((("Official Play still 2", source), ("Local before", baseline), ("Local flight plume", updated), ("Local impact, 420 ms", impact))):
    x = index * size[0]
    draw.text((x + 4, 8), label, fill="#20251f", font=font)
    canvas.paste(image, (x, 38))
canvas.save(OUT)

report = {
    "source": {
        "url": "https://play.google.com/store/apps/details?id=com.nebula.splashbuster",
        "saved_image": "../../mobile-review-2026-12-02/google-play-screen-2.jpg",
        "size": list(size),
        "sha256": sha256(SOURCE),
        "relation": "Official promotional image. Its tower/layout is a different state; only the shared projectile flame cue is compared.",
    },
    "local": {
        "baseline_code_commit": "6d0746f",
        "baseline_capture": BASELINE.name,
        "baseline_sha256": sha256(BASELINE),
        "updated_capture": UPDATED.name,
        "updated_sha256": sha256(UPDATED),
        "impact_capture": IMPACT.name,
        "impact_sha256": sha256(IMPACT),
        "capture_viewport_css_px": [390, 694],
        "resized_to_source_px": list(size),
        "updated_capture_delay_after_touch_ms": 150,
        "service_worker_bypassed": True,
        "touch_replay": "First-shot aim drag at timer 00:03; ammo 20→19.",
    },
    "roi": {"xyxy": list(ROI), "description": "Central warm projectile-flame corridor; source-local game state is not identical."},
    "baseline": before,
    "updated": after,
    "interpretation": "One localized effect diagnostic, not a similarity percentage. Lower ROI MAE and higher warm-mask IoU indicate the added orange/yellow trail better occupies the still's central flame corridor; tower, cannon models, and screenshot state remain different.",
}
(HERE / "comparison.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
