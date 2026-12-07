from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
SOURCE = HERE.parents[1] / 'mobile-review-2026-12-04' / 'pass-10' / 'source-39.000s.png'
BASELINE = HERE.parents[1] / 'mobile-review-2026-12-04' / 'pass-10' / 'level-2-source-counter-opening-294x640.png'
TRIAL = HERE / 'level-2-source-counter-opening-294x640.png'
BOARD = (25, 105, 270, 510)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(reference: Image.Image, candidate: Image.Image) -> dict[str, float]:
    x0, y0, x1, y1 = BOARD
    a = np.asarray(reference.crop(BOARD), dtype=np.int16)
    b = np.asarray(candidate.crop(BOARD), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixels_max_channel_delta_le_16': round(float((delta <= 16).all(axis=2).mean()), 6),
    }


source = Image.open(SOURCE).convert('RGB')
baseline = Image.open(BASELINE).convert('RGB')
trial = Image.open(TRIAL).convert('RGB')
if any(image.size != (294, 640) for image in (source, baseline, trial)):
    raise SystemExit('All captures must be native 294×640 frames.')

report = {
    'method': 'Unregistered raw RGB board-ROI diagnostic at the source frame dimensions. Pixel metrics are not perceptual similarity percentages; the Level 2 deal itself still differs from the source.',
    'source': {'file': str(SOURCE.relative_to(HERE.parents[2])), 'sha256': digest(SOURCE), 'size_px': list(source.size)},
    'baseline': {'file': str(BASELINE.relative_to(HERE.parents[2])), 'sha256': digest(BASELINE), 'board_roi': metrics(source, baseline)},
    'trial': {'file': TRIAL.name, 'sha256': digest(TRIAL), 'board_roi': metrics(source, trial)},
    'roi_xyxy': list(BOARD),
}
report['board_roi_mae_reduction_vs_baseline_percent'] = round(
    (report['baseline']['board_roi']['rgb_mae_0_255'] - report['trial']['board_roi']['rgb_mae_0_255'])
    / report['baseline']['board_roi']['rgb_mae_0_255'] * 100, 2
)
(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
