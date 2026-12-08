from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
ROOT = HERE.parents[2]
SOURCE = ROOT / 'research/mobile-review-2026-12-04/pass-10/source-39.000s.png'
BASELINE = ROOT / 'research/mobile-review-2026-12-08/pass-13/offline-level-2-opening-294x640.png'
TRIAL = HERE / 'offline-level-2-opening-294x640.png'
REGIONS = {
    'full_frame': (0, 0, 294, 640),
    'board': (25, 105, 270, 510),
    'hud': (0, 35, 294, 95),
    'powerups': (0, 500, 294, 590),
}


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(reference: Image.Image, candidate: Image.Image, box: tuple[int, int, int, int]) -> dict[str, float]:
    a = np.asarray(reference.crop(box), dtype=np.int16)
    b = np.asarray(candidate.crop(box), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixels_max_channel_delta_le_16': round(float((delta <= 16).all(axis=2).mean()), 6),
    }


source = Image.open(SOURCE).convert('RGB')
baseline = Image.open(BASELINE).convert('RGB')
trial = Image.open(TRIAL).convert('RGB')
if any(image.size != (294, 640) for image in (source, baseline, trial)):
    raise SystemExit('All comparison frames must be native 294×640 pixels.')

report = {
    'method': 'Same-size, unregistered RGB diagnostics against a third-party 2025 gameplay frame. Metrics are pixel errors, not perceptual similarity percentages. The source deal remains different from the local deal.',
    'source': {'file': str(SOURCE.relative_to(ROOT)), 'sha256': digest(SOURCE), 'size_px': list(source.size)},
    'baseline': {'file': str(BASELINE.relative_to(ROOT)), 'sha256': digest(BASELINE), 'regions': {name: metrics(source, baseline, box) for name, box in REGIONS.items()}},
    'trial': {'file': TRIAL.name, 'sha256': digest(TRIAL), 'regions': {name: metrics(source, trial, box) for name, box in REGIONS.items()}},
    'regions_xyxy': {name: list(box) for name, box in REGIONS.items()},
    'css_change': {
        'hud_labels': 'reference-level labels #c1e4fa → #91a5c1',
        'hud_values': 'reference-level values #fff2c3 → #ece8e1',
        'scope': 'Level 2 reference HUD only; board geometry and tile faces are unchanged',
    },
}
report['board_mae_reduction_percent'] = round(
    (report['baseline']['regions']['board']['rgb_mae_0_255'] - report['trial']['regions']['board']['rgb_mae_0_255'])
    / report['baseline']['regions']['board']['rgb_mae_0_255'] * 100,
    2,
)
(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')

labels = ['SOURCE · 39.000 s', 'LOCAL · v23', 'LOCAL · v24']
sheet = Image.new('RGB', (294 * 3, 640 + 28), '#0c1727')
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
for index, (image, label) in enumerate(zip((source, baseline, trial), labels)):
    x = index * 294
    draw.text((x + 8, 7), label, fill='#eef5ff', font=font)
    sheet.paste(image, (x, 28))
sheet.save(HERE / 'source-local-comparison.png', optimize=True)
print(json.dumps(report, indent=2))
