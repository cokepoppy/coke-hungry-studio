from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

HERE = Path(__file__).parent
SOURCE = HERE / 'source-39.000s.png'
BEFORE = HERE / 'level-2-source-counter-opening-294x640-before.png'
AFTER = HERE / 'level-2-source-counter-opening-294x640.png'
REGIONS = {
    'full_frame': (0, 0, 294, 640),
    'top_hud': (0, 0, 294, 95),
    'board_roi': (25, 105, 270, 510),
    'lower_controls': (25, 490, 270, 590),
}


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(reference: Image.Image, candidate: Image.Image, box: tuple[int, int, int, int]) -> dict[str, float]:
    x0, y0, x1, y1 = box
    a = np.asarray(reference.crop(box), dtype=np.int16)
    b = np.asarray(candidate.crop(box), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixels_max_channel_delta_le_16': round(float((delta <= 16).all(axis=2).mean()), 6),
        'exact_pixels': round(float((delta == 0).all(axis=2).mean()), 6),
    }


source = Image.open(SOURCE).convert('RGB')
before = Image.open(BEFORE).convert('RGB')
after = Image.open(AFTER).convert('RGB')
if source.size != before.size or source.size != after.size or source.size != (294, 640):
    raise SystemExit(f'Expected all captures at 294x640; got source={source.size}, before={before.size}, after={after.size}')

trace = json.loads((HERE / 'source-counter-touch-replay.json').read_text())
report = {
    'method': 'Raw RGB comparison at native source dimensions; no resize, crop registration, or color correction. Metrics are diagnostics, not perceptual similarity percentages.',
    'source': {'file': SOURCE.name, 'sha256': digest(SOURCE), 'size_px': list(source.size), 'youtube_time_seconds': 39.0, 'pts': 1167000, 'timescale': 29939},
    'pass08_local': {'file': BEFORE.name, 'sha256': digest(BEFORE)},
    'pass10_local': {'file': AFTER.name, 'sha256': digest(AFTER)},
    'regions': {
        name: {
            'crop_xyxy': list(box),
            'pass08': metrics(source, before, box),
            'pass10': metrics(source, after, box),
        }
        for name, box in REGIONS.items()
    },
    'pass10_opening_geometry_css_px': trace['opening']['board'],
    'interpretation': 'Raw pixel error does not rate whole-game similarity. The board ROI is the measure relevant to this source-calibrated tile-size/overlap change.',
}
(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')

diff = ImageChops.difference(source, after)
diff.save(HERE / 'source-vs-local-absdiff.png')
strip = Image.new('RGB', (source.width * 3, source.height), (24, 24, 24))
strip.paste(source, (0, 0))
strip.paste(after, (source.width, 0))
strip.paste(diff, (source.width * 2, 0))
strip.save(HERE / 'source-local-diff-strip.png')
print(json.dumps(report, indent=2))
