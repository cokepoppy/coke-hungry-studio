#!/usr/bin/env python3
"""Compare source and local Nut Sort Level 4 checkpoints at native size."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE_DIR = ROOT / 'nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames'
STATES = [
    ('opening-46.3s', 'opening-46.3-pts-1384000.png', 'pass13-level4-opening-local-392x854.png'),
    ('red-complete-52.0s', 'first-stack-52.0-pts-1555000.png', 'pass13-level4-source-52s-local-392x854.png'),
    ('green-and-cyan-54.1s', 'second-stack-54.1-pts-1618000.png', 'pass13-level4-source-54s-local-392x854.png'),
    ('clear-57.1s', 'clear-57.1-pts-1707000.png', 'pass13-level4-clear-local-392x854.png'),
    ('result-wallet-12-at-58.1s', 'result-wallet12-58.1-pts-1737000.png', 'pass13-level4-result-wallet12-local-392x854.png'),
    ('settled-wallet-28-at-60.0s', 'settled-wallet28-60.0-pts-1794000.png', 'pass13-level4-settled-wallet28-local-392x854.png'),
]
REGIONS = {
    'board': (84, 268, 316, 562),
    'hud': (12, 38, 380, 171),
    'full_frame': (0, 0, 392, 854),
}


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def mae(a, b, box):
    x0, y0, x1, y1 = box
    return round(float(np.abs(a[y0:y1, x0:x1] - b[y0:y1, x0:x1]).mean()), 4)


records = []
canvas = Image.new('RGB', (3 * 400, 2 * 456), (235, 237, 243))
draw = ImageDraw.Draw(canvas)
for index, (name, source_name, local_name) in enumerate(STATES):
    source_path = SOURCE_DIR / source_name
    local_path = HERE / local_name
    source_image = np.asarray(Image.open(source_path).convert('RGB'), dtype=np.int16)
    local_image = np.asarray(Image.open(local_path).convert('RGB'), dtype=np.int16)
    assert source_image.shape == local_image.shape == (854, 392, 3), name
    metrics = {region: mae(source_image, local_image, box) for region, box in REGIONS.items()}
    records.append({
        'state': name,
        'source': {'file': str(source_path.relative_to(ROOT)), 'sha256': sha256(source_path)},
        'local': {'file': str(local_path.relative_to(ROOT)), 'sha256': sha256(local_path)},
        'rgb_mae_0_255': metrics,
    })
    cell_x = (index % 3) * 400
    cell_y = (index // 3) * 456
    draw.text((cell_x + 5, cell_y + 4), name, fill='black')
    draw.text((cell_x + 5, cell_y + 22), 'source', fill='black')
    draw.text((cell_x + 201, cell_y + 22), 'local', fill='black')
    canvas.paste(Image.open(source_path).convert('RGB').resize((196, 427)), (cell_x + 2, cell_y + 27))
    canvas.paste(Image.open(local_path).convert('RGB').resize((196, 427)), (cell_x + 202, cell_y + 27))

result = {
    'method': 'Matched native 392x854 RGB frames; no scaling for metrics, registration, or color correction. MAE is an image-error diagnostic, not a similarity score.',
    'source_video': 'https://www.youtube.com/watch?v=IMDGCcRem4s',
    'states': records,
}
(HERE / 'comparison.json').write_text(json.dumps(result, indent=2) + '\n')
canvas.save(HERE / 'comparison.png')
print(json.dumps({record['state']: record['rgb_mae_0_255'] for record in records}, indent=2))
