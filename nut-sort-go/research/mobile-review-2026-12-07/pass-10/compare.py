#!/usr/bin/env python3
"""Compare the retained native Level 4 frame with the Pass 09/10 app captures."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png'
BASELINE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-07/pass-09/pass09-level4-opening-local-392x854.png'
CURRENT = HERE / 'pass10-level4-opening-local-392x854.png'
REGIONS = {
    'filled_nut_stacks': (98, 285, 327, 414),
    'full_board': (95, 284, 330, 552),
    'top_hud': (10, 38, 382, 160),
    'full_frame': (0, 0, 392, 854),
}


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def mae(source, candidate, box):
    x0, y0, x1, y1 = box
    return round(float(np.abs(source[y0:y1, x0:x1] - candidate[y0:y1, x0:x1]).mean()), 4)


paths = [SOURCE, BASELINE, CURRENT]
images = [np.asarray(Image.open(path).convert('RGB'), dtype=np.int16) for path in paths]
assert all(image.shape == (854, 392, 3) for image in images)
source, baseline, current = images
result = {
    'source': {
        'file': str(SOURCE.relative_to(ROOT)),
        'sha256': sha256(SOURCE),
        'video': 'https://www.youtube.com/watch?v=IMDGCcRem4s',
        'video_sha256': '31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0',
        'time_seconds': 46.3,
        'pts': 1384000,
        'timescale': 29909,
        'size': [392, 854],
    },
    'pass09': {'file': str(BASELINE.relative_to(ROOT)), 'sha256': sha256(BASELINE)},
    'pass10': {'file': str(CURRENT.relative_to(ROOT)), 'sha256': sha256(CURRENT)},
    'method': 'Raw RGB mean absolute error at native 392x854; no scaling, registration, or color correction. ROI errors are diagnostics, not similarity percentages.',
    'regions': {},
}
for name, box in REGIONS.items():
    result['regions'][name] = {
        'crop_xyxy': list(box),
        'pass09_mae_0_255': mae(source, baseline, box),
        'pass10_mae_0_255': mae(source, current, box),
    }
(HERE / 'comparison.json').write_text(json.dumps(result, indent=2) + '\n')

canvas = Image.new('RGB', (3 * 196 + 32, 451 + 220), (236, 238, 242))
draw = ImageDraw.Draw(canvas)
labels = ['Source 46.3 s / PTS 1384000', 'Pass 09 local', 'Pass 10 local']
for index, (path, label) in enumerate(zip(paths, labels)):
    x = 8 + index * 204
    draw.text((x, 5), label, fill='black')
    canvas.paste(Image.open(path).convert('RGB').resize((196, 427)), (x, 24))
draw.text((8, 460), 'Nut stack crop: source / Pass 09 / Pass 10', fill='black')
for index, (image, label) in enumerate(zip(images, labels)):
    x = 8 + index * 204
    x0, y0, x1, y1 = REGIONS['filled_nut_stacks']
    crop = Image.fromarray(np.uint8(image[y0:y1, x0:x1])).resize((196, 111))
    canvas.paste(crop, (x, 482))
canvas.save(HERE / 'comparison.png')
print(json.dumps(result['regions'], indent=2))
