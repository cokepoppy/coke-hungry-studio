import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw

HERE = Path(__file__).parent
SOURCE = HERE.parent.parent / 'mobile-review-2026-12-02' / 'google-play-screen-1.jpg'
BASELINE = HERE / 'official-store-layout-local-before-touch-390x694.png'
CANDIDATE = HERE / 'store-layout-xscale110-replay-before-touch-390x694.png'
OVERSIZED_TRIAL = HERE / 'store-layout-xscale-140-before-touch-390x694.png'
ROIS = {
    'full_frame': (0, 0, 166, 296),
    'screen_lower_cannon_and_foreground': (0, 205, 166, 296),
    'cannon_barrel_core': (54, 225, 114, 270),
    'cannon_lower_base_band': (0, 270, 166, 296),
}


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def resized(path: Path) -> Image.Image:
    image = Image.open(path).convert('RGB')
    return image.resize((166, 296), Image.Resampling.LANCZOS)


def metrics(source: Image.Image, local: Image.Image, box: tuple[int, int, int, int]) -> dict[str, float]:
    a = np.asarray(source.crop(box), dtype=np.int16)
    b = np.asarray(local.crop(box), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixels_all_channels_delta_le_16': round(float((delta <= 16).all(axis=2).mean()), 6),
    }


def cannon_color_mask(image: Image.Image) -> np.ndarray:
    pixels = np.asarray(image.resize((166, 296), Image.Resampling.LANCZOS), dtype=np.int16)
    red, green, blue = [pixels[:, :, index] for index in range(3)]
    roi = np.zeros(pixels.shape[:2], dtype=bool)
    roi[220:271, 35:131] = True
    red_paint = roi & (red > 115) & (red > green * 1.18) & (red > blue * 1.05)
    blue_paint = roi & (blue > 80) & (blue > red * 1.03) & (blue > green * 1.04)
    yellow_paint = roi & (red > 150) & (green > 100) & (red > green * 1.07) & (green > blue * 1.1)
    return red_paint | blue_paint | yellow_paint


source = Image.open(SOURCE).convert('RGB')
baseline_raw = Image.open(BASELINE).convert('RGB')
if baseline_raw.size != (390, 694):
    raise SystemExit(f'Expected 390x694 baseline, got {baseline_raw.size}')
baseline = resized(BASELINE)
report = {
    'method': 'Official Google Play static screenshot 1 compared with a local Level 1 screenshot at a viewport of matching aspect ratio. Local frames are Lanczos resized to 166x296; no registration or color correction. This is a composition diagnostic, not a same-state gameplay comparison or fidelity percentage.',
    'source': {'file': str(SOURCE.relative_to(HERE.parent.parent)), 'sha256': digest(SOURCE), 'size_px': [166, 296]},
    'baseline': {'file': BASELINE.name, 'sha256': digest(BASELINE), 'local_size_px': [390, 694], 'comparison_size_px': [166, 296]},
    'regions': {name: {'crop_xyxy': list(box), 'baseline': metrics(source, baseline, box)} for name, box in ROIS.items()},
    'interpretation': 'The listing still depicts another tower state. Only the shared cannon and broad scene composition can be compared; gameplay layout and UI are not source-matched by this frame.'
}
try:
    candidate = resized(CANDIDATE)
    report['candidate'] = {'file': CANDIDATE.name, 'sha256': digest(CANDIDATE), 'local_size_px': [390, 694], 'comparison_size_px': [166, 296]}
    for name, box in ROIS.items():
        report['regions'][name]['candidate'] = metrics(source, candidate, box)
    source_mask = cannon_color_mask(source)
    base_mask = cannon_color_mask(baseline)
    candidate_mask = cannon_color_mask(candidate)
    def overlap(mask: np.ndarray) -> dict[str, float]:
        intersection = int((source_mask & mask).sum())
        union = int((source_mask | mask).sum())
        return {'iou': round(intersection / union, 6), 'intersection_pixels': intersection, 'source_mask_pixels': int(source_mask.sum()), 'local_mask_pixels': int(mask.sum())}
    report['cannon_silhouette_color_mask_roi'] = {
        'roi_xyxy': [35, 220, 131, 271],
        'mask_rule': 'Union of saturated red, blue, and yellow pixels in the cannon body ROI; diagnostic segmentation, not object recognition.',
        'baseline': overlap(base_mask),
        'candidate': overlap(candidate_mask),
    }
    oversized = resized(OVERSIZED_TRIAL)
    oversized_mask = cannon_color_mask(oversized)
    report['xscale_1_40_rejected_trial'] = {
        'file': OVERSIZED_TRIAL.name,
        'sha256': digest(OVERSIZED_TRIAL),
        'regions': {name: metrics(source, oversized, box) for name, box in ROIS.items()},
        'cannon_silhouette_color_mask_roi': overlap(oversized_mask),
        'decision': 'Rejected: body-core RGB MAE increases despite better base-band MAE and silhouette-mask IoU.'
    }
    diff = ImageChops.difference(source, candidate)
    strip = Image.new('RGB', (166 * 3, 296), (20, 20, 20))
    strip.paste(source, (0, 0)); strip.paste(candidate, (166, 0)); strip.paste(diff, (332, 0))
    strip.save(HERE / 'store-layout-source-local-diff.png')
    contact = Image.new('RGB', (166 * 4, 320), (24, 24, 24))
    draw = ImageDraw.Draw(contact)
    contact_variants = [
        ('Official store', source),
        ('Baseline x=.76', baseline),
        ('Kept x=1.10', candidate),
        ('Rejected x=1.40', oversized),
    ]
    for index, (label, frame) in enumerate(contact_variants):
        draw.text((index * 166 + 4, 4), label, fill=(245, 245, 245))
        contact.paste(frame, (index * 166, 24))
    contact.save(HERE / 'scale-trial-contact-sheet.png')
except FileNotFoundError:
    pass

(HERE / 'store-layout-comparison.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
