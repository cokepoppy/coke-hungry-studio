from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / 'mobile-review-2026-12-04/pass-05/google-play-screenshot-02-2026-12-06.png'
SOURCE_RECT = (140, 504, 948, 1312)
LOCAL_FILES = {'before': 'board-before-390x640-dpr2.png', 'after': 'board-after-390x640-dpr2.png'}
LOCAL_RECT = (24, 294, 756, 1026)
SIZE = (732, 732)
COLOR_CELLS = {'yellow': (1, 0), 'green': (2, 0), 'cyan': (3, 0), 'blue': (4, 0), 'purple': (5, 0)}


def mae(left: Image.Image, right: Image.Image) -> float:
    a = np.asarray(left.convert('RGB'), dtype=np.float32)
    b = np.asarray(right.convert('RGB'), dtype=np.float32)
    return float(np.abs(a - b).mean())


source_full = Image.open(SOURCE).convert('RGB')
source_crop = source_full.crop(SOURCE_RECT).resize(SIZE, Image.Resampling.LANCZOS)
source_crop.save(HERE / 'board-source-390x640-dpr2.png')
cell = SIZE[0] / 8
local_crops = {}
comparison = {}
for stage, filename in LOCAL_FILES.items():
    local_full = Image.open(HERE / filename).convert('RGB')
    local_crop = local_full.crop(LOCAL_RECT)
    local_crops[stage] = local_crop
    local_crop.save(HERE / f'board-{stage}-crop-390x640-dpr2.png')
    patches = {}
    for name, (row, col) in COLOR_CELLS.items():
        cx = int((col + 0.5) * cell)
        cy = int((row + 0.5) * cell)
        box = (cx - 12, cy - 12, cx + 12, cy + 12)
        src_patch = source_crop.crop(box)
        local_patch = local_crop.crop(box)
        patches[name] = {
            'cell': [row, col],
            'patchBoxBoardPx': list(box),
            'sourceRgbMedian': np.median(np.asarray(src_patch), axis=(0, 1)).astype(int).tolist(),
            'localRgbMedian': np.median(np.asarray(local_patch), axis=(0, 1)).astype(int).tolist(),
            'sourceLocalMeanAbsoluteRgbDifference': round(mae(src_patch, local_patch), 4),
        }
    comparison[stage] = {'boardCropMae': round(mae(source_crop, local_crop), 4), 'colorCorePatches': patches}

canvas = Image.new('RGB', (SIZE[0] * 3, SIZE[1]), 'white')
canvas.paste(source_crop, (0, 0))
canvas.paste(local_crops['before'], (SIZE[0], 0))
canvas.paste(local_crops['after'], (SIZE[0] * 2, 0))
draw = ImageDraw.Draw(canvas)
draw.rectangle((0, 0, 175, 25), fill='white')
draw.rectangle((SIZE[0], 0, SIZE[0] + 190, 25), fill='white')
draw.rectangle((SIZE[0] * 2, 0, SIZE[0] * 2 + 190, 25), fill='white')
draw.text((6, 6), 'Official Play promo crop', fill='black')
draw.text((SIZE[0] + 6, 6), 'Local before', fill='black')
draw.text((SIZE[0] * 2 + 6, 6), 'Local after', fill='black')
canvas.save(HERE / 'board-before-after-comparison.png')

metrics = {
    'source': {
        'url': 'https://play-lh.googleusercontent.com/X-Wq5Ium2WcYhPYKYQ6Q82ze4lybbSUYnArFXBNiNZ6j_8YvHqIyM6pP48wWPQvqNnD0XUnER6_FoKeYHYBHYw=w1080-h1920',
        'file': str(SOURCE.relative_to(HERE.parents[2])),
        'sha256': '11ba320d507f0400ac57071af46ddfb6449f7652f4bec45677b04df3b9ec24c4',
        'screenCropApproxPx': [119, 180, 861, 1415],
        'boardCropApproxPx': list(SOURCE_RECT),
        'normalizedCropPx': list(SIZE),
        'limitations': 'Promotional composite; crop bounds are the Pass 05 estimates. This local fixture copies the visible 8x8 center-color pattern and 38 occupied cells; promo transition/glow highlights are not reproduced.'
    },
    'local': {
        'files': LOCAL_FILES,
        'viewportCssPx': [390, 640],
        'dpr': 2,
        'canvasCropPx': list(LOCAL_RECT),
        'boardCssRect': [12, 147, 366, 366],
        'board': ['........', 'Y..YY..Y', 'GY.YY.YG', 'CGY..YGC', 'BCG..GCB', 'PBC..CBP', '.PBCCBP.', '..PBBP..'],
        'colorIndex': {'C': 0, 'B': 1, 'G': 2, 'Y': 4, 'P': 6},
        'fixtureSource': 'manual classification of the official promo screenshot board cell centers; intended only for same-state visual diagnostics, not as the natural Level 360 game seed.'
    },
    'pixelComparison': {
        'metric': 'mean absolute per-channel RGB difference on 8-bit values, 0..255',
        'beforeAfter': comparison,
        'notSimilarityPercent': True
    }
}
(HERE / 'board-comparison.json').write_text(json.dumps(metrics, indent=2) + '\n')
print(json.dumps(metrics['pixelComparison'], indent=2))
